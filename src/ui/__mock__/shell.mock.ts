// [LOCKED] 엔진 병합 전 UI 개발용. ls / cd / help 만 최소 구현.
import type { CommandResult, OutputBlock, Shell, VNode } from '../../types';
import { fixtureTree } from '../../core/__fixtures__/tree';

const HELP = [
  'available commands:',
  '  ls [path]   list directories',
  '  cd [path]   open a directory',
  '  pwd         print current directory',
  '  history     show command history',
  '  whoami      who am I',
  '  clear       clear the screen',
  "tip: type 'ls' to start, or click any item.",
].join('\n');

function find(node: VNode, path: string): VNode | null {
  if (node.path === path) return node;
  for (const c of node.children) {
    const hit = find(c, path);
    if (hit) return hit;
  }
  return null;
}

function resolve(cwd: string, arg: string): string {
  if (!arg || arg === '~') return '/';
  if (arg.startsWith('~/')) return arg.slice(1).replace(/\/$/, '');
  if (arg.startsWith('/')) return arg.replace(/\/$/, '') || '/';
  const parts = cwd === '/' ? [] : cwd.slice(1).split('/');
  for (const p of arg.replace(/\/$/, '').split('/')) {
    if (p === '..') parts.pop();
    else if (p && p !== '.') parts.push(p);
  }
  return '/' + parts.join('/');
}

const listOf = (n: VNode): OutputBlock => ({
  kind: 'list',
  entries: n.children.map((c) => ({ name: c.name, path: c.path, summary: c.meta.summary })),
});

export function createMockShell(root: VNode = fixtureTree): Shell {
  let cwd = '/';
  const hist: string[] = [];
  return {
    get cwd() {
      return cwd;
    },
    exec(input: string): CommandResult {
      const line = input.trim();
      if (line) hist.push(line);
      const [cmd = '', arg = ''] = line.split(/\s+/);
      if (cmd === '') return { blocks: [] };
      if (cmd === 'help') return { blocks: [{ kind: 'text', text: HELP, tone: 'muted' }] };
      const target = find(root, resolve(cwd, arg));
      if (cmd === 'ls') {
        return target ? { blocks: [listOf(target)] } : { blocks: [{ kind: 'text', text: `ls: no such directory: ${arg}`, tone: 'error' }] };
      }
      if (cmd === 'cd') {
        if (!target) return { blocks: [{ kind: 'text', text: `cd: no such directory: ${arg}`, tone: 'error' }] };
        cwd = target.path;
        const blocks: OutputBlock[] = [{ kind: 'doc', node: target }];
        if (target.children.length) blocks.push(listOf(target));
        return { blocks };
      }
      return { blocks: [{ kind: 'text', text: `command not found: ${cmd} — type 'help'`, tone: 'error' }] };
    },
    complete: () => [],
    history: () => [...hist],
  };
}
