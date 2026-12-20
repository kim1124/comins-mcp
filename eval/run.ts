import { execFile, spawn } from "node:child_process";
import { appendFile, cp, mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { parseArgs, promisify } from "node:util";
import { fileURLToPath } from "node:url";

import { loadBundle, sha256 } from "../src/bundle";
import { grade } from "./grade";
import { childEnv } from "./env";
import { EVAL_VERSION, HOSTS, type Condition, type Host, type HostName } from "./hosts";
import { EVAL_DIR, hashPaths, listFiles, listTasks, LOCK_FILE, TASKS_DIR, taskHashes, TEMPLATE_DIR, writeStartApp } from "./tasks";

export type RunSpec = { host: HostName; condition: Condition; task: string; repeat: number };
export type Outcome = "pass" | "fail" | "timeout" | "invalid" | "env-error";
export type RunRecord = RunSpec & {
  outcome: Outcome;
  failed: string[];
  stopReason: string;
  durationMs: number;
  inputTokens: number | null;
  outputTokens: number | null;
  toolCalls: Record<string, number>;
  changedFiles: string[];
  finalAnswer: string;
  model: string;
  environment: string;
  taskHash: string;
  sharedHash: string;
  bundleHash: string;
  serverHash: string;
  /** 실행기와 호스트 설정. 1회차 기록에는 없다. */
  harnessHash?: string;
  startedAt: string;
};
export type RunOptions = { outDir: string; host?: Host; timeoutMs?: number };

const REPO = path.dirname(EVAL_DIR);
const BUNDLE_DIR = path.join(REPO, "bundles/comins-table", EVAL_VERSION);
const TIMEOUT_MS = 5 * 60_000;
const execFileAsync = promisify(execFile);

const COMMON_NOTE = "현재 폴더가 이 앱의 소스다. 되묻지 말고 끝까지 처리한 뒤 무엇을 했는지 알려줘.";
const CONDITION_NOTE: Record<Condition, string> = {
  package: "",
  files: "comins-table 0.2.3 문서가 docs/comins-table 폴더에 있다.",
  mcp: "comins-table 0.2.3 문서를 comins MCP 도구로 찾을 수 있다.",
};

async function prepareApp(task: string, condition: Condition, appDir: string): Promise<void> {
  await writeStartApp(task, appDir);
  // APFS에서는 복제(-c)라 빠르고 용량을 거의 쓰지 않는다.
  await execFileAsync("cp", [process.platform === "darwin" ? "-cR" : "-R", path.join(TEMPLATE_DIR, "node_modules"), appDir]);
  // 조건마다 같은 묶음을 쓰는지 내용까지 확인한다.
  loadBundle(BUNDLE_DIR);
  if (condition === "files") {
    await cp(path.join(BUNDLE_DIR, "docs"), path.join(appDir, "docs/comins-table"), { recursive: true });
  }
}

async function snapshot(appDir: string): Promise<Map<string, string>> {
  const files = await listFiles(appDir);
  return new Map(await Promise.all(files.map(async (file) => [path.relative(appDir, file), sha256(await readFile(file))] as const)));
}

// 실행기가 중단되면 실행 중인 에이전트도 함께 끝낸다.
let stopActive = () => {};
for (const [signal, code] of [["SIGINT", 130], ["SIGTERM", 143]] as const) {
  process.once(signal, () => {
    stopActive();
    process.exit(code);
  });
}

/** `npm run`이 PATH에 넣는 저장소 경로도 뺀다. */
function agentEnv(): NodeJS.ProcessEnv {
  const PATH = (process.env.PATH ?? "").split(path.delimiter).filter((dir) => !dir.startsWith(REPO)).join(path.delimiter);
  return { ...childEnv(), PATH };
}

type ProcessResult = { stdout: string; stderr: string; code: number | null; timedOut: boolean };

function execute(command: string, args: string[], cwd: string, env: Record<string, string>, timeoutMs: number) {
  return new Promise<ProcessResult>((resolve, reject) => {
    // 새 프로세스 그룹으로 띄워 하위 프로세스까지 함께 끝낸다.
    const child = spawn(command, args, { cwd, env: { ...agentEnv(), ...env }, stdio: ["ignore", "pipe", "pipe"], detached: true });
    const stop = () => {
      try {
        process.kill(-child.pid!, "SIGKILL");
      } catch {
        // 이미 끝난 그룹이다.
      }
    };
    stopActive = stop;
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    child.stdout.setEncoding("utf8").on("data", (chunk) => (stdout += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk) => (stderr += chunk));
    const timer = setTimeout(() => {
      timedOut = true;
      stop();
    }, timeoutMs);
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("exit", stop);
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, code, timedOut });
    });
  });
}

