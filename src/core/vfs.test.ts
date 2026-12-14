import { describe, expect, it } from 'vitest';
import type { VNode } from '../types';
import { buildTree } from './vfs';

const md = (fm: string, body = '') => `---\n${fm}\n---\n${body}`;
const names = (n: VNode) => n.children.map((c) => c.name);
const find = (root: VNode, path: string): VNode | undefined => {
  if (root.path === path) return root;
  for (const c of root.children) {
    const hit = find(c, path);
    if (hit) return hit;
  }
  return undefined;
};

describe('buildTree', () => {
  it('루트 index.md 를 루트 노드로 쓴다', () => {
    const root = buildTree({ '/content/index.md': md('title: home\norder: 0\nsummary: 안녕', '본문') });
    expect(root).toMatchObject({ name: '', path: '/', body: '본문', children: [] });
    expect(root.meta).toMatchObject({ title: 'home', order: 0, type: 'list', summary: '안녕' });
  });

  it('루트 index.md 가 없으면 기본 루트를 만든다', () => {
    const root = buildTree({ '/content/about/index.md': md('title: About\ntype: about') });
    expect(root.path).toBe('/');
    expect(root.name).toBe('');
    expect(root.meta.type).toBe('list');
    expect(root.body).toBe('');
    expect(names(root)).toEqual(['about']);
    expect(buildTree({}).children).toEqual([]);
  });

  it('경로와 이름을 만들고 중첩한다', () => {
    const root = buildTree({
      '/content/index.md': md('title: home'),
      '/content/projects/index.md': md('title: Projects\norder: 3'),
      '/content/projects/book-rental-server/index.md': md('title: Book\ntype: project\nstack: [Java]', '## 개요'),
    });
    const p = find(root, '/projects/book-rental-server')!;
    expect(p.name).toBe('book-rental-server');
    expect(p.meta).toMatchObject({ title: 'Book', type: 'project', order: 999, stack: ['Java'] });
    expect(p.body).toBe('## 개요');
    expect(find(root, '/projects')!.children).toHaveLength(1);
  });

  it('meta 기본값: title=이름, order=999, type=list', () => {
    const root = buildTree({ '/content/x/index.md': 'frontmatter 없음' });
    const x = root.children[0];
    expect(x.meta).toEqual({ title: 'x', order: 999, type: 'list' });
    expect(x.body).toBe('frontmatter 없음');
  });

  it('잘못된 type·order 와 빈 title 은 기본값으로', () => {
    const root = buildTree({ '/content/x/index.md': md("title:\norder: abc\ntype: blog") });
    expect(root.children[0].meta).toMatchObject({ title: 'x', order: 999, type: 'list' });
  });

  it('중간 디렉터리에 index.md 가 없으면 채운다', () => {
    const root = buildTree({ '/content/a/b/c/index.md': md('title: C\norder: 1') });
    const a = find(root, '/a')!;
    const b = find(root, '/a/b')!;
    expect(a.meta).toEqual({ title: 'a', order: 999, type: 'list' });
    expect(b.meta).toEqual({ title: 'b', order: 999, type: 'list' });
    expect(a.body).toBe('');
    expect(find(root, '/a/b/c')!.meta.title).toBe('C');
  });

  it('자식 index.md 가 부모보다 먼저 와도 부모 meta 가 채워진다', () => {
    const root = buildTree({
      '/content/p/q/index.md': md('title: Q'),
      '/content/p/index.md': md('title: P\norder: 2', 'P 본문'),
    });
    const p = find(root, '/p')!;
    expect(p.meta).toMatchObject({ title: 'P', order: 2 });
    expect(p.body).toBe('P 본문');
    expect(names(p)).toEqual(['q']);
  });

  it('자식 정렬: order 오름차순, 같으면 name', () => {
    const root = buildTree({
      '/content/zeta/index.md': md('order: 1'),
      '/content/beta/index.md': md('order: 2'),
      '/content/alpha/index.md': md('order: 2'),
      '/content/none/index.md': md('title: none'),
      '/content/gamma/index.md': md('order: 0'),
    });
    expect(names(root)).toEqual(['gamma', 'zeta', 'alpha', 'beta', 'none']);
  });

  it('하위 단계도 정렬한다', () => {
    const root = buildTree({
      '/content/p/b/index.md': md('order: 2'),
      '/content/p/a/index.md': md('order: 3'),
      '/content/p/c/index.md': md('order: 1'),
    });
    expect(names(find(root, '/p')!)).toEqual(['c', 'b', 'a']);
  });

  it('_ 로 시작하는 디렉터리는 무시한다 (하위 포함)', () => {
    const root = buildTree({
      '/content/_drafts/index.md': md('title: d'),
      '/content/_drafts/x/index.md': md('title: x'),
      '/content/p/_wip/index.md': md('title: w'),
      '/content/p/index.md': md('title: P'),
    });
    expect(names(root)).toEqual(['p']);
    expect(find(root, '/p')!.children).toEqual([]);
  });

  it('content 밖이나 index.md 가 아닌 키는 무시한다', () => {
    const root = buildTree({
      '/content/a/readme.md': 'x',
      '/other/b/index.md': 'x',
      '/content/c/index.md': md('title: C'),
    });
    expect(names(root)).toEqual(['c']);
  });
});

describe('실제 content/ 스모크 테스트', () => {
  it('fs 로 읽은 content/ 로 트리를 만든다', async () => {
    // @types/node 없이 쓰기 위해 모듈 이름을 변수로 둔다 (any 로 해석됨)
    const fsName = 'node:fs';
    const fs = await import(/* @vite-ignore */ fsName);
    const { process } = globalThis as unknown as { process: { cwd(): string } };
    const contentDir = `${process.cwd()}/content`;

    const files: Record<string, string> = {};
    const walk = (dir: string, rel: string) => {
      for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        if (ent.isDirectory()) walk(`${dir}/${ent.name}`, `${rel}${ent.name}/`);
        else if (ent.name === 'index.md') files[`/content/${rel}index.md`] = fs.readFileSync(`${dir}/${ent.name}`, 'utf8');
      }
    };
    walk(contentDir, '');

    expect(Object.keys(files)).toContain('/content/index.md');
    const root = buildTree(files);

    expect(root.path).toBe('/');
    expect(names(root)).toEqual(['about', 'skills', 'projects', 'experience', 'contact']);
    const projects = find(root, '/projects')!;
    expect(names(projects)).toEqual(
      expect.arrayContaining(['youtube-summary-api', 'book-rental-server', 'mesh-letato-frontend', 'kirothon-035']),
    );

    const visit = (n: VNode) => {
      expect(typeof n.meta.title).toBe('string');
      expect(n.meta.title).not.toBe('');
      expect(Number.isFinite(n.meta.order)).toBe(true);
      expect(['about', 'skills', 'list', 'project', 'experience', 'contact']).toContain(n.meta.type);
      expect(n.body.startsWith('---')).toBe(false);
      const orders = n.children.map((c) => c.meta.order);
      expect(orders).toEqual([...orders].sort((a, b) => a - b));
      n.children.forEach(visit);
    };
    visit(root);
  });
});
