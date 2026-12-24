# RESUME — B4-2 / 학습 재구성 R1 (21 → 12페이지)

- Updated: 2026-12-24
- Repo / Branch / Base: `codyssey-mission-tech-glossary` · `content/b42-linux-learning-r2` · base `b795776`(main) / `Codyssey_B4-2` · `docs/b42-peer-review-r2` · base `87242d8`(main). HEAD는 `git log -1`로 확인
- Notion: [미션 카드](https://app.notion.com/p/3d462d4e038081e4afddc74379e1602b) · 표준 v1.4. 카드는 미션 PR #6을 미병합으로 적고 있으나 Git `main`(`87242d8`)에는 병합되어 있다. Notion은 수정하지 않았다
- Phase / Gate: START PASS(2026-12-11 Owner) · STORY · VISUAL_DESIGN · CONTENT = **R1 Owner 승인 대기** · VISUAL_QA · RELEASE 미진행
- Environment: Windows 11 · PowerShell 7 / Git Bash · Herdr 0.9.5 · Codex CLI 0.179.0 · `gpt-6.2-sol` high · sandbox `workspace-write` · approval `on-request`(Full Access 쓰지 않음) · Node v24.16.0 · 캡처는 설치된 Chrome — 2026-12-24 확인
- WORK_LEVEL L3 · LEAD_AGENT Claude Opus 5.6(지시서 · 독립 검토 · 커밋) · 작성 Codex · REVIEW_AGENT Claude(원고와 시안을 작성하지 않음) · REUSED_BASELINE 증적 `Codyssey_B4-2@6659f45`, v14 셸 · USAGE 미측정

## 산출물

| 산출물 | 위치 |
| --- | --- |
| 21 → 12 대응표 · 화면 ID 호환 계획 | `content/mission-stories/main-m08/story-r2-mapping-v0.1.md` |
| 12페이지 원고 | `content/mission-stories/main-m08/story-r2-content-v0.1.md` |
| 대표 시안 2 · 5 · 8 · 12 | `content/mission-stories/main-m08/visual-design/r2/screen-*.html` |
| 시안 캡처(1440, Dark/Light) | `reports/b42-learning-r2/shots/` |
| 동료평가 재구성안 | `Codyssey_B4-2/docs/peer-review-r2-draft.md` |
| 독립 검토 | `reports/b42-learning-r2/claude-review.md` |

바꾸지 않은 것: `src/` 전체, 기존 원고 · v14 시안, 미션 저장소의 증적 · 리포트 · 현재 `peer-review.md`.

## 검증 다시 하기

```bash
node reports/b42-learning-r2/check-docs.mjs <Codyssey_B4-2 경로>
node reports/b42-learning-r2/check-figures.mjs
node reports/b42-learning-r2/check-record-commands.mjs <Codyssey_B4-2 경로> [bash 경로]
node reports/b42-learning-r2/capture.mjs   # Chrome 필요. shots/에 40장을 만들며 대표 8장만 커밋
```

결과와 확인하지 못한 것은 [독립 검토](claude-review.md)의 2차 판정에 있다. 웹 코드는 바꾸지 않아 단위 시험 · 빌드 · Playwright는 돌리지 않았다.

## Owner 결정 필요

1. 12페이지 원고와 대표 시안 4개의 방향 승인
2. 동료평가 재구성안(STEP 0~7) 승인

## 다음 작업 (승인 뒤 R2)

1. 12페이지 웹 구현, 구 ID 21개 별칭, 시험 갱신(범위는 대응표에 있음)
2. 좁은 화면에서 2페이지 그림의 세로 배치
3. 독립 화면 검수 → 배포 → 그 뒤에 미션 문서의 스토리 링크와 STEP 앵커 교체
4. 재구성안을 `docs/peer-review.md`에 적용할 때 공통 셸 함수를 먼저 `peer-review-command-guide.md`로 옮긴다. 현재 재구성안은 기존 `peer-review.md`의 함수를 참조한다

Push · merge · publish: 없음(로컬 커밋만). `main` 병합은 Owner 결정.
