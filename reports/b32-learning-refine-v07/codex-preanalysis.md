# B3-2 v0.7 사전 분석

2026-11-30 · Phase A 진행 중 · `feature/b32-learning-refine-v07` · 기준 `f75fd6ae8fc781f0894d5f35e7147d5d04602d0e`. 이 SHA는 v0.6 최종 QA 보고를 담은 커밋이다. 아래 `파일:줄`은 이 기준의 저장소 루트 기준이다.

작업 유형은 설계·구현 영향 분석과 QA 기준선 확인이다. Claude가 Phase A 원고·설계와 로컬 커밋을 담당하고, Codex의 웹 통합은 B-0 협의 이후 범위다. 분석은 B3-2 검토 UI와 버전별 진입점에 한정했다. 대면 강의를 전제로 스토리는 동작 흐름, 개념지도는 관계, 용어사전은 확장, Lab/학습가이드는 실행과 관찰을 맡는다. 공개 route, canonical, 관계, taxonomy, 기존 knowledge map은 Owner Gate 범위다. [실행 지침](../../AGENTS.md) · [거버넌스](../../docs/knowledge-encyclopedia/06-agent-governance-model.md) · [학습 운영](../../docs/mission-guides/learning-operation-policy.md) · [제작 절차](../../docs/mission-guides/workflow.md) · [v0.7 지시서](owner-instruction.md) · [v0.6 RESUME](../b32-learning-hub-v06/RESUME.md) · [v0.6 QA](../b32-learning-hub-v06/README.md) · [v0.6 인수인계](../../content/mission-stories/main-m06/handover-v0.6.md)

## 1. v0.6 중첩 지점 전수 목록

### 렌더링 경계

| 위치 | 확인한 동작 |
| --- | --- |
| `src/b32Story/parseQuestsV06.ts:192–219,231–232` · `src/b32Story/questsV06.ts:1–9` | `원본`으로 v0.5 화면을 해석하고 `자료` 토큰 순서대로 원본의 `figure/table/result/practice` 또는 `self/goals`를 단계 모델에 연결한다. `원본`에만 적힌 화면은 본문의 도식 마운트로 집계하지 않았다. `이해 확인` 원본 참조는 파서 `220–225`에서 문항 데이터로 해석된다. |
| `src/b32Story/B32StoryV06.tsx:21–34,57–79,208–245` · `src/b32Story/B32Story.tsx:216–252` | Main/Side의 외부 덱은 한 개다. 각 `QuestBody`가 모든 `자료`를 별도 section으로 삽입한다. 원본 블록마다 원본 ID·제목·원본 화면 링크를 붙인다. 실제로 마운트되는 것은 원본 블록이며, 원본 화면 전체를 넣는 컴포넌트 호출은 없다. `S2-3:figure`와 `S2-3:result`가 같은 단계에 있으면 같은 원본 머리가 두 번 생긴다. |
| `src/b32Story/B32IntegratedStory.tsx:51–81` · `src/b32Story/B32StoryV05.tsx:20–25` | `originalFigure`가 정적 SVG 또는 원래의 대화형 도식 전체를 그린다. 원고의 `figure.state`는 초기 상태로 전달된다. 모드 선택과 하위 단계가 포함된 도식은 이 경계에서 축약 없이 들어온다. 표·결과·함께 실습은 각각 Markdown 표·읽기용 코드·명령/설명과 복사 버튼으로 들어온다. |
| `src/b32Story/B32Diagram.tsx:19–31` · `src/b32Story/B32IntegratedDiagram.tsx:13–17,23–37` | `Diagram`의 `options`는 탭처럼 보이는 `role=group` + `aria-pressed` 버튼이며 `initial`은 `useState`의 시작값이다. `Steps`가 별도 이전·다음 및 자체 `n / 전체`를 그리는 실제 하위 덱이다. 해당 호출은 §4의 I3, I6과 I10에 모두 명시했다. |
| `src/b32Story/B32StoryV06.tsx:82–109,138–154,185–201` · `src/b32Story/B32IntegratedStory.tsx:27–36` | 본문 머리의 근거 상세, P 패널의 새 해설 + 자료를 사용한 원본별 해설 접힘, 복습의 원본/이어 보기/동일 원본 경로 접힘, 인덱스의 관련 경로 링크가 중복 밀도를 높인다. P 안에는 원본 해설 Markdown와 공통 참고 문구가 들어가며 원본 UI는 링크로 연결된다. 마지막 Side의 다음 탐구는 외부 경로 이동이다. |
| `src/b32Story/B32StoryV06.tsx:36–39,239–245` · `src/b32Story/B32IntegratedStory.tsx:73–99` | `full`은 v0.5 33장을 하나의 `IntegratedStoryView`로 표시한다. Main/Side에서 `원본 화면 보기`를 누르면 URL이 바뀌고 이 분기로 이동한다. 원본의 자체 모드와 `Steps`는 전체 경로에서도 해당 슬라이드 안에 그대로 표시된다. |
| `src/b32Story/B32HubV06.tsx:105–176` · `src/b32Story/B32StoryV06.tsx:249–263` | 실제 WAI-ARIA `tablist`는 허브의 Main·Side·Practice에 있다. 허브는 슬라이드 분기와 별개다. Side 목록의 화면 목록 접힘과 허브의 F1 그림 접힘도 허브에 속한다. |
| `src/b32Story/B32LabV06.tsx:14–55` · `src/b32Story/B32Lab.tsx:136–201` · `src/b32Story/B32LabFigures.tsx:8–169` | Lab은 독립 페이지다. v0.6 머리는 원본 링크와 P04 보충을 추가한다. 기존 Lab 결과 안에는 02 정적 원본 그림+출력 통로, 03 Git 전후, 04 subprocess+출력 통로, 05·06 문맥/요청, 07 요청/응답, 08 초안 비교+요청/응답, 09 출력 통로가 있다. 이를 Main/Side 본문 중첩으로 세지 않았다. v0.7 Practice를 선별할 때는 Lab의 이 내부 조작도 함께 확인한다. |

