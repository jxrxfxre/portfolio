# N4 — 바로가기 바

폴더 `../pf2-quickbar`. 소유: `src/ui/quickbar.ts`, `src/styles/quickbar.css`, `src/ui/quickbar.test.ts`
확인: `npm run dev` → `/portfolio/` 와 `/portfolio/preview/rich.html`

1. `mountQuickbar(windowEl, term)`: PLAN-2 §2-5
   - `.term-quickbar` 를 `windowEl` 의 마지막 자식으로 추가. 버튼 `neofetch` `help` `ls projects` `cd ..` (`button.qb-btn[data-command]`)
   - 버튼 목록은 파일 상단 상수 배열로 둔다
   - 클릭 → `term.run(command)`. `windowEl.dataset.busy === 'true'` 면 무시
   - `pointerdown` 에서 `preventDefault` (가상 키보드·포커스 방지)
   - `aria-label="quick commands"` 를 단 `nav` 로 감싼다
2. `quickbar.css`
   - 창 하단 고정, 상단 구분선, 가로 스크롤(`overflow-x: auto`, 스크롤바 얇게), 줄바꿈 없음
   - 버튼 최소 높이 44px, 터미널 톤(고정폭, 테두리 버튼). busy 일 때 흐리게
   - `.term-body` 가 바로가기 바에 가려지지 않게 창 레이아웃 확인 (창은 flex column 이므로 바는 body 아래에 자리 잡아야 함). 가려지면 `docs/handoff/N4.md` 에 기록
3. 테스트(jsdom): 버튼 4개 생성, 클릭 → run 호출, busy 중 무시

완료: typecheck/test 통과, 커밋 `N4: …`
