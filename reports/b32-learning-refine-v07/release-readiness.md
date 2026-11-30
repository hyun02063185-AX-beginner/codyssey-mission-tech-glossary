# B3-2 v0.7 정식 배포 전환

- HEAD: 승인 기준은 `7d40fed1dc6230a2f0e2ad1d024aeb988f0d2f61`입니다. 작업 시작 시 로컬과 원격 feature 브랜치가 이 SHA에서 일치했습니다. 원격 `main`은 기준의 조상인 `e13f3f69e77796dec9194a357a3edd70f4abfd99`였습니다.
- PUSH: `git push origin feature/b32-learning-refine-v07`. 비교 화면에서 이 보고서를 포함한 전환 커밋을 확인할 수 있습니다. [GitHub 브랜치 비교](https://github.com/hyun02063185-AX-beginner/codyssey-mission-tech-glossary/compare/main...feature/b32-learning-refine-v07)
- PUBLIC BUILD: `tsc -b`와 `npm run build` 통과. 공개 빌드에서도 v0.7 원고 검증을 실행합니다. 별도 임시 원고에 미등록 시각화 ID를 넣었을 때 기본 `vite build`가 `validate-b32-v07-storyboard` 오류로 종료됐습니다.
- PUBLIC BROWSER QA: 설치된 Chrome에서 공개 `dist`를 `/codyssey-mission-tech-glossary/`에 서빙해 33/33 통과했습니다. v0.7 회귀 26개와 공개 통합 검사 7개를 실행했습니다. 공개 QA에서 외부 요청과 실제 AI API 호출은 0회였습니다.
- REGRESSION: 검토 모드 Chrome v0.3 16/16, v0.4 29/29, v0.5 20/20, v0.6 30/30, v0.7 26/26 통과. v0.2 대표 검사 2/2와 v0.7 단위 검사 47/47도 통과했습니다. 검토 빌드 5종을 확인했습니다.
- OTHER MISSIONS: 공개 목록 16개, B1-1·B2-1·B3-1·B6-1 상세 → 스토리, B2-1·B3-1 개념지도, 네트워크 기술지도, 용어 상세, 웹툰 이미지 로딩을 확인했습니다.
- KNOWN ISSUES: 전체 Vitest는 675/680입니다. 기존 용어사전 계약 실패 5건은 `scripts/glossary_visual_contract.test.mjs`의 88·144·159·176·212행에서 발생했습니다. `mission:ui-check`에서 기존 `all 21 card links introduce a mission` 실패를 재현했습니다. [기준 QA](README.md#8-신규-qa-및-기존-버전-회귀-결과)
- REVIEW URL: [GitHub 브랜치 비교](https://github.com/hyun02063185-AX-beginner/codyssey-mission-tech-glossary/compare/main...feature/b32-learning-refine-v07). 로컬 공개 빌드 확인 주소는 `http://127.0.0.1:4179/codyssey-mission-tech-glossary/#/missions/main-M06/story`입니다.
- GATE: READY_FOR_RELEASE_MERGE

## 공개 동작과 검증 범위

기존 `#/missions/main-M06/story`에서 승인한 v0.7 허브를 엽니다. 관점별 학습 경로와 Side Quest, `#/missions/main-M06/lab` 및 Lab 01–09, 스토리·Lab에서 용어사전으로 갔다가 돌아오는 경로가 공개 빌드에 연결됩니다. 기존 미션 목록과 상세의 진입 주소를 사용합니다.

공개 Chrome 검증은 전체·Git·Python·외부 AI 관점의 Main 순서, Side Quest A/B, 이전 `scene/screen` 및 `path/step` 주소와 용어 링크, 상세 주소 재로딩, 브라우저 뒤로 가기, Lab 앵커 복귀, 데스크톱·모바일 SVG, Dark/Light와 발표 뷰포트를 포함했습니다. 테스트 서버는 Pages와 같은 저장소 하위 경로에서 일반 공개 `dist`를 제공했습니다. HTML 진입점의 해시가 붙은 JS 파일과 실제 자산·이미지 응답을 확인했습니다.

공개 자산에는 v0.7 화면 청크와 해당 화면·Lab에서 쓰는 SVG 3종의 데스크톱·모바일 판이 들어 있습니다. 이전 스토리 청크와 v0.1–v0.4 원고, v0.6 탐구 원고는 공개 JS에서 발견되지 않았습니다. v0.5 결과 기록과 이전 재현 기록 중 승인된 시각화와 주소 복구에 필요한 데이터는 재사용합니다. 승인 원고, 근거 파일, 생성 데이터, 공개 정적 자산, Pages 워크플로는 승인 SHA 이후 변경되지 않았습니다.

기존 비밀값 검사는 전환 변경과 런타임 원고·근거 7개 및 공개 B3-2 JS 5개에서 검출 0건이었습니다. 전체 과거 자료를 넓게 검사했을 때 나온 4개 파일은 검사기의 테스트 예제 1개와 기존 설명 문구 3개이며 공개 산출물에는 포함되지 않습니다.

전체 Vitest 첫 실행에서 개념지도 검사 1건이 5초 제한 시간에 걸렸습니다. 해당 파일을 기본 제한으로 단독 재실행해 33/33을 확인했고, 전체 재실행에서는 제한 시간을 15초로 두어 기존 실패 5건만 남았습니다.

검토 모드 v0.4의 첫 실행에서는 1280×720 P 패널 초점 검사 1건이 시간 제한에 걸렸습니다. 단독 3회와 전체 29개 재실행에서 통과했습니다. v0.7 검토 모드는 기본 포트가 사용 중이어서 별도 포트 4187에서 독립적으로 검증했습니다.

## 재현 명령

```sh
node_modules/.bin/tsc -b
npm run build
B32_PUBLIC_RELEASE=1 PLAYWRIGHT_CHANNEL=chrome node_modules/.bin/playwright test playwright/b32-learning-refine-v07.spec.ts playwright/b32-public-release.spec.ts --workers=2
node_modules/.bin/vitest run --configLoader runner --no-cache --maxWorkers=2 --testTimeout=15000
```

이전 판 검토는 `B32_REVIEW=1` 및 `B32_V04=1`부터 `B32_V07=1`까지 각 Playwright 모드로 실행합니다. v0.2 전용 검사는 `B32_V02=1`로 구분했습니다. 정식 병합과 Pages 배포는 Owner의 최종 단계입니다. [승인 버전 QA 기록](README.md#8-신규-qa-및-기존-버전-회귀-결과)
