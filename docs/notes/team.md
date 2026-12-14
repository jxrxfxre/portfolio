# 팀 프로젝트 근거 노트 (H)

근거 저장소: `../_refs/mesh-letato-frontend`, `../_refs/kirothon-035` (둘 다 clone 성공)
본인 git 작성자 (사용자 확인): `jxrxfxre <qoavk2002@gmail.com>`, `지리산불도저 <133859722+jxrxfxre@users.noreply.github.com>`

## 1. mesh-letato/Frontend (핀모아)

- `main` 은 초기 세팅 2커밋뿐. 실제 작업은 `origin/develop` (= `origin/feat/MR`, 21커밋)에 있음 → 이 브랜치 기준으로 작성
- 커밋 기간: 2026-06-27 ~ 2026-06-28
- README 는 Vite 템플릿 그대로 → 서비스 이름·해커톤 정보 없음. 앱 이름 "핀모아" 는 `index.html` `<title>`, `public/manifest.webmanifest` 에서 확인 (title 은 과제 지시대로 TODO 유지, 주석으로 안내)
- 작성자별 커밋(develop, 병합 제외): jxrxfxre 10, 고정우(jwko01) 4, kms0707 1, junekyu02 1
- 본인 커밋 메시지에 `Co-Authored-By: Claude` 트레일러가 붙어 있음 (AI 도구 사용 기록 — 포트폴리오 서술 시 참고)

### 본인 커밋 (source: `git log origin/develop --author=jxrxfxre --no-merges --stat`)
| 커밋 | 내용 | 파일 |
|---|---|---|
| 7d4ce4f | 앱 화면 15개, 스택 네비게이션, 공통 컴포넌트, 목데이터·테마, PWA 매니페스트·SW | `src/screens/*`, `src/context/Nav.jsx`, `src/components/*`, `public/manifest.webmanifest`, `public/sw.js`, `src/main.jsx` |
| cb2b7b7 | 하단 네비 3버튼, 내 지도 탭 UI 통합, 멤버 관리 모달 | `TabBar.jsx`, `SpaceHeader.jsx`, `Spaces.jsx`, `SpaceDetail*.jsx` |
| f47f48d | 스페이스 카드 단순화, 생성 시 대표 색 선택 | `CreateSpace.jsx`, `Spaces.jsx` |
| 3fb6cb8, 6e24451 | 카카오 로그인 버튼, 로그인 화면 카카오 전용 | `Login.jsx` — **최종 develop 에서는 kms0707 의 accfc70 이 이메일 로그인으로 바꿈** |
| 1450f89 | 로그 상세 전시 보드 디자인 | `FriendLogDetail.jsx` |
| fc5198f, be98fa1 | 전체 글꼴 Pinmoa 통일 (같은 내용, 브랜치별 2회) | `index.css`, 전 화면 |
| 2fe8524 | TTF 14MB → WOFF2 0.56MB, 후기 버튼 이모지 제거 | `public/fonts/`, `index.css`, `WriteReview.jsx` |
| 32f807a | 멤버 색 SVG 커스텀 핀, 선택 핀 강조 | `SpaceDetailMap.jsx` |

커밋 메시지에 "(프론트_develop 반영)", "(프론트_develop2 반영)" 이 있음 → 다른 사람이 만든 디자인/기획을 반영한 것인지 사용자 확인 필요.

### 다른 팀원 커밋 (본인 기여로 쓰지 않음)
| 작성자 | 내용 | 파일 |
|---|---|---|
| 고정우(jwko01) | Vite 초기 세팅, 브랜치 전략 문서, 카카오맵 연동·장소 검색 | `vite.config.js`, `git-branch-strategy.md`, `utils/kakaoMap.js`, `SearchPlaceMap.jsx` |
| kms0707 | 백엔드 API 연동(인증·스페이스·장소·후기·멤버·링크), PWA 전체화면 | `src/api/*`, `utils/member.js`, 다수 화면 |
| junekyu02 | S3·CloudFront Terraform 배포 | `infra/terraform/*` |

### 페이지 서술 근거
| 서술 | 근거 파일 |
|---|---|
| 앱 소개 문구, 이름 | `hackathon-app/index.html`, `public/manifest.webmanifest` |
| 화면 스택 네비게이션 | `src/context/Nav.jsx`, `src/App.jsx` |
| share_target 공유 진입 | `public/manifest.webmanifest`, `src/context/Nav.jsx` `initialStack` |
| SW 앱셸 캐시, 개발 모드 해제 | `public/sw.js`, `src/main.jsx` |
| /api 프록시, host: true | `vite.config.js` |
| 토큰 저장·401 refresh 1회 재시도 | `src/api/client.js` |
| 스페이스·장소·후기·링크 API | `src/api/{spaces,places,reviews,links}.js` |
| 내 스페이스 클라이언트 보장 | `src/api/spaces.js` `ensureMySpace` |
| 멤버 색 핀 | `src/screens/SpaceDetailMap.jsx`, `src/utils/member.js` |

## 2. gaeunee2/kirothon-035 (니먹니내)

