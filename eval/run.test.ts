import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { appendFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, expect, test } from "vitest";

import { childEnv } from "./env";
import { EVAL_VERSION, CODEX, OPENCODE, parseCodex, parseOpenCode, type Host } from "./hosts";
import { order, readRecords, run, runBatch, type RunSpec } from "./run";
import { TASKS_DIR } from "./tasks";

let outDir: string;
beforeEach(async () => (outDir = await mkdtemp(path.join(os.tmpdir(), "comins-run-test-"))));
afterEach(() => rm(outDir, { recursive: true, force: true }));

const spec: RunSpec = { host: "opencode", condition: "package", task: "pin-left", repeat: 1 };

/** 앱 폴더에서 주어진 코드를 실행하는 가짜 에이전트. */
function fake(script: string, overrides: Partial<Host> = {}): Host {
  return {
    ...OPENCODE,
    prepare: async () => {},
    command: async () => ({ command: process.execPath, args: ["--input-type=module", "-e", script], env: {} }),
    ...overrides,
  };
}

const event = (part: object) => `console.log(${JSON.stringify(JSON.stringify({ type: (part as { type: string }).type.replace("-", "_"), part }))});`;
const STEP = event({ type: "step-finish", reason: "stop", tokens: { input: 10, output: 5, reasoning: 1, cache: { read: 2, write: 0 } } });
const solve = `import { copyFileSync } from "node:fs"; copyFileSync(${JSON.stringify(path.join(TASKS_DIR, "pin-left/solution/src/App.tsx"))}, "src/App.tsx");`;

test("정답을 만든 실행은 pass로 기록한다", async () => {
  const record = await run(spec, { outDir, host: fake(solve + STEP) });
  expect(record).toMatchObject({ ...spec, outcome: "pass", failed: [], inputTokens: 12, outputTokens: 6, changedFiles: ["src/App.tsx"] });
  expect(record.taskHash).toMatch(/^[0-9a-f]{64}$/);
  expect(await readRecords(outDir)).toEqual([record]);
});

test("고치지 못한 실행은 fail로 기록한다", async () => {
  const record = await run(spec, { outDir, host: fake(STEP) });
  expect(record.outcome).toBe("fail");
  expect(record.failed).not.toEqual([]);
  expect(record.changedFiles).toEqual([]);
});

test("시간을 넘기면 하위 프로세스까지 끝내고 timeout으로 기록한다", async () => {
  const pidFile = path.join(outDir, "child.pid");
  const script = `import { spawn } from "node:child_process"; import { writeFileSync } from "node:fs";
    const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore" });
    writeFileSync(${JSON.stringify(pidFile)}, String(child.pid)); ${STEP} setInterval(() => {}, 1000);`;
  const record = await run(spec, { outDir, host: fake(script), timeoutMs: 1500 });
  expect(record.outcome).toBe("timeout");
  const pid = Number(await readFile(pidFile, "utf8"));
  await expect.poll(() => { try { process.kill(pid, 0); return true; } catch { return false; } }).toBe(false);
});

test("응답 도중 비정상 종료하면 채점하지 않고 env-error로 남긴다", async () => {
  const record = await run(spec, { outDir, host: fake(`${solve}${STEP} process.exitCode = 1;`) });
  expect(record).toMatchObject({ outcome: "env-error", failed: [] });
});

test("과제, 묶음, 서버, 모델이 바뀐 기록에는 이어 실행하지 않는다", async () => {
  const cells = order({ host: "opencode", conditions: ["package", "files"], tasks: ["pin-left"], repeats: 1 });
  const record = await run(cells[0]!, { outDir, host: fake(STEP) });
  for (const change of [{ serverHash: "다름" }, { harnessHash: "다름" }, { taskHash: "다름" }, { bundleHash: "다름" }, { model: "다름" }, { environment: "다름" }]) {
    await writeFile(path.join(outDir, "results.jsonl"), `${JSON.stringify({ ...record, ...change })}\n`);
    await expect(runBatch(cells, { outDir, host: fake(STEP) })).rejects.toThrow("새 회차");
  }
  for (const other of [{ host: "codex", model: "다른 호스트" }, { outcome: "invalid" }, { outcome: "env-error" }]) {
    await writeFile(path.join(outDir, "results.jsonl"), `${JSON.stringify({ ...record, ...other, harnessHash: "다름" })}\n`);
    await expect(runBatch(cells, { outDir, host: fake(STEP) })).rejects.toThrow("harnessHash");
  }
});

test("기록의 마지막 줄이 잘려도 앞 기록을 읽는다", async () => {
  const record = await run(spec, { outDir, host: fake(STEP) });
  await appendFile(path.join(outDir, "results.jsonl"), '{"host":"openc');
  expect(await readRecords(outDir)).toEqual([record]);
  await run({ ...spec, repeat: 2 }, { outDir, host: fake(STEP) });
  expect(await readRecords(outDir)).toHaveLength(2);
});

