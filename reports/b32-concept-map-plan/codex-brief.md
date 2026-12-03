# Codex 작업지시 — B3-2 개념지도 Phase A (읽기 전용)

- 저장소: 이 작업 디렉터리 · 브랜치 `content/b32-concept-map-plan` · base `81d5c27`
- 역할: **기존 개념지도 엔진 분석(1차)** → Claude 설계 후 **설계 독립 검토(2차)**. 파일 수정·commit·push·stash 금지(read-only 샌드박스). 실제 웹 통합 코드를 고치지 않는다.
- 결과는 화면에 `RESULT_BEGIN` … `RESULT_END` 블록 하나로 출력하고 turn을 끝낸다. Claude가 수거해 `reports/b32-concept-map-plan/codex-review.md`에 기록한다.
- 근거는 파일 경로:줄로 댄다. 추정은 "추정"이라고 쓴다. 다른 미션 콘텐츠를 평가하지 않는다.

## 1차 — 엔진 분석 (지금)

B3-2(`main-m06`) 미션 개념지도를 `/missions/main-M06/story/concepts`에 만들 때 재사용할 엔진을 판단하기 위한 분석이다.

비교 대상:
- 공통 엔진 `src/missionConceptMap/` (B1-1 `src/b11ConceptMap/` · B3-1 · B4-1 `src/b41ConceptMap/`가 사용)
- B6-1 전용 엔진 `src/b61ConceptMap/`
- B4-1 데이터 `data/mission-story-maps/main-m07/concept-map.json`, B4-1 상태 기록 `docs/mission-guides/b4-1-concept-map-status.md`(C3 엔진 변경 표)

질문:
1. B3-2에 필요한 것 — 세 기술 축(Git·Python·외부 AI)을 고정 좌표 영역 3개로 구분, 노드 약 25개·관계 약 30개, 선택 시 관련 강조(좌표 재배치 없음), 비교 카드(혼동 개념 8~10개), 노드 선택 시 미션 스토리 단위로 복귀 링크, 용어사전 왕복 — 를 공통 엔진이 **엔진 코드 변경 없이** 지원하는가? 변경이 필요하면 최소 추가형 변경과 영향 범위.
2. `Domain` 타입·`domainLabel`·`ViewId`의 제약: 세 축을 `domain`으로 나눌지 `region`으로 나눌지. 새 Domain 값을 더하면 영향 받는 곳(`Record<Domain,…>` 사용처, Python 검증기 `scripts/validate_mission_concept_map*` 등).
3. 스토리 복귀: B3-2 v0.7 스토리 주소는 `/missions/main-M06/story?unit=<단위>&lens=<관점>` 또는 `?side=<단계>&lens=…`(`src/b32Story/routeV07.ts`). 엔진의 `ConceptMapNavigation`(`originKey` 하나·`scene()`·`storyHref(scene,map)`·`sceneLabel`)로 **단위 + 관점**을 함께 넘기고 되돌릴 수 있는가? 방법 제안(값 인코딩·허용 목록 검증)과 `readMapState`/`stateParams`와의 충돌 여부.
4. 비교 관계: 엔진의 `contrasts`(노드 상세 안 카드)와 `scope:'cross'` + `comparisonNote` 관계 중 B3-2에 맞는 것. 비교 카드를 노드 없이 직접 여는 주소(`detail=`)가 있는가?
5. 용어사전 → 지도 복귀: B4-1의 `B41LearningReturn`·`returnKey` 방식과, B3-2 스토리의 기존 용어 복귀 키 `b32-story`(`src/b32Story/B32LearningReturnV07.tsx`·`B32LearningReturn.tsx`)가 같은 용어 화면에서 충돌하지 않는가?
6. 학습자료 등록: `src/missionLearning.ts`의 `main-m06`에 개념지도를 추가하면 B3-2 스토리(`B32StoryV07.tsx`·`B32HubV07.tsx`)의 `LearningFocusNav` 학습자료 메뉴가 자동으로 지도를 보여 주는가? 스토리 파일을 고치지 않고 가능한가? 출발 단위·관점이 넘어가는가?
7. 회귀 위험: 엔진을 재사용할 때 B1-1·B3-1·B4-1 지도와 기존 Playwright(`playwright/mission-concept-map*.spec.ts` 등)에 생길 수 있는 위험. 빌드 검증기(`package.json`의 build 단계)가 새 지도 데이터를 어떻게 검사하는가.

