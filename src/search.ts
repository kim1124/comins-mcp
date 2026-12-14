import type { Bundle } from "./bundle.ts";

export type SearchItem = { id: string; title: string; excerpt: string };

const EXCERPT_LIMIT = 300;
const TITLE_WEIGHT = 3;
const K1 = 1.2;
const B = 0.75;

// 가이드는 제목과 용어에 영어를 섞어 쓴다. 한국어 표현을 가이드의 용어로 잇고 질문의 단어와 같은 무게로 본다.
// 세 번째 값이 있으면 그 말도 질문에 있을 때만 잇는다. 다른 기능의 설정을 묻는 질문까지 끌어오지 않기 위해서다.
const ALIASES: [RegExp, string, RegExp?][] = [
  [/컬럼|칼럼|열(을|이|은|에)/, "column"],
  [/행|로우/, "row"],
  [/셀|칸/, "cell"],
  [/머리글|헤더/, "header"],
  [/고정|틀\s*고정|\b(fixed|sticky|freeze|frozen)\b/i, "pinning pinned"],
  [/(왼쪽|오른쪽|좌측|우측|좌우).*(계속|항상|남|붙)|(계속|항상).*(왼쪽|오른쪽|좌측|우측|좌우)/, "pinning pinned"],
  [/필터|거르|걸러|조건/, "filtering filter columnFiltering"],
  [/그룹|묶/, "grouping group rowGrouping"],
  [/합계|집계|평균|총합|\b(sub)?totals?\b/i, "aggregations summary 집계"],
  [/정렬/, "sort"],
  [/선택/, "selection"],
  [/편집|수정|입력/, "input onValueChange 변경"],
  [/\bedit(s|ed|ing|able)?\b/i, "input onValueChange onChangeData 변경", /^\s*\w+\s*$|\b(cells?|values?|data|rows?|inputs?)\b/i],
  [/원래대로|되돌아|원복|초기화|유지|저장|반영|사라|없어지|날아가|\b(persist|revert|reset|lost|lose|keep)/i, "onChangeData 외부 상태 반영 유지", /값|셀|칸|데이터|내용|변경|바꾸|바꾼|편집|수정|입력|\b(edit|cell|value|data)/i],
  // 흔한 말로 빠지지만 셀 렌더러를 등록하는 prop 이름이다.
  [/\bcomponents\b/, "components renderer cell", /^\s*\w+\s*$|\b(CominsTable|cells?|renderers?|props?)\b|렌더|셀|prop/i],
  [/복사|붙여/, "clipboard copy paste"],
  [/내보내|다운로드|엑셀/, "export xlsx csv"],
  [/가져오|업로드/, "import"],
  [/트리|계층/, "tree"],
  [/펼치|접기|확장|상세/, "expand detail"],
  [/페이지/, "pagination"],
  // "페이지"는 웹 화면을 뜻하기도 하므로 행을 나눠 보여 주는 말이 함께 있을 때만 더 무겁게 본다.
  [/페이지네이션|페이징|페이지\s*(크기|번호|당)|\b(paging|paginate[ds]?|page size)\b/i, "pagination pageIndex pageSize"],
  [/페이지/, "pageIndex pageSize pagination", /\d+\s*(개|행|건|줄)|몇\s*(개|행|건|줄)|나눠|나누|넘기는|첫\s*페이지|다음\s*페이지/],
  [/무한|더\s*불러/, "infinite scroll load"],
  [/느리|대량|가상/, "virtualization virtualized"],
  [/높이/, "height"],
  [/줄\s*바꿈|여러\s*줄|\b(line breaks?|wrap(s|ped|ping)?|multi-?line)\b/i, "auto height 자동 높이", /높이|늘어|\bheights?\b/i],
  [/너비|폭/, "width resize"],
  [/드래그|끌어/, "drag"],
  [/스타일|색|테마/, "theme style className"],
  [/빈\s*화면|로딩|데이터가?\s*없|\bno (data|rows|results)\b/i, "loading empty"],
];

