import type { Section } from "./bundle.ts";
import type { Framework } from "./sources.ts";

// 저장소를 내려받은 개발자용 실행 안내와 지난 후보의 검증 기록이다. 설치한 패키지의 사용법이 아니므로 싣지 않는다.
const REPOSITORY_ONLY: Record<string, RegExp> = {
  "comins-grid-layout": /^14-playground#|^15-core-and-vue#실행-예제$/,
  "comins-capture":
    /^(?:07-playground|10-site-integration)#|^01-quick-start#(?:저장소에서-실행|샘플-출력)$|^03-frameworks#재현$|^06-lifecycle-errors#로컬-실행과-재현-자료$/,
};
const REACT_CODE = /^```(?:tsx|jsx)\n[\s\S]*?^```$/gm;
const note = (text: string) => `> [comins-mcp 안내] ${text}`;

// 한 절에 여러 제품 진입점이 함께 나올 때도 원문과 줄 번호를 바꾸지 않는다.
// 특정 어댑터 전용 예제는 검색과 직접 읽기 양쪽에서 같은 기준으로 제외한다.
function visibleSection(pkg: string, version: string, framework: Framework, section: Section): boolean {
  const { id, heading, body } = section;
  if (REPOSITORY_ONLY[pkg]?.test(id)) return false;
  if (pkg === "comins-sortable") {
    if (id.startsWith("01-quick-start#")) return true;
    const adapter = /^(?:03|04|05|06)-(vanilla|react|vue|svelte)#/.exec(id)?.[1];
    if (adapter) return adapter === framework;
    if (id.startsWith("15-public-api#")) {
      if (heading === "`comins-sortable`") return framework === "vanilla";
      const entry = /^\x60comins-sortable\/(vue|react|svelte)\x60$/.exec(heading)?.[1];
      if (entry) return entry === framework;
    }
    // 공통 계약이 예제와 같은 절에 있으므로 코드만 걷어내고, 설명이 없는 절만 뺀다.
    if (framework !== "react" && body.includes("```tsx")) return body.replace(REACT_CODE, "").trim() !== "";
    if (body.includes("comins-sortable/react")) return framework === "react";
  }
  if (pkg === "comins-grid-layout") {
    if (id.startsWith("15-core-and-vue#")) {
      if (heading.startsWith("Vue 설치")) return framework === "vue";
      return framework !== "core" || heading.startsWith("Core") || heading === "소유권과 진입점";
    }
    if (framework !== "react") {
      const vue = framework === "vue";
      if (id.startsWith("02-")) return heading === "위젯 모델" || heading.endsWith("배치 검증") || (vue && /^`?(?:DashboardGrid|useDashboardGrid)`? /.test(heading));
      if (id.startsWith("03-")) return heading.startsWith("명시적 크기") || (vue && heading === "위젯 조작과 액션");
      // 마지막 예제 절은 React 코드뿐이고, Core에는 전송 함수의 계약만 해당한다.
      if (id.startsWith("08-")) return vue ? !heading.endsWith("예제") : heading === "팔레트와 그리드 전송";
      if (id.startsWith("04-") || id.startsWith("05-")) return true;
      if (heading.startsWith("엔진 옵션과 창 너비")) return false;
      return vue && /^(?:06|07|09|10|11|12|13|14)-/.test(id);
    }
  }
  // 지원 범위 문서에는 지난 버전과 후보의 검증 기록이 함께 있다. 그 버전의 절과 공통 범위만 싣는다.
  if (pkg === "comins-capture" && id.startsWith("08-browser-support#")) {
    const slug = version.replaceAll(".", "-");
    return [`#${slug}`, `#현재-공개-버전-${slug}`].some(end => id.endsWith(end)) || id.startsWith("08-browser-support#제공-범위");
  }
  if (pkg === "comins-capture" && id.startsWith("03-frameworks#")) {
    const adapter = /^(vanilla|react|vue|svelte)\b/i.exec(heading)?.[1];
    if (adapter) return adapter.toLowerCase() === framework;
  }
  return true;
}

