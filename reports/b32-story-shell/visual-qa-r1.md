# B3-2 V08 Main 공통 StoryShell 무변경 추출 — 독립 시각 · 기능 검수 r1

> **판정: PASS — 추출 전후 시각 · 기능 변화 없음.** 검수: Claude Opus 5.5 Medium (구현 담당 아님) · 2026-12-13 · 구현: Codex GPT-6.2 Sol High([작업 지시](codex-brief.md) · [인수인계](RESUME.md)).
> 기준: `origin/main` = `75a7b74`(PR #64 병합) 그대로 둔 비교용 worktree · 변경: `refactor/b32-story-shell` 작업 트리. 같은 PC · 같은 Chromium(Playwright 1.63.0) · deviceScaleFactor 1 · reducedMotion · 외부 요청 차단.

## 1. 결정성과 비교 방법

기준 화면을 **두 번** 캡처해 비교 기준을 정했다.

| 대상 | 기준 1회차 vs 2회차 |
| --- | --- |
| PC 312상태 (13장면 × 1920 · 1440 · 1280 × Dark · Light × 기본 · P · 인덱스 · 동시) | 310 바이트 동일, 2장 차이 |
| 보호 화면 120장 (V07 Main · V08 허브 · 사전 학습 · Side · Lab 지정 범위) | 120 바이트 동일 |

차이 2장(`human-judgment-1280-dark-base` · `intro-1280-dark-pidx`)은 1280 폭의 오른쪽 위 x 1263–1265 · y 5–39 영역에서 각각 10 · 3픽셀, 채널 차이 최대 1인 안티에일리어싱 흔들림이다. 그래서 **바이트 동일을 원칙으로 하고, 그 영역 · 채널 차이 1 이하만 허용 오차**로 정했다(그 밖의 차이는 모두 변화로 판정).

## 2. 결과

| 검수 | 결과 |
| --- | --- |
| PC 312상태 | 기준 1회차 대비 310 동일 + 허용 오차 2, **변화 0**. 기준 2회차 대비 **312 전부 바이트 동일** |
| 보호 화면 120장 | **120 바이트 동일** |
| 측정값 312행 | 문서 폭 · 높이, h1 위치 · 폭 · 글자 크기(34px), 최소 글자, 가로 넘침, 대화상자, 화면 밖 요소, 콘솔 오류 — **전 행 동일**. 화면 밖 요소 48행(prompt · api-request 장면의 출력 상자 안 코드 가로 스크롤)은 기준에도 같게 있는 기존 승인 상태 |
| 기능 기록 (기준 · 변경 각 2회, 4개 기록 바이트 동일) | 아래 표 |

| 기능 항목 | 확인 내용 | 결과 |
| --- | --- | --- |
| 패널 경계 | 실제 프레임 1568 · 1720 · 1776 · 2008px의 직전 · 정확 · 직후 × P만 · 인덱스만 · P→인덱스 · 인덱스→P, 각 단계와 Esc 뒤의 P · 인덱스 모드, 모달 수, h1 · 패널 · 프레임 위치, 가로 넘침, 포커스 | 기준과 동일. dock → rail → drawer 전환, 서랍은 하나(서랍이 열린 동안 다른 패널 열기는 막힘), 가로 넘침 없음 |
| 장면 이동 | 1440에서 화살표 → 13장면 끝까지, ← 3번, 상 · 하 이동줄의 링크 · 버튼 · 비활성 상태 | 기준과 동일 |
| 좁은 화면 최소 동작 | 1000×720 · 390×844(터치) · 360×800(터치) × Dark · Light × intro · api-request · human-judgment: 하단 P 버튼(터치는 tap) → 서랍 → 서랍 안 스크롤 → Esc, 인덱스 서랍 열기 · 닫기 | 기준과 동일. 페이지 오류 0, 가로 넘침 0, 서랍 안 스크롤 동작 |
| PC 200% 확대 | 1920×1080 200% 상당(960×540 CSS px, DPR 2)에서 P 서랍의 닫기 버튼 위치 · 화면 안 여부, Esc 뒤 포커스 | 기준과 동일. 닫기 버튼 52×44가 화면 안 |

**해석:** 기능 기록은 한 브라우저 세션에서 연속으로 열기 때문에 인덱스 저장 상태(`b32-v08-learning-index`)가 이어져 일부 항목에서 인덱스가 열림 · 닫힘으로 번갈아 나온다. 기준과 변경이 같은 순서로 같은 값을 내므로 비교에는 영향이 없고, 경계 규칙 자체의 판정은 아래 B3-2 V08 시험이 한다. 터치는 Chromium 에뮬레이션이며 실제 기기는 미검증이다.

## 3. 시험

| 시험 | 결과 |
| --- | --- |
| `tsc -b` | 통과 |
| Vitest 전체 | 893 통과 / 8 실패. `src` 847 전부 통과(신규 `useStoryDock.test.ts` 경계 12폭 포함). 실패 8건(`scripts/b31_runtime_validator` · `scripts/glossary_visual_contract`)은 **기준 worktree에서도 같은 8건 실패** — 이 PC의 `python3` 부재와 줄바꿈(CRLF) 작업 사본에 의한 환경 문제, 이번 변경과 무관 |
| Playwright `b32-story-v08` (B32_V08) | 53 / 53 통과 — 패널 경계 · Intro · 좁은 화면 · 비Main 화면 |
| Playwright `b32-learning-refine-v07` (B32_V07) | 26 / 26 통과 |
| Playwright 공통 UI · 개념지도 · 다른 미션 회귀 18개 spec | 198 통과 · 16 건너뜀 · 42 실패. 실패는 `b31-story-map`(36) · `mission-story-ui-v12`(6)뿐이며 **기준 worktree에서 같은 두 spec이 같은 42건으로 실패**(목록 동일). B3-1 슬라이드의 옛 요소(`.b31-slide-extra`, "기존 기업망 전체 구조도 더 보기")를 찾는 오래된 시험으로, 이번 변경과 무관한 기존 실패 |

회귀 spec: mission-learning-entry · mission-ui-v11 · mission-story-ui-v12 · presentation-colors-v12 · accent-theme · mission-concept-map(+layout · lanes · stability · palette) · b32-concept-map · b41-story · b42-story · b11-three-pillars · b2-1-learning-story · b31-story-map · b61-story-web · b61-concept-map.

## 4. 구조 확인 (코드 대조)

- 공통 파일(`src/missionUI/storyShell.css` · `StoryShell.tsx` · `useStoryDock.ts`)에 미션 선택자(`.v07-*` · `.b32-*` · `.b41-*` 등) 0. `button` · `summary` 규칙은 `.mission-story-shell` 중첩 범위 안. 문서 수준 규칙은 `html:has(.mission-story-shell …)` 두 줄(스크롤바 자리 · 모달 중 세로 스크롤 잠금)뿐. 공통 모듈은 React · 라우터 · 자기 파일만 import.
- 미션 그림 · 원고 · 흐름 띠 · 역할색은 `src/b32Story/`에 그대로(`b32V08MainLayout.css`에 B3-2 전용 121규칙).
- **미검증 범위:** B3-2는 `story-shell--legacy-styles` 모드로 기존 V07 · V08 기본 스타일을 쓴다. 따라서 `storyShell.css` 177행 이후의 **신규 미션용 기본 스타일 블록**은 어떤 화면도 쓰지 않아 이번 비교로 검증되지 않았다. 첫 opt-in 미션(B4-1 예정)에서 화면 · 경계 시험으로 검증해야 한다 — [UI 기준 §12](../../docs/mission-guides/mission-ui-standard.md) 구현 상태에 기록.

## 5. 작업 부산물

회귀 spec 실행이 작업 트리의 기존 증거 파일(`reports/b11-web/**` · `reports/mission-ui-standard/**` 등 255개)을 다시 썼다. 커밋에서 제외했고 작업 worktree에만 남아 있다(main 저장소 · 다른 미션 폴더 무변경).
