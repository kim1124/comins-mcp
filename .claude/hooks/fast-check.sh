#!/usr/bin/env bash
# Stop: 이번 세션에서 Claude가 코드 파일을 고쳤으면 빠른 검사를 돌린다.
# 실패하면 exit 2 + 출력 끝부분을 stderr로 보내, Claude가 끝내지 못하고 고치게 한다.
set -u
CHECK_CMD='npm run typecheck && npm test'
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
state="$root/.claude/state"
touched="$state/touched"
[ -s "$touched" ] || exit 0

# 문서·리포트만 고쳤으면 검사 생략
if ! grep -qvE '(\.(md|mdx|txt)$|^docs/|^reports/|^\.claude/)' "$touched"; then
  : > "$touched"; exit 0
fi

cd "$root" || exit 0
if ! command -v npm >/dev/null 2>&1; then
  [ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh" >/dev/null 2>&1
fi
if ! command -v npm >/dev/null 2>&1; then
  echo "fast-check: npm을 PATH에서 찾지 못해 검사를 건너뜀" >&2
  exit 0
fi

log="$state/fast-check.log"
if bash -c "$CHECK_CMD" > "$log" 2>&1; then
  : > "$touched"
  exit 0
fi
{
  echo "빠른 검사 실패: $CHECK_CMD"
  echo "고친 뒤 다시 끝내세요. 아래는 출력 끝부분이고, 전체 로그는 .claude/state/fast-check.log 에 있습니다."
  echo "---"
  tail -n 60 "$log"
} >&2
exit 2
