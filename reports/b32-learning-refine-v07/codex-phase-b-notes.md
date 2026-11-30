# B3-2 v0.7 Phase B 구현·QA

웹 통합 기준 `0956c3c6f9f16fb5480a1a65e7d2e0e45f1fabc8` · `feature/b32-learning-refine-v07`. 설계 §15의 B-0 결정을 구현했다. 전체 14장, Git 6장, Python 10장, 외부 AI 8장이 순서와 질문을 바꿔 공통 단위 17개를 사용한다. Side는 Git 스테이징 4장과 REST·CRUD 5장이다. 26개 시각화를 정적 SVG 2개, 신규 정적 그림 12개, 신규 시뮬레이션 12개로 연결했다. `git diff --exit-code 0956c3c -- content src/data`로 원고·Lab·근거·생성 데이터 보존을 확인했다. [설계](../../content/mission-stories/main-m06/design-v0.7.md) · [원고](../../content/mission-stories/main-m06/learning-v0.7.md) · [B-0 검토](codex-design-review.md)

실행은 `npm run dev:b32-v07`, 검토 주소는 `http://localhost:4178/#/missions/main-M06/story`다.

## 변경 파일

| 범위 | 파일 |
| --- | --- |
| 모드 및 등록 | `package.json`, `vite.config.ts`, `playwright.config.ts`, `src/App.tsx`, `src/b32Story/reviewMode.ts` |
| 원고와 주소 | `src/b32Story/parseLearningV07.ts`, `learningV07.ts`, `routeV07.ts`, `visualDataV07.ts` |
| 전용 화면과 탐색 | `src/b32Story/B32HubV07.tsx`, `B32StoryV07.tsx`, `B32WhereV07.tsx`, `B32LabV07.tsx`, `B32LearningReturnV07.tsx`, `b32V07.css` |
| 전용 시각화 | `src/b32Story/B32VisualsV07.tsx`, `B32VisualPartsV07.tsx`, `B32VisualGitV07.tsx`, `B32VisualAiV07.tsx`, `B32VisualRestV07.tsx` |
| 기존 공유 지점 | `src/b32Story/B32IntegratedApiFigures.tsx`의 근거 상수 export, `B32Lab.tsx`의 선택형 경로·토큰 주입, `B32LabMarkdown.tsx`의 선택형 본문 링크 처리, `B32LearningReturn.tsx`의 전용 lazy 분기 |
| 테스트·기록 | `src/b32Story/learningV07.test.tsx`, `playwright/b32-learning-refine-v07.spec.ts`, 이 파일 |

## 구현 결정과 원고 확인

