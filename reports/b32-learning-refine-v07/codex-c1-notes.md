# B3-2 v0.7 수정 1회차

기준 커밋은 `9f06682`입니다. Claude의 Chrome 검토 기록은 22건 중 18건 통과였으며, 관점 라디오 3건과 Lab 결과 앵커 복귀 1건이 실패했습니다. [Claude 수정 요청](claude-review-1.md), [1차 Playwright 로그](playwright-logs/run1-v07.log)

## R1–R11 반영

| 항목 | 변경 |
| --- | --- |
| R1 | 네이티브 라디오의 클릭 영역을 알약 전체로 넓히고 관점 전환은 입력의 변경 이벤트에서만 처리합니다. URL 전환 중에도 선택이 즉시 표시됩니다. 공통 입력의 최소 너비와 패딩은 허브 라디오에서 재정의했습니다. |
| R2 | 용어 링크가 현재 Lab의 관점·출발점·복귀 단위와 `#results`·`#b`·`#c`를 복귀 토큰에 담습니다. 앵커 이동 직후 클릭 시점에도 브라우저의 같은 Lab 주소로 토큰을 계산합니다. 이전 Chrome 로그에서 앵커 손실을 확인했으며 라우터 반영 전 클릭 가능성을 방어했습니다. |
| R3 | 허브·슬라이드 제목과 P 제목에 프로그램 초점을 유지하고 테두리를 숨겼습니다. 키보드로 버튼·링크·라디오에 이동하면 초점 링이 표시됩니다. |
| R4 | Git과 Python 프로세스 사이에 `stdout`·`stderr` 파이프를 두고 값을 각 출력 변수에 연결했습니다. 별도 운영체제 띠의 점선은 Git 종료에서 `returncode`로 이어집니다. 실행 폴더는 사례 ③·④ 설명에 표시합니다. |
| R5 | API 요청에는 오른쪽, HTTP 응답·응답 추출에는 왼쪽 화살표 띠를 적용했습니다. 연결 실패에는 끊긴 띠와 ‘상태 코드 없음’이 표시됩니다. |
| R6 | 보라색 API 구조 안에 `system`·`user` 내용 상자를 중첩했습니다. 원본 커밋 프롬프트는 물리적으로 한 줄이어서 화면에는 첫 문장과 말줄임표를 표시하고 전문은 P 패널의 펼침 영역에 넣었습니다. |
| R7 | 시각화 근거 띠, 허브의 Side 질문·Lab 관찰에 인라인 Markdown을 적용했습니다. |
| R8 | 허브 제목 띠를 작은 표제·제목·부제 순으로 배치했고, 그래프 라벨에 별도 공간을 배정했습니다. 1000px 이상에서는 관점 알약 네 개를 한 줄에 놓습니다. |
| R9 | 인덱스에 그룹 안에서의 순번과 단위 제목을 표시합니다. 접힌 레일에는 Main과 Side A/B의 짧은 표기를 사용합니다. |
| R10 | `validate-exit`의 첫 배지가 시나리오 ①·②는 ‘수업용 구성 시나리오’, ③은 ‘실제 기록’, ④는 ‘구현’으로 바뀝니다. 각 층의 근거는 유지했습니다. |
| R11 | 현재 경로의 3px 실선 뒤에 강조를 깔고 방향 화살촉을 키웠습니다. 모바일 상단은 조작 세 개와 경로 진행 표시를 두 줄에 배치합니다. |

`context` 화면의 검사 목록은 승인 원고에 맞춰 ‘이메일·인증 토큰·`api_key` 할당’으로 표시합니다. 원고, 기존 원고, Lab 원고, 근거 및 생성 데이터에는 변경이 없습니다. 기존 비밀값 검사에서 변경 파일과 승인 원고를 합친 16개에서 검출 0건을 확인했습니다.

## 샌드박스에서 실행한 검증

| 검증 | 명령 또는 범위 | 결과 |
| --- | --- | --- |
| TypeScript | `node_modules/.bin/tsc -b` | 통과 |
| v0.7 단위 | `node_modules/.bin/vitest run --configLoader runner --no-cache --mode b32-v07 src/b32Story/learningV07.test.tsx` | 47/47 통과. 26개 단일 시각화와 새 앵커·근거·그림 단언 포함 |
| 전체 Vitest | `node_modules/.bin/vitest run --configLoader runner --no-cache --maxWorkers=4` | 675 통과, 기존 5 실패. 모두 `scripts/glossary_visual_contract.test.mjs`의 88·144·159·176·212행 |
| 공개 빌드 | `npm_config_offline=true npm run build` | 통과. B2-1 산출물 검사 포함 |
| 검토 빌드 5종 | `node_modules/.bin/vite build --mode <mode> --outDir /private/tmp/codex-b32-c1-build-<mode> --emptyOutDir` | `b32-v07`·`b32-v06`·`b32-v05`·`b32-v04`·`b32-review` 모두 통과 |
| 번들 격리 | `b32-v07-learning-index`, `data-v07-visual`, `.v07-exchange` 검색 | v0.7 산출물에서만 발견. 공개·구버전 검토 산출물에서 0건 |
| Playwright 수집 | `B32_V07=1 node_modules/.bin/playwright test playwright/b32-learning-refine-v07.spec.ts --list` | 26건 수집. 샌드박스에서 `127.0.0.1` 소켓 열기가 `EPERM`으로 차단되어 브라우저 실행 및 화면 실측은 미수행 |
| 변경 범위 | `git diff --check`, `git diff --exit-code 9f06682 -- content src/data` | 모두 통과 |

## Chrome 재검증 범위

- 기존 실패 4건과 새 단언을 함께 실행합니다. 라디오 가장자리 클릭과 좌우 키, 세 앵커의 즉시 왕복, 제목·버튼 초점, 방향 띠, 동적 배지, 모바일 상단 및 1280×720의 핵심 결과 노출을 확인합니다.
- Chrome 실행 명령은 `B32_V07=1 PLAYWRIGHT_CHANNEL=chrome node_modules/.bin/playwright test playwright/b32-learning-refine-v07.spec.ts`입니다.
- 기준 HEAD는 `9f06682`입니다. 검토와 Claude의 로컬 커밋 이후 소유자 푸시 명령은 `git push origin feature/b32-learning-refine-v07`입니다.

## 수정 2회차

- `rest-3` 본문 필드의 체크박스에 적용되던 공통 입력 너비와 패딩을 재정의해 ‘text 포함’과 ‘done 포함’을 왼쪽에서 체크박스 옆에 배치했습니다.
- 1000px 미만에서 요청·응답 카드에 적용되던 공통 세로 여백을 제거해 ‘가상 요청 보내기’와 응답 상자 사이의 간격을 줄였습니다. 화면 변경은 `b32V07.css`에 적용했습니다.
- `node_modules/.bin/tsc -b` 통과. `node_modules/.bin/vitest run --configLoader runner --no-cache --mode b32-v07 src/b32Story/learningV07.test.tsx` 47/47 통과. 이번 수정의 브라우저 실측은 수행하지 않았습니다.
