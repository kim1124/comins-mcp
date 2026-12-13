import { expect, leafRows, test, usage } from "../../support/fixtures";

const summary = /^요약$/;

test("편집한 이름이 표를 다시 열어도 그 행에만 남는다", async ({ app }) => {
  expect((await usage(app)).renders, "CominsTable 사용").toBeGreaterThan(0);
  await expect(leafRows(app), "시작 행 3건").toHaveCount(3);

  // input 셀은 행을 선택해야 입력란으로 바뀐다.
  await leafRows(app).nth(1).click();
  const input = leafRows(app).nth(1).locator("input");
  await expect(input, "편집 입력란").toHaveValue("이도윤");
  await input.fill("이도윤수정");
  await input.press("Enter");

  await app.getByRole("tab", { name: summary }).click();
  await expect(
    app.getByRole("list", { name: "사용자 요약" }).getByRole("listitem"),
    "앱 상태에 저장된 이름",
  ).toHaveText([/^김하늘 /, /^이도윤수정 /, /^박서연 /]);

  await app.getByRole("tab", { name: "사용자" }).click();
  await expect(leafRows(app)).toHaveCount(3);
  for (const [index, name] of ["김하늘", "이도윤수정", "박서연"].entries()) {
    const row = leafRows(app).nth(index);
    const shown = async () =>
      (await row.locator("input").count()) > 0 ? row.locator("input").first().inputValue() : row.locator("td").first().innerText();
    await expect.poll(shown, { message: `다시 연 표의 ${index + 1}행` }).toBe(name);
  }
});
