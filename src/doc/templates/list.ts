// 소유: F (doc-sections)
// list 템플릿 + F 템플릿(about/skills/experience/contact) 공용 도우미
import type { DocTemplate, DocTemplateContext } from '../../types';
import { wrap } from './_wrap';

const TODO_MARK = 'TODO(user)';

/** 요소·문자열에 TODO 표시가 있는지 (dev 의 .todo 배지 포함) */
export function hasTodo(target: Element | string | undefined | null): boolean {
  if (target == null) return false;
  if (typeof target === 'string') return target.includes(TODO_MARK);
  return target.textContent?.includes(TODO_MARK) === true || target.querySelector('.todo') !== null;
}

/** 본문에 보여 줄 내용이 있는지 (공백·주석만이면 false) */
export function hasContent(el: Element): boolean {
  if ((el.textContent ?? '').trim() !== '') return true;
  return el.querySelector('img, svg, video, iframe, hr, table') !== null;
}

/**
 * body 의 블록 요소들을 평탄하게 꺼낸다.
 * render 가 h2 섹션을 <section> 이나 클래스 없는 <div> 로 감쌌더라도 같은 순서로 나온다.
 */
export function blocksOf(body: HTMLElement): Element[] {
  const out: Element[] = [];
  const walk = (parent: Element) => {
    for (const child of Array.from(parent.children)) {
      const tag = child.tagName;
      if (tag === 'SECTION' || (tag === 'DIV' && child.className === '')) walk(child);
      else out.push(child);
    }
  };
  walk(body);
  return out;
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  children: (Node | string)[] = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

/** 요소 앞쪽 텍스트에서 n 글자를 지운다 (여러 텍스트 노드·인라인 요소에 걸쳐도 됨) */
export function removeLeadingChars(root: Node, n: number): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let left = n;
  while (left > 0) {
    const t = walker.nextNode() as Text | null;
    if (!t) break;
    const len = t.data.length;
    t.data = t.data.slice(Math.min(left, len));
    left -= Math.min(left, len);
  }
}

/** 앞쪽 공백 제거 */
export function trimLeading(root: Node): void {
  const lead = (root.textContent ?? '').match(/^\s*/)?.[0].length ?? 0;
  if (lead) removeLeadingChars(root, lead);
}

/** 요소의 자식 노드들을 새 컨테이너로 옮긴다 */
export function moveChildren<T extends Element>(from: Node, to: T): T {
  while (from.firstChild) to.appendChild(from.firstChild);
  return to;
}

/** 느슨한 리스트(`<li><p>…</p></li>`)의 단일 문단을 벗겨 인라인만 남긴다 */
export function unwrapParagraph(li: Element): Element {
  const only = li.children.length === 1 ? li.firstElementChild : null;
  if (only && only.tagName === 'P' && (li.textContent ?? '').trim() === (only.textContent ?? '').trim()) {
    li.replaceChildren(...Array.from(only.childNodes));
  }
  return li;
}

/** .todo 배지 (dev 에서 frontmatter 값 표시용) */
export function todoBadge(text: string): HTMLElement {
  return el('span', 'todo', [text]);
}

/**
 * 문서 제목 h1. title 이 TODO 면 디렉터리 이름으로 대체 (PLAN §3).
 */
export function titleOf(ctx: DocTemplateContext): HTMLElement {
  const raw = String(ctx.node.meta.title ?? '').trim();
  const text = !raw || hasTodo(raw) ? ctx.node.name || '~' : raw;
  return el('h1', 'doc-title', [text]);
}

/** list: body 그대로. 비어 있으면 아무것도 렌더링하지 않는다 (hidden + .doc--empty). */
export const listTemplate: DocTemplate = (ctx) => {
  const root = wrap(ctx);
  if (!hasContent(ctx.body)) {
    root.hidden = true;
    root.classList.add('doc--empty');
  }
  return root;
};
