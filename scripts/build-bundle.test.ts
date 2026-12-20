import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterAll, beforeAll, expect, test, vi } from "vitest";

import { loadBundle, sha256, type ApiEntry, type Bundle } from "../src/bundle";
import { SOURCES } from "../src/sources";
import { createTools } from "../src/tools";
import { build, cleanGuide, splitSections, toGuides, verifyIntegrity, verifyPackage } from "./build-bundle";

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

test("수록하려는 버전이 아닌 package.json이면 중단한다", () => {
  const text = JSON.stringify({ name: "comins-table", version: "0.2.3" });
  expect(() => verifyPackage(text, { package: "comins-table", version: "0.2.3" }, "tarball")).not.toThrow();
  expect(() => verifyPackage(text, { package: "comins-table", version: "0.2.5" }, "tarball")).toThrow("0.2.5");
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

test("배포 트리의 LICENSE와 import 별칭의 원본 선언을 문서 묶음에 싣는다", async () => {
  const fixture = path.join(temp, "license-fixture");
  const repo = path.join(fixture, "upstream");
  const pkg = path.join(fixture, "package");
  const out = path.join(fixture, "out");
  const packageJson = JSON.stringify({ name: "comins-table", version: "0.2.3", exports: { ".": { types: "./index.d.ts" } } });
  const license = "MIT License\n\nCopyright (c) Test\n";
  await mkdir(path.join(repo, "docs/ko"), { recursive: true });
  await mkdir(pkg);
  await writeFile(path.join(repo, "LICENSE"), license);
  await writeFile(path.join(repo, "package.json"), packageJson);
  await writeFile(path.join(repo, "docs/ko/test.md"), "# Test\n\nGuide.\n");
  await writeFile(path.join(repo, "docs/feature-manifest.json"), '{"features":[]}');
  const git = (...args: string[]) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8" }).trim();
  git("init", "-q");
  git("add", ".");
  const tree = git("write-tree");
  await writeFile(path.join(repo, "LICENSE"), "working tree only\n");

  await writeFile(path.join(pkg, "package.json"), packageJson);
  await writeFile(path.join(pkg, "index.d.ts"), [
    'import type { FilterConfig as CoreFilterConfig } from "./model";',
    'export type { FilterConfig } from "./model";',
    "export interface Example<T> { filter: CoreFilterConfig<T>; }",
  ].join("\n"));
  await writeFile(path.join(pkg, "model.d.ts"), "export interface FilterConfig<T> { value: T; }\n");
  const tarball = execFileSync("tar", ["-czf", "-", "-C", fixture, "package"]);
  const integrity = `sha512-${createHash("sha512").update(tarball).digest("base64")}`;
  vi.stubGlobal("fetch", async () => new Response(new Uint8Array(tarball)));
  try {
    await build({ ...SOURCES[0]!, commit: tree, integrity }, repo, out);
  } finally {
    vi.unstubAllGlobals();
  }

  const manifest = JSON.parse(await readFile(path.join(out, "manifest.json"), "utf8"));
  expect(await readFile(path.join(out, "docs/LICENSE"), "utf8")).toBe(license);
  expect(manifest.files["docs/LICENSE"]).toBe(sha256(license));
  const api = JSON.parse(await readFile(path.join(out, "api.json"), "utf8")) as ApiEntry[];
  const tools = createTools([{ ...bundle, api }]);
  const read = (id: string) => tools.read({ contextId: "comins-table@0.2.3/react", id }).data;
  const definition = read("FilterConfig");
  expect(read("CoreFilterConfig")).toEqual(definition);
  expect(definition.body).toContain('import type { FilterConfig } from "comins-table"');
  expect(definition.body).toContain("comins-table/model.d.ts:1");
  expect(definition.body).toContain("export interface FilterConfig<T> { value: T; }");
  expect(read("T").status).toBe("NO_EVIDENCE");
});

test("절 ID는 중복되지 않고 로컬 주소가 없다", () => {
  expect(new Set(bundle.sections.map((section) => section.id)).size).toBe(bundle.sections.length);
  expect(JSON.stringify(bundle)).not.toContain("127.0.0.1");
});

test("재수출된 타입과 값의 선언이 있다", () => {
  const find = (symbol: string) => bundle.api.find((entry) => entry.symbol === symbol);
  expect(find("CominsTableColumn")?.declaration).toContain("field");
  expect(find("CominsTable")?.declaration).toContain("CominsTable");
  expect(find("CominsTableColumn")).toMatchObject({ entries: expect.arrayContaining(["comins-table"]), typeOnly: true });
  expect(find("CominsTable")?.typeOnly).toBe(false);
  expect(bundle.api.some((entry) => entry.entries.includes("comins-table/xlsx"))).toBe(true);
});

test("공개 타입이 참조하는 내부 타입은 import할 수 없다고 표시한다", () => {
  const owner = bundle.api.find((entry) => /^\s+onChangeData\?/m.test(entry.declaration));
  expect(owner).toBeDefined();
  const internal = bundle.api.find((entry) => entry.symbol === "CominsFlatTableBaseProps");
  expect(internal?.entries).toEqual([]);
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
  const copy = path.join(temp, "comins-table/0.2.3");
  await cp(BUNDLE_DIR, copy, { recursive: true });
  const file = path.join(copy, "sections.json");
  await writeFile(file, (await readFile(file, "utf8")).replace("데이터", "데이타"));
  expect(() => loadBundle(copy)).toThrow("sections.json");
});

test("폴더와 기록된 버전이 다르면 읽지 않는다", async () => {
  const copy = path.join(temp, "comins-table/0.2.5");
  await cp(BUNDLE_DIR, copy, { recursive: true });
  expect(() => loadBundle(copy)).toThrow("폴더");
  const file = path.join(copy, "manifest.json");
  const manifest = JSON.parse(await readFile(file, "utf8"));
  await writeFile(file, JSON.stringify({ ...manifest, version: "0.2.5" }));
  expect(() => loadBundle(copy)).toThrow("원천 목록");
  const { commit, integrity } = SOURCES.find((source) => source.version === "0.2.5")!;
  await writeFile(file, JSON.stringify({ ...manifest, version: "0.2.5", commit, integrity }));
  expect(() => loadBundle(copy)).toThrow("다른 커밋에서 온 절");
  await writeFile(file, JSON.stringify({ ...manifest, version: "0.2.5", commit, integrity, files: { "../a.json": "" } }));
  expect(() => loadBundle(copy)).toThrow("묶음 밖");
});

test("수록한 묶음은 원천 목록과 같다", async () => {
  const root = path.resolve("bundles");
  const packages = [...new Set(SOURCES.map(s => s.package))].sort();
  expect((await readdir(root)).sort()).toEqual(packages);
  for (const pkg of packages) {
    const versions = SOURCES.filter(s => s.package === pkg).map(s => s.version);
    expect((await readdir(path.join(root, pkg))).sort()).toEqual(versions.sort());
  }
  for (const { package: pkg, version, commit, integrity } of SOURCES) {
    expect(loadBundle(path.join(root, pkg, version))).toMatchObject({ package: pkg, version, commit, integrity });
  }
});

// 평가 앱에 설치한 실제 패키지와 비교한다. 빠진 진입점이나 잘못된 import 종류를 잡는다.
test("모든 진입점의 실행 시점 export를 값으로 수록한다", async () => {
  const root = path.resolve("eval/template/node_modules/comins-table");
  const { version, exports } = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
  expect(version).toBe(bundle.version);
  for (const [name, target] of Object.entries<any>(exports)) {
    if (!target.types) continue;
    const entry = path.posix.join("comins-table", name);
    const names = Object.keys(await import(path.join(root, target.import)));
    const values = bundle.api.filter((item) => item.entries.includes(entry) && !item.typeOnly).map((item) => item.symbol);
    expect([entry, [...new Set(values)].sort()]).toEqual([entry, names.sort()]);
  }
});
