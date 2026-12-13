# B4-1 미션 스토리 13장면 v1.4 적용 — 재개 기록

```
STAGE: B4-1 13장면 v1.4 구현 · 독립 QA 완료 → Owner 화면 승인 · GPT 검토 대기
BRANCH: feat/b41-story-v14 (기준 deca0e3 = PR #66)
GATES: START PASS · CONTENT PASS · VISUAL_DESIGN PASS(d4624bc) · VISUAL_QA PASS(Claude 독립) · 신규 회귀 실패 0
NEXT: Owner 화면 승인 → GPT 검토 → main 병합(승인 전 금지)
```

| 문서 | 내용 |
| --- | --- |
| [content-placement.md](content-placement.md) · [placement.json](placement.json) | 13장면 원문 ↔ 화면 배치 대응표(124문장), CONTENT_GATE 기록 |
| [codex-content-check.md](codex-content-check.md) | Codex 독립 대조 지시 |
| [codex-brief.md](codex-brief.md) | Codex 구현 지시(허용 · 금지 범위, 장면별 그림 방식, 시험) |
| [review-r1-to-codex.md](review-r1-to-codex.md) | Claude 독립 QA r1 수정 요청 |
| [visual-qa-r1.md](visual-qa-r1.md) | 13장면 검수 보고 · 측정 · 회귀 · 범위 |

**재현:**
1. worktree에서 `npm run dev`(또는 `npx vite`)로 띄운다.
2. 개요 `/#/missions/main-M07/story`를 연다.
3. 장면은 `?scene=1~13`으로 연다.
4. 시험: `npx vitest run src/b41Pilot src/missionUI`, `PLAYWRIGHT_PORT=<포트> npx playwright test playwright/b41-story.spec.ts`.

Windows 주의: 새 worktree는 작업 사본이 CRLF라서, dev와 vitest 전에 LF로 맞춰야 한다(diff는 0).

**후속 과제(범위 밖):**
- 공통 `useStoryDock`에서 P와 레일이 함께 열린 상태로 전체 페이지 캡처를 하면 P가 닫힌다.
- 390 좁은 그림의 SVG 라벨이 14px이다.
