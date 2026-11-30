# B3-2 v0.6 — Codex 인수인계 (웹 구현·기술 검증)

> 작성 Claude Code · 2026-11-30 · 수신 Codex (GPT-6.2-Sol / high, workspace-write, Herdr pane `codex-v06`)
>
> 요구사항 [Owner 지시서 원문](../../../reports/b32-learning-hub-v06/owner-instruction.md) · 설계 [design-v0.6.md](design-v0.6.md) · 경로 원고 [quests-v0.6.md](quests-v0.6.md) · 원본 원고 [storyboard-v0.5.md](storyboard-v0.5.md) · v0.5 계약 [handover-v0.5.md](handover-v0.5.md) (이 문서에 없는 규칙은 v0.5 → v0.4 계약 순서로 따릅니다) · 거버넌스 [AGENTS.md](../../../AGENTS.md) · [학습 운영 정책](../../../docs/mission-guides/learning-operation-policy.md) · [미션 공통 UI 기준](../../../docs/mission-guides/mission-ui-standard.md)

## 1. 작업 정보와 역할

| 항목 | 값 |
| --- | --- |
| 작업 폴더 | `~/codyssey-mission-tech-glossary-b32-v06` (git worktree) |
| 브랜치 | `feature/b32-learning-hub-v06` |
| 기준 커밋 | `ce5d4eb261dde736116f4951f75eec2fac383615` (v0.5 구현) |
| 설계 커밋 | 이 문서를 담은 Claude의 로컬 커밋 (`git log -1 -- content/mission-stories/main-m06/handover-v0.6.md`) |
| 의존성 | `npm ci` 완료(Claude, 2026-11-30). 새 패키지를 추가하지 않습니다. |

| 역할 | 하는 일 | 하지 않는 일 |
| --- | --- | --- |
| Claude Code | 원고·설계·인수인계·RESUME 작성, 교차 검토, Playwright·회귀 실행(샌드박스 밖), **모든 로컬 커밋** | push, 웹 코드 수정 |
| Codex | 설계 검토(B-0), 웹 구현, 단위 테스트·Playwright spec 작성, 샌드박스 안 검증, QA 기록 | commit, push, merge, stash, Claude 소유 파일 수정, 권한 상승 요청 |
| Owner | push, 병합·배포 승인, 권한·범위 변경 승인 | — |

**파일 소유** (같은 파일을 두 에이전트가 동시에 고치지 않습니다)

- Claude 소유: `content/mission-stories/main-m06/quests-v0.6.md`, `design-v0.6.md`, `handover-v0.6.md`, `reports/b32-learning-hub-v06/owner-instruction.md`, `RESUME.md`, `claude-review-<n>.md`, `playwright-logs/`, `screens/`(Claude가 찍은 캡처). 원고 문제는 직접 고치지 말고 검토 파일·답장으로 알립니다.
- Codex 소유: `src/b32Story/` 아래 v0.6 코드와 테스트(새 파일 권장: `B32StoryV06.tsx`, `B32HubV06.tsx`, `parseQuestsV06.ts`, `questsV06.ts`, `routeV06.ts`, `B32RestCrudV06.tsx`, `b32HubV06.css` 등), `playwright/b32-learning-hub-v06.spec.ts`, `reports/b32-learning-hub-v06/`의 `README.md`(QA·최종 보고)·`codex-design-review.md`·`codex-preanalysis.md`, 그리고 `package.json`·`playwright.config.ts`·`vite.config.ts`·`src/App.tsx`·`src/b32Story/reviewMode.ts`·`B32LearningReturn.tsx`·`B32Lab.tsx`·`B32Story.tsx`·`B32IntegratedStory.tsx`·`B32LearningIndex.tsx`의 v0.6 등록·주입에 필요한 **최소 변경**.
- 둘 다 바꾸지 않음: `storyboard-v0.2`–`v0.5`·`lab-guide-*`·`lab-story-mapping-*`·`assets/`(증빙·SVG)·`_tools/`, 다른 미션, 용어사전·지도 데이터, 공통 `src/missionUI/`(꼭 필요하면 먼저 Claude에게 이유를 알림).

