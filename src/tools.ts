import type { ApiEntry, Bundle } from "./bundle.ts";
import { search as searchBundle, type SearchItem } from "./search.ts";

/** 도구 하나의 응답 길이 한도(문자 수). */
export const OUTPUT_LIMIT = 20_000;

const CUT_NOTICE = "\n\n(길이 한도 때문에 여기서 잘렸습니다. 더 좁은 질문으로 comins_search를 다시 호출하세요.)";

const UNSUPPORTED: Record<string, { name: string; pattern: RegExp }> = {
  pivot: { name: "피벗", pattern: /pivot|피벗|피봇/i },
  charts: { name: "차트", pattern: /\bcharts?\b|차트/i },
  ssr: { name: "서버 렌더링(SSR)", pattern: /\bssr\b|server[- ]side render|서버\s*(사이드|측)?\s*렌더/i },
  "ai-assistant": { name: "AI 어시스턴트", pattern: /ai[- ]assistant|AI\s*어시스턴트/i },
  "server-side-row-model": { name: "서버 측 행 모델", pattern: /server[- ]side row|서버\s*(사이드|측)\s*행/i },
};

export type ResolveInput = { package?: string | undefined; version?: string | undefined; framework?: string | undefined };
export type SearchInput = { contextId: string; query: string };
export type ReadInput = { contextId: string; id: string };

const contextIdOf = (bundle: Bundle) => `${bundle.package}@${bundle.version}/${bundle.framework}`;

type Status = "OK" | "NEEDS_VERSION" | "VERSION_NOT_INDEXED" | "UNSUPPORTED" | "NO_EVIDENCE";
export type ReplyData = {
  status: Status;
  contextId?: string;
  available?: string;
  version?: string;
  source?: string;
  features?: string;
  message?: string;
  items?: SearchItem[];
  body?: string;
};
/** 같은 내용을 모델이 읽을 텍스트와 코드가 쓸 객체로 함께 준다. */
export type Reply = { text: string; data: ReplyData };

function render({ message, items, body, ...head }: ReplyData): string {
  const lines = Object.entries(head).map(([key, value]) => `${key}: ${value}`).join("\n");
  const list = items?.map((item) => `id: ${item.id}\ntitle: ${item.title}\nexcerpt: ${item.excerpt}`).join("\n\n");
  return `${lines}\n${[message, list, body].filter(Boolean).map((part) => `\n${part}\n`).join("")}`;
}

function respond(data: ReplyData): Reply {
  let reply = { text: render(data), data };
  // 객체는 줄바꿈이 이스케이프돼 더 길 수 있으므로 둘 다 한도를 지킬 때까지 본문을 줄인다.
  for (let body = data.body; body !== undefined; ) {
    const excess = Math.max(reply.text.length, JSON.stringify(reply.data).length) - OUTPUT_LIMIT;
    if (excess <= 0) break;
    body = body.slice(0, Math.max(0, body.length - excess - CUT_NOTICE.length));
    const cut = { ...data, body: body + CUT_NOTICE };
    reply = { text: render(cut), data: cut };
  }
  return reply;
}

function describeApi(bundle: Bundle, entry: ApiEntry): string {
  const usage =
    entry.entry === "internal"
      ? "// 공개 타입이 참조하는 내부 타입입니다. 앱에서 import할 수 없습니다."
      : `import { ${entry.symbol} } from "${entry.entry}";`;
  return `${usage}\n// ${bundle.package}/${entry.source.path}:${entry.source.line}\n${entry.declaration}`;
}

/** 선언의 `start`부터 괄호가 모두 닫힌 첫 `;`까지를 자른다. */
function cutMember(declaration: string, start: number): string {
  let depth = 0;
  for (let index = start; index < declaration.length; index += 1) {
    const char = declaration[index]!;
    if ("{([".includes(char)) depth += 1;
    else if ("})]".includes(char)) depth -= 1;
    else if (char === ";" && depth === 0) return declaration.slice(start, index + 1);
  }
  return declaration.slice(start);
}

/** prop이나 메서드 이름의 선언을 소유 타입과 함께 찾는다. */
function findMembers(bundle: Bundle, name: string): string[] {
  if (!/^[A-Za-z_$][\w$]*$/.test(name)) return [];
  const pattern = new RegExp(`^\\s+(?:readonly )?${name.replaceAll("$", "\\$")}\\??[:(<]`, "gm");
  return bundle.api.flatMap((entry) =>
    [...entry.declaration.matchAll(pattern)].map(
      (match) => `// ${entry.symbol}${entry.entry === "internal" ? " (내부 타입)" : ` ("${entry.entry}")`}\n${cutMember(entry.declaration, match.index).trim()}`,
    ),
  );
}

