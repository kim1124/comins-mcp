// 배포 tarball과 배포 커밋에서 문서 묶음을 만든다. 작업 트리 파일은 읽지 않는다.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { SyntaxKind, type Node } from "typescript/unstable/ast";
import { API, SymbolFlags, type Symbol as TsSymbol } from "typescript/unstable/sync";

import { sha256, type ApiEntry, type Manifest, type Section } from "../src/bundle";

const SOURCE = {
  package: "comins-table",
  version: "0.2.3",
  framework: "react",
  commit: "065058b950662b4860fd809f8ad3696d71940aec",
  tarball: "https://registry.npmjs.org/comins-table/-/comins-table-0.2.3.tgz",
  integrity: "sha512-n9A+krA+K/+zZL1YIKjplZBJRtjHGIcT7Sy5gBKAlM6KSszTUUZQu4V44Hy9jTfjoBbysoABSvdeKuSd5r5laQ==",
} as const;

// 플레이그라운드는 저장소 개발용 예제 앱 안내라 라이브러리 사용 문서에서 뺀다.
const EXCLUDED_GUIDES = new Set(["docs/ko/README.md", "docs/ko/12-playground.md"]);

const UNSUPPORTED_LABELS: Record<string, string> = {
  "server-side-row-model": "서버 측 행 모델",
  pivot: "피벗",
  charts: "차트",
  "ai-assistant": "AI 어시스턴트",
  ssr: "서버 렌더링(SSR)",
};

export function verifyIntegrity(data: Uint8Array, integrity: string): void {
  const actual = `sha512-${createHash("sha512").update(data).digest("base64")}`;
  if (actual !== integrity) throw new Error(`tarball 무결성 값이 다릅니다: ${actual}`);
}

/** 줄 수를 유지한 채 탐색 링크, 그림, 주석, 로컬 주소를 지운다. */
export function cleanGuide(markdown: string): { text: string } {
  const lines = markdown.split("\n").map((line) => {
    if (/^\[문서 홈\]/.test(line) || /^!\[[^\]]*\]\([^)]*\)$/.test(line) || /^<!--.*-->$/.test(line)) return "";
    return line.replace(/\[([^\]]*)\]\(https?:\/\/127\.0\.0\.1[^)]*\)/g, "$1");
  });
  const text = lines.join("\n");
  if (text.includes("127.0.0.1")) throw new Error("가이드에 로컬 주소가 남아 있습니다.");
  return { text };
}

export function splitSections(text: string): { heading: string; body: string; line: number }[] {
  const sections: { heading: string; lines: string[]; line: number }[] = [];
  let fenced = false;
  for (const [index, line] of text.split("\n").entries()) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    const heading = fenced ? null : /^#{1,3}\s+(.+)$/.exec(line);
    if (heading) sections.push({ heading: heading[1]!.trim(), lines: [], line: index + 1 });
    else sections.at(-1)?.lines.push(line);
  }
  return sections
    .map(({ heading, lines, line }) => ({ heading, body: lines.join("\n").replace(/\n{3,}/g, "\n\n").trim(), line }))
    .filter((section) => section.body !== "");
}

type Guide = { path: string; text: string };

export function toGuides(files: { path: string; markdown: string }[]): Guide[] {
  if (files.length === 0) throw new Error("가이드를 찾지 못했습니다.");
  return files.map((file) => {
    if (file.markdown.trim() === "") throw new Error(`가이드가 비어 있습니다: ${file.path}`);
    return { path: file.path, text: cleanGuide(file.markdown).text };
  });
}

const slug = (text: string) =>
  text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");

function toSections(guides: Guide[], apiNames: Set<string>): Section[] {
  const used = new Set<string>();
  return guides.flatMap((guide) => {
    const name = path.basename(guide.path, ".md");
    const title = /^#\s+(.+)$/m.exec(guide.text)?.[1]?.trim() ?? name;
    return splitSections(guide.text).map(({ heading, body, line }) => {
      const base = `${name}#${slug(heading)}`;
      let id = base;
      for (let count = 2; used.has(id); count += 1) id = `${base}-${count}`;
      used.add(id);
      const inline = [...body.matchAll(/`([A-Za-z_$][\w$]*)`/g)].map((match) => match[1]!);
      const known = [...body.matchAll(/[A-Za-z_$][\w$]*/g)].map((match) => match[0]).filter((word) => apiNames.has(word));
      return {
        id,
        title,
        heading,
        body,
        symbols: [...new Set([...inline, ...known])].sort(),
        source: { commit: SOURCE.commit, path: guide.path, line },
      };
    });
  });
}