### Main·Side에 삽입되는 실제 블록 40단계

아래 왼쪽 줄 번호는 모두 `content/mission-stories/main-m06/quests-v0.6.md`의 `자료` 선언이다. `S…/블록`은 원본 삽입, `I…/상태`는 해당 원본 도식의 초기 상태, **하위 덱**은 자체 이전·다음이 있는 경우다. I1–I13의 렌더러 파일과 세부 제어는 §4에 있다.

| 단계 · 원고 줄 | 본문 순서 |
| --- | --- |
| M01 · 116 | S1-4/I10 `overview` **하위 덱** → S1-1/F2 SVG → 공식 목표 |
| M02 · 140 | S2-3/I2 `before` → S2-3/결과 → S2-5/표 |
| M03 · 164 | S3-4/결과 → S3-5/I5 `git-cases` → S3-6/I6 `collect` **하위 덱** |
| M04 · 188 | S3-7/I6 `prepare` **하위 덱**(통과 상태) → S3-7/결과 |
| M05 · 212 | S4-3/I8 `commit` → S5-1/결과 |
| M06 · 236 | S4-4/I7 `body` → S4-4/결과 |
| M07 · 258 | S4-5/I7 `params` → S4-5/결과 |
| M08 · 280 | S4-5a/I11 `sentence` → S4-5a/표 |
| M09 · 302 | S4-5b/I12 `stream` → S4-5b/표 |
| M10 · 324 | S4-1/F7 SVG → S4-2/I7 `key` |
| M11 · 348 | S4-6/I5 `http` → S4-6/결과 |
| M12 · 370 | S4-7/I7 `response` → S4-7/결과 |
| M13 · 392 | S5-1/F8 SVG → S5-2/표 |
| M14 · 414 | S5-3/I9 `commit` → S5-5/F1 SVG |
| M15 · 438 | S6-2/I10 `pipeline` **하위 덱** → S6-2/표 → 공식 목표 |
| SQ01-1 · 470 | S2-3/결과 |
| SQ01-2 · 492 | S2-3/I2 `before` → S2-3/실습 |
| SQ01-3 · 512 | S2-1/I1 `edit` |
| SQ01-4 · 532 | S2-4/F3 SVG |
| SQ01-5 · 554 | S2-5/표 → S1-2/표 |
| SQ02-1 · 582 | S3-4/결과 |
| SQ02-2 · 602 | S3-4/I4 `compare` → S3-4/실습 |
| SQ02-3 · 622 | S3-1/결과 → S3-2/I3 `launch` **하위 덱** |
| SQ02-4 · 644 | S3-3/I3 `pipe` **하위 덱** → S3-5/I5 `git-cases` |
| SQ02-5 · 666 | S5-4/I5 `program` → S5-4/실습 |
| SQ03-1 · 694 | S4-1/F7 SVG → 자체 표(`696`) |
| SQ03-2 · 727 | 자체 코드 예시(`729`) → S4-2/I7 `key` |
| SQ03-3 · 774 | 자체 표(`776`) |
| SQ03-4 · 815 | 자체 I13 `crud`(`817`) |
| SQ03-5 · 876 | 자체 코드 비교(`878`, 세 블록) |
| SQ04-1 · 958 | S4-7/결과 |
| SQ04-2 · 978 | S4-7/I7 `response` |
| SQ04-3 · 998 | 자체 표(`1000`) |
| SQ04-4 · 1037 | S4-5a/I11 `sentence` → S4-5b/I12 `stream` |
| SQ04-5 · 1059 | 자체 표(`1061`) |
| SQ05-1 · 1105 | S6-2/I10 `pipeline` **하위 덱** |
| SQ05-2 · 1125 | 자체 표(`1127`) |
| SQ05-3 · 1160 | S6-3/표 |
| SQ05-4 · 1180 | 자체 표(`1182`) |
| SQ05-5 · 1215 | 자체 표(`1217`) → S6-2/표 |

