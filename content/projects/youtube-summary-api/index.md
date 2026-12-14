---
title: YouTube Summary API
order: 1
type: project
summary: 유튜브 링크를 받아 한국어 자막을 추출하고 GPT 로 5줄 요약해 주는 FastAPI 서버
period: TODO(user)
team: 개인
role: 기획 · 개발 전체
repo: https://github.com/jxrxfxre/youtube-summary-api
demo: TODO(user)
stack: [Python, FastAPI, Uvicorn, yt-dlp, OpenAI API, HTML/JavaScript]
---
<!-- 커밋 기준 2025.05~2025.05 (2025-05-14 ~ 2025-05-21) -->
<!-- demo 참고: index.html 이 https://youtube-summary-api-production.up.railway.app 을 호출함. 현재 동작 여부는 확인 필요 -->

## 개요
유튜브 영상 링크를 입력하면 영상의 한국어 자막을 내려받아 텍스트로 정리하고, OpenAI GPT 모델로 핵심 내용을 5줄로 요약해 돌려주는 프로젝트입니다. 같은 처리 과정을 FastAPI 웹 API(`GET /summarize`)와 터미널용 스크립트 두 가지 방식으로 실행할 수 있고, 링크를 입력해 결과를 보는 단일 HTML 페이지가 함께 있습니다.

## 만든 이유
TODO(user): 만든 동기·해결하려던 문제

## 주요 기능
- `GET /summarize?url=<유튜브 링크>`: 영상의 한국어 자막을 요약해 `{"summary": "..."}` 로 응답
- 자막이 없는 영상이면 요약 대신 안내 문구를 응답
- `GET /`: 서버 동작 확인용 응답
- 터미널 실행(`main.py`): 링크를 입력받아 추출된 자막 일부(500자)와 요약 결과를 출력
- 웹 페이지(`index.html`): 링크 입력 → 배포된 API 호출 → 요약 결과·오류 메시지 표시

## 구조
요청 → 자막 추출 → 파싱 → 요약 → 응답 순서로, 단계마다 파일이 하나씩 나뉘어 있습니다.

```
index.html ──fetch──▶ api_main.py  GET /summarize?url=
                         │
                         ├─ subtitle_extractor.download_subtitle(url)
                         │    yt-dlp 로 영상 정보 조회(영상은 내려받지 않음)
                         │    → 한국어(ko) 자막 VTT 주소 → requests 로 내려받기
                         │    → 자막이 없으면 "" 반환 → 안내 문구 응답
                         ├─ parse_vtt.parse_vtt(vtt)
                         │    타임코드(-->) 줄·빈 줄 제거 후 한 줄 텍스트로 합침
                         └─ summarize.summarize_text(text)
                              gpt-3.5-turbo 에 "한국어로 5줄 요약" 프롬프트 전송
                         ▶ {"summary": "..."}
```

| 파일 | 역할 |
|---|---|
| `api_main.py` | FastAPI 앱, CORS 설정, `/summarize`·`/` 엔드포인트 |
| `main.py` | 같은 흐름을 터미널 입력·출력으로 실행 |
| `subtitle_extractor.py` | yt-dlp 로 한국어 자막(VTT) 가져오기 |
| `parse_vtt.py` | VTT 에서 자막 문장만 추출 |
| `summarize.py` | OpenAI Chat Completions 호출 |
| `index.html` | 요약 요청용 웹 페이지 (Galmuri9 폰트) |

## 사용 기술
- **FastAPI** — 요약 API 서버. `api_main.py` 에서 `FastAPI()` 앱을 만들고 `@app.get("/summarize")` 로 `url` 쿼리 파라미터(`Query(...)`, 필수)를 받습니다.
- **CORS 미들웨어** — 별도 HTML 페이지에서 API 를 호출할 수 있도록 `api_main.py` 에 `CORSMiddleware` 를 추가했습니다. 현재 `allow_origins=["*"]` 이고, 배포 시 프론트 도메인으로 제한하라는 주석이 남아 있습니다.
- **yt-dlp** — `subtitle_extractor.py` 에서 `skip_download: True`, `writesubtitles: True`, `subtitleslangs: ["ko", "ko-KR"]`, `subtitlesformat: "vtt"` 옵션으로 영상 없이 자막 정보만 조회하고, `info["subtitles"]["ko"]` 의 자막 주소를 얻습니다.
- **requests** — 위에서 얻은 자막 주소의 VTT 파일 본문을 내려받습니다 (`subtitle_extractor.py`).
- **OpenAI API** — `summarize.py` 에서 `openai.OpenAI` 클라이언트로 `gpt-3.5-turbo` 모델에 요청합니다 (`temperature=0.7`, `max_tokens=500`). 자막 텍스트 뒤에 "한국어로 5줄 요약해줘. 핵심 내용만 간결하게." 를 붙여 프롬프트로 보냅니다.
- **python-dotenv** — `summarize.py` 에서 `load_dotenv()` 로 `.env` 의 `OPENAI_API_KEY` 를 읽고, `.env` 는 `.gitignore` 로 저장소에서 제외했습니다.
- **HTML / JavaScript** — `index.html` 에서 `fetch` 로 Railway 에 배포된 `/summarize` 를 호출하고(`encodeURIComponent` 로 링크 인코딩), 응답 상태에 따라 결과 또는 오류를 표시합니다.

## 트러블슈팅
TODO(user): 문제 → 원인 → 해결 → 결과(가능하면 수치)

## 회고
TODO(user): 배운 점, 다시 한다면 바꿀 점
