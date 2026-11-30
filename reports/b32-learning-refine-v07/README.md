# B3-2 v0.7 — Learning Experience Refinement · 최종 보고

- 브랜치 `feature/b32-learning-refine-v07` · Base `f75fd6ae8fc781f0894d5f35e7147d5d04602d0e` (v0.6 최종) · 검토 모드 `b32-v07` · 포트 4178
- 지시서 [owner-instruction.md](owner-instruction.md) · 설계 [design-v0.7.md](../../content/mission-stories/main-m06/design-v0.7.md) · 원고 [learning-v0.7.md](../../content/mission-stories/main-m06/learning-v0.7.md) · 편집 판단 [content-editorial-decisions.md](content-editorial-decisions.md) · 교육 검토 [learning-path-review.md](learning-path-review.md) · 재개 [RESUME.md](RESUME.md)
- 협업 로그: [Codex 사전 분석](codex-preanalysis.md) → [B-0 설계 검토](codex-design-review.md) → [Phase B 노트](codex-phase-b-notes.md) → [Claude 검토 1](claude-review-1.md) → [수정 1·2회차 노트](codex-c1-notes.md) · Playwright 로그 [playwright-logs/](playwright-logs/) · 대표 캡처 [screens/](screens/)

## 커밋 이력

| 커밋 | Phase | 내용 |
| --- | --- | --- |
| `ccda670` | A | 원고·설계·편집 판단·경로 검토·RESUME·Codex 사전 분석 |
| `0956c3c` | B-0 | Codex 설계 검토 P1–P8·Q1–Q5 반영 (웹 통합 기준 원고) |
| `9f06682` | B | Codex 구현 체크포인트 · Claude Playwright 1차 18/22 · 검토 1 |
| `dbefed9` | C1 | 수정 1회차(R1–R11) · Playwright 26/26 |
| 최종 커밋 (이 보고) | C2 · D | 수정 2회차(CSS) · 최종 QA · 보고 |

## 최종 보고 항목

### 1. 최종 브랜치와 HEAD

`feature/b32-learning-refine-v07` · HEAD = 이 보고를 담은 커밋(`git log -1 --format=%H`).

### 2. 전체 및 관점별 실제 슬라이드 수

| 경로 | 슬라이드 | 공식 목표 |
| --- | --- | --- |
| 전체 Main | **14** | ③④②①⑤ **5/5 충족** |
| Git | **6** (관점 전용 `diff-hunk` 1) | ③④⑤ 관련 |
| Python | **10** (관점 전용 `cli-entry`·`capture` 2) | ③④②①⑤ 관련 (충족으로 표시하지 않음) |
| 외부 AI | **8** (요청 도착 → 생성 순서로 재배열) | ④①②⑤ 관련 |
| 공통 학습 단위 | 17 | — |

모든 수는 원고 데이터에서 계산되며 Playwright가 처음부터 끝까지 이동하며 `n / N`을 확인했습니다.

### 3. Side Quest 2편의 분량

| 편 | 화면 | 탐구 단계 |
| --- | --- | --- |
| A · Git 스테이징 (`stage`) | **4** | 궁금증 → 세 칸 → 두 diff의 비교 쌍 → B3-2가 두 diff를 모으는 이유 |
| B · REST API와 CRUD (`rest`) | **5** | 클라이언트 vs 서버 → API·REST·HTTP·HTTPS·JSON → CRUD 시뮬레이션(I13) → 상태 코드 vs 응답 본문 → Express·FastAPI·Uvicorn과 B3-2의 범위 |

v0.6 5편 25화면 → 2편 9화면.

### 4. 유지·수정·통합·이관·폐기 결과

| 구분 | KEEP | REVISE | MERGE | MOVE | RETIRE |
| --- | --- | --- | --- | --- | --- |
| v0.6 Main 15 | 0 | 13 | 2 | 0 | 0 |
| v0.6 Side 25단계 | 0 | 7 | 11 | 1 | 6 (+ SQ02·SQ04 편 해체, SQ05 제외) |
| v0.5 원본 33화면(자산) | 3 | 16 | 9 | 1 | 4 |
| 인터랙티브 I1–I13 | 1 | 9 | 2 | 0 | 1 (I10) |
| Lab 01–09 | 9(본문) | 1(머리) | 0 | 1(함께 실습 명령) | 0 |

근거와 행별 판단은 [편집 판단표](content-editorial-decisions.md). 원본은 v0.5·v0.6 모드와 Git 이력에 그대로 있으며, 옛 주소 73개는 대응 단위로 이동·보관 안내됩니다.