Main·Side에서 대화형 도식 마운트는 원본 도식 27회와 자체 I13 1회다. `Steps`가 있는 단계는 M01·M03·M04·M15·SQ02-3·SQ02-4·SQ05-1이다. 같은 원본 도식이 두 곳 이상에서 반복되는 경우는 S2-3(M02/SQ01-2), S3-5(M03/SQ02-4), S4-5a(M08/SQ04-4), S4-5b(M09/SQ04-4), S4-1(M10/SQ03-1), S4-2(M10/SQ03-2), S4-7(M12/SQ04-2), S6-2(M15/SQ05-1)이다. 반복되는 표·결과는 S2-3 결과(M02/SQ01-1), S2-5 표(M02/SQ01-5), S3-4 결과(M03/SQ02-1), S4-7 결과(M12/SQ04-1), S6-2 표(M15/SQ05-5)다.

### 전체 경로의 대화형 도식 21화면

아래 줄은 모두 `content/mission-stories/main-m06/storyboard-v0.5.md`의 `도식` 선언이다. 나머지 12화면은 SVG·표·실습 유형이다. I13은 v0.6 SQ03-4 소유다.

| Scene | 화면 · 원고 줄 · 도식 |
| --- | --- |
| 1 | S1-4 `141` I10 `overview` **하위 덱** |
| 2 | S2-1 `165` I1 `edit`, S2-3 `230` I2 `before` |
| 3 | S3-2 `389` I3 `launch` **하위 덱**, S3-3 `411` I3 `pipe` **하위 덱**, S3-4 `435` I4 `compare`, S3-5 `487` I5 `git-cases`, S3-6 `538` I6 `collect` **하위 덱**, S3-7 `560` I6 `prepare` **하위 덱** |
| 4 | S4-2 `651` I7 `key`, S4-3 `675` I8 `commit`, S4-4 `699` I7 `body`, S4-5 `739` I7 `params`, S4-5a `771` I11 `sentence`, S4-5b `814` I12 `stream`, S4-6 `858` I5 `http`, S4-7 `892` I7 `response` |
| 5 | S5-3 `1013` I9 `commit`, S5-4 `1037` I5 `program` |
| 6 | S6-1 `1112` I10 `roles`, S6-2 `1136` I10 `pipeline` **하위 덱** |

## 2. 기술 축이 실제 경로를 바꾸지 않는 원인

1. **원고/데이터**. v0.6의 `기술 축`은 단계·Lab·원본의 복수 태그다. `parseQuestsV06.ts:192–232,235–277`은 고정 Main 단계·목표 순서, Side 5×5, Practice 9개와 원본/I1–I12 전량 재사용을 강제한다. 관점별 질문·경로 순서를 입력할 계약이 없다. `questsV06.ts:7–21`도 Main은 고정 목표별 그룹, Side는 단계 축의 합집합, `matchedAxis`는 처음 일치한 태그만 제공한다. (`src/b32Story/`)
2. **허브**. `src/b32Story/B32HubV06.tsx:16–20,40–46,65–73,92–109,114–167`에서 축 토글은 허브 URL의 `axis`를 `replace`하고 관련 개수·`data-tone`·`data-related`·관련 배지에만 반영된다. Main 질문과 소개는 공통 원고를 읽고, 세 탭의 목록은 원래 배열 전체를 순회한다. 시작은 각각 첫 Main·첫 Side·첫 Lab으로 고정된다. 단계·Lab 링크 모두 축을 넘기지 않는다.
3. **주소**. `src/b32Story/routeV06.ts:10–15,21–45,47–97,99–152`에서 `axes`는 `HubLocation`에만 있다. 슬라이드의 정규 키는 `path/step` 또는 `scene/screen`, 보조 키는 `ret/from-lab`이다. 축을 슬라이드 URL에 수동으로 붙여도 허용 키가 아니므로 복구 안내와 함께 정규 주소에서 제거된다. Lab·용어 복귀 역시 출발 ID와 선택적 `ret`만 실으며 허브 URL은 기본 관점으로 복귀한다.
4. **이동/인덱스**. `src/b32Story/B32StoryV06.tsx:36–39,113–124,138–176,185–205,208–235`는 Main 전부, 현재 Side의 고정 단계, v0.5 33장 중 하나를 택한다. 이전·다음/단계 선택/표시 분모는 그 배열, Main 인덱스는 전체 Main 그룹, Side 인덱스·다음 탐구는 전역 `sideGroups`다. `SlidePosition`의 축은 현재 단계나 원본에 붙은 태그다. `src/b32Story/B32Lab.tsx:69–100,136–144,197–200`의 Lab 목차와 이전·다음도 고정 `labs`를 따른다.

