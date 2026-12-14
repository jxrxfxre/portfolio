// 소유: E (doc-core)
// 마크다운 본문 → DOM → TODO(user) 처리(PLAN §3) → .doc-body → templates[type]
import { Marked } from 'marked';
import type { DocRenderer, VNode } from '../types';
import { templates } from './templates';

/** 콘텐츠에 남겨 둔 "사용자가 채울 자리" 표시 */
export const TODO_MARK = 'TODO(user)';

/** frontmatter 값이 TODO 인지 판정한다. 문자열은 표시가 들어 있으면, 배열은 비어 있지 않고 모든 항목이 TODO 면 true. */
export function isTodo(value: unknown): boolean {
  if (typeof value === 'string') return value.includes(TODO_MARK);
  if (Array.isArray(value)) return value.length > 0 && value.every(isTodo);
  return false;
}

/** dev 모드 배지: <span class="todo">text</span> */
export function todoBadge(text: string): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = 'todo';
  span.textContent = text;
  return span;
}

/** 문서 제목. title 이 비었거나 TODO 면 디렉터리 이름(루트는 '~')으로 대체한다. */
export function displayTitle(node: VNode): string {
  const t = node.meta.title;
  if (typeof t === 'string' && t.trim() && !isTodo(t)) return t;
  return node.name || '~';
}

// ---------------------------------------------------------------------------
// TODO 범위 찾기

/** `TODO(user)` 부터 줄 끝까지. `(TODO(user): …)` 처럼 괄호로 감싸 있으면 괄호까지 포함한다. */
interface Range {
  start: number;
  end: number;
}

function findTodos(text: string): Range[] {
  const out: Range[] = [];
  const re = /TODO\(user\)(?::[^\n]*)?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    let start = m.index;
    let end = m.index + m[0].length;
    if (text[start - 1] === '(') {
      // 괄호 안의 TODO: 짝이 되는 닫는 괄호까지만 TODO 로 본다
      const markEnd = m.index + TODO_MARK.length;
      const close = text.lastIndexOf(')', end - 1);
      if (close >= markEnd) {
        end = close + 1;
        start -= 1;
      } else if (text[end] === ')') {
        end += 1;
        start -= 1;
      }
    }
    out.push({ start, end });
  }
  return out;
}

function textNodes(root: Node): Text[] {
  const out: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) out.push(n as Text);
  return out;
}

function removeComments(root: Node): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_COMMENT);
  const list: Node[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) list.push(n);
  list.forEach((n) => n.parentNode?.removeChild(n));
}

const HEADING = /^H([1-6])$/;
function headingLevel(el: Element | null): number {
  const m = el?.tagName.match(HEADING);
  return m ? Number(m[1]) : 0;
}

/** 제목 뒤의 형제들 중 같은 수준 이하 제목이 나오기 전까지 = 그 섹션 본문 */
function sectionContent(heading: Element): Element[] {
  const level = headingLevel(heading);
  const out: Element[] = [];
  for (let el = heading.nextElementSibling; el; el = el.nextElementSibling) {
    const l = headingLevel(el);
    if (l && l <= level) break;
    out.push(el);
  }
  return out;
}

/** 텍스트도, 의미 있는 빈 요소(이미지·구분선·표 등)도 없는 요소 */
function isBlank(el: Element): boolean {
  if (el.matches('img, hr, table, iframe, video, input')) return false;
  if (el.querySelector('img, hr, table, iframe, video, input')) return false;
  return !(el.textContent ?? '').trim();
}

// ---------------------------------------------------------------------------
// prod: TODO 숨김

/**
 * 원문부터 본문이 아무것도 없는 제목 (요소·주석·텍스트 없음).
 * 예: experience 의 `### 2023~ · 고등부 수학 강사` 처럼 설명 없이 쓴 항목.
 * TODO 를 지워서 비게 된 섹션이 아니므로 prod 에서도 남긴다 (S5 통합 수정).
 */
function isBareHeading(heading: Element): boolean {
  const level = headingLevel(heading);
  for (let n = heading.nextSibling; n; n = n.nextSibling) {
    if (n.nodeType === Node.COMMENT_NODE) return false;
    if (n.nodeType === Node.TEXT_NODE) {
      if ((n.textContent ?? '').trim()) return false;
      continue;
    }
    if (n.nodeType !== Node.ELEMENT_NODE) continue;
    const l = headingLevel(n as Element);
    return l > 0 && l <= level;
  }
  return true;
}

