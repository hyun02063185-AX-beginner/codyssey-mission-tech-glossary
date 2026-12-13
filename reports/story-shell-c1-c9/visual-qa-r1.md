# 공통 StoryShell 보완 C1~C9 — 독립 검수 r1

> **판정: PASS — 신규 회귀 실패 0, B3-2 · 다른 미션 화면 변화 0.** 검수: Claude Opus 5.5 Medium (구현 담당 아님) · 2026-12-13 · 구현: Codex GPT-6.2 Sol High([작업 지시](codex-brief.md) · [인수인계](RESUME.md)).
> 기준: 승인 커밋 `d4624bc`(= `origin/main 337bb54` + B4-1 설계)를 그대로 둔 비교용 worktree · 변경: `refactor/story-shell-c1-c9` 작업 트리. 같은 PC · 같은 Chromium(Playwright 1.63.0) · deviceScaleFactor 1 · reducedMotion · 외부 요청 차단. **PR #65 검수 방법과 허용 오차를 그대로 재사용**했다([b32-story-shell/visual-qa-r1](../b32-story-shell/visual-qa-r1.md)).

## 1. 검수 중 고친 것 (Codex에 3회 요청)

| 회차 | 찾은 것 | 반영 |
| --- | --- | --- |
| r1 | ① 장면 진입마다 제목(h1, `tabindex=-1`)에 3px 초점 링이 계속 보임 — 신규 블록 `[tabindex]:focus-visible` ② C7 끝 동작이 밑줄 글자 링크로만 보임 ③ 흐름 띠 링크 밑줄 ④ 검토 화면 머리줄 Dark에서 흰 바탕 | ① 프로그램 초점 대상 제목(`h1` · 패널 `h2`, `tabindex=-1`)만 링 숨김, Tab 조작 요소 링 유지 ② 아래 이동줄 "다음" 버튼과 같은 모양(링크 역할 유지, 44px) ③ 밑줄 제거 · hover/focus 구분 ④ 프레젠테이션 토큰 — 시험 단언 추가 |
| r2 | **C6 간격 margin이 §11 불변식을 깸:** 붙은 패널마다 장면 영역에서 12px을 더 빼서 프레임 1776px(P + 레일)에서 장면 영역 1256 < 1280, 내용 폭 1208px. 승인된 B4-1 SVG 단위표(보조 18 단위 → 1208 폭에서 16.99px)가 역할 하한을 어기고, 1280×720(1217)보다 넓은 프레임이 더 좁아지는 역전 | margin 제거. 패널 ↔ 내용 간격은 장면 안쪽 여백 24px(≥ `--story-gap` 12)이 맡고, 시험이 12개 경계에서 내용 폭 ≥ 1232 · dock 장면 영역 ≥ 1280 · 패널 ↔ 내용 상자 ≥ 12를 단언. UI 기준 §11에 간격 계약 기록 |

## 2. 결과

| 검수 | 결과 |
| --- | --- |
| 공통 CSS 범위 | `storyShell.css` 1~177행(레거시 모드도 쓰는 공통 틀 · 토큰)이 `337bb54`와 **글자 단위 동일**. C1~C6 · C9는 모두 `.mission-story-shell:not(.story-shell--legacy-styles)` 안. 공통 파일의 미션 선택자 0 |
| 컴포넌트 | `StoryShell`: `navigation.finalAction` 하나 추가 — 슬롯이 없거나 다음 장면이 있으면 출력 DOM 동일(정적 렌더 시험). `MissionStoryOverview`: `pcRecommendation` 기본 꺼짐 — 기본 출력 동일(시험) |
| **B3-2 V08 Main PC 312상태** (13장면 × 1920 · 1440 · 1280 × Dark · Light × 기본 · P · 인덱스 · 동시) + 측정값 | 기준 1회차 대비 **312 + 측정 파일 바이트 동일**. 기준 2회차 대비 309 동일 + 허용 오차 3(오른쪽 위 x 1263–1265 · y 5–39, 채널 차이 ≤ 1 — 기준 1 · 2회차 사이에도 같은 3장), **변화 0** |
| **B3-2 보호 화면 120장** (V07 Main · V08 허브 · 사전 학습 · Side · Lab) | **120 바이트 동일** |
| **다른 미션 48장** — B1-1 · B2-1 · B3-1 · B3-2 · B4-1 · B4-2 · B6-1 스토리 소개(`MissionStoryOverview`), B4-1 장면 1 · 7 · 13, B4-2 장면 1 · 10 × 1440 · 390 × Dark · Light | **48 바이트 동일**, 문서 높이 · 가로 넘침 · 페이지 오류 동일(지연 로딩 문구가 사라질 때까지 기다린 뒤 캡처) |
| 신규 기본 스타일 — 검토 전용 화면 24상태 (1920 · 1440 · 1280 × Dark · Light × 기본 · P · P+인덱스 · 마지막 장면) | 최소 글자 15px, 내용 폭 1280 / 1280 / 1217, 가로 넘침 0, 페이지 오류 0, P · 인덱스 모드 1920 dock(+레일) · 1440 · 1280 서랍. 캡처 판독: 제목 초점 링 없음, 주의 라벨 · 흐름 띠 · 끝 동작 · P 본문 제목이 Dark · Light 모두 읽힘 |

## 3. 시험

