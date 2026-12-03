# Codex 검토 기록 — B3-2 개념지도 Phase A

- Worker: Herdr `codex-b32map` (pane `w1:p8`) · Codex CLI 0.173.0 · `gpt-6.2-sol` · reasoning high · `-s read-only -a on-request --no-daemon` · pane PATH에서 WindowsApps 제외
- 지시: [codex-brief.md](codex-brief.md) · 수집: `herdr agent wait` → `herdr agent read --source recent-unwrapped`
- Codex는 파일을 수정하지 않았다(read-only). 아래는 Codex 출력(RESULT 블록)을 Claude가 옮긴 것이며, 경로·줄 근거는 Claude가 표본 대조했다.

## 1차 — 기존 엔진 분석 (2026-12-03, 3분 33초)

| # | 판단 | 권고 |
| --- | --- | --- |
| 1 | 공통 엔진(`src/missionConceptMap/`)이 **엔진 코드 변경 없이** 세 고정 영역·노드 약 25·관계 약 30·선택 강조·비교 카드·스토리/용어 링크를 지원. 용어사전 → 지도 복귀만 B3-2 전용 연결이 필요 | B4-1처럼 `layout.positions/regions/routes`를 완성하고 미션 래퍼에서 `MissionConceptMapEngine` 호출. 선택 시 카메라만 움직이고 좌표는 유지(`ConceptMapCanvas.tsx:75`) |
| 2 | 세 기술 축은 **region**으로 나누고 `domain:'common'`·`ViewId:'all'` 사용 | 축별 보기 필터나 노드별 축 배지가 승인 범위에 들어갈 때만 `Domain`·`domainLabel`·`ViewId` 확장. 영향 지점: B4-1 라벨 전체 일치 테스트(`src/b41ConceptMap/navigation.test.ts:145`), CSS, `scripts/validate_mission_concept_map.py:38·76`, `scripts/mission_concept_map_common.py:25`(region·domain 일치) |
| 3 | `originKey` 하나로 출발 Main 단위/Side 단계 **와 관점**을 함께 보존 가능. 엔진은 지도 상태를 재직렬화한 뒤 검증된 출발값을 따로 붙임(`MissionConceptMap.tsx:66`) | `story=unit%3Dgit-result%26lens%3Dgit`처럼 정규화한 v0.7 쿼리를 값 하나로 넣고 키 허용 목록·중복·길이·단위/단계 실존·관점 소속을 검증. `scene()`은 단위·단계 ID 검증, `storyHref`는 메뉴 복귀에는 출발 주소, 노드 링크에는 대상 단위와 호환되는 관점 사용 |
| 4 | 혼동 개념에는 `contrasts`가 맞음. `scope:'cross'`+`comparisonNote`는 실제 대응선 비교용이고 상세 배지에 일반망·AWS 문구가 있음(`ConceptMapDetailPanel.tsx:82`). `detail=`만으로는 노드가 선택되지 않음 | 비교 링크는 `?node=<소속 노드>&detail=<카드>`로 만들고 `selectionExtras`에서 카드 소속을 검증해 유지 |
| 5 | `b41-map`과 `b32-story`는 서로 다른 키라 충돌하지 않음. 한 용어 URL에 여러 복귀 키를 넣으면 복귀 컴포넌트가 각각 표시될 수 있음 | 지도에서 나가는 용어 링크에는 `b32-map`만 넣고 B4-1 방식(용어 경로·키 단일·길이·정규 쿼리 검사)으로 복구 |
| 6 | `missionLearning.ts`의 `main-m06`에 개념지도를 등록하면 v0.7 슬라이드·허브의 `LearningFocusNav` 학습자료 메뉴에 **스토리 파일 수정 없이** 자동 표시. 단, 현재 호출부(`B32StoryV07.tsx:125`, `B32HubV07.tsx:42`)는 `conceptHref`를 넘기지 않아 출발 단위·관점이 지도로 전달되지 않음 | 출발 맥락까지 원하면 두 호출부에 `conceptHref`만 추가(현재 단위·관점 전달). 검토 모드 v0.2의 "준비 중" 계약 보존 확인 필요 |
| 7 | 회귀 지점: 좌표·선 경로, 선택·패널·이력, 지도·용어 복귀, 자료 노출. B6-1도 공통 기하 어댑터 사용(`src/b61ConceptMap/adapter.ts:8`). 빌드는 B3-1·B1-1의 지정 JSON만 검사하고 새 JSON을 자동 탐색하지 않음(`package.json:7·9`) | B3-2 검증(고정 좌표·선 경로 완전성·v0.7 단위/단계 참조)을 빌드에 명시 등록. 도입 후 기존 지도와 B3-2 Main·Side·허브·용어 왕복 회귀. 기준 `81d5c27`에서 기존 Python 검증기 2종 PASS 확인, 전체 빌드·Playwright는 미실행 |

