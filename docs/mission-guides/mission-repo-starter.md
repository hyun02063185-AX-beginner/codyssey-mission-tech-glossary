# 새 미션 GitHub 저장소 스타터

> **상위 기준:** [코디세이 미션 운영 표준](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) v1.2 개정안(Owner 승인 대기) · [신규 미션 시작 카드·GitHub 저장소 표준 템플릿](https://app.notion.com/p/42962d4e0380812b843cfb194f7029a9) §B·§D · 실행 계약 [미션 시작 게이트](mission-start-gate.md)
>
> **새 미션 저장소를 실제로 만들 때만** 쓴다. **기존 미션 저장소(예: `Codyssey_B3-1`)와 이 기술용어사전 저장소에는 이 구성을 복제하지 않는다.** 이미 있는 README·AGENTS·상태 문서 같은 동등 문서에 Notion 링크만 보강한다.

## 1. 최소 구성

```txt
README.md                  # 미션명·목표·현재 상태·실행/증빙 길잡이
AGENTS.md                  # Notion 표준과 이 미션 START·RESUME를 먼저 읽게 함
docs/mission/START.md      # Notion 미션 카드 URL·공식 원문·요구·안전·게이트
docs/mission/RESUME.md     # 최근 커밋·게이트·검증·다음 작업(환경 독립)
docs/mission/evidence.md   # 제출용 근거 색인(기존 보고서가 있으면 링크만)
src/ 또는 bin/             # 실제 산출물(미션 유형에 따라 다름)
```

- 파일명은 권장 기본값이다. 동등 문서가 있으면 중복 생성하지 않는다. 빈 폴더를 미리 만들거나 자료를 통째로 복사하지 않는다.
- **공개 Git에 올리지 않는 것:** 비밀값·API 키·SSH 키, 교육장 개인 계정 정보, 제공된 원본 바이너리(허락 없이), 로컬 개인 경로가 들어간 설정.
- 아래 `[...]`는 작성 지시용 자리표시자다. 확인하지 못한 값은 추측하지 말고 `확인 필요`로 둔다.

## 2. README.md

```markdown
# [미션 ID] [공식 제목]

- 목표: [이 미션이 만드는 것 1~2문장]
- 현재 단계: [M0~M2] · 상세는 docs/mission/RESUME.md
- 실행 방법: [설치·실행 명령]
- 증빙: docs/mission/evidence.md
- 운영 기준: Notion 미션 카드 [URL] · 코디세이 미션 운영 표준 v1.1
```

## 3. AGENTS.md

```markdown
# Agent Entry
1. 먼저 Notion 운영 표준(https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e)과
   docs/mission/START.md, docs/mission/RESUME.md를 읽는다.
2. Git branch/HEAD/working tree, 마지막 Owner 승인·미검증을 확인한다.
3. 공식 원문 없는 요구를 만들어내거나 별도 표준으로 임의 착수하지 않는다.
4. 기존 소스·증거·비밀값을 보호하고 작업 전 영향 범위를 정한다.
5. 완료 시 실제 검증 결과·commit SHA·다음 에이전트 작업을 RESUME에 남긴다.
6. 구현/검증/학습/스토리/공개 단계를 구분하고 주요 변경·병합은 Owner Gate를 따른다.
7. 커밋 권한은 지정된 에이전트(기본: Claude)만 가지며 별도 브랜치의 로컬 커밋까지만 한다.
   구현·QA 에이전트(기본: Codex)는 commit·push·stash를 하지 않는다. push·병합은 Owner가 한다.
```

## 4. docs/mission/START.md

```markdown
# [미션 ID] 실행 시작 정보
- Notion 미션 카드: [URL]
- 운영 표준: https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e
- 표준 버전: v1.1 (2026-12-01) — v1.2 승인 후 v1.2
- 공식 원문: [URL 또는 확인 필요]
- 완료 조건: [필수 / 보너스 / 검증 — 분리해서]
- 개발 환경·복구: [OS, sudo, 설치, clone 뒤 재개 방법]
- 보호/비밀/비용 제약: [확인 필요]
- 현재 단계·Owner 결정: [상태와 근거]
- 이어서 읽을 문서: docs/mission/RESUME.md
- START_GATE: [PASS/PARTIAL/BLOCKED] — [근거]
```

## 5. docs/mission/RESUME.md

[미션 시작 게이트 §7](mission-start-gate.md#7-환경-독립-재개-계약)의 RESUME 최소 항목을 그대로 쓴다. 작업 단계가 끝날 때마다 커밋 권한 에이전트(기본: Claude)가 갱신하고 로컬 커밋한다. push는 Owner가 한다.

## 6. docs/mission/evidence.md

```markdown
# [미션 ID] 증빙 색인
| 필수 요구 | 상태 (PASS / 미검증 / 예외) | 근거 (커밋 SHA · 로그 · 화면) | 확인일 |
| --- | --- | --- | --- |
| [원문 요구 1] | | | |

- 보너스 항목은 필수와 분리해 따로 적는다.
- 기능 완료 ≠ 학습 완료 ≠ 제출·동료평가 완료. 제출 상태는 별도 행으로 적는다.
```

## 7. 이후 기술용어사전과 연결

미션을 실제로 수행해 `FEATURE_GATE`(M2)를 지나면, 학습 콘텐츠는 이 기술용어사전 저장소에서 [미션 시작 게이트 §3](mission-start-gate.md#3-미션-생애주기와-승인-게이트)의 S0부터 [제작 절차](workflow.md)에 따라 진행한다. 미션 저장소의 원본 소스·실측은 고정 커밋으로 가리키고 복사하지 않는다.
