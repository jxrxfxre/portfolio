// 소유: F (doc-sections)
// about: 제목·한 줄 소개 헤더 + 본문. `## 핵심 역량` 의 `###` 항목들은 카드 그리드로.
// 카드 = 제목 / 설명 / 도구 태그. 항목 형식: `### 제목` + `- 설명: …` `- 도구: a, b, c`
import type { DocTemplate, DocTemplateContext } from '../../types';
import { wrap } from './_wrap';
import { blocksOf, el, hasContent, hasTodo, moveChildren, removeLeadingChars, titleOf, todoBadge, trimLeading, unwrapParagraph } from './list';

const SKILL_HEADING = /핵심\s*역량/;
const LABEL_DESC = /^\s*설명\s*[:：]\s*/;
const LABEL_TOOLS = /^\s*도구\s*[:：]\s*/;

export const aboutTemplate: DocTemplate = (ctx) => {
  const root = wrap(ctx);
  root.insertBefore(header(ctx), root.firstChild);

  const blocks = blocksOf(ctx.body);
  const out: Element[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    out.push(b);
    if (b.tagName !== 'H2' || !SKILL_HEADING.test(b.textContent ?? '')) continue;

    // 다음 h2 전까지를 카드로 바꾼다
    const section: Element[] = [];
    while (i + 1 < blocks.length && blocks[i + 1].tagName !== 'H2') section.push(blocks[++i]);
    const cards = toCards(section, ctx.dev);
    // 남은 카드가 없으면 배포 모드에서 섹션 제목도 숨긴다
    if (!ctx.dev && !cards.some(hasContent)) out.pop();
    out.push(...cards);
  }
  ctx.body.replaceChildren(...out);
  return root;
};

function header(ctx: DocTemplateContext): HTMLElement {
  const head = el('header', 'doc-header', [titleOf(ctx)]);
  const summary = String(ctx.node.meta.summary ?? '').trim();
  if (summary) {
    if (!hasTodo(summary)) head.appendChild(el('p', 'doc-lead', [summary]));
    else if (ctx.dev) head.appendChild(el('p', 'doc-lead', [todoBadge(summary)]));
  }
  return head;
}

/** 역량 섹션 블록들 → [h3 앞 블록들..., .cards] */
function toCards(section: Element[], dev: boolean): Element[] {
  const lead: Element[] = [];
  const grid = el('div', 'cards');
  let card: { title: Element; rest: Element[] } | null = null;
  const flush = () => {
    if (!card) return;
    const built = buildCard(card.title, card.rest, dev);
    if (built) grid.appendChild(built);
    card = null;
  };
  for (const b of section) {
    if (b.tagName === 'H3') {
      flush();
      card = { title: b, rest: [] };
    } else if (card) card.rest.push(b);
    else lead.push(b);
  }
  flush();
  return grid.children.length ? [...lead, grid] : lead;
}

function buildCard(h3: Element, rest: Element[], dev: boolean): HTMLElement | null {
  // 제목이 TODO 인 카드는 배포 모드에서 통째로 숨긴다
  if (!hasContent(h3) || (!dev && hasTodo(h3))) return null;

  const card = el('div', 'card');
  card.appendChild(moveChildren(h3, el('h3', 'card-title')));

  const extra: Element[] = [];
  for (const b of rest) {
    if (b.tagName !== 'UL' && b.tagName !== 'OL') {
      extra.push(b);
      continue;
    }
    for (const li of Array.from(b.children).map(unwrapParagraph)) {
      const text = li.textContent ?? '';
      if (LABEL_DESC.test(text)) {
        removeLeadingChars(li, text.match(LABEL_DESC)![0].length);
        if (hasContent(li)) card.appendChild(moveChildren(li, el('p', 'card-desc')));
      } else if (LABEL_TOOLS.test(text)) {
        removeLeadingChars(li, text.match(LABEL_TOOLS)![0].length);
        const tools = toolTags(li);
        if (tools) card.appendChild(tools);
      } else if (hasContent(li)) {
        extra.push(moveChildren(li, el('p', 'card-note')));
      }
    }
  }
  card.append(...extra);
  return card;
}

/** `a, b, c` → .tags > .tag×n. TODO 가 섞여 있으면 쪼개지 않고 그대로 둔다. */
function toolTags(li: Element): HTMLElement | null {
  trimLeading(li);
  if (!hasContent(li)) return null;
  const tags = el('div', 'tags');
  if (hasTodo(li) || li.children.length > 0) {
    tags.appendChild(moveChildren(li, el('span', 'tags-raw')));
    return tags;
  }
  for (const name of (li.textContent ?? '').split(/\s*[,，、]\s*/)) {
    if (name.trim()) tags.appendChild(el('span', 'tag', [name.trim()]));
  }
  return tags;
}
