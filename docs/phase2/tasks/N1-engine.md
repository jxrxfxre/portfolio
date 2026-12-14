# N1 — 엔진: 명령 데이터, neofetch, rich help

폴더 `../pf2-engine`. 소유: `src/core/shell.ts`, `src/core/commands.ts`, `src/core/neofetch.ts`, `src/core/*.test.ts`

1. `commands.ts`: `COMMANDS` 에 PLAN-2 §2-3 의 명령 전부 (neofetch, ls, cd, pwd, history, whoami, clear, help). 기존 shell.ts 의 명령 분기·자동완성·help 가 하드코딩된 목록 대신 이 배열을 참조하게 바꾼다.
2. `neofetch.ts`: `buildNeofetch(root)` → PLAN-2 §2-2 형식의 RichBlock
   - 라벨 칸 정렬은 문자열 패딩(고정폭)으로 한다
   - 값은 frontmatter 원문을 그대로 넣는다. TODO 판정·숨김은 렌더러(N2) 몫
   - `projects` 노드가 없거나 자식이 없으면 projects 줄을 생략한다
   - `github`, `email` 은 link 세그먼트 (`mailto:`). 값이 TODO 면 text 세그먼트로 넣는다
3. `shell.ts`
   - `neofetch` 명령 추가 → `[buildNeofetch(root)]`
   - `help` → PLAN-2 §2-3 형식의 RichBlock (`COMMANDS` 로 생성)
   - 그 외 명령 동작은 그대로. `cat` 은 여전히 not found
4. 테스트: neofetch 줄 구성(프로젝트 순서, 클릭 명령 문자열), TODO 값 처리, help 가 COMMANDS 와 일치, 기존 테스트 유지

완료: `npm run typecheck && npm run test` 통과, 커밋 `N1: …`
