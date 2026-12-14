// 소유: C (ui-terminal)
import type { DocRenderer, Shell, TerminalApi } from '../types';

export function createTerminal(
  mount: HTMLElement,
  shell: Shell,
  docs: DocRenderer,
  opts: { dev: boolean },
): TerminalApi {
  void mount;
  void shell;
  void docs;
  void opts;
  throw new Error('TODO C: createTerminal');
}
