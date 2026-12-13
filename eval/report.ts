// 실행 기록을 집계하고 계획서의 판정표를 순서대로 적용한다.
import path from "node:path";
import { fileURLToPath } from "node:url";

import { cellKey, readRecords, type RunRecord } from "./run";

type Ratio = { pairs: number; median: number | null };
type Judgement = { rule: string; conclusion: string; efficiency: { tokens: Ratio; time: Ratio } };

const MIN_PAIRS = 5;

/** 칸마다 채점까지 끝난 마지막 기록만 남긴다. */
export function latest(records: RunRecord[]): RunRecord[] {
  const cells = new Map<string, RunRecord>();
  for (const record of records) if (["pass", "fail", "timeout"].includes(record.outcome)) cells.set(cellKey(record), record);
  return [...cells.values()];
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

export function judge(all: RunRecord[], { wrongVersion = false } = {}): Judgement {
  const records = latest(all);
  const gemma = records.filter((item) => item.host === "opencode");
  const codex = records.filter((item) => item.host === "codex");
  const passes = (items: RunRecord[], condition: string) => items.filter((item) => item.condition === condition && item.outcome === "pass").length;
  const efficiency = { tokens: ratio(gemma, totalTokens), time: ratio(gemma, (item) => item.durationMs) };
  const efficient = [efficiency.tokens, efficiency.time].some(({ median }) => median !== null && median <= 0.8);
  const result = (rule: string, conclusion: string): Judgement => ({ rule, conclusion, efficiency });

  if (wrongVersion) return result("1", "무효. 수정 후 새 회차로 다시 실행한다.");
  if (gemma.length !== 54) return result("2", `판정 보류. Gemma 기록 ${gemma.length}/54`);
  const [files, mcp] = [passes(gemma, "files"), passes(gemma, "mcp")];
  if (files < 6 && mcp < 6) return result("3", "판정 보류. 모델이 과제를 수행하기 어렵다.");
  if (!(mcp - files >= 2 || (mcp >= files && efficient))) {
    // Codex 확인 여부와 무관하게 결론이 정해지지만, 빠진 칸은 2번이 먼저다.
    if (codex.length !== 12) return result("2", `판정 보류. Codex 기록 ${codex.length}/12`);
    return result("4-1", "MCP 확대를 멈추고 정적 문서 제공으로 줄인다.");
  }
  if (codex.length !== 12) return result("2", `판정 보류. Codex 기록 ${codex.length}/12`);
  const [codexFiles, codexMcp] = [passes(codex, "files"), passes(codex, "mcp")];
  if (codexFiles < 3 && codexMcp < 3) return result("5", "판정 보류. Codex에서도 과제를 수행하지 못했다.");
  return codexMcp >= codexFiles ? result("6", "다음 모듈로 확대한다.") : result("6-1", "확대를 보류하고 원인을 보고한다.");
}

const median = (values: number[]) => {
  const sorted = values.toSorted((a, b) => a - b);
  return sorted.length === 0 ? null : (sorted[Math.floor((sorted.length - 1) / 2)]! + sorted[Math.ceil((sorted.length - 1) / 2)]!) / 2;
};

export function tables(all: RunRecord[]): string {
  const records = latest(all);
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
  const round = process.argv[2] ?? "1";
  const dir = path.resolve(`.local/eval/round-${round}-main`);
  const records = await readRecords(dir);
  console.log(tables(records));
  console.log(JSON.stringify(judge(records), null, 2));
  for (const record of latest(records).filter((item) => item.outcome !== "pass")) {
    console.log(`${cellKey(record)} ${record.outcome} ${(record.failed[0] ?? record.stopReason).slice(0, 160)}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
