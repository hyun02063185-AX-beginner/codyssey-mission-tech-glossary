# B4-1 S3 — 10장면 미션 스토리 구현 지시서 v0.1 (Codex용)

> **상태:** v0.1 — S3 착수(2026-12-02). `CONTENT_GATE = PASS`(원고 r2.1). 화면 문구는 **원고 r2.1이 기준**이며 시안 HTML과 다르면 원고를 따른다(장면 7 콘솔 스크롤백·영구 저장 구분, 장면 8 cron 기록 범위).
> **작성:** Claude Code · 2026-12-02 (S2-P4)
> **기준 리비전:** 시각 설계 승인 `42fa1306854595977d682d3095b00af97b314988`(`VISUAL_DESIGN_GATE = PASS`) + S2-P4 커밋(원고 r2, 라벨 2곳 수정). 착수 전 `CONTENT_GATE`(원고 r2 GPT 검토·Owner 승인) 확인.
> **입력 문서:** [시안 README](visual-design/s2-p3/README.md)(10장면 PNG·HTML, **B4-1 전용 설계 규칙**) · [원고 r2](story-s1-v0.1.md) · [UI 기준 v1.3](../../../docs/mission-guides/mission-ui-standard.md#신규-story-강의-화면-v13) · [공통 제작 가이드](../../../docs/mission-guides/mission-story-production-guide.md) §4·§5·§8 · [상태 문서](../../../docs/mission-guides/b4-1-status.md)

## 0. 한 줄 목표

승인된 HTML/SVG 시안 10개를 **배치·정보 위계·문구 그대로** 실제 React 장면으로 옮기고, 장면 2·3·4·5·6·7·8·9·10의 상태 전환·시뮬레이션·재생을 동작하게 만든다. 비공개 개발 미리보기(`b41-p1`)에서만 보인다.

## 1. 범위

| 포함 | 제외 (Owner Gate 또는 별도 작업) |
| --- | --- |
| 장면 1~10 전부(장면 7·10 신규), 강의 인트로(`MissionStoryOverview`) | 공개 라우트·미션 자료 카드 등록, `missionLearning` 데이터 변경 |
| `src/b41Pilot/` 재구성(이름 유지 가능), 단위 테스트, `playwright/b41-pilot.spec.ts` 갱신 | 다른 미션 Story·개념지도·학습가이드·용어·canonical·Atlas 데이터 |
| Dark 기본·Light 선택, PC 4 + 모바일 2 뷰포트 반응형 | 공통 컴포넌트(`missionUI/*`)의 동작 변경 — 필요하면 사전 검토에서 제안만 |
| 접근성(키보드·화면 낭독), 모션 감소 | B4-1 원본 학습자료·근거 저장소 수정 |
| 기본 빌드에 파일럿 흔적 0 유지 | main 병합·배포, Codex의 commit·push·stash |

## 2. 금지와 원칙

- **값을 지어내지 않는다.** 화면 값은 원고 r2 근거표의 값만 쓴다. 근거 없는 조합은 `해석`, 장면 8의 18:32 값은 자리 표시(`PID:<Agent PID>`, `CPU:…%`).
- **실측·시험 입력·회귀 기록·시뮬레이션·해석·설정 라벨을 값마다 유지한다.** 시뮬레이션 결과를 실측처럼 보이게 하지 않는다.
- **시안을 다시 디자인하지 않는다.** 좌표·크기·색 역할은 시안 HTML과 README의 B4-1 전용 설계 규칙을 따른다. 바꿔야 하면 사전 검토에서 이유와 캡처로 제안한다.
- 그림 안에 색 값을 직접 쓰지 않는다 — `--presentation-*` 토큰과 B4-1 전용 면 명도 값만(Dark·Light 모두 정의).

## 3. 재사용 계획

| 현재 (`8cad587` 파일럿 기준) | S3에서 |
| --- | --- |
| `B41Pilot.tsx` — `PresentationSurface`·`LearningFocusNav`·`PresentationThemeSelector`·`MissionStoryOverview` 조립, `?scene=` | **유지.** 장면 7·10을 활성화하고 인트로의 "원고만" 표시 제거. 위치·이동 줄은 시안의 `locbar`(막 3개 + `장면 N / 10 · 이름` + ← 이전 / 다음 →)로 바꾼다 |
| `simulation.ts` — `advancePlayback`·`folderAccess`·`bootStatus`·`monitorExit`·`connectionResult`·`warningResult`·`cronResult`·`rotationResult` | **유지·확장.** 아래 §4 표의 변경만. 기존 29개 단위 테스트 유지 |
| `copy.ts` — 장면 문장·근거 링크 | **원고 r2로 갱신.** 장면 9 격리 시험 근거를 task22 → `docs/b4-1-log-rotation.md` 작업 21로, 장면 6 기준값을 S7-B → S6-A·S6-B로 |
| `Provenance.tsx` — 값 라벨·출처 줄 | **유지.** 시안의 근거 줄(`source`) 한 줄 + 근거 접힘 |
| `SceneVisuals.tsx` | **장면별 파일로 다시 작성**(`scenes/Scene01.tsx`…`Scene10.tsx` 권장). 시안 HTML의 SVG를 JSX로 옮기고 상태는 `simulation.ts`에서 계산 |
| `YouAreHere.tsx` | 장면 1·10 구조도로 흡수. 별도 위치 상자는 쓰지 않는다 |
| `pilot.css` | 시안 `mockup.css`의 구조(다섯 영역·`seg`·`action`·`nav`·결과 이름표·`quiet`/`aside`/`n-sel`/`e-sel`·`.sub` 숨김 규칙)를 `--presentation-*` 기반으로 이식 |
| `playwright/b41-pilot.spec.ts` | **갱신**(§7) |
| `vite --mode b41-p1` · 포트 4180 · `/#/__preview/b41-p1` | **유지** |

## 4. 장면별 명세

공통: 장면 화면 = `GNB → 위치·이동 줄 → 질문(h1)·핵심 설명 → 시각화 무대(조작 줄 + SVG) → 근거 줄`. 질문·설명 문장은 원고 r2 `화면 문장` 첫 문단(시안 `.qa`)과 같다. 상태 선택은 `role="group"` + `aria-pressed` 세그먼트, 기능 실행은 버튼, 결과는 비대화형 이름표.

| 장면 · 시안 | 상태(조작) | 계산 | 값 라벨 | 단위 테스트 (행 = 테스트) |
| --- | --- | --- | --- | --- |
| 1 서버의 위치 · `scene-01.html` | 보기 [전체·A·B·C] · ▶ 명령 전달 보기(3단계: Mac 입력 → Ubuntu 실행 → 결과 복귀, 한 단계·초기화) | 구역 강조만 | Ubuntu 24.04.5 = 실측 S1, 구역 = 스토리 구성 | 보기 4가지 강조 구역 · 재생 3단계 끝 상태 |
| 2 들어오는 길 · `scene-02.html` | 포트 [20022·15034·15035·22] · Agent [실행 중·중지](15034에서만 활성, 이유 문구) | `connectionResult` 그대로 + `reach`(지나간 구간 수: 막힘 1·LISTEN 없음 2·연결 3·SSH 배너 4) 추가 | 20022 실측 S1·S2 / 15034 회귀 기록 / 15035·22 실측 S2 + 차단 판단 해석. 관문 ② "그 외 포트" = "보지 않음" | 5조합(20022, 15034×2, 15035, 22) × (UFW·LISTEN·TCP·배너·reach·라벨). 로그인 성공을 표시하는 상태 없음 |
| 3 열 수 있는 폴더 · `scene-03.html` | 계정 [admin·dev·test] | `folderAccess` 그대로 | 소속 실측 S3-A · 소유 그룹 실측 S3-B1 · 결과 회귀 기록(RW matrix) | 기존 유지 + 비선택 계정이 `quiet`(투명도 아님) |
| 4 출발 점검 · `scene-04.html` | 키 경로 [폴더·파일] · ▶ 재생·한 단계·초기화 | `bootStatus`·`bootLastStep` 그대로, 재생은 `advancePlayback` | 폴더 실측 S5-A·S5-B, 파일 회귀 기록(시도 1), 환경변수 설정 S4. 실행 화면은 S5-A 원문 줄 | 폴더 0~5단계, 파일 0~2단계 상태 · 파일 경로에서 READY·LISTEN 상태 없음("LISTEN에 도달 못 함") |
| 5 살아 있다는 판정 · `scene-05.html` | Agent [실행 중·종료 후] | `monitorExit` + 집계 객체 `{fail, pending, error}`와 사다리 단계(`v1`·`v2`·`v3`) 추가 | 실측 S6-A·S6-B, 판정 순서 설정(`verdict()`) | 두 상태 × 집계·사다리·결과 · `verdict` 규칙 표(FAIL·PENDING→1, ERROR→2, 그 외 0)와 WARNING·UNKNOWN 무영향 |
| 6 경고와 장애 · `scene-06.html` | 경고 조건 [기준 이내·MEM 10.0·MEM 11.0·CPU 20.04·UFW 꺼짐] · Agent [실행 중·종료 후] | `warningResult` 유지, 기준 이내 값을 Agent 상태별 S6-A(4.2·4.0·0.2)/S6-B(0.0·3.3·0.2)로 바꾸고 `basis`(실측·회귀 기록·해석) 반환 추가 | 기준 이내 실측 S6-A/S6-B · MEM 시험 입력 S7-C · CPU S7-D · UFW 꺼짐+실행 중 회귀 기록 · 나머지 조합 해석 | 10조합 × (항목 판정·exit·basis) · 같으면 OK(10.0) · 반올림 전 비교(20.04) |
| 7 기록 한 줄 · `scene-07.html` (신규) | Agent [실행 중·종료 후] | 데이터만(S6-A·S6-B 콘솔 4줄·로그 한 줄·`MONITOR_EXIT`) | 실측 S6-A·S6-B(임시 로그), 운영 형식 실측 S8, 줄 없음 예외 설정 | 두 상태의 로그 줄 칸 분해(시각·PID·자원) · `PID:N/A` 상태 · 칸 묶음 괄호는 글자 폭을 재서 그림(SVG `getBBox`/측정 훅) |
| 8 매분 실행 · `scene-08.html` | 이번 분의 경우 [정상·Agent 꺼짐·기록 전 멈춤·기록 실패·cron 미실행] · ▶ 1분씩 재생·한 단계·초기화 | `cronResult` 그대로, 재생은 `advancePlayback`(0~7: 18:26~18:31 실측 6칸 → 18:32) | 18:26~18:31 로그 6줄 실측 S9, 각 분의 흐름 해석, 18:32 시뮬레이션, 경우별 근거는 원고 r2 표 | 5경우 × (cron·exit·+줄·근거) · 재생 단계별 보이는 칸 수 · 18:32 값이 자리 표시인지 |
| 9 기록 정리 · `scene-09.html` | 어디서 [운영 b4-lab·격리 시험] · 크기 [9 MiB 미만·이상](격리에서만 활성) | `rotationResult`(경계 `>= 9 MiB`) 그대로 | 운영 실측 S8·S10-A·S10-B / 격리 회귀 기록(작업 21) · 격리에서는 타이머 시간축을 가라앉히고 "타이머가 아닌 직접 실행" | 9,437,183 B 순환 없음 · 9,437,184 B 순환 · 전·후 10칸 대응(.n → .n+1, 이전 .9 삭제) · 운영에서 전·후 비교 없음 |
| 10 전체 복귀 · `scene-10.html` (신규) | 함께 볼 곳 [전체·①·②·③·④] · 정리 열 "← 장면 N" 링크 | 강조 매핑 표(시안 `map`) | 새 사실 없음 | 4항목 × 강조 노드·관계선 · 링크 목적지(2·3 / 4 / 5·6·7 / 8·9) |

장면 7·10이 생기므로 인트로 목차의 "원고만 — 파일럿 범위 밖" 표시를 없앤다. 공통 `MissionStoryOverview`의 준비 중 표시 기능 자체는 건드리지 않는다.

## 5. 화면 크기·테마·모바일

- **PC 4뷰포트**(1920×1080·1440×900·1280×720·1000×720): 시안과 같은 배치. 필수 라벨 14px 이상, 가로 넘침 0, 질문·설명·시각화 시작이 첫 화면에 보일 것.
- **모바일 2뷰포트**(390×844·360×800): 시안 없음. **사전 검토에서 장면별 모바일 배치안**(그대로 축소 / 세로 배치 SVG / 단계 나눔 중 하나와 이유)을 표로 제출하고 Claude 확인 후 구현한다. 가로 넘침 0, 조작 44px, 필수 라벨이 읽혀야 한다(UI v1.3 §7). 보조 설명(`.sub`)은 숨긴다.
- **Dark·Light:** `PresentationSurface` 기본 Dark, 학습자료 메뉴에서 Light. 두 모드 좌표 동일. 대비 4.5:1(글자)·3:1(경계) 측정.
- **모션:** 재생은 `prefers-reduced-motion`에서 자동 진행·전환 애니메이션 없이 한 단계 이동으로. 재생 중 다른 조건을 고르면 초기화.
- **접근성:** 그림마다 `role="img"` + 한 문장 설명(시안 `aria-label`), 결과 문장(장면 2 결과 줄, 장면 5·6 최종 판정, 장면 8 이번 분 결과)은 `aria-live="polite"` 영역에도 쓴다. 키보드로 모든 상태에 도달.

## 6. 회귀 방지

- 보호 경로 무변경: 다른 미션 `src/*`, `data/`, `public/`, 공개 라우트, `missionUI/*`(제안만), 원본 학습자료.
- 기본 빌드(`vite build`) 결과에 파일럿 흔적 0(`b41`·`__preview` 문자열 검사).
- 기존 Story Playwright 회귀: S2-P2 기준 5종 96건 중 54 통과·42 실패(main 동등 소스에서도 같은 42건 — 기존 실패). **같은 집합이면 회귀 없음**, 실패 집합이 바뀌면 보고.
- `reports/` 캡처가 회귀 실행으로 바뀌면 되돌린다.

## 7. 검증 (구현 담당 = Codex, 검수 = Claude·Owner)

| # | 항목 | 담당 | 통과 기준 |
| --- | --- | --- | --- |
| 1 | `tsc -b`, Vitest(파일럿 + `missionUI`) | Codex | 0 실패. §4 표의 행이 모두 테스트로 존재 |
| 2 | `vite build` + 흔적 검사 | Codex | 성공, 흔적 0 |
| 3 | Playwright `b41-pilot.spec.ts` | Codex 작성, **Claude 실행**(Codex 샌드박스는 포트를 못 엶) | 10장면 × 6뷰포트 × Dark·Light: 가로 넘침 0, 필수 라벨 PC 14px 이상, 조작 44px, 카드 중첩 0, 장면 이름 1회, 모든 값에 라벨, 키보드, 모션 감소 |
| 4 | 시안 대비 캡처 | Claude | 같은 장면·뷰포트의 시안 PNG와 나란히 비교(가이드 §5 #13) |
| 5 | 교육 UX·L1~L6 | Claude(구현 이외 검토자) | 장면별 L1~L6 PASS 기록 |
| 6 | 실제 화면 | Owner | `VISUAL_QA_GATE` 최종 |

미실행·실패 테스트는 PASS로 적지 않는다. 빌드·테스트 통과를 `VISUAL_QA_GATE = PASS`로 간주하지 않는다.

## 8. 진행 절차 (L3 · Herdr)

1. **사전 검토 1회 (Codex, 읽기 전용):** 이 지시서 × 시안 × 원고 r2 × 파일럿 코드 대조 → 구현 위험, 모바일 배치안(§5), `simulation.ts` 변경 목록, 공통 컴포넌트 변경 필요 여부를 보고. 코드 수정 없음.
2. Claude가 사전 검토를 확인하고 지시를 확정.
3. **구현 (Codex, `workspace-write`):** 장면 단위로 나눠 진행(1·2·3 → 4·5·6 → 7·8 → 9·10 권장). 장면 묶음마다 tsc·Vitest.
4. Claude가 Playwright·캡처·교육 UX 검토 → 지적 → Codex 수정 → 지적 영역만 재확인.
5. Claude 로컬 커밋 → Owner push·실제 화면 검수.

## 9. 완료 보고 형식

```txt
BASE / BRANCH / HEAD
SCENES: 1~10 구현 상태
SIMULATION_TESTS: n개 (새로 추가 n)
BUILD / TRACE_CHECK
PLAYWRIGHT: 10장면 × 6뷰포트 × 2테마 결과 (실행자 표시)
REGRESSION: 기존 Story 실패 집합 비교
VISUAL_COMPARE: 시안 대비 차이 목록
UX_REVIEW: L1~L6 장면별
UNVERIFIED / OWNER_ITEMS
GATE: READY_FOR_B41_VISUAL_QA_OWNER_REVIEW  (VISUAL_QA_GATE 완료 선언 안 함)
```

## 10. 열린 항목 (Owner)

- 공개 라우트·미션 자료 카드 등록 시점(Owner Gate) — S3는 비공개 미리보기까지.
- 모바일 배치안 승인(사전 검토 결과로).
- 공통 장면 틀을 `missionUI` 공통 컴포넌트로 올릴지(UI v1.3 §10) — S3에서는 B4-1 안에서만 구현.
