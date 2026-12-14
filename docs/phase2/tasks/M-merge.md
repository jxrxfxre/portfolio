# M — 병합·점검

작업 폴더: 메인 (`main`)

1. `feat/p2-ui` 병합
2. `docs/handoff/N*.md` 요청 처리
3. 완료 기준 점검
   - [ ] 아무것도 입력하지 않아도 첫 화면에 HELLO WORLD + 루트 `ls` 목록이 보임. 새 탭 첫 방문 / 재방문 / 건너뛰기 모두, 중복 출력 없음
   - [ ] 인트로 `ls` 자동 타이핑 중에 바로가기를 눌러도 무시되고 `ls` 가 정상 출력됨
   - [ ] 디렉터리·바로가기를 클릭하면 실행되고, ↑ 로 히스토리에서 불러올 수 있음
   - [ ] 375px 에서 키보드 없이 4개 프로젝트 문서 모두 도달 (`projects/` → 문서 → `cd ..` → 다음)
   - [ ] 버튼을 탭해도 가상 키보드가 뜨지 않음 (가능하면 실제 폰, 안 되면 개발자도구 터치 에뮬레이션)
   - [ ] 토스트가 바로가기 바를 가리지 않음
   - [ ] 기존 동작 유지: help, ls, cd(상대·절대·..), pwd, clear, history, whoami, Tab 자동완성, `cat` not found, 출력 보관 한도 15 + 알림, 딥링크
   - [ ] 배포 빌드에 `TODO(user)` 문자열 없음
4. `npm run typecheck && npm run test && npm run build`, 커밋 후 worktree 정리 (`git worktree remove ../pf2-ui`)
