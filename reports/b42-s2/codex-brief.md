# B4-2 S2 전체 웹 구현 — Codex 구현 작업지시

> Lead: Claude Code (Opus) · 구현: Codex (gpt-6.2-sol high, workspace-write) · 독립 검토·QA: Claude · 최종 검수: GPT · 승인: Owner
> 브랜치 `content/b42-story-s0-plan` · 기준 HEAD `f165e7f` · 게이트: START·STORY·CONTENT·VISUAL_DESIGN·S1 PASS, S2_READY YES (2026-12-11 Owner)
> 미션 근거 `Codyssey_B4-2@6659f45`. 대표 시안 승인 기준 `2d4899b`.

## 0. 먼저 읽을 것 (읽기만)

1. `content/mission-stories/main-m08/story-s1-content-v0.1.md` (r1.2) — **모든 화면 문장의 원본.** 인트로(§1)와 21+3 화면의 `[화면]` 블록 ①~⑥, `발표자 노트`, `용어사전`, `증거·출처`.
2. `content/mission-stories/main-m08/story-s1-visual-design-v0.1.md` — §1 공통 UI·상태 표시, §4 V-화면, §5 SIM-1·SIM-2·SIM-3·SQ-2 조건→결과 표.
3. `content/mission-stories/main-m08/story-s1-d3-prototype-v0.1.md` §2(GPT 가독성 반영 방식)·§8(S2 인수인계).
4. `reports/b42-s1-d3/claude-review.md` — 대표 시안 검토에서 고친 것(다시 깨지 않게).
5. 이미 옮겨 둔 대표 시안 코드: `src/b42Story/**` (Lead가 `git mv src/b42Prototype src/b42Story` 함). `CpuScene`·`DeadlockScene`·`FirstRunScene`·`MemoryScene`·`InstructorNotes`·`figures`·`playback`·`sim1`·`sim3`·`screenCopy`·`prototype.css`.
6. 재사용: `src/b41Pilot/B41Story.tsx`(라우트 구조·인트로), `SceneFrame.tsx`(구조 참고), `usePlayback.ts`·`simulation.ts`(import), `pilot.css`(import, 클래스 재사용), `src/missionUI/{LearningFocusNav,MissionStoryOverview,PresentationTheme}.tsx`(import).
7. 데이터: `src/b42Story/evidenceData.ts` — Lead가 `scripts/extract_b42_story_data.py`로 원본에서 추출(반올림·보간 없음, 시각 = 각 실행 부모 시작 기준 초, 스케줄러는 첫 로그 기준 초). **이 파일 값만 쓴다. 숫자를 새로 만들지 않는다. 이 파일은 손으로 고치지 않는다.** S2에 추가된 키: `healthy30`(CPU_MAX_OCCUPY=30 정상 150 s 실행: RSS 1초 표본·`flush` 두 번·`reachedLimit`·`load`·`threads` wchan 집계·`stopReason=max_runtime`), `heap256`(Heap 로그 MB), `guard256`(종료 두 줄), `oomEnd256`, `deadlock.{rss,workerCpu,logTimes,threads,lastSeen,firstMissing,endS,stopReason}`, `scheduler.events`(SQ-1 실제 로그 25줄).

## 1. 범위

- **메인 21화면**(Scene 1:2 · 2:2 · 3:3 · 4:4 · 5:3 · 6:4 · 7:3) + **Side Quest 3화면** + **인트로(목차) 화면**. 원고 순서 그대로.
- 라우트: `/missions/main-M08/story` (인트로), `/missions/main-M08/story?screen=1-1` … `?screen=7-3`, `?screen=SQ-1|SQ-2|SQ-3`. 직접 URL 진입·새로고침 동작. 모르는 `screen` 값 → 인트로.
- 새 파일 `src/b42Story/paths.ts`: `export const b42StoryPath = '/missions/main-M08/story';`
- 진입점 `src/b42Story/B42Story.tsx` (default export) — B41Story 구조를 따름: `screen` 있으면 `PresentationSurface` + `LearningFocusNav missionId="main-m08" active="story"` + B4-2 장면 틀, 없으면 `MissionStoryOverview` 인트로.

### 1-1. 공용 파일 변경 (이것만, 최소)

