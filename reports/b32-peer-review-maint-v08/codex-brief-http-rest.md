# B3-2 v0.8 HTTP·REST 사전 필수 학습 — Codex 웹 구현 작업지시

> Lead: Claude Code (Opus 5.5) · 구현: Codex (Herdr, `-s workspace-write`, Full Access 아님) · 2026-12-11
> 저장소 `codyssey-mission-tech-glossary` · 브랜치 `content/b32-peer-review-maint-v08` · 기준 = 이 문서를 담은 Claude 원고 커밋(작업 시작 때 `git log -1`로 확인)

## 0. 먼저 읽을 것 · 규칙

### 0-1. 목표

v0.8 공개 판 B3-2 스토리(`/missions/main-M06/story`)의 Side Quest B(`rest`, 5단계)를 **사전 필수 학습 「HTTP와 REST의 이해」 8장면**으로 바꾼다. Owner가 원고 r2와 시안을 승인했다(2026-12-11, 결정 D-H1~D-H8).

| 무엇 | 어디 |
| --- | --- |
| 화면 문장 · 순서 · 데이터 (**정답**) | [`learning-v0.8.md`](../../content/mission-stories/main-m06/learning-v0.8.md) `### rest`, `## 학습 허브`, `## Side 단계 별칭`, `## 이전 주소 대응` |
| 시각화 배치 · 라벨 · 동작 그림 · 반응형 | 승인 시안 [`mockup-v0.8-http-rest/`](../../content/mission-stories/main-m06/mockup-v0.8-http-rest/index.html) (`hr.css` · `hr.js` · `s1`~`s8` · `idem-sim.js` · `hub.html`) |
| 명세 · 근거 · 결정 | 승인 원고 [`side-http-rest-v0.8-r2.md`](../../content/mission-stories/main-m06/side-http-rest-v0.8-r2.md) §2 · §3 · §4 · §5 · §8 |

시안과 빌드 원고의 글이 다르면 **빌드 원고가 이긴다**(특히 장면 3은 Owner 지시로 시안보다 글을 줄였다).

### 0-2. 반드시 지킬 것

1. **문장을 새로 쓰지 않는다.** 학습자 문장은 `learning-v0.8.md`에서 읽어 렌더링한다. 시각화 안 라벨은 시안 글자를 그대로 쓴다. 맞지 않거나 빠진 문장은 고치지 말고 결과 보고에 적는다.
2. **실제 AI API 호출 0회.** 네트워크 요청을 만드는 코드 · 테스트를 추가하지 않는다.
3. **보호 영역 — 바꾸지 않는다:** 미션 구현 저장소(`Codyssey_B3-2`), canonical · 용어 데이터(`data/` 전체, 용어 추가 금지 — D-H5), 개념지도 데이터 `data/mission-story-maps/main-m06/**`와 `scripts/validate_b32_concept_map.py`, 다른 미션, 공유 UI `src/missionUI/**`, `learning-v0.8.md` 외 원고, `assets/evidence/*`, **`src/b32Story/restCrudV06.ts`(상태 전이 · 초기 데이터 · 오류 사례 — 그대로 import만)**, 기존 라우트 경로.
4. **v0.7 이하 파일(`*V07*` · `*V06*` · `b32V07.css` 등)은** 기본값이 v0.7 동작과 같은 **선택 prop 추가까지만** 허용한다. `b32-v07` 모드의 화면 · 주소 · 테스트 결과가 바뀌면 안 된다.
5. Practice Lab은 **그대로 둔다**(D-H7: README 병합 뒤 별도 작업). Lab 화면 · 허브의 Lab 목록 · `관련 실습` 링크 유지.
6. 커밋 · push 하지 않는다. Claude가 테스트 · 화면 검수 뒤 커밋한다.
7. 실행 환경은 macOS다. `npm ci`는 Claude가 해 두었다. `npx tsc -b`, `npx vitest run <파일>`, `npx vite build --mode b32-v08` 등을 직접 돌려 본다. 샌드박스 때문에 실행이 막히면 권한 상승을 요청하지 말고 결과 보고 `needs-claude-run`에 적는다.