// 같은 "빠른 시작"도 어댑터별로 실제 설치와 예제가 실린 절이 다르다.
export function introduction(pkg: string, framework: Framework): string | undefined {
  if (pkg === "comins-sortable") {
    return {
      react: "04-react#react-어댑터", vue: "05-vue#vue-어댑터", svelte: "06-svelte#svelte-어댑터",
      vanilla: "03-vanilla#vanilla-javascript-어댑터", core: "02-core-concepts#핵심-개념",
    }[framework];
  }
  if (pkg === "comins-grid-layout") {
    if (framework === "vue") return "15-core-and-vue#vue-설치와-최소-controlled-grid";
    if (framework === "core") return "15-core-and-vue#소유권과-진입점";
    return "01-quick-start#설치와-import";
  }
  if (pkg === "comins-capture") return "01-quick-start#첫-캡처와-파일-저장";
}

/** 설명 속 JSX 속성을 Vue 템플릿 표기로 바꾼다. */
function vueAttribute(name: string, value: string): string {
  const kebab = name.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase());
  return `\`${/^on[A-Z]/.test(name) ? "@" + kebab.slice(3) : ":" + kebab}="${value.replace(/^dashboard\./, "")}"\``;
}

// Core에는 명령 객체가 없고 같은 일을 하는 함수가 있다.
const CORE_FUNCTIONS: [RegExp, string][] = [
  [/\b(resize|restore|maximize|minimize)Widget\(id/g, "$1DashboardWidget(state, id"],
  [/\b(add|remove|update|resize|restore|maximize|minimize)Widget\b/g, "$1DashboardWidget"],
  [/\bserialize(State|Layout)\b/g, "serializeDashboard$1"],
  [/\brestoreLayout\b/g, "createDashboardLayoutState"],
  [/\bsetColumns\b/g, "setDashboardColumns"],
  [/\bautoArrangeWidgets\b/g, "autoArrangeDashboardWidgets"],
  [/\bfitWidget(s?)ToColumns\b/g, "fitDashboardWidget$1ToColumns"],
];

// 렌더러가 하는 일은 Core 사용자가 쓸 수 없으므로 문단, 목록 줄, 문장 순으로 좁혀 뺀다.
function coreText(text: string): string {
  const kept = text
    .replace(/ 충돌 시 엔진이 [^\n]*/g, "")
    .replace(/ 승인 결과의 양쪽 상태를 [^.]*\./g, "")
    .replace(/ `resetLayout\(snapshot\)`은 [^.]*\./g, "")
    .replace(/^- `resetLayout\(\)`: .*$/m, "- 초기화: Core에는 초기화 함수가 없습니다. 최초 snapshot을 보관했다가 `createDashboardLayoutState(snapshot)`으로 상태를 다시 만듭니다.\n- `setDashboardColumns`와 위 배치 함수 세 개는 현재 state를 첫 인자로 받아 다음 state를 반환합니다. 받은 state는 바뀌지 않으므로 반환값을 저장합니다. `setDashboardColumns`는 보정한 컬럼 수가 지금과 같을 때, `fitDashboardWidgetToColumns`는 대상이 없거나 빈 공간이 없을 때 받은 state를 그대로 반환합니다.")
    .replace(/\n- 반응형 설정에서는 `onColumnsChange`를 [^\n]*/g, "")
    .split(/\n{2,}/)
    .filter((part) => !/^엔진에는 |^`DashboardWidget\.lazyLoad`|^Vue도 |^예제: /.test(part))
    .map((part) => part.startsWith("- ") ? part.split("\n").filter((line) => !/^- (?:제목 더블 클릭|기본 확장은)/.test(line)).join("\n") : part)
    .join("\n\n");
  return CORE_FUNCTIONS.reduce((result, [from, to]) => result.replace(from, to), kept);
}

// Vue 선언에 없는 React 이름과 React의 실행 시점을 Vue 기준으로 바꾼다.
function vueText(text: string): string {
  return text
    .replace(/`renderWidgetActions`(는|를|로)/g, (_, particle: "는" | "를" | "로") => "`#actions` 슬롯" + { 는: "은", 를: "을", 로: "으로" }[particle])
    .replace(/^예제: `\/examples\/[^\n]*?`\. /gm, "")
    // 표의 콜백 행은 Vue에서 prop이 아니라 이벤트다.
    .replace(/^\| `on[A-Z][^|]*\|/gm, (cell) => cell.replace(/`on([A-Z]\w*)`/g, (_, name: string) => "`@" + name.replace(/(?!^)[A-Z]/g, "-$&").toLowerCase() + "`"))
    .replace(/(^\| `@(?:maximize|minimize)-widget` .*)Deprecated 호환 콜백\. 기본 버튼 없음/gm, "$1Deprecated 호환 타입. 이벤트가 발생하지 않음")
    .replace(/^\| Prop \|(?=[\s\S]*^\| `@)/m, "| Prop·이벤트 |")
    .replace("React commit 후", "Vue 렌더 flush 후")
    .replace(" → 기존 stop 별칭", "")
    .replace(/React(?:의)? (?=화면 갱신|상태|제어 상태|위젯|content|콘텐츠)/g, "")
    .replace("상태는 React에서 관리", "상태는 앱에서 관리").replace("결과를 React에 반영", "결과를 제어 상태에 반영");
}