**v0.7 제안.** 공통 학습 단위는 질문·메시지·목표·핵심 시각화·현재 동작 위치·관련 자료를 ID별로 한 번 정의한다. 관점 데이터는 `all | git | python | ai` 각각의 학습 질문, 순서가 있는 Main 단위, 관련 Side/Lab, 필요한 맥락을 참조한다. 선택 관점과 현재 동작의 노드/방향은 별도 필드로 유지한다. `view + path/quest + step`에서 하나의 경로 모델을 해석하고 같은 모델로 허브 목록·첫 화면·전후 이동·인덱스·분모를 계산한다. 단위가 어느 관점에 속하는지 검사하고 유효한 복귀 위치에도 관점을 보존한다. 전체 경로에서만 공식 목표 5개 종합 충족을 확인한다. 정확한 ID와 순서는 Phase A 원고 계약으로 확정한다.

## 3. v0.7 검토 모드의 최소 진입점

| 접점 | Phase B에 필요한 최소 변경 |
| --- | --- |
| `src/b32Story/reviewMode.ts:2–7` | `b32V07 = import.meta.env.MODE === 'b32-v07'` 추가. v0.7이 공유 `B32Figure`, `B32LabMarkdown`, `B32LabFigures`의 통합 자산·렌더링을 쓰면 `b32IntegratedReview`에 이 모드만 더한다. 참조는 각각 `B32Figure.tsx:4–12`, `B32LabMarkdown.tsx:51`, `B32LabFigures.tsx:8–13`이다. |
| `src/App.tsx:1,55–63,67–78` · `src/main.tsx:1–2` | `b32V07` 조건 안에서만 Story·Lab v0.7 엔트리를 `lazy(import(...))`하고 v0.6 앞에 분기한다. `HashRouter`와 현재 `/missions/main-M06/story`, `/missions/main-M06/lab/:labId?`를 사용한다. 공개 Story fallback, DEV 전용 flow-preview와 타 미션 route는 기존 분기를 그대로 따른다. |
| `src/b32Story/B32LearningReturn.tsx:4–25,32–52` · `src/b32Story/B32LearningReturnV06.tsx:4–9` | 용어 복귀도 v0.7 전용 지연 분기와 정규 파서를 추가한다. `B32Lab`의 `TermLinks`는 현재 `b32-lab` 키를 고정하므로(`B32Lab.tsx:34–36`) 키를 재사용하려면 v0.7 모드에서 값 형식을 독립 검증하거나 협의된 선택형 키를 주입한다. 보조 주소는 내부 목표로 검증하고 임의 URL을 복귀 대상으로 해석하지 않는다. |
| `vite.config.ts:1–9,11–35` | `apply: 'build'`의 전용 `b32-v07` 검증 분기에서 승인 v0.7 원고·ID 참조·자산·관점별 경로를 검사한다. v0.5 원고 읽기는 실제로 참조한 자산의 검증에만 사용한다. v0.6 파서는 기존 장수와 활용률을 강제하므로 신규 원고에 그대로 적용할 수 없다. v0.7 `?raw` 원고와 CSS는 전용 lazy 그래프에서 가져온다. |
| `package.json:7–10,52–55` | 기존 스크립트와 같은 방식으로 `"dev:b32-v07": "npm run data:build && vite --mode b32-v07 --port 4178 --strictPort"` 추가. 검토 URL `http://localhost:4178/#/missions/main-M06/story`. 기본 `dev`·`build`·`test` 스크립트는 기존 계약을 유지한다. |
| `playwright.config.ts:3–13` | `B32_V07=1`을 먼저 판별해 기본 4178, `--mode b32-v07`, `reuseExistingServer: false`로 설정하고 `PLAYWRIGHT_PORT` 재정의와 `PLAYWRIGHT_CHANNEL` 처리 및 기존 우선순위를 유지한다. 명세는 신규 파일에 두고 다른 모드에서는 v0.7 명세가 실행되지 않게 기존 모드별 spec 패턴을 따른다. |

**격리와 호환 경계.** `routeV07`에서 신규 정규 주소와 v0.6의 `path/step` 및 기존 `scene/screen`, Lab `from/ret`, 용어 복귀를 명시적으로 구분한다. 신규 정규 주소 표식은 `view=all`도 구별되게 하거나 별도 신규 키를 쓴다. 동일한 옛 `SQnn-k`·`Mnn`을 새 콘텐츠에 무조건 해석하지 않고, 의미가 같은 승인된 대응만 연결한다. 제외된 퀘스트와 옛 원본은 이전 버전 검토 주소나 명시적인 보관 안내로 연결한다. 이전 버전 서버를 별도 기동하는 방식이라면 안내에 해당 버전과 실행 조건을 드러낸다. `B32StructureV06.tsx` 직접 import는 v0.6 원고를 가져오므로 v0.7에는 렌더링만 공유하거나 별도 구현을 둔다. `B32StoryV05.tsx` 전체 진입점이나 `B32LabV06` 래퍼를 자산처럼 불러오는 방식도 원고/구형 링크 결합을 확인해야 한다. Phase D에서는 공개 및 `b32-review`·`b32-v04`·`b32-v05`·`b32-v06` 산출물에 v0.7 전용 원고 문자열·CSS·인덱스 저장 키가 들어가지 않는지와 기존 route 동작을 확인한다.

