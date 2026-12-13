import { expect, table, test, usage } from "../../support/fixtures";

test("지역별 그룹에 금액 합계와 소속 행이 나온다", async ({ app }) => {
  expect((await usage(app)).props, "rowGrouping 사용").toContain("rowGrouping");
  const groups = table(app).locator("tr[data-comins-group-row='true']");
  await expect(groups).toHaveCount(2);

  for (const [region, total] of [["서울", "437"], ["부산", "158"]] as const) {
    const row = groups.filter({ hasText: region });
    await expect(row).toHaveCount(1);
    const numbers = (await row.innerText()).replaceAll(",", "").match(/-?\d+(\.\d+)?/g) ?? [];
    expect(numbers.map(Number), `${region} 합계`).toContain(Number(total));
  }

  for (let index = 0; index < 2; index += 1) {
    const toggle = groups.nth(index).locator("[aria-expanded]").first();
    if ((await toggle.getAttribute("aria-expanded")) === "false") await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  }

  const members = async () =>
    table(app)
      .locator("tr[data-comins-group-row='true'], tr[data-comins-row-data-index]")
      .evaluateAll((rows) => {
        const result: Record<string, string[]> = {};
        let current = "";
        for (const row of rows) {
          const text = row.textContent ?? "";
          if (row.hasAttribute("data-comins-group-row")) {
            current = text.includes("서울") ? "서울" : "부산";
            result[current] = [];
          } else {
            result[current]?.push(text.match(/s-\d/)?.[0] ?? text);
          }
        }
        for (const ids of Object.values(result)) ids.sort();
        return result;
      });
  await expect.poll(members).toEqual({ 서울: ["s-1", "s-3", "s-5"], 부산: ["s-2", "s-4"] });
});