## 2. 빌드 모드와 라우트

- 새 Vite 모드 **`b32-v06`**. `package.json`: `"dev:b32-v06": "npm run data:build && vite --mode b32-v06 --port 4177 --strictPort"` — Owner 지시서 §02의 `npm run dev:b32-v06`만으로 4177에서 열립니다(B-0 협의).
- `reviewMode.ts`에 `b32V06`을 더하고 `App.tsx`의 B3-2 Story/Lab 지연 로딩, `B32LearningReturn`의 용어 복귀를 v0.6에 연결합니다. pathname은 v0.5와 같습니다(`/missions/main-M06/story`, `/missions/main-M06/lab/:labId?`). 공개 route 계약 변경 없음.
- `vite.config.ts`의 v0.6 검토 빌드에 v0.5 원고 검증(용어·SVG)과 **v0.6 원고 검증**(§3의 모든 규칙)을 연결합니다. 원고 오류는 빌드 실패로 드러나야 합니다.
- 공개 빌드(v0.2-r1)·`b32-review`·`b32-v04`·`b32-v05`의 동작과 출력은 바꾸지 않습니다. 기존 Playwright가 그대로 통과해야 하고, 공개·v0.5 빌드에 v0.6 원고·허브·I13 청크가 없어야 합니다.

## 3. 원고 형식 계약

`quests-v0.6.md`는 v0.4 원고와 같은 굵은 필드 문법(`**이름** 값`, 필드 하나가 한 문단, 표·코드는 필드 바로 뒤)을 씁니다. 파서는 v0.6 전용으로 만들고 v0.4·v0.5 파서의 검증 규칙은 건드리지 않습니다.

**구획 (H2)** 순서 고정: `학습 허브` · `공식 목표 이름` · `원본 화면 기술 축` · `Main Quest` · `Side Quest` · `Practice Lab — README 한 줄의 여행`.

| 구획 | 필드·규칙 |
| --- | --- |
| 학습 허브 | `허브 부제` · `구조도 원본`(원본 ID 1개) · `구조도 노드` 표(5행: user·python·git·ai·draft, 열 `노드·이름·역할·기술 축`) · `구조도 연결` 표(4행, 열 `출발·도착·방향(한쪽/양쪽)·작은 설명`; git–ai 행 금지) · `구조도 설명` · `기술 축 안내` · `Main 소개` · `Side 소개` · `Practice 소개` · `전체 경로 소개` · `학습 안내` · `강의 안내` |
| 공식 목표 이름 | 표 5행 `목표 1–5 · 짧은 이름` |
| 원본 화면 기술 축 | 표 33행. 화면 ID 집합 = v0.5 원고 33화면과 정확히 같음. 축 ⊆ {git, python, ai}, 1개 이상, `, `로 구분 |
| Main Quest | `경로 제목` · `경로 질문` 후 `### Mnn · 제목` 15개(M01–M15 연속). 단계 필드: `목표`(도입·1–5·정리) · `기술 축` · `원본` · `자료` · `핵심 메시지` · `학습 질문` · `화면 해설`(여러 문단, 다음 필드 전까지) · `이해 확인` · `이어 보기` · 선택 `추가 용어`. 목표 순서 = 도입, 3, 3, 3, 4, 4, 2, 2, 2, 1, 1, 1, 5, 5, 정리처럼 **도입 → 3 → 4 → 2 → 1 → 5 → 정리** 구획 순서 |
| Side Quest | `### SQnn · 제목` 5개(SQ01–SQ05) + `출발 궁금증` · `이어 보기`. 그 아래 `#### SQnn-k · 제목` 정확히 5개(k = 1–5). 단계 필드: `단계`(k 순서대로 `궁금증 발견`·`실제 관찰`·`관련 기술 등장`·`동작 원리`·`미션과 다시 연결`) · `기술 축` · `원본` · `자료` · 선택 `도식`·`근거`·`도식 표`(+ 표)·`코드 비교`(+ 펜스 코드 1개 이상) · `핵심 메시지` · `학습 질문` · `화면 해설` · `이해 확인` · 선택 `추가 용어`·`이어 보기`. 필드 순서는 원고 그대로이며 파서는 이름으로 읽습니다 |
| Practice Lab | `경로 제목` · `이야기` 후 `### Pnn · 제목` 9개(P01–P09). 필드: `Lab`(01–09, nn과 같음) · `기술 축` · `원본` · `관찰 질문` · 선택 `보충` · `이어 보기` |

