# B4-1 개념지도 C3 — Codex 구현 작업지시

> 발행: Claude Code (Lead) · 2026-12-03 · 기준 HEAD `3a849c8` · branch `content/b41-concept-map-plan`
> **금지:** `git commit` · `git push` · `git add` · branch 변경 · main 병합 · Pages 배포. 작업 트리 변경만 한다. 커밋은 Claude가 한다.

## 0. 이미 끝난 일 (수정 금지)

- `data/mission-story-maps/main-m07/concept-map.json` — Claude가 C2 승인 데이터(`content/mission-stories/main-m07/concept-map-c2-draft.json`)를 승격하고 GPT 기술 보정 문장을 넣었다(`reports/b41-concept-map-c3/promote-data.mjs`). **이 파일의 문장·ID·관계·배치는 고치지 않는다.** 데이터 문제를 발견하면 고치지 말고 보고한다.
- 개념 23(핵심 20·보충 3) · 관계 28 · 영역 5 · 비교 카드 6 · 확장 카드 7 · 확인 질문 7(확장 카드 형식, 제목이 `확인 질문 ·`로 시작).

## 1. 보호 범위 (변경 금지)

`src/b41Pilot/**`(승인된 미션 스토리) · `data/`의 다른 파일·용어사전(`data/curated/**`, `src/data/generated/**`) · `content/**` · 다른 미션 지도(`src/b11ConceptMap/**`, `src/b61ConceptMap/**`, `src/b21*/**`, `data/mission-story-maps/main-m01|main-m05/**`) · 기존 테스트 파일(새 파일 추가만) · `reports/b41-concept-map-c2/**`.

## 2. 참고 구현

- B1-1 지도: `src/b11ConceptMap/{B11ConceptMap.tsx,navigation.ts,conceptMap.css}`, 용어사전 복귀 `src/b11Story/B11LearningReturn.tsx`, 테스트 `src/b11Story/content.test.ts`.
- C2 시안: `reports/b41-concept-map-c2/preview/{main.tsx,preview.css}` — navigation 값과 미션 CSS의 출발점. 시안 전용 띠(`b41-preview-banner`)·`OutsidePreview`·런타임 `domainLabel` shim은 옮기지 않는다.
- 공통 엔진: `src/missionConceptMap/*`.

## 3. 구현 항목

### 3-1. 공통 엔진 — 최소·추가형 변경만 (기존 지도 출력이 바뀌면 안 됨)

1. `conceptMapTypes.ts`: `Domain`에 `'linux'` 추가, `domainLabel.linux = 'Linux'`. 다른 사용처(`domainLabel[...]`, `Record<Domain,…>`, 검증 스크립트)가 깨지지 않는지 확인하고 보고.
2. `ConceptMapNavigation.tsx`: `ConceptMapNavigation`에 **선택 필드 3개** 추가 — `legendNote?: string`, `frameRelated?: boolean`, `labelFallback?: boolean`. 기본값(미지정) 동작은 지금과 완전히 같아야 한다.
3. `MissionConceptMap.tsx` 범례: `missionLegend`일 때 끝 문장 `순서는 Story S3-2에서. …`(B1-1 전용)을 `nav.legendNote ?? <기존 문장>`으로 바꾼다. B1-1은 지정하지 않으므로 그대로, B4-1은 `legendNote`에 `작업 순서는 미션 스토리에서 다룹니다. 지도는 기술 사이의 의미 관계만 보여 줍니다.`를 준다.
4. `ConceptMapCanvas.tsx` — `frameRelated`(prop으로 전달, 기본 false):
   - 문제(GPT): 개념을 선택하면 카메라가 선택 카드만 읽기 배율(.875) 가운데로 옮겨 관련 노드가 화면 밖으로 밀린다. 그렇다고 모든 관계를 한 화면에 억지로 축소하지도 않는다.
   - 동작: 노드 선택 시 (선택 노드 + `graph.highlightedNodes`)의 경계 상자에 여백(약 40)을 더해, 그 상자가 `safeWidth×safeHeight`에 들어가는 배율 `s = min(.875, 맞춤 배율)`을 구한다. `s ≥ 0.62`(읽기 하한, 상수로 둔다)이면 그 상자를 가운데 둔다. 하한 미만이면 **하한 배율 0.62**로 두되 선택 카드가 반드시 안전 영역 안에 들어가도록, 경계 상자 중심과 선택 카드 사이에서 위치를 정한다(선택 카드 우선).
   - 선택 직후 "읽기 크기·카드가 안전 영역 밖이면 재초점"을 하는 기존 effect(현재 96~102행)와 resize effect가 이 프레임을 다시 .875 선택 카드 중심으로 덮어쓰지 않게 한다(`frameRelated`일 때만 분기). 사용자가 직접 확대·이동한 뒤(`manual`)의 동작과 "읽기 크기"·"전체 보기" 버튼 동작은 바꾸지 않는다.