## 4. 재사용할 수 있는 시각 자산과 단일 모드 노출

**허브 구조도.** `src/b32Story/B32StructureV06.tsx:8–23,27–62,64–97`의 계약은 `selected: readonly Axis[]`, `toggle?: (axis: Axis) => void`다. `toggle` 유무로 허브/축약형을 선택하며 `AxisChips`는 `selected`와 `all?`을 받는다. 허브 원고(`parseQuestsV06.ts:117–129`)의 5개 HTML 노드와 4개 SVG 연결(사용자→Python, Git↔Python, Python↔외부 AI, Python→초안)을 쓴다. `ResizeObserver`로 선을 맞추며 `b32HubV06.css:1–63,80–153,349–378`에 테마 토큰과 3×3 및 모바일 규칙이 있다. 기존 `selected`는 노드 색 강조만 가능하다. v0.7은 배치·색·SVG 측정 로직을 재사용하고 관점 선택과 동작 위치를 별도 입력으로 받는다. 한 쌍의 양방향 연결에서 활성 화살표 방향과 레이블을 별도 표현하고 Python 내부 단계도 텍스트로 구분한다. Side 자체 진행과 본 미션 관련 위치를 별도로 보인다. 정적 SVG 후보는 §1의 F1/F2/F3/F7/F8이며, `B32Figure.tsx:15–37`의 `desktop/mobile` 자산·상태 조합은 독립 재사용할 수 있다. 기존 F7은 REST와 요청의 범위를 합쳐 보여 주므로 v0.7 요청과 응답의 핵심 도식은 방향별로 정리한다.

표의 컴포넌트 경로는 `src/b32Story/` 기준이다. I1–I3·I6–I10 기본 분배는 `B32IntegratedFigures.tsx:129–137` (`id`, `initial`), v0.5/0.6의 특례는 `B32StoryV05.tsx:20–25`에 있다. 공통 `Diagram`에는 `options?`가 있지만 아래 상위 도식은 이를 고정해서 넘긴다. 따라서 `initial`만 지정하면 선택 버튼은 그대로 남는다. 고정 모드를 노출하려면 호출부에서 모드 버튼까지 제어하는 렌더링 옵션이나 내용 컴포넌트 분리가 필요하다.

