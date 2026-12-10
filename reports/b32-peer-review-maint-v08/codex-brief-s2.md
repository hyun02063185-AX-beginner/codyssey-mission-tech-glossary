# B3-2 v0.8 S2 — Codex 웹 구현 작업지시

> Lead: Claude Code (Opus 5.5) · 구현: Codex (Herdr, `-s workspace-write -a on-request`) · 2026-12-10
> 저장소 `codyssey-mission-tech-glossary` · 브랜치 `content/b32-peer-review-maint-v08` · 기준 커밋 = 이 문서를 담은 Claude 원고 커밋(아래 §0-4)

## 0. 먼저 읽을 것 · 규칙

### 0-1. 목표

B3-2 미션 스토리(`/missions/main-M06/story`)의 공개 판을 v0.7에서 **v0.8**로 바꾼다. 장면 목록 · 순서 · 문장은 승인된 빌드 원고 [`content/mission-stories/main-m06/learning-v0.8.md`](../../content/mission-stories/main-m06/learning-v0.8.md)가 정한다. 시각화의 배치 · 라벨 · 사례 값은 화면 원고 [`screen-v0.8-s1.md`](../../content/mission-stories/main-m06/screen-v0.8-s1.md) §1 · §2 · §4와 승인 시안 [`mockup-v0.8-s1/`](../../content/mission-stories/main-m06/mockup-v0.8-s1/index.html)(HTML · CSS · JS)가 정한다. Owner 추가 지시는 [owner-instruction-s1-review.md](owner-instruction-s1-review.md).

### 0-2. 반드시 지킬 것

1. **문장을 새로 쓰지 않는다.** 화면 문장은 `learning-v0.8.md`에서 읽어 렌더링한다(빌드 원고 방식, v0.7과 같음). 시각화 라벨은 화면 원고 §4 · 시안의 글자를 그대로 쓴다. 맞지 않거나 빠진 문장은 고치지 말고 결과 보고(§6)에 적는다.
2. **실제 AI API 호출 0회.** 네트워크 요청을 만드는 코드 · 테스트를 추가하지 않는다. 가짜 키만 쓴다.
3. **보호 영역 — 바꾸지 않는다:** 미션 구현 저장소, canonical/Atlas(`data/` 용어 · 지도), 개념지도 데이터(`data/mission-story-maps/main-m06/**`)와 `scripts/validate_b32_concept_map.py`, 다른 미션, 공유 UI(`src/missionUI/**`), v0.2~v0.7 원고(`content/mission-stories/main-m06/*.md` 중 `learning-v0.8.md` 외 전부), `assets/evidence/*`, 기존 라우트 경로 · deep link.
4. **v0.7 파일(`src/b32Story/*V07*`, `b32V07.css`)은** v0.7 모드의 렌더링 결과를 바꾸지 않는 **선택 prop 추가까지만** 허용한다(기본값 = v0.7 그대로). 그 밖의 수정이 필요하면 V08 파일을 새로 만든다.
5. 커밋 · push 하지 않는다. Claude가 테스트 실행 · 화면 QA 후 커밋한다.
6. Windows 샌드박스에서 vite · vitest · esbuild는 `spawn EPERM`으로 실패한다. **권한 상승을 요청하지 말고** `tsc` 정도만 시도한 뒤, 실행이 필요한 검증은 결과 보고에 “Claude 실행 필요”로 적는다. Claude가 밖에서 `npm run build` · `vitest` · Playwright를 돌려 결과를 돌려준다.

### 0-3. 이미 확인한 것 (다시 분석하지 않아도 됨)