### 5. 중첩 UI 제거 결과

- 기존 슬라이드·대화형 컴포넌트를 통째로 마운트하지 않고 데이터·순수 로직만 재사용한 **단일 목적 시각화 26개**(기존 SVG 2 · 새 그림 12 · 시뮬레이션 12).
- 52개 학습 화면 전수(Claude 실측): 핵심 시각화 정확히 1개, `tablist` 0, 시각화 안 하위 덱·자체 이전·다음 0. v0.6의 하위 덱 7곳·주제 모드 탭 6종·원본 머리·원본 링크·복습 영역 제거.
- 남은 조작은 같은 질문 안의 조건 선택(사례·시나리오·커밋/PR·add 전후·메서드)·슬라이더·실행 버튼뿐입니다.

### 6. 현재 위치 표시 구현

허브 구조도와 같은 5노드 + Python 구획(문맥·요청·검증)을 작게 그리고, 현재 동작을 **방향이 있는 굵은 선·큰 화살촉**(연결), **구획 칩**(Python 안), **노드 테두리**(외부 AI 안·사용자 판단)로 강조하며 같은 내용을 `지금 여기 · …` 글자로 표시합니다. 학습 관점은 상단 배지로 따로 표시해 위치와 섞지 않습니다. Side는 `미션에서의 관련 위치`(점선) 또는 `미션 밖 탐구`, Lab은 실행하는 동작을 표시합니다. 위치 줄 높이: 1000px 이상 ≤ 96px, 좁은 폭 구조도 ≤ 64px(Playwright 단언).

### 7. 공식 학습 목표 충족 여부

