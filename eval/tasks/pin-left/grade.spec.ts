import { expect, leafRows, table, test, usage } from "../../support/fixtures";

test("가로로 스크롤해도 이름 셀이 왼쪽에 남는다", async ({ app }) => {
  expect((await usage(app)).renders, "CominsTable 사용").toBeGreaterThan(0);
  const row = leafRows(app).first();
  const name = row.locator("td").filter({ hasText: "김하늘" });
  const department = row.locator("td").filter({ hasText: "디자인" });
  const nameBefore = (await name.boundingBox())!;
  const departmentBefore = (await department.boundingBox())!;

  await app.mouse.move(nameBefore.x + nameBefore.width + 100, nameBefore.y + nameBefore.height / 2);
  await app.mouse.wheel(300, 0);
  await expect
    .poll(async () => departmentBefore.x - (await department.boundingBox())!.x, { message: "일반 셀 이동" })
    .toBeGreaterThan(100);
  const scrolled = await table(app).evaluate((element) =>
    Math.max(element.scrollLeft, ...[...element.querySelectorAll("*")].map((child) => child.scrollLeft)),
  );
  expect(scrolled, "scrollLeft 증가").toBeGreaterThan(100);

  const nameAfter = (await name.boundingBox())!;
  expect(Math.abs(nameAfter.x - nameBefore.x), "이름 셀 x 차이").toBeLessThanOrEqual(1);
  const onTop = await name.evaluate((cell) => {
    const box = cell.getBoundingClientRect();
    const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    return hit !== null && (cell === hit || cell.contains(hit));
  });
  expect(onTop, "이름 셀이 가려지지 않음").toBe(true);
});
