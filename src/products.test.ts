import { describe, expect, test } from "vitest";
import { loadViews } from "./bundle";
import { SOURCES } from "./sources";
import { createTools } from "./tools";

const views = SOURCES.flatMap(source => loadViews(`bundles/${source.package}/${source.version}`));
const tools = createTools([...views].reverse());
const products = views.filter(view => view.package !== "comins-table");

test("폴더 순서와 무관하게 기본값은 Table React이고 다른 제품으로 대체하지 않는다", () => {
  for (const version of ["0.2.3", "0.2.5", "0.2.6"]) expect(tools.resolve({ version }).data.contextId).toBe(`comins-table@${version}/react`);
  for (const [pkg, version] of [["comins-table", "0.2.7"], ["comins-capture", "0.0.3"], ["comins-sortable", "0.1.7"]]) {
    expect(tools.resolve({ package: pkg, version }).data.status).toBe("VERSION_NOT_INDEXED");
  }
  expect(tools.resolve({ package: "comins-grid-layout", version: "0.3.1", framework: "svelte" }).data.status).toBe("NO_EVIDENCE");
  expect(tools.resolve({ package: "comins-sortable", framework: "Vue" }).text).toContain('framework: "vue"');
  expect(() => tools.read({ contextId: "comins-sortable@0.1.8/angular", id: "SortableRoot" })).toThrow();
});

