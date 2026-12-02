# B4-1 개념지도 — 상태·재개 기록

> B4-1(`main-m07`) **미션 개념지도**의 진행 상태와 재개 정보다. 미션 스토리는 [별도 상태 문서](b4-1-status.md)에서 제작 종료(`RELEASE_GATE = PASS`, 2026-12-02)되었고, 개념지도는 독립된 신규 제작 작업으로 관리한다. 형식은 [미션 시작 게이트 §7](mission-start-gate.md#7-환경-독립-재개-계약).

## 현재 상태

| 항목 | 값 |
| --- | --- |
| Updated | 2026-12-03 · **C1 학습 개념 선정·관계 설계** 초안 작성 |
| 미션 | B4-1 — 컴퓨터가 알아서 자기 상태를 점검하게 만들기 · 저장소 ID `main-m07` |
| Notion | 미션 카드 [B4-1](https://app.notion.com/p/3d462d4e03808133b4ebc6d921d56d7e) 하위 "B4-1 개념지도 C1" 페이지(사람이 읽는 검토본) · 표준 [v1.3](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) |
| 이 저장소 | branch `content/b41-concept-map-plan` · base `main` `bfcac4efc8e1c6c6471933b816f244c80f7dc19b` · HEAD = 이 파일을 담은 커밋 |
| 미션 저장소 | [Codyssey_B4-1](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1) `76571114` (읽기 전용 참조) |
| 단계 | **C1 설계 완료 · GPT 독립 검토 → Owner 검토 대기** |
| 게이트 | `START_GATE = PASS`(C1 설계 범위) · `CONTENT_GATE` 미진행 · `VISUAL_DESIGN_GATE` 미진행 · 구현·공개 없음 · **`READY_FOR_B41_CONCEPT_MAP_CONTENT_REVIEW`** |
| Push / 병합 / 공개 | C1 커밋 Owner push 대기 · main 병합·공개 금지(지시) |

### START_GATE 판정 (C1, 2026-12-03)

PASS — 미션 ID(`main-m07` ↔ B4-1), 실제 미션 수행(필수 13항목 PASS, `76571114`), 승인·공개된 Story(화면 원고 r4 `addfc85`, 공개 `f146015`), Notion 미션 카드·표준 v1.3, 현행 정책(학습 운영 정책·UI 기준 v1.3 Map-first·workflow)이 연결됨. Owner 지시가 범위(교육·관계 설계만)를 정함.
남은 제약 — 공식 미션 원문 전문 미보관 · Owner 학습 체크포인트 없음(지도에 지어 넣지 않음) · 제공 Agent 내부 소스 미확인.

## 산출물

| 파일 | 내용 |
| --- | --- |
| [concept-map-c1-design-v0.1.md](../../content/mission-stories/main-m07/concept-map-c1-design-v0.1.md) | A 학습 개념 23(핵심 20·보충 3) · 용어 ID 45 · 용어사전 보강 목록 · B 관계 29(역할 8·포함 3·연관 18)·그리지 않은 선 10·비교 카드 6·확장 카드 7 · C 두 중심·5영역·기본 노출·선택 강조·Story 왕복 · D 강의 시연 5단계·혼자 탐색 질문 6 · E 결정 항목 10 |
| 이 파일 | 상태·재개 |
| [b4-1-status.md](b4-1-status.md) | 현재 상태 표에 이 문서로 가는 한 줄만 추가(스토리 기록은 변경 없음) |

**변경하지 않음:** `src/`(공통 엔진 `src/missionConceptMap/` 포함) · `data/`(용어사전·지도 데이터) · `public/` · `scripts/` · `playwright/` · 기존 미션 스토리·공개 개념지도 · B4-1 Story 원고·구현 · 기존 테스트 유지보수 과제(MAINT-TEST-1~4).

## 다음 작업

| 순서 | 담당 | 작업 | 게이트 |
| --- | --- | --- | --- |
| 1 | Owner | C1 커밋 push | — |
| 2 | GPT | 설계 독립 검토 — 개념 선정, 관계 정확성(설계 §5 E-10 초점), 지도 복잡도, Story 장면 순서를 옮기지 않았는지 | C1 검토 |
| 3 | Owner | 설계 §5 결정 항목 E-1~E-9 판단 | C1 승인 |
| 4 | Claude | C2 지도 원고(화면 문장) · 배치 시안 | `CONTENT_GATE` · `VISUAL_DESIGN_GATE` |

## 재개 방법

1. Notion 표준 v1.3 → B4-1 미션 카드 → "B4-1 개념지도 C1" 페이지.
2. `git fetch origin` 후 `content/b41-concept-map-plan` 확인(원격에 없으면 Owner push 전). 이 파일의 HEAD·게이트와 Notion 검토 결과를 대조.
3. 설계 문서 §5 결정 결과를 반영한 뒤 C2 착수. 공통 엔진·용어 데이터 변경이 필요해지면 먼저 Owner Gate.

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