- v0.7 구조: `parseLearningV07.ts`(원고 파서) → `learningV07.ts`(데이터) → `routeV07.ts`(주소) → `B32StoryV07.tsx` · `B32HubV07.tsx` · `B32LabV07.tsx` · `B32LearningReturnV07.tsx` · `B32VisualsV07.tsx`(시각화 분기) · `B32WhereV07.tsx`(위치 줄). 빌드 검사는 `vite.config.ts`의 `validate-b32-v07-storyboard` 플러그인.
- `learningV07`/`routeV07`를 직접 import하는 바깥 모듈: `src/App.tsx`, `src/missionLearning.ts`, `src/b32ConceptMap/navigation.ts` · `navigation.test.ts`, `src/b32Story/B32LearningReturn.tsx`, `B32Figure.tsx`(모드 플래그).
- 모드: `reviewMode.ts`의 `b32V07`이 `production` · `development` · `b32-v07`에서 참. Playwright는 `B32_V07=1`이면 `--mode b32-v07`(포트 4178).

### 0-4. 기준

- 원고 커밋(이 문서 포함): Claude가 커밋한 브랜치 HEAD. 작업 시작 시 `git log -1`로 확인한다.
- 소스 사실 기준: `Codyssey_B3-2` `194a96c`(원고 · 화면 원고에 반영됨. 미션 저장소는 열 필요 없음).

## 1. 결과물 한눈에

| # | 할 일 | 주요 파일(제안) |
| --- | --- | --- |
| 1 | 빌드 모드: 공개 · 개발 = v0.8, `b32-v07` = v0.7 보존판 | `reviewMode.ts` · `App.tsx` · `missionLearning.ts` · `B32LearningReturn.tsx` · `B32Figure.tsx` · `vite.config.ts` · `package.json`(`dev:b32-v08`) · `playwright.config.ts`(`B32_V08`) |
| 2 | v0.8 원고 파서 · 데이터 · 빌드 검사 | `parseLearningV08.ts` · `learningV08.ts` |
| 3 | 주소: `params` 별칭 · `ret` · `from` · 용어사전 복귀 · Lab 토큰 | `routeV08.ts` |
| 4 | 화면: 처리 흐름 띠, 장면 레이아웃(이어받기 · 설명 · 보충 · 다음 단계 · 목표 되짚기), P 패널(비교 표 · 발표자 노트) | `B32StoryV08.tsx` · `B32FlowStripV08.tsx` · `b32V08.css` |
| 5 | 허브 · Lab · 용어사전 복귀의 v0.8판 | `B32HubV08.tsx` · `B32LabV08.tsx` · `B32LearningReturnV08.tsx` |
| 6 | 새 시각화 8종 + v0.7 재사용 | `B32VisualsV08.tsx` · `B32VisualFlowV08.tsx` 등 |
| 7 | 개념지도: v0.8 경로 사용 + `params` 정규화(원점 · 장면 링크) | `src/b32ConceptMap/navigation.ts` · `paths.ts` · 상세 패널 링크 |
| 8 | 테스트 | `parseLearningV08` · `routeV08` vitest, `navigation.test.ts` 보강, `playwright/b32-story-v08.spec.ts` |

## 2. 원고 형식 — v0.7 대비 바뀐 점 (`learning-v0.8.md`)

v0.7 형식(설계 `design-v0.7.md` §9, 파서 `parseLearningV07.ts`)을 따르고 아래만 다르다. 파서는 v0.7 파서를 복사해 `parseLearningV08.ts`로 만들고 고친다(v0.7 파서는 그대로).