**읽는 방법 (B-0 협의)** 파서는 Markdown AST(GFM)를 씁니다. H2 = 구획, H3 = Main 단계·Side 퀘스트·Practice 단계, H4 = Side 단계. 필드는 `**이름**`으로 시작하는 문단이며, 그 필드의 값은 ① 같은 문단의 나머지 글, ② 그 뒤에 이어지는 노드들 — **다음 필드 문단이나 다음 제목 전까지** — 입니다. 이어지는 노드는 필드에 따라: `도식 표`·`구조도 노드`·`구조도 연결`·공식 목표·기술 축 표 = 표 1개, `코드 비교` = 펜스 코드 1개 이상(원고 순서·언어 그대로 보존, SQ03-5는 javascript·python·python 3개), `초기 메모` = `json` 펜스 1개, `화면 해설` = 문단 여러 개. 펜스 코드 안의 `**…**`는 필드로 읽지 않습니다. 필드 이름이 같은 구획에 두 번 나오면 빌드 오류입니다.

**값 문법**

- `원본`: `, `로 구분한 v0.5 화면 ID. 모두 존재해야 함.
- `자료`: ` · `로 구분한 토큰. `<원본ID>:figure|table|result|practice`(그 화면에 해당 블록이 있어야 함, 원본ID는 이 단계 `원본`에 있어야 함), `self`(이 단계의 `도식`이 있어야 함), `goals`(Main의 도입·정리에만). Main에서 `practice` 금지.
- `도식`(self): `table`(→ `도식 표` 필수) · `code`(→ `코드 비교` 필수) · `interactive:I13:crud`. `self`가 있으면 `근거` 필수(배지 어휘는 v0.5와 같음: 실제·재현·구현·교육용 예시·교육용 시뮬레이션·미확인).
- `이해 확인`: `<원본ID>`(그 화면의 이해 확인, S4-7은 `Scene 4 이해 확인` 필드) · `<원본ID>:마무리`(그 화면의 `마무리 · 스스로 설명하기`) · `질문 → *답*`(v0.4와 같은 분리 규칙).
- `이어 보기`: ` · `로 구분한 `Mnn` · `SQnn` · `SQnn-k` · `lab:NN`. 모두 존재해야 함. 자기 자신 금지.
- `추가 용어`: `, `로 구분한 용어 ID. 모두 `content/terms/`에 있어야 함(빌드 검증).
- `기술 축`: ⊆ {git, python, ai}, 1개 이상.
- `근거`: v0.5와 같이 `; `로 구분한 배지.
- I13 데이터(SQ03-4만): `도식 표`(11행 기준값) · `표 실행 규칙`(문장) · `초기 메모`(`json` 펜스: `id` 정수·중복 없음, `text` 비어 있지 않은 문자열, `done` 불리언) · `다음 ID`(정수, 초기 메모 최대 `id`보다 큼). 웹 코드에 초기값을 다시 적지 않습니다.

**파생(저장 금지)** 경로 화면 수·위치, 목차, 퀘스트 축 합집합, 목표별 Main 범위, 원본별 경로 사용, 같은 원본을 쓰는 다른 경로, 용어·더 읽기 합집합, 근거 배지 모음, 허브 탭 숫자, Lab 제목·시간·API·키(Lab 원고 표). 웹 코드에 단계 제목·화면 수·축·문구를 다시 적지 않습니다.

## 4. 구현 범위

명세는 설계 §2–§11이 기준입니다. 구현에서 지켜야 할 점:

