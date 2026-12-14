# C — ui-terminal: 터미널 본체

소유: `src/ui/terminal.ts`, `src/ui/blocks.ts`, `src/styles/terminal.css`, 각 테스트
확인: `npm run dev` → `/portfolio/` (엔진이 없으면 main.ts 가 mock shell 을 쓴다. 문서는 원문 `<pre>` 로 나온다)

1. DOM 은 PLAN §5-2 와 `preview/terminal.html` 의 구조·클래스 이름을 그대로 만든다. 모양은 확정 시안 `docs/design/terminal-mockup.html` (가운데 창, 카드형, ls 그리드)을 따른다. 프롬프트 사용자명은 `jxrxfxre@portfolio`.
2. `createTerminal` → `TerminalApi`
   - `run(cmd)`: prompt 블록(실행 전 cwd) + `shell.exec` 결과를 붙이고, `clear` 면 출력을 비운다. 맨 아래로 스크롤. `cd` 후 `location.hash` 를 `#<cwd>` 로 갱신 (루트면 해시 제거)
   - `typeCommand`: 입력 줄 mirror 에 한 글자씩 → `run`
   - `typeLine`: 출력에 text 블록(tone accent)을 만들고 한 글자씩 채운다. 입력이 비활성인 동안에는 그 줄 끝에 `.cursor` 를 붙여 깜빡이게 하고, `setInputEnabled(true)` 나 다음 출력이 생기면 떼어 낸다.
   - `setInputEnabled`
3. 입력: 숨긴 `input.term-input` 값을 `.input-mirror` 에 반영. Enter 실행, ↑/↓ 이력, Tab 자동완성(후보 1개면 채우고, 여러 개면 muted text 로 나열), Ctrl+L clear
4. 터미널 클릭 → input 포커스 (텍스트 선택 중이면 제외). 모바일 탭 포함
5. `blocks.ts`: list 의 `button.entry` 클릭 → PLAN §1-2 규칙으로 명령 문자열을 만들어 `run`. doc 블록은 `docs.render(node, {dev})` 결과를 `.blk-doc` 에 넣는다.
5-1. 출력 보관 한도 (PLAN §1-2-1)
   - `run()` 한 번에 생긴 DOM 노드들을 배열 하나로 묶어 큐에 보관한다 (DOM 에 래퍼 요소를 추가하지 않음 → 클래스 계약 유지). `typeLine` 출력도 1개로 센다.
   - 큐 길이가 15를 넘으면 맨 앞 묶음의 노드를 제거한다. 제거 전에 그 높이를 합산하고, 사용자가 맨 아래가 아닌 위치를 보고 있으면 `scrollTop` 에서 그만큼 뺀다.
   - 첫 제거 때 한 번만 `.term-toast` 를 띄운다 (4초 후 자동 제거, × 로 닫기). 플래그는 모듈 변수에 둔다.
   - `clear` 는 큐를 비운다. 알림 플래그는 유지한다.
   - 한도 15는 `const SCROLLBACK_LIMIT = 15` 로 파일 상단에 둔다.
6. `terminal.css`: `.term-toast` 스타일 포함 (색은 base.css 변수). `.term-body` 이하 레이아웃만. 색은 `var(--x, 대체값)`. 프레임·색 토큰·커서 깜빡임은 D 담당.
7. 테스트(jsdom): 클릭 → 명령 문자열 규칙, clear, 이력 탐색, 명령 16개 실행 시 가장 오래된 묶음 제거, 알림이 정확히 1회만 생성, clear 후 다시 15개를 넘겨도 알림이 다시 뜨지 않음.

완료: mock 으로 ls → 클릭 → cd → 위로 스크롤해 예전 항목 클릭 → 맨 아래에 이어 출력 확인. 390px 폭에서 입력 동작.
