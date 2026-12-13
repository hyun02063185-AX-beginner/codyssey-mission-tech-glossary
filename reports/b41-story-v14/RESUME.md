# RESUME — B4-1 미션 스토리 공통 디자인 v1.4 적용 설계

- **Environment:** Windows 11 · PowerShell 7.7 Store판 · Herdr TUI 0.9.5 · Codex CLI 0.177.3 (`gpt-6.2-sol` high, `-s read-only -a never --no-daemon`, pane PATH에서 WindowsApps 제외) · Claude Opus 5.5 Medium
- **Git:** 기준 `origin/main` = `337bb54` (PR #65). 브랜치 `design/b41-story-v14`, worktree `C:/Users/user/b41-story-design`. 메인 worktree(B4-2 `content/b42-story-s0-plan`, 미커밋 21건)는 건드리지 않음
- **단계:** S1 설계. `START_GATE = PASS`, `VISUAL_DESIGN_GATE = PASS` (2026-12-13 Owner 승인)
- **Owner 승인:** 대표 시안 · 디자인 방향 승인, **O1~O12 권고안 채택**. 승인 커밋 `d4624bc`, 대상 `content/mission-stories/main-m07/visual-design/v14/` · `reports/b41-story-v14/design-plan.md`

## 산출물
| 파일 | 내용 |
| --- | --- |
| [design-plan.md](design-plan.md) | 13장면 개선 계획 · 대표 시안 · 공통 CSS/회귀 계획 · 교차 검토 · Owner 결정 O1~O12 · 게이트 |
| [../../content/mission-stories/main-m07/visual-design/v14/](../../content/mission-stories/main-m07/visual-design/v14/README.md) | 대표 장면 5 · 7 · 9 실제 크기 시안 |
| [codex-brief.md](codex-brief.md) · [codex-raw.txt](codex-raw.txt) | Codex 1차 기술 구조 독립 검토 |
| [codex-brief-2.md](codex-brief-2.md) · [codex-review-2.txt](codex-review-2.txt) | Codex 2차 시안 · 설계 표 검토(D5) |
| `measure-current.mjs` · `current/` | 배포 화면(v1.3) 13장면 측정 · 대표 캡처 |
| `capture-mockups.mjs` · `mockup/` | 시안 3장면 × PC 3해상도 × 테마 · 패널 상태 + 1000×720 측정 · 캡처 90장 |

## 다시 실행
```sh
# 저장소 루트에서 (node_modules가 있는 다른 worktree 경로를 첫 인자로 — 이 worktree에는 설치하지 않음)
python -m http.server 4176 --bind 127.0.0.1 &
node reports/b41-story-v14/capture-mockups.mjs <repoWithNodeModules> http://127.0.0.1:4176/content/mission-stories/main-m07/visual-design/v14 reports/b41-story-v14/mockup
node reports/b41-story-v14/measure-current.mjs <repoWithNodeModules> reports/b41-story-v14/current
```
포트 4180~4279는 이 PC에서 예약되어 있다.

## 다음
1. ~~Owner가 O1~O12를 결정하고 시안 방향을 승인~~ 완료(`d4624bc`, `VISUAL_DESIGN_GATE = PASS`)
2. O7에 따라 공통 셸 보완 C1~C9 PR(B3-2 V08 Main 회귀 포함) — 진행 중: 브랜치 `refactor/story-shell-c1-c9`, 기록 [../story-shell-c1-c9/RESUME.md](../story-shell-c1-c9/RESUME.md)
3. 나머지 10장면 화면 원고 자리 배정 · 정보 대응표(`CONTENT_GATE`) → 구현 → `VISUAL_QA_GATE`(구현 담당 이외 판정 + Owner)
