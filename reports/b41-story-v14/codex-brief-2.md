# Codex 2차 지시 — 시안 · 설계 표 독립 검토 (가이드 §8-1 D5)

- 같은 worktree `C:/Users/user/b41-story-design`, **읽기 전용**(파일 수정 · 생성 · 커밋 금지). B4-2 worktree 접근 금지.
- 1차 기술 검토(당신의 결과)는 `reports/b41-story-v14/codex-raw.txt`에 있다. 이번에는 Claude가 만든 **설계 문서와 실제 크기 시안**을 검토한다.

## 대상
1. `reports/b41-story-v14/design-plan.md` (13장면 계획 · 공통 CSS · 교차 검토 · Owner 결정 · 게이트)
2. 시안 `content/mission-stories/main-m07/visual-design/v14/` (`scene-05.html` · `scene-07.html` · `scene-09.html` · `v14.css` · `v14.js`)
3. 캡처 `reports/b41-story-v14/mockup/*.png` 와 측정 `mockup/mockup-metrics.tsv` — 이미지 보기 도구가 있으면 최소 다음을 직접 본다: `v14-s05-1920-dark.png`, `v14-s07-1280-dark.png`, `v14-s09-1280-light.png`, `v14-s05-1920-dark-p-index.png`, `v14-s09-1440-dark-p.png`, `v14-s07-1920-dark-file.png`
4. 원고 정본 `src/b41Pilot/screenCopy.ts` (r4) 와 현재 장면 코드 `src/b41Pilot/scenes/Scene05.tsx` · `Scene07.tsx` · `Scene09.tsx`

## 검토 질문 (각 항목 PASS / 수정 필요 / 미검증 + 근거 `파일:행` 또는 캡처 이름)
1. **원고 보존:** 시안 3개의 화면 문장(핵심 · 주의 · 다음 단계)과 P 「화면에서 옮긴 문장」을 합치면 r4의 해당 장면 description · supplement · next 문장이 **빠짐없이, 글자 그대로** 있는가? 바뀐 글자 · 빠진 문장 · 중복을 목록으로.
2. **그림 정보 보존:** 시안 그림이 현재 Scene05/07/09의 라벨 · 상태 · 결과 · 근거 표시(실측 · 시험 입력 · 회귀 기록 · 해석)를 모두 갖는가? 시뮬레이션 로직(`simulation.ts`)과 결과가 같은가(장면 9의 조건 5 × Agent 2, 장면 7의 키 경로 × 단계, 장면 5의 계정 3)?
3. **v1.4 규격:** UI 기준 §5 순서 · §7 글자 역할(SVG 1280 단위 23/28/22/18/16 규칙의 타당성) · §11 dock 판정 · 조작 UI 네 종류 · 의미 색 토큰. 측정 방식(`capture-mockups.mjs`)의 허점.
4. **13장면 표(§2-3):** 장면별 핵심 문장 · 주의 배정이 가이드 §1-2 · §1-12 규칙(특히 "P를 닫은 화면만으로 이전 결과 → 이유 → 수행 → 결과가 이어진다")에 맞는가? 문장 번호 오류.
5. **대형 화면 판정 L1~L6** 예상(§3-4)에 동의하는가? Dark · Light 대비 문제.
6. **Owner 결정 O1~O9**와 게이트 판정(PARTIAL)이 타당한가? 빠진 결정 · 위험.

## 출력
`RESULT_BEGIN` … `RESULT_END` 한 블록, 한국어. 끝에 "D5 판정: PASS / 수정 필요" 한 줄.