| ID · 파일·props | 내부 모드·조작 | v0.7에서 한 가지 주제만 표시하는 방법 |
| --- | --- | --- |
| I1 `B32IntegratedGitFigures.tsx:8–35` `GitAreasSequence({ initial })` | `edit/add/commit/push`. 초기로 복귀하거나 다음 상태만 선택 가능. 작업 폴더·스테이징·로컬·원격 및 status 예시. | 현재 props로 고정 불가. Side Git에서 선정한 상태를 그리거나 `add` 전후 조작만 남긴다. 원격 상태 이동이 필요 없는 화면은 제외한다. |
| I2 `B32IntegratedGitFigures.tsx:38–54` `GitDiffComparison({ initial })` | `before/after/mm`. `GitAreasContents`와 status/diff/diff --cached 결과를 한 번에 표시. | `B32Diagram.tsx:35–55`의 `GitAreasContents({ state, legacy? })`는 버튼 없이 고정 가능하다. 결과의 상태 비교가 학습 질문이면 before/after 조작만 제공하고 `mm`은 원고에 필요한 경우 사용한다. |
| I3 `B32IntegratedGitFigures.tsx:56–117` `ProcessPipe({ initial })` | `launch/pipe` 각각 같은 6단계 덱, 시작 인덱스만 0/2. `Steps`에 자체 이전·다음. 최종 단계의 OS 종료 상태는 출력 파이프 경로와 분리돼 있다. | 현재 props로 단일 단계 고정 불가. 실행 요청 또는 수집/종료 상태의 해당 프레임을 꺼내고 탭·`Steps`를 제거한다. stdout/stderr와 OS의 종료 상태 표현은 유지한다. |
| I4 `B32FiguresV05.tsx:21–58` `CaptureV05({ initial, output })` | `compare/direct/capture/redirect` 버튼, `captureCases(output)`과 R11 파일/파이프 비교. 하단 비교 문구·코드 공통. 구 v0.4 `CaptureComparison({ initial })`은 `B32IntegratedGitFigures.tsx:119–135`의 3모드이며 v0.6에서는 v0.5 구현을 사용. | 현재 props로 고정 불가. 한 상태나 두 출력의 정적 비교를 추출하고 공통 하단도 필요에 맞게 선택한다. |
| I5 `B32FiguresV05.tsx:60–102` `GitCasesV05({ output })` / `B32IntegratedApiFigures.tsx:29–61` `OutputChannels({ initial })` | `git-cases`에서 4사례 선택·4개 비교. `OutputChannels`는 `git/program/http`: 저장소 안팎, 프로그램 4사례, HTTP 400/401·403/기타 HTTP/네트워크/JSON/content 오류. HTTP 모드도 `OutputCard`에 Python 종료 코드와 요청 횟수를 포함한다. | Git 결과, HTTP 오류, Python 최종 종료는 각각 필요한 카드 데이터만 사용한다. HTTP 학습 화면에는 HTTP 응답 유무·상태/예외만 남긴다. 기존 props로 Git 사례 고정 또는 HTTP 카드 축약은 불가하다. |
| I6 `B32IntegratedGitFigures.tsx:137–188` `ContextPreparation({ initial })` | `collect/prepare`. `collect` 6단계(`collectSteps`), `prepare` 통과/.env 분기와 통과 시 4단계(위험 경로, 문맥, 마스킹, 길이). 이메일 가림 토글. | 현재 props로 하위 덱 제거 불가. 한 동작 프레임을 추출하고, 가림 전후처럼 질문에 직접 필요한 조작만 둔다. |
| I7 `B32IntegratedApiFigures.tsx:63–142` `ApiRequest({ initial })` | `key/body/params/response`. 모든 모드에 POST URL·인증·JSON·응답 4칸 공통 머리. `params`는 두 체크박스·temperature 범위·max_tokens 셀렉트·범위 밖 예시, `body`는 system/user와 기록, `response`는 최소 연결 테스트 `HTTP/2 200`과 `content`/`usage`. | **요청/응답 분리 필요.** `initial='key'/'response'`로 바꿔도 네 모드와 공통 머리가 남는다. 요청에는 Python→외부 AI의 URL/POST·인증·JSON, 응답에는 외부 AI→Python의 응답 JSON과 `choices[0].message.content`만 제공하는 내용을 추출한다. 응답 기록의 최소 연결 테스트 표기를 유지하고 실제 Commit/PR 출력 자료와 섞지 않는다. 파라미터 UI는 I11/I12와의 중복을 고려한다. |
| I8 `B32IntegratedApiFigures.tsx:144–186` `PromptMapping({ initial })` | `commit/pr` + 내부 `PromptRules({ type })`의 요구사항 버튼, 일치 프롬프트 강조. | 외부 모드와 규칙 하나를 고정할 prop이 없다. 선택한 작성 규칙과 system 프롬프트의 해당 부분만 보여 준다. |
| I9 `B32IntegratedApiFigures.tsx:189–223` `DraftValidation({ initial })` | `commit/pr` + `ValidatorExample({ type })`의 검증 기록, PR 사례의 How to Test 교체 전후와 전문 접힘. | 기록 하나를 고정할 prop이 없다. 승인 원고의 `validatorCases` 사례를 골라 검증과 후처리의 핵심만 표시한다. |
| I10 `B32IntegratedFigures.tsx:19–78,87–127` `FullJourney({ initial })` (`B32IntegratedFigures` 경유) | `overview/roles/pipeline`. 전체 흐름 5단계와 데이터 9단계는 `Steps`. 역할 모드는 사용자·Git·Python·외부 AI 선택 버튼. 어느 초기 모드에서도 다른 모드로 전환 가능하다. | 현 API로 고정 불가. `RoleLanes`의 개별 위치 표현이나 데이터 단계 하나만 분리할 수 있다. 허브·현재 위치가 같은 구조를 제공한다면 이 중첩 도식의 필요성을 원고에서 먼저 판단한다. |
| I11 `B32FiguresV05.tsx:104–186` `TemperatureV05({ initial, table })` | `sentence/commit` 예시 버튼. 0~2 슬라이더(0.1 간격), 0.2/1/2 대표값, 초기화, 0.2 vs 1.0 비교, 확률 그래프. 원고 표에서 후보를 읽는 `simulationV05.ts:39–73` 재사용 가능. | `initial='commit'`은 시작 예시만 바꾼다. 한 예시를 고정하여 예시 전환을 렌더링하지 않고 슬라이더와 확률 차트를 유지한다. 비교 버튼은 주제에 필요한 경우만 포함한다. 실제 모델 측정/지원이 아니라는 교육용 표시와 0의 극한 설명은 해당 상태에 유지한다. |
| I12 `B32MaxTokensV05.tsx:9–35,37–136` `B32MaxTokensV05()` | 원고상 `stream` 하나. 한도 슬라이더 1~80, 대표값, 생성 재생, 추론 가정 토글, `finish_reason`, 결과와 검증, 한도 비교·오류·실측 usage와 원래 슬라이드 링크. 애니메이션은 reduced-motion을 존중한다. | 단일 모드 자체는 가능하나 노출 범위를 좁히는 props가 없다. `simulationV05.ts:75–91`의 `tokenRun`, `draftPrefix` 등과 재생 로직을 재사용하고 한도→생성/끊김 중심으로 표시한다. 추론·검증·기존 Scene 링크는 원고의 다른 단위나 P에 필요한 항목만 둔다. 교육용 단위와 실제 기록을 구별한다. |
| I13 `B32RestCrudV06.tsx:10–98` `B32RestCrudV06({ lesson: CrudLesson })` | 주제 탭 없이 `GET/POST/PUT/PATCH/DELETE` 요청 조건을 선택. 자원 URL, payload 포함·값, 요청/초기화, 상태·헤더·본문·가상 저장소, 기준표 접힘. `restCrudV06.ts:3–77`이 순수 상태 전이를 담당한다. | 이미 하나의 CRUD 시뮬레이션이며 메서드 버튼은 실습 입력이다. 단일 메서드 또는 부분 집합 props는 없다. 선별한다면 v0.7 전용 조작 패널에서 순수 전이를 호출하고 삭제 후 재선택, 필드 생략과 `false`, 적절한 상태/헤더를 보존한다. `choose()`는 각 메서드의 원고 사례가 존재한다고 가정하므로 기준표를 줄일 때 버튼·기본값도 함께 조정한다. `parseQuestsV06.ts:158–188`의 SQ03-4/11행 고정 규칙에서 분리해 원고 입력을 검증한다. 실제 HTTP 요청은 발생하지 않는다. |