// 어댑터와 무관한 설명만 남긴다. 코드 블록을 먼저 걷어내야 블록 내부의 빈 줄을 문단으로 오인하지 않는다.
function sharedLayoutText(section: Section, framework: Framework): string {
  const reactOnly = /\brenderWidget\b|ReactNode|`className`|React DOM|Next\.js|from ["']comins-grid-layout(?:\/react)?["']|\w=\{/;
  const blocks: string[] = [];
  const prose = section.body.replace(/^```(\w*)\n[\s\S]*?^```$/gm, (block, language: string) => {
    if (/^(?:tsx|jsx)$/.test(language) || reactOnly.test(block) || (framework === "core" && block.includes("dashboard."))) return "";
    return `@@${blocks.push(block) - 1}@@`;
  });
  const shared = prose.replace("React 외부 reducer에서는", "별도 reducer에서는").replace("React에 복원을 요청하기 전에", "복원하기 전에")
    .replace(/위 예제는 [^.]*\. /g, "").replace(/위 예제의 |위 코드처럼 /g, "")
    .replace("두 CSS를 한 번씩", "`gridstack/dist/gridstack.min.css`와 `comins-grid-layout/styles.css`를 한 번씩")
    .replace("React/React DOM `>=18 <20` 또는 Vue", framework === "vue" ? "Vue" : "React/React DOM `>=18 <20` 또는 Vue")
    .replace(/`(\w+)=\{([^}`]+)\}`/g, (jsx, name: string, value: string) => framework === "vue" ? vueAttribute(name, value) : jsx)
    .split(/\n{2,}/)
    // 목록과 표는 해당하는 줄만 뺀다.
    .map((part) => /^(?:- |\| )/.test(part) ? part.split("\n").filter((line) => !reactOnly.test(line)).join("\n") : part)
    .filter((part) => part && !reactOnly.test(part) && !/아래 (?:코드|버튼)|다음 예제는|^(?:Playground|플레이그라운드):|^React\/Vue 예제의|^외부 DOM 드롭 대상에서/.test(part))
    .filter((part) => framework !== "core" || !section.id.startsWith("08-") || /`transferDashboardWidget`|^거부 사유/.test(part))
    .join("\n\n");
  const text = (framework === "core" ? coreText(shared) : vueText(shared)).replace(/@@(\d+)@@/g, (_, index: string) => blocks[Number(index)]!).trim();
  if (!text) return "";
  const entry = `import는 \`comins-grid-layout/${framework}\`에서 합니다.`;
  if (framework === "vue") {
    // onLayoutMutation은 Vue에서도 이벤트가 아니라 useDashboardGrid의 옵션이다.
    const react = /React|\bon(?!LayoutMutation\b)[A-Z]\w+/.test(text) ? " React 기준으로 쓴 문서이니 Vue의 이벤트와 슬롯 이름은 `15-core-and-vue#react와-vue-대응`을 따르세요." : "";
    return `${note(entry + react)}\n\n${text}`;
  }
  return `${note(entry)}\n\n${text}`;
}

