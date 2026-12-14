// 배포 파일을 만들어 빈 폴더에 설치하고, 설치된 실행 파일로 세 도구를 호출한다.
// 폴더를 인자로 주면 검사를 통과한 배포 파일을 그 폴더에 복사한다.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const temp = mkdtempSync(path.join(os.tmpdir(), "comins-mcp-pack-"));
// Windows에서는 npm이 셸 스크립트라 직접 실행할 수 없으므로 npm CLI 파일을 Node로 실행한다.
const npm = process.env.npm_execpath;
if (!npm) throw new Error("npm run check:package로 실행하세요.");
const run = (args: string[], cwd: string) => execFileSync(process.execPath, [npm, ...args], { cwd, encoding: "utf8" });

try {
  run(["pack", "--pack-destination", temp], process.cwd());
  const tarball = path.join(temp, readdirSync(temp).find((name) => name.endsWith(".tgz"))!);
  const files = execFileSync("tar", ["-tzf", tarball], { encoding: "utf8" }).trim().split("\n").map((name) => name.replace(/^package\//, ""));
  const unexpected = files.filter((name) => !/^(package\.json|README\.md|LICENSE|dist\/[\w-]+\.js|bundles\/[\w-]+\/[\d.]+\/(docs\/)?[\w.-]+)$/.test(name));
  if (unexpected.length > 0) throw new Error(`배포하면 안 되는 파일입니다: ${unexpected.join(", ")}`);

  const missing = ["README.md", "LICENSE", "dist/server.js", ...readdirSync("bundles/comins-table").map((name) => `bundles/comins-table/${name}/docs/LICENSE`)].filter((name) => !files.includes(name));
  if (missing.length > 0) throw new Error(`배포 파일에 없습니다: ${missing.join(", ")}`);

  writeFileSync(path.join(temp, "package.json"), '{ "private": true }');
  run(["install", "--omit=dev", "--ignore-scripts", "--no-audit", "--no-fund", tarball], temp);

  const installed = path.join(temp, "node_modules/comins-mcp");
  const personal = files.filter((name) => /\/(Users|home)\/[\w.-]+\/|[A-Z]:\\Users\\/.test(readFileSync(path.join(installed, name), "utf8")));
  if (personal.length > 0) throw new Error(`개인 경로가 들어 있습니다: ${personal.join(", ")}`);

  // MCP 클라이언트는 JSON이 아닌 출력을 조용히 건너뛰므로 표준 출력을 직접 확인한다.
  const hello = { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "check-package", version: "0.0.0" } } };
  const server = [npm, "exec", "--offline", "--", "comins-mcp"];
  const output = execFileSync(process.execPath, server, { cwd: temp, encoding: "utf8", input: `${JSON.stringify(hello)}\n`, timeout: 30_000 });
  const lines = output.trim().split("\n");
  if (lines.some((line) => !line.startsWith('{') || JSON.parse(line).jsonrpc !== "2.0")) throw new Error(`표준 출력에 다른 내용이 섞였습니다: ${output.slice(0, 200)}`);

  const { version } = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };
  const client = new Client({ name: "check-package", version: "0.0.0" });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: server, cwd: temp }));
  try {
    const call = async (name: string, args: Record<string, unknown>) => {
      const { structuredContent, isError } = await client.callTool({ name, arguments: args });
      const data = structuredContent as { status: string; contextId?: string; items?: { id: string }[] } | undefined;
      if (isError || data?.status !== "OK") throw new Error(`${name} 실패: ${JSON.stringify(data)}`);
      return data;
    };
    if (client.getServerVersion()?.version !== version) throw new Error("서버가 알리는 버전이 package.json과 다릅니다.");
    for (const table of readdirSync("bundles/comins-table")) {
      const { contextId } = await call("comins_resolve", { version: table });
      const { items } = await call("comins_search", { contextId, query: "컬럼 고정" });
      await call("comins_read", { contextId, id: items![0]!.id });
    }
  } finally {
    await client.close();
  }
  const outDir = process.argv[2];
  if (outDir) {
    mkdirSync(outDir, { recursive: true });
    copyFileSync(tarball, path.join(outDir, path.basename(tarball)));
  }
  console.log(`배포 파일 확인 완료: 파일 ${files.length}개, 버전 ${version}`);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
