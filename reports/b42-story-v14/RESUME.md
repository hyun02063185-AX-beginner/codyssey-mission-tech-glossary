# RESUME — B4-2 미션 스토리 공통 디자인 v1.4 적용 설계

- **Environment:** macOS (Darwin 24.6) · zsh · Herdr TUI 0.9.5 · Codex CLI 0.177.4 (`gpt-6.2-sol` high, `-s read-only -a never --no-daemon`) · Claude Opus 5.5 Medium · Node 24.24 · Playwright Chromium(headless shell) — `node_modules`는 `~/codyssey-mission-tech-glossary`(main 복제본)에만 설치
- **Git:** 기준 `origin/main` = `db6efb9` (PR #67). 브랜치 `design/b42-story-v14`, worktree `~/b42-story-design`. 이 Mac에는 이전 B4-2 작업 worktree가 없었다
- **단계:** 설계 r2 승인(`a3822d7`, `VISUAL_DESIGN_GATE = PASS`) → 전체 구현 완료, 이어서 [../b42-story-v14-impl/RESUME.md](../b42-story-v14-impl/RESUME.md)
- **금지:** Owner 디자인 승인 전 제품 코드(`src/**`) 구현 · main 병합

## 산출물
| 파일 | 내용 |
| --- | --- |
| [design-plan.md](design-plan.md) | 24화면 개선 계획 · 대표 시안 · CSS 분리 · 보존 · 회귀 계획 · 교차 검토 · Owner 결정 O1~O18 · 게이트 |
| [../../content/mission-stories/main-m08/visual-design/v14/](../../content/mission-stories/main-m08/visual-design/v14/README.md) | 대표 화면 4-4 · 5-2 · 6-2 · SQ-2 실제 크기 시안 |
| [codex-brief.md](codex-brief.md) · [codex-raw.txt](codex-raw.txt) | Codex 1차 기술 구조 독립 검토 |
| [codex-brief-2.md](codex-brief-2.md) · `codex-review-2.txt` | Codex 2차 시안 · 설계 표 검토(D5) |
| `measure-current.mjs` · `current/` | 배포 화면(v1.3) 24화면 × PC 3해상도 측정 · 캡처 |
| `capture-mockups.mjs` · `mockup/` | 시안 4화면 × PC 3해상도 × 테마 · 패널 상태 + 1000×720 측정 · 캡처 |
| `shot.mjs` | 시안 한 장 캡처 도구 |

## 다시 실행
```sh
cd ~/b42-story-design
python3 -m http.server 4176 --bind 127.0.0.1 &
node reports/b42-story-v14/capture-mockups.mjs ~/codyssey-mission-tech-glossary http://127.0.0.1:4176/content/mission-stories/main-m08/visual-design/v14 reports/b42-story-v14/mockup
node reports/b42-story-v14/measure-current.mjs ~/codyssey-mission-tech-glossary reports/b42-story-v14/current
```

## 다음
1. Owner가 O1~O18을 결정하고 시안 방향 승인(D6) → `VISUAL_DESIGN_GATE = PASS`
2. 24화면 원문 ↔ 화면 배치 대응표(`CONTENT_GATE`, B4-1 `placement.json` 방식)
3. 확대 첫 순서: 7-1 · 3-3 · SQ-1(가변 무대 후보) 1280 안 배치 측정
4. 구현(B4-2 전용 CSS 분리, 공통 셸 무변경) → 회귀 → `VISUAL_QA_GATE`(구현 담당 이외 + Owner)