1. **허브** (설계 §2) — `PresentationSurface` 안, `LearningFocusNav` 재사용, 정보 순서 1–5 고정. 구조도는 HTML 노드 + 장식 SVG 선, Git–외부 AI 선 없음, 360px에서도 3×3. 기술 축 토글(`aria-pressed`)·`전체 보기`·상태 줄(`aria-live`). 탭은 WAI-ARIA tabs. 강조/흐림만 하고 숨기지 않음. 허브 상태는 URL(`hub`·`axis`)에 replace로 반영. 1280×720에서 구조도 전체가 첫 화면에 보임.
2. **단계 덱** (설계 §6.1) — `B32Story` 덱을 재사용하되 **활성 경로의 화면 모델**(단계 → 렌더할 블록·해설·복습)을 한 번 계산해 제목·본문·P·복습·링크·이동에 일관되게 씁니다. 원본 블록은 v0.5와 같은 컴포넌트(`B32Figure`, v0.5 도식 디스패치, `B32LabMarkdown`, `CodeBlock`)로 그립니다. 같은 단계 안 상태 보존(인덱스·P 조작 시 재마운트 금지), 단계 전환 시 초기화. 블록 머리 `원본 S2-3 · 제목` + `원본 화면 보기`.
3. **전체 통합 경로** (설계 §6.3) — v0.5 33화면을 같은 주소·본문으로. 바뀌는 것은 작은 구조도·인덱스 끝 링크·`강의 소개 보기` → 허브·`ret` 복귀 띠뿐.
4. **학습 인덱스** (설계 §6.2) — v0.5 레이아웃(고정 열·레일·drawer·초점·Esc·기록)을 재사용하고 구획·위치·축·관련 학습·끝 링크를 경로에 맞게 주입. 저장 키 `b32-v06-learning-index`. v0.5 모드의 인덱스 동작은 그대로.
5. **작은 구조도** (설계 §6.4) — 허브와 같은 토큰, 현재 축 강조, `aria-label="현재 기술 축: …"`, 1280×720 상단 높이가 v0.5보다 커지지 않게.
6. **Practice 머리** (설계 §8) — v0.6 모드의 Lab 화면·목차에만. Lab 본문은 그대로. P04 보충, Lab 07·08 비용 배지.
7. **URL·복귀** (설계 §10) — v0.6 전용 해석·정규화·생성 함수 하나. 기존 33개 주소·`from=S4-6`·`b32-story=scene=…`·`b32-lab=NN:Sx-y` 그대로 허용. `ret` 한 단계, Lab 통과 시 함께 전달. push/replace 규칙. 잘못된 주소 표. 연속 이동은 최신 해시에서 경로·단계를 다시 읽기.
8. **I13** (설계 §11) — 규칙표·조작·표시 의무·`aria-live`·reduced motion·360px. 네트워크 호출 금지. 원고 SQ03-4 표의 11행을 단위 테스트 기준값으로.
9. 접근성 공통 — 터치 44px, 초점 3px `--accent-focus` 또는 발표 토큰, 색만으로 구분하지 않음, Dark/Light 모두 대비 기준(설계 §2.3)을 실제 렌더 값으로 측정.

## 5. 기존 계약 재확인

- v0.5 모드(`b32-v05`)의 33화면·인덱스·I1–I12·Lab 복귀·주소는 바뀌지 않아야 합니다(v0.5 Playwright 20/20, Vitest v0.5 28/28).
- P 패널·이전·다음·키보드(←/→/PageUp/PageDown, P, Esc)·Dark/Light(`codyssey-presentation-theme`)·함께 실습 복사(원고와 글자 단위 동일)·결과 블록 복사 버튼 없음·용어 링크·잘못된 주소 복구·새로고침·뒤로 가기 — v0.6의 모든 슬라이드(Main·Side·전체)에서 같게.
- 외부 URL·임의 return URL을 복귀 주소로 쓰지 않습니다(공통 UI 기준).

## 6. 테스트와 QA

**단위 테스트 (Vitest, v0.6 전용 파일)**