- 저장소는 현재 **PRIVATE** (`gh repo view`) → repo 필드 TODO 유지
- 커밋 기간: 2026-11-14 하루
- README: 서비스 이름 "니먹니내", Demo 링크, 팀(team-035, 팀명 "분석중", 3명: 김가은 프론트·인프라 / 박미리(jxrxfxre) 프론트엔드 / 지현구 백엔드, "기획은 세 명이 함께")
- 해커톤 이름 "KIROTHON 2026" 은 `SUBMISSION_GUIDE.md` 에서 확인. 주최는 확인 못 함
- 작성자별 커밋: stringnine 21, gaeunee2 15, 김가은 4, 지리산불도저 1

### 본인 커밋
| 커밋 | 내용 | 파일 |
|---|---|---|
| 1818ecf (PR #15) | README 에 재촉 범위, OCR 오류 처리, 보안과 개인정보, 금액 정확성 장치 섹션 추가 | `README.md` (+51/-4) |

**기여 구분 불가**: Flutter 앱 전체(`front/`)는 gaeunee2 의 PR #12 `feat/front-app` 한 커밋(20429ee)으로 올라가 있어, git 기록으로는 앱 코드에서 본인 기여를 구분할 수 없음. README 팀 표의 "프론트엔드" 만 근거로 적고 나머지는 TODO.

### 페이지 서술 근거
| 서술 | 근거 파일 |
|---|---|
| 서비스 설명, 주요 기능, 금액 계산 규칙 | `README.md` §2, §3 |
| 금액 계산기 순수 함수·테스트 | `backend/src/main/kotlin/com/kirothon/settlement/ShareCalculator.kt`, `backend/src/test/.../ShareCalculatorTest.kt` |
| Flutter 기능별 구조 | `front/lib/features/*` |
| Riverpod·go_router·dio·STOMP 등 | `front/pubspec.yaml`, `front/lib/core/realtime/stomp_service.dart`, `front/lib/core/network/dio_provider.dart` |
| Kotlin 2.3, Spring Boot 4.1, Security, WebSocket, JPA, Flyway, AWS SDK | `backend/build.gradle.kts` |
| Bedrock Converse OCR | `backend/.../ocr/BedrockReceiptOcr.kt` |
| S3 영수증 저장 | `backend/.../ocr/S3ReceiptStorage.kt` |
| EC2 Docker Compose, Caddy | `backend/deploy/compose.yaml`, `backend/deploy/Caddyfile` |
| Kiro 병렬 세션 구현 | `BUILD_REPORT.md`, `.kiro/` |

## 사용 기술 목록 (skills 페이지용)

본인 기여가 커밋으로 확인되는 기술은 "본인" 열에 ✓.

| 기술 | 용도 | 근거 파일 | 본인 |
|---|---|---|---|
| React 19 | 핀모아 화면 컴포넌트, Context 화면 스택 | mesh `src/screens/*`, `src/context/Nav.jsx` | ✓ |
| JavaScript (ES Modules) | 핀모아 프론트 전체 | mesh `hackathon-app/src/**` | ✓ |
| Vite 5 | 핀모아 개발 서버·빌드·API 프록시 | mesh `vite.config.js` | ✓ (`host: true` 본인, `/api` 프록시 kms0707, 초기 세팅 고정우) |
| PWA (manifest, Service Worker, share_target) | 설치형 앱, 공유 진입, 앱셸 캐시 | mesh `public/manifest.webmanifest`, `public/sw.js`, `src/main.jsx` | ✓ |
| Kakao Maps SDK | 지도·장소 검색·커스텀 마커 | mesh `utils/kakaoMap.js`(팀원), `SpaceDetailMap.jsx` 커스텀 핀(본인) | ✓ (마커) |
| SVG / Web Font (WOFF2) | 커스텀 핀 이미지, 폰트 경량화 | mesh `SpaceDetailMap.jsx`, `public/fonts/pinmoa.woff2` | ✓ |
| fetch API 클라이언트 (JWT refresh) | 백엔드 연동 | mesh `src/api/client.js` | (kms0707) |
| Terraform, AWS S3·CloudFront | 핀모아 프론트 배포 | mesh `infra/terraform/main.tf` | (junekyu02) |
| Flutter (Riverpod, go_router, dio) | 니먹니내 앱·게스트 웹 | kirothon `front/pubspec.yaml`, `front/lib/**` | 확인 불가 |
| STOMP / WebSocket | 니먹니내 실시간 체크 현황 | kirothon `front/lib/core/realtime/stomp_service.dart` | 확인 불가 |
| Kotlin, Spring Boot 4, Spring Security, JPA, Flyway | 니먹니내 백엔드 | kirothon `backend/build.gradle.kts` | (팀원) |
| PostgreSQL, AWS EC2·RDS·S3·Bedrock, Docker Compose, Caddy | 니먹니내 인프라·OCR | kirothon `backend/deploy/*`, `backend/.../ocr/*` | (팀원) |
| Kiro | 니먹니내 spec 기반 개발 | kirothon `.kiro/`, `BUILD_REPORT.md` | 확인 불가 |
| 기술 문서 작성 (README) | 니먹니내 README 보강 | kirothon `README.md` (PR #15) | ✓ |
