// [LOCKED] E·F 가 문서 렌더링을 단독으로 확인하는 페이지. /portfolio/preview/doc.html
// 실제 content/ 파일을 frontmatter 간이 파싱으로 읽어 모든 문서를 한 화면에 렌더링한다.
import '../styles/base.css';
import '../styles/doc.css';
import '../styles/doc-sections.css';
import type { DocMeta, VNode } from '../types';
import { createDocRenderer } from '../doc/render';

const files = import.meta.glob('/content/**/index.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

function quickParse(raw: string): { meta: DocMeta; body: string } {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?/);
  const meta: Record<string, unknown> = { title: '', order: 0, type: 'list' };
  if (m) {
    for (const line of m[1].split('\n')) {
      const kv = line.match(/^(\w+):\s*(.*?)\s*(#.*)?$/);
      if (!kv) continue;
      const [, k, v] = kv;
      meta[k] = v.startsWith('[') ? v.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean) : k === 'order' ? Number(v) : v;
    }
  }
  return { meta: meta as DocMeta, body: m ? raw.slice(m[0].length) : raw };
}

const dev = new URLSearchParams(location.search).get('mode') !== 'prod';
const renderer = createDocRenderer();
const mount = document.getElementById('app')!;
const toggle = document.createElement('p');
toggle.innerHTML = `mode: <b>${dev ? 'dev' : 'prod'}</b> — <a href="?mode=${dev ? 'prod' : 'dev'}">switch</a>`;
mount.appendChild(toggle);

for (const [path, raw] of Object.entries(files).sort()) {
  const { meta, body } = quickParse(raw);
  const dir = path.replace(/^\/content/, '').replace(/\/index\.md$/, '') || '/';
  const node: VNode = { name: dir.split('/').pop() ?? '', path: dir, meta, body, children: [] };
  const section = document.createElement('section');
  section.style.cssText = 'border-top:1px dashed var(--muted,#666);padding:16px 0';
  const label = document.createElement('code');
  label.textContent = `${dir}  (type: ${meta.type})`;
  section.append(label, renderer.render(node, { dev }));
  mount.appendChild(section);
}
