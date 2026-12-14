# N2 — 터미널: rich 블록 렌더링, 클릭 규칙, 모바일 포커스

폴더 `../pf2-terminal`. 소유: `src/ui/terminal.ts`, `src/ui/blocks.ts`, `src/styles/terminal.css`, 각 테스트
확인: `npm run dev` (엔진은 N1 작업 전이므로 rich 블록 확인은 테스트와 `preview/rich.html` 로)

1. `blocks.ts`: `kind: 'rich'` 렌더링 (PLAN-2 §3-2 DOM 그대로)
   - `cmd` 세그먼트 → `button.seg.seg-cmd[data-command]`, 클릭 시 `run(command)`
   - `link` → `a.seg.seg-link` (새 탭, `rel="noopener"`)
   - TODO 처리: 줄 안 세그먼트에 `TODO(user)` 가 있으면 prod 에서 그 줄 숨김, dev 에서 해당 텍스트를 `.todo` 로 감쌈
2. `terminal.ts`
   - `setInputEnabled` 때 `.term-window` 의 `data-busy` 갱신
   - busy 중 클릭 무시 (세그먼트, 디렉터리 항목 모두)
   - 포커스 규칙 (PLAN-2 §2-6): 버튼·링크는 `pointerdown` 에서 `preventDefault`, `run()` 은 입력창에 포커스를 주지 않음, 빈 영역 탭·클릭일 때만 포커스
   - 클릭 실행도 히스토리에 남는지 확인 (↑ 로 불러오기)
3. `terminal.css`
   - `.blk-rich` 기본 레이아웃(아트 없는 경우), `.seg-cmd` 버튼 모양(밑줄 또는 테두리, 색 `--dir`), `.seg-link`
   - `@media (pointer: coarse)`: `.seg-cmd`, `.entry` 최소 높이 44px (기존 40px 대체)
   - neofetch 전용 2단 배치는 N3 몫. 여기서 건드리지 않음
4. 테스트(jsdom): rich 렌더 구조, cmd 클릭 → run 호출 + 히스토리, busy 중 무시, prod 에서 TODO 줄 숨김, 버튼 클릭 후 입력창 비포커스

완료: typecheck/test 통과, 커밋 `N2: …`