- 원고: §3의 모든 문법 규칙, 단계 수(Main 15 · Side 5×5 · Practice 9), ID 연속성, Side 단계 이름 순서, Main 목표 구획 순서(도입→3→4→2→1→5→정리), 목표 1–5가 각각 Main 단계 ≥1, 축 어휘, `자료` 블록 존재, `이해 확인` 참조 해석, `이어 보기` 대상 존재, 용어 ID 존재, 구조도 표(5노드·4연결·git–ai 없음).
- 보존: `storyboard-v0.5.md`·`lab-guide-v0.3-r1.md`의 git blob 해시가 기준 커밋과 같음. 33화면 ID 집합 = 원본 화면 기술 축 표 = 전체 경로. 33화면 모두 v0.6 단계의 `원본`에 1회 이상. I1–I12가 Main/Side `자료`로 1회 이상.
- 재사용 대조(설계 §7): 계산한 원본별 경로 사용이 지시서 §12 표를 모두 포함하고, 추가분이 정확히 `S2-4:Main`·`S3-2:Main`·`S3-5:Lab02` 세 개.
- 계산: 위치(`M03` → 3/15, `SQ02-4` → 4/5, `S4-5a` → 22/33), 퀘스트 축 합집합, 목표별 Main 범위(③ = M02–M04 등), 허브 탭 숫자 15·5·9.
- URL: 모든 단계·33화면 주소 왕복(생성 → 해석 → 같은 위치), 설계 §10.3 표의 모든 행, `ret`·`from-lab`·Lab `from`/`ret`·`b32-story`·`b32-lab` 세 형식, v0.5 주소 33개가 v0.6에서 같은 원본을 가리킴, 허브 `hub`·`axis` 정규화.
- 기술 축 필터 상태 전이(설계 §2.4): 기본 → 선택 → 추가 → 해제 → 마지막 해제 = 기본, `전체 보기`, 관련 개수.
- I13: 원고 SQ03-4 표 11행을 `표 실행 규칙`대로(각 행은 초기 상태에서 독립 실행, 두 번째 `DELETE /memos/2`만 직전 행에 이어서) 실행한 결과 — 상태 코드·헤더·저장소 변화가 표와 같고, 본문은 표에 `message`까지 적힌 두 행은 전체 비교, 나머지 오류 행은 `error` 값 비교 + `message` 존재 확인. 초기화, 설계 §11 규칙표의 모든 칸, 삭제된 id 재선택, 필드 생략과 `false` 구별.
- 비밀값: `_tools/secret-check.cjs` 규칙으로 v0.6 원고·설계·인수인계·보고 파일 검사.

**Playwright** `playwright/b32-learning-hub-v06.spec.ts`. `playwright.config.ts`에 `B32_V06=1`이면 `--mode b32-v06`, 기본 포트 4177, 기존 서버 재사용 금지(v0.5의 `B32_V05` 방식). 외부 요청은 모두 차단하고 0건을 단언합니다.

