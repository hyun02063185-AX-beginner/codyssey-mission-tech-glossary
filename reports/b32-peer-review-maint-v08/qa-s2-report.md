# B3-2 v0.8 S2 — 독립 화면 QA 보고 (VISUAL_QA)

- 일자: 2026-12-10 · 검수: Claude Code (Opus 5.5) — 구현 담당(Codex `codex-b32v08`, gpt-6.2-sol high)과 다른 에이전트
- 대상: 작업 트리(기준 `62f92d8` + S2 구현). 실제 브라우저(Playwright + 설치된 Chrome), 로컬 dev 서버(v0.8 = development 모드, v0.7 비교 = `b32-v07` 모드)
- 실제 AI API 호출 0회(스크립트가 localhost 밖 요청을 모두 차단). 공개 배포 확인은 하지 않음 — RELEASE 아님
- 재현: [qa-s2.mjs](qa-s2.mjs) · [qa-s2-compare.mjs](qa-s2-compare.mjs) → [qa-s2-captures/](qa-s2-captures/) (로그 `qa-s2-log.txt` 216 PASS · 0 FAIL, `qa-s2-compare-log.txt` 18/18)

## 1. 자동 검사

| 실행 | 결과 |
| --- | --- |
| `npm run build` (v0.8 빌드 원고 검사 B1~B6 포함) | PASS |
| vitest `src/b32Story` · `src/b32ConceptMap` | 9 files · 197 PASS |
| vitest 전체 | 791 PASS · 6 FAIL — 모두 B3-2 밖(`b31_runtime_validator`: Python 기본 인코딩 cp949로 UTF-8 읽기 실패, `glossary_visual_contract`: CRLF 작업 사본 해시). 이 변경은 `data/` · `scripts/` · `content/glossary`를 건드리지 않음. Windows 환경 원인 |
| Playwright `B32_V08=1` b32-story-v08 + b32-concept-map | 37 PASS |
| `vite build --mode b32-v07` + Playwright `B32_V07=1` b32-learning-refine-v07 | 빌드 PASS · 26 PASS (v0.7 보존판 회귀 없음) |
| Playwright `B32_PUBLIC_RELEASE=1` b32-public-release | 7 PASS |

GitHub Actions 결과는 이 판정에 쓰지 않았다.

## 2. Owner 추가 지시 5 — 세 항목

### 2-1. 화면 정보량 (지시 1)

- 장면 13개 모두 시각화 위 문장이 **3문장**(측정: 실제 화면 `.v08-lead`). 시각화는 1920×1080에서 모든 장면이 첫 화면 안에서 시작(위치 334~387px).
- 시각화 위 글자 수: S1 r1 원고 3,741자 → 실제 화면 2,455자(약 34% 감소). 시각화 아래(보충 · 다음 단계)는 2,362자 → 1,752자.
- 세부 해설 · 비교 표 · 이해 확인 · 근거는 P 패널, 발표자 노트는 P 패널 안 접힌 상태(13장 모두 기본 닫힘 확인).

### 2-2. 교과서 문체 (지시 2)

- 장면 제목 · 질문 · 시각화 위/아래 문장 · 목표 되짚기 · P 패널 본문(해설 · 표 · 이해 확인과 답 · 발표자 노트)에서 존댓말 종결(습니다 · 세요 · 에요 · 까요 등)을 문장 단위로 검사: **13장 모두 0건**. 실제 출력 인용(“안녕하세요” 등)과 코드는 제외.
- 검사기 자체 확인: 같은 검사를 v0.7 화면에 돌리면 존댓말 문장을 찾아냄(예: “네 사례를 바꿔 보세요.”) — 0건은 검사 누락이 아님.
- 허브 · 버튼 · 안내(예: 별칭 안내 “…합쳐졌습니다.”)는 Owner 결정(O1)대로 존댓말 유지.

### 2-3. v0.7 시뮬레이션 보존 (지시 3)

v0.7과 v0.8을 같은 1440×900 화면에서 열어 시각화 안 조작 요소를 하나씩 눌러 상태가 바뀌는지 확인했다.

| 장면 | v0.7 | v0.8 | 판정 |
| --- | --- | --- | --- |
| 8 temperature | `sim:temperature` 슬라이더 + 0에 가까워지면 · 0.2 · 1.0 · 2.0 (5개 모두 반응) | 동일 5개 · 모두 반응 | 그대로 재사용 |
| 9 max-tokens | `sim:max-tokens` 슬라이더 + 20 · 48 · 52 · 80 · 생성 시작 (6개) | 동일 6개 · 모두 반응 | 그대로 재사용 |
| 3 git-result | `sim:process-channels` 사례 4 | `sim:git-result` 같은 사례 4(순서만 ①변경 있음 먼저, 시안 B) | 보존 |
| 10 http-response | `sim:http-outcomes` 200 · 400 · 401/403 · 연결 실패 | 같은 4 사례 | 보존 |
| 5 prompt | `sim:prompt-rules` 커밋/PR + 규칙 5 | 동일 7개 | 보존 |
| 6 request-json | `sim:params-keys` 옵션 3 사례(+ `figure:request-layers`) | `sim:request-json` 같은 3 사례로 통합(S1 D1) | 보존 · 통합 |
| 4 context | `sim:context-build` 가림 예시 1 | `sim:context-check` 사례 3(실제 README · 가상 .env · 가상 이메일) | 확장(시안 C) |
| 12 validate-exit | `sim:verdict` 200 통과 · 200 검증 실패 · 400 · 응답 없음 | `sim:output-check` 실제 PR 초안 · How to Test 없음 · 거짓 주장 둘 | S1 승인 재구성 — 400 · 응답 없음은 장면 10이 맡음(화면 원고 §3 통합 줄). 정적 그림으로 바뀐 것 없음 |