| 파일 | 변경 |
| --- | --- |
| `src/App.tsx` | B41Story와 같은 방식으로 `lazy(()=>import('./b42Story/B42Story'))` + `<Route path={b42StoryPath} …/>` 한 줄. 다른 라우트 순서·내용 불변 |
| `src/missionLearning.ts` | `definitions`에 `'main-m08'` 항목 하나(intro = 원고 인트로 핵심 질문 아래 설명 한 문장, question = 인트로 핵심 질문, materials = story 하나: title "컴퓨터가 갑자기 느려지거나 멈췄을 때 원인 찾기", description = 원고 강의 흐름 축약, href `b42StoryPath`, action "미션 스토리 시작하기 →"). 개념지도·학습가이드 항목 없음 |
| 그 밖 공용 | **수정 금지:** `src/b41Pilot/**`, `src/missionUI/**`, `src/b21StoryV3/**`, 다른 미션, `content/**`(원고 포함), 용어 데이터, `vite.config.ts`, `package.json`. import만 허용 |

→ B4-1 `SceneFrame`은 바꾸지 않는다. B4-2 전용 틀 `src/b42Story/B42Frame.tsx`를 만든다(결정: 공용 파일 변경 회피).

### 1-2. 정리(구현 마지막)

- `prototypes/b42-s1-d3/` 폴더 전체 삭제, `src/b42Story/main.tsx` 삭제(검토 전용 진입점). `reports/b42-s1-d3/**`는 기록이므로 두되 `capture.mjs`는 고치지 않는다.
- 클래스 접두는 `b42-`로 통일(`b42-proto` → `b42-story`). CSS는 `src/b42Story/story.css` 하나(기존 `prototype.css`를 옮겨 정리), 모든 규칙 `.b42-story` 아래로 한정.
- 검토 전용 문구("S1 대표 시안 (검토 전용)", "시안 n / 4") 제거.

## 2. 장면 틀 `B42Frame` (모든 화면 공통)

화면 순서(가이드 §1-2): ① 위치 줄 → ② **핵심 질문**(h1) → ③ **학습 메시지 한 줄**(굵게) + 짧은 설명(2문장 이내) → ④ 조작 줄 → 시각화(면적의 중심) → 출처 한 줄 → ⑤ 보충(짧은 문장 목록 2–4개, 검증 한계 포함) → ⑥ 다음 단계 + 하단 이동 → ⑦ 근거(`<details>` 기본 접힘: 증거 키·미션 저장소 경로·행 번호·로그 원문).

- **상단 위치 줄:** Scene 번호·이름(예 "4 Memory Leak과 OOM") · 화면 짧은 이름 · 위치 "화면 13 / 21"(Side Quest는 "Side Quest 2 / 3") · [← 이전] [다음 →] · [목차] · 테마(`PresentationThemeSelector`) · [발표자 노트]. 
- **모바일(≤ 768px) 상단 압축(GPT 지시):** 한 줄 = "4-4 · 13/21" + [←] [→] 아이콘 버튼(접근 이름 있음) + [메뉴] 하나(목차·테마·발표자 노트를 그 안에). 높이 ≤ 56px. 파트 목록은 목차 안으로.
- **목차:** 버튼 → 패널(모바일은 전체 폭 시트). 7 Scene 묶음 + Side Quest 묶음, 각 화면 링크, 현재 화면 `aria-current="page"`. 인트로 링크 포함. Esc 닫기·포커스 복귀.
- **하단 이동 줄:** ⑥ 다음 단계 문장 아래 [← 이전 화면] [다음 화면 →] 다시.
- **이동 순서:** 1-1 … 7-3 → 다음은 "강의 소개로"(인트로). 7-3 ⑥/하단에 **[Side Quest 시작 →]**(`?screen=SQ-1`) 별도 링크. SQ-1 이전 = 7-3, SQ-3 다음 = "본편 마무리로 돌아가기"(`?screen=7-3`). SQ 화면 위치 줄에 [본편으로 돌아가기] 링크. 인트로 목차에도 Side Quest 묶음.
- **키보드:** ←/→ = 이전/다음(포커스가 input·select·textarea·button 조작 중이거나 노트·목차가 열려 있으면 무시, 수정키 무시). 화면 이동 후 스크롤 맨 위, 키보드로 이동했으면 h1 포커스(B41 SceneFrame 방식).
- **발표자 노트:** 대표 시안 `InstructorNotes` 서랍 재사용. 기본 닫힘, Esc 닫기, 포커스 복귀. 내용 = 원고 `발표자 노트` + 원고 ③에서 화면에 싣지 않은 긴 설명. **노트를 닫은 상태로 화면만으로 이해되어야 한다.**
- **테마:** 다크 기본 + Light, `--presentation-*` 토큰만(새 색 금지).
- **reduced motion:** `prefers-reduced-motion`이면 자동 재생 버튼만 `disabled` + 이유 문구 항상 표시, 한 단계·끝으로·초기화는 동작. 전환 애니메이션 없음. 상태 변화 `aria-live="polite"`.
- **글자(GPT 지시):** 큰 제목(h1·Scene 이름)은 시스템 산세리프(`system-ui, "Malgun Gothic", sans-serif`), 굵기 700, `letter-spacing` 0 또는 음수 — **가늘고 자간 넓은 고정폭 글꼴을 큰 제목에 쓰지 않는다.** 고정폭은 코드·명령·로그·경로에만.
- **라벨:** `[실측]`·`[개념도]`·`[해석]`·`[미확인]`·`[시험 입력]`·`[계산]`·`[개념]` = 작은 글자 태그(대표 시안 `Tag`), 시각화마다 범례 한 줄로 모으고 문장마다 반복하지 않는다. 〔공식〕·〔설계〕 등 출처 구분도 같은 작은 태그.

