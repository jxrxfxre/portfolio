// 소유: F (doc-sections)
// skills: `##` 그룹별로 `- **기술** — 설명` 항목을 기술 이름 칸 / 설명 칸으로 정렬.
import type { DocTemplate } from '../../types';
import { wrap } from './_wrap';
import { blocksOf, el, hasContent, moveChildren, removeLeadingChars, titleOf, unwrapParagraph } from './list';

/** 기술 이름 뒤 구분자: — – - : (앞뒤 공백 포함) */
const SEPARATOR = /^\s*(?:[—–-]+|[:：])?\s*/;

export const skillsTemplate: DocTemplate = (ctx) => {
  const root = wrap(ctx);
  root.insertBefore(el('header', 'doc-header', [titleOf(ctx)]), root.firstChild);

  const blocks = blocksOf(ctx.body);
  const out: Element[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.tagName !== 'H2') {
      out.push(isList(b) ? toSkillList(b) : b);
      continue;
    }
    const group: Element[] = [];
    while (i + 1 < blocks.length && blocks[i + 1].tagName !== 'H2') group.push(blocks[++i]);
    // 내용 없는 그룹: 배포 모드에서 숨김, dev 에서는 제목만 두고 비어 있음을 표시
    if (!group.some(hasContent)) {
      if (ctx.dev) out.push(el('section', 'skill-group skill-group--empty', [b, el('p', 'skill-empty', ['(empty)'])]));
      continue;
    }
    out.push(el('section', 'skill-group', [b, ...group.map((g) => (isList(g) ? toSkillList(g) : g))]));
  }
  ctx.body.replaceChildren(...out);
  return root;
};

function isList(b: Element): boolean {
  return b.tagName === 'UL' || b.tagName === 'OL';
}

function toSkillList(list: Element): HTMLElement {
  const rows = el('div', 'skill-list');
  for (const li of Array.from(list.children).map(unwrapParagraph)) {
    if (!hasContent(li)) continue;
    const first = li.firstChild;
    const nameEl =
      first instanceof Element && (first.tagName === 'STRONG' || first.tagName === 'B') ? first : null;

    const row = el('div', 'skill-row');
    if (nameEl) {
      li.removeChild(nameEl);
      const sep = (li.textContent ?? '').match(SEPARATOR)?.[0].length ?? 0;
      if (sep) removeLeadingChars(li, sep);
      row.append(moveChildren(nameEl, el('span', 'skill-name')), moveChildren(li, el('span', 'skill-desc')));
    } else {
      // 형식이 다른 항목은 설명 칸만 쓴다
      row.append(el('span', 'skill-name'), moveChildren(li, el('span', 'skill-desc')));
    }
    rows.appendChild(row);
  }
  return rows;
}
