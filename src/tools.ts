import type { ApiEntry, Bundle } from "./bundle.ts";
import { search as searchBundle, type SearchItem } from "./search.ts";

/** 도구 하나의 응답 길이 한도(문자 수). */
export const OUTPUT_LIMIT = 20_000;

const STYLES = "comins-table/styles.css";
const CUT_NOTICE = "\n\n(길이 한도 때문에 여기서 잘렸습니다. 더 좁은 질문으로 comins_search를 다시 호출하세요.)";

// 기능 목록의 id를 그대로 쓴 질문과, 그 기능을 가리키는 흔한 표현을 찾는다.
const UNSUPPORTED: Record<string, { name: string; pattern: RegExp }> = {
  pivot: { name: "피벗", pattern: /pivot(ing|s)?([- ]?tables?)?|(피벗|피봇)(\s*(테이블|표))?|\bcrosstabs?\b|크로스탭|교차표/i },
  charts: { name: "차트", pattern: /\bchart(s|ing)?\b|차트/i },
  ssr: { name: "서버 렌더링(SSR)", pattern: /\b(?:ssr|renderToString|hydrateRoot)\b|server[- ](side[- ])?render(ing|ed)?|서버\s*(사이드|측)?\s*렌더(링)?|\bhydrat(e|ion)\b|하이드레이션/i },
  "ai-assistant": { name: "AI 어시스턴트", pattern: /\bai[- ]assistant|AI\s*(어시스턴트|도우미|비서)/i },
  "react-server-components": { name: "React Server Components", pattern: /\brsc\b|\b(?:react[- ])?server[- ]components?\b|(?:리액트\s*)?서버\s*컴포넌트/i },
  "server-side-row-model": { name: "서버 측 행 모델", pattern: /\b(?:ssrm|server(?:[- ]side)?[- ]row[- ]model)\b|서버\s*(?:사이드|측)?\s*(?:행|로우)\s*모델/i },
};

/** 그 기능을 쓰지 않겠다거나 직접 만든 것을 넣겠다는 말이면 내장 기능을 묻는 질문이 아니다. */
function asksFor(pattern: RegExp, query: string): boolean {
  return [...query.matchAll(new RegExp(pattern, "gi"))].some((match) => {
    const before = query.slice(0, match.index);
    const after = query.slice(match.index + match[0].length);
    const excluded = /^([을를은는이가도]|\s*기능[을은이]?)?\s*(없이|말고|제외|빼고|아닌|대신|필요\s*없|필요하지\s*않|안\s*(쓰|쓸|써|사용)|(쓰|사용하)지\s*(않|말))/.test(after) ||
      /^\s+(is|are)\s+not\s+(needed|required)/i.test(after) ||
      /(?<!\b(is|are) there )\b(without|not|no|instead of|(don['’]t|do not|no) (need|want|use)( for)?)\s+(using\s+)?(any\s+|an?\s+|the\s+)?$/i.test(before);
    const external = /(외부|커스텀|직접 만든|external|custom|third[- ]party)\s*$/i.test(before);
    return !excluded && !external;
  });
}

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
  const [main, ...others] = entry.entries;
  const usage =
    main === undefined
      ? "// 공개 타입이 참조하는 내부 타입입니다. 앱에서 import할 수 없습니다."
      : `import ${entry.typeOnly ? "type " : ""}{ ${entry.symbol} } from "${main}";` +
        (others.length === 0 ? "" : `\n// 같은 선언을 ${others.map((name) => `"${name}"`).join(", ")}에서도 가져올 수 있습니다.`);
  // Vue SFC의 기본 export는 typeof __VLS_export만 담으므로 동일 파일의 선언을 함께 보여 준다.
  const related = entry.source.path.endsWith(".vue.d.ts") && entry.entries.length
    ? bundle.api.filter(item => item.source.path === entry.source.path && !item.entries.length) : [];
  const declarations = [entry, ...related].map(item =>
    `// ${bundle.package}/${item.source.path}:${item.source.line}\n${item.declaration}`);
  return [usage, ...declarations].join("\n");
}

type DeclarationToken = { text: string; start: number; end: number; children?: DeclarationToken[] };
const CLOSING = new Map([["{", "}"], ["(", ")"], ["[", "]"], ["<", ">"]]);
const DECLARATION_TOKEN = /\/\*[^]*?\*\/|\/\/[^\r\n]*|"(?:\\[^]|[^"\\])*"|'(?:\\[^]|[^'\\])*'|`(?:\\[^]|[^`\\])*`|[\p{ID_Start}$_][\p{ID_Continue}$]*|=>|\S/gu;

