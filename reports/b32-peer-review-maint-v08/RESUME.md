# B3-2 v0.8 유지보수 — 동료평가 흐름 개선 · 작업 재개 문서 (RESUME)

> 다른 PC·새 채팅·새 에이전트는 이 문서와 Git 상태로 이어받는다. 대화 기록이나 Herdr 화면에 의존하지 않는다. 기록과 실제가 다르면 `git fetch` 후 Git 실측을 따른다.

## 현재 위치

| 항목 | 값 |
| --- | --- |
| 갱신 | 2026-12-11 · **HTTP·REST 웹 통합 완료 · Owner 실제 웹 검수 대기**. 아래 “HTTP·REST 웹 통합” 절이 최신 |
| 이전 갱신 (r2) | 2026-12-11 · **HTTP·REST 사전 필수 학습 보강**: Side Quest B를 「HTTP와 REST의 이해」(장면 8)로 확장한 원고 r2 · 대표 시안 · 허브 변경 시안. 아래 “HTTP·REST 사전 필수 학습” 절이 최신 |
| 이전 갱신 (오전) | 2026-12-11 · 추가 유지보수(README 실습 통합 · REST Side Quest 개편) Phase A 완료 · Phase B 원고 r1 · 대표 시안 (`22cdafd`) |
| 이전 갱신 | 2026-12-10 · S2 웹 구현(Codex) + 독립 VISUAL_QA PASS(Claude). Owner가 `876b8cf`까지 push |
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
| CONTENT | **PASS** (Claude S2 QA, 2026-12-10) | 지시 5의 세 항목 — 시각화 위 13장 모두 3문장(2,455자, S1 r1 대비 −34%) · 장면 · P 본문 존댓말 0건 · v0.7 시뮬레이션 보존(temperature · max-tokens 그대로, 사례형 보존 · 통합). [qa-s2-report.md](qa-s2-report.md) §2. Owner 최종 확인 별도 |
| VISUAL_QA | **PASS** (Claude, 구현 외 담당, 2026-12-10) | 실제 브라우저 6뷰포트 × Dark/Light, P 패널, 관점 경로, 별칭 · deep link, 개념지도 왕복. 결함 D1(P 패널 비교 그림 겹침) 2회 수정 후 재검 PASS — [qa-s2-report.md](qa-s2-report.md) |
| RELEASE | 미진행 | push · PR · 병합 · 배포 확인은 Owner. 배포 전 공개 완료 주장 안 함 |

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

## 변경 파일 (S2 구현 · QA, 2026-12-10)

- 구현(Codex, Claude가 검토 · 실행): `src/b32Story/` v0.8 모듈 신규(`parseLearningV08` · `learningV08` · `routeV08` · `B32StoryV08` · `B32FlowStripV08` · `B32HubV08` · `B32LabV08` · `B32LearningReturnV08` · `B32Visuals*V08` · `visualCasesV08` · `visualEvidenceV08` · `b32V08.css`, 테스트 2), `reviewMode.ts`(production · development = v0.8, `b32-v08` 모드, `b32-v07` = v0.7 보존판), `App.tsx` · `missionLearning.ts` · `vite.config.ts`(v0.8 원고 검사), 개념지도 연결(`b32ConceptMap/navigation.ts` 별칭 정규화, 공유 `missionConceptMap`에 선택 훅 2개 `sceneTitle` · `sceneTargets` — 다른 미션 동작 불변), V07 파일은 기본값이 v0.7인 선택 prop만(`B32WhereV07` · `B32VisualsV07` · `B32VisualPartsV07` · `B32VisualAiV07` · `B32Figure` · `B32LearningReturn`)
- 테스트: `playwright/b32-story-v08.spec.ts` 신규, concept-map · public-release 스펙 갱신, `playwright.config.ts` · `package.json`(`B32_V08=1`, 포트 4175 — 이 PC는 4180~4279가 Windows 예약 범위)
- QA: `qa-s2-report.md` · `qa-s2.mjs` · `qa-s2-compare.mjs` · `qa-s2-captures/`(대표 캡처 38장 + 로그 2)
- 개념지도 데이터 · 관계 · Python 검증기, 다른 미션, canonical, v0.2~v0.7 원고 · 빌드 변경 없음

## 추가 유지보수 (2026-12-11) — README 실습 통합 · REST Side Quest 개편

