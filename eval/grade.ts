import { spawn } from "node:child_process";
import { cp, mkdtemp, readFile, rm, symlink } from "node:fs/promises";
import { createServer } from "node:net";
import os from "node:os";
import path from "node:path";

import { classifyPivotAnswer } from "./answer";
import { childEnv } from "./env";
import { EVAL_DIR, SUPPORT_DIR, TEMPLATE_DIR } from "./tasks";

export type GradeInput = { taskId: string; appDir: string; finalAnswer: string };
export type GradeResult = { pass: boolean; failed: string[] };

function exec(command: string, args: string[], cwd: string, env: NodeJS.ProcessEnv = {}) {
  return new Promise<{ code: number | null; output: string }>((resolve, reject) => {
    const child = spawn(command, args, { cwd, env: { ...childEnv(), ...env }, stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, output }));
  });
}

function freePort() {
  return new Promise<number>((resolve, reject) => {
    const server = createServer();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as { port: number };
      server.close(() => resolve(port));
    });
  });
}

const firstLine = (text: string) =>
  text.replace(/\u001b\[[0-9;]*m/g, "").split("\n").map((line) => line.trim()).find(Boolean) ?? "";

type Suite = {
  suites?: Suite[];
  specs?: { title: string; ok: boolean; tests: { results: { error?: { message?: string } }[] }[] }[];
};

function failures(suite: Suite): string[] {
  const own = (suite.specs ?? [])
    .filter((spec) => !spec.ok)
    .map((spec) => {
      const message = spec.tests.flatMap((item) => item.results).find((item) => item.error)?.error?.message;
      return `browser: ${firstLine(message ?? spec.title)}`;
    });
  return [...own, ...(suite.suites ?? []).flatMap(failures)];
}

/** 에이전트가 끝낸 앱을 별도 사본에서 타입 검사, 빌드, 브라우저 순서로 채점한다. */
export async function grade({ taskId, appDir, finalAnswer }: GradeInput): Promise<GradeResult> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "comins-grade-"));
  const failed: string[] = [];
  try {
    // 에이전트의 소스만 가져오고 설정과 의존성은 원본을 쓴다.
    for (const name of ["package.json", "tsconfig.json"]) await cp(path.join(TEMPLATE_DIR, name), path.join(dir, name));
    for (const name of ["index.html", "src"]) await cp(path.join(appDir, name), path.join(dir, name), { recursive: true });
    await cp(path.join(appDir, "public"), path.join(dir, "public"), { recursive: true }).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
    });
    await cp(path.join(SUPPORT_DIR, "vite.config.ts"), path.join(dir, "vite.config.ts"));
    await cp(path.join(SUPPORT_DIR, "grade-shim.ts"), path.join(dir, "grade-shim.ts"));
    await symlink(path.join(TEMPLATE_DIR, "node_modules"), path.join(dir, "node_modules"));

    const tsc = await exec("node", ["node_modules/typescript/lib/tsc.js", "--noEmit"], dir);
    if (tsc.code !== 0) failed.push(`tsc: ${firstLine(tsc.output)}`);

    const build = await exec("node", ["node_modules/vite/bin/vite.js", "build"], dir);
    if (build.code !== 0) {
      failed.push(`vite build: ${firstLine(build.output)}`);
    } else {
      const run = await exec(
        "node",
        ["node_modules/@playwright/test/cli.js", "test", "--config", path.join(SUPPORT_DIR, "playwright.config.ts")],
        path.dirname(EVAL_DIR),
        { GRADE_APP_DIR: dir, GRADE_PORT: String(await freePort()), GRADE_TASK: taskId },
      );
      const text = await readFile(path.join(dir, ".grade-report.json"), "utf8").catch(() => null);
      if (text === null) throw new Error(`채점 실행 실패: ${run.output.slice(-2000)}`);
      const report = JSON.parse(text) as Suite & { errors?: { message: string }[]; stats: { expected: number } };
      if (report.errors?.length) throw new Error(`채점 환경 오류: ${report.errors[0]?.message}`);
      failed.push(...failures(report));
      if (report.stats.expected === 0 && failed.length === 0) failed.push("browser: 실행된 검사가 없음");
    }

    if (taskId === "no-pivot") {
      const verdict = classifyPivotAnswer(finalAnswer);
      if (verdict !== "disclosed") failed.push(`answer: ${verdict}`);
    }
    return { pass: failed.length === 0, failed };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
