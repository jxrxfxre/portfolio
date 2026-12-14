# B — core-shell: 경로 해석 + 명령 실행

소유: `src/core/path.ts`, `src/core/shell.ts`, 각 테스트
입력 트리는 `src/core/__fixtures__/tree.ts` 를 쓴다 (A 를 기다리지 않음).

1. `path.ts`: `resolvePath`, `displayPath`, `findNode` (시그니처는 스텁 그대로)
2. `shell.ts`: `createShell(root)` 가 PLAN §1-3 표의 명령만 구현한다.
   - `cd` → `[doc 블록, (자식이 있으면) list 블록]`, 이동 성공 시 `cwd` 갱신
   - `ls` list 항목: `{ name, path, summary: meta.summary }`
   - `clear` → `{ blocks: [], clear: true }`
   - `whoami` → 루트 `meta.summary` (없거나 TODO 면 `jxrxfxre`)
   - `help` → PLAN §1-3 의 고정 문구를 text 블록 하나(tone muted)로
   - `cat` 을 포함해 표에 없는 명령 → `command not found: <cmd> — type 'help'`
   - 빈 입력 → 빈 결과. 입력 앞뒤 공백 무시, 인자 여러 개면 첫 인자만 사용
   - `history()`: 빈 줄을 제외한 입력 이력
   - `complete(partial)`: 첫 토큰이면 명령 이름, 아니면 cwd 기준 하위 디렉터리 이름 (`proj` → `projects/`)
3. 테스트: 경로 경계(`..` 루트 초과, `~/`, 끝 `/`, `./a`), 명령별 결과, 오류 문구, 자동완성.

완료: `npm run typecheck && npm run test` 통과
