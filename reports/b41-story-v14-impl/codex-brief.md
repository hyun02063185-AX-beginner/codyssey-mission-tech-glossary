# Codex 지시 2 — B4-1 미션 스토리 13장면 v1.4 구현

- **역할:** Codex GPT-6.2 Sol High = 구현 · 시험 작성. Claude Opus 5.5 Medium = 콘텐츠 배치(완료, CONTENT_GATE) · 독립 QA · 회귀 실행. 모델 변경 없음.
- **위치:** worktree `C:/Users/user/b41-v14-impl`, 브랜치 `feat/b41-story-v14`, 기준 `deca0e3`(PR #66 — 공통 셸 C1~C9 포함). 다른 worktree 접근 금지. `node_modules`는 junction(설치 · 삭제 금지). 작업 사본 LF 정규화 때문에 `git status`의 ` M`이 많다(`git diff` 0) — 무시.
- **권한:** workspace-write. 권한 상승 · Full Access 요청 금지. `git commit` · `push` 금지. vitest/vite가 샌드박스에서 `spawn EPERM`이면 재시도하지 말고 "Claude 실행 필요"로 적는다. `npx --no-install tsc -b`는 실행한다.
- **승인 근거(바꾸지 않는다):** 설계 [design-plan.md](../b41-story-v14/design-plan.md)(§2-2 공통 원칙 · §2-3 장면 계획 · §3 대표 시안 · §4 · §6 O1~O12), 대표 시안 `content/mission-stories/main-m07/visual-design/v14/`(scene-05 · 07 · 09 · v14.css · v14.js — **확대 적용의 기준 모양**), 콘텐츠 배치 [content-placement.md](content-placement.md) · [placement.json](placement.json)(CONTENT_GATE PASS — 장면 10 그림은 "그림 연결 요구" 문구 그대로), UI 기준 `docs/mission-guides/mission-ui-standard.md` §5 · §7 · §11 · §12.

## 1. 바꿀 수 있는 것 / 금지

| 허용 | 범위 |
| --- | --- |
| `src/b41Pilot/B41Story.tsx` · `SceneFrame.tsx`(셸 어댑터로 교체 또는 새 파일) · `Provenance.tsx` · `ScreenText.tsx` | 셸 opt-in, 주소 · 이력 · 개념지도 복귀 유지 |
| `src/b41Pilot/scenes/*.tsx` | 그림 재배치(viewBox 1280 · HTML 격자). 좁은 그림(328)은 그대로 재사용 |
| 새 파일 `src/b41Pilot/b41Story.css`(이름 자유) · `src/b41Pilot/placement.ts`(배치 데이터 + 문장 나누기) · 새 시험 | B4-1 전용 그림 · 조작 · 시뮬레이션 스타일 |
| `src/missionUI/useStoryDock.ts` · `StoryShell.tsx` | **O12에 필요한 최소 변경만:** 인덱스 고정 상태 저장소를 고르는 선택 옵션(예: `storage?: 'local' \| 'session'`, **기본 `local`**). 기본값에서 B3-2 동작 · 출력 무변경 |
| `playwright/b41-story.spec.ts` | 새 DOM에 맞게 갱신하되 기존 단언의 의미(13장면 · 주소 · 테마 · 조작 · 공개 빌드 · 개념지도 복귀)는 유지, v1.4 단언 추가 |

**금지:** `src/b41Pilot/pilot.css` · `usePlayback.ts` · `simulation.ts`(B4-2가 import) — 수정 금지. `screenCopy.ts` · `copy.ts`의 문장 · 출처 · 링크 수정 금지(B4-1 전용 표시 함수 추가가 꼭 필요하면 기존 export를 그대로 둔 채 새 파일로). `src/b42Story/**` · `src/b32Story/**` · 다른 미션 · `storyShell.css`의 공통 토큰(재선언 금지) · `docs/**` · `content/**` · 공개 라우트 추가/변경.

## 2. 화면 구조 (모든 장면 공통)

- `B41Story` 장면 화면을 `.mission-story-shell`(비레거시) + `StoryShell`로 그린다. 강의 루트 아래 B4-1 전용 클래스 접두사는 **`b41v-`**(시안과 같음). **새 화면 DOM에는 `pilot.css`가 꾸미는 클래스(`.b41-scene` · `.b41-stage` · `.b41-qa` · `.b41-seg` · `.b41-action` · `.b41-lecture` 등)를 쓰지 않는다** — B4-2가 `pilot.css`를 전역으로 불러오므로, B4-2를 먼저 본 뒤 B4-1로 와도 B4-1 화면이 같아야 한다. `B41Story.tsx`는 더 이상 `pilot.css`를 import하지 않아도 된다(인트로가 필요로 하면 그 부분만 새 CSS로).
- 순서(UI §5): 위 이동줄(학습 인덱스 · "B4-1 미션 스토리" · 장면 n / 13 · 강의 소개 링크 · 이전/다음 · 설명 (P)) → 흐름 띠 `story-flow`(A 환경 구축 · B 실행 · C 모니터링 개발 · D 자동화 · 전체 정리, 현재 `aria-current="step"`, 장면 번호 없음) → 눈썹 `STEP n · {intro.stepTypes[n]}`(장면 13 = "전체 정리") → 제목 h1 = `screenCopy[id].title` → **핵심 문장**(`story-lead`) → 시각화(조작 줄 포함) → **주의**(`story-caution`, 있을 때) → 출처 줄(`story-source`) → **다음 단계**(`story-next`, 장면 1~12) → 아래 이동.
- **문장 배치:** `placement.json`을 `src/b41Pilot/placement.ts`로 옮기고(데이터 그대로), r4 `RichCopy`를 **code · b 표시를 보존하며** 문장으로 나누는 함수를 만든다(마침표 `.` 또는 `?` 뒤 공백에서 나눔 — `0.0.0.0` · `22.04`처럼 뒤에 공백 없는 점은 나누지 않음). 핵심 · 주의 · 정리 열 머리 · P 옮긴 문장을 이 데이터로만 그린다.
  - **Vitest 필수:** 장면마다 (핵심 ∪ 주의 ∪ 정리 열 머리 ∪ P) 문장을 이으면 r4 `description`+`supplement` 전체와 같다(순서 · 글자), 각 문장 정확히 한 번, 핵심 1~2 · 주의 ≤ 1.
- **P(설명) 본문:** 맨 위 h3 「화면에서 옮긴 문장 (원고 그대로)」 → "설명" 묶음(d) · "보충" 묶음(s)을 원고 순서로 → h3 「출처와 근거 전문」 → `sceneEvidence[id].source` 전문 + 근거 링크 목록(기존 `copy.ts` 고정 리비전 링크, 새 창). P 제목 = `설명 — {title}`.
- **출처 줄:** UI §11 — 화면에는 현재 경우의 출처(장면 7 · 9처럼 경우마다 바뀌면 현재 경우, 아니면 장면 출처 한 줄) + "장면 공통 출처와 근거 전문은 설명 (P)"(셸이 주는 P 버튼 함수). 시안 scene-05/07/09의 출처 줄 모양.
- **학습 인덱스:** 묶음 A 1~5 · B 6~7 · C 8~10 · D 11~12 · 정리 13(제목은 `intro.partTitles`), 레일 항목 A/B/C/D/정리. 각 장면 링크 = 기존 주소. **고정 상태는 세션 동안만(O12) — `sessionStorage`, 키 예: `b41-story-learning-index`.** 기존 미션의 `localStorage` 동작은 그대로.
- **이동:** `?scene=1~13` 주소 · 브라우저 이력 · ← → 키 · 위/아래 이동 · 장면 이동 시 P 닫힘과 질문 초점(셸 기본, O8). 마지막 장면: `navigation.finalAction` = "강의 소개로 →"(기존 장면 13의 소개 복귀 주소, O10). 개념지도 복귀(`B41LearningReturn`) · 미션 소개 연결 유지.
- **인트로:** `MissionStoryOverview`에 `pcRecommendation` 켜기. 그 밖의 인트로 원고 · 동작 유지.
- **글자:** 뷰포트 비례 글자(`--b41-font: clamp(…vw…)`) · 무대 높이 제약 · `.sub` 숨김을 새 화면에서 쓰지 않는다. 장면 높이는 내용대로, 세로 스크롤.

## 3. 그림 규칙

- **SVG 관계 · 좌표 그림:** `viewBox` 폭 **1280**, 글자 단위 = 결과 28 · 핵심 라벨 23 · 코드 키 22 · 보조 18 · 증거 17 · 최소(출처 · 방법) 16(시안 v14.css `.u-*`). 내용 폭 1217px에서도 역할 px 이상. SVG에 `width: 100%; height: auto`, 높이 상한 없음.
- **HTML 격자:** 단계 진행 · 실제 출력 · 표 · 전 · 후 비교 · 시간축 칸은 HTML로 그리고 `story-role-result` · `-key` · `-code-key` · `-sub` · `-evidence` · `-meta`(공통 C3) · `story-output`(끝까지 읽는 출력) · `story-token`(긴 경로) · `story-code-block`(줄 위치가 뜻인 코드)을 쓴다.
- **좁은 화면:** 장면 프레임(내용 컨테이너) 폭 **1000px 미만에서만** 기존 좁은 그림(MobileDiagram, `viewBox 328`)으로 바꾼다 — 컨테이너 쿼리(`@container page (width < 1000px)`, 셸이 `.story-slide`에 `container: page / inline-size`를 준다). **1280×720(내용 1217)은 PC 그림.** 좁은 그림이 없는 장면은 PC 그림이 한 열로 쌓이며 가로 넘침 0.
- **색:** `--presentation-*` 의미색(app = 정상/성공, real = 경고, 거부 = 시안의 거부색)만. 결과 · 근거 표시(실측 · 시험 입력 · 회귀 기록 · 해석 · 개념도)는 현재 구현의 문구 그대로.
- **장면별 (design-plan §2-3 "그림 조정" 열 + content-placement의 "그림 연결 요구"):**

| 장면 | 방식 | 요구 |
| --- | --- | --- |
| 1 | SVG | 계층 구조도 1280 재배치, 점선 범례를 그림 안에, 장면 13과 같은 좌표계. 명령 전달 재생 · 상태 선택 · 기능 실행 유지 |
| 2 | SVG | 준비된 서버 → SSH 설정(20022 · root ✕ · 22 없음) → 접속 대기 |
| 3 | SVG(+HTML 조작) | 첫머리 "SSH 20022 ← STEP 1", 포트 목록 · 결과 이름표 23/28, 포트 × Agent 조건 유지 |
| 4 | SVG | 계정 3 · 그룹 2 열, 외부 접속 → 내부 계정 전환 표식, 폴더 열 "→ STEP 4" 가라앉힘 |
| 5 | SVG | **시안 scene-05 그대로**(계정 → 그룹 → 디렉터리, 결과 28, 상태 알림 문구) |
| 6 | SVG | 변수 키 22 단위, 설정 파일 → 변수 5 → 앞 단계 대상 연결선, STEP 2 · 3 · 4 표식 |
| 7 | HTML | **시안 scene-07 그대로**(관문 5 · 결과 띠 · 실행 화면 · 환경변수 · 보조 그림 4칸, 재생 규칙 = 현재 `usePlayback`) |
| 8 | HTML 흐름 띠 + SVG | 실행 순서(①~④ · 판정 · 기록) HTML, 판정 흐름 SVG 1280. READY 이후 Agent가 점검 대상 → 준비 → 네 점검 → 기록 → 최종 판정 |
| 9 | SVG | **시안 scene-09 그대로**(막대 · 경계 확대 · 사다리 · 연결 화살표 · 판정 범례) |
| 10 | SVG + HTML | monitor.sh 한 번 실행의 세 결과(콘솔 · 파일 · 종료 코드). **파일 한 줄 기록이 최종 판정보다 먼저**임을 그림 순서로(판정 · 경고 · 종료 코드는 파일에 없음). 로그 한 줄 해부는 `story-output` |
| 11 | HTML 시간축 | 분 단위 6칸을 1280 안에, "직전까지는 사람이 실행" 표식, 경우 5 · 기능 실행 유지 |
| 12 | HTML 전 · 후 비교 | 두 열 10행, 운영/격리 × 크기 조건 유지 |
| 13 | SVG + HTML | 장면 1과 같은 좌표, 네 항목(정리 열 머리 = d5 문장) · 장면 복귀 링크, 칸 오른쪽 작업 유형 |

- 1280 안에 핵심 라벨과 관계를 살릴 수 없는 장면이 있으면 **멈추고 RESULT에 보고**한다(가변 무대 예외는 Owner 승인 사항 — 임의로 쓰지 않는다, O5).
- 시뮬레이션 · 조작 · 상태 알림(`role="status"`) · 키보드 · `prefers-reduced-motion` 동작은 현재 구현과 같게. 조작 UI 네 종류(상태 선택 세그먼트 · 채운 실행 버튼 · 테두리 이동 · 비조작 결과 표시) 구분.

## 4. 시험 (작성은 Codex, 실행은 Claude)

- Vitest: 배치 데이터 시험(§2), 기존 `simulation.test.ts` 유지, `useStoryDock` 저장소 옵션(기본 local 무변경 · session).
- Playwright `b41-story.spec.ts` 갱신 + v1.4 단언: 1920 · 1440 · 1280 × Dark · Light에서 13장면 최소 글자 15px · 역할 px(SVG는 `fontSize × getScreenCTM()` 세로 배율) · 가로 넘침 0 · 그림 시작이 첫 화면, P · 인덱스 · 동시 열림 모드, 장면 이동 P 닫힘 · h1 초점, 마지막 장면 끝 링크, 인덱스 고정 sessionStorage(새 탭 · 새로 고침), **출처 P 버튼 44×44 실제 누름 영역(이웃 링크 · 줄바꿈 상태에서 `elementFromPoint`)**, 1000×720 · 390 · 360 최소 동작(좁은 그림 전환 = 내용 < 1000), **B4-2 → B4-1 지연 로딩 순서에서 B4-1 화면 동일**.
- 포트 4180~4279 사용 금지(이 PC 예약).

## 5. 출력

`RESULT_BEGIN` … `RESULT_END`(한국어): 바꾼 파일, 장면별 그림 방식과 남은 문제, 공통 파일 변경 여부와 기본값 무변경 근거, 실행한 명령 · 결과, Claude가 실행할 시험 목록. 그리고 turn을 끝낸다. 작업이 길면 장면 1~13을 끝까지 마친 뒤 한 번에 보고한다.
