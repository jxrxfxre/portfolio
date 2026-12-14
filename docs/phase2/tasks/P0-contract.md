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

## 2단계: 계약 적용
1. `src/types.ts`: PLAN-2 §3-1 대로 수정
2. `content/index.md`: PLAN-2 §3-3 필드 병합 (기존 값 보존)
3. `src/core/__fixtures__/tree.ts`: 루트 meta 에 name/summary/stack/github/email 샘플 추가, 프로젝트 자식들에 role 추가
4. `src/ui/__mock__/shell.mock.ts`: `neofetch`, `help` 가 PLAN-2 형식의 rich 블록을 돌려주도록 추가 (간이 구현 가능)
5. 스텁·빈 파일 생성
   - `src/ui/quickbar.ts`: `export function mountQuickbar(windowEl: HTMLElement, term: TerminalApi): void` (본문은 아무것도 하지 않음)
   - `src/styles/neofetch.css`, `src/styles/quickbar.css`: 소유자 주석만
   - `src/core/commands.ts`, `src/core/neofetch.ts`: 소유자 주석과 export 시그니처만 (N1 이 채움)
     - `commands.ts`: `export interface CommandSpec { name: string; usage: string; desc: string; example?: string }` / `export const COMMANDS: CommandSpec[] = []`
     - `neofetch.ts`: `export function buildNeofetch(root: VNode): RichBlock`
6. `src/main.ts`: 두 CSS import 추가, 터미널 생성 뒤 `mountQuickbar(<.term-window 요소>, term)` 호출
7. `preview/rich.html`: PLAN-2 §3-2 구조의 정적 견본 (neofetch 블록, help 블록, 바로가기 바). 기존 `preview/terminal.html` 과 같은 CSS 를 링크하고 `neofetch.css`, `quickbar.css` 도 링크
8. 기존 테스트가 새 rich 블록 때문에 깨지면, 타입 오류만 막는 최소 수정을 한다 (예: switch 문 default 분기)
9. `npm run typecheck && npm run test && npm run build` 통과 → `main` 에 커밋 `P0: phase2 contract`
10. `bash scripts/setup-phase2.sh` 로 작업 폴더 4개 생성
