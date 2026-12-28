import { introduction } from "./guides.ts";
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

const PRODUCT_ALIASES: Record<string, typeof ALIASES> = {
  "comins-table": ALIASES,
  "comins-sortable": [
    [/복사|복제|clone/i, "복제 copy"],
    [/손잡이|핸들|\bhandles?\b|\bgrip\b/i, "핸들 handle"],
    [/돌아가|돌아와|원복|되돌|\b(revert|snaps? back|jumps? back|rollback)/i, "제어 rollback state-not-committed onItemsChange"],
    [/(다른|두|여러)\s*(목록|리스트|영역|컬럼)|\b(between|another|across|multiple)\b.*\b(lists?|columns?|areas?)\b/i, "정렬과 이동 transaction"],
    [/(?<![가-힣])막(?!대)|금지|못\s|거부|허용|\b(prevent|disallow|reject)/i, "수락 accept disabled"],
    [/\b(disable|allow|block)/i, "수락 accept disabled", /\b(drag|drop|items?|mov|sort|list|area)/i],
    [/여러\s*(개|항목)|다중|한꺼번에|한 번에|\b(multiple|multi)/i, "다중 선택 multiDrag", /^(?!.*(?:다중|\bmultiple)\s*(?:목록|리스트|영역|컬럼|lists?\b|columns?\b|areas?\b))/i],
    [/맞바꾸|교환|스왑|\bswap/i, "교환 스왑 swap"],
    [/트리|중첩|계층|하위|\b(nested|tree|hierarch)/i, "중첩 tree"],
    [/스크롤|\bscroll/i, "자동 스크롤 autoScroll"],
    [/놓을\s*(자리|위치)|삽입\s*(위치|표시)|\b(placeholder|drop indicator)/i, "placeholder"],
    [/오류|에러|실패|취소|\b(errors?|fail|cancel)/i, "lifecycle onError onAfterDrag"],
  ],
  "comins-grid-layout": [
    [/저장|복원|영속|persist|serialize|\b(save|restore)/i, "영속화 스냅샷 serializeDashboardState"],
    [/중복|무한대|(?<![가-힣])유한|Infinity|\bNaN\b|RangeError/i, "배치 검증 RangeError"],
    [/고정|잠그|잠금|못\s*움직|이동.*막|\b(lock|pin|freeze)/i, "locked movable resizable"],
    [/반응형|좁아|모바일|화면\s*(폭|너비|크기)|\b(responsive|breakpoints?|mobile|narrow)/i, "반응형 responsive"],
    [/위젯.*(추가|삭제)|(추가|삭제).*위젯|\b(add|remove|delete)\b.*\bwidgets?\b/i, "CRUD addWidget removeWidget"],
    [/휴지통|바깥(?!\s*여백)|외부|\b(trash|outside|external)/i, "외부 드롭"],
    [/팔레트|다른\s*(그리드|대시보드)|\bpalette|another (grid|dashboard)/i, "팔레트 전송 transfer"],
    [/느리|늦게|지연|\b(lazy|slow)/i, "지연 렌더링 lazy"],
  ],
  "comins-capture": [
    [/저장|다운로드|download/i, "첫 캡처와 파일 저장", /^(?!.*(?:배경|투명|pdf|용지|해상도|선명|화질|배율))/i],
    [/해상도|선명|흐릿|흐리|화질|배율|\b(resolution|blurry|sharp|retina|scale|dpi)/i, "출력 크기 변경 배율 scale"],
    [/배경|투명|\b(background|transparent)/i, "배경 background"],
    [/(이미지|그림|사진|글꼴|폰트)\S*\s+(안\s|빠[져졌지진]|깨|없(?!이)|못)|\bcors\b|\b(images?|fonts?)\b.*\b(missing|blank|fail|not)/i, "자원 네트워크 resolver"],
    [/용지|인쇄|\bA[34]\b|\b(paper|print)/i, "용지 paperSize"],
    [/취소|중단|해제|메모리|\b(cancel|abort|dispose|memory)/i, "취소와 해제 dispose"],
    [/에러|\b(errors?|fail)/i, "오류"],
    [/지원|가능해|\bpdf\b|전체\s*페이지|사파리|\b(safari|firefox|support)/i, "제공 범위 지원"],
    [/사파리|크롬|브라우저|\b(safari|chrome|firefox|webkit|browsers?)\b/i, "지원 범위와 검증 상태 Safari"],
  ],
};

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
const INSTALL = /^(?:설치(?:는|은|를|법|하려면|하는|하기|하고|해)?|install(?:ation|ing)?)$/i;
const INSTALL_FILLER =
  /^(?:어떻게|방법[은이을]?|해요?|하나요|하려면|하는|하고|싶\S*|명령어?|패키지|알려\S*|주세요|줘|npm|how|to|do|i|the|package|command|comins|sortable|grid|layout|capture|react|vue|svelte|vanilla|core)$/i;
