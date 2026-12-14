// 소유: B (core-shell)
import type { VNode } from '../types';

/** cwd 기준으로 input 을 절대 경로로. 지원: ~, ~/a, /a, .., ., a/b, 끝의 /. 루트 위로는 못 올라감. 형식 오류면 null */
export function resolvePath(cwd: string, input: string): string | null {
  const arg = input.trim();
  let base: string;
  let rest: string;

  if (arg === '~' || arg.startsWith('~/')) {
    base = '/';
    rest = arg.slice(1);
  } else if (arg.startsWith('~')) {
    return null; // ~user 같은 형식은 지원하지 않는다
  } else if (arg.startsWith('/')) {
    base = '/';
    rest = arg;
  } else {
    base = cwd;
    rest = arg;
  }

  const parts = base.split('/').filter((p) => p !== '');
  for (const seg of rest.split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') parts.pop(); // 루트에서는 아무 일도 없다
    else parts.push(seg);
  }
  return '/' + parts.join('/');
}

/** '/projects' → '~/projects', '/' → '~' */
export function displayPath(path: string): string {
  return path === '/' || path === '' ? '~' : `~${path}`;
}

export function findNode(root: VNode, path: string): VNode | null {
  let node = root;
  for (const name of path.split('/').filter((p) => p !== '')) {
    const next = node.children.find((c) => c.name === name);
    if (!next) return null;
    node = next;
  }
  return node;
}
