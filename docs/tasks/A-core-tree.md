# A — core-tree: frontmatter 파싱 + 가상 파일시스템

소유: `src/core/frontmatter.ts`, `src/core/vfs.ts`, 각 테스트

1. `parseFrontmatter(raw)`: `---` 블록 파싱. 문자열, 숫자, 인라인 배열 `[a, b]`, 값 뒤의 `# 주석`, 빈 값을 지원한다. frontmatter 가 없으면 `meta={}`, body=원문.
2. `buildTree(files)`
   - 키 `/content/<경로>/index.md` → `path` `/<경로>`. `/content/index.md` 는 루트(`/`)이고, 없으면 기본 루트를 만든다.
   - 중간 디렉터리에 index.md 가 없으면 `title=이름, order=999, type='list'` 로 채운다.
   - `meta` 기본값: `title`=이름, `order`=999, `type`='list'
   - 자식 정렬: `order` 오름차순, 같으면 `name`
   - `_` 로 시작하는 디렉터리는 무시한다.
3. 테스트: 파싱 경계 사례, 중첩·정렬·누락 index, 실제 `content/` 를 `fs` 로 읽어 트리를 만드는 스모크 테스트.

완료: `npm run typecheck && npm run test` 통과