- 허브: 정보 순서(제목 → 구조도 → 탭 → 시작 → 목표)의 DOM·시각 순서, 1280×720에서 구조도가 첫 화면 안, 5노드·4연결·Git–AI 선 없음(SVG 경로 수·끝점), 노드 토글·복수 선택·마지막 해제·`전체 보기`·키보드(Tab·Enter·Space)·`aria-live`, 탭 전환(←/→), 강조/흐림 개수, `hub`/`axis` URL replace(뒤로 가기가 허브 이전 페이지로), 공식 목표 5개·초안 안내·실습 안내, `전체 33화면` 링크.
- 경로: Main M01→M15 이전·다음·키보드·`n / 15`, Side 각 퀘스트 1→5와 마지막 화면 처리, 단계 선택, 인덱스 위치 동기화(이동 후·직접 주소 후·새로고침 후), 작은 구조도 현재 축.
- 복귀: Main→Side→Main, Main→Lab→Main, Side→Lab→Side(→Main), 단계→원본 화면→단계, 스토리→용어→스토리, Lab→용어→Lab. 각 동선에서 새로고침·뒤로·앞으로.
- 주소: 기존 33개 직접 주소(제목·`n / 33`), 설계 §10.3의 잘못된 주소, `from=S4-6` 기존 Lab 복귀.
- 화면 안 상태: I7 슬라이더·I11 값·I12 한도·I13 저장소를 바꾸고 인덱스·P를 열고 닫아도 유지.
- I13: 원고 표 11행 조작, 초기화, 표시 의무, 360px.
- 화면: 360·390·1000·1280·1440 폭 × Dark/Light에서 허브·대표 단계(M01·M08·M09·SQ03-4·SQ02-4)·전체 경로·Lab 04의 문서 가로 넘침 0, P·인덱스 동시 사용(1280 레일, 1440 둘 다), drawer 초점 가두기·Esc·복귀, 발표 화면 상단 높이(1280×720, v0.5 대비).
- 캡처: `B32_V06_QA_OUTPUT`이 있으면 그 폴더에 허브(1280·1000·390·360 × Dark·Light, 축 선택 상태 1장 포함), M03·M08·SQ03-4·전체 S4-6·Lab 04. 최소 수로.

**회귀 (Claude가 샌드박스 밖에서 실행)**

```sh
B32_V06=1 PLAYWRIGHT_PORT=4177 B32_V06_QA_OUTPUT=reports/b32-learning-hub-v06/screens npx playwright test playwright/b32-learning-hub-v06.spec.ts
B32_V05=1 PLAYWRIGHT_PORT=4176 npx playwright test playwright/b32-learning-index-v05.spec.ts
B32_V04=1 PLAYWRIGHT_PORT=4175 npx playwright test playwright/b32-integrated-v04.spec.ts
B32_REVIEW=1 PLAYWRIGHT_PORT=4174 npx playwright test playwright/b32-learning-cycle.spec.ts
npx playwright test playwright/b32-story-web.spec.ts playwright/b32-lesson-v02.spec.ts playwright/b32-flow-preview.spec.ts
```

- `npx tsc -b`, `npm run build`, `npx vite build --mode b32-v06 --outDir <tmp>`, `npx vite build --mode b32-v05 --outDir <tmp>`, `npx vite build --mode b32-v04 --outDir <tmp>`, `npx vitest run`.
- 기준 결과: v0.5 20/20 · v0.4 29/29 · v0.3 16/16 · 기존 B3-2 69/69 · Vitest 580/585(실패 5 = `scripts/glossary_visual_contract.test.mjs`) · `npm run mission:ui-check`의 `all 21 card links introduce a mission` 실패. v0.6 테스트 추가로 Vitest 총수는 늘어납니다. **기존 실패와 신규 실패를 구분**해 기록합니다.
- 빌드 산출물 대조: 공개·`b32-v05`·`b32-v04` 빌드에 v0.6 원고 문자열(예: `README 한 줄의 여행`)·I13 코드가 없음.
- 변경 범위: `git diff --stat ce5d4eb -- . ':!content/mission-stories/main-m06' ':!src/b32Story' ':!playwright/b32-*' ':!reports/b32-learning-hub-v06'`와 파일별 이유.
- `npm run data:build`가 추적 파일을 바꾸면 되돌리지 말고 목록만 보고합니다.

**샌드박스 제한 (사전 분석 재확인)** Codex 샌드박스에서는 `listen EPERM`(Vite 서버)·Chromium 실행 실패로 Playwright 시나리오가 돌지 않습니다. Codex는 spec을 작성하고 `--list`로 수집만 확인합니다. Claude가 샌드박스 밖에서 실행해 로그를 `reports/b32-learning-hub-v06/playwright-logs/`에 남깁니다. 다른 명령이 막히면 **권한 상승을 요청하지 말고** 막힌 명령과 오류를 QA 기록과 답장에 적어 주세요.

**QA 기록** `reports/b32-learning-hub-v06/README.md` — 위쪽은 v0.5 QA 기록 형식(검증 SHA, 명령과 결과, 폭별 확인, 기존/신규 실패, 미검증), 맨 끝은 지시서 §19의 최종 보고 항목(Claude가 Phase D에서 채움).

