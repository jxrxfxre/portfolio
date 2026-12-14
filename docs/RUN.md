# 실행 순서

## 1. 준비 (Claude 없이, 약 3분)
```bash
mkdir -p ~/dev && cd ~/dev
unzip portfolio-plan.zip        # ~/dev/portfolio 생성
cd portfolio && ./scripts/setup.sh
```
의존성 설치 → 타입 검사 → 첫 커밋 → `~/dev/pf-*` 작업 폴더 8개 생성

## 2. 병렬 세션 8개 (터미널 탭마다)
```bash
cd ~/dev/pf-<이름> && claude
```
첫 프롬프트 (ID 만 바꿔서):
> CLAUDE.md, docs/PLAN.md, docs/tasks/<ID>.md 를 읽고 그 작업을 수행해. 끝나면 자기 브랜치에 커밋해.

| 탭 | 폴더 | ID |
|---|---|---|
| 1 | pf-core-tree | A-core-tree |
| 2 | pf-core-shell | B-core-shell |
| 3 | pf-ui-terminal | C-ui-terminal |
| 4 | pf-ui-theme | D-ui-theme |
| 5 | pf-doc-core | E-doc-core |
| 6 | pf-doc-sections | F-doc-sections |
| 7 | pf-content-personal | G-content-personal |
| 8 | pf-content-team | H-content-team (시작하면 git 작성자 정보를 물어봄) |

- dev 서버를 여러 개 띄우면 포트가 겹칩니다. Vite 가 자동으로 다음 포트를 쓰니 터미널에 표시된 주소로 접속하세요.
- 사용량 한도가 빠듯하면 G+H, A+B 를 각각 한 세션으로 합쳐 6개로 줄이세요 (작업 지시서 두 개를 같이 주면 됩니다).

## 3. 통합
```bash
cd ~/dev/portfolio && claude
```
> docs/tasks/S5-integration.md 를 수행해.

## 4. 사용자 작업
`docs/TODO-user.md` 를 채우고 `main` 에 push 하면 자동 배포됩니다.
