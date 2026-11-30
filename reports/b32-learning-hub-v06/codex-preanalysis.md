# B3-2 v0.6 Phase A 기술 사전 분석

2026-11-30 · `feature/b32-learning-hub-v06` · 확인한 HEAD `ce5d4eb261dde736116f4951f75eec2fac383615`

Owner 지시서 01–20을 확인했다. 이 문서는 Phase A 병행 기술 분석이며, 경로 데이터와 URL 예시는 Phase B-0 협의 대상이다. B3-2 검토 모드에 승인된 인트로 예외를 적용한다. 학습 스토리는 미션 흐름, 용어사전은 개념 확장, Lab은 실행과 관찰을 담당한다. 개념지도는 별도 학습 자료이며 대면 강의 운영 원칙을 적용한다. [Owner 지시서](owner-instruction.md) · [거버넌스](../../docs/knowledge-encyclopedia/06-agent-governance-model.md) · [학습 운영 정책](../../docs/mission-guides/learning-operation-policy.md) · [제작·검토·웹 통합 절차](../../docs/mission-guides/workflow.md) · [공통 UI 기준](../../docs/mission-guides/mission-ui-standard.md)

## 1. 경로별 슬라이드 배열과 인덱스

`lessonV05.screens`를 원본 화면 33개의 조회 원천으로 사용한다. v0.6 데이터에는 경로와 퀘스트의 순서, 안정적인 단계 ID, 단계별 원본 화면 ID 목록, 복수 기술 축, 공식 목표 ID, 관련 경로·Lab·용어 참조를 둔다. 화면 제목·도식·본문·해설·실행 증빙은 원본에서 읽고, 경로 내 위치와 총수는 활성 배열에서 계산한다. `full`은 원본 순서에서 직접 파생한다. Main의 M01–M15처럼 여러 원본을 한 단계에 묶는 경우 대표 화면 하나만 선택하면 나머지 설명과 증빙이 단계에서 빠질 수 있다. 보조 원본을 같은 단계에서 펼쳐 보거나 하위 화면으로 연결하는 방식을 Phase A에서 정한다. Owner §09의 M03에는 S3-2가 들어가고 §12에서는 S3-2의 주요 재사용 대상을 SQ02로 적었다. 이 사례처럼 주제 대응표와 원본별 활용표를 한 번 대조해야 한다. [v0.5 원고](../../content/mission-stories/main-m06/storyboard-v0.5.md) · [v0.5 설계](../../content/mission-stories/main-m06/design-v0.5.md) · [v0.5 인수인계](../../content/mission-stories/main-m06/handover-v0.5.md)

