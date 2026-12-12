# RESUME — 미션 스토리 공통 디자인 표준 개정안 r1

- 작업: 공통 디자인 표준 · 관리 체계 개정 **설계 · 검토** (구현 · 승격 없음)
- Notion: 운영 표준 v1.3 · 「공통 디자인 표준 개정안 r0」(43462d4e0380816ea115fea8f1a4b278)
- Git: 브랜치 `docs/story-design-standard-r1` · base `d53881e`(PR #63 병합) · worktree `../story-design-standard`(힌트)
- 단계: 개정 제안 r1 완료 → **Owner 결정 6건 대기**([proposal-r1.md](proposal-r1.md) §8)

| 산출물 | 파일 |
| --- | --- |
| 종합 제안서(원칙 · 텍스트 최소화 · 문장 · 비교표 · CSS 구조 · 적용 계획 · 체크리스트 · 합의/이견) | [proposal-r1.md](proposal-r1.md) |
| Claude 독립 · 교차 | [claude-independent-r1.md](claude-independent-r1.md) · [claude-cross-r1.md](claude-cross-r1.md) |
| Codex 독립 · 교차 | [codex-independent-r1.md](codex-independent-r1.md) · [codex-cross-r1.md](codex-cross-r1.md) · 지시 [codex-brief.md](codex-brief.md) |

```txt
WORK_LEVEL: L3 (공통 표준) — 이번 단계는 문서 설계만
LEAD_AGENT: Claude Opus 5.5 Medium (교육 · 디자인 · 문장, 종합)
REVIEW_AGENT: Codex GPT-6.2 Sol High (CSS · 컴포넌트 · 회귀) — Herdr dsstd, -s workspace-write -a never --no-daemon, 3턴 모두 Full Access 없음
SCOPE: reports/story-design-standard-r1/** 만. docs/** · src/** · AGENTS.md · 기존 미션 · B4-2 작업 폴더 무변경
REUSED_BASELINE: PR #63 QA(390상태 · 보호 120장) · d53881e
QA_RUN: 없음(설계 단계). 제안된 셸의 바이트 동일성 · 경계 시험은 추출 작업에서
USAGE: 미측정 (Codex 5h 한도 잔여 7% 경고 관찰)
```

다음: Owner 결정 → 표준 문서 개정 PR(Notion v1.4 · 가이드 v1.2 · UI v1.4 · 시작 게이트 · AGENTS) → B3-2 V08 Main 무변경 추출(별도 승인) → B4-1 적용(별도 승인).
