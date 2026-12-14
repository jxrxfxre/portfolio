import { describe, expect, it } from 'vitest';
import type { OutputBlock, VNode } from '../types';
import { fixtureTree } from './__fixtures__/tree';
import { HELP_TEXT, createShell } from './shell';

const sh = () => createShell(fixtureTree);
const withSummary = (summary: string | undefined): VNode => ({
  ...fixtureTree,
  meta: { ...fixtureTree.meta, summary },
});
const err = (t: string): OutputBlock[] => [{ kind: 'text', text: t, tone: 'error' }];

describe('help', () => {
  it('PLAN §1-3 의 고정 문구를 muted text 블록 하나로', () => {
    const r = sh().exec('help');
    expect(r.blocks).toEqual([{ kind: 'text', text: HELP_TEXT, tone: 'muted' }]);
    expect(HELP_TEXT).toBe(
      [
        'available commands:',
        '  ls [path]   list directories',
        '  cd [path]   open a directory',
        '  pwd         print current directory',
        '  history     show command history',
        '  whoami      who am I',
        '  clear       clear the screen',
        "tip: type 'ls' to start, or click any item.",
      ].join('\n'),
    );
  });
});

describe('ls', () => {
  it('cwd 의 하위 목록 (name, path, summary)', () => {
    const r = sh().exec('ls');
    expect(r.blocks).toHaveLength(1);
    const b = r.blocks[0];
    expect(b.kind).toBe('list');
    if (b.kind !== 'list') return;
    expect(b.entries.map((e) => e.name)).toEqual(['about', 'skills', 'projects', 'experience', 'contact']);
    expect(b.entries[2]).toEqual({ name: 'projects', path: '/projects', summary: '프로젝트' });
  });

  it('경로 인자', () => {
    const r = sh().exec('ls projects/');
    expect(r.blocks).toEqual([
      {
        kind: 'list',
        entries: [
          { name: 'alpha', path: '/projects/alpha', summary: '알파' },
          { name: 'beta', path: '/projects/beta', summary: '베타' },
        ],
      },
    ]);
  });

  it('cwd 는 바뀌지 않는다', () => {
    const s = sh();
    s.exec('ls projects');
    expect(s.cwd).toBe('/');
  });

  it('하위가 없으면 빈 결과', () => {
    expect(sh().exec('ls about').blocks).toEqual([]);
  });

  it('없는 경로', () => {
    expect(sh().exec('ls nope').blocks).toEqual(err('ls: no such directory: nope'));
    expect(sh().exec('ls ~nope').blocks).toEqual(err('ls: no such directory: ~nope'));
  });
});

describe('cd', () => {
  it('doc 블록 + (자식이 있으면) list 블록, cwd 갱신', () => {
    const s = sh();
    const r = s.exec('cd projects');
    expect(s.cwd).toBe('/projects');
    expect(r.blocks).toHaveLength(2);
    expect(r.blocks[0]).toEqual({ kind: 'doc', node: fixtureTree.children[2] });
    expect(r.blocks[1].kind).toBe('list');
  });

  it('자식이 없으면 doc 블록만', () => {
    const s = sh();
    const r = s.exec('cd projects/alpha');
    expect(s.cwd).toBe('/projects/alpha');
    expect(r.blocks).toHaveLength(1);
    expect(r.blocks[0]).toMatchObject({ kind: 'doc', node: { path: '/projects/alpha' } });
  });

  it('인자가 없으면 ~ 로', () => {
    const s = sh();
    s.exec('cd projects');
    const r = s.exec('cd');
    expect(s.cwd).toBe('/');
    expect(r.blocks[0]).toEqual({ kind: 'doc', node: fixtureTree });
  });

  it('.. 와 상대·절대 경로', () => {
    const s = sh();
    s.exec('cd ~/projects/alpha');
    s.exec('cd ../beta');
    expect(s.cwd).toBe('/projects/beta');
    s.exec('cd /about');
    expect(s.cwd).toBe('/about');
    s.exec('cd ../../..');
    expect(s.cwd).toBe('/');
  });

  it('없는 경로면 오류, cwd 유지', () => {
    const s = sh();
    s.exec('cd projects');
    expect(s.exec('cd gamma').blocks).toEqual(err('cd: no such directory: gamma'));
    expect(s.cwd).toBe('/projects');
  });
});

