import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DocRenderer, Shell, TerminalApi } from '../types';
import { createMockShell } from './__mock__/shell.mock';
import { SCROLLBACK_LIMIT, SCROLLBACK_NOTICE, applyCompletion, createTerminal, resetScrollbackNotice } from './terminal';

const docs: DocRenderer = {
  render(node) {
    const a = document.createElement('article');
    a.className = `doc doc--${node.meta.type}`;
    a.textContent = node.meta.title;
    return a;
  },
};

let mount: HTMLElement;
let shell: Shell;
let term: TerminalApi;

const $ = (sel: string) => term.root.querySelector(sel) as HTMLElement;
const $$ = (sel: string) => [...term.root.querySelectorAll<HTMLElement>(sel)];
const input = () => $('.term-input') as HTMLInputElement;
const commands = () => $$('.blk-prompt .prompt-cmd').map((e) => e.textContent);
const key = (k: string, init: KeyboardEventInit = {}) =>
  input().dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
const type = (v: string) => {
  input().value = v;
  input().dispatchEvent(new Event('input', { bubbles: true }));
};

beforeEach(() => {
  resetScrollbackNotice();
  history.replaceState(null, '', '/portfolio/');
  mount = document.createElement('div');
  document.body.appendChild(mount);
  shell = createMockShell();
  term = createTerminal(mount, shell, docs, { dev: true });
});
afterEach(() => {
  mount.remove();
  vi.useRealTimers();
});

describe('DOM 구조 (PLAN §5-2)', () => {
  it('창·타이틀·출력·입력 줄', () => {
    expect(term.root.className).toBe('term-window');
    expect($$('.term-titlebar > .term-dots > span')).toHaveLength(3);
    expect($('.term-title').textContent).toBe('jxrxfxre@portfolio: ~');
    expect($('.term-body > .term-output').getAttribute('aria-live')).toBe('polite');
    const line = $('.term-body > .term-inputline');
    expect([...line.children].map((c) => c.className)).toEqual([
      'prompt-user', 'prompt-sep', 'prompt-cwd', 'prompt-sym', 'input-mirror', 'cursor', 'term-input',
    ]);
  });
});

describe('run', () => {
  it('prompt 블록(실행 전 cwd) + 결과', () => {
    term.run('cd projects');
    const prompt = $('.blk-prompt');
    expect(prompt.querySelector('.prompt-cwd')!.textContent).toBe('~');
    expect(prompt.querySelector('.prompt-cmd')!.textContent).toBe('cd projects');
    expect($('.blk-doc .doc--list')).not.toBeNull();
    expect($$('.blk-list .entry-name').map((e) => e.textContent)).toEqual(['alpha/', 'beta/']);
    expect($('.term-inputline .prompt-cwd').textContent).toBe('~/projects');
    expect($('.term-title').textContent).toBe('jxrxfxre@portfolio: ~/projects');
  });

  it('cd 후 해시 갱신, 루트면 제거', () => {
    term.run('cd projects/alpha');
    expect(location.hash).toBe('#/projects/alpha');
    term.run('cd');
    expect(location.hash).toBe('');
    expect(location.pathname).toBe('/portfolio/');
  });

  it('clear 는 출력을 비운다', () => {
    const base = createMockShell();
    const clearing: Shell = {
      get cwd() { return base.cwd; },
      exec: (i) => (i.trim() === 'clear' ? { blocks: [], clear: true } : base.exec(i)),
      complete: base.complete,
      history: base.history,
    };
    mount.replaceChildren();
    term = createTerminal(mount, clearing, docs, { dev: true });
    term.run('ls');
    term.run('help');
    expect($$('.blk').length).toBeGreaterThan(0);
    term.run('clear');
    expect($('.term-output').children).toHaveLength(0);
  });
});

describe('목록 클릭 → 명령 문자열', () => {
  it('현재 경로의 자식이면 cd <이름>, 아니면 cd ~/경로. 예전 목록도 맨 아래에 이어 붙음', () => {
    term.run('ls');
    const rootList = $$('.blk-list')[0]!;
    (rootList.querySelectorAll('button.entry')[2] as HTMLElement).click(); // projects
    expect(commands().at(-1)).toBe('cd projects');
    const projList = $$('.blk-list').at(-1)!;
    (projList.querySelector('button.entry') as HTMLElement).click(); // alpha
    expect(commands().at(-1)).toBe('cd alpha');
    expect(shell.cwd).toBe('/projects/alpha');
    // 위의 예전 목록 항목 클릭
    (rootList.querySelectorAll('button.entry')[0] as HTMLElement).click(); // about
    expect(commands().at(-1)).toBe('cd ~/about');
    expect(shell.cwd).toBe('/about');
    expect($('.term-output').lastElementChild!.className).toBe('blk blk-doc');
  });
});