/** 배포 선언에서 객체, 괄호, 제네릭의 경계와 원문 위치를 보존한다. */
function declarationTokens(declaration: string): DeclarationToken[] {
  const root: DeclarationToken[] = [];
  const groups: DeclarationToken[] = [];
  for (const match of declaration.matchAll(DECLARATION_TOKEN)) {
    const text = match[0];
    if (text.startsWith("//") || text.startsWith("/*")) continue;
    const group = groups.at(-1);
    const start = match.index;
    const end = start + text.length;
    if (group && text === CLOSING.get(group.text)) {
      group.end = end;
      groups.pop();
      continue;
    }
    const token: DeclarationToken = { text, start, end };
    (group?.children ?? root).push(token);
    if (CLOSING.has(text)) {
      token.children = [];
      groups.push(token);
    }
  }
  return root;
}

const MEMBER_NAME = /^(?:[\p{ID_Start}$_][\p{ID_Continue}$]*|".*"|'.*')$/u;

function* objectMembers(tokens: DeclarationToken[]) {
  let start = 0;
  for (let end = 0; end <= tokens.length; end += 1) {
    const boundary = tokens[end];
    if (boundary && boundary.text !== ";" && boundary.text !== ",") continue;
    const first = tokens[start];
    const next = tokens[start + 1]?.text ?? "";
    const keyIndex = first?.text === "readonly" && MEMBER_NAME.test(next) ? start + 1 : start;
    const name = tokens[keyIndex]?.text ?? "";
    const shape = keyIndex + (tokens[keyIndex + 1]?.text === "?" ? 2 : 1);
    const kind = tokens[shape]?.text ?? "";
    start = end + 1;
    if (!first || shape >= end || !MEMBER_NAME.test(name) || ![":", "(", "<"].includes(kind)) continue;
    yield {
      name: name.replace(/^["']|["']$/g, ""),
      start: first.start,
      end: boundary?.text === ";" ? boundary.end : tokens[end - 1]!.end,
      type: kind === ":" ? tokens.slice(shape + 1, end) : [],
    };
  }
}

/** 중첩 경로는 속성 값의 객체 타입을 따라간다. */
function* propertyObjects(tokens: DeclarationToken[]): Generator<DeclarationToken[]> {
  for (const [index, token] of tokens.entries()) {
    if (token.text === "=>") return;
    if (index > 0 && !["&", "|"].includes(tokens[index - 1]!.text)) continue;
    if (tokens[index + 1]?.text === "[") continue;
    if (token.text === "{") yield token.children!;
    if (token.text === "(" && tokens[index + 1]?.text !== "=>") yield* propertyObjects(token.children!);
  }
}

function* declarationObjects(tokens: DeclarationToken[]): Generator<DeclarationToken[]> {
  for (const token of tokens) {
    if (!token.children) continue;
    if (token.text === "{") yield token.children;
    yield* declarationObjects(token.children);
  }
}

function* memberSpans(objects: Iterable<DeclarationToken[]>, [name, ...rest]: string[]): Generator<{ start: number; end: number }> {
  for (const object of objects) {
    for (const member of objectMembers(object)) {
      if (member.name !== name) continue;
      if (rest.length === 0) yield member;
      else yield* memberSpans(propertyObjects(member.type), rest);
    }
  }
}

function findMembers(bundle: Bundle, id: string): string[] {
  const names = id.split(".");
  if (names.some((name) => name === "")) return [];
  const matches = new Set<string>();
  for (const entry of bundle.api) {
    const tokens = declarationTokens(entry.declaration);
    const body = tokens.findIndex((token) => ["=", "{"].includes(token.text));
    const objects = names.length === 1
      ? declarationObjects(tokens)
      : propertyObjects(tokens.slice(tokens[body]?.text === "=" ? body + 1 : body));
    for (const { start, end } of memberSpans(objects, names)) {
      const owner = entry.entries.length === 0 ? "내부 타입" : `"${entry.entries[0]}"`;
      matches.add(`// ${entry.symbol} (${owner})\n// ${bundle.package}/${entry.source.path}:${entry.source.line}\n${entry.declaration.slice(start, end)}`);
    }
  }
  return [...matches];
}

export function createTools(bundles: Bundle[]) {
  const available = bundles.map((bundle) => `${bundle.package}@${bundle.version} (${bundle.framework})`).join(", ");

  const open = (contextId: string): Bundle => {
    const bundle = bundles.find((item) => contextIdOf(item) === contextId);
    if (!bundle) throw new Error(`알 수 없는 contextId입니다: ${contextId.slice(0, 100)}. 앱에 설치된 패키지와 버전으로 comins_resolve({ package: "패키지 이름", version: "설치된 버전", framework: "프레임워크" })를 호출하고, 응답의 contextId 값을 그대로 넘기세요.`);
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
      const name = input.package ?? "comins-table";
      const framework = (input.framework ?? "react").toLowerCase();
      const candidates = bundles.filter((bundle) => bundle.package === name && bundle.framework === framework);
      if (candidates.length === 0) {
        return respond({ status: "NO_EVIDENCE", available, message: `${name}(${framework})은 수록하지 않았습니다.` });
      }
      if (!input.version || !/^\d+\.\d+\.\d+(-[\w.-]+)?(\+[\w.-]+)?$/.test(input.version)) {
        return respond({
          status: "NEEDS_VERSION",
          available,
          message: `앱의 node_modules/${name}/package.json에서 "version" 값을 읽어 comins_resolve({ version: "읽은 값", package: "${name}", framework: "${framework}" })로 다시 호출하세요. 파일 경로, 범위(^, ~), 태그는 쓸 수 없습니다.`,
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
      return respond({ status: "OK", contextId: contextIdOf(bundle), available, message: `다음 호출: comins_search({ contextId: "${contextIdOf(bundle)}", query: "하려는 일이나 API 이름" })` });
    },

    search({ contextId, query }: SearchInput): Reply {
      const bundle = open(contextId);
      const patternOf = (id: string) => UNSUPPORTED[id]?.pattern ?? new RegExp(`\\b${id}\\b`, "i");
      const missing = bundle.unsupported.filter((id) => query.trim().toLowerCase() === id || asksFor(patternOf(id), query));
      if (missing.length > 0) {
        const rest = missing.reduce((text, id) => text.replace(new RegExp(patternOf(id), "gi"), " ").replaceAll(id, " "), query);
        return unsupported(bundle, missing, searchBundle(bundle, rest));
      }
      // 쓰지 않겠다고 한 기능의 이름은 검색어에서 뺀다.
      const wanted = bundle.unsupported.reduce((text, id) => text.replace(new RegExp(patternOf(id), "gi"), " "), query);
      // 판정이 틀려도 없는 기능을 있다고 읽지 않게, 이름이 나오면 늘 미지원임을 함께 알린다.
      const mentioned = bundle.unsupported.filter((id) => patternOf(id).test(query)).map((id) => UNSUPPORTED[id]?.name ?? id);
      const note = mentioned.length === 0 ? "" : `${mentioned.join(", ")}: 이 버전에 내장 기능이 없습니다. 아래는 질문의 나머지 부분에 대한 문서입니다. `;
      const items = searchBundle(bundle, /[가-힣\w]/.test(wanted) ? wanted : query);
      const version = `${bundle.package}@${bundle.version}`;
      if (items.length === 0) {
        return respond({ status: "NO_EVIDENCE", version, message: note + "근거를 찾지 못했습니다. 다른 표현이나 API 이름으로 다시 찾으세요." });
      }
      // 비슷한 결과를 그 이름이 있다는 뜻으로 읽지 않게 한다.
      const names = (query.match(/[A-Za-z_$][\w$]*/g) ?? []).filter((word) => /[a-z\d][A-Z]/.test(word) && (word === query.trim() || /comins/i.test(word)));
      const known = names.length ? new Set(JSON.stringify([bundle.api, bundle.sections]).replace(/\\[nrt]/g, " ").match(/[A-Za-z_$][\w$]*/g)) : new Set<string>();
      const unknown = [...new Set(names)].filter((name) => !known.has(name)).map((name) => `"${name.slice(0, 100)}"`).join(", ");
      return respond({
        status: "OK",
        version,
        message: `${note}${unknown ? `${unknown}라는 이름은 이 버전의 문서와 API에 없습니다. 아래는 비슷한 결과일 뿐이니 이 이름을 쓰지 마세요. ` : ""}발췌만으로 구현하지 말고 맞는 항목의 본문을 읽으세요. 예: comins_read({ contextId: "${contextId}", id: "${items[0]!.id}" })`,
        items,
      });
    },

    read({ contextId, id }: ReadInput): Reply {
      const bundle = open(contextId);
      const version = `${bundle.package}@${bundle.version}`;
      if (bundle.unsupported.includes(id)) return unsupported(bundle, [id]);

      const section = bundle.sections.find((item) => item.id === id)
        ?? (id.includes("#") ? bundle.sections.find((item) => item.id.toLowerCase() === id.toLowerCase()) : undefined);
      if (section) {
        const source = `${section.source.path}:${section.source.line} (커밋 ${section.source.commit.slice(0, 7)})`;
        // 개요 절만 읽고 필수 설정이나 예제를 놓치지 않게 같은 문서의 나머지 절을 알린다.
        const others = bundle.sections.filter((item) => item !== section && item.source.path === section.source.path);
        const list = others.map((item) => `${item.id}${item.body.includes("```") ? " (예제 코드)" : ""}`).join(", ");
        // 0.2.3의 시작 예제에는 스타일 import가 없어 그대로 쓰면 표가 꾸며지지 않는다.
        const styles = bundle.package === "comins-table" && section.source.path.includes("quick-start") && !others.concat(section).some((item) => item.body.includes(STYLES))
          ? `이 예제에는 빠져 있지만 앱 진입점에서 스타일을 한 번 불러와야 합니다: import "${STYLES}";\n` : "";
        const message = list === "" ? styles || undefined : `${styles}같은 문서의 다른 절입니다. 구현에 필요한 설정이 나뉘어 있을 수 있으니 관련된 절도 읽으세요: ${list}`;
        return respond({ status: "OK", version, source, ...(message && { message }), body: `# ${section.title} > ${section.heading}\n\n${section.body}` });
      }
      const exact = bundle.api.filter((item) => item.symbol === id);
      const entries = exact.length > 0 ? exact : bundle.api.filter((item) => item.aliases?.includes(id));
      if (entries.length > 0) {
        return respond({ status: "OK", version, body: [...new Set(entries.map((entry) => describeApi(bundle, entry)))].join("\n\n") });
      }
      const members = findMembers(bundle, id);
      if (members.length > 0) return respond({ status: "OK", version, body: members.join("\n\n") });
      return respond({ status: "NO_EVIDENCE", version, message: "이 ID나 API 이름은 없습니다. comins_search 결과의 id를 그대로 쓰세요." });
    },
  };
}
