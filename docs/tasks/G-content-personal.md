# G — content-personal: 개인 프로젝트 2개

소유: `content/projects/youtube-summary-api/**`, `content/projects/book-rental-server/**`, `docs/notes/personal.md`

## 준비
```bash
mkdir -p ../_refs && cd ../_refs
git clone https://github.com/jxrxfxre/youtube-summary-api.git
git clone https://github.com/jxrxfxre/book-rental-server.git
```

## 저장소마다
1. 읽기: README, 의존성 파일, 진입점, 디렉터리 구조, `git log --stat`
2. 골격의 `(S4)` 자리를 채운다: summary, 개요, 주요 기능, 구조(흐름·API·엔티티), `stack`, 사용 기술
   - 사용 기술 = 무엇을 / 이 프로젝트 어디에 / 코드 근거. 코드로 근거를 댈 수 없는 "왜"는 쓰지 않는다.
3. `TODO(user)` 는 그대로 둔다. 기간은 커밋 날짜를 `<!-- 커밋 기준 YYYY.MM~YYYY.MM -->` 주석으로만 남긴다.
4. `docs/notes/personal.md`
   - 서술마다 근거 파일 경로
   - 사용 기술 목록 (S5 가 skills 페이지를 만들 때 쓴다): `기술 | 용도 | 근거 파일`

완료: 두 파일에 `(S4)` 가 남아 있지 않음
