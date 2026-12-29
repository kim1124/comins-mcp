import path from "node:path";

import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

import { loadBundle, type Bundle } from "./bundle";
import { OUTPUT_LIMIT, createTools } from "./tools";

const BUNDLE_DIR = path.resolve("bundles/comins-table/0.2.3");
const server = path.resolve("src/server.ts");
const launches: [string, string, string[]][] = [["일반 실행", process.execPath, [server]]];
// 서버가 네트워크 없이 동작하는지 macOS 샌드박스로 확인한다.
if (process.platform === "darwin") {
  launches.push([
    "네트워크 차단",
    "/usr/bin/sandbox-exec",
    ["-p", "(version 1)(allow default)(deny network*)", process.execPath, server],
  ]);
}

describe.each(launches)("stdio 서버: %s", (_name, command, args) => {
  const client = new Client({ name: "test", version: "0.0.0" });
  const call = async (name: string, input: Record<string, unknown>) => {
    const result = await client.callTool({ name, arguments: input });
    const text = (result.content as { type: string; text: string }[]).map((item) => item.text).join("\n");
    return { text, data: result.structuredContent as Record<string, any> | undefined, isError: result.isError === true };
  };

  // 앱 폴더처럼 저장소와 무관한 위치에서 실행돼도 묶음을 찾아야 한다.
  beforeAll(() => client.connect(new StdioClientTransport({ command, args, cwd: "/" })));
  afterAll(() => client.close());

  test("도구 3개를 읽기 전용으로 노출한다", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual(["comins_read", "comins_resolve", "comins_search"]);
    expect(tools.every((tool) => tool.annotations?.readOnlyHint)).toBe(true);
  });

  test("안내문 첫 512자에 사용 순서와 미지원 처리 규칙이 있다", () => {
    const head = client.getInstructions()?.slice(0, 512) ?? "";
    for (const word of ["comins_resolve", "comins_search", "comins_read", "UNSUPPORTED"]) expect(head).toContain(word);
  });

  test.each([
    ["comins-sortable", "0.1.8", "react", "SortableRoot", "comins-sortable/react"],
    ["comins-sortable", "0.1.8", "vue", "SortableRoot", "comins-sortable/vue"],
    ["comins-sortable", "0.1.8", "vanilla", "createSortable", "comins-sortable"],
    ["comins-sortable", "0.1.8", "svelte", "createSortableScope", "comins-sortable/svelte"],
    ["comins-sortable", "0.1.8", "core", "createSortableTree", "comins-sortable/core"],
    ["comins-sortable", "0.1.9", "react", "SortableRoot", "comins-sortable/react"],
    ["comins-sortable", "0.1.9", "vue", "SortableRoot", "comins-sortable/vue"],
    ["comins-sortable", "0.1.9", "vanilla", "createSortable", "comins-sortable"],
    ["comins-sortable", "0.1.9", "svelte", "createSortableScope", "comins-sortable/svelte"],
    ["comins-sortable", "0.1.9", "core", "createSortableTree", "comins-sortable/core"],
    ["comins-grid-layout", "0.3.1", "vue", "DashboardGrid", "comins-grid-layout/vue"],
    ["comins-grid-layout", "0.3.1", "react", "DashboardGrid", "comins-grid-layout/react"],
    ["comins-grid-layout", "0.3.1", "core", "createDashboardLayoutState", "comins-grid-layout/core"],
    ["comins-sortable", "0.1.10", "react", "SortableRoot", "comins-sortable/react"],
    ["comins-sortable", "0.1.10", "vue", "SortableRoot", "comins-sortable/vue"],
    ["comins-sortable", "0.1.10", "vanilla", "createSortable", "comins-sortable"],
    ["comins-sortable", "0.1.10", "svelte", "createSortableScope", "comins-sortable/svelte"],
    ["comins-sortable", "0.1.10", "core", "createSortableTree", "comins-sortable/core"],
    ["comins-grid-layout", "0.3.2", "vue", "DashboardGrid", "comins-grid-layout/vue"],
    ["comins-grid-layout", "0.3.2", "react", "DashboardGrid", "comins-grid-layout/react"],
    ["comins-grid-layout", "0.3.2", "core", "createDashboardLayoutState", "comins-grid-layout/core"],
    ["comins-table", "0.2.7", "react", "CominsTable", "comins-table"],
    ...["0.0.2", "0.0.3"].flatMap(version => ["react", "vue", "vanilla", "svelte"].map(f => ["comins-capture", version, f, "capture", "comins-capture"])),
  ])("%s@%s/%s에서 %s의 실제 진입점을 찾는다", async (pkg, version, framework, id, entry) => {
    const { data } = await call("comins_resolve", { package: pkg, version, framework });
    const contextId = `${pkg}@${version}/${framework}`;
    expect(data).toMatchObject({ status: "OK", contextId });
    const found = await call("comins_search", { contextId, query: id });
    expect(found.data?.items[0].id).toBe(id);
    const read = await call("comins_read", { contextId, id });
    expect(read.data?.status).toBe("OK");
    expect(read.text).toContain(entry);
    expect(read.text).not.toContain("comins-table/styles.css");
    if (framework === "vue") expect(read.text).not.toContain(`${pkg}/react`);
    if (framework === "react") expect(read.text).not.toContain(`${pkg}/vue`);
  });

  test("버전 확인, 검색, 읽기가 이어진다", async () => {
    const resolved = await call("comins_resolve", { package: "comins-table", version: "0.2.3", framework: "react" });
    expect(resolved.text).toContain("status: OK");
    const contextId = /contextId: (\S+)/.exec(resolved.text)![1]!;
    const found = await call("comins_search", { contextId, query: "컬럼을 왼쪽에 고정" });
    const id = /id: (22-column-pinning#\S+)/.exec(found.text)![1]!;
    const read = await call("comins_read", { contextId, id });
    expect(read.text).toContain("status: OK");
    expect(read.text).toContain('pinned: "left"');
  });

  // 도구를 코드로 호출하는 호스트는 응답을 객체로 받아 다음 호출에 넘긴다.
  test("응답 값을 객체로도 받아 이어서 호출할 수 있다", async () => {
    const resolved = await call("comins_resolve", { version: "0.2.3" });
    expect(resolved.data).toMatchObject({ status: "OK", contextId: "comins-table@0.2.3/react" });
    const contextId = resolved.data!.contextId;
    const found = await call("comins_search", { contextId, query: "컬럼을 왼쪽에 고정" });
    expect(found.data).toMatchObject({ status: "OK", items: expect.arrayContaining([expect.objectContaining({ id: "22-column-pinning#column-pinning" })]) });
    const read = await call("comins_read", { contextId, id: found.data!.items[0].id });
    expect(read.data).toMatchObject({ status: "OK", body: expect.stringContaining("pinned"), source: expect.stringContaining("docs/ko/") });
  });

  test("버전 대신 경로를 넘기면 빠진 인자를 알리고, 버전이 있으면 여분 인자는 무시한다", async () => {
    const wrong = await call("comins_resolve", { packagePath: "node_modules/comins-table/package.json" });
    expect(wrong).toMatchObject({ isError: true, text: expect.stringContaining("version") });
    const extra = await call("comins_resolve", { packagePath: "node_modules/comins-table/package.json", version: "0.2.3" });
    expect(extra.data).toMatchObject({ status: "OK" });
    const { tools } = await client.listTools();
    expect(tools.find((tool) => tool.name === "comins_resolve")?.inputSchema.required).toEqual(["version"]);
  });

  test("수록 목록을 contextId로 쓰면 버전 확인으로 돌려보낸다", async () => {
    for (const contextId of ["comins-table@0.2.3", "comins-table@0.2.3 (react)"]) {
      const result = await call("comins_search", { contextId, query: "필터" });
      expect(result).toMatchObject({ isError: true, text: expect.stringContaining("comins_resolve({ package") });
    }
  });

  test("resolve 응답을 통째로 contextId에 넣으면 꺼낼 필드를 알려 준다", async () => {
    const resolved = (await call("comins_resolve", { version: "0.2.3" })).data;
    const result = await call("comins_search", { contextId: resolved, query: "필터" });
    expect(result).toMatchObject({ isError: true, text: expect.stringContaining("contextId 문자열만") });
  });

  test("잘못된 contextId는 오류다", async () => {
    expect((await call("comins_search", { contextId: "comins-table@0.2.2", query: "필터" })).isError).toBe(true);
    expect((await call("comins_read", { contextId: "없음", id: "CominsTable" })).isError).toBe(true);
    const long = await call("comins_search", { contextId: "가".repeat(21_000), query: "필터" });
    expect(long.isError).toBe(true);
    expect(long.text.length).toBeLessThanOrEqual(OUTPUT_LIMIT);
    const named = await call("comins_resolve", { package: "x".repeat(21_000), version: "0.2.3" });
    expect(named.isError).toBe(true);
    expect(named.text.length).toBeLessThanOrEqual(OUTPUT_LIMIT);
  });
});

