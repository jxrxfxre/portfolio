import { describe, expect, it, vi } from 'vitest';
import type { DocRenderer, ListEntry } from '../types';
import { fixtureTree } from '../core/__fixtures__/tree';
import { entryCommand, renderBlock, type BlockContext } from './blocks';

const docs: DocRenderer = {
  render(node) {
    const a = document.createElement('article');
    a.className = `doc doc--${node.meta.type}`;
    a.textContent = node.meta.title;
    return a;
  },
};
const ctx = (onEntryClick: (e: ListEntry) => void = () => {}): BlockContext => ({ docs, dev: true, onEntryClick });

describe('entryCommand (PLAN §1-2)', () => {
  const alpha: ListEntry = { name: 'alpha', path: '/projects/alpha' };
  const projects: ListEntry = { name: 'projects', path: '/projects' };

  it('부모가 현재 경로면 cd <이름>', () => {
    expect(entryCommand(alpha, '/projects')).toBe('cd alpha');
    expect(entryCommand(projects, '/')).toBe('cd projects');
  });
  it('아니면 cd ~/<절대경로>', () => {
    expect(entryCommand(alpha, '/')).toBe('cd ~/projects/alpha');
    expect(entryCommand(projects, '/projects/alpha')).toBe('cd ~/projects');
  });
});

describe('renderBlock', () => {
  it('prompt 블록 구조', () => {
    const el = renderBlock({ kind: 'prompt', cwd: '/projects', command: 'ls' }, ctx());
    expect(el.className).toBe('blk blk-prompt');
    expect([...el.children].map((c) => c.className)).toEqual([
      'prompt-user', 'prompt-sep', 'prompt-cwd', 'prompt-sym', 'prompt-cmd',
    ]);
    expect(el.querySelector('.prompt-user')!.textContent).toBe('jxrxfxre@portfolio');
    expect(el.querySelector('.prompt-cwd')!.textContent).toBe('~/projects');
    expect(el.querySelector('.prompt-cmd')!.textContent).toBe('ls');
  });

  it('text 블록 tone 클래스, HTML 은 해석하지 않음', () => {
    const el = renderBlock({ kind: 'text', text: '<b>x</b>', tone: 'error' }, ctx());
    expect(el.className).toBe('blk blk-text tone-error');
    expect(el.textContent).toBe('<b>x</b>');
    expect(el.querySelector('b')).toBeNull();
    expect(renderBlock({ kind: 'text', text: 'a' }, ctx()).className).toBe('blk blk-text');
  });

  it('list 블록: button.entry 와 클릭 콜백', () => {
    const onClick = vi.fn();
    const entries = fixtureTree.children.map((c) => ({ name: c.name, path: c.path, summary: c.meta.summary }));
    const el = renderBlock({ kind: 'list', entries }, ctx(onClick));
    const buttons = el.querySelectorAll('button.entry');
    expect(el.className).toBe('blk blk-list');
    expect(buttons).toHaveLength(5);
    expect(buttons[2]!.querySelector('.entry-name')!.textContent).toBe('projects/');
    expect(buttons[2]!.querySelector('.entry-summary')!.textContent).toBe('프로젝트');
    (buttons[2] as HTMLButtonElement).click();
    expect(onClick).toHaveBeenCalledWith(entries[2]);
  });

  it('doc 블록은 렌더러 결과를 담는다', () => {
    const el = renderBlock({ kind: 'doc', node: fixtureTree.children[0]! }, ctx());
    expect(el.className).toBe('blk blk-doc');
    expect(el.querySelector('article.doc.doc--about')).not.toBeNull();
  });

  it('렌더러가 실패하면 원문 pre 로 대체', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const broken: BlockContext = { docs: { render: () => { throw new Error('x'); } }, dev: true, onEntryClick: () => {} };
    const el = renderBlock({ kind: 'doc', node: fixtureTree.children[0]! }, broken);
    expect(el.querySelector('article.doc .doc-body pre')!.textContent).toContain('샘플 소개');
    warn.mockRestore();
  });

  it('list: TODO(user) summary 는 배포 모드에서 숨기고 dev 에서는 .todo 배지 (S5)', () => {
    const entries: ListEntry[] = [{ name: 'about', path: '/about', summary: 'TODO(user): 소개' }];
    const prod = renderBlock({ kind: 'list', entries }, { ...ctx(), dev: false });
    expect(prod.textContent).not.toContain('TODO');
    expect(prod.querySelector('.entry-summary')).toBeNull();
    const dev = renderBlock({ kind: 'list', entries }, ctx());
    expect(dev.querySelector('.entry-summary .todo')?.textContent).toBe('TODO(user): 소개');
  });
});
