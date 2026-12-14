# PLAN — 터미널형 포트폴리오 설계

## 1. 화면 동작 명세

### 1-1. 첫 화면 (인트로)
1. 화면 가운데에 터미널 창을 띄운다 (모바일: 전체 화면). 상단 바에 점 3개와 `jxrxfxre@portfolio: ~`
2. 첫 줄에 `HELLO WORLD` 를 한 글자씩 타이핑한다 (글자당 약 60ms). 입력 줄은 숨긴 상태.
3. 타이핑이 끝나면 `HELLO WORLD` 바로 뒤에서 커서가 약 **4초** 깜빡인다.
4. 줄을 바꿔 프롬프트를 표시하고 `help` 를 자동 타이핑한 뒤 실행한다 → §1-3 의 help 출력.
5. 입력을 활성화한다.
- 아무 키나 클릭으로 건너뛰면 4번 결과 상태(HELLO WORLD + help 실행 결과)로 바로 간다. `prefers-reduced-motion` 이면 애니메이션 없이 결과만.
- 첫 방문에만 재생한다 (`sessionStorage`, try/catch).

### 1-0. 확정된 화면 구조 (시안 terminal-mockup.html 에서 선택)
- 창: 데스크톱 가운데 창 (최대 960px × 85vh), 모바일 전체 화면
- 문서: 카드형 (테두리 박스, 프로젝트 메타·기술 태그 칩, 역량 카드 그리드)
- `ls`: 그리드 (항목 = 이름 + 한 줄 설명, `minmax(200px, 1fr)`)
- 프롬프트: `jxrxfxre@portfolio:<cwd>$`
- 시각 기준은 `preview/terminal.html` 견본과 시안의 색 값을 따른다.

### 1-2. 탐색 규칙
- 모든 노드는 디렉터리다 (`index.md` 본문 + 선택적 하위 디렉터리).
- `cd <경로>` 출력: ① 프롬프트 줄 ② `index.md` 렌더링 ③ 하위가 있으면 목록.
- 목록 항목 클릭 = 그 명령을 입력한 것과 같다. 이전 출력은 그대로 두고 맨 아래에 이어 붙인다.
  - 항목의 부모가 현재 경로면 `cd <이름>`, 아니면 `cd ~/<절대경로>`.
  - 스크롤을 올려 예전 목록의 항목을 눌러도 같다.
- 새 출력이 생기면 입력 줄이 보이도록 맨 아래로 스크롤한다. 사용자는 위로 스크롤해 이전 출력을 볼 수 있다.

### 1-2-1. 출력 보관 한도
- 최근 **15개** 명령의 출력만 보관한다 (명령 1개 = 프롬프트 줄 + 그 결과 블록들). 인트로의 `HELLO WORLD` 줄도 1개로 센다.
- 16번째 명령이 실행되면 가장 오래된 명령의 출력부터 위에서 제거한다.
- 제거할 때 사용자가 위로 스크롤해 보고 있었다면, 보던 내용이 튀지 않도록 `scrollTop` 을 제거된 높이만큼 보정한다.
- 처음으로 제거가 일어날 때 **한 번만** 토스트 알림을 띄운다: `출력은 최근 15개 명령까지만 보관됩니다. 오래된 명령부터 지워집니다.`
  - 터미널 창 우측 하단, 약 4초 뒤 사라짐. 닫기 버튼(×), `role="status"`
  - "한 번" 기준: 페이지를 새로 열 때마다 초기화 (sessionStorage 사용 안 함)
- `clear` 를 실행하면 보관 개수도 0 으로 초기화된다. 이미 알림을 띄웠다면 다시 띄우지 않는다.

### 1-3. 직접 입력 명령
| 명령 | 동작 |
|---|---|
| `help` | 아래 고정 문구 출력 (muted) |
| `ls [path]` | 하위 디렉터리 목록 (`name/`, 클릭 가능) |
| `cd [path]` | 이동 후 본문 + 목록. 인자 없으면 `~`. `..` `~` 절대·상대 경로 |
| `pwd` | 현재 경로 |
| `clear` | 출력 비우기 |
| `history` | 입력 이력 |
| `whoami` | 루트 `content/index.md` 의 `summary` |
- help 출력 (그대로 사용):
```
available commands:
  ls [path]   list directories
  cd [path]   open a directory
  pwd         print current directory
  history     show command history
  whoami      who am I
  clear       clear the screen
tip: type 'ls' to start, or click any item.
```
- `cat` 등 위에 없는 명령은 모두 `command not found: <cmd> — type 'help'`
- 없는 경로: `cd: no such directory: <arg>` / `ls: no such directory: <arg>`
- ↑/↓ 이력, Tab 자동완성(명령·경로), Ctrl+L = clear

### 1-4. 기타
- 딥링크: `#/projects/book-rental-server` → 인트로 뒤 자동 `cd`. `cd` 할 때마다 해시 갱신.
- 모바일: 터미널을 탭하면 숨긴 input 에 포커스. 목록 항목 터치 영역 최소 40px.
- 접근성: 항목은 `<button>`, 출력 영역 `aria-live="polite"`.
- 폰트: JetBrains Mono + 한글 D2Coding 대체 (웹폰트 CDN, base.css 에서 로드).

## 2. 디렉터리 트리
`content/` 폴더 구조 = 터미널 트리. 최상위 구분은 예시 사이트(dwvn-lee.github.io) 기준.
```
~/
├── about/
├── skills/
├── projects/
│   ├── youtube-summary-api/     개인
│   ├── book-rental-server/      개인
│   ├── mesh-letato-frontend/    해커톤 7인 · 프론트 + 기획 보조
│   └── kirothon-035/            팀 · 프론트 + 기획
├── experience/
└── contact/
```

