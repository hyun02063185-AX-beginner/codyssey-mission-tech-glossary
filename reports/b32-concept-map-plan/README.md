# B3-2 개념지도 — Phase A 설계·시안 / Phase C 웹 통합

B3-2(`main-m06`) 미션 개념지도의 작업 기록이다. 재개 방법은 [RESUME.md](RESUME.md)를 본다.

- **Phase A:** 설계와 시각 설계 시안. Owner가 승인했다(`VISUAL_DESIGN_GATE` PASS, 승인 커밋 `c6ccb47`).
- **Phase C:** 승인 설계를 변경 없이 사이트에 통합했다. 아래 Phase C 절을 본다.
- **하지 않은 일:** main 병합·배포.

## Phase C — 웹 통합 (2026-12-03)

### 무엇이 바뀌었나

| 파일 | 담당 | 내용 |
| --- | --- | --- |
| `data/mission-story-maps/main-m06/concept-map.json` | Claude | 승인 초안에서 설계 전용 `kind`·`rationale`만 뺐다([promote-data.mjs](promote-data.mjs)). 노드 30 · 관계 35 · 비교 10 · 확장 4 · 영역 6, 좌표·선 경로는 그대로다 |
| `scripts/validate_b32_concept_map.py` · `scripts/test_validate_b32_concept_map.py` · `package.json` `data:build` | Claude | 빌드 검증 등록. 시안 검증기(`validate_draft.py`)에 다음을 더했다: 승인 개수 · 선 겹침 · 카드 관통 · 관계 없는 경로 검사. 일부러 깨뜨린 변형 16종이 각각 해당 규칙으로 실패하는지 확인했다 |
| `src/b32ConceptMap/` (paths · navigation · B32ConceptMap · B32MapReturn · conceptMap.css · navigation.test.ts) | Codex | 공통 엔진 래퍼, 스토리 출발 검증·관점 결정, `b32-map` 용어사전 복귀, 영역 색 |
| `src/App.tsx` · `src/missionLearning.ts` | Codex | `/missions/main-M06/story/concepts` 라우트 · 용어사전 복귀 · 학습자료 등록. 모두 **`b32V07` 모드에서만** 적용된다 |
| `src/b32Story/B32StoryV07.tsx` · `B32HubV07.tsx` | Codex (D-3 승인) | `LearningFocusNav`에 `conceptHref`를 넘기는 import 1줄 + prop 1개 |
| `playwright/b32-concept-map.spec.ts` | Codex | 지도·모바일·왕복·새로고침·뒤로가기 16건(`B32_V07=1`) |
| [qa.mjs](qa.mjs) · [qa-captures/](qa-captures/) | Claude | 구현과 독립된 실제 화면 QA 94건과 캡처 26장 |

공통 엔진(`src/missionConceptMap/**`) 변경 0. 다른 미션, 용어사전 canonical, v0.7 원고 변경 0.

### 로컬에서 보기

```sh
npm run dev        # data:build 후 vite (development = 공개 v0.7과 같은 조건)
```

`http://localhost:5173/#/missions/main-M06/story/concepts`(포트는 vite 출력 기준)를 연다. 진입 경로는 세 가지다:

- 미션 소개(`#/missions/main-M06`)의 "개념지도 탐색하기 →".
- v0.7 스토리·허브의 `학습자료` 메뉴.
- 위 주소를 직접 연다.

> **이 Windows PC에서만 필요한 준비:** `core.autocrlf=true` 때문에 B3-2 원문이 CRLF로 체크아웃되면 v0.7 스토리가 빈 화면이 된다(`storyEvidence.ts` 예외, 기존 문제). QA를 위해 `?raw`로 읽는 원문 21개의 작업 사본만 LF로 바꿨다. HEAD와 바이트 단위로 같으며 커밋하지 않았다. `git status`에 ` M`으로 보이지만 `git diff`는 비어 있다.

### 검증 결과 (2026-12-03)

