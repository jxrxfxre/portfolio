import { describe, expect, it } from 'vitest';
import type { DocMeta, VNode } from '../types';
import { createDocRenderer, displayTitle, isTodo, renderBody } from './render';

const renderer = createDocRenderer();

function node(body: string, meta: Partial<DocMeta> = {}, name = 'sample'): VNode {
  return {
    name,
    path: `/${name}`,
    meta: { title: 'Sample', order: 0, type: 'list', ...meta } as DocMeta,
    body,
    children: [],
  };
}

const countTodo = (el: HTMLElement) => (el.outerHTML.match(/TODO\(user\)/g) ?? []).length;

describe('isTodo', () => {
  it('문자열·배열·기타', () => {
    expect(isTodo('TODO(user)')).toBe(true);
    expect(isTodo('TODO(user): 기간')).toBe(true);
    expect(isTodo('개인')).toBe(false);
    expect(isTodo('')).toBe(false);
    expect(isTodo(undefined)).toBe(false);
    expect(isTodo(3)).toBe(false);
    expect(isTodo([])).toBe(false);
    expect(isTodo(['TODO(user)'])).toBe(true);
    expect(isTodo(['TS', 'TODO(user)'])).toBe(false);
  });
});

describe('displayTitle', () => {
  it('TODO·빈 제목은 디렉터리 이름으로', () => {
    expect(displayTitle(node('', { title: 'Hello' }))).toBe('Hello');
    expect(displayTitle(node('', { title: 'TODO(user): 이름' }, 'kirothon-035'))).toBe('kirothon-035');
    expect(displayTitle(node('', { title: '' }, ''))).toBe('~');
  });
});

describe('renderBody', () => {
  it('마크다운을 .doc-body 로 렌더링한다', () => {
    const b = renderBody('## 개요\n본문 **굵게**\n\n- a\n- b', false);
    expect(b.className).toBe('doc-body');
    expect(b.querySelector('h2')?.textContent).toBe('개요');
    expect(b.querySelectorAll('li')).toHaveLength(2);
    expect(b.querySelector('strong')?.textContent).toBe('굵게');
  });

  it('HTML 주석을 제거한다 (두 모드)', () => {
    for (const dev of [true, false]) {
      const b = renderBody('<!-- 숨김 -->\n\n## A\n<!-- source: git log -->\n내용', dev);
      expect(b.innerHTML).not.toContain('<!--');
      expect(b.textContent).not.toContain('숨김');
      expect(b.textContent).toContain('내용');
    }
  });

  it('외부 링크에 target/rel 을 붙인다', () => {
    const b = renderBody('[gh](https://github.com/x) [in](#/about)', false);
    const [ext, int] = Array.from(b.querySelectorAll('a'));
    expect(ext.target).toBe('_blank');
    expect(ext.rel).toBe('noopener');
    expect(int.hasAttribute('target')).toBe(false);
  });
});

describe('prod 모드 TODO 숨김', () => {
  it('원문부터 본문 없이 쓴 제목은 남기고, TODO·주석만 있던 섹션은 지운다 (S5)', () => {
    const b = renderBody(
      '### 2023~ · 강사\n\n### 2026 · 해커톤\n- 프로젝트: x\n\n### 2026 · 운영진\n\n## 할 일\nTODO(user): 채우기\n\n## 메모\n<!-- 주석만 -->\n\n### TODO(user): 제목',
      false,
    );
    const hs = Array.from(b.querySelectorAll('h2,h3')).map((h) => h.textContent);
    expect(hs).toEqual(['2023~ · 강사', '2026 · 해커톤', '2026 · 운영진']);
  });
  it('리스트 항목 단위', () => {
    const b = renderBody('- email: a@b.c\n- github: TODO(user): 링크\n- 학교 (TODO(user): 재학 여부)', false);
    const items = Array.from(b.querySelectorAll('li')).map((li) => li.textContent);
    expect(items).toEqual(['email: a@b.c']);
    expect(countTodo(b)).toBe(0);
  });

  it('리스트 항목이 모두 TODO 면 목록과 섹션까지 사라진다', () => {
    const b = renderBody('## 소속\n- TODO(user)\n\n## 남는 섹션\n내용', false);
    expect(b.querySelector('ul')).toBeNull();
    expect(Array.from(b.querySelectorAll('h2')).map((h) => h.textContent)).toEqual(['남는 섹션']);
  });

  it('h2 섹션 본문이 TODO·주석뿐이면 섹션 전체', () => {
    const md = '## 개요\n설명\n\n## 만든 이유\nTODO(user): 동기\n\n## 협업\n<!-- 메모 -->\nTODO(user)\n\n## 회고\nTODO(user): 배운 점';
    const b = renderBody(md, false);
    expect(Array.from(b.querySelectorAll('h2')).map((h) => h.textContent)).toEqual(['개요']);
    expect(countTodo(b)).toBe(0);
  });

  it('섹션에 다른 내용이 있으면 TODO 줄만 지운다', () => {
    const b = renderBody('## 개요\n서비스 설명\nTODO(user): 해커톤 이름', false);
    expect(b.querySelector('h2')?.textContent).toBe('개요');
    expect(b.textContent).toContain('서비스 설명');
    expect(countTodo(b)).toBe(0);
  });

  it('제목이 TODO 인 하위 섹션(###)은 통째로', () => {
    const md = '## 핵심 역량\n### TODO(user): 역량 1\n- 설명: TODO(user)\n\n### 백엔드\n- 설명: API';
    const b = renderBody(md, false);
    expect(Array.from(b.querySelectorAll('h3')).map((h) => h.textContent)).toEqual(['백엔드']);
    expect(b.querySelector('h2')).not.toBeNull();
    expect(countTodo(b)).toBe(0);
  });

  it('하위 섹션이 모두 사라지면 상위 섹션도 사라진다', () => {
    const md = '## 경력\n### TODO(user): 기간 · 활동\n- TODO(user): 내용\n\n## 연락\n- mail';
    const b = renderBody(md, false);
    expect(Array.from(b.querySelectorAll('h2')).map((h) => h.textContent)).toEqual(['연락']);
  });

  it('.todo 배지를 만들지 않는다', () => {
    expect(renderBody('TODO(user): x', false).querySelector('.todo')).toBeNull();
  });
});

