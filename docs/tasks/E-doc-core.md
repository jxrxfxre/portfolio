# E — doc-core: 문서 렌더 엔진 + 프로젝트 템플릿

소유: `src/doc/render.ts`, `src/doc/templates/project.ts`, `src/styles/doc.css`, 각 테스트
확인: `npm run dev` → `/portfolio/preview/doc.html` (`?mode=prod` 로 TODO 숨김 확인)

1. `render.ts`: `marked` 로 본문 → DOM → PLAN §3 의 TODO 처리 → `.doc-body` 로 감싸 `templates[type]` 에 전달
   - TODO 처리는 문자열이 아니라 DOM 단위로 한다 (리스트 항목, `h2` 섹션)
   - `dev=true` 면 TODO 텍스트를 `<span class="todo">` 로 감싼다
   - HTML 주석 제거, 외부 링크에 `target="_blank" rel="noopener"`
   - frontmatter 값의 TODO 여부를 판정하는 함수 `isTodo(value)` 를 export 한다 (F 도 사용)
2. `project.ts`: 헤더 카드(title, summary, period·team·role, stack 태그, repo/demo 링크) + body. TODO 인 필드는 prod 에서 생략, dev 에서 배지.
3. `doc.css`: `.doc` 공통 타이포그래피(제목·문단·리스트·코드·표), `.todo` 배지, `.doc--project` 헤더 카드·태그.
4. 테스트(jsdom): prod 모드 DOM 에 `TODO(user)` 문자열이 0개, 섹션·항목·필드 단위 숨김, dev 배지.

완료: 미리보기에서 4개 프로젝트가 두 모드 모두 정상, 테스트 통과
