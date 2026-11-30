# B3-2 v0.7 — 작업 재개 문서 (RESUME)

> 공용 교육장 Mac은 주기적으로 초기화됩니다. 이 문서만으로 다른 PC·새 채팅·새 에이전트가 작업을 이어받을 수 있어야 합니다. **Phase가 끝날 때마다 Claude가 갱신하고 로컬 커밋합니다.** 대화 기록이나 Herdr 화면이 아니라 아래 커밋과 Git 상태로 진행을 판단하세요.

## 현재 상태

| 항목 | 값 |
| --- | --- |
| 갱신 | 2026-11-30 · **Phase D 완료** (Claude) |
| 현재 단계 | **Phase A–D 완료 · Owner Push·검토 대기** |
| 게이트 | **`READY_FOR_OWNER_PUSH_AND_REVIEW`** ([최종 보고](README.md)) |
| 브랜치 | `feature/b32-learning-refine-v07` |
| 기준 커밋 (Base) | `f75fd6ae8fc781f0894d5f35e7147d5d04602d0e` (v0.6 최종) |
| 최신 체크포인트 | 이 문서를 담은 커밋 (`git log -1 --format=%H -- reports/b32-learning-refine-v07/RESUME.md`) |
| 작업 폴더 | `~/codyssey-mission-tech-glossary-b32-v07` (git worktree) |
| 검토 모드 · 포트 | `b32-v07` · 4178 (`npm run dev:b32-v07`) · http://localhost:4178/#/missions/main-M06/story |
| Push | 하지 않음 (Owner만) |

## 요구사항 요약

원문: [owner-instruction.md](owner-instruction.md) (01–16 수신 확인). v0.6을 학습한 Owner의 검수 의견(기술 축이 경로를 바꾸지 않음 · 중복 · 중첩 UI · 현재 위치 불명 · REST 범위 혼재 · Side 과다)을 해결하는 **교육 콘텐츠 편집** 작업. 기존 화면이 아니라 학습 가치를 보존. 기술 축 → 학습 관점(전체·Git·Python·외부 AI, 하나 선택)이 질문·순서·관련 Side·Lab·시작·이전/다음·인덱스를 실제로 바꿈. 한 슬라이드 = 한 질문 = 한 시각화. You Are Here(방향·Python 구획). Side Quest 정확히 2편(Git 스테이징 · REST API와 CRUD). v0.2–v0.6·공개 빌드 불변. 실제 AI API 0회. Phase A–D 연속, 일반 판단마다 Owner 승인 요청 없음.

## 설계 문서

