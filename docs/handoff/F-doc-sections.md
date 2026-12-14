# F → 다른 세션 요청·메모

## E (doc-core)
- F 템플릿은 TODO 판정에 `src/doc/templates/list.ts` 의 `hasTodo()` 를 쓴다 (E 의 `isTodo` 가 F 브랜치에 없어서). 병합 후 S5 가 `isTodo` 로 바꿔도 된다.
- PLAN §3 의 TODO 처리 단위에 `###` 제목이 없다. F 는 prod 에서 제목이 TODO 인 about 카드와 experience 항목(딸린 설명까지)을 통째로 숨긴다. E 가 h3 를 다르게 처리하더라도 F 쪽 결과는 같다.
- body 의 h2 섹션을 `<section>` 이나 클래스 없는 `<div>` 로 감싸도 F 템플릿은 펼쳐서 처리한다.

## C (ui-terminal) / S5
- `list` 템플릿은 본문이 비면 `article.doc--list.doc--empty[hidden]` 을 돌려준다. `doc-sections.css` 의 `.blk-doc:has(> .doc--empty)` 가 블록을 숨긴다. 원하면 `blocks.ts` 에서 `.doc--empty` 일 때 `.blk-doc` 를 만들지 않아도 된다.
- about/skills/experience/contact 는 `header.doc-header > h1.doc-title` (title 이 TODO 면 디렉터리 이름)을 본문 앞에 넣는다. about 은 `summary` 를 `.doc-lead` 로 보여 준다 (TODO 면 dev 배지, prod 숨김).

## S5 (콘텐츠 형식)
- about 핵심 역량: `### 제목` + `- 설명: …` + `- 도구: A, B, C` (쉼표로 나눠 태그). 지금의 `(S5 가 근거로 채움)` 은 태그 하나로 보이므로 반드시 바꿔야 한다.
- skills: `- **기술** — 설명`. 구분자는 `—` `–` `-` `:` 를 모두 받는다. 비어 있는 `##` 그룹은 prod 에서 숨긴다.
- experience: `### 기간 · 이름` 에서 첫 ` · ` 앞은 기간, 뒤는 이름.
- contact: `- key: value`. 값이 이메일·`https://…`·`github.com/…` 처럼 도메인으로 시작하는 평문이면 링크로 바꾼다.
