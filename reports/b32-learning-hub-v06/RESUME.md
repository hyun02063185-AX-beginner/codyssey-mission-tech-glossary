# B3-2 v0.6 — 작업 재개 문서 (RESUME)

> 공용 교육장 Mac은 주기적으로 초기화됩니다. 이 문서만으로 다른 PC·새 채팅·새 에이전트가 작업을 이어받을 수 있어야 합니다. **Phase가 끝날 때마다 Claude가 갱신하고 로컬 커밋합니다.** 대화 기록이나 Herdr 화면을 근거로 단계가 끝났다고 판단하지 말고, 아래 기준 커밋과 Git 상태를 먼저 대조하세요.

## 현재 상태

| 항목 | 값 |
| --- | --- |
| 갱신 | 2026-11-30 · **Phase D 완료** (Claude) |
| 현재 단계 | **Phase A–D 완료 · Owner Push·검토 대기** |
| 게이트 | **`READY_FOR_OWNER_PUSH_AND_REVIEW`** ([최종 보고](README.md#최종-보고-항목)) |
| 브랜치 | `feature/b32-learning-hub-v06` |
| 기준 커밋 (Base) | `ce5d4eb261dde736116f4951f75eec2fac383615` (`feature/b32-learning-index-v05`, v0.5 구현) |
| 최신 체크포인트 | 이 문서를 담은 커밋 (`git log -1 --format=%H -- reports/b32-learning-hub-v06/RESUME.md`) |
| 작업 폴더 | `~/codyssey-mission-tech-glossary-b32-v06` (git worktree) |
| 검토 모드 · 포트 | `b32-v06` · 4177 (`npm run dev:b32-v06`, 스크립트에 포트 고정) |
| Push | 하지 않음 (Owner만) |

## Owner 승인과 전체 요구사항

- 원문: [owner-instruction.md](owner-instruction.md) (지시서 01–20, 2026-11-30 수신 확인). 요약: B3-2 한정으로 v0.5 인트로를 **학습 허브**로 대체(Owner 승인 예외)하고, 기존 33화면을 **Main Quest**(공식 목표 5개, 흐름 순서 ③→④→②→①→⑤)·**Side Quest**(궁금증 5편)·**Practice Lab**(기존 Lab 9개)의 세 독립 스토리로 재구성. 전체 33화면 경로 보존. 기존 콘텐츠 삭제·재제작 금지. Phase A–D 연속 진행(일반 설계 판단마다 Owner 승인 요청 없음). 권한 확대·범위 변경·중요한 요구사항 충돌은 거버넌스대로 확인.
- 가장 중요한 결과물: 학습 허브의 시각 구성(사용자 ↓ Python ↓ 검증된 초안, Git ⇄ Python ⇄ 외부 AI, Git–AI 직접 연결 없음, Green/Amber/Blue/Purple/Gray)과 세 독립 스토리.

## 설계 문서

| 문서 | 경로 | 소유 |
| --- | --- | --- |
| 설계서 (IA·허브 시각 명세·축 필터·목표 대응표·33장 대조·인덱스·데이터·URL·I13) | [design-v0.6.md](../../content/mission-stories/main-m06/design-v0.6.md) | Claude |
| 경로 원고 (허브 글·Main 15·Side 5×5·Practice 9) | [quests-v0.6.md](../../content/mission-stories/main-m06/quests-v0.6.md) | Claude |
| Codex 인수인계 (원고 문법·구현 범위·테스트·금지) | [handover-v0.6.md](../../content/mission-stories/main-m06/handover-v0.6.md) | Claude |
| 원본 원고 (수정 금지) | [storyboard-v0.5.md](../../content/mission-stories/main-m06/storyboard-v0.5.md) | — |
| Codex 사전 분석 | [codex-preanalysis.md](codex-preanalysis.md) | Codex |
| Codex 설계 검토 (B-0) | `codex-design-review.md` (예정) | Codex |
| 교차 검토 | `claude-review-<n>.md` (예정) | Claude |
| QA·최종 보고 | `README.md` (예정) | Codex(QA) + Claude(최종 보고) |

## Phase 진행

| Phase | 담당 | 상태 | 커밋 | 메모 |
| --- | --- | --- | --- | --- |
| A 설계·콘텐츠 | Claude | **완료** | 이 체크포인트 | 원고 자체 검증: 단계 15·25·9, 참조 오류 0, 원본 33/33 참조, I1–I12 재사용, §12 대비 추가 3곳(S2-4·S3-2 Main 원본, S3-5 Lab02) |
| B-0 설계 검토 | Codex → Claude 협의 | **완료** | 이 체크포인트 | 문제 8 · 질문 3 모두 반영([검토](codex-design-review.md), [협의 결과](../../content/mission-stories/main-m06/handover-v0.6.md#8-진행-절차와-상태-기록)). 웹 통합 기준 원고 = 이 커밋 |
| B 구현 | Codex | **완료** | 이 체크포인트 | 샌드박스 Vitest 627/632(실패 5 = 기존) · spec 28개. Claude 실행 v0.6 Playwright 20 통과 · 7 실패 · 1 스킵([run1](playwright-logs/run1-v06.log)) |
| C 교차 검토 (최대 2회 추가 수정) | Claude ↔ Codex | **완료** | `9222f80` (C1) · 최종 커밋 (C2) | 교육 중점 3개 PASS. [검토 1](claude-review-1.md) R1–R9·F1–F7, [검토 2](claude-review-2.md) R10–R11 모두 해결. 수정 2회 사용 |
| D 최종 QA·최종 커밋 | Codex → Claude | **완료** | 최종 커밋 | Playwright v0.6 30/30 · v0.5 20/20 · v0.4 29/29 · v0.3 16/16 · 기존 69/69 · Vitest 628/633(기존 실패 5) · 빌드 전부 통과 · 신규 실패 0 · API 0회 ([QA](README.md#최종-qa-claude--샌드박스-밖--2026-11-30)) |

## 남은 작업

에이전트 작업은 모두 끝났습니다. 남은 것은 Owner 단계입니다.

1. Owner Push(아래 명령).
2. Owner 검토: `npm run dev:b32-v06` → http://localhost:4177/#/missions/main-M06/story 에서 허브 구조도·축 선택·세 탭, Main M01–M15, Side SQ01–SQ05, Lab 04 Practice 머리, SQ03-4 I13을 확인.
3. GPT 독립 콘텐츠 검토·Owner 원고 승인(최종 게이트), PR 작성·병합·배포 판단.

## 변경 파일

- Phase B–D (Codex 구현, Claude 커밋): 새 `src/b32Story/` v0.6 파일(`B32HubV06.tsx`·`B32StoryV06.tsx`·`B32StructureV06.tsx`·`B32RestCrudV06.tsx`·`B32LabV06.tsx`·`B32LearningReturnV06.tsx`·`parseQuestsV06.ts`·`questsV06.ts`·`routeV06.ts`·`restCrudV06.ts`·`b32HubV06.css`·`questsV06.test.tsx`), `playwright/b32-learning-hub-v06.spec.ts`. v0.6 주입을 위한 최소 수정: `B32Story.tsx`·`B32IntegratedStory.tsx`·`B32StoryV05.tsx`·`B32LearningIndex.tsx`·`B32Lab.tsx`·`B32LearningReturn.tsx`·`labContent.ts`·`reviewMode.ts`, 공용 설정 `package.json`·`playwright.config.ts`·`src/App.tsx`·`vite.config.ts`. 보고: `README.md`·`claude-review-1/2.md`·`playwright-logs/`·`screens/`.

### Phase A

- B-0: `codex-design-review.md` 추가(Codex 작성), 원고·설계·인수인계·RESUME 수정
- 추가: `content/mission-stories/main-m06/design-v0.6.md`, `quests-v0.6.md`, `handover-v0.6.md`, `reports/b32-learning-hub-v06/owner-instruction.md`, `RESUME.md`, `codex-preanalysis.md`(Codex 작성, Claude 커밋)
- 수정: 없음 (코드·원본 원고·Lab 원고 변경 0)

## 에이전트 인수인계

| 역할 | 모델 (실제 화면 확인) | 하는 일 |
| --- | --- | --- |
| Claude Code | Opus 5.5 · high | 총괄·콘텐츠·교육 검토·Playwright 실행(샌드박스 밖)·**모든 로컬 커밋** |
| Codex | GPT-6.2-Sol · high · `workspace-write` · approval `on-request` | 설계 검토·웹 구현·테스트·기술 QA. commit/push/stash 금지 |

**Herdr에서 Codex를 다시 띄우는 법** (Claude가 Herdr pane 안에서, `HERDR_ENV=1` 확인 후)

```sh
herdr pane split --current --direction right --cwd ~/codyssey-mission-tech-glossary-b32-v06 --no-focus
herdr agent start codex-v06 --kind codex --pane <새 pane ID> -- -m gpt-6.2-sol -c model_reasoning_effort=high -s workspace-write -a on-request -C ~/codyssey-mission-tech-glossary-b32-v06
herdr agent read codex-v06 --source visible --lines 20   # 화면 아래 'GPT-6.2-Sol high' 표시 확인
```

시작 경고 `Running without the shared background server …`는 `-c` 옵션 때문에 embedded 모드로 도는 안내이며 무해합니다. 새 Codex에게는 “이 RESUME.md와 handover-v0.6.md를 읽고 현재 Phase를 이어서 하라”고 전달합니다. 프롬프트 전달 후 `herdr agent read`로 실제 화면에서 작업 시작을 확인합니다(상태값만 믿지 않음).

**샌드박스 제한** Codex 샌드박스는 로컬 서버 `listen EPERM`, Chromium 실행 실패(번들 headless 없음, Chrome `SIGABRT`)로 Playwright 시나리오를 돌리지 못합니다. Codex는 spec 작성과 `--list`까지, 실행·캡처는 Claude가 샌드박스 밖에서 합니다.

## 테스트 결과

- **최종(Phase D, Claude, Chrome 157)**: v0.6 30/30 · v0.5 20/20 · v0.4 29/29 · v0.3 16/16 · 기존 B3-2 69/69 · Vitest 628/633(실패 5 = 기존) · v0.6 단위 48/48 · tsc·공개·4개 검토 빌드 통과 · mission:ui-check 기존 실패만 · 비밀값 0 · 실제 AI API 0회. 상세 [README](README.md).

- Phase C 1회차 전 회귀(Claude, Chrome): v0.5 19 통과 + 1 스킵(캡처 전용) · v0.4 29/29 · v0.3 16/16 · 기존 B3-2 69/69 ([logs](playwright-logs/)).

- 브라우저 실행 환경(이 PC): 번들 Playwright 브라우저 캐시가 없어 **`PLAYWRIGHT_CHANNEL=chrome`**(설치된 Chrome 157)로 실행합니다. Claude가 샌드박스 밖에서 headless 기동을 확인했습니다.

- Phase A: 코드 변경 없음. 원고 구조 검사(Claude 스크립트, 결과는 위 Phase 표). Playwright·Vitest 미실행(구현 전).
- 기준(v0.5 `ce5d4eb`, 재사용): Playwright v0.5 20/20 · v0.4 29/29 · v0.3 16/16 · 기존 B3-2 69/69 · Vitest 580/585(실패 5 = 기존 `glossary_visual_contract`) · `mission:ui-check` 기존 실패 `all 21 card links introduce a mission`.

## 알려진 문제·결정

- 지시서 §09(M02·M03 기존 자료에 S2-4·S3-2 포함)와 §12(두 화면을 Side 중심으로 표기)의 경미한 차이 → Main **원본**(링크·요약)으로만 두고 본문 자료로는 그리지 않음([설계 §7](../../content/mission-stories/main-m06/design-v0.6.md#7-기존-33장-재사용-대응표)).
- `express`·IPC·파이프·운영체제 용어사전 항목 없음 → 링크하지 않음(용어사전 대규모 신규 작성은 범위 밖).
- B3-2 개념지도 미구현 유지.
- 실제 AI API 호출 0회. Phase A에서 실제 B3-2 소스 `ai_client.py`(`be21c49`)를 GitHub API로 **읽기만** 1회 했습니다.

## 작업 재개 명령

```sh
cd ~/codyssey-mission-tech-glossary-b32-v06 || git -C ~/codyssey-mission-tech-glossary worktree add ~/codyssey-mission-tech-glossary-b32-v06 feature/b32-learning-hub-v06
cd ~/codyssey-mission-tech-glossary-b32-v06
git fetch origin && git status -sb && git log --oneline -5
npm ci
# 구현(Phase B) 이후
npm run dev:b32-v06      # 포트 4177 고정 · http://localhost:4177/#/missions/main-M06/story
```

원격에 브랜치가 없으면(Owner가 아직 Push하지 않음) 이 PC의 로컬 커밋만 존재합니다. 초기화 전에 Owner가 아래 Push를 해야 다른 PC에서 이어받을 수 있습니다.

## Owner Push 명령

```sh
git -C ~/codyssey-mission-tech-glossary-b32-v06 push origin feature/b32-learning-hub-v06
```

Owner가 중단을 요청하면 Claude는 진행 중인 변경을 안전한 체크포인트 커밋으로 남기고 이 문서를 갱신한 뒤 `SAFE_TO_PUSH_AND_RESUME`으로 보고합니다. 자동 Push는 하지 않습니다.