### 0-3. 이미 확인한 구조

- v0.8: `parseLearningV08.ts`(파서 · 빌드 검사) → `learningV08.ts` → `routeV08.ts`(주소 · 별칭 · 복귀 · Lab 토큰) → `B32StoryV08.tsx`(장면) · `B32HubV08.tsx` · `B32LabV08.tsx` · `B32LearningReturnV08.tsx` · `B32VisualsV08.tsx`(시각화 분기). 빌드 검사는 `vite.config.ts`의 v0.8 플러그인. 테스트 `parseLearningV08.test.ts` · `routeV08.test.ts` · `src/b32ConceptMap/navigation.test.ts` · `playwright/b32-story-v08.spec.ts`(`B32_V08=1`, 포트 4175).
- 현재 Side 장면은 v0.7 Side 레이아웃(`B32WhereV07` 위치 줄)과 v0.7 시각화(`figure:client-server` · `figure:api-layers` · `sim:crud` · `figure:status-vs-body` · `figure:provider-consumer`)를 쓴다. Side Quest A(`stage`)는 바꾸지 않는다.
- 주소: Side 장면은 `?side=<장면 ID>`(퀘스트 ID만 주면 허브). 장면 ID는 `rest-` 접두사 필수. `단위 별칭`은 Main 단위 전용이며 `unit` · `ret`에만 적용. `이전 주소 대응`의 `SQ03-*`는 장면 ID를 직접 가리킨다.
- 개념지도 데이터는 옛 ID `rest-1`~`rest-5`를 참조한다(노드 N22 · N23 → `rest-2`, N25 → `rest-4`, N26 → `rest-1 · 3 · 5`, 관계 · 대비 몇 개, 장면 목록). `navigation.ts`가 v0.8 이름으로 바꿔 보인다.

## 1. 결과물 한눈에

| # | 할 일 | 주요 파일(제안) |
| --- | --- | --- |
| 1 | 원고 형식 확장 · 빌드 검사 | `parseLearningV08.ts` · `vite.config.ts`(필요 시) |
| 2 | 주소: Side 단계 별칭 · 이전 주소 · 복귀 · Lab 토큰 | `routeV08.ts` |
| 3 | 사전 학습 장면 레이아웃(진행 줄 · 질문 · 리드 · 시각화 · 출처 · 이해 확인 · 깊이 보기 · 발표자 노트 · 다음 단계 · 이동) | `B32PrereqV08.tsx`(신규) · `B32StoryV08.tsx` · `b32V08.css` 또는 `b32PrereqV08.css`(신규) |
| 4 | 새 시각화 8종 | `B32VisualsHttpRestV08.tsx`(신규, 필요하면 여러 파일) · `B32VisualsV08.tsx` 분기 |
| 5 | 허브: 학습 순서 두 칸 · 사전 필수 학습 목록 | `B32HubV08.tsx` |
| 6 | 개념지도: 별칭 · N22/N23 → `rest-http` · 이름 | `src/b32ConceptMap/navigation.ts` |
| 7 | Main 장면의 사전 학습 링크 이름 · D-H6 라벨 | `B32VisualAiV07.tsx`(선택 prop) · `visualCasesV08.ts` |
| 8 | 테스트 | vitest 3종 · Playwright `b32-story-v08.spec.ts` |

## 2. 원고 형식 — 바뀐 점 (`### rest`)

`stage` 퀘스트는 v0.7 Side 형식 그대로다. `rest`만 아래 **사전 학습 형식**이다. 퀘스트에 `**학습 분류** 사전 필수 학습`이 있으면 사전 학습 형식으로 파싱하고, 없으면 기존 형식이다. 두 형식이 섞이면 빌드 오류.

**퀘스트 머리 필드:** `학습 분류`(값 `사전 필수 학습`) · `단계 이름`(` · `로 나눈 이름 4개: HTTP 기초 · HTTP 메서드 · REST · 시뮬레이션과 미션 연결) · `출발 질문` · `소개` · `미션 연결`(Main 단위 하나, 지금처럼) · `복귀 문장` 표(`돌아갈 장면 | 문장`, 장면은 Main 단위).