## 3. 화면 문장 (원고 → 화면)

- `src/b42Story/screenCopy.tsx`를 24화면 + 인트로로 확장(대표 시안과 같은 구조: `part`·`short`(위치 줄 짧은 이름)·`question`·`message`·`intro`·`source`·`supplement[]`·`next`·`notes`·`detail`·`evidence`·`terms[]`).
- **제목 = 핵심 질문, 짧게(GPT 지시).** 한 줄(1280px에서 1줄, 390px에서 2줄 이내)이 목표. 대표 시안 넷은 지정 문구:
  - 3-3 "관제 기록에 왜 장애가 나타나지 않았을까?"
  - 4-4 "메모리 한도를 높이면 누수가 해결될까?"
  - 5-2 "앱의 부하와 OS CPU 사용률은 왜 다를까?"
  - 6-2 "두 스레드는 왜 서로를 기다리며 멈출까?"
  - 나머지 20화면은 원고 `핵심 질문`을 같은 길이(대략 25자 안팎)로 줄인다. 뜻·범위를 바꾸지 않는다(답을 미리 말하지 않음). 바꾼 목록을 진행 기록 §2에 원문↔새 제목 표로 남긴다.
- **원고 ③은 화면에 다 싣지 않는다(대표 시안과 같은 방식).** 학습 메시지(원고 `핵심 학습 메시지` 기준) 한 줄 + 설명 2문장. 나머지 사실은 ⑤ 보충 목록과 노트로. **기술적 사실·수치·검증 한계(미확인·PARTIAL·시험하지 않음·[해석])는 축약해도 화면 ①~⑥에 남긴다.** 수치·라벨·출처 구분은 원고 그대로, 문장을 새로 지어 사실을 더하지 않는다.
- r1.2 보강 4건이 반드시 화면에 보이게: 4-1 누수의 시스템 전체 영향 + "이번 실험은 커널 OOM 처리 기록 없음", 6-2 식사하는 철학자들 문제(한 문장, `[개념]`), 7-2 재현 경로·Before & After, 4-4 노트 공식 허용 범위 50~512.
- 인트로: 원고 §1 그대로. 학습 목표는 r1.2의 **공식 네 문장**(〔공식〕 태그), `MissionStoryOverview`의 `orientation` 펼침 안. 강의 흐름·작업 종류·목차(Scene 묶음 + Side Quest 묶음).
- **용어 첫 등장 설명(GPT 지시):** RSS · worker · 래퍼(wrapper)는 **처음 나오는 화면에서만** 짧게 한 문장(무엇이고 왜 보는지) 정의. 이후 화면은 다시 정의하지 않고 용어사전 링크나 앞 화면 번호로. 어느 화면이 첫 등장인지 원고에서 찾아 진행 기록에 적는다(예상: RSS 2-1, 래퍼·worker 3-2 — 원고 확인 후 결정).
- **용어사전 연결:** 각 화면 원고 `용어사전:` 줄의 slug를 `/terms/<slug>` 링크로(보충 아래 한 줄 "용어사전: …" 또는 본문 첫 등장 단어). **`content/terms/<slug>.md`가 실제로 있는 slug만** 링크하고, 없는 slug는 링크하지 않고 진행 기록에 적는다. 링크는 앱 내부 `Link`.