| 검증 | 결과 |
| --- | --- |
| `npm run build` (B2-1 검증 · `data:build` · `tsc -b` · vite build · 빌드 점검) | PASS. B3-2 지도 검증 PASS, 지도는 지연 로딩 청크에만 있다 |
| `python3 -X utf8 -m unittest test_validate_b32_concept_map` (scripts/) | 2/2 (변형 16종 포함) |
| vitest — `src/b32ConceptMap` · `src/missionConceptMap` · `src/missionLearning.test.ts` · `src/missionUI` · `src/b32Story` · `src/b41ConceptMap` · `src/b11Story` | 113 통과 · 실패 1건 + 로드 실패 4파일. 실패는 모두 `src/b32Story`의 기존 CRLF 환경 문제다: 증거 원문 길이 차이 26 = CR 26개, 저장소 원문은 LF. 변경 파일과 무관하다 |
| `B32_V07=1` Playwright `b32-concept-map.spec.ts` (Codex 작성) | 16/16 |
| `B32_V07=1` `b32-learning-refine-v07.spec.ts` (v0.7 스토리 회귀) | 26/26 |
| `B32_PUBLIC_RELEASE=1` `b32-public-release` + v0.7 spec (빌드 결과를 Pages 경로로) | 33/33. 같은 빌드에서 스토리 → 지도 → 용어 → 지도 → 스토리 왕복, 오류 0 |
| `B32_V02=1` `b32-story-web.spec.ts` (1280 forest light) | 1/1. 검토 모드에서 개념지도 "준비 중" 유지 |
| v0.4 · v0.5 · v0.6 · review 모드 서버 직접 확인 | 네 모드 모두 "준비 중" 유지 · 지도 노드 0 · `b32-map` 복귀 0 · 오류 0 |
| 기본 모드 회귀 13 spec (B1-1·B4-1·B6-1, 공통 지도 5종, 학습 진입, UI v11, 테마, 용어 화면, B3-1 스토리맵) | 175 통과 · 34 실패. 실패는 모두 `b31-story-map.spec.ts` 한 파일이다. 이 spec이 기다리는 "기존 기업망 전체 구조도 더 보기" 문구가 현재 소스 어디에도 없다(B3-1 화면 개편 뒤 갱신되지 않은 기존 실패). 이번 변경 파일과 무관하다 |
| Claude 독립 QA `qa.mjs` (실제 사이트) | **94/94** — 아래 항목 |

`qa.mjs`가 확인한 것([qa-captures/qa-log.txt](qa-captures/qa-log.txt)):

- **화면 22종:** 승인 시안 01~07을 1920·1440·1280·1000·390·360과 테마 4종에서 다시 찍었다.
  - 모든 화면에서 노드 30개의 좌표가 승인 배치와 일치하고, 제목이 카드 안에 들어간다.
  - 가로 넘침 0, 콘솔 오류 0, 패널·비교 카드·확장 카드가 기대대로 열린다.
  - 선택한 노드는 화면 안에 보이고, 나머지는 흐려진다.
- **조작:** 1440·390·360에서 시작할 때 패널이 닫혀 있다. 확대·축소·읽기 크기·전체 보기·끌어서 이동이 동작한다.
  - 선택해도 카드 좌표가 바뀌지 않는다.
  - 키보드: Enter로 선택, Esc로 닫기, 재열기, Tab으로 지도 노드에 도달.
- **모바일 관계 양 끝(Owner 확인 항목):** 360·390에서 R29의 두 끝 노드는 처음에 화면 밖에 있다. 패널의 끝점 버튼을 누르면 그 노드가 선택되고 화면 안으로 들어온다(`05-mobile-endpoint-360.png`). R24·R07도 같다.
- **스토리 왕복 6종:**
  - 출발 6종: Main(Git), Side A(`ret`), Lab 출발(`from-lab`), Main(AI), Side B, 관점 허브.
  - 경로: 스토리 → 학습자료 메뉴 → 지도 → 노드 선택 → 학습자료 메뉴 "미션 스토리" → 출발 주소 그대로.
  - 전체 허브는 출발 없이 지도로 가고, 허브로 돌아온다.
  - 패널의 관련 단위 링크는 관점을 유지한다. 대체 규칙(`capture` → Python)도 확인했고, Side Quest B로 이동한다.
- **용어 왕복:**
  - 지도(비교 카드 C01 + Side A 출발) → 용어사전 → "B3-2 개념지도로 돌아가기"를 누르면 같은 주소로 돌아오고 C01이 열려 있다.
  - "스토리의 이전 화면으로 돌아가기"는 Side A 단계(`ret` 포함)로 간다.
  - 확장 E03의 용어 링크도 `detail=E03`으로 돌아온다.
- **잘못된 입력:**
  - 복귀 키 중복·비정규 값·외부 URL·5000자 값 → 복귀 안내 없음.
  - 지도 `story=`에 외부 URL·`//`·관점 밖 단위·비정규 순서·중복 키 → 출발을 버리고 메뉴는 허브로 간다.
- **새로고침·뒤로가기:** 선택·관계·카드·출발이 새로고침 뒤에도 유지된다. 없는 노드는 정리된다. 뒤로·앞으로 가기로 직전 선택을 오간다.
- **미션 소개와 회귀:**
  - 학습자료 순서는 story → concepts → guide이고, 개념지도 링크가 맞다.
  - 대표 화면 12개(B1-1·B2-1·B3-1·B4-1·B6-1 지도, B3-2 허브·Main·Side B·Practice Lab, 스토리 용어 복귀, B4-1 용어 복귀, 미션 목록)에서 오류 0, B3-2 지도 복귀 미노출.

QA 실행: `npx vite --port 5191 --strictPort` → `node reports/b32-concept-map-plan/qa.mjs`.

