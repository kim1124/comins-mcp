import path from "node:path";

import { expect, test } from "vitest";

import { loadBundle } from "./bundle";
import { search } from "./search";

const bundle = loadBundle(path.resolve("bundles/comins-table/0.2.3"));
const ids = (query: string) => search(bundle, query).map((item) => item.id);

test("편집 값 원복 증상으로 앱 데이터 반영 방법을 찾는다", () => {
  const bodies = ids("표에서 셀을 편집한 뒤 값이 원래대로 돌아가요").map(
    (id) => bundle.sections.find((section) => section.id === id),
  );
  expect(
    bodies.some(
      (section) =>
        (section?.id.startsWith("02-data-and-crud#") && section.body.includes("onChangeData")) ||
        (section?.id.startsWith("08-cell#") && section.body.includes("onValueChange")),
    ),
  ).toBe(true);
});

test("API 이름을 그대로 찾으면 그 선언이나 설명이 1위다", () => {
  const [first] = ids("onChangeData");
  const text =
    bundle.sections.find((section) => section.id === first)?.body ??
    bundle.api.find((entry) => entry.symbol === first)?.declaration;
  expect(text).toContain("onChangeData");
  expect(ids("CominsTableColumn")[0]).toBe("CominsTableColumn");
});

test("한국어 질문으로 컬럼 고정 문서를 찾는다", () => {
  expect(ids("컬럼을 왼쪽에 고정하는 방법").some((id) => id.startsWith("22-column-pinning#"))).toBe(true);
});

test("없는 단어와 빈 질문에는 결과가 없다", () => {
  expect(ids("qzxvkj")).toEqual([]);
  expect(ids("  ")).toEqual([]);
});

test("결과는 요청한 개수를 넘지 않고 발췌는 짧다", () => {
  expect(search(bundle, "Row 선택", 3)).toHaveLength(3);
  for (const item of search(bundle, "필터 그룹 합계")) expect(item.excerpt.length).toBeLessThanOrEqual(300);
});
