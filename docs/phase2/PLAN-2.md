# PLAN-2 — 첫 화면 요약(neofetch) + 클릭 가능한 명령어

기존 `docs/PLAN.md` 위에 덧붙이는 변경. 충돌하면 이 문서가 우선.

## 1. 해결할 문제
- 심사자가 명령어를 모르면 바로 이탈한다
- 모바일에서는 키보드로 입력하기 불편하다

## 2. 동작 명세

### 2-1. 인트로 (PLAN §1-1 대체)
1. `HELLO WORLD` 를 한 글자씩 타이핑한다 (글자당 약 60ms). 줄 끝에서 커서가 깜빡인다.
2. **약 1초** 대기한다.
3. 줄을 바꿔 프롬프트에 `neofetch` 를 자동 타이핑하고 실행한다 → §2-2 출력.
4. 입력을 활성화한다.
- 건너뛰기, reduced-motion, 첫 방문 판정은 기존 규칙 그대로. 건너뛴 결과 = HELLO WORLD + neofetch 출력.
- 재방문이면 애니메이션 없이 결과 상태로 시작한다. **어느 경우든 첫 화면에 neofetch 출력이 있어야 한다.**

### 2-2. `neofetch` 명령
직접 입력해도 인트로와 같은 출력. rich 블록 하나 (`variant: 'neofetch'`).
```
 [아트]   jxrxfxre@portfolio
          ──────────────────
          name      <root.name>
          about     <root.summary>
          stack     Flutter · JPA · Spring · Python · C · Linux     ← root.stack
          projects  [youtube-summary-api]  <summary> · <role>        ← projects 자식 전부, order 순
                    [book-rental-server]   <summary> · <role>
                    [mesh-letato-frontend] <summary> · <role>
                    [kirothon-035]         <summary> · <role>
          github    <root.github 링크>
          email     <root.email mailto 링크>

          help를 입력하거나 아래 명령어를 클릭하세요: [help] [ls projects]
```
- `[이름]` = 클릭 가능한 명령 세그먼트. 프로젝트 이름 클릭 → `cd ~/projects/<이름>`
- 프로젝트의 summary·role 은 각 `content/projects/<이름>/index.md` frontmatter 값을 그대로 쓴다 (새로 쓰지 않음).
- 아트(`art`): 아래 고정 문자열
```
  ┌──────────┐
  │  >_      │
  │          │
  └──────────┘
```
- 값에 `TODO(user)` 가 있으면: 배포 빌드에서는 그 줄을 숨기고, 개발 모드에서는 `.todo` 배지로 표시한다 (문서의 TODO 규칙과 동일).

### 2-3. `help` 명령 (PLAN §1-3 의 고정 문구 대체)
rich 블록 (`variant: 'help'`). 명령 이름은 모두 클릭 가능.
```
available commands:
  [neofetch]        profile summary
  [ls]              list directories
  [cd projects]     open a directory   (cd <dir>, cd .., cd ~)
  [pwd]             print current directory
  [history]         show command history
  [whoami]          who am I
  [clear]           clear the screen
tip: click any [command] or directory to run it.
```
- 명령 목록은 단일 데이터(`src/core/commands.ts` 의 `COMMANDS`)에서 만든다. help 출력, Tab 자동완성, 명령 분기가 모두 이 데이터를 참조한다.

### 2-4. 클릭 = 입력 (공통 규칙)
- 출력 속 명령 세그먼트, 디렉터리 항목, 바로가기 버튼은 모두 `TerminalApi.run(command)` 하나로 실행한다. 키보드 Enter 도 같은 함수를 쓴다.
- 클릭으로 실행한 명령도 `shell.history()` 에 남고, ↑ 로 불러올 수 있다.
- 실행 중(인트로 포함, `setInputEnabled(false)` 상태)에는 클릭을 무시한다.

### 2-5. 바로가기 바 (항상 고정)
- `.term-window` 하단, 입력 줄 아래에 고정. 출력이 스크롤돼도 항상 보인다.
- 버튼: `neofetch` `help` `ls projects` `cd ..`
- 폭이 부족하면 가로 스크롤 (줄바꿈하지 않음).

