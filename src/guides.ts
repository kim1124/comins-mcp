import type { Section } from "./bundle.ts";
import type { Framework } from "./sources.ts";

// 저장소를 내려받은 개발자용 실행 안내와 지난 후보의 검증 기록이다. 설치한 패키지의 사용법이 아니므로 싣지 않는다.
const REPOSITORY_ONLY: Record<string, RegExp> = {
  "comins-grid-layout": /^14-playground#|^15-core-and-vue#실행-예제$/,
  "comins-capture":
    /^(?:07-playground|10-site-integration)#|^01-quick-start#(?:저장소에서-실행|샘플-출력)$|^03-frameworks#재현$|^06-lifecycle-errors#로컬-실행과-재현-자료$|^08-browser-support#(?!현재-공개-버전|제공-범위)/,
};
const REACT_CODE = /^```(?:tsx|jsx)\n[\s\S]*?^```$/gm;
const note = (text: string) => `> [comins-mcp 안내] ${text}`;

// 한 절에 여러 제품 진입점이 함께 나올 때도 원문과 줄 번호를 바꾸지 않는다.
// 특정 어댑터 전용 예제는 검색과 직접 읽기 양쪽에서 같은 기준으로 제외한다.
function visibleSection(pkg: string, framework: Framework, section: Section): boolean {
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
      if (id.startsWith("05-")) return true;
      if (heading.startsWith("엔진 옵션과 창 너비")) return false;
      return vue && /^(?:04|06|07|09|10|11|12|13|14)-/.test(id);
    }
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

// 어댑터와 무관한 설명만 남긴다. 코드 블록을 먼저 걷어내야 블록 내부의 빈 줄을 문단으로 오인하지 않는다.
function sharedLayoutText(section: Section, framework: Framework): string {
  const reactOnly = /\brenderWidget\b|ReactNode|`className`|React DOM|Next\.js|from ["']comins-grid-layout(?:\/react)?["']|\w=\{/;
  const blocks: string[] = [];
  const prose = section.body.replace(/^```(\w*)\n[\s\S]*?^```$/gm, (block, language: string) => {
    if (/^(?:tsx|jsx)$/.test(language) || reactOnly.test(block) || (framework === "core" && block.includes("dashboard."))) return "";
    return `@@${blocks.push(block) - 1}@@`;
  });
  const text = prose.replace(/위 예제는 [^.]*\. /g, "").replace(/위 예제의 |위 코드처럼 /g, "")
    .replace("두 CSS를 한 번씩", "`gridstack/dist/gridstack.min.css`와 `comins-grid-layout/styles.css`를 한 번씩")
    .replace(/`(\w+)=\{([^}`]+)\}`/g, (jsx, name: string, value: string) => framework === "vue" ? vueAttribute(name, value) : jsx)
    .split(/\n{2,}/)
    // 목록과 표는 해당하는 줄만 뺀다.
    .map((part) => /^(?:- |\| )/.test(part) ? part.split("\n").filter((line) => !reactOnly.test(line)).join("\n") : part)
    .filter((part) => part && !reactOnly.test(part) && !/아래 (?:코드|버튼)|다음 예제는|^Playground:|^React\/Vue 예제의|^외부 DOM 드롭 대상에서/.test(part))
    .filter((part) => framework !== "core" || !section.id.startsWith("08-") || /`transferDashboardWidget`|^거부 사유/.test(part))
    .join("\n\n").replace(/@@(\d+)@@/g, (_, index: string) => blocks[Number(index)]!).trim();
  if (!text) return "";
  const entry = `import는 \`comins-grid-layout/${framework}\`에서 합니다.`;
  if (framework === "vue") {
    const react = /React|\bon[A-Z]\w+/.test(text) ? " React 기준으로 쓴 문서이니 Vue의 이벤트와 슬롯 이름은 `15-core-and-vue#react와-vue-대응`을 따르세요." : "";
    return `${note(entry + react)}\n\n${text}`;
  }
  const commands = /`(?:serializeState|serializeLayout|restoreLayout)`/.test(text)
    ? " `serializeState`, `serializeLayout`, `restoreLayout`은 React·Vue 어댑터의 명령입니다. Core에서는 `serializeDashboardState`와 `createDashboardLayoutState`를 쓰세요." : "";
  return `${note(entry + commands)}\n\n${text}`;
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

export function guideSections(pkg: string, framework: Framework, sections: Section[]): Section[] {
  return sections.filter(section => visibleSection(pkg, framework, section)).map(section => {
    if (framework === "react" && pkg !== "comins-sortable") return section;
    let { heading, body } = section;
    if (pkg === "comins-sortable" && section.id.startsWith("01-quick-start#")) body = sortableQuickStart(body, framework);
    else if (pkg === "comins-sortable" && framework !== "react" && body.includes("```tsx")) {
      body = body.replace(REACT_CODE, note(`React 예제 코드는 뺐습니다. \`${introduction(pkg, framework)}\`의 예제에 아래 옵션을 적용하세요.`));
      // 코드가 없는 절이 예제를 찾는 질문에 먼저 나오지 않게 한다.
      if (heading === "전체 예제") heading = "옵션과 동작 설명";
    }
    if (pkg === "comins-grid-layout" && !section.id.startsWith("15-")) body = sharedLayoutText(section, framework);
    if (pkg === "comins-sortable") {
      body = body.split("\n\n").filter((part) => !/^Playground:|^(?:- \/examples\/\S+\n?)+$/.test(part)).join("\n\n");
    }
    if (!body) throw new Error(`비어 있는 가이드 절: ${section.id}`);
    return { ...section, heading, body };
  });
}