1. **H2 구획:** `학습 허브 · 공식 목표 이름 · 처리 흐름 · 동작 위치 · 학습 관점 · 학습 단위 · Side Quest · Practice Lab · 단위 별칭 · 이전 주소 대응` (새 구획 2개: `처리 흐름`, `단위 별칭`).
2. **`처리 흐름` 표** `단계 | 번호 | 이름 | 주체 | 눈금`: 단계 ID 8개 `user · git · context · request · inside · response · verify · judge`(이 순서 고정). `inside`는 번호 `—`. 눈금 칸은 `—` 또는 ` · `로 나눈 이름(화살표 `→` `←`는 방향 표시이며 이름의 일부가 아님: `묻기` · `결과`, `규칙` · `본문` · `전송`, `판정` · `꺼내기`).
3. **Main 단위(`### id · 제목`)** — `위치` 필드 없음, 대신 **`흐름`** 한 줄: `단계` 또는 `단계 · 눈금`(눈금은 그 단계의 눈금 이름 중 하나). 관점 전용 단위(`cli-entry` · `capture` · `diff-hunk`)도 `흐름`을 가진다.
4. **Main 단위의 문장 필드 — 두 형식 중 하나:**
   - **v0.8 형식**(전체 관점 Main 13개): `이어받기`(한 줄, 선택 — `intro`만 없음) · `설명`(한 줄, 필수) · `보충`(한 줄, 선택) · `다음 단계`(한 줄, 필수) · `출처`(한 줄, 필수 — 시각화 캡션) · `발표자 노트`(목록 블록, 필수) · `목표 되짚기`(번호 목록 블록, `human-judgment`만). `핵심 메시지` 없음.
   - **v0.7 형식**(관점 전용 3개): `핵심 메시지`(v0.7 그대로) · 위 v0.8 필드 없음.
   - 두 형식이 섞이면 빌드 오류.
5. **`관점 질문` 표는 5열** `관점 | 학습 질문 | 관점 메모 | 이어받기 | 다음 단계`. `—`는 없음(전체 관점 문장을 씀). 관점 행의 `이어받기` · `다음 단계`는 그 관점에서 장면을 열었을 때 단위의 `이어받기` · `다음 단계`를 **대신**한다(화면 원고 §2-3).
6. **`목표`**: `도입` · `1`~`5` 또는 ` · `로 나눈 둘(`request-json`은 `4 · 2`). 전체 관점의 목표 첫 등장 순서 검사(`34215`)는 두 목표를 차례로 센다.
7. **`근거` 라벨**: v0.7 라벨(`실제 · 재현 · 구현 · 교육용 예시 · 교육용 시뮬레이션 · 미확인`)에 v0.8 라벨 `실측 · 시험 입력 · 회귀 기록 · 해석 · 교육용 가상 예시 · 시뮬레이션 · 개념도`를 더해 둘 다 허용.
8. **`단위 별칭` 표** `이전 단위 | v0.8` + `**별칭 안내**` 한 줄. 이전 단위 ID는 현재 단위 · 단계 ID와 겹치면 오류, 대상은 Main 단위여야 함.
9. **`이전 주소 대응` 표 헤더**는 `이전 주소 | v0.8 | 안내`.
10. **시각화 등록표(`visualEvidence`)는 v0.8용으로 새로 둔다.** 모든 등록 시각화가 정확히 한 번 쓰여야 한다(v0.7 규칙 유지). v0.8 Main 13 · 관점 전용 3 · Side 9의 시각화:

| 단위 | 시각화 ID | 구현 |
| --- | --- | --- |
| intro | `flow:overview` | **신규** — 시안 A `a-intro.html`. 출력 · diff는 v0.7 근거(`svg:f8-drafts-v03`의 원천 기록 · `storyEvidence`/`lessonV05` 출력)에서 읽기 |
| git-ask | `figure:git-ask-order` | **신규** — 화면 원고 §4-2(실행 순서 6줄). v0.7 `GitAsk` 확장 또는 새 컴포넌트 |
| git-result | `sim:git-result` | **신규** — 시안 B `b-git-result.html` · `b-channels.js` |
| context | `sim:context-check` | **신규** — 시안 C `c-context.html` |
| prompt | `sim:prompt-rules-check` | v0.7 `PromptRules` + 요구사항 끝 확인 표시(선택 prop) |
| request-json | `sim:request-json` | **신규** — 시안 D `d-request-json.html` |
| api-request | `figure:api-request-v08` | v0.7 `ApiRequest` + 라벨 변경(선택 prop) |
| temperature | `sim:temperature` | v0.7 그대로(**코드 변경 금지**) |
| max-tokens | `sim:max-tokens` | v0.7 그대로(**코드 변경 금지**) |
| http-response | `sim:http-response` | **신규** — 시안 B `b-http-response.html` · `b-channels.js` |
| response-extract | `figure:response-path-v08` | v0.7 `ResponsePath` + 오류 갈래 두 줄(선택 prop) |
| validate-exit | `sim:output-check` | **신규** — 시안 E `e-validate-exit.html` |
| human-judgment | `figure:draft-vs-diff` | v0.7 그대로 |
| cli-entry · capture · diff-hunk | `figure:cli-entry` · `figure:capture-compare` · `svg:f3-diff-v03:main` | v0.7 그대로 |
| Side Quest 9단계 | v0.7과 같은 ID | v0.7 그대로 |

