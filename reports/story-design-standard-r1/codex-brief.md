# Codex 독립 검토 지시 — 미션 스토리 공통 디자인 표준 개정안 (구현 · CSS 관점)

> 작업 폴더: 이 worktree(`docs/story-design-standard-r1`, 기준 `origin/main` = `d53881e`, PR #63 병합). 모델 GPT-6.2 Sol High. 담당: CSS · 컴포넌트 · 회귀 관점. 교육 · 문장 관점은 Claude가 따로 쓴다. 서로의 초안을 보지 않고 먼저 독립으로 쓴 뒤 교차 검토한다.

## 0. 범위와 금지

- **설계와 검토만 한다.** 제품 코드(`src/**`, `playwright/**`, `content/**`, `public/**`)와 기존 문서(`docs/**`, `AGENTS.md`)를 고치지 않는다. 쓰는 파일은 아래 산출물 하나뿐이다.
- 공통 CSS 리팩터링 · 기존 미션 변경 · 표준 승격 · 커밋 · push를 하지 않는다. vitest · vite · Playwright를 실행하지 않는다. 권한 변경이나 상승 요청을 하지 않는다.
- 다른 폴더(`C:\Users\user\codyssey-mission-tech-glossary`, B4-2 작업 중)를 읽기만 하고 쓰지 않는다. 이 worktree만 본다.

## 1. 읽을 것

1. 승인 근거: `reports/b32-desktop-visual-r1/RESUME.md` · `visual-qa-r1.md` · `codex-fix-r1.md`, 승인 시안 `content/mission-stories/main-m06/mockup-v0.8-desktop-r3/`(README · shared.css · chrome.js).
2. 구현: `src/b32Story/b32V08MainLayout.css`, `useStoryDock.ts`, `B32StoryV08.tsx`, `b32V08.css`, `B32LearningIndex.tsx`, `B32FlowStripV08.tsx`, V07 공용 그림의 V08 전용 prop.
3. 공통 UI: `src/missionUI/**`(특히 `PresentationTheme.tsx`), 전역 CSS 토큰, 다른 미션 스토리(`b11Story`, `b21StoryV3`, `b31*`, `b41Pilot`, `b42Story`, `b61Story`)의 레이아웃 · 테마 사용 방식.
4. 현행 기준: `docs/mission-guides/mission-ui-standard.md`(v1.3) · `mission-ui-standard-verification.md` · `mission-story-production-guide.md` §2 · §5 · §8 · `mission-start-gate.md`.
5. 회귀 시험: `playwright/` 중 스토리 · 공통 UI · 개념지도 모바일 계약 관련 spec, `vite.config.*`, `package.json` 스크립트.

## 2. 답할 것 (Codex 담당 5항목)

1. **B3-2 승인 CSS · 컴포넌트 구조 분석.** r3.1 규격(1328 프레임 · 24 여백 · 역할별 px · 패널 440/288/56 · dock 경계 · 모달 서랍 · 자연 높이 · 3단 줄바꿈 규칙)이 어디에 어떻게 구현되었는지. B3-2 전용 값과 공통으로 올릴 수 있는 값을 나눈다. 하드코딩 · 중복 · V07 공유 파일 의존을 지적한다.
2. **공통 토큰 · 미션별 CSS 분리 설계.** 토큰 이름 체계(예: `--story-*`), 단일 관리 위치(파일 경로 제안), 레이아웃 셸(프레임 · 이동줄 · P · 인덱스 · dock 판정)을 공통 컴포넌트/훅으로 올리는 방안, 미션이 덮어쓸 수 있는 것과 없는 것. 중복 CSS를 막는 규칙.
3. **기존 공통 UI · 테마 재사용.** `PresentationTheme`(Dark 기본 · Light), 의미 색 토큰, 기존 이동 · P · 키보드 · deep link 계약과 충돌 없이 얹는 방법. 전역 h1~h3 색 같은 알려진 함정.
4. **신규 미션 재사용 방법.** 새 미션 스토리가 공통 셸을 opt-in 하는 최소 절차(파일 · import · 원고 필드 · 시험 템플릿).
5. **기존 미션 영향 · 회귀 시험.** B1-1 · B2-1 · B3-1 · B6-1(기준 화면, 변경 제외) · B3-2 V05~V07 · B4-1 · B4-2에 미치는 영향, 보호 방법(opt-in 클래스 범위 · 바이트 비교 캡처 · spec), 공통화 리팩터링을 할 때 단계(무변경 추출 → 바이트 동일 확인 → 적용)와 필요한 자동 검사(폭 · 넘침 · 최소 글자 · 패널 모드). 개념지도 · 공통 UI의 모바일 계약 보호 방법.

## 3. 산출물

`reports/story-design-standard-r1/codex-independent-r1.md` 하나. 한국어, 표 중심, 근거는 `파일:줄`로. 구성:

1. 요약(5줄 이내)
2. B3-2 구조 분석 — 공통 후보 / B3-2 전용 / 문제점 표
3. 토큰 · 셸 설계안 — 파일 배치도, 토큰 목록(이름 · 값 · 역할 · 덮어쓰기 허용 여부)
4. 공통 UI · 테마 재사용 방안과 위험
5. 신규 미션 적용 절차(단계별)
6. 기존 미션 영향표와 회귀 시험 계획(자동 / 실제 화면 구분)
7. 표준 문서에 넣을 조항 후보(UI 기준 v1.4 후보 중심) — 현행 조항 → 제안
8. 확인 못한 것 · Owner 결정이 필요한 것

## 4. 보고

파일을 쓴 뒤 아래 블록을 출력하고 턴을 끝낸다.

```
RESULT_BEGIN
STAGE: independent-r1
FILE: reports/story-design-standard-r1/codex-independent-r1.md
SUMMARY: (5줄)
OWNER_DECISIONS: (번호 목록)
UNVERIFIED: (목록)
RESULT_END
```
