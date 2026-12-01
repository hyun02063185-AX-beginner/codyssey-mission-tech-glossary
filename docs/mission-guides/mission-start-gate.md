# 미션 시작 게이트 (START GATE) — Git 실행 계약

> **상위 기준:** [코디세이 미션 운영 표준 v1.1 — Notion·GitHub·Herdr](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) · **표준 버전 v1.1 · 2026-12-01** (v1.0의 START GATE·생애주기·역할은 그대로, v1.1은 Notion §5-A 토큰·컨텍스트 효율 조항 추가 — 이 문서 §4)
> **템플릿:** [신규 미션 시작 카드·GitHub 저장소 표준 템플릿](https://app.notion.com/p/42962d4e0380812b843cfb194f7029a9) · **적용 지시:** [Herdr 작업지시 — GitHub 미션 시작 게이트 적용](https://app.notion.com/p/42962d4e038081ac9b4de4daffb6b028)
> **상태:** Owner가 승인한 운영 방향을 바탕으로 한 표준이며 **코디세이 운영기관의 공식 규정이 아니다.** 이 문서는 에이전트가 Git에서 읽는 **실행 계약**이고, 정책 전문은 Notion에 있다. 둘이 다르면 아래 §8의 불일치 규칙을 따른다.

## 0. 이 문서의 위치

이 문서는 기존 기준을 **대체하지 않고 그 앞에 놓이는 시작 절차**다.

| 기존 기준 | 역할 | 이 문서와의 관계 |
| --- | --- | --- |
| [학습 운영 정책 및 교육 철학 v1.1](learning-operation-policy.md) | 교육 철학·대면 강의·콘텐츠 역할 | 변경 없음. START GATE 통과 후 S0부터 적용 |
| [제작·검토·웹 통합 절차](workflow.md) | 스토리 제작 5단계 | 변경 없음. §3 S0~S3에 대응 |
| [미션 공통 UI 기준 v1.2](mission-ui-standard.md) | UI 단일 Source of Truth | 변경 없음 |
| [에이전트 거버넌스 계약](../knowledge-encyclopedia/06-agent-governance-model.md) | 상설 4역할·Owner Gate·Git/Notion 경계 | 변경 없음. §4의 commit/push 경계는 이 계약을 그대로 따른다 |
| Canonical·Atlas·용어 ID | 용어 데이터 | 이 표준 적용으로 바꾸지 않는다 |

## 1. 정본 경계

| 자료 | 정본 |
| --- | --- |
| 미션 시작·상태, 운영 정책, Owner 결정 | **Notion** (운영 표준 허브 + 기존 미션 페이지) |
| 공식 요구사항 | 원문 파일·공식 링크. Notion은 출처를 가리키는 색인이며 원문을 고치지 않는다 |
| 소스·원고·SVG·테스트·QA·커밋, 에이전트 실행 문서 | **각 GitHub 저장소** (커밋 SHA·PR로 검증) |
| Herdr pane 출력·채팅의 "완료/푸시" | **증거가 아니라 작업 상태 힌트**. Git 상태와 검증 기록으로 다시 확인한다 |

## 2. START GATE

**미션 ID, 공식 원문(또는 확인 가능한 요구사항), Notion 미션 페이지, GitHub 저장소, 현행 정책, Owner 목표가 연결되기 전에는 구현·미션스토리 제작을 완료 단계로 시작하지 않는다.** 자료가 부족하면 미확인을 표시하고 확인 가능한 범위의 조사만 한다. 이 규칙은 대화 기억이나 로컬 경로보다 우선한다.

1. Notion 운영 표준과 이 저장소의 기존 기준(§0 표)을 읽는다.
2. 기존 Notion Mission Registry에서 대상 미션 페이지를 **검색해 재사용**한다. 페이지·데이터베이스를 중복 생성하지 않는다.
3. 기존 GitHub 저장소·공식 원문·개발 기록을 재사용한다. 새 저장소는 실제로 필요할 때만 만들고 [미션 저장소 스타터](mission-repo-starter.md)를 따른다.
4. Notion 미션 페이지 상단에 [시작 카드](https://app.notion.com/p/42962d4e0380812b843cfb194f7029a9)를 채운다. 추측한 값으로 채우지 않고 미확인은 미확인으로 남긴다.
5. 해당 저장소의 `AGENTS.md`와 시작 문서(새 저장소는 `docs/mission/START.md`, 기존 저장소는 동등 문서)에 **Notion 정본 URL·표준 버전·미션 ID·요구사항 원문 위치·안전 제약·진행 기준**을 링크로 연결한다. 정책 전문을 복제하지 않는다.
6. 에이전트는 작업 전에 Git HEAD·작업 트리·기존 RESUME·현재 단계·최신 Owner 승인 커밋을 조회한다. 정보가 충돌하면 **STOP / 확인 필요**로 표기한다(§6).
7. **`START_GATE = PASS / PARTIAL / BLOCKED`** 와 이유를 Notion 미션 카드 또는 Git 재개 기록 **중 한 곳**에 남긴다. GitHub Pages 공개 여부는 시작 단계에서 정하지 않는다.

### 이 저장소(기술용어사전)의 동등 문서

이 저장소는 여러 미션의 학습 콘텐츠를 담으므로 `docs/mission/START.md`를 새로 만들지 않는다. 미션별로 다음을 시작·재개 문서로 사용한다.

- **에이전트 진입:** 루트 [`AGENTS.md`](../../AGENTS.md)
- **미션 상태·인수인계:** `docs/mission-guides/<미션>-status.md` (예: [B3-1](b3-1-status.md)) 또는 작업 단위 `reports/<작업>/RESUME.md` (형식 예: [B3-2 v0.7](../../reports/b32-learning-refine-v07/RESUME.md) — 병합 전 시점의 기록이며 이후 PR #54로 main에 병합됨)
- **기록과 실제의 차이:** status·RESUME는 작성 시점의 기록이다. 현재 상태는 `git fetch` 후 `git log origin/main`, PR 상태로 다시 확인하고, 다르면 Git 실측을 따른다(§8).
- **미션 원본 소스·실측:** 각 미션 저장소(예: `Codyssey_B3-1`)의 고정 커밋. 이 저장소에 복사하지 않는다.

## 3. 미션 생애주기와 승인 게이트

| 단계 | 핵심 산출물 | 다음 단계 조건 | 이 저장소 대응 |
| --- | --- | --- | --- |
| **M0** 시작·사전 확인 | Notion 시작 카드, START/AGENTS 연결, 공식 요구·제약, `START_GATE` | Owner 목적·범위 확인 | 이 문서 §2 |
| **M1** 미션 개발·실습 | 프로그램·설정, 실제 테스트·증빙, 질문·학습 체크포인트 | 필수 요구 충족과 미검증 구분 | 미션 저장소에서 진행 |
| **M2** 기능 마감·학습 | 요구사항 수행 내역, 소스, 회귀·스크린샷, 동료평가 준비 (`FEATURE_GATE`) | **기능 완료 ≠ 학습 완료 ≠ 제출·평가 완료** | 미션 저장소에서 진행 |
| **S0** 스토리 착수 | 실제 완료된 미션 결과, 체크포인트, 중심 질문, Story·Map·Glossary·Guide 역할 (`STORY_GATE`) | 원고 설계 범위 Owner 승인 | [workflow](workflow.md) "미션 수행 선행" + 1단계 |
| **S1** 콘텐츠 편집·설계 | 장면·학습 경로·관계·시각 설계, 편집 판단표 (`CONTENT_GATE`) | GPT 독립 검토, Owner 주요 방향 승인, **게시 대상 원고 커밋 SHA Owner 승인** | workflow 2~3단계 |
| **S2** Herdr 구현·QA | 승인된 원고 커밋 기준 웹 구현, 교육·브라우저 검토, 기존 기능 회귀, RESUME·커밋 (`RELEASE_GATE` 준비) | 검증 근거·미검증 기록, Owner 공개 판정 | workflow 4단계 |
| **S3** 병합·공개·회고 | 승인 커밋, PR, Pages 실제 경로 확인, Notion 상태·원칙 후보 반영 | 다음 미션에 재사용할 규칙만 정책 승격 | workflow 5단계 |

- **미션을 실제로 수행하지 않았으면 `STORY_GATE`를 PASS로 표시하지 않는다.** 미션 수행 전에 미션스토리 완료를 선언하지 않는다. AI가 사용자의 경험이나 이해를 만들어내지 않는다.
- 승인은 **단계 전환·핵심 내용 변경·공개**에 집중한다. 매 커밋마다 Owner 승인이나 새 QA 보고서를 강제하지 않는다. 영향 없는 기존 PASS 결과는 재사용하고 변경 범위만 다시 검증한다(거버넌스 계약 §5와 같다).
- 게이트 값은 `PASS / PARTIAL / BLOCKED / 미진행`만 쓴다.

## 4. 역할과 commit/push 권한

| 역할 | 기본 책임 | 금지 |
| --- | --- | --- |
| **Owner** | 목적·범위 결정, 단계 전환·핵심 변경·공개 승인, **push·PR 병합** | — |
| **GPT** | 독립 기획·교육 검토 | 작성자 결과를 자기 승인으로 대체 |
| **Claude Code** | 콘텐츠 편집·통합 협업·교육 검토, **별도 작업 브랜치의 로컬 커밋** | push·main 병합·force push |
| **Codex** | 웹 구현·기술 QA | commit·push·stash (B3-2 v0.7 협업 계약과 같음) |

- 작업별로 역할을 바꿀 수 있지만 **한 에이전트가 작성·검토·최종 승인을 모두 자가 선언하지 않는다.**
- 원고 승인 커밋과 코드 구현 커밋을 분리한다.
- 현행 [`AGENTS.md`](../../AGENTS.md)의 **Claude 로컬 커밋 → Owner push** 규칙을 우회하지 않는다. 완료 보고에는 정확한 `git push origin <branch>` 명령을 포함한다.
- Herdr는 에이전트를 연결하는 **실행 인터페이스**이며 정책·완료의 정본이 아니다. pane ID·포트는 환경마다 다시 만든다.
- **작업 등급 (v1.1):** START GATE에서 L1 단순(1개 에이전트, 기본 검사) / L2 일반(주 담당 + 영향 범위 독립 검토 1회) / L3 복잡·고위험(역할이 겹치지 않게 배치, 주 담당이 범위를 좁힌 뒤 넘김)을 정한다. 검토는 1차 → 수정 → 지적 영역 1회 재확인이 기본이며, 품질·안전·Owner Gate는 줄이지 않는다. 상세는 Notion 표준 §5-A.

## 5. B3-2에서 승격한 일반 제작 원칙

2026-11-30 B3-2 v0.7 설계·편집·교차 QA에서 확인한 공통 교훈이다. 근거: [Owner 지시](../../reports/b32-learning-refine-v07/owner-instruction.md) · [편집 판단표](../../reports/b32-learning-refine-v07/content-editorial-decisions.md) · [RESUME](../../reports/b32-learning-refine-v07/RESUME.md).

1. **한 화면 = 한 학습 질문 = 한 핵심 시각화.** 화면이 늘어도 질문이 겹치면 통합한다. 슬라이드 수·소스 라인 수는 목표가 아니다.
2. **관점별 실제 경로 차이.** 학습 관점을 제공하면 질문·순서·이전/다음·관련 Side·Lab이 실제로 달라야 한다. 장식용 축 선택을 만들지 않는다.
3. **You Are Here.** 전체 구조에서 현재 위치를 그림과 글자로 함께 보여 준다.
4. **중복·중첩 제거.** 검증된 UI·데이터·자산은 재사용하되 기존 화면·하위 덱·탭을 통째로 넣어 정보 과밀을 만들지 않는다. 같은 질문을 같은 설명·시각화로 반복하지 않는다. (B3-2 v0.7은 "자산당 한 단위"로 정했지만 이 제한은 미션마다 정한다.)
5. **Main / Side 분리.** Main Story는 미션 본연의 문제·흐름, Side Quest는 선택 심화다. 부가 지식이 핵심 목적을 압도하지 않게 한다.
6. **검증의 종류 구분.** 원고·구현·교육·기술 검증을 구분하고 공식 요구·실측·예시·가설·미확인을 구분한다. 흐름(시간·인과)과 관계(소속·역할·선수)를 섞지 않는다.
7. **원본 보존과 영향 회귀.** 이전 판은 지우지 않고 보존하며 변경 영향 범위만 회귀한다.
8. **RESUME 기반 환경 독립 인수인계** (§7).

**강제하지 않는 것:** B3-2의 화면 수, Side Quest 편수(2편), 관점·기술 축 목록, 시각화 개수는 그 미션의 결정이다. 다른 미션은 같은 원칙으로 자기 숫자를 정한다.

## 6. 불확실성 STOP

다음이면 추측해서 채우지 않고 `PARTIAL` 또는 `BLOCKED`로 표시한 뒤 Owner가 볼 결정점만 보고한다.

- 공식 원문도, 출처를 댈 수 있는 확인 가능한 요구사항도 없다. (공식 원문이 없어도 출처가 확인된 요구사항이 착수에 충분하면 그 출처를 적고 `PASS`할 수 있다. 요구사항 일부만 확인된 경우에만 `PARTIAL`로 두고 확인된 범위만 진행한다.)
- 적용할 승인 정책 버전을 확인할 수 없다.
- **현재 단계에서 이미 있어야 할 증빙**이 없다. 예: S0 착수 시 실제 미션 수행 근거, S2 착수 시 승인된 원고 커밋, S3 착수 시 QA 결과. M0에서 아직 생길 수 없는 마감 증빙은 STOP 사유가 아니다.
- Notion 표준 페이지를 읽을 수 없다(MCP 미연결 등). Owner가 내용을 복사해 줄 수 있다.
- Git HEAD·RESUME·Notion 상태·대화 내용이 서로 다르다.
- 변경이 Owner Gate 영역(canonical·관계·taxonomy·기존 knowledge map·공개 route)에 닿는다.

새 원칙을 바꿔 가며 끝없이 다시 검토하지 않는다. 충돌은 결정점으로 남긴다.

## 7. 환경 독립 재개 계약

교육장 Mac은 초기화되고 채팅은 바뀐다. **`git clone` + Notion URL만으로 재개할 수 있어야 한다.**

**재개 순서:** Notion 운영 표준 → Notion 미션 카드 → Git `AGENTS.md` → 해당 START/status·`RESUME.md` → 승인된 작업 지시 → 실제 Git 상태(`git fetch`, `git status -sb`, `git log`).

**RESUME 최소 항목**

```markdown
# RESUME — [미션 / 작업]
- Updated: YYYY-MM-DD
- Repo / Branch / Base SHA / HEAD:
- Notion mission card / standard version: v1.1 (2026-12-01)
- Phase / Gate: (M0~S3) · START/FEATURE/STORY/CONTENT/RELEASE = PASS/PARTIAL/BLOCKED/미진행
- Changed / unchanged / protected files:
- Owner-verified facts and evidence (SHA, logs, screens):
- QA command / result / baseline / unverified:
- Herdr agents + write/commit/push boundaries:
- Next responsible agent and precise next step:
- Pending Owner decision:
- Push / merge / publish state:
- Rebuild on a fresh Mac: git clone → runtime setup → verification
- (v1.1) WORK_LEVEL · LEAD_AGENT · REVIEW_AGENT · REUSED_BASELINE · QA_RUN · USAGE(미측정이면 "미측정")
```

v1.1 항목은 이 RESUME 또는 기존 QA 기록 **한 곳에만** 더한다. 토큰 보고 파일을 따로 만들지 않는다.

로컬 절대경로·Herdr pane ID·포트는 참고용 힌트다. 원격에 push되지 않은 로컬 커밋은 Mac 초기화 시 사라지므로, 초기화 전에 Owner push가 필요하다고 보고한다.

## 8. 불일치·변경 관리

- **불일치:** 공식 원문은 요구사항, Git HEAD+검증은 구현 사실, Notion은 운영 결정을 판단한다. Git 실측과 Notion의 오래된 상태 문구가 다르면 실측을 보고하고 Notion 현황 갱신을 요청한다. 정책끼리 충돌하면 임의로 최신화하지 않고 Owner 결정을 남긴다.
- **표준 변경:** 사례·증거 제기 → 기존 정책과 비교 → 공통 원칙인지 미션 예외인지 구분 → Owner 승인 → Notion 표준 버전 갱신 → 이 문서와 `AGENTS.md` 링크 반영 → 기존 미션은 필요한 범위만 소급. 이전 기록은 삭제하지 않는다.
- Notion과 GitHub는 자동 동기화되지 않는다. 표준 버전과 Milestone에서 일관성을 확인한다([거버넌스 계약 §8](../knowledge-encyclopedia/06-agent-governance-model.md#8-gitnotion-실행-경계)).

## 적용 기록

| 날짜 | 표준 | Git 기준 | 내용 |
| --- | --- | --- | --- |
| 2026-12-01 | v1.0 | base `c335c22` (B3-2 v0.7 PR #54 병합) · 브랜치 `docs/mission-start-standard-v1` | 이 문서·[미션 저장소 스타터](mission-repo-starter.md) 추가, `AGENTS.md`·[workflow](workflow.md)·[학습 운영 정책](learning-operation-policy.md)·README에 진입 링크 연결. PR #55로 main 병합(`8d71ca5`) |
| 2026-12-01 | v1.1 | base `8d71ca5` · 브랜치 `content/b41-story-s1-design` | 진입 문서 표기 v1.1, §4 작업 등급 한 줄, §7 RESUME v1.1 항목. B4-1 S1 설계 작업과 함께 반영(Notion §5-A "별도 표준 PR 반복 금지") |