시각화 명세(원고의 `시각화 명세` 목록)는 구현 지시다. 특히 “보존한다”로 적은 v0.7 사례 · 판정 · 문장은 새 시뮬레이션 안에 모두 있어야 한다(Owner 지시 3: 시뮬레이션을 정적 그림이나 설명문으로 바꾸지 않는다).

## 3. 빌드 검사 (vite 플러그인 · vitest 공통 함수)

v0.7 검사를 모두 유지하고 아래를 더한다. 실패하면 빌드가 멈춰야 한다.

| # | 검사 | 근거 |
| --- | --- | --- |
| B1 | v0.8 형식 Main 단위의 `이어받기` + `설명` 문장 수 ≤ 3 (문장 끝 = `다.` 또는 `?`, 인용부호 “ ” 안은 세지 않음). 관점 행의 이어받기로 바꿔도 ≤ 3 | Owner 지시 1 |
| B2 | v0.8 형식 Main 단위의 화면 문장(이어받기 · 설명 · 보충 · 다음 단계 · 관점 메모 · 관점 행 문장)과 `해설` · `이해 확인` 답에 존댓말 어미(`습니다.` · `니다.` · `세요` · `해요` · `에요`)가 없음. 인용부호 “ ” 안과 백틱 코드 안은 제외 | Owner 지시 2 · 결정 O1 |
| B3 | 관점마다: 전체 관점의 `이어받기`에 `앞 장면`이 있는 단위를 그 관점에서 열 때, 그 관점의 실제 앞 단위가 전체 관점의 앞 단위와 다르면 관점 행 `이어받기`가 있어야 함. `다음 단계`도 같은 방식(전체 관점의 뒤 단위와 다르면 관점 행 `다음 단계` 필요 — 단 관점 전용 단위가 뒤에 오는 경우와 `human-judgment`는 제외 가능, 예외 목록을 코드에 명시) | 화면 원고 §2-3 마지막 문단 |
| B4 | 모든 `흐름` 값이 `처리 흐름` 표의 단계 · 눈금과 맞음 | §2-3 |
| B5 | 전체 관점 13단위가 `처리 흐름` 순서를 거스르지 않음(단계 순서가 줄지 않음, `inside`는 `request`와 `response` 사이) | 화면 원고 §1 |
| B6 | `단위 별칭`의 대상이 존재하고, `이전 주소 대응`에 `params`를 가리키는 행이 없음 | §2-2 |

## 4. 화면 구현 상세

### 4-1. 장면(Main) 레이아웃 — 화면 원고 §0-2 순서

`① 처리 흐름 띠 → ② 제목(작은 머리) · 질문(h1) → ③ 이어받기 + 설명(한 문단) → ④ 조작 줄 · 시각화 · 출처 한 줄 → ⑤ 관점 메모(관점이 전체가 아닐 때) · 보충 → ⑥ 다음 단계 → (human-judgment) 목표 되짚기 패널 → 이전 · 다음 이동 · 설명 보기(P) → 경로 끝 링크`

