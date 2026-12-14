# H — content-team: 팀 프로젝트 2개

소유: `content/projects/mesh-letato-frontend/**`, `content/projects/kirothon-035/**`, `docs/notes/team.md`

## 준비
```bash
mkdir -p ../_refs && cd ../_refs
git clone https://github.com/mesh-letato/Frontend.git mesh-letato-frontend
gh auth status || echo "사용자에게 gh auth login 요청"
gh repo clone gaeunee2/kirothon-035
```
실패한 저장소는 건너뛰고 `docs/notes/team.md` 에 기록한다.
**시작할 때 사용자에게 git 작성자 이름·이메일을 묻는다** (기여 내역 추출용).

## 저장소마다
1. G 와 같은 방식으로 개요, 주요 기능, `stack`, 사용 기술을 채운다.
2. 맡은 일: `git log --author=<사용자> --stat` 으로 사용자가 바꾼 파일·기능을 요약한다. `<!-- source: git log -->` 와 `TODO(user): 기여 범위 확인` 을 남긴다. 다른 팀원의 작업을 사용자 기여로 쓰지 않는다.
   - mesh-letato/Frontend 는 커밋이 2개뿐이라 작성자 정보로 기여를 구분하지 못할 수 있다. 그 경우 그렇다고 적고 TODO 로 남긴다.
3. 서비스 이름·해커톤 정보가 README 에 있으면 채우고, 없으면 TODO 를 유지한다.
4. `docs/notes/team.md`: G 와 같은 형식 (근거 경로 + 사용 기술 표)

완료: 두 파일에 `(S4)` 가 남아 있지 않음
