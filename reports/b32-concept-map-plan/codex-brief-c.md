# B3-2 개념지도 Phase C — Codex 구현 작업지시

> 발행: Claude Code (Lead) · 2026-12-03 · 승인 설계 커밋 `c6ccb47` · branch `content/b32-concept-map-plan`
> Owner 승인: `VISUAL_DESIGN_GATE` PASS, D-1~D-10 처리 확정(아래 0-2).
> **금지:** `git commit`·`git push`·`git add`·`git stash`·branch 변경·main 병합·배포. 작업 트리 변경만 한다. 커밋은 Claude가 한다.

## 0. 이미 끝난 일 (수정 금지)

### 0-1. Claude가 만든 파일

- `data/mission-story-maps/main-m06/concept-map.json` — 승인 초안에서 설계 전용 `kind`·`rationale`만 뺀 정식 데이터(`reports/b32-concept-map-plan/promote-data.mjs`). 노드 30(모두 핵심), 관계 35, 비교 카드 10, 확장 4, 영역 6. **문장·ID·관계·좌표를 고치지 않는다.** 데이터 문제는 보고만 한다.
- `scripts/validate_b32_concept_map.py`, `scripts/test_validate_b32_concept_map.py`, `package.json`의 `data:build` 등록. 이 세 파일은 건드리지 않는다.

### 0-2. Owner 결정 (재논의하지 않음)

| ID | 처리 |
| --- | --- |
| D-1 | 공통 엔진과 기존 관계 표현을 유지한다. |
| D-2 | 기존 "공통·개념" 표기를 유지한다. 공통 엔진은 바꾸지 않는다. |
| D-3 | **승인:** v0.7 스토리 호출부 두 곳에 `conceptHref`를 연결한다(아래 3-4). |
| D-6 · D-7 | 범위 밖이다. `safe-mode` 교정과 미등록 용어 등록은 하지 않는다. 미등록 용어를 다른 용어로 대신 연결하지 않는다. |
| D-9 | 모바일 첫 화면은 시안 그대로 둔다: 전체 맞춤과 "읽기 크기" 버튼. |

## 1. 보호 범위 (변경 금지)

- `src/missionConceptMap/**`: 공통 엔진. **변경 0건**이 승인 조건이다.
- `src/b32Story/**`. 예외는 3-4에 적힌 두 줄과 그 import뿐이다.
- 다른 미션 지도: `src/b11ConceptMap/**`, `src/b41ConceptMap/**`, `src/b61*/**`, `src/b21*/**`, `src/b31*`, `data/mission-story-maps/main-m01|main-m05|main-m07/**`.
- 용어사전: `data/curated/**`, `src/data/generated/**`.
- `content/**`, `reports/**`(이 지시서 포함), `scripts/**`, `package.json`.
- 기존 테스트 파일은 고치지 않는다. 새 파일만 추가한다.
  - 기존 기대값을 바꿔야 한다고 판단되면 고치지 말고 근거와 함께 보고한다.

## 2. 참고 구현

- **승인된 시안:** `reports/b32-concept-map-plan/preview/{navigation.ts,main.tsx,preview.css}`.
  - `navigation.ts`는 거의 그대로 옮긴다.
    - import 경로를 `src/` 기준으로 바꾼다.
    - 데이터는 0-1의 정식 JSON을 쓴다.
  - 시안 전용 요소는 옮기지 않는다: `b32-preview-banner`, `OutsidePreview`, `applyAccentTheme` 호출(사이트가 이미 한다).
- **B4-1 통합:**
  - `src/b41ConceptMap/{navigation.ts,B41ConceptMap.tsx,B41LearningReturn.tsx,conceptMap.css,navigation.test.ts}`.
  - `src/App.tsx`의 `B41LearningReturn` 지연 로딩 방식.
  - `src/missionLearning.ts`의 `main-m07` 학습자료 항목.
- **v0.7 주소 계약(읽기 전용):**
  - `src/b32Story/routeV07.ts`: `readStoryV07`, `storyHref`, `hubHref`.
  - `src/b32Story/learningV07.ts`, `src/b32Story/storyAddress.ts`.
  - `src/b32Story/reviewMode.ts`: `b32V07`은 production·development·`b32-v07` 모드에서만 참이다.