export function createTools(bundles: Bundle[]) {
  const available = bundles.map((bundle) => `${bundle.package}@${bundle.version} (${bundle.framework})`).join(", ");

  const open = (contextId: string): Bundle => {
    const bundle = bundles.find((item) => contextIdOf(item) === contextId);
    if (!bundle) throw new Error(`알 수 없는 contextId입니다: ${contextId.slice(0, 100)}. comins_resolve로 먼저 발급받으세요. 수록: ${available}`);
    return bundle;
  };

  const unsupported = (bundle: Bundle, ids: string[], items: SearchItem[] = []) =>
    respond({
      status: "UNSUPPORTED",
      version: `${bundle.package}@${bundle.version}`,
      features: ids.join(", "),
      message:
        `${ids.map((id) => UNSUPPORTED[id]?.name ?? id).join(", ")}: 이 버전에 내장 기능과 공개 API가 없습니다. ` +
        "관련 prop이나 import를 만들어 쓰지 말고, 미지원이라는 사실을 사용자에게 알리세요." +
        (items.length === 0 ? "" : " 아래는 질문의 나머지 부분과 관련된 지원 문서입니다."),
      ...(items.length > 0 && { items }),
    });

  return {
    resolve(input: ResolveInput): Reply {
      const name = input.package ?? bundles[0]!.package;
      const framework = (input.framework ?? "react").toLowerCase();
      const candidates = bundles.filter((bundle) => bundle.package === name && bundle.framework === framework);
      if (candidates.length === 0) {
        return respond({ status: "NO_EVIDENCE", available, message: `${name}(${framework})은 수록하지 않았습니다.` });
      }
      if (!input.version || !/^\d+\.\d+\.\d+(-[\w.-]+)?(\+[\w.-]+)?$/.test(input.version)) {
        return respond({
          status: "NEEDS_VERSION",
          available,
          message: `앱의 node_modules/${name}/package.json에서 "version" 값을 읽어 정확한 버전으로 다시 호출하세요. 범위(^, ~)나 태그는 쓸 수 없습니다.`,
        });
      }
      const bundle = candidates.find((item) => item.version === input.version);
      if (!bundle) {
        return respond({
          status: "VERSION_NOT_INDEXED",
          available,
          message: `${name}@${input.version} 문서는 없습니다. 다른 버전의 문서를 이 버전의 근거로 쓰지 마세요.`,
        });
      }
      return respond({ status: "OK", contextId: contextIdOf(bundle), available, message: "이 contextId로 comins_search를 호출하세요." });
    },

    search({ contextId, query }: SearchInput): Reply {
      const bundle = open(contextId);
      const patternOf = (id: string) => UNSUPPORTED[id]?.pattern ?? new RegExp(`\\b${id}\\b`, "i");
      const missing = bundle.unsupported.filter((id) => patternOf(id).test(query));
      if (missing.length > 0) {
        const rest = missing.reduce((text, id) => text.replace(new RegExp(patternOf(id), "gi"), " "), query);
        return unsupported(bundle, missing, searchBundle(bundle, rest));
      }
      const items = searchBundle(bundle, query);
      const version = `${bundle.package}@${bundle.version}`;
      if (items.length === 0) {
        return respond({ status: "NO_EVIDENCE", version, message: "근거를 찾지 못했습니다. 다른 표현이나 API 이름으로 다시 찾으세요." });
      }
      return respond({ status: "OK", version, items });
    },

    read({ contextId, id }: ReadInput): Reply {
      const bundle = open(contextId);
      const version = `${bundle.package}@${bundle.version}`;
      if (bundle.unsupported.includes(id)) return unsupported(bundle, [id]);

      const section = bundle.sections.find((item) => item.id === id);
      if (section) {
        const source = `${section.source.path}:${section.source.line} (커밋 ${section.source.commit.slice(0, 7)})`;
        return respond({ status: "OK", version, source, body: `# ${section.title} > ${section.heading}\n\n${section.body}` });
      }
      const entries = bundle.api.filter((item) => item.symbol === id);
      if (entries.length > 0) {
        return respond({ status: "OK", version, body: entries.map((entry) => describeApi(bundle, entry)).join("\n\n") });
      }
      const members = findMembers(bundle, id);
      if (members.length > 0) return respond({ status: "OK", version, body: members.join("\n\n") });
      return respond({ status: "NO_EVIDENCE", version, message: "이 ID나 API 이름은 없습니다. comins_search 결과의 id를 그대로 쓰세요." });
    },
  };
}
