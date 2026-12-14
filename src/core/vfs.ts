// 소유: A (core-tree)
import type { DocMeta, DocType, VNode } from '../types';
import { parseFrontmatter } from './frontmatter';

const DOC_TYPES: readonly DocType[] = ['about', 'skills', 'list', 'project', 'experience', 'contact'];
const DEFAULT_ORDER = 999;

function normalizeMeta(name: string, raw: Partial<DocMeta>): DocMeta {
  const meta: DocMeta = { ...raw } as DocMeta;
  meta.title = typeof raw.title === 'string' && raw.title.trim() !== '' ? raw.title : name;
  meta.order = typeof raw.order === 'number' && Number.isFinite(raw.order) ? raw.order : DEFAULT_ORDER;
  meta.type = DOC_TYPES.includes(raw.type as DocType) ? (raw.type as DocType) : 'list';
  return meta;
}

function makeNode(name: string, path: string, raw?: string): VNode {
  const { meta, body } = raw === undefined ? { meta: {}, body: '' } : parseFrontmatter(raw);
  return { name, path, meta: normalizeMeta(name, meta), body, children: [] };
}

/** '/content/a/b/index.md' → ['a', 'b']. content 아래 index.md 가 아니면 null. */
function segmentsOf(key: string): string[] | null {
  const m = /^\/?content\/(?:(.*)\/)?index\.md$/.exec(key.replace(/\\/g, '/'));
  if (!m) return null;
  return m[1] ? m[1].split('/').filter((s) => s !== '') : [];
}

function sortTree(node: VNode): void {
  node.children.sort((a, b) =>
    a.meta.order !== b.meta.order ? a.meta.order - b.meta.order : a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  );
  node.children.forEach(sortTree);
}

/**
 * glob 결과(파일 경로 → 원문)로 트리를 만든다.
 * 키 예: '/content/index.md', '/content/projects/book-rental-server/index.md'
 */
export function buildTree(files: Record<string, string>): VNode {
  const nodes = new Map<string, VNode>();
  const rootRaw = Object.entries(files).find(([k]) => segmentsOf(k)?.length === 0)?.[1];
  const root = makeNode('', '/', rootRaw);
  if (root.meta.title === '') root.meta.title = 'home';
  nodes.set('/', root);

  const ensure = (segs: string[], raw?: string): VNode => {
    const path = '/' + segs.join('/');
    const existing = nodes.get(path);
    if (existing) {
      if (raw !== undefined) {
        const filled = makeNode(existing.name, path, raw);
        existing.meta = filled.meta;
        existing.body = filled.body;
      }
      return existing;
    }
    const parent = ensure(segs.slice(0, -1));
    const node = makeNode(segs[segs.length - 1], path, raw);
    parent.children.push(node);
    nodes.set(path, node);
    return node;
  };

  for (const [key, raw] of Object.entries(files)) {
    const segs = segmentsOf(key);
    if (!segs || segs.length === 0) continue;
    if (segs.some((s) => s.startsWith('_'))) continue;
    ensure(segs, raw);
  }

  sortTree(root);
  return root;
}

export function loadContentTree(): VNode {
  const files = import.meta.glob('/content/**/index.md', {
    query: '?raw',
    import: 'default',
    eager: true,
  }) as Record<string, string>;
  return buildTree(files);
}
