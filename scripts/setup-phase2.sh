#!/usr/bin/env bash
# phase2 작업 폴더 4개 생성. P0 커밋 후 실행.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -n "$(git status --porcelain)" ]; then
  echo "커밋되지 않은 변경이 있습니다. P0 커밋 후 다시 실행하세요." >&2
  exit 1
fi

for b in engine terminal intro quickbar; do
  dir="../pf2-$b"
  if [ ! -d "$dir" ]; then
    git worktree add -q "$dir" -b "feat/p2-$b"
    (cd "$dir" && npm ci --silent)
    echo "ready: $dir"
  fi
done
echo "완료. docs/phase2/RUN-2.md 2단계로 진행하세요."
