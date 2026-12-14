# PLAN-2 — 첫 화면 자동 ls + 바로가기 바

기존 `docs/PLAN.md` 위에 덧붙이는 변경. 충돌하면 이 문서가 우선.
(초안의 neofetch·클릭형 help 는 범위에서 뺐다. 필요하면 나중에 rich 블록 계약과 함께 다시 추가한다.)

## 1. 해결할 문제
- 심사자가 명령어를 모르면 바로 이탈한다 → 첫 화면에 클릭 가능한 `ls` 목록을 띄운다
- 모바일에서는 키보드로 입력하기 불편하다 → 항상 보이는 바로가기 버튼

## 2. 동작 명세

### 2-1. 인트로 (PLAN §1-1 대체)
1. 입력을 끄고 `HELLO WORLD` 를 한 글자씩 타이핑한다 (글자당 약 60ms). 줄 끝에서 커서가 깜빡인다.
2. **약 1초** 대기한다.
3. 입력을 켜고, 프롬프트에 `ls` 를 자동 타이핑한 뒤 실행한다 → 루트 목록 (about/ skills/ projects/ experience/ contact/).
- 건너뛰기, reduced-motion, 첫 방문 판정은 기존 규칙 그대로. 건너뛴 결과 = HELLO WORLD + `ls` 출력.
- 재방문이면 애니메이션 없이 결과 상태로 시작한다. **어느 경우든 첫 화면에 `ls` 목록이 있어야 한다.**
- `help` 명령과 문구는 PLAN §1-3 그대로 둔다.

### 2-2. 바쁨 상태 (busy)
- busy = 입력이 꺼져 있음(`setInputEnabled(false)`) **또는** `typeLine`/`typeCommand` 가 타이핑 중.
- 터미널은 이 상태를 `.term-window[data-busy="true|false"]` 로 항상 반영한다.
- busy 중에는 디렉터리 항목·바로가기 클릭을 무시한다.
  (이유: 인트로의 `ls` 자동 타이핑 중에 다른 `run` 이 끼어들면 `typeCommand` 가 취소되어 첫 화면에 `ls` 가 안 나온다.)

### 2-3. 클릭 = 입력 (공통 규칙)
- 디렉터리 항목, 바로가기 버튼은 모두 `TerminalApi.run(command)` 로 실행한다. 키보드 Enter 도 같은 함수다 (현재 구현이 이미 그렇다).
- 클릭으로 실행한 명령도 `shell.history()` 에 남고 ↑ 로 불러올 수 있다 (현재 구현이 이미 그렇다).

### 2-4. 바로가기 바 (항상 고정)
- `.term-window` 의 마지막 자식, 입력 줄(`.term-body`) 아래에 고정. 출력이 스크롤돼도 항상 보인다.
- 버튼: `cd ~` `ls projects` `cd ..` `help`
- 폭이 부족하면 가로 스크롤 (줄바꿈하지 않음).
- 토스트(`.term-toast`)는 바로가기 바를 가리지 않게 바 위에 뜬다.

### 2-5. 모바일
- 클릭 가능한 요소(디렉터리 항목, 바로가기 버튼)는 `@media (pointer: coarse)` 에서 **최소 높이 44px**. 기존 40px 규칙을 대체한다.
- 버튼을 눌렀을 때 가상 키보드가 뜨지 않게 한다.
  - 버튼은 `pointerdown` 에서 `preventDefault()` 를 호출해 포커스를 가져가지 않는다.
  - `run()` 은 입력창에 포커스를 주지 않는다.
  - `setInputEnabled(true)` 는 `(pointer: coarse)` 에서 입력창에 포커스를 주지 않는다.
  - 입력창 포커스는 버튼·링크가 아닌 빈 영역을 탭했을 때만.
- 375px 폭에서 키보드 없이 모든 프로젝트 문서에 도달할 수 있어야 한다: 첫 화면 `projects/` → 프로젝트 → 바로가기 `cd ..` → 다음 프로젝트.

## 3. 계약 변경 (P0 가 적용)
- `src/types.ts`: **변경 없음.** `TerminalApi`, `Shell`, `OutputBlock` 그대로.
- DOM 클래스 (PLAN §5-2 에 추가)
```
.term-window[data-busy="true|false"]       ← N 이 갱신 (§2-2)
  .term-titlebar …
  .term-body …
  nav.term-quickbar[aria-label="quick commands"] > button.qb-btn[data-command] × 4
```
- `src/main.ts`: `quickbar.css` import, 터미널 생성 뒤 `mountQuickbar(term.root, term)` 호출 (`term.root` = `.term-window`)
- 정적 견본: `preview/terminal.html` 에 `.term-quickbar` 와 `quickbar.css` 링크 추가

## 4. 세션과 소유권
| ID | 브랜치 / 폴더 | 소유 파일 |
|---|---|---|
| P0 | main | `src/main.ts`, `src/ui/quickbar.ts` 스텁, `src/styles/quickbar.css` 빈 파일, `preview/terminal.html`, `scripts/setup-phase2.sh`, 이 문서들 |
| N ui | `feat/p2-ui` / `../pf2-ui` | `src/ui/terminal.ts`, `src/ui/blocks.ts`, `src/ui/intro.ts`, `src/ui/quickbar.ts`, `src/styles/terminal.css`, `src/styles/quickbar.css`, 각 `*.test.ts` |
| M 병합 | main | 병합, 남은 버그, 점검 |

변경이 작고 서로 맞물려 있어(busy·포커스·토스트 위치) 작업 세션은 하나로 둔다.

> 실제 진행: 사용자 요청으로 P0·N·M 을 `main` 한 세션에서 한 번에 처리했다 (작업 폴더·`setup-phase2.sh` 미사용). 남은 수동 점검은 `docs/handoff/P0.md`.