// 거의 모든 문서에 나와 무엇을 찾는지 알려 주지 않는 말이다.
const COMMON = new Set(
  ("a an and are at be can do does for from how i in is it my of on or the to use used using want what when where which with " +
    "comins table tables component components react").split(" ").map(stem),
);
// 요청하는 말투일 뿐 무엇을 찾는지 알려 주지 않는 어절이다. 2글자 단위로 나누면 엉뚱한 문서와 겹친다.
const COMMON_KOREAN = /^(어떻게|어떤|어디|무엇|뭐|뭘|왜|알려|보여\s?(줘|주세요)|해\s?(줘|주세요)|하려면|하려고|하고|하면|하는|해야|되나|되는|돼|될까|싶|있어|있나|있는지|있을까|없어|없나|같이|그리고|설정해|설정하|넘기|넘겨|써야|쓰면|쓰나|쓰는|방법|구분해서|예시|문도)/;
const BRAND = stem("comins");
// 기본 사용법을 묻는 말이다. 데이터를 표로 보여 달라는 말이거나, 아래 말만으로 된 질문이다.
const SHOW_AS_TABLE = /(표|테이블|table)로\s*(보여|표시|만들|그리)/i;
const BASIC_KOREAN = /^(처음|시작|기본|사용|쓰는|예제|예시|방법|어떻게|가장|간단|코드|화면|데이터|표|테이블|컴포넌트|보여|표시|만들|그리|하는|하고|하나|해야|싶|주세요|알려)/;
const BASIC_WORDS = new Set(
  ("basic simple first start started starting new setup structure example sample usage data " +
    "render show display screen get make create build").split(" ").map(stem),
);
const QUICK_START = "quick start";
/** 질문이 이름 전체를 말하지 않은 타입 선언은 같은 주제의 가이드보다 뒤에 둔다. */
const PARTIAL_API_WEIGHT = 0.4;
/** 이름을 풀어 쓴 질문에 맞는 선언을 다른 점수보다 앞에 둔다. */
const NAMED = 1_000_000;

/** 영문 어형을 맞춘다. 색인과 질문에 똑같이 쓰므로 사전에 있는 꼴일 필요는 없다. */
function stem(word: string): string {
  const base = word.length > 5 && /(ing|ed)$/.test(word) ? word.replace(/(ing|ed)$/, "").replace(/([^aeiouls])\1$/, "$1") : word;
  return base.length > 3 && /[^s]s$/.test(base) ? base.slice(0, -1) : base;
}

/** 한글은 2글자 단위, 영문 식별자는 전체와 낙타 표기 조각으로 나눈다. */
function tokenize(text: string): string[] {
  const tokens: string[] = [];
  for (const [word] of text.matchAll(/[가-힣]+|[A-Za-z_$][\w$]*|\d+/g)) {
    if (/[가-힣]/.test(word)) {
      if (word.length === 1) tokens.push(word);
      for (let index = 0; index + 1 < word.length; index += 1) tokens.push(word.slice(index, index + 2));
      continue;
    }
    tokens.push(stem(word.toLowerCase()));
    const parts = nameParts(word);
    if (parts.length > 1) tokens.push(...parts.filter((part) => part !== BRAND));
  }
  return tokens;
}

/** 낙타 표기 이름을 조각으로 나눈다. */
function nameParts(name: string): string[] {
  return name.split(/(?<=[a-z0-9])(?=[A-Z])|_/).flatMap((part) => (part === "" ? [] : [stem(part.toLowerCase())]));
}

type Doc = { id: string; api: boolean; title: string; body: string; counts: Map<string, number>; length: number };
type Index = { docs: Doc[]; frequency: Map<string, number>; averageLength: number };

const indexes = new WeakMap<Bundle, Index>();

function buildIndex(bundle: Bundle): Index {
  const sources = [
    ...bundle.sections.map(({ id, title, heading, body }) => ({
      id,
      api: false,
      title: title === heading ? title : `${title} > ${heading}`,
      body,
    })),
    // 같은 이름의 선언이 진입점마다 있을 수 있으므로 이름 하나로 합친다.
    ...[...Map.groupBy(bundle.api, (entry) => entry.symbol)].map(([symbol, entries]) => ({
      id: symbol,
      api: true,
      title: `${symbol} (API 선언)`,
      body: entries.map((entry) => entry.declaration).join("\n"),
    })),
  ];
  const frequency = new Map<string, number>();
  const docs = sources.map((source) => {
    const counts = new Map<string, number>();
    const add = (text: string, weight: number) => {
      for (const token of tokenize(text)) counts.set(token, (counts.get(token) ?? 0) + weight);
    };
    add(source.title, TITLE_WEIGHT);
    add(source.body, 1);
    for (const token of counts.keys()) frequency.set(token, (frequency.get(token) ?? 0) + 1);
    return { ...source, counts, length: [...counts.values()].reduce((sum, count) => sum + count, 0) };
  });
  return { docs, frequency, averageLength: docs.reduce((sum, doc) => sum + doc.length, 0) / docs.length };
}