- **설계서:** `content/mission-stories/main-m06/concept-map-design-v0.1.md`.
  - §7: 주소 계약과 관점 규칙.
  - §9: 구현 범위.

## 3. 구현 항목

### 3-1. `src/b32ConceptMap/` (신규)

- **`paths.ts`:** 데이터를 import하지 않는 가벼운 모듈이다. v0.7 스토리 번들이 지도 JSON을 끌어오지 않게 하려는 것이다.
  - `conceptPath = '/missions/main-M06/story/concepts'`.
  - `storyConceptHref(storyQuery: string)`: 스토리 쿼리(앞의 `?` 없음)를 받아 다음을 돌려준다.
    - 쿼리가 비었으면 `conceptPath`.
    - 아니면 `` `${conceptPath}?story=${encodeURIComponent(storyQuery)}` ``.
  - 검증은 지도 쪽 `origin()`이 한다. 여기서 추측하지 않는다.
- **`navigation.ts`:** 시안 `navigation.ts`를 옮긴다.
  - 같은 로직을 유지한다: `origin`·`lensFor`·`storyHref`·`sceneLabel`·`selectionExtras`·`mapQuery`·`conceptHref`, `navigation` 옵션과 문장.
  - `readMapReturn(path, search)`을 추가한다. B4-1과 같은 규칙이다.
    - 경로가 `/terms/<id>` 꼴이 아니면 거부한다.
    - `search`가 4096자를 넘으면 거부한다.
    - `b32-map` 키가 정확히 1개여야 한다.
    - 값이 2048자 이하이고 `mapQuery(value) === value`여야 한다.
  - `readMapReturn`의 반환값:
    - `canonical`: 지도의 같은 상태(선택·비교/확장 카드·출발)로 돌아가는 주소.
    - `origin`: 출발이 있으면 `` `${storyPath}?${출발}` ``, 없으면 `null`.
- **`B32ConceptMap.tsx`:** `<div className="b32-concept-map"><MissionConceptMapEngine …/></div>`와 CSS import.
- **`B32MapReturn.tsx`:** 용어사전 상세 화면에서 `b32-map`이 유효할 때만 보인다.
  - 링크 `← B3-2 개념지도로 돌아가기`.
  - 출발이 있으면 `스토리의 이전 화면으로 돌아가기`도 함께 둔다.
  - 스타일은 B4-1처럼 `b61-story-return`을 재사용한다.
- **`conceptMap.css`:** `preview.css`에서 `.b32-concept-map` 범위 규칙만 옮긴다(영역 색, 선택 시 흐림). 배너 규칙은 뺀다.
  - 사이트 테마 4종(forest·indigo·paper·signal)과 의미 색을 해치지 않는다.

### 3-2. 라우트 (`src/App.tsx`)

- **라우트:** `/missions/main-M06/story/concepts`를 B4-1과 같은 lazy + Suspense 형식으로 추가한다.
  - fallback 문구: `B3-2 개념지도를 불러옵니다.`
  - **`b32V07`일 때만** 등록한다. 다른 모드(v0.2 `b32-v02`, `b32-review`, v0.4~v0.6)에서는 등록하지 않는다. 이 모드들의 기존 동작은 그대로다.
  - 현재 `/missions/main-M06/story` 하위 라우트 순서를 확인한다.
    - `story/concepts`가 스토리 라우트에 잡히지 않는지 본다.
    - Practice Lab 라우트와 충돌하지 않는지 본다.
- **복귀 컴포넌트:** `SiteApp`에 B4-1과 같은 방식의 `B32MapReturn` 지연 로더를 추가한다.
  - 조건: 경로가 `/terms/`로 시작하고 `b32-map` 키가 있을 때만 로드한다.
  - 기존 `B32LearningReturn`(스토리의 `b32-story` 키)은 그대로 둔다.
  - 두 키가 함께 있을 때 화면이 어떻게 되는지 확인해 보고한다.

### 3-3. 학습자료 등록 (`src/missionLearning.ts`)

