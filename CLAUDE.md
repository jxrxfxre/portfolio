# CLAUDE.md — 터미널형 포트폴리오

모든 Claude Code 세션 공통 규칙. 설계는 `docs/PLAN.md`, 세션별 지시는 `docs/tasks/<ID>.md`.

## 프로젝트
- 목적: 개발 동아리 프로젝트 개발자 지원용 포트폴리오
- 형태: 브라우저 속 가짜 터미널. `ls`/`cd` 탐색, 항목 클릭 = 명령 입력. `cat` 은 지원하지 않음
- 스택: Vite + TypeScript (프레임워크 없음), marked, Vitest(jsdom)
- 배포: GitHub Pages `https://<GITHUB_ID>.github.io/portfolio/` (`base: '/portfolio/'`)
- 언어: 콘텐츠 한국어, 명령어·UI 영어

## 절대 규칙
1. **지어내지 않는다.** 코드·커밋·README 로 확인되지 않는 내용(동기, 어려웠던 점, 극복 과정, 회고, 성과, 기간, 팀 내 역할 세부)은 `TODO(user): <써야 할 것>` 으로 비운다. 기술 스택과 사용 기술 설명만 코드 근거로 직접 쓴다.
2. **자기 소유 파일만 수정한다** (PLAN §4). `[LOCKED]` 파일과 남의 파일은 건드리지 않는다. 필요하면 `docs/handoff/<ID>.md` 에 요청을 적는다.
3. 의존성 추가 금지.
4. 자기 브랜치에만 커밋. 메시지: `<ID>: <요약>`
5. 끝나기 전에 `npm run typecheck` 와 `npm run test` 를 통과시킨다.

## 명령
`npm run dev` / `build` / `test` / `typecheck` / `todo`

## 참고 저장소
`../_refs/` (프로젝트 바깥, 커밋 금지)
