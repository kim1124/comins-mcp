// 배포 파일을 만들어 빈 폴더에 설치하고, 설치된 실행 파일로 세 도구를 호출한다.
// 폴더를 인자로 주면 검사를 통과한 배포 파일을 그 폴더에 복사한다.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { constants, copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import { frameworks, SOURCES } from "../src/sources";
import { fileList, readJson, scanPackage, verifyArtifactLicenses, verifyConsumerLicenses, verifyPackageEntries, type PackageManifest } from "./release-artifact";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const temp = mkdtempSync(path.join(os.tmpdir(), "comins-mcp-pack-"));
// Windows에서는 npm이 셸 스크립트라 직접 실행할 수 없으므로 npm CLI 파일을 Node로 실행한다.
const npm = process.env.npm_execpath;
if (!npm) throw new Error("npm run check:package로 실행하세요.");
const run = (args: string[], cwd: string) => execFileSync(process.execPath, [npm, ...args], {
  cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
});

let check = "package artifact";
try {
  const sourceRoot = process.cwd();
  const manifest = readJson<PackageManifest>("package.json");
  const { version } = manifest;
  run(["run", "build"], sourceRoot);
  const packs = JSON.parse(run(["pack", "--json", "--ignore-scripts", "--pack-destination", temp], sourceRoot)) as
    { filename: string; name: string; version: string; integrity: string; files: { path: string }[] }[];
  const [pack] = packs;
  const filename = `comins-mcp-${version}.tgz`;
  if (packs.length !== 1 || manifest.name !== "comins-mcp" || pack.name !== manifest.name || pack.version !== version ||
      path.basename(filename) !== filename || pack.filename !== filename || readdirSync(temp).join() !== filename) {
    throw new Error("package output check failed");
  }
  const tarball = path.join(temp, filename);
  const digest = () => `sha512-${createHash("sha512").update(readFileSync(tarball)).digest("base64")}`;
  if (digest() !== pack.integrity) throw new Error("package integrity check failed");
  const files = pack.files.map(file => file.path);
  const entries = execFileSync("tar", ["-tzf", tarball], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  verifyPackageEntries(files, entries.trimEnd().split("\n"), manifest);
  const extraction = path.join(temp, "extracted");
  mkdirSync(extraction);
  execFileSync("tar", ["-xzf", tarball, "-C", extraction], { stdio: "pipe" });
  const root = path.join(extraction, "package");
  if (JSON.stringify(fileList(extraction)) !== JSON.stringify(files.map(file => `package/${file}`).sort()) ||
      !readFileSync(path.join(root, "package.json")).equals(readFileSync("package.json"))) {
    throw new Error("extracted package check failed");
  }
  check = "package sensitive data";
  scanPackage(root, path.join(temp, "scanner-report.json"));
  if (files.some(file => /\/(Users|home)\/[\w.-]+\/|[A-Z]:\\Users\\/.test(readFileSync(path.join(root, file), "utf8")))) {
    throw new Error("package contains local paths");
  }
  check = "package license";
  verifyArtifactLicenses(root, manifest);

  check = "consumer installation";
  writeFileSync(path.join(temp, "package.json"), '{ "private": true }');
  run(["install", "--omit=dev", "--ignore-scripts", "--no-audit", "--no-fund", tarball], temp);

  check = "consumer license";
  verifyConsumerLicenses(temp, sourceRoot);

  check = "consumer smoke";
  // MCP 클라이언트는 JSON이 아닌 출력을 조용히 건너뛰므로 표준 출력을 직접 확인한다.
  const hello = { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "check-package", version: "0.0.0" } } };
  const server = [npm, "exec", "--offline", "--", "comins-mcp"];
  const output = execFileSync(process.execPath, server, { cwd: temp, encoding: "utf8", input: `${JSON.stringify(hello)}\n`, timeout: 30_000 });
  const lines = output.trim().split("\n");
  if (lines.some((line) => !line.startsWith('{') || JSON.parse(line).jsonrpc !== "2.0")) throw new Error(`표준 출력에 다른 내용이 섞였습니다: ${output.slice(0, 200)}`);

  const client = new Client({ name: "check-package", version: "0.0.0" });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: server, cwd: temp, stderr: "pipe" }));
  try {
    const call = async (name: string, args: Record<string, unknown>) => {
      const { structuredContent, isError } = await client.callTool({ name, arguments: args });
      const data = structuredContent as { status: string; contextId?: string; items?: { id: string }[] } | undefined;
      if (isError || data?.status !== "OK") throw new Error(`${name} 실패: ${JSON.stringify(data)}`);
      return data;
    };
    if (client.getServerVersion()?.version !== version) throw new Error("서버가 알리는 버전이 package.json과 다릅니다.");
    const defaults = await call("comins_resolve", { version: "0.2.5" });
    if (defaults.contextId !== "comins-table@0.2.5/react") throw new Error(`생략 시 기본값이 다릅니다: ${defaults.contextId}`);
    let count = 0;
    for (const source of SOURCES) {
      for (const framework of frameworks(source.package)) {
        const input = { package: source.package, version: source.version, framework };
        const { contextId } = await call("comins_resolve", input);
        if (contextId !== `${source.package}@${source.version}/${framework}`) throw new Error("설치본 문맥 불일치");
        const query = source.package === "comins-table" ? "컬럼 고정" : "빠른 시작";
        const { items } = await call("comins_search", { contextId, query });
        await call("comins_read", { contextId, id: items![0]!.id });
        count++;
      }
    }
    console.log(`설치본 조회 확인 완료: ${count}개 조합`);
  } finally {
    await client.close();
  }
  const outDir = process.argv[2];
  if (outDir) {
    check = "artifact output";
    mkdirSync(outDir, { recursive: true });
    if (readdirSync(outDir).length !== 0 || digest() !== pack.integrity) throw new Error("artifact output check failed");
    copyFileSync(tarball, path.join(outDir, filename), constants.COPYFILE_EXCL);
  }
  console.log("package-sensitive-data-check: passed");
  console.log("package-license-check: passed");
  console.log(`배포 파일 확인 완료: 파일 ${files.length}개, 버전 ${version}`);
} catch {
  console.error(`package-check: failed (${check})`);
  process.exitCode = 1;
} finally {
  rmSync(temp, { recursive: true, force: true });
}
