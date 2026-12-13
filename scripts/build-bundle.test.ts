import { cp, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterAll, beforeAll, expect, test } from "vitest";

import { loadBundle, type Bundle } from "../src/bundle";
import { cleanGuide, splitSections, toGuides, verifyIntegrity } from "./build-bundle";

const BUNDLE_DIR = path.resolve("bundles/comins-table/0.2.3");
let temp: string;
let bundle: Bundle;

beforeAll(async () => {
  temp = await mkdtemp(path.join(os.tmpdir(), "comins-bundle-"));
  bundle = loadBundle(BUNDLE_DIR);
});
afterAll(() => rm(temp, { recursive: true, force: true }));

test("tarball 무결성 값이 다르면 중단한다", () => {
  expect(() => verifyIntegrity(Buffer.from("다른 파일"), "sha512-AAAA")).toThrow("무결성");
});

test("가이드가 0건이면 중단한다", () => {
  expect(() => toGuides([])).toThrow("가이드");
});

test("탐색 줄과 로컬 주소를 지우고 본문은 남긴다", () => {
  const { text } = cleanGuide(
    "# 제목\n\n[문서 홈](../README.md) · [English](../user/a.md)\n\n예제는 [`/a`](http://127.0.0.1:4002/a)에서 본다.\n",
  );
  expect(text).toBe("# 제목\n\n\n\n예제는 `/a`에서 본다.\n");
});

test("코드 블록 안의 #은 절 제목이 아니며 줄 번호를 보존한다", () => {
  const sections = splitSections("# 문서\n\n머리말\n\n## 절\n\n```sh\n## 주석\n```\n");
  expect(sections.map(({ heading, line }) => [heading, line])).toEqual([["문서", 1], ["절", 5]]);
});

test("원천 정보를 기록한다", () => {
  expect(bundle).toMatchObject({
    package: "comins-table",
    version: "0.2.3",
    framework: "react",
    commit: "065058b950662b4860fd809f8ad3696d71940aec",
    integrity: "sha512-n9A+krA+K/+zZL1YIKjplZBJRtjHGIcT7Sy5gBKAlM6KSszTUUZQu4V44Hy9jTfjoBbysoABSvdeKuSd5r5laQ==",
  });
});

test("절 ID는 중복되지 않고 로컬 주소가 없다", () => {
  expect(new Set(bundle.sections.map((section) => section.id)).size).toBe(bundle.sections.length);
  expect(JSON.stringify(bundle)).not.toContain("127.0.0.1");
});

test("재수출된 타입과 값의 선언이 있다", () => {
  const find = (symbol: string) => bundle.api.find((entry) => entry.symbol === symbol);
  expect(find("CominsTableColumn")?.declaration).toContain("field");
  expect(find("CominsTable")?.declaration).toContain("CominsTable");
  expect(find("CominsTableColumn")?.entry).toBe("comins-table");
  expect(bundle.api.some((entry) => entry.entry === "comins-table/xlsx")).toBe(true);
});

test("공개 타입이 참조하는 내부 타입은 import할 수 없다고 표시한다", () => {
  const owner = bundle.api.find((entry) => /^\s+onChangeData\?/m.test(entry.declaration));
  expect(owner).toBeDefined();
  const internal = bundle.api.find((entry) => entry.symbol === "CominsFlatTableBaseProps");
  expect(internal?.entry).toBe("internal");
});

test("미지원 목록이 기능 목록과 같다", () => {
  expect([...bundle.unsupported].sort()).toEqual(["ai-assistant", "charts", "pivot", "server-side-row-model", "ssr"]);
});

test("사람이 읽는 문서에 같은 절, API, 미지원 목록이 있다", async () => {
  const docs = path.join(BUNDLE_DIR, "docs");
  const names = await readdir(docs);
  expect(names).toEqual(expect.arrayContaining(["api.md", "unsupported.md", "08-cell.md"]));
  const all = (await Promise.all(names.map((name) => readFile(path.join(docs, name), "utf8")))).join("\n");
  for (const section of bundle.sections) expect(all).toContain(section.body);
  for (const entry of bundle.api) expect(all).toContain(entry.declaration);
  for (const id of bundle.unsupported) expect(all).toContain(`\`${id}\``);
});

test("파일 내용이 바뀌면 읽지 않는다", async () => {
  const copy = path.join(temp, "changed");
  await cp(BUNDLE_DIR, copy, { recursive: true });
  const file = path.join(copy, "sections.json");
  await writeFile(file, (await readFile(file, "utf8")).replace("데이터", "데이타"));
  expect(() => loadBundle(copy)).toThrow("sections.json");
});
