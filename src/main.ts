// [LOCKED] 조립. 수정은 S5 만.
import './styles/base.css';
import './styles/terminal.css';
import './styles/doc.css';
import './styles/doc-sections.css';
import './styles/quickbar.css';
import type { Shell } from './types';
import { loadContentTree } from './core/vfs';
import { createShell } from './core/shell';
import { createDocRenderer } from './doc/render';
import { createTerminal } from './ui/terminal';
import { playIntro } from './ui/intro';
import { mountQuickbar } from './ui/quickbar';
import { createMockShell } from './ui/__mock__/shell.mock';

async function main(): Promise<void> {
  const mount = document.getElementById('app');
  if (!mount) throw new Error('#app not found');
  const dev = import.meta.env.DEV;

  // 엔진이 병합되기 전 작업 폴더에서도 화면이 뜨도록 mock 으로 대체
  let shell: Shell;
  try {
    shell = createShell(loadContentTree());
  } catch (err) {
    console.warn('[dev] real shell unavailable, using mock shell:', err);
    shell = createMockShell();
  }

  const term = createTerminal(mount, shell, createDocRenderer(), { dev });
  mountQuickbar(term.root, term); // PLAN-2 §2-4
  await playIntro(term);

  const hash = decodeURIComponent(location.hash.replace(/^#/, ''));
  if (hash.startsWith('/')) term.run(`cd ~${hash}`);
}

void main();
