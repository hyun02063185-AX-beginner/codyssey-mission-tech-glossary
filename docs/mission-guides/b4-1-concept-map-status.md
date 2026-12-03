# B4-1 개념지도 — 상태·재개 기록

> B4-1(`main-m07`) **미션 개념지도**의 진행 상태와 재개 정보다. 미션 스토리는 [별도 상태 문서](b4-1-status.md)에서 제작 종료(`RELEASE_GATE = PASS`, 2026-12-02)되었고, 개념지도는 독립된 신규 제작 작업으로 관리한다. 형식은 [미션 시작 게이트 §7](mission-start-gate.md#7-환경-독립-재개-계약).

## 현재 상태

| 항목 | 값 |
| --- | --- |
| Updated | 2026-12-03 · **C4 정식 배포 준비** (C3 GPT 검토·Owner 화면 검수 완료) |
| 미션 | B4-1 — 컴퓨터가 알아서 자기 상태를 점검하게 만들기 · 저장소 ID `main-m07` |
| Notion | 미션 카드 [B4-1](https://app.notion.com/p/3d462d4e03808133b4ebc6d921d56d7e) 하위 "B4-1 개념지도 C1"·"C2"·"C3" 페이지(사람이 읽는 검토본, C4 기록은 C3 페이지) · 표준 [v1.3](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) |
| 이 저장소 | branch `content/b41-concept-map-plan` · base `main` `bfcac4efc8e1c6c6471933b816f244c80f7dc19b` · C4 기준 HEAD `e2116ea`(원격 push 확인) · HEAD = 이 파일을 담은 커밋 |
| 미션 저장소 | [Codyssey_B4-1](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1) `76571114` (읽기 전용 참조) |
| 단계 | C1·C2·C3 승인 · **C4 배포 준비 완료 → Owner PR 생성·병합·Pages 공개 대기** |
| 게이트 | `START_GATE = PASS` · C1 승인 · `CONTENT_GATE = PASS` · `VISUAL_DESIGN_GATE = PASS` · **`VISUAL_QA_GATE = PASS`(Claude 1차 → GPT 구현 검토 → Owner 실제 화면 검수, 2026-12-03)** · `RELEASE_GATE` 대기 · **`READY_FOR_B41_CONCEPT_MAP_RELEASE`** |
| Push / 병합 / 공개 | C1~C3 push 완료(`origin/content/b41-concept-map-plan` = `e2116ea`) · C4 커밋 push 대기 · main 병합·Pages 공개는 Owner(Claude·Codex 금지) |
| Owner 확인 | 저장소 루트 `npx vite --port 5190 --strictPort` → `http://localhost:5190/#/missions/main-M07/story/concepts` |

### C2 승인 기록 (2026-12-03)

Owner가 C2 원고(`concept-map-c2-draft.json`·화면 원고 v0.1)와 시각 시안(`reports/b41-concept-map-c2/preview/`·`captures/`)을 확인하고 C3 진행을 승인했다 → `CONTENT_GATE = PASS`, `VISUAL_DESIGN_GATE = PASS`. 조건: GPT C2 검토 보완사항(기술 설명 5·시각화 7)을 구현에 반영하고 승인된 전체 디자인·구조를 보존한다. 결정 항목 D-1~D-8은 시안대로 진행하되 D-5(Domain `linux`)·D-6(짧은 선 이름표)·D-7(범례 문구)은 C3에서 아래처럼 처리했다.

## C3 정식 웹 구현 결과

### 구현

| 영역 | 내용 |
| --- | --- |
| 데이터 | `data/mission-story-maps/main-m07/concept-map.json` — C2 승인 데이터 승격(`reports/b41-concept-map-c3/promote-data.mjs`). 노드·관계·비교·확장 ID, 용어 ID, 스토리 장면, 고정 배치 그대로. 바뀐 것은 `mapId`(`…-c2-draft` → `main-m07-concept-map`)와 GPT 기술 보정 문장 10곳뿐(아래) |
| 지도 | `src/b41ConceptMap/` — `B41ConceptMap.tsx`(엔진 재사용) · `navigation.ts`(상태 주소 정규화, 스토리 장면 링크 `?scene=1~13`, 용어사전 복귀 `b41-map`) · `B41LearningReturn.tsx` · `conceptMap.css`(시안 미션 CSS + 가독성 보강) · `navigation.test.ts` |
| 경로 | `/missions/main-M07/story/concepts`(`App.tsx`, B1-1·B6-1과 같은 lazy 라우트) · 용어사전 상세의 B4-1 복귀 링크(지도 데이터가 첫 화면 번들에 들어가지 않도록 lazy) |
| 학습 연결 | `missionLearning.ts` `main-m07`에 개념지도 자료 추가 → 미션 소개 카드 "서버 운영 기술의 역할과 관계"·미션 목록 배지·스토리와 지도의 `학습자료` 메뉴에 개념지도. 스토리 파일(`src/b41Pilot/`)은 변경 없음 |

**학습 연결 확인:** 지도 → 관련 스토리 장면(`STEP n · 제목 →`) · 지도 → 용어사전 상세(`/terms/<id>?b41-map=…`) · 용어사전 → 원래 지도 상태(+ 출발 장면이 있으면 스토리 복귀) · 지도 → 미션 소개(`← 미션`) · 노드·관계·보충·출발 장면 상태 주소 직접 접근과 새로고침 유지, 잘못된 주소는 정리. 시안의 임시 안내 페이지(`OutsidePreview`)는 쓰지 않는다.

### GPT 기술 설명 보완 (데이터 문장 10곳)

| 위치 | 변경 |
| --- | --- |
| N20 monitor.log 요약 | "실행될 때마다 … 덧붙이는" → "기록 단계에 도달해 쓰기에 성공하면 … 한 줄 덧붙이는" |
| N20 설명 | 쓰기 실패 = 점검 오류(ERROR) → 종료 코드 2, **단 같은 실행에 FAIL·PENDING이 있으면 1이 우선** |
| N15 monitor.sh 설명 | "사용률 수집까지 마치면 … 남긴 뒤" → "기록 단계에 도달하면 … 덧붙인다(쓰기에 성공한 경우)" |
| N17 자원 사용률 설명 | "monitor.log 기록에도 들어간다" 앞에 "기록 단계에 도달하면" (디스크 = 루트 `/` 설명은 그대로) |
| N19 종료 코드 설명 | "로그 기록 실패도 점검 오류이므로, FAIL이나 PENDING이 함께 있으면 2가 아니라 1" 추가 |
| N19 확장 "결과가 나가는 세 곳" | "실행마다 값만 담긴 한 줄" → "기록 단계에 도달해 쓰기에 성공한 실행마다" |
| N21 cron 설명 | "결과는 monitor.log에만 남는다" → 남는 것은 값 기록뿐이며 그것도 쓰기에 성공한 실행에만 생김 |
| R20 이름표 | "실행마다 값 한 줄 추가" → **"쓰기 성공 시 값 한 줄 추가"** |
| R20 설명 | "쓰기 실패는 점검 오류(ERROR)로 처리된다" 추가 |
| 비교 카드 cron ≠ logrotate | "실행해 기록이 생기게 하고" → "실행하고(기록은 monitor.sh가 남긴다)" |

개념 23(핵심 20·보충 3) · 관계 28 · 영역 5 · 비교 6 · 확장 7 · 확인 질문 7 유지. 화면 원고 Markdown(C2 v0.1)은 다시 생성하지 않았다 — 문장 변경은 위 표와 `promote-data.mjs`가 기록한다.

### 승인 시안 대비 변경점 (GPT 시각화·사용성 보완)

| # | GPT 보완 | 구현 | 결과(1440 기준) |
| --- | --- | --- | --- |
| 1 | 전체 보기 노드 제목 가독성 | 제목 16→17px·700, 표시 줄 +1px(B4-1 CSS). 23개 제목 모두 카드 안(최대 186 이하) | 전체 보기 화면 제목 12.0px(1920 16.1px · 1280 10.7px) |
| 2 | 기본 관계선 대비 | 기본선 불투명도 .52→.75, 색 `#596b7e`(B4-1 CSS) · 선택 강조 위계 유지 | 영역 배경 위 점선 식별 |
| 3 | 선택 시 관련 노드가 화면 밖 | 엔진 선택 기능 `frameRelated`(B4-1만 켬): 선택 + 관련 카드 경계 상자를 배율 .62~.875로 맞춤 | monitor.sh 관련 8/8 표시(배율 .634) · Agent 5/5 |
| 4 | 모든 관계를 억지로 축소하지 않음 | 배율 하한 .62 — 넘치면 선택 카드 우선으로 일부만 보임 | 1280 monitor.sh 4/8 · 390 Agent 1/5(패널이 아래 43dvh 차지) |
| 5 | 짧은 관계선 이름표 잘림 | 엔진 선택 기능 `labelFallback`: 이름표가 선보다 길면 선 중간 위 가로 글자 · 관계 선택도 양 끝 카드를 .62~.875로 프레이밍 | R09·R10·R14·R08·R20 모두 잘림 없이 배율 .875 |
| 6 | 지도·패널 균형 | 엔진 패널 350px 유지(지도 1054 · 1280에서 894) | 변경 없음으로 충분 |
| 7 | 모바일 전체 보기·읽기 크기 | 전체 보기 .183(390)·.168(360) ↔ 읽기 크기 .875 전환 확인 | 가로 넘침 0 |

그 밖의 조정: 범례 끝 문장은 B1-1 전용 "순서는 Story S3-2에서…" 대신 "작업 순서는 미션 스토리에서 다룹니다…"(D-7) · 상세 패널 장면 링크 이름이 제목을 두 번 쓰지 않도록 `STEP n`·`전체 정리`만 넘김 · 시안 띠·임시 안내 페이지 제거 · 미션 소개 카드 제목은 한 줄에 들어가도록 짧게 정함.

### 공통 엔진 영향 범위 (`src/missionConceptMap/`, 추가형·기본값 불변)

| 파일 | 변경 | 기존 지도(B1-1·B3-1) 영향 |
| --- | --- | --- |
| `conceptMapTypes.ts` | `Domain`에 `'linux'`, `domainLabel.linux='Linux'` | 없음 — 기존 5개 라벨 불변(테스트). `Record<Domain>` 사용처 3곳(Canvas·DetailPanel·검색) 모두 조회만. Python 검증기는 TS 타입을 읽지 않음 |
| `ConceptMapNavigation.tsx` | 선택 필드 `legendNote?`·`frameRelated?`·`labelFallback?` | 없음 — 지정하지 않으면 기존과 같음 |
| `MissionConceptMap.tsx` | 범례 끝 문장 `nav.legendNote ?? 기존 문장` · 두 선택 필드를 캔버스로 전달 | 없음 — B1-1 범례에 S3-2 문장 그대로(브라우저 확인) |
| `ConceptMapCanvas.tsx` | `frameRelated`(노드·관계 선택 프레이밍, 'related' 카메라 모드) · `labelFallback`(짧은 선 가로 이름표) — 둘 다 기본 false | 없음 — false면 기존 effect·`textPath` 경로 그대로(코드 검토 + B1-1·B2-1·B3-1·B6-1 대표 동작·엔진 Playwright 통과) |

구조 변경·엔진 전면 개편 없음 → 별도 승인 대상 없음. B2-1(`b21ConceptExplorer`)·B6-1(`b61ConceptMap`)은 이 엔진을 쓰지 않는다.

### 검증 결과 (2026-12-03, Windows · Chrome)

| 범위 | 명령·방법 | 결과 |
| --- | --- | --- |
| 데이터 | `promote-data.mjs` · `navigation.test.ts` | 개념 23·관계 28 끝점 실존·용어 ID 전부 `glossary.json` 실존·장면 1~13 실존·ID 중복 0·고정 배치 23/28/5·내부 ID 노출 0·무조건 기록 표현 0 |
| TypeScript | `npx tsc -b` | 통과 |
| 단위 | `npx vitest run src/b41ConceptMap src/missionConceptMap src/b11Story src/b21Learning src/missionLearning.test.ts src/missionUI src/b61ConceptMap src/b41Pilot` | 9 파일 175 통과 |
| 빌드 | `npx vite build --outDir <임시>` | 통과(기존 청크 크기 경고만) · `B41ConceptMap`·`B41LearningReturn` 별도 청크 |
| 브라우저 검수 | `node reports/b41-concept-map-c3/qa.mjs`(Claude) | **62/62 PASS** — 1920·1440·1280·390·360, 테마 4종, 주요 개념 9·관계 6 선택, 보충, 확대·축소·이동·전체 보기·읽기 크기, 패널 열기·닫기(Esc·버튼), Tab·Enter, 학습 연결·새로고침 5건, 회귀 7건, 콘솔 오류 0·가로 넘침 0 · 캡처 34장 |
| 엔진·회귀 Playwright | `mission-concept-map{,-stability,-layout}`·`b11-three-pillars`·`b61-concept-map`·`b41-story`·`mission-learning-entry` | 132 중 129 통과 → 기존 spec 1건 기대값 갱신 후 **신규 실패 0** · 남은 2건은 **기존 실패**(아래) |

- **기존 spec 기대값 갱신(의도된 변경):** `playwright/b41-story.spec.ts`의 "follows the mission and lecture links…"가 B4-1 자료를 "미션 스토리"만·개념지도 "준비 중 · 미제공"으로 고정하고 있었다. C3가 바로 이 상태를 바꾸므로 배지 기대값과 개념지도 카드 검사만 고쳤다(학습가이드 미제공 검사는 유지).
- **기존 실패(신규 아님):** `b41-story.spec.ts` "keeps evidence URLs pinned and B3-2 available"·"returns the missing-page notice…" — B3-2 v07 화면(`.b32-v07`)을 기본 모드 서버에서 찾지 못함. 기준 커밋 `3a849c8`의 임시 worktree에서도 같은 2건이 실패함을 확인했다. 테스트 유지보수 과제와 섞지 않았다.

### 남은 문제

| # | 내용 | 판단 |
| --- | --- | --- |
| P1 | 390·360 전체 보기는 지도 전체 맞춤이라 카드 글자가 작다(약 3px) | 엔진 공통 동작(다른 지도와 같음). "읽기 크기"로 .875 전환 확인. 바꾸려면 엔진 변경 = Owner Gate → **C4: 공통 개념지도 유지보수 후보 MAP-MAINT-1** |
| P2 | 관련 개념이 많은 노드(monitor.sh)는 1280·모바일에서 관련 카드 일부만 보임 | GPT 지시("억지로 축소하지 않음")에 따른 하한 .62. 패널 연결 관계 목록에서 모두 선택 가능 → **C4: 공통 개념지도 유지보수 후보 MAP-MAINT-2** |
| P3 | 스토리 장면 → 지도 직접 링크 없음, 스토리 `학습자료` 메뉴의 지도 링크는 출발 장면을 넘기지 않음 | C1 결정(장면별 링크는 후속 유지보수) · 스토리 보호 |
| P4 | D-8 `linux`·`ubuntu` 용어 안내 링크 미배치 | 도움말은 링크를 넣을 수 없음. 용어사전 보강과 함께 후속 |
| P5 | B4-1에서는 사용자가 직접 확대·이동한 뒤 관계를 고르면 카메라를 옮기지 않는다(기존 지도는 전체 맞춤) | 수동 조작 존중. `VISUAL_QA_GATE = PASS`(C4)에서 현행 동작 유지 |
| P6 | 화면 원고 Markdown 재생성 안 함 | 문장 변경 10곳은 이 문서 표와 `promote-data.mjs`에 기록 |
| P7 | C3 Playwright 실행이 기존 증빙 이미지·지표(`reports/` 5개 폴더 185 항목)를 작업 트리에서 다시 썼다 | C3 커밋에는 넣지 않았고 **C4에서 `git restore`로 해결**(아래 C4 절) |

### START_GATE 판정 (C1, 2026-12-03)

PASS — 미션 ID(`main-m07` ↔ B4-1), 실제 미션 수행(필수 13항목 PASS, `76571114`), 승인·공개된 Story(화면 원고 r4 `addfc85`, 공개 `f146015`), Notion 미션 카드·표준 v1.3, 현행 정책(학습 운영 정책·UI 기준 v1.3 Map-first·workflow)이 연결됨. Owner 지시가 범위(교육·관계 설계만)를 정함.
남은 제약 — 공식 미션 원문 전문 미보관 · Owner 학습 체크포인트 없음(지도에 지어 넣지 않음) · 제공 Agent 내부 소스 미확인.

## C4 정식 배포 준비 (2026-12-03)

**Owner 최종 승인:** GPT 구현 검토와 Owner 실제 화면 검수가 끝나 `VISUAL_QA_GATE = PASS`로 확정했다. C4는 기록·정리·빌드 확인만 하며 Codex를 추가로 부르지 않았다. 개념지도·미션 스토리·공통 엔진·용어사전은 C3 승인 상태 그대로다.

| 항목 | 확인 결과 |
| --- | --- |
| main 대비 | `git fetch` 후 `origin/main...HEAD` = 뒤처짐 **0** · 앞섬 4(C1 `9cf3aea` · C2 `3a849c8` · C3 `d708056`·`e2116ea`) + 이 C4 커밋 → **충돌 없이 fast-forward 병합 가능**. 원격 브랜치 = `e2116ea` |
| 병합 범위 | `origin/main...e2116ea` 83 파일 · +6130 −21 — 개념지도 문서·데이터·화면·엔진 추가형 변경·증빙. 다른 미션 콘텐츠·용어사전 변경 없음 |
| 테스트 부산물 복원 | C3 Playwright 실행(2026-12-03 07:49~07:53)이 다시 쓴 `reports/b11-web` 80 · `b61-concept-map` 18 · `b3-1-map-first` 15 · `b3-1-stable-layout` 8 · `mission-learning-entry-ux` 64 = **185 항목**(내용 변경 137 + 줄 끝만 48)을 `git restore`로 HEAD 상태로 되돌렸다. 수정 시각이 모두 그 실행 구간 안이었고, 다섯 폴더 밖의 변경·미추적 파일은 **0**이어서 Owner 작업은 없었다. 복원 후 작업 트리 깨끗함 |
| 정식 빌드 | `npm run build` **통과** — B2-1 무결성 PASS · data:build(용어 523·오류 0·경고 0) · `validate_mission_concept_map` PASS · `validate_b11_concept_map` PASS · `tsc -b` · `vite build`(846 모듈) · B2-1 빌드 검사 PASS. 빌드 뒤 추적 파일 변경 0. `dist/`에 `B41ConceptMap`·`B41LearningReturn` 청크 포함 |
| 검증 재사용 | C3 결과(vitest 175 · 브라우저 검수 62/62 · 엔진·회귀 Playwright 신규 실패 0)를 그대로 쓴다. C3 이후 코드 변경이 없어 전체 회귀·시각 QA는 다시 돌리지 않았다 |

### 공통 개념지도 유지보수 후보 (B4-1 배포와 분리)

| ID | 후보 | 근거 | 범위 |
| --- | --- | --- | --- |
| MAP-MAINT-1 | 모바일 전체 보기 가독성 — 390·360에서 지도 전체 맞춤 배율 .18·.17, 카드 제목 약 3px | C3 P1 · 캡처 `01-default-390/360` | 공통 엔진 첫 화면 배율·모바일 전용 요약 보기. B1-1·B3-1도 같은 동작이므로 지도 전체 공통 과제 · Owner Gate |
| MAP-MAINT-2 | 작은 화면 관계 탐색 — 관련 개념이 많은 노드는 배율 하한 .62에서 일부만 보임(1280 monitor.sh 4/8, 390 Agent 1/5), 모바일 패널이 화면 아래 43dvh 차지 | C3 P2 · 캡처 `04-monitor-1280`·`09-mobile-*` | 관련 카드 순회·미니맵·패널 높이 조정 등. 엔진 변경 · Owner Gate |

두 후보 모두 B4-1 공개를 막지 않는다(읽기 크기 전환·패널의 관계 목록으로 탐색 가능). 기존 테스트 유지보수 과제(MAINT-TEST-1~4)와 섞지 않는다.

## 산출물

| 파일 | 내용 |
| --- | --- |
| [concept-map-c1-design-v0.1.md](../../content/mission-stories/main-m07/concept-map-c1-design-v0.1.md) | A 학습 개념 23(핵심 20·보충 3) · 용어 ID 45 · 용어사전 보강 목록 · B 관계 29(역할 8·포함 3·연관 18)·그리지 않은 선 10·비교 카드 6·확장 카드 7 · C 두 중심·5영역·기본 노출·선택 강조·Story 왕복 · D 강의 시연 5단계·혼자 탐색 질문 6 · E 결정 항목 10 |
| [concept-map-c2-draft.json](../../content/mission-stories/main-m07/concept-map-c2-draft.json) | **C2 정본 데이터** — 엔진 `ConceptMapData` 형식의 화면 문장 전부 + 고정 배치(1916×778). C3에서 `data/mission-story-maps/main-m07/`로 이동 |
| [concept-map-c2-screen-copy-v0.1.md](../../content/mission-stories/main-m07/concept-map-c2-screen-copy-v0.1.md) | 사람 검토용 화면 원고(JSON에서 생성) — 개념 23·관계 28·비교 6·확장 7·확인 질문 7·용어 44 |
| [concept-map-c2-visual-design-v0.1.md](../../content/mission-stories/main-m07/concept-map-c2-visual-design-v0.1.md) | C1 승인·GPT 보정 8건 반영표 · 관계 조정(29→28) · 배치 격자·교차 · 시안 확인법 · 캡처 16장 · 엔진 재사용·C3 제약 · 결정 항목 D-1~D-8 |
| [reports/b41-concept-map-c2/](../../reports/b41-concept-map-c2/README.md) | 검토용 시안 앱(`preview/`)·배치 생성·원고 생성·캡처 스크립트·`captures/` |
| [data/mission-story-maps/main-m07/concept-map.json](../../data/mission-story-maps/main-m07/concept-map.json) | **C3 정본 데이터**(공개 지도가 읽는 파일). 이후 문장 수정은 이 파일에서 한다 — C2 draft JSON은 승인 기록으로 남긴다 |
| [src/b41ConceptMap/](../../src/b41ConceptMap/) | B4-1 지도 화면·주소·용어사전 복귀·미션 CSS·테스트 |
| [reports/b41-concept-map-c3/](../../reports/b41-concept-map-c3/README.md) | 데이터 승격 스크립트·Codex 작업지시·브라우저 검수 스크립트·캡처 34장·`qa-log.txt` |
| 이 파일 | 상태·재개 |
| [b4-1-status.md](b4-1-status.md) | 현재 상태 표에 이 문서로 가는 한 줄만 추가(스토리 기록은 변경 없음) |

**변경하지 않음(C1·C2):** `src/`(공통 엔진 `src/missionConceptMap/` 포함) · `data/`(용어사전·지도 데이터) · `public/` · `scripts/` · `playwright/` · 기존 미션 스토리·공개 개념지도 · B4-1 Story 원고·구현 · 기존 테스트 유지보수 과제(MAINT-TEST-1~4).
**변경하지 않음(C3):** 용어사전 데이터 · B4-1 스토리 원고·구현(`src/b41Pilot/`, 읽기 전용 import만) · 다른 미션 지도 데이터·화면(B1-1·B2-1·B3-1·B6-1) · `scripts/` · `public/` · 기존 테스트(위 기대값 갱신 1건 제외). 바꾼 기존 파일: `src/App.tsx` · `src/missionLearning.ts` · 공통 엔진 4개 파일(추가형) · `playwright/b41-story.spec.ts`(기대값).

## 다음 작업

| 순서 | 담당 | 작업 | 게이트 |
| --- | --- | --- | --- |
| 1 | Owner | C4 커밋 push — `git push origin content/b41-concept-map-plan` | — |
| 2 | Owner | PR 생성 `content/b41-concept-map-plan` → `main` (아래 주소) · 검토 후 병합 | `RELEASE_GATE` |
| 3 | Owner | 병합 뒤 GitHub Pages 배포 확인 — 공개 주소 `https://hyun02063185-ax-beginner.github.io/codyssey-mission-tech-glossary/#/missions/main-M07/story/concepts` | `RELEASE_GATE = PASS` |
| 4 | 별도 작업 | MAP-MAINT-1·2(공통 개념지도 유지보수) · P3·P4 후속 | Owner Gate |

PR 생성: https://github.com/hyun02063185-AX-beginner/codyssey-mission-tech-glossary/compare/main...content/b41-concept-map-plan?expand=1 (base `main` ← compare `content/b41-concept-map-plan`)

## 재개 방법

1. Notion 표준 v1.3 → B4-1 미션 카드 → "B4-1 개념지도 C3" 페이지.
2. `git fetch origin` 후 `content/b41-concept-map-plan` 확인(원격에 없으면 Owner push 전). 이 파일의 HEAD·게이트와 Notion 검토 결과를 대조.
3. 화면 문장 수정은 `data/mission-story-maps/main-m07/concept-map.json`에서 하고 `npx vitest run src/b41ConceptMap`·`qa.mjs`로 다시 확인한다. 공통 엔진 구조 변경·용어 데이터 변경이 필요해지면 먼저 Owner Gate.
4. Herdr: Codex 세션 `codex-b41c3`(pane `w1:p7`)이 살아 있으면 재사용한다(`herdr agent list`). C4는 Codex 호출 없음.
5. 병합·공개 뒤에는 스토리 문서와 같이 S8형 공개 기록(`RELEASE_GATE`)을 이 파일에 남긴다.

## 작업 기록

```txt
# C1 학습 개념 선정·관계 설계
WORK_LEVEL: L2 · LEAD_AGENT: Claude Code (Opus 5.5) · REVIEW_AGENT: GPT → Owner (대기) · Codex 호출 없음(지시대로)
SCOPE: touched = content/mission-stories/main-m07/concept-map-c1-design-v0.1.md(신규), docs/mission-guides/b4-1-concept-map-status.md(신규), docs/mission-guides/b4-1-status.md(한 줄)
       protected = src/·data/·public/·scripts/·playwright/ · 공통 엔진 · 용어사전 · 공개 스토리·개념지도 · main 병합·공개
REUSED_BASELINE: 승인 화면 원고 r4 · 이야기 원고 r1.1 · 대응표 · S1 설계 §6 · B1-1 지도 설계 형식 · 공통 엔진 타입·검증기 읽기
QA_RUN: 용어 ID 45개 glossary.json 실존 확인 · 관계·노드 수 집계 대조 · B4 76571114 설정·스크립트 대조(monitor.sh·config/*·machine-setup.sh) · git diff --check · 상대 링크 확인 · 테스트 실행 없음(문서만)
NOTION: 미션 카드 하위 "B4-1 개념지도 C1" 페이지 · 미션 카드 현재 상태 줄
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 요약 표 숫자 3곳 불일치를 집계 스크립트로 발견해 수정
```

```txt
# C2 교육용 원고 확정·시각 설계
WORK_LEVEL: L3 · LEAD_AGENT: Claude Code (Opus 5.5) · IMPLEMENT_AGENT: 없음(Codex 불필요 판단) · REVIEW_AGENT: GPT → Owner (대기)
HERDR: herdr 0.9.5 설치, `herdr agent list` → server_not_running · 이 세션이 Herdr pane 밖이라 기존 세션 재사용 불가 · 복구 시도 없이 Claude 단독 진행(지시) · Codex 시각 검토 미수행
SCOPE: touched = content/mission-stories/main-m07/concept-map-c2-{draft.json,screen-copy-v0.1.md,visual-design-v0.1.md}(신규), reports/b41-concept-map-c2/(신규), 이 파일
       protected = src/·data/·public/·scripts/·playwright/·vite.config.ts · 공통 엔진 · 용어사전 · 공개 스토리·개념지도 · 공개 라우트 · main 병합·공개
REUSED_BASELINE: C1 설계(9cf3aea, Owner 승인) · GPT 보정 8건 · B4 76571114 monitor.sh·machine-setup.sh·권한 계획·최종 증빙 재확인 · B1-1 고정 배치·미션 CSS 방식 · 공통 엔진 읽기 전용
QA_RUN: layout.mjs 교차·카드 관통 검사(기본 1·보충 +1·관통 0) · render-copy.mjs 용어 44개 실존·내부 ID 노출 0 · 시안 캡처 16장 콘솔 오류 0·가로 넘침 0 · tsc --noEmit 통과(시안은 src 밖) · git diff --check
NOTION: 미션 카드 하위 "B4-1 개념지도 C2" 페이지 · 미션 카드 현재 상태 줄
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 짧은 선 이름표 잘림을 캡처로 발견해 이름표 2개 단축
```

```txt
# C3 정식 웹 구현
WORK_LEVEL: L3 · LEAD_AGENT: Claude Code (Opus 5.5) · IMPLEMENT_AGENT: Codex CLI 0.173.0 (gpt-6.2-sol, high, -s workspace-write -a on-request --no-daemon) · REVIEW_AGENT: Claude(완료) → GPT → Owner (대기)
HERDR: herdr 0.9.5 서버 실행 중, Claude = pane w1:p1 · 기존 Codex 세션 없음 → `pane split --env PATH=(WindowsApps 제외)` 후 `agent start codex-b41c3 --pane w1:p7` · 작업지시 2회(브리프·관계 프레이밍 후속) 모두 `agent prompt --wait` + `agent wait` + `agent read --source recent-unwrapped`로 수거, Owner 개입 0
       Codex 샌드박스(workspace-write)에서 vitest의 esbuild 실행이 EPERM → Codex가 샌드박스 밖 실행 승인을 요청 → Claude가 거절하고 tsc·vitest·vite·Playwright를 Claude가 실행(권한 상승 0, Full Access 미사용) · Codex commit·push 0
ROLE SPLIT: Claude = 데이터 문장 보정(Knowledge Architect)·작업지시·코드 검수·브라우저 검수·기록 / Codex = 엔진 추가 기능·B4-1 화면·라우트·학습 연결·단위 테스트
CLAUDE EDITS ON CODEX OUTPUT: sceneLabel 제목 중복 제거 · 용어사전 복귀 링크 구분점 제거 · 미션 카드 제목 단축 · Playwright 기대값 갱신
SCOPE: touched = data/mission-story-maps/main-m07/(신규), src/b41ConceptMap/(신규), src/missionConceptMap/{conceptMapTypes,ConceptMapNavigation,MissionConceptMap,ConceptMapCanvas}, src/App.tsx, src/missionLearning.ts, playwright/b41-story.spec.ts, reports/b41-concept-map-c3/(신규), 이 파일
       protected = 용어사전 · src/b41Pilot/ · 다른 미션 지도 · scripts/ · public/ · main 병합·Pages
REUSED_BASELINE: C2 승인 데이터·시안·캡처(3a849c8, Owner 승인) · 엔진 기존 테스트 · B1-1 주소·복귀 방식
QA_RUN: tsc -b · vitest 9파일 175 · vite build · qa.mjs 62/62 · Playwright 엔진·대표 회귀(신규 실패 0, 기존 실패 2건은 3a849c8 worktree에서 재현) · git diff --check
NOTION: 미션 카드 하위 "B4-1 개념지도 C3" 페이지 · 미션 카드 현재 상태 줄
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: Playwright 회귀 실행이 기존 reports/ 증빙 137개를 다시 써서 커밋 범위를 경로 지정으로 제한함
```

```txt
# C4 정식 배포 준비
WORK_LEVEL: L2 · LEAD_AGENT: Claude Code (Opus 5.5) · IMPLEMENT_AGENT: 없음(지시: Codex 추가 호출 없음) · 기준 HEAD e2116ea
GATE: VISUAL_QA_GATE = PASS 확정(GPT 구현 검토 + Owner 실제 화면 검수, Owner 지시) → READY_FOR_B41_CONCEPT_MAP_RELEASE
SCOPE: touched = 이 파일만(+ 작업 트리의 테스트 부산물 복원) · protected = 개념지도 데이터·화면·공통 엔진·용어사전·미션 스토리·기존 테스트 · main 병합·배포 없음
MERGE_CHECK: git fetch → origin/main...HEAD 0/4 (+C4) · fast-forward 가능 · 원격 브랜치 e2116ea
RESTORE: reports/ 5개 폴더 185 항목(수정 시각 12-03 07:49~07:53 = C3 Playwright 실행 구간, 그 밖 변경 0) → git restore · 작업 트리 깨끗
QA_RUN: npm run build 통과(B2-1 무결성·data:build·두 지도 검증기·tsc·vite·B2-1 빌드 검사) · 빌드 뒤 추적 파일 변경 0 · C3 검증 재사용(전체 회귀·시각 QA 미반복)
MAINT: MAP-MAINT-1 모바일 전체 보기 가독성 · MAP-MAINT-2 작은 화면 관계 탐색 — 공통 개념지도 유지보수 후보로 분리
NOTION: "B4-1 개념지도 C3" 페이지에 C4 절 · 미션 카드 현재 상태 줄
```