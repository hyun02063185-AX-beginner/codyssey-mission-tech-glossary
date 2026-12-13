# B4-1 v1.4 대표 장면 시안 (장면 5 · 7 · 9)

> **상태:** r2(Codex 2차 검토 반영). **Owner 승인 2026-12-13**(`d4624bc`, O1~O12 권고안 채택, `VISUAL_DESIGN_GATE = PASS`). **시안이며 구현 코드가 아니다**(가이드 §8-1). 승인 전에는 `src/**`를 바꾸지 않는다.
> **설계 문서:** [reports/b41-story-v14/design-plan.md](../../../../../reports/b41-story-v14/design-plan.md) — 13장면 계획 · 공통 CSS · 교차 검토 · Owner 결정 · 게이트

| 파일 | 장면 | 시각화 유형 | 그림 방식 |
| --- | --- | --- | --- |
| [scene-05.html](scene-05.html) | STEP 4 디렉터리 접근 권한 설정 | 관계도 + 결과 이름표 | SVG `viewBox` 폭 1280 |
| [scene-07.html](scene-07.html) | STEP 6 제공 Agent 실행과 시작 점검 | 단계 진행 + 실제 출력 (+ 보조 그림) | HTML 격자 |
| [scene-09.html](scene-09.html) | STEP 8 장애와 경고 판정 | 판단 흐름 + 판정 사다리 + 임계값 막대 | SVG `viewBox` 폭 1280 |

- `v14.css` 1부는 `src/missionUI/storyShell.css`의 값을 그대로 옮기고, 공통 셸에 없는 것(흐름 띠 · 주의 · 그림 HTML 역할 클래스)은 `[보완 후보 C1~C3]`로 표시했다. 2부는 B4-1 그림 전용이다. 색은 `--presentation-*` 토큰만 쓴다.
- `v14.js`는 공통 셸의 P · 인덱스 dock 판정(UI §11: P `W−440≥1280`, 인덱스 `left−288≥1280` · 레일 `left−56≥1280`, 서랍 하나)을 흉내 낸다.
- SVG 글자 단위는 **역할 px × 1.052 올림**(결과 28 · 핵심 라벨 23 · 코드 키 22 · 보조 18 · 최소 16)이다. 1280×720의 내용 폭 1217px에서도 역할 크기 이상으로 렌더된다.
- 화면에서 뺀 원고 문장(r4)은 P 맨 위 「화면에서 옮긴 문장 (원고 그대로)」에 글자 그대로 있다.

## 보는 방법

저장소 루트에서 `python -m http.server 4176` 실행 후 `http://127.0.0.1:4176/content/mission-stories/main-m07/visual-design/v14/scene-05.html`.

| 주소 인자 | 뜻 |
| --- | --- |
| `?theme=light` | Light (기본 Dark). 오른쪽 위 "강의 테마" 버튼으로도 전환 |
| `&p=1` · `&index=1` | 설명 (P) · 학습 인덱스 열기. P 키로도 열고 닫는다 |
| `&account=2` | 장면 5: `agent-test` 선택 |
| `&path=file` · `&step=N` | 장면 7: 파일 경로 · 단계(재생 규칙은 현재 구현과 같음) |
| `&cond=cpu-rounded` · `&agent=stopped` | 장면 9: 경고 조건 · Agent 상태 (`none` · `mem-equal` · `mem-over` · `cpu-rounded` · `ufw-off`) |

캡처 · 측정: [reports/b41-story-v14/mockup/](../../../../../reports/b41-story-v14/mockup/) — 1920×1080 · 1440×900 · 1280×720 × Dark · Light.
