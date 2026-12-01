# B4-1 미션스토리 — 상태·재개 기록

> 이 파일은 B4-1(`main-m07`) 학습 콘텐츠의 **진행 상태와 재개 정보**다. 승인·병합·공개 기록이 아니다. 형식은 [미션 시작 게이트 §7](mission-start-gate.md#7-환경-독립-재개-계약).

## 현재 상태

| 항목 | 값 |
| --- | --- |
| Updated | 2026-12-02 · 운영 표준 v1.2 확정(Visual First·환경 독립 Herdr) — B4-1 화면 구현 없음. 직전: S2-P2 파일럿 개선 구현 |
| 미션 | B4-1 — 컴퓨터가 알아서 자기 상태를 점검하게 만들기 · 저장소 ID `main-m07` |
| Notion | [S0 교육 시나리오 기획 v0.1](https://app.notion.com/p/42962d4e038081dfac41d7b803fea213) · 표준 [v1.2](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) |
| 미션 저장소 | [Codyssey_B4-1](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1) `main` `76571114afaa03983cab33016fa9b5d047e1a6e2` (읽기 전용 참조) |
| 이 저장소 | **현재** branch `docs/b41-pilot-design-guide` · base `39abf08a26f4f74ab071b7fbd7e460a1063a8487`(S2-D) · HEAD = 이 파일을 담은 커밋 · 계보 `content/b41-story-s1-design`(S1) → `feature/b41-visual-first-pilot`(S2-P1) → 이 브랜치(S2-D·S2-P2) |
| 단계 | **S2-P2 비공개 파일럿 개선 구현** — 장면 1·2·3·4·5·6·8·9 (7·10 원고만). S1 원고 r1·S2-D 설계 기준 |
| 게이트 | `START_GATE = PASS` · `STORY_GATE = PARTIAL` · `READY_FOR_B41_PILOT_OWNER_VISUAL_REVIEW` · `CONTENT_GATE = 미진행` · `RELEASE_GATE = 미진행` (Owner 실제 화면 검수 전 완료 선언 안 함) |
| Push / 병합 / 공개 | `a5396ef`·`0f531f1`·`196843b`·S2-D `39abf08`·S2-P2 `8cad587`·표준 개정안 `333cec2` **원격 push 완료**(2026-12-02 `git fetch`로 확인) · 표준 확정 커밋은 Owner push 대기 · PR 없음 · 병합·공개 없음 |
| GPT 독립 검토 | [Notion S0 "S1 푸시·GPT 독립 콘텐츠 검토"](https://app.notion.com/p/42962d4e038081dfac41d7b803fea213): 이야기 구조 적합, 수정 필요 3건 → r1에서 반영. 수정 부분 재검토 대기 |

### START_GATE 판정 근거 (2026-12-01)

PASS — 미션 ID(`main-m07` ↔ B4-1), 확인 가능한 요구사항(B4 `docs/b4-1-final-evidence.md` 필수 13항목 PASS·S1~S10 PNG 20장), Notion S0 페이지, 두 저장소, 현행 정책(AGENTS·게이트·UI v1.2·workflow·학습 운영 정책 v1.1), Owner 목표(S0 중심 질문)가 연결됨. Notion S0가 S0 기획 착수를 PASS로 판정했고 이 S1 초안 작성을 지시함.
남은 제약 — 공식 미션 원문 전체 미보관, Owner 학습 체크포인트 없음, 0~7강 학습 통과 미확인 → 원고에 지어 넣지 않고 [설계 §9](../../content/mission-stories/main-m07/design-s1-v0.1.md#9-미검증결정-필요)에 미검증으로 둠.

## 산출물

| 파일 | 내용 |
| --- | --- |
| [design-s1-v0.1.md](../../content/mission-stories/main-m07/design-s1-v0.1.md) | 학습 목표, S0 7장면 → 10장면 편집 판단, 장면별 질문·시각화·사실, You Are Here 구조도, 개념지도 범위, Side 후보, 미검증·결정 필요, 정책 §7 기획 체크 |
| [story-s1-v0.1.md](../../content/mission-stories/main-m07/story-s1-v0.1.md) | 인트로 + 10장면 화면 문장·그림 표기·확인 질문·강사 노트·근거 태그 |
| 이 파일 | 상태·재개 |
| `mission-start-gate.md` 외 진입 문서 5개 | Notion 표준 v1.1 표기·효율화 한 줄(최소 보강) |

**변경하지 않음:** `src/`·`data/`·`public/`·`scripts/`·`playwright/`·설정, 기존 `content/mission-stories/*`, 용어·개념지도·분야 지도 데이터, UI v1.2, B4-1 미션 저장소.

## 다음 작업 — B4-1 S2-P3 (표준 v1.2 적용, 2026-12-02부터 효력 · Git 문서 main 병합은 Owner 최종 검토 후)

S2-P1·S2-P2는 텍스트 설계서(S1 설계·S2-D 개선 설계)를 기준으로 구현해 시각 시안 승인 단계가 없었다. S2-P3는 표준 v1.2의 [시각 게이트](mission-story-production-guide.md#8-시각-설계검수-게이트-표준-v12)를 처음 적용한다.

**S2-P3 범위 (Owner 지시 2026-12-02):** 대표 장면 **1·3·5**의 실제 시각 설계 시안. B4-1 GitHub 0~7강의 기존 구조도·관계도·순서도를 우선 활용한다(S2-P1 인벤토리·S2-D 31개 판정 재사용). 기존 파일럿 구현(`src/b41Pilot/`)과 검증 기록은 보존하고 바꾸지 않는다. **대표 시안 Owner 승인 전에는 전체 장면 구현을 하지 않는다.**

| 순서 | 담당 | 작업 | 게이트 |
| --- | --- | --- | --- |
| 1 | Claude | 장면 1·3·5의 재사용 원본 확정(장면 1 = 1강 시각자료 ①, 장면 3 = 3강 §3-2 + RW matrix, 장면 5 = 5강 §3-1 구조도 2 — 위 인벤토리) · 장면 × (질문·형식·원본·조작 UI 종류·텍스트/표 예외 근거) 표 · S2-P2 캡처를 [가이드 §5-1](mission-story-production-guide.md#5-1-강의-화면대형-pc-디자인-판정-필수) L1~L6로 판정해 바꿀 점을 근거화 | D1·D2 |
| 2 | Claude | 시안 3개 — HTML/SVG, **1920×1080과 1280×720 틀**, Dark 기준, 구현 코드 아님. 장면 1 정적 구조도 · 장면 3 조건→결과 시뮬레이션 · 장면 5 판정 흐름(가장 복잡한 분기) | D3·D4 |
| 3 | GPT | 시안 캡처·장면 표 독립 검토 | D5 |
| 4 | Owner | 대표 시안 방향 승인 → 커밋 SHA + 파일 경로 기록. **S2-P3는 여기서 끝난다** | D6 → 대표 장면 `VISUAL_DESIGN_GATE` |
| | | **이후 작업 — S2-P3 범위 밖, Owner의 별도 지시로 시작.** 어떤 구현도 해당 장면의 `VISUAL_DESIGN_GATE`와 `CONTENT_GATE`가 모두 PASS인 뒤에만 시작한다 | |
| 5 | Claude | 승인 방향을 나머지 장면(2·4·6·8·9, 7·10 원고)에 확대 적용 — 새 시각화 유형(단계 애니메이션 8, 전·후 비교 9)은 대표 시안 추가 승인 | (확대) |
| 6 | Claude → GPT → Owner | 승인 시안에 맞춘 원고 개정(장면 8 문장 포함) → 수정 부분 검토 → 원고 커밋 승인 | `CONTENT_GATE` |
| 7 | Codex (`-s workspace-write`) → Claude → Owner | 구현(Windows workspace-write 첫 사용: 파일 쓰기·Vitest 정상 동작 먼저 확인) → 구현 담당 이외 검수 6뷰포트 · §5-1 | `VISUAL_QA_GATE` |

**별도 작업 — UI 표준 v1.3 (이번에 변경하지 않음):** 신규 미션 스토리 Dark 기본, 조작 UI 네 종류의 공통 모양, 큰 화면 공간 활용(가이드 §5-1의 공통 UI 반영 여부). 장면 7·10 구현 시기, 공개 라우트·자료 카드는 Owner Gate.

<details><summary>이전 다음 작업 표 (S2-P2 시점, 보존)</summary>

| 순서 | 담당 | 작업 |
| --- | --- | --- |
| 1 | Owner | S2-P2 커밋 push → 로컬 미리보기로 8장면 실제 화면 검수 (아래 §S2-P2 Owner 확인) |
| 2 | Owner | UI 기준 v1.3(신규 Story Dark 기본) 개정 승인 여부 — 별도 승인 대상 |
| 3 | Owner | 공통 제작 가이드 v0.1: 파일럿 검수 결과로 초안 확정 여부 |
| 4 | Claude | Owner 검수 지적 반영 범위 정리 → 장면 8 원고 문장(S1 원고 r1)을 파일럿 문장과 맞추는 원고 개정 → `CONTENT_GATE` 판정 요청 |
| 5 | Owner | 장면 7·10 구현 시기, 공개 라우트·자료 카드 등록(Owner Gate) |

</details>

<details><summary>이전 다음 작업 표 (S1 r1 시점, 보존)</summary>

| 순서 | 담당 | 작업 |
| --- | --- | --- |
| 1 | Owner | ~~r1 커밋 push~~ 완료(`0f531f1`) |
| 2 | GPT | r1의 수정 부분(장면 6·7·8)만 재검토 |
| 3 | Owner | 설계 §9의 결정 1·2(10장면·막 구성, 점검 중심 여부) 판단. 가능하면 본인 학습 체크포인트 제공 |
| 4 | Claude | 남은 지적 반영 → 원고 승인 대상 커밋 → `CONTENT_GATE` 판정 요청 |
| 5 | Codex (S2 B-0) | 승인 원고 기준 구현 사전 검토 1회: Story 형식(슬라이드형/구조도형), `main-m07` 자료 등록·라우트(Owner Gate 여부), You Are Here 구조도 컴포넌트, 개념지도 데이터·엔진 재사용, 분야 지도 오버레이 systemd 오해 위험 |

</details>

## S2-P1 시각화 우선 파일럿 (완료 · S2-P2로 개선)

| 항목 | 값 |
| --- | --- |
| 지시 | [Notion S2-P1 작업지시](https://app.notion.com/p/42962d4e0380810296d1e118d5f01808) — 비공개 검토용 파일럿. 10장면 완성·공개·main 병합 승인 아님 |
| 브랜치 | `feature/b41-visual-first-pilot` · base `0f531f1d7f94f9b02daabe9301536bd5aa4b993a` (S1 r1) |
| 대상 장면 | 1·3·4·5·8·9 (번호 유지). 2·6·7·10은 원고만 유지, 화면에 완성 강의처럼 노출하지 않음 |
| 역할 | Claude: 원본 구조도 인벤토리·교육 UX 검토·커밋 / Codex(Herdr): B-0 미리보기 방식·구현·기술 QA, commit·push 금지 |

### 원본 구조도 ↔ 화면 대응 (Claude 인벤토리, B4 `76571114`)

| 장면 | 재사용할 B4 구조도 (노드·방향 보존) | 화면에서 추가하는 상태·연출 | 원고와의 차이·주의 |
| --- | --- | --- | --- |
| 1 서버의 위치 | 1강 시각자료 ①(`01-server-overview.md` §2 "시각자료 ①") — Mac{터미널→OrbStack} → Ubuntu{Linux·SSH/UFW·계정/ACL·Agent·monitor·cron·log·logrotate}, 화살표 `점검 대상`(점선)·`실행`·`기록`·`관리`(점선) · 보조: 시각자료 ④ | 층 선택 → "명령이 실행되는 곳" 표시, A/B/C 구획 강조 = You Are Here 바탕 | ①의 "Linux → 각 장치" 화살표는 소속 표시이며 패킷 흐름 아님(원본 주석 그대로 유지) |
| 3 열 수 있는 폴더 | 3강 §3-2 — Ubuntu → `agent-common`{admin·dev·test}, `agent-core`{admin·dev} | 계정 선택 → 소속 그룹 선 강조 → **폴더 3칸**(upload_files·api_keys·log) R/W·거부 변화 | 원본에는 폴더가 없음 → 3강 §10·RW matrix(회귀 기록) 기반 **추가 연출**. 칸 값은 `[회귀 기록]`, 그룹은 `[실측 S3-A]` |
| 4 Agent 출발 점검 | 4강 §9-4 Boot Sequence(1~5 → READY, 각 단계 FAIL → 중단) · 보조 §6-8(설정 파일 → 셸 로드 → 환경변수 → 프로세스) | 1→5 순차 재생, `AGENT_KEY_PATH` 디렉터리/파일 토글 → 2단계 FAIL·3~5 Skipped 가지 | 원본 FAIL 가지는 모든 단계에 있음. 파일 경로 사례는 **2단계 FAIL만 실측**(final-evidence §3 시도 1) — 다른 단계 FAIL을 실측처럼 재생하지 않음 |
| 5 살아 있다는 판정 | 5강 §3-1 구조도 2(설정 → 프로세스 OK/FAIL/PENDING → 포트 OK/FAIL/PENDING → 기타 점검 → 집계 → exit 1/2/0) · 5강 §1-2 · 1강 시각자료 ③ | Agent 실행/중단 토글 → PID·LISTEN 소유 PID·판정·exit 변화(S6-A/B 값) | 원고 장면 5는 **프로세스+포트 → exit**만. 구조도 2의 "기타 점검" 가지는 장면 6 소관이므로 흐리게/접힘. exit 순서 FAIL·PENDING→1, ERROR→2, 그 외 0 |
| 8 매분 실행 | 7강 §2-2 sequenceDiagram(cron → crontab 읽기 → agent-admin으로 monitor.sh 실행 → 점검 → log append → exit → "종료 코드는 기록하지 않음") · §0-1 왼쪽 절반 | 시간축 재생·일시정지·초기화, 매분 로그 +1줄, 실행 결과(exit) 선택 | r1 장면 7·8: 조기 종료 시 줄 없음, `exit 1`은 비정상 종료 상태이나 cron은 장애로 해석·복구 안 함, `PID:N/A` ≠ cron 성공 증거. 1강 ④ "매 실행 1줄"은 이 예외를 생략 → 화면 문구는 r1 기준 |
| 9 기록 정리 | 7강 §0-1(timer → service 크기 확인 → 9 MiB 이상 순환 / 미만 아무것도 안 함) · §9-2 순환 구조도 | 하루 단위 재생, 운영/격리 시험 토글, 파일 1+9 상태 | §9-2 단계 순서(rename 먼저 → 밀기 → 삭제)는 logrotate 내부 처리 순서와 다를 수 있음(미실측) → **최종 상태 변화만** 보여 주고 내부 순서는 단정하지 않음. Owner 판단 항목 |

공통: 사용자 조작 결과는 `시뮬레이션`, 원본 화면 값은 `실측 S#`, 경계 시험은 `시험 입력`으로 표기. S1~S10 PNG는 수정·합성하지 않고 근거 링크로만.

### S2-P1 구현과 기술 QA 인계

- `feature/b41-visual-first-pilot` · base `0f531f1` · 작업 시작 HEAD `a90ebea` · Owner B-0 승인에 따라 비공개 로컬 구현. 파일럿에서 1·3·4·5·8·9를 열 수 있고, 2·6·7·10은 번호를 유지한 원고 전용 항목이다.
- `npm run dev:b41-p1` → `http://127.0.0.1:4180/#/__preview/b41-p1`. 개발 모드와 `b41-p1`을 함께 요구한다. 원고 r1 발췌 문구와 B4 `76571114` 고정 근거 링크는 `src/b41Pilot/copy.ts`에 모았다.
- 변경 범위는 `src/b41Pilot/`, `src/App.tsx`, `src/b32Story/reviewMode.ts`, 공통 Story 개요·선택기와 단위 테스트, `package.json`, `playwright.config.ts`, `playwright/b41-pilot.spec.ts`, 이 문서다. 보호 경로 diff 검사에서 원고·공개 자료 카드·canonical·Atlas·지도 변경이 없음을 확인했다.
- `tsc -b` PASS. 파일럿 상태 머신·공통 Story UI·미션 자료·B3-2 영향 Vitest 9파일 174개 PASS. 기본 `vite build` PASS(500 kB 초과 청크 경고). `dist` 398개 파일의 이름·본문에서 파일럿 경로·청크·CSS·고유 문구·고정 근거 SHA 미검출. 기존 Story 및 B3-2 v0.7 Lab 청크 확인.
- Playwright는 Codex 샌드박스에서 `127.0.0.1:4180` 바인딩 `EPERM` → Claude가 샌드박스 밖에서 실행(아래).

### Claude 교육 UX 검토 (실제 화면 1회 → Codex 수정 → 지적 영역 재확인)

| # | 장면·상태 | 지적 | 결과 |
| --- | --- | --- | --- |
| F1 | 장면 선택기 이동 | You Are Here가 이동할 때마다 쌓임(3→4→5 = 1→2→3개). 원인: 구조도와 장면 시각화가 같은 React key | 수정, Playwright 단언 추가 · PASS |
| F2 | 3·4·5·8·9 | 전체 구조도(PC 약 300px)가 핵심 시각화를 첫 화면 밖으로 밀어냄 | 장면 1만 전체, 나머지는 현재 막만 펼친 compact + "전체 구조 펼치기"(aria-expanded). 1280×720에서 질문+핵심 시각화가 첫 화면에 보임 · 360px 높이 216.6px(목표 약 200px, 테스트 기준 240px로 Claude가 조정) |
| F3 | 1 · 층 선택 | 사실 설명에 "시뮬레이션" 배지, "명령이 실행되는 곳"이 없음 | Mac 입력 → OrbStack 전달 → Ubuntu 실행·sudo, "개념" 배지 |
| F4 | 9 · 격리 시험 9 MiB 이상 | 정적 파일 격자뿐, 변화가 안 보임 | 순환 전/후 두 상태 나란히(모바일 위아래), 이전 `.9` 삭제 표시. 내부 처리 순서는 단정하지 않음 |
| F5 | 테스트 | option 비활성 오판, 범례 중복 strict-mode | 수정 |

교육 내용 확인(PASS): 장면 3 거부 칸·근거 배지, 장면 4 파일 경로는 2단계 FAIL+3~5 Skipped만·"검증할 때 수동 실행", 장면 5 S6-A/B 값·exit 우선순위·"기타 점검 → 장면 6", 장면 8 r1 문구(조기 종료 +0줄, `PID:N/A` ≠ cron 성공, exit 기록·복구 안 함), 장면 9 운영 "아무것도 안 함"·"실시간 최대 크기 보장 아님". S1~S10 PNG 합성 없음, 근거는 B4 `76571114` 고정 링크.

### QA 결과

```txt
PHASE: S2-P1 · WORK_LEVEL: L3 (Phase별 최소 역할) · LEAD: Claude(콘텐츠·UX·커밋) + Codex codex-p1(구현·기술 QA, GPT-6.2-Sol high, workspace-write)
tsc -b: PASS (Codex) · Vitest 영향 9파일 174개: PASS (Codex) · vite build: PASS, 500 kB 초과 청크 경고(기존)
dist 미포함: PASS — 398개 파일에서 파일럿 경로·청크·CSS·고유 문구 없음 (Codex)
Playwright b41-pilot (B41_PILOT=1, Chrome, Claude 실행): 9 passed · 1 skipped(공개 빌드 전용)
  - 1280×720·1000×720·360×800·390×844: 6장면 전체, 가로 넘침 없음, 44px 조작, 키보드·터치, 모션 감소, 재생·일시정지·재개·초기화·한 단계 이동
  - 기본 모드에서 파일럿 경로 미노출, 공개 B4-1 카드 "준비 중" 유지, B3-2 v0.7 유지
기존 Story 회귀 (기본 모드, 공통 MissionStoryOverview 변경 영향, Claude 실행): 54 passed — mission-story-ui-v12 · b2-1-learning-story · b31-story-map · b61-story-web · b11-three-pillars
캡처: 4개 뷰포트 × 인트로 + 6장면 × 초기/조작 상태 = 52장 — 저장소에 커밋하지 않음(로컬 검토용)
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: none — Codex B-0·구현·수정 각 1회, Claude 검토 1회
```

### Owner 시각 검토 항목 (REVIEW_GATE = Owner visual review pending)

1. 6장면의 시각화 방식과 밀도가 "강의 화면"으로 충분한가 — 특히 장면 1(전체 구조)과 compact You Are Here의 균형.
2. 장면 9 순환 순서: B4 7강 §9-2 그림은 "rename → 새 파일 → 밀기 → 삭제" 순서, 파일럿은 **전/후 상태만** 표시. 원본 그림 순서 정정 여부는 B4 저장소 쪽 판단.
3. 공통 컴포넌트 `MissionStoryOverview`에 "준비 중 장면"(비활성) 표시를 추가함 — UI v1.2 공통 규칙 확장으로 볼지. 기존 Story 렌더링은 그대로.
4. 장면 2·6·7·10 구현 여부와 순서, 공개 라우트·자료 카드 등록(Owner Gate).

## S2-D 파일럿 개선 설계·공통 제작 가이드 (설계 — Owner 검토 대기)

| 항목 | 값 |
| --- | --- |
| 지시 | Owner 작업지시 "B4-1 미션 스토리 개선 및 공통 제작 가이드 정립"(2026-12-01) — 분석·설계 문서만, UI 구현 없음 |
| 브랜치 | `docs/b41-pilot-design-guide` · base `196843b` (S2-P1) |
| 산출물 | A. [미션 스토리 공통 제작 가이드 v0.1](mission-story-production-guide.md) · B. [B4-1 파일럿 개선 설계서 v0.1](../../content/mission-stories/main-m07/pilot-improvement-design-v0.1.md) |
| 게이트 | `READY_FOR_B41_PILOT_DESIGN_REVIEW` · `CONTENT_GATE = 미진행` |
| 핵심 판단 | 10장면·질문 유지 / 화면 틀 개선(질문·설명 먼저, 테두리 한 겹, Dark 기본) / 장면 2·6 구현 승격 제안 / B4 구조도 31개 = 재사용 18·통합 5·학습가이드 잔류 8 |
| Owner 확인 | 설계서 §9 (가이드 승인, Dark 범위 = UI v1.3 개정 또는 B4-1 예외, 중심 질문 문장, 장면 2·6·7·10 범위, 장면 1·8 조작 변경) |

## S2-P2 파일럿 개선 구현 (Owner 시각 검수 대기)

| 항목 | 값 |
| --- | --- |
| 지시 | Owner "B4-1 S2-P2 — 파일럿 개선 구현"(2026-12-01) · GPT 검토(공통 가이드·개선 설계 방향 적합) 보완 반영 |
| 기준 | [개선 설계서](../../content/mission-stories/main-m07/pilot-improvement-design-v0.1.md) §3~§7 · [공통 제작 가이드](mission-story-production-guide.md) §1~§5 (초안 유지) |
| 범위 | 개선 1·3·4·5·8·9, 신규 시뮬레이션 2·6, 7·10 원고만(번호 유지·비활성). 비공개 미리보기 모드(`b41-p1`)만 |
| 역할 | Claude: 명세·사실 확인(monitor.sh·B4 기록)·교육 UX 검토·Playwright 실행·상태 문서·커밋 / Codex(Herdr `codex-p2`): 사전 검토 1회·구현·단위 테스트·기술 QA·지적 수정. commit·push·stash 없음 |
| Dark | 장면 화면만 `PresentationSurface` + 학습자료 메뉴 `PresentationThemeSelector`(B3-1 선례), 인트로는 사이트 테마. 새 팔레트 없음, 공통 CSS·컴포넌트 무변경. UI v1.3 개정은 별도 승인 |

### GPT 검토 보완 반영

- **장면 8 — 종료 코드로 로그 여부를 정하지 않음.** `B4: bin/monitor.sh`(36~46·77~100·107~141·336~337행)와 B4 기록으로 다섯 사례를 분리, 조건·종료 코드·로그 칸마다 라벨.

| 사례 | 조건 | 종료 코드 | `monitor.log` (완성된 줄 기준) |
| --- | --- | --- | --- |
| 정상 점검·기록 | Agent 실행 중, 설정·로그 정상 | 0 · 실측 S6-A(수동), cron 아래는 해석 | +1, PID 숫자 · 회귀 기록(작업 18, cron 매분 4회) |
| Agent 비정상, 점검·기록 수행 | Agent 중지 | 1 · 실측 S6-B(수동), cron 아래는 해석 | +1, `PID:N/A` · 실측 S9 |
| 자원 점검 전 조기 종료 | env 파일 없음·설정값 오류·필수 명령 없음 | 2 · 회귀 기록(`b4-1-monitor.md` §5 시험 9: 10/10) | +0 · 해석(소스 43행 규칙) |
| 로그 기록 실패 | 로그 열기·쓰기 실패 | Agent 정상 2 / 중지 1(우선) · 회귀 기록(작업 11 시험 9) | +0 · 회귀 기록. cron에서는 오류 출력이 `/dev/null`로 버려져 새 줄 없음으로만 드러남(해석) |
| cron 미실행 | cron이 호출하지 않음(서비스 중지·항목 없음) | 없음 — 실행되지 않음 · 개념 | +0 · 개념 |

  화면 문장도 "점검하고 기록하는 것은 monitor.sh 자신 · 기록 단계 전에 멈추거나 쓰기에 실패하면 줄이 늘지 않는다"로 바꿈. **S1 원고 r1 장면 8 문장("한 줄을 쓰는 것은")은 아직 그대로** → 다음 작업 4.
- **장면 2:** 방화벽(UFW) → LISTEN → TCP 연결 → SSH 인증을 네 칸으로 분리. SSH 인증은 어떤 경우에도 성공으로 그리지 않음(20022 = 배너까지 확인·로그인 미확인, 15034 = 해당 없음, 22·15035 = ③에서 실패). 5행 단위 테스트.
- **장면 6:** 경고 조건 5 × Agent 2 = 10조합 규칙 계산·전부 테스트. 비교는 반올림 전 값(`>`), 같으면 OK(MEM 10.0 OK, CPU 표시 20.0/실제 20.04 WARNING). WARNING ≠ UNHEALTHY. 최종 판정 라벨: 자원 경고+HEALTHY = 해석, UFW 꺼짐+HEALTHY = 회귀 기록, 경고 없음 = 실측 S6-A·S6-B.
- 사전 검토(Codex)에서 Claude 명세의 오류 2건 수정: 장면 6 마지막 행 일괄 WARNING 오류(→ 10조합 규칙), 장면 8 S9 근거 범위(PID:N/A만, 숫자 PID는 작업 18).

### Claude 교육 UX 검토 (캡처 70장 → Codex 수정 → 지적 영역 재캡처)

| # | 지적 | 결과 |
| --- | --- | --- |
| F1 | 결함: 모션 감소에서 장면 8 기록 애니메이션이 꺼지지 않음 (Playwright 실패) | 수정, 재실행 PASS |
| F2 | 장면 2 SSH 인증 칸이 SSH와 무관한 포트·실패한 연결에도 "확인하지 않음"으로 나옴, 15034 외 포트에서 Agent 버튼이 선택처럼 보임 | 포트별 문구·비활성 스타일 |
| F3 | 장면 4 [폴더·파일]이 무엇을 바꾸는지 보이지 않음 | "키 경로(AGENT_KEY_PATH)" 라벨 |
| F4 | 실패·거부·WARNING 색이 장면마다 다름 | 실패 1종·WARNING 1종·선택=테두리, 기존 토큰 |
| F5 | 출처 줄 라벨 중복, 라벨 어휘 밖 단어("소스 규칙"·"알려진 한계") | 중복 제거, `설정(monitor.sh)`, 한계는 본문 |
| F6 | 장면 1 Ubuntu 구획 위아래 빈 띠 | 1차 미해결 → 원인(전역 `section` 여백 34px) 측정 후 2차 수정 |
| F7 | 장면 9 삭제 표시가 격자에 붙음 | 간격 추가 |

### QA 결과 (최종 HEAD 기준, 미실행은 PASS로 적지 않음)

```txt
tsc -b: PASS (Claude)                     Vitest src/b41Pilot·missionUI·b32Story 9파일 212개 PASS (Claude) · 파일럿 단위 29개(신규 22)
vite build: PASS (Codex, 500 kB 청크 경고) dist 398파일 파일럿 경로·청크·문구·근거 SHA 0건 (Codex)
Playwright b41-pilot (Claude, Chrome): 17 passed · 1 skipped(공개 빌드 전용)
  - 4 뷰포트 × Dark/Light: 첫 화면 질문·설명·시각화 시작, 장면 이름 1회, 시각화 안 카드 중첩 0, 값 라벨, 가로 넘침 0, 44px, 키보드
  - 대비 최저: Dark 본문 7.30 · 경계 8.68 / Light 본문 5.17 · 경계 5.84
  - 위치·이동 줄 높이 44~45.2px (S2-P1 위치 상자 360px 216.6px)
  - 모션 감소, 2·6 활성·7·10 비활성, 근거 고정 SHA, 공개 경로 미노출
기존 Story 회귀 (5종 96건, Claude, Chrome): 54 passed · 42 FAILED — FAIL은 b31-story-map(1280~360 × 4테마 등)·mission-story-ui-v12(4뷰포트 × light/dark)
  - 같은 두 spec을 main과 src가 같은 0f531f1(diff 8d71ca5..0f531f1 -- src playwright 설정 = 없음)에서 실행: 42 failed · 3 passed,
    실패 목록 42건이 S2-P2와 완전히 일치 → S2-P2 변경 때문이 아닌 기존 실패. 원인 미조사(예: '기존 기업망 전체 구조도 더 보기' 요소 없음, 클릭 시간 초과)
  - S2-P1 기록의 "54 passed"는 이 42건 실패를 적지 않았을 가능성이 있음 — 기록 정정 필요(아래 사실 충돌 표)
  - 회귀 실행이 덮어쓴 reports/ 캡처는 모든 작업 폴더에서 되돌림
보호 경로: 다른 미션·B4 원본·Canonical/Atlas/용어/개념지도·UI 기준 원문·공개 라우트·자료 카드 무변경
```

### Owner 확인 필요

1. 8장면 실제 화면 — 특히 장면 2·6·8의 조작량과 문장 밀도, Dark/Light.
2. 장면 8 사례 이름·라벨이 강의 화면으로 적절한지(사례 5개 유지 여부).
3. UI 기준 v1.3 개정(신규 Story Dark 기본) 승인 — 이번 파일럿은 B4-1 비공개 범위의 적용.
4. 장면 7·10 구현 시기, 공개 등록(Owner Gate). 이전 항목: 공통 `MissionStoryOverview` 비활성 장면 표시, 장면 9 순서·5강 구조도 "ERROR 기록" 문구(B4 저장소 판단).

## 운영 표준 v1.2 — Visual First·환경 독립 Herdr (확정 · Owner 최종 검토 대기)

| 항목 | 값 |
| --- | --- |
| 지시 | Owner "공통 미션 운영 표준 v1.2 개정"(2026-12-01) → "v1.2 확정 — GPT 독립 검토 반영"(2026-12-02). B4-1 화면 구현 착수 없음 |
| 게이트 | `READY_FOR_VISUAL_FIRST_STANDARD_FINAL_REVIEW` (개정안 단계: `READY_FOR_VISUAL_FIRST_STANDARD_OWNER_REVIEW`) |
| Notion | [정본](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) v1.1 → **v1.2 개정**(2026-12-02) · [v1.2 개정안 페이지](https://app.notion.com/p/42962d4e0380817497e0e5d19aff2430)는 변경 이력으로 보존 |
| Git | [시작 게이트](mission-start-gate.md) §3·§5-A·§7·§7-A · [공통 제작 가이드 v1.0](mission-story-production-guide.md) §0·§1-5·§2-6·§3·§5·§5-1·§6·§8 · [workflow](workflow.md) · [학습 운영 정책](learning-operation-policy.md) §3·§9 · `AGENTS.md` · README · [저장소 스타터](mission-repo-starter.md) 머리말 |
| Codex 검토 | 범위 한정 읽기 전용(Herdr, `read-only`·`on-request`·`--no-daemon`): 1차 10건(high 2·med 7·low 1) 모두 반영 → 재확인 9건 RESOLVED, 1건 NEW_ISSUE(AGENTS 효력 문구 범위) → Claude 수정, 재검토 안 함(1회 재확인 원칙) |
| Codex 확정 검토 | `codexf`(gpt-6.2-sol **medium**, read-only·on-request·`--no-daemon`, pane PATH): 1차 8건(med 6·low 2) 반영 → 재확인 6건 RESOLVED, 2건 NOT_RESOLVED는 **Owner 판단으로 남김** — #5 L1~L6 판정자를 사람으로 한정할지(현재: 구현 담당 이외 검토자 + Owner 실제 화면 확인), #7 대표 시안이 핵심 유형을 모두 덮어야 하는지(현재: Owner 지시대로 "고려해 선정" + 미포함 유형은 확대 전 추가 시안) |
| GPT | 독립 정책 검토 **PASS WITH MINOR REVISION** → 확정 커밋에서 반영: 대형 PC·강의 화면 뷰포트(1920×1080·1440×900)와 판정 L1~L6, 시각화를 위한 시각화 금지·텍스트/표 예외 근거·그림 안 필수 라벨 유지, 대표 시안 선정·단계적 확대 |

## 재개 방법 (새 PC)

```sh
git clone https://github.com/hyun02063185-AX-beginner/codyssey-mission-tech-glossary.git
cd codyssey-mission-tech-glossary
git fetch origin && git switch docs/b41-pilot-design-guide   # 표준 확정 커밋은 Owner push 후에만 원격에 존재
git log --oneline -3
# 근거 저장소(읽기 전용)
git clone https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1.git && git -C Codyssey_B4-1 checkout 76571114afaa03983cab33016fa9b5d047e1a6e2
```

미리보기(비공개, 개발 서버 전용):

```sh
npm ci
npm run dev:b41-p1          # → http://127.0.0.1:4180/#/__preview/b41-p1  (장면 바로 열기 ?scene=2 등)
B41_PILOT=1 PLAYWRIGHT_CHANNEL=chrome npx playwright test playwright/b41-pilot.spec.ts
```

원격에 커밋이 없으면 이 PC의 로컬 커밋뿐이다 — Mac 초기화 전에 Owner push 필요. 회귀 Playwright 실행 후에는 `reports/` 캡처 변경을 되돌린다.

## 작업 기록 (표준 v1.1 §5-A)

```txt
WORK_LEVEL: L3 (미션스토리 신설) — 이번 Phase는 S1 설계만, 필요한 역할만 가동
LEAD_AGENT: Claude Code (Opus 5.5)
REVIEW_AGENT: pending — GPT 독립 콘텐츠 검토(다음 단계). Codex 사전 검토는 호출하지 않음:
              이번 단계에 코드·UI 변경이 없어 구현 리스크가 실행되지 않음. 식별한 구현 리스크는 S2 B-0 1회로 넘김(위 다음 작업 4)
SCOPE: touched = content/mission-stories/main-m07/{design,story}-s1-v0.1.md, docs/mission-guides/b4-1-status.md,
       AGENTS.md, README.md, docs/mission-guides/{mission-start-gate,mission-repo-starter,workflow,learning-operation-policy}.md (표기·한 줄)
       protected = src/ data/ public/ scripts/ playwright/ 설정, 기존 content/mission-stories/*, 용어·지도 데이터, UI v1.2
REUSED_BASELINE: main 8d71ca5 (PR #55). 코드 무변경이라 빌드·Playwright·Vitest 재실행 안 함
QA_RUN: git diff --check, Markdown 상대 링크·앵커 검사, 보호 경로 무변경 검사, 비밀값·로컬 경로 검사, 원고 사실 ↔ B4 근거 대조(작성자 자체 — 독립 검토 아님)
CONTEXT_HANDOFF: 이 파일 + 커밋 SHA (보고 참조)
USAGE: 미측정
TOKEN_WASTE_OBSERVED: none — B4 교재는 목차·장면 관련 절만 읽음

# r1 (GPT 검토 반영)
WORK_LEVEL: L2 범위의 제한 수정 (Notion S0 지시)
LEAD_AGENT: Claude Code · REVIEW_AGENT: GPT — 수정 부분 재검토 대기 · Codex 호출 없음
SCOPE: story-s1-v0.1.md 장면 6·7·8 문장, design-s1-v0.1.md 장면 6·7·8 사실 줄, 이 파일 상태 칸. 장면 구성·다른 장면·보호 경로 무변경
REUSED_BASELINE: a5396ef 검사 결과 · 전체 재분석 없음 (B4 bin/monitor.sh 34~45·61~100·106~149행만 재확인)
QA_RUN: git diff --check, 변경 파일 링크·앵커, 보호 경로, 비밀값 검사
USAGE: 미측정

# S2-D (파일럿 개선 설계·공통 가이드)
WORK_LEVEL: L2 — 문서 설계만, Claude 단독 (Codex·Herdr 호출 없음: 코드 변경 없음, 구현 리스크는 S2-P2 사전 검토로)
LEAD_AGENT: Claude Code · REVIEW_AGENT: Owner 검토 대기
SCOPE: touched = docs/mission-guides/mission-story-production-guide.md(신규), content/mission-stories/main-m07/pilot-improvement-design-v0.1.md(신규), 이 파일
       protected = src/ data/ public/ scripts/ playwright/ 설정, 다른 미션 스토리, S1 설계·원고, UI 기준·운영 정책 원문, B4 저장소
REUSED_BASELINE: S1 설계 정독 결과, S2-P1 캡처·QA (196843b). B4 0~7강은 목차 전체·Mermaid 31개 전문·장면 2·6 관련 절만 이번에 다시 읽음
QA_RUN: git diff --check, 상대 링크·앵커 검사, 보호 경로 무변경, 비밀값·로컬 경로 검사, 설계 사실 ↔ S1 설계·B4 근거 대조(작성자 자체)
USAGE: 미측정

# S2-P2 (파일럿 개선 구현)
WORK_LEVEL: L3 · Herdr 협업
LEAD_AGENT: Claude Code (명세·UX 검토·커밋) · IMPLEMENTER: Codex `codex-p2` (사전 검토 1·구현 1·수정 2)
REVIEW_AGENT: Claude 교육 UX 검토 1회 + 지적 영역 재확인 · Owner 실제 화면 검수 대기
SCOPE: touched = src/b41Pilot/*(Provenance.tsx 신규), playwright/b41-pilot.spec.ts, 이 파일
       protected = 공통 컴포넌트·presentationTheme.css·App 라우트·다른 미션·데이터·원고·UI 기준 원문·B4 저장소
REUSED_BASELINE: S2-P1 상태 머신·QA 196843b, S2-D 설계 39abf08
QA_RUN: 위 §S2-P2 QA 결과
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: F6 1회 재수정(원인 측정 없이 지시한 탓)

# 표준 v1.2 개정안 (Visual First·환경 독립 Herdr)
WORK_LEVEL: L2 — 문서 개정만 (정책 변경이므로 독립 검토 1회 + Owner 승인)
LEAD_AGENT: Claude Code (Opus 5.5 high) · REVIEW_AGENT: Codex `codexr` (gpt-6.2-sol high, read-only, 1차 + 지적 영역 재확인 1회) · GPT 대기
SCOPE: touched = AGENTS.md, README.md, docs/mission-guides/{mission-start-gate,mission-story-production-guide,workflow,learning-operation-policy,mission-repo-starter,b4-1-status}.md
       + Notion 하위 페이지 1개(개정안). protected = src/ data/ public/ scripts/ playwright/ 설정, UI 기준 원문, 원고·설계, Notion 정본 본문, 다른 미션
REUSED_BASELINE: 8cad587 · 2026-12-01 Windows Herdr TUI read-only 검증 결과. 코드 무변경 → 빌드·Vitest·Playwright 재실행 안 함
QA_RUN: git diff --check, 변경 파일 상대 링크·앵커 검사(0건), 보호 경로 무변경, Codex 정책 정합성 검토
ENVIRONMENT: Windows 11 · PowerShell 7.7 Store판 · Herdr TUI 0.9.5 · Codex CLI 0.172.0 (pane PATH 조정 + --no-daemon)
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 링크 검사 명령이 stdin 대기로 1회 중단(재실행)

# 표준 v1.2 확정 (GPT 검토 반영)
WORK_LEVEL: L2 · LEAD_AGENT: Claude Code (Opus 5.5 high) · REVIEW_AGENT: Codex `codexf` (gpt-6.2-sol medium, read-only, 1차 8건 + 재확인 1회) · GPT PASS WITH MINOR REVISION
SCOPE: touched = 표준 개정안과 같은 8파일 + Notion 정본 페이지(v1.1→v1.2)·개정안 페이지(변경 이력 표시)
       protected = src/ data/ public/ scripts/ playwright/ 설정, UI 기준 원문(v1.3 미착수), B4-1 파일럿 구현·원고·설계, 다른 미션
REUSED_BASELINE: 333cec2 (개정안 + Codex 1차 검토) · Windows Herdr TUI 검증 결과. 코드 무변경 → 빌드·브라우저 회귀 안 함
QA_RUN: git diff --check, 상대 링크·앵커 검사 0건, CRLF 유지 확인, Notion 반영 후 재조회, Codex 정합성 검토(Notion 정본 발췌 파일 대조)
ENVIRONMENT: 위와 같음 (재검증 없음)
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: none
```

## 작업 중 확인한 사실 충돌

| 항목 | 기록 A | 기록 B | 채택 |
| --- | --- | --- | --- |
| 임계값 비교 | B4 `docs/b4-1-official-alignment.md`(작업 16): 소수 첫째 자리 반올림 값 기준 | B4 `bin/monitor.sh` 309행 · 6강 §6-3 · 최종 내역서 §2.8 · S7-D: **반올림 전 값** | B (현행 소스·실측). A는 이후 대체된 과거 기록 |
| sudo | 작업 16 문서: 세 계정 모두 sudo 없음 | 최종 내역서 §2.3·§2.7(작업 19): `agent-admin`만 `ufw status` 한 명령 | B (최종) |
| 기존 Story 회귀 | S2-P1 QA 결과: 5종 "54 passed" | S2-P2(2026-12-01): 같은 5종 96건 중 54 passed·42 failed, main 동등 소스에서도 같은 42건 실패 | B — S2-P1 기록은 실패 건수를 빠뜨렸을 가능성. 기존 실패 원인 조사는 별도 작업 |
