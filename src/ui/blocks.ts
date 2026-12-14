// 소유: C (ui-terminal)
import type { DocRenderer, ListEntry, OutputBlock } from '../types';
import { isTodo } from '../doc/render';

export interface BlockContext {
  docs: DocRenderer;
  dev: boolean;
  onEntryClick: (entry: ListEntry) => void;
}

export const PROMPT_USER = 'jxrxfxre@portfolio';

/** '/' → '~', '/projects' → '~/projects' */
export function displayCwd(path: string): string {
  return path === '/' ? '~' : `~${path}`;
}

/** PLAN §1-2: 항목의 부모가 현재 경로면 `cd <이름>`, 아니면 `cd ~/<절대경로>` */
export function entryCommand(entry: ListEntry, cwd: string): string {
  const parent = entry.path.slice(0, entry.path.lastIndexOf('/')) || '/';
  return parent === cwd ? `cd ${entry.name}` : `cd ${displayCwd(entry.path)}`;
}

function span(className: string, text: string): HTMLSpanElement {
  const el = document.createElement('span');
  el.className = className;
  el.textContent = text;
  return el;
}

/** 프롬프트 span 들 (.prompt-user .prompt-sep .prompt-cwd .prompt-sym). 블록과 입력 줄이 같이 쓴다 */
export function promptParts(cwd: string): HTMLSpanElement[] {
  return [
    span('prompt-user', PROMPT_USER),
    span('prompt-sep', ':'),
    span('prompt-cwd', displayCwd(cwd)),
    span('prompt-sym', '$'),
  ];
}

function blk(kind: string): HTMLDivElement {
  const el = document.createElement('div');
  el.className = `blk blk-${kind}`;
  return el;
}

export function renderBlock(block: OutputBlock, ctx: BlockContext): HTMLElement {
  switch (block.kind) {
    case 'prompt': {
      const el = blk('prompt');
      el.append(...promptParts(block.cwd), span('prompt-cmd', block.command));
      return el;
    }
    case 'text': {
      const el = blk('text');
      if (block.tone && block.tone !== 'normal') el.classList.add(`tone-${block.tone}`);
      el.textContent = block.text;
      return el;
    }
    case 'list': {
      const el = blk('list');
      for (const entry of block.entries) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'entry';
        btn.appendChild(span('entry-name', `${entry.name}/`));
        // summary 가 TODO(user) 면 배포 모드에서 숨기고 dev 에서는 배지로 표시 (PLAN §3, S5 통합 수정)
        if (entry.summary && !isTodo(entry.summary)) btn.appendChild(span('entry-summary', entry.summary));
        else if (entry.summary && ctx.dev) {
          const s = span('entry-summary', '');
          s.appendChild(span('todo', entry.summary));
          btn.appendChild(s);
        }
        // PLAN-2 §2-5: 포커스를 가져가지 않아 가상 키보드가 뜨지 않게
        btn.addEventListener('pointerdown', (e) => e.preventDefault());
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          ctx.onEntryClick(entry);
        });
        el.appendChild(btn);
      }
      return el;
    }
    case 'doc': {
      const el = blk('doc');
      el.appendChild(renderDoc(block, ctx));
      return el;
    }
  }
}

function renderDoc(block: Extract<OutputBlock, { kind: 'doc' }>, ctx: BlockContext): HTMLElement {
  try {
    return ctx.docs.render(block.node, { dev: ctx.dev });
  } catch (err) {
    // 렌더러(템플릿)가 아직 없거나 실패해도 터미널은 계속 동작하게 원문으로 대체
    console.warn('[terminal] doc render failed, showing raw body:', err);
    const article = document.createElement('article');
    article.className = `doc doc--${block.node.meta.type}`;
    const body = document.createElement('div');
    body.className = 'doc-body';
    const pre = document.createElement('pre');
    pre.textContent = block.node.body;
    body.appendChild(pre);
    article.appendChild(body);
    return article;
  }
}
