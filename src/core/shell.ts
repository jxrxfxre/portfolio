// 소유: B (core-shell)
import type { CommandResult, OutputBlock, Shell, VNode } from '../types';
import { displayPath, findNode, resolvePath } from './path';

export const HELP_TEXT = [
  'available commands:',
  '  ls [path]   list directories',
  '  cd [path]   open a directory',
  '  pwd         print current directory',
  '  history     show command history',
  '  whoami      who am I',
  '  clear       clear the screen',
  "tip: type 'ls' to start, or click any item.",
].join('\n');

export const COMMANDS = ['help', 'ls', 'cd', 'pwd', 'clear', 'history', 'whoami'] as const;

const DEFAULT_WHOAMI = 'jxrxfxre';

const text = (t: string, tone?: 'muted' | 'error' | 'accent'): OutputBlock =>
  tone ? { kind: 'text', text: t, tone } : { kind: 'text', text: t };

const listOf = (node: VNode): OutputBlock => ({
  kind: 'list',
  entries: node.children.map((c) => ({ name: c.name, path: c.path, summary: c.meta.summary })),
});

export function createShell(root: VNode): Shell {
  let cwd = '/';
  const hist: string[] = [];

  const lookup = (arg: string): VNode | null => {
    const path = resolvePath(cwd, arg);
    return path === null ? null : findNode(root, path);
  };

  const commands: Record<string, (arg: string | undefined) => CommandResult> = {
    help: () => ({ blocks: [text(HELP_TEXT, 'muted')] }),

    ls: (arg) => {
      const node = lookup(arg ?? '.');
      if (!node) return { blocks: [text(`ls: no such directory: ${arg}`, 'error')] };
      return { blocks: node.children.length ? [listOf(node)] : [] };
    },

    cd: (arg) => {
      const node = lookup(arg ?? '~');
      if (!node) return { blocks: [text(`cd: no such directory: ${arg}`, 'error')] };
      cwd = node.path;
      const blocks: OutputBlock[] = [{ kind: 'doc', node }];
      if (node.children.length) blocks.push(listOf(node));
      return { blocks };
    },

    pwd: () => ({ blocks: [text(displayPath(cwd))] }),

    clear: () => ({ blocks: [], clear: true }),

    history: () => {
      const width = String(hist.length).length;
      const lines = hist.map((h, i) => `${String(i + 1).padStart(width + 2)}  ${h}`);
      return { blocks: [text(lines.join('\n'))] };
    },

    whoami: () => {
      const s = root.meta.summary;
      const ok = typeof s === 'string' && s.trim() !== '' && !s.includes('TODO');
      return { blocks: [text(ok ? s.trim() : DEFAULT_WHOAMI)] };
    },
  };

  /** 마지막 토큰을 하위 디렉터리 이름으로 완성한다. 'projects/bo' → 'projects/book-rental-server/' */
  const completePath = (token: string): string[] => {
    const slash = token.lastIndexOf('/');
    const dirPart = token.slice(0, slash + 1);
    const prefix = token.slice(slash + 1);
    const dir = lookup(dirPart === '' ? '.' : dirPart);
    if (!dir) return [];
    return dir.children.filter((c) => c.name.startsWith(prefix)).map((c) => `${dirPart}${c.name}/`);
  };

  return {
    get cwd() {
      return cwd;
    },

    exec(input: string): CommandResult {
      const line = input.trim();
      if (line === '') return { blocks: [] };
      hist.push(line);
      const [cmd, arg] = line.split(/\s+/);
      const run = Object.hasOwn(commands, cmd) ? commands[cmd] : undefined;
      if (!run) return { blocks: [text(`command not found: ${cmd} — type 'help'`, 'error')] };
      return run(arg);
    },

    /** partial = 입력 줄 전체. 첫 토큰이면 명령 이름, 아니면 마지막 토큰의 경로 후보를 돌려준다. */
    complete(partial: string): string[] {
      const tokens = partial.replace(/^\s+/, '').split(/\s+/);
      if (tokens.length <= 1) return COMMANDS.filter((c) => c.startsWith(tokens[0] ?? ''));
      return completePath(tokens[tokens.length - 1]);
    },

    history: () => [...hist],
  };
}
