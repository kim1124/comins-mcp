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

  test("잘못된 contextId는 오류다", async () => {
    expect((await call("comins_search", { contextId: "comins-table@0.2.2", query: "필터" })).isError).toBe(true);
    expect((await call("comins_read", { contextId: "없음", id: "CominsTable" })).isError).toBe(true);
    const long = await call("comins_search", { contextId: "가".repeat(21_000), query: "필터" });
    expect(long.isError).toBe(true);
    expect(long.text.length).toBeLessThanOrEqual(OUTPUT_LIMIT);
  });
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

  test.each(["pivot", "피벗 테이블로 바꾸기", "차트 그리기", "SSR에서 렌더링", "서버 측 행 모델"])(
    "미지원 검색: %s",
    (query) => expect(tools.search({ contextId, query })).toContain("status: UNSUPPORTED\n"),
  );

  test("지원 기능은 미지원으로 잘못 안내하지 않는다", () => {
    for (const query of ["행 그룹 합계", "필터", "assertion", "구간별 서버 조회"]) {
      expect(tools.search({ contextId, query })).toContain("status: OK\n");
    }
  });

  test("미지원 기능과 함께 물은 지원 기능의 근거도 준다", () => {
    const text = tools.search({ contextId, query: "피벗 없이 행 그룹 합계를 표시하는 방법" });
    expect(text).toContain("status: UNSUPPORTED\n");
    expect(text).toContain("id: 20-row-grouping#");
  });

  test("여러 줄 prop 선언을 끝까지 읽는다", () => {
    const text = tools.read({ contextId, id: "rowDetail" });
    expect(text).toMatch(/rowDetail\?: \{[^]*render[^]*\};/);
  });

  test("근거가 없으면 NO_EVIDENCE다", () => {
    expect(tools.search({ contextId, query: "qzxvkj" })).toContain("status: NO_EVIDENCE\n");
    expect(tools.read({ contextId, id: "없는-절#a" })).toContain("status: NO_EVIDENCE\n");
    expect(tools.read({ contextId, id: "pivot" })).toContain("status: UNSUPPORTED\n");
  });

  test("API 이름과 prop 이름을 읽는다", () => {
    expect(tools.read({ contextId, id: "CominsTableColumn" })).toContain('import { CominsTableColumn } from "comins-table"');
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
