#!/usr/bin/env bash
# PostToolUse(Edit|Write|MultiEdit|NotebookEdit): Claude가 고친 파일을 기록한다.
# touched      : 다음 Stop 때 빠른 검사를 돌릴 대상 (검사 통과 시 비움)
# session-files: codex-review가 리뷰할 대상 (리뷰 후 비움)
set -u
input=$(cat)
path=$(printf '%s' "$input" | sed -nE 's/.*"(file_path|notebook_path)"[[:space:]]*:[[:space:]]*"([^"]*)".*/\2/p' | head -1)
[ -z "$path" ] && exit 0
root="${CLAUDE_PROJECT_DIR:-$(pwd)}"
rel="${path#"$root"/}"
state="$root/.claude/state"
mkdir -p "$state"
for f in touched session-files; do
  grep -qxF "$rel" "$state/$f" 2>/dev/null || printf '%s\n' "$rel" >> "$state/$f"
done
exit 0
