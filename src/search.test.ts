import path from "node:path";

import { describe, expect, test } from "vitest";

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

// 1회차 평가에서 가이드가 타입 선언에 밀렸던 짧은 질문과, 검토에서 나온 질문 유형이다.
test.each([
  ["Table component", "01-quick-start#"],
  ["How to render a basic table with data", "01-quick-start#"],
  ["처음 시작하는 방법", "01-quick-start#"],
  ["filter", "21-column-filtering#"],
  ["column filter", "21-column-filtering#"],
  ["how to update cell value", "02-data-and-crud#"],
  ["column pinning", "22-column-pinning#"],
  ["CominsTable column pinning", "22-column-pinning#"],
])("일반 질문은 가이드를 3위 안에 준다: %s", (query, guide) => {
  expect(ids(query).slice(0, 3).some((id) => id.startsWith(guide))).toBe(true);
});

test("함수 이름을 풀어 쓴 질문은 그 선언을 먼저 준다", () => {
  expect(ids("set column filter values")[0]).toBe("setCominsColumnFilterValues");
  expect(ids("move row to group")[0]).toBe("moveCominsRowToGroup");
  expect(ids("move row group")[0]).toBe("moveCominsRowGroup");
});

test("일반 단어와 겹치는 말이 있어도 찾는 주제를 잃지 않는다", () => {
  expect(ids("fix pagination bug")[0]).toMatch(/pagination/);
  expect(ids("행 확장 사용법")[0]).toMatch(/expand/);
  expect(ids("CominsTable components").some((id) => id.startsWith("08-cell#"))).toBe(true);
});

test.each(["edit", "셀을 수정하고 탭을 바꾸면 값이 사라져요", "how to persist edited cell values in app state"])(
  "편집 값 유지 질문은 데이터 소유권 절을 준다: %s",
  (query) => expect(ids(query)).toContain("02-data-and-crud#데이터-소유권과-화면-상태"),
);

// 편집, 유지, components 별칭이 다른 기능의 질문까지 끌어가지 않아야 한다.
test.each([
  ["How do I reset pagination?", "pagination"],
  ["keep selected rows across page changes", "selection"],
  ["Reset my theme", "theme|styling"],
  ["How can I edit the header label?", "header"],
  ["Can I edit an Excel export style?", "export"],
  ["loading state components", "loading"],
  ["How do I use custom components for empty rows?", "loading"],
])("다른 기능의 문서를 먼저 준다: %s", (query, topic) => {
  expect(ids(query).filter((id) => new RegExp(`^\\d+-[a-z-]*(${topic})`).test(id))).not.toEqual([]);
});

describe("0.2.5의 일상적인 한국어 질문", () => {
  const latest = loadBundle(path.resolve("bundles/comins-table/0.2.5"));
  test.each([
    ["목록을 한 페이지에 10행씩 표시하려면 CominsTable에 어떤 설정을 넘기면 돼? 첫 페이지 값도 알려줘.", "05-pagination"],
    ["가로로 스크롤해도 상품명 열은 왼쪽, 상태 열은 오른쪽에 계속 보이게 하려면 어떻게 설정해?", "22-column-pinning"],
    ["virtual scroll row height line break", "24-auto-row-height"],
    ["paging", "05-pagination"],
    ["페이지가 새로고침될 때 열 너비 복원", "22-column-pinning"],
    ["페이지 로딩 중 기존 행을 유지하려면", "13-loading-empty"],
    ["한 페이지에 몇 개의 항목을 표시하는지 결정하는 옵션", "05-pagination"],
  ])("%s", (query, guide) => {
    expect(search(latest, query).map((item) => item.id.split("#")[0])).toContain(guide);
  });
  test("문장 안의 API 이름은 그 선언을 먼저 준다", () => {
    expect(search(latest, "CominsViewportDatasource 타입에서 필수 속성과 선택 속성을 구분해서 알려줘.")[0]?.id).toBe("CominsViewportDatasource");
  });
});