## 4. 시각화 (대표 시안 넷은 재사용, 나머지는 같은 방향)

시각 설계 §4 V-화면과 §5를 따른다. 공통: SVG 직접(라이브러리 추가 금지), 색만으로 구분하지 않기(§1-3 표), 그림 안 핵심 라벨 ≥ 16px·눈금 ≥ 13px(대표 시안 R1 기준), 모바일 가로 스크롤 0, 나란히 → 위아래, 실측 그림은 출처 한 줄(실행 이름·미션 저장소 파일·행).

| 화면 | 시각화 | 비고 |
| --- | --- | --- |
| 1-1 | V-1-1 재부팅 고리 + 세 장애 × 2행 표(둘째 행 `?`) | 정적 |
| 1-2 | V-1-2 0–60 s 축: B4-1 매분 점 ↔ B4-2 1초 선 + 실험 띠(17.5/23.5/32.7 s, `sim1.durationMs`) | 정적 |
| 2-1 | V-2-1 실행 파일 → 프로세스 → 잴 수 있는 값 구조도 | 정적 구조도(대표 시안에 없던 유형 — 같은 선·노드 규칙) |
| 2-2 | V-2-2 프로세스 안 스레드(공유 메모리, 각 스택) | 정적 구조도 |
| 3-1 | V-3-1 시험한 조합 표(MEMORY_LIMIT · CPU_MAX_OCCUPY · MULTI_THREAD_ENABLE → 시나리오), 허용 범위 50–512 / 10–100 표기 | 표 |
| 3-2 | V-3-2 실행 래퍼 → 앱 부모/worker → `monitor.sh watch` → 기록 구조도 | 정적 구조도 |
| 3-3 | **대표 시안 `FirstRunScene` 재사용** | 제목만 교체 |
| 4-1 | V-4-1 할당·해제 순환과 두 곡선(정상 = `healthy30.rss` 실측 톱니: flush 530,856→18,776 / 529,684→68,848 KiB · 누수 = `sim1` 256 상승) | 실측 두 곡선 + 개념 순환도 |
| 4-2 | V-4-2 Heap 로그(MB, `heap256`) ↔ RSS(KiB, `worker256`) 두 패널, 같은 시간축, **단위가 달라 한 축에 겹치지 않음** | 실측 |
| 4-3 | V-4-3 두 종료 경로(MemoryGuard 자기 종료 `guard256` ↔ 커널 OOM Killer `[개념]`, 이번 실험 oom_kill 0→0) 흔적 대조 | 대조표 + 실측 로그 2줄 |
| 4-4 | **대표 시안 `MemoryScene` (SIM-1) 재사용.** GPT 지시: 128/200/256 곡선을 **선 모양(점선/파선/실선) + 색(서로 다른 기존 토큰 3개) + 끝 표지(×와 시각 라벨)** 세 가지로 모두 구분. 범례도 같은 세 단서 | 제목 교체 |
| 5-1 | **SIM-2 개념 모델**(§5 표: 상황 세그먼트 → 코어별 실행/대기 막대), "개념 모델 · 실측값 아님" 표기 | 상태 전이 순수 함수 + 테스트 |
| 5-2 | **대표 시안 `CpuScene` 재사용** | 제목 교체 |
| 5-3 | V-5-3 `CPU_MAX_OCCUPY` 100 ↔ 30 전후: 100은 24.0 s 종료(`cpu`), 30은 150 s 최대 실행 시간까지 생존(`healthy30.stopReason=max_runtime`), 같은 시간축 | 실측. MC4 PARTIAL 문장 유지 |
| 6-1 | V-6-1 락 획득·대기·해제 단계 재생(개념도) | `usePlayback` |
| 6-2 | **대표 시안 `DeadlockScene` (SIM-3) 재사용** + 식사하는 철학자들 한 문장 | 제목 교체 |
| 6-3 | V-6-3 증거 네 줄 + 대기 지점 집계(`deadlock.threads` futex_wait 83/81/81, RSS 18,480–18,560 KiB 정체, 마지막 로그 +9.192 s 이후 90 s까지 출력 없음) | 실측 |
| 6-4 | V-6-4 `MULTI_THREAD_ENABLE` true ↔ false 전후(false = `healthy30` 실행 등 원고가 지정한 근거만) + 근본 해결은 `[개념]` | 실측 + 개념 |
| 7-1 | V-7-1 세 장애 × 여덟 기준 매트릭스(1-1 표의 `?` 행이 채워짐, 같은 열 방향) | 매트릭스 |
| 7-2 | V-7-2 리포트 네 절과 문장 분해(재현 경로 · Before & After 포함) | 정적 |
| 7-3 | V-7-3 관찰 순서(복귀) + 화면 번호 링크 + Side Quest 진입 | 정적 |
| SQ-1 | V-SQ-1 실제 로그 시간축(`scheduler.events`, 0–1.081 s, Thread-A/B/C 실행 구간 + Preempted/Resumed 표지) | 실측 |
| SQ-2 | **FCFS · Round-Robin · Priority를 같은 시간축에 세 줄로 비교하는 시뮬레이션(Owner 지시).** 같은 작업 A·B·C(개념 입력 — 실행 시간·우선순위는 화면에 밝힌 가정 값), 방식별 간트 막대, 평균 대기·응답 결과 표시. [방식 강조 세그먼트] + 단계 재생. "개념 모델 · 실측값 아님" | 순수 함수 + 테스트 |
| SQ-3 | V-SQ-3 장단점·어울리는 서비스 표(표 예외) | 표 |

