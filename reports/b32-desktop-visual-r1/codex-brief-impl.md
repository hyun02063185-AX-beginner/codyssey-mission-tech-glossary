# Codex 작업지시 — B3-2 v0.8 Main 13장면 PC 화면 시범 구현 (r3.1 + 화면 문장 r1.1)

> 작성 Claude (Lead · 독립 시각 QA 담당) · 2026-12-12 · 브랜치 `content/b32-desktop-visual-r1` (PR #63) · 작업 폴더 `C:\Users\user\b32-desktop-visual` · 기준 origin/main `2617963`
>
> **Owner 승인 (2026-12-12):** r3.1 디자인 규격과 권고 시안(Intro A안 U자 포함) 승인 · 화면 문장 정비안 r1.1 승인 · 장면 8 Temperature · 9 Max Tokens는 **V08 전용 표시 문구 수정 허용**(O4 변경). 다만 기존 시뮬레이션의 계산 · 조작 · 기능과 V07 화면은 바꾸지 않는다. 구현은 Codex, 실제 화면 가독성 검수는 Claude가 한다.

## 0. 역할과 금지

- 너는 **구현 담당**이다. 파일을 고치되 다음은 하지 않는다.
  - `git add` · `commit` · `push` · `checkout` · `reset` · `stash`, `npm install`, 네트워크 접근.
  - `vitest` · `vite` · `playwright` 실행. 이 PC의 sandbox에서는 esbuild spawn EPERM으로 실패한다. **시험은 Claude가 sandbox 밖에서 돌린다.** 권한 상승을 요청하지 않는다.
  - `npx tsc -b`는 시도해도 된다. 실패하면 그대로 보고만 한다.
- 이 세션은 `-a never`로 실행한다. 권한 선택(Full Access 등)을 바꾸거나 요청하지 않는다.
- 작업 폴더의 텍스트 파일은 LF로 맞춰 두었다. `git status`에 ` M`이 많이 보여도 내용 변경이 없는 것이다. 실제 변경은 `git diff --stat`으로 본다. 새 파일과 고친 파일은 LF로 쓴다.
- **보호(바꾸지 않음):**
  - V07 CSS(`b32V07.css`)와 V07 컴포넌트의 기본 문구 · 조작 · 접근성 이름.
  - V08 사전 학습(`B32PrereqV08.tsx`, HTTP/REST), Side Quest 화면, 허브(`B32HubV08.tsx`), Lab, 공통 `missionUI/*`(Presentation · GNB).
  - `routeV08.ts`, `App.tsx`, 증거 자료(`content/mission-stories/main-m06/assets/**`), 다른 미션.
  - `learning-v0.8.md`의 Main 13장면 밖(사전 학습 · Side · Lab · 허브 · 흐름 표), 그리고 Main 장면의 해설 · 비교 표 · 출처 · 근거 · 이해 확인 · 용어 · 관련 실습.
  - `visualCasesV08.ts`의 사례 값 · 출처(`src`) · 결과 문자열. r1.1이 고치라고 한 라벨만 바꾼다.
- 공용 `B32LearningIndex.tsx`는 V05~V08이 함께 쓴다. **기존 호출의 동작이 바뀌지 않는 선택 경로(새 prop 등)만** 더한다.
- 계획에 없는 것을 새로 기획하지 않는다. 판단이 필요한 모호함은 멈추지 말고 가장 보수적인 쪽으로 처리한 뒤 보고의 `QUESTIONS`에 적는다.

## 1. 먼저 읽을 것 (이 순서)

1. `AGENTS.md`, `reports/b32-desktop-visual-r1/RESUME.md`
2. `content/mission-stories/main-m06/mockup-v0.8-desktop-r3/README.md`(r3.1 규격 요약, 승인값). 같은 폴더의 `shared.css` · `chrome.js` · `intro.html` · `context.html` · `request-json.html` · `validate-exit.html`은 정적 시안으로, **배치 · 크기 · 패널 동작의 기준**이다. 시안의 문장은 r3 시점 문장이므로 문장 기준으로 쓰지 않는다.
3. `content/mission-stories/main-m06/screen-v0.8-desktop-r1.md`. 화면 문장 정비 r1.1(승인)로, **구현 문장의 유일한 기준**이다.
   - §0: 배치 · 옮긴 문장 규칙.
   - §1: 13장면의 문장표 · 그림 라벨표 · 정보 대응 · 함께 고칠 P 문장.
   - §3: 관점 필드. §4: 구현 방법. §5: Codex 검토 반영.
4. 현재 코드:
   - `src/b32Story/B32StoryV08.tsx` · `parseLearningV08.ts` · `parseLearningV08.test.ts` · `learningV08.ts`
   - `B32VisualsV08.tsx` · `visualCasesV08.ts` · `B32VisualChannelsV08.tsx` · `B32VisualSimulationsV08.tsx` · `B32VisualControlsV08.tsx`
   - `B32VisualAiV07.tsx` · `B32VisualsV07.tsx` · `B32FlowStripV08.tsx` · `B32LearningIndex.tsx` · `b32V07.css` · `b32V08.css` · `b32LearningIndex.css`
   - `playwright/b32-story-v08.spec.ts` · `playwright/b32-public-release.spec.ts` · `src/b32Story/routeV08.test.ts`

## 2. 1단계 — 원고 · 파서 · P · 그림 라벨 (끝나면 보고하고 멈춤)

r1.1 §4-1~§4-5를 그대로 수행한다.

1. **`learning-v0.8.md` Main 13장면.** r1.1 §1의 “정비 후” 열을 반영한다.
   - **질문:** 전체 관점 질문이 바뀐 장면은 관점 질문 표의 `all` 행에 반영한다. 질문을 어디서 읽는지는 코드로 확인한다.
   - **`**설명**`:** 핵심 문장으로 바꾼다.
   - **`**보충**`:** 주의로 바꾼다. 장면 7 · 13은 필드를 지운다.
   - **`**다음 단계**`:** r1.1 문장으로 바꾼다.
   - **발표자 노트:** 장면 1의 “왼쪽에서 오른쪽” 문장을 고친다.
   - **`**화면에서 옮긴 문장**`(새 목록 필드):** 화면에서 **뺀** 원고 문장을 원고 그대로 `- 설명 2: …` · `- 설명 3: …` · `- 보충: …` · `- 보충 2: …` 꼴로 둔다. 라벨은 r1.1 `P↑` 표기를 따른다.
   - **이어받기:** `**이어받기**` 필드와 관점 표의 이어받기 열은 **그대로 둔다**. 화면에 그리지 않고 P에 그린다.
   - **관점 메모:** r1.1 §3의 max-tokens · ai 관점 메모는 `P↑ 관점 메모`로 옮긴다. 관점 표의 메모 칸은 `—`로 바꾸고, 원문은 그 관점에서만 P↑에 보이도록 표현한다(예: `- 관점 메모 · ai: …`). 형식은 보수적으로 정하고 보고한다.
   - **request-json · git 다음:** §3대로 다듬는다.
   - **보호:** B2 규칙(존댓말 어미 금지) 같은 기존 검증을 그대로 통과해야 한다.
2. **`parseLearningV08.ts`.** `화면에서 옮긴 문장`을 Main 전용 목록 필드로 등록한다(`copyKeys` 쪽). 형식(라벨 · 원문, 비지 않음)을 검증하고 `MainCopy`에 넣는다(예: `moved: { label, text }[]`). 모르는 필드가 앞 필드 본문에 섞이지 않게 한다.
   - B1(`이어받기 · 설명은 세 문장 이하`)은 새 배치에서도 뜻이 맞게 둔다. 핵심 문장 1~2개 기준을 더해도 된다.
   - `parseLearningV08.test.ts`의 B1 · B3 관련 단언을 새 배치에 맞춘다. 이미 있는 실패 시험(형식 오류를 잡는 시험)은 지우지 않는다.
3. **`B32StoryV08.tsx` P 렌더링 — 모든 폭.**
   - 화면의 `.v08-lead`에는 핵심 문장(설명)만 그린다.
   - P 맨 위에 `<h3>화면에서 옮긴 문장 (원고 그대로)</h3>`를 두고, 그 아래에 이어받기와 옮긴 문장 목록을 라벨과 함께 그린다.
     - 이어받기는 `selectedQuestion?.carry ?? copy.carry`이다.
     - 옮긴 문장은 관점 전용 항목이면 현재 관점일 때만 그린다.
     - `SceneCopy`로 그려 “전체 관점 장면 n” 링크를 살린다.
   - 그 아래는 현행 P 구성을 그대로 둔다.
   - 옮긴 문장이 하나도 없으면 소제목을 그리지 않는다.
   - 주의(`copy.supplement`)는 화면의 주의 한 줄로 그린다(2단계에서 자리 확정). 관점 메모(`selectedQuestion.note`)는 화면에 남긴다.
4. **V08 그림 라벨 (r1.1 §1 라벨표).**
   - 장면 1 · 2 · 3 · 4 · 6 · 10 · 12는 V08 파일에서 고친다.
   - 장면 3 · 10의 채널 라벨은 P의 `ChannelComparison`도 함께 쓴다. 두 곳이 같이 바뀌는 것이 의도다.
   - 장면 2는 r1.1 표대로 명령 행(③ · ④의 명령 옵션, ④의 라벨)과 ⑤ · ⑥ 새 라벨을 반영한다.
5. **V07 공용 컴포넌트(`B32VisualAiV07.tsx`).**
   - 장면 5 · 7 · 11은 이미 있는 V08 전용 prop(`reviewChecks` · `requestLabels` · `errorBranches` 등) 분기 안에서만 바꾼다.
   - `Temperature` · `MaxTokens` · `DraftVsDiff`에는 V08 전용 prop(문구 묶음)을 더한다. **기본값은 현행 문자열 그대로** 둔다. 그래야 V07 화면이 한 글자도 바뀌지 않는다.
   - 계산식 · 슬라이더 범위와 단계 · 키 조작 · `aria-valuetext`의 수치 계산은 그대로 둔다. 문구가 바뀌는 `aria-valuetext`/표시 문자열은 V08에서만 바꾼다.
   - 장면 8 · 9 · 13은 지금 `B32VisualsV08.tsx` 기본 분기에서 `B32VisualsV07`로 넘어간다. V08에서 직접 그리는 분기를 더해 prop을 전달한다. V07 경로의 렌더 결과는 같아야 한다.
6. **보고 후 멈춤.** §5 형식으로 1단계 RESULT를 출력하고 턴을 끝낸다. Claude가 tsc · vitest를 돌린 뒤 2단계를 지시한다.

## 3. 2단계 — PC 배치 (r3.1)

1. **새 CSS `src/b32Story/b32V08MainLayout.css`.**
   - V08 **Main 장면에만** 루트에 `.story-layout.story-layout--pc`를 붙여 opt-in한다. 사전 학습 · Side에는 붙이지 않는다.
   - 토큰(글자 역할 · 패널 폭 · `--story-dock-min` · Light 필수 테두리 `--line` 대응)은 이 클래스에 둔다. 색은 기존 Presentation/V07 변수를 재사용하고, 새 값은 r3.1 Light 필수 테두리 하나뿐이다.
   - 장면 머리 · 시각화 · 주의 · 출처 · 다음 · 이동에 글자 역할 px(README 표)를 적용한다. 기존 V07/V08 선택자를 `.story-layout--pc` 아래에서 덮어쓴다. `b32V07.css` 자체는 고치지 않는다.
   - 본문 배치 분기는 컨테이너 쿼리(`container: page / inline-size`)로 한다. 줄바꿈 3단계 규칙을 따른다.
   - 상태 표시(건너뜀 등)에 opacity를 쓰지 않는다.
   - 모든 폭(390 포함)에서 가로 넘침이 없어야 한다. 1000 미만은 한 열이다.
2. **페이지 프레임.** 최대 1328, 안쪽 24, 중앙, 바깥 카드 없음, `scrollbar-gutter: stable`.
   - 공용 `.v07-deck:has(.v07-explanation:not([hidden]))` 그리드(`b32V07.css:177~181`)는 Main opt-in 분기에서 무력화한다. P가 열려도 본문 폭이 줄지 않아야 한다.
3. **패널 — `useStoryDock` 훅(새 파일).**
   - 실제 프레임 폭(스크롤바 제외, `getBoundingClientRect().width` 내림)을 ResizeObserver로 잰다. 판정식은 README · `chrome.js` `plan()`과 같다.
     - P: dock/drawer.
     - 인덱스: dock/rail/drawer.
     - 서랍은 하나만 두고, 마지막에 연 것을 남긴다.
   - P와 인덱스 서랍은 `<dialog>` + `showModal()`이다.
     - 열고 닫는 소유자는 하나로 둔다.
     - 모달 ↔ 비모달 전환은 `close()` 뒤 한 번만 연다.
     - body 포털은 쓰지 않는다.
     - StrictMode effect 정리와 스크롤 잠금 복구를 확인한다.
   - 서랍 안에 전환 버튼을 둔다(“학습 인덱스로 전환” / “설명 (P)로 전환”). 서랍 폭은 `min(440px, 100%)`이다.
   - 포커스:
     - 열면 패널 제목으로 간다.
     - Esc · 닫기 뒤에는 연 버튼으로 돌아간다.
     - 레일에서 펼친 인덱스는 Esc로 레일로 돌아간다.
     - 숨은 요소로 포커스를 보내지 않는다.
   - P 키 규칙은 현행과 같다(입력 중 · 조합 중 · 보조키 무시). 모달 인덱스에서 P를 누르면 P로 전환한다.
   - 인덱스 레일은 **현행 묶음 레일**을 쓴다.
   - 인덱스는 `B32LearningIndex.tsx`에 Main 전용 선택 경로를 더해 이 훅의 모드를 따르게 한다. 기존 호출 동작은 바꾸지 않는다.
   - 지금 `storageKey`로 인덱스 고정을 기억하는 동작은 유지 여부를 보수적으로 판단하고 보고한다.
4. **이동.**
   - **위 이동줄:** 학습 인덱스 · 관점 · Main n/13 · 학습 허브 | ← 이전 · 다음 → · 설명 (P). sticky가 아니고, 누르는 높이는 44이다.
   - **아래 이동:** 다음 문장 바로 아래에 둔다. ← 이전: 제목 · n/13 · 다음: 제목 → · 설명 보기 (P).
   - 두 P 버튼 모두 `aria-expanded` · `aria-controls`를 갖는다.
   - 현행 키 조작(←/→ · PageUp/PageDown · P · Esc)과 끝 장면의 `v07-actions`, 복귀 · 안내 알림은 유지한다.
5. **흐름 띠.** Main PC 배치에서는 장면 번호(`장면 n / total`)를 빼고 위치만 보여 준다. Intro에는 흐름 띠를 그리지 않는다. `B32FlowStripV08`에 선택 prop을 더해도 된다. aria-label의 정보량은 유지한다.
6. **장면 구성 순서.** 이동줄 → 흐름 띠 → eyebrow(장면 제목) → 질문 h1 → 핵심 문장 → 시각화 → 주의 한 줄(`주의` 라벨 + 문장) → 출처 한 줄(현행 출처 · 사례 `src` 문구 그대로 + “근거 전문은 설명 (P)” 버튼) → 다음 → 아래 이동 → (목표 되짚기 · 끝 장면 동작은 현행 자리 유지).
   - 출처를 지금 그림 안 `figcaption`에서 옮길 경우, 문구는 그대로 두고 한 곳에만 그린다.
7. **Intro A안(U자 두 줄).**
   - 장면 1 `Overview`를 `intro.html`의 `.loop` 배치로 바꾼다.
     - 윗줄 ①~④ →, 오른쪽 외부 AI 안(세로로 두 줄을 걸침), 아랫줄 ⑤~⑦ ←.
     - DOM 순서와 읽기 순서는 ①→⑦이다.
     - 1000 미만은 세로 한 줄이다.
   - 아래에 실측 diff와 두 초안을 둔다. 내용은 현행 증거 문자열 그대로다.
8. **장면 4 · 6 · 12 배치.**
   - `context.html` · `request-json.html` · `validate-exit.html`의 배치를 기준으로 현행 컴포넌트의 CSS를 맞춘다. 마크업을 시안으로 바꾸지 않는다. 제품 `Segment`(라디오 그룹 · roving tabindex)와 `aria-live=polite` + `aria-atomic`은 그대로 둔다.
   - 나머지 9장면은 같은 규격(글자 역할 · 프레임 · 줄바꿈)을 적용해 1280 이상에서 읽기 좋게만 정리한다. 새 그림을 만들지 않는다.
9. **시험 갱신(실행은 Claude).**
   - `playwright/b32-story-v08.spec.ts`:
     - `:73~81` 이어받기 · 장면 링크 단언은 P를 연 뒤로 옮긴다.
     - 온도 0 출력 · `aria-valuetext` 단언은 V08 새 문구로 바꾼다. 조작 · 검증 단언은 보존한다.
     - 흐름 띠 번호와 단일 P 버튼 단언을 새 구조에 맞춘다.
   - `b32-public-release.spec.ts`: `.bigflow` 등 승인된 변경분 단언만 고친다. 이전 주소 · 용어사전 · Lab 복귀 단언은 보존한다.
   - 새 시험을 더해도 된다(패널 상태: 1920 · 1440 · 1280에서 P · 인덱스 · 동시 열기, 서랍 하나, Esc 포커스 복귀, 본문 폭 1280 유지, 가로 넘침 0).
   - V07 시험 파일은 고치지 않는다.

## 4. 완료 기준 (Claude가 확인)

- tsc · vitest(`src/b32Story`) · Playwright `b32-story-v08` · `b32-public-release` 통과. V07 시험은 변경 없이 통과해야 한다.
- 1920 · 1440 · 1280에서 Main 13장면 × Dark/Light × (기본 · P · 인덱스 · P+인덱스)를 확인한다.
  - 본문 글 폭 1280을 유지한다(1280 뷰포트에서는 스크롤바를 뺀 폭).
  - 가로 넘침 · 잘림 · 겹침 · 토큰 쪼개짐이 0이어야 한다.
  - 패널 모드는 README 표와 같아야 한다.
- 화면 · 그림 · P 문장이 r1.1과 글자 단위로 같아야 한다. 옮긴 문장은 P↑에 원고 그대로 있어야 한다.
- V07 화면과 사전 학습 · Side · 허브 · Lab 화면은 시각적으로 변화가 없어야 한다.

## 5. 보고 형식 (각 단계 끝에 이것만 출력하고 턴 종료)

```
RESULT_BEGIN
STAGE: 1 | 2
FILES: 고친/만든 파일 목록과 한 줄 요약
MANUSCRIPT: learning-v0.8.md에서 바꾼 장면별 필드 (장면 id: 필드들)
PARSER: 새 필드 형식 · 검증 규칙 · 바꾼 시험
V07_GUARD: V07 기본 문구가 바뀌지 않음을 어떻게 지켰는지 (prop 이름 · 기본값)
LAYOUT: (2단계) 훅 · CSS · 인덱스 경로 · 포커스 규칙 요약
TESTS_TOUCHED: 고친 시험과 이유
TSC: 실행 결과 또는 실행 못 함
DEVIATIONS: r3.1 · r1.1과 다르게 한 것과 이유 (없으면 없음)
QUESTIONS: Owner · Claude 판단이 필요한 것 (없으면 없음)
RESULT_END
```
