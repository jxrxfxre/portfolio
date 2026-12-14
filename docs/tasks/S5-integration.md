# S5 — 통합·배포 (A~H 완료 후)

작업 폴더: 메인 (`main`)

1. 병합: `feat/*` 8개를 `main` 에 병합한다. 소유 파일이 겹치지 않으므로 순서는 상관없다.
2. `docs/handoff/*.md` 의 요청을 처리한다.
3. `content/skills/index.md`: `docs/notes/{personal,team}.md` 의 기술 표를 합쳐 작성한다 (형식은 F 의 skills 템플릿 기준). 사용자 프로필 기술(Flutter, JPA, Spring, Python, C, Linux) 중 근거가 없는 것은 `TODO(user): 사용 경험 확인`
4. `about` 핵심 역량 카드의 "도구" 칸을 notes 근거로 채운다. 제목·설명은 TODO 유지.
5. 점검
   - `npm run typecheck && npm run test && npm run build`
   - 콘솔에 `using mock shell` 경고가 없어야 한다 (실제 엔진 연결 확인)
   - 인트로 → 클릭 탐색 → 위로 스크롤해 예전 항목 클릭 → 직접 입력(`cat` 이 not found 인지) → clear → 딥링크
   - 명령 16개 이상 실행: 오래된 출력 제거, 토스트 1회, 위로 스크롤한 상태에서 제거될 때 화면이 튀지 않음
   - 390px / 1440px
   - `npx vite preview` 에서 `/portfolio/` 경로로 동작
   - 배포 빌드 DOM 에 `TODO(user)` 가 없음
6. `<title>`, `og:title`, `og:description`(루트 summary, TODO 면 생략), favicon
7. 사용자 안내: GitHub 저장소 Settings → Pages → Source 를 "GitHub Actions" 로 변경 (Claude 가 대신할 수 없음)
8. worktree 정리: `git worktree list` → `git worktree remove ../pf-*`