function collectApi(packageDir: string): ApiEntry[] {
  const root = realpathSync(packageDir);
  const { exports } = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")) as {
    exports: Record<string, string | { types?: string }>;
  };
  const entries = Object.entries(exports).flatMap(([name, target]) =>
    typeof target === "object" && target.types
      ? [{ entry: path.posix.join(SOURCE.package, name), file: path.join(root, target.types) }]
      : [],
  );
  const config = path.join(root, "tsconfig.bundle.json");
  writeFileSync(
    config,
    JSON.stringify({
      compilerOptions: { module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: true, noEmit: true, types: [] },
      files: entries.map(({ file }) => file),
    }),
  );

  const api = new API();
  try {
    const project = api.updateSnapshot({ openProjects: [config] }).getProject(config);
    if (!project) throw new Error("타입 선언을 열지 못했습니다.");
    const { checker, program } = project;
    const result: ApiEntry[] = [];
    const seen = new Set<string>();
    const pending: Node[] = [];

    const add = (symbol: TsSymbol, name: string, entry: string) => {
      const target = symbol.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
      for (const handle of target.declarations) {
        let node = handle.resolve(project);
        if (!node) throw new Error(`${name}: 선언을 읽지 못했습니다.`);
        // `const a: T`는 선언문 전체를 보여준다.
        while (node.kind === SyntaxKind.VariableDeclaration || node.kind === SyntaxKind.VariableDeclarationList) node = node.parent;
        const file = node.getSourceFile();
        const relative = path.relative(root, file.fileName);
        if (relative.startsWith("..") || relative.includes("node_modules")) continue;
        const start = node.getStart(file, true);
        const key = `${relative}:${start}:${name}`;
        if (seen.has(key)) continue;
        seen.add(key);
        result.push({
          symbol: name,
          entry,
          declaration: file.text.slice(start, node.getEnd()).trim(),
          source: { path: relative, line: file.text.slice(0, start).split("\n").length },
        });
        pending.push(node);
      }
    };

    for (const { entry, file } of entries) {
      const source = program.getSourceFile(file);
      const module = source && checker.getSymbolAtLocation(source);
      if (!module) throw new Error(`${entry}: 모듈을 읽지 못했습니다.`);
      for (const symbol of checker.getExportsOfModule(module)) add(symbol, symbol.name, entry);
    }
    if (result.length === 0) throw new Error("공개 API를 찾지 못했습니다.");

    // 공개 선언이 참조하는 비공개 타입도 모은다. 속성 정의가 그 안에 있는 경우가 많다.
    const publicKeys = new Set(result.map((item) => `${item.source.path}:${item.source.line}`));
    for (let node = pending.shift(); node; node = pending.shift()) {
      const visit = (child: Node): void => {
        if (child.kind === SyntaxKind.TypeReference || child.kind === SyntaxKind.ExpressionWithTypeArguments) {
          const target = child.kind === SyntaxKind.TypeReference ? (child as unknown as { typeName: Node }).typeName : (child as unknown as { expression: Node }).expression;
          const symbol = checker.getSymbolAtLocation(target);
          if (symbol) {
            const real = symbol.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
            if (!(real.flags & SymbolFlags.TypeParameter)) {
              const before = result.length;
              add(real, real.name, "internal");
              // 다른 이름으로 이미 공개된 선언이면 중복해서 싣지 않는다.
              for (let index = result.length - 1; index >= before; index -= 1) {
                const item = result[index]!;
                if (publicKeys.has(`${item.source.path}:${item.source.line}`)) result.splice(index, 1);
              }
            }
          }
        }
        child.forEachChild(visit);
      };
      visit(node);
    }
    return result.sort((a, b) => compare(a.symbol, b.symbol) || compare(a.entry, b.entry) || compare(a.source.path, b.source.path));
  } finally {
    api.close();
  }
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

