# 개인 프로젝트 근거 노트 (G)

근거 저장소: `../_refs/youtube-summary-api`, `../_refs/book-rental-server` (두 저장소 모두 README 없음 → 코드·커밋만 근거)

## 1. youtube-summary-api

커밋 기간: 2025-05-14 ~ 2025-05-21 (9 커밋, 마지막 `final`)

| 서술 | 근거 파일 |
|---|---|
| `GET /summarize?url=` 로 요약 응답 `{"summary": ...}` | `api_main.py` |
| 자막 없으면 `"자막 없는 영상임"` 응답 | `api_main.py` |
| `GET /` 동작 확인 응답 | `api_main.py` (커밋 `Add root endpoint for test`) |
| CORS `allow_origins=["*"]`, 배포 시 제한 주석 | `api_main.py` (커밋 `Add CORS support`) |
| 터미널 실행, 자막 500자 + 요약 출력 | `main.py` |
| yt-dlp 로 영상 미다운로드·한국어 VTT 자막 정보 조회, `ko` 자막 주소를 requests 로 다운로드 | `subtitle_extractor.py` |
| VTT 타임코드·빈 줄 제거 후 공백으로 합침 | `parse_vtt.py` |
| gpt-3.5-turbo, temperature 0.7, max_tokens 500, "한국어로 5줄 요약" 프롬프트 | `summarize.py` |
| `.env` 의 `OPENAI_API_KEY`, `.env` git 제외 | `summarize.py`, `.gitignore` (커밋 `remove .env from track files`) |
| 웹 페이지가 Railway 배포 주소 호출, Galmuri9 폰트 | `index.html`, `Galmuri9.ttf` |

확인 못 한 것 (TODO(user)): 기간 확정, 데모(Railway 주소 현재 동작 여부), 동기, 트러블슈팅, 회고.
참고: `__pycache__/` 가 저장소에 커밋돼 있음 (포트폴리오에는 쓰지 않음).

## 2. book-rental-server

커밋 기간: 2026-10-06 ~ 2026-10-08 (6 커밋)

| 서술 | 근거 파일 |
|---|---|
| Spring Boot 3.5.0, Java 21, Gradle | `build.gradle`, `gradlew` |
| Controller → Service → Repository 계층 | `controller/`, `service/`, `repository/` |
| 도서 API `GET/POST /books`, `GET /books?keyword=` | `controller/BookController.java` |
| 대여 API `GET/POST /rentals`, `POST /rentals/{id}/return` | `controller/RentalController.java` |
| 첫 버전은 Book·Rental 모두 JdbcTemplate + SQL | 커밋 `feat: Raw SQL(JDBC) 버전` 의 `repository/BookRepository.java` |
| Book 도메인 JPA 전환 (Entity, Repository, DTO) | 커밋 `feat: Book 도메인 JPA 전환`, `entity/Book.java`, `entity/Category.java`, `dto/*` |
| Book–Category N:1, LAZY | `entity/Book.java` |
| `@EntityGraph(attributePaths = "category")` 로 N+1 해결 | `repository/BookRepository.java` (커밋 `perf: 도서 목록 조회 시 카테고리 N+1 문제 해결`) |
| 키워드 검색 `findByTitleContainingOrderByBookIdDesc` | `repository/BookRepository.java` (커밋 `feat: 도서 제목 키워드 검색 API 추가`) |
| 제목 중복 시 409 | `service/BookService.java` (커밋 `feat: 도서 등록 시 제목 중복 검사 추가`) |
| `@Transactional(readOnly = true)` 조회 | `service/BookService.java` |
| 요청 검증 `@NotNull @NotBlank @Size(max=100)` + `@Valid` | `dto/CreateBookRequest.java`, `controller/BookController.java` |
| 대여 기한 `DATE_ADD(NOW(), INTERVAL 7 DAY)`, 반납 `returned_at = NOW()` | `repository/RentalRepository.java` |
| MySQL, 접속 정보 환경 변수, `ddl-auto: validate`, `open-in-view: false` | `src/main/resources/application.yaml`, `build.gradle` |

확인 못 한 것 (TODO(user)): 기간 확정, 데모, 동기(패키지명 `com.umc` — 동아리 스터디 과제인지), N+1 개선 수치, 트러블슈팅, 회고.
참고: `@GetMapping(params="keyword")` 의 `@NotBlank` 는 컨트롤러에 `@Validated` 가 없어 실제로 검증되지 않을 수 있어 본문에서는 언급하지 않음. 테스트는 기본 `contextLoads` 뿐.

## 사용 기술 목록 (skills 페이지용)

| 기술 | 용도 | 근거 파일 |
|---|---|---|
| Python | 요약 서버·스크립트 | youtube-summary-api `*.py` |
| FastAPI | 요약 REST API, CORS 미들웨어 | youtube-summary-api `api_main.py` |
| Uvicorn | FastAPI 실행 서버 (의존성) | youtube-summary-api `requirements.txt` |
| yt-dlp | 유튜브 자막 정보 조회 | youtube-summary-api `subtitle_extractor.py` |
| requests | 자막 파일 다운로드 | youtube-summary-api `subtitle_extractor.py` |
| OpenAI API (gpt-3.5-turbo) | 자막 요약 | youtube-summary-api `summarize.py` |
| python-dotenv | API 키 환경 변수 로드 | youtube-summary-api `summarize.py` |
| HTML / JavaScript (fetch) | 요약 요청 웹 페이지 | youtube-summary-api `index.html` |
| Java 21 | 서버 언어 | book-rental-server `build.gradle` |
| Spring Boot 3.5 (Web) | REST API | book-rental-server `build.gradle`, `controller/*` |
| Spring Data JPA | Book·Category 엔티티와 리포지토리 | book-rental-server `entity/*`, `repository/BookRepository.java` |
| JPA `@EntityGraph` | N+1 해결 | book-rental-server `repository/BookRepository.java` |
| JdbcTemplate (JDBC) | 대여 기능 SQL | book-rental-server `repository/RentalRepository.java` |
| Bean Validation | 요청 검증 | book-rental-server `dto/CreateBookRequest.java` |
| MySQL | DB | book-rental-server `application.yaml`, `build.gradle` |
| Lombok | 생성자 주입·getter | book-rental-server `entity/*`, `service/*` |
| Gradle | 빌드 | book-rental-server `build.gradle` |