describe('pwd', () => {
  it('~ 형식으로 현재 경로', () => {
    const s = sh();
    expect(s.exec('pwd').blocks).toEqual([{ kind: 'text', text: '~' }]);
    s.exec('cd projects/alpha');
    expect(s.exec('pwd').blocks).toEqual([{ kind: 'text', text: '~/projects/alpha' }]);
  });
});

describe('clear', () => {
  it('빈 블록 + clear 플래그', () => {
    expect(sh().exec('clear')).toEqual({ blocks: [], clear: true });
  });
});

describe('whoami', () => {
  it('루트 summary', () => {
    const r = createShell(withSummary('백엔드 개발자')).exec('whoami');
    expect(r.blocks).toEqual([{ kind: 'text', text: '백엔드 개발자' }]);
  });

  it('summary 가 없거나 비었거나 TODO 면 jxrxfxre', () => {
    for (const s of [undefined, '', '  ', 'TODO(user): 한 줄 자기소개']) {
      expect(createShell(withSummary(s)).exec('whoami').blocks).toEqual([{ kind: 'text', text: 'jxrxfxre' }]);
    }
  });
});

describe('history', () => {
  it('history() 는 빈 줄을 뺀 입력 이력 (trim)', () => {
    const s = sh();
    s.exec('  ls  ');
    s.exec('');
    s.exec('   ');
    s.exec('cd projects');
    s.exec('nope');
    expect(s.history()).toEqual(['ls', 'cd projects', 'nope']);
  });

  it('history 명령은 번호 붙은 목록 (자기 자신 포함)', () => {
    const s = sh();
    s.exec('ls');
    s.exec('pwd');
    const r = s.exec('history');
    expect(r.blocks).toEqual([{ kind: 'text', text: '  1  ls\n  2  pwd\n  3  history' }]);
  });

  it('반환값을 바꿔도 내부 이력은 그대로', () => {
    const s = sh();
    s.exec('ls');
    s.history().push('x');
    expect(s.history()).toEqual(['ls']);
  });
});

describe('입력 처리', () => {
  it('빈 입력 → 빈 결과', () => {
    expect(sh().exec('')).toEqual({ blocks: [] });
    expect(sh().exec('   \t ')).toEqual({ blocks: [] });
  });

  it('앞뒤 공백 무시, 인자 여러 개면 첫 인자만', () => {
    const s = sh();
    s.exec('   cd   projects   about  ');
    expect(s.cwd).toBe('/projects');
  });

  it('없는 명령은 command not found (cat 포함)', () => {
    expect(sh().exec('cat about').blocks).toEqual(err("command not found: cat — type 'help'"));
    expect(sh().exec('rm -rf /').blocks).toEqual(err("command not found: rm — type 'help'"));
    expect(sh().exec('LS').blocks).toEqual(err("command not found: LS — type 'help'"));
  });

  it('Object 프로토타입 이름도 command not found', () => {
    expect(sh().exec('toString').blocks).toEqual(err("command not found: toString — type 'help'"));
    expect(sh().exec('constructor').blocks).toEqual(err("command not found: constructor — type 'help'"));
  });
});

describe('complete', () => {
  it('첫 토큰은 명령 이름', () => {
    const s = sh();
    expect(s.complete('c')).toEqual(['cd', 'clear']);
    expect(s.complete('wh')).toEqual(['whoami']);
    expect(s.complete('x')).toEqual([]);
    expect(s.complete('')).toEqual(['help', 'ls', 'cd', 'pwd', 'clear', 'history', 'whoami']);
  });

  it('그 다음 토큰은 cwd 기준 하위 디렉터리 이름 + /', () => {
    const s = sh();
    expect(s.complete('cd proj')).toEqual(['projects/']);
    expect(s.complete('ls ')).toEqual(['about/', 'skills/', 'projects/', 'experience/', 'contact/']);
    expect(s.complete('cd zzz')).toEqual([]);
  });

  it('경로가 섞인 토큰', () => {
    const s = sh();
    expect(s.complete('cd projects/a')).toEqual(['projects/alpha/']);
    expect(s.complete('cd ~/projects/')).toEqual(['~/projects/alpha/', '~/projects/beta/']);
    expect(s.complete('cd nope/a')).toEqual([]);
  });

  it('cwd 를 따른다', () => {
    const s = sh();
    s.exec('cd projects');
    expect(s.complete('cd b')).toEqual(['beta/']);
    expect(s.complete('cd ../ab')).toEqual(['../about/']);
  });
});
