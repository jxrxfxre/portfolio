# P0 — 현재 구조 파악 + 계약 고정 (단독, 가장 먼저)

작업 폴더: 메인 저장소 (`main`). CLAUDE.md, docs/PLAN.md, docs/phase2/PLAN-2.md 를 먼저 읽는다.

## 1단계: 파악 후 보고 (코드 수정 금지)
다음을 확인하고 사용자에게 요약해서 보여 준다.
1. 실제 파일 구성이 PLAN §4 / PLAN-2 §4 의 소유 파일 목록과 일치하는지 (없는 파일, 이름이 다른 파일, S5 가 추가한 파일)
2. 명령 실행 경로: 키보드 Enter, 디렉터리 항목 클릭이 모두 `TerminalApi.run` → `shell.exec` 로 가는지. 아니면 어디서 갈라지는지
3. 클릭으로 실행한 명령이 `shell.history()` 에 남는지
4. 출력 문자열이 하드코딩된 위치 (help 문구 등)
5. 현재 `types.ts` 의 `OutputBlock`, `DocMeta`, `TerminalApi` 정의
6. `content/index.md` 현재 frontmatter
7. PLAN-2 를 그대로 적용하면 깨지거나 맞지 않는 부분

이어서 **변경 계획**을 보여 준다: 2단계에서 바꿀 파일과 내용, PLAN-2 에서 고쳐야 할 점(있으면).
**사용자 확인을 받은 뒤** 2단계로 간다. 고칠 점이 있으면 PLAN-2 와 `docs/phase2/tasks/*.md` 를 먼저 고친다.

## 2단계: 계약 적용 (PLAN-2 안 1: 인트로 ls + 바로가기 바)
1. `src/types.ts`: 변경 없음
2. 스텁·빈 파일 생성
   - `src/ui/quickbar.ts`: 소유자 주석 + `export function mountQuickbar(windowEl: HTMLElement, term: TerminalApi): void` (본문은 아무것도 하지 않음)
   - `src/styles/quickbar.css`: 소유자 주석만
3. `src/main.ts`: `./styles/quickbar.css` import, 터미널 생성 뒤 `mountQuickbar(term.root, term)` 호출
4. `preview/terminal.html`: `.term-window` 마지막 자식으로 `nav.term-quickbar > button.qb-btn[data-command]` × 4 (`cd ~` `ls projects` `cd ..` `help`) 추가, `quickbar.css` 링크
5. `scripts/setup-phase2.sh`: 작업 폴더를 `../pf2-ui` (브랜치 `feat/p2-ui`) 하나만 만들도록 수정
6. `npm run typecheck && npm run test && npm run build` 통과 → `main` 에 커밋 `P0: phase2 contract`
7. `bash scripts/setup-phase2.sh` 로 작업 폴더 생성
