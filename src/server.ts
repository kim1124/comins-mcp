import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

import { loadBundle } from "./bundle.ts";
import { createTools, type Reply } from "./tools.ts";

// 일부 호스트는 안내문의 앞 512자만 모델에 전달한다.
const INSTRUCTIONS = `Comins 라이브러리로 앱을 만들 때 설치한 버전의 문서와 API를 찾는 도구다.
순서: 1) node_modules/comins-table/package.json의 정확한 버전으로 comins_resolve를 호출한다. 2) 받은 contextId로 comins_search에 하려는 일이나 API 이름을 묻는다. 3) comins_read로 본문과 타입 선언을 읽고 구현한다.
UNSUPPORTED면 그 버전에 없는 기능이다. prop이나 import를 지어내지 말고 사용자에게 미지원이라고 알린다. NO_EVIDENCE면 추측하지 말고 다른 말로 다시 찾는다.`;

const BUNDLES_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "../bundles");

const folders = (dir: string) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(dir, entry.name));

const tools = createTools(folders(BUNDLES_DIR).flatMap(folders).map(loadBundle));
const annotations = { readOnlyHint: true, idempotentHint: true, openWorldHint: false };
const outputSchema = z.object({
  status: z.enum(["OK", "NEEDS_VERSION", "VERSION_NOT_INDEXED", "UNSUPPORTED", "NO_EVIDENCE"]),
  contextId: z.string().optional(),
  available: z.string().optional(),
  version: z.string().optional(),
  source: z.string().optional(),
  features: z.string().optional(),
  message: z.string().optional(),
  items: z.array(z.object({ id: z.string(), title: z.string(), excerpt: z.string() })).optional(),
  body: z.string().optional(),
});
const reply = ({ text, data }: Reply) => ({ content: [{ type: "text" as const, text }], structuredContent: data });

serveStdio(() => {
  const server = new McpServer({ name: "comins", version: "0.0.0" }, { instructions: INSTRUCTIONS });

  server.registerTool(
    "comins_resolve",
    {
      title: "Comins 버전 확인",
      description: "설치한 Comins 패키지의 문서가 있는지 확인하고 contextId를 받는다. 다른 도구보다 먼저 호출한다.",
      inputSchema: z.object({
        package: z.string().optional().describe("패키지 이름. 생략하면 comins-table"),
        version: z.string().optional().describe("설치된 정확한 버전. 예: 0.2.3"),
        framework: z.string().optional().describe("생략하면 react"),
      }),
      outputSchema,
      annotations,
    },
    (input) => reply(tools.resolve(input)),
  );
  server.registerTool(
    "comins_search",
    {
      title: "Comins 문서 검색",
      description: "하려는 일, 증상, API 이름으로 문서의 절과 타입 선언을 최대 5개 찾는다.",
      inputSchema: z.object({
        contextId: z.string().describe("comins_resolve가 준 값"),
        query: z.string().min(1).max(500).describe("한국어 질문 또는 API 이름"),
      }),
      outputSchema,
      annotations,
    },
    (input) => reply(tools.search(input)),
  );
  server.registerTool(
    "comins_read",
    {
      title: "Comins 문서 읽기",
      description: "검색 결과의 id, API 이름, prop 이름으로 본문이나 타입 선언을 읽는다.",
      inputSchema: z.object({
        contextId: z.string().describe("comins_resolve가 준 값"),
        id: z.string().min(1).max(300).describe("검색 결과의 id 또는 API 이름"),
      }),
      outputSchema,
      annotations,
    },
    (input) => reply(tools.read(input)),
  );
  return server;
});
