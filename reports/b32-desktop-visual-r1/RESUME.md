# RESUME — B3-2 PC 학습 화면 개선 (PR #63 `content/b32-desktop-visual-r1`)

> 새 채팅 · 다른 PC에서 이어받을 때 이 파일 → PR #63 본문 → 아래 산출물 순서로 읽는다. 기준 origin/main `2617963`.

## 현재 단계 (2026-12-12)

| 단계 | 상태 | 근거 |
| --- | --- | --- |
| START | 기존 B3-2 v0.8 승인 경로 재사용(유지보수 L2) | PR #63 본문 |
| STORY | 변경 없음 (장면 · 순서 · 학습 목표 유지) | PR #63 본문 |
| VISUAL_DESIGN_GATE | **PASS** — Owner가 r3.1 디자인 규격과 권고 시안(Intro A안 U자 포함)을 승인, 2026-12-12 | Claude artifact 「B3-2 PC 학습 화면 — Claude·Codex 교차 검토와 최종 시안」(r3.1) |
| 화면 문장 정비 | **r1.1 완료** — Claude 정비 → Codex 검토 조건부 수용(누락 없음) → 반영 | [screen-v0.8-desktop-r1.md](../../content/mission-stories/main-m06/screen-v0.8-desktop-r1.md) · [codex-text-review-r1.md](codex-text-review-r1.md) |
| 시범 구현 (Main 13장면) | **완료** — Owner 승인(r1.1 · Temperature/Max Tokens V08 전용 문구 허용) 뒤 Codex 구현 2단계 + 수정 1회 | [codex-brief-impl.md](codex-brief-impl.md) · [codex-fix-r1.md](codex-fix-r1.md) · 시안 사본 [mockup-v0.8-desktop-r3](../../content/mission-stories/main-m06/mockup-v0.8-desktop-r3/README.md) |
| VISUAL_QA_GATE | **PASS (Claude 검수)** — 312 + 78상태, 결함 6건 수정 확인, 보호 화면 120장 바이트 동일 | [visual-qa-r1.md](visual-qa-r1.md) |
| Owner 실제 화면 디자인 검수 | **완료** — B3-2 디자인 개선 화면 검수 | Owner 확인 2026-12-12 |
| `main` 병합 | 대기 — PR #63은 Owner가 병합 | Owner 지시 2026-12-12 |

## 시범 구현에서 정한 것 (기록)

1. **O4 변경 승인:** Owner가 2026-12-12에 장면 8 · 9의 V08 전용 표시 문구 수정을 허용했다(계산 · 조작 · 기능과 V07 화면은 그대로). V07 컴포넌트에 기본값이 현행 문구인 `labels` prop을 더해 적용했다.
2. 새 원고 필드 `**화면에서 옮긴 문장**`(`- 라벨: 원문` 목록, 관점 전용은 `- 관점 메모 · ai: …`)를 `parseLearningV08.ts`에 Main 전용으로 등록했다(r3.1 결정 5).
3. 옮긴 문장과 장면 공통 출처는 모든 폭의 P에 그린다. 화면의 출처 줄은 경우별 출처만 둔다. 관점 전용 Main 단위(cli-entry · diff-hunk · capture)에도 같은 PC 배치를 적용하고, 문장은 바꾸지 않았다.
4. 보호: V07 CSS · 컴포넌트 기본 문구, 사전 학습 HTTP/REST, Side · 허브 · Lab, 공통 Presentation · GNB, `routeV08.ts`, `App.tsx`, 증거 자료, 다른 미션, B4-2 브랜치.
5. 미션 학습 추천은 예비과정, 본과정 순으로 표시하고 각 과정에서는 공식 미션 번호 오름차순으로 정렬한다. 새 미션에도 같은 정렬을 적용한다.

## 작업 환경 메모 (집 Windows PC)

- 작업 폴더: `C:\Users\user\b32-desktop-visual`(이 브랜치 worktree). 본 저장소 폴더 `C:\Users\user\codyssey-mission-tech-glossary`는 B4-2 브랜치에 있고 줄끝(CRLF)만 다른 미커밋 파일 21개가 있다. 건드리지 않는다.
- 구현 세션은 `-s workspace-write -a never --no-daemon`(같은 PATH 처리)으로 실행했다. 세 턴 모두 세션 설정에 Full Access가 없었다. vitest · vite · Playwright는 Claude가 sandbox 밖에서 실행했다.
- Codex는 Herdr 패널에서 `PATH`의 `WindowsApps`를 뺀 뒤 `-s read-only -a never --no-daemon`으로 실행했다. `-a on-request` 세션은 작업지시를 읽은 직후 스스로 Full Access 선택을 요청했다(거절, 변경 없음). 정비안 §5 권한 기록 참고.