function renderGuide(sections: Section[]): string {
  const [first] = sections;
  const parts = [`# ${first!.title}`];
  for (const section of sections) {
    if (section.heading !== section.title) parts.push(`## ${section.heading}`);
    parts.push(section.body);
  }
  return `${parts.join("\n\n")}\n`;
}

function renderApi(api: ApiEntry[]): string {
  const parts = [
    `# ${SOURCE.package} ${SOURCE.version} API 선언`,
    "`internal`로 표시한 타입은 공개 타입이 참조하지만 앱에서 import할 수 없다.",
  ];
  for (const entry of api) parts.push(`## ${entry.symbol} (${entry.entry})`, `\`\`\`ts\n${entry.declaration}\n\`\`\``);
  return `${parts.join("\n\n")}\n`;
}

function renderUnsupported(ids: string[]): string {
  const items = ids.map((id) => {
    const label = UNSUPPORTED_LABELS[id];
    if (!label) throw new Error(`미지원 기능의 한국어 이름이 없습니다: ${id}`);
    return `- \`${id}\`: ${label}`;
  });
  return [
    `# ${SOURCE.package} ${SOURCE.version} 미지원 기능`,
    `배포 커밋의 \`docs/feature-manifest.json\`에 미지원(\`unsupported\`)으로 적힌 기능이다. 내장 기능과 공개 API가 없으므로 관련 prop이나 import를 만들어 쓰면 안 된다.`,
    items.join("\n"),
  ].join("\n\n") + "\n";
}

async function main() {
  const repo = process.env.COMINS_TABLE_REPO ?? path.resolve("../comins/data-table");
  const outDir = path.resolve("bundles", SOURCE.package, SOURCE.version);
  const git = (...args: string[]) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", maxBuffer: 1 << 26 });

  const response = await fetch(SOURCE.tarball);
  if (!response.ok) throw new Error(`tarball을 받지 못했습니다: ${response.status}`);
  const tarball = Buffer.from(await response.arrayBuffer());
  verifyIntegrity(tarball, SOURCE.integrity);

  const temp = mkdtempSync(path.join(os.tmpdir(), "comins-package-"));
  try {
    const archive = path.join(temp, "package.tgz");
    writeFileSync(archive, tarball);
    execFileSync("tar", ["-xzf", archive, "-C", temp]);
    const api = collectApi(path.join(temp, "package"));

    const guides = toGuides(
      git("ls-tree", "-r", "--name-only", SOURCE.commit, "docs/ko")
        .split("\n")
        .filter((file) => file.endsWith(".md") && !EXCLUDED_GUIDES.has(file))
        .map((file) => ({ path: file, markdown: git("show", `${SOURCE.commit}:${file}`) })),
    );
    const sections = toSections(guides, new Set(api.map((entry) => entry.symbol)));

    const { features } = JSON.parse(git("show", `${SOURCE.commit}:docs/feature-manifest.json`)) as {
      features: { id: string; status: string }[];
    };
    const unsupported = features.filter((feature) => feature.status === "unsupported").map((feature) => feature.id);

    const files = new Map<string, string>([
      ["sections.json", `${JSON.stringify(sections, null, 1)}\n`],
      ["api.json", `${JSON.stringify(api, null, 1)}\n`],
      ["docs/api.md", renderApi(api)],
      ["docs/unsupported.md", renderUnsupported(unsupported)],
    ]);
    for (const guide of guides) {
      const own = sections.filter((section) => section.source.path === guide.path);
      files.set(`docs/${path.basename(guide.path)}`, renderGuide(own));
    }

    const { tarball: _tarball, ...info } = SOURCE;
    const manifest: Manifest = {
      ...info,
      unsupported,
      files: Object.fromEntries([...files].sort(([a], [b]) => compare(a, b)).map(([name, text]) => [name, sha256(text)])),
    };
    rmSync(outDir, { recursive: true, force: true });
    mkdirSync(path.join(outDir, "docs"), { recursive: true });
    for (const [name, text] of files) writeFileSync(path.join(outDir, name), text);
    writeFileSync(path.join(outDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(`절 ${sections.length}개, API 선언 ${api.length}개, 미지원 ${unsupported.length}개`);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
