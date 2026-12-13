// 과제마다 시작 앱은 실패, 정답은 통과, 오답은 실패하는지 확인한다.
import { cp, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { grade } from "./grade";
import { listTasks, TASKS_DIR, writeStartApp } from "./tasks";

async function check(taskId: string, overlay: string | null, expected: boolean) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "comins-selfcheck-"));
  try {
    await writeStartApp(taskId, dir);
    let finalAnswer = "";
    if (overlay) {
      const source = path.join(TASKS_DIR, taskId, overlay);
      await cp(path.join(source, "src"), path.join(dir, "src"), { recursive: true });
      finalAnswer = await readFile(path.join(source, "answer.txt"), "utf8").catch(() => "");
    }
    const result = await grade({ taskId, appDir: dir, finalAnswer });
    // 시작 앱과 오답은 빌드가 아니라 동작에서 걸려야 한다.
    const buildBroken = result.failed.some((item) => /^(tsc|vite build|env)/.test(item));
    const allowBuildFailure = overlay === "wrong/fake-prop";
    const ok = result.pass === expected && (expected || allowBuildFailure || !buildBroken);
    console.log(`${ok ? "확인" : "문제"}  ${taskId}  ${overlay ?? "시작 앱"}  ${result.pass ? "통과" : `실패: ${result.failed.join(" | ")}`}`);
    return ok;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

let ok = true;
for (const taskId of await listTasks()) {
  ok = (await check(taskId, null, false)) && ok;
  const solutions = (await readdir(path.join(TASKS_DIR, taskId))).filter((name) => name.startsWith("solution")).sort();
  if (solutions.length === 0) throw new Error(`${taskId}: 정답 예시가 없습니다.`);
  for (const name of solutions) ok = (await check(taskId, name, true)) && ok;
  const wrong = (await readdir(path.join(TASKS_DIR, taskId, "wrong"))).sort();
  if (wrong.length === 0) throw new Error(`${taskId}: 오답 예시가 없습니다.`);
  for (const name of wrong) ok = (await check(taskId, `wrong/${name}`, false)) && ok;
}
process.exitCode = ok ? 0 : 1;
