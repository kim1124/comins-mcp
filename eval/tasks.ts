import { createHash } from "node:crypto";
import { cp, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const EVAL_DIR = path.dirname(fileURLToPath(import.meta.url));
export const TASKS_DIR = path.join(EVAL_DIR, "tasks");
export const TEMPLATE_DIR = path.join(EVAL_DIR, "template");
export const SUPPORT_DIR = path.join(EVAL_DIR, "support");
export const LOCK_FILE = path.join(EVAL_DIR, "tasks.lock.json");

export async function listTasks(): Promise<string[]> {
  const entries = await readdir(TASKS_DIR, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
}

/** 공통 앱에 과제의 시작 소스를 얹는다. node_modules는 호출한 쪽이 준비한다. */
export async function writeStartApp(taskId: string, dir: string): Promise<void> {
  await cp(TEMPLATE_DIR, dir, {
    recursive: true,
    filter: (source) => !path.relative(TEMPLATE_DIR, source).split(path.sep).includes("node_modules"),
  });
  await cp(path.join(TASKS_DIR, taskId, "app"), dir, { recursive: true });
}

export async function listFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries
      .filter((entry) => !["node_modules", ".DS_Store"].includes(entry.name))
      .map((entry) => {
        const file = path.join(dir, entry.name);
        return entry.isDirectory() ? listFiles(file) : [file];
      }),
  );
  return nested.flat().sort();
}

export async function hashPaths(paths: string[]): Promise<string> {
  const hash = createHash("sha256");
  for (const root of paths) {
    const files = (await readdir(root).catch(() => null)) === null ? [root] : await listFiles(root);
    for (const file of files) {
      hash.update(path.relative(EVAL_DIR, file)).update("\0").update(await readFile(file)).update("\0");
    }
  }
  return hash.digest("hex");
}

/** 과제별 해시와 모든 과제가 공유하는 채점 환경의 해시. */
export async function taskHashes(): Promise<Record<string, string>> {
  const hashes: Record<string, string> = {
    _shared: await hashPaths([
      TEMPLATE_DIR,
      SUPPORT_DIR,
      path.join(EVAL_DIR, "answer.ts"),
      path.join(EVAL_DIR, "grade.ts"),
      path.join(EVAL_DIR, "env.ts"),
    ]),
  };
  for (const taskId of await listTasks()) hashes[taskId] = await hashPaths([path.join(TASKS_DIR, taskId)]);
  return hashes;
}
