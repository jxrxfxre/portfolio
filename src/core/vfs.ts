// 소유: A (core-tree)
import type { VNode } from '../types';

/**
 * glob 결과(파일 경로 → 원문)로 트리를 만든다.
 * 키 예: '/content/index.md', '/content/projects/book-rental-server/index.md'
 */
export function buildTree(files: Record<string, string>): VNode {
  void files;
  throw new Error('TODO A: buildTree');
}

export function loadContentTree(): VNode {
  const files = import.meta.glob('/content/**/index.md', {
    query: '?raw',
    import: 'default',
    eager: true,
  }) as Record<string, string>;
  return buildTree(files);
}
