# B4-2 본편 통합 검토 기록 (2026-12-28)

- 구현: Codex CLI 0.180.0 `gpt-6.2-sol` medium(Herdr pane, `workspace-write` · `on-request`). 지시서 `brief-integration.md` · `fix-integration.md` · `fix-integration-2.md`
- 원고 · 지시서 · 브라우저 검사: Claude Opus 5.6. 검사 코드의 대기 방식 한 곳과 11의 줄 간격 한 줄은 직접 고쳤다
- 독립 검토: 별도 pane의 Claude Opus 5.6 medium, 읽기 전용(지시서 `brief-review-integration.md`)

## 독립 검토 판정

| 기준 | 판정 |
| --- | --- |
| 1 Agent의 목적 | PASS |
| 2 미션 요구와 발견의 구분 | PASS |
| 3 CPU 핵심이 바로 보임 | PASS |
| 4 사실과 추론 | PASS |
| 5 Agent · Linux · Watch · Wrapper | PASS |
| 6 혼자 학습 | PASS |
| 7 승인된 그림과 실측 | PASS |
| 8 12페이지 연결 | PASS |
| 9 동료평가 문서 연계 | PASS |

검토자는 코드 · 원고 · 캡처를 읽었고 브라우저는 실행하지 않았다. 4페이지 캡처와 r2 원고는 보지 않았다.

## 지적과 처리

| 지적 | 처리 |
| --- | --- |
| 9~11 마지막 단계에서 "단계 자동 넘김"을 누르면 1단계에서 멈춤 | 재현 확인 후 고침, 검사 추가 |
| 6-1 · 12 표의 자체 종료가 단정형 | "판단한다"로 고침 |
| 12 "OS가 잰 CPU는 오르지 않음"(실제 최대 4.01%) | "급상승하지 않음" |
| 4 다음 단계가 "왜 증가하는지"를 약속함 | "어떻게 증가하는지" |
| 3 주의가 추정까지 관찰로 읽힘 | "관찰한 결과와 그에 따른 추론 · 해석" |
| 12 "래퍼" 표기 | Wrapper로 통일 |
| 11 그림의 접근성 제목, 재생 중 동작 줄이기 | 고침 |
| 9의 1 · 2단계 오른쪽 칸 제목 "사건 순서"가 내용과 다름 | 승인된 시안의 문장이라 그대로 둠. Owner 확인 항목 |

## 브라우저 검사

최종 코드 기준이며 Google Chrome으로 실행했다.

| 검사 | 결과 |
| --- | --- |
| 시안과 본편의 그림 비교(27단계 + 개념도 3개, 좌표 · 크기 · 글자 · 색) | PASS. 글꼴 때문에 생기는 0.5px 반올림만 허용 |
| 1920×1080 · 1440×900 · 1280×720 × Dark · Light(글자 15px 이상, 겹침, 잘림, 대비, 원고 누락, 그림 위치 고정) | PASS |
| 재생 · 일시정지 · 끝에서 정지 · 단계 주소 · 동작 줄이기 · 좁은 화면 · 설명 패널 | PASS |
| `playwright/b42-story.spec.ts` | 31개 통과 |
| `npx vitest run src/b42Story src/b61Story src/missionUI` | 162개 통과 |
| 타입 검사 · `vite build`(임시 폴더) | 통과 |
| 전체 `npx vitest run` | `scripts/glossary_visual_contract.test.mjs` 5개 실패. 작업 전 커밋에서도 같은 5개가 실패. `conceptMapAdapter` 1개는 동시 실행 때 시간 초과였고 따로 실행하면 통과 |

눈으로 확인한 화면: 1 · 2 · 3 · 4 · 6-1 · 7-2 · 8-1 · 8-2 · 9-1 · 10-7 · 11-3 · 11-5 · 11 개념도 · 12와 7의 설명 패널. 대표 캡처는 `shots/integrated/`에 있다.