**장면 필드(`#### rest-xxx · 제목`):**

| 필드 | 형식 | 필수 | 렌더링 |
| --- | --- | --- | --- |
| 단계 | `단계 이름` 중 하나 | 예 | 진행 줄의 단계 칩 · 머리(kicker) `단계 · 제목` |
| 시각화 | ID | 예 | §4 |
| 시각화 명세 | 목록 | 예 | 구현 지시(화면에 안 나옴) |
| 근거 | v0.7/v0.8 근거 라벨 | 예 | 근거 등록(지금처럼) |
| 출처 | 한 줄 | 예 | 시각화 아래 근거 줄(시안 `.src`) |
| 학습 질문 | 한 줄 | 예 | h1 |
| 리드 | 번호 목록 2~3개 | 예 | 시각화 위 목록(시안 `ul.lead`). **빌드 검사: 2~3개** |
| 이해 확인 | `질문 → *답*` | 예 | 접힌 `<details>` |
| 깊이 보기 | `**깊이 보기** 제목` + 그 아래 문단 블록. **한 장면에 여러 개 가능**(rest-mission은 2개) | 예 | 접힌 `<details>`, 순서대로 |
| 비교 표 · 메서드 표 · 코드 비교 · 도식 표 | 블록 | 아니오 | 아래 “데이터 블록” |
| 메서드 메모 · 메서드 띠 | 목록 · 한 줄 | rest-methods만 | 시각화 안 메모 네 칸 · 띠 |
| 발표자 노트 | 목록 | 예 | Main과 같은 방식(닫힌 `<details>` · 발표자 노트) |
| 다음 단계 | 한 줄 | 예 | 맨 아래 `다음으로` 문장 |
| 관련 실습 | `lab:NN · …` | 아니오 | 지금처럼(rest-mission의 lab:06 · lab:07 유지) |
| 용어 | 지금처럼 | 예 | 지금처럼(없는 용어 ID는 빌드 오류 유지) |

**데이터 블록이 붙는 곳:**
- `rest-message`의 `비교 표` → 첫 깊이 보기의 끝.
- `rest-methods`의 `메서드 표` → 시각화 데이터(버튼 · 상세 칸) + 깊이 보기 표(메서드 · 본래 기능 · 안전 · 멱등 · 출처 다섯 열). 열 이름은 원고 그대로.
- `rest-resource`의 `비교 표` → 깊이 보기 끝.
- `rest-sim`의 `도식 표` · `표 실행 규칙` · `초기 메모` · `다음 ID` → **지금 `sim:crud`의 데이터와 같은 검증**(현재 파서가 `sim:crud`에 묶어 둔 CRUD 데이터 파싱 · `runCrud` 대조 검사를 `sim:rest`로 옮김). 깊이 보기 안에 기준표 11행과 실행 규칙을 표로 보인다.
- `rest-mission`의 `코드 비교` → 두 번째 깊이 보기 끝(지금 `rest-5`의 P 코드 비교와 같은 렌더링).

**빌드 검사 추가:** 퀘스트 장면 수 = 8, 모든 장면의 `단계`가 `단계 이름`에 있고 단계 순서가 줄지 않음, 리드 2~3개, `rest-sim`의 CRUD 데이터 검사 통과, 학습자 문장(리드 · 이해 확인 · 깊이 보기 · 다음 단계 · 발표자 노트)에 존댓말 어미 없음(인용부호 · 백틱 안 제외, **`표 실행 규칙`은 승인 데이터라 제외**), `복귀 문장`의 장면이 Main 단위, `Side 단계 별칭`(아래 §3) 검증.

**시각화 등록(v0.8 `visualEvidence`):** 새 ID 8개 `figure:client-server-v08` · `figure:http-message` · `figure:http-methods` · `sim:repeat` · `figure:resource-address` · `figure:crud-map` · `sim:rest` · `figure:post-compare`를 더하고, v0.8 목록에서 옛 `rest` 시각화 5개(`figure:client-server` · `figure:api-layers` · `sim:crud` · `figure:status-vs-body` · `figure:provider-consumer`)를 뺀다(모든 등록 시각화가 정확히 한 번 쓰이는 규칙 유지). **v0.7 목록 · 렌더러는 그대로.**

