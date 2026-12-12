# 미션 시작 게이트 (START GATE) — Git 실행 계약

> **상위 기준:** [코디세이 미션 운영 표준 — Notion·GitHub·Herdr](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) · **표준 버전 v1.4 · 2026-12-12** (Owner 승인 2026-12-12. Notion 정본 v1.4는 이 Git 개정 PR의 독립 검토 · `main` 병합 뒤 GPT가 반영한다. 병합 전에는 v1.3이 유효하다). v1.4는 **PC 중심 공통 디자인**(§5-C)을 더한다. v1.0의 START GATE·생애주기·역할과 v1.1의 토큰·컨텍스트 효율 조항(§4)은 그대로이며, v1.2는 **Visual First 필수 기준과 시각 게이트**(§3·§5-A)와 **환경 독립 Herdr 실행**(§7-A)을, v1.3은 **Story First와 교육용 설명 기준**(§3 `STORY_GATE` 강화·§5-B)과 **공개 후 유지보수**(§3)를 더한다. 새 승인 단계는 없다.
> **템플릿:** [신규 미션 시작 카드·GitHub 저장소 표준 템플릿](https://app.notion.com/p/42962d4e0380812b843cfb194f7029a9) · **적용 지시:** [Herdr 작업지시 — GitHub 미션 시작 게이트 적용](https://app.notion.com/p/42962d4e038081ac9b4de4daffb6b028)
> **상태:** Owner가 승인한 운영 방향을 바탕으로 한 표준이며 **코디세이 운영기관의 공식 규정이 아니다.** 이 문서는 에이전트가 Git에서 읽는 **실행 계약**이고, 정책 전문은 Notion에 있다. 둘이 다르면 아래 §8의 불일치 규칙을 따른다.

## 0. 이 문서의 위치

이 문서는 기존 기준을 **대체하지 않고 그 앞에 놓이는 시작 절차**다.

| 기존 기준 | 역할 | 이 문서와의 관계 |
| --- | --- | --- |
| [학습 운영 정책 및 교육 철학 v1.1](learning-operation-policy.md) | 교육 철학·대면 강의·콘텐츠 역할 | START GATE 통과 후 S0부터 적용. v1.2: §3에 미션 스토리 그림 범위(Visual First) 한 줄 |
| [제작·검토·웹 통합 절차](workflow.md) | 스토리 제작 5단계 | §3 S0~S3에 대응. v1.2: 2~4단계에 시각 게이트 연결 |
| [미션 공통 UI 기준 v1.4](mission-ui-standard.md) | UI 단일 Source of Truth · **디자인 규격**(프레임 · 글자 · 패널 · 공통 셸 계약) | v1.3: 신규 Story 강의 화면 절. v1.4: 1328/1280 프레임 · 역할별 글자 · 패널 · 모바일 범위 · 공통 셸 구현 예정 계약(§5-C) |
| [미션 스토리 공통 제작 가이드](mission-story-production-guide.md) v1.2 | **제작 방법** — 장면 제작 판단·설명 기준·문장 배치·화면 검수·게이트 점검표 | v1.2 Visual First(§5-A)·v1.3 Story First(§5-B)·v1.4 PC 중심 디자인(§5-C)의 실행 기준 |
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
| **S0** 스토리 착수 | 실제 완료된 미션 결과, 체크포인트, 중심 질문, Story·Map·Glossary·Guide 역할, **이야기 원고(미션 수행 STEP)·공식 목표 대응표·수행 환경 구분**(v1.3) (`STORY_GATE`) | **연속성 독립 검토**(v1.3), 장면 목록·원고 설계 범위 Owner 승인 | [workflow](workflow.md) "미션 수행 선행" + 1단계 |
| **S1** 콘텐츠 편집·설계 | 장면·학습 경로·관계·시각 설계, 편집 판단표, **시각 설계 시안**, **화면 원고**(이야기 원고와 분리, v1.3) (`VISUAL_DESIGN_GATE` → `CONTENT_GATE`) | GPT 독립 검토, Owner 주요 방향 승인, **`VISUAL_DESIGN_GATE = PASS`**, **게시 대상 원고 커밋 SHA Owner 승인** | workflow 2~3단계 |
| **S2** Herdr 구현·QA | 승인된 원고·시안 기준 웹 구현, 교육·브라우저 검토, 기존 기능 회귀, RESUME·커밋 (`VISUAL_QA_GATE` → `RELEASE_GATE` 준비) | 검증 근거·미검증 기록, **`VISUAL_QA_GATE = PASS`**(구현 담당 이외 판정), Owner 공개 판정 | workflow 4단계 |
| **S3** 병합·공개·회고 | 승인 커밋, PR, Pages 실제 경로 확인, Notion 상태·원칙 후보 반영 | 다음 미션에 재사용할 규칙만 정책 승격. 공개 후 학습자 피드백은 유지보수(v1.3) | workflow 5단계 |

- **미션을 실제로 수행하지 않았으면 `STORY_GATE`를 PASS로 표시하지 않는다.** 미션 수행 전에 미션스토리 완료를 선언하지 않는다. AI가 사용자의 경험이나 이해를 만들어내지 않는다.
- 승인은 **단계 전환·핵심 내용 변경·공개**에 집중한다. 매 커밋마다 Owner 승인이나 새 QA 보고서를 강제하지 않는다. 영향 없는 기존 PASS 결과는 재사용하고 변경 범위만 다시 검증한다(거버넌스 계약 §5와 같다).
- 게이트 값은 `PASS / PARTIAL / BLOCKED / 미진행`만 쓴다.
- **시각 게이트 (v1.2):** `VISUAL_DESIGN_GATE`는 텍스트 설계서만으로 PASS가 아니다(실제 시안 필요). `VISUAL_QA_GATE`는 빌드 성공·기능 테스트 통과로 PASS가 아니다(실제 렌더링 캡처와 구현 담당 이외의 판정 필요). 점검 항목은 [공통 제작 가이드 §8](mission-story-production-guide.md#8-시각-설계검수-게이트-표준-v12).
- **이야기 게이트 (v1.3):** `STORY_GATE`는 이야기 원고·연속성 독립 검토·공식 목표 대응표·수행 환경 구분이 없으면 최대 `PARTIAL`이다. 장면 목록은 `STORY_GATE = PASS` 뒤에 확정하고, 시각 시안은 확정된 장면 목록에서 출발한다. `VISUAL_QA_GATE`에는 **강사 설명 없이 이해되는지(Q8)** 를 더한다. 점검 항목은 [가이드 §8-0·§8-2](mission-story-production-guide.md#8-시각-설계검수-게이트-표준-v12).
- **최종 승인과 유지보수 (v1.3):** Owner가 미션 콘텐츠를 최종 승인하면 그 커밋을 기준으로 승인된 콘텐츠·구현을 다시 설계하지 않는다. `RELEASE_GATE`는 배포 검증까지 따로 판정한다. 정식 공개 이후 학습자·강의에서 나온 피드백은 **유지보수 작업**(L1·L2)으로 미션 상태 문서에 기록하고 영향 장면만 고친다. 장면 목록·순서를 바꾸는 피드백만 `STORY_GATE`부터 다시 거친다.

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
- Herdr는 에이전트를 연결하는 **실행 인터페이스**이며 정책·완료의 정본이 아니다. pane ID·포트는 환경마다 다시 만든다. 실행 절차는 §7-A.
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

## 5-A. Visual First — 최상위 교육 제작 원칙 (v1.2)

> **그림을 보조하는 설명을 만들며, 설명을 보조하기 위한 그림에 머무르지 않는다.**

B3-2(v0.7까지 반복 수정)와 B4-1(파일럿 2회 방향 불일치)에서 반복된 문제를 공통 표준으로 해결한다. 미션 스토리는 시각화 중심 교육 콘텐츠이며, 시각 설명 구조를 먼저 설계하고 설명문이 그것을 보완한다. 위 §5-1(한 화면 = 한 질문 = 한 시각화)은 이 원칙의 일부가 된다.

- 장면 단위 기준(설계·화면 순서, 시각화 인정 기준과 텍스트·표 예외, 형식 선택, 코드 분리, 조작 UI 구분)은 [공통 제작 가이드 §0](mission-story-production-guide.md#0-visual-first--최상위-제작-원칙-표준-v12), PC 3해상도(1920×1080·1440×900·1280×720) 실제 화면 검수는 [가이드 §5](mission-story-production-guide.md#5-pc모바일-검수-기준) — 정책 문장을 여기와 가이드에 중복하지 않는다.
- 게이트: §3의 `VISUAL_DESIGN_GATE`(S1)·`VISUAL_QA_GATE`(S2).
- 적용: 신규 Story 전부, 진행 중인 B4-1은 S2-P3부터. 완료·공개된 B2-1·B3-1·B3-2 등에는 소급하지 않는다(개정할 때 적용).

## 5-B. Story First와 교육용 설명 기준 (v1.3)

B4-1 제작(네 차례 완성도 개선 → Owner 최종 승인 `addfc85`, 2026-12-02)에서 확인한 교훈을 **다른 미션에도 쓰는 일반 규칙**으로 정리했다. B4-1의 구체 사례와 회고는 프로젝트 기록([Story First 개정안 r5](https://github.com/hyun02063185-AX-beginner/codyssey-mission-tech-glossary/blob/addfc85cd4141ab33301772405202f064af04b0c/docs/mission-guides/story-first-amendment-proposal-v0.1.md))에 두고 여기에 복제하지 않는다. 정책 문장의 정본은 Notion 표준 §1-B, 실행 기준은 공통 제작 가이드다.

| # | 원칙 | 실행 기준 | 게이트 |
| --- | --- | --- | --- |
| 1 | **Story First 이후 Visual First** — 장면 목록·순서·연결을 먼저 정하고, 그 안에서 장면별 시각 설계 | 가이드 §0-1·§0-5 | `STORY_GATE` → `VISUAL_DESIGN_GATE` |
| 2 | 공식 미션 목표와 **실제 수행 기록**에 기반한 이야기(STEP 원고·대응표, 원문 미확보는 `확인 필요`) | §0-5 · §8-0 S2·S4 | `STORY_GATE` |
| 3 | 장면 간 이야기 연속성의 **독립 검토**(작성자 외 1명, 연결 문장 존재로 판정하지 않음) | §8-0 S3 | `STORY_GATE` |
| 4 | 시각화·시뮬레이션은 **이야기 전달의 수단** — 시뮬레이션 후보가 장면 선정 기준이 아님 | §0-5 · §1-1 · §4-1 | `STORY_GATE`·`VISUAL_DESIGN_GATE` |
| 5 | **고등학생 정보 교과서 수준**의 기술 설명 — v1.4: 신규는 평서체(~한다 · ~이다), 기존 승인 문체(존댓말 설명체 등) 유지 | §1-9 | `CONTENT_GATE` |
| 6 | 기술 용어를 **비유로 대체하지 않고** 의미와 필요성을 설명 | §1-9 | `CONTENT_GATE` |
| 7 | **이야기 원고와 화면 원고 분리 관리**, 구현은 화면 원고를 그대로 옮김 | §0-5 | `STORY_GATE`·`CONTENT_GATE` |
| 8 | 설명 축약·시각화 축소보다 **세로 스크롤 허용**, 큰 화면 라벨도 측정 | §0-1 · §5 #14 · UI 기준 v1.4 §7 | `VISUAL_QA_GATE` |
| 9 | **실제 서비스의 목적 · 미션의 실습 목적 · 확인된 동작 범위** 구분 | §1-10 | `CONTENT_GATE` |
| 10 | **직접 개발 · 환경 설정 · 제공 프로그램 · 기존 도구 활용** 구분 | §1-11 | `STORY_GATE` S5·`CONTENT_GATE` |
| 11 | 프로그램의 **동작 주체와 관찰 대상** 구분 | §1-11 | `CONTENT_GATE` |
| 12 | **강사의 추가 설명 없이** 이해되는지 최종 검수 | §1-2 · §5 #15 · §8-2 Q8 | `VISUAL_QA_GATE` |
| 13 | **실측 · 시험 입력 · 계산값 · 개념도 · 미확인** 구분 | §1-6 · §1-7 · §8-0 S6 | `STORY_GATE`·`CONTENT_GATE` |
| 14 | 정식 배포 이후 학습자 피드백은 **유지보수**로 관리 | §7 · 이 문서 §3 | (게이트 재개방 없음) |

- **기존 원칙과의 관계:** §5-1(한 화면 = 한 질문 = 한 시각화)과 §5-A Visual First는 그대로다. 장면 목록을 STEP에서 정한 뒤 각 장면 안에서 적용한다. 장면 번호 고정(가이드 v1.0 §1-1)은 STEP 키 고정으로 바뀐다.
- **적용:** 신규 미션 Story 전부. 완료·공개된 Story(B2-1·B3-1·B3-2 등)에는 소급하지 않고, 크게 고칠 때 함께 적용한다. B4-1이 시범 적용 사례다.

## 5-C. PC 중심 공통 디자인 (v1.4)

B3-2 PC 시범(PR #63 `d53881e`, Owner 실제 화면 검수)과 [공통 디자인 표준 개정 제안 r1](../../reports/story-design-standard-r1/proposal-r1.md)의 Owner 결정 6건(2026-12-12)을 공통 규칙으로 올렸다. 정책 문장의 정본은 Notion 운영 표준, 디자인 수치는 UI 기준, 제작 방법은 공통 제작 가이드, 실행 값은 공통 CSS(구현 예정)다 — 여기에는 대응만 적는다.

| # | 원칙 | 실행 기준 | 게이트 |
| --- | --- | --- | --- |
| 1 | 신규 Story 장면은 **외곽 최대 1328px · 내용 최대 1280px** 중앙 프레임. 가변 무대는 교육적 필요 · 시안 · Owner 승인 예외. 기존 미션 자동 변경 없음 | [UI 기준 v1.4](mission-ui-standard.md#신규-story-강의-화면-v13) §1 · §7 | `VISUAL_DESIGN_GATE` |
| 2 | **역할별 고정 글자 크기**(최소 15px), 그림의 핵심 라벨 · 결과가 핵심 문장보다 큼 | UI §7 · 가이드 §2-4 | `VISUAL_DESIGN_GATE`·`VISUAL_QA_GATE` |
| 3 | **세로 스크롤 허용**, 그림 · 글자 축소 금지 | UI §7 · 가이드 §5 #14 | `VISUAL_QA_GATE` |
| 4 | **시각화 중심, 화면 문장 최소화** — 핵심 1개(최대 2), 화면에서 뺀 문장은 P에 원고 그대로, 정보 대응표 | 가이드 §1-2 · §1-12 | `CONTENT_GATE`·`VISUAL_QA_GATE` |
| 5 | 신규는 **고등학교 교과서 평서체**(~한다 · ~이다), 기존 승인 문체 유지 | 가이드 §1-9 | `CONTENT_GATE` |
| 6 | **PC 3해상도 실제 시각 검수**(1920×1080 · 1440×900 · 1280×720), 1000 · 390 · 360 최소 동작, 대표 터치 · 200% 확대 | 가이드 §5 · §5-1 · §8-2 · UI §7 | `VISUAL_QA_GATE` |
| 7 | **모바일 전용 디자인 제외**, 기본 동작 검증 유지, 인트로 PC 권장 안내 한 번, 공통 UI · 개념지도 모바일 계약 유지 | UI §7 · Story 인트로 | `VISUAL_QA_GATE` |
| 8 | **공통 CSS와 미션별 디자인의 역할 분리** — 틀은 공통 CSS 한 곳, 그림 · 역할색 · 시뮬레이션은 미션 | UI §12(구현 예정 계약) | `VISUAL_DESIGN_GATE` |
| 9 | 관점(lens) 경로는 미션 선택, 도입하면 공통 디자인을 기본 적용하고 예외 기록 | 가이드 §1-12 N/A 규칙 · 미션 상태 문서 | `VISUAL_DESIGN_GATE` |

- **적용:** 이 개정의 `main` 병합 뒤 시작하는 신규 Story. 진행 순서는 정식 문서 개정 → B3-2 V08 Main 무변경 공통 셸 추출 → B4-1 → B4-2이며 각 단계는 별도 검토 · 승인이다. B1-1 · B2-1 · B3-1 · B6-1은 보호한다.
- 새 게이트는 없다. 기존 `CONTENT_GATE`·`VISUAL_DESIGN_GATE`·`VISUAL_QA_GATE` 점검 항목만 늘었다.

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
- Notion mission card / standard version: v1.4 (2026-12-12)
- Phase / Gate: (M0~S3) · START/FEATURE/STORY/VISUAL_DESIGN/CONTENT/VISUAL_QA/RELEASE = PASS/PARTIAL/BLOCKED/미진행
- (v1.2) Environment: OS · shell(실제 실행 파일) · Herdr 종류·버전 · agent CLI 버전 · model·reasoning effort·sandbox·approval · daemon 모드 · pane PATH 조정 여부 — 마지막 확인 날짜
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

## 7-A. 환경 독립 Herdr 협업 실행 (v1.2)

교육장 Mac과 집 Windows 모두 **Herdr TUI**를 우선 사용한다. 정책 원칙은 Notion 표준 §3, 아래는 에이전트가 실행할 절차다.

### 1. 시작할 때 실제 환경을 확인한다

OS만으로 실행 환경을 추정하지 않는다. Lead Agent는 첫 Worker를 띄우기 전에 아래를 확인하고 RESUME의 `Environment` 줄과 비교한다. **같으면 재검증하지 않고, 달라진 항목만** 다시 검증한다.

| 항목 | 확인 방법 (예) |
| --- | --- |
| Herdr 안에서 실행 중인가 | `HERDR_ENV=1` — 아니면 Herdr 제어를 하지 않는다 |
| Herdr 종류·버전·서버 호환 | `herdr status`, 명령 문법은 `herdr --skill`·`herdr agent` |
| 실제 Shell | 셸 실행 파일 경로·버전 (Windows: Store판 `WindowsApps\pwsh.exe`인지) |
| 에이전트 CLI | `codex --version`, `codex --help`의 `--no-daemon`·`-s`·`-a` 지원 |
| 모델·추론·권한 | 실행 전: 실행 인자로 명시. 첫 turn 후: 세션 기록(Codex rollout의 model·effort·sandbox·approval)으로 실제 값 확인, 다르면 작업을 멈추고 보고 |
| Git | `git status -sb`, HEAD, 기준 SHA |

### 2. Worker 실행 — 모델·추론·샌드박스·승인을 인자로 명시

```sh
# macOS (pane 생성 시 PATH 조정 불필요)
herdr pane split --current --direction right --cwd "$PWD" --no-focus
herdr agent start <name> --kind codex --pane <pane_id> -- \
  -m <model> -c model_reasoning_effort=<effort> -s <read-only|workspace-write> -a on-request --no-daemon
```

```powershell
# Windows — Store판 PowerShell이면: WindowsApps를 뺀 PATH를 그 pane에만 적용
$p = (($env:PATH -split ';') | Where-Object { $_ -and $_ -notmatch '\\WindowsApps' }) -join ';'
herdr pane split --current --direction right --cwd "$PWD" --env "PATH=$p" --no-focus
herdr agent start <name> --kind codex --pane <pane_id> -- -m <model> -c model_reasoning_effort=<effort> -s read-only -a on-request --no-daemon
```

- **Windows 기록:** Store판 PowerShell 7(MSIX)을 Codex가 셸로 고르면 Windows 샌드박스에서 `CreateProcessAsUserW failed: 5`가 난다. 같은 오류가 나면 원인을 다시 조사하지 않고 위 방식을 쓴다. pane PATH에서 WindowsApps를 빼면 Codex는 Windows PowerShell 5.1로 명령을 실행한다.
- **`--no-daemon` 필수(Windows):** 없으면 Codex가 이미 떠 있는 공유 백그라운드 서버로 명령을 실행해 pane PATH가 반영되지 않는다. macOS에서도 Worker 환경을 pane 단위로 고정하기 위해 같은 인자를 쓴다.
- **권한:** 읽기 전용 검토는 `-s read-only`, 구현은 `-s workspace-write`. 승인 정책은 `-a on-request`를 유지한다. **Full Access(`danger-full-access`, `--dangerously-bypass-*`, `/permissions`의 Full Access)는 기본 실행 방식이 아니다.** 꼭 필요하면 이유를 밝히고 Owner의 그 세션 한정 명시 승인을 받는다.
- 전역 PATH·셸 설치·Codex 전역 설정·시스템 설정을 바꾸지 않는다. 관리자 권한으로 실행하지 않는다.

### 3. 지시·수집 규칙

1. **입력 준비 확인 후 첫 지시:** `agent start`가 idle을 반환해도 화면(`herdr agent read <name> --source visible`)에서 빈 입력창을 확인한 뒤 보낸다.
2. **작업 시작 확인:** 제출 응답(`agent_prompted`)만으로 판단하지 않는다. 화면에 지시문·작업 진행이 보이는지, 필요하면 에이전트 세션 기록(Codex는 rollout 파일)이 생겼는지 본다.
3. **수집:** `herdr agent prompt <name> "<지시>" --wait --timeout <ms>` → `herdr agent read <name> --source recent-unwrapped --lines N`. Worker에게 결과를 고정 블록(`RESULT_BEGIN … RESULT_END`)으로 출력하게 하면 수집이 안정적이다. 수집한 결과는 Lead가 Git·파일로 직접 대조한다.
4. **재전송:** 작업 시작이 확인되지 않으면 화면·상태를 확인하고, 입력창이 비어 있고 turn이 없을 때만 한 번 재전송한다. `timeout`·`stalled`는 전달 실패의 증거가 아니다.
5. **승인 화면:** `blocked`면 화면을 읽어 Owner에게 보고한다. Lead가 승인 화면에 자동 입력하지 않는다(거절 Esc 포함 — 거절이 필요하면 이유를 보고한 뒤).
6. **pane 제어권:** Worker pane은 기본적으로 Lead가 관리한다. Owner가 직접 조작해야 하면 Lead는 그 pane 입력을 멈추고, Owner가 끝났다고 확인한 뒤 재개한다. 둘이 동시에 입력하지 않는다.
7. **정리:** Lead가 직접 만든 테스트 pane·에이전트만 닫는다. 다른 세션·프로세스(다른 Codex 서버 포함)는 건드리지 않는다. Codex를 Ctrl+C로 끝낸 뒤 셸 입력줄에 남은 문자가 있으면 Esc로 지운 다음 다음 명령을 보낸다.

### 4. 검증 현황

| 환경 | 범위 | 결과 | 근거 |
| --- | --- | --- | --- |
| Windows 11 · PowerShell 7.7 Store판 · Herdr TUI 0.9.5 · Codex CLI 0.172.0 (`gpt-6.2-sol` high) | `read-only` + `on-request` + `--no-daemon` + pane PATH | **PASS** (2026-12-01) — 첫 지시·후속 지시 자동 제출, 샌드박스 안 git 읽기 명령 성공, `agent read` 수집, Owner 개입 0 | 세션 기록: sandbox `read-only`, 실행 셸 System32 PowerShell 5.1 |
| 같은 환경 | `workspace-write` | **미검증** — 첫 구현 작업에서 정상 동작(파일 쓰기·테스트 실행)을 먼저 확인한다 | — |
| 교육장 Mac · Herdr TUI | 위 절차 | 미검증 — macOS의 이전 협업(B3-2·B4-1 S2)은 Herdr App 기준 | — |

## 8. 불일치·변경 관리

- **불일치:** 공식 원문은 요구사항, Git HEAD+검증은 구현 사실, Notion은 운영 결정을 판단한다. Git 실측과 Notion의 오래된 상태 문구가 다르면 실측을 보고하고 Notion 현황 갱신을 요청한다. 정책끼리 충돌하면 임의로 최신화하지 않고 Owner 결정을 남긴다.
- **표준 변경:** 사례·증거 제기 → 기존 정책과 비교 → 공통 원칙인지 미션 예외인지 구분 → Owner 승인 → Notion 표준 버전 갱신 → 이 문서와 `AGENTS.md` 링크 반영 → 기존 미션은 필요한 범위만 소급. 이전 기록은 삭제하지 않는다.
- Notion과 GitHub는 자동 동기화되지 않는다. 표준 버전과 Milestone에서 일관성을 확인한다([거버넌스 계약 §8](../knowledge-encyclopedia/06-agent-governance-model.md#8-gitnotion-실행-경계)).

## 적용 기록

| 날짜 | 표준 | Git 기준 | 내용 |
| --- | --- | --- | --- |
| 2026-12-01 | v1.0 | base `c335c22` (B3-2 v0.7 PR #54 병합) · 브랜치 `docs/mission-start-standard-v1` | 이 문서·[미션 저장소 스타터](mission-repo-starter.md) 추가, `AGENTS.md`·[workflow](workflow.md)·[학습 운영 정책](learning-operation-policy.md)·README에 진입 링크 연결. PR #55로 main 병합(`8d71ca5`) |
| 2026-12-01 | v1.1 | base `8d71ca5` · 브랜치 `content/b41-story-s1-design` | 진입 문서 표기 v1.1, §4 작업 등급 한 줄, §7 RESUME v1.1 항목. B4-1 S1 설계 작업과 함께 반영(Notion §5-A "별도 표준 PR 반복 금지") |
| 2026-12-01 ~ 02 | v1.2 | 개정안 `333cec2`(base `8cad587`) → 확정 커밋(이 행을 담은 커밋, base `333cec2`) · 브랜치 `docs/b41-pilot-design-guide` | §3 `VISUAL_DESIGN_GATE`·`VISUAL_QA_GATE`, §5-A Visual First, §7 RESUME 게이트·Environment 줄, §7-A 환경 독립 Herdr 실행. [공통 제작 가이드](mission-story-production-guide.md) v0.2 §0·§2-6·§5·§8, workflow·학습 운영 정책·AGENTS·README·저장소 스타터 표기. 확정(2026-12-02): GPT 독립 검토 PASS WITH MINOR REVISION 반영 — 가이드 v1.0(§0-2 예외·§5 대형 PC 뷰포트·§5-1·§8 D3), Notion 정본 v1.2 개정. main 병합은 Owner 최종 검토 후 |
| 2026-12-02 | v1.3 | base `0c00007`(표준 v1.2·UI v1.3 분리 커밋) · 브랜치 `docs/mission-standard-v1.2-ui-v1.3` · 근거 B4-1 Owner 최종 승인 `addfc85`·개정안 r5 | §3 S0·S1·S3 행과 이야기 게이트·최종 승인과 유지보수, §5-B Story First와 교육용 설명 기준(원칙 14개), §7 RESUME 표준 버전. [공통 제작 가이드](mission-story-production-guide.md) v1.1(§0-5·§1-9~§1-11·§5 #14·#15·§8-0·Q8), [UI 기준](mission-ui-standard.md) v1.3 보완(§5 보충·다음 단계, §7 세로 스크롤), workflow·AGENTS·README·학습 운영 정책·저장소 스타터 표기. Notion 정본 v1.3 개정. main 병합은 Owner 최종 검토 후 |
| 2026-12-12 | v1.4 | base `d53881e`(PR #63 B3-2 PC 시범 병합) · 브랜치 `docs/story-design-standard-r1` · 근거 [개정 제안 r1](../../reports/story-design-standard-r1/proposal-r1.md)(`6c9fbb2`) · Owner 결정 6건 | 상단 표준 버전, §0 문서 표, §5-A 검수 문구, §5-B 5 · 8, **§5-C PC 중심 공통 디자인**, §7 RESUME 표준 버전. [공통 제작 가이드](mission-story-production-guide.md) v1.2 · [UI 기준](mission-ui-standard.md) v1.4 · [UI 검증 문서](mission-ui-standard-verification.md) v1.4 절, workflow · 학습 운영 정책 · 저장소 스타터 · README · AGENTS 표기. Notion 정본 v1.4는 병합 뒤 GPT가 반영. main 병합은 Owner 검토 후 |