- ③은 시각화 위 한 문단. 글자 크기 · 줄 길이는 시안(`shared.css`)의 설명 문단 기준, 최대 폭 ≈ 72ch.
- ⑤ 보충은 시각화 아래 작은 글자 한 문단(시안의 보충 위치). ⑥ 다음 단계는 `다음 →` 표시가 붙은 한 줄(누를 수 없는 결과 표시 모양이 아니라 본문 글자. 이동은 아래 이전 · 다음 버튼).
- v0.7 형식 단위(관점 전용 3개)는 v0.7 레이아웃(시각화 아래 `핵심 메시지` 굵은 한 줄 + 관점 메모)에 처리 흐름 띠만 바꾼다.
- Side Quest 단계는 v0.7 그대로(`B32WhereV07` 관련 위치 줄). 처리 흐름 띠를 쓰지 않는다.
- 관점 배지(상단)와 처리 흐름 띠(위치)는 섞지 않는다(v0.7 설계 §3.1).
- 장면 키 이동 · P 단축키 · 포커스 · 학습 인덱스 · 테마 선택 · `LearningFocusNav`(개념지도 링크 포함) · 경로 끝 링크 · `ret` · `from-lab` 안내는 v0.7 동작을 그대로 옮긴다.

### 4-2. 처리 흐름 띠 (`B32FlowStripV08`) — 화면 원고 §1, 시안 `a-flow-strip.html` · `shared.js renderFlow`

- 일곱 단계 + `외부 AI 안` 구간. 지난 단계 채운 점, 지금 단계 강조 테두리 + 굵은 글자 + `지금` 글자, 남은 단계 흐린 글자(색만으로 구분하지 않음). 눈금이 있는 단계는 작은 눈금 줄에 지금 눈금 표시, 방향 화살표(`묻기 →` · `← 결과` 등). 오른쪽 끝 `장면 n / N`(N = 현재 관점의 Main 수).
- 1000px 이상 한 줄(높이 목표 ≤ 80px), 좁은 화면은 일곱 점 + `④ 외부 AI 요청 · 본문` 한 줄(≤ 56px). `inside`일 때 `외부 AI 안 · 개념 시뮬레이션`.
- 띠는 결과 표시이며 누를 수 없다(링크 아님). `aria-label`로 지금 단계를 읽어 준다.

### 4-3. P 패널(설명 보기)

순서: `해설` → `비교 표`(있으면) → (request-json) v0.7과 같은 `커밋 작성 규칙 전문` 접힘 → `이해 확인`(접힘, v0.7) → `근거` → 관련 실습 · 탐구 → 용어 → **`발표자 노트`(접힘 `<details>`, 닫힌 상태가 기본)**.

- `git-result` · `http-response`의 `비교 표` 위에 시안 `b-compare.html`처럼 두 시각화의 작은 판(사례 ①, 조작 없음)을 나란히 둔다. 모바일은 세로.

### 4-4. 시안 이식

- 시안 HTML · CSS · JS를 React 컴포넌트로 옮긴다. 색은 시안이 쓰는 `--presentation-*` · v0.7 기술 색 토큰을 그대로 쓴다(새 색 금지). Light 테마는 기존 `PresentationThemeSelector` 체계를 따른다.
- 시안 상단의 긴 설명 문단 · `대표 시안 … 검토용` 표시 · 시안 전용 머리는 옮기지 않는다(문장은 원고에서).
- 조작 UI 구분(화면 원고 §0-5): 상태 선택 = 세그먼트(라디오 그룹, 키보드 화살표), 결과 = 누를 수 없는 모양, `aria-live` 결과 요약은 선택이 바뀔 때 한 번.
- 1920×1080 · 1440×900 · 1280×720 · 1000×720 · 390×844 · 360×800에서 가로 넘침 없음. 세로 스크롤은 허용(가이드 §5).

### 4-5. 허브

- v0.7 허브와 같고 데이터만 v0.8. `강의 안내`의 `[B3-2 개념지도](concept-map)` 표기는 개념지도 경로 링크(`storyConceptHref`/`conceptPath`)로 렌더링한다. 목록의 Main 개수는 데이터에서 계산(전체 13 · Python 9).

## 5. 주소 · 개념지도 (화면 원고 §2-2)