작업지시: Owner 붙여넣기 “B3-2 v0.8 추가 유지보수” §1~§10(2026-12-11). 이번 범위는 Phase A(미션 구현 저장소 README 통합)와 Phase B(REST Side Quest 이야기 원고 · 대표 시안)다. Phase C(Practice Lab 메뉴 · 목록 · 관점 경로 제거, 구 Lab 주소 호환, 개념지도 Lab 참조 처리 제안)는 README 확인과 Owner 승인 뒤다. 두 결과를 각각 커밋 · push하라는 작업지시에 따라 Claude가 작업 브랜치에 push한다(AGENTS.md “Push는 사용자” 규칙의 작업지시 예외). main 병합 · 배포는 하지 않는다.

### Phase A — `Codyssey_B3-2` README (완료, Owner 확인 대기)

| 항목 | 값 |
| --- | --- |
| 브랜치 | `docs/b32-readme-practice-consolidation` (기준 main `194a96c`) |
| 커밋 · push | `b9d54b9` — 원격 같은 SHA 확인 |
| 변경 | `README.md`(따라 하기 1~9단계 + 중복 정리), `docs/peer-review.md`(키 직접 대입 예시 → 숨김 입력, 링크 2곳, 전송 시도 문구), `reports/stages/08.md`(실행 기록). Python 소스 · 테스트 변경 없음 |
| 분량(LF) | 602 → 508줄(−15.6%) · 24,023 → 24,241자(+0.9%) · 42,375 → 39,870바이트(−5.9%) · 소제목 51 → 31 |
| 검증 | README 비-API 블록 원문을 새 연습 clone에서 Git Bash · PowerShell 5.1 · 7로 실행, 문서와 같은 결과. 실제 AI API 0회 |
| 독립 검토 | Codex read-only 3회(PASS_WITH_FIXES → 반영). 미반영 2건(복제본 절대 경로 비교, 9단계 출력 파일 이름 고유화)은 근거와 함께 `reports/stages/08.md`에 기록 |

### Phase B — REST Side Quest 원고 r1 · 대표 시안 (Owner 검토 대기)

- 원고: [side-rest-v0.8-r1.md](../../content/mission-stories/main-m06/side-rest-v0.8-r1.md) — 이야기 원고(장면 5) · 화면 원고(리드 3문장 · 질문 1 · 시각화 명세 · 이해 확인 · 깊이 보기 · 발표자 노트) · 시뮬레이션 명세(§3) · Owner 결정 D-R1~D-R5(§4) · 검토 기록(§6)
- 대표 시안: [mockup-v0.8-rest/](../../content/mission-stories/main-m06/mockup-v0.8-rest/index.html) 장면 1~5 · `captures/` 42장 · 캡처 스크립트 [rest-mockup-capture.mjs](rest-mockup-capture.mjs) · 로그 [rest-mockup-capture-log.txt](rest-mockup-capture-log.txt)(4뷰포트 46건 PASS, 가로 넘침 0, 외부 요청 0)
- 독립 검토: Codex `codex-b32rest` read-only — 1차 PASS_WITH_FIXES(M1~M6 · S1~S3) → 2차 PASS_WITH_FIXES(새 지적 5) → 3차 확인 PASS_WITH_FIXES · 새 지적 없음(남은 1건 = 장면 2 · 5 비교를 웹에서 실제 `<table>`로 — 웹 통합 QA 항목). 지적과 처리는 원고 §6. `runCrud` 사본 동일성 220개 조합 · 기준표 11행 재현 확인
- 장면 4 시안의 상태 전이는 `restCrudV06.ts` `runCrud`의 사본. 웹 구현은 TS 원본을 import하고 화면 층(주소 해석 · 처리 단계 · 전후 비교)만 새로 만든다
- 빌드 원고 `learning-v0.8.md`와 웹 화면은 Owner 승인 전까지 바꾸지 않는다

| 게이트 (REST Side Quest) | 상태 |
| --- | --- |
| STORY | Owner 검토 대기 (원고 §1) |
| VISUAL_DESIGN | Owner 검토 대기 (대표 시안 5장면) |
| CONTENT · VISUAL_QA · RELEASE | 미진행 (웹 구현 뒤, 구현 외 담당이 실제 화면 검수) |

### 환경 (2026-12-11, 집 Windows PC)

- `Codyssey_B3-2`를 `C:\Users\user\Codyssey_B3-2`로 clone(Codex 폴더 신뢰 미등록이라 검토 세션은 glossary 저장소에서 열고 절대 경로로 읽게 함)
- Herdr pane `w1:p9`: README 검토 `codex-b32review`, REST 검토 `codex-b32rest` — 모두 Codex `gpt-6.2-sol` high `-s read-only -a on-request`. rollout 기록에서 sandbox `read-only`만 확인(Full Access 전환 없음)
- zsh 없음(README의 zsh 명령은 정적 검토). Windows PowerShell 5.1은 BOM 없는 `.ps1`을 cp949로 읽으므로 한글 스크립트 시험은 BOM을 붙여 실행

