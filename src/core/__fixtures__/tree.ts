// [LOCKED] 테스트·mock 공용 고정 트리
import type { VNode } from '../../types';

const leaf = (name: string, parent: string, order: number, type: VNode['meta']['type'], body: string): VNode => ({
  name,
  path: `${parent === '/' ? '' : parent}/${name}`,
  meta: { title: name, order, type, summary: `${name} summary` },
  body,
  children: [],
});

export const fixtureTree: VNode = {
  name: '',
  path: '/',
  meta: { title: 'home', order: 0, type: 'list' },
  body: '',
  children: [
    leaf('about', '/', 1, 'about', '## 소개\n샘플 소개 문장.\n\n## 핵심 역량\n### 역량 A\n- 설명: 샘플'),
    leaf('skills', '/', 2, 'skills', '## Backend\n- **Spring** — 샘플'),
    {
      name: 'projects',
      path: '/projects',
      meta: { title: 'Projects', order: 3, type: 'list', summary: '프로젝트' },
      body: '',
      children: [
        {
          ...leaf('alpha', '/projects', 1, 'project', '## 개요\n알파 프로젝트.\n\n## 트러블슈팅\nTODO(user): 채우기'),
          meta: { title: 'Alpha', order: 1, type: 'project', summary: '알파', team: '개인', stack: ['Python'] },
        },
        {
          ...leaf('beta', '/projects', 2, 'project', '## 개요\n베타 프로젝트.'),
          meta: { title: 'Beta', order: 2, type: 'project', summary: '베타', team: '7인', stack: ['React'] },
        },
      ],
    },
    leaf('experience', '/', 4, 'experience', '### 2025 · 샘플 활동\n- 내용'),
    leaf('contact', '/', 5, 'contact', '- email: sample@example.com'),
  ],
};
