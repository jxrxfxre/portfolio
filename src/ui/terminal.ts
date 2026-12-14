// 소유: C (ui-terminal)
import type { DocRenderer, OutputBlock, Shell, TerminalApi } from '../types';
import { PROMPT_USER, displayCwd, entryCommand, promptParts, renderBlock, type BlockContext } from './blocks';

/** PLAN §1-2-1: 출력은 최근 N 개 명령까지만 보관 */
export const SCROLLBACK_LIMIT = 15;
export const SCROLLBACK_NOTICE = `출력은 최근 ${SCROLLBACK_LIMIT}개 명령까지만 보관됩니다. 오래된 명령부터 지워집니다.`;
const TOAST_MS = 4000;
const LINE_DELAY_MS = 60;
const COMMAND_DELAY_MS = 80;
/** 맨 아래로 간주하는 여유 (px) */
const BOTTOM_SLACK_PX = 40;

/** 페이지당 한 번만 알림. 새로 열면 초기화 (sessionStorage 쓰지 않음) */
let noticeShown = false;

/** 테스트용: 알림 플래그 초기화 */
export function resetScrollbackNotice(): void {
  noticeShown = false;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

interface Typing {
  /** 다른 출력이 끼어들면 호출: 남은 타이핑을 정리하고 루프를 멈춘다 */
  interrupt(): void;
  cancelled: boolean;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}

export function createTerminal(
  mount: HTMLElement,
  shell: Shell,
  docs: DocRenderer,
  opts: { dev: boolean },
): TerminalApi {
  // ── DOM (PLAN §5-2) ─────────────────────────────────────
  const root = el('div', 'term-window');
  const titlebar = el('div', 'term-titlebar');
  const dots = el('span', 'term-dots');
  dots.append(el('span', ''), el('span', ''), el('span', ''));
  const title = el('span', 'term-title');
  titlebar.append(dots, title);

  const body = el('div', 'term-body');
  const output = el('div', 'term-output');
  output.setAttribute('aria-live', 'polite');

  const inputline = el('div', 'term-inputline');
  let promptSpans: HTMLSpanElement[] = [];
  const mirror = el('span', 'input-mirror');
  const cursor = el('span', 'cursor');
  cursor.setAttribute('aria-hidden', 'true');
  const input = el('input', 'term-input');
  input.type = 'text';
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('autocapitalize', 'off');
  input.setAttribute('autocorrect', 'off');
  input.spellcheck = false;
  input.setAttribute('aria-label', 'command input');
  input.setAttribute('enterkeyhint', 'go');
  inputline.append(mirror, cursor, input);

  body.append(output, inputline);
  root.append(titlebar, body);
  mount.appendChild(root);

  // ── 상태 ────────────────────────────────────────────────
  let groups: Node[][] = [];
  let inputEnabled = true;
  let typing: Typing | null = null;
  let lineCursor: HTMLElement | null = null;
  let histPos: number | null = null;
  let draft = '';
  let toastEl: HTMLElement | null = null;

  const ctx: BlockContext = {
    docs,
    dev: opts.dev,
    onEntryClick: (entry) => {
      if (busy()) return; // PLAN-2 §2-2: 실행 중 클릭 무시
      run(entryCommand(entry, shell.cwd));
    },
  };

  /** PLAN-2 §2-2: busy = 입력 꺼짐 또는 타이핑 중. .term-window[data-busy] 로 항상 반영 */
  function busy(): boolean {
    return !inputEnabled || typing !== null;
  }

  function syncBusy(): void {
    root.dataset.busy = String(busy());
  }

  function setTyping(job: Typing | null): void {
    typing = job;
    syncBusy();
  }

  function refreshPrompt(): void {
    for (const s of promptSpans) s.remove();
    promptSpans = promptParts(shell.cwd);
    mirror.before(...promptSpans);
    title.textContent = `${PROMPT_USER}: ${displayCwd(shell.cwd)}`;
  }

  function setMirror(value: string): void {
    input.value = value;
    mirror.textContent = value;
  }

  function scrollToBottom(): void {
    body.scrollTop = body.scrollHeight;
  }

  function isAtBottom(): boolean {
    return body.scrollHeight - body.scrollTop - body.clientHeight <= BOTTOM_SLACK_PX;
  }

  function detachLineCursor(): void {
    lineCursor?.remove();
    lineCursor = null;
  }

  function interruptTyping(): void {
    if (typing) {
      typing.interrupt();
      setTyping(null);
    }
  }

  /** 새 출력 직전 공통 처리: 진행 중 타이핑 정리, 줄 끝 커서 제거 */
  function beforeOutput(): void {
    interruptTyping();
    detachLineCursor();
  }

  // ── 출력 보관 (PLAN §1-2-1) ─────────────────────────────
  function pushGroup(nodes: Node[]): void {
    const wasAtBottom = isAtBottom();
    for (const n of nodes) output.appendChild(n);
    groups.push(nodes);
    while (groups.length > SCROLLBACK_LIMIT) {
      const old = groups.shift()!;
      const removed = measureGroup(old, groups[0]);
      for (const n of old) (n as ChildNode).remove();
      if (!wasAtBottom) body.scrollTop = Math.max(0, body.scrollTop - removed);
      notifyOnce();
    }
  }

  /** 제거될 묶음의 높이: 다음 묶음 시작 위치 차이 (margin 포함), 없으면 offsetHeight 합 */
  function measureGroup(old: Node[], next: Node[] | undefined): number {
    const first = old.find((n): n is HTMLElement => n instanceof HTMLElement);
    const nextFirst = next?.find((n): n is HTMLElement => n instanceof HTMLElement);
    if (first && nextFirst) {
      const diff = nextFirst.offsetTop - first.offsetTop;
      if (diff > 0) return diff;
    }
    return old.reduce((h, n) => h + (n instanceof HTMLElement ? n.offsetHeight : 0), 0);
  }

  function notifyOnce(): void {
    if (noticeShown) return;
    noticeShown = true;
    showToast(SCROLLBACK_NOTICE);
  }

  function showToast(message: string): void {
    toastEl?.remove();
    const toast = el('div', 'term-toast');
    toast.setAttribute('role', 'status');
    const msg = el('span', 'toast-msg');
    msg.textContent = message;
    const close = el('button', 'toast-close');
    close.type = 'button';
    close.setAttribute('aria-label', '닫기');
    close.textContent = '×';
    const dismiss = () => {
      clearTimeout(timer);
      toast.remove();
      if (toastEl === toast) toastEl = null;
    };
    close.addEventListener('click', (e) => {
      e.stopPropagation();
      dismiss();
    });
    toast.append(msg, close);
    root.appendChild(toast);
    toastEl = toast;
    const timer = setTimeout(dismiss, TOAST_MS);
  }

  function clearOutput(): void {
    output.replaceChildren();
    groups = [];
  }

  function updateHash(): void {
    const cwd = shell.cwd;
    const url = cwd === '/' ? location.pathname + location.search : `${location.pathname}${location.search}#${encodeURI(cwd)}`;
    try {
      history.replaceState(history.state, '', url);
    } catch {
      location.hash = cwd === '/' ? '' : cwd;
    }
  }

  // ── 실행 ────────────────────────────────────────────────
  function run(command: string): void {
    beforeOutput();
    const cwdBefore = shell.cwd;
    const result = shell.exec(command);
    if (result.clear) {
      clearOutput();
    } else {
      const blocks: OutputBlock[] = [{ kind: 'prompt', cwd: cwdBefore, command }, ...result.blocks];
      pushGroup(blocks.map((b) => renderBlock(b, ctx)));
    }
    histPos = null;
    draft = '';
    refreshPrompt();
    if (command.trim().split(/\s+/)[0] === 'cd') updateHash();
    scrollToBottom();
  }

  async function typeCommand(command: string, charDelayMs = COMMAND_DELAY_MS): Promise<void> {
    beforeOutput();
    const job: Typing = {
      cancelled: false,
      // 끼어든 출력이 있으면 이 명령은 실행하지 않는다 (중복 출력 방지)
      interrupt() {
        job.cancelled = true;
        setMirror('');
      },
    };
    setTyping(job);
    setMirror('');
    for (const ch of command) {
      if (job.cancelled) return;
      mirror.textContent += ch;
      await sleep(charDelayMs);
    }
    if (job.cancelled) return;
    setTyping(null);
    setMirror('');
    run(command);
  }

  async function typeLine(text: string, charDelayMs = LINE_DELAY_MS): Promise<void> {
    beforeOutput();
    const line = renderBlock({ kind: 'text', text: '', tone: 'accent' }, ctx);
    const textNode = document.createTextNode('');
    line.appendChild(textNode);
    if (!inputEnabled) {
      lineCursor = el('span', 'cursor');
      lineCursor.setAttribute('aria-hidden', 'true');
      line.appendChild(lineCursor);
    }
    pushGroup([line]);
    scrollToBottom();

    // 지연 0 이하면 타이머 없이 동기로 바로 출력 (인트로 즉시 결과용)
    if (charDelayMs <= 0) {
      textNode.data = text;
      return;
    }

    const job: Typing = {
      cancelled: false,
      // 끼어든 출력이 있으면 남은 글자를 한 번에 채운다
      interrupt() {
        job.cancelled = true;
        textNode.data = text;
      },
    };
    setTyping(job);
    for (const ch of text) {
      if (job.cancelled) return;
      textNode.data += ch;
      await sleep(charDelayMs);
    }
    if (typing === job) setTyping(null);
  }

  function setInputEnabled(enabled: boolean): void {
    inputEnabled = enabled;
    inputline.classList.toggle('is-disabled', !enabled);
    input.readOnly = !enabled;
    syncBusy();
    if (enabled) {
      detachLineCursor();
      // PLAN-2 §2-5: 터치 기기에서는 자동 포커스로 가상 키보드를 띄우지 않는다
      if (!typing && !isCoarsePointer()) focusInput();
    }
  }

  function isCoarsePointer(): boolean {
    try {
      return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    } catch {
      return false;
    }
  }

  function focusInput(): void {
    try {
      input.focus({ preventScroll: true });
    } catch {
      input.focus();
    }
  }

  // ── 입력 ────────────────────────────────────────────────

  input.addEventListener('input', () => {
    if (busy()) {
      input.value = mirror.textContent ?? '';
      return;
    }
    mirror.textContent = input.value;
  });

  input.addEventListener('keydown', (e) => {
    if (e.isComposing || e.keyCode === 229) return; // 한글 IME 조합 중
    if (busy()) {
      if (e.key === 'Enter' || e.key === 'Tab' || e.key.startsWith('Arrow')) e.preventDefault();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const value = input.value;
      setMirror('');
      run(value);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      navigateHistory(e.key === 'ArrowUp' ? -1 : 1);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      complete();
    } else if ((e.key === 'l' || e.key === 'L') && e.ctrlKey) {
      e.preventDefault();
      beforeOutput();
      clearOutput();
    } else if (e.key === 'ArrowLeft' || e.key === 'Home') {
      // 커서는 항상 줄 끝 (mirror 에 caret 위치를 그리지 않음)
      e.preventDefault();
    }
  });

  function navigateHistory(dir: -1 | 1): void {
    const hist = shell.history();
    if (hist.length === 0) return;
    if (histPos === null) {
      if (dir === 1) return;
      draft = input.value;
      histPos = hist.length;
    }
    const next = histPos + dir;
    if (next < 0) return;
    if (next >= hist.length) {
      histPos = null;
      setMirror(draft);
      return;
    }
    histPos = next;
    setMirror(hist[next]!);
  }

  function complete(): void {
    const value = input.value;
    const candidates = shell.complete(value);
    if (candidates.length === 0) return;
    if (candidates.length === 1) {
      setMirror(applyCompletion(value, candidates[0]!));
      return;
    }
    beforeOutput();
    const block = renderBlock({ kind: 'text', text: candidates.join('  '), tone: 'muted' }, ctx);
    pushGroup([block]);
    scrollToBottom();
  }

  // ── 포커스 (모바일 탭 포함) ─────────────────────────────
  root.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    if (target?.closest('button, a')) return;
    const sel = window.getSelection?.();
    if (sel && !sel.isCollapsed && sel.toString()) return;
    focusInput();
  });

  refreshPrompt();
  syncBusy();

  return {
    root,
    run,
    typeCommand,
    typeLine,
    setInputEnabled,
  };
}

/** 후보 하나로 마지막 토큰을 바꾼다. 후보가 줄 전체(입력으로 시작)면 그대로 쓴다 */
export function applyCompletion(value: string, candidate: string): string {
  if (value && candidate.startsWith(value) && /\s/.test(value)) return candidate;
  const cut = value.search(/\S*$/);
  const head = value.slice(0, cut);
  const token = value.slice(cut);
  if (head.trim() === '' && candidate.startsWith(token)) return candidate + ' '; // 명령 이름
  if (candidate.startsWith(token)) return head + candidate;
  // 'projects/al' + 'alpha/' → 'projects/alpha/'
  const slash = token.lastIndexOf('/');
  const base = slash >= 0 ? token.slice(0, slash + 1) : '';
  return head + base + candidate;
}
