# B4-2 미션 스토리 v1.4 대표 시안 (4화면)

**시안이며 구현 코드가 아니다.** 설계 문서: [reports/b42-story-v14/design-plan.md](../../../../../reports/b42-story-v14/design-plan.md) §3.

| 파일 | 화면 | 다루는 것 |
| --- | --- | --- |
| `screen-4-4.html` | 4-4 MEMORY_LIMIT 변경 전후 | 메모리 그래프 · SIM-1 실측 재생 · 상태 선택(비활성 선택지 + 이유) · 기능 실행 |
| `screen-5-2.html` | 5-2 앱이 기록한 부하와 운영체제가 잰 CPU | CPU 분석 · 같은 시간축 두 지표 · 위반선 · MC4 PARTIAL 판정 띠 |
| `screen-6-2.html` | 6-2 순환 대기 | 데드락 관계도 · SIM-3 실측 로그 재생 · 같은 순서 개념도(점선 영역) |
| `screen-SQ-2.html` | SQ-2 FCFS · Round-Robin · Priority 비교 | Side Quest 복잡 시각화 · 개념 모델과 실측 로그 분리 |
| `shell.css` | — | 1부: B4-1 승인 시안의 공통 셸 값(= `storyShell.css`) 그대로 · 2부: B4-2 그림 |
| `shell.js` | — | 화면 설정(`window.SCREEN`)으로 셸 화면 생성 + dock 판정 흉내(B4-1 시안 `v14.js`와 같음) |
| `b42-data.js` | — | `src/b42Story/evidenceData.ts` 값 그대로 복사(반올림 · 보간 없음) |

## 보기

```sh
# 저장소 루트에서
python3 -m http.server 4176 --bind 127.0.0.1
# http://127.0.0.1:4176/content/mission-stories/main-m08/visual-design/v14/screen-4-4.html
```

주소 인자: `?theme=light` · `&p=1`(설명 P) · `&index=1`(학습 인덱스). 처음 상태는 제품과 같다(4-4 선택 없음 · 6-2 0/4 · SQ-2 FCFS 0/15). 완료 상태: 4-4 `limit=256&done=128,200` · 6-2 `step=4` · SQ-2 `method=Round-Robin&step=15`. `P` 키로 설명 열기.

## 시안에서 줄인 것 (구현에서는 원본 그대로)

- P의 상세 설명 · 로그 원문 · 발표자 노트 일부를 "…"로 줄였다. 「화면에서 옮긴 문장」은 원문 전체다.
- 근거 링크는 제품 `Reference()`와 같은 규칙의 `Codyssey_B4-2@6659f45` 고정 링크 · 행 범위다. 화면 이동 · 인덱스 · 용어사전 링크는 `#`.
- SVG 좌표는 B4-1 승인 방식(`viewBox` 1280 + 역할 px × 1.052)으로 그렸다. 구현은 B4-2 측정형 SVG(배율 1, 역할 px 직접 — 설계 O2).
- 좁은 그림(내용 폭 1000px 미만)은 넣지 않았다(설계 O9).
