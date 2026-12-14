// 소유: N (phase2 ui)
import { describe, expect, it, vi } from 'vitest';
import type { TerminalApi } from '../types';
import { QUICK_COMMANDS, mountQuickbar } from './quickbar';

function setup() {
  const win = document.createElement('div');
  win.className = 'term-window';
  win.appendChild(document.createElement('div')).className = 'term-body';
  const run = vi.fn();
  const term = { root: win, run } as unknown as TerminalApi;
  mountQuickbar(win, term);
  const buttons = [...win.querySelectorAll<HTMLButtonElement>('.term-quickbar .qb-btn')];
  return { win, run, buttons };
}

describe('mountQuickbar', () => {
  it('창의 마지막 자식으로 nav 와 버튼 4개를 붙인다', () => {
    const { win, buttons } = setup();
    const nav = win.lastElementChild!;
    expect(nav.tagName).toBe('NAV');
    expect(nav.className).toBe('term-quickbar');
    expect(nav.getAttribute('aria-label')).toBe('quick commands');
    expect(buttons.map((b) => b.dataset.command)).toEqual([...QUICK_COMMANDS]);
    expect(QUICK_COMMANDS).toEqual(['cd ~', 'ls projects', 'cd ..', 'help']);
  });

  it('클릭하면 run(command)', () => {
    const { run, buttons } = setup();
    buttons[1]!.click();
    expect(run).toHaveBeenCalledWith('ls projects');
  });

  it('busy 중 클릭은 무시', () => {
    const { win, run, buttons } = setup();
    win.dataset.busy = 'true';
    buttons[0]!.click();
    expect(run).not.toHaveBeenCalled();
    win.dataset.busy = 'false';
    buttons[0]!.click();
    expect(run).toHaveBeenCalledWith('cd ~');
  });

  it('pointerdown 기본 동작(포커스 이동)을 막는다', () => {
    const { buttons } = setup();
    const ev = new Event('pointerdown', { cancelable: true });
    buttons[0]!.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
  });
});