`B32RestCrudV06`은 I11·I12와 같은 `Simulation` 틀을 사용한다(`B32FiguresV05.tsx:8–18`). 이 틀의 AI 시뮬레이션 배지는 CRUD에는 별도 문구가 더 정확하다. I13의 초기 데이터와 응답 예시를 원고에서 검증하고, 실제 기록·교육용 가상 데이터·모델 지원 미확인을 발표 화면과 P에서 읽을 수 있게 한다. I7의 발췌와 I11/I12 계산에는 기존 `integratedEvidence.ts:11–52`와 `simulationV05.ts`를 참고한다. `integratedEvidence.ts` 및 I12 기존 링크는 구 원고와 결합돼 있어 v0.7 재사용 시 참조 출처와 이동 주소를 구분한다.

## 5. 발표 화면·P·Dark/Light·키보드·인덱스 재사용

| 기능 | 재사용 경계와 v0.7 연결 |
| --- | --- |
| 발표 화면 | `B32Story.tsx:30–65,215–268,289–321`의 통합 슬라이드 틀이 `lesson.screens`, `header/body/explanation/guides`, `indexNavigation` 및 `DeckNavigation`을 받는다. 현재 B3-2의 발표는 간결 GNB와 `PresentationSurface` 아래의 슬라이드 레이아웃이다. 전체 화면 전환 API는 없다. v0.7은 활성 경로 한 벌과 한 장의 핵심 시각화만 이 틀에 주입한다. 공용 틀의 `h1`은 `screen.message`, `screen.title`은 상단 작은 글자다. 또 상·하단 탐색을 모두 렌더링하고 `deck.select`가 없으면 Scene 셀렉트가 생기며 `deck` 사용 시 `data-b32-v06`와 기본 허브 링크가 붙는다. 제목 계층·위치 순서·탐색 한 벌·관점 보존 허브 링크가 필요하면 v0.7에만 적용되는 선택형 슬롯이나 전용 렌더러로 해결한다. 기존 기본값을 바꾸는 방식은 피한다. |
| P 상세 패널 | `B32Story.tsx:124–159,226–230,271–285`의 P/버튼 토글·Esc·패널 제목 초점·닫기 뒤 트리거 복귀 재사용. 패널에 슬라이드의 해설과 필요한 근거/용어/실습 링크를 슬롯으로 전달한다. v0.6의 `QuestExplanation` 원본 해설 묶음은 재사용 범위에서 제외한다. |
| Dark/Light | `src/missionUI/PresentationTheme.tsx:3–25`의 `PresentationSurface`와 `PresentationThemeSelector`, `src/missionUI/presentationTheme.css:1–12`의 `--presentation-*` 토큰을 Hub/Story/Lab에 사용한다. `codyssey-presentation-theme` 저장 키와 탭 간 storage 동기화가 이미 있다. `LearningFocusNav`(`src/missionUI/LearningFocusNav.tsx:7–16`)의 `storyHref`는 현재 관점의 정규 주소를 받게 한다. |
| 키보드와 상태 | `B32Story.tsx:124–159,183–213,252`의 ←/→, PageUp/PageDown, 편집 컨트롤·스크롤 영역 제외, P/Esc, 제목 초점, 본문 키 재사용. `DeckNavigation.latestMove`는 `B32StoryV06.tsx:168–176` 방식으로 최신 해시를 읽되 v0.7 관점+경로 기준으로 인접 화면을 계산한다. 인덱스/P 열기만으로 시뮬레이션을 재마운트하지 않고, 실제 경로 화면 전환에만 초기화한다. 관점을 바꿔도 같은 단위 ID가 남을 때는 화면 키에 관점·경로를 반영할지 승인 계약에 맞춰 검증한다. |
| 인덱스 frame | `B32LearningIndex.tsx:15–31,45–65,125–133,212–342`의 `LearningIndexLayout`·`LearningIndexTrigger`를 한 번 감싼다. v0.6의 `IndexFrame`(`B32StoryV06.tsx:138–166`)처럼 `scenes/current/explanationOpen/content`를 주입하고 `b32-v07-learning-index`를 쓴다. `scenes` 순서·`href`·현 위치와 분모는 활성 경로에서 파생한다. 필요한 관련 링크만 `content.related/footer`에 둔다. `<1000px` drawer, `1240–1439px`에서 P와 레일, 기타 데스크톱 고정 열의 초점/기록/Esc를 재사용한다. `LearningPositionStrip`(`B32LearningIndex.tsx:105–122`)은 기존 Scene 위치 띠이므로 동작 위치에는 §4 방식의 v0.7 구조도를 주입한다. |
| Practice와 복귀 | `B32LabV06.tsx:40–55`의 래퍼 패턴과 `B32Lab.tsx:60–67,136–201,205–241`의 `LabEdition` 슬롯으로 헤더, 복귀, 같은 Lab 앵커, 용어 토큰을 연결한다. 해당 슬롯만으로는 목차/이전·다음/결과 인덱스/GNB의 고정 목록을 바꿀 수 없다. v0.7 Practice의 실제 페이지 이동까지 관점별이면 v0.7용 선택적 목록·링크 입력을 추가하거나 전용 탐색을 구성한다. 기존 Lab 기록·복사·안전 안내는 승인 범위에서 재사용한다. |

