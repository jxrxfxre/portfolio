# N — 인트로 ls, busy 상태, 바로가기 바, 모바일 포커스

폴더 `../pf2-ui`. 소유: `src/ui/{terminal,blocks,intro,quickbar}.ts`, `src/styles/{terminal,quickbar}.css`, 각 `*.test.ts`
확인: `npm run dev` → `/portfolio/` 와 `/portfolio/preview/terminal.html`

1. `intro.ts` (PLAN-2 §2-1)
   - `INTRO_COMMAND = 'ls'`, `INTRO_HOLD_MS = 1000`
   - 재생: 입력 끔 → `typeLine('HELLO WORLD', 60)` → 약 1초 → 입력 켬 → `typeCommand('ls')`
   - 건너뛰기 → HELLO WORLD + `ls` 결과 (출력 중복 금지). 재방문·reduced-motion → `typeLine(…, 0)` + `run('ls')`
2. `terminal.ts`
   - `.term-window` 의 `data-busy` 를 §2-2 정의(입력 꺼짐 또는 타이핑 중)대로 갱신. 타이핑 시작·끝·취소 모두
   - busy 중 디렉터리 항목 클릭 무시
   - 포커스 (§2-5): `setInputEnabled(true)` 는 `matchMedia('(pointer: coarse)')` 이면 포커스 안 줌. `run()` 은 포커스 안 줌. 빈 영역 클릭 포커스는 기존 유지
3. `blocks.ts`: `.entry` 버튼에 `pointerdown` → `preventDefault()`
4. `quickbar.ts`: `mountQuickbar(windowEl, term)` (PLAN-2 §2-4)
   - 파일 상단 상수 배열 `['cd ~', 'ls projects', 'cd ..', 'help']`
   - `nav.term-quickbar[aria-label="quick commands"]` 를 `windowEl` 마지막 자식으로 추가, `button.qb-btn[data-command]`
   - 클릭 → `term.run(command)`. `windowEl.dataset.busy === 'true'` 면 무시. `pointerdown` 에서 `preventDefault`
5. CSS
   - `quickbar.css`: 창 하단 고정(flex column 의 마지막 칸, `flex: 0 0 auto`), 상단 구분선, `overflow-x: auto` + 얇은 스크롤바, `white-space: nowrap`, 고정폭 테두리 버튼, `[data-busy="true"]` 일 때 흐리게. 색은 base.css 변수만
   - `terminal.css`: `@media (pointer: coarse)` 에서 `.entry`, `.qb-btn` 최소 높이 44px (기존 40px 대체). 토스트를 바로가기 바 위로 올림
6. 테스트(jsdom)
   - intro: 호출 순서(`ls`), 건너뛰기 시 중복 없음, 재방문 시 즉시 `ls`
   - terminal: `data-busy` 가 입력 끔·타이핑 중에 true, 끝나면 false. busy 중 항목 클릭 무시. 클릭 실행이 history 에 남음
   - quickbar: 버튼 4개, 클릭 → run, busy 중 무시
   - 기존 테스트 유지 (intro 테스트의 `help` 기대값은 `ls` 로 갱신)

완료: `npm run typecheck && npm run test` 통과, 375px 에서 키보드 없이 프로젝트 4개 도달 확인, 커밋 `N: …`