### 2-6. 모바일
- 클릭 가능한 모든 요소(명령 세그먼트, 디렉터리 항목, 바로가기 버튼)는 터치 기기(`@media (pointer: coarse)`)에서 **최소 높이 44px**. 기존 40px 규칙을 대체한다.
- 버튼을 눌렀을 때 가상 키보드가 뜨지 않게 한다.
  - 버튼은 `pointerdown` 에서 `preventDefault()` 를 호출해 포커스를 가져가지 않는다.
  - `run()` 은 입력창에 포커스를 주지 않는다. 입력창 포커스는 버튼·링크가 아닌 빈 영역을 탭했을 때만.
- 375px 폭에서 키보드 없이 모든 프로젝트 문서에 도달할 수 있어야 한다: neofetch 의 프로젝트 이름 → 문서, 바로가기 `cd ..`·`ls projects` 로 이동.

## 3. 계약 변경 (P0 가 적용, 이후 잠금)

### 3-1. `src/types.ts`
```ts
// 추가
export type Segment =
  | { t: 'text'; text: string; tone?: 'normal' | 'muted' | 'error' | 'accent' | 'dir' }
  | { t: 'cmd'; command: string; label?: string }   // 클릭 → run(command). label 없으면 command 표시
  | { t: 'link'; href: string; label: string };     // 외부 링크, 새 탭

export interface RichBlock {
  kind: 'rich';
  variant?: 'neofetch' | 'help';
  art?: string;          // 좌측 고정폭 아트
  lines: Segment[][];    // 한 줄 = 세그먼트 배열. 빈 배열 = 빈 줄
}

// 변경: OutputBlock 유니온에 RichBlock 추가
export type OutputBlock = /* 기존 4종 */ | RichBlock;

// 변경: DocMeta 에 프로필 필드 추가 (루트 content/index.md 에서만 사용)
name?: string;
email?: string;
github?: string;
```
`TerminalApi`, `Shell` 시그니처는 바꾸지 않는다.

### 3-2. DOM 클래스 (PLAN §5-2 에 추가)
```
.term-window[data-busy="true|false"]      ← setInputEnabled 상태 (N2 가 갱신)
  .term-body …
    .blk.blk-rich[.blk-rich--neofetch|.blk-rich--help]
      pre.rich-art                         ← art 가 있을 때만
      .rich-lines > .rich-line > 세그먼트들
        span.seg.seg-text[.tone-*]
        button.seg.seg-cmd[data-command]
        a.seg.seg-link[target=_blank]
        .todo                              ← dev 모드 TODO 표시
  .term-quickbar > button.qb-btn[data-command] × 4
```
정적 견본: `preview/rich.html` (P0 작성)

### 3-3. 루트 콘텐츠 `content/index.md` frontmatter
```yaml
name: TODO(user): 이름
summary: TODO(user): 한 줄 소개
stack: [Flutter, JPA, Spring, Python, C, Linux]
github: https://github.com/jxrxfxre
email: TODO(user)
```
- 기존 필드(title, order, type)는 유지하고 위 필드만 추가·병합한다. 이미 사용자가 채운 값은 덮어쓰지 않는다.

## 4. 세션과 소유권
| ID | 브랜치 / 폴더 | 소유 파일 |
|---|---|---|
| P0 | main | `src/types.ts`, `src/main.ts`, `content/index.md`, mock·fixture, `src/ui/quickbar.ts` 스텁, `src/styles/{neofetch,quickbar}.css` 빈 파일, `preview/rich.html`, 이 문서들 |
| N1 engine | `feat/p2-engine` / `../pf2-engine` | `src/core/shell.ts`, `src/core/commands.ts`(신규), `src/core/neofetch.ts`(신규), `src/core/*.test.ts` |
| N2 terminal | `feat/p2-terminal` / `../pf2-terminal` | `src/ui/terminal.ts`, `src/ui/blocks.ts`, `src/styles/terminal.css`, 각 테스트 |
| N3 intro·style | `feat/p2-intro` / `../pf2-intro` | `src/ui/intro.ts`, `src/styles/neofetch.css`, `intro.test.ts` |
| N4 quickbar | `feat/p2-quickbar` / `../pf2-quickbar` | `src/ui/quickbar.ts`, `src/styles/quickbar.css`, `quickbar.test.ts` |
| M 병합 | main | 병합, 남은 버그, 점검 |

파일이 겹치지 않으므로 병합 충돌은 원칙적으로 없다.
