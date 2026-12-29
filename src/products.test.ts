import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { loadViews } from "./bundle";
import { correct } from "../scripts/corrections";
import { SOURCES } from "./sources";
import { createTools } from "./tools";

const views = SOURCES.flatMap(source => loadViews(`bundles/${source.package}/${source.version}`));
const tools = createTools([...views].reverse());
const products = views.filter(view => view.package !== "comins-table");

test("폴더 순서와 무관하게 기본값은 Table React이고 다른 제품으로 대체하지 않는다", () => {
  for (const version of ["0.2.3", "0.2.5", "0.2.6", "0.2.7"]) expect(tools.resolve({ version }).data.contextId).toBe(`comins-table@${version}/react`);
  for (const [pkg, version] of [["comins-table", "0.2.2"], ["comins-capture", "0.0.1"], ["comins-sortable", "0.1.7"]]) {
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
      const install = tools.read({ contextId, id: tools.search({ contextId, query: "설치" }).data.items![0]!.id }).data;
      expect(install.body).toContain(`comins-capture@${view.version}`);
      const pinned = SOURCES.find(source => source.package === view.package && source.version === view.version)!;
      expect(result.source).toContain((pinned.guideCommit ?? pinned.commit).slice(0, 7));
      expect(view.commit).toBe(pinned.commit);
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

test("배포본 동작과 다른 옛 설명 대신 홈페이지와 같은 설명을 싣는다", () => {
  const text = (pkg: string, framework: string, id: string) => views.find(view => view.package === pkg && view.version !== "0.1.9" && view.framework === framework)!.sections.filter(section => section.id.startsWith(id)).map(section => section.body).join("\n");
  for (const framework of ["react", "vue"]) {
    expect(text("comins-grid-layout", framework, "04-")).toContain("`maxW` 제약은 적용하지 않습니다");
    expect(text("comins-grid-layout", framework, "15-")).toContain("deprecated, 발생하지 않음");
  }
  for (const framework of ["react", "vue", "svelte"]) {
    const tree = text("comins-sortable", framework, "12-nested-tree#");
    expect(tree).toContain("applyTreeChange");
    expect(tree).toContain("tree에서 사라질 수 있습니다. 0.1.8에서는");
    expect(tree).not.toContain("원래 상태로 돌아가지 못할");
  }
  for (const framework of ["react", "vue", "svelte", "vanilla"]) {
    expect(text("comins-capture", framework, "06-")).toContain("래스터 출력의 window 부재와 2D Canvas 미지원은 ENGINE_FAILED");
    expect(text("comins-capture", framework, "06-")).toContain("원본 이미지 로드·요청 오류·redirect·resolver·ready 실패");
    expect(text("comins-capture", framework, "06-")).toContain("준비 단계의 이미지 decode·폰트 로드 실패");
    expect(text("comins-capture", framework, "06-")).toContain("래스터 출력의 SVG 구조 불일치는 ENGINE_FAILED");
    expect(text("comins-capture", framework, "09-")).toContain("diagnostics 배열");
  }
});

test("한 위젯만 맞출 때의 maxW 제한을 Grid Layout 모든 버전과 환경에 한 번만 싣는다", () => {
  const grids = products.filter(view => view.package === "comins-grid-layout");
  expect(grids).toHaveLength(6);
  for (const { version, framework, sections } of grids) {
    const text = sections.filter(section => section.id.startsWith("04-")).map(section => section.body).join("\n");
    expect(text.match(/빈 공간이 없으면 그대로 두고, 있으면 `maxW`를 넘지 않게 맞추므로 기존 너비가 `maxW`보다 크면 줄어듭니다/g), `${version} ${framework}`).toHaveLength(1);
  }
});

test("Capture 0.0.3은 래스터의 환경 오류를 ENGINE_FAILED로 안내하지 않는다", () => {
  for (const { framework, sections } of products.filter(view => view.package === "comins-capture" && view.version === "0.0.3")) {
    const text = sections.filter(section => section.id.startsWith("06-")).map(section => section.body).join("\n");
    expect(text, framework).toContain("| UNSUPPORTED_ENVIRONMENT | 래스터 출력이나 SVG를 다시 구성하는 출력에서 대상 document의 window 부재, 래스터 출력이나 워터마크에 필요한 브라우저 기능(2D Canvas 등) 부재");
    expect(text, framework).not.toContain("2D Canvas 미지원은 ENGINE_FAILED");
  }
});

test("Table 0.2.7은 React Server Components를 미지원으로, SSR은 미지원이 아닌 것으로 안내한다", () => {
  const { unsupported } = views.find(view => view.package === "comins-table" && view.version === "0.2.7")!;
  expect(unsupported).toContain("react-server-components");
  expect(unsupported).not.toContain("ssr");
  const contextId = "comins-table@0.2.7/react";
  for (const query of ["React Server Components에서 쓸 수 있어?", "RSC 지원", "서버 컴포넌트", "react-server-components"]) {
    expect(tools.search({ contextId, query }).data, query).toMatchObject({ status: "UNSUPPORTED", features: "react-server-components" });
  }
  for (const query of ["SSR", "renderToString", "서버 렌더링"]) expect(tools.search({ contextId, query }).data.status, query).toBe("OK");
});

test("Capture 0.0.3은 그 버전의 지원 범위를 주고 crop을 미지원으로 안내하지 않는다", () => {
  for (const { framework, sections } of products.filter(view => view.package === "comins-capture" && view.version === "0.0.3")) {
    const contextId = `comins-capture@0.0.3/${framework}`;
    const ids = sections.map(section => section.id).filter(id => id.startsWith("08-"));
    expect(ids, framework).toEqual(["08-browser-support#0-0-3", "08-browser-support#제공-범위-0-0-1-0-0-2-공통"]);
    expect(tools.read({ contextId, id: ids[0]! }).data.body, framework).toContain("adoptedStyleSheets");
    expect(tools.read({ contextId, id: ids[1]! }).data.body, framework).not.toMatch(/crop[^.]*제공하지 않습니다/);
    for (const query of ["사파리 지원", "Safari box-shadow 제한"]) {
      expect(tools.search({ contextId, query }).data.items!.map(item => item.id), `${framework} ${query}`).toContain(ids[0]);
    }
  }
});

test("Sortable 0.1.9는 롤백 설명만 0.1.8과 다르다", () => {
  for (const framework of ["react", "vue", "svelte", "vanilla", "core"]) {
    const [old, latest] = ["0.1.8", "0.1.9"].map(version => views.find(view => view.package === "comins-sortable" && view.version === version && view.framework === framework)!);
    expect(latest!.api).toEqual(old!.api);
    expect(latest!.sections.map(section => section.id)).toEqual(old!.sections.map(section => section.id));
    const changed = latest!.sections.filter((section, index) => section.body !== old!.sections[index]!.body);
    // 롤백 순서는 어댑터의 동작이라 Core와 Vanilla의 중첩 tree 절에는 싣지 않는다.
    const adapter = framework !== "core" && framework !== "vanilla";
    expect(changed.map(section => section.id.split("#")[0])).toEqual(["02-core-concepts", "07-reorder-transfer", ...(adapter ? ["12-nested-tree"] : [])]);
    if (!adapter) continue;
    expect(changed[2]!.body).toContain("0.1.9부터는 destination을 먼저 복원합니다");
    expect(changed[2]!.body).not.toContain("0.1.8에서는");
  }
});

test("npm에 실리는 Markdown도 조회 결과와 같은 보정본이다", () => {
  const docs = "bundles/comins-capture/0.0.2/docs/";
  expect(readFileSync(`${docs}06-lifecycle-errors.md`, "utf8")).toContain("준비 단계의 이미지 decode·폰트 로드 실패");
  for (const name of readdirSync(docs)) expect(readFileSync(docs + name, "utf8"), name).not.toContain("./dist/index.js");
  expect(readFileSync("bundles/comins-sortable/0.1.8/docs/12-nested-tree.md", "utf8")).toContain("0.1.8에서는");
  for (const name of ["02-core-concepts.md", "07-reorder-transfer.md"]) expect(readFileSync(`bundles/comins-sortable/0.1.9/docs/${name}`, "utf8"), name).toContain("되돌리기 전에 앱이");
});

test("보정할 원문이 바뀌면 옛 보정을 조용히 넘기지 않고 멈춘다", () => {
  expect(() => correct("comins-sortable", "0.1.8", [])).toThrow("보정할 원문이 바뀌었습니다");
  expect(correct("comins-sortable", "0.2.0", [])).toEqual([]);
});

// 문서와 검색에 공통인 약속은 수록한 버전마다 확인한다. 각 줄은 비슷한 시기에 배포한 버전의 묶음이다.
describe.each([
  { sortable: "0.1.8", layout: "0.3.1", capture: "0.0.2" },
  { sortable: "0.1.9", layout: "0.3.1", capture: "0.0.2" },
  { sortable: "0.1.10", layout: "0.3.2", capture: "0.0.3" },
])("Sortable $sortable, Grid Layout $layout, Capture $capture", ({ sortable, layout, capture }) => {
  const own = products.filter(({ package: pkg, version }) => version === { "comins-sortable": sortable, "comins-grid-layout": layout, "comins-capture": capture }[pkg]);

  test("동명 API와 예제 코드를 어댑터별로 격리한다", () => {
    const read = (contextId: string, id: string) => tools.read({ contextId, id }).data;
    const vue = `comins-sortable@${sortable}/vue`;
    expect(read(vue, "04-react#react-어댑터").status).toBe("NO_EVIDENCE");
    expect(read(vue, "SortableRootProps").status).toBe("NO_EVIDENCE");
    expect(tools.search({ contextId: vue, query: "SortableRootProps" }).data.message).toContain("없습니다");
    const layoutVue = `comins-grid-layout@${layout}/vue`;
    for (const id of ["09-lazy-rendering#지연-렌더링", "13-styling-accessibility-and-boundaries#스타일-접근성-지원-경계"]) {
      const { status, body } = read(layoutVue, id);
      expect(status).toBe("OK");
      expect(body).not.toMatch(/\brenderWidget\b|React DOM/);
    }
    expect(read(vue, "VueSortableRootProps").body).toContain("comins-sortable/vue");
    expect(read(`comins-sortable@${sortable}/svelte`, "createSortableScope").body).not.toContain("comins-sortable/core");
    expect(read(`comins-sortable@${sortable}/core`, "createSortableScope").body).toContain("comins-sortable/core");
    expect(read(`comins-grid-layout@${layout}/core`, "DashboardGrid").status).toBe("NO_EVIDENCE");
    const grid = read(`comins-grid-layout@${layout}/vue`, "DashboardGrid");
    expect(grid.body).toContain("declare const __VLS_export:");
    expect(grid.body).not.toContain("DashboardWidgetShell.vue.d.ts");
    expect(read(`comins-capture@${capture}/vue`, "03-frameworks#react").status).toBe("NO_EVIDENCE");
  });

  test.each(["vue", "svelte", "vanilla"])("Sortable %s에 React 예제와 함께 실린 공통 계약을 남긴다", (framework) => {
    const contextId = `comins-sortable@${sortable}/${framework}`;
    const handle = tools.read({ contextId, id: "09-handle-acceptance#전체-예제" });
    expect(handle.data.status).toBe("OK");
    expect(handle.data.body).toContain("activationDistance");
    expect(handle.data.body).toContain(".drag-handle {");
    expect(handle.data.body).toContain("React 예제 코드는 뺐습니다");
    expect(tools.read({ contextId, id: "08-copy-clone#전체-예제" }).data.body).toContain("copyElement(source, context)");
    expect(tools.read({ contextId, id: "16-advanced-sorting#전체-예제" }).data.status).toBe("NO_EVIDENCE");
    const { sections } = own.find(view => view.package === "comins-sortable" && view.framework === framework)!;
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
    [`comins-sortable@${sortable}/vue`, "드래그 손잡이만 잡고 끌게 하고 싶어", /^09-handle-acceptance#/],
    [`comins-sortable@${sortable}/react`, "drag handle", /^09-handle-acceptance#/],
    [`comins-sortable@${sortable}/react`, "항목을 끌어도 순서가 다시 돌아가요", /^(04-react|14-lifecycle-errors)#/],
    [`comins-grid-layout@${layout}/react`, "특정 위젯 고정", /^0[23]-.*#(위젯-모델|위젯-조작과-액션)$/],
    [`comins-capture@${capture}/react`, "해상도를 높이려면", /출력-크기-변경|크기-용지|배율/],
  ])("%s: %s", (contextId, query, expected) => {
    const ids = tools.search({ contextId, query }).data.items!.slice(0, 3).map(item => item.id);
    expect(ids.some(id => expected.test(id)), ids.join(", ")).toBe(true);
  });

  test("Sortable 빠른 시작은 고른 환경의 설치 명령과 공통 계약을 함께 준다", () => {
    for (const framework of ["vue", "svelte", "vanilla", "core"]) {
      const contextId = `comins-sortable@${sortable}/${framework}`;
      const { body } = tools.read({ contextId, id: "01-quick-start#빠른-시작" }).data;
      expect(body).toContain("state-not-committed");
      expect(body).toContain("comins-sortable/styles.css");
      expect(body).not.toMatch(/git clone|react-dom/);
      expect(tools.search({ contextId, query: "설치" }).data.items![0]!.id).toBe("01-quick-start#빠른-시작");
    }
  });

  test("Grid Layout의 Vue와 Core에 어댑터와 무관한 저장 안내를 남긴다", () => {
    const read = (framework: string, id: string) => tools.read({ contextId: `comins-grid-layout@${layout}/${framework}`, id }).data.body!;
    const vue = read("vue", "05-persistence#영속화");
    expect(vue).toContain("장기 저장에는 `serializeState`");
    expect(vue).not.toContain("onLayoutCommit={");
    const events = read("vue", "10-events-and-content-resize#이벤트와-content-resize");
    expect(events).toContain("`onBeforeMove` → `onMove` → `onAfterMove`");
    expect(events).toContain("15-core-and-vue#react와-vue-대응");
    expect(read("vue", "05-persistence#컬럼별-캐시와-이전-버전-입력")).toContain("RangeError");
    const core = read("core", "05-persistence#영속화");
    expect(core).toContain("장기 저장에는 `serializeDashboardState`");
    for (const symbol of ["serializeDashboardState", "createDashboardLayoutState"]) {
      expect(read("core", symbol)).toContain("comins-grid-layout/core");
    }
  });

  test.each(["vue", "svelte", "vanilla"])("Sortable %s에서 정렬 예제를 물으면 코드가 있는 시작 문서를 먼저 준다", (framework) => {
    const contextId = `comins-sortable@${sortable}/${framework}`;
    for (const query of ["드래그로 정렬하는 예제 또는 기본 사용법", "드래그 정렬 최소 예제", "minimal sortable list example", "드래그로 정렬하는 방법", "목록을 드래그로 정렬하려면", "드래그 정렬 구현 방법", "how to sort a list by drag", "drag and drop list", "how to sort a list by dragging", "sorting a list by dragging", "목록을 드래그 앤 드롭으로 정렬하려면", "드래그 앤 드롭 구현 방법", "드래그 앤 드롭 구현하고 싶어요", "드래그 정렬 구현해줘", "드래그 앤 드롭"]) {
      const { items } = tools.search({ contextId, query }).data;
      const first = contextId.replace(sortable, "0.1.8");
      expect(items![0]!.id, query).toMatch(new RegExp(`^0\\d-${framework}#`));
      expect(tools.search({ contextId: first, query }).data.items![0]!.id, query).toBe(items![0]!.id);
      expect(tools.read({ contextId, id: items![0]!.id }).data.body, query).toContain(framework === "vanilla" ? "from 'comins-sortable'" : `comins-sortable/${framework}`);
    }
    const { sections } = own.find(view => view.package === "comins-sortable" && view.framework === framework)!;
    for (const { heading, body } of sections) {
      if (!body.includes("```")) expect(heading).not.toBe("전체 예제");
      expect(body).not.toMatch(/^Playground:|^- \/examples\//m);
    }
  });

  test("빠진 예제를 가리키는 문장을 남기지 않고, 설치 질문은 늘 시작 문서로 잇는다", () => {
    const vue = own.find(view => view.package === "comins-grid-layout" && view.framework === "vue")!;
    for (const { body } of vue.sections.filter(section => !section.id.startsWith("15-"))) expect(body).not.toContain("위 예제는");
    expect(tools.search({ contextId: `comins-grid-layout@${layout}/core`, query: "설치" }).data.items![0]!.id).toBe("15-core-and-vue#소유권과-진입점");
  });

  test("Grid Layout Vue·Core에 전송·명령·핸들의 공통 계약을 남긴다", () => {
    const read = (framework: string, id: string) => tools.read({ contextId: `comins-grid-layout@${layout}/${framework}`, id }).data.body ?? "";
    const transfer = read("vue", "08-palette-and-grid-transfer#팔레트와-그리드-전송");
    for (const text of ["`duplicate-id`", "`gridTransferMode`", "자동 생성하지는 않습니다"]) expect(transfer).toContain(text);
    expect(read("vue", "08-palette-and-grid-transfer#전송과-외부-드롭")).toContain("`operationId`");
    expect(read("vue", "02-controlled-state-and-crud#usedashboardgrid-명령")).toContain("`insertWidgetAt`");
    expect(read("vue", "02-controlled-state-and-crud#dashboardgrid-props")).toContain("`acceptExternalWidgets`");
    expect(read("vue", "03-widget-interactions-and-actions#위젯-조작과-액션")).toContain(":editable=\"false\"");
    const handle = read("vue", "12-advanced-gridstack-access#고급-gridstack-접근");
    for (const text of ["`willItFit`", "`destroy()`"]) expect(handle).toContain(text);
    const style = read("vue", "13-styling-accessibility-and-boundaries#스타일-접근성-지원-경계");
    for (const text of ["keyboard 이동/resize는 제공하지 않습니다", "gridstack/dist/gridstack.min.css"]) expect(style).toContain(text);
    const limits = read("vue", "13-styling-accessibility-and-boundaries#지원-경계");
    expect(limits).toContain("light DOM");
    expect(limits).not.toMatch(/React DOM|Next\.js/);
    expect(read("core", "08-palette-and-grid-transfer#팔레트와-그리드-전송")).toContain("`not-transferable`");
    for (const framework of ["vue", "core"]) {
      const { sections } = own.find(view => view.package === "comins-grid-layout" && view.framework === framework)!;
      for (const { id, body } of sections.filter(section => !section.id.startsWith("15-"))) expect(body, id).not.toMatch(/```tsx|\w=\{|ReactNode|위 코드|위 예제/);
    }
  });

  test.each([
    [`comins-grid-layout@${layout}/react`, "엔진 옵션 예제", /^11-engine-options#/],
    [`comins-grid-layout@${layout}/react`, "컬럼 수 변경 예제", /^06-responsive-layouts#|^04-columns/],
    [`comins-grid-layout@${layout}/react`, "useDashboardDragIn 예제", /^useDashboardDragIn$/],
    [`comins-grid-layout@${layout}/react`, "transferDashboardWidget example", /^transferDashboardWidget$/],
    [`comins-grid-layout@${layout}/vue`, "다른 그리드로 위젯 옮기기", /^08-/],
    [`comins-grid-layout@${layout}/react`, "위젯 바깥 여백", /^11-engine-options#/],
    [`comins-sortable@${sortable}/core`, "createSortableTree 예제", /^createSortableTree$/],
    [`comins-sortable@${sortable}/vue`, "애니메이션 예제", /^10-/],
    [`comins-sortable@${sortable}/react`, "disable animation", /^10-/],
    [`comins-sortable@${sortable}/react`, "설치는 어떻게 해?", /^01-quick-start#/],
    [`comins-sortable@${sortable}/vue`, "설치하려면?", /^01-quick-start#/],
    [`comins-grid-layout@${layout}/core`, "how to install", /^15-core-and-vue#소유권과-진입점$/],
    [`comins-grid-layout@${layout}/core`, "how to install comins-grid-layout", /^15-core-and-vue#소유권과-진입점$/],
    [`comins-capture@${capture}/react`, "comins-capture 설치 방법", /^01-quick-start#별도-애플리케이션에-설치$/],
    [`comins-grid-layout@${layout}/vue`, "vue 설치", /^15-core-and-vue#vue-설치/],
    [`comins-capture@${capture}/vue`, "기본 예제", /^01-quick-start#첫-캡처와-파일-저장$/],
    [`comins-capture@${capture}/react`, "설치", /^01-quick-start#별도-애플리케이션에-설치$/],
    [`comins-capture@${capture}/react`, "PDF 저장", /^08-browser-support#/],
    [`comins-capture@${capture}/react`, "투명 배경 저장", /^04-output-options#/],
  ])("%s에서 '%s'의 1순위가 맞는 자료다", (contextId, query, expected) => {
    expect(tools.search({ contextId, query }).data.items?.[0]?.id).toMatch(expected);
  });

  test.each(own.filter(view => view.package !== "comins-table" && view.framework !== "core"))("$package $framework의 예제 질문은 코드가 있는 절을 먼저 준다", (view) => {
    const contextId = `${view.package}@${view.version}/${view.framework}`;
    for (const query of ["예제", "기본 예제", "minimal example"]) {
      expect(tools.read({ contextId, id: tools.search({ contextId, query }).data.items![0]!.id }).data.body).toMatch(/from ['"]comins-/);
    }
  });

  test.each([
    [`comins-grid-layout@${layout}/react`, "그리드 화면크기", /^06-responsive-layouts#/],
    [`comins-grid-layout@${layout}/react`, "위젯을 표로 표시할 때 지연 렌더링", /^09-lazy-rendering#/],
    [`comins-grid-layout@${layout}/react`, "onBeforeMove 예제", /^(?!01-)/],
    [`comins-sortable@${sortable}/react`, "16-advanced-sorting#정렬-전환-기준", /^16-advanced-sorting#정렬-전환-기준$/],
    [`comins-sortable@${sortable}/react`, "09-handle-acceptance#전체-예제", /^09-handle-acceptance#전체-예제$/],
    [`comins-sortable@${sortable}/react`, "activationDistance 예제", /^(?!04-react)/],
    [`comins-sortable@${sortable}/react`, "multiple lists", /^(?!16-)/],
    [`comins-sortable@${sortable}/vanilla`, "createSortable 드래그 손잡이", /^09-handle-acceptance#/],
    [`comins-sortable@${sortable}/vanilla`, "createSortable 자동 스크롤", /^10-animation-auto-scroll#/],
    [`comins-capture@${capture}/react`, "이미지 배경 없이 투명 캡처", /^04-output-options#/],
    [`comins-capture@${capture}/react`, "설치 해상도", /^(?!01-quick-start#별도)/],
    [`comins-grid-layout@${layout}/react`, "그리드스택 예제", /^(?!01-quick-start#설치)/],
    [`comins-grid-layout@${layout}/react`, "최소화 예제", /^(?!01-quick-start#설치)/],
    [`comins-sortable@${sortable}/react`, "정렬전환 예제", /^(?!04-react)/],
    [`comins-sortable@${sortable}/vue`, "정렬 전환 방법", /^16-advanced-sorting#정렬-전환-기준$/],
    [`comins-sortable@${sortable}/vue`, "드래그 손잡이로 정렬하는 방법", /^09-handle-acceptance#/],
    [`comins-sortable@${sortable}/vue`, "다른 목록으로 드래그하는 방법", /^07-reorder-transfer#/],
    [`comins-sortable@${sortable}/vue`, "드래그 정렬 애니메이션", /^10-animation-auto-scroll#/],
    [`comins-sortable@${sortable}/vue`, "drag and drop between lists", /^(?!05-vue)/],
    [`comins-sortable@${sortable}/vue`, "정렬", /^(?!05-vue)/],
    [`comins-sortable@${sortable}/vue`, "그리드 드래그 정렬", /^16-advanced-sorting#/],
    [`comins-sortable@${sortable}/vue`, "drag and drop grid", /^16-advanced-sorting#/],
    [`comins-sortable@${sortable}/core`, "그리드 목록 정렬", /^16-advanced-sorting#/],
    [`comins-sortable@${sortable}/vue`, "드래그 앤 드롭 구현원리", /^(?!05-vue)/],
    [`comins-sortable@${sortable}/react`, "disable sorting", /^07-reorder-transfer#놓는-시점의-수락-판정$|^09-handle-acceptance#/],
  ])("%s에서 '%s'가 다른 기능에 1순위를 빼앗기지 않는다", (contextId, query, expected) => {
    expect(tools.search({ contextId, query }).data.items?.[0]?.id).toMatch(expected);
  });

  test("Sortable React의 빠른 시작도 React 설치 명령만 싣고 저장소 안내를 뺀다", () => {
    const { sections } = own.find(view => view.package === "comins-sortable" && view.framework === "react")!;
    const quick = sections.find(section => section.id.startsWith("01-quick-start#"))!.body;
    expect(quick.match(/^npm install .*/gm)).toHaveLength(1);
    expect(quick).toMatch(/^npm install comins-sortable react/m);
    expect(quick).toContain("from 'comins-sortable/react'");
    for (const { id, body } of sections) expect(body, id).not.toMatch(/git clone|^Playground:|^- \/examples\//m);
  });

  test("Grid Layout Vue의 props 표에는 Vue 선언에 있는 이름만 남긴다", () => {
    const vue = own.find(view => view.package === "comins-grid-layout" && view.framework === "vue")!;
    const declared = (symbol: string) => vue.api.find(api => api.symbol === symbol)!.declaration;
    const rows = vue.sections.find(section => section.id.endsWith("#dashboardgrid-props"))!.body.match(/^\| `.*?\|/gm)!;
    const names = rows.filter(row => !row.includes("`@")).flatMap(row => row.match(/\w+/g)!);
    expect(names.length).toBeGreaterThan(15);
    for (const name of names) expect(declared("DashboardGridProps")).toMatch(new RegExp(`\\b${name}\\??:`));
  });

  test("Grid Layout Vue·Core의 공통 절은 어느 절을 읽어도 자기 진입점을 알려 준다", () => {
    for (const framework of ["vue", "core"]) {
      const { sections } = own.find(view => view.package === "comins-grid-layout" && view.framework === framework)!;
      for (const { id, body } of sections.filter(section => !section.id.startsWith("15-"))) expect(body, id).toContain(`\`comins-grid-layout/${framework}\``);
    }
    const contextId = `comins-grid-layout@${layout}/vue`;
    const id = "15-core-and-vue#vue-설치와-최소-controlled-grid";
    for (const query of ["basic usage example or component definition", "component usage example"]) {
      expect(tools.search({ contextId, query }).data.items![0]!.id, query).toBe(id);
    }
    // 모델이 절 ID의 대소문자를 바꿔 넘겨도 같은 절을 읽는다.
    expect(tools.read({ contextId, id: id.replace("grid", "Grid") }).data.body).toContain("comins-grid-layout/vue");
  });

  test("Grid Layout Vue·Core 본문에는 그 진입점의 선언에 없는 이름을 싣지 않는다", () => {
    const grid = (framework: string) => own.find(view => view.package === "comins-grid-layout" && view.framework === framework)!;
    const names = (text: string) => new Set(text.match(/\b[A-Za-z]\w+\b/g));
    const declared = (framework: string) => names(grid(framework).api.map(api => `${api.symbol} ${api.declaration}`).join("\n"));
    const all = new Set([...declared("react"), ...declared("vue")]);
    for (const framework of ["vue", "core"]) {
      const own = declared(framework);
      // 15장은 React와 Vue의 이름을 나란히 비교하는 문서다.
      for (const { id, body } of grid(framework).sections.filter(section => !section.id.startsWith("15-"))) {
        expect([...names(body)].filter(name => /[A-Z]/.test(name) && all.has(name) && !own.has(name)), `${framework} ${id}`).toEqual([]);
      }
    }
    // 명령 타입은 Core에도 선언돼 있지만 그 명령을 만드는 hook은 어댑터에만 있다.
    const commands = [...grid("core").api.find(api => api.symbol === "DashboardGridCommands")!.declaration.matchAll(/^\s+(\w+): \(/gm)].map(match => match[1]!);
    expect(commands).toContain("resizeWidget");
    for (const { id, body } of grid("core").sections) {
      for (const name of commands) expect(body, id).not.toMatch(new RegExp(`\\b${name}\\b`));
      if (!id.startsWith("15-")) expect(body, id).not.toMatch(/\bhook\b|더블 클릭|템플릿|DashboardGrid\b/);
    }
    const resize = grid("core").sections.find(section => section.id.startsWith("03-"))!.body;
    expect(resize).toContain("`resizeDashboardWidget(state, id, { w, h })`");
    expect(resize).toContain("`restoreDashboardWidget(state, id)`");
    const events = grid("vue").sections.find(section => section.id.startsWith("10-"))!.body;
    expect(events).toContain("Vue 렌더 flush 후");
    expect(events).not.toMatch(/React (?:commit|상태)|stop 별칭/);
  });

  test("설치한 패키지에 없는 저장소 경로와 실행 명령을 싣지 않는다", () => {
    // Table 가이드는 배포된 원문을 그대로 싣는다.
    for (const view of own.filter(view => view.package !== "comins-table")) for (const { id, body } of view.sections) {
      expect(body, `${view.package} ${view.framework} ${id}`).not.toMatch(/\.\/dist\/|npm run dev|git clone/);
    }
  });

  test("걷어낸 렌더러 이름을 Core에서 찾으면 없는 이름이라고 알린다", () => {
    for (const query of ["DashboardWidgetShell", "onLayoutCommit", "titleDoubleClickAction"]) {
      expect(tools.search({ contextId: `comins-grid-layout@${layout}/core`, query }).data.message).toContain(`"${query}"라는 이름은 이 버전의 문서와 API에 없습니다`);
      expect(tools.search({ contextId: `comins-grid-layout@${layout}/react`, query }).data.message).not.toContain("없습니다");
    }
  });

  test("Vue composable 옵션을 이벤트로 바꿔 쓰라고 안내하지 않는다", () => {
    const section = own.find(view => view.package === "comins-grid-layout" && view.framework === "vue")!.sections.find(item => item.id === "02-controlled-state-and-crud#usedashboardgrid-명령")!;
    expect(section.body).toContain("onLayoutMutation");
    expect(section.body).not.toContain("React 기준으로 쓴 문서");
  });

  test("그리드 정렬만 물으면 모든 환경에서 그리드를 설명하는 절을 먼저 준다", () => {
    for (const framework of ["react", "vue", "svelte", "vanilla", "core"]) {
      const contextId = `comins-sortable@${sortable}/${framework}`;
      const top = (query: string) => tools.search({ contextId, query }).data.items![0]!.id;
      for (const query of ["그리드 정렬 예제", "그리드 드래그 정렬", "격자 정렬", "drag and drop grid", "grid sort example"]) {
        expect(top(query), `${contextId} ${query}`).toBe(`16-advanced-sorting#${framework === "react" ? "전체-예제" : "삽입과-스왑의-차이"}`);
      }
      // 그리드를 빼 달라는 말에는 그리드 절을 앞세우지 않는다.
      expect(top("그리드 없어도 되는 드래그 정렬 예제"), contextId).toMatch(/^0[3-6]-|^createSortableScope$/);
      // 다른 기능을 함께 물으면 그 기능의 가이드가 먼저다.
      expect(top("그리드 복제")).toMatch(/^08-copy-clone#/);
      expect(top("그리드 스크롤")).toMatch(/^10-animation-auto-scroll#/);
    }
  });

  test("Sortable Core에는 없는 예제 대신 진입 함수를 안내한다", () => {
    {
      const contextId = `comins-sortable@${sortable}/core`;
      for (const query of ["how to sort a list by dragging", "드래그로 정렬하는 방법", "드래그 정렬 최소 예제"]) {
        expect(tools.search({ contextId, query }).data.items![0]!.id, query).toBe("createSortableScope");
      }
      const { body } = tools.read({ contextId, id: "09-handle-acceptance#전체-예제" }).data;
      expect(body).toContain("Core용 예제는 없으므로");
      for (const id of ["createSortableScope", "SortableScope", "SortableScopeOptions", "SortableAreaOptions"]) expect(tools.read({ contextId, id }).data.status, id).toBe("OK");
      expect(tools.read({ contextId, id: "SortableScope" }).data.body).toContain("registerArea");
    }
  });

  test("tree를 영역별로 갱신하면 복원이 보장되지 않는다고 알린다", () => {
    for (const { version, framework, sections } of own.filter(view => view.package === "comins-sortable")) {
      const text = (id: string) => sections.filter(section => section.id.startsWith(id)).map(section => section.body).join("\n");
      // 0.1.8은 되돌리는 순서 때문에, 0.1.9는 되돌리기 전에 앱이 다시 바꿨을 때만 항목을 잃는다.
      const loss = version === "0.1.8"
        ? /영역별로 갱신하면 항목을 잃을 수 있고,\s`applyChange`로 한 번에 갱신하면[^.]*앱이 tree를 직접 복원해야 합니다/
        : /되돌리기 전에 앱이 관련 영역이나 그 부모, 이동한 item의 하위를\s다시 바꿨을 때[^.]*잃을 수 있습니다\.\s`applyChange`로 한 번에 갱신했다면[^.]*`dropped`가 아닐 때\s앱이 tree를 직접 복원해야 합니다/;
      for (const id of ["02-", "07-"]) expect(text(id), `${version} ${framework} ${id}`).toMatch(loss);
      const tree = text("12-nested-tree#");
      if (framework === "core" || framework === "vanilla") {
        expect(tree).toContain("`SortableChange`에는 `updates`가 없으므로");
        expect(tree).not.toMatch(/SortableRoot|onItemsChange|v-model|setNodes/);
      } else expect(tree).toContain("모든 드롭 변경을");
    }
  });

  test("Grid Layout Vue 표는 콜백을 Vue 이벤트 이름으로 적는다", () => {
    const vue = own.find(view => view.package === "comins-grid-layout" && view.framework === "vue")!;
    const table = vue.sections.find(section => section.id.endsWith("#dashboardgrid-props"))!.body;
    const emits = vue.api.find(api => api.symbol === "DashboardGridEmits")!.declaration;
    const events = [...table.matchAll(/`@([\w-]+)`/g)].map(match => match[1]!.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase()));
    expect(events).toContain("layoutCommit");
    for (const event of events) expect(emits).toMatch(new RegExp(`\\b${event}:`));
    expect([...emits.matchAll(/^ {4}(\w+):/gm)].map(match => match[1]!).sort()).toEqual([...events].sort());
    expect(table).not.toMatch(/`on[A-Z]/);
    expect(table.match(/이벤트가 발생하지 않음/g)).toHaveLength(2);
    expect(vue.sections.find(section => section.id.endsWith("#지원-경계"))!.body).toContain("Vue `>=3.5 <4`");
  });

  test("그리드만 묻거나 조사가 붙어도 그리드 절을, 그리드를 빼 달라면 시작 문서를 먼저 준다", () => {
    for (const framework of ["react", "vue", "svelte", "vanilla", "core"]) {
      const contextId = `comins-sortable@${sortable}/${framework}`;
      const top = (query: string) => tools.search({ contextId, query }).data.items![0]!.id;
      const grid = `16-advanced-sorting#${framework === "react" ? "전체-예제" : "삽입과-스왑의-차이"}`;
      for (const query of ["그리드 예제", "그리드", "그리드에서 정렬 예제", "격자에서 드래그 정렬", "그리드 기본 예제", "그리드만 예제로 보여줘", "grid example"]) expect(top(query), `${contextId} ${query}`).toBe(grid);
      const start = framework === "core" ? /^createSortableScope$/ : new RegExp(`^0[3-6]-${framework}#`);
      for (const query of ["그리드 말고 목록 정렬 예제", "그리드가 아닌 목록 드래그 정렬", "그리드 없이 목록 정렬 예제", "sortable list without grid", "list without grid", "no grid list", "그리드 말고 정렬", "그리드 없이 보여줘", "그리드 없이 예제", "그리드 없이", "그리드 없이?", "no grid", "그리드 대신", "그리드 말고 기본 사용법", "그리드 대신에 목록 정렬 예제", "그리드 빼고는 목록 정렬", "그리드 없이도 되는 목록 정렬 예제", "그리드가 아니라 목록 정렬 예제", "그리드 제외 목록 정렬 예제", "grid 말고 목록 정렬 예제", "non-grid list example", "목록에서 드래그 구현하는 법", "목록 드래그 구현하는 법", "목록 정렬 만드는 법"]) expect(top(query), `${contextId} ${query}`).toMatch(start);
      // 앞뒤 공백은 순위를 바꾸지 않는다.
      expect(tools.search({ contextId, query: " 정렬 " }).data.items).toEqual(tools.search({ contextId, query: "정렬" }).data.items);
      // 그리드와 목록을 함께 찾으면 시작 문서로 보내지 않는다.
      for (const query of ["grid and no grid examples", "그리드 말고도 목록 정렬 예제"]) expect(top(query), `${contextId} ${query}`).toMatch(/^16-/);
      // 뺀 말 뒤의 기능은 그대로 찾는다.
      expect(top("그리드 말고 목록에서 복제"), contextId).toMatch(/^08-copy-clone#/);
    }
  });

  test("원리만 물으면 핵심 개념을, 기능의 원리를 물으면 그 기능을 먼저 준다", () => {
    for (const framework of ["react", "vue", "svelte", "vanilla", "core"]) {
      const contextId = `comins-sortable@${sortable}/${framework}`;
      const top = (query: string) => tools.search({ contextId, query }).data.items![0]!.id;
      for (const query of ["구현원리", "구현 원리", "동작 원리", "드래그 앤 드롭 구현원리", "정렬 작동 원리", "동작 원리가 궁금해", "구현 원리 설명해줘"]) expect(top(query), `${contextId} ${query}`).toBe("02-core-concepts#핵심-개념");
      expect(top("자동 스크롤 동작 원리"), contextId).toMatch(/^10-animation-auto-scroll#/);
      expect(top("그리드 정렬 원리"), contextId).toBe("16-advanced-sorting#삽입과-스왑의-차이");
    }
  });

  test("Grid Layout Core에 컬럼·정렬·맞춤·초기화 안내를 Core 함수로 싣는다", () => {
    const contextId = `comins-grid-layout@${layout}/core`;
    const id = "04-columns-arrange-and-reset#컬럼-정렬-초기화";
    const { status, body } = tools.read({ contextId, id }).data;
    expect(status).toBe("OK");
    for (const name of ["setDashboardColumns", "autoArrangeDashboardWidgets", "fitDashboardWidgetsToColumns", "fitDashboardWidgetToColumns", "createDashboardLayoutState"]) {
      expect(body).toContain(`\`${name}`);
      expect(tools.read({ contextId, id: name }).data.status, name).toBe("OK");
    }
    expect(body).toContain("`maxW` 제약은 적용하지 않습니다");
    expect(body).toMatch(/^- `fitDashboardWidgetToColumns`: .*빈 공간이 없으면 그대로 두고, 있으면 `maxW`를 넘지 않게/m);
    expect(body).toContain("Core에는 초기화 함수가 없습니다");
    expect(body).toContain("받은 state를 그대로 반환합니다");
    expect(body).not.toMatch(/onColumnsChange|React|Playground|hook/);
    for (const query of ["위젯 자동 정렬", "레이아웃 초기화", "컬럼 수 변경", "열 개수 변경", "컬럼 수 바꾸기", "컬럼 수에 맞춰 위젯 너비 조정", "컬럼 수와 위젯 너비를 같이 바꾸려면", "컬럼 수로 바꾸기"]) expect(tools.search({ contextId, query }).data.items![0]!.id, query).toBe(id);
    expect(tools.search({ contextId, query: "컬럼별 배치 저장" }).data.items![0]!.id).toMatch(/^05-persistence#/);
  });
});
