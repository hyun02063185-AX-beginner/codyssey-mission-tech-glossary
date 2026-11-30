# B3-2 v0.6 웹 구현·QA

- 브랜치 `feature/b32-learning-hub-v06`. v0.5 기준 `ce5d4eb261dde736116f4951f75eec2fac383615`. 웹 통합 승인 원고 `b61f55a7a82a0070e382fdfe8d370b72f03fbaab`. Phase B 체크포인트 `0389724cea8dc0ab113763aee4d9eb44567b4e49`. C1 검증 대상은 해당 체크포인트 위의 작업 트리다. [v0.6 인수인계](../../content/mission-stories/main-m06/handover-v0.6.md) · [B-0 검토](codex-design-review.md) · [v0.5 기준 QA](../b32-learning-index-v05/README.md)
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

Codex 샌드박스에서 로컬 서버 바인딩이 `listen EPERM`으로 실패하고, 번들 Chromium headless가 없으며 설치 Chrome은 `SIGABRT`로 종료된다는 사전 분석 결과를 재사용한다. Codex는 Phase B와 C1·C2에서 Playwright 수집까지 수행했다. Claude의 C1 수정 전후 시나리오와 회귀 결과는 아래에 기록했다. C2 반영 후 브라우저 재실행과 대표 캡처는 Phase D에서 확인한다. v0.5 이전 기준 외부 실행 결과는 v0.5 20/20, v0.4 29/29, v0.3 16/16, 기존 B3-2 69/69다. `mission:ui-check`는 이번에 실행하지 않았고 기준 실패는 `all 21 card links introduce a mission`이다. [샌드박스 점검 근거](codex-preanalysis.md#4-playwright-샌드박스-재확인과-이후-qa) · [v0.5 실행 로그](../b32-learning-index-v05/README.md)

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

같은 v0.6 검토 포트에서 개발 서버와 Playwright 서버를 따로 띄우므로 각 실행을 별도로 사용한다. 발표 높이와 Lab 04 체크박스 위치 비교는 별도의 로컬 v0.5 기준 서버 주소를 `B32_V06_V05_BASE_URL`에 지정하면 실행한다. 예를 들어 v0.5 서버를 `npm run dev:b32-v05 -- --port 4176 --strictPort`로 띄운 뒤 `B32_V06_V05_BASE_URL=http://127.0.0.1:4176`을 v0.6 테스트 환경에 추가한다. 브라우저 명세는 검토 서버 이외의 요청을 차단하고 외부 요청 건수 0을 단언한다.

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

## 교차 검토 1회차 처리

Claude의 수정 전 검토에서 허브 시각화 우선, Main 공식 목표 5개, Side 이야기 연결이 모두 통과했다. v0.6 Playwright는 **20 통과 · 7 실패 · 1 스킵**이었다. 이전 판 회귀는 v0.5 19 통과와 캡처 전용 1 스킵, v0.4 29/29, v0.3 16/16, 기존 B3-2 69/69였다. 아래는 그 결과에 대한 수정 기록이다. [Claude 교차 검토](claude-review-1.md) · [수정 전 브라우저 실행 로그](playwright-logs/run1-v06.log)

| 항목 | C1 처리 | 재확인 근거 |
| --- | --- | --- |
| F1 · 연속 축 토글 | 토글·탭·전체 보기가 렌더 때의 선택값 대신 HashRouter의 최신 주소에서 현재 탭·축을 읽는다. 직전 클릭의 렌더를 기다리지 않아도 그 변경을 이어받는다. | 키보드·포인터 혼용에 더해 두 축을 한 이벤트 루프에서 누르는 회귀 단언을 추가했다. |
| F2 · 전체 경로 용어 복귀 | 로그에 S4-6 주소가 이미 기록됐지만 링크는 이전 M11 DOM에서 조회됐다. S4-6의 `data-screen`을 기다린 후 해당 화면의 용어 접힘을 열고, 정확한 `http-status-code` 링크를 선택한다. | SSR과 Playwright 명세에서 `b32-story`에 `scene=4&screen=6&ret=M11`이 실리는지 검증한다. 브라우저 명세는 용어에서 S4-6을 거쳐 M11까지 복귀한다. |
| F3 · I13 `done` 이름 | `done` 글자만 명시적으로 선택 상자의 접근 가능한 이름으로 연결했다. 포함을 해제해도 선택 상자는 비활성 상태로 남는다. | 11행 브라우저 명세가 값 변경과 포함 해제 시 비활성을 각각 확인한다. |
| F4–F7 · Lab 04 모바일 넘침 | Practice 머리의 링크 목록을 최소 폭 0의 열로 제한했다. 링크를 줄바꿈 가능한 블록으로 두어 `capture_output`도 필요한 곳에서 끊긴다. | 360·390px × Dark·Light 명세에서 긴 원본 링크와 보충 구획을 연 뒤 문서 폭을 확인한다. |
| R1 · 허브 연결 설명 | 가로 설명은 중간 노드 행 위쪽, 사용자 명령은 위 간격의 별도 행, 검증된 초안 설명은 아래 화살표 오른쪽에 둔다. | 1000·1280·1440px에서 네 설명 상자와 노드 상자의 교차 여부를 단언한다. |
| R2 · 작은 구조도 | Git·Python·외부 AI를 12px로 표시한다. 사용자와 초안은 색 점으로 표시하고 스크린 리더용 설명을 연결했다. 높이는 54px다. | Playwright 명세에서 기술명 글자 크기 12px와 높이 56px 이하를 확인한다. |
| R3 · 근거 배지 | Main·Side의 원본 근거는 종류별 한 줄로 요약한다. 원본 ID별 전체 배지는 `근거 자세히`에서 펼치고, 단계 자체 근거는 펼치지 않아도 보인다. | M03 요약과 접힌 상세, 전체 경로 S4-6의 기존 배지 구조를 SSR로 확인했다. |
| R4 · 인덱스 제목 대비 | `이 화면과 이어진 학습`에 `--presentation-ink`를 적용했다. | Dark·Light 명세에서 제목 색이 같은 인덱스의 본문 글자색과 일치하는지 확인한다. |
| R5 · 도입·정리 | 구획 제목과 표시 라벨이 같으면 한 번 표시한다. | 도입·정리 버튼의 접근성 이름에 같은 제목이 반복되지 않는지 단언한다. |
| R6 · 제목 초점 링 | 허브·슬라이드·해설 제목의 외곽선은 `:focus-visible`에서만 표시한다. | P 패널을 포인터로 열 때와 키보드로 열 때의 제목 초점·외곽선을 별도로 확인한다. |
| R7 · 복귀 문구 | v0.6의 슬라이드·Lab 복귀 링크를 `← M11 화면으로 돌아가기` 형식으로 통일했다. Side 마지막 화면의 중복 복귀 링크도 같은 표현을 쓴다. | Main·Side·전체·Lab 왕복 명세의 링크 이름을 갱신했다. |
| R8 · 모바일 화살촉 | 360px에서 양방향 선의 두 화살촉을 6px로 줄이고 가로 간격을 최소 24px로 잡았다. 3×3 배치는 유지한다. | 360px에서 SVG 마커 크기와 양방향 경로 길이를 단언한다. |
| R9 · I13 제목 | 저장소 제목은 `가상 메모 저장소 (초기 상태)`와 `가상 메모 저장소 (요청 후)` 사이에서 전환된다. 별도 라이브 영역은 요청 결과만 알린다. | 첫 렌더를 SSR로 확인했고, 브라우저 명세에서 초기·요청 후 제목을 비교한다. |
| 확인 · Lab 04 관찰 목록 | 390px 분기로 정적 렌더했을 때 v0.5와 v0.6의 체크박스 목록 마크업이 일치했다. 두 판이 같은 Lab 본문과 들여쓰기 CSS를 사용하는 것도 확인했다. 기존 들여쓰기 스타일을 유지했다. | 픽셀 위치 대조는 `B32_V06_V05_BASE_URL`로 두 판을 띄우는 브라우저 명세에 추가했다. 브라우저 실측은 대기 중이다. |

### C1 샌드박스 재검증

| 명령 | 결과 |
| --- | --- |
| `node_modules/.bin/tsc -b` | 통과. |
| `node_modules/.bin/vitest run --mode b32-v06 src/b32Story/questsV06.test.tsx --no-cache` | v0.6 **48/48 통과**, Lab 04 체크박스 마크업 대조 포함. |
| `node_modules/.bin/vitest run --no-cache --maxWorkers=4` | **628/633 통과**, 48/49 파일. 기준과 같은 `scripts/glossary_visual_contract.test.mjs` 5건 외 실패 0건. |
| `npm_config_offline=true npm run build` | 공개 빌드와 B2-1 빌드 검사 통과. |
| `node_modules/.bin/vite build --mode <판> --outDir <임시 경로>` | `b32-v06`, `b32-v05`, `b32-v04`, `b32-review` 모두 통과. 네 검토 빌드와 공개 산출물을 대조했다. v0.6 원고·허브 CSS·인덱스 키·I13 표시 문자열은 v0.6에서만 검출됐다. |
| `B32_V06=1 node_modules/.bin/playwright test playwright/b32-learning-hub-v06.spec.ts --list` | **30개 수집**. 기존 판도 v0.5 20개, v0.4 29개, v0.3 16개, 기존 B3-2 69개 수집. |

Codex는 C1 반영 후 Playwright 수집까지 실행했다. `data:build`로 수정된 추적 파일은 없다. 실제 AI API 호출은 0회다.

## 교차 검토 2회차 처리

기준 체크포인트 `9222f80005dae219fb6bb3ed86e2002bf1a012ac`. Claude의 C1 검증에서 v0.6 Playwright **30/30**이 통과했다. v0.5 기준 서버에서 발표 높이와 Lab 04 체크박스 들여쓰기 비교도 통과했다. [2회차 검토](claude-review-2.md) · [v0.6 로그](playwright-logs/run2-v06.log) · [기준 서버 비교](playwright-logs/run2-v06-baseline.log)

| 항목 | 처리 |
| --- | --- |
| R10 · 프로그램 초점 외곽선 | v0.6 허브·슬라이드·해설의 `tabindex="-1"` 제목에서 외곽선만 제거했다. 제목 초점 이동과 버튼·링크·노드·탭의 초점 표시는 유지했다. |
| R11 · 360px 구조도 줄바꿈 | 허브 노드 이름과 역할에 `word-break: keep-all`과 넘침 시 `overflow-wrap: anywhere`를 적용했다. 360px 이하에서는 각각 18px·12px다. 3×3 열·간격은 그대로다. 작은 구조도는 짧은 기술명과 모바일 축 칩을 사용하고, I13은 코드와 JSON 줄바꿈이 필요하므로 기존 규칙을 유지했다. |

**샌드박스 재검증** `tsc -b` 통과, v0.6 Vitest **48/48**, 전체 Vitest **628/633**(기준 용어사전 실패 5건), `vite build --mode b32-v06` 통과, Playwright `--list` **30개 수집**. 직접 진입의 제목·노드·탭 초점과 360px 노드의 낱말 단위 줄바꿈을 브라우저 명세에 반영했다. C2 반영 후 실제 브라우저·캡처는 Phase D 범위다. 실제 AI API 호출은 0회다.

## 원고 문의

웹 통합을 막는 원고 문제는 없다. SQ03-4의 `다음 ID` 뒤 `초기화` 문단은 정수 필드에 붙이지 않고 원고의 안내 문구로 보존했다. I13 초기 메모와 다음 ID는 원고 데이터에서 읽는다.

## 최종 QA (Claude · 샌드박스 밖 · 2026-11-30)

검증 대상: C2 반영 작업 트리(체크포인트 `9222f80` + R10·R11). 이 결과를 담은 Claude 커밋이 최종 검증 SHA입니다. 브라우저는 이 PC에 번들 Playwright 브라우저가 없어 설치된 Chrome 157(`PLAYWRIGHT_CHANNEL=chrome`)을 썼습니다. 로그의 로컬 경로는 `<worktree>`로 가렸습니다.

| 검증 | 명령 | 결과 |
| --- | --- | --- |
| v0.6 Playwright | `B32_V06=1 PLAYWRIGHT_PORT=4177 PLAYWRIGHT_CHANNEL=chrome B32_V06_V05_BASE_URL=http://127.0.0.1:4176 B32_V06_QA_OUTPUT=reports/b32-learning-hub-v06/screens npx playwright test playwright/b32-learning-hub-v06.spec.ts` (4176에 `b32-v05` 서버) | **30/30** ([final-v06.log](playwright-logs/final-v06.log)). 이력: 1차 20 통과·7 실패·1 스킵([run1](playwright-logs/run1-v06.log)) → C1 후 30/30([run2](playwright-logs/run2-v06.log), [기준 비교](playwright-logs/run2-v06-baseline.log)) → C2 후 30/30 |
| v0.5 회귀 | `B32_V05=1 PLAYWRIGHT_PORT=4176 B32_V05_QA_OUTPUT=<tmp> npx playwright test playwright/b32-learning-index-v05.spec.ts` | **20/20** ([log](playwright-logs/final-v05-regression.log)) — 기준과 같음 |
| v0.4 회귀 | `B32_V04=1 PLAYWRIGHT_PORT=4175 …b32-integrated-v04.spec.ts` | **29/29** ([log](playwright-logs/final-v04-regression.log)) |
| v0.3 회귀 | `B32_REVIEW=1 PLAYWRIGHT_PORT=4174 …b32-learning-cycle.spec.ts` | **16/16** ([log](playwright-logs/final-v03-regression.log)) |
| 기존 B3-2 회귀 | `…b32-story-web.spec.ts b32-lesson-v02.spec.ts b32-flow-preview.spec.ts` | **69/69** ([log](playwright-logs/final-legacy-regression.log)). 실행 중 다시 쓰인 추적 캡처 `reports/b32-story-web/*.png` 72개는 원래대로 되돌림 |
| 미션 공통 UI 검사 | `npm run mission:ui-check` (4200 공개 모드 서버) | 실패 `all 21 card links introduce a mission` — **기준의 기존 실패와 같음**([log](playwright-logs/mission-ui-check.log)). 다시 쓰인 `reports/mission-ui-standard/app-results.json`은 되돌림 |
| TypeScript | `npx tsc -b` | 통과 |
| 공개 빌드 | `npm run build` | 통과 |
| 검토 빌드 | `npx vite build --mode b32-v06\|b32-v05\|b32-v04\|b32-review --outDir <tmp>` | 네 판 모두 통과. v0.6 표지 문자열(`README 한 줄의 여행`·`b32-v06-learning-index`·`method_not_allowed`)은 `b32-v06` 산출물에만 있고 공개·v0.5·v0.4·v0.3 산출물에는 0건 |
| Vitest | `npx vitest run --maxWorkers=4` · `--mode b32-v06 src/b32Story/questsV06.test.tsx` | 전체 **628/633** — 실패 5 = 기준과 같은 `scripts/glossary_visual_contract.test.mjs`(B6-1·Browser Rendering·Fast Batch B 2·Fast Batch C). v0.6 **48/48**. **신규 실패 0** |
| 보존 | `git diff ce5d4eb -- storyboard-v0.5/v0.4 · lab-guide-v0.3-r1 · lab-story-mapping · assets · _tools · content/terms · data · src/missionUI` | 변경 0 |
| 변경 범위 | `git diff --stat ce5d4eb -- . ':!content/mission-stories/main-m06' ':!src/b32Story' ':!playwright/b32-*' ':!reports/b32-learning-hub-v06'` | `package.json`(dev:b32-v06) · `playwright.config.ts`(B32_V06·4177) · `src/App.tsx`(v0.6 지연 로딩) · `vite.config.ts`(v0.6 원고 검증) 4파일뿐 |
| 다른 브랜치·PR | `git rev-parse` · `gh pr view 53` | v0.5 `ce5d4eb`, 원격 v0.4 `ea31d98`·v0.3 `1ff0cf3`·v0.2 `cbac253` 그대로. PR #53 OPEN · head `cbac253` · 마지막 갱신 2026-11-25(이번 작업 전) |
| 비밀값 | 기존 `secret-check.cjs` 규칙 + 키·이메일·로컬 절대 경로 패턴, 변경·신규 텍스트 48개 | 발견 0 (로그 경로는 가림) |
| 실제 AI API 호출 | — | **0회**. Playwright·캡처는 외부 요청을 차단하고 0건 확인. I13은 브라우저 메모리만 사용 |

**화면 확인 (Claude가 직접 봄)** 허브 1280×720 Dark/Light(구조도가 첫 화면 안, 연결 설명 겹침 없음, Git–AI 선 없음), 허브 전체 길이(Main·Side·Practice 탭, 축 선택 Python·Git 강조), 360·390 Dark/Light 허브(3×3 유지, 낱말 단위 줄바꿈, 양방향 화살촉 구별), M01·M03·M08(작은 구조도 12px, 근거 요약), SQ01-5(복귀 띠·마지막 화면 링크), SQ03-4(I13), 전체 경로 S4-6(작은 구조도 + 6칸 띠), 1440×900 인덱스+P 동시, Lab 04 390px. 나머지 폭·화면은 Playwright 단언(넘침·초점·높이·위치)으로 확인했고 모든 화면을 눈으로 본 것은 아닙니다. [대표 캡처](screens/) · [검토 캡처](screens/claude-review-1/)

**교육적 교차 검토 결론** 첫 화면이 승인된 시각화 중심 구조임 · Main만으로 공식 목표 5개 설명 가능 · Side 5편이 궁금증 → 미션 연결의 이야기로 이어짐 — 모두 PASS([검토 1](claude-review-1.md), [검토 2](claude-review-2.md)).

**미검증** 실제 강의실 프로젝터·실물 휴대전화, 화면 읽기 프로그램의 실제 낭독, 강의 시간, 공개 Pages(배포하지 않음), GPT 독립 콘텐츠 검토와 Owner 원고 승인(최종 게이트에서 Owner 판단), 코디세이 공급자의 temperature·max_tokens·finish_reason·요금 계산, 코디세이 API의 내부 프레임워크·REST 제약 충족.

## 최종 보고 항목

```
PROJECT: B3-2 v0.6

CLAUDE MODEL: Claude Opus 5.5 · high (Claude Code, 총괄·콘텐츠·교육 검토·브라우저 QA·로컬 커밋)
CODEX MODEL: GPT-6.2-Sol · high (Codex CLI 0.172.0, workspace-write · approval on-request, 화면에서 확인)
HERDR COLLABORATION: Claude가 Herdr pane w1:p2에 Codex(codex-v06)를 띄워 사전 분석 → B-0 검토 → B 구현 → C1·C2 수정을 직접 전달. 매 전달 후 실제 pane 화면에서 작업 시작을 확인

BRANCH: feature/b32-learning-hub-v06
BASE SHA: ce5d4eb261dde736116f4951f75eec2fac383615
HEAD: 이 보고를 담은 최종 로컬 커밋 (git log -1 feature/b32-learning-hub-v06)
WORKTREE: ~/codyssey-mission-tech-glossary-b32-v06

LEARNING HUB: 완료 — 제목 → 3×3 구조도(사용자 Green ↓ Python Blue ↓ 검증된 초안, Git Amber ⇄ Python ⇄ 외부 AI Purple, Git–AI 선 없음, 회색 선) → 경로 탭 → 목록·시작 → 공식 목표·추가 설명. Dark/Light. b32-v06에서만 v0.5 인트로 대체(Owner 승인 예외)
GIT / PYTHON / AI AXIS: 완료 — 구조도 노드가 토글 버튼(aria-pressed), 상세 화면마다 작은 구조도로 현재 축(복수) 강조
AXIS FILTER: 완료 — 복수 선택·해제·전체 보기, 강조만 하고 숨기지 않음(opacity 미사용), URL replace
LEARNING PATH SWITCH: 완료 — Main 15 · Side 5 · Practice 9 탭(WAI-ARIA tabs) + 전체 33화면 링크

MAIN QUEST SCREENS: 15 (M01–M15, 순서 도입 → ③ → ④ → ② → ① → ⑤ → 정리)
OFFICIAL LEARNING GOALS: 5/5
SIDE QUEST STORIES: 5/5 (각 5화면: 궁금증 → 관찰 → 기술 → 원리 → 미션 연결)
PRACTICE LABS: 9/9 (Lab 원고 변경 없음, v0.6 Practice 머리 추가)
EXISTING SCREENS: 33/33 (원고 변경 0, 모두 v0.6 단계의 원본으로 참조)
EXISTING INTERACTIVE CONTENT: 12/12 (I1–I12 같은 컴포넌트 재사용)
ORIGINAL FULL LEARNING PATH: 완료 — 기존 ?scene=&screen= 주소 33개 그대로
REST CONTENT AND SIMULATION: 완료 — SQ03 5화면(클라이언트/서버, REST ≠ 프로토콜, REST ≠ CRUD, Express·FastAPI·Uvicorn 비교, 사실·추정 구분) + I13 REST CRUD(GET·POST·PUT·PATCH·DELETE, 200·201·204·400·404·405, 초기화, 네트워크 0)

LEARNING INDEX: 완료 — 경로별 구획(Main 목표 7 · Side 퀘스트 5 · 전체 Scene 6), 현재 축, 이어진 학습, 허브·전체 경로 링크. PC 고정 열 · 1240–1439 레일 · 모바일 drawer 유지
CURRENT POSITION: 완료 — "Main Quest · 목표 ③ · M03 · 3 / 15" 등, 완료율 표시 없음
CROSS-PATH RETURN: 완료 — Main→Side→Main, Main→Lab→Main, Side→Lab→Side(→Main), 단계→원본→단계, 스토리·Lab↔용어사전 (ret 한 단계 + Lab from/ret)
URL COMPATIBILITY: 완료 — 기존 33개 주소·Lab from=S4-6·b32-story·b32-lab 형식 수용, 새 고정 ID M01–M15·SQnn-k·Lab NN, 잘못된 주소 복구
P PANEL: 완료 — 연결 해설 + 원본 해설(원본별 접힘), 초점·Esc·화면 안 상태 보존
PRESENTER MODE: 완료 — 1280×720 상단 높이 v0.5 이하(기준 서버 비교 통과), Dark/Light 발표 테마

CROSS REVIEW: 완료 — 교육 중점 3개 PASS, 1회차 R1–R9·F1–F7, 2회차 R10–R11 모두 해결
REVISION CYCLES: 2 / 최대 2
BUILD: PASS — tsc -b, 공개 빌드, b32-v06·b32-v05·b32-v04·b32-review
UNIT TEST: 628/633 (실패 5 = 기존 glossary_visual_contract), v0.6 48/48
V0.6 PLAYWRIGHT: 30/30
V0.5 REGRESSION: 20/20
V0.4 REGRESSION: 29/29
V0.3 REGRESSION: 16/16
LEGACY REGRESSION: 69/69
DESKTOP QA: PASS — 1000·1280·1440 × Dark·Light (Playwright 넘침·레이아웃 단언 + Claude 직접 화면 확인)
MOBILE QA: PASS — 360·390 × Dark·Light (Playwright + Claude 직접 확인). 실물 기기 미검증
NEW REGRESSIONS: 0
SECRET CHECK: PASS (발견 0)
ACTUAL AI API CALLS: 0

OTHER MISSIONS UNCHANGED: YES (변경 범위 4개 공용 설정 파일은 b32-v06 등록만)
EXISTING VERSIONS PRESERVED: YES (공개·b32-review·b32-v04·b32-v05 동작·산출물 유지, 회귀 전부 통과)
PR #53 PRESERVED: YES (head cbac253, 2026-11-25 이후 변경 없음)

CHECKPOINT COMMITS: 0f4bd3a (Phase A) · b61f55a (B-0 협의) · 0389724 (Phase B) · 9222f80 (C1) · 최종 커밋 (C2 + Phase D)
RESUME DOCUMENT: reports/b32-learning-hub-v06/RESUME.md (완료 상태)
KNOWN ISSUES: 기존 Vitest 실패 5건 · 기존 mission:ui-check 실패 · Lab 04 390px 관찰 목록 들여쓰기는 v0.5와 같은 기존 모양 · 지시서 §09/§12 경미한 차이를 S2-4·S3-2 Main 원본, S3-5 Lab02로 해석(설계 §7) · express·IPC·파이프·운영체제 용어사전 항목 없음(링크 안 함) · B3-2 개념지도 미구현 · 실물 기기·프로젝터·화면 읽기·공개 Pages 미검증 · GPT 독립 콘텐츠 검토와 Owner 원고 승인은 최종 게이트 대상
FINAL REPORT: reports/b32-learning-hub-v06/README.md

LOCAL RUN COMMAND: npm run dev:b32-v06
LOCAL REVIEW URL: http://localhost:4177/#/missions/main-M06/story
OWNER PUSH COMMAND: git -C ~/codyssey-mission-tech-glossary-b32-v06 push origin feature/b32-learning-hub-v06

LOCAL COMMIT: COMPLETE
PUSH: PENDING OWNER
MAIN MERGE: NOT PERFORMED
DEPLOYMENT: NOT PERFORMED

GATE: READY_FOR_OWNER_PUSH_AND_REVIEW
```