## 6. 샌드박스 기준 테스트

| 실행 | 결과 |
| --- | --- |
| `node_modules/.bin/tsc --project tsconfig.app.json --noEmit --incremental false` | **통과**, 종료 0. 루트 `tsconfig.json`의 유일한 프로젝트 참조를 캐시 파일 없이 검사했다. 최초 `tsc -b --tsBuildInfoFile ...` 시도는 TS5094로 거부돼 프로젝트 직접 검사로 전환했다. 현재 세션의 `tsc -b` 통과 결과는 없으며 동일 SHA의 v0.6 최종 기록에 `tsc -b` 통과가 있다. |
| `node_modules/.bin/vitest run --configLoader runner --no-cache --maxWorkers=4 --mode b32-v06 src/b32Story/questsV06.test.tsx` | **48/48 통과**, 1파일, 종료 0. Vite 설정 임시 번들과 Vitest 캐시 생성을 피하도록 실행했다. |
| `node_modules/.bin/vitest run --configLoader runner --no-cache --maxWorkers=4` | **628/633 통과**, 48/49 파일, 종료 1. 실패 5건은 아래와 같고 동일 SHA의 v0.6 최종 QA와 일치한다. 새로 확인된 실패 0건. |
| `B32_V06=1 PLAYWRIGHT_PORT=4177 node_modules/.bin/playwright test playwright/b32-learning-hub-v06.spec.ts --list` | **1파일·30개 수집**, 종료 0. 서버·브라우저·캡처는 이번 실행 범위 밖이다. 기준 서버/캡처 환경 변수에 따라 실제 실행 시 건너뛰는 명세도 수집에는 포함된다(`spec.ts:495–533`). |

전체 Vitest 실패는 모두 `scripts/glossary_visual_contract.test.mjs`에 있었다.

| 줄 | 기존 실패 |
| --- | --- |
| 88 | B6-1 · 523개 ID·메타데이터 보존 계약의 과거 용어 해시 비교 |
| 144 | Fast Batch B · 대상 두 항목 외 과거 용어 해시 비교 |
| 159 | Fast Batch B · 접근 가능한 SVG 2종 기대값과 현재 디렉터리 SVG 6종 비교 |
| 176 | Fast Batch C · 대상 외 과거 용어 해시 비교 |
| 212 | Browser Rendering · 대상 외 과거 용어 해시 비교 |

v0.6 최종 기록의 실제 Playwright는 v0.6 30/30, v0.5 20/20, v0.4 29/29, v0.3 16/16, 기존 B3-2 69/69다. 이번에는 해당 기록을 근거로 두고 v0.6 명세 수집만 재확인했다. `mission:ui-check`의 `all 21 card links introduce a mission`은 기존 기록의 실패이며 이번 범위에서 실행하지 않았다. Phase B 이후 신규 빌드 격리, 실제 브라우저의 관점별 이동·방향·복귀, 발표 레이아웃과 Desktop/Mobile × Dark/Light 검증이 필요하다. [v0.6 최종 QA](../b32-learning-hub-v06/README.md#최종-qa-claude--샌드박스-밖--2026-11-30)

Herdr 환경 표시(`HERDR_ENV=1`)는 확인했다. 샌드박스에서 `herdr agent list`가 `Operation not permitted`로 실패해 실제 pane과 모델은 확인하지 못했다. 모델 지정 여부는 환경 표시만으로 판정하지 않았다. Phase D의 Claude 최종 커밋 이후 Owner가 사용할 명령은 `git push origin feature/b32-learning-refine-v07`이다.