- v0.7은 전용 슬라이드 마크업을 사용한다. 발표 테마와 인덱스 레이아웃을 공유하고, SVG 두 개는 공통 정적 SVG 로더를 사용한다. 기존 대화형 시각화 렌더러나 하위 덱을 슬라이드에 넣지 않았다. 같은 슬라이드에서 P 또는 인덱스를 여닫을 때 조작 상태를 유지한다. 관점 또는 화면이 바뀌면 해당 시각화 상태가 초기화된다.
- `b32-lab` 복귀 값은 내부 형식 `v07|lab:NN|정규 쿼리|앵커` 또는 `v07|index:행|정규 쿼리|`다. 상세 앵커는 `results`·`b`·`c`만 허용한다. 경로 밖 Lab은 관점을 유지하며 같은 관점 목차로 돌아가는 링크를 사용한다. 이때 Lab 목차에는 현재 관점의 목록 수를 쓰고 기존 9개 전체 합계는 생략했다. 기존 Lab 문장·명령·기록·복사를 공유한다.
- `rest-3`은 요청 미리 보기, 보내기, 상태·CRUD·저장소 변화 요약을 기본 화면에 배치했다. 응답 헤더·본문·저장소 표는 같은 시각화 안에서 펼친다. `validate-exit`의 HTTP 단계와 검증 단계 근거를 구분하고 HTTP 200을 연계한 ①·②에는 수업용 구성 시나리오 표시를 붙였다.
- 원고 366줄에서 기존 비밀값 검사기가 `Bearer` 뒤의 한국어 설명과 다음 인라인 코드 일부를 하나의 인증값 후보로 잡았다. 자격 증명은 아니다. 원고는 그대로 두었다. 허브에서 가져오는 v0.5 안내에는 v0.7 본문에 없는 `함께 실습` 설명이 있으므로 원문 위에 `v0.5 기존 학습 안내와 전제`를 표시했다. [원고 366줄](../../content/mission-stories/main-m06/learning-v0.7.md#L366) · [v0.5 인트로](../../content/mission-stories/main-m06/storyboard-v0.5.md#L25)

## 샌드박스 검증

| 명령·검사 | 결과 |
| --- | --- |
| `node_modules/.bin/tsc -b` | 통과 |
| `node_modules/.bin/vitest run --configLoader runner --no-cache --mode b32-v07 src/b32Story/learningV07.test.tsx` | **40/40 통과**. 26개 시각화 정적 렌더, 경로·파서·주소 오류, 이전 주소 73개, I13 기준 11행, 용어·Lab 왕복 |
| `node_modules/.bin/vitest run --configLoader runner --no-cache --maxWorkers=4` | **668/673 통과**, 49/50 파일. 기존 실패 5건은 `scripts/glossary_visual_contract.test.mjs` 88·144·159·176·212줄. 신규 실패 0 |
| `npm_config_offline=true npm run build` | 공개 빌드·데이터 검증·B2-1 별도 빌드 검사 통과. 추적 생성 데이터 변경 0 |
| `node_modules/.bin/vite build --mode <모드> --outDir <임시 경로> --emptyOutDir` | `b32-v07`, `b32-v06`, `b32-v05`, `b32-v04`, `b32-review` 모두 통과. Vite의 기존 대형 청크 안내는 출력됨 |
| 산출물 문자열 | `b32-v07-learning-index`, `data-v07-visual`, Git 관점 질문 일부, `.v07-slide`는 v0.7 산출물에서만 발견. 공개 및 이전 검토 빌드에서는 0건 |
| `B32_V07=1 PLAYWRIGHT_PORT=4178 node_modules/.bin/playwright test playwright/b32-learning-refine-v07.spec.ts --list` | 1파일 · **22개 수집**. 기존 v0.6 30개 · v0.5 20개 · v0.4 29개 · v0.3 16개 · 공개/기존 69개 수집 |
| 기존 `secret-check.cjs` | 변경 파일 27개에서 검출 0건. 기준 원고는 설명 문구 오탐 1건, 실제 비밀값 발견 0건 |
| 실제 AI API 및 외부 네트워크 | 이번 작업에서 요청 0회. 시뮬레이션은 브라우저 내 데이터와 순수 전이만 사용하며 Playwright 명세는 외부 호스트 요청을 차단하고 0건을 단언 |

Playwright 브라우저 시나리오·캡처·시각 검증은 수집과 구분한다. 1280×720 첫 화면 비율/핵심 결과, 1440×900 조작 위치, 360/390px 가로 넘침, 실제 포커스 이동 및 기존 브라우저 회귀는 Phase C/D에서 확인한다. `mission:ui-check`는 이번 샌드박스 범위에서 실행하지 않아 기존 기준선을 참조한다. Playwright 설정/명세를 별도 `tsc` 대상으로 지정한 시험에는 설치된 Node 전역 타입이 없어 `process` 선언 오류가 났다. 저장소의 `tsc -b` 및 Playwright 수집은 각각 통과했다. [v0.6 기준 QA](../b32-learning-hub-v06/README.md)

Phase D 최종 커밋은 Claude가 만들고, 이후 Owner가 `git push origin feature/b32-learning-refine-v07`을 실행한다.
