#!/usr/bin/env node
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { z } from "zod";

import { SOURCES } from "./sources.ts";
import { loadViews } from "./bundle.ts";
import { createTools, type Reply } from "./tools.ts";

// 일부 호스트는 안내문의 앞 512자만 모델에 전달한다.
const INSTRUCTIONS = `Comins 라이브러리로 앱을 만들 때 설치한 버전의 문서와 API를 찾는 도구다.
순서: 1) 설치된 Comins 제품의 패키지명과 정확한 버전, 사용 프레임워크를 확인해 comins_resolve({ package, version, framework })를 호출한다. 2) 응답의 contextId로 comins_search({ contextId, query })를 호출한다. 3) 응답 items의 id로 comins_read({ contextId, id })를 호출해 본문을 읽고 구현한다.
UNSUPPORTED면 그 버전에 없는 기능이다. prop이나 import를 지어내지 말고 사용자에게 미지원이라고 알린다. NO_EVIDENCE면 추측하지 말고 다른 말로 다시 찾는다.`;

// src와 dist가 같은 깊이라 개발 실행과 배포본이 같은 경로를 쓴다.
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const BUNDLES_DIR = path.join(ROOT, "bundles");
const { version } = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8")) as { version: string };

// 평가용 위치 인자는 기존 Table 버전 하나만 허용한다. 다른 패키지의 동명 버전은 섞지 않는다.
const only = process.argv[2];
const bundles = SOURCES
  .filter((source) => !only || (source.package === "comins-table" && source.version === only))
  .flatMap((source) => loadViews(path.join(BUNDLES_DIR, source.package, source.version)));
if (bundles.length === 0) throw new Error(`수록하지 않은 버전입니다: ${only}`);

const tools = createTools(bundles);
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

const contextId = z
  .string({ error: 'comins_resolve 응답 전체가 아니라 그 안의 contextId 문자열만 넘기세요. 예: { contextId: resolved.contextId }' })
  .max(200)
  .describe("comins_resolve 응답의 contextId 값(문자열)");

serveStdio(() => {
  const server = new McpServer({ name: "comins", version }, { instructions: INSTRUCTIONS });

  server.registerTool(
    "comins_resolve",
    {
      title: "Comins 버전 확인",
      description: "설치한 Comins 패키지의 문서가 있는지 확인하고 contextId를 받는다. 다른 도구보다 먼저 호출한다. 파일을 읽지 않으므로 경로가 아니라 버전 값을 넘긴다.",
      inputSchema: z.object({
        package: z.string().max(100).optional().describe("comins-table(기본), comins-sortable, comins-grid-layout, comins-capture"),
        version: z.string().max(100).describe("앱의 node_modules/<package>/package.json에 적힌 version 값. 예: 0.2.3"),
        framework: z.string().max(100).optional().describe("react(기본), vue, svelte, vanilla, core 중 제품에서 지원하는 값"),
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
        contextId,
        query: z.string().min(1).max(500).describe("하려는 일을 적은 질문 또는 API 이름"),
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
        contextId,
        id: z.string().min(1).max(300).describe("검색 결과의 id 또는 API 이름"),
      }),
      outputSchema,
      annotations,
    },
    (input) => reply(tools.read(input)),
  );
  return server;
});
