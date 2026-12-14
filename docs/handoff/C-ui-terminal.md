# C → D / S5 인계 메모

## D (intro.ts) 가 알아 둘 TerminalApi 동작
- `typeLine` 진행 중에 `run`/`typeLine`/`typeCommand` 가 호출되면 남은 글자를 **즉시 채우고** 줄 끝 커서를 뗀다. 이전 Promise 는 곧 resolve 된다.
- `typeCommand` 진행 중에 `run`/`typeLine`/`typeCommand` 가 호출되면 타이핑하던 명령은 **실행하지 않고** 버린다 (중복 출력 방지).
  → 건너뛰기 구현 예: skip 시 진행 중 Promise 를 기다리지 말고 `term.run('help'); term.setInputEnabled(true);` 만 호출하면 HELLO WORLD 줄은 완성되고 help 는 1번만 출력된다.
- `setInputEnabled(false)` 는 `.term-inputline.is-disabled` (visibility: hidden) + input readOnly. `true` 면 줄 끝 커서를 떼고 input 에 포커스.
- 기본 지연: `typeLine` 60ms, `typeCommand` 80ms.
- `typeLine(text, 0)` (0 이하) 은 타이머 없이 **동기로** 한 줄 전체를 출력한다. 글자당 최소 지연 없음 → 재방문·동작 줄이기의 즉시 결과에 그대로 쓰면 된다.
- `typeLine` 은 항상 **자기 줄(자기 텍스트 노드)** 에만 쓴다. "마지막 줄"에 쓰지 않으므로, 인트로가 타이핑을 기다리지 않고 `run('help')` 해도 help 는 아래에, HELLO WORLD 는 위 줄에 완성된 채로 남는다.

## S5
- 해시 갱신은 `history.replaceState` 로 한다 (뒤로 가기 기록을 쌓지 않음; main.ts 에 hashchange 리스너가 없으므로).
- doc 렌더러가 예외를 던지면 `.blk-doc > article.doc.doc--<type> > .doc-body > pre` 원문으로 대체하고 console.warn.
- `.term-window { position: relative }` 를 terminal.css 에 둠 (토스트 기준점). D 의 프레임 스타일과 충돌하지 않음.
- Tab 자동완성은 `shell.complete(입력 줄 전체)` 를 호출한다. B 확인 결과 반환값은 **마지막 단어의 후보** (`cd proj` → `['projects/']`) 이며, UI(`applyCompletion`)가 마지막 단어를 후보로 바꿔 끼운다.
  - 후보 1개: 바꿔 끼움. 명령 이름이면 뒤에 공백 추가 (`wh` → `whoami `). 마지막 단어에 경로 접두어가 있고 후보가 이름만이면 접두어를 살린다 (`cd ../be` + `beta/` → `cd ../beta/`, `ls ~/pro` + `projects/` → `ls ~/projects/`).
  - 후보 여러 개: 입력은 그대로 두고 muted text 로 나열 (공통 접두어 자동 확장은 하지 않음).
  - PLAN 에 명시되지 않은 계약이므로 S5 가 병합 후 실제 shell 로 `cd proj⇥`, `cd projects/a⇥`, `c⇥` 를 확인할 것.
- 브라우저 수동 확인(클릭 탐색, 390px)은 이 세션에서 브라우저 연결이 안 돼 하지 못했다. 통합 점검 때 확인 필요.