| 시험 | 결과 |
| --- | --- |
| `tsc -b` | 통과 |
| Vitest 전체 | 변경 899 통과 / 6 실패, 기준 895 / 6 — **실패 목록 동일**(`scripts/b31_runtime_validator` · `scripts/glossary_visual_contract`: 이 PC의 `python3` 부재). `src/missionUI` 45 통과(신규 `storyShell.test.tsx` · `storyOverview` 추가분 포함, `useStoryDock` 경계 12폭 무변경) |
| Playwright `story-shell-defaults` (신규, 검토 전용 화면) | **26 / 26** — PC 3해상도 × 테마 역할 글자 · 대비 · 넘침, 프레임 1567/1568 · 1719/1720 · 1775/1776 · 2007/2008 · 직후 × P만 · 인덱스만 · 두 순서, 내용 폭 ≥ 1232 · 1920에서 1280, 서랍 하나 · Esc · 닫기 · 전환 · 포커스 복귀 · 배경 비활성, resize 왕복, 출처 P 44×44, 장면 이동 시 P 닫힘 · 질문 초점 · 링 없음, 마지막 장면 끝 링크, 1000 · 390 · 360 최소 동작 |
| Playwright `b32-story-v08` (B32_V08) | 53 / 53 |
| Playwright `b32-learning-refine-v07` (B32_V07) | 26 / 26 |
| Playwright 공통 UI · 개념지도 · 다른 미션 회귀 18 spec (PR #65와 같은 목록) | 198 통과 · 16 건너뜀 · 42 실패 — PR #65 기록과 같은 수. 실패는 `b31-story-map`(34) · `mission-story-ui-v12`(8)뿐이며 **같은 두 spec을 기준 worktree에서 돌린 실패 목록과 대조**했다(§3-1) |

### 3-1. 기존 실패와 신규 실패 구분

같은 두 spec을 기준 worktree(`d4624bc`, 같은 서버 조건)에서 실행: **42 실패 · 3 통과**. 변경 트리의 42 실패와 **시험 이름 목록이 한 줄도 다르지 않다**(`b31-story-map` 34 — 10 · 85행 각 1, 124행 32 / `mission-story-ui-v12` 11행 8). 따라서 **신규 실패 0**, 42건은 모두 기존 실패다. PR #65 기록(36 · 6)과 spec별 나눔이 다른 것은 같은 시험의 시간 초과가 spec 사이에서 달리 집계된 것으로 보이며, 이번에는 기준과 변경을 같은 조건에서 직접 대조했다. 두 spec 모두 B3-1 슬라이드의 옛 요소(`.b31-slide-extra`, "기존 기업망 전체 구조도 더 보기")를 찾다가 실패하는 오래된 시험이다(`mission-story-ui-v12`의 8건도 같은 선택자).

## 4. 접근성 · 가독성 확인

- 글자: 신규 블록의 패널 · 레일 · 인덱스 안 15px 미만 0(인덱스 머리 설명 14.08 → 15, 장면 내용 14.4 → 15, 레일 아이콘 21). 역할 클래스 `story-role-*` 렌더 px = 토큰 값.
- 대비: 주의 라벨 · 패널 글자 4.5:1 이상(Dark · Light, spec 단언). 레거시가 아닌 셸의 필수 조작 경계는 기존 토큰(`--story-required-line` Light `#858279`) 그대로.
- 누름 영역: 출처 줄 P 버튼은 줄 높이를 바꾸지 않고 투명 영역으로 44×44(이웃 링크가 자기 영역 우선). 끝 동작 링크 44px. 흐름 띠 링크 44px.
- 초점: 장면 이동 · 직접 진입 시 질문으로 초점(셸 기존 동작 · O8), 링은 조작 요소에만. Esc · 닫기 → 연 버튼 복귀.
- **실제 미션 화면 미검증:** 검토 전용 화면의 중립 예시로 확인했다. 실제 원고 길이 · 그림 · 출처 문장에서의 확인은 B4-1 본편 적용 단계(`VISUAL_QA_GATE`)에서 한다.

## 5. 공통화 범위 판단

- 늘어난 공통 규칙은 설계 §4-2의 C1~C9와 r1 검수의 초점 링 한 건뿐이다. 그림 좌표 · 결과색 선택 · SVG 단위 · 시뮬레이션 · 조작 줄은 공통에 넣지 않았다(미션 소유, [RESUME](RESUME.md) 책임 표).
- C6은 결국 CSS 규칙을 더하지 않고 "패널 ↔ 내용 최소 거리" 계약 + 시험으로 정리됐다 — 공통 규칙이 불필요하게 늘지 않았다.
- C8은 기본 꺼짐 prop 하나라 기존 7개 미션 소개 화면에 영향이 없다(바이트 동일). 켜는 것은 B4-1 본편 단계에서 한다.

## 6. 작업 환경 기록

- Codex: `-s workspace-write -a never --no-daemon`, pane PATH에서 WindowsApps 제외. rollout `01a26f5a…` `thread_settings_applied` 3회 모두 workspace-write · never, `danger-full-access` 설정 0(문자열 4건은 Codex가 읽은 문서 본문), 승인 요청 0. 샌드박스 안 vitest는 `spawn EPERM` → 시험 실행은 Claude.
- 이 PC의 `core.autocrlf=true` 작업 사본이 CRLF여서 B3-2 `?raw` 원고를 읽는 dev 서버가 빈 화면이 됐다. 두 worktree 작업 사본만 LF로 맞췄다(`git diff` 0, 커밋에 넣지 않음).
- vite 서버 6개가 `node_modules/.vite` 캐시를 공유하면 "Outdated Optimize Dep" 504가 나서, 서버마다 별도 `cacheDir`를 주는 임시 설정으로 띄웠다(저장소 밖).
- 회귀 spec이 다시 쓴 기존 증거 파일 320개는 되돌리고, 새로 만든 50개는 지웠다(커밋 제외).
