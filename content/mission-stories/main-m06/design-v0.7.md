# B3-2 v0.7 — 관점별 학습 경험 설계

> Claude Code 설계 문서 · 본과정 M06 / B3-2 · **v0.7** · 2026-11-30
>
> 기준 `f75fd6ae8fc781f0894d5f35e7147d5d04602d0e` (v0.6 최종) · 브랜치 `feature/b32-learning-refine-v07` · 검토 모드 `b32-v07` · 포트 4178 · `npm run dev:b32-v07`
>
> 요구사항 [Owner 지시서](../../../reports/b32-learning-refine-v07/owner-instruction.md) · 원고 [learning-v0.7.md](learning-v0.7.md) · 편집 판단 [content-editorial-decisions.md](../../../reports/b32-learning-refine-v07/content-editorial-decisions.md) · 경로 검토 [learning-path-review.md](../../../reports/b32-learning-refine-v07/learning-path-review.md) · Codex 사전 분석 [codex-preanalysis.md](../../../reports/b32-learning-refine-v07/codex-preanalysis.md) · 재개 문서 [RESUME.md](../../../reports/b32-learning-refine-v07/RESUME.md)

## 0. 원칙

**기존 화면을 보존하지 않고 학습 가치를 보존합니다.** v0.7은 v0.6 경로를 다시 조립하지 않습니다. 같은 기록·데이터·검증된 문장은 재사용하되, 슬라이드는 질문 하나·시각화 하나로 새로 구성합니다. v0.5·v0.6은 각자의 검토 모드와 Git 이력에 그대로 남습니다.

| 항목 | v0.6 | v0.7 |
| --- | --- | --- |
| 기술 축 | 검색 태그. 여러 개 토글 → 강조만 | **학습 관점** 하나(전체·Git·Python·외부 AI). 질문·순서·관련 Side·Lab·시작·이전/다음·인덱스가 바뀜 |
| Main | 고정 15단계, 단계마다 원본 블록 2–3개 | 전체 14단위(공식 목표 5/5) · Git 6 · Python 10 · 외부 AI 8. 공통 단위 17개를 관점마다 다른 순서·맥락으로 연결 |
| 슬라이드 | 원본 머리·원본 링크·근거 상세·복습 영역, 하위 덱 7곳, 모드 탭 | 위치 → 질문 → 시각화 1 → 메시지 → 이전·다음. 나머지는 P |
| 현재 위치 | 작은 구조도의 축 색 | **You Are Here**: 방향 있는 화살표·Python 구획·노드 + 글자. 관점 배지는 따로 |
| Side | 5편 × 5 = 25 | **2편**: A Git 스테이징 4 · B REST API와 CRUD 5 |
| 전체 33화면 경로 | 노출 | 노출하지 않음. 옛 주소는 대응 단위로 안내(§10.3) |
| 원고 | v0.5 원본 + v0.6 경로 원고 | `learning-v0.7.md` 하나(기록은 근거 파일에서 ID로 읽음) |

## 1. Owner 검수 의견과 대응

