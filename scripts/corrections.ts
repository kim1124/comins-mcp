import type { Section } from "../src/bundle";

// 배포본의 실제 동작과 다른 원문을 홈페이지와 같은 내용으로 바로잡는다. 새 버전에는 그대로 옮기지 않는다.
// 하나의 tree를 영역별로 갱신하면 0.1.8은 되돌리는 순서 때문에 항목을 잃을 수 있고, 한 번에 갱신하면 앱이 복원을 맡는다.
const TREE_ROLLBACK_018: [id: string, from: string, to: string][] = [
  ["02-core-concepts#", "setter 또는 callback이 실패하면 원본 배열을 복구합니다.", "setter 또는 callback이 실패하면 원본 배열을 복구합니다.\n단, 하나의 tree를 여러 영역이 나눠 쓰면 이 복구에 기대지 않습니다. 영역별로 갱신하면 항목을 잃을 수 있고,\n`applyChange`로 한 번에 갱신하면 실패했을 때 앱이 tree를 직접 복원해야 합니다. 방법은 `12-nested-tree` 가이드를 따릅니다."],
  ["07-reorder-transfer#", "제어 commit 실패는 원본 순서를\n유지합니다.", "제어 commit 실패는 원본 순서를\n유지합니다. 단, 하나의 tree를 여러 영역이 나눠 쓰면 제어 commit 실패 시 원본 순서가 보장되지 않습니다.\n영역별로 갱신하면 항목을 잃을 수 있고, `applyChange`로 한 번에 갱신하면 앱이 tree를 직접 복원해야 합니다.\n방법은 `12-nested-tree` 가이드를 따릅니다."],
];

// 0.1.9는 되돌리는 순서를 고쳐, 되돌리기 전에 앱이 다시 바꾼 경우에만 항목을 잃는다. 홈페이지와 같은 조건이다.
const TREE_LOSS_019 = "영역 간 이동을 source와 destination 갱신으로\n나누면, 되돌리기 전에 앱이 관련 영역이나 그 부모, 이동한 item의 하위를\n다시 바꿨을 때 그 변경이나 item을 잃을 수 있습니다.\n`applyChange`로 한 번에 갱신했다면, 변경을 반영한 뒤 `onAfterDrag`의 `status`가 `dropped`가 아닐 때\n앱이 tree를 직접 복원해야 합니다. 방법은 `12-nested-tree` 가이드를 따릅니다.";
const TREE_ROLLBACK_019: [id: string, from: string, to: string][] = [
  ["02-core-concepts#", "setter 또는 callback이 실패하면 원본 배열을 복구합니다.", `setter 또는 callback이 실패하면 원본 배열을 복구합니다.\n단, 하나의 tree를 여러 영역이 나눠 쓰면 이 복구에 기대지 않습니다. ${TREE_LOSS_019}`],
  ["07-reorder-transfer#", "제어 commit 실패는 원본 순서를\n유지합니다.", `제어 commit 실패는 원본 순서를\n유지합니다. 단, 하나의 tree를 여러 영역이 나눠 쓰면 제어 commit 실패 시 원본 순서가 보장되지 않습니다.\n${TREE_LOSS_019}`],
];

// 한 위젯만 맞출 때는 maxW를 지키는데 원문에 빠져 있다. 0.3.1과 0.3.2의 `fitDashboardWidgetToColumns`에서 확인했고 홈페이지와 같은 설명이다.
const FIT_WIDGET_MAX_W: [id: string, from: string, to: string][] = [
  ["04-columns-arrange-and-reset#", "해당 위젯의 너비에 더합니다.", "해당 위젯의 너비에 더합니다. 빈 공간이 없으면 그대로 두고, 있으면 `maxW`를 넘지 않게 맞추므로 기존 너비가 `maxW`보다 크면 줄어듭니다."],
];

