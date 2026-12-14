# M — 병합·점검

작업 폴더: 메인 (`main`)

1. `feat/p2-engine`, `feat/p2-terminal`, `feat/p2-intro`, `feat/p2-quickbar` 병합 (순서 무관)
2. `docs/handoff/N*.md` 요청 처리
3. 완료 기준 점검 (인계 문서 기준)
   - [ ] 아무것도 입력하지 않아도 첫 화면에 프로필·프로젝트 요약(neofetch)이 보임. 새 탭 첫 방문 / 재방문 둘 다
   - [ ] `help` 출력 정상, 명령 이름이 버튼
   - [ ] 출력 속 명령·디렉터리·바로가기를 클릭하면 실행되고, ↑ 로 히스토리에서 불러올 수 있음
   - [ ] 375px 에서 키보드 없이 4개 프로젝트 문서 모두 도달 (neofetch 프로젝트 이름 → 문서 → `cd ..` → 다음)
   - [ ] 버튼을 탭해도 가상 키보드가 뜨지 않음 (가능하면 실제 폰에서, 안 되면 개발자도구 터치 에뮬레이션)
   - [ ] 기존 동작 유지: ls, cd(상대·절대·..), pwd, clear, history, whoami, Tab 자동완성, `cat` not found, 출력 보관 한도 15 + 알림, 딥링크
   - [ ] 배포 빌드에 `TODO(user)` 문자열 없음 (neofetch 포함)
4. `npm run typecheck && npm run test && npm run build`, 커밋 후 worktree 정리 (`git worktree remove ../pf2-*`)
