# 공통 StoryShell C1~C9 인수인계

- 브랜치 `refactor/story-shell-c1-c9`, 작업 기준 `d4624bc` (`origin/main` 기준 `337bb54`).
- `START_GATE = PASS`는 B4-1 설계 계획 §1의 기록을 재사용했다. `VISUAL_DESIGN_GATE = PASS`와 O1~O12 채택은 작업 브리프와 Owner 승인 기록을 확인했다.
- 범위는 비레거시 공통 셸, 선택형 인트로 안내, 검토 화면과 시험이다. 브라우저 회귀와 `VISUAL_QA_GATE`는 Claude 독립 검수 단계다.

## CSS 책임 분리

| 소유 | 적용 범위 |
| --- | --- |
| 공통 `src/missionUI/storyShell.css` | 프레임과 여백, 위·아래 이동줄, 설명·인덱스 패널 및 레일, 흐름 띠, 주의, 출처 줄과 P 누름 영역, 글자 역할, 의도별 줄바꿈 클래스 |
| 미션 CSS | 그림 좌표와 관계선, 결과 역할색, SVG 단위, 시뮬레이션, 조작 줄과 근거 표시 배치 |
| 검토 화면 `prototypes/story-shell-defaults/prototype.css` | 검토용 머리줄, 가상 표본의 HTML 그림과 표 배치 |

공통 CSS의 C1~C6·C9는 `.mission-story-shell:not(.story-shell--legacy-styles)` 안에 있다. 승인 기준의 공통 틀 CSS와 토큰 선언은 동일하다. 공통 CSS의 미션 선택자는 0개다. C7은 끝 동작을 제공한 마지막 장면에 적용한다. C8은 `pcRecommendation`을 켠 인트로에 적용한다.

## C6 프레임 경계와 내용 폭

`W`는 스크롤바를 뺀 실제 `.story-dock-frame` 폭이다. r2 검수에 따라 패널 margin을 제거했다. 장면 안쪽의 `--story-gutter` 24px이 dock·레일 가장자리와 장면 내용 상자 사이의 여유를 제공한다. `--story-gap` 12px은 이 거리의 시험 기준이다. 내용 폭 = `min(1328, W − 붙은 패널 폭의 합) − 48`이다. 모달 서랍은 계산상 폭 0이다. 아래 수치는 CSS 계산값이다.

| 프레임 경계 및 직후 W | P만 | 인덱스만 | P → 인덱스 | 인덱스 → P |
| ---: | --- | --- | --- | --- |
| 1568 | 1280 · P 서랍 | 1232 · 인덱스 dock | 1232 · 인덱스 dock | 1232 · 인덱스 dock + P 서랍 |
| 1569 | 1280 · P 서랍 | 1233 · 인덱스 dock | 1233 · 인덱스 dock | 1233 · 인덱스 dock + P 서랍 |
| 1720 | 1232 · P dock | 1280 · 인덱스 dock | 1232 · P dock + 인덱스 서랍 | 1232 · P dock + 인덱스 서랍 |
| 1721 | 1233 · P dock | 1280 · 인덱스 dock | 1233 · P dock + 인덱스 서랍 | 1233 · P dock + 인덱스 서랍 |
| 1776 | 1280 · P dock | 1280 · 인덱스 dock | 1232 · P dock + 레일 | 1232 · P dock + 레일 |
| 1777 | 1280 · P dock | 1280 · 인덱스 dock | 1233 · P dock + 레일 | 1233 · P dock + 레일 |
| 2008 | 1280 · P dock | 1280 · 인덱스 dock | 1232 · P dock + 인덱스 dock | 1232 · P dock + 인덱스 dock |
| 2009 | 1280 · P dock | 1280 · 인덱스 dock | 1233 · P dock + 인덱스 dock | 1233 · P dock + 인덱스 dock |

1568·1569px에서 P를 먼저 열면 모달의 전환 버튼이 P를 닫고 인덱스를 연다. 뷰포트 1920×1080에서는 P 단독 dock, 인덱스 단독 dock, P dock + 레일 모두 내용 폭 1280px이다. Playwright는 12개 경계 폭에서 내용 상자 1232px 이상, dock 상태의 장면 외곽 1280px 이상, 패널과 내용 상자의 거리 12px 이상을 단언한다. dock 판정과 기존 12폭 단위 시험은 기준 커밋과 동일하다.

r2 수정 후 `npx --no-install tsc -b`, Playwright spec 타입 검사, 기준 CSS·dock 코드 대조, 위 표의 계산 검증을 통과했다. 브라우저 실측은 Claude 독립 검수에 남아 있다.

## 검증과 독립 검수