## 3. 주소 · 복귀 · 개념지도

1. **`## Side 단계 별칭`** 표(`이전 단계 | v0.8`) + `**단계 별칭 안내**`. 검사: 이전 ID는 현재 단계 · 단위 ID와 겹치지 않음, 대상은 현재 Side 단계.
2. **정규화 대상(모두 같은 표):** 스토리 `side` · `ret`(ret이 Side 단계일 때), Lab `from` · `ret`, `b32-lab` 복귀 토큰 안의 `from` · `ret`, 용어사전 `b32-story` 값의 `side` · `ret`, 개념지도 원점(`story=`)과 장면 링크. 별칭으로 열면 `단계 별칭 안내`를 띄우고 정규화한 주소로 바꾼다(지금 `unit=params` 동작과 같은 방식). 관점 · `ret` · `from-lab` 값은 유지.
3. **`이전 주소 대응`:** 원고 표대로 `SQ03-1 · SQ03-5 → rest-mission`, `SQ03-3 → rest-resource`, `SQ03-4 → rest-sim`(대상 직접).
4. **관점:** `rest`는 모든 관점에서 열린다. 관점 데이터의 `Side Quest` 줄(`all: stage · rest`, `git: stage`, `python · ai: rest`)은 원고 그대로 두고, **`학습 분류`가 사전 필수 학습인 퀘스트는 관점과 상관없이 허브 사전 학습 칸 · 학습 인덱스(맨 앞 묶음 `사전 필수 학습`)에 나오고 Side Quest 목록에서는 빠진다.** Git 관점에서 열어도 “직접 연 탐구” 표시를 하지 않는다.
5. **이동 버튼:** 장면 1의 이전 = `ret`가 있으면 그 Main 장면, 없으면 허브. 장면 8의 다음 = `ret`가 있으면 그 Main 장면(버튼 `<장면 제목>으로 돌아가기 ▶`, 다음으로 문장은 `복귀 문장` 표의 그 장면 문장), 없으면 **지금 관점 경로의 첫 Main 장면**(전체 = `intro`, 버튼 `Main Story 시작 ▶`, 문장은 `rest-mission`의 `다음 단계`). 관점 값 유지. 장면 2~7은 앞뒤 장면.
6. **Main → 사전 학습 링크:** `api-request` · `http-response`의 `관련 탐구 rest` 링크는 `rest-http`를 `ret=<그 Main 장면>`과 관점을 붙여 연다(지금 `sideLink`). 링크 이름: v0.8에서 `B32VisualAiV07.tsx:152`의 `… Side Quest B`를 선택 prop으로 `REST 일반론과 CRUD → 사전 필수 학습 「HTTP와 REST의 이해」`로(v0.7 기본값 유지). 그 밖에 v0.8 화면에 보이는 `Side Quest B` 글자도 `사전 필수 학습`으로.
7. **개념지도 `navigation.ts`:** 장면 ID를 Side 단계 별칭으로 정규화하고, 제목은 새 장면 제목, 한 노드 안 중복 링크 제거. **N22(HTTP) · N23(HTTPS) 노드의 장면 링크는 `rest-http`로 보인다**(D-H3: 노드 ID 기준 v0.8 전용 덮어쓰기, 지도 데이터 · 관계 · 검증 스크립트는 바꾸지 않음). 퀘스트 이름표 `Side Quest B` → `사전 필수 학습`.
8. **`b32-v07` 모드:** 옛 `rest-1`~`5` 그대로 동작(별칭 적용 안 함).

## 4. 화면

### 4-1. 사전 학습 장면 레이아웃 (시안 `hr.js` · `hr.css` · `s1`~`s8`)

