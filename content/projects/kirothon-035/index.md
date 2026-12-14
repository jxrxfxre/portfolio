---
title: 니먹니내
order: 4
type: project
summary: 영수증 OCR 과 메뉴 체크로 먹은 만큼 나눠 내는 모임 정산 앱 (Flutter + Spring Boot)
period: TODO(user)
team: 3인 (해커톤)
role: 프론트엔드 · 기획
repo: TODO(user): 비공개 저장소 — 링크 공개 여부 결정
demo: TODO(user)
stack: [Flutter, Riverpod, Kotlin, Spring Boot, Spring Security, JPA, Flyway, PostgreSQL, WebSocket(STOMP), AWS EC2·RDS·S3·Bedrock, Docker Compose]
---
<!-- 커밋 기준 2026.11~2026.11 (2026-11-14 하루) -->
<!-- demo 참고: README 의 Demo 줄 — 게스트 웹 https://15-164-159-228.sslip.io , 영상 https://youtube.com/shorts/kmFYngpNWZk (현재 동작 여부·공개 여부 확인 필요) -->
<!-- 저장소: github.com/gaeunee2/kirothon-035 (현재 PRIVATE) -->

## 개요
"니가 먹은 건 니가 내" 를 줄인 이름의 모임 정산 앱입니다. 대표 결제자가 영수증을 찍으면 OCR 로 품목 목록을 만들고, 참여자가 각자 먹은 메뉴를 체크하면 서버가 품목별로 체크한 사람끼리 금액을 나눠 사람마다 낼 금액을 계산합니다. 앱이 없는 사람은 6자리 코드나 QR 로 게스트 웹에 들어와 참여합니다. 대표 결제자 혼자 하던 기억·계산·안내·확인을 모임 전체가 나눠 지게 하는 것이 목표입니다 (README).
KIROTHON 2026 (team-035, 팀명 "분석중") 출품작입니다 (`SUBMISSION_GUIDE.md`, README).
TODO(user): 해커톤 주제·주최

## 맡은 일
<!-- source: git log -->
README 의 팀 표에는 프론트엔드 담당으로 적혀 있고, 기획은 세 명이 함께 했다고 되어 있습니다.
커밋 기준으로 본인 계정에서 확인되는 것은 README 보강 1건(PR #15: 재촉 기능 범위, OCR 오류 처리, 보안과 개인정보, 금액 정확성 장치 섹션 추가)입니다. Flutter 앱 전체는 팀원 계정의 PR #12 로 한 번에 올라가 있어, 커밋만으로는 앱 코드에서 본인 기여를 구분할 수 없습니다.

기획으로는 팀원들과의 브레인스토밍을 통해 니먹니내의 초기 기획을 구축했습니다.

TODO(user): 기여 범위 확인

## 주요 기능
README 의 핵심 기능 표 기준입니다.
- 영수증 OCR: 사진을 S3 에 올리고 Bedrock 모델로 품목 초안 생성, 대표자가 고친 뒤 확정
- 투표형 메뉴 체크: 각자 먹은 메뉴를 체크, 진행 현황이 모두의 화면에 실시간 표시
- 자동 금액 계산: 품목별 균등 분할, 할인·봉사료는 먹은 금액 비율로, 남는 원 단위는 대표자 몫에. 몫의 합이 결제 금액과 같을 때만 확정
- 내 몫과 대표자 계좌 안내, 송금 완료·입금 확인, 미완료자 현황과 재촉
- 닉네임 가입과 게스트 토큰으로 앱 없이 웹 참여
- 정기 방과 번개 방, 정산이 끝난 번개 방은 "펑" 터뜨려 기록·계좌를 삭제

## 사용 기술
- **Flutter** — iOS 앱과 게스트 웹을 한 코드로 만듭니다. 기능별 `data / domain / presentation` 폴더 구조(`front/lib/features/{auth,guest,profile,receipt,room,settlement}`)와 공용 디자인 시스템 컴포넌트(`front/lib/design_system/`)를 둡니다.
- **Riverpod · go_router · dio** — 상태 관리, 라우팅(`front/lib/app/router/`), HTTP 클라이언트(`front/lib/core/network/dio_provider.dart`) (`front/pubspec.yaml`).
- **STOMP over WebSocket** — 체크 현황 실시간 반영. 앱은 `stomp_dart_client`(`front/lib/core/realtime/stomp_service.dart`), 서버는 `spring-boot-starter-websocket`.
- **Kotlin + Spring Boot** — 백엔드 API (`backend/build.gradle.kts`: Kotlin 2.3, Spring Boot 4.1). 금액 계산기 `ShareCalculator` 는 DB 에 의존하지 않는 순수 함수이고 `ShareCalculatorTest` 로 검증합니다.
- **Spring Security + JWT** — 닉네임 가입, JWT 발급·검증, 해시로 저장하는 게스트 토큰 (`backend/.../auth/`, `backend/.../global/security/`).
- **JPA · Flyway · PostgreSQL** — 엔티티와 리포지토리, `db/migration/V1__init.sql` 스키마 마이그레이션. 테스트는 H2(PostgreSQL 모드)에서 같은 마이그레이션을 실행합니다.
- **AWS** — EC2(Docker Compose, Caddy), 프라이빗 서브넷의 RDS PostgreSQL, 영수증 S3(사전 서명 업로드 URL), OCR 용 Bedrock Converse API (`backend/deploy/`, `ocr/S3ReceiptStorage.kt`, `ocr/BedrockReceiptOcr.kt`).
- **Kiro** — 해커톤 제출 안내(`SUBMISSION_GUIDE.md`)에 따라 Kiro 로 개발했습니다. spec·steering 문서(`.kiro/`)를 두고 Flutter 화면을 Kiro CLI 병렬 세션으로 나눠 구현했다고 `BUILD_REPORT.md` 에 기록돼 있습니다.

## 협업 방식
TODO(user)
<!-- 참고: 기능별 브랜치 + PR(#1~#15)로 main 에 병합. 백엔드 stringnine, 프론트·인프라 gaeunee2 (README 팀 표) -->

## 트러블슈팅
TODO(user): 문제 → 원인 → 해결 → 결과

## 결과
TODO(user)

## 회고
TODO(user)
