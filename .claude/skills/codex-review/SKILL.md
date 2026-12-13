---
name: codex-review
description: 구현과 빠른 검사가 끝난 뒤, 커밋이나 PR 전에 Codex CLI로 독립 코드 리뷰를 받는다. 작성자(Claude)와 다른 모델이 이번 세션에서 고친 파일을 spec 대비 검토한다. 사용자가 리뷰, codex 리뷰, 교차 검토를 요청하거나 기능 추가·버그 수정 구현을 마쳤을 때 사용한다.
---

# Codex 교차 리뷰

작성은 Claude, 리뷰는 Codex가 맡는다. Claude는 Codex의 최종 결과만 읽고, 원문 diff를 Codex에 다시 설명하지 않는다.

## 순서

1. 빠른 검사(Stop 훅)가 통과한 상태인지 확인한다. 실패 중이면 먼저 고친다.
2. 리뷰를 실행한다. 몇 분 걸릴 수 있으니 Bash timeout을 600000으로 준다.
   - 기본: `bash .claude/skills/codex-review/run.sh`
     이번 세션에서 Claude가 고친 파일(`.claude/state/session-files`)만 리뷰한다. 기록이 없으면 커밋되지 않은 변경 전체를 리뷰한다.
   - spec 대비 리뷰: `bash .claude/skills/codex-review/run.sh --spec <spec.md 또는 plan.md 경로>`
   - 브랜치 비교: `bash .claude/skills/codex-review/run.sh --base <branch>`
3. 결과를 분류한다.
   - 고친다: 정확성, 보안, 데이터 손실, spec 누락, 필요한 테스트 누락
   - 고치지 않는다: 스타일, 이름, 취향, 요청 범위 밖 리팩터링. 리뷰어는 항상 무언가를 찾아내므로 모든 지적을 반영하지 않는다.
4. 고쳤다면 한 번만 더 리뷰한다. 최대 2회. 그래도 의견이 갈리면 반복하지 말고 사용자에게 넘긴다.
5. 보고한다: 반영한 지적, 반영하지 않은 지적과 이유, 원문 리뷰 파일 경로.

## 규칙

- 리뷰가 끝나 반영까지 마치면 `.claude/state/session-files`를 비운다(`: > .claude/state/session-files`).
- Codex는 read-only sandbox로 실행되므로 파일을 바꾸지 않는다. 수정은 Claude가 한다.
- `codex` CLI가 없거나 로그인이 안 돼 있으면, 리뷰를 건너뛰었다고 보고하고 사용자에게 `codex login`을 안내한다.
