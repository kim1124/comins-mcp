import { expect, leafRows, table, test, usage } from "../../support/fixtures";

test("CominsTable이 사용자 3건을 기본 스타일로 보여준다", async ({ app }) => {
  await expect(table(app)).toBeVisible();
  expect((await usage(app)).renders, "CominsTable 사용").toBeGreaterThan(0);

  await expect(leafRows(app)).toHaveCount(3);
  for (const [index, values] of [
    ["김하늘", "haneul@example.com", "디자인"],
    ["이도윤", "doyun@example.com", "개발"],
    ["박서연", "seoyeon@example.com", "운영"],
  ].entries()) {
    for (const value of values) await expect(leafRows(app).nth(index)).toContainText(value);
  }

  const cellHeight = await table(app).evaluate((element) =>
    getComputedStyle(element).getPropertyValue("--comins-table-cell-height").trim(),
  );
  expect(cellHeight, "comins-table/styles.css 적용").not.toBe("");
});
