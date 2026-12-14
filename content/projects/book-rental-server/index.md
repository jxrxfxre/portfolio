---
title: Book Rental Server
order: 2
type: project
summary: 도서 등록·검색과 대여·반납을 처리하는 Spring Boot REST API 서버 (JDBC → JPA 전환)
period: TODO(user)
team: 개인
role: 기획 · 개발 전체
repo: https://github.com/jxrxfxre/book-rental-server
demo: TODO(user)
stack: [Java 21, Spring Boot 3.5, Spring Data JPA, JdbcTemplate, MySQL, Lombok, Bean Validation, Gradle]
---
<!-- 커밋 기준 2026.10~2026.10 (2026-10-06 ~ 2026-10-08) -->

## 개요
도서를 카테고리와 함께 등록·조회·검색하고, 도서 대여와 반납을 기록하는 REST API 서버입니다. 처음에는 모든 기능을 `JdbcTemplate` 과 직접 작성한 SQL 로 구현했고, 이후 도서(Book) 도메인을 Spring Data JPA 로 전환하면서 엔티티·DTO 를 도입하고 목록 조회 시 카테고리 N+1 문제를 해결했습니다. 대여(Rental) 기능은 JDBC 방식으로 남아 있습니다.

## 만든 이유
TODO(user): 만든 동기·해결하려던 문제

## 주요 기능
- 도서 목록 조회: 최신 등록순, 카테고리 이름 포함
- 도서 제목 키워드 검색
- 도서 등록: 입력값 검증, 같은 제목이 있으면 `409 Conflict`
- 도서 대여 등록: 대여 시각과 반납 기한(대여일 + 7일)을 기록
- 도서 반납 처리: 반납 시각 기록
- 대여 기록 전체 조회

## 구조
Controller → Service → Repository 3계층입니다.

```
BookController   ─▶ BookService   ─▶ BookRepository (JpaRepository)
                                  └▶ CategoryRepository (JpaRepository)
RentalController ─▶ RentalService ─▶ RentalRepository (JdbcTemplate + SQL)
```

### API
| 메서드 | 경로 | 설명 |
|---|---|---|
| GET | `/books` | 도서 목록 (`BookResponse[]`) |
| GET | `/books?keyword=` | 제목에 키워드가 포함된 도서 |
| POST | `/books` | 도서 등록 (`CreateBookRequest`) → 201 |
| GET | `/rentals` | 대여 기록 전체 |
| POST | `/rentals` | 대여 등록 (`userId`, `bookId`) |
| POST | `/rentals/{rentalId}/return` | 반납 처리 |

### 엔티티
- `Category` — `category_id`, `name`(50자)
- `Book` — `book_id`, `category_id`(N:1 → Category, 지연 로딩), `title`(100자), `description`(TEXT), `is_available`(기본 true)
- `rental` 테이블 (엔티티 없이 SQL 로 접근) — `rental_id`, `user_id`, `book_id`, `rented_at`, `due_at`, `returned_at`

## 사용 기술
- **Spring Boot 3.5 / Java 21** — `build.gradle` 의 플러그인 `org.springframework.boot 3.5.0`, Java toolchain 21.
- **Spring Web** — `BookController`·`RentalController` 에서 `@RestController`, `@RequestMapping` 으로 API 를 정의합니다. 키워드 검색은 `@GetMapping(params = "keyword")` 로 같은 `/books` 경로를 쿼리 파라미터 유무로 나눕니다.
- **Spring Data JPA** — `Book`·`Category` 를 `@Entity` 로 매핑하고 `JpaRepository` 를 상속한 리포지토리에서 메서드 이름 기반 쿼리(`findAllByOrderByBookIdDesc`, `findByTitleContainingOrderByBookIdDesc`, `existsByTitle`)를 사용합니다. `application.yaml` 에 `ddl-auto: validate`, `open-in-view: false` 를 설정했습니다.
- **@EntityGraph (N+1 해결)** — `Book.category` 는 `FetchType.LAZY` 이고, `BookResponse.from` 이 카테고리 이름을 읽습니다. `BookRepository` 의 목록·검색 메서드에 `@EntityGraph(attributePaths = "category")` 를 붙여 카테고리를 함께 조회하도록 했습니다 (커밋 `perf: 도서 목록 조회 시 카테고리 N+1 문제 해결`).
- **JdbcTemplate** — 첫 버전은 도서·대여 모두 `JdbcTemplate` 과 직접 쓴 SQL 로 구현했고, 현재는 `RentalRepository` 에 남아 있습니다. 대여 시 `NOW()`, `DATE_ADD(NOW(), INTERVAL 7 DAY)` 로 대여일과 반납 기한을 DB 에서 계산합니다.
- **@Transactional** — `BookService` 의 조회 메서드는 `@Transactional(readOnly = true)`, 등록은 `@Transactional` 입니다.
- **Bean Validation** — `CreateBookRequest`(record)에 `@NotNull`, `@NotBlank`, `@Size(max = 100)` 를 걸고 컨트롤러에서 `@Valid` 로 검증합니다.
- **DTO (Java record)** — `BookResponse`, `CreateBookRequest` 를 record 로 만들고 `BookResponse.from(Book)` 정적 팩토리로 엔티티를 응답으로 변환합니다.
- **예외 처리** — 제목 중복 시 `ResponseStatusException(HttpStatus.CONFLICT)`, 없는 카테고리는 `IllegalArgumentException` 을 던집니다 (`BookService`).
- **MySQL** — `mysql-connector-j` 드라이버를 쓰고, 접속 정보는 `application.yaml` 에서 환경 변수 `DB_URL`·`DB_USER`·`DB_PW` 로 받습니다.
- **Lombok** — `@RequiredArgsConstructor` 로 생성자 주입, 엔티티에 `@Getter`, `@NoArgsConstructor(access = AccessLevel.PROTECTED)`.
- **Gradle** — Gradle Wrapper 로 빌드합니다.

## 트러블슈팅
TODO(user): 문제 → 원인 → 해결 → 결과(가능하면 수치)

## 회고
TODO(user): 배운 점, 다시 한다면 바꿀 점
