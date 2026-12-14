---
title: Skills
order: 2
type: skills
summary: 사용 기술과 사용한 프로젝트
---
<!-- 근거: docs/notes/personal.md, docs/notes/team.md 의 기술 표.
     팀 프로젝트는 본인 커밋으로 확인된 기술만 넣었다 (팀원 담당: Terraform·AWS·Kotlin 백엔드 등은 제외).
     항목 형식: - **기술명** — 어디에 썼는지 (근거 프로젝트) -->

## Backend
- **Java 21** — 도서 대여 REST API 서버 (book-rental-server)
- **Spring Boot 3.5** — 도서·대여 REST API, Controller → Service → Repository 계층 (book-rental-server)
- **Spring Data JPA** — Book·Category 엔티티 N:1 지연 로딩, `@EntityGraph` 로 목록 조회 N+1 해결 (book-rental-server)
- **JdbcTemplate (JDBC)** — 첫 버전 Raw SQL 구현, 대여·반납 SQL (book-rental-server)
- **Bean Validation** — 도서 등록 요청 검증 `@NotBlank` `@Size` + `@Valid` (book-rental-server)
- **MySQL** — 도서·카테고리·대여 데이터 저장 (book-rental-server)
- **Python** — 자막 추출·요약 서버와 스크립트 (youtube-summary-api)
- **FastAPI** — `GET /summarize` 요약 API, CORS 미들웨어 (youtube-summary-api)
- **C** — TODO(user): 사용 경험 확인

## Frontend
- **React 19** — 앱 화면 15개, Context 기반 화면 스택 네비게이션 (mesh-letato-frontend)
- **JavaScript** — 핀모아 프론트엔드 (mesh-letato-frontend), 요약 요청 웹 페이지 fetch 호출 (youtube-summary-api)
- **PWA** — 웹 앱 매니페스트, Service Worker 앱셸 캐시, share_target 공유 진입 (mesh-letato-frontend)
- **Kakao Maps SDK** — 멤버 색 SVG 커스텀 핀, 선택 핀 강조 (mesh-letato-frontend)
- **Web Font (WOFF2)** — 전체 글꼴 통일, TTF → WOFF2 변환으로 폰트 경량화 (mesh-letato-frontend)
- **Flutter** — TODO(user): 사용 경험 확인 (니먹니내 앱이 Flutter 이지만 git 기록으로 본인 기여 구분 불가)

## Data · AI
- **OpenAI API** — gpt-3.5-turbo 로 유튜브 자막 한국어 5줄 요약 (youtube-summary-api)
- **yt-dlp** — 영상 다운로드 없이 한국어 자막 정보 조회 (youtube-summary-api)
- **requests** — VTT 자막 파일 다운로드 (youtube-summary-api)

## Infra · Tools
- **Vite** — 핀모아 개발 서버·빌드 (mesh-letato-frontend)
- **Gradle** — Spring Boot 프로젝트 빌드 (book-rental-server)
- **Lombok** — 생성자 주입·getter 생성 (book-rental-server)
- **python-dotenv** — OpenAI API 키를 `.env` 로 분리 (youtube-summary-api)
- **Git · GitHub** — 팀 저장소 브랜치 협업과 PR (mesh-letato-frontend, kirothon-035)
- **Kiro** — TODO(user): 사용 경험 확인 (니먹니내는 Kiro spec 기반으로 개발)
- **Linux** — TODO(user): 사용 경험 확인
