# B4-1 S7 정식 공개 통합 — 검증 증빙 (2026-12-02)

상태 기록과 판정은 [`docs/mission-guides/b4-1-status.md`](../../docs/mission-guides/b4-1-status.md) S7 절이 정본이다. 이 폴더는 그 판정을 다시 확인하기 위한 원자료다(경로의 사용자 홈은 `~`로 바꿈).

| 파일 | 내용 | 상태 |
| --- | --- | --- |
| `vitest-main-b637ce9.txt` · `vitest-branch.txt` | 전체 Vitest 요약 — 양쪽 같은 5건 실패(`glossary_visual_contract`) | 완료 |
| `b41-story-dev.txt` | B4-1 Playwright(개발 서버) | 완료 |
| `public-build.txt` | 공개 빌드 Playwright·dist 검사 | 완료 |
| `pixel-diff-vs-1ec8a14.txt` | 인트로·장면 1·7·13 × 6뷰포트 × Dark/Light 42장, 변경 전 미리보기와 픽셀 차이(모두 `"n":0`) | 완료 |
| `screen-metrics.txt` | 같은 42장 측정(가로 넘침·그림 밖 글자·최소 라벨 px) | 완료 |
| `entry-path.txt` | 공개 빌드 실제 Chrome 진입·복귀 | 완료 |
| `main-regression.log` · `main-regression-failures.txt` | 기존 Story·공통 UI 20 spec 263건, `main` `b637ce9` — 148 통과 · 67 실패 · 48 생략 | 완료 |
| `branch-regression-partial.log` · `branch-regression-failures-partial.txt` | 같은 20 spec, 브랜치 — **74/263건에서 중단** · 실패 18(17 = main과 같음, 1 = 환경) | **미완료** |
| `branch-b11-rerun.log` | 환경 의심 1건 단독 재실행 — 통과 | 완료 |

재개 명령·판정 방법은 상태 문서 S7 "회귀 검증 재개".