순서: ① 진행 줄(배지 `사전 필수 학습` · 퀘스트 제목 · 단계 칩 4개, 지금 단계 강조 · 점 8개 · `장면 n / 8`; 760px 이하에서는 지금 단계 칩만) → ② 머리(`단계 · 장면 제목`) → ③ 학습 질문(h1) → ④ 리드 목록 → ⑤ 시각화 → ⑥ 출처 줄 → ⑦ 이해 확인(접힘) → ⑧ 깊이 보기(접힘, 여러 개) → ⑨ 발표자 노트 → ⑩ 다음으로 문장 · 이전/다음 버튼.

- 다크 기본, Light는 기존 `PresentationThemeSelector`. 색은 시안 · v0.8이 쓰는 토큰만(새 색 금지).
- `LearningFocusNav` · 학습 인덱스 · 키보드 장면 이동 · 테마 · 용어 링크 · `관련 실습` · `ret` 안내 등 기존 v0.8 장면의 공통 동작은 그대로 옮긴다. v0.7 Side 위치 줄(`B32WhereV07`)은 사전 학습 장면에서 쓰지 않는다(진행 줄이 대신함).
- 1920×1080에서 리드와 시각화 시작부가 첫 화면에 보인다. 1920 · 1440 · 1280 · 1000 · 390 · 360에서 가로 넘침 0. 깊이 보기 표는 표 영역 안에서만 가로 스크롤(`tabindex=0` · 이름 있는 영역). r1 공용 CSS의 `table.layers3` 넷째 열 숨김 같은 규칙에 걸리지 않게 한다.

### 4-2. 시각화 8종

| ID | 장면 | 시안 | 핵심 |
| --- | --- | --- | --- |
| `figure:client-server-v08` | rest-http | `s1-http.html` | 네 칸 + HTTP/HTTPS/B3-2 세 칸. v0.7 `figure:client-server` 컴포넌트는 바꾸지 않음(새 컴포넌트) |
| `figure:http-message` | rest-message | `s2-message.html` | 요청 · 응답 카드, 부분 버튼 5개(라디오 그룹 · 화살표 키 · `aria-live`) |
| `figure:http-methods` | rest-methods | `s3-methods.html` | 9 버튼 · 상세 칸 · 동작 그림(시안 JS의 그림 데이터) · 메모 4칸 · 띠. **글은 원고 `메서드 표` · `메서드 메모` · `메서드 띠`** |
| `sim:repeat` | rest-safe-idem | `s4-safe-idempotent.html` · `idem-sim.js` | 원고 §3-1. `restCrudV06.ts`의 `initialStore` · `runCrud` import(사본 금지) |
| `figure:resource-address` | rest-resource | `s5-rest.html` | 비교 · 두 제약 그림 · 띠 |
| `figure:crud-map` | rest-crud | `s6-rest-crud.html` | 세 개념 상자 · 대응표 행 고르기(라디오) · 칩 |
| `sim:rest` | rest-sim | `s7-rest-sim.html` | **현재 v0.8 웹의 `sim:crud` 렌더링(`B32RestCrudV06` 등)을 그대로 재사용**. 동작 · 데이터 · 오류 사례 변경 0 |
| `figure:post-compare` | rest-mission | `s8-mission.html` | 실제 `<table>`. 키 `••••` |

조작 UI는 시안과 같은 구분(선택 = 라디오/세그먼트, 결과 = 누를 수 없는 모양), 버튼 높이 44px 기준.

### 4-3. 허브 (`B32HubV08.tsx`, 시안 `hub.html`에서 README 칸만 뺀 형태)

- 구조도 · 관점 선택 아래 **학습 순서 두 칸**: ① `먼저 · 사전 필수 학습 「HTTP와 REST의 이해」`(퀘스트 `소개` · 단계 이름 4개 · `시작: HTTP란 무엇인가? →` 링크 · `장면 8개`) ② `다음 · Main Story`(지금의 관점 질문 · 소개 · 시작 링크 · 목표 줄). 허브 필드 `사전 학습 안내` 문장을 두 칸 위 또는 아래에 한 번 보인다. Main 시작 링크를 막거나 숨기지 않는다(D-H4).
- 목록 세 열: `사전 필수 학습 · 8`(장면 제목 8개 + 단계 이름) 아래 `Side Quest · n`(사전 학습 제외, 지금 관점) / `Main Quest · n`(그대로) / `Practice Lab · n`(그대로, D-H7).
- 1199px 이하 두 열, 760px 이하 한 열.