출력 형식: 질문 번호별 `판단 · 근거(경로:줄) · 권고` 3줄 이내 + 마지막에 `RECOMMENDED_ENGINE:` 한 줄과 `REQUIRED_ENGINE_CHANGES:` 목록.

## 2차 — 설계 독립 검토 (Claude가 설계를 쓴 뒤 따로 지시)

대상: `content/mission-stories/main-m06/concept-map-design-v0.1.md` · `content/mission-stories/main-m06/concept-map-draft-v0.1.json` · `reports/b32-concept-map-plan/preview/` 시안. 검토 항목: 엔진 재사용 가능성 · 노드·관계 데이터 구조 · 시각적 밀도와 관계선 · 공통 UI 기준(`docs/mission-guides/mission-ui-standard.md` 개념지도 Map-first) 준수 · v0.7 관점별 스토리 복귀 · 실제 canonical ID(`src/data/generated/glossary.json`) · 구현 영향 범위 · 다른 미션 회귀 위험.

### 2차 지시 (2026-12-03)

읽을 것: 위 대상 3종 + `reports/b32-concept-map-plan/layout.mjs`(배치·교차 검사) · `validate_draft.py`(공통 계약 + B3-2 검사) · `preview/navigation.ts`(출발·관점·복귀) · `captures/*.png`와 `captures/capture-log.txt`(19장 + 링크 확인). 실행해도 되는 것: `node reports/b32-concept-map-plan/layout.mjs`는 **JSON을 다시 쓰므로 실행하지 않는다.** `python reports/b32-concept-map-plan/validate_draft.py`는 읽기 전용이라 실행해도 된다.

질문:
1. 기술 정확성 — 각 노드·관계의 설명이 미션 수행 저장소 `be21c49`(gh로 열람 가능하면)·공식 문서와 어긋나는 곳. 특히 subprocess·파이프·종료 코드, urllib HTTPError, HTTPS, JSON 구조. 틀린 문장은 노드/관계 ID와 고칠 문장 제안.
2. 선정 — 빼야 할 노드, 꼭 있어야 하는데 빠진 노드(입문자 L0 기준, 20~30개 유지). REST·CRUD·서버 기술이 미션 사용 기술처럼 보이는 곳이 있는가.
3. 관계 — 방향·유형(역할/연관)·`kind`가 어색한 것, 실행 순서처럼 읽히는 선, Git ↔ 외부 AI 직접 연결로 오해될 경로.
4. 비교 카드 C01~C10 — 설명이 틀리거나 카드 두 노드에 직접 선이 있는 경우, 더 중요한 혼동 쌍.
5. 시각 — 캡처 기준 밀도·가독성·선 경로, `mission-ui-standard.md` 개념지도 Map-first 기준(패널 기본 닫힘·좌표 불변·모바일 시트) 위반.
6. 왕복 — `navigation.ts`의 출발 검증·관점 결정 규칙이 v0.7 `routeV07.ts`·`learningV07.ts` 계약과 어긋나는 경우, 용어사전 복귀 위험.
7. 용어 — `termIds`·`relatedTermIds`가 `src/data/generated/glossary.json`의 뜻과 어긋나는 것(예: 이미 발견한 `safe-mode`처럼).
8. 구현 범위·회귀 — 설계서 §9의 계획에 빠진 파일·검증·회귀 대상.

출력: `RESULT_BEGIN` … `RESULT_END` 한 블록. 항목마다 `[심각도 HIGH/MED/LOW] ID · 문제 · 근거(경로:줄 또는 문서) · 제안`. 마지막 줄 `VERDICT: READY_FOR_OWNER | NEEDS_FIX`.
