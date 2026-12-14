import { describe, expect, it } from 'vitest';
import { fixtureTree } from './__fixtures__/tree';
import { displayPath, findNode, resolvePath } from './path';

describe('resolvePath', () => {
  it.each([
    ['/', '~', '/'],
    ['/projects', '~', '/'],
    ['/projects', '~/', '/'],
    ['/', '~/projects', '/projects'],
    ['/about', '~/projects/alpha/', '/projects/alpha'],
    ['/projects', '/about', '/about'],
    ['/projects', '/', '/'],
    ['/', 'projects', '/projects'],
    ['/', 'projects/', '/projects'],
    ['/', './projects', '/projects'],
    ['/projects', './alpha', '/projects/alpha'],
    ['/projects', 'alpha/', '/projects/alpha'],
    ['/projects', '.', '/projects'],
    ['/projects', '', '/projects'],
    ['/projects/alpha', '..', '/projects'],
    ['/projects/alpha', '../..', '/'],
    ['/projects/alpha', '../beta', '/projects/beta'],
    ['/projects', 'alpha/../beta', '/projects/beta'],
    ['/projects', 'a//b', '/projects/a/b'],
  ])('cwd=%s input=%s → %s', (cwd, input, expected) => {
    expect(resolvePath(cwd, input)).toBe(expected);
  });

  it('루트 위로는 올라가지 않는다', () => {
    expect(resolvePath('/', '..')).toBe('/');
    expect(resolvePath('/', '../../..')).toBe('/');
    expect(resolvePath('/projects', '../../about')).toBe('/about');
    expect(resolvePath('/', '~/..')).toBe('/');
  });

  it('~user 형식은 null', () => {
    expect(resolvePath('/', '~root')).toBeNull();
    expect(resolvePath('/', '~projects')).toBeNull();
  });

  it('존재 여부는 따지지 않는다', () => {
    expect(resolvePath('/', 'nope/deeper')).toBe('/nope/deeper');
  });
});

describe('displayPath', () => {
  it('루트는 ~, 나머지는 ~ 접두', () => {
    expect(displayPath('/')).toBe('~');
    expect(displayPath('/projects')).toBe('~/projects');
    expect(displayPath('/projects/alpha')).toBe('~/projects/alpha');
  });
});

describe('findNode', () => {
  it('경로로 노드를 찾는다', () => {
    expect(findNode(fixtureTree, '/')).toBe(fixtureTree);
    expect(findNode(fixtureTree, '/projects')?.meta.title).toBe('Projects');
    expect(findNode(fixtureTree, '/projects/alpha')?.meta.title).toBe('Alpha');
  });

  it('없으면 null', () => {
    expect(findNode(fixtureTree, '/nope')).toBeNull();
    expect(findNode(fixtureTree, '/projects/gamma')).toBeNull();
    expect(findNode(fixtureTree, '/about/x')).toBeNull();
  });
});
