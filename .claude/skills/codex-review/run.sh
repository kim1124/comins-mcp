#!/usr/bin/env bash
# Codex CLI로 독립 코드 리뷰를 실행하고, 최종 결과만 출력한다.
set -uo pipefail
root=$(git rev-parse --show-toplevel 2>/dev/null) || { echo "git 저장소가 아님"; exit 1; }
cd "$root"
command -v codex >/dev/null 2>&1 || { echo "codex CLI를 PATH에서 찾지 못함. 설치 후 codex login 필요"; exit 1; }

spec=""; base=""
while [ $# -gt 0 ]; do
  case "$1" in
    --spec) spec="$2"; shift 2;;
    --base) base="$2"; shift 2;;
    *) echo "알 수 없는 인자: $1"; exit 1;;
  esac
done

state=.claude/state; mkdir -p "$state"
out="$state/codex-review-$(date +%Y%m%d-%H%M%S).md"
rules="Report only issues that affect correctness, security, data loss, spec compliance, or missing tests for required behavior. Skip style, naming and preference. For each finding give: severity (high/medium/low), file:line, the problem, a suggested fix. If there are none, answer in one line: No blocking issues."

if [ -n "$base" ] && [ -z "$spec" ]; then
  codex exec --ephemeral --sandbox read-only -o "$out" review --base "$base" >/dev/null 2>"$out.log"
else
  if [ -s "$state/session-files" ]; then
    target="Review only the uncommitted changes (git diff and untracked content) in these files: $(tr '\n' ' ' < "$state/session-files"). Ignore other changes in the working tree; they predate this task."
  elif [ -n "$base" ]; then
    target="Review the changes on the current branch against $base (git diff $base...HEAD)."
  else
    target="Review all uncommitted changes, including untracked files (git status, git diff)."
  fi
  [ -n "$spec" ] && target="$target Check them against the spec at $spec: every requirement implemented, listed edge cases covered."
  printf '%s\n\n%s\n' "$target" "$rules" | codex exec --ephemeral --sandbox read-only -o "$out" review - >/dev/null 2>"$out.log"
fi
status=$?

if [ $status -ne 0 ] || [ ! -s "$out" ]; then
  echo "codex 리뷰 실패 (exit $status). 로그 끝부분:"
  tail -n 30 "$out.log"
  exit 1
fi
head -n 200 "$out"
echo
echo "원문: $out"
