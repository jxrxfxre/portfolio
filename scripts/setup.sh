#!/usr/bin/env bash
# S0 대체: 의존성 설치 → 타입 검사 → 첫 커밋 → 세션별 작업 폴더(worktree) 8개 생성
set -euo pipefail
cd "$(dirname "$0")/.."

npm install marked
npm install -D vite typescript vitest jsdom
npm run typecheck

if [ ! -d .git ]; then git init -q -b main; fi
git add -A
git commit -qm "S0: scaffold" || true

for b in core-tree core-shell ui-terminal ui-theme doc-core doc-sections content-personal content-team; do
  dir="../pf-$b"
  if [ ! -d "$dir" ]; then
    git worktree add -q "$dir" -b "feat/$b"
    (cd "$dir" && npm ci --silent)
    echo "ready: $dir"
  fi
done

echo "완료. docs/RUN.md 2단계로 진행하세요."