## 3. 콘텐츠 형식
frontmatter(`title`, `order`, `type`, `summary`, project 전용 `period` `team` `role` `repo` `demo` `stack`) + 마크다운 본문.
`TODO(user)` 처리:
- 배포 빌드(`dev=false`): 숨김. 개발(`dev=true`): `.todo` 배지로 표시.
- 단위: frontmatter 값이면 그 필드, 리스트 항목이면 그 항목, `##` 섹션 본문이 TODO·주석뿐이면 섹션 전체. `title` 이 TODO 면 디렉터리 이름으로 대체.
- HTML 주석(`<!-- -->`)은 출력하지 않는다.

## 4. 파일 구조와 소유권
`[LOCKED]` 파일은 이미 작성돼 있고 S5 만 수정한다. 나머지는 표의 세션만 수정한다.

| ID | 브랜치 / 작업 폴더 | 소유 파일 |
|---|---|---|
| A core-tree | `feat/core-tree` / `../pf-core-tree` | `src/core/frontmatter.ts`, `src/core/vfs.ts`, 각 `*.test.ts` |
| B core-shell | `feat/core-shell` / `../pf-core-shell` | `src/core/path.ts`, `src/core/shell.ts`, 각 `*.test.ts` |
| C ui-terminal | `feat/ui-terminal` / `../pf-ui-terminal` | `src/ui/terminal.ts`, `src/ui/blocks.ts`, `src/styles/terminal.css`, 각 `*.test.ts` |
| D ui-theme | `feat/ui-theme` / `../pf-ui-theme` | `src/ui/intro.ts`, `src/styles/base.css`, `intro.test.ts` |
| E doc-core | `feat/doc-core` / `../pf-doc-core` | `src/doc/render.ts`, `src/doc/templates/project.ts`, `src/styles/doc.css`, 각 `*.test.ts` |
| F doc-sections | `feat/doc-sections` / `../pf-doc-sections` | `src/doc/templates/{about,skills,experience,contact,list}.ts`, `src/styles/doc-sections.css` |
| G content-personal | `feat/content-personal` / `../pf-content-personal` | `content/projects/{youtube-summary-api,book-rental-server}/**`, `docs/notes/personal.md` |
| H content-team | `feat/content-team` / `../pf-content-team` | `content/projects/{mesh-letato-frontend,kirothon-035}/**`, `docs/notes/team.md` |
| S5 통합 | `main` | `[LOCKED]` 파일, `content/skills/**`, 나머지 전부 |

`[LOCKED]`: `src/types.ts`, `src/main.ts`, `src/doc/templates/index.ts`, `src/doc/templates/_wrap.ts`, `src/core/__fixtures__/tree.ts`, `src/ui/__mock__/shell.mock.ts`, `src/preview/**`, `preview/**`, `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts`, `.github/**`, `scripts/**`

세션끼리 소유 파일이 겹치지 않으므로 병합 충돌이 원칙적으로 없다.

## 5. 계약
### 5-1. 타입: `src/types.ts` (작성 완료, 잠금)
핵심: `VNode`, `OutputBlock`, `Shell`, `DocRenderer`, `DocTemplate`, `TerminalApi`.

### 5-2. DOM 클래스 (C 가 생성, D·E·F 가 스타일링)
정적 견본: `preview/terminal.html`. C 는 이 구조와 클래스 이름을 그대로 만든다.
```
.term-window
  .term-titlebar > .term-dots(span×3) + .term-title
  .term-body                       ← 스크롤 컨테이너
    .term-output[aria-live]
      .blk.blk-prompt > .prompt-user .prompt-sep .prompt-cwd .prompt-sym .prompt-cmd
      .blk.blk-text[.tone-muted|.tone-error|.tone-accent]
      .blk.blk-list > button.entry > .entry-name + .entry-summary
      .blk.blk-doc > article.doc.doc--<type> > .doc-body …
    .term-inputline > 프롬프트 span 들 + .input-mirror + .cursor + input.term-input(시각적으로 숨김)
  .term-toast[role=status] > .toast-msg + button.toast-close   ← .term-window 기준 absolute, C 가 생성·스타일링
.todo                              ← TODO 배지 (dev 모드)
```
### 5-3. CSS 변수 (D 가 `base.css` 에 정의, C·E·F 는 사용만)
`--bg --fg --muted --accent --dir --error --warn --border --font-mono --radius`
D 가 끝나기 전에는 각자 `var(--fg, #ddd)` 처럼 대체값을 붙여서 쓴다.

### 5-4. 단독 확인 수단
- 앱 전체: `npm run dev` → `/portfolio/`. 엔진이 없으면 자동으로 mock shell 사용 (C 용).
- 터미널 테마: `/portfolio/preview/terminal.html` 정적 견본 (D 용).
- 문서 렌더: `/portfolio/preview/doc.html` 실제 content 전부를 렌더링, `?mode=prod` 로 TODO 숨김 확인 (E·F 용).
- 로직: vitest + `src/core/__fixtures__/tree.ts` (A·B·D 용).

## 6. 병합
모든 세션 완료 후 S5 가 `main` 에 순서 무관하게 병합한다 (파일이 겹치지 않음). 계약 해석 차이로 생긴 버그는 S5 가 고친다.
범위 밖 요청은 `docs/handoff/<ID>.md` 에 쓴다.