describe('dev 모드 TODO 배지', () => {
  it('TODO 텍스트를 span.todo 로 감싸고 내용은 지우지 않는다', () => {
    const b = renderBody('## 만든 이유\nTODO(user): 동기\n\n- 학교 (TODO(user): 재학 여부)\n- github: TODO(user)', true);
    const badges = Array.from(b.querySelectorAll('.todo')).map((s) => s.textContent);
    expect(badges).toEqual(['TODO(user): 동기', '(TODO(user): 재학 여부)', 'TODO(user)']);
    expect(b.querySelector('h2')?.textContent).toBe('만든 이유');
    expect(b.querySelectorAll('li')[0].textContent).toBe('학교 (TODO(user): 재학 여부)');
  });

  it('제목 안의 TODO 도 배지', () => {
    const b = renderBody('### TODO(user): 역량 1 제목', true);
    expect(b.querySelector('h3 > .todo')?.textContent).toBe('TODO(user): 역량 1 제목');
  });
});

describe('createDocRenderer', () => {
  it('templates[type] 에 .doc-body 를 넘겨 .doc.doc--<type> 을 만든다', () => {
    const el = renderer.render(node('본문'), { dev: false });
    expect(el.classList.contains('doc')).toBe(true);
    expect(el.classList.contains('doc--list')).toBe(true);
    expect(el.querySelector('.doc-body p')?.textContent).toBe('본문');
  });
});

// 실제 content/ 전체: prod 에서 TODO(user) 0개
const files = import.meta.glob('/content/**/index.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

function parse(path: string, raw: string): VNode {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?/);
  const meta: Record<string, unknown> = { title: '', order: 0, type: 'list' };
  for (const line of m ? m[1].split('\n') : []) {
    const kv = line.match(/^(\w+):\s*(.*?)\s*$/);
    if (!kv) continue;
    const [, k, v] = kv;
    meta[k] = v.startsWith('[') ? v.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean) : k === 'order' ? Number(v) : v;
  }
  const dir = path.replace(/^\/content/, '').replace(/\/index\.md$/, '') || '/';
  return { name: dir.split('/').pop() ?? '', path: dir, meta: meta as DocMeta, body: m ? raw.slice(m[0].length) : raw, children: [] };
}

describe('실제 content', () => {
  const nodes = Object.entries(files).map(([p, raw]) => parse(p, raw));
  it('content 파일을 읽었다', () => expect(nodes.length).toBeGreaterThan(0));
  for (const n of nodes) {
    it(`${n.path}: prod 에 TODO(user) 0개, 주석 없음`, () => {
      const el = renderer.render(n, { dev: false });
      expect(countTodo(el)).toBe(0);
      expect(el.innerHTML).not.toContain('<!--');
    });
    it(`${n.path}: dev 에서 원문 TODO 는 모두 배지 안에 있다`, () => {
      const el = renderer.render(n, { dev: true });
      const loose = el.cloneNode(true) as HTMLElement;
      loose.querySelectorAll('.todo').forEach((s) => s.remove());
      expect(countTodo(loose)).toBe(0);
    });
  }
});