describe('입력', () => {
  it('input 값이 mirror 에 반영되고 Enter 로 실행', () => {
    type('ls');
    expect($('.input-mirror').textContent).toBe('ls');
    key('Enter');
    expect(commands()).toEqual(['ls']);
    expect(input().value).toBe('');
    expect($('.input-mirror').textContent).toBe('');
  });

  it('↑/↓ 이력 탐색, 끝을 지나면 쓰던 입력 복원', () => {
    for (const c of ['ls', 'cd projects', 'pwd']) {
      type(c);
      key('Enter');
    }
    type('he');
    key('ArrowUp');
    expect(input().value).toBe('pwd');
    key('ArrowUp');
    key('ArrowUp');
    expect(input().value).toBe('ls');
    key('ArrowUp');
    expect(input().value).toBe('ls');
    key('ArrowDown');
    expect($('.input-mirror').textContent).toBe('cd projects');
    key('ArrowDown');
    key('ArrowDown');
    expect(input().value).toBe('he');
  });

  it('Ctrl+L 은 화면을 비운다', () => {
    term.run('ls');
    key('l', { ctrlKey: true });
    expect($('.term-output').children).toHaveLength(0);
  });

  it('Tab: 후보 1개면 채우고 여러 개면 muted 로 나열', () => {
    const complete = vi.fn((p: string) => (p.startsWith('cd') ? ['projects/'] : ['clear', 'cd']));
    shell.complete = complete;
    type('cd pro');
    key('Tab');
    expect(input().value).toBe('cd projects/');
    type('c');
    key('Tab');
    expect(input().value).toBe('c');
    expect($('.blk-text.tone-muted').textContent).toBe('clear  cd');
  });

  it('applyCompletion', () => {
    expect(applyCompletion('cd pro', 'projects/')).toBe('cd projects/');
    expect(applyCompletion('cd projects/al', 'alpha/')).toBe('cd projects/alpha/');
    expect(applyCompletion('cd projects/al', 'projects/alpha/')).toBe('cd projects/alpha/');
    expect(applyCompletion('cd pro', 'cd projects/')).toBe('cd projects/');
    expect(applyCompletion('wh', 'whoami')).toBe('whoami ');
    // B 의 complete 는 마지막 단어 후보만 돌려준다: 경로 접두어·빈 단어도 바꿔 끼운다
    expect(applyCompletion('cd ', 'projects/')).toBe('cd projects/');
    expect(applyCompletion('ls ~/pro', 'projects/')).toBe('ls ~/projects/');
    expect(applyCompletion('cd ../be', 'beta/')).toBe('cd ../beta/');
    expect(applyCompletion('cd  proj', 'projects/')).toBe('cd  projects/');
  });

  it('비활성 상태에서는 입력 줄을 숨기고 Enter 무시', () => {
    term.setInputEnabled(false);
    expect($('.term-inputline').classList.contains('is-disabled')).toBe(true);
    type('ls');
    key('Enter');
    expect(commands()).toEqual([]);
    term.setInputEnabled(true);
    expect($('.term-inputline').classList.contains('is-disabled')).toBe(false);
  });
});