/** 제품이 하는 일 자체를 가리켜 기능을 구별해 주지 않는 말이다. */
const PRODUCT_NOUN =
  /^(?:(?:드래그|정렬|목록|리스트|대시보드|그리드|위젯|캡처|캡쳐)(?:를|을|이|가|의|로|에|은|는|하는|하기|하려면|하려고|할|해|되는)?|최소|최소한의|또는|(?:drag|sort|sortable|list|dashboard|grid|widget|capture|minimal|definition|vue|svelte|vanilla|core)s?)$/i;
/** Sortable이 하는 일 자체를 말하는 단어다. 둘 이상이 다른 기능 없이 나오면 처음 만드는 방법을 묻는 질문이다. */
const SORT_TASK = /^(?:(?:드래그|드롭|정렬|목록|리스트)[가-힣]*|drag(?:ging)?|drop|sort(?:able|ing)?|lists?)$/i;
const SORT_FILLER = /^(?:구현(?!원리)[가-힣]*|만드는|법|(?:목록|리스트)에서|앤|드롭(?:으로|을|하는|하기|하려면|해서)?|드래그해서|정렬하고|dragging|sorting|by|implement|build)$/i;
/** Grid Layout Core에는 반응형 가이드가 없어 컬럼 수를 묻는 말을 컬럼 가이드로 잇는다. */
const COLUMN_COUNT = /(?:컬럼|칼럼|(?<![가-힣])열)(?:의)?\s*(?:개수|수[를는가의만도에와로]?(?![가-힣]))|\b(?:columns? count|number of columns)\b/i;
/** Sortable에서 그리드는 배치 방식의 이름이므로 "그리다"의 활용형과 구별한다. */
const GRID_WORD = /^(?:그리드|격자)(?:[를을이가의로은는만]|에서?)?$/;
const GRID = /그리드|격자|\bgrids?\b/i;
/** 그리드를 빼 달라는 말이다. 남은 말로 찾는다. "말고도"는 그리드도 함께 찾는 말이라 넣지 않는다. */
const WITHOUT_GRID = /(?:그리드|격자|\bgrids?)[가-힣]?\s*(?:말고는?|없이도?|빼고는?|대신에?|아닌|아니라|아니고|제외(?:하고|한)?)(?![가-힣])|\b(?:without|not|no)\s+(?:an?\s+)?grids?\b|\bnon[- ]?grids?\b/gi;
/** 만들어진 원리를 묻는 말이다. 기능 이름이 함께 있으면 그 기능을 묻는 질문이다. */
const PRINCIPLE = /^(?:구현|동작|작동)?원리[가-힣]?$/;
const PRINCIPLE_FILLER = /^(?:구현|동작|작동|궁금[가-힣]*|설명[가-힣]*)$/;
/** 기본 사용법을 묻는 말과 앞부분만 같은 다른 말이다. */
const NOT_BASIC = /^(?:그리드.|사용자|화면[가-힣]{2})/;
/** 거의 모든 질문에 함께 나오므로 이름만으로 선언을 앞세우지 않는다. */
const MAIN_COMPONENTS = new Set(["CominsTable", "SortableArea", "SortableRoot", "createSortable", "DashboardGrid"]);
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
function asksBasics(query: string, specific: string[], table: boolean): boolean {
  if (!/[가-힣]/.test(query)) return specific.every((term) => BASIC_WORDS.has(term) || COMMON.has(term));
  const korean = query.match(/[가-힣]+/g)!;
  return (table && SHOW_AS_TABLE.test(query)) || (korean.every((word) => BASIC_KOREAN.test(word) && (table || !NOT_BASIC.test(word))) && specific.every((term) => /[가-힣]/.test(term) || BASIC_WORDS.has(term)));
}

