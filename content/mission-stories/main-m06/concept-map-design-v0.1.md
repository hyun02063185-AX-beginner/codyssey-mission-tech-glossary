# B3-2 미션 개념지도 설계서 v0.1 (Phase A)

- 미션: 본과정 B3-2 `main-m06` — 내가 고친 코드 설명을 AI가 대신 써주는 도우미 만들기
- 대상: 입문자(L0). 기준 스토리: v0.7 정식 공개본(PR #54, main `c335c22`). 이 문서는 v0.7을 다시 만들지 않는다.
- 브랜치 `content/b32-concept-map-plan` · 기준 커밋 `81d5c27` · 미션 수행 저장소 `Codyssey_B3-2` `be21c49`
- 데이터 초안: [concept-map-draft-v0.1.json](concept-map-draft-v0.1.json) (공통 엔진 `ConceptMapData` 형태 + 설계 전용 필드 `kind`·`rationale`)
- 시안·검증·검토 기록: [reports/b32-concept-map-plan/](../../../reports/b32-concept-map-plan/README.md)
- 예정 경로: `/missions/main-M06/story/concepts` — **아직 만들지 않았다.** 라우터·학습자료 목록에 등록하지 않았다.

> 표(노드·관계·비교·확장·연결)는 `python reports/b32-concept-map-plan/render_tables.py`가 JSON에서 다시 그린다. 표를 손으로 고치지 말고 JSON을 고친다.

## 1. START_GATE 판정 — PASS

[미션 시작 게이트 §2](../../../docs/mission-guides/mission-start-gate.md)의 확인 항목과 이번에 실제로 확인한 근거다. 접근하지 못한 자료는 없었다. 이미 승인된 스토리 결과(`STORY_GATE`)는 다시 검토하지 않고 재사용했다.

| 항목 | 근거 | 판정 |
| --- | --- | --- |
| 실행 계약 | `AGENTS.md`, `docs/mission-guides/mission-start-gate.md`, `workflow.md`, `learning-operation-policy.md`, `mission-ui-standard.md`(개념지도 Map-first) 열람 | 확인 |
| Notion 운영 표준 | [미션 운영 표준 v1.3](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) 열람(Story First·Visual First·Herdr §7-A) | 확인 |
| 미션 카드 | [B3-2 Notion 카드](https://app.notion.com/p/3d462d4e038081c0a49ef344c7cea6a9) 열람 — 공식 Mission Core·미션 ID 대응(B3-2 ↔ `main-m06`) | 확인. 카드 상단 상태(2026-12-01)는 v0.7 병합까지만 적혀 있어 정식 공개·개념지도 착수가 반영 전이다(다음 Milestone 동기화 대상) |
| 미션 수행 저장소 | `Codyssey_B3-2` `be21c49`의 `main.py`·`ai_gitgen/`(git_collector·security·prompts·ai_client·validators) 직접 열람 | 확인 |
| 승인 기준 | v0.7 원고·설계(`learning-v0.7.md`·`design-v0.7.md`), 릴리스 기록 `reports/b32-learning-refine-v07/` — 정식 공개, "B3-2 개념지도: 미구현" | 확인 |
| 작업 범위 | 설계·시각 시안·구현 가능성 검토만. 웹 통합·main 병합·배포 없음 | 확인 |
| 환경 | Windows 11 · Git Bash/PowerShell 7 · Herdr(실행 확인) · Codex CLI 0.173.0 `gpt-6.2-sol` high · read-only · 브랜치 재사용(새 worktree 없음) | 확인 |

## 2. 목적과 범위

- **스토리는 시간과 흐름, 지도는 역할과 의미 관계.** 지도는 "다음에 무엇을 하나"가 아니라 "이 기술은 무슨 일을 맡고, 누구와 무엇으로 이어지나"에 답한다. 실행 순서는 그리지 않는다(범례 문구로 명시).
- **넓히지 않고 고른다.** v0.7에 나온 용어 중 B3-2 프로그램이 실제로 쓰거나 입문자가 실제로 혼동한 것만 노드로 둔다. 30개, 모두 기본 보기에 보인다(보충 0).
- **Git과 외부 AI 사이에는 선이 없다.** 둘 사이는 운영체제 → Python → HTTP API를 거친다(검증 스크립트가 Git↔AI 직접 관계를 실패로 처리).
- **B3-2는 클라이언트 미션이다.** REST·CRUD·Express·FastAPI·Uvicorn은 노드로 두지 않고 외부 AI API의 확장(E03)과 비교 카드(C05)에서 **Side Quest B**로 보낸다. 용어 링크도 확장 안에만 둔다(검증 스크립트가 노드·관계의 REST·서버 기술 용어 링크를 실패로 처리).
- 새 시뮬레이션·애니메이션·중첩 탭·비교 엔진을 만들지 않는다. 비교는 공통 엔진의 기존 비교 카드(`contrasts`)를 쓴다.

## 3. 구조 — 세 기술 축과 두 연결층

세 기술 축(Git · Python · 외부 AI) 사이에 **연결층** 두 개를 둔다. 연결층이 있어야 "Git과 Python은 무엇으로 이어지나"(운영체제: 프로세스·파이프·종료 코드)와 "Python과 외부 AI는 무엇으로 이어지나"(HTTP·HTTPS·JSON·API 키·상태 코드)를 선 하나하나로 설명할 수 있다. 연결층은 회색 점선 영역으로 그려 네 번째 축처럼 보이지 않게 한다.

```txt
                         ┌ 사람 ─────┐
                         │ 사용자     │─────────────────────────────────────────────┐
                         └─────┬─────┘                                               │
┌ Git · 변경 정보 ────────┐┌ 운영체제 ┐┌ Python · 흐름 제어 ──────┐┌ HTTP API ┐┌ 외부 AI ─┐│
│ 작업 폴더               ││ 운영체제 ││ CLI·argparse  System P.  ││ JSON     ││ temper.  ││
│             git diff    ││ stdout·  ││ 민감정보 검사 User P.    ││ HTTPS    ││ 모델     ││
│ 스테이징    Git 프로그램 ││ 파이프   ││ subprocess    API 요청   ││ HTTP     ││ 외부AI API││
│             diff --cached││          ││ Git 문맥      예외 처리  ││ API 키   ││ max_tok. ││
│ 로컬 저장소             ││ 종료 코드││               출력 검증  ││ 상태 코드││ 생성 초안 │◀┘
└─────────────────────────┘└──────────┘└─────────────┬────────────┘└──────────┘└────▲─────┘
                                                     └──────── 형식을 검사 ──────────┘
```
| 영역 | 색 | 담는 것 | 배치 원칙 |
| --- | --- | --- | --- |
| Git · 변경 정보 | 따뜻한 주황 | Git 프로그램, 세 칸, diff 명령 | 각 diff 명령을 **자기가 비교하는 두 칸 사이**에 두고(git diff: 작업 폴더↔스테이징, --cached: 스테이징↔로컬 저장소), 두 명령은 Git 프로그램과 '포함' 실선으로 잇는다(Git 영역이 따로 떨어지지 않게) |
| 운영체제 (연결층) | 회색 점선 | 프로세스, 출력 통로, 파이프, 종료 코드 | 위는 "글자가 오는 길"(stdout·stderr → 파이프), 아래는 "성공 여부가 오는 길"(종료 코드)로 나눠 C02를 눈으로 보이게 |
| Python · 흐름 제어 | 파랑 | B3-2가 직접 쓴 코드 | 왼쪽 열은 Git 쪽 일(입력·실행·문맥), 오른쪽 열은 AI 쪽 일(프롬프트·요청·예외·검증) |
| HTTP API (연결층) | 회색 점선 | JSON, HTTPS, HTTP, API 키, 상태 코드 | HTTP를 가운데 두고 HTTPS(위)·API 키(아래)가 바로 붙는다 |
| 외부 AI · 초안 생성 | 보라 | 외부 AI API, 모델, 두 파라미터, 생성 초안 | 파라미터는 영향을 주는 대상 바로 옆(temperature ↔ 모델, max_tokens ↔ 초안) |
| 사람 | 초록 | 사용자 | Python 입구 위. 마지막 판단 선은 지도 위쪽 바깥 길로 초안에 닿는다 |

배치 검증(`node reports/b32-concept-map-plan/layout.mjs`): 지도 1960×804, **선 교차 0 · 선 겹침 0 · 카드를 지나는 선 0**. 모든 선은 직각 경로이며, 선택해도 좌표가 바뀌지 않는다(엔진의 카메라만 이동).

## 4. 노드 — 30개 (모두 핵심)

<!-- TABLE:nodes -->
| ID | 이름 | 영역 | 구분 | 주 용어(termIds) | 선정 근거 |
| --- | --- | --- | --- | --- | --- |
| N01 | Git 프로그램 | Git | 핵심 | `git` | Git 축의 중심. Python이 실행시키는 기존 도구이고 외부 AI와 직접 닿지 않는다(C10). git status는 오해 위험이 낮아 별도 노드 대신 이 설명에 합쳤다. |
| N03 | git diff | Git | 핵심 | `git-diff` | AI 초안의 근거이자 사람이 확인할 근거인 줄 단위 변경. Side Quest A로 이어진다. |
| N04 | git diff --cached | Git | 핵심 | — (미등록·고유 개념) | git diff와 가장 많이 혼동하는 짝(C01). B3-2가 두 diff를 모두 모으는 이유. |
| N05 | 작업 폴더 | Git | 핵심 | — (미등록·고유 개념) | 두 diff가 무엇과 무엇을 비교하는지 설명하려면 세 칸이 모두 필요하다(Side A stage-2·3). |
| N06 | 스테이징 영역 | Git | 핵심 | `staging-area-git-add` | 두 diff에 모두 등장하는 칸. git diff에서는 기준, --cached에서는 비교 대상. |
| N07 | 로컬 저장소 | Git | 핵심 | `repository` | --cached의 기준(마지막 커밋). B3-2는 커밋하지 않는다는 경계도 여기서 드러난다. |
| N08 | 운영체제와 프로세스 | 운영체제 | 핵심 | `process` | "Python이 Git을 부른다"는 오해를 바로잡는 층. 두 프로그램은 서로 다른 프로세스다. |
| N09 | 파이프 | 운영체제 | 핵심 | — (미등록·고유 개념) | 화면에 보인 글자와 Python이 받은 값의 차이(capture 단위, 2026-11-28 재현). |
| N10 | stdout · stderr | 운영체제 | 핵심 | — (미등록·고유 개념) | 출력 통로는 성공 여부가 아니다(C02). |
| N11 | 종료 코드 | 운영체제 | 핵심 | `exit-code` | Git과 B3-2에 두 번 나오고(C03) HTTP 상태 코드와 혼동된다(C04). |
| N12 | Python CLI · argparse | Python | 핵심 | `python-cli`, `cli` | 사람이 프로그램에 들어가는 입구. 옵션 값이 요청 JSON의 키가 되는 출발점. |
| N13 | subprocess | Python | 핵심 | `python-subprocess` | Git ↔ Python 연결의 Python 쪽 끝. stdout·stderr·returncode 세 값을 받는다. |
| N14 | Git 문맥 | Python | 핵심 | — (미등록·고유 개념) | Git 결과가 AI 요청 재료로 바뀌는 지점. B3-2 고유 개념이라 용어사전 항목은 없다. |
| N15 | 민감정보 검사 | Python | 핵심 | `data-masking` | Git 문맥이 내 컴퓨터 밖으로 나가기 전에 멈추는 안전장치. 무엇이 전송되는지 설명하는 핵심이라 기본 보기에 둔다. |
| N16 | System Prompt | Python | 핵심 | `prompt-design` | 미션 규칙이 요청에 실리는 자리. User Prompt와 짝(C08). |
| N17 | User Prompt | Python | 핵심 | — (미등록·고유 개념) | Git 문맥이 요청에 실리는 자리. 초안 근거의 범위를 정한다. |
| N18 | API 요청 코드 | Python | 핵심 | — (미등록·고유 개념) | Python ↔ HTTP 연결의 Python 쪽 끝. 직렬화와 전송을 맡는다. |
| N19 | 예외 처리 | Python | 핵심 | `exception-handling` | 실패를 종료 코드 1로 바꾸는 곳. HTTP 상태 코드와 종료 코드 사이의 유일한 길(C04). |
| N20 | 출력 검증 | Python | 핵심 | `output-validation`, `post-processing` | 형식만 검사한다(C09). Python과 외부 AI 결과물을 잇는 유일한 직접 선의 출발점. |
| N21 | JSON | HTTP API | 핵심 | `json`, `json-request-response` | 요청 구조와 초안 글 형식의 혼동(C07). 두 프롬프트가 실리는 그릇. |
| N22 | HTTP | HTTP API | 핵심 | `http`, `http-request-response` | 요청·응답을 주고받는 규약. B3-2가 실제로 쓴 통신. |
| N23 | HTTPS | HTTP API | 핵심 | `https` | HTTP와의 차이(암호화된 연결)와 B3-2의 https 강제. |
| N24 | API 키 | HTTP API | 핵심 | `api-key`, `environment-variable` | 인증 정보는 헤더로만 간다. 환경변수와 비밀 관리. |
| N25 | HTTP 상태 코드 | HTTP API | 핵심 | `http-status-code` | 서버가 정하는 값. 종료 코드와 혼동한다(C04). |
| N26 | 외부 AI API | 외부 AI | 핵심 | `ai-api` | B3-2는 이 창구를 쓰는 클라이언트다. REST·CRUD는 Side Quest B로 보낸다(E03). |
| N27 | 모델 | 외부 AI | 핵심 | `ai-model`, `llm` | 확률로 이어 쓰는 쪽. 사실을 확인하지 않는다. |
| N28 | temperature | 외부 AI | 핵심 | `temperature` | 미션 공식 목표의 생성 파라미터. |
| N29 | max_tokens | 외부 AI | 핵심 | `max-tokens` | 미션 공식 목표의 생성 파라미터. 상한이지 목표 길이가 아니다. |
| N30 | 생성 초안 | 외부 AI | 핵심 | — (미등록·고유 개념) | 형식 검증과 사람의 판단이 모두 향하는 결과물. |
| N31 | 사용자 | 사람 | 핵심 | `human-in-the-loop` | 명령을 입력하고 마지막에 판단하는 사람(Human-in-the-loop). |
<!-- /TABLE:nodes -->

**넣지 않은 후보와 이유**

| 후보 | 처리 | 이유 |
| --- | --- | --- |
| git status | Git 프로그램 노드 설명·관련 용어로 합침 | B3-2가 실행하지만 파일 목록만 주고 혼동 위험이 낮다. 30개 상한을 지키려고 합쳤다(Codex 2차) |
| branch · commit · push · pull request | 관련 용어로만 | B3-2는 커밋·push·PR을 하지 않는다. 사용자·로컬 저장소 노드의 용어 링크로 남긴다 |
| shell · kernel | 운영체제 노드의 관련 용어 | B3-2는 셸을 거치지 않는다(`shell=False`). 따로 두면 실행 경로를 오해한다 |
| TLS · 인증서 | HTTPS 노드의 관련 용어 | 입문자 단계에서는 "암호화된 연결"까지만 |
| REST · CRUD · Express · FastAPI · Uvicorn | 외부 AI API 확장 E03, 비교 C05 | 미션 범위 밖(API를 만드는 쪽). Side Quest B로 보낸다 |
| 토큰·비용 | max_tokens 노드의 관련 용어 | 서비스별 계산 방식이 미확인 |
| 환각 | 사용자 노드 확장 E04 | 관계가 아니라 판단해야 하는 이유이므로 확장 설명으로 |
| stdin · 재시도 · 스트리밍 · 로컬 모델 | 제외 | B3-2가 쓰지 않는다 |
| Content-Type 헤더 | HTTP 노드 설명에 흡수 | 노드로 두면 헤더 일반론으로 넓어진다 |

## 5. 관계 — 35개 (모두 핵심)

### 5-1. 관계의 종류와 실행 순서의 구분

작업지시의 여섯 의미 종류(포함·역할·사용·전달·비교·제약)는 데이터의 `kind`에 기록하고, 화면에서는 공통 엔진이 이미 아는 유형으로 그린다. **엔진 코드 변경은 없다**(Owner 결정 D-1).

| 의미(`kind`) | 엔진 유형(`type`) | 선 | 읽는 법 | 개수 |
| --- | --- | --- | --- | --- |
| 역할 · 사용 | 역할 | 화살표 실선 | A가 B에 대해 하는 일(실행·사용·검사·생성·멈춤) | 12 |
| 포함 (명령 소속) | 포함 | 실선 | Git 프로그램이 두 diff 명령을 가진다 | 2 |
| 전달 | 연관 | 점선 | 값이나 글이 A에서 B로 건너간다 | 12 |
| 포함 | 연관 | 점선 | A가 B의 일부로 실린다(프롬프트 → JSON messages) | 2 |
| 제약 | 연관 | 점선 | A가 B의 범위·한도·모양을 정한다(API → JSON 포함) | 3 |
| 비교 | 연관 | 점선 | diff 명령이 어느 칸을 기준·대상으로 삼는가 | 4 |
| 혼동 비교 | 선 없음 | 비교 카드 | 같은 줄로 읽히면 안 되는 짝(§6) | 10 |

- 지도에는 **흐름(`흐름`) 유형을 쓰지 않는다.** "다음 단계"를 뜻하는 선이 없다는 뜻이다. 실행 순서는 미션 스토리가 맡는다.
- 이름표는 동사구로 쓰고(예: "운영체제가 returncode로 전달") 설명은 2~3문장, 근거는 `source` ID로 단다. 구현 사실(`b32-repo`), 실제 실행·재현 기록(`b32-record`), 공식 문서(`python-docs`·`git-docs`·RFC)를 구분하고, 확인하지 못한 것은 "(미확인)"이라고 쓴다.
- 프롬프트 두 개는 모델로 바로 잇지 않고 **JSON의 messages에 실린다**(R17·R18). 층을 건너뛰는 선이 없어야 "Git과 AI 사이에 선이 없다"는 원칙과 맞는다(검증 스크립트가 이웃하지 않는 층을 바로 잇는 관계를 실패로 처리).

<!-- TABLE:relations -->
| ID | 관계 (A → B) | 엔진 유형 | 의미 | 이름표 | 근거 | 중요도 |
| --- | --- | --- | --- | --- | --- | --- |
| R01 | subprocess → 운영체제와 프로세스 | 역할 | 사용 | Git 실행을 요청 | b32-repo, python-docs | 핵심 |
| R02 | 운영체제와 프로세스 → Git 프로그램 | 역할 | 역할 | 별도 프로세스로 실행 | python-docs, b32-story | 핵심 |
| R03 | Git 프로그램 → stdout · stderr | 연관 | 전달 | 결과는 stdout, 안내는 stderr에 | b32-record, b32-story | 핵심 |
| R04 | stdout · stderr → 파이프 | 연관 | 전달 | capture_output이면 파이프로 | b32-record, python-docs | 핵심 |
| R05 | 파이프 → subprocess | 연관 | 전달 | 문자열 stdout·stderr로 받음 | b32-repo | 핵심 |
| R06 | Git 프로그램 → 종료 코드 | 연관 | 전달 | 끝날 때 0 또는 0이 아닌 수 | b32-record | 핵심 |
| R07 | 종료 코드 → subprocess | 연관 | 전달 | returncode로 전달 | b32-repo, python-docs | 핵심 |
| R08 | git diff → 스테이징 영역 | 연관 | 비교 | 기준 | git-docs, b32-record | 핵심 |
| R09 | git diff → 작업 폴더 | 연관 | 비교 | 변경을 보여 줌 | git-docs, b32-record | 핵심 |
| R10 | git diff --cached → 로컬 저장소 | 연관 | 비교 | 기준: 마지막 커밋(HEAD) | git-docs, b32-record | 핵심 |
| R11 | git diff --cached → 스테이징 영역 | 연관 | 비교 | 변경을 보여 줌 | git-docs, b32-record | 핵심 |
| R13 | 사용자 → Python CLI · argparse | 연관 | 전달 | 명령과 옵션 입력 | b32-repo, b32-record | 핵심 |
| R14 | subprocess → Git 문맥 | 연관 | 전달 | 받은 stdout을 여섯 칸에 | b32-repo | 핵심 |
| R15 | 민감정보 검사 → Git 문맥 | 역할 | 역할 | 보내기 전에 멈춤·가림 | b32-repo | 핵심 |
| R16 | Git 문맥 → User Prompt | 연관 | 전달 | user 메시지의 내용 | b32-repo, b32-story | 핵심 |
| R17 | System Prompt → JSON | 연관 | 포함 | system 메시지로 실림 | b32-repo, b32-story | 핵심 |
| R18 | User Prompt → JSON | 연관 | 포함 | user 메시지로 실림 | b32-repo, b32-story | 핵심 |
| R19 | API 요청 코드 → JSON | 역할 | 사용 | 보낼 때 dumps, 받을 때 load | b32-repo, python-docs | 핵심 |
| R20 | API 요청 코드 → HTTP | 역할 | 사용 | POST 요청을 보내고 응답을 받음 | b32-repo, python-docs | 핵심 |
| R21 | HTTPS → HTTP | 역할 | 역할 | 암호화된 연결 위에서 전달 | rfc-https, b32-repo | 핵심 |
| R22 | API 키 → HTTP | 연관 | 전달 | Authorization 헤더에 실림 | b32-repo | 핵심 |
| R23 | HTTP → 외부 AI API | 연관 | 전달 | API 주소로 요청과 응답 | rfc-http, b32-record | 핵심 |
| R24 | 외부 AI API → JSON | 연관 | 제약 | 요청·응답 JSON 모양을 정함 | b32-repo, b32-record, rfc-json | 핵심 |
| R25 | 외부 AI API → HTTP 상태 코드 | 역할 | 역할 | 응답에 처리 결과를 넣음 | rfc-http, b32-record | 핵심 |
| R26 | HTTP 상태 코드 → 예외 처리 | 연관 | 전달 | 오류 번호면 HTTPError로 잡음 | b32-repo, python-docs | 핵심 |
| R27 | 예외 처리 → 종료 코드 | 역할 | 역할 | 오류를 잡으면 1로 끝냄 | b32-repo, b32-record | 핵심 |
| R28 | 출력 검증 → 예외 처리 | 연관 | 전달 | 형식 위반이면 DraftError | b32-repo | 핵심 |
| R29 | 출력 검증 → 생성 초안 | 역할 | 역할 | 형식을 검사 | b32-repo | 핵심 |
| R30 | 외부 AI API → 모델 | 역할 | 역할 | 요청을 모델에 넘김 | b32-story | 핵심 |
| R31 | 모델 → 생성 초안 | 역할 | 역할 | 토큰을 골라 글을 씀 | b32-story, b32-record | 핵심 |
| R32 | temperature → 모델 | 연관 | 제약 | 고르는 확률을 조정 | b32-story, b32-repo | 핵심 |
| R33 | max_tokens → 생성 초안 | 연관 | 제약 | 길이 상한 · 끊길 수 있음 | b32-story, b32-record | 핵심 |
| R34 | 사용자 → 생성 초안 | 역할 | 역할 | diff와 비교해 쓸지 판단 | b32-repo, b32-record, b32-story | 핵심 |
| R35 | Git 프로그램 → git diff | 포함 | 포함 | Git의 명령 | git-docs, b32-repo | 핵심 |
| R36 | Git 프로그램 → git diff --cached | 포함 | 포함 | Git의 명령 | git-docs, b32-repo | 핵심 |
<!-- /TABLE:relations -->

**근거 ID**: `b32-repo` 미션 수행 저장소 `be21c49` · `b32-story` v0.7 원고·설계 · `b32-record` 2026-11-25 Owner 실제 실행 / 2026-11-28 Claude 재현(v0.7 원고가 ID로 참조) · `python-docs` subprocess·urllib.request·json·argparse · `git-docs` git diff · `rfc-http` RFC 9110 · `rfc-https` RFC 2818 · `rfc-json` RFC 8259. HTTP ↔ HTTPS는 R21에 `comparisonNote`(공통점·차이점·주의할 오해)를 붙였다.

## 6. 혼동 개념 비교와 확장 설명

비교는 새 엔진 없이 공통 엔진의 **비교 카드**로 한다. 카드는 노드 상세 패널 안에 열리고, 짝을 이루는 노드로 건너가는 버튼이 있다. 카드의 두 노드 사이에는 직접 선을 긋지 않는다(공통 검증기 규칙). 주소 `?node=<노드>&detail=<카드>`로 카드를 펼친 채 열 수 있다.

<!-- TABLE:contrasts -->
| ID | 비교 | 붙는 노드 | 선을 긋지 않은 이유 |
| --- | --- | --- | --- |
| C01 | git diff ≠ git diff --cached | git diff, git diff --cached | 두 명령은 서로를 부르지 않는다. 각자 어느 칸을 비교하는지만 선으로 이었다. |
| C02 | 출력 통로 ≠ 종료 코드 | stdout · stderr, 종료 코드 | 종료 코드는 출력 통로를 지나지 않는다. 그래서 두 개념을 선으로 잇지 않았다. |
| C03 | Git의 종료 코드 ≠ B3-2의 종료 코드 | 종료 코드 | 누가 남기고 누가 읽는지가 다르다. 받는 쪽이 다르므로 한 줄의 흐름으로 잇지 않았다. |
| C04 | HTTP 상태 코드 ≠ 프로세스 종료 코드 | HTTP 상태 코드, 종료 코드 | 200을 0으로 바꾸는 식의 직접 변환은 없다. 상태 코드 → 예외 처리 → 종료 코드처럼 Python의 판단을 거친다. |
| C05 | API · REST · HTTP는 같은 말이 아니다 | 외부 AI API | REST는 B3-2가 직접 쓴 기술이 아니라 API를 설계하는 쪽의 기준이어서 지도에 노드로 두지 않았다. 자세한 비교는 Side Quest B에 있다. |
| C06 | HTTPS ≠ API 키 | HTTPS, API 키 | 둘은 서로를 대신하지 않고 각자 HTTP 요청에 붙는다. 그래서 각각 HTTP와만 이었다. |
| C07 | API의 JSON 구조 ≠ 초안 글의 형식 | JSON, 생성 초안 | 그릇(JSON)과 그 안의 글은 다른 층이다. 같은 줄의 관계로 읽히지 않도록 잇지 않았다. |
| C08 | System Prompt ≠ User Prompt | System Prompt, User Prompt | 둘은 서로를 바꾸지 않고 같은 요청 JSON의 messages에 따로 실린다. 그래서 각각 JSON과만 이었다. |
| C09 | 형식 검증 ≠ 사람의 내용 판단 | 출력 검증, 사용자 | 검증은 사람의 판단을 대신하지 않는다. 둘 다 같은 초안을 보지만 보는 것이 달라서 각각 초안과만 이었다. |
| C10 | Git과 외부 AI 사이에는 선이 없다 | Git 프로그램, 외부 AI API | 두 기술은 직접 통신하지 않는다. 둘 사이는 늘 Python이 잇는다. |
<!-- /TABLE:contrasts -->

확장 설명(노드 상세의 "더 알아보기")은 관계가 아니라 깊이를 더할 때만 쓴다.

<!-- TABLE:extensions -->
| ID | 붙는 노드 | 제목 | 용어 |
| --- | --- | --- | --- |
| E01 | git diff | 세 칸과 git add · git commit | `commit` |
| E02 | API 키 | 키는 왜 환경변수에 둘까 | `secret-management` |
| E03 | 외부 AI API | REST API와 CRUD는 어디서 배울까 | `rest-api`, `crud` |
| E04 | 사용자 | 그럴듯하지만 근거 없는 문장 | `hallucination` |
<!-- /TABLE:extensions -->

## 7. 미션 스토리·용어사전 왕복

### 7-1. 주소 계약

| 방향 | 주소 | 규칙 |
| --- | --- | --- |
| 스토리 → 지도 | `/missions/main-M06/story/concepts?story=<출발>` (+ `node=`·`term=`·`rel=` 선택) | `<출발>`은 학습자가 있던 v0.7 주소의 쿼리 그대로(`unit`/`side`·`lens`·`ret`·`from-lab`). **v0.7 자신의 해석기 `readStoryV07`**로 읽어 알림 없이 같은 정규 주소가 나올 때만 보존한다 — 관점 경로에 없는 단위, 잘못된 `ret`·`from-lab`, 옛 주소는 출발을 버리고 지도만 연다(추측해서 고치지 않음). 길이 300 제한 |
| 지도 → 스토리(학습자료 메뉴) | 출발 주소 그대로 | 출발이 없으면 v0.7 허브 `/missions/main-M06/story` |
| 지도 → 스토리(노드·관계의 관련 단위) | `/missions/main-M06/story?unit=<단위>&lens=<관점>` | 관점 결정: ① 학습자의 현재 관점 경로에 단위가 있으면 그 관점 유지 → ② 없으면 전체 경로에 있으면 전체 → ③ 그래도 없으면 그 단위를 가진 첫 관점(`diff-hunk` → Git, `cli-entry`·`capture` → Python). Side 단계는 현재 관점을 유지 |
| 지도 → 용어사전 | `/terms/<용어>?b32-map=<지도 상태>` | 복귀 키 `b32-map` 하나만 붙인다(스토리의 `b32-story`와 다른 키라 충돌 없음 — Codex 1차 5번) |
| 용어사전 → 지도 | `b32-map` 값을 정규화해 같은 선택·같은 출발로 복귀 | B4-1 `readMapReturn`과 같은 검사(용어 경로, 키 1개, 길이, 정규 쿼리). 출발이 있으면 "스토리로 돌아가기"도 함께 |

v0.7의 관점(전체 · Git · Python · 외부 AI)은 `story=` 값 안에 그대로 보존되므로, 지도 → 용어사전 → 지도 → 스토리를 돌아도 학습자가 출발한 관점과 단위로 돌아간다.

### 7-2. 시안에서 실제로 확인한 링크 (`captures/capture-log.txt`)

| 출발 | 학습자료 메뉴(스토리) | 노드 관련 단위 예 |
| --- | --- | --- |
| `unit=git-result&lens=git` · git diff 선택 | `?unit=git-result&lens=git` | `?unit=git-ask&lens=git`, `?unit=diff-hunk&lens=git`, `?side=stage-3&lens=git` |
| `unit=params&lens=python` · CLI 선택 | `?unit=params&lens=python` | `intro` → 전체(Python 경로에 없음), `?unit=cli-entry&lens=python` |
| 출발 없음 · stdout·stderr 선택 | 허브 | `capture` → `lens=python`(전체 경로에 없음), `git-result` → 전체 |
| `side=stage-3&lens=git` · 스테이징 선택 | `?side=stage-3&lens=git` | `?side=stage-2&lens=git` |
| `unit=api-request&lens=ai` · 외부 AI API 선택 | `?unit=api-request&lens=ai` | `?side=rest-1&lens=ai`, `?side=rest-5&lens=ai` (Side Quest B) |
| `side=stage-3&lens=git&ret=git-ask` · git diff --cached 선택 | `?side=stage-3&lens=git&ret=git-ask` (ret 보존) | |
| `unit=git-result&lens=git&from-lab=05` · 종료 코드 선택 | `?unit=git-result&lens=git&from-lab=05` (Lab 복귀 보존) | 용어 링크의 `b32-map` 안에도 그대로 |
| `unit=diff-hunk&lens=ai`(AI 경로에 없는 단위) | 출발을 버리고 허브 | 주소에서 `story=` 제거 확인 |

### 7-3. 노드별 연결표

<!-- TABLE:links -->
| 노드 | 스토리 단위·단계 (전체 관점에서 열었을 때의 주소) | 용어사전 |
| --- | --- | --- |
| N01 Git 프로그램 | Main `git-ask` Python이 Git에게 묻는 다섯 가지 → `/missions/main-M06/story?unit=git-ask`<br>Main `git-result` Git 실행 결과: 출력 통로와 종료 상태 → `/missions/main-M06/story?unit=git-result` | `git`, `git-status` |
| N03 git diff | Main `git-ask` Python이 Git에게 묻는 다섯 가지 → `/missions/main-M06/story?unit=git-ask`<br>Main `diff-hunk` Git이 건네는 diff 한 덩어리 → `/missions/main-M06/story?unit=diff-hunk&lens=git`<br>Side `stage-3` 두 diff는 어느 칸을 비교할까 → `/missions/main-M06/story?side=stage-3` | `git-diff`, `line-diff`, `commit` |
| N04 git diff --cached | Main `git-ask` Python이 Git에게 묻는 다섯 가지 → `/missions/main-M06/story?unit=git-ask`<br>Side `stage-3` 두 diff는 어느 칸을 비교할까 → `/missions/main-M06/story?side=stage-3`<br>Side `stage-4` 그래서 B3-2는 두 diff를 모두 모은다 → `/missions/main-M06/story?side=stage-4` | `git-diff`, `staging-area-git-add` |
| N05 작업 폴더 | Side `stage-2` Git이 변경을 두는 세 칸 → `/missions/main-M06/story?side=stage-2`<br>Side `stage-3` 두 diff는 어느 칸을 비교할까 → `/missions/main-M06/story?side=stage-3` | `staging-area-git-add` |
| N06 스테이징 영역 | Side `stage-2` Git이 변경을 두는 세 칸 → `/missions/main-M06/story?side=stage-2`<br>Side `stage-3` 두 diff는 어느 칸을 비교할까 → `/missions/main-M06/story?side=stage-3` | `staging-area-git-add` |
| N07 로컬 저장소 | Side `stage-2` Git이 변경을 두는 세 칸 → `/missions/main-M06/story?side=stage-2` | `repository`, `commit`, `branch` |
| N08 운영체제와 프로세스 | Main `cli-entry` 명령 한 줄이 Python 프로세스가 되기까지 → `/missions/main-M06/story?unit=cli-entry&lens=python`<br>Main `git-result` Git 실행 결과: 출력 통로와 종료 상태 → `/missions/main-M06/story?unit=git-result` | `process`, `kernel`, `shell` |
| N09 파이프 | Main `capture` 화면에 보이는 결과와 Python이 받은 값 → `/missions/main-M06/story?unit=capture&lens=python`<br>Main `git-result` Git 실행 결과: 출력 통로와 종료 상태 → `/missions/main-M06/story?unit=git-result` | — |
| N10 stdout · stderr | Main `capture` 화면에 보이는 결과와 Python이 받은 값 → `/missions/main-M06/story?unit=capture&lens=python`<br>Main `git-result` Git 실행 결과: 출력 통로와 종료 상태 → `/missions/main-M06/story?unit=git-result` | `stdin-stdout` |
| N11 종료 코드 | Main `git-result` Git 실행 결과: 출력 통로와 종료 상태 → `/missions/main-M06/story?unit=git-result`<br>Main `validate-exit` 검증·후처리와 프로그램의 종료 코드 → `/missions/main-M06/story?unit=validate-exit` | `exit-code`, `exit-status-1` |
| N12 Python CLI · argparse | Main `intro` 명령 한 줄에서 검토용 초안까지 → `/missions/main-M06/story?unit=intro`<br>Main `cli-entry` 명령 한 줄이 Python 프로세스가 되기까지 → `/missions/main-M06/story?unit=cli-entry&lens=python`<br>Main `params` 파라미터는 요청의 키가 된다 → `/missions/main-M06/story?unit=params` | `python-cli`, `cli`, `python` |
| N13 subprocess | Main `capture` 화면에 보이는 결과와 Python이 받은 값 → `/missions/main-M06/story?unit=capture&lens=python`<br>Main `git-result` Git 실행 결과: 출력 통로와 종료 상태 → `/missions/main-M06/story?unit=git-result` | `python-subprocess` |
| N14 Git 문맥 | Main `context` 보내기 전에: Git 문맥과 민감정보 → `/missions/main-M06/story?unit=context` | — |
| N15 민감정보 검사 | Main `context` 보내기 전에: Git 문맥과 민감정보 → `/missions/main-M06/story?unit=context` | `data-masking`, `secret-management` |
| N16 System Prompt | Main `prompt` 미션 규칙을 system 프롬프트로 → `/missions/main-M06/story?unit=prompt`<br>Main `request-json` 요청 JSON: API가 정한 구조와 우리가 채운 내용 → `/missions/main-M06/story?unit=request-json` | `prompt-design` |
| N17 User Prompt | Main `request-json` 요청 JSON: API가 정한 구조와 우리가 채운 내용 → `/missions/main-M06/story?unit=request-json` | `prompt-design` |
| N18 API 요청 코드 | Main `api-request` 외부 AI API 요청과 인증 → `/missions/main-M06/story?unit=api-request`<br>Main `response-extract` 응답 JSON에서 초안 꺼내기 → `/missions/main-M06/story?unit=response-extract` | `http-post`, `serialization` |
| N19 예외 처리 | Main `http-response` HTTP 응답과 네트워크 오류 → `/missions/main-M06/story?unit=http-response`<br>Main `validate-exit` 검증·후처리와 프로그램의 종료 코드 → `/missions/main-M06/story?unit=validate-exit` | `exception-handling`, `network-error`, `authentication-error` |
| N20 출력 검증 | Main `validate-exit` 검증·후처리와 프로그램의 종료 코드 → `/missions/main-M06/story?unit=validate-exit`<br>Main `max-tokens` Max Tokens: 생성 한도와 끊긴 초안 → `/missions/main-M06/story?unit=max-tokens` | `output-validation`, `post-processing` |
| N21 JSON | Main `request-json` 요청 JSON: API가 정한 구조와 우리가 채운 내용 → `/missions/main-M06/story?unit=request-json`<br>Main `response-extract` 응답 JSON에서 초안 꺼내기 → `/missions/main-M06/story?unit=response-extract` | `json`, `json-request-response`, `serialization` |
| N22 HTTP | Main `api-request` 외부 AI API 요청과 인증 → `/missions/main-M06/story?unit=api-request`<br>Main `http-response` HTTP 응답과 네트워크 오류 → `/missions/main-M06/story?unit=http-response`<br>Side `rest-2` API · REST · HTTP · HTTPS · JSON은 무엇이 다를까 → `/missions/main-M06/story?side=rest-2` | `http`, `http-request-response`, `http-post` |
| N23 HTTPS | Main `api-request` 외부 AI API 요청과 인증 → `/missions/main-M06/story?unit=api-request`<br>Side `rest-2` API · REST · HTTP · HTTPS · JSON은 무엇이 다를까 → `/missions/main-M06/story?side=rest-2` | `https`, `tls-certificate` |
| N24 API 키 | Main `api-request` 외부 AI API 요청과 인증 → `/missions/main-M06/story?unit=api-request` | `api-key`, `environment-variable`, `secret-management`, `secret-management` |
| N25 HTTP 상태 코드 | Main `http-response` HTTP 응답과 네트워크 오류 → `/missions/main-M06/story?unit=http-response`<br>Main `validate-exit` 검증·후처리와 프로그램의 종료 코드 → `/missions/main-M06/story?unit=validate-exit`<br>Side `rest-4` 상태 코드는 표준, 응답 본문은 만드는 사람이 정한다 → `/missions/main-M06/story?side=rest-4` | `http-status-code`, `http-200-ok`, `http-status-code-403` |
| N26 외부 AI API | Main `api-request` 외부 AI API 요청과 인증 → `/missions/main-M06/story?unit=api-request`<br>Side `rest-1` 목표에는 REST API, 우리가 만든 것은 클라이언트 → `/missions/main-M06/story?side=rest-1`<br>Side `rest-3` 자원 주소와 메서드: CRUD 시뮬레이션 → `/missions/main-M06/story?side=rest-3`<br>Side `rest-5` API를 만드는 쪽과 쓰는 쪽: Express · FastAPI · B3-2 → `/missions/main-M06/story?side=rest-5` | `ai-api`, `rest-api`, `crud` |
| N27 모델 | Main `params` 파라미터는 요청의 키가 된다 → `/missions/main-M06/story?unit=params`<br>Main `temperature` Temperature: 다음 표현을 고르는 확률 → `/missions/main-M06/story?unit=temperature` | `ai-model`, `llm`, `inference` |
| N28 temperature | Main `params` 파라미터는 요청의 키가 된다 → `/missions/main-M06/story?unit=params`<br>Main `temperature` Temperature: 다음 표현을 고르는 확률 → `/missions/main-M06/story?unit=temperature` | `temperature` |
| N29 max_tokens | Main `params` 파라미터는 요청의 키가 된다 → `/missions/main-M06/story?unit=params`<br>Main `max-tokens` Max Tokens: 생성 한도와 끊긴 초안 → `/missions/main-M06/story?unit=max-tokens` | `max-tokens`, `token-usage-cost` |
| N30 생성 초안 | Main `response-extract` 응답 JSON에서 초안 꺼내기 → `/missions/main-M06/story?unit=response-extract`<br>Main `human-judgment` 형식 검증 다음은 사람의 판단 → `/missions/main-M06/story?unit=human-judgment` | `commit-message-convention`, `pull-request` |
| N31 사용자 | Main `intro` 명령 한 줄에서 검토용 초안까지 → `/missions/main-M06/story?unit=intro`<br>Main `human-judgment` 형식 검증 다음은 사람의 판단 → `/missions/main-M06/story?unit=human-judgment` | `human-in-the-loop`, `commit`, `push`, `pull-request`, `hallucination` |
<!-- /TABLE:links -->

### 7-4. 용어사전 미등록 용어 (링크를 만들지 않음 — Owner 판단)

| 개념 | 지도에서의 처리 | 비고 |
| --- | --- | --- |
| 작업 폴더(Working Tree) | 노드 N05, 주 용어 없음 | `staging-area-git-add`를 관련 용어로 |
| 로컬 저장소 | 노드 N07, 일반 `repository` 사용 | "로컬" 구분 항목 없음 |
| 운영체제(Operating System) | 노드 N08은 `process`를 주 용어로 | v0.7 릴리스 기록에도 미등록으로 보고됨 |
| 파이프(Pipe) · IPC | 노드 N09, 주 용어 없음 | 셸의 파이프 기호와 다른 뜻으로 설명 |
| stderr | N10은 `stdin-stdout` 사용 | 표준 오류 항목 없음 |
| argparse | N12 설명 안에만 | |
| urllib.request | N18 설명 안에만 | |
| System Prompt · User Prompt(역할 메시지) | N16·N17, `prompt-design` | role별 메시지 항목 없음 |
| HTTP 헤더 · Authorization · Bearer | N22·N24 설명 안에만 | `authentication-token`을 관련 용어로 |
| URL · 엔드포인트 | 설명 안에만 | |
| HTTP 메서드 | **연결 금지** | 용어사전의 `method`는 객체지향 메서드라 뜻이 다르다 → `linkPolicy.doNotAutoLink`에 `method` |
| API(일반) | N26은 `ai-api` | 일반 API 항목 없음(`ai-api`·`rest-api`만) |
| LLM 토큰 | N27·N29 설명 안에만 | `token-usage-cost`는 비용 관점 |
| Express | E03 본문에만 | v0.7 릴리스 기록에도 미등록 |

**용어 뜻 불일치 발견:** 용어사전의 `safe-mode`는 "최소 기능·driver로 시작하는 진단 모드"(운영체제 안전 모드)다. 지도는 이 용어를 쓰지 않는다(N15는 `data-masking`). 그런데 **승인된 v0.7 원고의 `context` 단위가 `safe-mode`를 용어로 연결**하고 있다(`learning-v0.7.md:392`). 이번 작업은 v0.7을 고치지 않으므로 Owner 결정 D-6으로 넘긴다.

## 8. 강의 시연 — 핵심 관계 5개와 질문

대면 강의에서 지도를 띄워 놓고 선 하나씩 짚는다. 각 시연은 노드나 비교 카드 하나를 열면 바로 보이는 범위다.

| # | 열 것 | 짚을 선·카드 | 학습자에게 던질 질문 | 기대하는 답 |
| --- | --- | --- | --- | --- |
| T1 | subprocess (N13) → stdout·stderr (N10)의 카드 C02 | R01·R02 → R03·R04·R05 / R06·R07 | "Git 결과가 터미널에 보였는데 Python 변수는 비어 있다. 지도에서 어느 선이 빠졌을까?" | 파이프(R04). 캡처하지 않으면 Git은 부모의 출력 대상(터미널 화면)에 쓴다 |
| T2 | Git 프로그램 (N01) → 카드 C10 | 화살표 방향대로: Git 프로그램 → stdout·stderr → 파이프 → subprocess(R03→R04→R05) → Git 문맥 → User Prompt → JSON(R14·R16·R18), 그리고 API 요청 코드 → HTTP → 외부 AI API(R20·R23) | "외부 AI는 내 저장소의 파일을 몇 개 직접 읽었을까?" | 0개. 저장소를 직접 읽지 않고, Python이 요청에 담은 변경 문맥(브랜치·상태·파일 이름·diff)만 받는다 |
| T3 | HTTP 상태 코드 (N25) → 카드 C04 | R25 → R26 → R27, R28 | "HTTP 200을 받았는데 프로그램은 종료 코드 1로 끝났다. 가능한가?" | 가능. 초안이 형식 검증에 실패하면 DraftError → 1. 200은 '처리했다'일 뿐 |
| T4 | System Prompt (N16)의 카드 C08 → JSON (N21)의 카드 C07 | R17·R18, R24 | "제목 72자 규칙은 요청의 어디에 있고, 응답 JSON이 올바르면 규칙도 지켜진 걸까?" | system 메시지에 있다. JSON 구조와 글 형식은 다른 층이라 별도로 검증한다 |
| T5 | 출력 검증 (N20) → 카드 C09 | R29 ↔ R34, 확장 E04 | "검증을 통과한 초안은 그대로 커밋해도 될까?" | 아니다. 검증은 형식만 본다. diff와 대조하는 것은 사람이다 |

## 9. 엔진 재사용과 구현 범위 (Phase C 예정 — 이번에는 구현하지 않음)

Codex 1차 엔진 분석([codex-review.md](../../../reports/b32-concept-map-plan/codex-review.md))을 그대로 채택했다.

- **엔진:** `src/missionConceptMap/`의 `MissionConceptMapEngine`을 B4-1 고정 배치 방식으로 재사용. **공통 엔진 변경 0건.** 세 축과 두 연결층은 `region`(모두 `domain: 'common'`), 보기는 `all` 하나, 비교는 `contrasts`, 카드 펼침 유지는 기존 `selectionExtras`.
- **B3-2 전용으로 새로 만들 것(예정):**

| 파일(예정) | 내용 | 시안에서 미리 만든 것 |
| --- | --- | --- |
| `data/mission-story-maps/main-m06/concept-map.json` | 이 초안에서 설계 전용 필드(`kind`·`rationale`) 제거 | `concept-map-draft-v0.1.json` |
| `src/b32ConceptMap/navigation.ts` | `story=` 출발 검증, 관점 결정, `b32-map` 복귀, `detail` 유지 | `reports/b32-concept-map-plan/preview/navigation.ts` |
| `src/b32ConceptMap/B32ConceptMap.tsx` · `conceptMap.css` | 래퍼와 영역 색(미션 범위 CSS만) | `preview/main.tsx` · `preview.css` |
| `src/b32ConceptMap/B32MapReturn.tsx` | 용어사전 화면의 `b32-map` 복귀 안내 | 없음(B4-1 `B41LearningReturn` 복제) |
| 라우터 · `src/missionLearning.ts` `main-m06` | 공개 경로와 학습자료 등록 — **둘 다 `b32V07` 모드에만** 적용(검토 모드 v0.2와 다른 모드에서는 지도 경로도 메뉴도 열리지 않음) | **Owner 승인 전 등록 금지** |
| 빌드 검증 등록 | B3-2 지도 검증을 `data:build`에 명시 등록(현재 빌드는 B3-1·B1-1 JSON만 검사): 공통 계약 + 기본 보기 연결성 + 고정 좌표·영역·선 경로의 시작·끝·직각·교차 + v0.7 단위·단계 ID와 제목 + 생성 용어사전 ID 실재 + Git↔AI·이웃하지 않는 층 직결 금지 + REST·서버 기술 용어는 확장에만 | `reports/b32-concept-map-plan/validate_draft.py` |
| Playwright | 지도 기본·선택·비교 카드·모바일·스토리/용어 왕복, 기존 지도(B1-1·B3-1·B4-1) 회귀 | `capture.mjs`(시안 캡처·링크 확인용) |

- **스토리 쪽 변경(결정 D-3):** 학습자료 메뉴는 `missionLearning.ts`에 등록만 하면 v0.7 화면에 자동으로 지도가 나타난다(스토리 파일 수정 없음). 다만 출발 단위·관점까지 넘기려면 승인된 v0.7 파일 두 곳(`B32StoryV07.tsx:125`, `B32HubV07.tsx:42`)에 `conceptHref`를 넘기는 한 줄씩이 필요하다.
- **회귀 위험:** 공통 엔진을 고치지 않으므로 다른 지도 영향은 데이터·래퍼 추가에 한정된다. 학습자료 메뉴 등록은 **`b32V07` 모드에만** 적용해야 한다 — 전역 적용하면 검토 모드 v0.2의 "준비 중" 기대값(`playwright/b32-story-web.spec.ts`)이 바뀐다. Phase C 회귀 대상: 기존 지도(B1-1·B3-1·B4-1), v0.7 Main·Side·허브·Practice Lab, Main→Side→지도·Lab→스토리→지도·관점 허브 왕복, 해시 주소·새로고침·뒤로가기, 실제 용어 화면의 `b32-map` 복귀(키 1개·길이·정규 상태 검사), v0.2 표시.

## 10. 시각 설계 시안 (`VISUAL_DESIGN_GATE` 제출물)

실행: 저장소 루트에서 `npx vite --config reports/b32-concept-map-plan/preview/vite.config.mts` → `http://localhost:5188/#/missions/main-M06/story/concepts`. 공통 엔진을 읽기 전용으로 가져와 실제 화면과 같은 구성으로 그린다. 지도 밖으로 나가는 링크는 "검토용 시안 밖의 경로" 화면이 정식 주소를 보여 준다.

| 필수 시안 | 캡처(`reports/b32-concept-map-plan/captures/`) | 확인한 것 |
| --- | --- | --- |
| ① 기본 전체 지도 | `01-default-1920/1440/1280/1000/390.png` | 상세 패널 닫힘, 전체 보기 맞춤, 세 축 색 구분, 교차 0 |
| ② Git–Python 관계 선택 | `02-git-python-rel-1440.png`(R07), `02-git-python-node-1920.png`(subprocess, Git 관점 출발) | 운영체제 연결층을 거치는 선만 강조, 좌표 불변 |
| ③ Python–AI 관계 선택 | `03-python-ai-rel-1440.png`(R29), `03-python-ai-node-1920.png`(JSON) | HTTP 연결층 아래 바깥 길, 형식만 검사한다는 설명 |
| ④ 혼동 개념 비교 | `04-contrast-status-exit-1440.png`(C04), `04-contrast-diff-1280.png`(C01), `04-contrast-git-ai-1440.png`(C10) | `detail=`로 카드가 펼쳐진 채 열림, 짝 노드 버튼 |
| ⑤ 모바일 탐색과 상세 패널 | `05-mobile-node-390.png`, `05-mobile-contrast-390.png`, `05-mobile-relation-360.png` | 아래쪽 시트(43dvh) 위로 지도 유지, 가로 넘침 0 |
| 추가 | `05-mobile-readsize-390.png`(모바일 "읽기 크기"), `06-extension-1440.png`(`detail=E03` 확장 펼침), `07-theme-*-1280.png`(indigo·paper·signal) | 읽을 수 있는 크기 진입, 확장 직접 링크, 네 테마(`data-accent-theme` 실제 적용 확인) |

20장 모두 콘솔 오류 0, 가로 넘침 0, 테마 실제 적용(`capture-log.txt`). 관찰: 관계 이름표는 엔진 규칙상 선 경로 길이의 가운데에 선을 따라 쓰인다. 세로 구간이 긴 관계(R07 등)는 이름표도 세로로 보인다(`02-git-python-rel-1440.png`). 같은 이름이 상세 패널 제목에 있어 정보는 잃지 않는다. R07은 '종료 코드'와 'subprocess' 사이에 'Git 문맥' 카드가 있어 가로 직선 경로를 낼 수 없다. 관찰: 360px에서 긴 관계(R29처럼 지도 폭의 30%를 넘는 선)를 고르면 아래쪽 시트 위의 지도 영역에 두 끝 카드가 함께 들어오지 않고 한쪽만 보인다(`05-mobile-relation-360.png`). 좌표를 바꾸지 않는 원칙상 엔진의 카메라 맞춤 한계다. 상세 패널의 "출력 검증 → 생성 초안" 두 이름이 각 끝 노드로 가는 버튼이라 양 끝으로 이동할 수 있다. 390px 전체 맞춤의 카드 글자는 매우 작다(`01-default-390.png`) — "읽기 크기"로 바로 읽을 수 있는 크기가 된다(`05-mobile-readsize-390.png`). 모바일 첫 화면을 어느 쪽으로 할지는 D-9. 이 캡처는 구현 담당(Claude)이 찍은 **시안 확인**이며 `VISUAL_QA_GATE`가 아니다.

## 11. Owner 결정 항목

| ID | 결정할 것 | 선택지 | 권고 |
| --- | --- | --- | --- |
| D-1 | 관계 의미 종류(사용·전달·제약·비교) 표시 | (a) 엔진 유형 역할·연관 + 이름표·설명으로 표현(엔진 변경 0) · (b) 공통 엔진에 의미 종류 범례·패널 묶음 추가(B1-1·B3-1·B4-1 회귀 필요) | (a) |
| D-2 | 카드마다 보이는 "공통 · 개념" 표기 | (a) 그대로 · (b) B3-2 domain 값 추가(`Domain`·`domainLabel`·검증기·B4-1 라벨 테스트 영향, Codex 1차 2번) · (c) 엔진에 영역 표기 숨김 선택지 추가(추가형 1건) | (a) 후 Phase C에서 재판단 |
| D-3 | 스토리 → 지도 출발 맥락 | (a) v0.7 호출부 2곳에 `conceptHref` 추가 · (b) 학습자료 메뉴 자동 표시만(출발 단위·관점 미전달) | (a) — 승인된 스토리 파일을 고치므로 Owner 승인 필요 |
| D-4 | git status | Git 프로그램 설명에 합침(반영) · 노드로 복원 | 합침 — Codex 2차 권고 반영, 30개 상한 |
| D-5 | 민감정보 검사 | 기본 보기(반영) · 보충 | 기본 보기 — 무엇이 전송되는지 설명하는 핵심(Codex 2차 권고 반영) |
| D-6 | v0.7 `context` 단위의 `safe-mode` 용어 연결 | 별도 유지보수 작업으로 교정 · 유지 | 별도 작업으로 교정 |
| D-7 | §7-4 미등록 용어 등록 | 등록(canonical 추가, Owner Gate) · 보류 | 운영체제·파이프·stderr·System/User Prompt 우선 검토 |
| D-8 | 지도 문체 | B4-1과 같게(요약 해라체 + 설명 2~3문장) | 유지 |
| D-9 | 모바일(700px 이하) 첫 화면 | (a) 전체 맞춤 + "읽기 크기" 버튼(현재, B4-1과 같음) · (b) 읽기 크기로 Git 영역부터(래퍼에서 `initialFit`을 화면 폭으로 정함, 엔진 변경 0) | Owner 시각 판정 |
| D-10 | HTTP 메서드 ≠ CRUD 비교 | Side Quest B(`rest-3`)와 확장 E03에서만(반영) · 지도 카드로 복원 | 반영 — 그 자리에 실제 사용 기술 비교 C06 "HTTPS ≠ API 키" |

## 12. 미확인 사항

- 외부 AI 서비스 내부: 모델을 어떻게 실행하는지, temperature·max_tokens를 실제로 어떻게 적용하는지, 토큰 계산 방식 — **미확인**(지도 문구에 그대로 표시).
- 2026-11-25 실제 실행의 첫 HTTP 400의 정확한 원인 — **미확인**(v0.7과 같은 표현).
- B3-2가 쓴 API가 REST 원칙을 엄밀히 지키는지 — **미확인**.
- Git이 상황별로 stderr에 쓰는 안내 문구 — 일반 설명만 했다.
- 학습자료 메뉴 등록이 검토 모드 v0.2의 "준비 중" 계약에 주는 영향 — Phase C에서 확인.
- 독립 시각 QA(`VISUAL_QA_GATE`)와 실제 웹 통합 화면 — 미진행.

## 13. 게이트 상태

| 게이트 | 상태 |
| --- | --- |
| START_GATE | **PASS** (§1) |
| STORY_GATE | v0.7 승인 결과 재사용 |
| VISUAL_DESIGN_GATE | 시안 제출 — Owner 판정 대기 |
| CONTENT_GATE · VISUAL_QA_GATE · RELEASE_GATE | 미진행 |

Codex 독립 설계 검토([codex-review.md](../../../reports/b32-concept-map-plan/codex-review.md)): 2차 `NEEDS_FIX`(HIGH 4 · MED 9 · LOW 1) → 전부 반영 → 재확인 1 `NEEDS_FIX`(남은 7 + 신규 1) → 반영 → 재확인 2 **`READY_FOR_OWNER`**. 남은 OPEN 2건은 범위상 의도된 것이다: 모바일 첫 화면(D-9, Owner 결정)과 실제 용어 화면의 `b32-map` 복귀(Phase C).
