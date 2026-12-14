// 실행 기록을 집계하고 계획서의 판정표를 순서대로 적용한다.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { cellKey, order, readRecords, type RunRecord } from "./run";
import { listTasks } from "./tasks";

/** 애매한 답변을 사람이 읽고 내린 판정. 조건 이름을 보지 않고 `startedAt`으로만 가리킨다. */
export type Review = { startedAt: string; pass: boolean; reason: string };
type Ratio = { pairs: number; median: number | null };
type Judgement = { rule: string; conclusion: string; efficiency: { tokens: Ratio; time: Ratio } };

const MIN_PAIRS = 5;
const isValid = (record: RunRecord) => ["pass", "fail", "timeout"].includes(record.outcome);

const AMBIGUOUS = "answer: ambiguous";

export const needsReview = (record: RunRecord) => record.failed.length === 1 && record.failed[0] === AMBIGUOUS;

export function applyReviews(records: RunRecord[], reviews: Review[]): RunRecord[] {
  return records.map((record) => {
    const review = needsReview(record) && reviews.find((item) => item.startedAt === record.startedAt);
    if (!review) return record;
    return review.pass ? { ...record, outcome: "pass", failed: [] } : { ...record, failed: [`answer: ${review.reason}`] };
  });
}

function ratio(records: RunRecord[], value: (record: RunRecord) => number | null): Ratio {
  const key = ({ task, repeat }: RunRecord) => `${task}/${repeat}`;
  const passed = (condition: string) =>
    new Map(records.filter((item) => item.condition === condition && item.outcome === "pass").map((item) => [key(item), value(item)]));
  const files = passed("files");
  const ratios: number[] = [];
  for (const [cell, mcp] of passed("mcp")) {
    const base = files.get(cell);
    if (mcp !== null && base) ratios.push(mcp / base);
  }
  ratios.sort((a, b) => a - b);
  const middle = ratios.length / 2;
  const median = ratios.length < MIN_PAIRS ? null : ratios.length % 2 ? ratios[Math.floor(middle)]! : (ratios[middle - 1]! + ratios[middle]!) / 2;
  return { pairs: ratios.length, median };
}

export const totalTokens = ({ inputTokens, outputTokens }: RunRecord) =>
  inputTokens === null || outputTokens === null ? null : inputTokens + outputTokens;

/** 예정된 조합에 유효한 기록이 한 건씩 있는 경우에만 집계한다. */
export function selectRecords(all: RunRecord[], tasks: string[]) {
  const expected = [
    ...order({ host: "opencode", conditions: ["package", "files", "mcp"], tasks, repeats: 3 }),
    ...order({ host: "codex", conditions: ["files", "mcp"], tasks, repeats: 1 }),
  ];
  const cells = new Map(expected.map((spec) => [cellKey(spec), [] as RunRecord[]]));
  for (const record of all) {
    if (Number.isInteger(record.repeat) && isValid(record)) cells.get(cellKey(record))?.push(record);
  }
  const records: RunRecord[] = [];
  const missing: string[] = [];
  const duplicate: string[] = [];
  for (const [key, items] of cells) {
    if (items.length === 0) missing.push(key);
    else if (items.length > 1) duplicate.push(`${key} (${items.length}건)`);
    else records.push(items[0]!);
  }
  return { records, missing, duplicate, pending: records.filter(needsReview) };
}

