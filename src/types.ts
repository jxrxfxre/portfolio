// [LOCKED] 모듈 간 계약. 수정은 S5 만. 변경이 필요하면 docs/handoff/<세션ID>.md 에 요청.

export type DocType = 'about' | 'skills' | 'list' | 'project' | 'experience' | 'contact';

export interface DocMeta {
  title: string;
  order: number;
  type: DocType;
  summary?: string;
  // project 전용
  period?: string;
  team?: string;
  role?: string;
  repo?: string;
  demo?: string;
  stack?: string[];
  [key: string]: unknown;
}

/** content/ 의 디렉터리 하나. 모든 노드는 디렉터리다. */
export interface VNode {
  name: string; // 'book-rental-server' (루트는 '')
  path: string; // '/projects/book-rental-server' (루트는 '/', 화면에는 '~')
  meta: DocMeta;
  body: string; // frontmatter 를 뺀 마크다운 원문
  children: VNode[]; // meta.order 오름차순, 같으면 name 순
}

export interface ListEntry {
  name: string;
  path: string;
  summary?: string;
}

export type OutputBlock =
  | { kind: 'prompt'; cwd: string; command: string }
  | { kind: 'text'; text: string; tone?: 'normal' | 'muted' | 'error' | 'accent' }
  | { kind: 'list'; entries: ListEntry[] }
  | { kind: 'doc'; node: VNode };

export interface CommandResult {
  blocks: OutputBlock[]; // prompt 블록은 포함하지 않는다 (터미널 UI 가 붙인다)
  clear?: boolean;
}

export interface Shell {
  readonly cwd: string; // 절대 경로 ('/' = ~)
  exec(input: string): CommandResult;
  complete(partial: string): string[];
  history(): string[];
}

export interface DocRenderer {
  render(node: VNode, opts: { dev: boolean }): HTMLElement;
}

/** 템플릿은 TODO 처리가 끝난 본문(body)을 받아 type 별 레이아웃으로 감싼다. */
export interface DocTemplateContext {
  node: VNode;
  body: HTMLElement;
  dev: boolean;
}
export type DocTemplate = (ctx: DocTemplateContext) => HTMLElement;

export interface TerminalApi {
  readonly root: HTMLElement;
  /** 입력한 것과 똑같이 실행: prompt 블록 + 결과 블록을 맨 아래에 붙이고 스크롤 */
  run(command: string): void;
  /** 입력 줄에 한 글자씩 타이핑한 뒤 run() */
  typeCommand(command: string, charDelayMs?: number): Promise<void>;
  /** 출력 영역에 텍스트 줄을 한 글자씩 출력 */
  typeLine(text: string, charDelayMs?: number): Promise<void>;
  setInputEnabled(enabled: boolean): void;
}