정적 이미지나 설명문으로 대체된 시뮬레이션은 없다.

## 3. 화면 · 상호작용

| 항목 | 결과 |
| --- | --- |
| 6뷰포트(1920×1080 · 1440×900 · 1280×720 · 1000×720 · 390×844 · 360×800) × Dark 7장면 + Light 3장면 | 60/60 — 가로 넘침 0, 처리 흐름 띠 높이 기준(≥1000px 80 이하, 모바일 56 이하), 테마 적용, 콘솔 오류 0 |
| P 패널(git-result · http-response · human-judgment) 1920 · 1280 · 390 × Dark/Light | 열림 · 가로 넘침 0 · 비교 그림과 표 · Esc로 닫힘 |
| P 패널 비교 그림 겹침 · 잘림(9개 폭 1920~360) | 18/18 0건 (아래 D1 수정 후) |
| 관점 경로(키보드 →/←) | 전체 13 · Python 9 · 외부 AI 8 · Git 6, 순서가 빌드 원고와 일치 |
| `params` 별칭 | `?unit=params&lens=python` → `unit=request-json&lens=python` + 안내문 |
| v0.7 주소 | `unit=params` · `temperature&lens=ai` · `diff-hunk&lens=git` · 없는 단위 · 없는 Side → 오류 없이 처리 |
| 개념지도 왕복 | 스토리 → 지도(`story=unit=request-json&lens=python` 유지) → N27 관련 Scene 2개(요청 JSON · Temperature, 옛 `params` 장면 없음) → 스토리로 복귀 |
| 학습 허브 1920 · 390 × Dark/Light | 가로 넘침 0 · 개념지도 연결 문장 표시 |

## 4. 결함과 처리

| ID | 내용 | 처리 |
| --- | --- | --- |
| D1 | P 패널 Git·HTTP 비교 그림: HTTP 쪽 “내용 · 값이 성공이면 읽음”이 “응답 한 통” 묶음 제목과 겹침(전 뷰포트). 좁은 2열 배치로 상태 코드 · JSON 칸 꺾임 | Codex 1차 수정(위아래 배치) → 1000×720에서 Git 그림 중간 구간 배치가 깨져 겹침 · 잘림 재발 → 2차 수정(폭과 무관하게 세로 행). 재검: 9개 폭 겹침 · 잘림 0, 회귀 검사 스펙에 1920 · 1440 · 1280 · 1000 · 390 추가 |
| T1 | v0.8 스펙 자체 오류 9건(선택자 2건 모호, N27 복귀 기대값, 테마 선택기가 닫힌 메뉴 안, 이 PC의 예약 포트 4180~4279) | Codex 수정, v0.8 기본 포트 4175 |

## 5. 관찰 (수정 요구 아님)

- 1920에서 시각화 위 문단 폭이 약 730px(4줄)로 시안(약 1200px, 2~3줄)보다 좁다. 한 줄 약 45자로 읽기 폭은 적절. Owner가 시안 폭을 원하면 CSS 한 줄 조정.
- 장면 13 `figure:draft-vs-diff`의 “AI의 추측 · - AI가 작성한…”에서 초안 불릿 `- `가 그대로 보인다. v0.7부터 같은 표시(`B32VisualAiV07.tsx:226`) — v0.7 파일이라 이번에 고치지 않음.
- 장면 4 · 10 · 12의 출처 줄이 길다(근거 라벨 여러 개). 정보 정확성을 위한 것으로 유지.
- Q8(강사 없이 이해 가능): 대표 장면 1 · 4 · 8 · 10 · 12 · 13의 실제 화면을 읽어 판단 — 각 장면이 이어받기 → 질문 → 시각화 → 다음 순서로 앞뒤 장면을 잇고, 용어는 처음 나올 때 괄호로 풀어 쓴다. 학습자 대상 실측은 아님.

## 6. 진행 중 사건 — Codex 권한 전환

Codex는 `workspace-write` · `on-request`로 시작했으나 13:40(UTC)에 세션이 **Full Access(`danger-full-access`, 승인 정책 never)** 로 바뀌었다. Codex의 권한 상승 요청은 없었고 Claude가 바꾼 것도 아니다(Herdr 창의 TUI 권한 선택 기록만 있음). 세션 기록상 전환 뒤 명령은 저장소 안 파일 쓰기 · `tsc` · node 점검 · 임시 파일 1개(삭제)뿐이며 네트워크 · git 쓰기 · 저장소 밖 쓰기는 없었다. Claude는 이를 Owner 승인으로 보지 않고 세션을 종료한 뒤 같은 세션을 `-s workspace-write -a on-request`로 재개해 `/status`에서 “Workspace (Ask for approval)”을 확인하고 나머지 수정을 진행했다. 전환 주체는 Owner 확인 필요.

## 7. 판정

- **VISUAL_QA: PASS** (구현 외 담당, 실제 브라우저, 6뷰포트 · Dark/Light, D1 수정 확인)
- **CONTENT: PASS** (지시 5의 화면 정보량 · 교과서 문체 · 시뮬레이션 보존). Owner 최종 확인은 별도
- **RELEASE: 미진행** — 원격 push · PR · 병합 · 실제 배포 확인은 Owner. 배포 전 공개 완료를 주장하지 않는다