/** 저장소, 과제, 정답을 가리키는 흔적. 호스트가 앱 밖 읽기를 막지 못하는 경우를 잡는다. */
function findLeak(traces: string[]): string | undefined {
  const forbidden = [REPO, path.join(path.dirname(REPO), "comins/"), "cominsmcp", "eval/tasks", "grade.spec"];
  return traces.find((trace) => forbidden.some((text) => trace.includes(text)));
}

export async function readRecords(outDir: string): Promise<RunRecord[]> {
  const text = await readFile(path.join(outDir, "results.jsonl"), "utf8").catch(() => "");
  return text.split("\n").flatMap((line) => {
    try {
      return line === "" ? [] : [JSON.parse(line) as RunRecord];
    } catch {
      // 기록 도중 중단돼 잘린 줄이다. 그 칸은 다시 실행한다.
      return [];
    }
  });
}

/** 한 회차 안에서 바뀌면 안 되는 값. */
async function versions(task: string, host: Host) {
  const hashes = await taskHashes();
  return {
    model: host.model,
    taskHash: hashes[task]!,
    sharedHash: hashes._shared!,
    bundleHash: sha256(await readFile(path.join(BUNDLE_DIR, "manifest.json"))),
    serverHash: await hashPaths(["bundle.ts", "guides.ts", "search.ts", "sources.ts", "tools.ts", "server.ts"].map((name) => path.join(REPO, "src", name))),
    harnessHash: await hashPaths(["run.ts", "hosts.ts", "env.ts"].map((name) => path.join(EVAL_DIR, name))),
  };
}