**전체 관점 5/5 충족.** ③ `git-ask`·`git-result`·`context` → ④ `prompt`·`request-json` → ② `params`·`temperature`·`max-tokens` → ① `api-request`·`http-response`·`response-extract` → ⑤ `validate-exit`·`human-judgment`. 목표 번호·문장은 v0.5 원문. 지시서 §06의 구분(Git 종료 코드 vs 출력 통로, HTTP 상태 코드 vs 응답 없음, HTTP 상태 코드 vs Python 최종 종료 코드, 프롬프트 형식 vs API JSON 구조, 최소 연결 테스트 vs 초안 기록, REST 범위 안내)은 [설계 §4.2](../../content/mission-stories/main-m06/design-v0.7.md#42-지시서-06의-구분이-일어나는-곳)의 단위에서 한 번씩 설명하고 Phase C에서 화면으로 확인했습니다. 공식 요구사항과 실제 구현(`be21c49`)의 차이는 `validate-exit`·`human-judgment`에 남겼습니다.

### 8. 신규 QA 및 기존 버전 회귀 결과

실행: Claude · 샌드박스 밖 · 설치된 Chrome(`PLAYWRIGHT_CHANNEL=chrome`) · 최종 작업 트리.

| 검증 | 결과 |
| --- | --- |
| v0.7 Playwright (`B32_V07=1`) | **26/26** ([final-v07.log](playwright-logs/final-v07.log)). 이력: 1차 18/22([run1](playwright-logs/run1-v07.log), 관점 라디오 3 · Lab 앵커 1) → 수정 1회차 후 26/26([run2](playwright-logs/run2-v07.log)) → 수정 2회차 후 26/26 |
| v0.7 교육 검토 (52화면 순서대로 2회) | PASS — [learning-path-review.md](learning-path-review.md#phase-c--실제-브라우저-검토-2026-11-30) |
| v0.6 Playwright 회귀 | **30/30** ([log](playwright-logs/regression-v06.log)) |
| v0.5 · v0.4 · v0.3 · 기존 B3-2 회귀 | **20/20 · 29/29 · 16/16 · 69/69** ([v05](playwright-logs/regression-v05.log) · [v04](playwright-logs/regression-v04.log) · [v03](playwright-logs/regression-v03.log) · [기존](playwright-logs/regression-existing.log)) |
| TypeScript `tsc -b` | 통과 |
| Vitest 전체 | **675/680** — 실패 5 = 기준과 같은 `scripts/glossary_visual_contract.test.mjs`(88·144·159·176·212행). **신규 실패 0** ([log](playwright-logs/final-vitest.log)) |
| v0.7 단위 (`--mode b32-v07 learningV07.test.tsx`) | **47/47** ([log](playwright-logs/final-vitest-v07.log)) |
| 공개 빌드 · 검토 빌드 | `npm run build` 통과 · `b32-v07`·`b32-v06`·`b32-v05`·`b32-v04`·`b32-review` 모두 통과 |
| 번들 격리 | v0.7 전용 문자열(`b32-v07-learning-index`, `data-v07-visual`)이 공개 `dist`와 v0.6·v0.5·v0.4·review 산출물에서 0건 |
| `mission:ui-check` | 기존 실패와 같음: `all 21 card links introduce a mission` ([log](playwright-logs/mission-ui-check.log)). 신규 실패 0 |
| 실제 AI API 호출 | **0회** (개발·QA 전체. Playwright가 외부 호스트 요청 0을 단언, Claude 워크스루도 외부 요청 0) |
| 민감정보 | 기준 대비 변경·추가 파일 50개 비밀값 검사 0건(저장소 이름이 담긴 지시서 원문 한 줄은 로컬 경로 패턴 점검에만 걸림). 로그의 로컬 경로는 `<worktree>`·`~`로 가림 |

### 9. 알려진 문제와 미검증 항목

- **발표 높이(1280×720)**: 위치·질문·시각화 핵심 결과는 첫 화면에 있지만, 전체 관점 14단위 중 9단위는 메시지와 이전·다음까지 보려면 스크롤이 필요합니다. 1440×900에서는 13단위가 첫 화면 안이고 `intro`만 971px(F8 그림)입니다. 키보드 이동은 영향이 없습니다.
- **Claude in Chrome 확장 미연결**: 교육 검토는 설치된 Chrome을 Playwright로 구동해 실제 렌더링 캡처로 했습니다. 사람이 직접 마우스로 조작한 검토는 Owner 검토에 남깁니다.
- 실제 강의 시간·학습자 반응: 미검증(시범 수업).
- 콘텐츠 독립 검토(GPT 등): 미실시 — Owner 최종 게이트에서 판단.
- B3-2 개념지도: 미구현(범위 밖). 용어사전에 `express`·IPC·파이프·운영체제 항목 없음(링크하지 않음).
- `mission:ui-check`·Vitest의 기존 실패는 이번 범위 밖이며 그대로입니다.
- 공유 파일 변경은 선택형 입력 추가로 한정(`B32Lab.tsx`·`B32LabMarkdown.tsx`·`B32LearningIndex.tsx`·`B32LearningReturn.tsx`·`B32IntegratedApiFigures.tsx` export)했고 기존 판 회귀가 모두 통과했습니다.

### 10. 로컬 실행 명령

```sh
cd ~/codyssey-mission-tech-glossary-b32-v07
npm ci
npm run dev:b32-v07          # 포트 4178 고정
```

### 11. 검토 URL

- 허브: http://localhost:4178/#/missions/main-M06/story
- 관점별 시작: `…/story?unit=intro` · `…/story?unit=git-ask&lens=git` · `…/story?unit=cli-entry&lens=python` · `…/story?unit=prompt&lens=ai`
- 핵심 화면: `…/story?unit=git-result` · `…/story?unit=validate-exit` · `…/story?side=rest-3`
- 이전 판 비교: `npm run dev:b32-v06` → http://localhost:4177/#/missions/main-M06/story

### 12. Owner Push 명령

```sh
git -C ~/codyssey-mission-tech-glossary-b32-v07 push origin feature/b32-learning-refine-v07
```

## 협업

| 역할 | 모델 (화면 확인) | 한 일 |
| --- | --- | --- |
| Claude Code | Opus 5.5 · high | 지시서 기록, 편집 판단·원고·설계(Phase A), B-0 협의 반영, Chrome Playwright 실행·52화면 교육 검토 2회, 최종 QA·보고, 모든 로컬 커밋 |
| Codex | GPT-6.2-Sol · high · `workspace-write` · `on-request` (Herdr pane `w7:p2`, `codex-v07`) | 사전 분석, B-0 설계 검토, Phase B 구현, 수정 1·2회차, 샌드박스 QA. commit·push 없음 |

Codex 샌드박스는 로컬 포트 열기(`EPERM`)와 Herdr 목록 조회가 막혀 브라우저 실행·캡처는 Claude가 했습니다. 수집만 한 테스트를 통과로 보고하지 않았습니다.

```
LOCAL COMMIT: COMPLETE
PUSH: PENDING OWNER
MAIN MERGE: NOT PERFORMED
DEPLOYMENT: NOT PERFORMED

GATE: READY_FOR_OWNER_PUSH_AND_REVIEW
```