describe.each(products)("$package@$version/$framework", view => {
  const contextId = `${view.package}@${view.version}/${view.framework}`;
  test("시작 문서를 찾고 모든 절을 같은 출처와 버전으로 읽는다", () => {
    const first = tools.search({ contextId, query: "빠른 시작" }).data.items![0]!;
    const result = tools.read({ contextId, id: first.id }).data;
    expect(result.source).toContain("docs/ko/");
    for (const query of ["기본 예제", "사용 방법", "get started"]) {
      expect(tools.search({ contextId, query }).data.items?.[0]?.id).toBe(first.id);
    }
    expect(result.body).not.toContain("comins-table");
    if (view.package === "comins-grid-layout" && view.framework === "vue") expect(result.body).toContain("comins-grid-layout/vue");
    if (view.package === "comins-capture") {
      expect(result.body).toContain("comins-capture@0.0.2");
      expect(result.source).toContain("8feb196");
      expect(view.commit).toMatch(/^79a40ad/);
    }
    for (const { id } of view.sections) {
      const reply = tools.read({ contextId, id });
      expect(reply.data.status).toBe("OK");
      expect(reply.data.version).toBe(`${view.package}@${view.version}`);
      expect(reply.text).not.toMatch(/comins-table\/styles\.css|127\.0\.0\.1|localhost:\d+/);
    }
  });
  test("최신 버전의 한국어 질문을 지원 문서에서 찾는다", () => {
    const find = (query: string) => tools.search({ contextId, query }).data.items![0]!.id;
    if (view.package === "comins-grid-layout") {
      expect(find("열 변경 후 배치 저장 복원")).toMatch(/^05-persistence#/);
      expect(find("무한대 너비")).toContain("배치-검증");
      expect(view.sections.some(s => s.heading === "위젯 모델")).toBe(true);
      expect(view.sections.some(s => s.body.includes("resizeDashboardWidget"))).toBe(true);
      if (view.framework !== "react") expect(view.sections.some(s => s.body.includes("```tsx"))).toBe(false);
    } else if (view.package === "comins-sortable") {
      expect(find("복제할 때 라디오 선택 유지")).toContain("라디오-미리보기");
      const quick = tools.read({ contextId, id: "01-quick-start#빠른-시작" }).text;
      expect(quick).toContain("npm install comins-sortable");
      if (view.framework !== "react") expect(quick).not.toContain("comins-sortable/react");
    } else {
      expect(find("PNG 이미지 저장")).toContain("첫-캡처와-파일-저장");
    }
  });
  test("다른 제품의 절과 선언을 가져오지 않는다", () => {
    for (const id of ["22-column-pinning#column-pinning", "CominsTable"]) {
      expect(tools.read({ contextId, id }).data.status).toBe("NO_EVIDENCE");
    }
  });
});

test("동명 API와 예제 코드를 어댑터별로 격리한다", () => {
  const read = (contextId: string, id: string) => tools.read({ contextId, id }).data;
  const vue = "comins-sortable@0.1.8/vue";
  expect(read(vue, "04-react#react-어댑터").status).toBe("NO_EVIDENCE");
  expect(read(vue, "SortableRootProps").status).toBe("NO_EVIDENCE");
  expect(tools.search({ contextId: vue, query: "SortableRootProps" }).data.message).toContain("없습니다");
  const layoutVue = "comins-grid-layout@0.3.1/vue";
  for (const id of ["09-lazy-rendering#지연-렌더링", "13-styling-accessibility-and-boundaries#스타일-접근성-지원-경계"]) {
    const { status, body } = read(layoutVue, id);
    expect(status).toBe("OK");
    expect(body).not.toMatch(/renderWidget|React DOM/);
  }
  expect(read(vue, "VueSortableRootProps").body).toContain("comins-sortable/vue");
  expect(read("comins-sortable@0.1.8/svelte", "createSortableScope").body).not.toContain("comins-sortable/core");
  expect(read("comins-sortable@0.1.8/core", "createSortableScope").body).toContain("comins-sortable/core");
  expect(read("comins-grid-layout@0.3.1/core", "DashboardGrid").status).toBe("NO_EVIDENCE");
  const grid = read("comins-grid-layout@0.3.1/vue", "DashboardGrid");
  expect(grid.body).toContain("declare const __VLS_export:");
  expect(grid.body).not.toContain("DashboardWidgetShell.vue.d.ts");
  expect(read("comins-capture@0.0.2/vue", "03-frameworks#react").status).toBe("NO_EVIDENCE");
});

test.each(["vue", "svelte", "vanilla"])("Sortable %s에 React 예제와 함께 실린 공통 계약을 남긴다", (framework) => {
  const contextId = `comins-sortable@0.1.8/${framework}`;
  const handle = tools.read({ contextId, id: "09-handle-acceptance#전체-예제" });
  expect(handle.data.status).toBe("OK");
  expect(handle.data.body).toContain("activationDistance");
  expect(handle.data.body).toContain(".drag-handle {");
  expect(handle.data.body).toContain("React 예제 코드는 뺐습니다");
  expect(tools.read({ contextId, id: "08-copy-clone#전체-예제" }).data.body).toContain("copyElement(source, context)");
  expect(tools.read({ contextId, id: "16-advanced-sorting#전체-예제" }).data.status).toBe("NO_EVIDENCE");
  const { sections } = views.find(view => view.package === "comins-sortable" && view.framework === framework)!;
  for (const { body } of sections) expect(body).not.toMatch(/```tsx|from ['"]comins-sortable\/react['"]/);
});

test("저장소 개발용 안내와 지난 후보의 검증 기록은 싣지 않는다", () => {
  for (const { package: pkg, sections } of products) {
    const ids = sections.map(section => section.id);
    expect(ids.filter(id => /playground#|^10-site-integration#|저장소에서-실행|샘플-출력|03-frameworks#재현|로컬-실행|실행-예제|#2026-|후보|과거-증거|게시-전/.test(id))).toEqual([]);
    if (pkg === "comins-capture") expect(ids).toContain("08-browser-support#제공-범위-0-0-1-0-0-2-공통");
  }
});

test.each([
  ["comins-sortable@0.1.8/vue", "드래그 손잡이만 잡고 끌게 하고 싶어", /^09-handle-acceptance#/],
  ["comins-sortable@0.1.8/react", "drag handle", /^09-handle-acceptance#/],
  ["comins-sortable@0.1.8/react", "항목을 끌어도 순서가 다시 돌아가요", /^(04-react|14-lifecycle-errors)#/],
  ["comins-grid-layout@0.3.1/react", "특정 위젯 고정", /^0[23]-.*#(위젯-모델|위젯-조작과-액션)$/],
  ["comins-capture@0.0.2/react", "해상도를 높이려면", /출력-크기-변경|크기-용지|배율/],
])("%s: %s", (contextId, query, expected) => {
  const ids = tools.search({ contextId, query }).data.items!.slice(0, 3).map(item => item.id);
  expect(ids.some(id => expected.test(id)), ids.join(", ")).toBe(true);
});

test("Sortable 빠른 시작은 고른 환경의 설치 명령과 공통 계약을 함께 준다", () => {
  for (const framework of ["vue", "svelte", "vanilla", "core"]) {
    const contextId = `comins-sortable@0.1.8/${framework}`;
    const { body } = tools.read({ contextId, id: "01-quick-start#빠른-시작" }).data;
    expect(body).toContain("state-not-committed");
    expect(body).toContain("comins-sortable/styles.css");
    expect(body).not.toMatch(/git clone|react-dom/);
    expect(tools.search({ contextId, query: "설치" }).data.items![0]!.id).toBe("01-quick-start#빠른-시작");
  }
});

test("Grid Layout의 Vue와 Core에 어댑터와 무관한 저장 안내를 남긴다", () => {
  const read = (framework: string, id: string) => tools.read({ contextId: `comins-grid-layout@0.3.1/${framework}`, id }).data.body!;
  const vue = read("vue", "05-persistence#영속화");
  expect(vue).toContain("장기 저장에는 `serializeState`");
  expect(vue).toContain("15-core-and-vue#react와-vue-대응");
  expect(vue).not.toContain("onLayoutCommit={");
  expect(read("vue", "10-events-and-content-resize#이벤트와-content-resize")).toContain("`onBeforeMove` → `onMove` → `onAfterMove`");
  expect(read("vue", "05-persistence#컬럼별-캐시와-이전-버전-입력")).toContain("RangeError");
  const core = read("core", "05-persistence#영속화");
  expect(core).toContain("Core에서는 `serializeDashboardState`");
  for (const symbol of ["serializeDashboardState", "createDashboardLayoutState"]) {
    expect(read("core", symbol)).toContain("comins-grid-layout/core");
  }
});

test.each(["vue", "svelte", "vanilla"])("Sortable %s에서 정렬 예제를 물으면 코드가 있는 시작 문서를 먼저 준다", (framework) => {
  const contextId = `comins-sortable@0.1.8/${framework}`;
  for (const query of ["드래그로 정렬하는 예제 또는 기본 사용법", "드래그 정렬 최소 예제", "minimal sortable list example"]) {
    const { items } = tools.search({ contextId, query }).data;
    expect(tools.read({ contextId, id: items![0]!.id }).data.body, query).toContain(framework === "vanilla" ? "from 'comins-sortable'" : `comins-sortable/${framework}`);
  }
  const { sections } = views.find(view => view.package === "comins-sortable" && view.framework === framework)!;
  for (const { heading, body } of sections) {
    if (!body.includes("```")) expect(heading).not.toBe("전체 예제");
    expect(body).not.toMatch(/^Playground:|^- \/examples\//m);
  }
});

test("빠진 예제를 가리키는 문장을 남기지 않고, 설치 질문은 늘 시작 문서로 잇는다", () => {
  const vue = views.find(view => view.package === "comins-grid-layout" && view.framework === "vue")!;
  for (const { body } of vue.sections.filter(section => !section.id.startsWith("15-"))) expect(body).not.toContain("위 예제는");
  expect(tools.search({ contextId: "comins-grid-layout@0.3.1/core", query: "설치" }).data.items![0]!.id).toBe("15-core-and-vue#소유권과-진입점");
});