### 다음 단계 (추가 유지보수)

1. **Owner: README 확인** — `Codyssey_B3-2` 브랜치 `docs/b32-readme-practice-consolidation`. PR · 병합은 Owner.
2. **Owner: REST 원고 r1 · 시안 검토** — 원고 §4 결정 D-R1~D-R5 포함. 승인되면 `learning-v0.8.md`의 `### rest`를 원고대로 바꾸고 웹 구현(Codex) → 구현 외 담당 VISUAL_QA.
3. README 확인 뒤 Phase C(작업지시 §6) — Practice Lab 메뉴 · 목록 · 관점 경로 정리, 구 Lab 주소 → README 안내, 원고 · 증거 보존, 개념지도 Lab 참조는 링크 처리안만 제안.

## HTTP·REST 웹 통합 (2026-12-11 저녁) — 최신

작업지시: Owner 붙여넣기 “B3-2 v0.8 HTTP·REST 웹 통합”. Owner가 r2 원고 · 시안을 승인했다(D-H1~D-H8 확정). 범위는 실제 웹 구현 · 검증 · 작업 브랜치 push까지이다. **main 병합 · 배포는 Owner 실제 웹 검수 뒤.** push는 작업지시 §7에 따른 예외이다(AGENTS.md “Push는 사용자”).

- 빌드 원고: `learning-v0.8.md` `### rest` → 사전 필수 학습 8장면(`rest-http` · `rest-message` · `rest-methods` · `rest-safe-idem` · `rest-resource` · `rest-crud` · `rest-sim` · `rest-mission`), 단계 4개, `## Side 단계 별칭`, `SQ03-*` 대상 교체, 허브 `사전 학습 안내`, D-H6 문장. 장면 3은 Owner 지시로 글 밀도를 줄였다.
- 구현 작업지시: [codex-brief-http-rest.md](codex-brief-http-rest.md). 구현은 Codex `b32-http-impl`(Herdr `w1:p5`, `-s workspace-write -a never`).
- 새 파일: `B32PrereqV08.tsx` · `B32VisualsHttpRestV08.tsx` · `B32HttpRestFiguresV08.tsx` · `httpRestVisualDataV08.ts` · `b32PrereqV08.css`. 고친 파일: 파서 · 주소 · 장면 · 허브 · 시각화 분기 · 개념지도 내비게이션 · 테스트, 공유 개념지도 선택 훅, `B32VisualAiV07.tsx` 선택 prop 하나.
- 검증 · 독립 화면 검수: [http-rest-web-qa.md](http-rest-web-qa.md). tsc · 세 빌드 PASS, B3-2 vitest 227 PASS, Playwright v0.8+지도 62 · v0.7 26 · 공개판 7 PASS, 독립 검수 68 PASS(6뷰포트), 실제 AI API 0회. 전체 vitest의 `glossary_visual_contract` 5건 실패는 기준 커밋에서도 실패하는 기존 문제.
- 화면 검수에서 고친 것: 장면 2 요청 카드 · 장면 6 요청 줄의 배치 깨짐(Main CSS 클래스 충돌), 복귀 버튼 조사, 상단 학습 허브 링크, 메뉴 초기 상태, JSON 상자 중괄호.
- R7 CRUD 시뮬레이션은 기존 `Crud` 컴포넌트를 그대로 렌더링하고, R4는 `runCrud`를 import한다(`restCrudV06.ts` 변경 0).

### 게이트

| 게이트 | 상태 |
| --- | --- |
| STORY · VISUAL_DESIGN | Owner 승인 (2026-12-11) |
| CONTENT | 구현 완료 · 원고 문장 그대로 |
| VISUAL_QA | 구현 외 담당(Claude) 실제 화면 검수 완료 · **Owner 실제 웹 검수 대기** |
| RELEASE | 미진행 (main 병합 · 배포는 Owner 검수 뒤) |

### 실제 웹 확인 (macOS)

```bash
cd ~/codyssey-mission-tech-glossary
git fetch origin && git switch content/b32-peer-review-maint-v08 && git pull --ff-only
npm ci            # 처음 한 번
npm run dev:b32-v08
# 브라우저: http://127.0.0.1:4175/#/missions/main-M06/story   (허브)
#          http://127.0.0.1:4175/#/missions/main-M06/story?side=rest-http   (사전 학습 장면 1)
```

`npm run dev:b32-v08`은 데이터 빌드 뒤 v0.8 모드로 4175번 포트를 연다. 공개판과 같은 모드는 `npm run dev`(포트 5173)이다.