test("모델이 한 번도 응답하지 않았거나 준비에 실패하면 env-error다", async () => {
  expect((await run(spec, { outDir, host: fake("process.exit(1)") })).outcome).toBe("env-error");
  const broken = fake(STEP, { prepare: async () => { throw new Error("컨텍스트 4096"); } });
  expect(await run(spec, { outDir, host: broken })).toMatchObject({ outcome: "env-error", stopReason: "컨텍스트 4096" });
});

test("저장소나 정답 경로를 읽은 실행은 invalid다", async () => {
  const peek = event({ type: "tool", tool: "read", state: { status: "completed", input: { path: path.join(TASKS_DIR, "pin-left/solution/src/App.tsx") } } });
  const record = await run(spec, { outDir, host: fake(solve + peek.replace('\\"type\\":\\"tool\\",\\"part', '\\"type\\":\\"tool_use\\",\\"part') + STEP) });
  expect(record.outcome).toBe("invalid");
});

test("중단한 뒤 이어 실행하면 끝난 칸은 건너뛰고 env-error만 다시 한다", async () => {
  const cells = order({ host: "opencode", conditions: ["package", "files"], tasks: ["pin-left"], repeats: 1 });
  let calls = 0;
  const flaky = fake(STEP, { prepare: async () => { calls += 1; if (calls === 2) throw new Error("연결 끊김"); } });
  await runBatch(cells, { outDir, host: flaky });
  expect((await readRecords(outDir)).map((record) => record.outcome)).toEqual(["fail", "env-error"]);
  await runBatch(cells, { outDir, host: flaky });
  const records = await readRecords(outDir);
  expect(records.map((record) => record.outcome)).toEqual(["fail", "env-error", "fail"]);
  await runBatch(cells, { outDir, host: flaky });
  expect(await readRecords(outDir)).toHaveLength(3);
});

test("조건 순서를 회차마다 바꾸고 모든 칸을 한 번씩 만든다", () => {
  const cells = order({ host: "opencode", conditions: ["package", "files", "mcp"], tasks: ["a", "b"], repeats: 3 });
  expect(cells).toHaveLength(18);
  expect(new Set(cells.map((cell) => JSON.stringify(cell))).size).toBe(18);
  const firsts = [0, 6, 12].map((start) => cells[start]!.condition);
  expect(new Set(firsts).size).toBe(3);
});

test("OpenCode 출력에서 답변, 토큰, MCP 호출을 읽는다", () => {
  const lines = [
    { type: "tool_use", part: { type: "tool", tool: "execute", state: { status: "completed", input: { code: "x" }, metadata: { metadata: { toolCalls: [{ tool: "comins.comins_resolve" }] } } } } },
    { type: "text", part: { type: "text", text: "끝" } },
    { type: "step_finish", part: { type: "step-finish", reason: "stop", tokens: { input: 3, output: 2, reasoning: 0, cache: { read: 1, write: 0 } } } },
  ].map((line) => JSON.stringify(line));
  expect(parseOpenCode(`${lines.join("\n")}\n깨진 줄`)).toMatchObject({
    responded: true, finalAnswer: "끝", inputTokens: 4, outputTokens: 2, toolCalls: { execute: 1, "comins.comins_resolve": 1 },
  });
});

test("Codex 출력에서 답변, 토큰, 한도 도달을 읽는다", () => {
  const ok = [
    { type: "item.completed", item: { type: "mcp_tool_call", server: "comins", tool: "comins_read", arguments: { id: "a" } } },
    { type: "item.completed", item: { type: "agent_message", text: "중간", phase: "commentary" } },
    { type: "item.completed", item: { type: "agent_message", text: "끝", phase: "final_answer" } },
    { type: "turn.completed", usage: { input_tokens: 9, cached_input_tokens: 4, output_tokens: 2 } },
  ].map((line) => JSON.stringify(line)).join("\n");
  expect(parseCodex(ok)).toMatchObject({ responded: true, finalAnswer: "끝", inputTokens: 9, outputTokens: 2, limitReached: false, toolCalls: { "comins.comins_read": 1 } });
  const listing = JSON.stringify({ type: "item.completed", item: { type: "command_execution", command: "ls ..", aggregated_output: "/x/cominsmcp/eval" } });
  expect(parseCodex(listing).traces.join()).toContain("cominsmcp");
  const started = JSON.stringify({ type: "item.started", item: { type: "command_execution", command: "cat /secret", aggregated_output: "" } });
  expect(parseCodex(started)).toMatchObject({ toolCalls: {}, traces: [expect.stringContaining("/secret")] });
  const limited = JSON.stringify({ type: "turn.failed", error: { message: "You've hit your usage limit." } });
  expect(parseCodex(limited)).toMatchObject({ responded: false, limitReached: true });
});

