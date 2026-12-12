# RESUME — 미션 스토리 공통 디자인 표준 개정안 r1

- 작업: 공통 디자인 표준 · 관리 체계 개정 **설계 · 검토** (구현 · 승격 없음)
- Notion: 운영 표준 v1.3 · 「공통 디자인 표준 개정안 r0」(43462d4e0380816ea115fea8f1a4b278)
- Git: 브랜치 `docs/story-design-standard-r1` · base `d53881e`(PR #63 병합) · worktree `../story-design-standard`(힌트)
- 단계: 개정 제안 r1(`6c9fbb2`) → **Owner 결정 6건 승인(2026-12-12, Notion 개정안 §17 "좋아 다음 진행하자")** → **정식 문서 개정 r1 완료(이 커밋) · 검토용 PR · main 병합 대기**

## Owner 승인 사항 (Notion 개정안 §17)

| 결정 | 승인 기준 | 반영 위치 |
| --- | --- | --- |
| 1 | 신규 Story 기본 프레임 외곽 최대 1328px · 좌우 24px · 내용 최대 1280px. 가변 무대는 교육적 필요 · 시안 · Owner 승인 예외. 기존 미션 자동 변경 금지 | UI §1 · §7 · 가이드 §8-1 D3 · 시작 게이트 §5-C 1 |
| 2 | 신규는 고등학교 교과서 수준 객관적 평서체(~한다 · ~이다). 기존 승인 문체 · 인용 유지. 명사형 도식 라벨 허용 | 가이드 §1-9 · 시작 게이트 §5-B 5 · §5-C 5 |
| 3 | Story 인트로 한 번 "이 미션 스토리는 PC 화면에서 학습하는 것을 권장합니다." 장면마다 반복 금지 | UI "Story 인트로와 강의 상태" · §7 모바일 범위 |
| 4 | PC 3종 실제 시각 QA, 1000×720 · 390×844 · 360×800 최소 동작, 대표 터치 · PC 200% 확대 접근성. 공통 UI 모바일 계약 유지 | 가이드 §5 · §5-1 · §8-2 · UI §7 · 신규 미션 등록 · 검증 · 검증 문서 v1.4 절 |
| 5 | 관점 경로는 미션 선택, 도입하면 공통 디자인 기본 적용 · 예외 기록 | 가이드 §1-12(N/A) · 시작 게이트 §5-C 9 |
| 6 | 정식 문서 개정 → B3-2 V08 Main 무변경 공통 셸 추출 → B4-1 → B4-2(각 별도 검토 · 승인) | UI §1 · §12 · 가이드 §7 · 시작 게이트 §5-C |

§16 GPT 보완 반영: 1328/1280 구분(UI §7) · 40자 · 1~2줄은 편집 참고(가이드 §1-9) · 다음/관점/P 항목 N/A(가이드 §1-12) · P를 닫아도 필수 인과 · 조건 이해(가이드 §1-2 · §1-12) · 보호 120장 범위 명시(검증 문서) · 바이트 비교 결정성이 없으면 근거와 Owner 판단 기록(UI §12) · B4-2의 B4-1 CSS 의존 회귀(UI §1).

## 정식 문서 개정 r1 (2026-12-12)

| 문서 | 버전 | 주요 변경 |
| --- | --- | --- |
| `docs/mission-guides/mission-story-production-guide.md` | v1.1 → **v1.2** | §1-2 ③ 핵심 1~2문장 · §1-9 평서체 · §1-12 신설(문장 배치 · 옮긴 문장 · 정보 대응 · 출처 · N/A · V1~V5) · §2-4 · §5 · §5-1 · §6 · §7 · §8 |
| `docs/mission-guides/mission-ui-standard.md` | v1.3 → **v1.4** | 신규 Story 강의 화면 §1 적용 대상 · 예정 · 보호, §5 순서, §7 교체(v1.3 규칙 기록 보존), §11 패널, §12 공통 셸 **구현 예정 계약**, 인트로 PC 권장 안내, 검증 뷰포트 |
| `docs/mission-guides/mission-start-gate.md` | 표준 **v1.4** 연계 | 상단 버전(Notion 반영은 병합 뒤 GPT), §0 표, §5-A, §5-B 5 · 8, §5-C 신설, RESUME 버전, 적용 기록 |
| `docs/mission-guides/mission-ui-standard-verification.md` | v1.4 절 추가 | 신규 Story 장면 검증 매트릭스, B3-2 최초 적용 기록 |
| `AGENTS.md` | v1.4 진입점 | 버전 · 링크 · 뷰포트 문구, §5-C 연결(정책 복제 없음) |
| `workflow.md` · `learning-operation-policy.md` · `mission-repo-starter.md` · `README.md` | 버전 표기 | v1.3 → v1.4 참조 일치 |

### PR #64 GPT 독립 검토 반영 (조건부 수용 → 정합성 수정 3건, 2026-12-12)

| # | 지적 | 수정 |
| --- | --- | --- |
| 1 | UI 기준 §7: 가변 무대 예외의 범위 | 예외는 폭과 배치에만. v1.4 글자 · 스크롤 · 검수 기준은 가변 무대에도 유지. v1.3 규칙은 기존 승인 미션(B4-1 · B4-2)의 기록으로만 보존 |
| 2 | 가이드 §5 #15 | 문장 자체는 정확성 · 가독성 확인. 학습 흐름 · 인과는 P를 닫은 실제 화면에서 화면 문장과 시각화를 함께 보며 판단 |
| 3 | 가이드 §5 #14 · §8-2 텍스트 · 표 예외 | 모바일 첫 화면 시각 검수 참조 → 좁은 화면 기본 동작 검증(§5 #2) |

관리 원칙: 운영 정책 = Notion(병합 뒤 GPT 반영, 상세 CSS 수치 복제 금지) · 디자인 규격 = Git UI 기준 · 제작 방법 = Git 제작 가이드 · 실행 규격 = 공통 CSS(구현 예정) · AGENTS = 진입점.

바꾸지 않은 것: `src/**` · CSS · 시험 · 기존 Story 원고와 화면 · 기록 문서(`b4-1-status.md` 등, 과거 버전 표기는 기록으로 보존) · B4-2 작업 폴더. 기존 앵커(`#신규-story-강의-화면-v13` 등)는 과거 기록 링크 보존을 위해 제목을 바꾸지 않았다.

| 산출물 | 파일 |
| --- | --- |
| 종합 제안서(원칙 · 텍스트 최소화 · 문장 · 비교표 · CSS 구조 · 적용 계획 · 체크리스트 · 합의/이견) | [proposal-r1.md](proposal-r1.md) |
| Claude 독립 · 교차 | [claude-independent-r1.md](claude-independent-r1.md) · [claude-cross-r1.md](claude-cross-r1.md) |
| Codex 독립 · 교차 | [codex-independent-r1.md](codex-independent-r1.md) · [codex-cross-r1.md](codex-cross-r1.md) · 지시 [codex-brief.md](codex-brief.md) |

```txt
WORK_LEVEL: L3 (공통 표준) — 이번 단계는 문서 설계만
LEAD_AGENT: Claude Opus 5.5 Medium (교육 · 디자인 · 문장, 종합)
REVIEW_AGENT: 제안 단계 Codex GPT-6.2 Sol High (Herdr dsstd, workspace-write · approval never, Full Access 없음) / 정식 개정 단계 GPT 원격 독립 검토 pending (Codex는 추출 단계까지 보류)
SCOPE: 제안 = reports/story-design-standard-r1/** · 정식 개정 = 위 표의 문서 10개 + 이 RESUME. src/** · CSS · 시험 · 기존 미션 · B4-2 작업 폴더 무변경
REUSED_BASELINE: PR #63 QA(390상태 · 보호 120장) · d53881e
QA_RUN: 문서 링크 · 앵커 교차 검사(스크립트) · 버전 표기 검사 · git diff --check — 결과는 커밋 메시지와 PR 본문. 셸 바이트 동일성 · 경계 시험은 추출 작업에서
USAGE: 미측정 (Codex 5h 한도 잔여 7% 경고 관찰)
```

다음: GPT 독립 검토 → Owner 검토 · `main` 병합 → GPT가 Notion 운영 표준 v1.4 반영 → B3-2 V08 Main 무변경 공통 셸 추출(별도 승인, Codex 재가동) → B4-1 → B4-2.
