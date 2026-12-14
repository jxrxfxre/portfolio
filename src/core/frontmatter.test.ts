import { describe, expect, it } from 'vitest';
import { parseFrontmatter } from './frontmatter';

describe('parseFrontmatter', () => {
  it('문자열·숫자·배열을 파싱하고 본문을 분리한다', () => {
    const raw = '---\ntitle: Book Rental Server\norder: 2\nstack: [Java, Spring Boot, MySQL]\n---\n\n## 개요\n본문';
    const { meta, body } = parseFrontmatter(raw);
    expect(meta).toEqual({ title: 'Book Rental Server', order: 2, stack: ['Java', 'Spring Boot', 'MySQL'] });
    expect(body).toBe('## 개요\n본문');
  });

  it('frontmatter 가 없으면 meta={} 이고 body 는 원문', () => {
    const raw = '# 제목\n\n---\n본문';
    expect(parseFrontmatter(raw)).toEqual({ meta: {}, body: raw });
    expect(parseFrontmatter('')).toEqual({ meta: {}, body: '' });
  });

  it('닫는 --- 가 없으면 frontmatter 로 보지 않는다', () => {
    const raw = '---\ntitle: x\n본문';
    expect(parseFrontmatter(raw)).toEqual({ meta: {}, body: raw });
  });

  it('값 뒤의 # 주석을 제거한다 (공백 뒤의 # 만)', () => {
    const { meta } = parseFrontmatter(
      '---\norder: 3 # 정렬용\nstack: [C#, Go] # 배열 주석\nrepo: https://x.io/a#b\n# 줄 전체 주석\n---\n',
    );
    expect(meta).toEqual({ order: 3, stack: ['C#', 'Go'], repo: 'https://x.io/a#b' });
  });

  it('빈 값과 빈 배열', () => {
    const { meta } = parseFrontmatter('---\ndemo:\nperiod:   \nstack: []\n---\n');
    expect(meta).toEqual({ demo: '', period: '', stack: [] });
  });

  it('값 안의 콜론은 첫 콜론에서만 나눈다', () => {
    const { meta } = parseFrontmatter('---\nsummary: TODO(user): 한 줄 소개\nrepo: https://github.com/a/b\n---\n');
    expect(meta.summary).toBe('TODO(user): 한 줄 소개');
    expect(meta.repo).toBe('https://github.com/a/b');
  });

  it('따옴표 문자열은 그대로 문자열이고 안의 # 과 쉼표를 보존한다', () => {
    const { meta } = parseFrontmatter(`---\ntitle: "2024 # 1"\norder: '7'\ntags: ["a, b", c]\n---\n`);
    expect(meta).toEqual({ title: '2024 # 1', order: '7', tags: ['a, b', 'c'] });
  });

  it('음수·소수 숫자, 숫자처럼 보이는 문자열', () => {
    const { meta } = parseFrontmatter('---\na: -1\nb: 1.5\nc: 1.2.3\nd: 007x\n---\n');
    expect(meta).toEqual({ a: -1, b: 1.5, c: '1.2.3', d: '007x' });
  });

  it('CRLF 줄바꿈과 BOM', () => {
    const { meta, body } = parseFrontmatter('﻿---\r\ntitle: x\r\norder: 1\r\n---\r\nbody\r\n');
    expect(meta).toEqual({ title: 'x', order: 1 });
    expect(body).toBe('body\r\n');
  });

  it('빈 frontmatter 블록', () => {
    expect(parseFrontmatter('---\n---\nbody')).toEqual({ meta: {}, body: 'body' });
  });

  it('값 안의 --- 에서 끝나지 않는다', () => {
    const { meta, body } = parseFrontmatter('---\ntitle: a---b\n---\nbody');
    expect(meta.title).toBe('a---b');
    expect(body).toBe('body');
  });

  it('본문의 HTML 주석과 이후 --- 는 건드리지 않는다', () => {
    const { body } = parseFrontmatter('---\ntitle: x\n---\n<!-- c -->\n\n---\n끝');
    expect(body).toBe('<!-- c -->\n\n---\n끝');
  });
});
