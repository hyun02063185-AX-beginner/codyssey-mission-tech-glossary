# B3-2 REST 사전 학습 시각 개선 r1 — 작업 재개 문서 (RESUME)

> 다른 PC · 새 채팅은 이 문서와 Git 상태로 이어받는다. 기록과 실제가 다르면 `git fetch` 뒤 Git 실측을 따른다.

| 항목 | 값 |
| --- | --- |
| 갱신 | 2026-12-16 · **S0 설계 · 대표 시안 3종 완료(Claude) · Codex 교차 검토 대기 · Owner 시안 검토 대기** |
| 작업지시 | Owner 붙여넣기 “B3-2 REST 사전 학습 디자인 개선” (S0 · 시안 검수 기준 · 공통 기준 보강 · 종료 조건) |
| 저장소 · 브랜치 | `codyssey-mission-tech-glossary` / `content/b32-rest-visual-r1` (worktree `C:/Users/user/glossary-b32-rest-visual`) |
| 기준 | `origin/main` `16b66fb` (PR #68) |
| Push · 병합 | Claude는 로컬 커밋까지. push · main 병합은 Owner. Owner 시안 승인 전 제품 구현 없음 |

## 산출물

- [design-plan.md](design-plan.md) — START_GATE, 현재 화면 측정 · 문제 P1~P9, 장면별 핵심/보조 분류, 대표 시안 3종, **8장 전체 배치 계획**, 공통 기준 보강 제안 A1~A8, Owner 결정 O1~O7
- [mockup/index.html](mockup/index.html) — 현재 ↔ 시안 비교 페이지. 시안 `s1-http.html` · `s5-resource.html` · `s7-sim.html`(+ `shell.css` · `shell.js`), 캡처 `mockup/captures/`, 측정 `mockup/mockup-metrics.tsv`
- [current/](current/) — 현재 8장 캡처 · `current-metrics.tsv`
- 스크립트: `measure-current.mjs`(현재 화면, `npm run dev:b32-v08` 필요) · `capture-mockups.mjs`(시안, file://) · `verify-crud-port.mjs`(시안 `runCrud` ↔ `restCrudV06.ts` 대조)
- [codex-brief.md](codex-brief.md) — Codex 1차 독립 · 2차 교차 검토 지시

## 다시 실행

```bash
npm ci
npm run dev:b32-v08                       # http://localhost:4175 (127.0.0.1 아님)
node reports/b32-rest-visual-r1/measure-current.mjs "$PWD" reports/b32-rest-visual-r1/current http://localhost:4175
node reports/b32-rest-visual-r1/capture-mockups.mjs "$PWD"
node reports/b32-rest-visual-r1/verify-crud-port.mjs
```

Windows(`core.autocrlf=true`)에서는 `?raw` 원고가 CRLF면 화면이 “Lab 03 비교 기록 누락”으로 멈춘다. 작업 사본의 해당 원고 줄 끝만 LF로 맞추고 **스테이징하지 않는다**(이번 작업은 확인 뒤 작업 사본을 다시 되돌렸다).

## 다음 단계

1. Codex 1차(독립) · 2차(교차) 검토 → `codex-review-*.md`, design-plan §8 반영
2. Owner 시안 검토 · O1~O7 결정 (`VISUAL_DESIGN_GATE`)
3. 승인 뒤: (O7) 장면 4 시안 추가 → 8장 구현 → 구현 외 담당 VISUAL_QA → Owner 실제 웹 검수 → 병합
4. A1~A8은 Owner 승인 뒤 공통 기준 개정 PR로 별도 진행
