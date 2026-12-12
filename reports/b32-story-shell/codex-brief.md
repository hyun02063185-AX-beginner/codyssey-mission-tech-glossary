# Codex 구현 지시 — B3-2 V08 Main 공통 StoryShell 무변경 추출

> 작업 폴더: 이 worktree · 브랜치 `refactor/b32-story-shell` · 기준 `origin/main` = `75a7b74`(PR #64 병합). 모델 GPT-6.2 Sol High. 담당: 구현 · 기술 검수. 화면 비교 · 독립 시각 검수는 Claude가 sandbox 밖에서 한다.

## 0. 목표와 금지

**목표:** B3-2 V08 Main의 화면 · 원고 · 기능을 한 픽셀도 바꾸지 않고, [UI 기준 v1.4](../../docs/mission-guides/mission-ui-standard.md) 「신규 Story 강의 화면」 §11 · §12 계약대로 공통 구조를 `src/missionUI/`로 분리한다.

| 만들 파일 | 내용 |
| --- | --- |
| `src/missionUI/storyShell.css` | 공통 토큰(`--story-*`) **단일 선언** · 프레임 · 이동줄 · 패널(P · 인덱스 · 레일 · 서랍) · 글자 역할 · 의도별 줄바꿈 클래스. 범위는 셸 루트 클래스 아래 |
| `src/missionUI/StoryShell.tsx` | opt-in 진입점(CSS는 여기서만 import). 이동줄 · 프레임 · P · 인덱스 · 레일 · 단축키 소유. 미션 내용은 슬롯/props로 받음 |
| `src/missionUI/useStoryDock.ts` | 지금의 `src/b32Story/useStoryDock.ts`를 미션 비의존으로 옮김(저장 키 · 프레임 ref 등을 인자로) |

**금지:**
- 공통 CSS · 공통 컴포넌트에 미션 선택자(`.v07-*` · `.b32-*` · `.b41-*` 등)와 범위 없는 `h1` · `button` · `pre`를 두지 않는다. 문서 전체 `overflow-x: hidden` 금지. 공통 모듈은 미션 경로 · 원고 모델 · V07 CSS를 import하지 않는다.
- 미션 그림 · 원고 · 흐름 띠 데이터 · 역할색(python · git · ai · user)은 `src/b32Story/`에 그대로 둔다. B3-2 전용 그림 규칙은 `b32V08MainLayout.css`에 남긴다.
- **렌더링 결과 보존:** 선언 값 · 선택자 우선순위 · 선언 순서를 그대로 유지한다. `@layer` · `:where()` 재편, 값 정리, 이름 변경을 같은 변경에서 하지 않는다. CSS import 순서가 바뀌면 결과가 같다고 가정하지 말고 우선순위를 따져 보존한다(특히 `b32V08.css`의 `.b32-v08 .v07-slide` 규칙 · `b32V07.css:177`의 `:has()` 데크 규칙을 Main CSS가 뒤에서 덮는 관계).
- B3-2 V05~V07 · V08 비Main(허브 · 사전 학습 · Side · Lab) · 다른 미션(B1-1 · B2-1 · B3-1 · B6-1 · B4-1 · B4-2) · 공통 GNB · 개념지도 · `PresentationTheme` 동작은 바꾸지 않는다. **B3-2 V08 Main만** 공통 셸을 쓴다.
- DOM 순서 · 접근 가능한 이름 · `id` · `aria-*` · 키보드 동작 · 주소 · 저장 키(`b32-v08-learning-index`)를 바꾸지 않는다. 기존 Playwright가 쓰는 선택자가 바뀌면 안 된다(시험 파일은 고치지 말고, 꼭 필요하면 이유를 보고).
- 원고(`content/**`) · 문서(`docs/**`) · 다른 worktree를 고치지 않는다. 커밋 · push · 권한 변경 · 상승 요청을 하지 않는다. vitest · vite · Playwright는 sandbox에서 실패하므로 실행하지 않는다(Claude가 실행). `tsc -b`와 `git diff --check`는 실행한다.

## 1. 읽을 것

- `docs/mission-guides/mission-ui-standard.md` 신규 Story 강의 화면 §7 · §11 · §12
- `reports/story-design-standard-r1/codex-independent-r1.md` §2 · §3(네가 쓴 구조 분석과 셸 설계)
- `src/b32Story/B32StoryV08.tsx` · `b32V08MainLayout.css` · `useStoryDock.ts` · `B32LearningIndex.tsx` · `B32FlowStripV08.tsx` · `b32V08.css` · `b32V07.css`
- `src/missionUI/**`(특히 `PresentationTheme.tsx` · `missionUI.css` · `presentationTheme.css`), `src/repair.css`
- `playwright/b32-story-v08.spec.ts`(패널 · 경계 · Intro 단언)

## 2. 할 일

1. 현재 Main CSS의 각 규칙을 "공통 틀(프레임 · 이동줄 · 패널 · 글자 역할 토큰 · 줄바꿈)"과 "B3-2 전용(그림 · 흐름 띠 내용 · 역할색 · V07 그림 셀렉터 연결)"으로 나눈 표를 만든다.
2. 공통 틀을 `storyShell.css`로 옮긴다. 공통 쪽 선택자는 셸 클래스(예: `.mission-story-shell` 아래)로 쓰되, **계산값이 같도록** 셸 클래스를 기존 루트 요소에 함께 붙이고 특이도 · 순서를 맞춘다. 기존 클래스(`story-layout--pc` 등)를 지우지 않아도 된다 — 무변경이 우선이다.
3. `useStoryDock`을 `src/missionUI/`로 옮기고, B3-2는 그것을 import한다(기존 파일은 삭제 또는 재수출 — 둘 중 단순한 쪽, 이유 보고).
4. `StoryShell.tsx`: 지금 `B32StoryV08.tsx` · `B32LearningIndex.tsx`(`StoryIndexLayout`)가 가진 이동줄 · 프레임 · 패널 소유 부분을 옮긴다. 이동 목적지 · 라벨 · 진행 · 인덱스 내용 · 흐름 띠 · 시각화 · 출처 · P 내용은 props/슬롯. DOM 출력이 지금과 **같아야** 한다(래퍼 요소를 새로 끼우지 않는다).
5. 단위 시험: `useStoryDock`의 `planStoryDock`(또는 해당 순수 함수) 경계 1568 · 1720 · 1776 · 2008 직전/정확/직후 표를 vitest로 추가한다(파일만 쓰고 실행은 Claude).
6. `tsc -b`, `git diff --check`.

## 3. 보고

끝나면 아래를 출력하고 턴을 끝낸다.

```
RESULT_BEGIN
STAGE: extract-1
FILES: (파일별 한 줄)
SPLIT_TABLE: (공통/전용 분류 요약, 옮긴 규칙 수)
CASCADE: (우선순위 · 순서를 어떻게 보존했는지, 위험한 곳)
DOM: (DOM · class · id · aria 변화 — 없어야 함, 있으면 전부)
TESTS: (추가한 시험)
TSC: (결과)
RISKS: (Claude가 화면 비교에서 특히 볼 곳)
RESULT_END
```
