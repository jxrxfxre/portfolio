# F — doc-sections: 나머지 템플릿

소유: `src/doc/templates/{about,skills,experience,contact,list}.ts`, `src/styles/doc-sections.css`
확인: `npm run dev` → `/portfolio/preview/doc.html`

각 템플릿은 `wrap(ctx)` 로 루트를 만든 뒤, 받은 `body`(이미 TODO 처리된 DOM)를 재구성한다. E 의 render 가 아직 스텁이면 body 가 `<pre>` 이므로, 개발 중에는 템플릿 안에서 임시로 `marked` 를 직접 호출해도 된다. 단, 완료 전에 반드시 제거한다.

- `about`: `## 소개` 문단, `## 핵심 역량` 의 `###` 항목들을 카드 그리드(카드 = 제목 / 설명 / 도구 태그)로
- `skills`: `##` 그룹별로 `- **기술** — 설명` 항목을 기술 이름 칸과 설명 칸으로 정렬
- `experience`: `### 기간 · 이름` 항목을 세로 타임라인으로
- `contact`: `- key: value` 를 `key  value` 형식으로 정렬, 값이 URL·이메일이면 링크
- `list`: body 그대로 (비어 있으면 아무것도 렌더링하지 않음)
- `doc-sections.css`: 위 레이아웃. 390px 에서 카드 1열.

완료: 미리보기에서 5개 type 이 두 모드 모두 정상, 임시 marked 호출 제거, typecheck 통과
