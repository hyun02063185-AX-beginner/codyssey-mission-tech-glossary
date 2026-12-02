# B4-1 개념지도 — 상태·재개 기록

> B4-1(`main-m07`) **미션 개념지도**의 진행 상태와 재개 정보다. 미션 스토리는 [별도 상태 문서](b4-1-status.md)에서 제작 종료(`RELEASE_GATE = PASS`, 2026-12-02)되었고, 개념지도는 독립된 신규 제작 작업으로 관리한다. 형식은 [미션 시작 게이트 §7](mission-start-gate.md#7-환경-독립-재개-계약).

## 현재 상태

| 항목 | 값 |
| --- | --- |
| Updated | 2026-12-03 · **C2 교육용 원고 확정·시각 설계** 시안 작성 (C1 Owner 승인) |
| 미션 | B4-1 — 컴퓨터가 알아서 자기 상태를 점검하게 만들기 · 저장소 ID `main-m07` |
| Notion | 미션 카드 [B4-1](https://app.notion.com/p/3d462d4e03808133b4ebc6d921d56d7e) 하위 "B4-1 개념지도 C1"·"B4-1 개념지도 C2" 페이지(사람이 읽는 검토본) · 표준 [v1.3](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) |
| 이 저장소 | branch `content/b41-concept-map-plan` · base `main` `bfcac4efc8e1c6c6471933b816f244c80f7dc19b` · HEAD = 이 파일을 담은 커밋 |
| 미션 저장소 | [Codyssey_B4-1](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1) `76571114` (읽기 전용 참조) |
| 단계 | C1 승인 · **C2 원고·시각 설계 시안 완료 · GPT 독립 검토 → Owner 검토 대기** |
| 게이트 | `START_GATE = PASS` · C1 승인 · `CONTENT_GATE`·`VISUAL_DESIGN_GATE` 검토 대기 · 구현·공개 없음 · **`READY_FOR_B41_CONCEPT_MAP_VISUAL_DESIGN_REVIEW`** |
| Push / 병합 / 공개 | C1·C2 커밋 Owner push 대기 · main 병합·공개 금지(지시) |

### START_GATE 판정 (C1, 2026-12-03)

PASS — 미션 ID(`main-m07` ↔ B4-1), 실제 미션 수행(필수 13항목 PASS, `76571114`), 승인·공개된 Story(화면 원고 r4 `addfc85`, 공개 `f146015`), Notion 미션 카드·표준 v1.3, 현행 정책(학습 운영 정책·UI 기준 v1.3 Map-first·workflow)이 연결됨. Owner 지시가 범위(교육·관계 설계만)를 정함.
남은 제약 — 공식 미션 원문 전문 미보관 · Owner 학습 체크포인트 없음(지도에 지어 넣지 않음) · 제공 Agent 내부 소스 미확인.

## 산출물

| 파일 | 내용 |
| --- | --- |
| [concept-map-c1-design-v0.1.md](../../content/mission-stories/main-m07/concept-map-c1-design-v0.1.md) | A 학습 개념 23(핵심 20·보충 3) · 용어 ID 45 · 용어사전 보강 목록 · B 관계 29(역할 8·포함 3·연관 18)·그리지 않은 선 10·비교 카드 6·확장 카드 7 · C 두 중심·5영역·기본 노출·선택 강조·Story 왕복 · D 강의 시연 5단계·혼자 탐색 질문 6 · E 결정 항목 10 |
| [concept-map-c2-draft.json](../../content/mission-stories/main-m07/concept-map-c2-draft.json) | **C2 정본 데이터** — 엔진 `ConceptMapData` 형식의 화면 문장 전부 + 고정 배치(1916×778). C3에서 `data/mission-story-maps/main-m07/`로 이동 |
| [concept-map-c2-screen-copy-v0.1.md](../../content/mission-stories/main-m07/concept-map-c2-screen-copy-v0.1.md) | 사람 검토용 화면 원고(JSON에서 생성) — 개념 23·관계 28·비교 6·확장 7·확인 질문 7·용어 44 |
| [concept-map-c2-visual-design-v0.1.md](../../content/mission-stories/main-m07/concept-map-c2-visual-design-v0.1.md) | C1 승인·GPT 보정 8건 반영표 · 관계 조정(29→28) · 배치 격자·교차 · 시안 확인법 · 캡처 16장 · 엔진 재사용·C3 제약 · 결정 항목 D-1~D-8 |
| [reports/b41-concept-map-c2/](../../reports/b41-concept-map-c2/README.md) | 검토용 시안 앱(`preview/`)·배치 생성·원고 생성·캡처 스크립트·`captures/` |
| 이 파일 | 상태·재개 |
| [b4-1-status.md](b4-1-status.md) | 현재 상태 표에 이 문서로 가는 한 줄만 추가(스토리 기록은 변경 없음) |

**변경하지 않음(C1·C2):** `src/`(공통 엔진 `src/missionConceptMap/` 포함) · `data/`(용어사전·지도 데이터) · `public/` · `scripts/` · `playwright/` · 기존 미션 스토리·공개 개념지도 · B4-1 Story 원고·구현 · 기존 테스트 유지보수 과제(MAINT-TEST-1~4).

## 다음 작업

| 순서 | 담당 | 작업 | 게이트 |
| --- | --- | --- | --- |
| 1 | Owner | C1·C2 커밋 push | — |
| 2 | GPT | C2 독립 검토 — 화면 문장의 기술 정확성(보정 8건), 교과서 문체, 배치·교차·두 중심 구분, 캡처 상태 | C2 검토 |
| 3 | Owner | 시안 직접 확인(아래 명령) · 결정 항목 D-1~D-8 | `CONTENT_GATE` · `VISUAL_DESIGN_GATE` |
| 4 | Claude (+Codex 선택) | C3 정식 구현 — Domain `linux` 영향 분석, 데이터 이동, 미션 CSS·어댑터, 라우트 등록(Owner 승인 후) | `VISUAL_QA_GATE`(구현 담당 이외 검수) |

시안 확인: 저장소 루트에서 `npx vite --config reports/b41-concept-map-c2/preview/vite.config.mts` → `http://localhost:5187/#/missions/main-M07/story/concepts`

## 재개 방법

1. Notion 표준 v1.3 → B4-1 미션 카드 → "B4-1 개념지도 C1" 페이지.
2. `git fetch origin` 후 `content/b41-concept-map-plan` 확인(원격에 없으면 Owner push 전). 이 파일의 HEAD·게이트와 Notion 검토 결과를 대조.
3. C2 시각 설계 문서 §8 결정 결과를 반영한 뒤 C3 착수. 화면 문장은 `concept-map-c2-draft.json`을 고치고 `render-copy.mjs`로 원고를 다시 생성한다. 공통 엔진·용어 데이터 변경이 필요해지면 먼저 Owner Gate.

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
