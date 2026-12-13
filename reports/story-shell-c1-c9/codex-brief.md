# Codex 작업 지시 — 공통 StoryShell 보완 C1~C9 (B4-1 적용 준비)

- **역할:** Codex GPT-6.2 Sol High = 구현 · 테스트 작성. Claude Opus 5.5 Medium = 독립 검수(브라우저 · 회귀 실행 포함). 모델 변경 없음.
- **작업 위치:** worktree `C:/Users/user/story-shell-c19`, 브랜치 `refactor/story-shell-c1-c9` (기준 `d4624bc` = `origin/main 337bb54` + 승인된 B4-1 설계 커밋). 다른 worktree(특히 `C:/Users/user/codyssey-mission-tech-glossary` = B4-2 작업 중)는 읽지도 쓰지도 않는다. `node_modules`는 junction이다 — 설치 · 삭제 금지.
- **권한:** workspace-write. Full Access · 권한 상승 요청 금지. `git commit` · `push` 금지(Claude가 검수 후 커밋한다). 샌드박스에서 vitest · vite가 `spawn EPERM`으로 실패하면 재시도 · 상승하지 말고 "Claude 실행 필요"로 적는다. `npx tsc -b`는 시도한다.
- **승인 근거:** Owner가 `VISUAL_DESIGN_GATE = PASS`, 승인 커밋 `d4624bc`, O1~O12 권고안 채택. 설계 문서 `reports/b41-story-v14/design-plan.md` §4-1 · §4-2 · §6, 시안 `content/mission-stories/main-m07/visual-design/v14/v14.css`(`[보완 후보 C1~C5]` 표시 규칙), UI 기준 `docs/mission-guides/mission-ui-standard.md` §5 · §7 · §11 · §12.

## 1. 바꿀 수 있는 파일

| 파일 | 범위 |
| --- | --- |
| `src/missionUI/storyShell.css` | C1~C6 · C9. **새 규칙은 원칙적으로 신규 기본 스타일 블록 `.mission-story-shell:not(.story-shell--legacy-styles)` 안에.** 공통 틀 블록(레거시 모드도 쓰는 1~175행)을 바꾸면 B3-2 V08 Main 화면이 달라질 수 있으므로 바꾸지 않는다. 꼭 필요하면 이유를 RESULT에 적는다 |
| `src/missionUI/StoryShell.tsx` | C7(끝 동작 슬롯), 필요하면 C1 · C2 슬롯 이름 정리. 기존 prop · 출력 DOM은 그대로(B3-2가 쓰는 모든 경로는 출력이 같아야 함) |
| `src/missionUI/useStoryDock.ts` · `.test.ts` | C6에 필요할 때만. **§11 경계 1568 · 1720 · 1776 · 2008과 기존 12폭 시험 표는 바꾸지 않는다** |
| `src/missionUI/MissionStoryOverview.tsx` · `missionStoryOverview.css` · `storyOverview.test.tsx` | C8 |
| 새 시험 | `src/missionUI/storyShell.test.tsx`(또는 기존 `missionUI.test.tsx` 확장), `playwright/story-shell-defaults.spec.ts` |
| 새 검토 전용 화면 | `prototypes/story-shell-defaults/index.html` + `main.tsx`(+ 필요한 css). `vite build` 입력 · 공개 라우트 · `App` 라우터에 넣지 않는다. `npx vite --port 4174` 개발 서버에서 `/prototypes/story-shell-defaults/` 로 열린다 |
| `reports/story-shell-c1-c9/RESUME.md` | 구현 기록(CSS 책임 분리 표 포함) |

**금지:** `src/b41Pilot/**`(pilot.css 포함) · `src/b42Story/**` · `src/b32Story/**` · 다른 미션 폴더 · 공개 라우트 · `--story-*` 토큰 값 · `docs/**`(문서는 Claude가 고친다) · `content/**`.

## 2. 구현 항목