```txt
RECOMMENDED_ENGINE: src/missionConceptMap/의 MissionConceptMapEngine을 B4-1 고정 배치 방식으로 재사용.
                    B6-1 전용 화면(src/b61ConceptMap/)은 자체 데이터·탐색·복귀 규약이고 공통 기하만 재사용.
REQUIRED_ENGINE_CHANGES:
  - 공통 엔진 변경 0건 (세 region, 단일 all 보기, contrasts, 기존 selectionExtras)
  - B3-2 전용: 고정 배치 데이터·래퍼·navigation, b32-map 용어 복귀, 공개 라우트·자료 등록, v0.7 conceptHref 전달
  - B3-2 데이터 검증을 빌드에 등록 (고정 위치·영역·선 경로 완전성, 실제 v0.7 단위·단계 참조)
```

**Claude 반영:** 설계서 §7(엔진·구현 범위)에 그대로 채택했다. 6번의 스토리 호출부 수정은 승인된 v0.7 스토리 파일을 건드리므로 Owner 결정 항목으로 남겼다(설계서 §9 D-3).

## 2차 — 설계 독립 검토 (2026-12-03, 5분 1초)

- 지시: [codex-brief.md](codex-brief.md) "2차 지시". 대상: 설계서 · 데이터 초안 · `layout.mjs` · `validate_draft.py` · `preview/` · `captures/` 19장. Codex는 미션 수행 저장소 `be21c49`와 Python·Git·RFC 문서를 대조했고, 파일을 고치지 않았으며 `layout.mjs`를 실행하지 않았다.
- 원문 수거: Herdr 화면 버퍼가 마지막 화면만 남겨, Codex 세션 기록(rollout JSONL)의 마지막 답변에서 `RESULT_BEGIN…RESULT_END`를 그대로 옮겼다.
- 판정: **`VERDICT: NEEDS_FIX`** (HIGH 4 · MED 9 · LOW 1)