| 위치 | 현재 결합과 v0.6 변경 지점 |
| --- | --- |
| [`B32Story.tsx` L30–87](../../src/b32Story/B32Story.tsx#L30) | `screens`는 `integrated?.lesson ?? lesson`에서 나오고, `state.index`가 `screens`, `integrated.lesson.screens`, `lesson.screens`를 각각 직접 인덱싱한다. 경로 배열만 넘기면 본문·P 해설·가이드에 원본 배열의 다른 화면이 끼어들 수 있다. v0.6에서는 활성 단계에서 렌더할 원본 화면을 한 번 해석하고, 같은 단계에서 파생된 화면 모델을 제목·본문·P·복습·링크에 사용한다. 빈 배열은 검증 단계에서 거르고 실제 슬라이드가 없는 허브 분기는 덱 진입 전에 처리한다. |
| [`content.ts` L14–26](../../src/b32Story/content.ts#L14) · [`B32Story.tsx` L162–186](../../src/b32Story/B32Story.tsx#L162) | `screenHref`는 `screen.scene`과 `screen.id.split('-')[1]`로 기존 주소를 만들고, `readStoryState`는 그 주소를 배열 위치로 환산한다. v0.6 덱에는 현재 주소 해석과 대상 단계 링크 생성 기능을 함께 주입한다. `moveBy`의 실시간 해시 읽기를 살린다. 해시에서 최신 **경로와 단계**를 다시 읽고 해당 경로 배열의 다음 주소를 계산해야 React 렌더 전에 연속 입력하거나 경로가 바뀌었을 때도 올바르게 이동한다. 상·하 버튼과 ←/→/PageUp/PageDown은 이 함수를 공유한다. 허브나 다른 route에서는 슬라이드 이동을 계산하지 않는다. |
| [`B32Story.tsx` L140–160, L193–266](../../src/b32Story/B32Story.tsx#L193) | 인트로는 `MissionStoryOverview`가 Scene 카드와 시작 링크를 자체 출력한다. v0.6 진입점에서 허브를 렌더하면 기존 Scene 카드가 중복되지 않는다. 슬라이드에서는 상·하단 `n / N`과 경계 버튼을 경로 배열에 맞춘다. `sceneLinks`와 하단 `Scene 선택`은 `screen.scene`에 고정돼 있어 퀘스트·단계 탐색으로 교체할 자리가 필요하다. 현재 경로에 없는 Scene의 `findIndex` 결과 `-1`은 기존 `screenHref`에서 첫 화면 링크가 되므로 Scene 배열을 억지로 맞추면 잘못된 링크가 생긴다. GNB의 `storyHref`와 `강의 소개 보기`도 각각 활성 단계와 허브를 가리켜야 한다. |
| [`B32StoryV05.tsx` L10–26](../../src/b32Story/B32StoryV05.tsx#L10) · [`learningIndexV05.ts`](../../src/b32Story/learningIndexV05.ts) · [`B32LearningIndex.tsx` L92–225](../../src/b32Story/B32LearningIndex.tsx#L92) | `IndexNavigation`으로 배치·버튼·위치 표시를 교체할 수 있지만 현재 구현은 전역 `learningPositions[index]`와 `learningScenes`를 쓴다. 패널·레일·위치 띠도 `current.scene`, `scene.screens[0]`, `withinScene`, `Scene` 라벨과 소개 링크에 결합돼 있다. v0.6 모델은 경로에서 원본 순서를 잃지 않고 퀘스트별 구획과 위치를 계산한다. 현재 표시와 React 목록 키는 단계 ID로, 원본 추적은 화면 ID로 한다. 활성 경로·퀘스트·복수 기술 축·`n / N`, 해당 단계 목록, 관련 Side/Lab, 허브와 전체 33화면 링크를 제공한다. 인덱스는 현재 위치를 표시한다. |

PC 고정 열, 1240–1439px에서 P와 함께 쓸 때의 56px 레일, 1000px 미만 모달 drawer는 기존 레이아웃 동작을 재사용할 수 있다. 목록·위치·링크를 주입할 좁은 경계를 두고 v0.6 전용 고정 열 저장 키와 유효한 퀘스트 펼침 집합을 사용한다. `IndexNavigation.Frame`은 컴포넌트 타입이므로 렌더마다 새 타입을 만들면 덱 전체가 다시 마운트될 수 있다. 같은 단계에서는 패널 조작에도 프레임·본문 키를 유지하고, 실제 단계 전환 시에는 `path + step`으로 내용과 초점을 갱신한다. 현재 퀘스트 자동 펼침, 패널 내부 스크롤, drawer 초점 가두기·닫기 후 복귀, 선택·이력 이동 후 제목 초점, P와 Esc 우선순위를 보존한다. [인덱스 UI](../../src/b32Story/B32LearningIndex.tsx#L196) · [인덱스 CSS](../../src/b32Story/b32LearningIndex.css) · [기존 P 패널 레이아웃](../../src/b32Story/b32Cycle.css#L70)

## 2. URL·Lab·용어사전 계약

검토용 형태는 `/#/missions/main-M06/story`를 허브로, `?path=main&step=M08`을 경로 슬라이드로, `?path=full&step=S4-5a`를 전체 슬라이드로 쓰는 것이다. Side의 단계 ID는 소속 퀘스트를 조회할 수 있어야 한다. Practice는 경로의 원본 슬라이드와 기존 `/lab/01`–`/lab/09` 실행 자료의 연결을 모델링한다. 동일 원본의 Main·Side·Practice 출현은 저마다의 경로 주소를 가진다. 기존 `?scene=4&screen=5a`·`5b`·`6`·`7` 및 나머지 화면 주소와 `?scene=3` 같은 기본값 주소는 v0.6에서 전체 경로의 원본 화면으로 이어지게 한다. 기존 직접 주소를 표시 주소로 유지할지, 해석 후 전체 경로 주소로 한 번 `replace`할지는 Phase B-0에서 확정한다. [기존 URL 테스트](../../src/b32Story/content.test.ts) · [Owner 지시서 §14](owner-instruction.md#14-경로-이동-및-url-호환)

| 통과 지점 | 깨지는 경로와 필요한 처리 |
| --- | --- |
| [`content.ts` `readStoryState`·`screenHref`](../../src/b32Story/content.ts#L14) · [`integratedNavigation.ts`](../../src/b32Story/integratedNavigation.ts) | `readStoryState`는 `scene`·`screen` 외 키와 중복 키, 1024자 초과를 오류로 표시한다. `path`·`step`만 들어오면 기본 `S1-1`을 계산해 복구 링크로 바꿀 수 있다. `integratedStoryState`는 `from-lab`만 떼어 낸 뒤 기존 파서를 쓰며 `scene`·`screen`이 모두 있어야 Lab 복귀로 인정한다. `screenHref`는 경로·단계·원출발지를 표현하지 못한다. v0.6 전용 파서와 생성기에서 구형/신형 형식, 유효 경로-단계 쌍, 복귀 필드를 검증하고 canonical을 만든다. v0.6의 렌더·이동·주소 정리·복귀 배너의 닫기 동작까지 같은 계약을 사용한다. |
| [`B32IntegratedStory.tsx` L17–34, L65–90](../../src/b32Story/B32IntegratedStory.tsx#L17) · [`labContent.ts` L162–189](../../src/b32Story/labContent.ts#L162) | P 본문의 `lab:NN` 링크와 설명 가이드가 모두 `labHref(lab, screen.id)`를 사용한다. `labHref`는 `?from=${from}`을 문자열로 붙인다. `from`에 `path=…&step=…`을 직접 넣으면 바깥 Lab 쿼리로 쪼개진다. 인코딩만 해도 `integratedLabOrigin`의 단일 `from`/원본 ID 일치 조건을 통과하지 못한다. v0.3용 `readLabOrigin`·`readStoryReturn`도 `screenIds`·`tripFor`로 검증하며 `storyFor`는 구형 주소를 만든다. v0.6에서 본문·가이드·인덱스·허브의 Lab 링크에 경로 출발지를 명시적으로 전달하고 기존 `from=S4-6`도 받아들인다. |
| [`B32Lab.tsx` L126–142, L184–226](../../src/b32Story/B32Lab.tsx#L126) · [`B32LabMarkdown.tsx` L51–60](../../src/b32Story/B32LabMarkdown.tsx#L51) | `integratedScreens`가 있으면 `B32Lab`은 `integratedLabOrigin`과 `integratedStoryFor`로 복귀 링크를 만들고, Lab 이전·다음은 현재 `from`을 버린다. Lab 목차·결과 색인·정리·Markdown의 Lab 링크도 자체 주소를 만든다. v0.6에서 어느 링크가 같은 실습 탐색을 이어가며 출발점을 보존하는지 정한다. Lab 직접 방문에는 Practice 또는 허브 진입점을 제공한다. `#results`·`#b`·`#c`·결과 색인 앵커는 쿼리 뒤에 두고 기존 스크롤과 초점 처리를 재사용한다. |
| [`B32Story.tsx` L285–288](../../src/b32Story/B32Story.tsx#L285) · [`B32LearningReturn.tsx` L7–46](../../src/b32Story/B32LearningReturn.tsx#L7) | Story는 `href(state.index).split('?')[1]`을 한 번 인코딩해 `b32-story`로 보낸다. 용어 화면은 그 값을 기존 파서에 넘기고 canonical과 문자열까지 같을 때 링크를 표시한다. 생성기만 바꾸면 v0.6 복귀 UI가 사라진다. Lab은 `b32-lab=NN:원본ID` 또는 `index:n`을 쓰며, 파서는 기존 화면 ID 목록을 검사한 뒤 경로·Lab 세부 앵커 없이 주소를 만든다. v0.6 지연 로딩 분기에서 같은 신규 파서·생성기를 쓰고 구형 두 형식도 지원한다. 필요하면 Lab에서 용어 진입 시 현재 Lab ID와 허용된 앵커를 함께 전달한다. |

URL에는 검증 가능한 내부 ID만 넣고, 경로 간 출발지를 보존한다. 예를 들어 Main M10 → Side SQ03의 REST 단계 → Lab 07 → 용어사전에서 Lab 07로 돌아와도, Lab의 복귀 링크는 SQ03의 해당 단계를 복원하고, 그 단계의 복귀 링크는 Main M10을 복원해야 한다. 마지막 `from` 하나로 앞선 출발지를 덮으면 이 동선이 끊긴다. 허용된 이동에 필요한 길이로 출발지 정보를 제한하고 각 단계·Lab ID·앵커를 로컬 데이터로 검증한다. URL은 길이·키 중복·알 수 없는 키·구형/신형 키 혼합·경로와 단계 불일치·유효하지 않은 복귀 데이터를 검사한다. 잘못된 복귀 필드가 있어도 본 화면이 유효하면 그 화면을 유지한다. 본 화면이 잘못되면 합의된 첫 단계 또는 허브로 안내한다. 사용자가 선택한 이동은 기록을 추가하고, 주소 정리와 복귀 안내 닫기는 현재 기록을 교체한다. 새로고침과 뒤로·앞으로 가기는 같은 URL 해석을 사용한다.

## 3. 모드 격리와 재사용 범위

1. `reviewMode.ts`에 `b32V06`을 추가하고 `App.tsx`의 Story/Lab 지연 로딩과 `B32LearningReturn`의 v0.6 처리를 여기에 연결한다. 검토 진입은 같은 B3-2 Story/Lab pathname을 쓴다. `b32-v05` 이하 분기와 기존 `src/missionLearning.ts`의 미션 카드 주소를 보존한다. `B32LabMarkdown`의 `b32IntegratedReview` 판정도 확인한다. v0.6 Lab이 기존 통합 Markdown 렌더링을 이어받으려면 해당 모드에서만 동일 플러그인 설정이 적용돼야 한다. [모드 플래그](../../src/b32Story/reviewMode.ts) · [앱 라우트](../../src/App.tsx#L55) · [Lab Markdown](../../src/b32Story/B32LabMarkdown.tsx#L51)
2. 허브는 v0.6 전용 진입 컴포넌트로 두고 `LearningFocusNav`를 공유한다. 제목 → 사용자/Python/Git/외부 AI/검증된 초안 구조도 → Main·Side·Practice 탭 → 선택 경로 목록과 시작 → 공식 목표 순으로 배치한다. 구조도는 사용자↓Python↓검증된 초안, Git↔Python↔외부 AI를 표현한다. 사용자 녹색, Git 호박색·주황색, Python 파랑, 외부 AI 보라, 연결선 회색을 적용한다. Git·Python·외부 AI 노드를 키보드로 조작할 수 있게 하고, 전체/선택 해제와 색상 이외의 선택 표시를 제공한다. 기본값은 전체 기술 축과 Main이다. 기술 축 선택은 허브 목록 탐색에 적용하고 경로의 정식 순서와 총수는 경로 데이터에서 읽는다. 허브와 상세의 기술 축 표시는 v0.6 범위 CSS로 제한하고 기존 발표 테마 UI·토큰을 사용한다. [공통 학습 메뉴](../../src/missionUI/LearningFocusNav.tsx) · [발표 테마](../../src/missionUI/PresentationTheme.tsx) · [기존 인트로](../../src/missionUI/MissionStoryOverview.tsx)
3. 슬라이드는 `B32Story`의 기존 덱을 사용하고 경로 화면 모델·주소 처리·하단 선택 UI를 선택적으로 주입한다. `IntegratedStoryView`의 Lab 링크 생성 방식을 주입 가능한 지점으로 좁히고, `B32StoryV05`의 도식 디스패치(I4, I5 `git-cases`, I11, I12 및 기존 I1–I10)를 작은 공용 렌더 함수로 재사용할 수 있다. v0.5 엔트리의 `lessonV05`, 인트로, Scene 인덱스, 발표 기본 배치, 도식 분기, 기존 URL과 Lab 복귀에는 기존 기본 동작을 적용한다. 기존 Lab의 명령·기록·비용 표시와 `B32LabMarkdown`의 호출 표시를 유지한다. 새 화면이나 REST 확장 단계를 기존 `parseStoryboardV05`의 33장/Scene 규칙에 넣으면 기준 원고 검증이 달라진다. v0.6 단계 참조와 확장 콘텐츠는 별도 데이터로 검증한다. [통합 렌더러](../../src/b32Story/B32IntegratedStory.tsx#L46) · [v0.5 엔트리](../../src/b32Story/B32StoryV05.tsx) · [v0.5 파서](../../src/b32Story/parseStoryboardV05.ts)
4. `package.json`에는 기존 개발 명령 패턴으로 `dev:b32-v06`의 포트 4177을 명시한다. `vite.config.ts`의 v0.6 검토 빌드에는 참조 원본인 v0.5 원고·용어·SVG 검증과 v0.6 단계 참조 검증을 연결한다. 공개 및 각 검토 빌드에서 청크를 대조해 v0.6 허브·경로·CRUD 자산이 지정된 모드에만 들어가는지 확인한다. [개발 명령](../../package.json) · [검토 빌드 검증](../../vite.config.ts#L10)

### SQ03 REST CRUD 시뮬레이션

SQ03의 기존 S4-1·S4-2와 Lab 06·07 연결을 유지하면서 v0.6 확장 단계에 로컬 시뮬레이션을 배치한다. 고정된 초기 자원, 현재 자원 테이블, 메서드·자원 URL·입력 JSON, 결과 상태 코드·예시 응답을 한 곳에서 조작한다. GET은 조회, POST는 생성, PUT은 전체 교체, PATCH는 일부 갱신, DELETE는 삭제로 관찰할 수 있게 한다. 예를 들어 조회/갱신 성공은 `200`, 생성은 `201`, 삭제는 본문 없는 `204`, 잘못된 입력·없는 대상은 `400`·`404`로 시연할 수 있다. 초기화는 자원과 표시 결과를 함께 초기 상태로 돌린다. 브라우저 메모리에서 상태 전이를 완료하고 네트워크 요청 없이 전후 자원과 응답을 보여준다. UI의 예시 응답은 실습 기록 및 실제 AI 클라이언트의 응답과 구별한다. 같은 단계에서 P·인덱스를 열고 닫아도 입력·자원·응답을 유지한다. [Owner 지시서 §10–11](owner-instruction.md#10-side-quest--다섯-개의-탐구-스토리)

## 4. Playwright 샌드박스 재확인과 이후 QA

| 현재 샌드박스에서 실행한 점검 | 관찰 결과 |
| --- | --- |
| `B32_V05=1 PLAYWRIGHT_PORT=4176 ./node_modules/.bin/playwright test playwright/b32-learning-index-v05.spec.ts --list --output=/private/tmp/b32-v06-preanalysis-playwright` | 1파일·20개 수집 성공. |
| Node `net.createServer().listen(0, '127.0.0.1')` | `EPERM: listen EPERM: operation not permitted 127.0.0.1`. 기존 Vite `listen EPERM` 기록과 같은 로컬 서버 제약을 확인했다. |
| Playwright `chromium.launch({ headless: true })` | 현재 환경의 번들 Chromium headless shell 실행 파일이 없어 실행 실패. |
| Playwright `chromium.launch({ channel: 'chrome', headless: true })` | 설치된 Chrome 프로세스가 시작 후 `SIGABRT`로 종료했다. Playwright 오류는 `Target page, context or browser has been closed`였다. |

권한 상승 없이 점검했으며 이번 분석의 브라우저 시나리오 실행·캡처·시각 검수는 미실행이다. 실제 AI API 호출은 0회다. 기준 QA의 Playwright v0.5 20/20, v0.4 29/29, v0.3 16/16, 기존 69/69는 기존 실행 증빙이다. Vitest 580/585의 용어사전 검사 5건과 `mission:ui-check`의 `all 21 card links introduce a mission`은 기준 실패로 기록돼 있다. 이번 Chrome 기동 실패는 해당 UI 검사에 도달하기 전의 실행 환경 결과다. [v0.5 인수인계 §7](../../content/mission-stories/main-m06/handover-v0.5.md#7-테스트와-qa) · [기준 QA와 로그](../b32-learning-index-v05/README.md)

구현 후 `playwright.config.ts`에 `B32_V06=1`, 기본 포트 4177, `--mode b32-v06`, 기존 서버 재사용 금지를 추가하면 다른 검토 서버에 붙는 일을 피할 수 있다. Codex는 샌드박스 내 사전 검증과 `--list`를 수행하고, 브라우저 시나리오와 캡처는 기존 인수인계 방식대로 Claude가 실행한다. 브라우저 실행에서는 v0.5 spec과 같이 로컬 검토 서버 밖의 요청을 차단한다. 핵심 검증은 다음과 같다. [Playwright 설정](../../playwright.config.ts) · [v0.5 외부 요청 차단 및 시나리오](../../playwright/b32-learning-index-v05.spec.ts#L46)

- 기준 원고 33/33의 직접 주소·순서·본문 및 접미사 ID, I1–I12·Lab 01–09, Main 공식 목표 5/5, Side 5개의 데이터 참조를 확인한다. 기준 커밋과 변경된 범위를 대조하고 기존 검토 모드와 공개 빌드 회귀를 기록한다.
- 동일 원본의 서로 다른 경로 주소, 연속 키·버튼 이동, 경로별 처음·끝, Main→Side→Lab→용어의 연속 복귀, Lab 직접 방문과 앵커, 새로고침, 뒤로·앞으로, 비정상 주소 복구를 확인한다.
- 360·390·1000·1280·1440px에서 허브와 대표 단계, Dark/Light, P와 인덱스 동시 사용, 발표 배치, 초점·키보드 조작과 가로 넘침을 검증한다. CRUD의 메서드별 상태·응답·초기화와 같은 단계의 패널 조작 시 상태 보존을 검증한다.

최종 로컬 커밋은 Claude가 담당하고 Owner가 `git push origin feature/b32-learning-hub-v06`을 수행한다.