| # | 요구 | 수용 기준 |
| --- | --- | --- |
| C1 | 흐름 띠 공통 스타일 `.story-flow`(목록, 현재 위치 `aria-current="step"` 강조). UI 16px · 누름 높이 44(링크일 때) · 장면 번호 없음 · 줄바꿈 허용 | 시안 v14.css `.story-flow` 참고. 색은 `--presentation-*` · `--story-*`만 |
| C2 | 주의 한 줄 `.story-caution`(리드 18px, 카드 · 배경 없음, 앞머리 "주의" 라벨은 굵게 + 의미색) | 시안 `.story-caution`. 대비 4.5:1 이상(Dark · Light) |
| C3 | HTML 시각화 역할 클래스 `.story-role-result`(26) · `-key`(21) · `-code-key`(20, 고정폭) · `-sub`(17) · `-evidence`(16) · `-meta`(15) — 값은 토큰 참조 | 렌더 px = 토큰 값 |
| C4 | 인덱스 머리 설명 `.88rem`(14.08px) · 장면 내용 `.9rem`(14.4px) 등 15px 미만 글자 제거 → 역할 토큰(`--story-meta` 15 이상, 조작은 `--story-ui` 16) | 신규 블록의 패널 · 레일 · 인덱스 안 모든 글자 ≥ 15px |
| C5 | 출처 줄 인라인 P 버튼: 줄 높이 · 글자 흐름을 바꾸지 않고 누름 영역 44×44 이상(예: 투명 `::after`) | `elementFromPoint`로 확인 가능한 44×44 영역, 이웃 링크와 겹치지 않게 |
| C6 | `--story-gap: 12px`의 실제 소비 위치 확정. **O11 = 간격은 내용 바깥 — 여유가 있으면 내용 폭 1280 유지.** dock 판정식(§11)과 경계는 그대로 두고, 붙은 P · 인덱스 · 레일과 본문 프레임 사이의 시각적 간격으로 쓴다 | 1920 P dock · 인덱스 dock · dock+레일에서 내용 폭 1280, 패널 가장자리와 장면 프레임 사이 ≥ 12px. 네 경계 직후 폭에서의 내용 폭을 RESUME에 표로 |
| C7 | 마지막 장면 끝 동작 슬롯: 예) `navigation.finalAction?: ReactNode`. `nextTitle === undefined`이고 슬롯이 있으면 **아래 이동줄의 "다음" 자리**에 그것을 그린다(O10, 링크 역할). 위 이동줄은 지금처럼 비활성 "다음 →" | 슬롯을 안 주면 DOM이 지금과 완전히 같다 |
| C8 | `MissionStoryOverview`에 선택 prop(예: `pcRecommendation?: boolean`, 기본 꺼짐). 켜면 한 번만 "이 미션 스토리는 PC 화면에서 학습하는 것을 권장합니다." 표시(UI §7 문장 그대로) | 기본값에서 모든 기존 미션 출력 불변(기존 시험 통과), 켰을 때 시험 추가 |
| C9 | P 본문 중첩 제목(h2 · h3 · h4)이 전역 `h1~h3` 색 · 여백에 덮이지 않게(신규 블록 안, Dark에서 제목이 배경에 묻히는 문제) | Dark · Light에서 P 본문 제목 색 = `--story-ink`, 대비 4.5:1 이상 |

- **책임 분리:** 공통 CSS = 프레임 · 이동 · 패널 · 흐름 띠 · 주의 · 출처 줄 · 글자 역할 클래스 · 줄바꿈 클래스. 미션 CSS = 그림 좌표 · 관계선 · 결과색 선택 · SVG 단위 · 시뮬레이션 · 조작 줄 · 근거 표시 배치. 공통 파일에 미션 선택자(`.b41-*` · `.b32-*` · `.v07-*` 등) 0. RESUME에 표로.
- **범위를 넓히지 않는다:** C1~C9 밖의 정리 · 이름 바꾸기 · 리팩터링 금지.

## 3. 검토 전용 화면 (신규 기본 스타일 확인용)

`prototypes/story-shell-defaults/`: 비레거시 `StoryShell`을 실제로 렌더하는 가짜 3장면 강의(진짜 미션 원고를 쓰지 않는 중립 예시 문장). 포함: 흐름 띠, 제목 · 핵심 문장, HTML 그림(C3 역할 클래스 전부), 주의, 출처 줄 + P 버튼, 다음 단계, P 본문(「화면에서 옮긴 문장」 + h3 · h4 제목 · 표), 인덱스 묶음 3개 + 레일 항목, 마지막 장면 끝 동작(C7), 주소 `?scene=1~3` · `?theme=light`. 테마는 기존 `PresentationTheme` 컴포넌트나 `data-presentation-theme`를 그대로 쓴다. GNB 높이 52 자리는 단순 머리줄로 흉내 내도 된다.

## 4. 시험

- **Vitest:** `useStoryDock.test.ts` 기존 12폭 유지 + 필요 시 추가. `StoryShell` 렌더 시험: C7 슬롯 있음/없음, legacy 모드에서 출력 DOM 불변(슬롯 없을 때 기존 마크업 스냅샷 수준 비교). C8 기본값 · 켬.
- **Playwright `playwright/story-shell-defaults.spec.ts`**(검토 전용 화면 대상, `PLAYWRIGHT_PORT` 등 기존 spec 관례 따름 — 포트 4180~4279는 이 PC 예약이라 쓰지 않는다): 1920 · 1440 · 1280 × Dark · Light에서 역할 px · 최소 15px · 가로 넘침 0. 프레임 1567/1568 · 1719/1720 · 1775/1776 · 2007/2008에서 P만 · 인덱스만 · 둘 다(순서 두 가지) 모드. 서랍 하나 · Esc → 연 버튼 포커스 복귀 · 닫기 버튼 복귀 · resize 왕복 상태 · 장면 이동 시 P 닫힘과 h1 포커스. C5 44×44. C6 간격. C7 마지막 장면.
- 기존 spec은 고치지 않는다. 실행은 Claude가 한다(실패를 기존 실패와 신규 실패로 나눠 판정).

## 5. 출력

작업을 마치면 `RESULT_BEGIN` … `RESULT_END` 한 블록(한국어): 바꾼 파일 목록, C1~C9 각각 구현 위치(`파일:행`)와 legacy 영향 여부, C6 경계 표, 실행한 명령과 결과(성공 · 실패 · 샌드박스 불가), 남은 위험. 그리고 turn을 끝낸다.