| # | 심각도 | 대상 | 지적 요지 | Claude 확인 | 반영 |
| --- | --- | --- | --- | --- | --- |
| 1 | HIGH | N20·R29·E04 | 검증기가 테스트 수행 주장을 일반적으로 막는다고 가르침. 커밋 검증에는 그 규칙이 없고 PR은 제목·Why·What만 거른 뒤 How to Test를 정해진 문장으로 바꿈 | `validators.py` 원문 대조 — 맞음. System Prompt의 "Do not claim tests ran"은 `prompts.py`에 실제로 있음(N16 문장은 유지) | N20·R29·E04 문장 교체 |
| 2 | MED | N09·R04·N11·C03 | 캡처를 끄면 "항상 터미널"이 아니라 부모의 출력 대상을 이어받음. 변경 없음 0, 잘못된 인수는 argparse가 먼저 끝냄 | `main.py` 대조 — 맞음 | 문장 교체(종료 코드 2 포함) |
| 3 | MED | N03·N04·N07·R08~R11·C01 | diff는 바뀐 줄 + 주변 문맥. --cached 기준은 HEAD, 첫 커밋 전엔 스테이징 전체 | Git 문서 — 맞음 | 문장 교체, R10 이름표 "기준: 마지막 커밋(HEAD)" |
| 4 | MED | N12·N18·N19·R20 | 옵션은 키의 "값", api-url은 목적지. API 실패는 2종이 아니라 HTTP 오류·연결/시간 초과·잘못된 JSON·텍스트 없음. 30초는 대기 시간 제한 | `ai_client.py`·`main.py` 대조 — 맞음 | 문장 교체 |
| 5 | MED | N21·N23·N24·N29·R33·C07 | 요청·응답 키 혼재, HTTPS 보호 범위(서버 신원 확인 포함), max_tokens 단정 | 맞음 | 문장 교체, C07 제목 "API의 JSON 구조 ≠ 초안 글의 형식" |
| 6 | HIGH | N01~N07·T2 | Git 세 칸·두 diff가 기본 보기에서 떨어진 덩어리. T2의 `JSON → HTTP` 선 없음, "diff 줄만"은 틀림 | 검증기에 연결성 검사를 넣어 재현 — 맞음 | R35·R36(Git 포함 두 diff) 추가, T2 경로·답 교체, 연결성 검사 상설화 |
| 7 | MED | N02·N15·N26 | 31개는 상한 초과, 민감정보 검사는 기본 보기에, `rest-api`가 노드 링크에 노출 | 맞음 | N02를 N01에 합침(30개), N15·R15 핵심, N26 노드 링크에서 `rest-api` 제거(E03에만), 검증기에 서버 기술 용어 검사 |
| 8 | MED | R12·R24·T1·T4 | R12 방향 어색, R24는 "API가 정한다"와 방향 반대, T1·T4가 여는 노드에 해당 카드가 안 뜸 | 맞음 | R12 삭제(N02와 함께), R24를 API → JSON으로, T1·T4 여는 노드 교체 |
| 9 | LOW | C05·C06·C07 | REST 정의 보완, C06(HTTP 메서드 ≠ CRUD)은 Side Quest 몫 — 실제 사용 기술 비교로 교체 권고 | 맞음 | C05 문장, C06 → "HTTPS ≠ API 키", 메서드·CRUD는 E03·`rest-3` 연결(D-10) |
| 10 | HIGH | 모바일 390·360 | 390 전체 맞춤 글자 약 3px, 360 R29 선택 시 한쪽 끝 잘림 | 캡처로 확인 — 맞음. 좌표 불변 원칙상 엔진 카메라 한계 | "읽기 크기" 진입 캡처 추가, 패널의 양 끝 버튼 명시, 모바일 첫 화면은 Owner 결정 D-9 |
| 11 | MED | R07·테마 | R07 이름표 세로 표시, 세 테마 캡처가 픽셀 동일(테마 미적용) | 시안이 `applyAccentTheme`를 부르지 않음 — 맞음 | 시안에 사이트와 같은 테마 시작 코드, 캡처 로그에 `data-accent-theme` 기록, R07 이름표 단축 |
| 12 | HIGH | 출발 주소 `ret`·`from-lab` | 시안 `origin()`이 두 키가 있으면 출발 전체를 버림 | 맞음 | `origin()`을 v0.7 해석기 `readStoryV07` 정규 주소 일치로 교체, 두 키 보존 링크 확인 2건 추가 |
| 13 | MED | `b32-map`·`detail` | 실제 복귀 컴포넌트 검사 미검증, E카드 `detail` 미보존 | 맞음 | E카드 보존(노드 소속 확인), 실제 용어 복귀 검사는 Phase C 회귀 항목으로 설계서 §9에 |
| 14 | MED | N09·N10·N24·R22 용어 · §9 빌드/회귀 | `stdin-stdout`은 파이프·stderr 정의 아님, `authentication-token`은 다른 뜻, 검증기 범위 부족, 전역 메뉴 등록 시 v0.2 영향 | 맞음 | 용어 정리, 검증기 확장, 설계서 §9에 `data:build` 등록 범위·`b32V07` 한정·회귀 목록 |

<details><summary>Codex 2차 원문 (RESULT 블록)</summary>

RESULT_BEGIN

기준 `81d5c27`에서 설계서·JSON·시안 19장과 미션 수행 저장소 `be21c49`를 대조했다. 읽기 전용 초안 검증기는 PASS였다. 생성된 JSON을 별도로 검사해 선 교차·겹침·카드 관통 0건, C01~C10의 비교 대상 간 직접선 0건, 연결 용어 ID 54개의 실재를 확인했다. `layout.mjs` 실행과 파일 수정 없이 검토했다.

### 1. 기술 정확성