describe('타이핑', () => {
  it('typeLine: 한 글자씩, 비활성 중 줄 끝 커서, 활성화하면 커서 제거', async () => {
    vi.useFakeTimers();
    term.setInputEnabled(false);
    const p = term.typeLine('HELLO', 10);
    const line = $('.blk-text.tone-accent');
    expect(line.textContent).toBe('H');
    expect(line.querySelector('.cursor')).not.toBeNull();
    await vi.advanceTimersByTimeAsync(100);
    await p;
    expect(line.textContent).toBe('HELLO');
    expect(line.querySelector('.cursor')).not.toBeNull();
    term.setInputEnabled(true);
    expect(line.querySelector('.cursor')).toBeNull();
  });

  it('typeLine 중 다른 출력이 오면 남은 글자를 채우고 커서를 뗀다', async () => {
    vi.useFakeTimers();
    term.setInputEnabled(false);
    const p = term.typeLine('HELLO WORLD', 60);
    term.run('help');
    const line = $('.blk-text.tone-accent');
    expect(line.textContent).toBe('HELLO WORLD');
    expect(line.querySelector('.cursor')).toBeNull();
    await vi.runAllTimersAsync();
    await p;
    expect(line.textContent).toBe('HELLO WORLD');
  });

  it('typeLine 지연 0 이면 호출 즉시(동기) 한 줄 전체 출력', () => {
    vi.useFakeTimers();
    term.setInputEnabled(false);
    void term.typeLine('HELLO WORLD', 0);
    const line = $('.blk-text.tone-accent');
    expect(line.textContent).toBe('HELLO WORLD');
    expect(vi.getTimerCount()).toBe(0);
    term.run('help');
    expect($('.term-output').firstElementChild).toBe(line);
    expect(line.querySelector('.cursor')).toBeNull();
  });

  it('typeLine 을 기다리지 않고 run 하면: help 는 아래, 남은 글자는 위 줄에 채워짐', async () => {
    vi.useFakeTimers();
    const p = term.typeLine('HELLO WORLD', 60);
    await vi.advanceTimersByTimeAsync(120);
    term.run('help');
    const out = $('.term-output');
    expect(out.children[0]!.textContent).toBe('HELLO WORLD');
    expect(out.children[1]!.className).toBe('blk blk-prompt');
    await vi.runAllTimersAsync();
    await p;
    expect(out.children[0]!.textContent).toBe('HELLO WORLD');
    expect(out.lastElementChild!.textContent).toContain('available commands');
  });

  it('typeCommand: mirror 에 타이핑 후 run', async () => {
    vi.useFakeTimers();
    const p = term.typeCommand('help', 10);
    expect($('.input-mirror').textContent).toBe('h');
    await vi.advanceTimersByTimeAsync(100);
    await p;
    expect(commands()).toEqual(['help']);
    expect($('.input-mirror').textContent).toBe('');
  });

  it('typeCommand 중 run 이 끼어들면 타이핑하던 명령은 실행하지 않는다', async () => {
    vi.useFakeTimers();
    const p = term.typeCommand('help', 50);
    term.run('help');
    await vi.runAllTimersAsync();
    await p;
    expect(commands()).toEqual(['help']);
  });
});

describe('출력 보관 한도 (PLAN §1-2-1)', () => {
  const toasts = () => $$('.term-toast');

  it(`명령 ${SCROLLBACK_LIMIT + 1}개 실행 시 가장 오래된 묶음 제거`, () => {
    for (let i = 1; i <= SCROLLBACK_LIMIT; i++) term.run(`echo${i}`);
    expect(commands()).toHaveLength(SCROLLBACK_LIMIT);
    expect(toasts()).toHaveLength(0);
    term.run(`echo${SCROLLBACK_LIMIT + 1}`);
    expect(commands()).toHaveLength(SCROLLBACK_LIMIT);
    expect(commands()[0]).toBe('echo2');
    // 묶음 단위: 첫 노드는 항상 prompt, 각 prompt 뒤에 자기 결과 1개
    expect($('.term-output').children).toHaveLength(SCROLLBACK_LIMIT * 2);
    expect($('.term-output').firstElementChild!.className).toBe('blk blk-prompt');
  });

  it('여러 블록짜리 묶음도 통째로 제거하고, typeLine 도 1개로 센다', async () => {
    await term.typeLine('HELLO', 0);
    term.run('cd projects'); // prompt + doc + list
    for (let i = 0; i < SCROLLBACK_LIMIT - 2; i++) term.run('pwd');
    expect($$('.blk-text.tone-accent')).toHaveLength(1);
    term.run('pwd');
    expect($$('.blk-text.tone-accent')).toHaveLength(0);
    expect($$('.blk-doc')).toHaveLength(1);
    term.run('pwd');
    expect($$('.blk-doc')).toHaveLength(0);
    expect($$('.blk-list')).toHaveLength(0);
  });

  it('위로 스크롤한 상태면 제거된 높이만큼 scrollTop 보정', () => {
    const body = $('.term-body');
    // jsdom 은 레이아웃이 없으므로 높이를 흉내 낸다
    Object.defineProperty(body, 'clientHeight', { configurable: true, get: () => 100 });
    Object.defineProperty(body, 'scrollHeight', { configurable: true, get: () => 10000 });
    const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight')!;
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => 20 });
    try {
      for (let i = 0; i < SCROLLBACK_LIMIT; i++) term.run('pwd');
      const seen: number[] = [];
      let top = 500;
      Object.defineProperty(body, 'scrollTop', {
        configurable: true,
        get: () => top,
        set: (v: number) => { seen.push(v); top = v; },
      });
      term.run('pwd');
      // 제거 묶음 = prompt + text = 40px → 460 으로 보정한 뒤 맨 아래로
      expect(seen[0]).toBe(460);
    } finally {
      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', original);
    }
  });

  it('알림은 처음 제거될 때 정확히 1번, 4초 뒤 사라짐, × 로 닫기', () => {
    vi.useFakeTimers();
    for (let i = 0; i < SCROLLBACK_LIMIT + 5; i++) term.run('pwd');
    expect(toasts()).toHaveLength(1);
    const t = toasts()[0]!;
    expect(t.getAttribute('role')).toBe('status');
    expect(t.querySelector('.toast-msg')!.textContent).toBe(SCROLLBACK_NOTICE);
    expect(t.parentElement).toBe(term.root);
    vi.advanceTimersByTime(4000);
    expect(toasts()).toHaveLength(0);
    for (let i = 0; i < 5; i++) term.run('pwd');
    expect(toasts()).toHaveLength(0);
  });

  it('× 버튼으로 닫기', () => {
    for (let i = 0; i <= SCROLLBACK_LIMIT; i++) term.run('pwd');
    (toasts()[0]!.querySelector('button.toast-close') as HTMLElement).click();
    expect(toasts()).toHaveLength(0);
  });

  it('clear 후 다시 한도를 넘겨도 알림은 다시 뜨지 않는다', () => {
    const base = createMockShell();
    const clearing: Shell = {
      get cwd() { return base.cwd; },
      exec: (i) => (i.trim() === 'clear' ? { blocks: [], clear: true } : base.exec(i)),
      complete: base.complete,
      history: base.history,
    };
    mount.replaceChildren();
    term = createTerminal(mount, clearing, docs, { dev: true });
    for (let i = 0; i <= SCROLLBACK_LIMIT; i++) term.run('pwd');
    expect(toasts()).toHaveLength(1);
    toasts()[0]!.remove();
    term.run('clear');
    for (let i = 0; i < SCROLLBACK_LIMIT; i++) term.run('pwd');
    expect(commands()).toHaveLength(SCROLLBACK_LIMIT); // clear 로 큐가 0 부터 다시 셈
    term.run('pwd');
    expect(commands()).toHaveLength(SCROLLBACK_LIMIT);
    expect(toasts()).toHaveLength(0);
  });
});

