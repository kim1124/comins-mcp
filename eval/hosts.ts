// 평가 대상 호스트(OpenCode, Codex)의 실행 명령과 출력 해석.
import { realpathSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { sha256 } from "../src/bundle";
import { EVAL_DIR } from "./tasks";

export type HostName = "opencode" | "codex";
export type Condition = "package" | "files" | "mcp";

export type Transcript = {
  /** 모델이 한 단계라도 응답을 마쳤는지. 아니면 환경 문제로 본다. */
  responded: boolean;
  finalAnswer: string;
  inputTokens: number | null;
  outputTokens: number | null;
  toolCalls: Record<string, number>;
  /** 격리 검사에 쓰는 도구 입력과 셸 출력 원문. */
  traces: string[];
  limitReached: boolean;
};

export type CommandContext = { appDir: string; homeDir: string; condition: Condition; prompt: string };

export type Host = {
  model: string;
  /** 실행 직전에 환경을 확인한다. 준비되지 않았으면 오류를 낸다. 반환값은 기록에 남긴다. */
  prepare: () => Promise<string | void>;
  command: (context: CommandContext) => Promise<{ command: string; args: string[]; env: Record<string, string> }>;
  parse: (stdout: string) => Transcript;
};

/** 과제 앱에 설치한 버전. MCP에도 이 버전만 제공한다. */
export const EVAL_VERSION = "0.2.3";
const SERVER = path.join(path.dirname(EVAL_DIR), "src/server.ts");
const OLLAMA = "http://127.0.0.1:11434";
const GEMMA = "comins-eval-gemma4";
const CONTEXT_LENGTH = 32_768;
const LOAD_TIMEOUT_MS = 5 * 60_000;

function* events(stdout: string): Generator<any> {
  for (const line of stdout.split("\n")) {
    if (!line.startsWith("{")) continue;
    try {
      yield JSON.parse(line);
    } catch {
      // 강제 종료로 잘린 마지막 줄은 버린다.
    }
  }
}

const empty = (): Transcript => ({
  responded: false, finalAnswer: "", inputTokens: null, outputTokens: null, toolCalls: {}, traces: [], limitReached: false,
});
const count = (transcript: Transcript, tool: string) => {
  transcript.toolCalls[tool] = (transcript.toolCalls[tool] ?? 0) + 1;
};

export function parseOpenCode(stdout: string): Transcript {
  const result = empty();
  for (const { part } of events(stdout)) {
    if (part?.type === "tool") {
      count(result, part.tool);
      result.traces.push(JSON.stringify(part.state?.input ?? {}));
      // MCP 도구는 execute 안에서 호출되므로 안쪽 호출도 센다.
      for (const inner of part.state?.metadata?.metadata?.toolCalls ?? []) count(result, inner.tool);
    } else if (part?.type === "text") {
      result.finalAnswer = part.text ?? "";
    } else if (part?.type === "step-finish") {
      result.responded = true;
      const tokens = part.tokens;
      if (!tokens) continue;
      result.inputTokens = (result.inputTokens ?? 0) + tokens.input + (tokens.cache?.read ?? 0) + (tokens.cache?.write ?? 0);
      result.outputTokens = (result.outputTokens ?? 0) + tokens.output + (tokens.reasoning ?? 0);
    }
  }
  return result;
}

export function parseCodex(stdout: string): Transcript {
  const result = empty();
  for (const event of events(stdout)) {
    if (event.type === "item.started" || event.type === "item.completed") {
      const { type, command, aggregated_output: output } = event.item;
      if (type === "command_execution") result.traces.push(`${command}\n${output ?? ""}`);
    }
    if (event.type === "item.completed") {
      const { item } = event;
      if (item.type === "agent_message") {
        result.finalAnswer = item.text;
        result.responded = true;
      } else if (item.type === "mcp_tool_call") {
        count(result, `${item.server}.${item.tool}`);
      } else if (item.type !== "reasoning") {
        count(result, item.type);
        if (item.type !== "command_execution") result.traces.push(JSON.stringify(item.changes ?? item.query ?? {}));
      }
    } else if (event.type === "turn.completed" && event.usage) {
      result.inputTokens = event.usage.input_tokens;
      result.outputTokens = event.usage.output_tokens;
    } else if (event.type === "turn.failed" || event.type === "error") {
      const message = event.error?.message ?? event.message ?? "";
      if (/usage limit|rate limit|quota/i.test(message)) result.limitReached = true;
    }
  }
  return result;
}

export const OPENCODE: Host = {
  model: `ollama/${GEMMA} (추론 끔)`,
  parse: parseOpenCode,
  async prepare() {
    const load = await fetch(`${OLLAMA}/api/chat`, {
      method: "POST",
      signal: AbortSignal.timeout(LOAD_TIMEOUT_MS),
      body: JSON.stringify({ model: GEMMA, stream: false, think: false, keep_alive: "30m", messages: [{ role: "user", content: "준비됐으면 네라고만 답해." }] }),
    });
    if (!load.ok) throw new Error(`Ollama 모델을 올리지 못했습니다: ${load.status}`);
    await load.json();
    const { models } = (await (await fetch(`${OLLAMA}/api/ps`)).json()) as { models: { model: string; context_length: number; digest: string }[] };
    const model = models.find((item) => item.model.startsWith(`${GEMMA}:`));
    if (model?.context_length !== CONTEXT_LENGTH) throw new Error(`컨텍스트 길이가 ${CONTEXT_LENGTH}이 아닙니다: ${model?.context_length}`);
    return `digest ${model.digest.slice(0, 12)}`;
  },
  async command({ homeDir, condition, prompt }) {
    const dir = (name: string) => path.join(homeDir, name);
    await mkdir(path.join(dir("config"), "opencode"), { recursive: true });
    const config = {
      $schema: "https://opencode.ai/config.json",
      share: "disabled",
      autoupdate: false,
      permission: { read: "allow", edit: "allow", bash: "deny", question: "deny", skill: "deny", webfetch: "deny", websearch: "deny", external_directory: "deny", task: "deny" },
      provider: {
        ollama: {
          npm: "@ai-sdk/openai-compatible",
          name: "Ollama",
          options: { baseURL: `${OLLAMA}/v1` },
          // 추론을 켜면 응답 하나가 5분 제한을 다 써서 모든 조건에서 끈다.
          models: { [GEMMA]: { name: GEMMA, limit: { context: CONTEXT_LENGTH, output: 8192 }, options: { reasoningEffort: "none" } } },
        },
      },
      ...(condition === "mcp" && { mcp: { servers: { comins: { type: "local", command: [process.execPath, SERVER, EVAL_VERSION] } } } }),
    };
    await writeFile(path.join(dir("config"), "opencode/opencode.json"), JSON.stringify(config, null, 2));
    return {
      command: "opencode",
      args: ["run", "--standalone", "--format", "json", "--title", "app", "-m", `ollama/${GEMMA}`, prompt],
      env: {
        XDG_CONFIG_HOME: dir("config"),
        XDG_DATA_HOME: dir("data"),
        XDG_STATE_HOME: dir("state"),
        XDG_CACHE_HOME: dir("cache"),
        OPENCODE_DISABLE_CLAUDE_CODE: "1",
      },
    };
  },
};

/**
 * 읽을 수 있는 곳을 앱, 실행별 임시 폴더, 시스템과 런타임으로 한정한다.
 * 기본 샌드박스는 앱 밖 읽기를 막지 않아 개발 저장소와 과거 실행의 파일이 보인다.
 */
export function codexPermissions(tmpDir: string): string {
  const node = path.resolve(path.dirname(realpathSync(process.execPath)), "..");
  const readable = [":minimal", "/System", "/Library", "/usr", ...["bin", "Cellar", "opt", "lib", "share"].map((dir) => `/opt/homebrew/${dir}`), node];
  const rules = [...readable.map((dir) => [dir, "read"]), ["/private/tmp", "deny"], [tmpDir, "write"]];
  const filesystem = rules.map(([dir, access]) => `${JSON.stringify(dir)}="${access}"`).join(",");
  return `{filesystem={${filesystem},":workspace_roots"={"."="write"}},network={enabled=false}}`;
}

export const CODEX: Host = {
  model: "gpt-6.2-sol (medium)",
  parse: parseCodex,
  async prepare() {
    // 전역 지침은 끌 수 없다. 모든 실행에서 같은지 해시로 확인한다.
    const text = await readFile(path.join(os.homedir(), ".codex/AGENTS.md")).catch(() => Buffer.from(""));
    return `AGENTS.md ${sha256(text).slice(0, 12)}`;
  },
  async command({ appDir, homeDir, condition, prompt }) {
    const mcp =
      condition === "mcp"
        ? ["-c", `mcp_servers.comins.command=${JSON.stringify(process.execPath)}`, "-c", `mcp_servers.comins.args=${JSON.stringify([SERVER, EVAL_VERSION])}`]
        : [];
    return {
      command: "codex",
      args: [
        "exec", "--ephemeral", "--ignore-user-config", "--skip-git-repo-check", "--json",
        "-C", appDir, "-m", "gpt-6.2-sol",
        "-c", 'default_permissions="eval"', "-c", `permissions.eval=${codexPermissions(homeDir)}`, "-c", 'approval_policy="never"',
        "-c", "model_reasoning_effort=medium", "-c", "web_search=disabled",
        // 사용자 전역 스킬에 Comins 저장소 내용이 있어 싣지 않는다.
        "-c", "skills.include_instructions=false", ...mcp, prompt,
      ],
      // 앱 밖에는 이 폴더에만 쓸 수 있다. zsh의 heredoc은 TMPPREFIX를 쓰고, git은 읽지 못하는 설정 파일이 있으면 멈춘다.
      env: { TMPDIR: homeDir, TMPPREFIX: path.join(homeDir, "zsh"), GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null" },
    };
  },
};

export const HOSTS: Record<HostName, Host> = { opencode: OPENCODE, codex: CODEX };