| 검증 | 결과 |
| --- | --- |
| `npx --no-install tsc -b` | 성공 |
| TypeScript 컴파일러 API `noEmit` 검사 | 검토 화면과 Playwright spec 검사 성공. 기존 spec 관례의 `process.env` 선언을 검사 중 메모리에 제공했다. |
| Node 정적 렌더 단언 | C7 위·아래 동작 및 슬롯 생략, C8 기본·opt-in, `d4624bc` 레거시 정적 마크업과 공통 틀 CSS 비교 성공 |
| `git diff --check -- src/missionUI` | 성공 |
| `npx --no-install vitest run src/missionUI/storyShell.test.tsx src/missionUI/storyOverview.test.tsx src/missionUI/useStoryDock.test.ts` | Vite 설정 로드 중 esbuild `spawn EPERM`. Claude 실행 필요. |
| Playwright · 시각 회귀 | Claude 실행 필요. `PLAYWRIGHT_PORT=4174`로 신규 spec을 실행하고, B3-2 V08 Main 및 보호 화면의 승인 기준과 대조한다. |

검토 화면은 Vite 개발 서버의 `/prototypes/story-shell-defaults/`에서 열린다. `?scene=1`, `?scene=2`, `?scene=3`으로 진입하고 `&theme=light`로 밝은 화면을 고른다. 출처 줄의 짧은 P 버튼은 인라인 배치를 유지하며 투명 영역으로 크기를 확보한다. 링크가 아주 가까운 경우 링크가 자기 누름 영역을 우선하므로, 미션 통합 시 P 주변의 44×44px 공간을 실제 출처 문장에서도 확인한다.

## 독립 검수 r1 후속 수정

Claude의 r1 검수에서 Vitest `src/missionUI` 45건과 검토 화면 Playwright 26건이 통과했다. 아래 수정 뒤의 브라우저 재검수는 Claude가 실행한다.
후속 수정의 `npx --no-install tsc -b`, 검토 화면과 Playwright spec의 별도 타입 검사, 공통 틀 CSS의 `d4624bc` 대조를 통과했다.

| 요청 | 반영 | 브라우저 시험 단언 |
| --- | --- | --- |
| 프로그램 초점 표시 | 비레거시 장면·패널 제목의 포커스 링을 숨긴다. 키보드로 조작 요소를 선택할 때 링이 표시된다. | 장면 직접 진입·이동, P 및 인덱스 열기 뒤 제목 초점과 `outline-style: none`, Tab으로 이동한 P 버튼의 3px 링 |
| C7 끝 동작 | 하단 끝 링크에 같은 이동줄의 활성 다음 버튼 스타일을 적용한다. | 링크 역할과 소개 이동, 44px 높이, 밑줄 없음, 활성 다음 버튼과 테두리·여백·색 비교 |
| C1 흐름 띠 | 링크 밑줄을 없애고 hover의 강조 테두리와 키보드 포커스 링을 표시한다. | 기본·hover 테두리 비교, Shift+Tab으로 이동한 링크의 링 |
| 검토 화면 머리줄 | 머리줄에 프레젠테이션 테마를 적용한다. | PC 3해상도 × Dark·Light에서 머리줄과 장면 화면의 배경·글자색 비교 |

## 독립 검수와 상태 (Claude, 2026-12-13)

- **판정 PASS — 신규 회귀 실패 0, B3-2 · 다른 미션 화면 변화 0:** [visual-qa-r1.md](visual-qa-r1.md). 검수 중 r1(초점 링 · 끝 동작 모양 · 흐름 띠 밑줄 · 검토 화면 머리줄)과 r2(**C6 margin 제거** — 간격이 장면 영역을 줄여 §11 불변식과 B4-1 SVG 단위표 하한을 깨던 문제) 수정을 반영했다. 위 C6 표는 r2 기준 값이다.
- B3-2 V08 Main 312상태 · 보호 120장 · 다른 미션 48장 바이트 동일(PR #65 허용 오차 기준), `tsc -b`, Vitest 899(실패 6 = 기준 동일), Playwright 신규 26 · B3-2 V08 53 · V07 26 통과, 회귀 18 spec 198 통과 · 42 기존 실패(기준과 목록 동일).
- **문서 정합성(Claude):** UI 기준 §1 적용 순서 · §7 좁은 그림 전환 기준(장면 프레임 1000px 미만 하나, 1280×720은 PC 도식) · §11 간격 계약 · §12 구현 상태와 슬롯 · 클래스 목록, B4-1 설계 문서의 O6 · §2-2 · §3-0 · §7(승인 기록, `VISUAL_DESIGN_GATE = PASS`), B4-1 RESUME의 O1~O12 · 승인 커밋, 시안 README, [b4-1-status](../../docs/mission-guides/b4-1-status.md). 표준 버전은 v1.4 유지.
- **미검증:** 실제 미션 화면(원고 · 그림 · 출처 문장)에서의 신규 기본 스타일 — B4-1 본편 적용 단계에서 검증.

```text
STAGE: 공통 셸 보완 C1~C9 구현 · 독립 검수 완료 → GPT 검토 · Owner 승인 대기 (main 병합 금지)
BRANCH: refactor/story-shell-c1-c9 (base d4624bc = origin/main 337bb54 + B4-1 설계 승인 커밋)
NEXT: GPT 검토 · Owner 승인 · 병합 → B4-1 본편 v1.4 적용(별도 승인, B4-2 회귀 필수) → B4-2
```