- `main-m06.materials`에 concepts 항목을 **`b32V07`일 때만** 추가한다.
  - 순서는 story → concepts → guide.
  - 항목 내용:
    `{kind:'concepts', title:'Git·Python·외부 AI 기술의 역할과 관계', description:'개념 30개와 관계 35개로, Python이 운영체제와 HTTP API를 사이에 두고 Git과 외부 AI를 어떻게 잇는지 탐색합니다.', href:conceptPath, action:'개념지도 탐색하기 →'}`
  - `conceptPath`는 `src/b32ConceptMap/paths.ts`에서 import한다.
- **순환 import 확인:** `missionLearning.ts` → `b32Story/reviewMode`를 import할 때 순환이 생기지 않는지 확인한다. 생기면 `import.meta.env.MODE`를 직접 비교해도 된다(같은 정의, 근거를 보고).
- 결과적으로 다음 세 곳에 개념지도가 나타나야 한다.
  - 미션 소개 카드(`/missions/main-M06`의 `[data-material=concepts]`).
  - v0.7 스토리·허브 화면의 `학습자료` 메뉴.
  - 지도 화면의 `학습자료` 메뉴.

### 3-4. v0.7 호출부 (D-3 승인 — 최소 변경)

- **스토리 화면** `src/b32Story/B32StoryV07.tsx`: `LearningFocusNav`(현재 125행 부근)에 `conceptHref={storyConceptHref(<현재 화면의 정규 쿼리>)}`를 넘긴다.
  - 정규 쿼리는 `storyHref(current)`에서 `storyPath + '?'`를 뗀 값이다. 새로 계산하지 말고 이미 있는 값을 쓴다.
- **허브 화면** `src/b32Story/B32HubV07.tsx`: `LearningFocusNav`(42행 부근)에 같은 방식으로 `hubHref(lens)` 기반 값을 넘긴다.
  - `lens=all`이면 쿼리가 비어 `conceptPath`가 된다.
- import 한 줄과 prop 하나 외에는 바꾸지 않는다.
- 결과: 스토리 → 지도로 가면 지도가 출발 단위·관점·Side Quest 단계·`ret`·`from-lab`을 기억한다. 학습자료 메뉴의 "미션 스토리"는 그 화면으로 돌아간다.

### 3-5. 테스트 (신규 파일만)

**`src/b32ConceptMap/navigation.test.ts`** (vitest):
- **데이터 개수:** 노드 30(핵심 30), 관계 35, 비교 10, 확장 4, 영역 6.
- **참조 무결성:**
  - ID 중복이 없다.
  - 관계 from/to가 실제로 있다.
  - 비교 카드 `nodeIds`가 실제로 있다.
  - 링크된 모든 용어 ID가 `src/data/generated/glossary.json`에 있다.
- **장면:**
  - 모든 `storyScenes`가 data `scenes`에 있다.
  - v0.7 `learning.units` 또는 `learning.steps`에 실제로 있다.
  - Side Quest는 `stage`(A)·`rest`(B)에 속한다.
- **금지 관계:** Git 영역과 AI 영역 노드 사이의 관계가 0이다.
- **`origin()`:**
  - 허용: `unit=git-result&lens=git`, `side=stage-3&lens=git&ret=git-ask`, `unit=git-result&lens=git&from-lab=05`, `lens=git`(허브).
  - 거부: 관점 경로에 없는 단위(`unit=diff-hunk&lens=ai`), 비정규 순서·중복 키, 300자 초과, `https://…`·`//evil` 같은 값, 빈 값.
- **`lensFor`:** 설계서 §7-1 규칙이다. `diff-hunk` → `git`, `capture` → `python`, Side 단계는 현재 관점을 유지한다.
- **`mapQuery`·`selectionExtras`:**
  - 잘못된 node/rel/detail을 제거한다.
  - 비교 카드·확장은 그 노드가 선택돼 있을 때만 유지한다.
  - 출발을 보존한다.
- **`conceptHref`·`storyConceptHref`:** `storyConceptHref`로 만든 주소를 `mapQuery`가 그대로 보존한다(왕복).
- **`readMapReturn`:**
  - 허용 1건 이상.
  - 거부: `/terms/<id>`가 아닌 경로, 키 중복, 비정규 값, 4096·2048 초과, 외부 URL.