### 4-4. D-H6

`visualCasesV08.ts:71`의 `'세 부분마다 “- ” 줄 하나 이상'` → `'세 부분마다 “- ” 뒤에 내용이 있는 줄 하나 이상'`. (commit 검사 문장은 원고 `validate-exit` 해설에서 이미 고쳤다.)

## 5. 테스트

- **vitest**
  - `parseLearningV08.test.ts`: 새 원고 통과, 사전 학습 형식 각 검사의 실패 사례(장면 수 · 단계 · 리드 개수 · 존댓말 · 별칭 대상 · 복귀 문장 대상 · CRUD 데이터).
  - `routeV08.test.ts`: `side=rest-1~5` → 새 ID(안내 포함, 관점 · `ret` 유지), `SQ03-*`, `ret=rest-3`, Lab `from=rest-5` · `b32-lab` 토큰 · 용어사전 `b32-story=side%3Drest-3…` 왕복. 기존 `side=rest-3&lens=ai&ret=params` 사례는 `rest-sim` 결과로 바꾼다. 장면 8 다음 버튼 목적지(관점별 첫 장면 · `ret`).
  - `navigation.test.ts`: 장면 링크 · 원점의 옛 ID 정규화, N22 · N23 → `rest-http`, N26 링크 중복 제거, 이름표 `사전 필수 학습`. 기존 `lensFor('rest-3', …)`는 별칭 사례로.
- **Playwright `b32-story-v08.spec.ts`(B32_V08=1)**
  - 8장면 순서 · 진행 줄(단계 · `장면 n / 8`) · 이전/다음 · 장면 1 이전 = 허브 · 장면 8 다음 = `intro`(전체) / 각 관점 첫 장면 / `ret` 장면.
  - 장면 2 부분 버튼 · 장면 3 메서드 버튼(화살표 키, CONNECT 그림) · 장면 6 행 고르기.
  - 장면 4: POST×3 → 메모 5개 · `다름` / PUT×3 → `같음 · 응답은 매번 같음` / DELETE×2 → 204 · 404 · `같음 · 응답은 서로 다름` / GET×2 → `같음 · 매번 같음` / `처음 상태로` → 메모 2개 / 첫 전송 알림.
  - 장면 7: 기존 CRUD 시뮬레이션 검사(기준표 11행 · 연속 DELETE · 405 `Allow`)가 있으면 옮기고, 없으면 기준표 11행을 화면 조작으로 확인.
  - 옛 주소: `?side=rest-3` · `?side=rest-1&lens=python` · `?story=SQ03-4` 등 → 새 장면 + 안내.
  - 개념지도 왕복: N22 노드 → `rest-http` → 지도로 복귀.
  - 허브: 사전 학습 칸 · 목록 8 · Main 시작 링크 동작 · Practice Lab 목록 유지.
  - 모든 테스트에서 외부 요청 0(기존 스펙의 네트워크 차단 방식 유지).
  - 6뷰포트 가로 넘침 0(사전 학습 8장면 + 허브, 깊이 보기 연 상태 포함).
- **회귀:** 기존 v0.8 Main 13장면 테스트, `B32_V07=1` 스펙, `b32-concept-map.spec.ts`, 다른 미션 스펙이 그대로 통과해야 한다.

## 6. 결과 보고

작업을 마치면 아래 블록 하나를 출력하고 turn을 끝낸다.

```txt
RESULT_BEGIN
files: 새로 만든 파일 · 고친 파일 목록(경로)
v07-files-touched: V07 이하 파일에 더한 선택 prop 목록 또는 none
checks: 직접 실행한 검사와 결과 (tsc · vitest · vite build · playwright)
needs-claude-run: Claude가 실행해야 할 명령
manuscript-issues: 원고와 맞지 않거나 빠진 문장 · 라벨(없으면 none)
deviations: 이 지시와 다르게 한 것과 이유(없으면 none)
open: 남은 일
RESULT_END
```
