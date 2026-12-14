// 소유: E (doc-core)
import type { DocRenderer } from '../types';
import { templates } from './templates';

export function createDocRenderer(): DocRenderer {
  return {
    render(node, opts) {
      // 스텁: 원문을 그대로 보여 준다 (E 가 marked + TODO 처리로 교체)
      const body = document.createElement('div');
      body.className = 'doc-body';
      const pre = document.createElement('pre');
      pre.textContent = node.body;
      body.appendChild(pre);
      return templates[node.meta.type]({ node, body, dev: opts.dev });
    },
  };
}