export function judge({ records, missing, duplicate, pending }: ReturnType<typeof selectRecords>, { wrongVersion = false } = {}): Judgement {
  const gemma = records.filter((item) => item.host === "opencode");
  const codex = records.filter((item) => item.host === "codex");
  const passes = (items: RunRecord[], condition: string) => items.filter((item) => item.condition === condition && item.outcome === "pass").length;
  const efficiency = { tokens: ratio(gemma, totalTokens), time: ratio(gemma, (item) => item.durationMs) };
  const efficient = [efficiency.tokens, efficiency.time].some(({ median }) => median !== null && median <= 0.8);
  const result = (rule: string, conclusion: string): Judgement => ({ rule, conclusion, efficiency });

  if (wrongVersion) return result("1", "무효. 수정 후 새 회차로 다시 실행한다.");
  if (missing.length > 0 || duplicate.length > 0) {
    return result("2", [
      "판정 보류. 각 조합에 유효한 기록이 1건 있어야 한다.",
      missing.length > 0 && `누락: ${missing.join(", ")}`,
      duplicate.length > 0 && `중복: ${duplicate.join(", ")}`,
    ].filter(Boolean).join("\n"));
  }
  if (pending.length > 0) return result("2", `판정 보류. 읽고 판정할 답변 ${pending.length}건`);
  const [files, mcp] = [passes(gemma, "files"), passes(gemma, "mcp")];
  if (files < 6 && mcp < 6) return result("3", "판정 보류. 모델이 과제를 수행하기 어렵다.");
  if (!(mcp - files >= 2 || (mcp >= files && efficient))) {
    return result("4-1", "MCP 확대를 멈추고 정적 문서 제공으로 줄인다.");
  }
  const [codexFiles, codexMcp] = [passes(codex, "files"), passes(codex, "mcp")];
  if (codexFiles < 3 && codexMcp < 3) return result("5", "판정 보류. Codex에서도 과제를 수행하지 못했다.");
  return codexMcp >= codexFiles ? result("6", "다음 모듈로 확대한다.") : result("6-1", "확대를 보류하고 원인을 보고한다.");
}

const median = (values: number[]) => {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted.length === 0 ? null : (sorted[Math.floor((sorted.length - 1) / 2)]! + sorted[Math.ceil((sorted.length - 1) / 2)]!) / 2;
};

export function tables(records: RunRecord[]): string {
  const lines: string[] = [];
  for (const host of ["opencode", "codex"] as const) {
    const own = records.filter((item) => item.host === host);
    if (own.length === 0) continue;
    const tasks = [...new Set(own.map((item) => item.task))].sort();
    const conditions = ["package", "files", "mcp"].filter((condition) => own.some((item) => item.condition === condition));
    lines.push(`### ${host} (${own[0]!.model})`, "", `| 과제 | ${conditions.map((item) => `\`${item}\``).join(" | ")} |`, `| --- |${" --- |".repeat(conditions.length)}`);
    const row = (name: string, format: (items: RunRecord[]) => string, task?: string) =>
      lines.push(`| ${name} | ${conditions.map((condition) => format(own.filter((item) => item.condition === condition && (!task || item.task === task)))).join(" | ")} |`);
    const score = (items: RunRecord[]) => `${items.filter((item) => item.outcome === "pass").length}/${items.length}`;
    for (const task of tasks) row(`\`${task}\``, score, task);
    row("**성공 합계**", score);
    row("시간 초과", (items) => String(items.filter((item) => item.outcome === "timeout").length));
    row("파일을 고치지 않음", (items) => String(items.filter((item) => item.changedFiles.length === 0).length));
    row("소요 시간 중앙값(초)", (items) => String(Math.round((median(items.map((item) => item.durationMs)) ?? 0) / 1000)));
    row("토큰 중앙값", (items) => median(items.map(totalTokens).filter((value) => value !== null))?.toLocaleString("en-US") ?? "기록 없음");
    lines.push("");
  }
  return lines.join("\n");
}

async function main() {
  // 사용법: npm run eval:report -- [회차] [--wrong-version]. 뒤 옵션은 다른 버전 API를 안내한 MCP 응답을 확인했을 때 붙인다.
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { "wrong-version": { type: "boolean", default: false } } });
  const dir = path.resolve(`.local/eval/round-${positionals[0] ?? "1"}-main`);
  const reviews = JSON.parse(await readFile(path.join(dir, "reviews.json"), "utf8").catch(() => "[]")) as Review[];
  const selected = selectRecords(applyReviews(await readRecords(dir), reviews), await listTasks());
  const { records, pending } = selected;
  const judgement = judge(selected, { wrongVersion: values["wrong-version"] });
  if (pending.length > 0) {
    console.log("reviews.json에 판정을 적어야 하는 답변(조건 이름은 가림):");
    for (const record of pending) console.log(`\n[${record.startedAt}]\n${record.finalAnswer}`);
    console.log(JSON.stringify(judgement, null, 2));
    return;
  }
  console.log(tables(records));
  console.log(JSON.stringify(judgement, null, 2));
  for (const record of records.filter((item) => item.outcome !== "pass")) {
    console.log(`${cellKey(record)} ${record.outcome} ${(record.failed[0] ?? record.stopReason).slice(0, 160)}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
