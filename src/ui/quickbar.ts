// 소유: N (phase2 ui) — PLAN-2 §2-4 바로가기 바
import type { TerminalApi } from '../types';

export const QUICK_COMMANDS = ['cd ~', 'ls projects', 'cd ..', 'help'] as const;

/** `.term-window` 의 마지막 자식으로 바로가기 바를 붙인다. 클릭 = term.run(command) */
export function mountQuickbar(windowEl: HTMLElement, term: TerminalApi): void {
  const nav = document.createElement('nav');
  nav.className = 'term-quickbar';
  nav.setAttribute('aria-label', 'quick commands');

  for (const command of QUICK_COMMANDS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'qb-btn';
    btn.dataset.command = command;
    btn.textContent = command;
    // 포커스를 가져가지 않아 가상 키보드가 뜨지 않게 (PLAN-2 §2-5)
    btn.addEventListener('pointerdown', (e) => e.preventDefault());
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (windowEl.dataset.busy === 'true') return; // PLAN-2 §2-2
      term.run(command);
    });
    nav.appendChild(btn);
  }

  windowEl.appendChild(nav);
}
