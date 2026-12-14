# D — ui-theme: 테마 + 인트로

소유: `src/ui/intro.ts`, `src/styles/base.css`, `src/ui/intro.test.ts`
확인: `npm run dev` → `/portfolio/preview/terminal.html` (정적 견본)

1. `base.css`
   - `:root` 에 PLAN §5-3 변수를 모두 정의한다. 값은 `docs/design/terminal-mockup.html` 의 `:root` 를 기준으로 한다 (확정 시안).
   - 창·타이틀바·커서 모양도 시안과 같게 만든다.
   - 웹폰트 로드(`@import`): JetBrains Mono, D2Coding (CDN). `--font-mono` 에 대체 폰트 체인.
   - `body` 배경과 여백, `.term-window` 프레임(데스크톱 최대 960px × 85vh 가운데 / 모바일 전체 화면, 테두리·그림자·radius), `.term-titlebar`, `.term-dots`, `.cursor` 깜빡임 애니메이션.
   - `prefers-reduced-motion` 에서 깜빡임 끄기.
2. `intro.ts`: PLAN §1-1 을 `TerminalApi` 로만 구현한다.
   - `setInputEnabled(false)` → `typeLine('HELLO WORLD', 60)` → 4초 대기(이 동안 C 가 줄 끝에 커서를 깜빡임) → `setInputEnabled(true)` → `typeCommand('help')` 
   - `typeCommand` 가 끝나면 입력은 활성 상태로 둔다.
   - 건너뛰기: keydown/pointerdown 이 오면 남은 애니메이션을 취소하고 결과 상태로 간다 (출력이 두 번 생기지 않게).
   - reduced-motion, sessionStorage 첫 방문 판정 (try/catch). `opts.force` 면 무조건 재생.
3. 테스트: 가짜 `TerminalApi` 로 호출 순서(HELLO WORLD → 4초 → help), 건너뛰기 시 중복 출력 없음, 재방문 시 즉시 결과.

완료: 견본 페이지가 데스크톱·390px 에서 의도대로 보임, 테스트 통과
