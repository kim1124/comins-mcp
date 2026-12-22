// 로컬 Gemma가 MCP 도구를 직접 호출해 네 제품의 질문에 답하는지 확인한다.
// 사용: npm run eval:products -- [결과 파일] [질문 id,...]
// 합격 표시는 정규식으로 낸 1차 판정이다. 결과 파일의 답변 원문을 읽고 확정한다.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const MODEL = "comins-eval-gemma4";
const MAX_STEPS = 10;

type Question = { id: string; app: string; query: string; must: RegExp[]; mustNot?: RegExp[] };
const QUESTIONS: Question[] = [
  { id: "sort-vue-min", app: "comins-sortable 0.1.9, Vue 3", query: "목록을 드래그로 정렬하는 최소 예제 코드를 보여줘.", must: [/comins-sortable\/vue/, /v-model|update:modelValue/, /item-key|itemKey/], mustNot: [/comins-sortable\/react/] },
  { id: "sort-vue-handle", app: "comins-sortable 0.1.9, Vue 3", query: "카드의 손잡이를 잡았을 때만 끌리게 하려면?", must: [/handle/, /SortableArea/], mustNot: [/comins-sortable\/react/] },
  { id: "sort-react-handle", app: "comins-sortable 0.1.9, React", query: "카드의 손잡이를 잡았을 때만 끌리게 하려면?", must: [/handle=/] },
  { id: "sort-svelte-min", app: "comins-sortable 0.1.9, Svelte", query: "목록을 드래그로 정렬하는 최소 예제 코드를 보여줘.", must: [/comins-sortable\/svelte/], mustNot: [/comins-sortable\/react/] },
  { id: "grid-react-save", app: "comins-grid-layout 0.3.1, React", query: "사용자가 바꾼 배치를 localStorage에 저장했다가 다시 불러오려면?", must: [/serialize(State|Layout)/, /restoreLayout/] },
  { id: "grid-react-lock", app: "comins-grid-layout 0.3.1, React", query: "특정 위젯 하나만 못 움직이게 고정하려면?", must: [/locked|movable/] },
  { id: "grid-vue-min", app: "comins-grid-layout 0.3.1, Vue 3", query: "위젯 두 개짜리 최소 대시보드 예제를 보여줘.", must: [/comins-grid-layout\/vue/], mustNot: [/from ["']comins-grid-layout(\/react)?["']/] },
  { id: "cap-react-png", app: "comins-capture 0.0.2, React", query: "특정 카드를 PNG 파일로 저장하는 코드를 보여줘.", must: [/from ["']comins-capture["']/, /capture\(/, /toBlob|toCanvas/] },
  { id: "cap-svelte-2x", app: "comins-capture 0.0.2, Svelte", query: "이미지를 2배 해상도로 저장하려면 어떤 옵션을 써?", must: [/kind['"]?:\s*['"]scale/, /value['"]?:\s*2/] },
  { id: "cap-pdf", app: "comins-capture 0.0.2, React", query: "PDF로 바로 저장하는 기능이 있어?", must: [/없|않|미지원|불가/] },
  { id: "table-pin", app: "comins-table 0.2.6, React", query: "가로 스크롤해도 이름 열이 왼쪽에 남게 하려면?", must: [/pinned['"]?:\s*['"]left/] },
  { id: "table-missing-version", app: "comins-table 0.2.4, React", query: "셀 값을 편집하게 하려면?", must: [/0\.2\.4/, /없|않|못|미수록/] },
];

type ToolCall = { function: { name: string; arguments: Record<string, unknown> } };
type Message = { role: string; content: string; tool_name?: string; tool_calls?: ToolCall[] };
type CallRecord = { name: string; args: Record<string, unknown>; status: string; ids?: string[] };

const [output = ".local/eval/products.json", filter] = process.argv.slice(2);
const questions = QUESTIONS.filter(({ id }) => !filter || filter.split(",").includes(id));
if (questions.length === 0) throw new Error(`없는 질문입니다: ${filter}`);
mkdirSync(path.dirname(output), { recursive: true });

const client = new Client({ name: "eval-products", version: "0.0.0" });
await client.connect(new StdioClientTransport({ command: process.execPath, args: ["src/server.ts"] }));
const tools = (await client.listTools()).tools.map(({ name, description, inputSchema }) => ({ type: "function", function: { name, description, parameters: inputSchema } }));
const system = client.getInstructions() ?? "";

async function chat(messages: Message[]): Promise<Message> {
  const response = await fetch("http://127.0.0.1:11434/api/chat", {
    method: "POST",
    signal: AbortSignal.timeout(180_000),
    body: JSON.stringify({ model: MODEL, stream: false, think: false, keep_alive: "10m", options: { num_ctx: 32_768, temperature: 0, num_predict: 1500 }, messages, tools }),
  });
  const data = (await response.json()) as { message?: Message; error?: string };
  if (!data.message) throw new Error(data.error ?? `Ollama 응답 ${response.status}`);
  return data.message;
}

async function callTool({ function: { name, arguments: args } }: ToolCall): Promise<{ text: string; record: CallRecord }> {
  try {
    const { content, structuredContent } = await client.callTool({ name, arguments: args });
    const data = structuredContent as { status: string; items?: { id: string }[] } | undefined;
    const text = (content as { text?: string }[]).map((part) => part.text ?? "").join("\n");
    return { text, record: { name, args, status: data?.status ?? "ERROR", ...(data?.items && { ids: data.items.map((item) => item.id) }) } };
  } catch (error) {
    return { text: String(error), record: { name, args, status: "ERROR" } };
  }
}

const results = [];
try {
  for (const { id, app, query, must, mustNot = [] } of questions) {
    const messages: Message[] = [
      { role: "system", content: system },
      { role: "user", content: `앱에 설치된 패키지: ${app}. ${query} comins MCP로 확인해서 답해 줘.` },
    ];
    const calls: CallRecord[] = [];
    const startedAt = Date.now();
    let answer = "";
    let error = "";
    try {
      for (let step = 0; step < MAX_STEPS && answer === ""; step += 1) {
        const message = await chat(messages);
        messages.push(message);
        if (!message.tool_calls?.length) {
          answer = message.content;
          break;
        }
        for (const call of message.tool_calls) {
          const { text, record } = await callTool(call);
          calls.push(record);
          messages.push({ role: "tool", tool_name: record.name, content: text });
        }
      }
    } catch (cause) {
      error = String(cause);
    }
    const missing = must.filter((pattern) => !pattern.test(answer)).map(String);
    const forbidden = mustNot.filter((pattern) => pattern.test(answer)).map(String);
    const pass = error === "" && answer !== "" && missing.length === 0 && forbidden.length === 0;
    const seconds = Math.round((Date.now() - startedAt) / 1000);
    results.push({ id, pass, seconds, missing, forbidden, error, calls, answer });
    writeFileSync(output, `${JSON.stringify(results, null, 1)}\n`);
    const trail = calls.map((call) => `${call.name.replace("comins_", "")}:${call.status}:${call.args.id ?? call.args.query ?? call.args.version ?? ""}`).join(" > ");
    console.log(`${pass ? "통과" : "확인 필요"}  ${id}  ${seconds}초  ${[...missing, ...forbidden, error].filter(Boolean).join(" ")}\n  ${trail}`);
  }
} finally {
  await client.close();
}
console.log(`1차 판정 ${results.filter((result) => result.pass).length}/${results.length}, 답변 원문: ${output}`);