function excerpt(body: string, terms: Map<string, number>): string {
  const paragraphs = body.split(/\n{2,}/).filter((paragraph) => !paragraph.startsWith("```"));
  let best = paragraphs[0] ?? body;
  let bestScore = 0;
  for (const paragraph of paragraphs) {
    const tokens = new Set(tokenize(paragraph));
    let score = 0;
    for (const term of terms.keys()) if (tokens.has(term)) score += 1;
    if (score > bestScore) [best, bestScore] = [paragraph, score];
  }
  const line = best.replace(/\s+/g, " ").trim();
  return line.length <= EXCERPT_LIMIT ? line : `${line.slice(0, EXCERPT_LIMIT - 1)}…`;
}

/** 질문이 이름을 풀어 썼으면 맞은 조각 수, 아니면 0. 이름의 조각과 질문의 단어가 남김없이 맞아야 한다. */
function spellsOut(symbol: string, asked: Set<string>, specific: string[]): number {
  const parts = new Set(nameParts(symbol).filter((part) => part !== BRAND));
  const matches = specific.length > 2 && specific.every((term) => parts.has(term)) && [...parts].every((part) => asked.has(part));
  return matches ? parts.size : 0;
}

/** 특정 기능 없이 처음 쓰는 방법을 묻는 질문인가. */
function asksBasics(query: string, specific: string[]): boolean {
  if (!/[가-힣]/.test(query)) return specific.every((term) => BASIC_WORDS.has(term) || COMMON.has(term));
  const korean = query.match(/[가-힣]+/g)!;
  return SHOW_AS_TABLE.test(query) || (korean.every((word) => BASIC_KOREAN.test(word)) && specific.every((term) => /[가-힣]/.test(term) || BASIC_WORDS.has(term)));
}

/** 절과 API 선언을 BM25로 찾는다. `id`는 그대로 `comins_read`에 넘길 수 있다. */
export function search(bundle: Bundle, query: string, limit = 5): SearchItem[] {
  let index = indexes.get(bundle);
  if (!index) indexes.set(bundle, (index = buildIndex(bundle)));
  const { docs, frequency, averageLength } = index;

  const aliases = ALIASES.filter(([pattern, , context]) => pattern.test(query) && (context?.test(query) ?? true)).map(([, words]) => words);
  const asked = new Set(tokenize(query.replace(/[가-힣]+/g, (word) => (COMMON_KOREAN.test(word) ? " " : word))));
  // 한 단어만 물으면 `components` 같은 prop 이름일 수 있으므로 흔한 말도 남긴다.
  const specific = [...asked].filter((term) => asked.size === 1 || !COMMON.has(term));
  if (asked.size > 0 && asksBasics(query, specific)) aliases.push(QUICK_START);
  // 별칭은 질문의 기능을 짚은 말이라 낱말 조각보다 무겁게 본다. 표 어디에나 있는 말은 그대로 둔다.
  const terms = new Map(specific.map((term) => [term, 1]));
  for (const words of aliases) {
    const weight = /^(column|row|cell|header)$/.test(words) ? 1 : 1.5;
    for (const term of tokenize(words)) terms.set(term, (terms.get(term) ?? 0) + weight);
  }
  const exact = query.trim();
  // 이름 하나만 물으면 선언을 찾는 질문이다.
  const lookup = /^[A-Za-z_$][\w$]*$/.test(exact) && nameParts(exact).length > 1;
  // 문장 안에 API 이름이 그대로 있으면 그 선언을 먼저 준다.
  const named = new Set(query.match(/[A-Za-z_$][\w$]*/g)?.filter((word) => word !== "CominsTable" && nameParts(word).length > 1));
  return docs
    .map((doc) => {
      let score = doc.id === exact ? Number.MAX_SAFE_INTEGER : doc.api ? NAMED * (named.has(doc.id) ? 1 : spellsOut(doc.id, asked, specific)) : 0;
      for (const [term, weight] of terms) {
        const count = doc.counts.get(term);
        if (!count) continue;
        const found = frequency.get(term)!;
        const rarity = Math.log(1 + (docs.length - found + 0.5) / (found + 0.5));
        score += (weight * rarity * count * (K1 + 1)) / (count + K1 * (1 - B + (B * doc.length) / averageLength));
      }
      if (doc.api && !lookup) score *= PARTIAL_API_WEIGHT;
      return { doc, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || (a.doc.id < b.doc.id ? -1 : 1))
    .slice(0, limit)
    .map(({ doc }) => ({ id: doc.id, title: doc.title, excerpt: excerpt(doc.body, terms) }));
}
