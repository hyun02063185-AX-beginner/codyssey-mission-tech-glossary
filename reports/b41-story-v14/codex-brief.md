# Codex 지시 — B4-1 미션 스토리 v1.4 공통 디자인 적용 · 기술 구조 독립 검토

- 작업 디렉터리: `C:/Users/user/b41-story-design` (브랜치 `design/b41-story-v14`, 기준 `337bb54` = origin/main, PR #65 병합)
- 권한: **읽기 전용 검토**. 파일을 고치거나 만들지 말고, 커밋하지 말 것. 다른 worktree(특히 `C:/Users/user/codyssey-mission-tech-glossary` = B4-2 작업)는 읽지도 바꾸지도 말 것.
- Claude(Lead)는 별도로 장면·디자인을 분석한다. 당신은 **Claude의 결론을 모르는 상태에서** 기술 구조만 독립 검토한다.

## 먼저 읽을 것
1. `AGENTS.md`
2. `docs/mission-guides/mission-ui-standard.md` — 특히 "신규 Story 강의 화면" §7 · §11 · §12
3. `docs/mission-guides/mission-story-production-guide.md` §1-12, §5, §8-1
4. `src/missionUI/StoryShell.tsx`, `src/missionUI/storyShell.css`, `src/missionUI/useStoryDock.ts` (+ 테스트)
5. B3-2 사용처: `src/b32Story/` 에서 `StoryShell` 을 쓰는 곳 (`story-shell--legacy-styles`)
6. B4-1: `src/b41Pilot/` 전체 (`B41Story.tsx`, `SceneFrame.tsx`, `pilot.css`, `scenes/`, `screenCopy.ts`, `copy.ts`)
7. B4-2: `src/b42Story/` 가 `pilot.css` · `.b41-*` 를 어떻게 공유하는지
8. 라우팅·테스트: `src/App.tsx` 의 B4-1/B4-2 경로, `tests/` 또는 `e2e/` 의 b41·b42·b32 관련 spec

## 검토 질문 (각각 근거 파일:행 포함)
1. **StoryShell 재사용성:** B4-1 13장면이 `StoryShell`(non-legacy 모드)을 opt-in 할 때 그대로 쓸 수 있는 것 / 막히는 것. 슬롯(흐름 띠·시각화·주의·출처 줄·다음 단계·P 상단·P 본체)과 B4-1 SceneFrame 구조의 대응. 주소 어댑터(장면 이동 URL) 연결 방식.
2. **미검증 기본 스타일 블록:** `.mission-story-shell:not(.story-shell--legacy-styles)` 블록이 v1.4 §7 표(34/26/21/20/18/18/17/16/16/15, 1328/24/1280)와 일치하는지, 빠진 역할·클래스, 전역 CSS(`repair.css` h1~h3 등)와의 충돌 위험.
3. **공통 CSS vs 미션 CSS 책임:** pilot.css 규칙을 (a) 공통 셸로 대체되어 삭제 가능 (b) B4-1 그림 전용으로 남길 것 (c) 공통 셸에 부족해서 공통 쪽 수정 PR이 필요한 것 으로 분류.
4. **pilot.css 공유 영향도:** B4-2가 의존하는 `.b41-*` 선택자 목록과, B4-1을 옮길 때 B4-2를 깨지 않게 하는 방안(예: 공유 부분 분리 파일, B4-1 전용 범위 클래스). B4-2 파일은 수정 대상이 아님.
5. **P 패널 · 학습 인덱스 · 장면 이동:** B4-1 현재 이동·설명 UI를 §11 dock 판정(P 440, 인덱스 288, 레일 56, 경계 1568/1720/1776/2008)으로 옮기는 방안, 인덱스 묶음 제안, 키보드(P 키)·포커스 처리, 기존 직접 URL·새로고침·이력 호환.
6. **v1.3 뷰포트 비례 글자/가변 무대 잔존:** B4-1 그림 SVG가 1280px 내용 폭에서 렌더 글자 21px(핵심 라벨)·17px(보조) 이상이 되는지 — viewBox 폭과 font-size로 계산해 장면별 위험 표시. 가변 무대 예외가 필요할 장면 후보.
7. **회귀 검증 계획:** B3-2 V08 Main(셸 공유), B4-2(pilot.css 공유), B1-1·B2-1·B3-1·B6-1 보호 화면, 기존 Playwright spec 목록과 새로 필요한 시험(폭·최소 글자·패널 경계 직전/정확/직후·넘침), 1920/1440/1280 × Dark/Light.

## 출력 형식
작업이 끝나면 아래 블록 하나로만 결과를 출력하고 turn을 끝낼 것. 한국어, 근거는 `파일:행`.

```
RESULT_BEGIN
## 1. StoryShell 재사용성
...
## 7. 회귀 검증 계획
...
## 위험 · Owner 결정 필요 후보
...
RESULT_END
```