// 설치 명령과 공통 계약만 남긴다. 원문 구성이 바뀌면 잘못된 안내를 싣지 않도록 멈춘다.
function sortableQuickStart(body: string, framework: Framework): string {
  const peer = { vanilla: "", core: "", react: " react react-dom", vue: " vue", svelte: " svelte" }[framework];
  const command = "npm install comins-sortable" + peer;
  if (!body.split("\n").includes(command)) throw new Error(`설치 명령이 없습니다: ${command}`);
  const end = body.indexOf("Git 저장소의 Playground");
  if (end < 0) throw new Error("빠른 시작의 저장소 실행 안내를 찾지 못했습니다.");
  return body.slice(0, end)
    .replace(/^```sh\n[\s\S]*?^```$/m, ["```sh", command, "```"].join("\n"))
    .replace("import { SortableArea, SortableRoot } from 'comins-sortable/react';\n", (line) => framework === "react" ? line : "")
    .replace("아래 저장소 Playground에서 정렬 기능을 확인할 수 있습니다.\n", "").trim();
}

// 영역 렌더와 복원 절차는 React·Vue·Svelte 어댑터의 콜백을 전제로 하므로 Core와 Vanilla에서는 콜백의 차이만 알린다.
function treeWithoutAdapter(body: string): string {
  const start = body.indexOf("`getTreeAreas(nodes)`의 각 결과를");
  if (start < 0) return body;
  const end = body.indexOf("알 수 없는 area,", start);
  if (end < 0) throw new Error("중첩 tree의 어댑터 안내가 끝나는 곳을 찾지 못했습니다.");
  const guide = "`applyChange`는 `updates`가 있는 `FrameworkSortableChange`를 받습니다. Core와 Vanilla의 `onChange`가 주는 `SortableChange`에는 `updates`가 없으므로 그대로 넘기지 말고, 바뀐 영역마다 `{ areaId, items }`를 만들어 `updates`로 함께 넘기세요. 실패했을 때의 tree 복원도 앱이 맡습니다. 영역 간 이동을 `updateArea` 두 번으로 나누면 `DUPLICATE_ITEM_ID`로 실패할 수 있으니 `applyChange`로 한 번에 반영하세요.";
  return `${body.slice(0, start)}${note(guide)}\n\n${body.slice(end)}`;
}

export function guideSections(pkg: string, version: string, framework: Framework, sections: Section[]): Section[] {
  return sections.filter(section => visibleSection(pkg, version, framework, section)).map(section => {
    if (framework === "react" && pkg !== "comins-sortable") return section;
    let { heading, body } = section;
    if (pkg === "comins-sortable" && section.id.startsWith("01-quick-start#")) body = sortableQuickStart(body, framework);
    else if (pkg === "comins-sortable" && framework !== "react" && body.includes("```tsx")) {
      body = body.replace(REACT_CODE, note(framework === "core"
        ? "React 예제 코드는 뺐습니다. Core용 예제는 없으므로 `createSortableScope`로 만든 scope의 `registerArea`를 쓰고, 옵션을 넣을 곳은 `SortableScopeOptions`와 `SortableAreaOptions` 선언에서 확인하세요."
        : `React 예제 코드는 뺐습니다. \`${introduction(pkg, framework)}\`의 예제에 아래 옵션을 적용하세요.`));
      // 코드가 없는 절이 예제를 찾는 질문에 먼저 나오지 않게 한다.
      if (heading === "전체 예제") heading = "옵션과 동작 설명";
    }
    if (pkg === "comins-grid-layout" && !section.id.startsWith("15-")) {
      body = sharedLayoutText(section, framework);
      if (framework === "core") heading = heading.replace("과 제목 더블 클릭", "");
    }
    if (pkg === "comins-sortable" && section.id.startsWith("12-nested-tree#") && (framework === "core" || framework === "vanilla")) body = treeWithoutAdapter(body);
    if (pkg === "comins-sortable") {
      body = body.split("\n\n").filter((part) => !/^Playground:|^(?:- \/examples\/\S+\n?)+$/.test(part)).join("\n\n");
    }
    if (!body) throw new Error(`비어 있는 가이드 절: ${section.id}`);
    // 걷어낸 이름이 남아 있으면 검색이 이 환경에 있는 이름으로 판단한다.
    return { ...section, heading, body, symbols: section.symbols.filter(symbol => body.includes(symbol)) };
  });
}
