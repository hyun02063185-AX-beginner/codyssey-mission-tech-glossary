# RESUME — B5-1 미션 스토리 학습 콘텐츠 보강

## 2027-01-02 KST · 게시 뒤 개선: 구현 완료, Owner 최종 검토 대기 (최신)

- **상태** 승인된 시안 v3의 방향과 본편 18장면을 구현했고 **Owner의 최종 구현 검토를 기다린다.** push, 병합, 게시는 하지 않았다. 공개 화면은 기존 19장면 그대로이다.
- **브랜치** `content/b51-story-learning-refinement`(기준 `main` `942bd0b`). 시연 안내는 미션 저장소의 `docs/b51-demo-story-alignment`(`3fdeef5`, 기준 `main` `6baa50b`).
- **본편** I0 → I1 → S01~S05 → N1 → N3 → S06~S14. I3은 I0에, N2는 SQ3에 합쳤다. 이전 `I3`, `N2` 주소는 I0과 SQ3의 3-1로 이어진다.
- **사이드 퀘스트** 4종을 14개 영역으로 나누고 그림을 먼저 보인다. 이론은 설명 (P)에 영역별로 나온다.
- **문구** 구현 중 Owner가 추가로 지시했다. 화면은 명사형 제목과 평서체만 쓰고, 핵심 질문은 [설계 문서](../../content/mission-stories/main-m09/story-refine-design-v0.1.md#핵심-질문)에만 둔다. 겹치는 문구는 지웠다. 의문문은 이해 확인 문제에만 있다.

| 변경분의 게이트 | 판정 | 근거와 남은 조건 |
| --- | --- | --- |
| STORY_GATE | PASS | 장면 목록의 Owner 승인. 연속성은 작성자가 아닌 에이전트가 검토했다(원고 PASS WITH FIXES → 반영, 문구 변경 뒤 재검토 PASS) |
| VISUAL_DESIGN_GATE | PASS | Owner의 시안 방향 승인 |
| CONTENT_GATE | PARTIAL | 최종 원고의 **Owner 승인** |
| VISUAL_QA_GATE | PASS | 구현하지 않은 에이전트의 판정. 1920×1080, 1440×900, 1280×720 × Dark·Light |
| RELEASE_GATE | 미진행 | Owner의 최종 구현 승인, push, 병합, 배포 확인 |

독립 검토는 구현자와 **같은 모델의 별도 에이전트 2개**(원고, 화면)가 했다. 사람이나 다른 모델의 검토는 아니다.

| 검사 | 결과 |
| --- | --- |
| B5-1 브라우저 검사 | 55/55 통과. 18장면, SQ 14영역, 이동, 복귀, 옛 주소, S14 시뮬레이션, 문체 |
| 전체 브라우저 검사 | 919건 중 실패 76건, 모두 `main`에서도 실패하는 항목(78건). **새 실패 0건.** 문구를 고치기 전 `6581784`에서 실행했고, 이후에는 B5-1 파일만 바뀌어 B5-1 검사만 다시 했다 |
| 단위 테스트 | 998건 중 실패 5건. `main`과 같은 `glossary_visual_contract` 5건 |
| 타입 검사, 웹 빌드 | 통과 |
| 미션 저장소 | 제품 121/121, 시연 31/31, `--auto` 5/5 |

- **기존 실패** `b31-*` 67건, `mission-story-ui-v12` 8건, `b41-story` 1건, `glossary_visual_contract` 5건. 이번에 고치지 않았다.
- **주의** `playwright/mission-learning-entry.spec.ts`를 실행하면 `reports/mission-learning-entry-ux/`의 과거 기록 64개를 덮어쓴다. 커밋하기 전에 되돌린다.
- **남은 사소한 지적(게시본에도 있음)** N3·S06의 C–D 선 끝이 반대쪽 칸에 가깝다. S06의 lru_node 선이 A–B 연결선을 지난다. S10 교환 화살표가 번호에 닿는다. SQ4 4-4의 첫 단계에 빈 줄이 있다.
- **Owner 확인** 미션 학습 페이지(`#/missions/main-M09`)의 「핵심 질문」은 모든 미션이 함께 쓰는 칸이라 그대로 두었다.
- **미검증** 강의장 화면, 실제 학습자의 이해, 화면 낭독기, Chrome 이외의 브라우저, 공식 원문과의 대조, Python 3.8 실제 실행. I0과 I1의 그림은 1280×720에서 스크롤해야 전체가 보인다.
- AI 사전평가 17/17 근거는 그대로이고 다시 실행하지 않았다. 스킬 원본도 바꾸지 않았다([개선 후보](learning-log.md#5-my-tech-story-스킬-개선-후보)).
- WORK_LEVEL: L3 · Claude Opus 5.6 · REVIEW: 같은 모델의 별도 에이전트 2 · USAGE: 미측정
- **다음** ① Owner 최종 구현 검토 ② 승인 뒤 Owner push: `git push origin content/b51-story-learning-refinement` → PR 병합, 배포 확인 ③ 게시된 다음 미션 저장소의 `docs/b51-demo-story-alignment`를 push하고 병합

## 2027-01-02 KST · 게시 뒤 개선: 구성안과 시안

> 작성 당시 기준이다. 이후 승인받아 구현했다(위 기록).

- **상태** 학습자 피드백에 따른 개선의 1~3단계(확인, 구성안, 대표 시안)를 마쳤고 **Owner 검토를 기다린다.** 공개 화면, 게시 원고, 미션 저장소는 바꾸지 않았다.
- **브랜치** `content/b51-story-learning-refinement`, 기준 `main` `942bd0b`. 미션 저장소는 main `6baa50b`를 확인만 했고 브랜치는 시연 안내를 고칠 때 만든다.
- **산출물** [구성안, 사이드 퀘스트 전수 확인, 시안](../../content/mission-stories/main-m09/visual-design/v3/README.md) · [원고 초안](../../content/mission-stories/main-m09/visual-design/v3/manuscript-draft.md)
- **게이트** 게시된 19장면의 판정은 그대로 유지한다. 이번 변경은 장면 목록을 바꾸므로 `STORY_GATE`부터 다시 판정한다.

| 변경분의 게이트 | 판정 | 남은 조건 |
| --- | --- | --- |
| STORY_GATE | PARTIAL | 작성자 이외의 연속성 검토, 장면 목록의 Owner 승인 |
| VISUAL_DESIGN_GATE | PARTIAL | 독립 검토, Owner 방향 승인 |
| CONTENT · VISUAL_QA · RELEASE | 미진행 | — |

- **Owner 결정이 필요한 것** ① 본편 18장면(I3를 I0에 통합)과 19장면(I3 유지) 중 선택 ② N2를 SQ3로 옮기고 N3는 리스트만 남기는 안 ③ 시안 3종의 방향 ④ 나머지 사이드 퀘스트 그림의 범위
- **확인** 시안 36개 상태 문제 0건(PC 3해상도 × Dark·Light × P). 공개 사이드 퀘스트 4종을 열어 23개 절 중 그림이 있는 절이 5개임을 확인. 빌드와 회귀 검사는 `src/`에 변경이 없어 실행하지 않았다.
- **미검증** 독립 검토, 강의장 화면, 실제 학습자의 이해. 기존 미검증 항목(Python 3.8 등)은 그대로이다.
- WORK_LEVEL: L3(장면 목록 변경) · Claude Opus 5.6 단독 · REVIEW: pending · USAGE: 미측정
- **다음** Owner 검토 → 승인된 범위로 게시 원고 반영과 웹 구현 → 독립 시각 QA → 시연 안내 갱신. push: `git push origin content/b51-story-learning-refinement`

## 2026-12-31 KST · 공개 확인과 제작 종료

- **상태** 미션 스토리가 공개되었고 **제작 단계를 종료한다.** 공개 주소: [`#/missions/main-M09/story`](https://hyun02063185-ax-beginner.github.io/codyssey-mission-tech-glossary/#/missions/main-M09/story)
- **병합** [PR #80](https://github.com/hyun02063185-AX-beginner/codyssey-mission-tech-glossary/pull/80) → main `d268daed1492b1e8ed5e9208350f17b996d35fed`(2026-12-31 21:01 KST). 병합된 내용은 작업 브랜치의 마지막 커밋 `c6ebafc`(Owner가 승인한 원고 `ba6d14e`와 화면 `8ade72b` 포함)와 같다. 미션 저장소는 [PR #6](https://github.com/hyun02063185-AX-beginner/Codyssey_B5-1/pull/6) → main `e0eccbe`.
- **배포** GitHub Pages [실행 #173](https://github.com/hyun02063185-AX-beginner/codyssey-mission-tech-glossary/actions/runs/52960897329) 성공. 대상 커밋은 `d268dae`이고 build와 deploy가 모두 성공했다.

| 게이트 | 판정 | 근거와 남은 조건 |
| --- | --- | --- |
| START · STORY · VISUAL_DESIGN · CONTENT · VISUAL_QA | PASS | 기존 판정 유지. 근거는 아래 「정식 웹 통합」 |
| FEATURE_GATE | PARTIAL | Python 3.8 실제 실행만 남았다. Windows PC에도 3.8이 없어(3.13, 3.14만 있음) 강제로 설치하지 않고 미검증을 유지한다 |
| **RELEASE_GATE** | **PASS** (2026-12-31) | Owner 병합, Pages 배포 성공, 공개 사이트의 대표 동작 확인 |

| 공개 사이트 확인 | 확인한 주체 | 결과 |
| --- | --- | --- |
| S14 시뮬레이션의 단계 이동 | GPT | 정상 |
| 사이드 퀘스트에 들어갔다가 돌아올 때 단계 유지 | GPT | 정상 |
| 상세 설명(P) 패널 열기와 닫기 | GPT | 정상 |
| 첫 페이지와 B5-1 스토리 파일(JS, CSS)의 응답 | Claude(HTTP 요청) | 모두 200. 배포된 코드에 route `main-M09/story`가 있음 |

- **확인 범위** 공개 사이트에서는 대표 동작만 보았다. 전체 장면, 해상도, 테마는 다시 검수하지 않았으며 배포 전 결과(아래의 Playwright 40건과 독립 시각 QA)를 재사용한다. GPT의 확인 결과는 Owner가 전달했고 Claude가 화면을 다시 조작하지는 않았다.
- **미완료** 자기 설명 답변 기록, 동료평가, 제출. 공개나 게이트 PASS가 이를 대신하지 않는다.
- **미검증** Python 3.8 실제 실행, 강의장 화면, 화면 낭독기. 아래에 적은 다른 미션의 기존 실패와 실행하지 않은 검사도 그대로 남아 있다.
- **바꾼 것** 이 문서만. `src/`, 원고, 다른 미션, 공통 UI, 스킬 원본은 변경 없음. 그래서 빌드와 회귀 검사는 다시 실행하지 않았다. Notion 미션 카드는 이미 갱신되어 있고 이 기록과 일치한다.
- **다음** ① Owner push `git push origin docs/b51-closeout` → PR 병합 ② 동료평가와 제출. 이후 의견은 **별도의 유지보수 작업**(L1·L2)으로 이 문서에 기록하고 영향 장면만 고친다. 장면 목록이나 순서를 바꾸는 의견만 `STORY_GATE`부터 다시 거친다([시작 게이트 §3](../../docs/mission-guides/mission-start-gate.md#3-미션-생애주기와-승인-게이트)).
- WORK_LEVEL: L1 · Claude Opus 5.6 단독

## 2026-12-31 KST · 정식 웹 통합

> 작성 당시 기준이다. push, 병합, 공개는 이후 끝났다(위 기록).

- **상태** 정식 웹 통합과 독립 시각 QA를 마쳤고 **Owner가 최종 화면과 원고를 승인했다.** push, 병합, 공개는 아직 하지 않았다.
- **Owner 승인** R4의 최종 구성(본편 19장면, SQ 4종, 통합 애니메이션, 시각화)과 정식 게시, 공개 route `/missions/main-M09/story`. Owner가 교육장 Mac에서 직접 실습했다.

| 게이트 | 판정 | 근거와 남은 조건 |
| --- | --- | --- |
| START_GATE | PASS | 기존 판정 유지 |
| FEATURE_GATE | PARTIAL | 남은 것은 **Python 3.8 실제 실행**뿐이다. 이 Mac에는 3.9.6과 3.12.13만 있고 3.8을 실행할 환경이 없어 미검증을 유지한다 |
| STORY_GATE | **PASS** (재판정) | S1 학습자의 직접 실습(미션 `8fbd12d`의 `docs/hands-on-guide.md` §7) · S2 이야기 원고 · S3 GPT의 연속성 독립 검토 · S4 공식 목표 대응표(design §3) · S5와 S6 환경, 사실, 미확인의 구분. 이전 기록은 자기 설명도 조건으로 적었으나 제작 가이드 §8-0의 점검 항목이 아니다. 자기 설명은 **기록 없음**으로 따로 남긴다 |
| VISUAL_DESIGN_GATE | PASS | 승인 기준 R4 `b5eb00a`. 그림은 구현하지 않은 Claude가 [검수](learning-draft-r4-review-1.md)했다 |
| CONTENT_GATE | **PASS** | Owner가 최종 원고 `ba6d14e`(편집 정비와 S13의 실습 결과 포함)를 승인했다(2026-12-31) |
| VISUAL_QA_GATE | **PASS** | [독립 시각 QA](visual-qa-review-1.md) PASS(Q1~Q6, Q8). Q7: Owner가 최종 통합 화면(`8ade72b`)을 승인했다(2026-12-31) |
| RELEASE_GATE | 미진행 | 공개 뒤에 판정한다 |

- **구현** `src/b51Story/`를 새로 만들었다. 공통 `StoryShell`, 테마, 강의 소개를 그대로 쓰고 공통 UI는 고치지 않았다. 문장은 원고 3종을 빌드할 때 읽고, 그림은 승인된 초안에서 옮겼다. `src/App.tsx`에 route를, `src/missionLearning.ts`에 진입 카드를 등록했다. [초안과 다른 점](../../content/mission-stories/main-m09/story-refine-design-v0.1.md#1-7-정식-웹-통합).
- **주소** `#/missions/main-M09/story?screen=S05&step=3`(단계는 1부터). 사이드 퀘스트는 `?screen=SQ1&from=S05&part=1-4`.

| 확인 (2026-12-31, macOS) | 결과 |
| --- | --- |
| `npm run build` | 통과. 추적 중인 데이터 파일 변화 없음. 뒤의 CSS 수정은 타입 검사와 `vite build`로 다시 확인 |
| `playwright/b51-story.spec.ts`(공개용 빌드) | 40건 통과. 23화면 × PC 3해상도 × Dark·Light × 모든 단계와 390×844의 글자 크기·겹침·잘림·원고 일치, P, 인덱스, 장면 이동, SQ 복귀, S14 재생 |
| 승인 초안과 그림 비교 | 24종 96상태 중 의도한 1건(I1의 P 그림)만 다름 |
| 학습 초안 재검사 | 672개 상태 문제 0건, 동작 85건 통과, 상태 값이 미션 코드와 일치 |
| 단위 테스트 | 996건 중 991건 통과. 실패 5건은 모두 `glossary_visual_contract`이며 `5e30772`에서도 실패 |
| 다른 미션 회귀 | B1-1, B2-1, B3-1 일부, B4-1, B4-2, B6-1, 공통 틀, 미션 목록. **이번 변경으로 새로 생긴 실패 없음** |

- **이전부터 실패하던 화면 검사** `b2-1-learning-story` 2건, `mission-story-ui-v12` 8건, `b41-story`의 B4-2 스타일 격리 1건은 `5e30772`에서도 실패한다. `b31-story-map`은 실패한 8건 중 3건을 `5e30772`에서 돌려 모두 같은 실패를 확인했다. 나머지 5건은 같은 검사의 다른 테마·폭이고 따로 비교하지 않았으며, 이 파일은 36건 중 일부만 실행했다. B3-2의 검사는 돌리지 않았다. 어느 것도 이번 범위에서 고치지 않았다.
- **기대값을 고친 기존 검사** 학습 자료가 있는 미션 수 8 → 9(`mission-learning-entry`), 미션 정의 비교에서 `main-m09` 제외(`service.test.tsx`). 둘 다 B5-1 추가에 따른 것이다.
- **바꾸지 않은 것** 시연 프로그램, 제품 코드, 다른 미션, 공통 디자인, 스킬 원본, Notion. AI 사전평가도 다시 실행하지 않았다.
- **Environment** macOS · Herdr 0.9.5 · Codex CLI 0.180.0 `gpt-6.2-sol` high, `read-only` + `on-request` + `--no-daemon`(세션 기록으로 확인)
- WORK_LEVEL: L2 · LEAD: Claude Opus 5.6 · REVIEW: Codex 1회 + 지적 영역 재확인 1회 · USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 옛 회귀 검사를 한 번에 돌려 과부하가 생겨 한 번 다시 나눔. 이 검사들은 `reports/`의 추적 파일을 덮어쓰므로 실행 뒤 되돌려야 한다
- **다음** ① Owner push `git push origin content/b51-story-learning-refine`, 미션 저장소는 `git push origin docs/b51-learner-practice` → ② PR 병합 → ③ GitHub Pages 실제 주소 확인 → ④ `RELEASE_GATE` 판정과 Notion 갱신. 별도로 자기 설명, Python 3.8, 동료평가가 남아 있다.

## 2026-12-31 KST · 정식 게시 준비

- **판정** 게시 원고 후보까지 준비했다. **`STORY_GATE`가 PARTIAL이라 정식 웹 통합은 시작하지 않았다**(시작 게이트 §6 STOP).
- **Owner 승인** 학습 초안 R4의 최종 구성(본편 19장면, SQ 4종, S14 통합 애니메이션, 원고와 시각화)과 정식 게시 진행. 승인 기준은 원격과 일치를 확인한 `b5eb00aee66ff73c341a3773626255d95a1f0d24`이다.

| 게이트 | 판정 | 근거와 남은 조건 |
| --- | --- | --- |
| START_GATE | PASS | 기존 판정 유지 |
| FEATURE_GATE | PARTIAL | 테스트 121/121 통과: Windows 3.14.6(미션 `docs/design/requirements.md`), 3.12.16과 3.13.5(GPT 독립 실행, Notion 미션 카드), macOS 3.9.6(2026-12-31). 모두 에이전트 실행이다. 남은 것은 **3.8 실제 실행**뿐이다. 3.8은 문법 검사만 통과했다 |
| STORY_GATE | PARTIAL | 이야기 원고, 공식 목표 대응표, 연속성 독립 검토, 환경과 사실의 구분은 있다. 미션 `docs/hands-on-guide.md` §7의 **학습자 기록 여섯 항목이 원격 main `e7492be`에서도 모두 `미진행`**이고 `docs/learning-guide.md` §8의 자기 설명 기록이 없다. 콘텐츠 승인과 에이전트 실행은 이를 대신하지 않는다 |
| VISUAL_DESIGN_GATE | PARTIAL | 시안과 장면별 설계가 있고 Owner가 R4 화면을 승인했다. 그림은 구현하지 않은 검토자(Claude)가 검수했다. STORY_GATE가 PASS가 되면 R4를 기준으로 판정한다 |
| CONTENT_GATE | 승인 대기 | 이 기록을 담은 커밋의 원고 3종(`screen-s1.md`, `story-refine-s0-v0.1.md`, `side-quests-s0-v0.1.md`)을 Owner가 확인하고 커밋 SHA로 승인해야 한다 |
| VISUAL_QA_GATE | 미진행 | 공개용 구현이 없다. 아래 확인은 학습 초안에 대한 것이다 |
| RELEASE_GATE | 미진행 | 공개 뒤에 판정한다 |

- **정비한 것** 편집 표시 삭제, 출처와 심화 자료의 링크, P의 제목, 시안 페이지 링크 제거, P 안의 사이드 퀘스트 이동. [바꾼 것 전체](../../content/mission-stories/main-m09/story-refine-design-v0.1.md#1-6-게시-원고-정비). 장면, 순서, 설명 문장, 그림은 R4 그대로이다.
- **비공개 자료** 파일럿 저장소(비공개)로 가는 링크나 언급은 화면에 없다. 설계 문서와 이 기록에는 저장소 이름과 커밋만 남아 있다.

| 확인 (2026-12-31, macOS) | 결과 |
| --- | --- |
| R4와 원고 3종의 줄 단위 비교 | 정비한 항목 말고는 차이 없음 |
| 외부 링크 | 원고 4종의 외부 주소 18개 모두 HTTP 200 |
| 화면 검사(23화면, PC 3해상도 × Dark·Light, 390×844) | 672개 상태 문제 0건. 제목, 본문, 주의, 다음 질문, P가 화면 원고와 일치 |
| 동작 검사 | 85건 통과. 새로 넣은 5건은 편집 표시·시안·비공개 링크가 없는지와 P의 링크로 SQ를 열고 돌아오는지를 본다 |
| 상태 값 재계산 | 미션 `e7492be`와 일치. 미션 저장소 변경 없음 |
| 캡처 육안 확인 | I1의 P, S13, SQ1만. 정비한 문장을 다른 검토자가 다시 보지는 않았다 |

- **정식 통합 계획(시작 전)** B4-2와 같은 구조를 쓴다. `src/b51Story/`를 새로 만들고 `/missions/main-M09/story`를 `src/App.tsx`에, 진입 카드를 `src/missionLearning.ts`에 등록한다. 틀은 `src/missionUI`의 공통 화면을 쓰고 장면 그림과 상태 값은 R4의 것을 옮긴다. 새 공개 route이므로 Owner Gate 영역이다.
- **통합할 때 볼 것** S13의 `학습자 시연 실행 · 확인됨`과 `직접 실습 · 자기 설명 · 미확인`은 학습자의 실제 기록이 생기면 그에 맞게 고쳐야 한다.
- **바꾸지 않은 것** `src/`, `public/`, 공개 route, 미션 저장소와 시연 프로그램, 다른 미션, 공통 UI, 스킬 원본, 승인 시안 파일, Notion. `vite build`는 공개 사이트에 변경이 없어 실행하지 않았다.
- WORK_LEVEL: L2 · LEAD: Claude Opus 5.6 단독(기계적 정비라 Worker 없음) · USAGE: 미측정
- **다음** ① Owner의 직접 실습과 자기 설명 기록 → ② Python 3.8 확인 방법 결정 → ③ 게시 원고 커밋 승인 → ④ 게이트 재판정 뒤 정식 통합과 독립 시각 QA → ⑤ Owner의 최종 화면 확인, push, PR 병합 → ⑥ 공개 URL 확인과 Notion 갱신. push: `git push origin content/b51-story-learning-refine`

## 2026-12-31 KST · 학습 초안 R4

- **요청** Owner가 R3의 전체 19장면을 검토하고 보낸 마지막 개선 의견을 반영한다. 만족한 그림과 흐름은 유지하고 새 장면은 만들지 않는다. 시작 기준은 R3 커밋 `adf805b`(원격과 일치 확인)이다.
- **산출물** [초안과 실행 방법](../../content/mission-stories/main-m09/learning-draft/README.md) · [의견과 변경 목록](learning-log.md#3-콘텐츠-의견) · [장면별 변경과 바꾼 문장](../../content/mission-stories/main-m09/story-refine-design-v0.1.md#1-5-학습-초안-r4의-변경) · [구현 지시서](learning-draft-r4-brief.md) · [독립 검수](learning-draft-r4-review-1.md)
- **장면** 본편 19장면과 SQ 4종, ID와 순서 그대로. 19장면안의 확정은 여전히 Owner 결정이 필요하다.

| 장면 | 바뀐 것 |
| --- | --- |
| I1 | 사용자 → 애플리케이션 → 저장소의 세 층. 사용자의 선은 앱에만 닿음 |
| S02 | 다섯 역과 실패 경로를 `Python 프로세스 하나`로 감쌈. 모듈 이름 표시 |
| N2 | 승인 그림 아래에 인덱스 접근, 참조, 포인터 비교 띠. SQ3에 3-5 추가 |
| S06 | 하단을 **N3의 그림**(배치, 화살표, 단계, 바뀐 참조 수)으로 교체. 키 4개 × 3단계. 첫 예는 N3과 같은 D |
| S07 주제 3 | Code·Data·Heap·Stack 개념도. 세 측정은 `세는 것`으로 구분하고 포함 관계로 그리지 않음 |
| S10 | `다른 시각에 설정` 단계 추가(모두 6단계). P에 `_heapify_up`, `_heapify_down`과 그림의 대응 |

- **게이트** 모든 판정을 바꾸지 않았다(START PASS, FEATURE·STORY PARTIAL, VISUAL_QA 미진행). Owner가 전체 스토리를 검토한 것은 사실로 기록하지만 **직접 실습과 자기 설명은 미확인**이다.

| 확인 (2026-12-31, macOS) | 결과 |
| --- | --- |
| 화면 검사: 23화면, 1920×1080·1440×900·1280×720 × Dark·Light 모든 단계 + 390×844 | 672개 상태 문제 0건(S06은 키와 단계의 모든 조합) |
| 동작 검사 | 80건 통과. S06의 네 키 × 세 단계에서 노드의 `prev`·`next`와 바뀐 참조 수를 실행 결과와 대조. S14와 SQ 복귀 회귀 포함 |
| 상태 값 재계산 | 미션 `e7492be`와 일치. S06의 연결 해제 직후 값은 `_unlink`와 `_link_after` 사이에서 얻음. 미션 저장소 변경 없음 |
| 그림 독립 검수(Claude) | 9건 지적, 모두 수정 확인 |
| 원고 독립 검토(Codex, 읽기 전용) | 필수 7, 권장 3. 모두 반영 |
| 캡처 육안 확인 | 바뀐 6장면(1440 Dark는 S06의 키별 주요 단계, S07 주제 3, S10 새 단계, N2 마지막 단계). 1280 Light 5장면, 1920 P 2장면(S07, S10), S14는 한 단계. 나머지는 자동 검사로 확인 |

- **알려진 점** ① S06, S07 주제 3, S10, N2, N3은 1280×720과 1440×900에서 그림 전체를 보려면 스크롤해야 한다. S06은 글자를 줄이지 않고 여백을 확보하느라 R3보다 그림이 조금 길다. ② S06에서 `lru_node` 화살표는 고른 키에 따라 노드 사이의 연결선을 한 번 가로지른다. ③ P의 코드는 좁은 설명 창에서 가로로 밀어 보아야 하고, S07의 P 첫 문단이 길다. ④ P의 `수정`, `추가` 표시는 남아 있다.
- **미검증** 실제 학습자의 이해, 강의장 화면, Windows에서의 R3·R4 화면, 화면 낭독기, 터치 기기. 메모리 수치는 다시 재지 않고 기존 기록과 대조했다. `vite build`는 `src/`와 `public/`에 변경이 없어 실행하지 않았다.
- **바꾸지 않은 것** 미션 저장소와 시연 프로그램, 다른 미션, UI 정책, 용어 데이터, 공개 route, 승인 시안 파일, 스킬 원본(개선 후보만 [기록](learning-log.md)), Notion.
- WORK_LEVEL: L2 · LEAD/REVIEW: Claude Opus 5.6 · WORKER: Codex `gpt-6.2-sol` high, workspace-write, on-request(구현, 원고 검토, 커밋 없음) · USAGE: 미측정
- **Owner가 볼 곳** 저장소 루트에서 `python3 -m http.server 8511 --bind 127.0.0.1` → [N3](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#N3) 다음에 [S06](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#S06) · [I1](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#I1) · [S02](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#S02) · [N2](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#N2) · [S07](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#S07/2) · [S10](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#S10/4) · [S14](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#S14)
- **다음** ① Owner가 R4를 확인하고 19장면안을 결정 → ② 직접 실습과 자기 설명 → ③ STORY_GATE부터 판정하고 게시 원고 확정. push: `git push origin content/b51-story-learning-refine`

## 2026-12-31 KST · 학습 초안 R3

- **요청** R2를 학습한 Owner의 의견으로 고친다. 그림만 보고 동작 원리와 처리 주체를 알 수 있게 하고, 필요 없는 단계를 없앤다. 학습 초안이며 정식 S2 구현이나 최종 승인이 아니다. 시작 기준은 R2 커밋 `3600f1b`이다.
- **산출물** [초안과 실행 방법](../../content/mission-stories/main-m09/learning-draft/README.md) · [의견과 변경 목록](learning-log.md#3-콘텐츠-의견) · [장면별 변경과 바꾼 문장](../../content/mission-stories/main-m09/story-refine-design-v0.1.md#1-4-학습-초안-r3의-변경) · [구현 지시서](learning-draft-r3-brief.md) · [독립 검수](learning-draft-r3-review-1.md)
- **장면** 본편 19장면과 SQ 4종, ID와 순서는 R2와 같다. 19장면안은 여전히 잠정안(Owner 결정 필요)이다.

| 장면 | R3의 조작 방식 | 바뀐 것 |
| --- | --- | --- |
| I1, S01, S02, S11 | 단계 → **정적 화면** | 흐름과 비교를 한 화면에. I1에 시간적 지역성, S11에 시간축과 삭제 판정 |
| S06 | 단계 → **키 선택 4개** | 해시 계산부터 노드 이동까지 한 화면. 값의 반환과 순서 이동을 나누고 두 O(1)의 조건을 구분 |
| S07 | 단계 → **주제 3개** | 3.1 / 53.1 / 79.7MB가 각각 무엇을 잰 값인지 구분. 개념도와 실측을 나눔 |
| S10 | **단계 5개** | 트리와 배열 유지. `1초 뒤`, `새 알림을 넣는 때`를 별도 실험으로 추가 |
| S14 | **13단계 애니메이션 유지** | 변경 없음. 회귀만 확인 |

- **게이트** 모든 판정을 바꾸지 않았다(START PASS, FEATURE·STORY PARTIAL, VISUAL_QA 미진행). **학습 성취는 미확인**이다. 아래 확인은 정식 시각 QA가 아니다.

| 확인 (2026-12-31, macOS) | 결과 |
| --- | --- |
| 화면 검사: 23화면, 1920×1080·1440×900·1280×720 × Dark·Light 모든 단계 + 390×844 | 609개 상태 문제 0건. 변경 전(R2) 같은 Mac에서는 728개 상태 문제 0건. 상태 수는 단계를 없애 줄었다 |
| 동작 검사 | 69건 통과. S14 재생·정지·이전·다음·초기화, SQ 진입과 복귀, S06 키 선택, 없어진 단계 주소, P |
| 상태 값 재계산 | 미션 `e7492be`와 일치(명령 27개). 미션 저장소 변경 없음 |
| 그림 독립 검수(Claude) | 1차 11건, 2차 7건 지적. 모두 수정 확인. 모두 R3 작업 중 새로 생긴 문제이며 남은 것은 없다 |
| 원고 독립 검토(Codex, 읽기 전용) | 필수 6, 권장 5. 코드와 대조해 반영. `maxmemory=0` 설명만 범위 밖이라 뺐다 |
| 캡처 육안 확인 | 변경한 7장면의 모든 상태(1440 Dark). Light는 1280×720의 첫 화면에서 6장면, 1920×1080은 P를 연 4장면. S14는 두 단계만 보았고 나머지는 자동 검사로 확인 |

- **사실 확인** ① 79.7MB는 RSS가 아니라 Windows `PrivateUsage`(전용 커밋 메모리)의 증가량이다. 53.1MB와는 별도 프로세스에서 GC 조건도 다르게 재었다. 새로 재지는 않았다. ② 지시서의 Redis keyspace 문서 주소는 404여서 `EXPIRE` 명령 문서를 근거로 썼다.
- **도구** `build_states.py`는 macOS의 Python 3.9에서도 저장된다(전에는 3.10 이상 필요). `qa/screens.mjs`는 네 번째 인자로 장면을 골라 나누어 실행할 수 있다.
- **알려진 점** ① S06, S07, S10, S11은 1280×720과 1440×900에서 그림 전체를 보려면 스크롤해야 한다. ② R2에서 Windows에만 나온 1px 넘침 21건은 Mac에서 나오지 않아 이번에도 확인하지 못했다. ③ P의 `수정`, `추가` 표시는 남아 있다.
- **미검증** 실제 학습자의 이해, 강의장 화면, Windows에서의 R3 화면, 화면 낭독기, 터치 기기. 원고 검토의 반영분은 검토자가 다시 보지 않았다. `vite build`는 `src/`와 `public/`에 변경이 없어 실행하지 않았다.
- **바꾸지 않은 것** 미션 저장소와 시연 프로그램, 다른 미션, UI 정책, 용어 데이터, 공개 route, 승인 시안 파일, 스킬 원본(개선 후보만 [기록](learning-log.md)), Notion.
- **Environment** macOS 15 · zsh · Herdr · Codex CLI `gpt-6.2-sol` high, workspace-write, on-request(세션 기록으로 확인) · Claude Opus 5.6
- WORK_LEVEL: L2 · LEAD/REVIEW: Claude · WORKER: Codex(구현, 원고 검토, 커밋 없음) · USAGE: 미측정
- **Owner가 볼 곳** 저장소 루트에서 `python3 -m http.server 8511 --bind 127.0.0.1` → [I1](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#I1) · [S06](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#S06) · [S07](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#S07) · [S10](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#S10) · [S11](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#S11) · S01 · S02 · S14
- **다음** ① Owner가 R3로 학습하고 [반복 기록](learning-log.md)에 결과를 적는다 → ② 남은 의견 반영, 19장면안 결정 → ③ 직접 실습과 자기 설명 뒤 STORY_GATE부터 판정. push: `git push origin content/b51-story-learning-refine`

## 2026-12-31 KST · 학습 초안 R2

- **요청** Owner가 학습하며 준 의견으로 기존 초안을 고친다. 학습 초안이며 정식 S2 구현이나 최종 승인이 아니다.
- **산출물** [초안과 실행 방법](../../content/mission-stories/main-m09/learning-draft/README.md) · [의견과 변경 목록](learning-log.md#3-콘텐츠-의견) · [장면 대응표와 바꾼 문장](../../content/mission-stories/main-m09/story-refine-design-v0.1.md#1-3-학습-초안-r2의-변경) · [구현 지시서](learning-draft-r2-brief.md) · [독립 검수](learning-draft-r2-review-1.md)
- **장면** 20 → **19(잠정안, Owner 결정 필요)**. I2를 I1의 설명으로 옮겼다. 나머지 ID와 순서는 같고 `#I2`는 I1의 설명을 연다. SQ 4종 유지.
- **그림** 새로 그림: I1, I3, S14. 단계를 더함: S07, S08, S09, S12. 승인 그림에 비교 띠를 더함: N3. 승인 시안 v1·v2·s1 파일은 고치지 않았다.
- **S14** 빈 저장소에서 시작하는 13단계. 20B → 33B(처리 중) → user:2 제거 24B → 3초 GET에서 user:1 만료 13B, evicted_keys 1. `build_states.py`가 미션 `e7492be`를 가상 시계로 실행해 만들며, 처리 중인 세 상태는 Store 메서드가 실행되는 순간에 관찰한 값이다.
- **게이트** 모든 판정을 바꾸지 않았다(START PASS, FEATURE·STORY PARTIAL, VISUAL_QA 미진행). **학습 성취는 미확인**이다.

| 확인 (2026-12-31, Windows) | 결과 |
| --- | --- |
| 상태 값 재계산 | 기존 명령 27개 그대로, S14 13프레임과 추가 2건 일치. Store 불변식 통과 |
| 화면 검사: 23화면, 1920×1080·1440×900·1280×720 × Dark·Light 모든 단계 + 390×844 | 728개 상태. 새 문제 0건. 남은 21건은 변경 전에도 같았다(아래) |
| 동작 검사 | 58건 통과. S14 재생·일시정지·이전·다음·초기화·끝에서 멈춤·움직임 줄이기, SQ 절 열기와 복귀(단계·스크롤), `#I2` |
| 원고 독립 검토(Codex, 읽기 전용) | 1차 필수 9·권장 6, 2차 필수 4. 원고와 그림에 반영했다. 2차 반영분은 Lead가 코드와 화면으로 확인했고 검토자가 다시 보지는 않았다 |
| 구현 독립 검수(Claude) | 23건 지적, 모두 수정 확인 |
| 캡처 육안 확인 | 바뀐 장면의 주요 단계(대부분 1440 Dark, Light는 S08·S12·S14). 모든 상태를 눈으로 본 것은 아니다 |

- **알려진 점** ① N1의 `저장한 키`, SQ4의 `지금`이 그림 왼쪽 끝을 1px 넘는다는 검사 결과 21건은 승인 시안의 글자 위치 때문이다. Mac에서는 나오지 않아 글꼴 차이로 추정한다. ② 1280×720에서 S14를 재생하면 명령, 상태 문장, 해시맵, 리스트는 한 화면에 보이지만 힙 배열과 메모리의 아래 66px은 스크롤해야 보인다. ③ P에는 `수정`, `추가` 같은 편집 표시가 남아 있다.
- **미검증** 실제 학습자의 이해, 강의장 화면, 화면 낭독기, 터치 기기, macOS에서의 R2 화면. `vite build`는 `src/`와 `public/`에 변경이 없어 실행하지 않았다.
- **바꾸지 않은 것** 미션 저장소와 시연 프로그램, 다른 미션, UI 정책, 용어 데이터, 공개 route, 스킬 원본, Notion.
- **Environment** Windows 11 · Git Bash, PowerShell 7 · Herdr 0.9.5 · Codex CLI 0.180.0 `gpt-6.2-sol` high(구현 workspace-write, 검토 read-only, 세션 기록으로 확인) · Claude Opus 5.6
- **Owner가 볼 곳** 저장소 루트에서 `python -m http.server 8511 --bind 127.0.0.1` → [I1](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#I1) · I3 · N3 · S07 · S08 · S09 · S12 · [S14](http://127.0.0.1:8511/content/mission-stories/main-m09/learning-draft/#S14)
- **다음** ① Owner가 19장면안과 S14를 확인하고 [반복 기록](learning-log.md)에 다시 본 결과를 적는다 → ② 남은 의견 반영 → ③ 직접 실습과 자기 설명 뒤 STORY_GATE부터 판정. push: `git push origin content/b51-story-learning-refine`

## 2026-12-30 KST · 학습용 웹 초안 구현

- **Owner 결정(D7)** 정식 S2 전에 학습용 로컬 웹 초안을 먼저 만들고, 직접 학습과 시연을 반복하며 고친다. Claude는 Lead와 독립 검수, 웹 구현은 Herdr의 Codex Worker가 맡는다.
- **산출물** [초안과 실행 방법](../../content/mission-stories/main-m09/learning-draft/README.md) · [구현 지시서](learning-draft-brief.md) · [1차 검수와 수정 요청](learning-draft-review-1.md) · [학습·시연 반복 기록](learning-log.md)(시연 개선 후보와 my-tech-story 스킬 개선 후보 포함)
- **내용** 본편 20장면과 SQ 4종. 문장은 원고 md에서 읽는다. S03~S06, N1~N3, I1, SQ1, SQ2, SQ4는 승인된 시안 v2와 V5의 그림을 그대로 불러온다. 나머지 13개 그림은 S1 비교판의 방향에 따라 새로 만들었다. 명령의 응답과 상태는 미션 `e7492be`를 가상 시계로 실행한 값이다.
- **게이트** START_GATE PASS 유지. FEATURE_GATE, STORY_GATE는 **PARTIAL 유지**. CONTENT_GATE, VISUAL_DESIGN_GATE는 최종 판정 전. VISUAL_QA_GATE **미진행** — 아래 검수는 학습용 초안의 확인이며 정식 시각 QA가 아니다. 공개 승인 없음.
- **학습 상태** 시연 프로그램 실행은 확인됨(Owner). **학습 성취는 미확인**이다. 미션 `docs/hands-on-guide.md` §7의 여섯 항목은 여전히 미진행이다.
- **바꾸지 않은 것** 시안 v1·v2·s1, 원고 3종, `src/`, `public/`, 공개 route, 용어 데이터, 미션 저장소와 시연 프로그램, my-tech-story 스킬. Notion은 고치지 않았다.

| 확인 (Claude, 2026-12-30) | 결과 |
| --- | --- |
| 화면 검사: 24화면, 1920×1080·1440×900·1280×720 × Dark·Light 모든 단계 + 390×844 | 630개 상태, 1차 지적 12건 수정 뒤 문제 0건(글자 크기·겹침·넘침·오류·링크·화면 원고 일치) |
| 조작 검사: 승인된 순서, SQ 복귀, 단계 기억, 키보드, 뒤로 가기, 잘못된 주소, 인덱스, P | 31건 통과 |
| 상태 값 재계산 | 명령 27개 일치 |
| 캡처 육안 확인 | 24화면의 대표 단계 일부(약 30장). 모든 단계를 눈으로 본 것은 아니다 |
| 기존 시연 `demo.py --auto`, 제품 테스트 | macOS, Python 3.9.6에서 5/5, 121/121(에이전트 실행) |

- **미검증** 실제 학습자의 이해, 강의장 화면, 화면 낭독기, 실제 터치 기기, 1000×720·360×800, Python 3.8 실행. `vite build`는 `src/`와 `public/`에 변경이 없어 다시 실행하지 않았다.
- **알려진 점** P 패널은 이야기 원고를 그대로 보여 주므로 `수정`, `추가` 같은 편집 표시와 출처 번호가 보인다. 게시 원고를 확정할 때 정리한다.
- **Environment** macOS 15.8.3 · zsh · Herdr 0.9.5 · Codex CLI 0.180.0, `gpt-6.2-sol` high, workspace-write, on-request, `--no-daemon`(세션 기록으로 확인) · Claude Opus 5.6 · 2026-12-30
- WORK_LEVEL: L2 · LEAD/REVIEW: Claude · WORKER: Codex(구현, 커밋 없음) · USAGE: 미측정
- **다음** ① Owner가 초안으로 학습하고 시연하며 [반복 기록](learning-log.md)에 막힌 곳을 적는다 → ② 해당 장면만 고치고 다시 확인 → ③ 직접 실습과 자기 설명 확인 뒤 STORY_GATE부터 정식 판정. push와 main 병합은 Owner 승인 후: `git push origin content/b51-story-learning-refine`

## 2026-12-30 KST · S1 시안 승인 기록

- **Owner 승인(D6)** Owner가 실제 S1 시안 화면을 확인하고 본편 20장면과 독립 사이드 퀘스트 4종의 기존 구성 사용을 승인했다. 승인 기준은 `c77fe2b0a3c9ce98c5ff32e13b57bb26b42e6d49`의 [시안 8종](../../content/mission-stories/main-m09/visual-design/s1/boards.html)과 [설계 대응표](../../content/mission-stories/main-m09/visual-design/s1/README.md)이다. [화면 원고](../../content/mission-stories/main-m09/screen-s1.md)의 장면 구성을 유지하고 v1·v2 그림과 아래 L2 검수 증빙을 재사용한다.
- **Git** `content/b51-story-learning-refine`에 main `639bb14`를 반영한 커밋은 `2310fbd71a07d1f34949701e3f75dab81b4c095e`이다. 승인본과 비교해 `content/mission-stories/main-m09/` 변경 없음. push와 main으로의 병합은 Owner 확인 대기.
- **남은 조건** START_GATE PASS 유지. FEATURE_GATE PARTIAL(Python 3.8 미검증). 미션 e7492be 및 [원격 실습 안내서 §7](https://github.com/hyun02063185-AX-beginner/Codyssey_B5-1/blob/main/docs/hands-on-guide.md#7-학습자-기록) 모두 6항목 미진행으로 STORY_GATE PARTIAL. 직접 실습·자기 설명 확인 후 장면 목록과 VISUAL_DESIGN_GATE를 최종 판정한다. CONTENT_GATE는 게시 원고 문구 승인 확인 대기. S2 구현 및 VISUAL_QA_GATE 미진행.
- **로컬 시안 확인** 저장소 루트에서 `python3 -m http.server 8511 --bind 127.0.0.1` 실행 후 [S1 비교판](http://127.0.0.1:8511/content/mission-stories/main-m09/visual-design/s1/boards.html)을 연다.

## 2026-12-29 · S1 승인 요청 당시 기록

- **Updated:** 2026-12-29 (KST)
- **현재 단계** S1 승인 준비 · content/b51-story-learning-refine · 전용 worktree. HEAD는 `git log -1 --format=%H`로 확인한다.
- **착수 확인** AGENTS.md, Notion 운영 표준 v1.4와 B5-1 카드, S0 기록 확인. 원격 작업 브랜치 7e19c16까지 push 확인. 16b94f2 → 170f45a는 B4-2 PR #78의 73파일이며 B5-1 두 경로와 겹치지 않는다. merge-tree 충돌 없음. 작업 브랜치에만 origin/main 반영(b921c86). main으로 병합하거나 push하지 않았다.
- **판정** START_GATE = PASS 유지 · FEATURE_GATE = PARTIAL(3.8 실제 실행 미확인) · STORY_GATE = PARTIAL(미션 e7492be docs/hands-on-guide.md §7 여섯 항목 모두 미진행) · CONTENT_GATE 및 VISUAL_DESIGN_GATE 정식 판정 보류 · VISUAL_QA_GATE 미진행. AI 실행과 학습자 실습을 분리한다.
- **산출물** [본편 20장면·SQ 4종](../../content/mission-stories/main-m09/screen-s1.md) · [정보 대응표·그림 8종·수치 재현·Owner 요청](../../content/mission-stories/main-m09/visual-design/s1/README.md). 기존 파일럿과 S0 원문, v1·v2 및 심화 A1~A3 유지.
- **L2 검토** Codex 작성, 별도 Codex 검토자 원고·그림 검토와 수정본 재확인. AI가 v1·v2 값 및 Store 두 경로 검증. 20개 ID 순서·연결 19개·P 20개·SQ 4개·화면 원고 링크 확인. 정적 비교판만 Playwright/Chrome으로 1920×1080, 1440×900, 1280×720, 390×844에서 Dark 상세 7개 열기와 Light 닫기 확인. 가로 넘침 0px, 내용 폭 1280/1280/1232/366px. 실제 웹 통합·독립 시각 QA·배포 없음.
- **다음** 학습자 직접 실습과 자기 설명 확인 → Owner가 I2 비교표, 색상, 원고와 시안을 확인한 뒤 게이트별 판정. 비공개 전문 이전은 이번 범위에서 제외. Owner push 명령은 `git push origin content/b51-story-learning-refine`이다.

## S0 당시 기록

- **Notion:** [미션 카드](https://app.notion.com/p/3d462d4e038081219a0fc3358bbdf9f0) · [운영 표준 v1.4](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e). 이번 단계에서는 카드를 고치지 않았다. 카드에는 1차 초안이 push 대기라고 적혀 있으나 `10c20fe`는 push되었다.

## 이력

| 단계 | 커밋 | 내용 |
| --- | --- | --- |
| S0 v0.1 | `10c20fe` (push 완료) | 도입 3장면, 기존 14장면 연결 보강, 사이드 퀘스트 4종 |
| S0 v0.2 | `495befd` (push 완료) | 원고 검토 사항 반영, 대표 시안 V1~V5 |
| S0 v0.3 | `79f0a56` (push 완료) | 해시맵·연결 리스트 설명 보강, N1~N3 추가, 시안 v2 |
| S0 v0.4 | `7e19c16` | 독립 검토의 기술적 표현 지적 반영 |

## 산출물

| 파일 | 내용 |
| --- | --- |
| [story-refine-s0-v0.1.md](../../content/mission-stories/main-m09/story-refine-s0-v0.1.md) | 보강된 전체 이야기 원고 20장면(도입 I1~I3 + 기존 S01~S14 + 추가 N1~N3) |
| [side-quests-s0-v0.1.md](../../content/mission-stories/main-m09/side-quests-s0-v0.1.md) | 사이드 퀘스트 4종의 학습 목표와 원고, 기존 심화 자료 연결 |
| [story-refine-design-v0.1.md](../../content/mission-stories/main-m09/story-refine-design-v0.1.md) | 유지·수정·추가 판단표, 바꾼 승인 문장, 공식 목표 대응표와 **장면별 학습 목표**, 시각화 후보, 출처, 구현·예시·조사 구분, Owner 결정 요청 |
| [visual-design/v2/](../../content/mission-stories/main-m09/visual-design/v2/README.md) | **현재 시안** 11화면의 이미지 69장, v1 대비 변경, 연결 검토, 기술적 정확성 검토, 확인 스크립트. V5는 v1을 그대로 쓴다 |
| [visual-design/v1/](../../content/mission-stories/main-m09/visual-design/v1/README.md) | 대표 시안 V1~V5의 이미지 37장, 학습 목표·설명, **장면 간 연결 검토**, HTML 원본, 값 확인·캡처 스크립트 |

## Owner 승인과 독립 검토

| 구분 | 결과 (2026-12-29) |
| --- | --- |
| Owner 결정 | 본편 20장면의 구성 방향 수용 · 시안 v2의 학습 설명과 시각화 방향 승인 · 사이드 퀘스트 4종 유지 · 다음 단계 진행 승인 · 정식 게이트는 충족 조건에 따라 별도 판정 |
| GPT 독립 검토 | 전체 이야기의 연속성과 학습목표 대응은 적합. 기술적 표현 보완 요청(S05·N1, N2·N3·SQ3, S06·S14, S08, S11·S12). Owner가 전달한 결과를 기록한 것이다 |
| 반영 | 모든 항목 반영. 위치는 [독립 검토 반영표](../../content/mission-stories/main-m09/story-refine-design-v0.1.md#1-2-독립-검토-반영). 반영 결과의 재검토는 하지 않았다 |
| 바꾸지 않은 것 | 장면 목록·순서·제목·핵심 설명, 그림의 구성. 신규 장면 없음 |
| 남은 정합 작업 | S07·S08·S11·S12·S14는 v2 시안이 없다. 비공개 파일럿의 화면과 P 문구는 정식 S1에서 원고에 맞춘다 |

## v0.3에서 반영한 내용

| 지시 | 반영한 곳 |
| --- | --- |
| 해시값 → 인덱스, 두 충돌, 체이닝, 확장, 재해싱 | S03~S05를 해시값 19·27로 다시 씀, V3-1~V3-3 |
| 삭제와 버킷 배열의 유지, 상한 없음 | N1, V3-4. 코드와 실행으로 확인 |
| 축소 정책, 분할 상환 비용 | SQ2 2-5와 시안, SQ1 1-4 |
| 배열의 칸, 떨어진 노드, 필드, 논리적 순서, 찾기 | N2, V4-1 |
| 연결 해제와 재연결, 배열의 이동과 비교 | N3, V4-2 |
| 해시맵과 LRU, GET 단계 조작, O(1)의 조건 | S06, V4-3(GET할 키 선택) |
| Cache-Aside | I1, V1 |
| 최대 횟수·이상적인 예시·실측 평균 구분 | SQ1 1-2, V2 |
| V5 유지 | v1의 V5를 그대로 사용 |

본편으로 옮긴 내용은 SQ2·SQ3에서 줄여 반복을 피했다. 확인용 미션 기준은 `e7492be`이다.

## v0.2에서 반영한 검토 사항

| 검토 사항 | 반영한 곳 |
| --- | --- |
| 최소 힙의 실제 저장 구조는 배열 | S10 핵심 설명·설명, SQ4 4-2, V5 |
| 해시값 충돌과 버킷 인덱스 충돌 구분 | S03, S04, SQ2 2-3, V3 |
| Big-O 비교의 목적과 전제조건 | SQ1 1-2(같은 일로 비교하도록 표 교체), 1-5(전제조건 열), V2 |
| O(1) 이동에는 아는 노드 참조가 필요 | I3, S06, SQ3 3-3·3-4, V4 |
| 해시 계산과 배열 확장의 실제 비용 | S03, S05, S10, SQ1 1-3·1-4, SQ2 2-1·2-4, SQ4 4-2 |
| S07·S10 제목 명사형 | 본편, 판단표 §1-1에 이전 문구 보존 |
| 승인된 시각화·시뮬레이션 유지 | 기존 14장면의 그림은 바꾸지 않음. 신규 그림은 I1과 SQ1~SQ4에만 사용 |

## 시작할 때 확인한 상태 (v0.1)

v0.2 시작 때 다시 확인: `HEAD` = `origin/content/b51-story-learning-refine` = `10c20fe`, `origin/main` = `16b94f2`, 작업 트리 깨끗함.

| 저장소 | 확인한 값 | 지시와 비교 |
| --- | --- | --- |
| 기술용어사전 `origin/main` | `16b94f2` | 일치 |
| Codyssey_B5-1 `origin/main` | `e7492be` (PR #5, 2026-12-28 15:48 UTC 병합, head `5bc4fdd`) | 일치 |
| my-tech-story-b51-pilot `master` | `62ee59d` (비공개 저장소) | 일치 |
| `origin/content/b51-story-draft` | `72317d8` | 일치. 병합하지 않고 읽기만 함 |

- Notion 카드의 "PR 병합 대기"는 이전 상태여서 PR #5 병합 증빙에 맞춰 고쳤다. Owner의 직접 조작 검수 결과는 기록이 없으므로 완료로 쓰지 않았다.
- Codyssey_B5-1 `docs/mission/RESUME.md`에도 "Push 대기" 문구가 남아 있다. 이번 작업의 변경 금지 범위라 고치지 않았다.

## 주요 판단

- v0.3에서 S03~S06의 그림을 교체하는 시안을 만들었다. 파일럿 화면은 고치지 않았다. 아래는 v0.2까지의 판단이다.
- 기존 14장면은 순서·그림·시뮬레이션을 유지했다. 제목 2건과 핵심 설명 2건만 검토 지시에 따라 바꾸고, 10장면의 설명을 보강했다.
- 시안의 색은 공통 UI 기준 v1.4의 토큰만 썼다. 파일럿의 리스트 보라색은 공통 토큰에 없어 결정 요청으로 남겼다.
- 파일럿의 P 패널 전문은 옮기지 않고 위치만 적었다. 파일럿은 비공개이고 이 저장소는 공개이기 때문이다.
- 심화 자료의 "Side 1~3"과 이름이 겹치지 않도록 새 사이드 퀘스트는 SQ1~SQ4, 기존 자료는 심화 A1~A3으로 부른다.
- 새 용어·관계·지도 데이터는 등록하지 않았다.

## 검증

| 확인 | 결과 |
| --- | --- |
| 승인 문장 보존 | S04·S07·S10에서 일부러 바꾼 4건과 v0.3에서 바꾼 S05의 다음 질문 1건을 빼고 제목·핵심 설명·다음 질문이 파일럿 원고와 일치 |
| **v0.4** 규칙 | `v2/check_values.py`에 덮어쓰기, 남는 충돌, 대입 8번, 사용량 0과 2,048칸, LRU 갱신 범위, OOM과 만료 정리, TTL -1·-2와 초기화를 추가해 미션 소스로 실행 확인 |
| **v0.4** 화면·원고 | 420개 화면 재검사 문제 0건, P 문장과 링크 일치. 바뀐 5개 시안의 대표 단계를 직접 봄 |
| **v0.3** 시안의 값 | `v2/check_values.py`로 미션 소스에서 다시 계산해 일치 |
| **v0.3** 시안의 화면 | `v2/capture.mjs`: 3개 해상도 × Dark, Light × 모든 단계·P·GET 키 4종, 420개 화면에서 문제 0건 |
| **v0.3** 시안 이미지 | 작성자가 69장 중 31장을 직접 봄(모든 시안의 대표 단계 포함) |
| **v0.3** 원고와 P | 옮긴 문장이 원고와 일치, 상대 링크와 앵커 확인 |
| 이야기의 상태 변화 | 미션 `Store`와 가상 시계로 S01~S12를 실행해 바이트·LRU 순서·힙·TTL·`evicted_keys` 일치 |
| 사이드 퀘스트의 수치 | 해시값·칸 번호 9개, 비교 횟수, 힙 배열 변화를 미션 소스로 계산해 일치 |
| 시안의 값 | `check_values.py`로 미션 소스에서 다시 계산해 `data.js`와 일치 |
| 시안의 화면 | `capture.mjs`: 1920×1080, 1440×900, 1280×720 × Dark, Light × 모든 단계와 P, 162개 화면에서 문제 0건(역할별 최소 글자, 외곽 1328·내용 1280, 가로 넘침, 글자 겹침, 선과 글자 겹침) |
| 시안 이미지 | 작성자가 주요 단계의 이미지를 직접 보고 겹침과 뜻이 모호한 표시를 고침. 37장 전부를 눈으로 본 것은 아니다 |
| 시안의 P 문장 | 「화면에서 옮긴 문장」 14개가 원고와 일치 |
| 링크 | 저장소 안 상대 링크, 미션 저장소 문서와 절 앵커 확인 |
| 조사 지식 | Redis 공식 문서 8개, RFC 9923, NIST, OWASP 원문에서 해당 문장 확인 |

계산 환경은 macOS, Python 3.9.6이다. 제품 테스트 121건과 웹 빌드는 코드 변경이 없어 다시 실행하지 않았다.

## 미검증

- 독립 검토 지적을 반영한 v0.4의 재검토
- 학습자의 직접 실습·자기 설명, 실제 입문자가 읽었을 때의 이해도
- 실제 강의장 화면에서의 가독성
- 시안의 화면 낭독기 사용, PC 200% 확대, 1000px 미만 화면

## 작업 환경 주의

같은 Mac에서 B4-2 세션이 `~/codyssey-mission-tech-glossary`를 쓰고 있어, 이 브랜치는 별도 worktree `~/codyssey-mission-tech-glossary-b51`에서 작업했다. 다른 환경에서는 브랜치를 받아 이어가면 된다.

## S0 당시 다음 작업 (현재 상태는 맨 위 참조)

1. Owner push: `git push origin content/b51-story-learning-refine`
2. Owner의 직접 실습과 자기 설명 → `STORY_GATE` 판정. 실습은 미션 저장소의 `docs/hands-on-guide.md` §7에 기록한다
3. 남은 [결정 3건](../../content/mission-stories/main-m09/story-refine-design-v0.1.md#6-owner-검토-요청)(3·4·5번)
4. 정식 S1: 화면 원고 작성, 파일럿 화면·P의 문구 정합, `VISUAL_DESIGN_GATE` 판정

웹 구현, 배포, AI 재평가는 하지 않았다.

- WORK_LEVEL: L2 · LEAD_AGENT: Claude Opus 5.6 단독 · REVIEW_AGENT: GPT(연속성·목표 대응 적합, 지적 반영) · SCOPE: `content/mission-stories/main-m09/`와 이 폴더만. 다른 미션·공통 UI·용어 데이터·route 변경 없음 · REUSED_BASELINE: 미션 `ed230c5` 테스트 기록, 파일럿 원고 v1.0 · QA_RUN: 위 검증 표 · CONTEXT_HANDOFF: 이 파일 · USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 공용 체크아웃의 브랜치 충돌로 worktree 재구성 1회, 캡처 스크립트의 비효율로 2분 실행 2회(13초로 개선)
