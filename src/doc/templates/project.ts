// 소유: E (doc-core)
// 헤더 카드(title, summary, period·team·role, repo/demo 링크, stack 태그) + body
// TODO 인 필드: prod 에서 생략, dev 에서 배지
import type { DocTemplate } from '../../types';
import { displayTitle, isTodo, todoBadge } from '../render';
import { wrap } from './_wrap';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function stackOf(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((s) => String(s).trim()).filter(Boolean);
  const s = str(v);
  return s ? [s] : [];
}

export const projectTemplate: DocTemplate = (ctx) => {
  const { node, dev } = ctx;
  const meta = node.meta;
  const root = wrap(ctx);
  const header = el('header', 'doc-header');

  // 제목: TODO 면 디렉터리 이름 (dev 에서는 배지를 덧붙인다)
  const h1 = el('h1', 'doc-title', displayTitle(node));
  if (dev && isTodo(meta.title)) h1.append(' ', todoBadge(str(meta.title)));
  header.appendChild(h1);

  const summary = str(meta.summary);
  if (summary && (dev || !isTodo(summary))) {
    const p = el('p', 'doc-summary');
    if (isTodo(summary)) p.appendChild(todoBadge(summary));
    else p.textContent = summary;
    header.appendChild(p);
  }

  // period · team · role · repo · demo
  const metaRow = el('div', 'doc-meta');
  for (const key of ['period', 'team', 'role'] as const) {
    const v = str(meta[key]);
    if (!v || (!dev && isTodo(v))) continue;
    const item = el('span', 'doc-meta-item');
    item.appendChild(el('span', 'doc-meta-key', key));
    item.appendChild(isTodo(v) ? todoBadge(v) : el('span', 'doc-meta-value', v));
    metaRow.appendChild(item);
  }
  for (const key of ['repo', 'demo'] as const) {
    const v = str(meta[key]);
    if (!v || (!dev && isTodo(v))) continue;
    if (isTodo(v)) {
      const item = el('span', 'doc-meta-item');
      item.append(el('span', 'doc-meta-key', key), todoBadge(v));
      metaRow.appendChild(item);
    } else if (/^https?:\/\//i.test(v)) {
      const a = el('a', 'doc-link', `${key} ↗`);
      a.href = v;
      a.target = '_blank';
      a.rel = 'noopener';
      a.title = v;
      metaRow.appendChild(a);
    } else {
      const item = el('span', 'doc-meta-item');
      item.append(el('span', 'doc-meta-key', key), el('span', 'doc-meta-value', v));
      metaRow.appendChild(item);
    }
  }
  if (metaRow.childElementCount) header.appendChild(metaRow);

  // stack 태그
  const stack = stackOf(meta.stack).filter((s) => dev || !isTodo(s));
  if (stack.length) {
    const tags = el('ul', 'doc-tags');
    tags.setAttribute('aria-label', 'stack');
    for (const s of stack) {
      const li = el('li', 'tag');
      if (isTodo(s)) li.appendChild(todoBadge(s));
      else li.textContent = s;
      tags.appendChild(li);
    }
    header.appendChild(tags);
  }

  root.insertBefore(header, ctx.body);
  return root;
};
