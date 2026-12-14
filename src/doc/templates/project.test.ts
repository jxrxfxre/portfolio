import { describe, expect, it } from 'vitest';
import type { DocMeta, VNode } from '../../types';
import { createDocRenderer } from '../render';

const renderer = createDocRenderer();

function project(meta: Partial<DocMeta>, body = '## 개요\n설명', name = 'book-rental-server'): VNode {
  return {
    name,
    path: `/projects/${name}`,
    meta: { title: 'Book Rental Server', order: 1, type: 'project', ...meta } as DocMeta,
    body,
    children: [],
  };
}

const full: Partial<DocMeta> = {
  summary: '도서 대여 API 서버',
  period: '2024.03 ~ 2024.06',
  team: '개인',
  role: '기획 · 개발 전체',
  repo: 'https://github.com/x/book-rental-server',
  demo: 'https://example.com',
  stack: ['Java', 'Spring Boot'],
};

const todoMeta: Partial<DocMeta> = {
  title: 'TODO(user): 서비스 이름',
  summary: 'TODO(user): 요약',
  period: 'TODO(user)',
  team: 'TODO(user): 인원',
  role: '프론트엔드 · 기획',
  repo: 'TODO(user): 공개 여부',
  demo: 'TODO(user)',
  stack: ['TypeScript', 'TODO(user)'],
};

describe('projectTemplate', () => {
  it('헤더 카드: 제목·요약·메타·링크·태그 + 본문', () => {
    const el = renderer.render(project(full), { dev: false });
    expect(el.className).toBe('doc doc--project');
    const header = el.querySelector('.doc-header')!;
    expect(header.nextElementSibling?.classList.contains('doc-body')).toBe(true);
    expect(header.querySelector('h1')?.textContent).toBe('Book Rental Server');
    expect(header.querySelector('.doc-summary')?.textContent).toBe('도서 대여 API 서버');
    const metaText = header.querySelector('.doc-meta')?.textContent ?? '';
    for (const v of ['2024.03 ~ 2024.06', '개인', '기획 · 개발 전체']) expect(metaText).toContain(v);
    const links = Array.from(header.querySelectorAll<HTMLAnchorElement>('a.doc-link'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual([full.repo, full.demo]);
    expect(links.every((a) => a.target === '_blank' && a.rel === 'noopener')).toBe(true);
    expect(Array.from(header.querySelectorAll('.tag')).map((t) => t.textContent)).toEqual(['Java', 'Spring Boot']);
  });

  it('prod: TODO 필드는 생략, 제목은 디렉터리 이름', () => {
    const el = renderer.render(project(todoMeta, '## 개요\nTODO(user)', 'kirothon-035'), { dev: false });
    expect(el.outerHTML).not.toContain('TODO(user)');
    expect(el.querySelector('.todo')).toBeNull();
    expect(el.querySelector('h1')?.textContent).toBe('kirothon-035');
    expect(el.querySelector('.doc-summary')).toBeNull();
    expect(el.querySelector('a.doc-link')).toBeNull();
    const metaText = el.querySelector('.doc-meta')?.textContent ?? '';
    expect(metaText).toContain('프론트엔드 · 기획');
    expect(metaText).not.toContain('period');
    expect(metaText).not.toContain('team');
    expect(Array.from(el.querySelectorAll('.tag')).map((t) => t.textContent)).toEqual(['TypeScript']);
  });

  it('dev: TODO 필드는 배지로 표시', () => {
    const el = renderer.render(project(todoMeta, '', 'kirothon-035'), { dev: true });
    const h1 = el.querySelector('h1')!;
    expect(h1.firstChild?.textContent).toBe('kirothon-035');
    expect(h1.querySelector('.todo')?.textContent).toBe('TODO(user): 서비스 이름');
    expect(el.querySelector('.doc-summary .todo')).not.toBeNull();
    const metaBadges = Array.from(el.querySelectorAll('.doc-meta .todo')).map((s) => s.textContent);
    expect(metaBadges).toEqual(['TODO(user)', 'TODO(user): 인원', 'TODO(user): 공개 여부', 'TODO(user)']);
    expect(el.querySelectorAll('.tag .todo')).toHaveLength(1);
    // 배지 밖에 TODO 문자열이 없다
    const loose = el.cloneNode(true) as HTMLElement;
    loose.querySelectorAll('.todo').forEach((s) => s.remove());
    expect(loose.outerHTML).not.toContain('TODO(user)');
  });

  it('빈 stack·빈 메타는 행을 만들지 않는다', () => {
    const el = renderer.render(project({ stack: [] }), { dev: true });
    expect(el.querySelector('.doc-tags')).toBeNull();
    expect(el.querySelector('.doc-meta')).toBeNull();
  });
});
