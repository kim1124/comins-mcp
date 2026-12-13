import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

export type Section = {
  id: string;
  title: string;
  heading: string;
  body: string;
  symbols: string[];
  source: { commit: string; path: string; line: number };
};

/** `entry`가 `internal`이면 공개 타입이 참조할 뿐 앱에서 import할 수 없다. */
export type ApiEntry = {
  symbol: string;
  entry: string;
  declaration: string;
  source: { path: string; line: number };
};

export type Bundle = {
  package: string;
  version: string;
  framework: "react";
  commit: string;
  integrity: string;
  sections: Section[];
  api: ApiEntry[];
  unsupported: string[];
};

export type Manifest = Omit<Bundle, "sections" | "api"> & { files: Record<string, string> };

export const sha256 = (data: string | Uint8Array) => createHash("sha256").update(data).digest("hex");

/** 묶음을 읽는다. 기록된 해시와 다른 파일이 하나라도 있으면 오류를 낸다. */
export function loadBundle(dir: string): Bundle {
  const { files, ...info } = JSON.parse(readFileSync(path.join(dir, "manifest.json"), "utf8")) as Manifest;
  const contents = new Map<string, string>();
  for (const [name, expected] of Object.entries(files)) {
    const text = readFileSync(path.join(dir, name), "utf8");
    if (sha256(text) !== expected) throw new Error(`묶음 파일이 기록과 다릅니다: ${name}`);
    contents.set(name, text);
  }
  const read = (name: string) => {
    const text = contents.get(name);
    if (text === undefined) throw new Error(`묶음에 파일이 없습니다: ${name}`);
    return JSON.parse(text);
  };
  return { ...info, sections: read("sections.json"), api: read("api.json") };
}