function hideTodos(body: HTMLElement, bare: Set<Element>): void {
  // 1) 제목 자체가 TODO → 그 섹션 전체 (예: "### TODO(user): 역량 1 제목")
  for (const h of Array.from(body.querySelectorAll('h1,h2,h3,h4,h5,h6'))) {
    if (!body.contains(h) || !(h.textContent ?? '').includes(TODO_MARK)) continue;
    sectionContent(h).forEach((el) => el.remove());
    h.remove();
  }

  // 2) 리스트 항목 안의 TODO → 그 항목
  for (const t of textNodes(body)) {
    if (!body.contains(t) || !t.data.includes(TODO_MARK)) continue;
    t.parentElement?.closest('li')?.remove();
  }

  // 3) 나머지(문단 등) → TODO 부분 문자열만 제거
  for (const t of textNodes(body)) {
    const ranges = findTodos(t.data);
    if (!ranges.length) continue;
    let s = t.data;
    for (const r of ranges.reverse()) s = s.slice(0, r.start) + s.slice(r.end);
    t.data = s.replace(/[ \t]+\n/g, '\n');
  }

  // 4) 비어 버린 블록 정리 (안쪽부터)
  const blocks = Array.from(body.querySelectorAll('li, p, ul, ol, blockquote, td, th, tr, thead, tbody')).reverse();
  for (const el of blocks) {
    if (!body.contains(el) || el.matches('td, th')) continue; // 표 칸은 지우면 열이 어긋난다
    if (isBlank(el)) el.remove();
  }

  // 5) 본문이 비어 버린 섹션 → 제목까지 제거 (깊은 수준부터)
  for (let level = 6; level >= 1; level--) {
    for (const h of Array.from(body.querySelectorAll(`h${level}`))) {
      if (bare.has(h) && !(h.textContent ?? '').includes(TODO_MARK)) continue;
      if (sectionContent(h).every(isBlank)) {
        sectionContent(h).forEach((el) => el.remove());
        h.remove();
      }
    }
  }
}

// ---------------------------------------------------------------------------
// dev: TODO 배지

function markTodos(body: HTMLElement): void {
  for (const t of textNodes(body)) {
    const ranges = findTodos(t.data);
    if (!ranges.length) continue;
    const frag = document.createDocumentFragment();
    let pos = 0;
    for (const r of ranges) {
      if (r.start > pos) frag.appendChild(document.createTextNode(t.data.slice(pos, r.start)));
      frag.appendChild(todoBadge(t.data.slice(r.start, r.end)));
      pos = r.end;
    }
    if (pos < t.data.length) frag.appendChild(document.createTextNode(t.data.slice(pos)));
    t.replaceWith(frag);
  }
}

// ---------------------------------------------------------------------------

const md = new Marked({ gfm: true, async: false });

function externalLinks(body: HTMLElement): void {
  for (const a of Array.from(body.querySelectorAll<HTMLAnchorElement>('a[href]'))) {
    if (/^https?:\/\//i.test(a.getAttribute('href') ?? '')) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
  }
}

/** 마크다운 → TODO 처리까지 끝난 .doc-body */
export function renderBody(markdown: string, dev: boolean): HTMLElement {
  const body = document.createElement('div');
  body.className = 'doc-body';
  const tpl = document.createElement('template');
  tpl.innerHTML = md.parse(markdown) as string;
  body.appendChild(tpl.content);

  // 주석을 지우기 전에, 원문부터 본문이 없던 제목을 기록한다
  const bare = new Set(Array.from(body.querySelectorAll('h1,h2,h3,h4,h5,h6')).filter(isBareHeading));
  removeComments(body);
  if (dev) markTodos(body);
  else hideTodos(body, bare);
  externalLinks(body);
  return body;
}

export function createDocRenderer(): DocRenderer {
  return {
    render(node, opts) {
      const body = renderBody(node.body, opts.dev);
      return templates[node.meta.type]({ node, body, dev: opts.dev });
    },
  };
}