5. `ConceptMapCanvas.tsx` — `labelFallback`(prop, 기본 false):
   - 문제: 관계 선택 시 이름표가 경로 위 `textPath`라서 짧은 선(카드 간격 약 50)에서는 잘린다.
   - 동작: 이름표 예상 너비(글자 수 × 11px 정도, 실제 폰트 기준으로 보수적으로) + 여백이 경로 길이(꺾은선 각 구간 길이 합)보다 길면, `textPath` 대신 **경로 길이 중간 지점** 위쪽에 가로 `<text text-anchor="middle">`로 그린다(같은 `cm-edge-label` 클래스, 같은 흰 테두리). 지도 밖·다른 카드 위로 크게 나가지 않도록 x를 지도 너비 안으로 제한한다. 짧지 않은 선은 지금처럼 `textPath`.
6. `MissionConceptMap.tsx`: `nav.frameRelated`·`nav.labelFallback`를 Canvas prop으로 전달. 그 밖의 엔진 구조는 바꾸지 않는다.

### 3-2. B4-1 지도 (신규 `src/b41ConceptMap/`)

- `navigation.ts`: `data`(위 JSON), `conceptPath='/missions/main-M07/story/concepts'`, `mapQuery`, `conceptHref`, `readMapReturn(path, search)`(용어사전 `/terms/:id?b41-map=…`에서만, B1-1과 같은 검증 규칙), `navigation: ConceptMapNavigation`:
  - `missionId:'main-m07'`, `title:data.title`, `returnKey:'b41-map'`, `originKey:'scene'`, 장면 검증 1~13(시안의 `validScene`).
  - 스토리 장면 링크: `storyHref(id)` → `/missions/main-M07/story?scene=<id>`(`b41StoryPath`를 `src/b41Pilot/paths.ts`에서 import). 출발 장면이 없을 때 학습자료 메뉴의 "미션 스토리"는 스토리 소개(`b41StoryPath`, 쿼리 없음)로 가게 한다(`defaultScene:'intro'` 같은 방식, B1-1의 `'intro'` 처리 참고).
  - `sceneLabel`: `src/b41Pilot/copy.ts`의 `scenes`를 **읽기 전용**으로 사용해 `STEP n · 제목`(STEP이 없는 장면은 제목만). 스토리 장면 ID와 데이터 `scenes`/`storyScenes` ID가 같은 체계인지 확인하고 보고.
  - `searchPlaceholder:'포트, cron, 권한…'`, `initialFit:true`, `missionLegend:true`, `legendNote`(위 3-1-3), `frameRelated:true`, `labelFallback:true`, `help`는 시안 문장 그대로.
- `B41ConceptMap.tsx`: `<div className="b41-concept-map"><MissionConceptMapEngine …/></div>` + CSS import.
- `B41LearningReturn.tsx`: 용어사전 상세에서 `b41-map`이 있을 때만 `← B4-1 개념지도로 돌아가기`(+ 출발 장면이 있으면 `스토리의 이전 화면으로 돌아가기`). 스타일은 B11처럼 `b61-story-return` 재사용.
- `conceptMap.css`: `preview.css`의 영역 색·두 중심 테두리·주석·선택 시 흐림 정도(.45/.30)를 옮기고 GPT 보완을 반영한다. **승인된 배치·색 구성은 유지.**
  - 전체 보기 가독성: 노드 제목(`.map-node-label`)을 굵게·약간 크게(예: 17px/700), 표시 줄(`.map-node-marker`, `.map-node-layer`)도 1px 정도 키운다. **모든 노드 제목이 카드 폭(206) 안 좌우 여백 10 안에 들어가야 한다** — 넘치면 크기를 낮춘다(브라우저 `getBBox`로 Claude가 검증한다).
  - 기본 관계선 대비: 기본 `.map-edge.is-visible` 불투명도·색을 높여(예: opacity .75 안팎, 조금 더 진한 stroke) 영역 배경 위에서 선이 분명히 보이게. 선택 시 강조선과의 위계는 유지.
  - 지도·상세 패널 균형: 엔진 패널 폭(350px, max 40%)은 유지하되, 1280에서 지도가 지나치게 좁아지면 B4-1 범위 CSS로만 조정.