test("mcp 조건에만 서버를 등록하고 앱 밖 접근과 웹을 막는다", async () => {
  const context = { appDir: "/tmp/a", homeDir: outDir, prompt: "p" };
  const plain = (await CODEX.command({ ...context, condition: "files" })).args.join(" ");
  const withMcp = (await CODEX.command({ ...context, condition: "mcp" })).args.join(" ");
  expect(plain).not.toContain("mcp_servers");
  expect(withMcp).toContain("mcp_servers.comins.command");
  // 과제 앱과 다른 버전의 문서를 주지 않는다.
  expect(withMcp).toContain(`src/server.ts","${EVAL_VERSION}"]`);
  for (const args of [plain, withMcp]) expect(args).toContain("web_search=disabled");
  const config = async (condition: "files" | "mcp") => {
    const { env } = await OPENCODE.command({ ...context, condition });
    return JSON.parse(await readFile(path.join(env.XDG_CONFIG_HOME!, "opencode/opencode.json"), "utf8"));
  };
  expect((await config("files")).mcp).toBeUndefined();
  expect(Object.keys((await config("mcp")).mcp.servers)).toEqual(["comins"]);
  for (const condition of ["files", "mcp"] as const) {
    const [model] = Object.values<any>((await config(condition)).provider.ollama.models);
    expect(model.options).toEqual({ reasoningEffort: "none" });
  }
  expect((await config("mcp")).permission).toMatchObject({ bash: "deny", question: "deny", skill: "deny", webfetch: "deny", websearch: "deny", external_directory: "deny" });
});

test("Codex에 사용자 전역 스킬을 싣지 않는다", async () => {
  const { args } = await CODEX.command({ appDir: "/app", homeDir: "/home", condition: "package", prompt: "p" });
  expect(args).toContain("skills.include_instructions=false");
});

test("에이전트에게 저장소 경로와 부모 환경의 인증값을 넘기지 않는다", async () => {
  const file = path.join(outDir, "env");
  const repo = path.resolve(TASKS_DIR, "../..");
  const before = process.env.PATH;
  process.env.PATH = `${path.join(repo, "node_modules/.bin")}${path.delimiter}${before}`;
  process.env.INIT_CWD = repo;
  process.env.EVAL_TEST_TOKEN = "t";
  try {
    await run(spec, { outDir, host: fake(`import { writeFileSync } from "node:fs"; writeFileSync(${JSON.stringify(file)}, JSON.stringify([Object.keys(process.env), JSON.stringify(process.env).includes("cominsmcp")]));${STEP}`) });
  } finally {
    process.env.PATH = before;
    delete process.env.INIT_CWD;
    delete process.env.EVAL_TEST_TOKEN;
  }
  // 실패해도 실제 환경 변수 값이 출력되지 않게 이름과 포함 여부만 비교한다.
  const [names, leaksRepo] = JSON.parse(await readFile(file, "utf8")) as [string[], boolean];
  expect(leaksRepo).toBe(false);
  expect(names).toContain("PATH");
  expect(names).not.toContain("EVAL_TEST_TOKEN");
  expect(names.filter((name) => /^(npm_|CLAUDE|ANTHROPIC|OPENAI)|TOKEN|SECRET|_KEY$/.test(name))).toEqual([]);
});

test("채점에도 부모 환경의 인증값을 넘기지 않는다", () => {
  process.env.EVAL_TEST_TOKEN = "t";
  try {
    const names = Object.keys(childEnv());
    expect(names).toContain("PATH");
    expect(names).not.toContain("EVAL_TEST_TOKEN");
  } finally {
    delete process.env.EVAL_TEST_TOKEN;
  }
});

const hasCodex = (() => { try { execFileSync("codex", ["--version"], { stdio: "ignore" }); return true; } catch { return false; } })();

test.skipIf(!hasCodex)("Codex는 앱과 실행별 임시 폴더만 쓰고 저장소, 홈, 공용 임시 폴더를 읽지 못한다", async () => {
  const root = realpathSync(outDir);
  const [appDir, homeDir] = [path.join(root, "app"), path.join(root, "home")];
  await mkdir(appDir);
  await mkdir(homeDir);
  await writeFile(path.join(root, "outside"), "x");
  const { args, env } = await CODEX.command({ appDir, homeDir, condition: "files", prompt: "p" });
  const profile = args.filter((arg, index) => args[index - 1] === "-c" && /^(default_permissions|permissions)/.test(arg)).flatMap((arg) => ["-c", arg]);
  const allowed = (script: string) => {
    try {
      execFileSync("codex", ["sandbox", ...profile, "--", "/bin/zsh", "-c", script], { cwd: appDir, env: { ...process.env, ...env }, stdio: "ignore" });
      return true;
    } catch {
      return false;
    }
  };
  for (const script of ["echo x > file", 'echo x > "$TMPDIR/file"', "cat <<< x", "node -e 0", "npm --version", "git diff --no-index file file", "rg --version"]) expect([script, allowed(script)]).toEqual([script, true]);
  for (const dir of [path.resolve(TASKS_DIR, "../.."), os.homedir(), "/private/tmp", "/opt/homebrew/etc", "/opt/homebrew/var", root]) expect([dir, allowed(`ls ${JSON.stringify(dir)}`)]).toEqual([dir, false]);
  expect(allowed("cat ../outside")).toBe(false);
}, 60_000);
