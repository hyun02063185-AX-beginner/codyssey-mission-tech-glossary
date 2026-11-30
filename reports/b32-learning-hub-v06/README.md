# B3-2 v0.6 Phase B 웹 구현·QA

- 브랜치 `feature/b32-learning-hub-v06`. v0.5 기준 `ce5d4eb261dde736116f4951f75eec2fac383615`. 웹 통합 승인 원고와 검증 작업 트리 HEAD `b61f55a7a82a0070e382fdfe8d370b72f03fbaab`. Phase B 구현은 이 HEAD 위의 미커밋 변경이다. [v0.6 인수인계](../../content/mission-stories/main-m06/handover-v0.6.md) · [B-0 검토](codex-design-review.md) · [v0.5 기준 QA](../b32-learning-index-v05/README.md)
- `b32-v06`의 동일 Story 주소에 허브를 연결했다. 3×3 구조도, 기술 축 복수 선택, Main·Side·Practice 탭, 발췌 화면 및 전체 경로를 제공한다. Main 15단계, Side 5편 × 5단계, 기존 33화면·I1–I12·Lab 9개를 재사용한다. 원고의 I13 가상 CRUD는 브라우저 메모리에서 동작한다. [설계](../../content/mission-stories/main-m06/design-v0.6.md) · [경로 원고](../../content/mission-stories/main-m06/quests-v0.6.md)
- 전체 경로는 `?scene=&screen=`이 정규형이다. 전용 주소 해석·생성기로 Main/Side/원본/Lab/용어 복귀를 연결했다. 같은 Lab의 `#results`·`#b`·`#c` 앵커는 `from`·`ret`을 유지하고, Lab 순서 이동이나 목차 진입에서는 출발지를 해제한다. PC 고정 인덱스·1280px P 동시 레일·모바일 drawer는 기존 프레임을 사용한다. [URL 계약](../../content/mission-stories/main-m06/design-v0.6.md#10-url-계약) · [구현](../../src/b32Story/routeV06.ts)

## 샌드박스 검증

| 명령 | 결과 |
| --- | --- |
| `node_modules/.bin/tsc -b` | 통과. |
| `node_modules/.bin/vitest run src/b32Story/questsV06.test.tsx --no-cache` | v0.6 **47/47 통과**. 원고 문법·재사용표·Git blob·허브 정적 렌더·주소/복귀·I13 기준 11행 및 규칙표. v0.5 초점 실행과 합쳐 75/75. |
| Vitest 기존 판 초점 실행 | `--mode b32-v04 storyboardV04.test.tsx` 18/18, `--mode b32-review learningCycle.test.ts` 4/4. |
| `node_modules/.bin/vitest run --no-cache --maxWorkers=4` | **627/632 통과**. 48/49 파일. 실패 5건은 기준과 같은 `scripts/glossary_visual_contract.test.mjs`의 B6-1 메타데이터 1건, Fast Batch B 2건, Fast Batch C 1건, Browser Rendering 1건. v0.6 신규 실패 0. |
| `npm_config_offline=true npm run build` | 공개 빌드 통과. 데이터 검증·TypeScript·Vite·B2-1 빌드 검사 포함. |
| `node_modules/.bin/vite build --mode <판> --outDir <임시 경로>` | `b32-v06`, `b32-v05`, `b32-v04`, `b32-review` 모두 통과. v0.6 검토 빌드가 v0.5 자산·용어와 v0.6 원고를 검증. |
| `B32_V06=1 node_modules/.bin/playwright test playwright/b32-learning-hub-v06.spec.ts --list` | **1파일·28개 수집**. |
| 기존 B3-2 Playwright `--list` | v0.5 20개 · v0.4 29개 · v0.3 16개 · 기존 B3-2 69개 수집. |

Vite는 500kB 청크 크기 안내를 출력했다. JS·CSS 산출물에서 v0.6 원고, 인덱스 저장 키, 허브 CSS, I13 표시 문자열을 대조했다. v0.6 산출물에서는 네 항목이 모두 확인됐고 공개·v0.5·v0.4·v0.3 산출물에서는 검출 0건이었다. `data:build`가 수정한 추적 파일은 없다. v0.6 원고·설계·인수인계와 작업 트리의 변경 파일을 기존 비밀값 검사 규칙으로 검사했다. 총 29개 파일에서 검출 0건이었다. 실제 AI API 호출은 **0회**다. [검증 코드](../../src/b32Story/questsV06.test.tsx) · [신규 브라우저 명세](../../playwright/b32-learning-hub-v06.spec.ts)

## 차단된 브라우저 검증

Codex 샌드박스에서 로컬 서버 바인딩이 `listen EPERM`으로 실패하고, 번들 Chromium headless가 없으며 설치 Chrome은 `SIGABRT`로 종료된다는 사전 분석 결과를 재사용한다. Phase B에서는 Playwright 수집까지 수행했다. 브라우저 시나리오·회귀·대표 캡처·렌더 대비 실측·발표 높이 비교는 Claude의 교차 검토와 QA 대기다. 기준 외부 실행 결과는 v0.5 20/20, v0.4 29/29, v0.3 16/16, 기존 B3-2 69/69다. `mission:ui-check`는 이번에 실행하지 않았고 기준 실패는 `all 21 card links introduce a mission`이다. [샌드박스 점검 근거](codex-preanalysis.md#4-playwright-샌드박스-재확인과-이후-qa) · [v0.5 실행 로그](../b32-learning-index-v05/README.md)

| 폭 | 브라우저에서 확인할 항목 |
| --- | --- |
| 360·390px | 허브 3×3·축 토글·가로 넘침, 대표 덱·Lab, I13 조작 및 drawer 초점·Esc·복귀. |
| 1000px | 고정 열·활성 구획·P 동시 사용, 대표 덱과 Lab 가로 넘침. |
| 1280×720 | 앞 화면 안에 허브 구조도 전체, 전체 통합 경로의 발표 높이와 v0.5 비교, Main·Side 위치 영역 높이, P와 레일 동시 사용. |
| 1440px | 고정 열과 P 동시 사용, I7·I11·I12·I13 상태 보존과 대표 화면 가로 넘침. |

```sh
npm run dev:b32-v06
B32_V06=1 PLAYWRIGHT_PORT=4177 B32_V06_QA_OUTPUT=reports/b32-learning-hub-v06/screens npx playwright test playwright/b32-learning-hub-v06.spec.ts
B32_V05=1 PLAYWRIGHT_PORT=4176 npx playwright test playwright/b32-learning-index-v05.spec.ts
B32_V04=1 PLAYWRIGHT_PORT=4175 npx playwright test playwright/b32-integrated-v04.spec.ts
B32_REVIEW=1 PLAYWRIGHT_PORT=4174 npx playwright test playwright/b32-learning-cycle.spec.ts
npx playwright test playwright/b32-story-web.spec.ts playwright/b32-lesson-v02.spec.ts playwright/b32-flow-preview.spec.ts
```

같은 v0.6 검토 포트에서 개발 서버와 Playwright 서버를 따로 띄우므로 각 실행을 별도로 사용한다. 발표 높이 시나리오는 별도의 로컬 v0.5 기준 서버 주소를 `B32_V06_V05_BASE_URL`에 지정하면 실행한다. 예를 들어 v0.5 서버를 `npm run dev:b32-v05 -- --port 4176 --strictPort`로 띄운 뒤 `B32_V06_V05_BASE_URL=http://127.0.0.1:4176`을 v0.6 테스트 환경에 추가한다. 브라우저 명세는 검토 서버 이외의 요청을 차단하고 외부 요청 건수 0을 단언한다.

## 변경 범위

| 파일 | 변경 이유 |
| --- | --- |
| `package.json`, `src/App.tsx`, `src/b32Story/reviewMode.ts` | 4177 전용 개발 명령, 기존 Story·Lab pathname의 v0.6 지연 로딩과 통합 Markdown 분기. |
| `vite.config.ts`, `parseQuestsV06.ts`, `questsV06.ts` | v0.5 자산과 v0.6 원고 검증, 데이터 파생. |
| `B32HubV06.tsx`, `B32StructureV06.tsx`, `b32HubV06.css` | 허브, 접근 가능한 축·탭 조작, 같은 원고 기반의 상세 표시. |
| `B32StoryV06.tsx`, `B32Story.tsx`, `B32IntegratedStory.tsx`, `B32StoryV05.tsx`, `B32LearningIndex.tsx` | v0.6 경로 화면과 인덱스 주입, 기존 덱·원본 블록·시뮬레이션 재사용. |
| `B32LabV06.tsx`, `B32Lab.tsx`, `labContent.ts`, `B32LearningReturnV06.tsx`, `B32LearningReturn.tsx`, `routeV06.ts` | Practice 머리, 원고 Lab 제목, 같은 Lab 앵커와 경로·용어 복귀. |
| `B32RestCrudV06.tsx`, `restCrudV06.ts` | I13 UI 및 가상 저장소 전이. |
| `questsV06.test.tsx`, `playwright.config.ts`, `playwright/b32-learning-hub-v06.spec.ts` | v0.6 단위 테스트와 브라우저 명세. |

Claude 소유 원고·설계·인수인계·재개 문서와 기존 스토리·Lab 원고·증빙, 공통 미션 UI, 다른 미션 코드에는 작업 트리 변경이 없다.

## 원고 문의

웹 통합을 막는 원고 문제는 없다. SQ03-4의 `다음 ID` 뒤 `초기화` 문단은 정수 필드에 붙이지 않고 원고의 안내 문구로 보존했다. I13 초기 메모와 다음 ID는 원고 데이터에서 읽는다.

## 최종 보고 항목

아래는 Phase D 기록란이다. Phase B에서 확인한 수치와 이후 검증 범위를 표시했다.

```
PROJECT: B3-2 v0.6

CLAUDE MODEL: Phase D 기록
CODEX MODEL: Phase D 기록
HERDR COLLABORATION: Phase D 기록

BRANCH: feature/b32-learning-hub-v06
BASE SHA: ce5d4eb261dde736116f4951f75eec2fac383615
HEAD: b61f55a + Phase B 작업 트리
WORKTREE: ~/codyssey-mission-tech-glossary-b32-v06

LEARNING HUB: 구현
GIT / PYTHON / AI AXIS: 구현
AXIS FILTER: 구현
LEARNING PATH SWITCH: 구현

MAIN QUEST SCREENS: 15
OFFICIAL LEARNING GOALS: 5/5 (원고·데이터)
SIDE QUEST STORIES: 5/5
PRACTICE LABS: 9/9
EXISTING SCREENS: 33/33
EXISTING INTERACTIVE CONTENT: 12/12 (데이터 참조)
ORIGINAL FULL LEARNING PATH: 구현
REST CONTENT AND SIMULATION: I13 구현, 원고 기준 11행 단위 검증

LEARNING INDEX: 구현
CURRENT POSITION: 구현
CROSS-PATH RETURN: 구현, URL 단위 검증
URL COMPATIBILITY: 33개 기존 주소 단위 검증
P PANEL: 기존 덱 사용, 브라우저 검수 대기
PRESENTER MODE: 높이 실측 대기

CROSS REVIEW: 대기
REVISION CYCLES: 0
BUILD: 공개 및 검토 판 통과
UNIT TEST: 전체 627/632 (기준 실패 5), v0.6 47/47
V0.6 PLAYWRIGHT: 28개 수집, 시나리오 대기
V0.5 REGRESSION: 20개 수집, 시나리오 대기
V0.4 REGRESSION: 29개 수집, 시나리오 대기
V0.3 REGRESSION: 16개 수집, 시나리오 대기
LEGACY REGRESSION: 69개 수집, 시나리오 대기
DESKTOP QA: 대기
MOBILE QA: 대기
NEW REGRESSIONS: 단위 검증에서 발견 0, 브라우저 대기
SECRET CHECK: 원고 및 보고서 패턴 검사
ACTUAL AI API CALLS: 0

OTHER MISSIONS UNCHANGED: 작업 트리 기준 확인
EXISTING VERSIONS PRESERVED: 빌드 및 단위 검증, 브라우저 회귀 대기
PR #53 PRESERVED: 해당 브랜치·PR 변경 없음

CHECKPOINT COMMITS: b61f55a (설계·원고)
RESUME DOCUMENT: reports/b32-learning-hub-v06/RESUME.md
KNOWN ISSUES: 기존 Vitest 실패 5건, 기존 mission:ui-check 실패
FINAL REPORT: reports/b32-learning-hub-v06/README.md

LOCAL RUN COMMAND: npm run dev:b32-v06
LOCAL REVIEW URL: http://localhost:4177/#/missions/main-M06/story
OWNER PUSH COMMAND: git push origin feature/b32-learning-hub-v06

LOCAL COMMIT: Phase B 커밋 대기
PUSH: PENDING OWNER
MAIN MERGE: NOT PERFORMED
DEPLOYMENT: NOT PERFORMED

GATE: PHASE C REVIEW PENDING
```