### 3-3. 라우트·학습 연결

- `src/App.tsx`: `/missions/main-M07/story/concepts` 라우트를 B1-1·B6-1과 같은 lazy+Suspense 형식으로 추가(fallback `B4-1 개념지도를 불러옵니다.`). `SiteApp`에 `<B41LearningReturn/>`를 `<B11LearningReturn/>` 옆에 추가.
- `src/missionLearning.ts` `main-m07.materials`에 concepts 항목 추가(스토리 항목 다음):
  `{kind:'concepts', title:'서버를 지키고 실행하고 점검하는 기술의 관계', description:'개념 23개와 관계 28개로 Agent 실행 준비와 monitor.sh의 점검·판정·기록이 어떻게 이어지는지 탐색합니다.', href:'/missions/main-M07/story/concepts', action:'개념지도 탐색하기 →'}`
  → 미션 소개 카드와 스토리·지도 화면의 `학습자료` 메뉴에 개념지도가 나타나야 한다. 스토리 파일은 고치지 않는다.

### 3-4. 테스트 (신규 파일만)

`src/b41ConceptMap/navigation.test.ts` (vitest):
- 개념 23·핵심 20·보충 3, 관계 28, 영역 5, 비교 6, 확장 7, 확인 질문 7.
- 노드·관계·비교·확장 ID 중복 없음, 관계 from/to 실존, 비교 카드 nodeIds 실존.
- 모든 `termIds`/`relatedTermIds`/확장 `termIds`가 `src/data/generated/glossary.json`에 실존.
- 모든 `storyScenes`가 data `scenes`에 있고, B4-1 스토리(`src/b41Pilot/copy.ts` scenes)에 실제 장면으로 존재.
- `layout.positions`가 노드 23개 전부, `layout.routes`가 관계 28개 전부를 가짐, 영역 5개 상자.
- 학습자에게 보이는 문장에 내부 ID(`N\d\d`, `R\d\d`)·`C2`·`시안` 미노출, "매번/실행마다 값 한 줄" 같은 무조건 기록 표현 없음.
- `mapQuery` 정규화(잘못된 node/rel 제거, scene 1~13만 유지), `conceptHref`, `readMapReturn` 허용/거부(경로가 `/terms/<id>`가 아님, 키 중복, 비정규 값, 4096 초과).
- `navigation.storyHref`·`sceneLabel`·`origin`.
- `learningForMission('main-M07').materials` kind 순서 `['story','concepts']`와 concepts href.
- 엔진 기본값 회귀: `domainLabel`의 기존 5개 값 불변.

## 4. 검증 (Codex가 실행)

- `npx tsc -b` (또는 `npx tsc --noEmit -p .`), `npx vitest run src/b41ConceptMap src/missionConceptMap src/b11Story src/b21Learning src/missionLearning.test.ts src/missionUI` — 실패가 있으면 **기존 실패인지**(`git stash` 금지, 대신 실패 테스트가 이번 변경 파일과 무관한지 근거) 구분해 보고.
- `git diff --check`, `git status --short`.
- 브라우저 검증은 Claude가 한다. Codex는 dev 서버를 띄우지 않아도 된다.

## 5. 보고 형식

작업을 마치면 마지막 메시지에 아래 블록을 출력하고 턴을 끝낸다.

```
RESULT_BEGIN
FILES: (변경·추가 파일 목록과 한 줄 설명)
ENGINE_IMPACT: (공통 엔진 변경 각각: 무엇을, 기본값에서 기존 지도 출력이 같다는 근거)
SCENE_IDS: (스토리 장면 ID 체계 확인 결과)
TESTS: (명령과 결과 숫자, 실패는 기존/신규 구분)
OPEN_ISSUES: (미해결·판단 필요 사항)
RESULT_END
```
