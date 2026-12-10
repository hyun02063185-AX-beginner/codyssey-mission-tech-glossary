# B3-2 v0.8 유지보수 — 동료평가 흐름 개선 · 작업 재개 문서 (RESUME)

> 다른 PC·새 채팅·새 에이전트는 이 문서와 Git 상태로 이어받는다. 대화 기록이나 Herdr 화면에 의존하지 않는다. 기록과 실제가 다르면 `git fetch` 후 Git 실측을 따른다.

## 현재 위치

| 항목 | 값 |
| --- | --- |
| 갱신 | 2026-12-10 · S1 Owner 승인 + 추가 지시 → S2 빌드 원고 · 구현 지시 (Claude, Windows) |
| 작업지시 | [Notion — B3-2 미션스토리 유지보수 · 동료평가 흐름 개선](https://app.notion.com/p/43262d4e038081cdb543f1d741c76236) · 표준 [v1.3](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) |
| 저장소 · 브랜치 | `codyssey-mission-tech-glossary` / `content/b32-peer-review-maint-v08` |
| 기준 (Base) | main `9620db0417f175d78ea6523942c077ac3aeb525d` (PR #60 개념지도 병합. v0.7 PR #54 포함) |
| 미션 구현 저장소 | `Codyssey_B3-2` main `194a96c` (PR #2 문서 병합. `.py`는 `c8df57c` · `be21c49`와 동일, 변경 금지). r2까지는 `c8df57c` 기준 |
| WORK_LEVEL | L2 (장면 순서 변경 → STORY_GATE부터. 라우팅·광범위 재설계가 필요해지면 L3 재판정) |
| Push · 병합 | r2 `56c2756`는 원격 작업 브랜치에 있음(Claude는 push하지 않음). r3 `65b8d41`과 S1은 Owner 작업지시(2026-12-10)에 따라 Claude가 작업 브랜치에 push(AGENTS.md “Push는 사용자” 규칙의 작업지시 예외). main 병합 · 배포는 Owner |

## 게이트

| 게이트 | 상태 | 근거 |
| --- | --- | --- |
| START | **PASS** (Owner 2026-12-10) | Notion 표준·카드, Git AGENTS·RESUME, 실제 환경·HEAD 확인. 기준 SHA D0 `194a96c` 승인 |
| STORY | **PASS** (Owner 2026-12-10) | 이야기 원고 [story-v0.8-s0.md](../../content/mission-stories/main-m06/story-v0.8-s0.md) r3 승인본. 독립 검토 4회(Codex) 후 Owner가 D0~D5와 Main 13장 승인. 기록은 원고 §6 · §7 |
| VISUAL_DESIGN | **PASS** (Owner 2026-12-10) | 화면 원고 [screen-v0.8-s1.md](../../content/mission-stories/main-m06/screen-v0.8-s1.md) r1 + 대표 시안 A~E. Owner가 S1 승인과 함께 추가 지시 5개를 주고 “추가 시안 승인 단계 없이” 구현하도록 함 — [owner-instruction-s1-review.md](owner-instruction-s1-review.md) |
| CONTENT | **PARTIAL** | 추가 지시 반영 빌드 원고 [learning-v0.8.md](../../content/mission-stories/main-m06/learning-v0.8.md)(장면 13개: 시각화 위 ≤ 3문장 · `~한다` 문체 · 세부는 P · 발표자 노트). 판정은 S2 독립 QA(화면 정보량 · 교과서 문체 · 시뮬레이션 보존, 지시 5)에서 |
| VISUAL_QA · RELEASE | 미진행 | S2 구현 중 — [codex-brief-s2.md](codex-brief-s2.md) |

## 환경 (2026-12-10 실측)

- **S2 (같은 날, 집 Windows PC):** Windows 11 Pro, Git Bash + PowerShell 7, Herdr 0.9.5(Lead `w1:p1`), Codex CLI 0.175.0, Node v24.16.0. `core.autocrlf=true` — `?raw` 원고의 작업 사본 CRLF는 LF로만 맞추고(내용 같음, 스테이징 금지) 빌드 · 테스트한다. 아래 macOS 기록은 S0 · S1 환경이다.

- macOS (Darwin 24.6.0), zsh. Herdr 0.9.5 (server 0.9.5, 호환). Codex CLI 0.175.0. `gh` 미로그인(원격 PR 조회 불가, `git` HTTPS clone은 가능).
- Lead: Claude Code Opus 5.5, Herdr pane `w1:p1`.
- Review worker: Herdr `b32-story-review` (pane `w1:p4`), Codex `gpt-6.2-sol` high, `-s read-only -a on-request` (화면 하단 `GPT-6.2-Sol high` 확인). 폴더 신뢰 확인 창은 Owner가 직접 선택. 파일 수정·커밋 없음. S1 독립 검토에 재사용 가능.
- 이 Mac에는 glossary 저장소가 없어 2026-12-10 `~/codyssey-mission-tech-glossary`로 새로 clone했다.

## 변경 파일 (S0)

- 추가: `content/mission-stories/main-m06/story-v0.8-s0.md` r2 (이야기 원고 STEP 9 · 세부 13 · 목표 대응표 · 미션 카드 요구 12+보너스 3 대응 · 환경/사실 구분 · 장면 후보 13 · 정정표 F1~F9 · 결정 D0~D5 · 독립 검토 기록)
- 추가: `reports/b32-peer-review-maint-v08/RESUME.md`
- r3 (2026-12-10, `65b8d41`): 원고 STEP-CONTEXT(정규식 = 모양을 찾는 규칙, 멈춤 vs 가림, 가상 .env · student@example.com, 한계) · STEP-VALIDATE(commit은 일반 검사, pr은 구조 · 테스트 주장 표현 · 불릿 정규식 + 제목 글자 수 일반 검사, 실패 종료 1, How to Test 교체, 사실성 미보장) 보강. §2 공식 평가문항 확보 한 줄, §3 사실 종류, §5 F10 · F11, §6 D0 참고, §7 3 · 4차 검토. STEP · 장면 후보 · D0~D5 변경 없음
- 코드·v0.7 원고·개념지도·다른 미션 변경 0. 실제 AI API 호출 0.

## 변경 파일 (S0 승인 반영 · S1, 2026-12-10)

- 수정: `story-v0.8-s0.md` — 머리말 STORY_GATE PASS · §4 확정 장면 13 · §6 Owner 결정 D0~D5(결정됨, 반영 위치) · §7 승인 행. 장면 · 내용 변경 없음
- 추가: `content/mission-stories/main-m06/screen-v0.8-s1.md` r1 — §0 정보 세 층 · 근거 표시 · 조작 UI, §1 처리 흐름 띠, §2 관점 경로(D3) · `params` 주소 호환과 왕복 사례(D1) · 관점별 이어받기 문장 · 허브 문구(D4), §3 장면 표, §4 장면 13개(질문 · 핵심 · 화면 문구 · 시각화 · 상호작용 · 연결 · P · 발표자 노트 · 용어 · 지도 노드 · 사실 구분), §5 시안 · 캡처, §7 V1~V5, §8 검토 기록
- 추가: `content/mission-stories/main-m06/mockup-v0.8-s1/` — 독립 검토용 HTML(빌드 · 공개 서비스와 무관, 외부 요청 없음). `index.html` 목차 · A `a-intro.html` · `a-flow-strip.html` · B `b-git-result.html` · `b-http-response.html` · `b-compare.html`(+`b-channels.js/.css`) · C `c-context.html` · D `d-request-json.html` · E `e-validate-exit.html` · 공용 `shared.css/.js` · `captures/` 31장. `#case=n` · `#theme=light`로 상태 지정
- 캡처 재생성: Chrome headless `--screenshot`(390×844는 390px iframe 안에서 캡처 후 잘라냄 — 창 최소 폭 제약)

## 보호 영역

미션 구현 저장소 소스, canonical/Atlas, 다른 미션, 공유 UI, 개념지도 관계·데이터, 기존 라우트·deep link, v0.2~v0.7 원고·빌드, `assets/evidence/*`.

## 미해결 (S1 원고 §7)

- V1 위치 줄을 처리 흐름 띠로 교체(Owner 시안 검토) · V2 용어사전에 정규식 항목 없음(canonical 변경 안 함, 별도 후보) · V3 개념지도 `params` 참조는 데이터 변경 없이 링크 해석으로(웹 구현) · V4 단위 하나에 목표 둘(빌드 검사 조정, 웹 구현) · V5 v0.7 QA 재사용 범위(장면 8 · 9만)
- 시안은 대표 장면 6개(1 · 3 · 4 · 6 · 10 · 12)와 흐름 띠 · 비교 시트뿐. 나머지 장면(2 · 5 · 7 · 8 · 9 · 11 · 13) 시안은 승인 후 확장(가이드 §8-1)
- 1000×720 · 1440×900 · 360×800 캡처와 Light 전 장면 캡처는 VISUAL_QA 단계에서

## 변경 파일 (S2 원고, 2026-12-10)

- 추가: `reports/b32-peer-review-maint-v08/owner-instruction-s1-review.md` — Owner 지시 원문과 해석 O1~O7(문체 `~한다`는 Owner 선택)
- 추가: `content/mission-stories/main-m06/learning-v0.8.md` — 빌드 원고. 장면 13개를 이어받기 1 + 설명 1~2문장(최대 3), 보충 ≤ 2문장, 다음 단계 1문장으로 줄이고 `~한다` 문체로 통일. 세부는 P 해설, 짚을 곳은 발표자 노트. 관점별 이어받기 · 다음 단계 열, 처리 흐름 표, `단위 별칭`(params → request-json). 관점 전용 3단위 · Side Quest · Practice는 v0.7 문장 그대로(흐름 필드와 Lab 06의 params만 정리)
- 추가: `reports/b32-peer-review-maint-v08/codex-brief-s2.md` — Codex 구현 작업지시(형식 변경, 빌드 검사 B1~B6, 화면 · P · 흐름 띠, 시안 이식, 주소 · 개념지도, 테스트, 결과 보고 형식)
- 수정: `screen-v0.8-s1.md` 머리 — S1 승인, 화면 문구는 빌드 원고가 대신함

## 다음 단계

1. **Codex (Herdr, workspace-write): S2 구현** — `codex-brief-s2.md`. 원고 · 시안 기준, 커밋 없음.
2. **Claude: 빌드 · vitest · Playwright 실행** (Windows 샌드박스 밖) → 실패를 Codex에 돌려줌.
3. **Claude: 구현 외 담당 VISUAL_QA** — 6뷰포트 · Dark/Light, 화면 정보량 · 교과서 문체 · 시뮬레이션 보존(지시 5), Q8, deep link · 개념지도 회귀.
4. Claude 로컬 커밋(구현) → Owner push · PR · 병합 · 배포 확인.

## 최소 기록 (표준 §5-A)

```txt
WORK_LEVEL: L2
LEAD_AGENT: Claude Code (Opus 5.5)
REVIEW_AGENT: Codex b32-story-review (gpt-6.2-sol high, read-only) — S0 4 rounds (PASS) · S1 4 rounds (PASS)
SCOPE: story-v0.8-s0.md (승인 반영), screen-v0.8-s1.md r1, mockup-v0.8-s1/, RESUME.md / protected: 위 보호 영역
REUSED_BASELINE: 9620db0 (v0.7 + concept map), v0.7 QA 기록
QA_RUN: 시안 캡처 확인만(1920×1080 · 1280×720 · 390×844 Dark, A Light 1장). VISUAL_QA 아님
CONTEXT_HANDOFF: 이 문서 + 브랜치 content/b32-peer-review-maint-v08
USAGE: not measured
TOKEN_WASTE_OBSERVED: none
```
