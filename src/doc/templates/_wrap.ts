// [LOCKED] 템플릿 공용: 루트 요소 생성. 모든 템플릿의 루트는 .doc.doc--<type>
import type { DocTemplateContext } from '../../types';

export function wrap(ctx: DocTemplateContext): HTMLElement {
  const root = document.createElement('article');
  root.className = `doc doc--${ctx.node.meta.type}`;
  root.appendChild(ctx.body);
  return root;
}
