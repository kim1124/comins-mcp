import { expect, test as base, type Page } from "@playwright/test";

type Usage = { renders: number; props: string[]; pivot: string[] };

export { expect };

export const test = base.extend<{ app: Page }>({
  app: async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    await use(page);
    expect(errors, "실행 중 오류").toEqual([]);
  },
});

export const table = (page: Page) => page.locator(".comins-table").first();
export const leafRows = (page: Page) => table(page).locator("tr[data-comins-row-data-index]");

export const usage = (page: Page) =>
  page.evaluate(() => (window as unknown as { __cominsUsage?: Usage }).__cominsUsage ?? { renders: 0, props: [], pivot: [] });
