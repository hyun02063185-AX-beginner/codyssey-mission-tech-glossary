# B4-2 최종 콘텐츠 정비 검토 기록 (2026-12-28)

- 구현: Codex CLI 0.180.0 `gpt-6.2-sol` medium(`workspace-write` · `on-request`). 지시서 `brief-final.md`
- 원고 · 지시서 · 브라우저 검사: Claude Opus 5.6. 구현 뒤의 작은 수정(5-2 · 7-2 · 11-5의 좁힌 여백 되돌림, 단위 표의 겹친 제목 삭제, 아래 검토 지적 반영)은 직접 했다
- 독립 검토: 별도 pane의 Claude Opus 5.6 medium, 읽기 전용(지시서 `brief-review-final.md`). 검사 명령은 실행하지 않고 화면 캡처 · 원고 · 코드 · 근거를 대조했다

## 독립 검토 판정

| 기준 | 판정 |
| --- | --- |
| 1 입문자 이해 | PASS |
| 2 이야기 완결 | PASS |
| 3 앞뒤 인과 | PASS |
| 4 두 기록 비교 · 공식 요구 · 커널 | PASS |
| 5 Heap · RSS · 단위 | PASS |
| 6 CPU 모의 부하 | PASS |
| 7 핵심이 설명 창에 숨지 않음 | PASS |
| 8 디자인 · 실측 · 시연 링크 | PASS |
| 9 문체 일관 | FAIL → 고침. 검토자가 다시 보지는 않았고, 넓힌 문체 검사로 확인했다 |

## 지적과 처리

| 지적 | 처리 |
| --- | --- |
| (필수) SQ-1 · SQ-2 그림의 화면 낭독 문장이 존댓말 | 평서체로 고침. 놓쳤던 문체 검사도 "~니다" 전체를 잡도록 넓힘 |
| 11-4가 CPU의 보호 종료를 앞 화면보다 강하게 말함 | 메모리는 판단, CPU는 추론으로 나누어 씀 |
| 11-5 발견에 futex_wait를 확인한 대상이 없음 | "두 스레드에서"를 더함 |
| 3에서 "스레드"가 설명 없이 나옴 | "작업을 나누어 맡은 스레드들"로 풀어 씀 |
| SQ-1 · SQ-2의 점선 설명이 그림과 다름 | "같은 차례 안의 실행 구간"으로 고침 |
| 근거 문서 경로 오류 | `docs/mission/evidence.md`로 고침 |
| 7-2 제목의 조사 | 그대로 둠. Owner 작업지시서가 정한 제목이다 |
| 256 MB 실행의 종료가 6-2는 32.709초, 12는 32.710초 | 그대로 둠. 앞은 실행 시간(`duration_ms`), 뒤는 종료 시각 기록이며 둘 다 원본 값이다 |

## 지적 반영 뒤 검사

| 검사 | 결과 |
| --- | --- |
| `check-integrated.mjs figures`: 시안과 본편 그림 비교 | PASS. 의도한 라벨 변경(6-2 · 11-5)은 허용 목록에 둠. 11-5 오른쪽 그래프는 문장이 한 줄 늘어 낮아졌으므로 세로 위치와 높이를 빼고 비교함 |
| `check-integrated.mjs matrix`: PC 3해상도 × Dark · Light, 모든 단계, 먼저 알기 펼침, SQ | PASS |
| `check-integrated.mjs behaviour`: 재생 · 단계 · 설명 창 | PASS |
| Playwright `b42-story.spec.ts` | 33개 PASS |
| Vitest `b42Story` · `b61Story` · `missionUI` | 11개 파일 167개 PASS |
| TypeScript · `vite build` | PASS |

전체 Vitest는 이번에 다시 돌리지 않았다. 이전부터 실패하던 용어사전 검사 5개는 `RESUME.md`에 적혀 있다.
