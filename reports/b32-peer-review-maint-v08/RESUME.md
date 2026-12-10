# B3-2 v0.8 유지보수 — 동료평가 흐름 개선 · 작업 재개 문서 (RESUME)

> 다른 PC·새 채팅·새 에이전트는 이 문서와 Git 상태로 이어받는다. 대화 기록이나 Herdr 화면에 의존하지 않는다. 기록과 실제가 다르면 `git fetch` 후 Git 실측을 따른다.

## 현재 위치

| 항목 | 값 |
| --- | --- |
| 갱신 | 2026-12-10 · S0 r3 (Claude) |
| 작업지시 | [Notion — B3-2 미션스토리 유지보수 · 동료평가 흐름 개선](https://app.notion.com/p/43262d4e038081cdb543f1d741c76236) · 표준 [v1.3](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) |
| 저장소 · 브랜치 | `codyssey-mission-tech-glossary` / `content/b32-peer-review-maint-v08` |
| 기준 (Base) | main `9620db0417f175d78ea6523942c077ac3aeb525d` (PR #60 개념지도 병합. v0.7 PR #54 포함) |
| 미션 구현 저장소 | `Codyssey_B3-2` main `194a96c` (PR #2 문서 병합. `.py`는 `c8df57c` · `be21c49`와 동일, 변경 금지). r2까지는 `c8df57c` 기준 |
| WORK_LEVEL | L2 (장면 순서 변경 → STORY_GATE부터. 라우팅·광범위 재설계가 필요해지면 L3 재판정) |
| Push · 병합 | r2 `56c2756`는 원격 작업 브랜치에 있음(Claude는 push하지 않음). r3은 Owner 작업지시(2026-12-10)에 따라 Claude가 작업 브랜치에 push. main 병합은 Owner |

## 게이트

| 게이트 | 상태 | 근거 |
| --- | --- | --- |
| START | **PARTIAL → PASS 후보** | Notion 표준·카드, Git AGENTS·RESUME(v0.7·개념지도), 실제 환경·HEAD 확인(아래). 남은 것: Owner의 기준 SHA 승인 확인 |
| STORY | **PARTIAL** (PASS 후보) | 이야기 원고 [story-v0.8-s0.md](../../content/mission-stories/main-m06/story-v0.8-s0.md) r3. 독립 검토 4회(Codex read-only): 1차 22건 → r1, 2차 해소 17 · 부분 6 · 새 높음 3 → r2, 3차(r3 정규식 보강) PASS WITH REVISIONS 3건 → 반영, 4차 PASS. 검토 기록은 원고 §7 한 곳. 남은 것: Owner 결정 D0~D5와 STORY_GATE 판정 승인 |
| VISUAL_DESIGN · CONTENT · VISUAL_QA · RELEASE | 미진행 | — |

## 환경 (2026-12-10 실측)

- macOS (Darwin 24.6.0), zsh. Herdr 0.9.5 (server 0.9.5, 호환). Codex CLI 0.175.0. `gh` 미로그인(원격 PR 조회 불가, `git` HTTPS clone은 가능).
- Lead: Claude Code Opus 5.5, Herdr pane `w1:p1`.
- Review worker: Herdr `b32-story-review` (pane `w1:p4`), Codex `gpt-6.2-sol` high, `-s read-only -a on-request` (화면 하단 `GPT-6.2-Sol high` 확인). 폴더 신뢰 확인 창은 Owner가 직접 선택. 파일 수정·커밋 없음. S1 독립 검토에 재사용 가능.
- 이 Mac에는 glossary 저장소가 없어 2026-12-10 `~/codyssey-mission-tech-glossary`로 새로 clone했다.

## 변경 파일 (S0)

- 추가: `content/mission-stories/main-m06/story-v0.8-s0.md` r2 (이야기 원고 STEP 9 · 세부 13 · 목표 대응표 · 미션 카드 요구 12+보너스 3 대응 · 환경/사실 구분 · 장면 후보 13 · 정정표 F1~F9 · 결정 D0~D5 · 독립 검토 기록)
- 추가: `reports/b32-peer-review-maint-v08/RESUME.md`
- r3 (2026-12-10): 원고 STEP-CONTEXT(정규식 = 모양을 찾는 규칙, 멈춤 vs 가림, 가상 .env · student@example.com, 한계) · STEP-VALIDATE(commit은 일반 검사, pr은 구조 · 테스트 주장 표현 · 불릿 정규식 + 제목 글자 수 일반 검사, 실패 종료 1, How to Test 교체, 사실성 미보장) 보강. §2 공식 평가문항 확보 한 줄, §3 사실 종류, §5 F10 · F11, §6 D0 참고, §7 3 · 4차 검토. STEP · 장면 후보 · D0~D5 변경 없음
- 코드·v0.7 원고·개념지도·다른 미션 변경 0. 실제 AI API 호출 0.

## 보호 영역

미션 구현 저장소 소스, canonical/Atlas, 다른 미션, 공유 UI, 개념지도 관계·데이터, 기존 라우트·deep link, v0.2~v0.7 원고·빌드, `assets/evidence/*`.

## 다음 단계

1. Owner: 결정 D0~D5 + STORY_GATE 판정 승인 (원고 §6).
2. 승인 결과 반영 → STORY_GATE PASS 기록 · 장면 목록 확정.
3. S1: 화면 원고 r1 + 대표 시안(전체 흐름 · `git-result`↔`http-response` · `request-json` 통합) → GPT 독립 교육 검토 → Owner 승인.

## 최소 기록 (표준 §5-A)

```txt
WORK_LEVEL: L2
LEAD_AGENT: Claude Code (Opus 5.5)
REVIEW_AGENT: Codex b32-story-review (gpt-6.2-sol high, read-only) — 4 rounds done (r3: PASS)
SCOPE: story-v0.8-s0.md (r3), RESUME.md / protected: 위 보호 영역
REUSED_BASELINE: 9620db0 (v0.7 + concept map), v0.7 QA 기록
QA_RUN: not run — S0 원고 단계
CONTEXT_HANDOFF: 이 문서 + 브랜치 content/b32-peer-review-maint-v08
USAGE: not measured
TOKEN_WASTE_OBSERVED: none
```
