# Codex 지시 — B4-2 미션 스토리 v1.4 공통 디자인 적용 · 기술 구조 독립 검토

- 작업 디렉터리: `~/b42-story-design` (브랜치 `design/b42-story-v14`, 기준 `db6efb9` = origin/main, PR #67 병합 — B4-1 v1.4 적용 완료)
- 권한: **읽기 전용 검토**. 파일을 고치거나 만들지 말고, 커밋하지 말 것. 다른 worktree(`~/codyssey-mission-tech-glossary`)는 바꾸지 말 것.
- Claude(Lead)는 별도로 24화면의 화면 · 시각화 · P 문장 배치와 대표 시안을 만든다. 당신은 **Claude의 결론을 모르는 상태에서** 기술 구조만 독립 검토한다.

## 먼저 읽을 것
1. `AGENTS.md`, `docs/mission-guides/mission-ui-standard.md` "신규 Story 강의 화면" §7 · §11 · §12
2. 공통 셸: `src/missionUI/StoryShell.tsx` · `storyShell.css` · `useStoryDock.ts` (+ 테스트), `storyIndexStorage`
3. **B4-1 v1.4 적용 결과(재사용 기준):** `src/b41Pilot/B41Story.tsx` · `b41Story.css` · `placement.ts` · `ScreenText.tsx` · `scenes/`, 기록 `reports/b41-story-v14/design-plan.md` §4 · `reports/b41-story-v14-impl/`
4. **B4-2 현재:** `src/b42Story/` 전체 — `B42Story.tsx`(`import '../b41Pilot/pilot.css'`), `B42Frame.tsx`, `story.css`, `navigation.ts`, `screenCopy.tsx`, `InstructorNotes.tsx`, 그림 파일들(`setupVisuals` · `memoryCpuVisuals` · `MemoryScene` · `CpuScene` · `Sim2Scene` · `DeadlockScene` · `deadlockVisuals` · `caseSummaryVisuals` · `schedulingVisuals` · `FirstRunScene` · `visualLayout` · `playback`), 시뮬레이션 `sim1/2/3.ts` · `sq2.ts`(+ 테스트)
5. 라우팅 · 시험: `src/App.tsx`의 `main-M08` 경로, `src/missionLearning.ts`, `playwright/b42-story.spec.ts`, `playwright/b41-story.spec.ts`, B3-2 V08 spec

## 검토 질문 (각각 근거 `파일:행` 포함)
1. **B4-1 StoryShell 적용 방식 재사용:** B4-1이 `StoryShell`(비레거시)을 opt-in 한 방식(주소 어댑터 · 슬롯 · placement 데이터 · P 「화면에서 옮긴 문장」 · finalAction)을 B4-2에 그대로 쓸 수 있는 것 / B4-2 고유 구조 때문에 막히는 것. 특히 B4-2의 `?screen=1-1…SQ-3` 주소, 본편 21 + Side Quest 3의 분모(`화면 n / 21`, `Side Quest n / 3`), 7-3 → SQ-1 진입, SQ-3 → 7-3 복귀("본편 마무리로 돌아가기"), Side Quest 화면의 "본편으로 돌아가기", 7-3의 "강의 소개로". 공통 셸 수정 없이 가능한지, 필요하면 최소 범위.
2. **pilot.css 의존 구조:** B4-2가 쓰는 `.b41-*` 선택자 전수 목록(JSX 클래스 + story.css 안 참조)과 각 규칙의 실제 효과. PR #67 이후 `pilot.css`를 B4-1이 아직 쓰는지(쓰지 않으면 B4-2 단독 의존 파일인지).
3. **미션 전용 CSS 분리 계획:** `story.css` + `pilot.css` 의존을 (a) 공통 셸로 대체되어 버릴 것 (b) B4-2 그림 전용으로 남길 것(새 파일 예: `src/b42Story/b42Story.css`, 새 루트 범위) (c) 공통 셸에 부족해서 공통 수정이 필요한 것 으로 분류. 뷰포트 비례 글자(`clamp(…vw…)`) · `--b42-small` · `max(12px, …)` · 그림 안 12~14px 규칙 목록.
4. **SVG 좌표계:** B4-2 그림 SVG는 `viewBox` 폭을 렌더 폭에 맞춰 측정하는 것으로 보인다(`visualLayout.tsx` 등). 내용 폭 1217~1280px에서 역할 크기(결과 26 · 핵심 21 · 코드 키 20 · 보조 17 · 최소 15)를 지키려면 이 방식을 유지할지, B4-1처럼 고정 `viewBox 1280` + 단위표를 쓸지. 화면별 위험(라벨 수 · 최소 글자).
5. **보존 항목:** 시뮬레이션(`sim1/2/3` · `sq2` · `playback` 재생 규칙 · reduced motion), 용어사전 링크(`termTitles` · `/terms/<slug>`), 근거와 로그 원문(`evidence` · `References` 고정 커밋 링크 · `logExcerpts`), 발표자 노트(`InstructorNotes` · `notes` · `detail`), 키보드 ← → 이동, 목차 대화상자 — v1.4에서 각각 어디로 가는지(셸 P · 인덱스 · 화면) 제안과 유실 위험.
6. **회귀 검증 계획:** B4-2 기존 spec, B4-1(공유 CSS 분리 후), B3-2 V08 Main(공통 셸), 보호 화면(B1-1 · B2-1 · B3-1 · B6-1), 공통 셸 경계(1568 · 1720 · 1776 · 2008 직전/정확/직후), 1920/1440/1280 × Dark/Light, 1000×720 · 390 · 360 최소 동작. 새로 필요한 시험.

## 출력 형식
작업이 끝나면 아래 블록 하나로만 결과를 출력하고 turn을 끝낼 것. 한국어, 근거는 `파일:행`.

```
RESULT_BEGIN
## 1. StoryShell 적용 방식 재사용
...
## 6. 회귀 검증 계획
...
## 위험 · Owner 결정 필요 후보
...
RESULT_END
```