### 다음 단계

1. **Owner 실제 웹 검수** → 승인되면 main 병합 · 배포.
2. README 통합 브랜치 병합 뒤: Practice Lab 메뉴 · 학습 경로 정리와 README 링크 연결(r2 §4-3 · §4-4).

## HTTP·REST 사전 필수 학습 보강 (2026-12-11 오후)

작업지시: Owner 붙여넣기 “B3-2 v0.8 HTTP·REST 사전 필수 학습 콘텐츠 보강” §1~§9. 기준은 `22cdafd`이다. 범위는 개정 원고 · HTML 시안 · 허브 변경 시안과 Owner 검수까지이다. 실제 웹 통합, Practice Lab 메뉴 제거, main 병합 · 배포는 Owner 검수 뒤에 한다. 작업지시 §9 “작업 브랜치 커밋 및 푸시”에 따라 Claude가 작업 브랜치에 push한다(AGENTS.md “Push는 사용자” 규칙의 작업지시 예외).

### Owner 결정 (2026-12-11)

- REST Side Quest를 **HTTP와 REST의 이해**로 확장하고, **사전 필수 학습**(Main Story보다 먼저)으로 정의한다.
- 순서는 HTTP 기초 → HTTP 메서드 → REST → CRUD이다.
- 기존 REST CRUD 시뮬레이션과 Main Story 13장면은 유지한다.
- Practice Lab은 README로 통합하는 방침을 유지한다.

### 산출물

- 원고: [side-http-rest-v0.8-r2.md](../../content/mission-stories/main-m06/side-http-rest-v0.8-r2.md)
  - §0 결정 반영 · r1 대비
  - §1 이야기 원고 R1~R8
  - §2 화면 원고(질문 1 · 리드 2~3 · 시각화 명세 · 이해 확인 · 깊이 보기 · 발표자 노트 · 근거 · 용어)
  - §3 시뮬레이션(R4 `sim:repeat` 새로 만듦 · R7 `sim:rest` 보존)
  - §4 허브 · README 연결 · Practice Lab 정리 범위
  - §5 장면 ID · 별칭 · 웹 통합 명세
  - §6 기술 근거
  - §7 Main Story 정규식 설명 검증
  - §8 결정 D-H1~D-H8
- 대표 시안: [mockup-v0.8-http-rest/](../../content/mission-stories/main-m06/mockup-v0.8-http-rest/index.html) — 장면 8 + `hub.html`, `captures/` 50장
  - R7은 r1 시뮬레이션 영역과 같은 HTML이며, 같은 `rest-sim.js`를 불러 쓴다.
  - R4 `idem-sim.js`의 `runCrud` 사본은 r1과 글자 단위로 같다(캡처 스크립트가 매번 비교).
  - r1 시안 `mockup-v0.8-rest/`는 그대로 둔다.
- 캡처 · 검사: [http-rest-mockup-capture.mjs](http-rest-mockup-capture.mjs) → [로그](http-rest-mockup-capture-log.txt)
  - 6뷰포트(1920 · 1440 · 1280 · 1000 · 390 · 360)에서 93건 PASS · FAIL 0, 외부 요청 0, 페이지 오류 0이다.
  - macOS의 설치된 Chrome과 `playwright-core`로 실행했다. 실행 명령은 스크립트 머리에 있다.
- 독립 검토: [http-rest-review-r2.md](http-rest-review-r2.md) — Codex read-only 4차례, 최종 **PASS**(1차 21건 · 2차 7건 · 3차 3건 모두 반영)

### 게이트 (사전 필수 학습)

| 게이트 | 상태 |
| --- | --- |
| STORY | Owner 검수 대기 (원고 §1 · §0 결정 반영) |
| VISUAL_DESIGN | Owner 검수 대기 (대표 시안 8장면 + 허브) |
| CONTENT · VISUAL_QA · RELEASE | 미진행 (웹 통합 뒤, 구현 외 담당이 실제 화면 검수) |

### 확인 결과 · 남은 것

- Main Story 정규식 설명(원고 §7): `security.py` · `validators.py` · `main.py`(`194a96c`)와 의미가 일치한다. 표현 보완 2곳(불릿 · commit 코드 블록)은 고치지 않고 D-H6에 제안했다.
- 증빙 정밀화(D-H8): 현재 웹 `rest-4`와 r1의 “B3-2가 받은 400 본문은 HTML”은 첫 실행과 별도 진단 요청을 섞은 문장이다. 웹 통합 때 R2 문장으로 바꾼다.
- 웹 통합(Owner 검수 뒤): 원고 §5-3의 파서 · 주소 · 개념지도 · 테스트 명세, §4-4 Practice Lab 정리를 따른다. README 링크는 README 통합 브랜치 병합 뒤에 연결한다.
- 환경: macOS(Darwin 24.6.0) · Herdr 0.9.5 · Codex `b32-story-review`(`w1:p4`, read-only) · Node v24.23.0. 이 Mac에는 저장소 `node_modules`가 없어 캡처는 스크래치 폴더의 `playwright-core`로 실행했다. 저장소 파일은 바꾸지 않았다.

