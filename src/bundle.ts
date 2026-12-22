import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

import { correct, guideSections } from "./guides.ts";
import { apiFile, frameworks, PRODUCTS, SOURCES, type Framework } from "./sources.ts";

export type Section = {
  id: string;
  title: string;
  heading: string;
  body: string;
  symbols: string[];
  source: { commit: string; path: string; line: number };
};

/** `entries`는 import할 수 있는 진입점이다. 비어 있으면 공개 타입이 참조할 뿐 앱에서 import할 수 없다. */
export type ApiEntry = {
  symbol: string;
  /** 패키지 선언에서 이 심볼을 가져올 때 사용한 로컬 이름. */
  aliases?: string[];
  entries: string[];
  /** 실행 시점에 없는 타입이라 `import type`으로 가져와야 한다. */
  typeOnly: boolean;
  declaration: string;
  source: { path: string; line: number };
};

export type Bundle = {
  package: string;
  version: string;
  framework: Framework;
  guideCommit?: string;
  commit: string;
  integrity: string;
  sections: Section[];
  api: ApiEntry[];
  unsupported: string[];
};

export type Manifest = Omit<Bundle, "sections" | "api"> & { files: Record<string, string> };

export const sha256 = (data: string | Uint8Array) => createHash("sha256").update(data).digest("hex");

/** 묶음을 읽는다. 폴더(`패키지/버전`)와 기록이 다르거나, 해시가 다른 파일이 하나라도 있으면 오류를 낸다. */
export function loadViews(dir: string): Bundle[] {
  const { files, ...info } = JSON.parse(readFileSync(path.join(dir, "manifest.json"), "utf8")) as Manifest;
  const folder = path.resolve(dir).split(path.sep).slice(-2).join("/");
  if (folder !== `${info.package}/${info.version}`) throw new Error(`묶음 폴더와 기록이 다릅니다: ${folder}, ${info.package}/${info.version}`);
  const source = SOURCES.find((item) => item.package === info.package && item.version === info.version);
  if (!source || source.commit !== info.commit || source.integrity !== info.integrity ||
      source.guideCommit !== info.guideCommit || source.framework !== info.framework) throw new Error(`묶음의 커밋이나 무결성 값이 원천 목록과 다릅니다: ${folder}`);
  const contents = new Map<string, string>();
  for (const [name, expected] of Object.entries(files)) {
    if (path.isAbsolute(name) || name.split(/[\\/]/).includes("..")) throw new Error(`묶음 밖의 파일입니다: ${name}`);
    const text = readFileSync(path.join(dir, name), "utf8");
    if (sha256(text) !== expected) throw new Error(`묶음 파일이 기록과 다릅니다: ${name}`);
    contents.set(name, text);
  }
  const read = (name: string) => {
    const text = contents.get(name);
    if (text === undefined) throw new Error(`묶음에 파일이 없습니다: ${name}`);
    return JSON.parse(text);
  };
  const sections: Section[] = read("sections.json");
  const other = sections.find((section) => section.source.commit !== (source.guideCommit ?? source.commit));
  if (other) throw new Error(`다른 커밋에서 온 절입니다: ${other.id}`);
  const corrected = correct(info.package, info.version, sections);
  const apis = new Map<string, ApiEntry[]>();
  return frameworks(info.package).map((framework) => {
    const name = apiFile(info.package, framework);
    if (!apis.has(name)) apis.set(name, read(name));
    const visible = guideSections(info.package, framework, corrected);
    const allowed = PRODUCTS[info.package]!.entries[framework]!.map(entry => path.posix.join(info.package, entry));
    const api = apis.get(name)!.filter((item) => {
      if (item.entries.some(entry => !allowed.includes(entry))) throw new Error(`잘못된 진입점: ${folder}/${framework}`);
      // Svelte의 createSortableScope가 Core의 동명 팩토리보다 우선한다.
      if (framework === "svelte" && info.package === "comins-sortable" && item.symbol === "createSortableScope") {
        return item.entries.includes("comins-sortable/svelte");
      }
      return true;
    });
    if (!visible.length || !api.length) throw new Error(`빈 문서 또는 API: ${folder}/${framework}`);
    return { ...info, framework, sections: visible, api };
  });
}

export function loadBundle(dir: string): Bundle {
  return loadViews(dir).find((view) => view.framework === "react")!;
}
