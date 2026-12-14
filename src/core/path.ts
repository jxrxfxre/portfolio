// 소유: B (core-shell)
import type { VNode } from '../types';

/** cwd 기준으로 input 을 절대 경로로. 지원: ~, ~/a, /a, .., ., a/b, 끝의 /. 루트 위로는 못 올라감. 형식 오류면 null */
export function resolvePath(cwd: string, input: string): string | null {
  void cwd;
  void input;
  throw new Error('TODO B: resolvePath');
}

/** '/projects' → '~/projects', '/' → '~' */
export function displayPath(path: string): string {
  void path;
  throw new Error('TODO B: displayPath');
}

export function findNode(root: VNode, path: string): VNode | null {
  void root;
  void path;
  throw new Error('TODO B: findNode');
}