## 7. 금지

- commit, push, merge, 배포, 브랜치 생성·삭제, `git stash`.
- 실제 AI API 호출, API 키 입력·저장, `--dangerously-bypass-approvals-and-sandbox`, 전체 디스크 접근·권한 상승 요청.
- 다른 미션 콘텐츠, 공통 엔진·`missionUI` 대규모 개편, 공개 빌드 동작, PR #53(`feature/b32-flow-navigator-v02`)·v0.2–v0.5 브랜치, 실제 B3-2 프로그램, 새 npm 패키지, 실제 서버 구축.
- 게임 점수·보상·완료율·학습자 추적.

## 8. 진행 절차와 상태 기록

1. **설계 검토 (Phase B-0)** Codex가 원고·설계·이 문서를 읽고 `reports/b32-learning-hub-v06/codex-design-review.md`에 `문제 / 제안 / 질문`을 적습니다. 특히: ① 데이터 중복(파생값 저장 여부) ② 콘텐츠 보존(원본 블록 재사용 방식, v0.5 파서 재사용) ③ URL 호환(§10 표, `ret` 한 단계로 지시서 §14 동선이 모두 되는지) ④ 반응형(360px 3×3 구조도, 1280×720 첫 화면) ⑤ 접근성(토글·탭·live) ⑥ P 패널(원본 해설 묶음의 길이·초점) ⑦ 경로 복귀 ⑧ `B32Story` 공유 파일 변경의 v0.5 회귀 위험과 최소 침습 방법 ⑨ 원고 문법의 파싱 모호성. 문제가 없으면 “구현 진행 가능”이라 적고 Claude에게 한 줄로 답합니다.
2. **협의** Claude가 원고·설계를 고치거나 답을 적고 커밋합니다. 이후 확정된 원고 커밋이 웹 통합 기준입니다.
3. **구현 (Phase B)** 전체 범위를 한 번에 구현합니다. 화면마다 멈추지 않습니다.
4. **교차 검토 (Phase C)** Claude가 실제 화면을 보고 `claude-review-<n>.md`로 한 번에 전달합니다. 추가 수정 사이클은 최대 2회.
5. **최종 QA (Phase D)** Codex가 §6을 실행하고 QA 기록을 완성합니다. Claude가 Playwright·회귀를 실행·확인한 뒤 로컬 커밋합니다. Push는 Owner가 합니다.

