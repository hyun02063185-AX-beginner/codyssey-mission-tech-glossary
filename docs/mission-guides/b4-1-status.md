# B4-1 미션스토리 — 상태·재개 기록

> 이 파일은 B4-1(`main-m07`) 학습 콘텐츠의 **진행 상태와 재개 정보**다. 승인·병합·공개 기록이 아니다. 형식은 [미션 시작 게이트 §7](mission-start-gate.md#7-환경-독립-재개-계약).

## 현재 상태

| 항목 | 값 |
| --- | --- |
| Updated | 2026-12-01 · r1 GPT 검토 반영 (Claude Code) |
| 미션 | B4-1 — 컴퓨터가 알아서 자기 상태를 점검하게 만들기 · 저장소 ID `main-m07` |
| Notion | [S0 교육 시나리오 기획 v0.1](https://app.notion.com/p/42962d4e038081dfac41d7b803fea213) · 표준 [v1.1](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) |
| 미션 저장소 | [Codyssey_B4-1](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1) `main` `76571114afaa03983cab33016fa9b5d047e1a6e2` (읽기 전용 참조) |
| 이 저장소 | branch `content/b41-story-s1-design` · base `8d71ca529660b012cd773cf82b3a7c7a0bae3ce3` · HEAD = 이 파일을 담은 커밋 |
| 단계 | **S1 콘텐츠 설계 초안 r1** (GPT 독립 검토 수정 ①~③ 반영) |
| 게이트 | `START_GATE = PASS` (S1 착수) · `STORY_GATE = PARTIAL` (Owner 장면 방향 판단 대기) · `CONTENT_GATE = 미진행` · `RELEASE_GATE = 미진행` |
| Push / 병합 / 공개 | S1 초안 `a5396ef`·r1 `0f531f1` **원격 push 완료** · S2-P1 파일럿은 아래 §S2-P1 · PR 없음 · 병합·공개 없음 |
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

## 다음 작업

| 순서 | 담당 | 작업 |
| --- | --- | --- |
| 1 | Owner | ~~r1 커밋 push~~ 완료(`0f531f1`) |
| 2 | GPT | r1의 수정 부분(장면 6·7·8)만 재검토 |
| 3 | Owner | 설계 §9의 결정 1·2(10장면·막 구성, 점검 중심 여부) 판단. 가능하면 본인 학습 체크포인트 제공 |
| 4 | Claude | 남은 지적 반영 → 원고 승인 대상 커밋 → `CONTENT_GATE` 판정 요청 |
| 5 | Codex (S2 B-0) | 승인 원고 기준 구현 사전 검토 1회: Story 형식(슬라이드형/구조도형), `main-m07` 자료 등록·라우트(Owner Gate 여부), You Are Here 구조도 컴포넌트, 개념지도 데이터·엔진 재사용, 분야 지도 오버레이 systemd 오해 위험 |

## S2-P1 시각화 우선 파일럿 (진행 중)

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

## 재개 방법 (새 PC)

```sh
git clone https://github.com/hyun02063185-AX-beginner/codyssey-mission-tech-glossary.git
cd codyssey-mission-tech-glossary
git fetch origin && git switch content/b41-story-s1-design   # Owner push 후에만 원격에 존재
git log --oneline -3
# 근거 저장소(읽기 전용)
git clone https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1.git && git -C Codyssey_B4-1 checkout 76571114afaa03983cab33016fa9b5d047e1a6e2
```

이번 단계는 문서만 다루므로 `npm ci`·빌드가 필요 없다. 원격에 브랜치가 없으면 이 PC의 로컬 커밋뿐이다 — Mac 초기화 전에 Owner push 필요.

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
```

## 작업 중 확인한 사실 충돌

| 항목 | 기록 A | 기록 B | 채택 |
| --- | --- | --- | --- |
| 임계값 비교 | B4 `docs/b4-1-official-alignment.md`(작업 16): 소수 첫째 자리 반올림 값 기준 | B4 `bin/monitor.sh` 309행 · 6강 §6-3 · 최종 내역서 §2.8 · S7-D: **반올림 전 값** | B (현행 소스·실측). A는 이후 대체된 과거 기록 |
| sudo | 작업 16 문서: 세 계정 모두 sudo 없음 | 최종 내역서 §2.3·§2.7(작업 19): `agent-admin`만 `ufw status` 한 명령 | B (최종) |
