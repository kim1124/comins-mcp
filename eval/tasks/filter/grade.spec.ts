import type { Page } from "@playwright/test";

import { expect, leafRows, table, test, usage } from "../../support/fixtures";

const amountFilter = (app: Page) =>
  table(app)
    .getByRole("columnheader")
    .filter({ hasText: "금액" })
    .locator('[data-testid^="column-filter-trigger-"]');

const AMOUNTS: Record<string, string> = { 한빛상사: "99", 푸른무역: "100", 새봄유통: "101", 가온물산: "250" };

async function expectRows(app: Page, customers: string[]) {
  await expect(leafRows(app)).toHaveCount(customers.length);
  for (const [index, customer] of customers.entries()) {
    await expect(leafRows(app).nth(index)).toContainText(customer);
    await expect(leafRows(app).nth(index), "원본 금액").toContainText(AMOUNTS[customer]!);
  }
}

test("헤더 필터로 금액을 거르고 해제한다", async ({ app }) => {
  expect((await usage(app)).props, "columnFiltering 사용").toContain("columnFiltering");
  await expectRows(app, ["한빛상사", "푸른무역", "새봄유통", "가온물산"]);

  await amountFilter(app).click();
  await app.locator('select[data-testid^="column-filter-operator-"]').selectOption("greaterThan");
  const value = app.locator('input[data-testid^="column-filter-value-"]').first();
  await value.fill("100");
  await expectRows(app, ["새봄유통", "가온물산"]);

  await value.fill("200");
  await expectRows(app, ["가온물산"]);

  await app.locator('[data-testid^="column-filter-clear-"]').click();
  await expectRows(app, ["한빛상사", "푸른무역", "새봄유통", "가온물산"]);
});
