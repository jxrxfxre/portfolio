---
title: TODO(user): 해커톤 서비스 이름
order: 3
type: project
summary: SNS 에서 발견한 장소를 친구들과 하나의 지도에 모으는 모바일 웹앱(PWA)의 React 프론트엔드
period: TODO(user)
team: 7인 (해커톤)
role: 프론트엔드 · 기획 보조
repo: https://github.com/mesh-letato/Frontend
demo: TODO(user)
stack: [React 19, Vite 5, JavaScript, Kakao Maps SDK, PWA]
---
<!-- 커밋 기준 2026.06~2026.06 (2026-06-27 ~ 2026-06-28). 작업 내역은 main 이 아니라 develop 브랜치에 있음 (main 은 초기 세팅 2커밋) -->
<!-- 서비스 이름 참고: README 는 Vite 템플릿 그대로라 이름이 없음. 코드(index.html <title>, manifest.webmanifest)상 앱 이름은 "핀모아" -->

## 개요
인스타그램 릴스 같은 SNS 링크에서 장소를 뽑아내 친구들과 함께 쓰는 지도(스페이스)에 모으는 모바일 웹앱의 프론트엔드입니다. 앱 소개 문구는 "릴스로 발견한 장소를 친구들과 한 지도에 모아요" 입니다(`index.html`). React + Vite 로 만든 단일 페이지 앱이며, 홈 화면에 설치하는 PWA 로 동작하고 백엔드 게이트웨이의 REST API 와 연동합니다.
TODO(user): 해커톤 이름·주제·주최

## 맡은 일
<!-- source: git log -->
`develop` 브랜치 기준 본인 커밋 10개(병합 커밋 제외)의 내용입니다.
- 앱 화면 15개와 스택 기반 화면 이동 구조(`context/Nav.jsx`), 공통 컴포넌트(`Chrome`·`SpaceHeader`·`TabBar`), 테마·목데이터, PWA 매니페스트·서비스 워커 최초 구현
- 하단 네비게이션을 [내 지도] [+] [스페이스] 3버튼으로 개편하고, 내 지도를 스페이스 상세와 같은 지도/리스트/로그 탭 화면으로 통합. 멤버 관리 모달(참가코드 복사) 추가
- 스페이스 카드 단순화, 스페이스 생성 시 대표 색(7색) 선택
- 로그 상세 화면을 전시 보드 형태로 재구성 (`FriendLogDetail.jsx`)
- 지도 마커를 장소를 저장한 멤버의 색으로 칠한 SVG 커스텀 핀으로 교체, 선택된 핀 강조 (`SpaceDetailMap.jsx`)
- 앱 전체 글꼴을 Pinmoa 폰트로 통일하고, 14MB TTF 를 0.56MB WOFF2 로 바꿔 적용
- 카카오 로그인 버튼 이미지 적용·로그인 화면 카카오 전용 재구성 (이후 팀원의 API 연동 커밋에서 이메일 로그인 화면으로 바뀌어 최종본에는 남아 있지 않음)

카카오맵 연동(`utils/kakaoMap.js`, `SearchPlaceMap.jsx`), 백엔드 API 연동(`src/api/*`), S3·CloudFront Terraform 배포, 초기 Vite 세팅은 다른 팀원의 커밋입니다.
TODO(user): 기여 범위 확인 + 기획 보조로 한 일 (코드에 남지 않는 부분)

## 주요 기능
- 스페이스: 친구와 함께 쓰는 공유 지도 생성, 참가코드로 참여, 멤버 관리. 가입 시 개인용 "내 스페이스"를 보장
- 링크로 장소 가져오기: SNS 링크를 보내면 서버가 장소 후보를 추출 → 후보 중 선택해 스페이스에 저장
- PWA 공유 진입: 매니페스트의 `share_target` 으로 다른 앱에서 링크를 공유하면 바로 링크 분석 화면으로 진입
- 장소 검색: 카카오맵 지도에서 장소 검색 후 저장
- 스페이스 상세: 지도 / 리스트 / 로그 탭. 지도 핀은 장소를 저장한 멤버의 색으로 표시
- 장소 상세와 후기(사진 + 글) 작성, 스페이스별 후기 피드
- 이메일 회원가입·로그인, 토큰 만료 시 자동 재발급

## 구조
```
main.jsx ─ 서비스 워커 등록 (프로덕션 빌드에서만)
App.jsx  ─ NavProvider ─ Router: 화면 스택의 맨 위 화면을 렌더링
            │             SCREENS = { splash, login, spaces, spaceMap, linkAnalyzing, … 15개 }
            └ context/Nav.jsx : 화면 스택(go/replace/back/reset), 로그인 사용자, 스페이스 목록, 토스트
screens/*      화면 컴포넌트
components/*   Chrome · SpaceHeader · TabBar
api/client.js  fetch 래퍼: 토큰 주입, 에러 정규화, 401 → refresh 후 1회 재시도
api/{auth,spaces,places,reviews,links}.js   /api/core/*, /api/link/* 호출
utils/kakaoMap.js  카카오맵 SDK 동적 로드
```

## 사용 기술
- **React 19** — 화면 15개를 컴포넌트로 만들고, 라우터 라이브러리 없이 `Context` 에 화면 스택(`{ name, params }` 배열)을 두어 이동합니다 (`src/context/Nav.jsx`, `src/App.jsx`).
- **Vite 5** — 개발 서버와 빌드. 개발 중에는 `/api` 요청을 게이트웨이(`VITE_GATEWAY_URL`)로 프록시해 CORS 없이 호출하고, `host: true` 로 같은 와이파이의 휴대폰에서 접속할 수 있게 했습니다 (`vite.config.js`).
- **PWA** — `manifest.webmanifest` 의 `display: standalone`, `share_target`, `shortcuts` 와 앱셸 캐시 서비스 워커(`public/sw.js`, 내비게이션은 네트워크 우선·나머지는 캐시 우선). 개발 모드에서는 서비스 워커가 Vite 모듈 요청을 가로채지 않도록 등록하지 않고 해제합니다 (`src/main.jsx`).
- **Kakao Maps SDK** — 스크립트를 동적으로 불러오고(`src/utils/kakaoMap.js`), 지도 마커에 SVG 데이터 URL 로 만든 `MarkerImage` 를 써서 멤버 색 핀을 그립니다 (`src/screens/SpaceDetailMap.jsx`).
- **fetch 기반 API 클라이언트** — `localStorage` 에 토큰 저장, 401 응답 시 refresh 요청을 하나의 Promise 로 공유해 중복 재발급을 막고 원 요청을 1회 재시도합니다 (`src/api/client.js`).
- **웹 폰트** — `@font-face` 로 Pinmoa WOFF2 폰트를 적용합니다 (`src/index.css`, `public/fonts/pinmoa.woff2`).

## 협업 방식
TODO(user): 7인 팀에서 역할 분담, 소통 방식
<!-- 참고: 저장소의 git-branch-strategy.md 에 main/develop + feat/* 브랜치 전략이 문서화돼 있음 -->

## 트러블슈팅
TODO(user): 문제 → 원인 → 해결 → 결과

## 결과
TODO(user): 수상 여부, 시연 결과 등

## 회고
TODO(user)