- 이 표와 원고가 다르면 **원고·시각 설계 문서가 우선**. 원고에 없는 실측 수치를 그림에 넣지 않는다. 원고 문장과 데이터 값이 어긋나면 고치지 말고 진행 기록 §4에 적는다.
- 정적 구조도·매트릭스·표 유형(2-1·2-2·3-2·7-1·SQ-3)은 대표 시안의 선·노드·태그 규칙을 그대로 확장(Owner: 화면별 중간 승인 없음, Claude 독립 검토로 확인).

## 5. 시뮬레이션 테스트

- 기존 `sim1.test.ts`·`sim3.test.ts` 유지(경로만 바뀜).
- 새 순수 함수 `sim2.ts`(SIM-2), `sq2.ts`(SQ-2) + 테스트: 시각 설계 §5 조건→결과 표의 **각 행 = 테스트 1개**. SQ-2는 FCFS/RR/Priority 각각 순서·완료 시각·평균 대기를 손으로 계산한 기대값으로.
- `navigation.ts`(화면 순서·이전/다음·SQ 분기·모르는 id → 인트로) + `navigation.test.ts`.
- `screenCopy` 무결성 테스트: 24화면 모두 question·message·source·next 존재, 화면 순서 = 원고 순서.

## 6. 금지

- 임의 실측 수치 생성, 수행하지 않은 실험 결과, 제공 바이너리 내부 구현 단정, Owner·학습자가 직접 한 학습 경험 생성 금지. `secret.key` 값과 출처를 어디에도 쓰지 않는다.
- 의존성 추가 금지. 공개 메뉴·다른 미션 수정 금지(§1-1 표 외).
- 테스트·브라우저는 Lead가 샌드박스 밖에서 돌린다. vitest/vite가 샌드박스에서 실패하면 권한 상승을 요청하지 말고 넘긴다. `npx tsc --noEmit -p tsconfig.app.json`은 직접 돌려 0 오류로 끝낸다.
- commit·push 하지 않는다(Lead).

## 7. 진행 방식과 보고

- 순서: **A** 틀·라우트·통합·인트로·목차·이동·키보드 + Scene 1–3 → **B** Scene 4–5 + SIM-2 → **C** Scene 6–7 + Side Quest + SQ-2 + 정리(§1-2). 단계 사이에 멈추지 말고 이어서 진행. 각 단계 끝에 tsc 0 오류 확인.
- `reports/b42-s2/codex-progress.md`에 기록: §1 단계별 완료 파일, §2 제목 원문↔새 제목 표(24), §3 용어 첫 등장 화면·없는 slug, §4 원고↔데이터 불일치·판단 필요 사항, §5 공용 파일 변경 diff 요약.
- 끝나면 마지막 메시지 한 줄: `S2 IMPLEMENTATION DONE` + tsc 결과.
