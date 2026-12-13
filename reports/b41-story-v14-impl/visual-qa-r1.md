# B4-1 미션 스토리 13장면 v1.4 — 독립 QA 보고 (VISUAL_QA_GATE)

- **작업:** B4-1 미션 스토리 전체 13장면 디자인 개선. 브랜치 `feat/b41-story-v14`, 기준 `deca0e3`(PR #66), worktree `C:/Users/user/b41-v14-impl`.
- **승인 근거:** 설계 `d4624bc` · [design-plan](../b41-story-v14/design-plan.md) · O1~O12 · 대표 시안 `content/mission-stories/main-m07/visual-design/v14/` · `VISUAL_DESIGN_GATE = PASS`.
- **역할:**
  - Claude Opus 5.5 Medium — 콘텐츠 배치(CONTENT_GATE) · 독립 QA · 회귀 실행.
  - Codex GPT-6.2 Sol High — 구현 · 시험 작성(Herdr, `workspace-write` · `approval never`).
  - 모델 변경 없음.
- **판정:**
  - **CONTENT_GATE = PASS**
  - **VISUAL_QA_GATE = PASS(Claude 독립 QA)** — Owner 화면 승인 대기
  - **신규 회귀 실패 0**

## 1. 진행

| 단계 | 내용 |
| --- | --- |
| START_GATE | `origin/main` = `deca0e3` 확인, 운영 표준 v1.4 · 제작 가이드 v1.2 · UI 기준 v1.4 · AGENTS.md 확인, 별도 브랜치 · worktree, B4-2 worktree(`codyssey-mission-tech-glossary`, `content/b42-story-s0-plan`) 무접촉 → PASS |
| 콘텐츠 배치 | [content-placement.md](content-placement.md) — 원고 r4의 124문장 + 다음 단계 12개를 화면 핵심 · 주의 · 정리 열 머리(28) / P(96)로 배정, 문장 수정 0. Codex 독립 대조 1차 수정 2건(장면 8 굵은 표시 · 장면 10 그림 연결 문구) → 재대조 PASS |
| 구현 | [codex-brief.md](codex-brief.md) — 공통 StoryShell(비레거시) · 1328/1280 · SVG 1280/HTML 격자 · 세로 스크롤 · P · 인덱스(sessionStorage, O12) · 마지막 장면 "강의 소개로 →" · 내용 1000 미만에서만 좁은 그림 |
| 검수 r1 | [review-r1-to-codex.md](review-r1-to-codex.md) — 필수 3 · 권장 3, 모두 반영(§3) |
| 시험 보정 | 1920 패널 상태 시험의 시작 상태 · 캡처 방식(§3-2) |

## 2. 화면 판독 결과 (13장면 전부)

실제 화면을 1440 Dark 전 장면, 1920 · 1280 · Light · P · 인덱스 · 동시 열림 상태를 표본으로 직접 보았고, 나머지는 측정으로 덮었다.

| 장면 | 방식 | 판독 |
| --- | --- | --- |
| 1 서버 준비 | SVG 계층도 | 점선 범례가 그림 안에, 장면 13과 같은 좌표. 명령 전달 재생 유지 |
| 2 SSH | SVG | 이전 단계 표식 → 20022 · root 차단 · 22 없음 → 포트 변경의 의미와 한계. 주의 한 줄 |
| 3 방화벽 | SVG + 조작 | 첫머리 "SSH 20022 ← STEP 1"(핵심 문장 "그러나"의 전제), 관문 4단 + 결과 띠 28 |
| 4 사용자 · 그룹 | SVG | 외부 접속 완료 → 내부 계정 전환 표식, 디렉터리 열 "→ STEP 4" 가라앉힘 |
| 5 디렉터리 권한 | SVG | 승인 시안 그대로(계정 ← STEP 3 → 그룹 → 디렉터리, 결과 28) |
| 6 환경변수 | SVG | 설정 파일 → 변수 5 → 앞 단계 대상, STEP 2 · 3 · 4 표식 |
| 7 제공 Agent | HTML | 승인 시안 그대로(관문 5 · READY 띠 · 실행 화면 · 환경변수 · 보조 개념도 4칸) |
| 8 monitor.sh | HTML 흐름 + SVG | 실행 순서 띠, 판정 흐름 1280 — 1280 폭에서도 겹침 없음 |
| 9 장애와 경고 | SVG/HTML | 승인 시안 그대로(막대 · 경계 확대 · 판정 사다리 · 범례) |
| 10 결과 기록 | SVG + HTML | "① 파일에 한 줄 기록 → 최종 판정 → ② 화면 · ③ 종료 코드" 순서로 기록이 판정보다 먼저(주의 d4와 일치) |
| 11 cron | HTML 시간축 | 6칸이 1280 안에, "직전까지는 사람이 실행" 표식, 경우 5 유지 |
| 12 logrotate | HTML 비교 | 하루 한 번 타이머 띠 · 크기 · 사전 점검 출력 |
| 13 전체 정리 | SVG + HTML | 장면 1 좌표 · 칸 오른쪽 작업 유형 · 네 질문과 장면 복귀 링크 · 끝 링크 "강의 소개로 →" |

그림 중심 설명에 적합한지: 화면 문장은 장면당 핵심 1~2 · 주의 0~1 · 다음 단계 1로 줄었고, 그림이 첫 화면에서 시작한다. 이어받기 표식("← STEP n")이 앞 장면 결과를 그림 안에서 받는다.

## 3. 검수에서 고친 것

### 3-1. r1 (Codex 수정)

| # | 발견 | 조치 |
| --- | --- | --- |
| 1 | 장면 13 Dark — 정리 열 머리 · 네 질문이 전역 h2/h3 색으로 대비 **1.11** | B4-1 CSS에서 본문 색 → 15.78:1 |
| 2 | 보조 조작 버튼("한 단계" · "초기화") 테두리 Dark 2.60 | 5.29:1 |
| 3 | 1920 패널 상태 시험 실패 | 시험 순서 보정(P → 인덱스 레일 → P 닫기 → 인덱스 도킹 확인) |
| 4 | 장면 9 · 11 근거 한글이 코드 글꼴(자간 벌어짐) | 값만 코드 글꼴, 근거는 UI 글꼴 |
| 5 | P 본문 묶음 사이 빈칸 약 60px | 12~16px |
| 6 | 장면 2 점선 상자 글자가 아래 테두리에 붙음 | 상자 확장 + SVG 8단위 이상 단언 |

### 3-2. 1920 패널 시험 — 원인과 조치 (기록 필요)

- 장면마다 시작 상태가 달라 실패했다. O12로 인덱스 고정이 세션에 저장되므로, 다음 장면이 인덱스 도킹 상태로 시작한다. Codex가 장면 진입 시 고정 키를 지우고 새로 고치게 고쳤다.
- 그래도 높이가 1080을 넘는 장면 3 · 5에서 멈췄다.
  - Claude 재현 결과, **Playwright 전체 페이지 캡처(device metrics override)를 P와 인덱스 레일이 함께 열린 상태에서 찍으면 P가 닫힌다.**
  - 실제 창 크기 변경(높이 900 ↔ 1080, 폭 1800)에서는 P와 레일이 유지되었다.
  - 공통 `useStoryDock`은 이번에 저장소 옵션만 바뀌었으므로 기존 공통 셸 동작이다. 사용자 영향은 확인되지 않았다.
- 조치: 시험에서 이 한 상태만 화면 크기 캡처로 찍는다(Claude가 시험 파일 3줄 수정, 주석으로 이유 기록). 공통 셸 측정 방식 점검은 별도 후속 과제로 남긴다.

## 4. 측정 · 시험

| 항목 | 결과 |
| --- | --- |
| `tsc -b` | 통과 |
| Vitest | 915 통과 / 6 실패 — 6건은 기준과 같은 기존 실패(python3 부재: `b31_runtime_validator` · `glossary_visual_contract`). 배치 보존(124문장 · 순서 · 단일 배정) · 저장소 옵션 시험 포함 |
| `b41-story.spec.ts` | **37/37** — 7 뷰포트 × 2 테마 13장면 · 역할 px · 대비 · P/인덱스/동시 · O12 세션 저장 · 출처 P 44×44 실제 누름 영역(줄바꿈 · 이웃 링크) · 1000 경계 좁은 그림 전환 · B4-2 선행 로딩 후 동일 · 공개 경로 |
| Claude 측정 | 1920 · 1440 · 1280 × Dark · Light × 기본 · P · 인덱스 · 동시 = 312상태: 가로 넘침 0 · 15px 미만 글자 0 · 화면 밖 글자 0 · 오류 0. 1280×720 내용 폭 1217에서 PC 그림 유지 |
| 대비 스캔 | 13장면 × Dark · Light HTML 글자 4.5:1 미만 0(수정 후), 조작 테두리 3:1 미만 0 |
| 좁은 화면 | 1000 · 390 최소 동작: 가로 넘침 0. 390의 좁은 그림 SVG 라벨 14px(기존 MobileDiagram 재사용, 시안 범위 밖) |

## 5. 회귀

| 대상 | 결과 |
| --- | --- |
| B3-2 V08 Main 312상태 · 보호 화면 120 | 기준(`deca0e3`)과 **바이트 동일**. V07 소개 1440 Dark 1장만 오른쪽 위 x 1438–1440 · y 5–39 채널 차 1(PR #65 허용과 같은 머리줄 모서리 흔들림) |
| B3-2 spec | `b32-story-v08` 53/53 · `b32-learning-refine-v07` 26/26 |
| 다른 미션 B1-1 · B2-1 · B3-1 · B3-2 · B4-2 · B6-1 | 개요 · 대표 장면 32장 바이트 동일(바뀐 16장은 모두 B4-1) |
| B4-2 25화면 | 직접 열기 · B4-1을 먼저 본 뒤 열기 × 1440 Dark/Light · 390 = **150장 기준과 바이트 동일**, 두 순서끼리도 동일 → 공유 `pilot.css` · 지연 로딩 회귀 없음 |
| PR #65 회귀 18 spec | 204 통과 · 16 건너뜀 · 42 실패. 실패 42는 `b31-story-map` · `mission-story-ui-v12`뿐이며 **기준 worktree(`deca0e3`)에서 같은 두 spec을 돌린 실패 목록과 시험 이름까지 동일** → 신규 실패 0 |
| B4-1 소개 화면 | 원고 · 순서 동일. C8 PC 권장 안내 추가, 작업 유형 표시에 테두리(새 B4-1 CSS) |

## 6. 범위 확인

- **바뀐 파일:**
  - `src/b41Pilot/**`: B41Story · SceneFrame · Provenance · scenes 13 + 보조 4.
  - 새 파일 `b41Story.css` · `placement.ts` · `placement.test.ts`.
  - `playwright/b41-story.spec.ts`.
  - 공통 `src/missionUI/StoryShell.tsx` · `useStoryDock.ts`: O12 저장소 옵션(기본 `local`), 새 시험 `storyIndexStorage.test.ts`.
- **바뀌지 않은 파일(diff 0):**
  - `pilot.css` · `usePlayback.ts` · `simulation.ts`(B4-2 공유).
  - `screenCopy.ts` · `copy.ts`(원고 · 출처 · 링크).
  - `src/b42Story/**` · `src/b32Story/**` · `storyShell.css` · `docs/**` · `content/**` · 라우트.
- 새 화면 DOM은 `pilot.css` 클래스를 쓰지 않는다(`b41v-` 접두사). 그래서 B4-2가 전역으로 불러온 `pilot.css`의 영향을 받지 않는다(spec 단언 + 바이트 비교).
- Codex rollout: `workspace-write` · `approval never`만 적용, Full Access 설정 0, 권한 상승 0.
- 회귀 spec이 다시 쓴 기존 보고 파일 253개는 되돌렸고, 새로 만든 50개는 지웠다(커밋 제외).

## 7. 남은 것

- **Owner 화면 승인**(로컬 서버에서 13장면 확인). 승인 전 main 병합 금지, GPT 검토 대기.
- 후속 과제(이번 범위 밖):
  - 공통 `useStoryDock`의 전체 페이지 캡처 시 P 닫힘(§3-2).
  - 390 좁은 그림의 14px SVG 라벨.