## Phase A 산출물

| 작업지시 산출물 | 위치 |
| --- | --- |
| 개념지도 설계서 (START_GATE 판정 포함) | [concept-map-design-v0.1.md](../../content/mission-stories/main-m06/concept-map-design-v0.1.md) |
| 노드 목록과 선정 근거 | 설계서 §4 (30개, 모두 기본 보기) |
| 관계 목록과 기술적 근거 | 설계서 §5 (35개, 근거 ID 8종) · 비교 카드 10 · 확장 4 |
| 기술 축별 배치 계획 | 설계서 §3 · [layout.mjs](layout.mjs) (교차 0 · 겹침 0 · 카드 통과 0) |
| 미션 스토리·용어사전 연결표 | 설계서 §7 (주소 계약 · 관점 복귀 규칙 · 노드별 연결표 · 미등록 용어) |
| PC·모바일 시각 설계 시안 | [preview/](preview/) · [captures/](captures/) 20장 |
| Codex 독립 설계 검토 | [codex-review.md](codex-review.md) (1차 엔진 분석 · 2차 설계 검토) |
| 구현 범위와 재사용 엔진 | 설계서 §9 (공통 엔진 `MissionConceptMapEngine`, 엔진 변경 0) |
| 미확인 사항 · Owner 결정 | 설계서 §12 · §11 |
| 재개 문서 | [RESUME.md](RESUME.md) |
| 데이터 초안 | [concept-map-draft-v0.1.json](../../content/mission-stories/main-m06/concept-map-draft-v0.1.json) |

## Phase A 시안 여는 법

저장소 루트에서(의존성은 사이트와 같다: `npm ci`):

```sh
npx vite --config reports/b32-concept-map-plan/preview/vite.config.mts
```

브라우저에서 `http://localhost:5188/#/missions/main-M06/story/concepts`를 연다. 필수 시안 다섯 개는 주소로 바로 열 수 있다.

| 필수 시안 | 주소 뒤에 붙일 것 | 캡처 |
| --- | --- | --- |
| ① 기본 전체 지도 | (없음) | `captures/01-default-1920.png` 외 1440·1280·1000·390 |
| ② Git–Python 관계 선택 | `?rel=R07` 또는 `?node=N13&story=unit%3Dgit-result%26lens%3Dgit` | `captures/02-*.png` |
| ③ Python–AI 관계 선택 | `?rel=R29` 또는 `?node=N21` | `captures/03-*.png` |
| ④ 혼동 개념 비교 | `?node=N25&detail=C04` · `?node=N03&detail=C01` · `?node=N01&detail=C10` | `captures/04-*.png` (확장 펼침 `?node=N26&detail=E03`은 `06-extension-1440.png`) |
| ⑤ 모바일 탐색과 상세 패널 | 브라우저 폭 390 또는 360에서 `?node=N13…` · `?rel=R29` · 기본 화면에서 "읽기 크기" | `captures/05-*.png` |

지도 밖으로 나가는 링크(스토리·용어사전)는 시안에 없는 화면이라 "검토용 시안 밖의 경로" 화면이 정식 서비스의 주소를 보여 준다.

## Phase A 검증 명령

| 명령 | 결과 (2026-12-03) |
| --- | --- |
| `node reports/b32-concept-map-plan/layout.mjs` | 1960×804 · 교차 0 · 겹침 0 · 카드 통과 0 (실행하면 JSON의 `layout`을 다시 쓴다) |
| `python reports/b32-concept-map-plan/validate_draft.py` | PASS — 공통 계약(`scripts/mission_concept_map_common.py`) + v0.7 단위·단계 ID와 제목 26개 일치 + 기본 보기 연결성(한 덩어리) + 고정 좌표·선 경로의 시작·끝·직각·교차 + 생성 용어사전 ID 53개 실재 + Git↔AI 직접 관계 0 + 이웃하지 않는 층 직결 0 + REST·서버 기술 용어는 확장에만. 일부러 깨뜨린 사본으로 연결성·경로 검사가 실패하는 것도 확인 |
| `python reports/b32-concept-map-plan/render_tables.py` | 설계서 표 5종을 JSON에서 다시 그림 |
| `node reports/b32-concept-map-plan/capture.mjs .` (시안 서버 실행 중) | 20장 · 콘솔 오류 0 · 가로 넘침 0 · 테마 실제 적용 · 링크 확인 8건(`ret`·`from-lab` 보존 포함) (`captures/capture-log.txt`) |
| `npx tsc --noEmit … preview/main.tsx` | 오류 0 |

사이트 빌드·Playwright 회귀는 실행하지 않았다. 사이트 코드를 바꾸지 않았기 때문이며, Phase C 구현 때 실행한다. 시안 캡처는 구현 담당(Claude)의 확인이며 `VISUAL_QA_GATE`가 아니다.
