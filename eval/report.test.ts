import { expect, test } from "vitest";

import { applyReviews, judge as judgeReport, selectRecords, tables } from "./report";
import type { RunRecord } from "./run";

const TASKS = ["add-table", "edit-revert", "filter", "group-sum", "no-pivot", "pin-left"];
const judge = (records: RunRecord[], options?: { wrongVersion: boolean }) => judgeReport(selectRecords(records, TASKS), options);

/** 조건별로 앞에서부터 `passes`개만 성공한 기록을 만든다. */
function cells(host: "opencode" | "codex", passes: Record<string, number>, extra: (condition: string) => Partial<RunRecord> = () => ({})) {
  const repeats = host === "opencode" ? 3 : 1;
  return Object.entries(passes).flatMap(([condition, count]) => {
    let left = count;
    return Array.from({ length: repeats }, (_, index) => index + 1).flatMap((repeat) =>
      TASKS.map((task) => ({
        host, condition, task, repeat, outcome: left-- > 0 ? "pass" : "fail", durationMs: 100, inputTokens: 100, outputTokens: 0, failed: [], changedFiles: [], ...extra(condition),
      }) as RunRecord),
    );
  });
}
const gemma = (files: number, mcp: number, extra?: (condition: string) => Partial<RunRecord>) => cells("opencode", { package: 3, files, mcp }, extra);
const codex = (files: number, mcp: number) => cells("codex", { files, mcp });

test.each([
  ["2 빠진 칸", [...gemma(9, 12).slice(1), ...codex(5, 5)], "2"],
  ["3 둘 다 6회 미만", [...gemma(5, 5), ...codex(5, 5)], "3"],
  ["4-1 차이 부족", [...gemma(9, 10), ...codex(5, 5)], "4-1"],
  ["4-1 MCP가 더 나쁨", [...gemma(10, 8), ...codex(5, 5)], "4-1"],
  ["5 Codex 둘 다 3회 미만", [...gemma(9, 11), ...codex(2, 2)], "5"],
  ["6 확대", [...gemma(9, 11), ...codex(5, 5)], "6"],
  ["6-1 Codex에서 뒤짐", [...gemma(9, 11), ...codex(5, 4)], "6-1"],
])("판정 %s", (_name, records, rule) => {
  expect(judge(records).rule).toBe(rule);
});

test("성공 수가 같아도 토큰이 20% 이상 줄면 다음 단계로 간다", () => {
  const cheap = (condition: string) => ({ inputTokens: condition === "mcp" ? 80 : 100 });
  expect(judge([...gemma(9, 9, cheap), ...codex(5, 5)]).rule).toBe("6");
});

test("함께 성공한 쌍이 5개보다 적으면 효율을 쓰지 않는다", () => {
  const missing = (condition: string) => ({ inputTokens: null, outputTokens: null, durationMs: condition === "mcp" ? 10 : 100 });
  const result = judge([...gemma(4, 4, missing), ...codex(5, 5)]);
  expect(result.efficiency.tokens).toMatchObject({ pairs: 0, median: null });
  expect(result.efficiency.time).toMatchObject({ pairs: 4, median: null });
});

test("env-error와 invalid는 칸을 채우지 않고 재실행 결과를 쓴다", () => {
  const records = [...gemma(9, 11), ...codex(5, 5)];
  const broken = { ...records[0]!, outcome: "env-error" } as RunRecord;
  expect(judge([broken, ...records]).rule).toBe("6");
  expect(judge([broken, ...records.slice(1)]).rule).toBe("2");
  expect(selectRecords([broken, ...records], TASKS).records).toHaveLength(66);
});

test("예정에 없는 칸은 빠진 칸을 채우지 못하고 누락 확인이 먼저다", () => {
  const extra = { ...gemma(9, 11)[0]!, repeat: 4 };
  expect(judge([...gemma(9, 11).slice(1), extra, ...codex(5, 5)]).rule).toBe("2");
  expect(judge(gemma(5, 5)).rule).toBe("2");
});

test("총건수가 같아도 예정에 없는 조합으로 누락을 숨길 수 없다", () => {
  const [first, ...rest] = gemma(9, 11);
  const [firstCodex, ...restCodex] = codex(5, 5);
  const result = judge([
    { ...first!, task: "unknown" }, ...rest,
    { ...firstCodex!, condition: "package" }, ...restCodex,
  ]);
  expect(result.rule).toBe("2");
  expect(result.conclusion).toContain("opencode/package/add-table/1");
  expect(result.conclusion).toContain("codex/files/add-table/1");
});

test("유효한 기록이 두 건이면 누락과 함께 중복 조합을 알린다", () => {
  const [first, second, ...rest] = gemma(9, 11);
  const result = judge([second!, { ...second!, outcome: "timeout" }, ...rest, ...codex(5, 5)]);
  expect(result.rule).toBe("2");
  expect(result.conclusion).toContain(`누락: ${first!.host}/package/add-table/1`);
  expect(result.conclusion).toContain("중복: opencode/package/edit-revert/1 (2건)");
  expect(judge([second!, { ...second!, outcome: "fail" }, first!, ...rest, ...codex(5, 5)]).rule).toBe("2");
});

test("애매한 답변은 사유와 함께 판정해야 집계된다", () => {
  const [first, ...rest] = gemma(9, 11);
  const unclear = { ...first!, outcome: "fail", failed: ["answer: ambiguous"], startedAt: "s1" } as RunRecord;
  const records = [unclear, ...rest, ...codex(5, 5)];
  expect(judge(records).rule).toBe("2");
  expect(selectRecords(records, TASKS).pending).toEqual([unclear]);
  const reviewed = applyReviews(records, [{ startedAt: "s1", pass: true, reason: "미지원을 알림" }]);
  expect(reviewed[0]!.outcome).toBe("pass");
  expect(judge(reviewed).rule).toBe("6");
  const other = { ...unclear, failed: ["browser: x", "answer: ambiguous"] };
  expect(applyReviews([other], [{ startedAt: "s1", pass: true, reason: "r" }])[0]!.outcome).toBe("fail");
});

test("예정 외·중복 조합은 판정, 표, 검토 목록에서 함께 빠진다", () => {
  const [first, ...rest] = [...gemma(9, 11), ...codex(5, 5)];
  const unclear = { ...first!, outcome: "fail", failed: ["answer: ambiguous"] } as RunRecord;
  const extra = { ...unclear, repeat: 4 };
  const selected = selectRecords([first!, ...rest, extra], TASKS);
  expect(judgeReport(selected).rule).toBe("6");
  expect(selected.pending).toEqual([]);
  expect(tables(selected.records)).toContain("| **성공 합계** | 3/18 | 9/18 | 11/18 |");

  const duplicate = selectRecords([first!, ...rest, unclear, extra], TASKS);
  expect(judgeReport(duplicate).rule).toBe("2");
  expect(duplicate.pending).toEqual([]);
  expect(tables(duplicate.records)).toContain("| **성공 합계** | 2/17 | 9/18 | 11/18 |");
});

test("다른 버전 안내가 확인되면 무효다", () => {
  expect(judge([...gemma(9, 11), ...codex(5, 5)], { wrongVersion: true }).rule).toBe("1");
});