| 단계 | 담당 | 대상 커밋 | 상태 | 메모 |
| --- | --- | --- | --- | --- |
| A 설계·원고 | Claude | 설계 커밋 | PASS | 자체 검토 [설계 §16](design-v0.6.md#16-자체-검토-phase-a) |
| B-0 설계 검토 | Codex | `0f4bd3a` | PASS (협의 완료) | [검토](../../../reports/b32-learning-hub-v06/codex-design-review.md) 문제 8 · 질문 3 → 아래 “B-0 협의 결과” |
| B 구현 | Codex | 원고 `b61f55a` | PASS | 체크포인트 `0389724` |
| C 교차 검토 | Claude ↔ Codex | [검토 1](../../../reports/b32-learning-hub-v06/claude-review-1.md) · [검토 2](../../../reports/b32-learning-hub-v06/claude-review-2.md) | PASS | 2회 사용(R1–R11·F1–F7). 미해결 없음 |
| D 최종 QA | Codex → Claude | 최종 커밋 | PASS | Playwright v0.6 30/30 · v0.5 20/20 · v0.4 29/29 · v0.3 16/16 · 기존 69/69 · Vitest 신규 실패 0 ([QA](../../../reports/b32-learning-hub-v06/README.md)) |
| Push · 병합 | Owner | — | 대기 | `git push origin feature/b32-learning-hub-v06` |

**진행 기준** workflow.md의 GPT 독립 콘텐츠 검토와 Owner 원고 승인 후 웹 통합 순서는, Owner가 2026-11-30 v0.6 지시서 §16·§20에서 Phase A–D를 중간 승인 없이 연속 진행하도록 지시해 이번 작업에 한해 바뀌었습니다(v0.4·v0.5와 같은 방식). 독립 콘텐츠 검토는 Claude↔Codex 교차 검토로 대신하고, GPT 독립 검토와 Owner 원고 승인은 최종 게이트 `READY_FOR_OWNER_PUSH_AND_REVIEW`에서 Owner가 판단합니다. 이 웹 통합은 Owner 승인 전의 **검토 모드 구현**이며 공개 빌드에 노출하지 않습니다. B3-2 v0.6 한정 인트로 UI 대체(허브)는 지시서 §01·§06의 Owner 승인 예외입니다(공통 UI 기준 v1.2의 예외 기록 요건: 승인자 Owner · 2026-11-30 지시서 · 대상 브랜치 이 브랜치).

**B-0 협의 결과 (Claude, 2026-11-30)** Codex [설계 검토](../../../reports/b32-learning-hub-v06/codex-design-review.md)의 문제 1–8과 제안을 모두 받아들여 원고·설계·이 문서를 고쳤습니다.

1. **Lab 안 앵커** 같은 Lab의 `#results`·`#c`·`#b` 링크에 검증된 `from`·`ret`을 다시 붙입니다. 이전·다음·목차는 출발점을 버립니다(설계 §8).
2. **주소 복구** 화면 키 중복은 다른 형식이 단일·유효할 때만 그것으로, 아니면 허브. 1024자 초과는 허브. `?path=main`만 = 허브 Main 탭. 보조 키 오류는 그 키만. 용어 복귀 값 오류는 링크 없음. canonical·용어 복귀 주소는 같은 함수(설계 §10.3 표 확장).
3. **흐림 금지** opacity·filter를 쓰지 않고 면 색·테두리 두께·`선택됨`/`관련` 글자·`aria-pressed`로 표현(설계 §2.4).
4. **허브 글 출처** 5번 영역 1–9의 출처를 확정: v0.5 `question`·`goals`·`draftDefinition`·`learningGuide`(전제 포함) 원문, v0.6 학습 안내·강의 안내·전체 경로 소개, F1 `all` 그림(기존 자산), Practice 탭에 v0.5 `practice` 원문. 테스트는 지정 위치까지 확인(설계 §2.1).
5. **I13 조작** 필드 `포함`+값으로 생략과 `false` 구별, 삭제된 id 재선택, 표 실행 규칙 명시, 400 문구 두 개를 원고 표에 기록(원고 SQ03-4·설계 §11).
6. **I13 데이터와 파싱** `초기 메모`(json 펜스)·`다음 ID`·`표 실행 규칙`을 별도 필드로 옮기고, AST 읽기 규칙·`근거` 구분·`코드 비교` 순서 보존을 §3에 명시.
7. **SQ03 결론** “REST API를 사용했다”를 확인된 사실(HTTPS·JSON 외부 AI API를 사용하는 클라이언트 개발)과 **추정**(목표의 REST 표현을 넓게 해석)으로 나눴습니다.
8. **포트** `dev:b32-v06`에 `--port 4177 --strictPort`. RESUME 실행 예도 맞췄습니다.

질문 답: ① Side 안에서 다른 퀘스트로 가도(인덱스·`다음 탐구`) `ret` 유지, Main·전체로 건너가면 교체(설계 §10.2). ② Lab은 Practice 머리 + 기존 목차가 인덱스 역할, 슬라이드 인덱스는 두지 않음, Lab 머리 링크 뒤 복귀는 브라우저 뒤로 가기(설계 §8). ③ 발표 높이는 전체 경로 같은 화면·같은 상태에서 GNB 위쪽~첫 본문 시작을 v0.5와 비교, Main·Side는 위치 영역 높이 ≤ v0.5 위치 띠+요약(설계 §12).

**웹 통합 기준 원고**는 이 협의 결과를 담은 Claude 커밋입니다(`git log -1 -- content/mission-stories/main-m06/quests-v0.6.md`).
