# N3 — 인트로 + neofetch·help 배치

폴더 `../pf2-intro`. 소유: `src/ui/intro.ts`, `src/styles/neofetch.css`, `src/ui/intro.test.ts`
확인: `npm run dev` → `/portfolio/preview/rich.html`

1. `intro.ts`: PLAN-2 §2-1
   - `typeLine('HELLO WORLD', 60)` → 약 1초 대기 → `setInputEnabled(true)` → `typeCommand('neofetch')`
   - 건너뛰기 → HELLO WORLD + neofetch 결과 상태 (출력 중복 금지)
   - 재방문(sessionStorage)·reduced-motion → 애니메이션 없이 `HELLO WORLD` 줄 + `run('neofetch')`
2. `neofetch.css`
   - `.blk-rich--neofetch`: 아트(좌) + 정보(우) 2단 grid. 라벨 칸 고정폭
   - 480px 이하: 아트를 숨기고 정보만 1단. 프로젝트 줄은 이름 버튼 다음 줄에 summary·role 을 줄바꿈
   - `.blk-rich--help`: 명령 버튼 칸 + 설명 칸 2열 정렬. 좁은 폭에서는 설명을 버튼 아래로
   - 색은 base.css 변수만 사용
3. 테스트: 가짜 TerminalApi 로 호출 순서, 건너뛰기 시 중복 없음, 재방문 시 즉시 neofetch

완료: 견본이 1440px / 375px 에서 의도대로 보임, 테스트 통과, 커밋 `N3: …`