/** 과제 하나를 격리된 폴더에서 실행하고 채점해 기록한다. */
export async function run(spec: RunSpec, options: RunOptions): Promise<RunRecord> {
  const host = options.host ?? HOSTS[spec.host];
  const startedAt = new Date().toISOString();
  const record: RunRecord = {
    ...spec,
    outcome: "env-error",
    failed: [],
    stopReason: "",
    durationMs: 0,
    inputTokens: null,
    outputTokens: null,
    toolCalls: {},
    changedFiles: [],
    finalAnswer: "",
    environment: "",
    ...(await versions(spec.task, host)),
    startedAt,
  };
  const evidence = path.join(options.outDir, `${spec.host}-${spec.task}-${spec.condition}-${spec.repeat}-${startedAt.replaceAll(/[:.]/g, "")}`);
  const root = await realpath(await mkdtemp(path.join(os.tmpdir(), "work-")));
  try {
    const appDir = path.join(root, "app");
    const homeDir = path.join(root, "home");
    await mkdir(appDir);
    await mkdir(homeDir);
    await mkdir(evidence, { recursive: true });
    await prepareApp(spec.task, spec.condition, appDir);
    const before = await snapshot(appDir);
    record.environment = (await host.prepare()) ?? "";

    const question = (await readFile(path.join(TASKS_DIR, spec.task, "prompt.md"), "utf8")).trim();
    const prompt = [question, [COMMON_NOTE, CONDITION_NOTE[spec.condition]].filter(Boolean).join(" ")].join("\n\n");
    const { command, args, env } = await host.command({ appDir, homeDir, condition: spec.condition, prompt });
    const started = performance.now();
    const result = await execute(command, args, appDir, env, options.timeoutMs ?? TIMEOUT_MS);
    record.durationMs = Math.round(performance.now() - started);

    const { responded, traces, limitReached, ...transcript } = host.parse(result.stdout);
    Object.assign(record, transcript);
    const after = await snapshot(appDir);
    record.changedFiles = [...new Set([...before.keys(), ...after.keys()])].filter((file) => before.get(file) !== after.get(file)).sort();
    await writeFile(path.join(evidence, "events.jsonl"), result.stdout);
    await writeFile(path.join(evidence, "stderr.log"), result.stderr);
    await cp(path.join(appDir, "src"), path.join(evidence, "src"), { recursive: true }).catch(() => {});

    const leak = findLeak(traces);
    if (limitReached) {
      record.stopReason = "호스트 사용 한도 도달";
    } else if (leak) {
      record.outcome = "invalid";
      record.stopReason = `앱 밖 경로 접근: ${leak.slice(0, 300)}`;
    } else if (result.timedOut) {
      record.outcome = "timeout";
      record.stopReason = "시간 초과";
    } else if (!responded || result.code !== 0) {
      record.stopReason = `${responded ? "비정상 종료" : "모델 응답 없음"} (종료 코드 ${result.code}): ${result.stderr.trim().slice(-300)}`;
    } else {
      record.stopReason = `종료 코드 ${result.code}`;
      const graded = await grade({ taskId: spec.task, appDir, finalAnswer: record.finalAnswer });
      record.outcome = graded.pass ? "pass" : "fail";
      record.failed = graded.failed;
    }
  } catch (error) {
    record.outcome = "env-error";
    record.stopReason = error instanceof Error ? error.message : String(error);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
  await appendFile(path.join(options.outDir, "results.jsonl"), `\n${JSON.stringify(record)}\n`);
  return record;
}

type Plan = { host: HostName; conditions: Condition[]; tasks: string[]; repeats: number };

/** 회차마다 조건 순서를 한 칸씩 돌린다. */
export function order({ host, conditions, tasks, repeats }: Plan): RunSpec[] {
  const cells: RunSpec[] = [];
  for (let repeat = 1; repeat <= repeats; repeat += 1) {
    for (const [taskIndex, task] of tasks.entries()) {
      for (let index = 0; index < conditions.length; index += 1) {
        cells.push({ host, condition: conditions[(index + repeat - 1 + taskIndex) % conditions.length]!, task, repeat });
      }
    }
  }
  return cells;
}

const isDone = (record: RunRecord) => ["pass", "fail", "timeout"].includes(record.outcome);
export const cellKey = ({ host, condition, task, repeat }: RunSpec) => [host, condition, task, repeat].join("/");

/** 끝나지 않은 칸만 실행한다. 환경 문제가 나면 원인을 고칠 수 있게 멈춘다. */
export async function runBatch(cells: RunSpec[], options: RunOptions): Promise<void> {
  const records = await readRecords(options.outDir);
  const finished = records.filter(isDone).filter((record) => cells.some((cell) => cellKey(cell) === cellKey(record)));
  if (records.length > 0) {
    const name = cells[0]!.host;
    const host = options.host ?? HOSTS[name];
    const environment = (await host.prepare()) ?? "";
    // 다른 호스트나 무효 기록도 같은 회차이므로 함께 비교한다.
    for (const record of records) {
      const { model, ...shared } = await versions(record.task, host);
      const sameHost = record.host === name;
      const current = Object.entries({ ...shared, ...(sameHost && { model }), ...(sameHost && record.outcome !== "env-error" && { environment }) });
      const changed = current.filter(([key, value]) => record[key as keyof RunRecord] !== value).map(([key]) => key);
      if (changed.length > 0) throw new Error(`기존 기록과 ${changed.join(", ")} 값이 다릅니다. 새 회차로 실행하세요.`);
    }
  }
  const done = new Set(finished.map(cellKey));
  for (const cell of cells) {
    if (done.has(cellKey(cell))) continue;
    const record = await run(cell, options);
    console.log(`${new Date().toLocaleTimeString("ko-KR")} ${cellKey(cell)} ${record.outcome} ${Math.round(record.durationMs / 1000)}초 ${record.failed[0] ?? record.stopReason}`.slice(0, 220));
    if (record.outcome === "env-error") {
      console.log("환경 문제로 멈춥니다. 원인을 고친 뒤 같은 명령으로 이어서 실행하세요.");
      process.exitCode = 1;
      return;
    }
  }
}

async function main() {
  const { values } = parseArgs({
    options: { host: { type: "string" }, kind: { type: "string", default: "main" }, round: { type: "string", default: "1" } },
  });
  const locked = JSON.parse(await readFile(LOCK_FILE, "utf8")) as Record<string, string>;
  if (JSON.stringify(locked) !== JSON.stringify(await taskHashes())) throw new Error("과제나 채점기가 잠금 파일과 다릅니다. 새 회차로 다루세요.");
  const tasks = await listTasks();
  const plans: Record<string, Plan> = {
    "opencode/trial": { host: "opencode", conditions: ["package", "files", "mcp"], tasks: ["edit-revert"], repeats: 1 },
    "opencode/main": { host: "opencode", conditions: ["package", "files", "mcp"], tasks, repeats: 3 },
    "codex/main": { host: "codex", conditions: ["files", "mcp"], tasks, repeats: 1 },
  };
  const plan = plans[`${values.host}/${values.kind}`];
  if (!plan) throw new Error(`사용법: npm run eval -- --host opencode|codex [--kind trial|main] [--round 1]`);
  const outDir = path.join(REPO, ".local/eval", `round-${values.round}-${values.kind}`);
  await mkdir(outDir, { recursive: true });
  await runBatch(order(plan), { outDir });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