const CORRECTIONS: Record<string, [id: string, from: string, to: string][]> = {
  "comins-grid-layout@0.3.1": FIT_WIDGET_MAX_W,
  "comins-grid-layout@0.3.2": FIT_WIDGET_MAX_W,
  "comins-sortable@0.1.9": TREE_ROLLBACK_019,
  // 0.1.10도 어댑터가 제어 상태를 되돌리는 코드는 0.1.9와 같다.
  "comins-sortable@0.1.10": TREE_ROLLBACK_019,
  "comins-sortable@0.1.8": [...TREE_ROLLBACK_018, [
    "12-nested-tree#",
    "- 이동을 되돌릴 때 source를 먼저 복원하므로 같은 오류가 나서 원래 상태로 돌아가지 못할\n  수 있습니다.",
    "- 0.1.8은 드롭한 이동이 확정되지 않거나 오류가 나서 되돌릴 때 source를 먼저 복원해 같은\n  오류가 나고, 이동한 item과 하위 항목이 tree에서 사라질 수 있습니다. 0.1.8에서는\n  위 `applyChange` 방식을 사용해 이 문제를 피합니다.\n- 되돌리기 전에 앱이 관련 area나 그 부모, 이동한 item의 하위를 다시 바꿨다면 그 변경이나\n  이동한 item을 잃을 수 있습니다.",
  ]],
  "comins-capture@0.0.3": [
    ["01-quick-start#", "npm install comins-capture\n", "npm install comins-capture@0.0.3\n"],
    // 바꿀 것이 없는 SVG는 window 없이 원본을 그대로 반환한다.
    ["06-lifecycle-errors#", "출력할 때 대상 document의 window 부재,", "래스터 출력이나 SVG를 다시 구성하는 출력에서 대상 document의 window 부재,"],
    // 나눠 그리는 것은 일부 래스터 축소 경로뿐이다.
    ["06-lifecycle-errors#", "큰 원본의 축소는 나눠 그리며 [한도](04-output-options.md)를 넘을 때만 실패", "큰 원본의 래스터 축소는 조건에 따라 나눠 그리며, 적용 조건은 [한도](04-output-options.md)를 따름"],
    // 이 절은 0.0.2까지의 범위라 0.0.3에서 추가한 기능을 미지원으로 적고 있다.
    ["08-browser-support#제공-범위", "crop·타일·partial·전체 페이지", "래스터 crop·워터마크와 제한된 요소 제외는 0.0.3부터 제공합니다. 타일·partial·전체 페이지"],
  ],
  "comins-capture@0.0.2": [
    ["06-lifecycle-errors#", "| DOM 없는 실행·브라우저 필수 기능 부재 |", "| SVG를 다시 구성하는 출력에서 대상 document의 window 부재. 래스터 출력의 window 부재와 2D Canvas 미지원은 ENGINE_FAILED, 대상 요소가 없는 호출은 INVALID_TARGET |"],
    ["06-lifecycle-errors#", "로드/요청/decode·폰트 오류·redirect·resolver 실패", "원본 이미지 로드·요청 오류·redirect·resolver·ready 실패"],
    ["06-lifecycle-errors#", "읽을 수 없는 stylesheet·local()·불명확한 자원", "읽을 수 없는 stylesheet·local()·불명확한 자원·준비 단계의 이미지 decode·폰트 로드 실패"],
    ["06-lifecycle-errors#", "생성된 출력의 치수·MIME·decode 정합성 불충족", "생성된 원본·Canvas 치수 또는 SVG 출력의 구조 불일치. 래스터 출력의 SVG 구조 불일치는 ENGINE_FAILED"],
    ["09-public-api#", "code와 stage(prepare/capture/output)로 분기합니다.", "code와 stage(prepare/capture/output)로 분기합니다. 같은 정보를 담은 읽기 전용 diagnostics 배열도 제공합니다."],
  ],
};

export function correct(pkg: string, version: string, sections: Section[]): Section[] {
  const result = [...sections];
  for (const [id, from, to] of CORRECTIONS[`${pkg}@${version}`] ?? []) {
    const found = result.flatMap((section, index) => Array(section.id.startsWith(id) ? section.body.split(from).length - 1 : 0).fill(index) as number[]);
    if (found.length !== 1) throw new Error(`보정할 원문이 바뀌었습니다: ${pkg}@${version} ${id} ${from}`);
    const section = result[found[0]!]!;
    result[found[0]!] = { ...section, body: section.body.replace(from, to) };
  }
  return result;
}

// 저장소 안에서만 되는 실행 방법을 설치한 패키지 기준으로 바꾼다. Table 가이드는 원문을 그대로 싣는다.
export function installedOnly(pkg: string, section: Section): Section {
  if (pkg === "comins-table") return section;
  const body = section.body.replace("from './dist/index.js'", "from 'comins-capture'")
    .split("\n\n").filter((part) => !/^Playground는 `npm run dev`/.test(part)).join("\n\n");
  return body === section.body ? section : { ...section, body };
}