/** 절과 API 선언을 BM25로 찾는다. `id`는 그대로 `comins_read`에 넘길 수 있다. */
export function search(bundle: Bundle, question: string, limit = 5): SearchItem[] {
  const sorting = bundle.package === "comins-sortable";
  // 뺀 뒤에도 그리드가 남으면 둘 다 찾는 질문이므로 원문을 쓴다.
  const rest = sorting ? question.replace(WITHOUT_GRID, " ") : question;
  const excluded = rest !== question && !GRID.test(rest);
  const bare = excluded && !/[\p{L}\p{N}]/u.test(rest);
  const query = excluded && !bare ? rest : question;
  let index = indexes.get(bundle);
  if (!index) indexes.set(bundle, (index = buildIndex(bundle)));
  const { docs, frequency, averageLength } = index;

  const aliases = (PRODUCT_ALIASES[bundle.package] ?? [])
    .filter(([pattern, , context]) => pattern.test(query) && (context?.test(query) ?? true)).map(([, words]) => words);
  if (bundle.package === "comins-grid-layout" && bundle.framework === "core" && COLUMN_COUNT.test(query)) aliases.push("컬럼 정렬 초기화 setDashboardColumns");
  const asked = new Set(tokenize(query.replace(/[가-힣]+/g, (word) => (COMMON_KOREAN.test(word) ? " " : word))));
  // 한 단어만 물으면 `components` 같은 prop 이름일 수 있으므로 흔한 말도 남긴다.
  const specific = [...asked].filter((term) => asked.size === 1 || !COMMON.has(term));
  const basic = asked.size > 0 && !excluded && !(sorting && GRID.test(query)) && (bundle.package === "comins-table" || aliases.length === 0) && asksBasics(query, specific, bundle.package === "comins-table");
  if (basic) aliases.push(QUICK_START);
  // 별칭은 질문의 기능을 짚은 말이라 낱말 조각보다 무겁게 본다. 표 어디에나 있는 말은 그대로 둔다.
  const terms = new Map(specific.map((term) => [term, 1]));
  for (const words of aliases) {
    const weight = /^(column|row|cell|header)$/.test(words) ? 1 : 1.5;
    for (const term of tokenize(words)) terms.set(term, (terms.get(term) ?? 0) + weight);
  }
  const exact = query.trim();
  const words = query.match(/[가-힣]+|[A-Za-z_$][\w$]*/g) ?? [];
  const asksInstall = words.some((word) => INSTALL.test(word)) && words.every((word) => INSTALL.test(word) || INSTALL_FILLER.test(word));
  const install = asksInstall && bundle.package !== "comins-table"
    ? bundle.sections.find((section) => new RegExp(`npm install .*${bundle.package}`).test(section.body))?.id : undefined;
  // 다른 기능을 짚지 않고 예제를 달라는 말은 시작 문서의 코드를 찾는 질문이다. Table은 QUICK_START가 맡는다.
  const principle = sorting && words.some((word) => PRINCIPLE.test(word));
  const generic = aliases.length === 0 && words.length > 0
    && words.every((word) => (sorting && (/^drop$/i.test(word) || SORT_FILLER.test(word))) || PRODUCT_NOUN.test(word) || (sorting && GRID_WORD.test(word)) || (principle && (PRINCIPLE.test(word) || PRINCIPLE_FILLER.test(word))) || (BASIC_KOREAN.test(word) && !NOT_BASIC.test(word)) || COMMON_KOREAN.test(word) || BASIC_WORDS.has(stem(word.toLowerCase())) || COMMON.has(stem(word.toLowerCase())));
  // 그리드를 빼 달라는 말은 그리드를 묻는 질문이 아니다.
  const grid = generic && sorting && !excluded && GRID.test(query) && !/없|말고|아닌|아니|제외|빼|\b(without|no|not|non)\b/i.test(query);
  const asksExample = bare || generic && !grid && !principle
    && (excluded || /예제|예시|샘플|기본\s*(사용|코드)|\b(examples?|minimal|basic usage)\b/i.test(query) || (sorting && words.filter((word) => SORT_TASK.test(word)).length > 1));
  // 그리드 정렬만 묻는 말에는 그 예제를, 예제가 빠진 환경에서는 설명을 준다.
  const gridSection = grid ? [...(principle ? [] : ["전체-예제"]), "삽입과-스왑의-차이"].map((name) => `16-advanced-sorting#${name}`).find((id) => docs.some((doc) => doc.id === id)) : undefined;
  const first = docs.some((doc) => doc.id === exact) ? undefined : install ?? gridSection ?? (principle && generic ? "02-core-concepts#핵심-개념" : undefined) ?? (basic || asksInstall || asksExample || /^(?:빠른\s*시작|시작하기|quick[ -]?start|get(?:ting)? started)$/i.test(exact)
    // Sortable Core 가이드에는 시작 예제가 없으므로 정렬을 만드는 질문에는 진입 함수의 선언을 준다.
    ? (sorting && bundle.framework === "core" && asksExample ? "createSortableScope" : introduction(bundle.package, bundle.framework)) : undefined);
  // 이름 하나만 물으면 선언을 찾는 질문이다.
  const lookup = /^[A-Za-z_$][\w$]*$/.test(exact) && nameParts(exact).length > 1;
  // 문장 안에 API 이름이 그대로 있으면 그 선언을 먼저 준다.
  const named = new Set(query.match(/[A-Za-z_$][\w$]*/g)?.filter((word) => !MAIN_COMPONENTS.has(word) && nameParts(word).length > 1));
  return docs
    .map((doc) => {
      let score = doc.id === exact || doc.id === first ? Number.MAX_SAFE_INTEGER : doc.api ? NAMED * (named.has(doc.id) ? 1 : spellsOut(doc.id, asked, specific)) : 0;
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
