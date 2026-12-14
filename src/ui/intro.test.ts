// 소유: D (ui-theme)
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { TerminalApi } from '../types';
import { INTRO_STORAGE_KEY, playIntro } from './intro';

type Call =
  | { fn: 'setInputEnabled'; arg: boolean; at: number }
  | { fn: 'typeLine'; arg: string; delay?: number; at: number }
  | { fn: 'typeCommand'; arg: string; at: number }
  | { fn: 'run'; arg: string; at: number };

/** 출력(blocks)과 호출 기록만 남기는 가짜 TerminalApi. 타이핑은 setTimeout 으로 흉내 낸다. */
function fakeTerminal() {
  const calls: Call[] = [];
  const output: string[] = [];
  let enabled = true;
  const start = Date.now();
  const now = () => Date.now() - start;
  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

  const term: TerminalApi = {
    root: document.createElement('div'),
    run(command) {
      calls.push({ fn: 'run', arg: command, at: now() });
      output.push(`$ ${command}`);
    },
    async typeCommand(command, charDelayMs = 100) {
      calls.push({ fn: 'typeCommand', arg: command, at: now() });
      for (let i = 0; i < command.length; i++) await sleep(charDelayMs);
      output.push(`$ ${command}`);
    },
    async typeLine(text, charDelayMs = 60) {
      calls.push({ fn: 'typeLine', arg: text, delay: charDelayMs, at: now() });
      const idx = output.push('') - 1;
      for (const ch of text) {
        if (charDelayMs > 0) await sleep(charDelayMs);
        output[idx] += ch;
      }
    },
    setInputEnabled(value) {
      enabled = value;
      calls.push({ fn: 'setInputEnabled', arg: value, at: now() });
    },
  };
  return { term, calls, output, isEnabled: () => enabled, names: () => calls.map((c) => `${c.fn}:${String(c.arg)}`) };
}

const helpRuns = (output: string[]) => output.filter((l) => l === '$ help').length;