- `readStoryV08`: `?unit=params`(관점 있거나 없음) → `request-json`, 관점 유지, 안내 = 원고 `별칭 안내`. `ret=params` · Lab `from=params` · `ret=params`도 별칭으로 정규화(`legacyTarget` 경로에 별칭 표 추가). 이전 주소 `M07` · `S4-5`는 이전 주소 표대로 `request-json`.
- 용어사전 복귀(`termReturnV08`): `b32-story=unit%3Dparams…`와 Lab 토큰 `from=params`를 **거부하지 않는다** — 별칭을 먼저 정규화한 뒤 대상 존재 · 관점 검사와 토큰 비교를 하고 정규화한 주소로 복귀. Lab 토큰의 버전 문자열 `v07`은 형식 버전이므로 그대로 받고 그대로 만든다(이미 나간 링크 호환).
- 개념지도 `navigation.ts`: v0.8 데이터 · 주소를 쓴다. `origin()`은 별칭을 정규화한 뒤 받아들이고 관점 · `ret` · `from-lab`을 유지. `scene()`은 대상 ID를 정규화하고 표시 제목은 v0.8 장면 제목. 한 노드에 `request-json`과 `params`가 함께 있으면 링크를 한 번만 표시. **지도 데이터 · `validate_b32_concept_map.py`는 바꾸지 않는다**(그 검사는 v0.7 원고 기준으로 계속 통과해야 함).
- `b32-v07` 모드: v0.7 스토리 · 허브 · Lab · 복귀가 v0.7 그대로 빌드 · 동작해야 한다. 개념지도는 v0.8 경로를 쓰므로 `b32-v07` 모드에서는 개념지도 라우트를 꺼도 된다(끄면 결과 보고에 적기).

### 5-1. 왕복 회귀 테스트(필수, vitest 또는 Playwright)

① `?unit=params&lens=python&ret=context` → `request-json` · Python · `ret=context` 유지 ② Lab 06 `from=params` → 돌아가기 링크가 `request-json` ③ 용어사전 `b32-story=unit%3Dparams%26lens%3Dai` → `request-json` · 외부 AI 관점으로 복귀 ④ 지도 `story=unit%3Dparams…` → 장면 링크와 복귀가 모두 `request-json` ⑤ 지도 노드 N27 관련 Scene → `request-json` 한 번.

## 6. 테스트와 결과 보고

- vitest: `parseLearningV08`(정상 원고 통과 + B1~B6 각각 실패 사례), `routeV08`(별칭 · 이전 주소 · 복귀 · 토큰), `navigation.test.ts`(v0.8 + §5-1 ④⑤). v0.7 vitest는 그대로 통과해야 한다.
- Playwright `playwright/b32-story-v08.spec.ts`(공개 모드 = 기본 dev 서버): 전체 관점 13장면 순서 · 처리 흐름 띠 상태 · 이어받기 문장의 관점별 교체 · 장면 3 · 4 · 6 · 10 · 12 사례 전환 결과 · 장면 8 · 9 시뮬레이션 조작(v0.7 스펙의 같은 검사를 옮김) · P 패널 · 발표자 노트 기본 닫힘 · 키보드 이동 · §5-1 ① · ③ · 개념지도 왕복. 기존 `b32-concept-map.spec.ts`가 v0.8 공개 모드에서 돌도록 실행 조건을 조정(필요하면 `B32_V08=1`).
- 실행은 Claude가 한다(§0-2 6). 작성만 하고 실행 결과는 기다린다.

**결과 보고:** 작업을 마치면 아래 블록 하나를 출력하고 turn을 끝낸다.

```txt
RESULT_BEGIN
files: 새로 만든 파일 · 고친 파일 목록(경로)
v07-files-touched: V07 파일에 더한 선택 prop 목록 또는 none
checks: 직접 실행한 검사와 결과 (예: tsc -b PASS / vitest 실행 불가 EPERM)
needs-claude-run: Claude가 실행해야 할 명령
manuscript-issues: 원고와 맞지 않거나 빠진 문장 · 라벨(없으면 none)
deviations: 이 지시와 다르게 한 것과 이유(없으면 none)
open: 남은 일
RESULT_END
```
