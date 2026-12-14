# RESUME — B4-2 미션 스토리 v1.4 전체 구현

- **Environment:** macOS (Darwin 24.6) · zsh · Herdr 0.9.5 · Claude Opus 5.5 Medium · Codex CLI 0.177.4(`gpt-6.2-sol` high, `-s read-only -a never` 지정 — 폴더 신뢰 확인에서 멈춰 미사용, 아래 참고) · Node 24.24 · Playwright Chromium
- **권한:** Full Access로 바꾸지 않음. Codex 폴더 신뢰 확인은 저장되는 설정이라 응답하지 않고 종료
- **Git:** 기준 `a3822d7`(승인 커밋) · 브랜치 `design/b42-story-v14` · worktree `~/b42-story-design`
- **게이트:** `VISUAL_DESIGN_GATE = PASS` · `CONTENT_GATE` 근거 완료 · GPT 구현 검수 승인 → 최종 QA 보완 4항목 완료(지적 0, P 코드 18px 1건 수정, visual-qa.md §6) · `VISUAL_QA_GATE` = Owner 확인 대기
- **금지:** Owner 승인 전 main 병합(GPT 구현 검수는 승인됨)

## 구현 요약
- 24화면을 공통 `StoryShell`(B4-1과 같은 셸) 위에 r2 방식으로 적용: `B42Frame.tsx`(셸 연결 · 리드 · 주의 · 다음 단계 · P 4절), `placement.ts`/`sentences.ts`(원고 문장 배치), `b42Story.css`(B4-2 전용, 역할 px), 화면별 그림 조정
- 삭제: `src/b42Story/story.css`, `src/b42Story/InstructorNotes.tsx`(발표자 노트는 P 안 접힘 영역)
- 원고 · 화면 순서 · 시뮬레이션 규칙 · 실측 데이터 무변경. MC4 = PARTIAL 유지. O14 = 미확인 유지

## 산출물
| 파일 | 내용 |
| --- | --- |
| [visual-qa.md](visual-qa.md) | 측정 · 기능 · 회귀 · 독립 검토와 수정 기록 |
| [content-placement.md](content-placement.md) | 24화면 원문 ↔ 화면 자리 대응표 |
| [metrics.tsv](metrics.tsv) · [issues.txt](issues.txt) | 396상태 측정값 · 지적 목록(비어 있음) |
| [shots/](shots/) | 우선 검증 화면 등 대표 캡처 |
| `qa-measure.mjs` | 측정 · 캡처 스크립트 |
| `qa-final.mjs` · [final/](final/) | 최종 QA 보완: P+인덱스 · 활성 대비 · P 코드 18px · 키보드 · 200% |

## 다시 실행
```sh
cd ~/b42-story-design
npm ci && npx playwright install chromium && npm run data:build
npx vite --host 127.0.0.1 --port 4173 --strictPort &
node reports/b42-story-v14-impl/qa-measure.mjs http://127.0.0.1:4173 /tmp/b42-qa --shots   # --screens=4-4,7-1 --themes=dark --viewports=1280x720
node reports/b42-story-v14-impl/qa-final.mjs http://127.0.0.1:4173 /tmp/b42-final
npx playwright test playwright/b42-story.spec.ts playwright/b41-story.spec.ts
npx vitest run src/b42Story src/missionUI
B42_PLACEMENT_REPORT=1 npx vitest run src/b42Story/placement-report.test.tsx   # 대응표 다시 생성
```

## 다음
1. Owner 확인 → `VISUAL_QA_GATE = PASS` → main 병합
2. 공통 셸 별도 안건 S1(1440 이하 P · 인덱스 동시 열기 불가, 현재는 승인된 동작) 검토 여부
3. 후속 PR: `src/b41Pilot/pilot.css` 정리(O13)
4. 기존 실패(B4-2 무관, 기준 커밋에서도 실패): `glossary_visual_contract.test.mjs` 5건, `mission-story-ui-v12.spec.ts` B3-1 8건
