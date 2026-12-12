# Execution Entry Point

**미션 관련 작업(미션 스토리·개념지도·학습가이드·미션 데이터)을 새로 시작하거나 다른 PC·채팅에서 이어받기 전 필독 순서:** ① [Notion 미션 운영 표준](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) v1.4(Git 실행 문서: [시작 게이트](docs/mission-guides/mission-start-gate.md) · [제작 가이드 v1.2](docs/mission-guides/mission-story-production-guide.md) · [UI 기준 v1.4](docs/mission-guides/mission-ui-standard.md). 이 개정의 `main` 병합 전에는 v1.3) → ② 해당 미션의 Notion 카드 → ③ Git의 시작·재개 기록(미션 `*-status.md` 또는 `reports/<작업>/RESUME.md`) → ④ 현재 코드·Git 상태와 최신 Owner 승인 기준 → ⑤ 작업. 실행 계약은 [미션 시작 게이트](docs/mission-guides/mission-start-gate.md)이며 `START_GATE`가 PASS가 아니면 구현·스토리 제작을 완료 단계로 진행하지 않는다. 아래 상설 규칙은 그대로 유지한다.

- **Story First (v1.3):** 미션 스토리는 장면보다 이야기가 먼저다. 미션 수행 STEP의 이야기 원고·공식 목표 대응표·연속성 독립 검토(`STORY_GATE`)로 장면 목록을 정한 뒤 시각 설계를 시작하고, 이야기 원고·화면 원고·구현을 나누어 관리한다 — [공통 제작 가이드](docs/mission-guides/mission-story-production-guide.md) §0-5·§1-9~§1-11·§8-0, [시작 게이트 §5-B](docs/mission-guides/mission-start-gate.md#5-b-story-first와-교육용-설명-기준-v13).
- **Visual First (v1.2):** 미션 스토리는 시각 설계 시안 승인(`VISUAL_DESIGN_GATE`) 후 구현하고, 구현 담당 이외의 실제 화면 검수(`VISUAL_QA_GATE`, v1.4: PC 3해상도 1920×1080·1440×900·1280×720, 좁은 화면은 최소 동작 검증) 전에는 시각 QA 완료를 선언하지 않는다 — [공통 제작 가이드](docs/mission-guides/mission-story-production-guide.md) §0·§5·§8.
- **PC 중심 공통 디자인 (v1.4):** 신규 미션 스토리의 프레임 · 글자 크기 · 패널 · 공통 CSS 계약은 [UI 기준](docs/mission-guides/mission-ui-standard.md), 화면 문장 배치 · 문체 · 검수는 [제작 가이드](docs/mission-guides/mission-story-production-guide.md)가 정한다 — 대응표 [시작 게이트 §5-C](docs/mission-guides/mission-start-gate.md#5-c-pc-중심-공통-디자인-v14). 정책 문장은 여기에 복제하지 않는다.
- **Herdr 협업 (v1.2):** OS로 추정하지 말고 실제 Shell·Herdr·에이전트 CLI·모델·권한·Git을 확인한 뒤, [시작 게이트 §7-A](docs/mission-guides/mission-start-gate.md#7-a-환경-독립-herdr-협업-실행-v12) 절차로 Worker를 실행한다. Full Access는 Owner의 세션 한정 승인 없이는 쓰지 않는다.

- 먼저 작업 유형·영향 범위와 [거버넌스 계약](docs/knowledge-encyclopedia/06-agent-governance-model.md)을 확인한다. 상설 역할은 Orchestrator, Knowledge Architect, Quality Harness, Owner Gate 네 개를 유지한다.
- canonical·관계·taxonomy·기존 knowledge map·공개 route 등 Owner Gate 영역은 승인 없이 바꾸지 않는다.
- QA는 승인 커밋과 실행 결과를 재사용한다. 승인 이후 바뀐 부분만 영향 범위에 맞게 다시 검증하고, GitHub Actions 빌드 성공을 Playwright·시각 QA 완료로 해석하지 않는다.
- Claude는 로컬 커밋까지만 하고 Push는 사용자가 수행한다. 보고에는 정확한 `git push origin <branch>` 명령을 포함한다.
- Notion은 Milestone·정책·아키텍처 변경 시점에만 동기화한다.
- 신규 미션 스토리·개념지도·학습가이드를 시작할 때는 [학습 운영 정책 및 교육 철학](docs/mission-guides/learning-operation-policy.md)과 [제작·검토·웹 통합 절차](docs/mission-guides/workflow.md)를 필독한다. 대면 강의 필수, 스토리(흐름)·개념지도(미션 관계)·용어사전(확장)·학습가이드(실행)의 역할을 확인하고 독립 검토·웹 통합 전에 다시 점검한다. 역할별 산출물과 Owner 승인 없이 다음 단계 완료를 선언하지 않는다.
- B3-1을 이어받을 때는 [현재 단계와 인수인계](docs/mission-guides/b3-1-status.md)를 먼저 확인한다. 새 채팅이나 별도 작업 디렉터리에서도 PR 상태와 승인된 원고 커밋을 재확인한다.