- [HIGH] N20·R29·E04 · 초안은 검증기가 테스트 수행 주장을 일반적으로 막는다고 가르친다. 커밋 검증에는 그 규칙이 없고, PR은 제목·Why·What에서 일부 표현을 검사한 뒤 How to Test를 정해진 안내로 교체한다. · 근거 `concept-map-draft-v0.1.json:434`, `:736`, `:1317`, `learning-v0.7.md:761` · “커밋과 PR의 형식을 각각 검사합니다. PR의 제목·Why·What에서는 일부 테스트 수행 표현을 거르고, How to Test는 실행 권장 문구로 바꿉니다. 변경 사실과 일치하는지는 사람이 확인합니다.” [검증기 원문](https://github.com/hyun02063185-AX-beginner/Codyssey_B3-2/blob/be21c4994a93bc943a6783ea380c50f61aa7c45b/ai_gitgen/validators.py#L13)
- [MED] N09·R04·N11·C03 · 캡처를 끄면 항상 터미널에 쓴다는 설명은 재현 환경에 한정된다. B3-2는 변경이 없어도 0을 반환하며, 잘못된 CLI 인수는 `main()`의 오류 처리에 들어가기 전에 `argparse`에서 종료될 수 있다. · 근거 `concept-map-draft-v0.1.json:196`, `:238`, `:814`, `:1473` · “B3-2는 stdout·stderr를 각각 파이프로 받아 문자열로 읽습니다. 캡처와 별도 리디렉션이 없으면 Git은 부모의 출력 대상을 이어받습니다.” 종료 코드 설명에는 변경 없음 0과 처리한 미션 오류 1을 명시한다. [Python subprocess](https://docs.python.org/3/library/subprocess.html#subprocess.run), [Python argparse](https://docs.python.org/3/library/argparse.html#exit-on-error), [미션 main.py](https://github.com/hyun02063185-AX-beginner/Codyssey_B3-2/blob/be21c4994a93bc943a6783ea380c50f61aa7c45b/main.py#L26)
- [MED] N03·N04·N07·R08~R11·C01 · diff를 ‘바뀐 줄만’으로 설명하고, `--cached`의 기준을 항상 마지막 커밋으로 고정한다. 첫 커밋 전에도 미션 코드는 작동하며, 같은 파일을 `add`한 뒤 다시 수정하면 두 diff에 각각 차이가 생긴다. · 근거 `concept-map-draft-v0.1.json:50`, `:84`, `:930`, `:1445` · “텍스트 diff는 바뀐 줄과 주변 문맥을 보여 줍니다. `--cached`는 기본적으로 `HEAD`와 비교하며, 첫 커밋 전에는 스테이징된 변경 전체를 보여 줍니다.” [Git diff 공식 문서](https://git-scm.com/docs/git-diff), [미션 수집기](https://github.com/hyun02063185-AX-beginner/Codyssey_B3-2/blob/be21c4994a93bc943a6783ea380c50f61aa7c45b/ai_gitgen/git_collector.py#L59)
- [MED] N12·N18·N19·R13·R20·R26 · 옵션 값이 JSON의 ‘키’가 된다는 문장, API 실패가 두 종류라는 설명, ‘30초 안에 응답’이라는 표현이 코드와 어긋난다. · 근거 `concept-map-draft-v0.1.json:261`, `:388`, `:410`, `:1126`, `:1257` · “모델명과 선택한 생성 옵션은 정해진 JSON 키의 값에 들어갑니다. API 주소는 전송 목적지입니다. 네트워크 호출에는 30초 타임아웃을 지정하고 프로그램 자체 재시도는 하지 않습니다. `HTTPError`는 상태 코드를 담은 `APIError`로 바꾸며, 연결·시간 초과와 JSON 파싱·응답 구조 오류도 각각 처리합니다.” [미션 API 클라이언트](https://github.com/hyun02063185-AX-beginner/Codyssey_B3-2/blob/be21c4994a93bc943a6783ea380c50f61aa7c45b/ai_gitgen/ai_client.py#L26), [Python urllib.request](https://docs.python.org/3/library/urllib.request.html#urllib.request.urlopen), [Python urllib.error](https://docs.python.org/3/library/urllib.error.html#urllib.error.HTTPError)
- [MED] N21·N23·N24·N29·R21·R33·C07 · 요청과 응답 JSON의 키가 섞여 있고, HTTPS의 보호 범위와 `max_tokens`의 효과가 단정적이다. · 근거 `concept-map-draft-v0.1.json:456`, `:505`, `:528`, `:667`, `:1167`, `:1400`, `:1525` · “요청은 `model`과 `messages`를 담고, 응답에서는 `choices[0].message.content`를 읽습니다. HTTPS는 서버 신원을 확인하고 전송 내용을 보호합니다. API 키는 서비스에 제시하는 자격 증명입니다. 서비스가 `max_tokens`를 적용하면 초안이 중간에 끊길 수 있으며, 이 코드는 반환된 글을 검사합니다.” [JSON 표준](https://www.rfc-editor.org/rfc/rfc8259.html), [HTTPS 표준](https://www.rfc-editor.org/rfc/rfc9110.html#section-4.2.2), [미션 응답 추출 코드](https://github.com/hyun02063185-AX-beginner/Codyssey_B3-2/blob/be21c4994a93bc943a6783ea380c50f61aa7c45b/ai_gitgen/ai_client.py#L42)

### 2–4. 선정·관계·비교 카드

- [HIGH] N01~N07·T2 · 두 diff와 Git의 세 칸이 별도 연결 성분에 있다. 기본 보기에서는 N03~N07이 Git 프로그램·Python에서 끊긴다. T2가 짚는 `JSON → HTTP` 선도 없으며, ‘diff 줄만 받는다’는 답은 브랜치·상태·파일명도 보내는 코드와 어긋난다. · 근거 `concept-map-design-v0.1.md:135`, `:295`, `concept-map-draft-v0.1.json:891`, `:1007`, `:1214` · Git 프로그램과 두 diff를 명령 소속 관계로 연결하고, T2는 실제 지도에서 짚을 수 있는 선을 사용한다. 답은 “저장소 파일을 직접 읽지 않고 Python이 요청에 담은 변경 문맥을 받습니다”로 고친다. [미션 문맥 구성 코드](https://github.com/hyun02063185-AX-beginner/Codyssey_B3-2/blob/be21c4994a93bc943a6783ea380c50f61aa7c45b/ai_gitgen/security.py#L21)
- [MED] N02·N15·N26/E03 · 31개로 L0 상한 30개를 넘고, 기본 화면에 29개가 표시된다. 민감정보 검사는 외부 전송 여부를 설명하는 핵심인데 기본 보기에서 빠지고, `rest-api`는 확장 밖의 일반 용어 링크에도 노출된다. · 근거 `concept-map-design-v0.1.md:29`, `:63`, `:342`, `concept-map-draft-v0.1.json:600`, `captures/capture-log.txt:49` · N02를 N01 설명에 합쳐 30개로 맞추고, N15와 R15는 기본 보기에서 확인할 수 있게 한다. REST·CRUD는 E03과 Side Quest B에 둔다.
- [MED] R12·R24·T1/T4 · R12의 `전달`은 상태가 작업 폴더로 전달되는 것처럼 읽힌다. R24의 `JSON → API / 제약`은 API가 구조를 정한다는 설명과 방향이 반대다. T1의 N13에는 C02가, T4의 N16에는 C07이 뜨지 않는다. · 근거 `concept-map-draft-v0.1.json:969`, `:1214`, `:1460`, `:1525`, `concept-map-design-v0.1.md:294`, `src/missionConceptMap/ConceptMapDetailPanel.tsx:45` · R12를 유지한다면 “작업 상태를 요약”하는 역할로 표시한다. R24는 `API → JSON / 제약`으로 맞춘다. 시연은 T1에서 N10 또는 N11, T4에서 N21을 추가로 연다.
- [LOW] C05·C06·C07 · C05의 REST 정의가 HTTP 위의 설계로 한정되고, C06은 본 미션보다 Side Quest의 CRUD 학습에 가깝다. · 근거 `concept-map-draft-v0.1.json:1500`, `:1513`, `:1525` · C05는 REST를 아키텍처 스타일로 정의한다. C06을 Side Quest에 두면 열 번째 카드는 실제 사용 기술인 **HTTPS의 전송 보호와 API 키의 요청 자격 확인**에 쓸 수 있다. C07은 “API의 JSON 구조와 초안 글의 형식”으로 제목을 본문에 맞춘다. [Fielding의 REST 원문](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm)

### 5. 시각·Map-first

- [HIGH] 390px 기본 화면·360px R29 · 기본 패널 닫힘과 모바일 하단 시트는 확인했다. 390px 전체 맞춤에서는 노드 제목이 약 3px로 읽기 어렵고, 360px R29 선택에서는 ‘출력 검증’ 노드와 강조선 양끝이 잘린다. · 근거 `captures/01-default-390.png`, `captures/05-mobile-relation-360.png`, `src/missionConceptMap/ConceptMapCanvas.tsx:66`, `:85`, `docs/mission-guides/mission-ui-standard.md:49` · 모바일에서 읽을 수 있는 영역 진입을 바로 제공하고 전체 맞춤도 유지한다. R29는 양 끝점으로 이동할 수 있게 보여 준다. 같은 좌표에서 360·390px 기본·선택·닫힘 상태를 다시 확인한다.
- [MED] R07·테마 증빙 · 1440px에서 R07 이름표가 세로로 돌아가 있다. Indigo·Paper·Signal PNG 세 장은 픽셀 비교 결과 동일했다. 캡처는 저장값을 주입하고 실제 DOM 테마 적용 여부는 확인하지 않는다. · 근거 `captures/02-git-python-rel-1440.png`, `captures/07-theme-*-1280.png`, `capture.mjs:44`, `src/accentTheme.ts:23` · R07 이름표를 짧게 하고 가로 구간에서 읽히도록 배치한다. 테마별 `data-accent-theme`와 실제 토큰 적용을 확인한 뒤 다시 캡처한다.

### 6–8. 왕복·용어·구현 범위

- [HIGH] 출발 주소 `ret`·`from-lab` · v0.7의 정상 주소에 두 키 중 하나가 있으면 시안의 `origin()`이 출발 문맥 전체를 버린다. 그대로 통합하면 Side에서 지도에 다녀올 때 원래 화면으로 돌아가는 링크를 잃을 수 있다. 단위·관점만 있는 캡처 사례는 v0.7 규칙과 일치한다. · 근거 `preview/navigation.ts:19`, `:53`, `src/b32Story/routeV07.ts:32`, `:90`, `src/b32Story/B32StoryV07.tsx:120`, `:168` · `readStoryV07`의 정상 정규 주소를 기준으로 두 키를 보존한다. Main→Side→지도, Lab→스토리→지도, 관점 허브 왕복을 테스트한다.
- [MED] `b32-map`·`detail` · 시안은 용어 화면을 대신하는 페이지에서 첫 번째 `b32-map` 값을 읽는다. 실제 복귀 컴포넌트의 중복·길이·정규 주소 검사는 미검증이다. `detail` 보존은 C카드에만 적용되어 `node=N26&detail=E03`은 정규화 때 접힌다. · 근거 `preview/main.tsx:12`, `preview/navigation.ts:70`, `:78`, `capture.mjs:73`, `src/missionConceptMap/ConceptMapDetailPanel.tsx:79` · 정식 용어 화면에서 키 하나와 정규 지도 상태를 검사한다. 확장 직접 링크를 지원한다면 노드 소속을 확인해 E카드도 보존한다.
- [MED] N09·N10·N24·R22·`safe-mode` · `stdin-stdout`은 파이프 자체나 `stderr`의 정의가 아니다. `authentication-token`은 인증 뒤 제시하는 토큰 항목이라 이 미션의 API 키와 같은 뜻으로 읽힐 수 있다. `safe-mode` 불일치는 기존 v0.7 `context`에 남아 있다. · 근거 `concept-map-draft-v0.1.json:196`, `:217`, `:528`, `:1174`, `src/data/generated/glossary.json:1`의 해당 ID, `learning-v0.7.md:392` · N09에서 표준 입출력 링크를 빼고 N10에서는 관련 용어로만 둔다. N24·R22는 `api-key`를 사용한다. `safe-mode`는 설계서 D-6의 별도 유지보수로 처리한다.
- [MED] §9·빌드/회귀 · 공통 엔진은 재사용할 수 있다. 현재 초안 검증은 좌표 키의 존재를 보지만 연결 성분, 경로 좌표·종점·교차, 생성 용어사전의 ID 실재는 확인하지 않는다. 자료 등록을 전역 적용하면 v0.2 검토 모드의 ‘준비 중’ 기대값이 달라진다. · 근거 `concept-map-design-v0.1.md:300`, `validate_draft.py:14`, `:29`, `scripts/mission_concept_map_common.py:69`, `package.json:7`, `playwright/b32-story-web.spec.ts:3`, `:11` · 정식 JSON 검증을 `data:build`에 등록하고 연결성·고정 경로·v0.7 주소·생성 용어 ID를 검사한다. 지도 라우트와 메뉴 등록의 `b32V07` 적용을 명시하고, 해시 주소·새로고침·뒤로가기·실제 용어 복귀·v0.2 표시를 회귀 범위에 포함한다.

VERDICT: NEEDS_FIX
RESULT_END

</details>

## 재확인 1 — 2차 반영 확인 (2026-12-03)

`validate_draft.py` PASS, 핵심 30·관계 35·비교 10, 교차·겹침·카드 관통 0을 Codex가 다시 확인. **RESOLVED 7 · OPEN 8 · 신규 1** → `NEEDS_FIX`.

| 항목 | 판정 | Claude 반영 |
| --- | --- | --- |
| 출력 검증 · 파이프/종료 코드 · 선정 · R12/R24/T1/T4 · `ret`/`from-lab` · 용어 | RESOLVED | — |
| C01 — add 뒤 다시 고친 경우가 같은 줄처럼 읽힘 | OPEN | "add한 부분은 --cached에, 새로 고친 부분은 git diff에"로 교체 |
| R13·N19 — 생성 파라미터는 옵션으로만, 요청 전 설정 검사 실패 누락 | OPEN | R13 문장, N19에 설정 검사 실패(주소·모델·키·범위) 추가 |
| N24 요약 — "누구인지 확인" | OPEN | "요청할 자격을 증명하는 비밀 값"으로 |
| T2 — `Git → 운영체제 → subprocess`는 R02·R01을 거꾸로 읽음 | OPEN | 화살표 방향대로 R03→R04→R05 경로로 교체 |
| 모바일 390 기본·360 R29 | OPEN | Owner 결정 D-9로 유지(아래 재확인 2에서 타당 판정) |
| R07 세로 이름표 | OPEN | 엔진 규칙(경로 길이 가운데에 선을 따라 씀)과 가로 경로 불가 사유를 설계서 §10에 기록 |
| 실제 `b32-map` 복귀 | OPEN | Phase C 범위로 유지(재확인 2에서 타당 판정) |
| §9 — 공개 라우트에도 `b32V07` 한정인지 | OPEN | 라우터·메뉴 모두 `b32V07` 한정 명시 |
| 신규: 빈 선 경로가 검증 통과 | OPEN | 점 2개 미만 경로를 실패로. 변형 사본으로 FAIL 확인 |

## 재확인 2 — 최종 (2026-12-03)

RESULT_BEGIN

- **RESOLVED · C01** — 이미 스테이징한 변경과 이후 작업 폴더에서 수정한 변경이 각각 어느 diff에 나타나는지 구분했다.
- **RESOLVED · R13·N19** — 생성 파라미터는 CLI 옵션으로만 받으며, 요청 전 설정 검사 실패도 `APIError`에 포함했다.
- **RESOLVED · N24** — API 키를 서비스에 요청할 자격을 증명하는 값으로 설명한다.
- **RESOLVED · T2** — 시연 경로가 R03→R04→R05부터 실제 관계의 방향과 일치한다.
- **RESOLVED · §9** — 공개 라우트와 학습자료 메뉴를 모두 `b32V07`에 한정했다.
- **RESOLVED · 빈 경로 검사** — 원본은 PASS, R29 경로만 메모리에서 `[]`로 바꾼 경우는 FAIL을 확인했다.
- **RESOLVED · §10 R07 기록** — 세로 이름표와 상세 패널에서 같은 이름을 읽을 수 있다는 점을 기록했다.
- **OPEN · 모바일 D-9** — 첫 화면 방식은 두 시안을 비교해 Owner가 결정할 항목으로 남기는 것이 타당하다.
- **OPEN · 실제 `b32-map` 복귀** — 정식 용어 화면에서의 복귀와 주소 검증은 Phase C에 남기는 것이 타당하다.

VERDICT: READY_FOR_OWNER
RESULT_END

## Phase C — Codex 웹 구현 보고 (2026-12-03)

작업지시: [codex-brief-c.md](codex-brief-c.md). Codex(`gpt-6.2-sol` high)는 같은 pane `w1:p8`에서 `-s workspace-write -a on-request --no-daemon`으로 다시 시작했고, Full Access는 쓰지 않았다. 권한 상승 요청도 없었다. Codex 샌드박스에서 막힌 vitest·vite·Playwright는 Claude가 샌드박스 밖에서 실행했다(아래 Claude 판정).

<details><summary>Codex RESULT 원문</summary>

RESULT_BEGIN
FILES:
- src/b32ConceptMap/paths.ts — 지도 경로와 스토리 출발 쿼리 생성.
- src/b32ConceptMap/navigation.ts — 승인 시안의 탐색 로직과 b32-map 복귀 검증.
- src/b32ConceptMap/B32ConceptMap.tsx — 공통 엔진 연결.
- src/b32ConceptMap/B32MapReturn.tsx — 용어 상세에서 지도와 스토리로 복귀.
- src/b32ConceptMap/conceptMap.css — 승인된 영역 색과 선택 대비 적용.
- src/App.tsx — 지도 라우트와 용어 상세 복귀 컴포넌트 지연 로딩.
- src/missionLearning.ts — B3-2 학습자료를 스토리 → 개념지도 → 가이드 순서로 등록.
- src/b32ConceptMap/navigation.test.ts — 데이터 무결성, 주소 정규화, 복귀, 학습자료 등록 검증.
- playwright/b32-concept-map.spec.ts — 지도, 모바일, 스토리·용어 왕복, 새로고침·뒤로가기 검증 16개.

ENGINE_IMPACT: src/missionConceptMap 변경 0건. git diff --exit-code와 git ls-files --others로 확인.

STORY_TOUCH:
src/b32Story/B32StoryV07.tsx
import { storyConceptHref } from '../b32ConceptMap/paths';
      <LearningFocusNav missionId="main-m06" active="story" compact storyHref={storyHref(current)} conceptHref={storyConceptHref(storyHref(current).slice(storyPath.length + 1))}>
src/b32Story/B32HubV07.tsx
import { storyConceptHref } from '../b32ConceptMap/paths';
    <LearningFocusNav missionId="main-m06" active="story" storyHref={hubHref(lens)} conceptHref={storyConceptHref(parsePath(hubHref(lens)).search?.slice(1) ?? '')}><PresentationThemeSelector/></LearningFocusNav>

MODE_GATING: production·development·b32-v07에서만 지도 라우트, 학습자료 항목, 용어 복귀를 활성화한다. v0.2·review·v0.4~v0.6에서는 세 진입점이 제외되는 것을 코드로 확인했다. reviewMode.ts와 paths.ts 모두 자체 import가 없어 순환 의존성이 없다.

ROUTES: App에서 흐름 시안 → Practice Lab → 개념지도 → 스토리 순으로 등록했다. 지도·스토리·Lab 경로가 각각 달라 충돌하지 않는다. b32-story와 b32-map이 함께 유효하면 용어 상세에 스토리 복귀 안내와 지도 복귀 안내가 모두 표시된다. 지도 출발 정보가 있으면 지도 안내에 해당 스토리로 바로 돌아가는 링크도 표시된다. 실제 화면 검증은 대기 중이다.

TESTS:
- npx.cmd tsc -b — PASS.
- python -B -X utf8 scripts/validate_b32_concept_map.py — PASS. 노드 30, 관계 35, 비교 10, 확장 4.
- git diff --check, 신규 파일 7개 공백 검사, git status --short — 확인 완료.
- B32_V07=1 npx.cmd playwright test playwright/b32-concept-map.spec.ts --list — 16개 확인. 별도 spec 타입 검사에서는 @types/node 부재로 process 타입 확인이 막혔다.
- npx.cmd vitest run src/b32ConceptMap/navigation.test.ts --mode development — Vite 설정 로딩 중 esbuild spawn EPERM. Vitest·Vite 빌드·Playwright 브라우저 실행은 Claude 실행 필요. 개발 서버는 시작하지 않았다.

OPEN_ISSUES: 정식 데이터 검증에서 발견된 문제 없음. 다른 모드의 제외 동작, 실제 브라우저 왕복, 독립 시각 QA는 검증 대기 중이다.
RESULT_END

</details>

### Claude 독립 판정

| 항목 | 결과 |
| --- | --- |
| 보호 범위 | `src/missionConceptMap/**` 변경 0. v0.7 두 파일은 import 1줄 + `conceptHref` prop 1개. 다른 미션·용어사전·데이터 변경 0 |
| 시안과의 일치 | `navigation.ts`는 시안과 import 경로·정식 데이터·`readMapReturn` 추가만 다르다. `conceptMap.css`는 시안 규칙에서 배너만 뺐다 |
| 모드 한정 | 라우트·학습자료·`b32-map` 복귀가 모두 `b32V07`(production·development·b32-v07)에서만 열린다. v0.4·v0.5·v0.6·review 서버에서 "준비 중" 유지·지도 노드 0·복귀 0을 확인했고, v0.2 spec도 통과했다 |
| 번들 | 지도 데이터는 지연 로딩 청크에만 있고 첫 화면·스토리 번들에는 없다 |
| 실제 화면 | `qa.mjs` 94/94 · Codex spec 16/16 · v0.7 spec 26/26 · 공개 빌드 spec 33/33 (자세한 내용은 [README.md](README.md)의 Phase C 절) |