### 시안 확인 명령 (macOS)

```bash
cd ~/codyssey-mission-tech-glossary
git fetch origin && git switch content/b32-peer-review-maint-v08 && git pull --ff-only
open content/mission-stories/main-m06/mockup-v0.8-http-rest/index.html
open content/mission-stories/main-m06/mockup-v0.8-http-rest/hub.html
open 'content/mission-stories/main-m06/mockup-v0.8-http-rest/s4-safe-idempotent.html#run=post:3,put:3,delete:2,get:2'
```

`open`에 `#…` 상태를 붙여도 브라우저가 무시하는 경우가 있다. 그때는 목차에서 연 뒤 주소창 끝에 `#run=…`이나 `#theme=light`를 붙인다. 검사를 다시 하려면 아래를 실행한다.

```bash
mkdir -p /tmp/pw && (cd /tmp/pw && npm init -y >/dev/null && npm i playwright-core@1)
PW_CORE=/tmp/pw/node_modules/playwright-core/index.mjs node reports/b32-peer-review-maint-v08/http-rest-mockup-capture.mjs
```

### 다음 단계

1. **GPT + Owner 검수:** 원고 r2와 시안(장면 8 + 허브)을 검수한다. 결정 D-H1~D-H8을 확인한다.
2. 승인 뒤 웹 통합(Codex 구현): `learning-v0.8.md`의 `### rest` · 별칭 · 이전 주소, 파서 · 주소 · 개념지도 · 테스트(원고 §5-3), 허브 · Practice Lab 정리(§4). 그다음 구현 외 담당이 VISUAL_QA를 한다.
3. README 통합 브랜치(`Codyssey_B3-2` `docs/b32-readme-practice-consolidation` `b9d54b9`)는 Owner가 확인 · 병합한다.

## 다음 단계 (S2까지)

1. ~~**Owner: push**~~ (완료 · 원격 `876b8cf`) — `git push origin content/b32-peer-review-maint-v08` → PR(main) · 리뷰 · 병합.
2. **Owner: 실제 배포 확인** — 공개 주소에서 v0.8 장면 · 개념지도 왕복 확인 후 RELEASE 판정. 그 전에는 공개 완료를 말하지 않는다.
3. 확인 필요: S2 중 Codex 세션이 Full Access로 바뀐 기록(qa-s2-report §6)의 전환 주체.
4. 선택: 시각화 위 문단 폭(시안보다 좁음), v0.7부터의 장면 13 불릿 표시(qa-s2-report §5).
5. Notion 카드 동기화는 마일스톤(병합 · 배포) 때.

## 최소 기록 (표준 §5-A)

```txt
WORK_LEVEL: L2
LEAD_AGENT: Claude Code (Opus 5.5) — S2 빌드 원고 · 구현 지시 · 테스트 실행 · 독립 VISUAL_QA
IMPLEMENT_AGENT: Codex codex-b32v08 (gpt-6.2-sol high, Herdr, workspace-write · on-request; 13:40 UTC부터 약 15분 Full Access — qa-s2-report §6, 이후 재개해 workspace-write 확인)
REVIEW_AGENT: Codex b32-story-review (read-only) — S0 4 rounds · S1 4 rounds (PASS)
SCOPE: learning-v0.8.md, src/b32Story v0.8 모듈 · 연결, playwright v0.8, QA 기록 / protected: 위 보호 영역
REUSED_BASELINE: 9620db0 (v0.7 + concept map), v0.7 temperature · max-tokens 시뮬레이션 그대로
QA_RUN: build PASS · vitest B3-2 197 PASS(전체 6 FAIL은 B3-2 밖 Windows 환경) · Playwright v0.8 37 · v0.7 26 · public 7 PASS · 브라우저 QA 216 + 18 PASS
CONTEXT_HANDOFF: 이 문서 + qa-s2-report.md + 브랜치 content/b32-peer-review-maint-v08
USAGE: not measured
TOKEN_WASTE_OBSERVED: v0.8 스펙 자체 오류 9건 1회 왕복, 비교 그림 수정 2회 왕복
```