test("버전을 인자로 주면 그 버전만 제공한다", async () => {
  const client = new Client({ name: "test", version: "0.0.0" });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [server, "0.2.3"], cwd: "/" }));
  try {
    const status = async (version: string) =>
      ((await client.callTool({ name: "comins_resolve", arguments: { version } })).structuredContent as { status: string }).status;
    expect([await status("0.2.3"), await status("0.2.5")]).toEqual(["OK", "VERSION_NOT_INDEXED"]);
  } finally {
    await client.close();
  }
});

describe("도구 상태", () => {
  const bundle = loadBundle(BUNDLE_DIR);
  const textOf = (source: Bundle) => {
    const { resolve, search, read } = createTools([source]);
    return {
      resolve: (input: Parameters<typeof resolve>[0]) => resolve(input).text,
      search: (input: Parameters<typeof search>[0]) => search(input).text,
      read: (input: Parameters<typeof read>[0]) => read(input).text,
    };
  };
  const tools = textOf(bundle);
  const contextId = "comins-table@0.2.3/react";

  test.each([
    [{}, "NEEDS_VERSION"],
    [{ package: "comins-table" }, "NEEDS_VERSION"],
    [{ version: "^0.2.3" }, "NEEDS_VERSION"],
    [{ version: "latest" }, "NEEDS_VERSION"],
    [{ version: "0.2" }, "NEEDS_VERSION"],
    [{ version: "0.2.2" }, "VERSION_NOT_INDEXED"],
    [{ version: "0.2.3-beta.1" }, "VERSION_NOT_INDEXED"],
    [{ version: "0.2.3+build.1" }, "VERSION_NOT_INDEXED"],
    [{ version: "0.2.3" }, "OK"],
    [{ package: "comins-sortable", version: "0.2.3" }, "NO_EVIDENCE"],
    [{ version: "0.2.3", framework: "vue" }, "NO_EVIDENCE"],
  ])("resolve %j → %s", (input, status) => {
    const text = tools.resolve(input);
    expect(text).toContain(`status: ${status}\n`);
    expect(text).toContain("comins-table@0.2.3");
    expect(text.includes("contextId:")).toBe(status === "OK");
  });

  test("성공 응답은 다음 호출을 실제 값으로 알려 준다", () => {
    expect(tools.resolve({ version: "0.2.3" })).toContain(`comins_search({ contextId: "${contextId}"`);
    const text = tools.search({ contextId, query: "컬럼 고정" });
    const [, hinted, id] = /comins_read\(\{ contextId: "([^"]+)", id: "([^"]+)" \}\)/.exec(text)!;
    expect(tools.read({ contextId: hinted!, id: id! })).toContain("status: OK\n");
  });

  test.each(["pivot", "피벗 테이블로 바꾸기", "차트 그리기", "SSR에서 렌더링", "서버 측 행 모델", "서버 행 모델", "server-side-row-model", "server rendering", "AI 도우미", "피벗이 없는데 어떻게 만들어?", "서버 사이드 로우 모델", "Can I use the built-in charting API?", "Is there no pivot table API?", "Does CominsTable have a built-in PivotTable feature?", "hydration"])(
    "미지원 검색: %s",
    (query) => expect(tools.search({ contextId, query })).toContain("status: UNSUPPORTED\n"),
  );

  test("지원 기능은 미지원으로 잘못 안내하지 않는다", () => {
    for (const query of ["행 그룹 합계", "필터", "assertion", "구간별 서버 조회"]) {
      expect(tools.search({ contextId, query })).toContain("status: OK\n");
    }
  });

  test("서버 측 행 데이터 조회와 서버 측 행 모델을 구분한다", () => {
    const both = createTools([bundle, loadBundle(path.resolve("bundles/comins-table/0.2.5"))]);
    for (const version of ["0.2.3", "0.2.5"]) {
      const contextId = `comins-table@${version}/react`;
      for (const query of [
        "서버 측 행 데이터를 Viewport Datasource로 어떻게 불러오나요?",
        "How do I load server-side rows with Viewport Datasource?",
      ]) {
        expect(both.search({ contextId, query }).data).toMatchObject({
          status: "OK",
          items: expect.arrayContaining([expect.objectContaining({ title: expect.stringContaining("Viewport Datasource") })]),
        });
      }
      expect(both.search({ contextId, query: "서버 측 행 모델을 쓸 수 있나요?" }).data.features).toBe("server-side-row-model");
    }
  });

  test.each(["How can I build a crosstab with the native grid API?", "내장 크로스탭", "내장 교차표"])("피벗 동의어를 찾는다: %s", (query) => {
    const both = createTools([bundle, loadBundle(path.resolve("bundles/comins-table/0.2.5"))]);
    for (const version of ["0.2.3", "0.2.5"]) {
      expect(both.search({ contextId: `comins-table@${version}/react`, query }).data).toMatchObject({
        status: "UNSUPPORTED", features: "pivot",
      });
    }
  });

  test.each(["Can ReactDOMServer.renderToString render this table?", "Can I call hydrateRoot?"])(
    "SSR API 이름을 버전별로 판정한다: %s", (query) => {
      const both = createTools([bundle, loadBundle(path.resolve("bundles/comins-table/0.2.5"))]);
      expect(both.search({ contextId, query }).data).toMatchObject({ status: "UNSUPPORTED", features: "ssr" });
      expect(both.search({ contextId: "comins-table@0.2.5/react", query }).data.status).toBe("OK");
    },
  );

  test("미지원 기능과 함께 물은 지원 기능의 근거도 준다", () => {
    const text = tools.search({ contextId, query: "피벗과 행 그룹 합계를 표시하는 방법" });
    expect(text).toContain("status: UNSUPPORTED\n");
    expect(text).toContain("id: 20-row-grouping#");
  });

  test.each([
    ["피벗 없이 행 그룹 합계를 표시하는 방법", "id: 20-row-grouping#"],
    ["group total without pivot", "id: 20-row-grouping#"],
    ["셀에 외부 차트를 cell.render로 넣기", "id: "],
    ["SSR 없이 클라이언트에서만 렌더링", "id: "],
    ["서버 사이드 로우 모델을 안 쓰고 페이지를 나누려면?", "id: "],
    ["Can I show totals without using charting?", "id: 18-summary-row#"],
    ["피벗 테이블 없이 합계 행만 표시", "id: "],
    ["차트는 필요 없고 그룹 합계만 표시", "id: 20-row-grouping#"],
    ["서버 측 행 모델 없이 페이지 나누기", "id: 05-pagination"],
    ["I don't need a pivot table, just group totals", "id: 20-row-grouping#"],
  ])("쓰지 않겠다거나 직접 넣겠다는 질문은 미지원이 아니다: %s", (query, id) => {
    const text = tools.search({ contextId, query });
    expect(text).toContain("status: OK\n");
    expect(text).toContain("이 버전에 내장 기능이 없습니다");
    expect(text).toContain(id);
  });

  test("절을 읽으면 같은 문서의 설정과 예제 절을 알려 준다", () => {
    const text = tools.read({ contextId, id: "21-column-filtering#column-filtering" });
    expect(text).toContain("21-column-filtering#controlled-모델 (예제 코드)");
    expect(tools.read({ contextId, id: "21-column-filtering#controlled-모델" })).toContain("onChangeOpenColumnId");
  });

  test("버전마다 자기 근거만 준다", () => {
    const both = createTools([bundle, loadBundle(path.resolve("bundles/comins-table/0.2.5"))]);
    const next = both.resolve({ version: "0.2.5" }).data.contextId!;
    expect(both.read({ contextId: next, id: "CominsTableRef" }).text).toContain("releaseFocus");
    expect(both.read({ contextId, id: "CominsTableRef" }).text).not.toContain("releaseFocus");
    // 0.2.4부터 초기 HTML과 hydration을 지원한다.
    expect(both.search({ contextId: next, query: "SSR" })).toMatchObject({ data: { status: "OK", items: expect.arrayContaining([expect.objectContaining({ id: "01-quick-start#서버-렌더링과-hydration" })]) } });
    expect(both.search({ contextId, query: "SSR" }).data.status).toBe("UNSUPPORTED");
    expect(both.resolve({ version: "0.2.4" }).data.status).toBe("VERSION_NOT_INDEXED");
  });

  test("미지원 ID만 물으면 무관한 지원 문서를 덧붙이지 않는다", () => {
    for (const id of bundle.unsupported) expect(tools.search({ contextId, query: id })).not.toContain("id: ");
  });

  test("없는 API 이름에는 비슷한 결과일 뿐이라고 알린다", () => {
    expect(tools.search({ contextId, query: "exportCominsRowsToPdf" })).toContain("이름은 이 버전의 문서와 API에 없습니다");
    for (const name of ["exportCominsRowsToXlsx", "onChangeData", "rowDetail"]) {
      expect(tools.search({ contextId, query: name })).not.toContain("이 버전의 문서와 API에 없습니다");
    }
  });

  test("여러 줄 prop 선언을 끝까지 읽는다", () => {
    const text = tools.read({ contextId, id: "rowDetail" });
    expect(text).toMatch(/rowDetail\?: \{[^]*render[^]*\};/);
  });

  test.each([
    ["data-testid", /"data-testid"\?: string;/],
    ["buffer-size", /"buffer-size"\?: number;/],
    ["loadingContent.render", /render\?: \(\) => React\.ReactNode;/],
  ])("두 버전에서 %s 선언과 소유 타입을 읽는다", (id, declaration) => {
    const both = createTools([bundle, loadBundle(path.resolve("bundles/comins-table/0.2.5"))]);
    for (const version of ["0.2.3", "0.2.5"]) {
      const { status, body } = both.read({ contextId: `comins-table@${version}/react`, id }).data;
      expect(status).toBe("OK");
      expect(body).toContain("CominsFlatTableBaseProps");
      expect(body).toMatch(declaration);
    }
  });

  test("배포 묶음에서 CoreFilterConfig의 원본 선언을 읽는다", () => {
    for (const version of ["0.2.3", "0.2.5"]) {
      const current = loadBundle(path.resolve(`bundles/comins-table/${version}`));
      const { status, body } = createTools([current]).read({
        contextId: `comins-table@${version}/react`, id: "CoreFilterConfig",
      }).data;
      expect(status).toBe("OK");
      expect(body).toContain('import type { CominsColumnFilterConfig } from "comins-table/core"');
      expect(body).toContain("dist/core/model.d.ts:");
      expect(body).toContain("caseSensitive?: boolean;");
      expect(body).not.toContain("Omit<CoreFilterConfig");
    }
  });

  test("선언 내부에서 바인딩된 타입 매개변수는 API 이름으로 읽히지 않는다", () => {
    const both = createTools([bundle, loadBundle(path.resolve("bundles/comins-table/0.2.5"))]);
    for (const version of ["0.2.3", "0.2.5"]) {
      for (const id of ["T", "TData", "TValue"]) {
        expect(both.read({ contextId: `comins-table@${version}/react`, id }).data.status).toBe("NO_EVIDENCE");
      }
    }
  });

  test("중첩 속성은 실제 부모와 일치하고 동일한 소유 선언은 한 번만 나온다", () => {
    const entry = {
      symbol: "First", entries: ["comins-table"], typeOnly: true,
      declaration: `type First = { loadingContent: { label: "render?: string;" }; other: { render?: number }; };
        // loadingContent.render commentOnly
      `,
      source: { path: "first.d.ts", line: 1 },
    };
    const second = {
      ...entry, symbol: "Second", source: { path: "second.d.ts", line: 1 },
      declaration: 'type Second = { readonly loadingContent?: ({ "render"?: () => "]};" } | null); };',
    };
    const third = {
      ...entry, symbol: "Third", source: { path: "third.d.ts", line: 1 },
      declaration: "type Third = { loadingContent: () => string | { render: boolean }; };",
    };
    const fourth = {
      ...second, symbol: "Fourth", source: { path: "fourth.d.ts", line: 1 },
      declaration: second.declaration.replace("Second", "Fourth"),
    };
    const fifth = {
      ...third, symbol: "Fifth", source: { path: "fifth.d.ts", line: 1 },
      declaration: "type Fifth = { loadingContent: { render: boolean }[]; };",
    };
    const read = (id: string) => createTools([{ ...bundle, api: [entry, second, second, third, fourth, fifth] }]).read({ contextId, id }).data;
    const match = read("loadingContent.render");
    expect(match.status).toBe("OK");
    expect(match.body).toContain("Second");
    expect(match.body).toContain("Fourth");
    expect(match.body).not.toMatch(/First|Third|Fifth/);
    expect(match.body?.match(/"render"\?: \(\) => "\]\};"/g)).toHaveLength(2);
    for (const id of ["other.label", "loadingContent.missing", "commentOnly", "First.render", "number", "string"]) {
      expect(read(id).status).toBe("NO_EVIDENCE");
    }
  });

  test("근거가 없으면 NO_EVIDENCE다", () => {
    expect(tools.search({ contextId, query: "qzxvkj" })).toContain("status: NO_EVIDENCE\n");
    expect(tools.read({ contextId, id: "없는-절#a" })).toContain("status: NO_EVIDENCE\n");
    expect(tools.read({ contextId, id: "pivot" })).toContain("status: UNSUPPORTED\n");
  });

  test("API 이름과 prop 이름을 읽는다", () => {
    expect(tools.read({ contextId, id: "CominsTableColumn" })).toContain('import type { CominsTableColumn } from "comins-table"');
    expect(tools.read({ contextId, id: "CominsTable" })).toContain('import { CominsTable } from "comins-table"');
    expect(tools.read({ contextId, id: "importCominsRowsFromCsv" })).toContain('"comins-table/core"');
    expect(tools.read({ contextId, id: "onChangeData" })).toContain("onChangeData?: (data: TData[]) => void;");
    expect(tools.read({ contextId, id: "CominsFlatTableBaseProps" })).toContain("import할 수 없습니다");
  });

  test("모든 출력이 한도를 넘지 않고 잘린 사실을 알린다", () => {
    for (const id of [...bundle.sections.map((item) => item.id), ...bundle.api.map((item) => item.symbol)]) {
      const text = tools.read({ contextId, id });
      expect(text).toContain("status: OK\n");
      expect(text.length).toBeLessThanOrEqual(OUTPUT_LIMIT);
    }
    expect(OUTPUT_LIMIT).toBe(20_000);
    const long: Bundle = { ...bundle, sections: [{ ...bundle.sections[0]!, id: "긴-절", body: "가".repeat(50_000) }] };
    const text = textOf(long).read({ contextId, id: "긴-절" });
    expect(JSON.stringify(createTools([long]).read({ contextId, id: "긴-절" }).data).length).toBeLessThanOrEqual(OUTPUT_LIMIT);
    expect(text.length).toBeLessThanOrEqual(OUTPUT_LIMIT);
    expect(text).toContain("잘렸습니다");
  });
});

describe("로컬 모델 검증에서 나온 문제", () => {
  const tools = createTools([loadBundle(path.resolve("bundles/comins-table/0.2.3"))]);
  const contextId = "comins-table@0.2.3/react";
  test("스타일 import가 없는 시작 예제에는 그 사실을 알린다", () => {
    expect(tools.read({ contextId, id: "01-quick-start#quick-start" }).data.message).toContain('import "comins-table/styles.css"');
  });
  test("미지원 기능만 물으면 관계없는 문서를 붙이지 않는다", () => {
    expect(tools.search({ contextId, query: "pivot table" }).data).toMatchObject({ status: "UNSUPPORTED" });
    expect(tools.search({ contextId, query: "pivot table" }).data.items ?? []).toEqual([]);
  });
  test("문장 안의 없는 API 이름도 없다고 알린다", () => {
    expect(tools.search({ contextId, query: "예제에서 createCominsRowFormulaEngine을 봤는데 import할 수 있어?" }).data.message).toContain("이름은 이 버전의 문서와 API에 없습니다");
  });
});