| 문서 | 경로 | 소유 |
| --- | --- | --- |
| 설계 (원칙·관점 모델·경로·시각화 26·You Are Here·화면·원고 형식·URL·구현 범위·QA) | [design-v0.7.md](../../content/mission-stories/main-m06/design-v0.7.md) | Claude |
| 학습 원고 (허브·위치·관점 4·단위 17·Side 2편 9단계·Practice 9·이전 주소 대응 73) | [learning-v0.7.md](../../content/mission-stories/main-m06/learning-v0.7.md) | Claude (Codex는 수정 금지, 문제는 보고) |
| 편집 판단표 (KEEP/REVISE/MERGE/MOVE/RETIRE) | [content-editorial-decisions.md](content-editorial-decisions.md) | Claude |
| 교육 검토 (Phase A 원고 검토 · Phase C 브라우저 검토) | [learning-path-review.md](learning-path-review.md) | Claude |
| Codex 사전 분석 | [codex-preanalysis.md](codex-preanalysis.md) | Codex |
| Codex 설계 검토 (B-0) | [codex-design-review.md](codex-design-review.md) · 협의 결과 [설계 §15](../../content/mission-stories/main-m06/design-v0.7.md#15-phase-b-0-협의-결과-2026-11-30) | Codex · Claude |
| 교차 검토 | [claude-review-1.md](claude-review-1.md) (2회차는 CSS 1건, [경로 검토](learning-path-review.md)에 기록) | Claude |
| QA·최종 보고 | [README.md](README.md) · Codex 노트 [Phase B](codex-phase-b-notes.md) · [수정 1·2회차](codex-c1-notes.md) | Codex(QA) + Claude |
| 원본 (수정 금지) | `storyboard-v0.5.md` · `quests-v0.6.md` · `lab-guide-v0.3-r1.md` · `assets/evidence/*` | — |

## Phase 진행

| Phase | 담당 | 상태 | 커밋 | 메모 |
| --- | --- | --- | --- | --- |
| A 편집·설계 | Claude (+ Codex 사전 분석) | **완료** | 이 체크포인트 | 원고 자체 검사(스크립트): 단위 17 · Side 9 · Lab 9 · 관점 14/6/10/8 · 시각화 26 · 이전 주소 73/73 · 용어 ID 전부 용어사전에 존재 · 관점 질문 행 = 경로 소속 · 전체 목표 순서 3·4·2·1·5 · Practice 원인 이해 규칙 |
| B-0 설계 검토 | Codex → Claude 협의 | **완료** | B-0 반영 커밋 (`git log --grep 'B-0' -1`) | 문제 8(높음 6·중간 2)·질문 5 모두 반영: 관점 우선순위·복귀 표·Lab 링크 주입·근거 대응·Lab 07/08 횟수·`rest-5` 그림·AST 파싱·발표 합격 조건 |
| B 구현 | Codex | **완료** | Phase B 체크포인트 (`git log --grep 'Phase B' -1`) | [노트](codex-phase-b-notes.md): tsc·공개·검토 빌드 5종 통과, v0.7 단위 40/40, 전체 Vitest 668/673(기존 5). Claude 실행 Playwright v0.7 18/22([run1](playwright-logs/run1-v07.log)) |
| C 교차 검토 (수정 최대 2회) | Claude ↔ Codex | **완료** | `dbefed9` (C1) · 최종 커밋 (C2) | [검토 1](claude-review-1.md) R1–R11 해결 → Playwright 26/26. 2회차 CSS 1건. 52화면 교육 검토 2회 PASS. 수정 2회 사용 |
| D 최종 QA·최종 커밋 | Claude | **완료** | 최종 커밋 | v0.7 26/26 · v0.6 30/30 · v0.5 20/20 · v0.4 29/29 · v0.3 16/16 · 기존 69/69 · Vitest 675/680(기존 5) · tsc·공개·검토 빌드 5종 · 격리 0건 · mission:ui-check 기존 실패만 · API 0회 · 비밀값 0 |

## 남은 작업

에이전트 작업은 끝났습니다. 남은 것은 Owner 단계입니다.

1. Owner Push(아래 명령).
2. Owner 검토: `npm run dev:b32-v07` → 허브에서 관점 4개 전환, 전체 14단위, `git-result`·`validate-exit`·`side=rest-3`, Lab 07(외부 AI 관점) 확인. 알려진 문제는 [README §9](README.md#9-알려진-문제와-미검증-항목).
3. GPT 독립 콘텐츠 검토·Owner 원고 승인(최종 게이트), PR·병합·배포 판단.

## 변경 파일

- Phase B–D (Codex 구현, Claude 커밋): 새 `src/b32Story/` v0.7 파일(`B32HubV07`·`B32StoryV07`·`B32WhereV07`·`B32LabV07`·`B32LearningReturnV07`·`B32Visual*V07`·`parseLearningV07`·`learningV07`·`routeV07`·`visualDataV07`·`b32V07.css`·`learningV07.test.tsx`), `playwright/b32-learning-refine-v07.spec.ts`. 공유 파일 선택형 입력만: `B32Lab.tsx`·`B32LabMarkdown.tsx`·`B32LearningIndex.tsx`·`B32LearningReturn.tsx`·`B32IntegratedApiFigures.tsx`(export). 설정: `package.json`·`playwright.config.ts`·`vite.config.ts`·`src/App.tsx`·`reviewMode.ts`. 보고: `README.md`·`claude-review-1.md`·`codex-*`·`playwright-logs/`·`screens/`.

### Phase A

- 추가: `content/mission-stories/main-m06/design-v0.7.md`, `learning-v0.7.md`, `reports/b32-learning-refine-v07/owner-instruction.md`, `RESUME.md`, `content-editorial-decisions.md`, `learning-path-review.md`, `codex-preanalysis.md`(Codex 작성, Claude 커밋)
- 코드·기존 원고·Lab 원고 변경 0.

## 에이전트 인수인계

| 역할 | 모델 (실제 화면 확인) | 하는 일 |
| --- | --- | --- |
| Claude Code | Opus 5.5 · high | 총괄·콘텐츠 편집·교육 검토·Playwright 실행(샌드박스 밖)·**모든 로컬 커밋** |
| Codex | GPT-6.2-Sol · high · `workspace-write` · approval `on-request` (Herdr pane `w7:p2`, 이름 `codex-v07`, 화면 하단 `GPT-6.2-Sol high` 확인) | 설계 검토·웹 구현·테스트·기술 QA. commit/push/stash 금지 |

**Herdr에서 Codex를 다시 띄우는 법** (Claude가 Herdr pane 안에서, `HERDR_ENV=1` 확인 후)

```sh
herdr pane split --current --direction right --cwd ~/codyssey-mission-tech-glossary-b32-v07 --no-focus
herdr agent start codex-v07 --kind codex --pane <새 pane ID> -- -m gpt-6.2-sol -c model_reasoning_effort=high -s workspace-write -a on-request -C ~/codyssey-mission-tech-glossary-b32-v07
herdr agent read codex-v07 --source visible --lines 20   # 화면 아래 'GPT-6.2-Sol high' 확인
```

새 Codex에게는 “이 RESUME.md와 design-v0.7.md를 읽고 현재 Phase를 이어서 하라”고 전달하고, 전달 후 `herdr agent read`로 실제 작업 시작을 확인합니다. Codex 샌드박스에서는 `herdr agent list`가 `Operation not permitted`로 실패합니다(사전 분석 §6). 로컬 서버 바인딩·Chromium 실행도 막혀 있어 Playwright 실행·캡처는 Claude가 샌드박스 밖에서 `PLAYWRIGHT_CHANNEL=chrome`으로 합니다.

## 테스트 기준선 (Phase A, Codex 샌드박스, 기준 커밋)

- `tsc --project tsconfig.app.json --noEmit` 통과 · v0.6 단위 48/48 · 전체 Vitest **628/633**(실패 5 = `scripts/glossary_visual_contract.test.mjs` 기존: 88·144·159·176·212줄) · v0.6 Playwright `--list` 30개.
- v0.6 최종 기록(재사용): Playwright v0.6 30/30 · v0.5 20/20 · v0.4 29/29 · v0.3 16/16 · 기존 B3-2 69/69 · `mission:ui-check` 기존 실패 `all 21 card links introduce a mission`.

## 알려진 결정

- Practice Lab 본문은 다른 판과 공유하므로 바꾸지 않고, 관점별 목록과 v0.7 머리(실행 → 관찰 → 원인 이해)만 둠. Lab 01은 준비 Lab으로 Git 관점에서 원인 이해 링크 없음.
- v0.7에서는 v0.5 33화면 전체 경로를 노출하지 않음. 옛 주소(v0.6 Main·Side, v0.5 Scene)는 대응 단위로 이동·보관 안내.
- `S4-1`의 REST 정의는 Side B로 이관, Main `api-request`는 범위 안내 한 줄.
- 실제 AI API 호출 0회. Phase A는 저장소 안 근거 파일만 읽음(외부 접근 없음).

## 작업 재개 명령

```sh
cd ~/codyssey-mission-tech-glossary-b32-v07 || git -C ~/codyssey-mission-tech-glossary worktree add ~/codyssey-mission-tech-glossary-b32-v07 feature/b32-learning-refine-v07
cd ~/codyssey-mission-tech-glossary-b32-v07
git status -sb && git log --oneline -5
npm ci
# Phase B 이후
npm run dev:b32-v07      # 포트 4178 · http://localhost:4178/#/missions/main-M06/story
```

원격에 브랜치가 없으면(Owner가 아직 Push하지 않음) 이 PC의 로컬 커밋만 존재합니다. 초기화 전에 Owner가 Push해야 다른 PC에서 이어받을 수 있습니다.

## Owner Push 명령

```sh
git -C ~/codyssey-mission-tech-glossary-b32-v07 push origin feature/b32-learning-refine-v07
```