- **`learningForMission('main-M06').materials`:** kind 순서와 concepts href. 테스트는 development 모드에서 돈다. 다른 모드의 제외는 Playwright로 확인한다.
- **학습자 화면 문장:** 내부 ID(`N\d\d`·`R\d\d`·`C\d\d`·`E\d\d`)와 `시안`·`Phase`가 노출되지 않는다. 대상: 노드·관계·카드의 label·summary·description·title.

**`playwright/b32-concept-map.spec.ts`** (`B32_V07=1`일 때만 실행, 아니면 skip — 기존 b32 spec과 같은 방식):
- **기본 화면:**
  - 노드 30이 보인다.
  - 상세 패널이 닫혀 있다.
  - 가로 넘침이 없다.
  - 콘솔·페이지 오류가 0이다.
- **선택과 카드:**
  - 노드를 선택하면 패널이 열리고 고정 좌표가 바뀌지 않는다(선택 전후 `[data-map-node]` 위치 비교).
  - 관계 R07·R29를 선택한다.
  - 비교 카드 `?node=N25&detail=C04`, 확장 `?node=N26&detail=E03`을 연다.
- **모바일 390·360:**
  - 하단 패널이 열린다.
  - "읽기 크기" 버튼이 있다.
  - R29를 선택했을 때 양 끝 노드로 이동하는 버튼이 있고, 누르면 그 노드가 선택된다.
- **스토리 왕복:**
  - `#/missions/main-M06/story?unit=git-result&lens=git`의 학습자료 메뉴에서 개념지도로 간다.
  - 노드를 선택한다.
  - 학습자료 메뉴의 "미션 스토리"를 누르면 같은 단위·관점으로 돌아간다.
  - `side=stage-3&lens=git&ret=git-ask`, `from-lab=05`도 보존된다.
- **용어 왕복:**
  - 지도에서 노드의 용어 링크를 누르면 `/terms/<id>?b32-map=…`로 간다.
  - `← B3-2 개념지도로 돌아가기`로 같은 선택(+ detail)과 출발로 돌아온다.
  - 이어서 "스토리의 이전 화면으로 돌아가기"가 원래 스토리 화면으로 간다.
- **잘못된 입력:** `?story=https%3A%2F%2Fevil.example`, `b32-map` 중복 → 복귀 링크가 없고 출발이 버려진다.
- **새로고침·뒤로가기:** 선택한 뒤 `page.reload()`하면 같은 선택이다. `page.goBack()`이 직전 상태로 간다(엔진의 기존 동작을 확인하고, 동작을 그대로 기록한다).
- **미션 소개:** `/missions/main-M06`의 `[data-material=concepts] a` href가 `#/missions/main-M06/story/concepts`이다.

## 4. 검증 (Codex 실행 범위)

- `npx tsc -b`를 실행한다. 샌드박스에서 안 되면 `npx tsc --noEmit -p tsconfig.app.json`처럼 가능한 형태로 실행한다.
- `git diff --check`, `git status --short`.
- vitest·vite·Playwright가 샌드박스에서 막히면(esbuild spawn EPERM 등):
  - **권한 상승을 요청하지 말고** 건너뛴다.
  - 보고에 "Claude 실행 필요"로 적는다. Claude가 샌드박스 밖에서 실행한다.
- dev 서버는 띄우지 않는다.

## 5. 보고 형식

마지막 메시지에 아래 블록을 출력하고 턴을 끝낸다.

```
RESULT_BEGIN
FILES: (변경·추가 파일과 한 줄 설명)
ENGINE_IMPACT: (src/missionConceptMap 변경 0 확인 근거)
STORY_TOUCH: (src/b32Story 변경 줄 그대로)
MODE_GATING: (b32V07 한정 방법과 다른 모드 영향 근거, 순환 import 여부)
ROUTES: (라우트 순서·충돌 확인, b32-story와 b32-map 동시 존재 시 화면)
TESTS: (실행한 명령과 결과, 실행 못 한 것)
OPEN_ISSUES: (데이터 문제·판단 필요 사항)
RESULT_END
```