beforeEach(() => {
  vi.useFakeTimers();
  sessionStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('playIntro: 첫 방문 재생', () => {
  it('HELLO WORLD 타이핑 → 4초 대기 → 입력 켬 → help 타이핑 순서로 호출한다', async () => {
    const t = fakeTerminal();
    const done = playIntro(t.term);

    await vi.advanceTimersByTimeAsync(0);
    expect(t.names()).toEqual(['setInputEnabled:false', 'typeLine:HELLO WORLD']);
    expect(t.calls[1]).toMatchObject({ delay: 60 });
    expect(t.isEnabled()).toBe(false);

    // 11글자 × 60ms = 660ms 뒤 타이핑 끝
    await vi.advanceTimersByTimeAsync(660);
    expect(t.output[0]).toBe('HELLO WORLD');

    // 4초가 다 지나기 전에는 help 가 나오지 않는다
    await vi.advanceTimersByTimeAsync(3999);
    expect(t.names()).not.toContain('typeCommand:help');
    expect(t.isEnabled()).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    expect(t.names()).toEqual([
      'setInputEnabled:false',
      'typeLine:HELLO WORLD',
      'setInputEnabled:true',
      'typeCommand:help',
    ]);
    const typeCommand = t.calls.find((c) => c.fn === 'typeCommand')!;
    expect(typeCommand.at).toBe(660 + 4000);

    await vi.runAllTimersAsync();
    await done;
    expect(t.output).toEqual(['HELLO WORLD', '$ help']);
    expect(t.isEnabled()).toBe(true);
    expect(sessionStorage.getItem(INTRO_STORAGE_KEY)).not.toBeNull();
  });
});

describe('playIntro: 건너뛰기', () => {
  it('4초 대기 중 keydown → 바로 help 실행, 출력은 한 번만', async () => {
    const t = fakeTerminal();
    const done = playIntro(t.term);
    await vi.advanceTimersByTimeAsync(660 + 1000);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    await vi.advanceTimersByTimeAsync(0);
    await done;

    expect(t.names()).toEqual([
      'setInputEnabled:false',
      'typeLine:HELLO WORLD',
      'setInputEnabled:true',
      'run:help',
    ]);

    await vi.runAllTimersAsync();
    expect(t.output).toEqual(['HELLO WORLD', '$ help']);
    expect(helpRuns(t.output)).toBe(1);
    expect(t.isEnabled()).toBe(true);
  });

  it('HELLO WORLD 타이핑 중 pointerdown → 기다리지 않고 결과 상태, 중복 출력 없음', async () => {
    const t = fakeTerminal();
    const done = playIntro(t.term);
    await vi.advanceTimersByTimeAsync(130); // 'HE' 까지

    window.dispatchEvent(new Event('pointerdown'));
    await vi.advanceTimersByTimeAsync(0);
    await done;
    expect(t.names()).toContain('run:help');
    expect(t.names()).not.toContain('typeCommand:help');
    expect(t.isEnabled()).toBe(true);

    await vi.runAllTimersAsync();
    // HELLO WORLD 줄은 하나, help 실행도 하나
    expect(t.output).toEqual(['HELLO WORLD', '$ help']);
  });

  it('help 타이핑이 시작된 뒤의 입력은 무시한다 (help 가 두 번 실행되지 않음)', async () => {
    const t = fakeTerminal();
    const done = playIntro(t.term);
    await vi.advanceTimersByTimeAsync(660 + 4000 + 50);
    expect(t.names()).toContain('typeCommand:help');

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await vi.runAllTimersAsync();
    await done;

    expect(t.names()).not.toContain('run:help');
    expect(helpRuns(t.output)).toBe(1);
  });

  it('끝난 뒤에는 리스너가 남지 않는다', async () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    const t = fakeTerminal();
    const done = playIntro(t.term);
    await vi.runAllTimersAsync();
    await done;
    const removed = remove.mock.calls.map((c) => c[0]);
    expect(removed).toEqual(expect.arrayContaining(['keydown', 'pointerdown']));

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    await vi.runAllTimersAsync();
    expect(helpRuns(t.output)).toBe(1);
  });
});

describe('playIntro: 즉시 결과', () => {
  async function expectInstant(t: ReturnType<typeof fakeTerminal>, done: Promise<void>) {
    await vi.advanceTimersByTimeAsync(0);
    await done;
    expect(t.names()).toEqual(['setInputEnabled:true', 'typeLine:HELLO WORLD', 'run:help']);
    expect(t.calls[1]).toMatchObject({ delay: 0 });
    expect(t.output).toEqual(['HELLO WORLD', '$ help']);
    expect(t.isEnabled()).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  }

  it('재방문(sessionStorage 표시 있음)이면 애니메이션 없이 결과만', async () => {
    sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    const t = fakeTerminal();
    await expectInstant(t, playIntro(t.term));
  });

  it('prefers-reduced-motion 이면 애니메이션 없이 결과만', async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((q: string) => ({ matches: q.includes('reduce'), media: q }) as unknown as MediaQueryList),
    );
    const t = fakeTerminal();
    await expectInstant(t, playIntro(t.term));
  });

  it('force 면 재방문이어도 재생한다', async () => {
    sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    const t = fakeTerminal();
    const done = playIntro(t.term, { force: true });
    await vi.runAllTimersAsync();
    await done;
    expect(t.names()).toEqual([
      'setInputEnabled:false',
      'typeLine:HELLO WORLD',
      'setInputEnabled:true',
      'typeCommand:help',
    ]);
  });

  it('sessionStorage 를 못 쓰면 첫 방문으로 보고 오류 없이 재생한다', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const t = fakeTerminal();
    const done = playIntro(t.term);
    await vi.runAllTimersAsync();
    await expect(done).resolves.toBeUndefined();
    expect(t.names()).toContain('typeCommand:help');
  });
});
