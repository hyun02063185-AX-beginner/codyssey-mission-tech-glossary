# RESUME — B3-2 PC 학습 화면 개선 (PR #63 `content/b32-desktop-visual-r1`)

> 새 채팅 · 다른 PC에서 이어받을 때 이 파일 → PR #63 본문 → 아래 산출물 순서로 읽는다. 기준 origin/main `2617963`.

## 현재 단계 (2026-12-12)

| 단계 | 상태 | 근거 |
| --- | --- | --- |
| START | 기존 B3-2 v0.8 승인 경로 재사용(유지보수 L2) | PR #63 본문 |
| STORY | 변경 없음 (장면 · 순서 · 학습 목표 유지) | PR #63 본문 |
| VISUAL_DESIGN_GATE | **PASS** — Owner가 r3.1 디자인 규격과 권고 시안(Intro A안 U자 포함)을 승인, 2026-12-12 | Claude artifact 「B3-2 PC 학습 화면 — Claude·Codex 교차 검토와 최종 시안」(r3.1) |
| 화면 문장 정비 | **r1.1 완료** — Claude 정비 → Codex 검토 조건부 수용(누락 없음) → 반영 | [screen-v0.8-desktop-r1.md](../../content/mission-stories/main-m06/screen-v0.8-desktop-r1.md) · [codex-text-review-r1.md](codex-text-review-r1.md) |
| 시범 구현 (Main 13장면) | 미착수 | 정비안 §4 |
| VISUAL_QA_GATE | 미착수 (구현 담당 외 실제 화면 1920×1080 · 1440×900 · 1280×720 전수) | 공통 제작 가이드 §8 |

## 시범 구현 착수 전 확인할 것

1. **O4 변경 승인 기록:** 장면 8 · 9 그림(V07 `Temperature` · `MaxTokens`)은 O4 “코드 변경 없이 재사용”이었다. 라벨 정비는 V08 전용 prop을 더하는 일이므로 Owner 결정을 기록한다(정비안 §4-5, T3).
2. 새 원고 필드 `**화면에서 옮긴 문장**` 등록(r3.1 결정 5 해당, 정비안 §4-1 · 2).
3. 옮긴 문장은 PC만이 아니라 모든 폭의 P에 그린다(정비안 §4-3).
4. 보호: V07 CSS · 컴포넌트 기본 문구, 사전 학습 HTTP/REST, Side · 허브 · Lab, 공통 Presentation · GNB, `routeV08.ts`, `App.tsx`, 증거 자료, 다른 미션, B4-2 브랜치.

## 작업 환경 메모 (집 Windows PC)

- 작업 폴더: `C:\Users\user\b32-desktop-visual`(이 브랜치 worktree). 본 저장소 폴더 `C:\Users\user\codyssey-mission-tech-glossary`는 B4-2 브랜치에 있고 줄끝(CRLF)만 다른 미커밋 파일 21개가 있다. 건드리지 않는다.
- Codex는 Herdr 패널에서 `PATH`의 `WindowsApps`를 뺀 뒤 `-s read-only -a never --no-daemon`으로 실행했다. `-a on-request` 세션은 작업지시를 읽은 직후 스스로 Full Access 선택을 요청했다(거절, 변경 없음). 정비안 §5 권한 기록 참고.
