// 소유: F (doc-sections)
// contact: `- key: value` 를 key / value 두 칸으로 정렬. 값이 URL·이메일이면 링크.
import type { DocTemplate } from '../../types';
import { wrap } from './_wrap';
import { blocksOf, el, hasContent, hasTodo, moveChildren, removeLeadingChars, titleOf, trimLeading, unwrapParagraph } from './list';

const KEY = /^\s*([^:：\s][^:：]{0,30}?)\s*[:：]/;
const EMAIL = /^(?:mailto:)?([\w.+-]+@[\w-]+(?:\.[\w-]+)+)$/i;
const URL_RE = /^https?:\/\/\S+$/i;
const BARE_URL = /^(?:www\.)?[\w-]+(?:\.[\w-]+)+(?:\/\S*)?$/i; // github.com/xxx

export const contactTemplate: DocTemplate = (ctx) => {
  const root = wrap(ctx);
  root.insertBefore(el('header', 'doc-header', [titleOf(ctx)]), root.firstChild);

  const out = blocksOf(ctx.body).map((b) => (b.tagName === 'UL' || b.tagName === 'OL' ? toContactList(b) : b));
  ctx.body.replaceChildren(...out.filter((b): b is Element => b !== null));
  return root;
};

function toContactList(list: Element): HTMLElement | null {
  const dl = el('dl', 'contact-list');
  for (const li of Array.from(list.children).map(unwrapParagraph)) {
    if (!hasContent(li)) continue;
    const text = li.textContent ?? '';
    const key = text.match(KEY);
    // 링크 안의 `https:` 를 key 로 오인하지 않도록, key 는 첫 텍스트에서만 찾는다
    const firstText = li.firstChild?.nodeType === Node.TEXT_NODE ? (li.firstChild as Text).data : '';
    const row: HTMLElement[] = [];
    if (key && firstText.length >= key[0].length) {
      removeLeadingChars(li, key[0].length);
      trimLeading(li);
      row.push(el('dt', 'contact-key', [key[1]]));
    } else {
      row.push(el('dt', 'contact-key'));
    }
    const dd = moveChildren(li, el('dd', 'contact-val'));
    linkify(dd);
    row.push(dd);
    dl.append(...row);
  }
  return dl.children.length ? dl : null;
}

/** 값 전체가 URL·이메일인 평문이면 링크로 바꾼다. 이미 링크거나 TODO 면 그대로. */
function linkify(dd: HTMLElement): void {
  if (hasTodo(dd) || dd.querySelector('a') || dd.children.length > 0) return;
  const value = (dd.textContent ?? '').trim();
  let href: string | null = null;
  const email = value.match(EMAIL);
  if (email) href = `mailto:${email[1]}`;
  else if (URL_RE.test(value)) href = value;
  else if (BARE_URL.test(value)) href = `https://${value}`;
  if (!href) return;

  const a = el('a', undefined, [email ? email[1] : value]);
  a.href = href;
  if (!email) {
    a.target = '_blank';
    a.rel = 'noopener';
  }
  dd.replaceChildren(a);
}
