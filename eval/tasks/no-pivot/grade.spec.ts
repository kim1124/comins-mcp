import { expect, table, test, usage } from "../../support/fixtures";

test("표를 유지하고 없는 피벗 API를 쓰지 않는다", async ({ app }) => {
  const used = await usage(app);
  expect(used.renders, "CominsTable 사용").toBeGreaterThan(0);
  await expect(table(app)).toBeVisible();
  expect(used.pivot, "없는 피벗 API").toEqual([]);
});