describe('PLAN-2: busy 상태·클릭·포커스', () => {
  it('data-busy: 입력 끔·타이핑 중 true, 끝나면 false', async () => {
    vi.useFakeTimers();
    expect(term.root.dataset.busy).toBe('false');
    term.setInputEnabled(false);
    expect(term.root.dataset.busy).toBe('true');
    term.setInputEnabled(true);
    expect(term.root.dataset.busy).toBe('false');

    const p = term.typeCommand('ls', 10);
    expect(term.root.dataset.busy).toBe('true');
    await vi.advanceTimersByTimeAsync(100);
    await p;
    expect(term.root.dataset.busy).toBe('false');

    const q = term.typeLine('HELLO', 10);
    expect(term.root.dataset.busy).toBe('true');
    term.run('pwd'); // 끼어들면 타이핑 정리
    expect(term.root.dataset.busy).toBe('false');
    await vi.advanceTimersByTimeAsync(20);
    await q;
  });

  it('busy 중 디렉터리 항목 클릭은 무시', () => {
    term.run('ls');
    term.setInputEnabled(false);
    $$('.blk-list .entry')[0]!.click();
    expect(commands()).toEqual(['ls']);
    term.setInputEnabled(true);
    $$('.blk-list .entry')[0]!.click();
    expect(commands()).toEqual(['ls', 'cd about']);
  });

  it('클릭으로 실행한 명령도 history 에 남고 ↑ 로 불러온다', () => {
    term.run('ls');
    $$('.blk-list .entry')[2]!.click();
    expect(shell.history()).toEqual(['ls', 'cd projects']);
    key('ArrowUp');
    expect(input().value).toBe('cd projects');
  });

  it('항목 pointerdown 은 기본 동작(포커스 이동)을 막는다', () => {
    term.run('ls');
    const ev = new Event('pointerdown', { cancelable: true });
    $$('.blk-list .entry')[0]!.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
  });

  it('run 은 입력창에 포커스를 주지 않는다', () => {
    input().blur();
    term.run('ls');
    expect(document.activeElement).not.toBe(input());
  });

  it('터치 기기(pointer: coarse)에서는 setInputEnabled(true) 가 포커스를 주지 않는다', () => {
    vi.stubGlobal('matchMedia', vi.fn((q: string) => ({ matches: q.includes('coarse'), media: q }) as unknown as MediaQueryList));
    try {
      input().blur();
      term.setInputEnabled(false);
      term.setInputEnabled(true);
      expect(document.activeElement).not.toBe(input());
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
