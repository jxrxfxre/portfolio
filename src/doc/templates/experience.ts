// 소유: F (doc-sections)
// experience: `### 기간 · 이름` 항목을 세로 타임라인으로. 항목 아래 블록은 그 항목의 설명.
import type { DocTemplate } from '../../types';
import { wrap } from './_wrap';
import { blocksOf, el, hasContent, hasTodo, moveChildren, titleOf } from './list';

const PERIOD_SEP = /\s+[·•|]\s+/;

export const experienceTemplate: DocTemplate = (ctx) => {
  const root = wrap(ctx);
  root.insertBefore(el('header', 'doc-header', [titleOf(ctx)]), root.firstChild);

  const out: Element[] = [];
  let timeline: HTMLOListElement | null = null;
  let item: HTMLElement | null = null;

  for (const b of blocksOf(ctx.body)) {
    if (b.tagName === 'H3') {
      item = null;
      // 제목이 TODO 인 항목은 배포 모드에서 통째로 숨긴다 (이어지는 설명도)
      if (!hasContent(b) || (!ctx.dev && hasTodo(b))) {
        item = el('li'); // 버리는 자리
        continue;
      }
      if (!timeline) out.push((timeline = el('ol', 'timeline')));
      item = el('li', 'tl-item', [el('span', 'tl-dot')]);
      item.append(...headParts(b));
      timeline.appendChild(item);
    } else if (b.tagName === 'H2' || b.tagName === 'H1') {
      timeline = null;
      item = null;
      out.push(b);
    } else if (item) {
      let desc = item.querySelector(':scope > .tl-body');
      if (!desc) item.appendChild((desc = el('div', 'tl-body')));
      desc.appendChild(b);
    } else {
      out.push(b);
    }
  }
  ctx.body.replaceChildren(...out);
  return root;
};

/** `### 2024.03 – 2024.12 · UMC` → .tl-period + .tl-name. TODO 가 섞여 있으면 나누지 않는다. */
function headParts(h3: Element): HTMLElement[] {
  const text = h3.textContent ?? '';
  const m = text.match(PERIOD_SEP);
  if (!m || m.index === undefined || hasTodo(h3) || h3.children.length > 0) {
    return [moveChildren(h3, el('h3', 'tl-name'))];
  }
  return [
    el('span', 'tl-period', [text.slice(0, m.index).trim()]),
    el('h3', 'tl-name', [text.slice(m.index + m[0].length).trim()]),
  ];
}