[편집 판단표 §0](../../../reports/b32-learning-refine-v07/content-editorial-decisions.md#0-owner-검수-의견-정리-지시서-01)에 O1–O6으로 정리했습니다. 이 설계의 절과 대응은 O1 → §3·§4·§10, O2 → §4.5, O3 → §6·§8, O4 → §7, O5 → §4.2(`api-request`)·§5, O6 → §5입니다.

## 2. 정보 구조

```
학습 허브 (/missions/main-M06/story[?lens=])
 ├─ 구조도 (사용자 · Git · Python · 외부 AI · 검토용 초안) ── 관점 선택
 ├─ 관점 패널: 경로 질문 · 시작 · Main 목록 · Side 목록 · Practice 목록
 └─ 공식 학습 목표 · 안내 (접힘)

Main 단위 화면  ?unit=<id>&lens=<lens>        ← 관점의 순서로 이전·다음
Side 단계 화면  ?side=<step>&lens=<lens>       ← 퀘스트 안 순서. 관점은 유지
Practice Lab   /lab/NN?lens=<lens>&from=<id>  ← 관점의 Practice 목록 순서
```

자산 경계(정책 §3)는 그대로입니다. Main·Side는 **미션 스토리**(흐름), Practice는 **학습가이드**(실행), 용어는 **용어사전**(확장)입니다. B3-2 개념지도는 미구현이며 허브 구조도가 개념지도를 대신하지 않습니다.

## 3. 학습 관점 모델

### 3.1 두 개의 상태

| 상태 | 뜻 | 정하는 곳 | 화면 표시 |
| --- | --- | --- | --- |
| **학습 관점** (`lens`) | 학습자가 고른 스토리의 중심 기술 | 허브(또는 URL) | 상단 `관점: Git` 배지(관점 색) · 허브 노드 선택 |
| **현재 동작 위치** (`location`) | 지금 화면이 설명하는 프로그램의 동작 | 단위의 `위치` 필드 | You Are Here 구조도 + 글자 |

두 상태는 섞지 않습니다. Git 관점에서 `request-json`(Python 안 · 요청 구성)을 볼 때 관점 배지는 Git, 위치 강조는 Python의 `요청` 구획입니다. 다른 기술이 등장해도 관점은 바뀌지 않습니다.

### 3.2 관점이 바꾸는 것

| 항목 | 데이터 | 계산 |
| --- | --- | --- |
| 학습 질문 (h1) | 단위의 `관점 질문` 표에서 현재 관점 행 | — |
| 관점 메모 | 같은 행의 `관점 메모` (`—`이면 없음) | — |
| Main 목록·순서 | 관점의 `순서` | 개수 `N`, 위치 `n / N`, 이전·다음 |
| 시작 위치 | — | `순서`의 첫 단위 |
| 관련 Side | 관점의 `Side Quest` | 허브·인덱스 목록 |
| 관련 Practice | 관점의 `Practice` | 허브·인덱스·Lab 이전·다음 |
| 단위 안 관련 링크 | 단위의 `관련 실습`·`관련 탐구` | 현재 관점의 목록에 있는 것만 표시 |
| 관련 공식 목표 | 단위의 `목표` | 관점 경로의 목표 합집합(허브 칩) |

관점은 화면 필터가 아닙니다. 관점마다 다른 **경로 질문**이 있고, 같은 단위도 관점별 **학습 질문·관점 메모·시각화 강조**가 다르며, 외부 AI 관점은 요청이 도착한 뒤 생성이 일어나는 순서로 단위를 **재배열**합니다(§4.4).

### 3.3 공식 목표와 관점

- 전체 관점만 공식 목표 5/5를 **충족**하는 경로로 표시합니다(§4.1 대응표).
- Git·Python·외부 AI 관점의 허브 칩은 `관련 목표 ③ ④ ⑤`처럼 **관련**이라고만 쓰고, 그 아래에 원고의 `목표 안내`를 늘 둡니다. Python 관점은 다섯 목표에 모두 닿지만 프롬프트 단위가 없으므로 충족으로 표시하지 않습니다.

## 4. 경로 설계

### 4.1 전체 관점 (14) — 공식 목표 5/5

흐름: 사용자 → Git 변경 수집 → 프롬프트 구성 → AI 파라미터 → API 요청 → API 응답 → 검증 → 사용자 판단 (지시서 §06)

| # | 단위 | 질문 (전체) | 목표 | 위치 | 시각화 |
| --- | --- | --- | --- | --- | --- |
| 1 | `intro` | 명령 한 줄을 입력하면 무엇이 나오고, 그 사이에 누가 무엇을 할까? | 도입 | 사용자 → Python | F8 실제 출력 |
| 2 | `git-ask` | Python 프로그램의 입력이 되는 Git의 정보는 무엇일까? | ③ | Python → Git | 다섯 명령 → 문맥 칸 |
| 3 | `git-result` | Git 명령의 실행 결과는 어떤 길로 Python에 돌아오고, 성공은 무엇으로 판단할까? | ③ | Git → Python | 출력 통로 + 종료 상태(분리) |
| 4 | `context` | Git 결과는 외부로 나가기 전에 어떤 글이 되고, 무엇을 검사받을까? | ③ | Python · 문맥 | 여섯 칸 → 관문 → 535자 |
| 5 | `prompt` | “제목은 72자 이내” 같은 미션 규칙을 AI는 어떻게 알게 될까? | ④ | Python · 요청 | 요구사항 ↔ system 문장 |
| 6 | `request-json` | 작성 규칙과 Git 문맥은 요청 JSON의 어디에 들어갈까? | ④ | Python · 요청 | API 구조 층 / 우리가 채운 값 층 |
| 7 | `params` | model·temperature·max_tokens는 요청을 어떻게 바꿀까? | ② | Python · 요청 | 옵션 → 키 / 보내기 전 멈춤 |
| 8 | `temperature` | temperature를 낮추거나 높이면 AI가 고르는 표현은 어떻게 달라질까? | ② | 외부 AI 안 | 확률 막대 + 슬라이더 |
| 9 | `max-tokens` | max_tokens를 작게 정하면 초안과 검증 결과는 어떻게 달라질까? | ② | 외부 AI 안 | 생성 재생 + 검증 결과 |
| 10 | `api-request` | 외부 AI에 보내는 요청은 어떤 부분으로 이루어지고, API 키는 어디에 들어갈까? | ① | **Python → 외부 AI** | 요청 해부(오른쪽 방향) |
| 11 | `http-response` | 요청이 실패하면 무엇이 다를까? HTTP 오류와 연결 실패를 어떻게 구분할까? | ① | **외부 AI → Python** | 응답 있음/없음 두 갈래 |
| 12 | `response-extract` | 응답 JSON의 어디에 초안이 있고, Python은 그것을 어떻게 꺼낼까? | ① | **외부 AI → Python** | 응답 경로(왼쪽 방향) |
| 13 | `validate-exit` | HTTP 200을 받았는데 프로그램은 왜 실패(종료 코드 1)로 끝날 수 있을까? | ⑤ | Python · 검증 | 상태 코드 / 검증 / 종료 코드 세 층 |
| 14 | `human-judgment` | 검증을 통과한 초안은 그대로 써도 될까? | ⑤ | 사용자 · 판단 | 초안 ↔ diff 대조 |

목표 순서는 v0.6과 같은 ③ → ④ → ② → ① → ⑤입니다. 목표 번호와 문장은 v0.5 원고 인트로의 원문을 그대로 씁니다. 목표를 마무리하는 단위의 해설은 그 목표를 다시 부릅니다: ③ `git-result` · ④ `request-json` · ② `max-tokens` · ① `response-extract` · ⑤ `human-judgment`.

| 공식 목표 | 전체 관점의 단위 | 설명할 수 있게 되는 것 |
| --- | --- | --- |
| ① API 요청 구성 · 결과 추출 · 오류 대응 (원문: REST API …) | `api-request` · `http-response` · `response-extract` | URL·POST·헤더·키·JSON 본문 → 상태 코드와 연결 실패 → `content` 추출. REST 범위 안내 한 줄(설계 원리는 Side B) |
| ② model·temperature·max_tokens | `params` · `temperature` · `max-tokens` | 요청 키·범위 검사·지원 미확인 → 확률 분포 → 생성 한도와 검증 |
| ③ Git 실행 결과 → Python 입력 | `git-ask` · `git-result` · `context` | 다섯 명령과 두 diff → 출력 통로와 종료 상태 → Git 문맥·민감정보 |
| ④ 양식과 변경 문맥의 프롬프트 | `prompt` · `request-json` | 요구사항 → system 문장(없는 규칙) → API 구조 vs 글 형식 |
| ⑤ 검증 · 후처리 · 사람의 판단 | `validate-exit` · `human-judgment` | 검증·후처리·재생성 없음·종료 코드 → 형식 ≠ 사실 · 사람의 판단 · 요구사항과 구현 비교표 |

### 4.2 지시서 §06의 구분이 일어나는 곳

| 구분 | 어디서 처음이자 한 번 설명하나 | 다른 단위에서 |
| --- | --- | --- |
| 출력 통로(stdout·stderr) vs 종료 상태(`returncode`) | `git-result` — 다른 선 모양·다른 경로(운영체제 띠)로 그림 | `validate-exit`가 “Git의 returncode를 읽었듯” 한 문장으로만 연결 |
| stderr에 글 ≠ 실패 | `git-result` 사례 ③ | — |
| system(원하는 글 형식) vs user(Git 문맥) | `prompt`(규칙) · `request-json`(자리) | — |
| API 요청 JSON 구조 vs 생성 글 형식 | `request-json` 두 층 그림 | `response-extract`에서 응답 쪽으로 같은 구분(범례 두 줄) |
| 실제 모델 지원 vs 교육용 시뮬레이션 | `params` 고정 주석 | `temperature`·`max-tokens` 고정 배지 |
| HTTP 요청·인증 (REST 범위 안내만) | `api-request` | REST 설계 원리·CRUD는 Side B |
| HTTP 상태 코드(서버가 응답에 넣음) vs 응답 없음 | `http-response` | 종료 코드는 그리지 않음 |
| 응답 JSON 구조 vs 글 형식, 최소 연결 테스트 ≠ 초안 기록 | `response-extract` | — |
| HTTP 상태 코드 vs Python 최종 종료 코드 | `validate-exit` 세 층 | — |
| 형식 검증 ≠ 사실 검증, 사람의 판단 | `human-judgment` | — |

### 4.3 Git 관점 (6)

경로 질문 · Git이 알려 준 변경은 어떻게 초안의 재료가 되고, 사람은 그 초안을 무엇으로 확인할까?

| # | 단위 | Git 관점 질문 | 위치 | 이 관점에서 이어지는 이야기 |
| --- | --- | --- | --- | --- |
| 1 | `git-ask` | B3-2는 Git에게 무엇을 묻고, 왜 diff를 두 번 물을까? | Python → Git | Git은 묻는 것에만 답한다 |
| 2 | `diff-hunk` ★ | Git이 Python에게 건네는 diff에는 정확히 무엇이 들어 있을까? | Git → Python | 그 답(diff)의 모양 |
| 3 | `git-result` | Git은 실행 결과와 성공 여부를 각각 어디에 남길까? | Git → Python | 답을 돌려주는 두 길 |
| 4 | `context` | Git이 건넨 결과는 Python 안에서 어떤 칸에 담겨 하나의 글이 될까? | Python · 문맥 | 여기부터 Python의 문자열 |
| 5 | `request-json` | Git이 건넨 변경은 요청의 어느 자리에 실려 나갈까? | Python · 요청 | 손대지 않은 채 `user`로 |
| 6 | `human-judgment` | 사람은 Git의 diff로 초안의 어느 문장을 확인할 수 있을까? | 사용자 · 판단 | diff가 다시 확인의 근거 |

★ 관점 전용 단위. Side A(스테이징) · Practice 01·02·03·05. 관련 목표 ③ ④ ⑤.

### 4.4 Python 관점 (10)

경로 질문 · Python은 명령을 받아 Git과 외부 AI를 어떻게 잇고, 결과를 어떻게 검사해 끝낼까?

| # | 단위 | Python 관점 질문 | 위치 |
| --- | --- | --- | --- |
| 1 | `cli-entry` ★ | 터미널에 입력한 명령 한 줄은 어떻게 Python 프로그램의 값이 될까? | 사용자 → Python |
| 2 | `capture` ★ | 화면에 결과가 보이면 Python도 그 결과를 쓸 수 있을까? | Git → Python |
| 3 | `git-result` | Python은 받은 세 값 중 무엇으로 Git의 성공을 판단할까? | Git → Python |
| 4 | `context` | `prepare_context()`는 무엇을 넣고, 무엇을 가리고, 언제 멈출까? | Python · 문맥 |
| 5 | `request-json` | Python 딕셔너리는 어떻게 보낼 수 있는 JSON 글이 될까? | Python · 요청 |
| 6 | `params` | Python은 명령줄 옵션을 어떻게 검사해 요청에 넣을까? | Python · 요청 |
| 7 | `api-request` | Python은 요청 한 건을 어떻게 만들어 보낼까? | Python → 외부 AI |
| 8 | `http-response` | Python은 HTTP 오류와 연결 실패를 어떻게 나눠 잡을까? | 외부 AI → Python |
| 9 | `response-extract` | Python은 JSON 글을 어떻게 다시 데이터로 읽고 값을 꺼낼까? | 외부 AI → Python |
| 10 | `validate-exit` | Python은 받은 초안을 어떻게 검사하고, 프로그램의 성공과 실패를 어떻게 알릴까? | Python · 검증 |

프로세스 생성 → 출력 통로 → 종료 상태 → 문자열 → 딕셔너리·JSON → 옵션 검사 → HTTP 요청 → 예외 처리 → JSON 파싱 → 검증·종료 코드. Python 프로세스가 시작해 끝날 때까지입니다. Side B(서버 쪽 FastAPI·클라이언트) · Practice 01·02·04·05·06·09. 관련 목표 ③ ④ ② ① ⑤(관련).

### 4.5 외부 AI 관점 (8)

경로 질문 · 외부 AI는 무엇을 받아 어떤 원리로 글을 쓰고, 그 글은 왜 그대로 믿을 수 없을까?

| # | 단위 | 외부 AI 관점 질문 | 위치 |
| --- | --- | --- | --- |
| 1 | `prompt` | 외부 AI는 어떤 글을 써야 하는지 어디에서 알게 될까? | Python · 요청 |
| 2 | `request-json` | 외부 AI가 받는 요청 본문은 어떤 약속을 따를까? | Python · 요청 |
| 3 | `api-request` | 외부 AI 서비스는 요청이 누구에게서 왔는지 어떻게 알까? | Python → 외부 AI |
| 4 | `temperature` | 외부 AI는 글을 어떻게 한 조각씩 골라 쓰고, temperature는 그 선택의 어디에 작용할까? | 외부 AI 안 |
| 5 | `max-tokens` | 외부 AI는 언제 글쓰기를 멈출까? | 외부 AI 안 |
| 6 | `http-response` | 외부 AI 서비스는 요청 처리 결과를 어떻게 알려 줄까? | 외부 AI → Python |
| 7 | `response-extract` | 외부 AI는 쓴 글을 어떤 모양으로 돌려줄까? | 외부 AI → Python |
| 8 | `human-judgment` | AI가 쓴 문장 중 어느 것이 근거 있는 설명이고, 어느 것이 추측일까? | 사용자 · 판단 |

전체 관점과 순서가 다릅니다. 요청이 **도착한 뒤** 생성이 일어나므로 `api-request`가 `temperature`·`max-tokens`보다 앞입니다. Side B · Practice 06·07·08. 관련 목표 ④ ① ② ⑤(관련).

### 4.6 중복 제거 확인

- 같은 시각화가 두 단위에 나오는 곳 0. Main과 Side가 같은 원본 자산(S2-3 기록 제외: `stage-1`·`stage-3`만 사용, Main은 S2-5 표만)을 반복하는 곳 0.
- 요청 그림(`api-request`, 오른쪽 방향 · 요청 카드)과 응답 그림(`response-extract`, 왼쪽 방향 · 응답 경로)은 방향·내용이 겹치지 않습니다. `request-json`은 본문의 두 층만, `api-request`는 본문을 접힌 한 칸으로만 보입니다.
- 종료 코드 설명: `git-result`(Git의 종료 상태) · `validate-exit`(B3-2의 종료 코드) 두 곳뿐이며 `http-response`에는 없습니다.

## 5. Side Quest와 Practice

### 5.1 Side Quest 정확히 2편

| 편 | 화면 | 탐구 단계 | 미션 위치 | 연결 Main | 관점 목록 |
| --- | --- | --- | --- | --- | --- |
| **A · Git 스테이징** `stage` | 4 | 궁금증(`stage-1`) → 관련 기술(`stage-2`) → 동작 원리(`stage-3`) → 미션 연결(`stage-4`) | 모두 Python → Git | `git-ask` | 전체 · Git |
| **B · REST API와 CRUD** `rest` | 5 | 궁금증(`rest-1`) → 관련 기술(`rest-2`) → 동작 원리(`rest-3`·`rest-4`) → 미션 연결(`rest-5`) | `rest-1`·`rest-2`·`rest-5` Python → 외부 AI · `rest-3` 없음 · `rest-4` 외부 AI → Python | `api-request` | 전체 · Python · 외부 AI |

- Side B는 지시서 §07 B의 항목을 모두 다룹니다: API·REST·HTTP·HTTPS·JSON의 차이와 REST = 아키텍처 스타일(`rest-2`), 자원 URL·메서드 5종·REST와 CRUD의 관계와 차이(`rest-3`), HTTP 표준 상태 코드·개발자가 정하는 응답 본문(`rest-4`), 서버와 클라이언트·Node.js + Express·Python + FastAPI + Uvicorn·B3-2의 구현 범위(`rest-5`). 미확인(코디세이 API의 REST 제약·프레임워크)과 추정(목표의 “REST API”가 넓은 뜻)을 구분합니다. I13은 브라우저 안의 교육용 가상 데이터입니다. 실제 API 서버는 만들지 않습니다.
- Side 화면은 관점에 묶이지 않습니다. 어느 관점에서 열어도 같은 화면이며 관점 배지만 유지합니다.
- SQ02·SQ04·SQ05는 v0.7 활성 경로에 없습니다. 옛 주소는 §10.3과 원고 `이전 주소 대응`의 안내로 처리합니다.

### 5.2 Practice Lab

- Lab 01–09 본문·명령·안전장치·기록(`lab-guide-v0.3-r1.md`)은 바꾸지 않습니다.
- v0.7 Lab 머리(기존 Lab 슬롯 사용): You Are Here(원고 `미션 위치`, 실선) · `Practice · <관점> · Lab 03 (3 / 4)` · **실행**(한 줄) → **관찰**(질문) → **원인 이해**(현재 관점 경로에 있는 단위만 링크) · 출발점 복귀 · Lab 07·08 `API 키 필요 · 실제 요청 1회 · 사용량·비용 발생 가능` 배지.
- 원인 이해 링크는 현재 관점 경로에 있는 단위만 보입니다. 원고 검증 규칙: 각 관점 목록의 Lab은 그 관점 경로의 단위를 하나 이상 원인 이해로 가져야 합니다. **예외: Lab 01(준비 Lab)** — Git 관점에서는 원인 이해 링크 없이 “준비 Lab” 표시.
- Lab의 이전·다음·목차 순서는 현재 관점의 Practice 목록입니다. 목록에 없는 Lab(본문의 준비·정리 링크나 직접 주소로 연 경우)은 **관점을 유지한 채** 열고 머리에 `이 관점의 Practice 목록 밖 Lab`을 표시하며, 이전·다음 대신 `관점의 Practice 목록으로`만 둡니다(§10.4).
- Lab 03의 원인 이해 `stage-3`처럼 Side 단계는 그 퀘스트가 현재 관점의 Side 목록에 있을 때만 링크합니다.

## 6. 시각화

### 6.1 규칙

1. 한 슬라이드에 핵심 시각화 **하나**. 근거 배지는 시각화 틀 안 한 줄.
2. **하위 덱 0**: 시각화 안에 자체 이전·다음·`n / N`을 두지 않습니다.
3. **주제 전환 탭 0**: 다른 학습 주제로 바꾸는 모드 버튼을 두지 않습니다. 허용되는 조작은 같은 질문 안의 **조건 선택**(사례·시나리오·커밋/PR 규칙·add 전후·메서드), **값 조작**(슬라이더), **실행**(생성 시작·가상 요청)뿐이며, `role="group"` + `aria-pressed` 또는 라디오로 만들고 `tablist`를 쓰지 않습니다.
4. 정적 그림으로 충분한 단위에는 조작을 두지 않습니다. 기존 SVG 2 · 새 정적 그림(`figure:`) 12 · 시뮬레이션(`sim:`) 12이며, `figure:` 12개는 조작 0입니다. 시뮬레이션의 조작 종류는 §6.2 표의 `조작` 열이 정한 것만 둡니다(`context` 켜기/끄기 하나, `two-diffs` 한 선택 그룹의 상황 셋).
7. 구현 표식: 슬라이드마다 핵심 시각화 root 하나에 `data-v07-visual="<시각화 ID>"`. 시각화 안에 `tablist`, 기존 `도식 보기 선택`·`도식 단계 이동` 그룹, 자체 이전·다음이 없어야 합니다(QA 단언).
5. 기존 컴포넌트(`B32IntegratedFigures`의 I1–I10, `CaptureV05`, `TemperatureV05`, `B32MaxTokensV05`, `B32RestCrudV06`)를 **통째로 마운트하지 않습니다.** 데이터·순수 로직(`integratedEvidence.ts`, `simulationV05.ts`, `restCrudV06.ts`, `lessonV05`의 기록)과 작은 표현 조각(`GitAreasContents` 등)만 가져와 v0.7 전용 컴포넌트로 그립니다(Codex 사전 분석 §4).
6. 실제 기록·재현·구현·교육용 예시·시뮬레이션·미확인의 구분 배지를 유지합니다. 실제 AI API 호출·외부 네트워크 요청 0.

### 6.2 목록 (26)

| 시각화 | 단위 | 종류 | 재사용 데이터·로직 | 조작 |
| --- | --- | --- | --- | --- |
| `svg:f8-drafts-v03:main` | intro | 기존 SVG | F8 자산 | — |
| `figure:cli-entry` | cli-entry | 새 그림 | R0 `--help` | — |
| `figure:git-ask` | git-ask | 새 그림 | S2-5 표 | — |
| `svg:f3-diff-v03:main` | diff-hunk | 기존 SVG | F3 자산 | — |
| `figure:capture-compare` | capture | 새 그림 | S3-4 결과(R6) | — |
| `sim:process-channels` | git-result | 새 시뮬레이션 | S3-5 결과(R10), I3의 OS 종료 상태 표현 | 사례 4 |
| `sim:context-build` | context | 새 시뮬레이션 | S3-6·S3-7 기록, I6 가림 예시 | 가림 전/후 |
| `sim:prompt-rules` | prompt | I8 재구성 | I8 대응 데이터, `prompts-v04.txt` | 커밋/PR · 요구사항 |
| `figure:request-layers` | request-json | 새 그림 | S4-4 결과, `prompts`, `gitContext` | — (관점 강조) |
| `sim:params-keys` | params | 새 시뮬레이션 | S4-5 결과(R4) | 사례 3 |
| `sim:temperature` | temperature | I11 재구성 | `simulationV05.ts`, S4-5a 표 커밋 4행 | 슬라이더 · 0.2/1.0/2.0 · 0 극한 |
| `sim:max-tokens` | max-tokens | I12 재구성 | `simulationV05.ts`, S4-5b 표(R12) | 슬라이더 · 대표값 · 생성 시작 |
| `figure:api-request` | api-request | 새 그림 | 구현 상수, R8 | — |
| `sim:http-outcomes` | http-response | 새 시뮬레이션 | S4-6 결과, I5 `http` 문구 | 사례 4 |
| `figure:response-path` | response-extract | 새 그림 | S4-7 결과(`connectResponse`) | — |
| `sim:verdict` | validate-exit | 새 시뮬레이션 | I5 `program` 출력, R9 `validatorCases`, S5-1 | 시나리오 4 |
| `figure:draft-vs-diff` | human-judgment | 새 그림 | S5-1 결과, F3/Lab 03 diff | — (관점 강조) |
| `figure:staging-mystery` | stage-1 | 새 그림 | S2-3 결과 | — |
| `sim:git-areas` | stage-2 | I1 재구성 | I1 상태 데이터(edit·add·commit) | 수정·add·commit·처음으로 |
| `sim:diff-pairs` | stage-3 | I2 재구성 | `GitAreasContents`, `gitComparison` | add 전/후 |
| `sim:two-diffs` | stage-4 | 새 시뮬레이션 | `gitComparison`(before·after·mm) | 상황 3 |
| `figure:client-server` | rest-1 | 새 그림 | 원고 | — |
| `figure:api-layers` | rest-2 | 새 그림 | 원고 비교 표 | — |
| `sim:crud` | rest-3 | I13 재구성 | `restCrudV06.ts` 전이(원고 표·초기 메모로 검증) | 메서드·대상·필드·보내기·초기화 |
| `figure:status-vs-body` | rest-4 | 새 그림 | 원고 | — |
| `figure:provider-consumer` | rest-5 | 새 그림 | 원고 | — |

세부 내용은 원고 각 단위의 `시각화 명세`가 정합니다. **근거 데이터의 정확한 출처·필드·사례 ID는 [Codex B-0 검토의 “시각화 26개 자료 대조” 표](../../../reports/b32-learning-refine-v07/codex-design-review.md#시각화-26개-자료-대조)를 구현 기준으로 채택합니다**(R0·R4·R6·R8·R9는 v0.4 기록, R10·R11·R12는 v0.5 기록. R10은 `lessonV05` S3-5에서, Temperature는 S4-5a 전체 표를 해석한 뒤 커밋 4행만 렌더, `finish_reason`은 S4-7 JSON에서 직접 추출, I8 대응표·I5 출력·I1 상태는 순수 데이터로 export 또는 이관). 기록에서 읽은 수(535·933·8/101/109 등)는 다시 계산하지 않습니다. 레이아웃·색은 허브 토큰(§8.1)을 씁니다. 방향이 있는 그림(`api-request`, `http-response`, `response-extract`, `git-result`, `capture`)은 허브 구조도와 같은 좌우 배치(Git 왼쪽 · Python 가운데 · 외부 AI 오른쪽)를 따릅니다. 그래서 요청은 오른쪽으로, 응답은 왼쪽으로 흐릅니다.

## 7. 현재 위치 — You Are Here

### 7.1 구조

- 허브 구조도와 같은 5노드·4연결·색을 작게 그립니다. Python 노드 안에 구획 칩 세 개 `문맥 · 요청 · 검증`.
- 글자 `지금 여기 · <위치 이름>`(원고 `동작 위치` 표의 이름)은 1000px 이상에서 구조도 오른쪽 같은 줄, 좁으면 구조도 아래 한 줄.
- 높이(실제 렌더 상자로 측정): 1000px 이상은 **구조도와 글자를 포함한 위치 줄 전체 ≤ 96px**, 700px 이하는 **구조도 ≤ 64px + 글자 한 줄**.
- 접근성: `figure` + 접근성 이름 `현재 위치: Git → Python · 변경 정보와 실행 결과 수집`. 클릭 동작 없음. 선·화살촉은 `aria-hidden` SVG.

### 7.2 강조 규칙

| 위치 종류 | 강조 | 나머지 |
| --- | --- | --- |
| 연결 (`python-ai` 등) | 그 연결을 3px 강조색으로, **현재 방향 쪽 끝에만** 큰 화살촉. 양방향 연결도 이번 방향 하나만. 선 위 흐름 점선 애니메이션(1.2s, `prefers-reduced-motion`이면 정지) | 다른 연결은 1.5px 회색, 화살촉 작게 |
| 구획 (`python:verify` 등) | 해당 칩을 Python 색 면 + 굵은 글자, Python 노드 테두리 3px | 다른 칩은 보통 |
| 노드 (`ai`·`draft`) | 노드 테두리 3px + 옅은 면 | — |

- 노드의 기술 색(테두리)은 늘 보통 굵기로 유지하고, **관점 색으로 노드를 칠하지 않습니다.** 관점은 상단 배지로만 표시합니다(§3.1).
- 색만으로 구분하지 않습니다: 강조는 굵기·화살촉·글자로도 드러납니다. Dark/Light 모두 강조선·배경 대비 3:1 이상, 글자 4.5:1 이상.

### 7.3 Side·Lab

| 화면 | 구조도 | 글자 |
| --- | --- | --- |
| Main 단위 | 단위 `위치`를 실선 강조 | `지금 여기 · …` |
| Side 단계 (미션 위치 있음) | 미션 위치를 **점선** 강조(관련 위치) | `Side Quest A · 탐구 2 / 4 · 관련 기술` + `미션에서의 관련 위치 · Python → Git · Git 실행 요청` |
| Side 단계 (미션 위치 없음) | 강조 없음 | `Side Quest B · 탐구 3 / 5 · 동작 원리` + `미션 밖 탐구 · B3-2 흐름에 직접 나오지 않는 개념` |
| Practice Lab | Lab `미션 위치`를 실선 강조 | `Practice · Lab 07 · 지금 실행하는 동작 · Python → 외부 AI` |

## 8. 화면 명세

### 8.1 학습 허브

1. **제목 띠** (3줄 이하) `B3-2 · 본과정 M06` · 허브 제목 · 허브 부제.
2. **구조도** — v0.6 배치·크기·색 토큰(`design-v0.6.md` §2.2·§2.3)을 그대로. Git·Python·외부 AI 노드는 **단일 선택** 버튼(`aria-pressed`). 선택 노드는 3px 테두리 + 옅은 면 + `선택` 글자. 다시 누르면 전체로.
3. **관점 선택 줄** — `전체 · Git · Python · 외부 AI` 라디오 그룹(구조도 노드와 같은 상태). 키보드 ←/→. 변경 결과는 `aria-live` 한 번 알림(`Git 관점 · Main 6 · Side 1 · Practice 4`). URL은 replace.
4. **관점 패널** — 경로 질문(큰 글자) · 소개 · `시작: <첫 단위 제목> →`(push) · 관련 목표 칩 · (관점 ≠ 전체) `목표 안내`.
5. **세 목록** (PC 3열: Main 넓게, 좁으면 쌓기) — Main `n · 제목 · 위치 이름(작게)` · Side 카드 `제목 · 출발 질문 · 화면 n개` · Practice `Lab NN · 제목 · 관찰 질문 · 키/비용 배지`. 탭 없음. 숫자는 데이터에서 계산.
6. **접힘** — 공식 학습 목표(원문 5개 + 전체 관점의 해당 단위) · 초안 안내 · 학습 안내 · 강의 안내 · 기존 학습 안내와 전제(v0.5 인트로 원문).

```
┌──────────────────────────────────────────────────────────────────────┐
│ B3-2 · 본과정 M06                                                    │
│ Git 변경 내용을 AI 초안으로 바꾸는 프로그램                            │
│ 사용자·Git·Python·외부 AI의 관계를 먼저 보고, 배우고 싶은 관점을 고릅니다. │
│                        ┌──────────┐                                  │
│                        │  사용자   │                                  │
│                        └────┬─────┘                                  │
│   ┌────────┐ ⇄ ┌────────────┴──┐ ⇄ ┌─────────┐                       │
│   │▌Git 선택│───│    Python     │───│ 외부 AI  │                       │
│   └────────┘   └───────┬───────┘   └─────────┘                       │
│                   ┌────┴─────┐                                       │
│                   │검토용 초안 │                                       │
│                   └──────────┘                                       │
│   ( 전체 )( ●Git )( Python )( 외부 AI )                               │
├──────────────────────────────────────────────────────────────────────┤
│ Git이 알려 준 변경은 어떻게 초안의 재료가 되고,                         │
│ 사람은 그 초안을 무엇으로 확인할까?                                     │
│ [시작: Python이 Git에게 묻는 다섯 가지 →]   관련 목표 ③ ④ ⑤            │
│ 공식 목표 5개 전체는 전체 관점에서 학습합니다.                           │
│ Main 6            │ Side Quest 1        │ Practice 4                 │
│ 1 Git에게 묻는 …  │ A Git 스테이징 (4)  │ Lab 01 실습 환경 준비       │
│ 2 diff 한 덩어리  │ add 했더니 diff가…  │ Lab 02 …                   │
│ …                 │                     │ …                          │
└──────────────────────────────────────────────────────────────────────┘
```

### 8.2 단위·단계 슬라이드

| 순서 | 자리 | 내용 |
| --- | --- | --- |
| 1 | 상단 줄 | `학습 인덱스` 버튼 · `관점: Git` 배지 · `Main 3 / 6` (Side: `Side Quest A · 2 / 4`) · 학습 허브 링크(관점 유지) |
| 2 | 현재 위치 | You Are Here(§7) |
| 3 | 제목 | 작은 머리 = 단위 제목, `h1` = 현재 관점의 학습 질문 |
| 4 | 시각화 | 하나 |
| 5 | 메시지 | 핵심 메시지(굵게, 두 줄 이내) + 관점 메모 한 줄(`Git 관점 · …`, 있을 때만) |
| 6 | 이전·다음 | `← 이전 제목` · `n / N` · `다음 제목 →` · `설명 보기(P)` |

- 본문에 원본 머리·원본 화면 링크·근거 상세·복습 영역·“같은 원본을 쓰는 다른 경로”를 두지 않습니다.
- **P 패널**: 해설 → (있으면) 비교 표·코드 비교·도식 표 → 이해 확인(접힘) → 근거 배지 전체 → 관련 실습·관련 탐구(현재 관점 목록에 있는 것만) → 용어(용어사전 링크, 복귀 주소에 관점 포함).
- 경로 끝: 마지막 단위의 `다음`은 비활성, 그 자리에 `학습 허브로` · 현재 관점의 Side·Practice 첫 항목 링크. “완료”라는 말을 쓰지 않습니다. Side 마지막 단계는 `미션 연결 단위로`(`git-ask`·`api-request`) · `학습 허브로` · (ret이 있으면) 복귀.
- 발표 높이: 1280×720, P·인덱스 닫힘, Dark·Light에서 상단 줄 + 현재 위치 + h1이 보이고, `첫 화면 안에 보이는 시각화 높이 ÷ 시각화 전체 높이 ≥ 0.6`이어야 합니다. 비율과 별도로 시각화의 **핵심 결과**가 첫 화면에 보여야 합니다(`validate-exit`: 세 층과 선택 시나리오의 HTTP 값·판정·종료 코드, `rest-3`: 보내기 버튼과 상태 줄·CRUD 칩·저장소 변화 요약). 임의 `overflow:hidden`으로 맞추지 않습니다. 1440×900에서는 메시지·조작·이전·다음까지의 실측을 보고합니다.
- 밀도가 높은 두 시각화: `validate-exit`은 세 층을 짧은 흐름으로 두고 검사 항목 전체는 P로. `rest-3`은 1000px 이상에서 입력과 결과를 나란히, 좁으면 세로로 쌓고, 요청·응답 JSON·헤더·저장소 표는 같은 시각화 안의 요약 아래에 둡니다(PATCH, DELETE 두 번, 204 본문 없음, 404를 360px까지 확인).

대표 시안 1 · `git-result` (Python 관점)

```
[≡ 학습 인덱스]  관점: Python   Main 3 / 10                          [학습 허브]
 ┌ 사용자 ┐
 Git ═══▶ Python[문맥|요청|검증] ── 외부 AI      지금 여기 · Git → Python · 변경 정보와 실행 결과 수집
 └ 초안 ┘
Git 실행 결과: 출력 통로와 종료 상태
Python은 받은 세 값 중 무엇으로 Git의 성공을 판단할까?
┌───────────────────────────────────────────────────────────────────────┐
│ result = subprocess.run(["git","status","--short"], capture_output=True, text=True) │
│  ┌ Git 프로세스 ┐  stdout ════════════▶  result.stdout  ' M README.md\n'│
│  │              │  stderr ════════════▶  result.stderr  ''              │
│  └──────┬───────┘                                                      │
│ ────────┴ 운영체제 ┄┄┄ 종료 상태 (출력 통로가 아님) ┄┄┄▶ result.returncode 0 │
│ (① 변경 없음)(●② 변경 있음)(③ stderr에 진행 정보)(④ 실패)               │
│ _git(): returncode 0 → stdout 사용                 재현 · Claude R10 │
└───────────────────────────────────────────────────────────────────────┘
Git의 출력은 stdout·stderr 통로로 오고, 성공 여부는 운영체제가 따로 전달한 종료 상태로 본다.
Python 관점 · _git()은 returncode가 0이 아니면 GitError를 일으키고, 0일 때만 stdout을 돌려줍니다.
[← 화면에 보이는 결과와 Python이 받은 값]   3 / 10   [보내기 전에: Git 문맥 →]  [설명 보기 P]
```

대표 시안 2 · 요청과 응답의 방향 (`api-request` / `response-extract`)

```
api-request        Python ━━━━━━━━━━━━━━━━━━━━━━━━━━▶ 외부 AI     지금 여기 · Python → 외부 AI · API 요청
                   ┌ POST https://…/v1/chat/completions 🔒 ┐
                   │ Authorization: Bearer ••••  ← 환경변수 │
                   │ Content-Type: application/json         │
                   │ {"model": …, "messages": [ … ]} (접힘) │
                   └────────────────────────────────────────┘
response-extract   Python ◀━━━━━━━━━━━━━━━━━━━━━━━━━━ 외부 AI     지금 여기 · 외부 AI → Python · API 응답 수신
                   { "choices": [ { "message": { "content": "…" } } ], "usage": … }
                     ▲▲▲ choices → [0] → message → content
                   ⚠ 최소 연결 테스트 응답 · 초안 요청의 응답이 아님
```

대표 시안 3 · `validate-exit` (전체 관점, 시나리오 ②)

```
HTTP 상태 코드        200  (외부 서버가 응답에 넣은 값)
        │
초안 검증 · 후처리    validate_pr() ✗ PR 제목 또는 필수 섹션(Why, What, How to Test)이 없습니다.
        │  (초안 버림 · 다시 요청하지 않음)
프로그램 종료 코드    stdout: (없음)  stderr: 오류: …  종료 코드 1  요청 1   (B3-2가 셸에 남기는 값)
(① 200·통과)(●② 200·검증 실패)(③ 400)(④ 응답 없음)
```

대표 시안 4 · `rest-3` (Side B)

```
Side Quest B · 탐구 3 / 5 · 동작 원리     미션 밖 탐구 · B3-2 흐름에 직접 나오지 않는 개념
같은 자원 주소에 GET·POST·PUT·PATCH·DELETE를 보내면 무엇이 달라질까?
[교육용 시뮬레이션 · 브라우저 안의 가상 메모 저장소 · 실제 서버·네트워크 요청 없음]
(GET)(POST)(PUT)(●PATCH)(DELETE)   대상 [/memos/2 ▾]   ☑ done [true ▾]  ☐ text
[가상 요청 보내기] [초기화]
PATCH /memos/2 → 200 OK · {"id":2,…,"done":true} · 저장소: 메모 2 바뀜 · CRUD: 고치기
```

### 8.3 학습 인덱스

v0.5 `LearningIndexLayout`(PC 고정 열 · 1240–1439px에서 P와 함께면 레일 · < 1000px drawer)을 재사용하고 내용만 바꿉니다. 저장 키 `b32-v07-learning-index`.

1. 머리: `학습 인덱스` · 닫기
2. 현재: `관점: Git` · `Main 3 / 6` (Side: `Side Quest A · 2 / 4`)
3. 현재 관점의 Main 목록(`aria-current="page"` + `현재 화면`)
4. 현재 관점의 Side Quest(현재 퀘스트는 단계 펼침) · Practice 목록
5. 끝: `학습 허브로`(관점 유지) · `관점 바꾸기`(허브로)

위치는 완료율이 아닙니다(체크·퍼센트·완료 표시 없음).

## 9. 원고 형식 계약

`learning-v0.7.md` 하나를 웹이 직접 읽습니다(`?raw`). **줄 단위가 아니라 Markdown AST(GFM)로** 읽습니다. 펜스 코드 안의 `#`는 제목이 아니고, 필드는 “문단의 첫 노드가 굵은 글씨이고 그 글자가 아래 필드 이름 중 하나와 정확히 같은” 경우만입니다(해설 안의 `**API 키**는` 같은 강조는 필드가 아님). 표 셀은 기존 `parseGfmTable`처럼 첫~마지막 자식 범위를 읽어 인라인 Markdown과 코드를 보존합니다. 구획 머리 아래·표 앞의 설명 문단은 허용하고 무시합니다.

필수·선택: `svg:` 시각화는 `시각화 명세` 없음, `figure:`·`sim:`은 `시각화 명세` 목록 1개 필수. 단위의 `관련 실습`·`관련 탐구`·`비교 표`, Side 단계의 `관련 실습`과 표·코드 필드는 선택. Practice는 `### Lab NN`(가운뎃점 없음). `원인 이해`는 단위 또는 Side 단계 ID.

| 구획 | 형식 |
| --- | --- |
| `## 학습 허브` | `**허브 제목**`·`**허브 부제**`·`**구조도 설명**`·`**관점 안내**`·`**목표 안내**`·`**학습 안내**`·`**강의 안내**` 한 줄 필드, `**구조도 노드**`·`**구조도 연결**`·`**Python 구획**` 표 |
| `## 공식 목표 이름` | 표 `목표`·`짧은 이름` (1–5). 목표 문장은 `storyboard-v0.5.md` 인트로 |
| `## 동작 위치` | 표 `위치`·`종류`(연결·구획·노드)·`대상`(`a → b` · `python:<구획>` · 노드)·`이름` |
| `## 학습 관점` | `### <id> · <이름>` (id ∈ all·git·python·ai) · `**경로 질문**`·`**소개**`·`**순서**`(단위 ID를 ` · `로)·`**Side Quest**`·`**Practice**`(두 자리 Lab) |
| `## 학습 단위` | `### <id> · <제목>` · `**목표**`(1–5·도입) · `**위치**` · `**시각화**`(`svg:<자산>:<상태>` · `figure:<id>` · `sim:<id>`) · `**시각화 명세**`(목록, 구현 지시) · `**근거**`(`; `로 나눈 배지) · `**핵심 메시지**` · `**관점 질문**` 표(`관점`·`학습 질문`·`관점 메모`, 메모 `—`는 없음) · `**해설**`(다음 필드까지 문단) · 선택 `**비교 표**` · `**이해 확인**` `질문 → *답*` · 선택 `**관련 실습**`(`lab:NN`)·`**관련 탐구**`(퀘스트 ID) · `**용어**` |
| `## Side Quest` | `### <퀘스트> · <이름>` + `**출발 질문**`·`**소개**`·`**미션 연결**`(단위 ID). `#### <단계> · <제목>` + `**탐구 단계**`·`**미션 위치**`(위치 ID 또는 `없음`)·`**시각화**`·`**시각화 명세**`·`**근거**`·`**핵심 메시지**`·`**학습 질문**`·`**해설**`·선택(`**비교 표**`·`**도식 표**`·`**표 실행 규칙**`·`**초기 메모**`·`**다음 ID**`·`**코드 비교**`)·`**이해 확인**`·`**관련 실습**`·`**용어**` |
| `## Practice Lab` | `**경로 제목**`·`**소개**`, `### Lab NN` + `**미션 위치**`·`**실행**`·`**관찰**`·`**원인 이해**`(단위·단계 ID) |
| `## 이전 주소 대응` | 표 `이전 주소`·`v0.7`(단위·단계 ID 또는 `허브`)·`안내`(이동·보관·보관 내용 일부 이동) + `**이동 안내**`·`**보관 안내**`·`**일부 이동 안내**` |

**빌드 검증** (`vite.config.ts`의 `b32-v07` build 분기 + 단위 테스트, 오류면 빌드 실패)

1. ID 고유 · 형식(단위·단계는 소문자-하이픈). 새 ID가 옛 ID(`M01`–`M15`·`SQnn(-k)`·`S<n>-<n>[a-z]`·`P01`–`P09`)와 겹치지 않음.
2. 관점 4개, 순서의 단위가 모두 정의됨, 모든 단위가 한 관점 이상에 있음. 관점마다 그 관점 경로의 모든 단위에 `관점 질문` 행이 있고, 경로에 없는 관점의 행은 없음.
3. 전체 관점: 목표 1–5가 각각 한 단위 이상, 첫 등장 순서 3·4·2·1·5, 첫 단위 `도입`.
4. Side Quest **정확히 2편**, 단계 ID 접두가 퀘스트 ID. 위치 ID·`없음`만 허용.
5. 위치 ID는 원고 `동작 위치` 표에, 시각화 ID는 §6.2 등록 목록에 있음(두 목록은 다름). `svg:` 두 자산·상태가 존재. 시각화 ID별 근거 대응(출처·필드·사례 ID)을 코드에 한 번 선언하고 그 기록이 존재하는지 검사(R0·R4·R6·R8·R9·R10·R11·R12, S-화면 결과). `시각화 명세` 산문에서 ID를 추출하지 않음.
6. 용어 ID가 용어사전에 존재. `lab:NN`이 Lab 원고에 등록된 ID. 관련 탐구 ID가 퀘스트. Practice 원인 이해 규칙(§5.2): 관점 목록의 각 Lab은 그 관점 경로의 **단위**를 하나 이상 원인으로 가짐(Lab 01 예외). Side 단계 원인은 존재만 검사하고 표시 여부는 §5.2.
7. 이전 주소 대응: v0.6 Main 15·Side 25단계·v0.5 33화면을 빠짐없이 덮음. 대상이 존재.
8. I13 표 11행·초기 메모·다음 ID를 전이 함수로 재현(v0.6 규칙과 같음).

## 10. URL 계약

경로는 기존 HashRouter의 `/missions/main-M06/story`·`/missions/main-M06/lab/:labId?`를 그대로 씁니다(공개 route 변경 없음 → Owner Gate 아님). 아래 쿼리는 `b32-v07` 모드에서만, v0.7 전용 모듈 하나(`routeV07`)가 생성과 해석을 함께 맡습니다(canonical과 복귀 주소가 같은 함수, 허용 목록 기반, 임의 URL을 복귀 대상으로 받지 않음).

### 10.1 형식

| 화면 | 주소 (`#` 뒤) | 정규형 |
| --- | --- | --- |
| 허브 | `/missions/main-M06/story` · `…?lens=git` | `lens` ∈ git·python·ai. **전체는 늘 `lens` 생략** |
| Main 단위 | `…/story?unit=git-result&lens=python` | 키 순서 `unit`·`lens`·`ret`·`from-lab` |
| Side 단계 | `…/story?side=stage-2&lens=git&ret=git-ask` | `side`·`lens`·`ret`·`from-lab` |
| Lab | `/missions/main-M06/lab/03?lens=git&from=git-ask` · Side에서: `…/lab/03?lens=git&from=stage-3&ret=git-ask` | `lens`·`from`·`ret` |
| 용어사전 (스토리에서) | `/terms/<id>?b32-story=<정규 스토리 쿼리를 인코딩>` | 스토리 쿼리는 같은 해석기로 검증 |
| 용어사전 (Lab에서) | `/terms/<id>?b32-lab=<v0.7 Lab 토큰>` | 토큰 = Lab 상세 또는 목차 구분 · Lab ID 또는 결과 행 · 정규 Lab 쿼리(`lens`·`from`·`ret`) · 허용 앵커(`results`·`b`·`c`). 형식은 Codex가 정하되 중복 키·두 복귀 키 동시·경로와 맞지 않는 ID·길이 초과·비정규 값은 거부(복귀 링크 없음) |

### 10.2 관점 우선순위

1. 관점은 모든 내부 링크(이전·다음·인덱스·관련 링크·Lab·용어·복귀)에 실려 **유지**됩니다. 사용자가 관점을 바꾸는 곳은 허브뿐입니다.
2. 정상 링크는 **현재 관점에서 유효한 곳만** 만듭니다(관련 실습·탐구 필터, Side 마지막 단계의 `미션 연결 단위로`는 그 단위가 현재 관점 경로에 있을 때만, 없으면 `학습 허브로`와 유효한 복귀만).
3. 목록 밖 **Side**·**Lab**을 직접 주소나 Lab 본문 링크로 열면 관점을 **유지**한 채 엽니다. 인덱스에는 그 퀘스트를 `직접 연 탐구`로 표시하고 퀘스트 안 이동을 제공합니다. Lab은 `이 관점의 Practice 목록 밖 Lab` 표시(§5.2).
4. **관점이 바뀌는 유일한 예외**: 현재 관점 경로에 없는 **Main 단위**를 주소로 직접 열거나 이전 주소를 변환한 경우. 그 단위를 담은 첫 관점(전체 → Git → Python → 외부 AI)으로 바꾸고 안내 `이 화면은 선택한 관점의 경로에 없어 <관점> 관점으로 열었습니다.`
5. 관점을 복구하거나 바꾼 뒤 `ret`·`from`을 다시 검사합니다. 새 관점 경로에 없는 Main 단위를 가리키면 그 키만 버리고 안내합니다. Side 단계를 가리키면 유지합니다.

### 10.3 복귀(`ret`·`from`·`from-lab`) 규칙

| 이동 | `ret` / `from` |
| --- | --- |
| Main → Main (이전·다음·인덱스) | `ret` 없음 |
| Main → Side (관련 탐구·인덱스) | `ret=<출발 Main 단위>` |
| Side → Side (퀘스트 안 이전·다음, 인덱스로 다른 퀘스트) | `ret` 유지 |
| Side → Main (`미션 연결 단위로`·인덱스) | `ret=<출발 Side 단계>` (한 단계) |
| `← 돌아가기` (복귀 링크) | 대상 화면으로, `ret` 없음 |
| 허브로 | `ret` 없음 (관점은 유지) |
| Main → Lab | `from=<단위>` |
| Side → Lab | `from=<Side 단계>` + 현재 `ret`(있으면) |
| Lab → 돌아가기 | `?<from 화면>&lens&ret&from-lab=NN` |
| 같은 Lab의 앵커(`#results`·`#b`·`#c`) · Lab → 용어 → Lab | `lens`·`from`·`ret` 유지 |
| Lab 이전·다음·목차 | `lens` 유지, `from`·`ret` 버림 |
| Lab 머리의 `원인 이해` 링크 → 단위·단계 | `lens`만. 별도 Lab 복귀 링크 없음(브라우저 뒤로) |

- `ret`이 자기 자신이면 무효. `from-lab`은 Lab ID 허용 목록으로 검증하고, 안내를 닫거나(replace) 다른 화면으로 이동하면 제거합니다.
- 대표 왕복(테스트): `git-ask` → `stage-3`(ret=git-ask) → Lab 03(from=stage-3, ret=git-ask) → `#results` → 용어 → Lab 03 → `stage-3` → `git-ask`. Git 관점 Lab 목차 결과 행 → 용어 → 같은 행.

### 10.4 기록

- push: 이전·다음·키보드·인덱스·관련 링크·시작 버튼·목록 링크·복귀 링크.
- replace: 정규화(이전 주소 변환 포함), 안내 닫기, 허브 관점 변경.
- 새로고침·뒤로·앞으로는 같은 해석 함수. 연속 입력은 최신 해시에서 다시 계산(v0.6 방식).

### 10.5 잘못된 주소와 이전 주소 (처리 순서)

해석 순서: ① 길이(1024자 초과 → 허브·안내) → ② 화면 키 결정: v0.7 키(`unit`·`side`)가 **단일·유효**하면 그것, 아니면 이전 키(`path/step`, `scene/screen`, `scene`만), 둘 다 아니면 허브(이전 허브 키 `hub`·`axis`는 허브 관점으로) → ③ 관점(§10.2) → ④ 보조 키(`ret`·`from-lab`) 검증·변환 → ⑤ 모르는 키 제거 → ⑥ 정규 주소로 replace + 안내 한 번.

| 입력 | 처리 |
| --- | --- |
| `unit=<없는 ID>` · `side=<없는 단계>` · 퀘스트 ID만 | 허브(관점 유지) · 복구 안내 |
| `unit`과 `side`를 함께 · 같은 화면 키 중복 | 이전 키가 단일·유효하면 그것, 아니면 허브 · 안내 |
| `lens=foo` · 중복 | `lens` 버리고 전체 · 안내 |
| 잘못된 `ret`·`from-lab` | 화면 유지, 그 키만 버림 |
| 모르는 키 | 화면 유지, 그 키만 버림 · 안내 |
| v0.6 `path=main&step=Mnn` · `path=side&step=SQnn-k` · v0.5 `scene=&screen=` · `scene`만(그 Scene 첫 화면) | 원고 `이전 주소 대응` 표로 바꾼 뒤 정규 주소. 안내는 표의 `안내` 종류(이동 · 보관 내용 일부 이동 · 보관). 보관은 허브 + 보관 안내 |
| 이전 주소 안의 `ret`·`from-lab` | `ret`은 같은 표로 변환(보관 대상·자기 자신이면 버림), `from-lab`은 Lab ID면 유지 |
| v0.6 `hub=main/side/lab` · `axis=git` · `axis=git,ai` | 허브 · `axis` 하나면 그 관점, 여럿이면 전체 · 안내 |
| Lab `from`·`ret`이 이전 ID(`M10`·`SQ03-5`·`S4-6`) | 같은 표로 변환. 보관 대상이면 Lab은 그대로 두고 복귀 링크 없이 안내 |
| 이전 용어 복귀 값(v0.6 `b32-lab=07:SQ03-5:M10` 형식) | 지원하지 않음. 용어 화면은 그대로, 복귀 링크 없음. `b32-story`는 스토리 쿼리이므로 위 해석기로 변환 |

`S4-1`(REST·HTTPS)은 `api-request`로 이동하며, REST 정의는 그 화면의 범위 칩이 Side B로 안내합니다.

## 11. 구현 범위와 격리 (Codex 인수인계)

### 11.1 새로 만드는 것 (모두 `b32-v07` 모드에서만 번들)

- `src/b32Story/` v0.7 파일: 원고 파서·모델(`parseLearningV07.ts`, `learningV07.ts`), 주소(`routeV07.ts`), 허브(`B32HubV07.tsx`), 슬라이드(`B32StoryV07.tsx`), You Are Here(`B32WhereV07.tsx`), 시각화 26종(`B32VisualsV07*.tsx`), Lab 래퍼(`B32LabV07.tsx`), 용어 복귀(`B32LearningReturnV07.tsx`), CSS(`b32V07.css`), 단위 테스트(`learningV07.test.tsx`). 파일 이름은 Codex가 조정할 수 있습니다.
- `playwright/b32-learning-refine-v07.spec.ts`.
- `package.json` `"dev:b32-v07": "npm run data:build && vite --mode b32-v07 --port 4178 --strictPort"`, `playwright.config.ts` `B32_V07=1` 분기(4178, 자체 서버).

### 11.2 최소 수정만 허용 (기본 동작 보존, 회귀 테스트로 확인)

`reviewMode.ts`(모드 상수) · `App.tsx`(v0.7 Story·Lab lazy 분기를 v0.6 앞에) · `vite.config.ts`(v0.7 build 검증 분기. Node에서 읽는 순수 검사와 원시 파일 입력만, React·`?raw` 런타임 진입점을 끌어오지 않음) · `B32LearningReturn.tsx`(v0.7 lazy 분기. 잘못된 v0.7 토큰이 기존 판의 복귀 처리로 넘어가지 않게) · 공유 표현 조각·순수 데이터의 **export 추가**.

- **Lab** (B-0 P3): `B32Lab.tsx`에 v0.7일 때만 쓰는 선택형 입력 — 정렬된 Lab 목록(현재 관점), 내부 href 생성기(목차·결과 인덱스·상세 머리·GNB·상태 카드·준비 Lab·이전·다음·잘못된 ID 복귀), 결과 행 용어 토큰. `B32LabMarkdown.tsx`에 v0.7일 때만 쓰는 **링크 재작성** 선택형 입력(`#lab-NN`·`#실습-정리`·내부 앵커를 생성기에 위임). 본문 글·명령·복사·비용 표시는 그대로. 입력이 없으면 기존 동작과 완전히 같아야 함.
- **Story** (B-0 P3): v0.7은 **전용 마크업**으로 §8.2 순서를 만들고, `PresentationSurface`·`LearningFocusNav`·`LearningIndexLayout`과 P·키보드 동작 조각만 공유합니다(필요하면 작은 훅으로 export). `B32Story.tsx`의 기본 구조는 바꾸지 않습니다. 인덱스에서 Main 뒤에 Side·Practice를 놓기 위해 `scenes`와 `content.footer`를 씁니다(`content.related`는 Main보다 먼저 렌더됨).
- `B32Figure`의 v0.3 SVG 자산을 쓰기 위해 `b32IntegratedReview`에 v0.7을 포함하거나 v0.7 전용 동등 로더를 둡니다. 공유 코드에서 v0.7 원고·시각화·CSS로 가는 무조건 import를 만들지 않습니다.

### 11.3 금지

- v0.2–v0.6 검토 모드·공개 빌드의 동작·출력 변경. 공통 `missionUI`·다른 미션·용어사전·지도 데이터 변경.
- `storyboard-v0.5.md`·`quests-v0.6.md`·`lab-guide-v0.3-r1.md`·근거 파일·v0.6 원고 변경. **v0.7 원고 수정도 Claude만** 합니다(문제는 보고).
- 기존 슬라이드·시각화 컴포넌트를 통째로 v0.7 슬라이드에 마운트.
- 실제 AI API 호출·외부 네트워크 요청·실제 API 서버 구축. API 키·민감정보 노출.
- commit·push·stash·브랜치 조작(Claude만 로컬 커밋, Owner만 Push).

## 12. QA 계획

### 12.1 자동

| 범위 | 확인 |
| --- | --- |
| 단위 (Vitest) | §9 빌드 검증 8종 · 관점 경로 계산(N·n/N·시작·이전·다음·인덱스) · 관련 링크 필터 · §10 주소 해석 표 전부(canonical·안내 유무) · 이전 주소 대응 전부 · I13 11행 · 허브 정적 렌더(관점 4개의 질문·목록 개수) |
| Playwright v0.7 | 허브 관점 전환 → 질문·Main/Side/Practice 목록·시작 위치 변경 · 관점 4개를 처음부터 끝까지 다음으로 이동하며 `n / N`·h1(관점 질문) 확인 · You Are Here 방향(`git-result` git→python, `api-request` python→ai, `response-extract`·`http-response` ai→python, `validate-exit` verify 구획, `human-judgment` draft 노드) · 슬라이드 안 `[role=tablist]` 0 · 시각화 안 자체 이전·다음 0 · 새로고침·뒤로 가기 후 관점 유지 · Main → Side → 복귀, Main → Lab → 복귀(관점 유지), Lab → 용어 → Lab · 이전 주소 대응 표본(M10·SQ03-4·SQ05-2·S4-6·`axis=git`) · `validate-exit` 시나리오 ② 종료 코드 1 · `rest-3` 가상 요청(PATCH·DELETE 두 번) · 외부 호스트 요청 0 · 1280×720·1440×900·390×844·360×740 × Dark/Light 캡처, 가로 넘침 0, 키보드(관점 선택·P·인덱스) · 모든 활성 화면에서 `[data-v07-visual]` 정확히 1개·`[role=tablist]` 0·`도식 보기 선택`/`도식 단계 이동` 0·시각화 안 이전·다음 0 · 대표 조작 전후에 `unit`/`side`·h1·`n / N` 유지 · P·인덱스 열고 닫아도 조작 상태 유지, 화면 이동 시 초기화 · §10.3 대표 왕복 · 목록 밖 Side·Lab 직접 진입 시 관점 유지 · 경로 밖 Main 직접 진입 시 관점 복구 안내 |
| 회귀 | v0.6 30 · v0.5 20 · v0.4 29 · v0.3 16 · 기존 B3-2 69 · 전체 Vitest(기준 628/633, 실패 5 = `glossary_visual_contract` 기존) · `tsc` · 공개 빌드 · `b32-v07`·`b32-v06`·`b32-v05`·`b32-v04`·`b32-review` 빌드 · 다른 모드 산출물에 v0.7 원고 문자열·CSS·저장 키가 없음 · `mission:ui-check`(기존 실패 `all 21 card links introduce a mission`만) · 비밀값 검사 |

Codex 샌드박스에서 서버·브라우저가 막히면(v0.6 기록: `listen EPERM`, Chromium 없음) Codex는 spec 작성과 `--list`까지, 실행·캡처는 Claude가 샌드박스 밖에서 `PLAYWRIGHT_CHANNEL=chrome`으로 합니다. 수집만 하고 통과로 보고하지 않습니다.

### 12.2 교육 검토 (Phase C, Claude)

실제 브라우저에서 허브부터 관점 4개를 각각 처음부터 끝까지, Side 2편, 관점별 Practice 머리를 차례로 진행하며 [learning-path-review.md](../../../reports/b32-learning-refine-v07/learning-path-review.md)의 기준(반복 설명, 복잡한 UI, 불필요한 탭, 흐름 단절, 관점 질문의 연결, 현재 위치가 맞는지)으로 기록합니다. Codex와 수정 최대 2회.

## 13. 대면 강의 영향

| 구간 | 화면 | 강사 행동 |
| --- | --- | --- |
| 도입 | 허브 | 다섯 요소와 화살표 방향, Git–외부 AI 사이에 선이 없는 이유. 관점을 바꾸면 질문과 순서가 바뀌는 것을 시연 |
| 본 강의 | 전체 관점 14 | 단위마다 You Are Here로 “지금 어디”를 짚고 질문 하나에 답. `git-result`·`validate-exit`에서 종료 코드와 상태 코드를 구분. `temperature`·`max-tokens` 시뮬레이션 시연 |
| 함께 실습 | Practice 01–03 | 강의 중 함께 실행 |
| 강의 후 | Git·Python·외부 AI 관점, Side A·B, Practice 04–09 | 자율. Lab 07·08은 키·비용 안내 |

강의 시간은 시범 수업에서 확인합니다(미검증).

## 14. 정책 체크리스트와 자체 검토 (Phase A)

| 항목 | 결과 | 메모 |
| --- | --- | --- |
| 공식 미션 목표·실제 구현 확인 | PASS | 목표 원문·번호 유지. 구현 차이는 `validate-exit`·`human-judgment` |
| 스토리·개념지도·용어사전·학습가이드 역할 | PASS | §2. 개념지도 미구현 유지 |
| 관점 4개의 독립 흐름 | PASS (원고) | §4 · [경로 검토](../../../reports/b32-learning-refine-v07/learning-path-review.md) Phase A 절 |
| 공식 목표 5/5 (전체) | PASS | §4.1 |
| Side Quest 정확히 2편 | PASS | §5.1 |
| §06 구분 항목 | PASS (원고) | §4.2 |
| 중복 제거 | PASS (원고) | §4.6 |
| 사실·재현·예시·시뮬레이션·미확인 구분 | PASS | 단위마다 `근거`, 시각화마다 배지 |
| 실제 AI API 호출 | 0회 | Phase A는 저장소 안 근거 파일만 읽음. 외부 접근 없음 |
| 민감정보 | PASS | 키·이메일·로컬 절대 경로 없음 |
| 콘텐츠 독립 검토 | 미실시 | Claude↔Codex 교차 검토로 대신. GPT 독립 검토는 Owner 최종 게이트 |
| 웹 통합·공개 승인 | 미검증 | Phase B–D |

## 15. Phase B-0 협의 결과 (2026-11-30)

[Codex 설계 검토](../../../reports/b32-learning-refine-v07/codex-design-review.md)의 문제 8건·질문 5건을 모두 반영했습니다. 이 절을 담은 커밋이 **웹 통합 기준 원고**입니다.

| 번호 | 결정 | 반영 |
| --- | --- | --- |
| P1 · Q1 | 관점은 유지가 원칙. 목록 밖 Side·Lab은 관점 유지 + `직접 연 탐구`/`목록 밖 Lab` 표시. 관점 변경은 경로 밖 Main 직접 진입·이전 주소 변환에서만. 전체는 `lens` 생략으로 통일. 복구 후 `ret`·`from` 재검사. 미션 연결 링크는 현재 관점에 있을 때만 | §5.2 · §10.2 |
| P2 · Q2 | 이동별 `ret`/`from` 표. Lab 이전·다음·목차는 `lens`만 유지. v0.7 `b32-lab` 토큰에 Lab/목차·행·정규 쿼리·허용 앵커 포함. 이전 `b32-lab` 형식은 지원 안 함(복귀 없음). 처리 순서와 `scene`만·이전 `ret` 변환 명시. Lab 예시의 자기 복귀 수정 | §10.1 · §10.3 · §10.5 |
| P3 | `B32Lab` 선택형 목록·href·토큰 입력, `B32LabMarkdown` 링크 재작성 입력. Story는 v0.7 전용 마크업 + 공유 조각. 빌드 격리 조건 | §11.2 |
| P4 · Q5 | 근거 대응은 B-0 자료 대조 표를 구현 기준으로. `git-ask`는 실행 순서를 주장하지 않음(표 순서). `validate-exit` ①·②는 `수업용 구성 시나리오`로 표시하고 층마다 근거 배지. `context`의 `+` 두 줄 명시. `finish_reason`은 S4-7 JSON에서 | §6.2 · 원고 `git-ask`·`context`·`validate-exit` |
| P5 | Lab 07 = `commit` 1회, Lab 08 = Lab 07 COMMIT을 두고 `pr` 1회(건너뛰었으면 +1). `rest-5`의 GET은 교육용 예시 클라이언트에서만, B3-2는 다른 줄에 실제 POST 대상으로 | 원고 Practice · `rest-5` |
| P6 | AST(GFM) 파싱, 필드 이름 정확 일치, 필수·선택 필드, Lab 제목, 설명 문단 허용, 위치·시각화 등록 목록 분리, R11 포함 | §9 |
| P7 | `figure:` 12 · `sim:` 12 · SVG 2. `data-v07-visual` 표식과 금지 UI 단언, 조작 전후 위치 유지 | §6.1 · §12.1 |
| P8 · Q4 | 위치 줄 높이 = 구조도+글자(1000px 이상 ≤ 96px), 좁은 폭은 구조도 ≤ 64px + 글자 한 줄. 첫 화면 비율 ≥ 0.6과 별도로 핵심 결과 노출. `validate-exit` 검사 목록은 P, `rest-3` 나란히/세로 쌓기. 360px 테스트 추가 | §7.1 · §8.2 · §12.1 |
| Q3 | 목록 밖 준비·정리 Lab 링크는 관점 유지(목록 밖 Lab 표시). `stage-3` 원인 링크는 `stage`가 현재 관점 Side 목록에 있을 때만 | §5.2 |

