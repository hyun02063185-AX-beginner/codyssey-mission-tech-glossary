# B3-2 REST 사전 학습 시각 개선 — 작업 재개 문서 (S0 r2) (RESUME)

> 다른 PC · 새 채팅은 이 문서와 Git 상태로 이어받는다. 기록과 실제가 다르면 `git fetch` 뒤 Git 실측을 따른다.

| 항목 | 값 |
| --- | --- |
| 갱신 | 2026-12-16 · **S0 r2: Codex 독립 · 교차 검토 완료 · 반영, 대표 시안 4종(장면 1 · 4 · 5 · 7) · Owner 시안 승인(VISUAL_DESIGN) 대기** |
| 이전 커밋 | `ac2111f` S0 r1(Owner push 확인) |
| 작업지시 | Owner 붙여넣기 ① “B3-2 REST 사전 학습 디자인 개선”(S0) ② “B3-2 REST 디자인 S0 교차 검토”(Codex 교차 검토 · 시안 보완 · 장면 4 시안 · 필수 규격/미적 권장 분리 · 개수 상한 지양) |
| 저장소 · 브랜치 | `codyssey-mission-tech-glossary` / `content/b32-rest-visual-r1` (worktree `C:/Users/user/glossary-b32-rest-visual`) |
| 기준 | `origin/main` `16b66fb` (PR #68) |
| Push · 병합 | Claude는 로컬 커밋까지. push · main 병합은 Owner. Owner 시안 승인 전 제품 구현 없음 |

## 산출물

- [design-plan.md](design-plan.md) — START_GATE, 현재 화면 측정 · 문제 P1~P9, 장면별 핵심/보조 분류, 대표 시안 4종(§4-1~4-4), **8장 전체 배치 계획 · 리드 문장 목적지**, 구현 방침 C1~C3, Codex 교차 검토 요약, Owner 결정 O1~O11
- [cross-review.md](cross-review.md) — Claude · Codex 독립 판단 차이 · Codex 지적 24건별 조치 · 반론 · 장면 4 대조 / [codex-raw.txt](codex-raw.txt) Codex 원문
- [design-principles-proposal.md](design-principles-proposal.md) — 공통 기준 보강 r2: 필수 기술 규격 S1~S7 · 미적 권장 원칙 D1~D8(개수 상한 없음, B3-2 Main 적용 예)
- [mockup/index.html](mockup/index.html) — 현재 ↔ 시안 비교 페이지. 시안 `s1-http.html` · `s4-repeat.html` · `s5-resource.html` · `s7-sim.html`(+ `shell.css` · `shell.js` · `crud.js`), 캡처 `mockup/captures/`, 측정 `mockup/mockup-metrics.tsv`
- [current/](current/) — 현재 8장 캡처 · `current-metrics.tsv`
- 스크립트: `measure-current.mjs`(현재 화면, `npm run dev:b32-v08` 필요) · `capture-mockups.mjs`(시안, file://) · `verify-crud-port.mjs`(시안 `crud.js` `runCrud` ↔ `restCrudV06.ts` 대조) · `verify-manuscript.mjs`(원고 ↔ 시안 화면 + P 원문 대조)
- [codex-brief.md](codex-brief.md) — Codex 1차 독립 · 2차 교차 검토 지시

## 다시 실행

```bash
npm ci
npm run dev:b32-v08                       # http://localhost:4175 (127.0.0.1 아님)
node reports/b32-rest-visual-r1/measure-current.mjs "$PWD" reports/b32-rest-visual-r1/current http://localhost:4175
node reports/b32-rest-visual-r1/capture-mockups.mjs "$PWD"
node reports/b32-rest-visual-r1/verify-crud-port.mjs "$PWD"       # 24,000회 차이 0
node reports/b32-rest-visual-r1/verify-manuscript.mjs "$PWD"     # 132/132
# Codex 교차 검토 (읽기 전용)
codex exec -s read-only -C "$PWD" "$(cat reports/b32-rest-visual-r1/codex-brief.md)" > reports/b32-rest-visual-r1/codex-raw.txt
```

Windows(`core.autocrlf=true`)에서는 `?raw` 원고가 CRLF면 화면이 “Lab 03 비교 기록 누락”으로 멈춘다. 작업 사본의 해당 원고 줄 끝만 LF로 맞추고 **스테이징하지 않는다**(이번 작업은 확인 뒤 작업 사본을 다시 되돌렸다).

## 다음 단계

1. Owner 시안 검토 · O1~O11 결정 (`VISUAL_DESIGN_GATE`) — 비교 페이지 `mockup/index.html`
2. (O10 권장) 장면 4 시안 · r2 변경분만 Codex 짧은 재검토
3. 승인 뒤: 8장 구현(C1 REST 전용 스타일 opt-in · C2 경계 이동 어댑터 · C3 REST 전용 `Crud` 렌더러) → 구현 외 담당 VISUAL_QA(PC 3해상도 × 두 테마 × 패널) → Owner 실제 웹 검수 → 병합
4. 공통 기준 보강 r2는 Owner 승인 뒤 UI 기준 · 제작 가이드 개정 PR로 별도 진행
