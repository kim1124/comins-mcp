import type { Bundle } from "./bundle.ts";

export type SearchItem = { id: string; title: string; excerpt: string };

const EXCERPT_LIMIT = 300;
const TITLE_WEIGHT = 3;
const K1 = 1.2;
const B = 0.75;

// 가이드는 제목과 용어에 영어를 섞어 쓴다. 한국어 표현을 가이드의 용어로 잇고 질문의 단어와 같은 무게로 본다.
const ALIASES: [RegExp, string][] = [
  [/컬럼|칼럼|열(을|이|은|에)/, "column"],
  [/행|로우/, "row"],
  [/셀|칸/, "cell"],
  [/머리글|헤더/, "header"],
  [/고정|틀\s*고정/, "pinning pinned"],
  [/필터|거르|걸러|조건/, "filtering filter columnFiltering"],
  [/그룹|묶/, "grouping group rowGrouping"],
  [/합계|집계|평균|총합/, "aggregations summary 집계"],
  [/정렬/, "sort"],
  [/선택/, "selection"],
  [/편집|수정|입력/, "input onValueChange 변경"],
  [/원래대로|되돌아|원복|초기화|유지|저장|반영/, "onChangeData 외부 상태 반영 유지"],
  [/복사|붙여/, "clipboard copy paste"],
  [/내보내|다운로드|엑셀/, "export xlsx csv"],
  [/가져오|업로드/, "import"],
  [/트리|계층/, "tree"],
  [/펼치|접기|상세/, "expand detail"],
  [/페이지/, "pagination"],
  [/무한|더\s*불러/, "infinite scroll load"],
  [/느리|대량|가상/, "virtualization virtualized"],
  [/높이/, "height"],
  [/너비|폭/, "width resize"],
  [/드래그|끌어/, "drag"],
  [/스타일|색|테마/, "theme style className"],
  [/빈\s*화면|로딩/, "loading empty"],
];

/** 한글은 2글자 단위, 영문 식별자는 전체와 낙타 표기 조각으로 나눈다. */
function tokenize(text: string): string[] {
  const tokens: string[] = [];
  for (const [word] of text.matchAll(/[가-힣]+|[A-Za-z_$][\w$]*|\d+/g)) {
    if (/[가-힣]/.test(word)) {
      if (word.length === 1) tokens.push(word);
      for (let index = 0; index + 1 < word.length; index += 1) tokens.push(word.slice(index, index + 2));
      continue;
    }
    const whole = word.toLowerCase();
    tokens.push(whole);
    const parts = word.split(/(?<=[a-z0-9])(?=[A-Z])|_/).map((part) => part.toLowerCase());
    if (parts.length > 1) tokens.push(...parts.filter((part) => part !== "" && part !== "comins"));
  }
  return tokens;
}

type Doc = { id: string; title: string; body: string; counts: Map<string, number>; length: number };
type Index = { docs: Doc[]; frequency: Map<string, number>; averageLength: number };

const indexes = new WeakMap<Bundle, Index>();

function buildIndex(bundle: Bundle): Index {
  const sources = [
    ...bundle.sections.map(({ id, title, heading, body }) => ({
      id,
      title: title === heading ? title : `${title} > ${heading}`,
      body,
    })),
    // 같은 이름의 선언이 진입점마다 있을 수 있으므로 이름 하나로 합친다.
    ...[...Map.groupBy(bundle.api, (entry) => entry.symbol)].map(([symbol, entries]) => ({
      id: symbol,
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

function excerpt(body: string, terms: Set<string>): string {
  const paragraphs = body.split(/\n{2,}/).filter((paragraph) => !paragraph.startsWith("```"));
  let best = paragraphs[0] ?? body;
  let bestScore = 0;
  for (const paragraph of paragraphs) {
    const tokens = new Set(tokenize(paragraph));
    let score = 0;
    for (const term of terms) if (tokens.has(term)) score += 1;
    if (score > bestScore) [best, bestScore] = [paragraph, score];
  }
  const line = best.replace(/\s+/g, " ").trim();
  return line.length <= EXCERPT_LIMIT ? line : `${line.slice(0, EXCERPT_LIMIT - 1)}…`;
}

/** 절과 API 선언을 BM25로 찾는다. `id`는 그대로 `comins_read`에 넘길 수 있다. */
export function search(bundle: Bundle, query: string, limit = 5): SearchItem[] {
  let index = indexes.get(bundle);
  if (!index) indexes.set(bundle, (index = buildIndex(bundle)));
  const { docs, frequency, averageLength } = index;

  const aliases = ALIASES.filter(([pattern]) => pattern.test(query)).map(([, words]) => words);
  const terms = new Set(tokenize([query, ...aliases].join(" ")));
  const exact = query.trim();
  return docs
    .map((doc) => {
      let score = doc.id === exact ? Number.MAX_SAFE_INTEGER : 0;
      for (const term of terms) {
        const count = doc.counts.get(term);
        if (!count) continue;
        const found = frequency.get(term)!;
        const rarity = Math.log(1 + (docs.length - found + 0.5) / (found + 0.5));
        score += (rarity * count * (K1 + 1)) / (count + K1 * (1 - B + (B * doc.length) / averageLength));
      }
      return { doc, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || (a.doc.id < b.doc.id ? -1 : 1))
    .slice(0, limit)
    .map(({ doc }) => ({ id: doc.id, title: doc.title, excerpt: excerpt(doc.body, terms) }));
}
