# B4-1 미션스토리 — 상태·재개 기록

> 이 파일은 B4-1(`main-m07`) 학습 콘텐츠의 **진행 상태와 재개 정보**다. 승인·병합·공개 기록이 아니다. 형식은 [미션 시작 게이트 §7](mission-start-gate.md#7-환경-독립-재개-계약).

## 현재 상태

| 항목 | 값 |
| --- | --- |
| Updated | 2026-12-03 · **S8 정식 배포 확인·제작 종료** — Pages 배포(`f146015`) 성공, 실제 공개 사이트 56항목 확인 실패 0, `RELEASE_GATE = PASS`(아래 S8). 직전: S7-R 배포 전 회귀 검증 재개(Windows) |
| 미션 | B4-1 — 컴퓨터가 알아서 자기 상태를 점검하게 만들기 · 저장소 ID `main-m07` |
| 후속 작업 | 미션 개념지도(독립 신규 제작) — [b4-1-concept-map-status.md](b4-1-concept-map-status.md) |
| Notion | [S0 교육 시나리오 기획 v0.1](https://app.notion.com/p/42962d4e038081dfac41d7b803fea213) · 표준 [v1.3](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e)(2026-12-02, Git 반영은 표준 브랜치 `7f40f2d`) |
| 미션 저장소 | [Codyssey_B4-1](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1) `main` `76571114afaa03983cab33016fa9b5d047e1a6e2` (읽기 전용 참조) |
| 이 저장소 | **공개 기준** `main` `f1460155f9dccbf305526b00d85832df01da4287`(PR #56 병합) · S8 기록 branch `docs/b41-s8-release-record`(base `f146015`) · **제작 당시** branch `docs/b41-pilot-design-guide`(병합 완료) · base `42fa1306854595977d682d3095b00af97b314988`(S2-P3 확대, 시각 설계 승인 리비전) · HEAD = 이 파일을 담은 커밋 · 계보 `content/b41-story-s1-design`(S1) → `feature/b41-visual-first-pilot`(S2-P1) → 이 브랜치(S2-D·S2-P2·표준 v1.2·S2-P3·S2-P4) · 표준 문서 PR용 `docs/mission-standard-v1.2-ui-v1.3`(별도 worktree) |
| 단계 | **제작 종료 · 정식 공개 중**(2026-12-02 Pages 배포 확인). 이후 학습자 피드백은 표준 v1.3 §1-B 14의 **유지보수**로 관리 · 공개 경로 `#/missions/main-M07/story` 인트로 + 13장면(`?scene=1`~`13`) · 미션 소개 `#/missions/main-M07`의 미션 스토리 카드로 진입 · 개발용 미리보기 `/__preview/b41-p1`·`dev:b41-p1` 제거 |
| 게이트 | `START_GATE = PASS` · **`STORY_GATE = PASS`** · **`CONTENT_GATE = PASS`**(화면 원고 r4) · **`VISUAL_DESIGN_GATE = PASS`** · **`VISUAL_QA_GATE = PASS`** · **`RELEASE_GATE = PASS`**(S8 배포 후 확인) — 근거 아래 S8·S7-R·S7 · **`B41_STORY_RELEASE_COMPLETE`** |
| Push / 병합 / 공개 | B4-1 PR #56 **병합 완료**(2026-12-02 14:47 UTC, merge `f146015`, head `db1e9b6`) · Pages 배포 run `46906761710` 성공(배포 SHA `f146015`) · 표준 PR #57 병합(`b637ce9`) · **S8 기록 커밋은 Owner push 대기**(branch `docs/b41-s8-release-record`) |
| GPT·Owner 검토 | 전체 기록은 아래 S6 "검토 기록 정리" |

### v1.4 공통 디자인 적용 (2026-12-13~, 유지보수)

| 단계 | 상태 |
| --- | --- |
| 설계 | 13장면 계획 · 대표 시안(장면 5 · 7 · 9) · Codex 독립 검토 2회 — [design-plan.md](../../reports/b41-story-v14/design-plan.md). **Owner 승인 2026-12-13, 커밋 `d4624bc`, O1~O12 권고안 채택, `VISUAL_DESIGN_GATE = PASS`** |
| 공통 셸 보완 C1~C9 | PR #66 병합(`deca0e3`) |
| B4-1 본편 적용 | **구현 · 독립 QA 완료, Owner 화면 승인 대기** — 브랜치 `feat/b41-story-v14`(기준 `deca0e3`). `CONTENT_GATE = PASS` · `VISUAL_QA_GATE = PASS`(Claude 독립 QA) · 신규 회귀 실패 0. 기록 [reports/b41-story-v14-impl](../../reports/b41-story-v14-impl/RESUME.md). 병합은 GPT 검토 · Owner 화면 승인 뒤 |

### 학습 경험 개선 (2026-12-19, 유지보수)

- START_GATE = PASS — Notion 미션 카드·운영 표준 v1.4, PR #67(merge `db6efb9`), 기존 승인 원고 및 STEP 대응표, 수행 내역서·실제 monitor.sh(`76571114`) 확인. 공식 원문 전문은 미보관 상태로 유지.
- Owner 실습 피드백에 따른 영향 범위 L2. 기준 `98257631ad8bd0fcf2298986dbb8d771c7973654`, 브랜치 `feature/b41-story-learning-refinement`. 장면 수·순서·제목·주소 유지. STEP 0~2 보존. 진입 설명과 STEP 3~11, 전체 정리의 화면 원고·시각화를 개선한다.
- 화면 설계 방향: 제공 자료 → 교육생 구현 → 기존 도구 → 구축 완료 후 검증. STEP 3 파일 권한표, STEP 4 Ubuntu 파일 트리, STEP 5 설정값 전달 경로, STEP 6~9 실행 수명·점검 순서·결과물 구분, STEP 10 매분 시간축, STEP 11 파일 이동·삭제 화살표, 전체 운영 흐름. Owner 작업 지시를 이번 개선 방향의 기준으로 적용한다.
- 담당: Codex 단독(Owner 지정), Herdr 교육장 Mac. 기존 독립 승인 기준을 재사용하며 변경 화면의 최종 독립 검수는 Owner 검토 대상으로 남긴다.

#### Owner 검수용 결과

| 학습 질문 | 화면에서 확인할 수 있는 답 |
| --- | --- |
| 제공 Agent와 monitor.sh의 차이 | 인트로·STEP 6~7 — Agent는 제공된 실행 파일로 지속 실행, monitor.sh는 교육생이 개발하고 한 번 점검한 뒤 종료 |
| 같은 그룹인데 권한이 다른 이유 | STEP 3 — monitor.sh의 소유자 agent-dev는 rwx, 소유 그룹 agent-core의 agent-admin은 r-x, agent-test는 --- |
| Agent에 환경변수가 전달되는 경로 | STEP 5 — 요구 변수의 이름 확인 → 설치 경로·포트 선택 → 설정 파일 → 실행 셸 export → Agent가 상속. monitor.sh는 설정 파일 직접 읽기 |
| Agent 종료 후 점검 | STEP 7~8 — 프로세스·포트 FAIL 이후 일반 흐름에서 방화벽·자원 점검, 기록, 최종 판정까지 실행 |
| 종료 코드와 로그 기록 | STEP 8~9 — 종료 코드 0·1·2는 요청한 쪽에 반환, 로그는 기록 단계에서 측정값 한 줄을 남김 |
| cron 자동화 | STEP 10 — Agent가 멈춰도 매분 monitor.sh 실행 요청, 상태 판정·로그 기록은 monitor.sh 담당 |
| logrotate 관리 | STEP 11 — 9 MiB 이상이면 기존 .9 삭제, .1~.8 이동, 활성 → .1, 새 활성 생성. 1일 1회 검사, 최대 10개 |

- 근거 대조: B4 미션 저장소 승인 증빙 SHA `76571114`의 `docs/b4-1-official-alignment.md`, `docs/b4-1-final-evidence.md` §2.3~2.11 및 `bin/monitor.sh` 실제 처리 순서. 기존 실측 S3~S10의 값·링크 유지. STEP 9의 새 비교 예시와 STEP 10의 이해용 시간축은 실측과 별도 표시.
- 보호 범위: STEP 0~2의 장면 코드, `simulation.ts`, `usePlayback.ts`, 공개 경로, 공통 StoryShell, 다른 미션, 용어사전·개념지도 및 B4-1 미션 저장소 변경 없음.
- QA: `npx vitest run src/b41Pilot src/missionUI` 124 PASS(그중 B4-1 77) · `npm test` 944 PASS / 5 FAIL / 1 SKIP — 기준 SHA의 별도 worktree에서도 같은 `scripts/glossary_visual_contract.test.mjs` 5건 실패 재현(신규 실패 0) · `npm run build` PASS(기존 chunk 크기 경고) · B4-1 Playwright 전체 38 PASS(PC·좁은 화면 및 Dark/Light, P·이동·시뮬레이션 포함) · 공개 빌드 route 시험 4 PASS.
- 화면: PC 1920×1080·1440×900·1280×720, Dark/Light 렌더·조작 및 P 접근 자체 검증. 시각화 콘텐츠 폭 1280·1280·1217px, 가로 넘침 없음. 1000×720·390×844·360×800 최소 동작 검사. PC 1440×900 기준 주요 장면 전체 캡처:

| 장면 | Dark | Light |
| --- | --- | --- |
| STEP 8 · 장애+경고 시험 입력 | [PNG](../../reports/b41-story-learning-refinement/step-8-dark.png) | [PNG](../../reports/b41-story-learning-refinement/step-8-light.png) |
| STEP 10 · 기본 시간 흐름 | [PNG](../../reports/b41-story-learning-refinement/step-10-dark.png) | [PNG](../../reports/b41-story-learning-refinement/step-10-light.png) |
| STEP 11 · 격리 순환 관계 | [PNG](../../reports/b41-story-learning-refinement/step-11-dark.png) | [PNG](../../reports/b41-story-learning-refinement/step-11-light.png) |

- 학습 정책·역할·근거 및 화면 문장 배치 자체 점검 완료. Codex 단독 작업 지시에 따라 독립 시각 QA와 초견 학습자 이해 확인은 Owner 검수에서 진행한다. 변경 화면 Owner 승인 전 main 병합·배포 대기.
- GATE = READY_FOR_OWNER_REVIEW · WORK_LEVEL L2 · LEAD_AGENT Codex 단독 · REVIEW_AGENT Owner 대기 · REUSED_BASELINE PR #67(v1.4) 및 실제 미션 증빙 `76571114` · USAGE 미측정.

### STEP 11 "처음부터 채우기" 보기 추가 (2026-12-19, 유지보수)

- 배경: Owner 동료평가 준비 중 피드백. 기존 STEP 11은 보관본 9개가 이미 찬 상태에서 한 번 순환하는 모습만 보여 줘, 번호가 생성 순서인지 오래된 순서인지 헷갈렸다. 보관본이 없는 상태부터 `.1`~`.9`가 차고 10번째 순환에서 `.9`가 삭제되는 흐름을 추가한다.
- 기준 `main` `a5813c8`(PR #72 병합), 브랜치 `feat/b41-scene12-fill-from-empty`. 영향 범위: `Scene12.tsx`, `simulation.ts`(`rotationFill` 추가, 기존 함수 변경 없음), `copy.ts`(보기 이름·단계 문구 추가), `b41Story.css`(`.b41v-fill-*` 추가), 테스트 2개 파일. 장면 수·순서·제목·주소·화면 원고 본문(`screenCopy.ts`)·다른 장면 변경 없음.
- 화면: 격리 시험 환경에 `보기` 선택(처음부터 채우기 · 한 번 순환)을 추가하고 처음부터 채우기를 기본으로 둔다. 20단계 재생(채움·순환 교대), 9 MiB 묶음마다 `#번호`를 붙여 같은 묶음이 `.1`→`.9`로 이동하다 삭제되는 과정을 표시한다. 기존 한 번 순환 보기와 운영 실측(S8·S10) 보기는 그대로다.
- 근거 표시: 이해용 예시임을 출처 줄과 화면에 명시. 최대 10개 유지는 격리 회귀 기록 작업 21(14회 연속 순환), 묶음당 "약 석 달"은 화면 원고 보충 설명의 추정치(하루 약 90~105KB)를 그대로 쓰고 "추정"으로 표시.
- `VISUAL_DESIGN_GATE = PASS` — Owner가 채팅에서 시안을 보고 "적용하자"로 승인(2026-12-19). 배치·기본 보기·추정 표시는 Claude 권고안(새 보기로 추가, 기본 보기, 추정 표시)을 적용.
- QA(Claude 구현자 자체 검증): `npx tsc -b` PASS · `npx vitest run src/b41Pilot src/missionUI` 128 PASS(신규 4) · `npx vitest run` 948 PASS / 5 FAIL / 1 SKIP(기존 `scripts/glossary_visual_contract.test.mjs` 5건과 동일, 신규 실패 0) · `npm run build` PASS · B4-1 Playwright 39 PASS(신규 1, PC 1920×1080·1440×900·1280×720 및 1000×720·390×844·360×800, Dark/Light) · 1440·1280·1920·390에서 가로 넘침 없음.
- 화면 캡처: [1440 Dark · 순환 10회](../../reports/b41-scene12-fill/step-11-fill-1440-dark-rotation10.png) · [1920 Light · 순환 6회](../../reports/b41-scene12-fill/step-11-fill-1920-light-rotation6.png) · [390 Dark · 순환 10회](../../reports/b41-scene12-fill/step-11-fill-390-dark-rotation10.png)
- 남은 단계: 구현 담당 이외의 독립 시각 검수(`VISUAL_QA_GATE`)와 새 화면 문구 검토는 Owner 검수에서 진행. Push는 Owner가 수행.
- GATE = READY_FOR_OWNER_REVIEW · WORK_LEVEL L1 · LEAD_AGENT Claude · REVIEW_AGENT Owner 대기.

### 최종 스토리 개선 (2026-12-21, 유지보수)

- START_GATE = PASS · Notion 운영 표준 v1.4 및 B4-1 S0 카드, 기존 승인 원고·13장면·STEP 대응표, Owner 최종 개선 작업지시서 및 승인 인포그래픽 확인. 기준 main `3d5d77c9ebb033843641063876244098885a3ada` (PR #73), 작업 브랜치 `content/b41-final-story-refinement`. WORK_LEVEL L2 · Lead Codex (교육장 Mac). 장면 수와 기존 공개 주소·상하단 이동·학습 인덱스·PC 공통 프레임 유지.
- 실제 실습 근거: B4 승인 증빙 `76571114` 및 [실습안내서](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1/blob/fe0207567cbcbcddaed9261bf4fe76b84c1794f4/docs/peer-review.md) STEP 6~11, Owner 동료평가에서 확인한 시스템 메모리·논리 CPU 사례.

| 범위 | 개선 사항 |
| --- | --- |
| STEP 0 | 기존 장면 유지 |
| STEP 1~3 | TCP 연결·SSH 사용자 인증 구분, 일반 계정 로그인 가능성, incoming/outgoing/routed 통신 방향, 운영·개발·테스트 계정 역할 |
| STEP 4 | 기존 Ubuntu 파일 트리와 monitor.sh 750 소유자·소유 그룹·계정별 권한표 연결, 실제 시연 역할 명시 |
| STEP 5~6 | 환경변수 상속, TCP LISTEN, Ubuntu 내부 반복 부하 및 Agent 자체 기록 |
| STEP 7 | pgrep Agent PID·ss 포트 소유 PID 일치 확인과 Ubuntu 시스템 자원 점검 구분. 15GiB·논리 CPU 5개는 동료평가 실측 사례 |
| STEP 8~9 | Agent 실행 중 임시 MEM 임계값 1% 선택을 추가. S6-A 측정값을 기준값과 비교한 이해용 예시로 HEALTHY/exit 0 + WARNING 표시. 장애와 오류 우선순위, 운영 로그에 측정값만 누적, 자동 알림·복구 미구현, 별도 이벤트 로그 가능성 |
| STEP 10 | 환경 구축에서 이미 활성화된 cron의 독립적인 매분 점검, 종료 후 PID:N/A 누적, 예외 시나리오 선택 제거 |
| STEP 11 | 처음부터 채우기 20단계만 유지, 재생·일시정지·한 단계·초기화, 10번째 순환 삭제, 하루 한 번 9MiB 검사·최대 10개, 10MB 여유 용량 및 1KiB 별도 실습, 운영 실측 펼치기 |
| 전체 정리 | Owner 승인 PNG로 교체, 이미지 클릭 시 새 탭 원본 조회, 대체 텍스트, 타이머와 그룹 관계 보완 |

- 이미지: 다운로드 원본을 `~/Downloads/b41-summary-infographic.png`로 저장하고 `src/b41Pilot/b41-summary-infographic.png`에 동일 바이트로 등록(1672×941, SHA-256 `2a637375ccdbc2418ddeb3654e5acc73b6bc57b75440abb87bbeef7c126fa8ee`). Vite 자산으로 빌드된다.
- QA: `npm run build` PASS(기존 청크 크기 경고), B4-1·공통 미션 UI Vitest 129 PASS. 전체 `npm test` 949 PASS / 5 FAIL / 1 SKIP. 실패 5건은 `scripts/glossary_visual_contract.test.mjs`의 기존 실패로 기준 main의 해당 파일 및 필요 자산을 임시 디렉터리에 추출하여 15건 중 동일 5건 실패를 직접 재현했다.
- Chrome Playwright B4-1 38개 항목 PASS(병렬 실행 37 PASS, 응답 대기 중인 B4-2 스타일 격리 1건은 단독 재실행 PASS). 1920×1080·1440×900·1280×720 PC와 1000×720·390×844·360×800 좁은 화면에서 Dark/Light 전 장면 기본·조작·인덱스·P 상태를 검사했다. 인포그래픽 원본 크기와 종횡비, 가로 넘침 없음, 새 탭 열기, 학습 인덱스 STEP 링크, logrotate 20단계·재생/일시정지/초기화·운영 증빙, B4-2 로딩 전후 B4-1 렌더 일치 및 B3-2 등 기존 라우트를 확인했다. 공개 빌드 경로의 검증: Vite preview 공개 경로 4 PASS · PNG 1672×941 로딩 및 HTTP image/png 응답, 빌드 자산 SHA-256 원본과 동일 확인.
- 실제 렌더 자체 검수: 1440×900 Chrome에서 변경 장면 2~13 Dark/Light 각 12장면을 개별 캡처. 1440 기준 시각화 폭 1280px, 원본 PNG 비율 유지. 주요 장면 캡처는 아래와 같다.

| 장면 | Dark | Light |
| --- | --- | --- |
| STEP 4 · 파일 및 권한 | [PNG](../../reports/b41-final-story-refinement/scene-05-dark.png) | [PNG](../../reports/b41-final-story-refinement/scene-05-light.png) |
| STEP 7 · 점검 대상 | [PNG](../../reports/b41-final-story-refinement/scene-08-dark.png) | [PNG](../../reports/b41-final-story-refinement/scene-08-light.png) |
| STEP 8 · 임시 임계값 경고 | [PNG](../../reports/b41-final-story-refinement/scene-09-dark.png) | [PNG](../../reports/b41-final-story-refinement/scene-09-light.png) |
| STEP 11 · 열 번째 순환 | [PNG](../../reports/b41-final-story-refinement/scene-12-dark.png) | [PNG](../../reports/b41-final-story-refinement/scene-12-light.png) |
| 전체 정리 · 인포그래픽 | [PNG](../../reports/b41-final-story-refinement/scene-13-dark.png) | [PNG](../../reports/b41-final-story-refinement/scene-13-light.png) |

- 보호 범위: STEP 0, 공통 StoryShell, 미션 소개·라우트, B4-2 등 다른 미션, 용어사전·개념지도 및 실제 B4-1 미션 저장소. 변경 범위는 B4-1 소스·테스트·위 캡처 및 이 상태 기록.
- GATE = READY_FOR_OWNER_REVIEW · 구현자 자체 검증 완료. 독립 시각 검토 및 Owner 최종 검수 대기. 작업 브랜치 push 후 Owner 결정 전 main 병합·배포 대기.

### START_GATE 판정 근거 (2026-12-01)

PASS — 미션 ID(`main-m07` ↔ B4-1), 확인 가능한 요구사항(B4 `docs/b4-1-final-evidence.md` 필수 13항목 PASS·S1~S10 PNG 20장), Notion S0 페이지, 두 저장소, 현행 정책(AGENTS·게이트·UI v1.2·workflow·학습 운영 정책 v1.1), Owner 목표(S0 중심 질문)가 연결됨. Notion S0가 S0 기획 착수를 PASS로 판정했고 이 S1 초안 작성을 지시함.
남은 제약 — 공식 미션 원문 전체 미보관, Owner 학습 체크포인트 없음, 0~7강 학습 통과 미확인 → 원고에 지어 넣지 않고 [설계 §9](../../content/mission-stories/main-m07/design-s1-v0.1.md#9-미검증결정-필요)에 미검증으로 둠.

## 산출물

| 파일 | 내용 |
| --- | --- |
| [design-s1-v0.1.md](../../content/mission-stories/main-m07/design-s1-v0.1.md) | 학습 목표, S0 7장면 → 10장면 편집 판단, 장면별 질문·시각화·사실, You Are Here 구조도, 개념지도 범위, Side 후보, 미검증·결정 필요, 정책 §7 기획 체크 |
| [story-s1-v0.1.md](../../content/mission-stories/main-m07/story-s1-v0.1.md) | 인트로 + 10장면 화면 문장·그림 표기·확인 질문·강사 노트·근거 태그 (r2.1 — S4 이후에도 사실·근거 원본) |
| [story-steps-v0.1.md](../../content/mission-stories/main-m07/story-steps-v0.1.md) | **S4** STEP 0~11 연속형 기준 원고 (Story First) |
| [s4-official-alignment-v0.1.md](../../content/mission-stories/main-m07/s4-official-alignment-v0.1.md) | **S4** 공식 목적·필수 요구 13·보너스·학습 포인트 ↔ STEP 대응표, 확인 필요 목록 |
| [s4-scene-restructure-v0.1.md](../../content/mission-stories/main-m07/s4-scene-restructure-v0.1.md) | **S4** 진단, 13장면안(권장)/10장면안, 장면별 연결·재사용·시뮬레이션 판단, 공통 변경 |
| [story-first-amendment-proposal-v0.1.md](story-first-amendment-proposal-v0.1.md) | **S4** 제작 회고(1~4차)와 공통 제작 가이드 개정안 — 효력 없음 |
| 이 파일 | 상태·재개 |
| `mission-start-gate.md` 외 진입 문서 5개 | Notion 표준 v1.1 표기·효율화 한 줄(최소 보강) |

**변경하지 않음:** `src/`·`data/`·`public/`·`scripts/`·`playwright/`·설정, 기존 `content/mission-stories/*`, 용어·개념지도·분야 지도 데이터, UI v1.2, B4-1 미션 저장소.

## 다음 작업 — S2-P4 이후 (2026-12-02)

| 순서 | 담당 | 작업 | 게이트 |
| --- | --- | --- | --- |
| 1 | Owner | S2-P4 커밋 push · 표준 문서 브랜치 `docs/mission-standard-v1.2-ui-v1.3` push 후 PR 생성 여부 결정(병합은 별도 승인) | (문서 PR) |
| 2 | GPT → Owner | [원고 r2](../../content/mission-stories/main-m07/story-s1-v0.1.md) 수정 부분(장면 2·5·6·7·8·9) 검토 → 원고 승인 | `CONTENT_GATE` |
| 3 | Owner | [S3 구현 지시서](../../content/mission-stories/main-m07/s3-implementation-brief-v0.1.md) 검토 · 공개 라우트 등록 시점(Owner Gate) | S3 착수 |
| 4 | Codex → Claude | 사전 검토 1회(모바일 배치안 포함) → 지시 확정 → 장면 묶음별 구현 | — |
| 5 | Claude → Owner | Playwright 6뷰포트 × Dark·Light, 시안 대비, L1~L6 → Owner 실제 화면 | `VISUAL_QA_GATE` |

<details><summary>이전 다음 작업 표 (S2-P3 확대 시점, 보존)</summary>

### 다음 작업 — S2-P3 확대 이후 (2026-12-02)

| 순서 | 담당 | 작업 | 게이트 |
| --- | --- | --- | --- |
| 1 | Owner | S2-P3 확대 커밋 push → [10장면 시안](../../content/mission-stories/main-m07/visual-design/s2-p3/README.md) 검토: 대표 장면 r2(3·5 보완)와 **새 시각화 유형 6종**(단계 진행 4, 임계값 막대 6, 출구·한 줄 해부 7, 시간축 반복 8, 전·후 비교 9, 복귀 정리 10) 승인 여부 | 전체 장면 `VISUAL_DESIGN_GATE` (D6) |
| 2 | GPT | r2·확대 시안 독립 검토(D5) — 특히 장면 8·9·10과 라벨(실측·회귀 기록·해석) | D5 |
| 3 | Owner | [UI 기준 v1.3 확정안](mission-ui-standard.md#신규-story-강의-화면-v13) 최종 승인 | UI v1.3 효력 |
| 4 | Claude | 표준 문서만 담은 PR 브랜치 준비(아래 §표준 문서 main 반영) — Owner 지시 후. 파일럿 코드 제외 | (문서 PR) |
| 5 | Claude → GPT → Owner | 승인 시안에 맞춘 원고 개정(아래 "원고와 다른 곳" 7건) → 수정 부분 검토 → 원고 승인 | `CONTENT_GATE` |
| 6 | Codex → Claude → Owner | 승인 시안·원고 기준 구현 → 구현 담당 이외 6뷰포트 검수 | `VISUAL_QA_GATE` |

장면 7·10 구현 시기, 공개 라우트·자료 카드 등록은 Owner Gate로 남는다.

</details>

<details><summary>이전 다음 작업 표 (S2-P3 대표 시안 시점, 보존)</summary>

### 다음 작업 — B4-1 S2-P3 (표준 v1.2 적용, 2026-12-02부터 효력 · Git 문서 main 병합은 Owner 최종 검토 후)

S2-P1·S2-P2는 텍스트 설계서(S1 설계·S2-D 개선 설계)를 기준으로 구현해 시각 시안 승인 단계가 없었다. S2-P3는 표준 v1.2의 [시각 게이트](mission-story-production-guide.md#8-시각-설계검수-게이트-표준-v12)를 처음 적용한다.

**S2-P3 범위 (Owner 지시 2026-12-02):** 대표 장면 **1·3·5**의 실제 시각 설계 시안. B4-1 GitHub 0~7강의 기존 구조도·관계도·순서도를 우선 활용한다(S2-P1 인벤토리·S2-D 31개 판정 재사용). 기존 파일럿 구현(`src/b41Pilot/`)과 검증 기록은 보존하고 바꾸지 않는다. **대표 시안 Owner 승인 전에는 전체 장면 구현을 하지 않는다.**

| 순서 | 담당 | 작업 | 게이트 |
| --- | --- | --- | --- |
| 1 ✓ | Claude | 장면 1·3·5의 재사용 원본 확정(장면 1 = 1강 시각자료 ①, 장면 3 = 3강 §3-2 + RW matrix, 장면 5 = 5강 §3-1 구조도 2 — 위 인벤토리) · 장면 × (질문·형식·원본·조작 UI 종류·텍스트/표 예외 근거) 표 · S2-P2 캡처를 [가이드 §5-1](mission-story-production-guide.md#5-1-강의-화면대형-pc-디자인-판정-필수) L1~L6로 판정해 바꿀 점을 근거화 | D1·D2 |
| 2 ✓ | Claude (+ Codex 독립 검토) | 시안 3개 — HTML/SVG, **1920×1080과 1280×720 틀**, Dark 기준, 구현 코드 아님. 장면 1 정적 구조도 · 장면 3 조건→결과 시뮬레이션 · 장면 5 판정 흐름(가장 복잡한 분기) | D3·D4 |
| 3 | GPT | 시안 캡처·장면 표 독립 검토 | D5 |
| 4 | Owner | 대표 시안 방향 승인 → 커밋 SHA + 파일 경로 기록. **S2-P3는 여기서 끝난다** | D6 → 대표 장면 `VISUAL_DESIGN_GATE` |
| | | **이후 작업 — S2-P3 범위 밖, Owner의 별도 지시로 시작.** 어떤 구현도 해당 장면의 `VISUAL_DESIGN_GATE`와 `CONTENT_GATE`가 모두 PASS인 뒤에만 시작한다 | |
| 5 | Claude | 승인 방향을 나머지 장면(2·4·6·8·9, 7·10 원고)에 확대 적용 — 새 시각화 유형(단계 애니메이션 8, 전·후 비교 9)은 대표 시안 추가 승인 | (확대) |
| 6 | Claude → GPT → Owner | 승인 시안에 맞춘 원고 개정(장면 8 문장 포함) → 수정 부분 검토 → 원고 커밋 승인 | `CONTENT_GATE` |
| 7 | Codex (`-s workspace-write`) → Claude → Owner | 구현(Windows workspace-write 첫 사용: 파일 쓰기·Vitest 정상 동작 먼저 확인) → 구현 담당 이외 검수 6뷰포트 · §5-1 | `VISUAL_QA_GATE` |

**별도 작업 — UI 표준 v1.3 (이번에 변경하지 않음):** 신규 미션 스토리 Dark 기본, 조작 UI 네 종류의 공통 모양, 큰 화면 공간 활용(가이드 §5-1의 공통 UI 반영 여부). 장면 7·10 구현 시기, 공개 라우트·자료 카드는 Owner Gate.

</details>

<details><summary>이전 다음 작업 표 (S2-P2 시점, 보존)</summary>

| 순서 | 담당 | 작업 |
| --- | --- | --- |
| 1 | Owner | S2-P2 커밋 push → 로컬 미리보기로 8장면 실제 화면 검수 (아래 §S2-P2 Owner 확인) |
| 2 | Owner | UI 기준 v1.3(신규 Story Dark 기본) 개정 승인 여부 — 별도 승인 대상 |
| 3 | Owner | 공통 제작 가이드 v0.1: 파일럿 검수 결과로 초안 확정 여부 |
| 4 | Claude | Owner 검수 지적 반영 범위 정리 → 장면 8 원고 문장(S1 원고 r1)을 파일럿 문장과 맞추는 원고 개정 → `CONTENT_GATE` 판정 요청 |
| 5 | Owner | 장면 7·10 구현 시기, 공개 라우트·자료 카드 등록(Owner Gate) |

</details>

<details><summary>이전 다음 작업 표 (S1 r1 시점, 보존)</summary>

| 순서 | 담당 | 작업 |
| --- | --- | --- |
| 1 | Owner | ~~r1 커밋 push~~ 완료(`0f531f1`) |
| 2 | GPT | r1의 수정 부분(장면 6·7·8)만 재검토 |
| 3 | Owner | 설계 §9의 결정 1·2(10장면·막 구성, 점검 중심 여부) 판단. 가능하면 본인 학습 체크포인트 제공 |
| 4 | Claude | 남은 지적 반영 → 원고 승인 대상 커밋 → `CONTENT_GATE` 판정 요청 |
| 5 | Codex (S2 B-0) | 승인 원고 기준 구현 사전 검토 1회: Story 형식(슬라이드형/구조도형), `main-m07` 자료 등록·라우트(Owner Gate 여부), You Are Here 구조도 컴포넌트, 개념지도 데이터·엔진 재사용, 분야 지도 오버레이 systemd 오해 위험 |

</details>

## S2-P1 시각화 우선 파일럿 (완료 · S2-P2로 개선)

| 항목 | 값 |
| --- | --- |
| 지시 | [Notion S2-P1 작업지시](https://app.notion.com/p/42962d4e0380810296d1e118d5f01808) — 비공개 검토용 파일럿. 10장면 완성·공개·main 병합 승인 아님 |
| 브랜치 | `feature/b41-visual-first-pilot` · base `0f531f1d7f94f9b02daabe9301536bd5aa4b993a` (S1 r1) |
| 대상 장면 | 1·3·4·5·8·9 (번호 유지). 2·6·7·10은 원고만 유지, 화면에 완성 강의처럼 노출하지 않음 |
| 역할 | Claude: 원본 구조도 인벤토리·교육 UX 검토·커밋 / Codex(Herdr): B-0 미리보기 방식·구현·기술 QA, commit·push 금지 |

### 원본 구조도 ↔ 화면 대응 (Claude 인벤토리, B4 `76571114`)

| 장면 | 재사용할 B4 구조도 (노드·방향 보존) | 화면에서 추가하는 상태·연출 | 원고와의 차이·주의 |
| --- | --- | --- | --- |
| 1 서버의 위치 | 1강 시각자료 ①(`01-server-overview.md` §2 "시각자료 ①") — Mac{터미널→OrbStack} → Ubuntu{Linux·SSH/UFW·계정/ACL·Agent·monitor·cron·log·logrotate}, 화살표 `점검 대상`(점선)·`실행`·`기록`·`관리`(점선) · 보조: 시각자료 ④ | 층 선택 → "명령이 실행되는 곳" 표시, A/B/C 구획 강조 = You Are Here 바탕 | ①의 "Linux → 각 장치" 화살표는 소속 표시이며 패킷 흐름 아님(원본 주석 그대로 유지) |
| 3 열 수 있는 폴더 | 3강 §3-2 — Ubuntu → `agent-common`{admin·dev·test}, `agent-core`{admin·dev} | 계정 선택 → 소속 그룹 선 강조 → **폴더 3칸**(upload_files·api_keys·log) R/W·거부 변화 | 원본에는 폴더가 없음 → 3강 §10·RW matrix(회귀 기록) 기반 **추가 연출**. 칸 값은 `[회귀 기록]`, 그룹은 `[실측 S3-A]` |
| 4 Agent 출발 점검 | 4강 §9-4 Boot Sequence(1~5 → READY, 각 단계 FAIL → 중단) · 보조 §6-8(설정 파일 → 셸 로드 → 환경변수 → 프로세스) | 1→5 순차 재생, `AGENT_KEY_PATH` 디렉터리/파일 토글 → 2단계 FAIL·3~5 Skipped 가지 | 원본 FAIL 가지는 모든 단계에 있음. 파일 경로 사례는 **2단계 FAIL만 실측**(final-evidence §3 시도 1) — 다른 단계 FAIL을 실측처럼 재생하지 않음 |
| 5 살아 있다는 판정 | 5강 §3-1 구조도 2(설정 → 프로세스 OK/FAIL/PENDING → 포트 OK/FAIL/PENDING → 기타 점검 → 집계 → exit 1/2/0) · 5강 §1-2 · 1강 시각자료 ③ | Agent 실행/중단 토글 → PID·LISTEN 소유 PID·판정·exit 변화(S6-A/B 값) | 원고 장면 5는 **프로세스+포트 → exit**만. 구조도 2의 "기타 점검" 가지는 장면 6 소관이므로 흐리게/접힘. exit 순서 FAIL·PENDING→1, ERROR→2, 그 외 0 |
| 8 매분 실행 | 7강 §2-2 sequenceDiagram(cron → crontab 읽기 → agent-admin으로 monitor.sh 실행 → 점검 → log append → exit → "종료 코드는 기록하지 않음") · §0-1 왼쪽 절반 | 시간축 재생·일시정지·초기화, 매분 로그 +1줄, 실행 결과(exit) 선택 | r1 장면 7·8: 조기 종료 시 줄 없음, `exit 1`은 비정상 종료 상태이나 cron은 장애로 해석·복구 안 함, `PID:N/A` ≠ cron 성공 증거. 1강 ④ "매 실행 1줄"은 이 예외를 생략 → 화면 문구는 r1 기준 |
| 9 기록 정리 | 7강 §0-1(timer → service 크기 확인 → 9 MiB 이상 순환 / 미만 아무것도 안 함) · §9-2 순환 구조도 | 하루 단위 재생, 운영/격리 시험 토글, 파일 1+9 상태 | §9-2 단계 순서(rename 먼저 → 밀기 → 삭제)는 logrotate 내부 처리 순서와 다를 수 있음(미실측) → **최종 상태 변화만** 보여 주고 내부 순서는 단정하지 않음. Owner 판단 항목 |

공통: 사용자 조작 결과는 `시뮬레이션`, 원본 화면 값은 `실측 S#`, 경계 시험은 `시험 입력`으로 표기. S1~S10 PNG는 수정·합성하지 않고 근거 링크로만.

### S2-P1 구현과 기술 QA 인계

- `feature/b41-visual-first-pilot` · base `0f531f1` · 작업 시작 HEAD `a90ebea` · Owner B-0 승인에 따라 비공개 로컬 구현. 파일럿에서 1·3·4·5·8·9를 열 수 있고, 2·6·7·10은 번호를 유지한 원고 전용 항목이다.
- `npm run dev:b41-p1` → `http://127.0.0.1:4180/#/__preview/b41-p1`. 개발 모드와 `b41-p1`을 함께 요구한다. 원고 r1 발췌 문구와 B4 `76571114` 고정 근거 링크는 `src/b41Pilot/copy.ts`에 모았다.
- 변경 범위는 `src/b41Pilot/`, `src/App.tsx`, `src/b32Story/reviewMode.ts`, 공통 Story 개요·선택기와 단위 테스트, `package.json`, `playwright.config.ts`, `playwright/b41-pilot.spec.ts`, 이 문서다. 보호 경로 diff 검사에서 원고·공개 자료 카드·canonical·Atlas·지도 변경이 없음을 확인했다.
- `tsc -b` PASS. 파일럿 상태 머신·공통 Story UI·미션 자료·B3-2 영향 Vitest 9파일 174개 PASS. 기본 `vite build` PASS(500 kB 초과 청크 경고). `dist` 398개 파일의 이름·본문에서 파일럿 경로·청크·CSS·고유 문구·고정 근거 SHA 미검출. 기존 Story 및 B3-2 v0.7 Lab 청크 확인.
- Playwright는 Codex 샌드박스에서 `127.0.0.1:4180` 바인딩 `EPERM` → Claude가 샌드박스 밖에서 실행(아래).

### Claude 교육 UX 검토 (실제 화면 1회 → Codex 수정 → 지적 영역 재확인)

| # | 장면·상태 | 지적 | 결과 |
| --- | --- | --- | --- |
| F1 | 장면 선택기 이동 | You Are Here가 이동할 때마다 쌓임(3→4→5 = 1→2→3개). 원인: 구조도와 장면 시각화가 같은 React key | 수정, Playwright 단언 추가 · PASS |
| F2 | 3·4·5·8·9 | 전체 구조도(PC 약 300px)가 핵심 시각화를 첫 화면 밖으로 밀어냄 | 장면 1만 전체, 나머지는 현재 막만 펼친 compact + "전체 구조 펼치기"(aria-expanded). 1280×720에서 질문+핵심 시각화가 첫 화면에 보임 · 360px 높이 216.6px(목표 약 200px, 테스트 기준 240px로 Claude가 조정) |
| F3 | 1 · 층 선택 | 사실 설명에 "시뮬레이션" 배지, "명령이 실행되는 곳"이 없음 | Mac 입력 → OrbStack 전달 → Ubuntu 실행·sudo, "개념" 배지 |
| F4 | 9 · 격리 시험 9 MiB 이상 | 정적 파일 격자뿐, 변화가 안 보임 | 순환 전/후 두 상태 나란히(모바일 위아래), 이전 `.9` 삭제 표시. 내부 처리 순서는 단정하지 않음 |
| F5 | 테스트 | option 비활성 오판, 범례 중복 strict-mode | 수정 |

교육 내용 확인(PASS): 장면 3 거부 칸·근거 배지, 장면 4 파일 경로는 2단계 FAIL+3~5 Skipped만·"검증할 때 수동 실행", 장면 5 S6-A/B 값·exit 우선순위·"기타 점검 → 장면 6", 장면 8 r1 문구(조기 종료 +0줄, `PID:N/A` ≠ cron 성공, exit 기록·복구 안 함), 장면 9 운영 "아무것도 안 함"·"실시간 최대 크기 보장 아님". S1~S10 PNG 합성 없음, 근거는 B4 `76571114` 고정 링크.

### QA 결과

```txt
PHASE: S2-P1 · WORK_LEVEL: L3 (Phase별 최소 역할) · LEAD: Claude(콘텐츠·UX·커밋) + Codex codex-p1(구현·기술 QA, GPT-6.2-Sol high, workspace-write)
tsc -b: PASS (Codex) · Vitest 영향 9파일 174개: PASS (Codex) · vite build: PASS, 500 kB 초과 청크 경고(기존)
dist 미포함: PASS — 398개 파일에서 파일럿 경로·청크·CSS·고유 문구 없음 (Codex)
Playwright b41-pilot (B41_PILOT=1, Chrome, Claude 실행): 9 passed · 1 skipped(공개 빌드 전용)
  - 1280×720·1000×720·360×800·390×844: 6장면 전체, 가로 넘침 없음, 44px 조작, 키보드·터치, 모션 감소, 재생·일시정지·재개·초기화·한 단계 이동
  - 기본 모드에서 파일럿 경로 미노출, 공개 B4-1 카드 "준비 중" 유지, B3-2 v0.7 유지
기존 Story 회귀 (기본 모드, 공통 MissionStoryOverview 변경 영향, Claude 실행): 54 passed — mission-story-ui-v12 · b2-1-learning-story · b31-story-map · b61-story-web · b11-three-pillars
캡처: 4개 뷰포트 × 인트로 + 6장면 × 초기/조작 상태 = 52장 — 저장소에 커밋하지 않음(로컬 검토용)
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: none — Codex B-0·구현·수정 각 1회, Claude 검토 1회
```

### Owner 시각 검토 항목 (REVIEW_GATE = Owner visual review pending)

1. 6장면의 시각화 방식과 밀도가 "강의 화면"으로 충분한가 — 특히 장면 1(전체 구조)과 compact You Are Here의 균형.
2. 장면 9 순환 순서: B4 7강 §9-2 그림은 "rename → 새 파일 → 밀기 → 삭제" 순서, 파일럿은 **전/후 상태만** 표시. 원본 그림 순서 정정 여부는 B4 저장소 쪽 판단.
3. 공통 컴포넌트 `MissionStoryOverview`에 "준비 중 장면"(비활성) 표시를 추가함 — UI v1.2 공통 규칙 확장으로 볼지. 기존 Story 렌더링은 그대로.
4. 장면 2·6·7·10 구현 여부와 순서, 공개 라우트·자료 카드 등록(Owner Gate).

## S2-D 파일럿 개선 설계·공통 제작 가이드 (설계 — Owner 검토 대기)

| 항목 | 값 |
| --- | --- |
| 지시 | Owner 작업지시 "B4-1 미션 스토리 개선 및 공통 제작 가이드 정립"(2026-12-01) — 분석·설계 문서만, UI 구현 없음 |
| 브랜치 | `docs/b41-pilot-design-guide` · base `196843b` (S2-P1) |
| 산출물 | A. [미션 스토리 공통 제작 가이드 v0.1](mission-story-production-guide.md) · B. [B4-1 파일럿 개선 설계서 v0.1](../../content/mission-stories/main-m07/pilot-improvement-design-v0.1.md) |
| 게이트 | `READY_FOR_B41_PILOT_DESIGN_REVIEW` · `CONTENT_GATE = 미진행` |
| 핵심 판단 | 10장면·질문 유지 / 화면 틀 개선(질문·설명 먼저, 테두리 한 겹, Dark 기본) / 장면 2·6 구현 승격 제안 / B4 구조도 31개 = 재사용 18·통합 5·학습가이드 잔류 8 |
| Owner 확인 | 설계서 §9 (가이드 승인, Dark 범위 = UI v1.3 개정 또는 B4-1 예외, 중심 질문 문장, 장면 2·6·7·10 범위, 장면 1·8 조작 변경) |

## S2-P2 파일럿 개선 구현 (Owner 시각 검수 대기)

| 항목 | 값 |
| --- | --- |
| 지시 | Owner "B4-1 S2-P2 — 파일럿 개선 구현"(2026-12-01) · GPT 검토(공통 가이드·개선 설계 방향 적합) 보완 반영 |
| 기준 | [개선 설계서](../../content/mission-stories/main-m07/pilot-improvement-design-v0.1.md) §3~§7 · [공통 제작 가이드](mission-story-production-guide.md) §1~§5 (초안 유지) |
| 범위 | 개선 1·3·4·5·8·9, 신규 시뮬레이션 2·6, 7·10 원고만(번호 유지·비활성). 비공개 미리보기 모드(`b41-p1`)만 |
| 역할 | Claude: 명세·사실 확인(monitor.sh·B4 기록)·교육 UX 검토·Playwright 실행·상태 문서·커밋 / Codex(Herdr `codex-p2`): 사전 검토 1회·구현·단위 테스트·기술 QA·지적 수정. commit·push·stash 없음 |
| Dark | 장면 화면만 `PresentationSurface` + 학습자료 메뉴 `PresentationThemeSelector`(B3-1 선례), 인트로는 사이트 테마. 새 팔레트 없음, 공통 CSS·컴포넌트 무변경. UI v1.3 개정은 별도 승인 |

### GPT 검토 보완 반영

- **장면 8 — 종료 코드로 로그 여부를 정하지 않음.** `B4: bin/monitor.sh`(36~46·77~100·107~141·336~337행)와 B4 기록으로 다섯 사례를 분리, 조건·종료 코드·로그 칸마다 라벨.

| 사례 | 조건 | 종료 코드 | `monitor.log` (완성된 줄 기준) |
| --- | --- | --- | --- |
| 정상 점검·기록 | Agent 실행 중, 설정·로그 정상 | 0 · 실측 S6-A(수동), cron 아래는 해석 | +1, PID 숫자 · 회귀 기록(작업 18, cron 매분 4회) |
| Agent 비정상, 점검·기록 수행 | Agent 중지 | 1 · 실측 S6-B(수동), cron 아래는 해석 | +1, `PID:N/A` · 실측 S9 |
| 자원 점검 전 조기 종료 | env 파일 없음·설정값 오류·필수 명령 없음 | 2 · 회귀 기록(`b4-1-monitor.md` §5 시험 9: 10/10) | +0 · 해석(소스 43행 규칙) |
| 로그 기록 실패 | 로그 열기·쓰기 실패 | Agent 정상 2 / 중지 1(우선) · 회귀 기록(작업 11 시험 9) | +0 · 회귀 기록. cron에서는 오류 출력이 `/dev/null`로 버려져 새 줄 없음으로만 드러남(해석) |
| cron 미실행 | cron이 호출하지 않음(서비스 중지·항목 없음) | 없음 — 실행되지 않음 · 개념 | +0 · 개념 |

  화면 문장도 "점검하고 기록하는 것은 monitor.sh 자신 · 기록 단계 전에 멈추거나 쓰기에 실패하면 줄이 늘지 않는다"로 바꿈. **S1 원고 r1 장면 8 문장("한 줄을 쓰는 것은")은 아직 그대로** → 다음 작업 4.
- **장면 2:** 방화벽(UFW) → LISTEN → TCP 연결 → SSH 인증을 네 칸으로 분리. SSH 인증은 어떤 경우에도 성공으로 그리지 않음(20022 = 배너까지 확인·로그인 미확인, 15034 = 해당 없음, 22·15035 = ③에서 실패). 5행 단위 테스트.
- **장면 6:** 경고 조건 5 × Agent 2 = 10조합 규칙 계산·전부 테스트. 비교는 반올림 전 값(`>`), 같으면 OK(MEM 10.0 OK, CPU 표시 20.0/실제 20.04 WARNING). WARNING ≠ UNHEALTHY. 최종 판정 라벨: 자원 경고+HEALTHY = 해석, UFW 꺼짐+HEALTHY = 회귀 기록, 경고 없음 = 실측 S6-A·S6-B.
- 사전 검토(Codex)에서 Claude 명세의 오류 2건 수정: 장면 6 마지막 행 일괄 WARNING 오류(→ 10조합 규칙), 장면 8 S9 근거 범위(PID:N/A만, 숫자 PID는 작업 18).

### Claude 교육 UX 검토 (캡처 70장 → Codex 수정 → 지적 영역 재캡처)

| # | 지적 | 결과 |
| --- | --- | --- |
| F1 | 결함: 모션 감소에서 장면 8 기록 애니메이션이 꺼지지 않음 (Playwright 실패) | 수정, 재실행 PASS |
| F2 | 장면 2 SSH 인증 칸이 SSH와 무관한 포트·실패한 연결에도 "확인하지 않음"으로 나옴, 15034 외 포트에서 Agent 버튼이 선택처럼 보임 | 포트별 문구·비활성 스타일 |
| F3 | 장면 4 [폴더·파일]이 무엇을 바꾸는지 보이지 않음 | "키 경로(AGENT_KEY_PATH)" 라벨 |
| F4 | 실패·거부·WARNING 색이 장면마다 다름 | 실패 1종·WARNING 1종·선택=테두리, 기존 토큰 |
| F5 | 출처 줄 라벨 중복, 라벨 어휘 밖 단어("소스 규칙"·"알려진 한계") | 중복 제거, `설정(monitor.sh)`, 한계는 본문 |
| F6 | 장면 1 Ubuntu 구획 위아래 빈 띠 | 1차 미해결 → 원인(전역 `section` 여백 34px) 측정 후 2차 수정 |
| F7 | 장면 9 삭제 표시가 격자에 붙음 | 간격 추가 |

### QA 결과 (최종 HEAD 기준, 미실행은 PASS로 적지 않음)

```txt
tsc -b: PASS (Claude)                     Vitest src/b41Pilot·missionUI·b32Story 9파일 212개 PASS (Claude) · 파일럿 단위 29개(신규 22)
vite build: PASS (Codex, 500 kB 청크 경고) dist 398파일 파일럿 경로·청크·문구·근거 SHA 0건 (Codex)
Playwright b41-pilot (Claude, Chrome): 17 passed · 1 skipped(공개 빌드 전용)
  - 4 뷰포트 × Dark/Light: 첫 화면 질문·설명·시각화 시작, 장면 이름 1회, 시각화 안 카드 중첩 0, 값 라벨, 가로 넘침 0, 44px, 키보드
  - 대비 최저: Dark 본문 7.30 · 경계 8.68 / Light 본문 5.17 · 경계 5.84
  - 위치·이동 줄 높이 44~45.2px (S2-P1 위치 상자 360px 216.6px)
  - 모션 감소, 2·6 활성·7·10 비활성, 근거 고정 SHA, 공개 경로 미노출
기존 Story 회귀 (5종 96건, Claude, Chrome): 54 passed · 42 FAILED — FAIL은 b31-story-map(1280~360 × 4테마 등)·mission-story-ui-v12(4뷰포트 × light/dark)
  - 같은 두 spec을 main과 src가 같은 0f531f1(diff 8d71ca5..0f531f1 -- src playwright 설정 = 없음)에서 실행: 42 failed · 3 passed,
    실패 목록 42건이 S2-P2와 완전히 일치 → S2-P2 변경 때문이 아닌 기존 실패. 원인 미조사(예: '기존 기업망 전체 구조도 더 보기' 요소 없음, 클릭 시간 초과)
  - S2-P1 기록의 "54 passed"는 이 42건 실패를 적지 않았을 가능성이 있음 — 기록 정정 필요(아래 사실 충돌 표)
  - 회귀 실행이 덮어쓴 reports/ 캡처는 모든 작업 폴더에서 되돌림
보호 경로: 다른 미션·B4 원본·Canonical/Atlas/용어/개념지도·UI 기준 원문·공개 라우트·자료 카드 무변경
```

### Owner 확인 필요

1. 8장면 실제 화면 — 특히 장면 2·6·8의 조작량과 문장 밀도, Dark/Light.
2. 장면 8 사례 이름·라벨이 강의 화면으로 적절한지(사례 5개 유지 여부).
3. UI 기준 v1.3 개정(신규 Story Dark 기본) 승인 — 이번 파일럿은 B4-1 비공개 범위의 적용.
4. 장면 7·10 구현 시기, 공개 등록(Owner Gate). 이전 항목: 공통 `MissionStoryOverview` 비활성 장면 표시, 장면 9 순서·5강 구조도 "ERROR 기록" 문구(B4 저장소 판단).

## 운영 표준 v1.2 — Visual First·환경 독립 Herdr (확정 · Owner 최종 검토 대기)

| 항목 | 값 |
| --- | --- |
| 지시 | Owner "공통 미션 운영 표준 v1.2 개정"(2026-12-01) → "v1.2 확정 — GPT 독립 검토 반영"(2026-12-02). B4-1 화면 구현 착수 없음 |
| 게이트 | `READY_FOR_VISUAL_FIRST_STANDARD_FINAL_REVIEW` (개정안 단계: `READY_FOR_VISUAL_FIRST_STANDARD_OWNER_REVIEW`) |
| Notion | [정본](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) v1.1 → **v1.2 개정**(2026-12-02) · [v1.2 개정안 페이지](https://app.notion.com/p/42962d4e0380817497e0e5d19aff2430)는 변경 이력으로 보존 |
| Git | [시작 게이트](mission-start-gate.md) §3·§5-A·§7·§7-A · [공통 제작 가이드 v1.0](mission-story-production-guide.md) §0·§1-5·§2-6·§3·§5·§5-1·§6·§8 · [workflow](workflow.md) · [학습 운영 정책](learning-operation-policy.md) §3·§9 · `AGENTS.md` · README · [저장소 스타터](mission-repo-starter.md) 머리말 |
| Codex 검토 | 범위 한정 읽기 전용(Herdr, `read-only`·`on-request`·`--no-daemon`): 1차 10건(high 2·med 7·low 1) 모두 반영 → 재확인 9건 RESOLVED, 1건 NEW_ISSUE(AGENTS 효력 문구 범위) → Claude 수정, 재검토 안 함(1회 재확인 원칙) |
| Codex 확정 검토 | `codexf`(gpt-6.2-sol **medium**, read-only·on-request·`--no-daemon`, pane PATH): 1차 8건(med 6·low 2) 반영 → 재확인 6건 RESOLVED, 2건 NOT_RESOLVED는 **Owner 판단으로 남김** — #5 L1~L6 판정자를 사람으로 한정할지(현재: 구현 담당 이외 검토자 + Owner 실제 화면 확인), #7 대표 시안이 핵심 유형을 모두 덮어야 하는지(현재: Owner 지시대로 "고려해 선정" + 미포함 유형은 확대 전 추가 시안) |
| GPT | 독립 정책 검토 **PASS WITH MINOR REVISION** → 확정 커밋에서 반영: 대형 PC·강의 화면 뷰포트(1920×1080·1440×900)와 판정 L1~L6, 시각화를 위한 시각화 금지·텍스트/표 예외 근거·그림 안 필수 라벨 유지, 대표 시안 선정·단계적 확대 |

## S2-P3 대표 장면 시각 설계 (VISUAL_DESIGN_GATE)

| 항목 | 값 |
| --- | --- |
| 지시 | Owner "B4-1 S2-P3 — Visual First 대표 장면 시각 설계"(2026-12-02). 구현 착수 없음 |
| 기준 | 운영 표준 v1.2 · [공통 제작 가이드 v1.0](mission-story-production-guide.md) §0·§5·§5-1·§8 · base `eaa10fd` |
| 산출물 | **[시안 검토 페이지 (PNG 15장)](../../content/mission-stories/main-m07/visual-design/s2-p3/README.md)** · 원본 `scene-01/03/05.html` + `mockup.css` · [UI 기준 v1.3 개정안(현 확정안)](mission-ui-standard.md#신규-story-강의-화면-v13) |
| 역할 | Claude(Opus 5.5 high): 시각 설계·사실 대조·캡처·측정·기록 / Codex `codexv3`(gpt-6.2-sol medium, read-only·on-request·`--no-daemon`): 범위 한정 독립 검토(사실·장면 6 경계·L1~L6, 이미지 직접 확인) 1차 + 재확인 1회 |
| 게이트 | `VISUAL_DESIGN_GATE = PARTIAL` (D1~D4 완료, D5 GPT·D6 Owner 대기) · `READY_FOR_B41_VISUAL_DESIGN_OWNER_REVIEW` |

**Owner 결정 (2026-12-02):** ① AI의 독립 시각 검수 허용, Owner 실제 화면 최종 검수 필수 ② 대표 시안 먼저 승인 후 확대, 승인받지 않은 새 시각화 유형은 적용 전 추가 시안 ③ 환경 검증 반복 안 함 → 가이드 §5-1·§8에 반영.

### D1 · 재사용 인벤토리 (장면 1·3·5)

| 장면 | 재사용 원본 (B4 `76571114`) | 유지 | 바꾼 것과 이유 |
| --- | --- | --- | --- |
| 1 | 1강 시각자료 ① (`01-server-overview.md` 117행) | 노드 11개·화살표 방향·라벨(실행·기록·점검 대상·관리·명령 전달)·"패킷 흐름 아님" 주석 | Ubuntu 내부를 A/B/C 구역 3열로 배치(강의 막 구성·You Are Here 바탕). "Linux → SSH·계정·Agent" 소속 화살표는 운영체제 띠(포함)로 표현 — 출처 줄에 명시 |
| 3 | 3강 §3-2 그림(Ubuntu → 그룹 → 계정) + §10 폴더 표 + §12 결과 표 | 계정 3·그룹 2·소속 관계, 폴더 소유 그룹·2770 | 계정 → 그룹 → 폴더 3열 관계도로 확장(원본에 폴더 없음 — S2-P1 판정과 같음). 결과는 폴더 안 이름표 |
| 5 | 5강 §3-1 구조도 2 (191행) + §5-8·§6-3 표 | 프로세스·포트 가지(OK·FAIL·PENDING)·집계 질문·`exit 0/1` | 세로 흐름을 가로로(강의 화면 폭). 설정 확인·기타 점검은 흐리게, ERROR 판정은 각주 → 장면 6. 포트 가지에 IPv6 전용 PENDING·"주인 미평가" 주석 추가(§6-3) |

통합 판정(S2-D 31개)은 그대로다. 장면 1의 보조 자료(1강 ④)·장면 5의 1강 ③·5강 구조도 1은 이번 시안에 쓰지 않았다(질문 하나에 그림 하나).

### D2 · 장면 표

| 장면 | 질문 | 형식 (§3-1) | 조작 UI | 텍스트·표 예외 | 장면 밖으로 보낸 것 |
| --- | --- | --- | --- | --- | --- |
| 1 서버의 위치 | 이번 미션의 서버는 어디에 있고, 무엇으로 이루어져 있을까? | 정적 계층 구조도 | 상태 선택(전체·A·B·C) · 기능 실행(▶ 명령 전달 보기 — 시안에서는 정지 화면) | 없음 | 0강 `B()` 함수 설명 → 강사 노트 |
| 3 열 수 있는 폴더 | 같은 서버에 들어온 세 계정은 왜 열 수 있는 폴더가 다를까? | 관계도 + 계정별 결과 | 상태 선택(계정 3) · 결과 표시(폴더 이름표) | 없음 (원고의 3×3 표는 폴더 안 이름표로 흡수) | sudo 예외 문장 → 장면 6, setgid·ACL 상세 → 3강 |
| 5 살아 있다는 판정 | `monitor.sh`는 Agent가 "살아 있다"는 것을 무엇으로 판정할까? | 판단 흐름도 + 실측 두 상태 | 상태 선택(실행 중·종료 후) · 결과 표시(판정·exit) | 없음 | UFW·자원·WARNING·ERROR(exit 2) → 장면 6 |

사실 대조 (Claude, B4 원문): 장면 1 노드·라벨 = 1강 ①, Ubuntu 24.04.5 = 최종 내역서 4행. 장면 3 그룹 소속 = S3-A 출력, 소유자:그룹·2770 = S3-B1, 결과 = 회귀 기록 RW matrix(task22 55~64행) — 세 출처 일치. 장면 5 S6-A PID 180046·180047·소유 180047·HEALTHY·exit 0, S6-B PROCESS FAIL·PORT FAIL·UNHEALTHY·exit 1·fail=2 = 최종 내역서 §S6.

### D3 · 시안

[검토 페이지](../../content/mission-stories/main-m07/visual-design/s2-p3/README.md) — 시안 9장(1920×1080 2~3상태 + 1280×720) · 비교용 S2-P2 파일럿 6장(같은 뷰포트). Dark만 그렸다(Light는 구현 단계에서 같은 좌표로 — UI v1.3 개정안 §2).

### D4 · 구성·전달력 검토와 대형 화면 판정

측정(§5 #10, 참고값 — PASS 근거 아님). 시각화 높이는 조작 줄 포함, 글자는 시각화 안 가장 작은 라벨:

| | 파일럿 S2-P2 (1920) | 시안 1920×1080 | 1440×900 | 1280×720 | 1000×720 |
| --- | --- | --- | --- | --- | --- |
| 시각화 폭 | 1172px 고정 (세 장면) | 1750~1817px | 1303~1353px | 967~1099px | 891~926px |
| 시각화 높이 / 질문+설명 높이 | 240~440 / 약 110 | 668~727 / 116~120 | 510~554 / 99~103 | 418~424 / 94~97 | 365~394 / 112~114 |
| 가장 작은 라벨 | 12~14px (최대 16px) | 21~23px | 16~17px | 12.4~13px | **10.9~11.9px** |
| 가로 넘침 | 없음 | 없음 | 없음 | 없음 | 없음 |

§5-1 L1~L6 (1920 캡처):

| 장면 | 파일럿 S2-P2 (Claude) | 시안 — Claude (설계자, 예상 판정) | 시안 — Codex (독립, 이미지 확인) |
| --- | --- | --- | --- |
| 1 | L1·L2·L3·L6 수정 필요 — 1172px 열·하단 절반 빈 화면, 글자 12~16px, 구조가 글 줄로만 보임 | L1~L6 PASS | L1~L6 PASS |
| 3 | L1·L2·L5 수정 필요 — 결과 카드 2줄, 관계선 없음, 화면 대부분 빈 공간 | L1~L6 PASS | L1~L6 PASS |
| 5 | L1·L2·L6 수정 필요 — 카드 3장, 판단 가지 없음 | L1~L6 PASS, L5는 결과 칩 크기 경계 | 1차 L3·L5·L6 FAIL → 수정 후 재확인 L1~L4·L6 PASS, **L5 FAIL**(결과 칩이 판정 경로와 시각적으로 이어지지 않음) |

**Codex 독립 검토** — 1차 8건(high 2·med 4·low 2), 재확인 1회: 4건 RESOLVED(장면 5 exit 2 문장 제거, 장면 1 `orb` 실행 위치 문장, "명령줄 패턴" 표현 등), 4건 재지적 → Claude가 수정하고 재검토는 하지 않음(1회 재확인 원칙): HEALTHY 각주 "ERROR가 하나라도 있으면 → 장면 6"과 그림 설명(aria) 조건, 포트 주석을 "주인 미평가"(§6-3)로 정정, 장면 3 그림 설명을 시험 범위로 한정, 장면 1 명령 전달 화살표가 Ubuntu 면에 가려지던 문제와 출처 줄의 변형 명시. **남은 디자인 판단:** 장면 5 결과 칩과 집계(판정) 사이의 연결 표현 — GPT·Owner 검토 항목.

### D5 · D6

| | 상태 |
| --- | --- |
| D5 GPT 독립 검토 | 완료(2026-12-02) — 장면 1 유지, 장면 3 비선택 가독성, 장면 5 결과↔판정 연결·기타 점검·ERROR 정확성·장면 6과 경계, 작은 PC 라벨 → 아래 §S2-P3 확대 r2에서 반영 |
| D6 Owner 방향 승인 | **승인**(2026-12-02, 교육장 Mac 실제 HTML 확인) — `c1969551279ee1c8311f61ad1b9c481113791cc3` · `content/mission-stories/main-m07/visual-design/s2-p3/scene-01.html`·`scene-03.html`·`scene-05.html` + `mockup.css`. 의견 "화면 사용도 좋고 폰트나 내용도 시각적으로 개선되었어." 화면 구성·시각화 크기·글자 크기·정보 밀도·관계 표현 유지 |

### 남은 위험·미검증

- ~~**1000×720에서 가장 작은 라벨 약 11px**~~ → S2-P3 확대 r2에서 해소(14.0px) — 시안 틀(1920·1280) 밖이지만 구현 QA 뷰포트다. 구현 때 작은 폭에서 부제 줄을 줄이거나 배치를 바꿔야 한다(L3).
- Light 모드, 모바일(390·360) 배치는 그리지 않았다 — 구현 시안 확대 단계에서 다룬다.
- 시안의 상태 전환 스크립트는 캡처용이다. 시뮬레이션 구현이 아니다.
- 장면 1 "▶ 명령 전달 보기"는 3단계(입력 → 전달 → 결과 복귀) 애니메이션이라 **승인받지 않은 새 유형(단계 애니메이션)** 이다 — 대표 시안 승인과 별도로 장면 8과 함께 시안을 받는다.

### 운영 표준 문서를 파일럿 코드와 분리해 main에 반영하는 방안 (보고만, 병합 안 함)

이 브랜치에는 미승인 파일럿 코드(`src/b41Pilot/`·`playwright/b41-pilot.spec.ts`·공통 `MissionStoryOverview` 변경 등)와 B4-1 원고·시안이 섞여 있다. 표준만 먼저 반영하려면:

1. `origin/main`에서 새 브랜치(예: `docs/mission-standard-v1.2`)를 만든다.
2. 이 브랜치에서 **표준 파일만** 가져온다: `AGENTS.md` · `README.md` · `docs/mission-guides/{mission-start-gate,mission-story-production-guide,workflow,learning-operation-policy,mission-repo-starter}.md` (+ v1.3 승인 시 `mission-ui-standard.md`). `git checkout docs/b41-pilot-design-guide -- <파일들>`.
3. main에 없는 경로를 가리키는 링크를 정리한다: 가이드 머리말의 B4-1 파일럿 설계서, 시작 게이트 적용 기록의 B4-1 언급, UI 개정안의 S2-P3 시안 링크 → 브랜치 고정 링크로 바꾸거나 "B4-1 작업 브랜치" 문구로.
4. 링크 검사 후 PR. `src/`·`playwright/`·`content/`·`b4-1-status.md`는 포함하지 않는다. B4-1 작업 브랜치는 그대로 두고 나중에 main을 병합해 받는다.

## S2-P3 시안 승인과 전체 장면 설계 확대 (VISUAL_DESIGN_GATE)

| 항목 | 값 |
| --- | --- |
| 지시 | Owner "B4-1 S2-P3 시안 승인 및 전체 장면 설계 확대"(2026-12-02). 기존 프로그램 소스·공개 스토리 수정 금지, 전체 미션 구현 착수 금지, 환경 재조사 금지, main 병합·배포 금지 |
| 기준 | 운영 표준 v1.2 · 공통 제작 가이드 v1.0 · base `c196955` · 교육장 macOS / Herdr TUI |
| 산출물 | **[10장면 시안 검토 페이지](../../content/mission-stories/main-m07/visual-design/s2-p3/README.md)** — `scene-01.html` ~ `scene-10.html` + `mockup.css`·`mockup.js`, PNG 36장(1920×1080 23 · 1280×720 10 · Light 3) · [UI 기준 v1.3 확정안](mission-ui-standard.md#신규-story-강의-화면-v13) |
| 역할 | Claude(Opus 5.5): 시각 설계·사실 대조·캡처·측정·기록 / Codex `codex-p2`(gpt-6.2-sol high, 이 세션의 기존 pane, **읽기만 지시**): 사실·라벨 범위 한정 독립 검토 1회 |
| 게이트 | `VISUAL_DESIGN_GATE = PARTIAL` — 대표 장면 방향 D6 승인, r2 보완·확대 시안·새 유형 6종은 D5 GPT·D6 Owner 대기 · `READY_FOR_B41_FULL_VISUAL_DESIGN_REVIEW` · `CONTENT_GATE = 미진행` |

### Owner 검수 (D6, 대표 장면)

2026-12-02 교육장 Mac에서 대표 장면 1·3·5의 실제 HTML 시안을 확인하고 디자인 방향을 승인했다 — "화면 사용도 좋고 폰트나 내용도 시각적으로 개선되었어." 승인 리비전 `c1969551` (위 §S2-P3 D6). 화면 구성·시각화 크기·글자 크기·정보 밀도·관계 표현을 유지하고 전체 디자인을 다시 설계하지 않는다.

### 대표 장면 r2 — GPT 독립 검토 보완

| 장면 | GPT | r2 |
| --- | --- | --- |
| 1 | 계층 구조도·화면 구성 유지 | 배치 그대로. 그림 안 색을 토큰으로(Light 지원), 필수 라벨 26 단위 이상 |
| 3 | 비선택 계정·그룹의 가독성 | 투명도 0.32 제거 → 면만 가라앉히고 글자 대비 유지(`.quiet`). 비선택 소속선도 얇은 실선 |
| 5 | 개별 결과 ↔ 최종 판정 연결, 기타 점검·ERROR 정확히, 장면 6과 범위 구분 | 가지 → 결과 이름표 3개 → 모아서 → `verdict()` 두 질문(FAIL·PENDING? → ERROR?) → 결과. MONITOR_ERROR exit 2와 "WARNING·UNKNOWN은 두 질문에 쓰이지 않는다"는 → 장면 6으로 가라앉혀 표시. 실측 요약 `fail/pending/error` 표시. 설정 확인 상자 "통과하면 →", 문제면 점검 전 종료·exit 2 |
| 공통 | 작은 PC에서 라벨이 너무 작다 | 필수 라벨 26 단위(1800 폭) 이상, 보조 설명은 폭 ≤1279px·높이 ≤800px에서 숨김, 작은 폭 여백 축소 |

### D1·D2 — 확대 장면 표

| 장면 | 질문(원고 r1) | 유형 | 재사용 원본 (B4 `76571114`) | 조작 UI | 값 라벨 | 장면 밖으로 |
| --- | --- | --- | --- | --- | --- | --- |
| 2 들어오는 길 | 밖에서 이 서버로 들어오는 길은 어디까지 열려 있을까? | 관문 흐름 (장면 5 판단 흐름의 변형) | 2강 §3-1 판단 흐름 + "세 가지 성공"(인증 점선) · 4강 구조도 3 통합 | 상태 선택(포트 4 · Agent 2, 15034에서만 활성) · 결과 표시 | 실측 S1·S2(20022·22·15035, 규칙·LISTEN) · 회귀 기록(15034) · 방화벽 차단 판단 = 해석 | Root 로그인 차단(설정 S1)은 결과 문장 한 줄 |
| 4 Agent의 출발 점검 | 제공 Agent는 무엇을 확인한 뒤에야 "준비 완료(READY)"가 될까? | **단계 진행** | 4강 구조도 2 Boot Sequence + S5-A 실제 출력 줄 | 상태 선택(키 경로 폴더·파일) · 기능 실행(▶ 재생·한 단계·초기화) | 실측 S5-A·S5-B · 회귀 기록(파일 경로 시도 1) · 설정 S4 | 환경변수 전달(`set -a`) → 4강 |
| 6 경고와 장애 | CPU·메모리·디스크가 기준을 넘거나 방화벽이 꺼지면, 서버가 고장 난 걸까? | **임계값 막대 + 경계 확대 + 판정 사다리** | 6강 구조도 1 + 5강 구조도 2 아래쪽 | 상태 선택(경고 조건 5 · Agent 2) | 기준 이내 = 실측 S6-A·S6-B · MEM = 시험 입력 S7-C · CPU = S7-D · UFW 꺼짐+실행 중 = 회귀 기록 · 나머지 조합 = 해석 | CPU 계산식(6강 구조도 2) → 학습가이드 |
| 7 기록 한 줄 | 한 번의 점검 결과는 어디에, 어떤 모양으로 남을까? | **출구 + 한 줄 해부** | 5강 구조도 3(6강 구조도 3 통합) | 상태 선택(Agent 2) · 결과 표시 | 실측 S6-A·S6-B(임시 로그) · 운영 형식·권한 실측 S8 · 줄 없음 예외 = 설정 | 운영 로그 앞부분 옛 형식 → 강사 노트 |
| 8 매분 실행 | 아무도 터미널 앞에 없을 때, 누가 `monitor.sh`를 실행할까? | **시간축 반복** | 7강 구조도 2를 분 단위로 + S9 로그 6줄 | 상태 선택(이번 분 5경우) · 기능 실행(▶ 1분씩 재생·한 단계·초기화) | 로그 6줄 = 실측 S9 · 각 분의 실행 흐름 = 해석 · 18:32 = 시뮬레이션 · 경우별 근거는 S2-P2 장면 8 표와 같음 | cron 환경변수(7강 §4-6) → 강사 노트 |
| 9 기록 정리 | 1분마다 한 줄씩 쌓이는 기록은 왜 끝없이 커지지 않을까? | **전·후 비교** | 7강 구조도 1 + 구조도 3의 전·후 상태만(순서 단정 안 함) + S10-B 출력 | 상태 선택(환경 2 · 크기 2, 격리에서만 활성) | 운영 = 실측 S8·S10-A·S10-B · 격리 = 회귀 기록(log-rotation 작업 21) | 10 MB → 9 MiB 이유 → 7강 |
| 10 전체 복귀 | 이제 처음 질문에 내 말로 답할 수 있을까? | **복귀 정리** | 장면 1 배치(1강 ①) + 관계선 6종(설계 S1 §4) + 원고 네 칸 | 상태 선택(①~④ 강조) · 화면 이동(정리 열의 "← 장면 N", UI v1.3 §4 예외) | 새 사실 없음 | 개념지도 시연 → 다음 자료 |

텍스트·표 예외 장면 없음. 장면 1의 "▶ 명령 전달 보기"(단계 애니메이션)는 장면 4·8의 재생 조작과 같은 유형으로 이번 시안에서 함께 검토받는다. 모든 장면을 같은 틀로 만들지 않았다 — 유형 10종은 UI v1.3 확정안 §8 표.

### D4 — 측정과 대형 화면 판정

29개 상태 × 4뷰포트 측정(Chrome, `file://`, 확대 100%). 시각화 크기는 그림 내용 범위, 라벨은 화면에 보이는 SVG 글자 중 가장 작은 것:

| 뷰포트 | 가로 넘침 | 가장 작은 라벨 | 그림 폭 | 그림 높이 | 질문+설명 높이 |
| --- | --- | --- | --- | --- | --- |
| 1920×1080 | 0 | 22.4px | 1047~1811px | 600~679px | 116~117px |
| 1440×900 | 0 | 16.7px | 778~1348px | 447~506px | 99~101px |
| 1280×720 | 0 | 14.4px | 602~1053px | 349~377px | 94~96px |
| 1000×720 | 0 | 14.0px | 613~956px | 317~383px | 80~81px |

대비(토큰 쌍 계산): Dark 글자 최저 6.44:1 · Light 4.57:1 · 그림 경계선 최저 3.4:1. Light 표본 3장 육안 확인. 모바일(390·360)은 그리지 않았다.

§5-1 L1~L6 (1920 캡처, **설계자 Claude의 예상 판정 — 독립 판정 아님**): 장면 1~10 모두 L1~L6 PASS 예상. 경계 사항 — 장면 10은 그림이 화면 폭의 약 55%(정리 열과 나눔, L1·L2), 장면 8은 1280에서 18:26~18:31 칸이 좁아 칸 안 글자가 14.1px(L3). 독립 판정은 D5 GPT·D6 Owner에서 받는다.

### Codex 독립 검토 (사실·라벨, 1회)

`codex-p2`에 읽기 전용으로 지시(파일 수정·git 금지): 10건(high 1 · med 9) → **10건 모두 근거 확인 후 반영**, 재검토는 하지 않음(1회 원칙).

| # | 장면 | 지적 | 반영 |
| --- | --- | --- | --- |
| 1 | 2 | "그 외 포트 LISTEN 없음"을 실측으로 — S1·S5-B는 sshd·Agent 리스너만 확인 | "보지 않음" |
| 2 | 2 | 22·15035가 방화벽에서 막혔다고 단정 | "허용 목록에 없는 포트 — 연결 실패", 차단 판단은 해석 |
| 3 | 4 | 파일 경로 시도의 "15034 LISTEN 없음" — 시도 1은 2단계 실패만 기록 | "LISTEN에 도달 못 함 · 회귀 기록(시도 1)" |
| 4 | 5 | 설정 오류에도 화살표가 프로세스 점검으로 이어짐 | 설정 상자 "통과하면 →", 문제면 "점검 전 종료 · exit 2" |
| 5 | 6 | **high** "WARNING은 콘솔·로그에 남는다" — `monitor.sh` 56행: monitor.log에는 공식 한 줄만 | "경고 내용은 콘솔에만" |
| 6 | 6 | UFW 꺼짐+실행 중의 HEALTHY exit 0을 해석으로 — 회귀 기록 있음(b4-1-monitor 작업 19, task22 124~126행) | 그 조합만 "회귀 기록" |
| 7 | 8 | "이때 Agent는 꺼져 있었다"를 S9 실측으로 — S9는 PID:N/A 6줄뿐 | "확인된 Agent 없음 · 각 분의 실행 흐름은 해석" |
| 8 | 8 | +1줄·cron 종료 코드 미기록은 회귀 기록으로 검증됨 | 근거 문구 정정 |
| 9 | 9 | 격리 시험 화면에 운영 타이머 실측이 붙음 | 격리에서는 시간축을 가라앉히고 "타이머가 아닌 직접 실행" |
| 10 | 10 | "한 줄씩 덧붙임" — 멈춤·쓰기 실패 시 줄 없음 | "기록 성공 시 한 줄" |

### 원고와 다른 곳 (CONTENT_GATE 전 원고 개정 대상)

1. 장면 5 화면 문장 — 시안은 "결과를 모아 FAIL·PENDING이 하나라도 있으면 UNHEALTHY"(파일럿 문장 "Agent는 점검을 받는 쪽…"과 다름).
2. 장면 7 — 원고 r1은 결과가 "두 곳"(화면·파일), 설계 v0.1 §6-7·시안은 **세 출구**(화면·monitor.log·종료 코드, 5강 구조도 3).
3. 장면 8 — 원고 "한 줄을 쓰는 것은" → 파일럿·시안 문장(S2-P2부터 남은 항목).
4. 장면 9 — 원고 강사 노트 "로그가 기준의 약 3%"는 근거를 찾지 못함. 실측 S8 173,897 B ÷ 9,437,184 B ≈ **1.8%**. 아래 사실 충돌 표.
5. 장면 9 — 격리 시험 근거는 task22가 아니라 **log-rotation 작업 21**(9 MiB 경계·연속 14회). 파일럿 `copy.ts`의 근거 링크도 구현 때 정정.
6. 장면 6 — 기준 이내 값을 실측 S7-B(Agent 종료 상태) 대신 **S6-A·S6-B**(Agent 상태와 같은 실행)로 바꿈 → 최종 판정까지 실측.
7. 장면 2 — 22·15035는 "방화벽에서 막힘"이 아니라 "허용 목록에 없음 + 연결 실패"(실측), 차단은 해석.

### 표준 문서 main 반영 — 시험 결과 (2026-12-02, 병합 안 함)

임시 작업 트리(`origin/main` `8d71ca5`)에 이 브랜치의 표준 파일 8개만 꺼내 시험했다(시험 후 작업 트리 삭제):
`AGENTS.md` · `README.md` · `docs/mission-guides/{mission-start-gate,mission-story-production-guide,workflow,learning-operation-policy,mission-repo-starter,mission-ui-standard}.md`.

- 파일 단위로 깨끗이 분리된다 — 8개 파일에 `src/`·`playwright/`·`package.json`·`content/` 변경이 섞이지 않는다(이 브랜치의 코드 변경 15개 파일은 모두 다른 경로).
- **깨지는 상대 링크 2개:** 제작 가이드 5행 → `content/.../pilot-improvement-design-v0.1.md`, UI 기준 v1.3 머리말 → `content/.../visual-design/s2-p3/README.md`. 앵커 깨짐 0.
- B4-1 언급 15곳은 적용 예시·이력이라 남겨도 된다.

**PR 준비 절차 (Owner 지시 후 실행):** ① `git switch -c docs/mission-standard-v1.2-ui-v1.3 origin/main` ② `git checkout docs/b41-pilot-design-guide -- <위 8개 파일>` ③ 깨지는 링크 2개를 고정 SHA GitHub 링크(`…/blob/<B4-1 브랜치 커밋>/content/…`)로 바꿈 ④ UI 기준 v1.3이 Owner 최종 승인 전이면 `mission-ui-standard.md`는 빼거나 "효력 없음" 머리말을 유지 ⑤ 링크 검사 → 로컬 커밋 → Owner push·PR. `b4-1-status.md`·`content/`·`src/`·`playwright/`·`package.json`·`playwright.config.ts`는 넣지 않는다. B4-1 작업 브랜치는 나중에 main을 병합해 받는다.

### 남은 위험·미검증

- **D5 GPT·D6 Owner 미진행** — r2와 확대 시안은 설계자(Claude)의 예상 판정과 Codex 사실 검토만 거쳤다.
- 모바일(390·360) 배치·Light 전체 장면은 그리지 않았다(Light는 표본 3장). 구현 단계 대상.
- 시안의 상태 전환은 캡처용이다. 재생 애니메이션(장면 1·4·8)의 움직임·속도·모션 감소 처리는 정지 화면(재생 중간 프레임)으로만 보였다.
- 장면 8의 18:32 값(`PID:<Agent PID>`, `CPU:…%`)은 지어내지 않으려고 자리 표시로 두었다 — 구현에서 같은 원칙을 지켜야 한다.
- Codex 사용량이 높아(5시간 93% · 7일 85% 표시) 재검토는 하지 않았다.

## S2-P4 시각 설계 승인·원고 확정·구현 준비

| 항목 | 값 |
| --- | --- |
| 지시 | Owner "B4-1 S2-P4 — 시각 설계 승인·원고 확정·구현 준비"(2026-12-02). 구현 착수 없음, main 병합·배포 없음 |
| 기준 | 운영 표준 v1.2 · 공통 제작 가이드 v1.0 · base `42fa1306` |
| 산출물 | [원고 r2](../../content/mission-stories/main-m07/story-s1-v0.1.md) · [UI 기준 v1.3](mission-ui-standard.md#신규-story-강의-화면-v13) · [B4-1 전용 설계 규칙](../../content/mission-stories/main-m07/visual-design/s2-p3/README.md#b4-1-전용-설계-규칙) · [S3 구현 지시서](../../content/mission-stories/main-m07/s3-implementation-brief-v0.1.md) · 표준 문서 PR 브랜치 `docs/mission-standard-v1.2-ui-v1.3` |
| 역할 | Claude: 기록·원고 개정·표준 정리·지시서·PR 브랜치 준비 / Codex: 호출 안 함(원고 사실은 S2-P3 Codex 검토 10건과 B4 원문 대조로 이미 확인, 지시서는 S3 사전 검토에서 검토) |

### 시각 설계 승인 (D5·D6 → `VISUAL_DESIGN_GATE = PASS`)

- **Owner (D6):** 2026-12-02 교육장 Mac에서 10장면 시안 전체를 직접 검토 — "시안은 전부 검토했어. 결과물이 좋아. 이대로 진행하면 돼."
- **GPT (D5):** 10장면 대표 PNG와 Light 일부 독립 검토. 추가 지적 2건(장면 2 "보내는 포트" → "접속 대상 포트", 장면 7 콘솔은 따로 저장하지 않는 경우 전제) → S2-P4에서 반영.
- **승인 범위:** 대표 장면 r2 · 확대 장면 · 새 시각화 유형 6종(단계 진행·임계값 막대·출구와 한 줄 해부·시간축 반복·전·후 비교·복귀 정리).
- **승인 리비전:** `42fa1306854595977d682d3095b00af97b314988` · 경로 `content/mission-stories/main-m07/visual-design/s2-p3/`(`scene-01.html`~`scene-10.html`, `mockup.css`, `mockup.js`, `png/`). 승인 후 문구 2곳만 바꾸고 PNG 6장을 다시 찍었다(배치·색·크기 무변경).
- Notion 기록: 아래 작업 기록 참조.

### 원고 r2 (`CONTENT_GATE` 검토 대상)

| 장면 | 바꾼 것 | 근거 |
| --- | --- | --- |
| 2 | 22·15035는 "허용 목록에 없음 + 연결 실패"(실측), 방화벽 차단은 해석 · 관문 ② "확인 안 함" · 표 머리 "접속 대상 포트" · 15034 LISTEN 실측 S5-B | 최종 내역서 §2.2·§4 S1·S2 |
| 5 | 화면 문장을 집계 흐름으로(설정 확인 → ①② → 기타 점검 → FAIL·PENDING? → ERROR?) · 표에 기타 점검·집계(`fail/pending/error`) 열 | `monitor.sh` `verdict()` · S6-A·S6-B SUMMARY |
| 6 | 기준 이내 값을 S7-B → **S6-A·S6-B**(Agent 상태와 같은 실행) · 조건 × Agent 결과 표와 라벨 · UFW 꺼짐+실행 중 = 회귀 기록 · 경고 내용은 콘솔에만 | S6 화면 · b4-1-monitor 작업 19 · task22 124~126행 · `monitor.sh` 56행 |
| 7 | "두 곳" → **세 출구**(화면·`monitor.log`·종료 코드) · 콘솔은 "따로 저장하지 않으면" 남지 않음 · S6-A·S6-B 실제 줄 표 | 5강 구조도 3 · S6 화면 · S8 |
| 8 | cron과 `monitor.sh` 책임 문장(파일럿·시안과 같음) · **다섯 경우** 표와 칸별 근거 · S9 6줄 = 실측, 각 분 흐름 = 해석 | S2-P2 근거표 · S9 · monitor 검증 §5·작업 11·18 |
| 9 | 강사 노트 "약 3%" → **약 1.8%**(S8 173,897 B ÷ 9,437,184 B) · 격리 시험 근거 → **log-rotation 작업 21**(경계·연속 14회) · 격리는 logrotate 직접 실행 | S8 · S10-A·B · b4-1-log-rotation.md 작업 21 |

장면 1·3·4·10, 10장면 구조·질문은 그대로. 사실 충돌 표의 원고 항목 3건(약 3%, 격리 근거, 출구 수)은 r2로 해소.

### UI 기준 v1.3 확정

- 문서 제목·적용 버전을 v1.3으로 올리고, v1.2 본문은 그대로 두었다. 개정안 절을 **"신규 Story 강의 화면 (v1.3)"** 본문 절로 바꿨다: 범위·보호, Dark/Light, 의미 색, 조작 UI 네 종류(복귀 장면 링크 예외), 다섯 영역, **관계선·상태 변화 표현**, 큰 화면·필수 라벨 14px·보조 설명, **모바일 기준**, **6뷰포트 × Dark·Light**, 시각화 유형 10종, **움직임·접근성**, 구현·회귀.
- **공통/미션 전용 분리:** B4-1의 좌표계·라벨 단위(1800/26)·면 명도 값·측정치는 [시안 README의 B4-1 전용 설계 규칙](../../content/mission-stories/main-m07/visual-design/s2-p3/README.md#b4-1-전용-설계-규칙)으로 옮겼다.
- **효력:** 표준 문서 PR이 `main`에 병합된 때부터(문서 머리말에 명시). 제작 가이드 §6의 세 줄도 v1.3 반영으로 갱신.

### 표준 문서 PR 브랜치 (병합 안 함)

별도 worktree `~/codyssey-mission-tech-glossary-std-v13`에서 `origin/main`(`8d71ca5`) 기준 `docs/mission-standard-v1.2-ui-v1.3`을 만들고 표준 문서 8개만 가져왔다(내용은 이 브랜치 S2-P4 커밋과 같음): `AGENTS.md` · `README.md` · `docs/mission-guides/{mission-start-gate,mission-story-production-guide,workflow,learning-operation-policy,mission-repo-starter,mission-ui-standard}.md`. main에 없는 B4-1 파일을 가리키는 상대 링크 2곳(제작 가이드 머리말의 파일럿 설계서, UI 기준의 B4-1 시안·전용 규칙)은 이 브랜치 S2-P4 커밋의 고정 GitHub 링크로 바꿨다 — **이 브랜치가 push되어야 링크가 열린다.** 결과·SHA는 아래 작업 기록.

### S3 구현 지시서

[s3-implementation-brief-v0.1.md](../../content/mission-stories/main-m07/s3-implementation-brief-v0.1.md): 범위(10장면, 비공개 미리보기 유지, 공개 등록은 Owner Gate) · 금지(값 지어내기·라벨 혼동·재디자인) · 파일럿 재사용 표 · 장면별 상태·계산·라벨·단위 테스트 표 · 6뷰포트·Dark/Light·모바일 배치안(사전 검토에서 제출)·모션 감소·접근성 · 회귀(기존 42건 실패 집합 비교) · 검증 담당 · 진행 절차 · 완료 보고 형식.

## S3 착수 — CONTENT_GATE와 착수 준비 (2026-12-02)

- **원고 검토:** GPT 원고 r2 검토 **PASS WITH MINOR REVISION** → r2.1에서 반영: 장면 8 cron 표현을 이번 미션 확인 범위로 한정(journal에 `CRON … CMD`는 있고 종료 코드 기록은 0건 — B4 `docs/b4-1-cron.md` §4; r2의 "cron은 실행 여부를 따로 남기지 않는다"는 근거 밖이라 정정) · 장면 7 콘솔은 터미널 스크롤백과 영구 저장 구분.
- **`CONTENT_GATE = PASS`** — Owner 원고 승인(2026-12-02, S3 착수 지시). 승인 원고 = 이 착수 커밋의 `content/mission-stories/main-m07/story-s1-v0.1.md`(r2.1).
- **표준 문서 main 반영:** **미완료.** `docs/mission-standard-v1.2-ui-v1.3`(`0c00007`)은 원격에 push됐지만 PR이 없고 `origin/main`은 `8d71ca5` 그대로(2026-12-02 `git fetch`·`gh pr list` 확인). 이 브랜치에는 같은 표준 내용이 이미 있으므로 구현은 진행하고, main 병합 후 `git merge origin/main`으로 받는다(차이는 링크 2곳뿐이라 이 브랜치 쪽 상대 링크를 유지).
- **구현 문구 우선순위:** 화면 문구는 원고 r2.1이 기준이다. 시안 HTML과 다르면 원고를 따른다(장면 7·8).

## S3 구현 결과 (2026-12-02, Owner 시각 검수 대기)

- Codex `codex-s3`(gpt-6.2-sol high, workspace-write)가 묶음 A~D로 10장면 구현, Claude가 묶음마다 검수. 모바일은 Owner 승인에 따라 세로 재배치.
- **Claude QA:** 10장면 × 6뷰포트 × Dark/Light 120화면 — 가로 넘침 0, 필수 SVG 라벨 최소 14.1px(PC)·14.7px(모바일), 44px 미만 조작 0. HTML 글자 대비 기준 미달 0(장면 10 정리 제목 Dark 색 누락은 Claude가 CSS 한 줄로 수정). Playwright `b41-pilot.spec.ts` **26 통과 · 1 생략(공개 빌드 전용)**(장면 10 링크 href 기대값을 해시 라우터 형식으로 Claude 수정). `tsc -b` PASS, Vitest 파일럿+missionUI 92 PASS. 기본 빌드 흔적 0(Codex 확인).
- **기존 Story 회귀(Claude, Chrome, `9cf170d`):** 5종 96건 — 54 통과 · 42 실패. 실패 42건의 **테스트 목록이 S2-P2 기준과 완전히 같음**(diff 0) → 이번 구현에 의한 회귀 없음. 회귀 실행이 덮어쓴 `reports/` 캡처는 되돌림.
- **전체 Vitest `scripts/glossary_visual_contract.test.mjs` 5건 실패:** main 동등 소스(`0f531f1`, `src`·`scripts`·`data`·`public`이 `8d71ca5`와 같음)에서도 같은 5건 실패 → 기존 실패, B4-1과 무관.
- **표준 문서 main 반영:** 미완료 — PR 없음, `origin/main` = `8d71ca5`(2026-12-02 재확인). 병합되면 `git merge origin/main`.
- **Owner 확인:** 6뷰포트 × Dark/Light 실제 화면(특히 모바일 세로 배치) · 장면 1 "점검 대상" 화살표 방향(monitor.sh → Agent, 장면 10과 일치) · 장면 4·8 첫 화면을 완료 상태로 연 결정.
- 게이트: `VISUAL_QA_GATE` 미선언 · `READY_FOR_B41_VISUAL_QA_OWNER_REVIEW`.

## S4 Story First 재정비 (2026-12-02, Owner 검토 대기)

- **배경:** Owner가 S3 실제 화면을 검토 — 시각화 내용·기술 핵심·화면 구성·가독성은 만족, **이전·다음 장면의 이야기 연결이 부자연스러움**. 시뮬레이션이 되는 내용 중심으로 장면을 고르며 미션 수행 흐름이 약해졌다고 판단. GPT가 미션 수행을 STEP 0~11로 다시 설명했고 Owner가 긍정 평가. 폐기가 아닌 네 번째 완성도 개선.
- **기준:** 지시 기준 HEAD `9cf170d`(원격과 같음) · 작업 시점 HEAD `3315f72`(상태 문서 기록 1커밋) · B4 `76571114` · Notion 미션 관리 문서 "Mission Core — 공식 요구사항"·"공식 미션 원문 수신 — 1차 대조(2026-11-13)".
- **산출물:** [STEP 원고](../../content/mission-stories/main-m07/story-steps-v0.1.md) — A 환경 구축(0~4) · B 실행(5~6) · C 모니터링 개발(7~9) · D 자동화(10~11), STEP마다 앞에서/남은 문제/이번에 하는 일/가능해진 것/다음으로, 〔공식〕·〔설계〕·〔실습 환경〕·〔보너스〕·〔확인 필요〕 구분 · [대응표](../../content/mission-stories/main-m07/s4-official-alignment-v0.1.md) — 필수 13항목·공식 학습 포인트 전부 STEP에 대응, 보너스 2개는 미착수로 이야기 밖 · [설계서](../../content/mission-stories/main-m07/s4-scene-restructure-v0.1.md) — **권장 13장면(1 STEP = 1 장면)**: 새 정적 장면 3개(STEP 1 SSH·STEP 3 계정·STEP 5 환경변수), 기존 시각화 9종 그대로 재사용, 시뮬레이션 추가·삭제 없음. 대안 10장면 유지안 병기 · [개정안](story-first-amendment-proposal-v0.1.md) — 새 게이트 없이 `STORY_GATE` 산출물·점검(S2~S5)과 `VISUAL_QA_GATE` Q8(강사 없이 이해) 추가.
- **공식 원문 한계:** 공식 원문 전문은 Notion·GitHub에 보관되어 있지 않다(Notion은 정리본). 대응표의 공식 문구는 `확인 필요`(원문 대조), 공식 "학습 목표" 문항은 확인 못 함 → 인트로 학습 목표 4개는 S0 기획 문구로 표기.
- **바꾸지 않은 것:** `src/`·`playwright/`·승인 시안·r2.1 원고·다른 미션·공통 가이드 본문. Codex 호출 없음. QA 재실행 없음(문서 작업 — 링크 검사·`git diff --check`만).
- **Owner 결정 필요:** ① STEP 원고 승인 ② 13장면안/10장면안 ③ 장면 1 영역 3막→4파트 재묶음(승인 시안 변경) ④ 개정안을 표준 개정으로 진행할지와 경로(진행 중 표준 PR에 추가 / 별도).
- 게이트: `STORY_GATE` 재판정 대기 · `READY_FOR_B41_STORY_RESTRUCTURE_REVIEW`.

## S8 정식 배포 확인·제작 종료 (2026-12-03 기록 · 배포·확인 2026-12-02 UTC)

- **기준:** `main` `f1460155f9dccbf305526b00d85832df01da4287`(PR #56 병합, head `db1e9b6`) · Owner 콘텐츠 최종 승인(`addfc85`, S6) · GPT 배포 전 검토 승인 · Lead Claude Code 단독(Codex·Herdr 호출 없음 — 코드 변경 없음).
- **바꾸지 않은 것:** `src/`·`content/`·`playwright/`·`data/`·`public/`·승인 콘텐츠·구현. 전체 회귀·시각 QA는 다시 실행하지 않음 — S7(빌드·B4-1 49·공개 빌드 10·픽셀 비교 42장)과 S7-R(263건 판정, 신규 회귀 0)을 재사용. `db1e9b6` 이후 병합으로 바뀐 코드 0이며, 배포 빌드는 워크플로의 `npm ci`·`npm run build`가 성공함.
- **환경:** 집 PC Windows 11 Pro · Node 24.16 · Playwright 1.63(라이브러리만, 테스트 러너 아님) · Chrome 158 · 대상은 실제 공개 주소 `https://hyun02063185-ax-beginner.github.io/codyssey-mission-tech-glossary/`.
- **증빙:** [`reports/b41-s8-release/`](../../reports/b41-s8-release/README.md) — `deploy.txt`(배포 기록·자산 검사) · `live-check.mjs`(확인 스크립트) · `live-check.txt`(결과).

### 1. 배포 실행과 대상 커밋

| 항목 | 결과 |
| --- | --- |
| 워크플로 | "Deploy GitHub Pages" run [`46906761710`](https://github.com/hyun02063185-AX-beginner/codyssey-mission-tech-glossary/actions/runs/46906761710) · push to `main` · build(`npm ci`·`npm run build`·upload) + deploy(`deploy-pages`) 모두 success · 14:47:39 → 14:48:59 UTC |
| 배포 대상 | GitHub Deployment `8229432618`(`github-pages`) sha = **`f146015`** = PR #56 merge commit = 확인 시점 `origin/main` · 상태 success |
| 실제 사이트 | `index.html` 200, Last-Modified 14:48:53 UTC · 자산 `index-D8FUXKrp.js`·`index-DDY6UAJc.css` · 번들이 `B41Story-BGhPo93e.js`·`B41Story-CfurI9zg.css`를 참조 · 번들에 `__preview` 0건 · `b41-p1` 0건. 브라우저 확인에서도 이 네 파일만 200으로 로드 |

### 2~4. 실제 공개 사이트 확인 (56항목 PASS · 실패 0, 연속 2회 같은 결과)

| 구분 | 확인 | 결과 |
| --- | --- | --- |
| ② 진입·복귀 (1440 · Dark 기본) | 미션 목록 B4-1 카드(배지 "미션 스토리") → 미션 살펴보기 → 미션 소개(핵심 질문, 개념지도·학습가이드 "준비 중 · 미제공" 링크 없음, 미리보기·파일럿 문구 없음) → 미션 스토리 시작 → 인트로 제목 → 강의 시작하기 → 장면 1 → 다음 2 → 이전 1 → 장면 7에서 Light 선택 → 새로고침 후 장면 7·Light 유지 → 장면 13 → 강의 소개로 → ← 미션 → ← 미션 학습(목록) | 모두 PASS · 콘솔 오류 0 · 인트로 가로 넘침 0 |
| ② 장면 직접 접근 (1920, 기록 없는 새 창) | `?scene=1`·`?scene=7`·`?scene=13` 각각 직접 열기 → 새로고침 | 같은 장면 유지 · 그림 표시 · 가로 넘침 0 · 콘솔 오류 0 |
| ② 모바일 | 390×844·360×800 인트로 → 장면 1 | 가로 넘침 0/0 · 콘솔 오류 0 |
| ③ 기존 공개 미션 | B1-1(`main-M01` 소개·스토리·장면 1·개념지도) · B2-1(`main-M03` 소개·스토리) · B3-1(`main-M05` 소개·story-map·개념지도) · B3-2(`main-M06` 소개·스토리 v0.7 `.b32-v07.v07-hub`) · B6-1(`main-M11` 소개·스토리·개념지도) | 14경로 모두 제목·본문 표시, "존재하지 않는 페이지"·로딩 문구 없음, 콘솔 오류 0 |
| ④ 옛 미리보기 경로 | `#/__preview/b41-p1?scene=3` | "존재하지 않는 페이지입니다." 표시 · B4-1 화면(`.b41-pilot`) 0 · 번들에도 경로 문자열 0 |

**확인 스크립트 자체 결함(사이트 결함 아님)과 처리:** 첫 실행에서 ① 기존 Story 제목을 `main h1`로 찾음 — Story 화면은 `<main>` 밖 단독 라우트라 시간 초과 → `h1:visible`로 수정 ② B1-1 스토리 첫 화면을 장면 선택자(`.b11-lesson`)로 찾음 → 소개 `.mission-story-overview`와 장면 주소를 나눠 확인 ③ 장면 이동 직후 속성을 기다리지 않고 읽어 1회 경쟁 실패(앞 두 번은 통과) → 해당 장면 요소를 기다리도록 수정 ④ 브라우저 context에 `serviceWorkers: 'block'`을 넣었을 때만 B1-1 장면의 샌드박스 iframe에서 `SecurityError`(serviceWorker 접근)가 1건 남음 → 설정을 빼면 0건, 실제 사용자 브라우저 기본값과 같은 조건으로 최종 판정. 수정 후 전체를 연속 2회 실행해 두 번 모두 56 PASS · 실패 0.

### 5. RELEASE_GATE 판정

**`RELEASE_GATE = PASS`** — S7 "배포 후 확인" ①~⑤를 모두 실제 공개 사이트에서 확인: ① Pages 주소 인트로·`?scene=7` 직접 접근·새로고침 ② 미션 목록 → B4-1 → 스토리 → 복귀 ③ 옛 주소 없는 페이지 안내 ④ B3-2(v0.7)·B6-1·B3-1·B2-1(+B1-1) Story 진입 ⑤ 모바일(390·360). 배포 대상 = 승인·검토된 PR #56 병합 커밋. S7-R 미실행 31건(`main` 기존 실패 매트릭스)은 PASS로 바꾸지 않으며, 근거와 함께 생략한 상태 그대로 둔다.

**GATE: `B41_STORY_RELEASE_COMPLETE`** — B4-1 미션 스토리 제작 종료. 이후 학습자 피드백은 승인 콘텐츠 재설계 없이 표준 v1.3 §1-B 14 유지보수로 처리(영향 장면만 화면 원고 개정 → 구현 → 영향 범위 QA, 장면 목록·순서 변경만 `STORY_GATE`부터).

### 7. 별도 유지보수 과제 (B4-1 범위 밖 · 이 제작에서 처리하지 않음)

| ID | 대상 | 상태(`main` 기준) | 추정 원인 | 다음 |
| --- | --- | --- | --- | --- |
| MAINT-TEST-1 | Playwright B3-1 58건 — `b31-story-map` 34 · `b31-content-final-qa` 16 · `b31-dark-navigation` 8 | B4-1 이전 `main` `b637ce9`부터 실패, S7-R에서 같은 원인 확인 | 현재 화면에 없는 요소(`기존 기업망 전체 구조도 더 보기`·`그림 확대하기`·`기존 요청·응답 상세 그림 더 보기`)를 기다림 — 이후 승인된 B3-1 화면 변경과 테스트 기대값 불일치로 보임 | 화면이 맞는지(승인 기준) 확인 후 spec 갱신 |
| MAINT-TEST-2 | Playwright `mission-story-ui-v12` 8건 | `main`부터 실패 | `.b31-slide-extra` 등 속성·요소 기대값 불일치 | 위와 함께 정비 |
| MAINT-TEST-3 | Vitest `scripts/glossary_visual_contract.test.mjs` 5건 | `main`부터 실패 | 용어 데이터·B3-1 SVG 승인 변경(예: `5b15acf`) 뒤 계약 해시·파일 목록 미갱신 | 계약 기대값 재생성 여부 판단 |
| MAINT-TEST-4 | S7-R 미실행 `b31-story-map:124` 뷰포트 매트릭스 31건 | 실행 안 함(MAINT-TEST-1과 같은 함수) | — | MAINT-TEST-1 정비 뒤 함께 실행 |

- 처리 여부·시점은 GPT·Owner 판단. 착수 시 별도 브랜치·작업 지시로 하며 B4-1 콘텐츠·구현은 건드리지 않는다. 원자료: [`main-regression-failures.txt`](../../reports/b41-s7-release/main-regression-failures.txt) · [`regression-ledger-263.tsv`](../../reports/b41-s7-release/regression-ledger-263.tsv).
- 남은 제약(차단 아님, 유지): 미션 소개 제목(`missions.json`)과 스토리 제목이 다름 · 공식 미션 원문 전문 미보관(대응표 `확인 필요`) · 제공 Agent 내부 소스 미확인 · 개념지도·학습가이드 미제공("준비 중").

## S7-R 배포 전 회귀 검증 재개 — Windows (2026-12-02)

- **기준:** 브랜치 `c7e9a0a`(원격과 같음, PR #56 OPEN·MERGEABLE) · `main` `b637ce9`(재확인, 변경 없음) · Lead Claude Code 단독(구현 변경 없음 → Codex·Herdr 호출 없음).
- **환경:** 집 PC Windows 11 Pro · Node 24.16 · npm 11.13 · Playwright 1.63 · Chrome 158(`PLAYWRIGHT_CHANNEL=chrome`, Mac은 157) · 의존성 = `main`과 같은 lock, `data:build` 생성 파일 변경 0 · 포트 4173~4179 비어 있음을 확인한 뒤 실행(다른 서버 재사용 방지). 상세 [`win-env.txt`](../../reports/b41-s7-release/win-env.txt).
- **바꾸지 않은 것:** `src/`·`playwright/`·`content/`·승인 콘텐츠·시각화·`data/`·`public/`. 테스트가 다시 쓴 기존 `reports/` 파일은 복원, 새로 생긴 미추적 파일 50개 삭제.

### 재사용 판단

| 기존 결과 | 재사용 | 근거 |
| --- | --- | --- |
| S7 tsc·Vitest·빌드·B4-1 Playwright 49·공개 빌드 10·픽셀 비교 42장·진입·복귀 | 그대로 재사용, 재실행 없음 | `c7e9a0a` 이후 코드 변경 0 |
| `main` 263건 기준(Mac) | 기준선으로 재사용 | `main` 변경 없음. 운영체제 차이는 아래 1순위 같은 환경 비교로 확인 |
| 브랜치 Mac 부분 실행 | **완료 71건만** 재사용 | 74건은 "시작" 번호(3 workers). 결과가 없는 3건(`b31-content-final-qa` 360px indigo, `b31-dark-navigation` 390 dark·light)은 중단 시점 진행 중 → 미판정으로 보고 다시 실행 대상에 포함 |

→ 남은 대상 **192건**(미시작 189 + 진행 중 3).

### 영향 분석 (`main` 대비 실제 변경)

- B4-1 폴더 밖 변경은 `App.tsx`(lazy 라우트 1개·import), `missionLearning.ts`(`main-m07` 정의 1개·import), 테스트 2개뿐. B3-1·B3-2·B6-1·B1-1·B2-1·`missionUI`·M03 소스와 그 spec은 `main`과 같음(차이 0). `package.json`·lock·`playwright.config.ts` 차이 0.
- `missionLearning` 사용처: `MissionLearningPages`(미션 목록·추천·미션 소개 — **영향 있음**: 추천 수·정렬), `LearningFocusNav`·`B21ServiceStory`(자기 미션 ID만 조회 — 영향 없음).
- 라우트: `/missions/main-M07/story`는 다른 라우트와 겹치지 않음(`main-M07` 참조는 레지스트리·데이터뿐).
- `pilot.css`: 모든 규칙이 `.b41-pilot` 아래로 한정, 다른 화면에 새지 않음. B4-1 청크는 그 경로에서만 불러옴.

### 실행 설계와 결과 (브랜치, Windows)

| 순위 | 대상 | 결과 |
| --- | --- | --- |
| 1 직접 영향 | 미션 허브·레지스트리·미션 소개·공통 미션 UI: `mission-learning-entry` 19 · `mission-ui-v11` 8 · `mission-guide` 16 · `mission-story-ui-v12` 9 · `learning-story-m03` 3 = 55 | 46 통과 · 9 실패 — `mission-story-ui-v12` 8 = `main` 기존 실패(같은 locator `.b31-slide-extra` 없음) · `mission-guide` 1280px light 1 = **환경**(B1-1 가이드 이미지 `currentSrc` 확인 시점, 단독 3회 3/3 통과, `main`에서도 B4-1과 무관한 페이지). `mission-learning-entry` 19 모두 통과(추천 7·B4-1 링크 포함) |
| 1 같은 환경 `main` | 위 55건을 `b637ce9`(임시 worktree, 포트 4183)에서 | 46 통과 · 9 실패 = Mac `main` 기준과 같은 9건(`mission-story-ui-v12` 8 · `mission-learning-entry` 기대 5·실제 6) → 운영체제 차이 없음 |
| 2 기존 공개 Story 동작 | `b31-packet-journey-story` 6 · `b31-slide-flow` 5 · `b31-slide-ux` 6 · `b61-story-web` 10 · `b61-concept-map` 17 · `presentation-colors-v12` 2 · `b32-story-web` 32 · `b32-learning-cycle` 16 = 94 | **46 통과 · 실패 0** · 48 생략 = `b32-story-web`(`B32_V02=1` 전용)·`b32-learning-cycle`(`B32_REVIEW=1` 전용)의 설계상 생략, `main` 48 생략과 같음. B3-2 공개판(v0.7)은 S7 공개 빌드 `b32-public-release` 7 통과로 확인됨 |
| 3 `main`에서 실패하는 B3-1 | `b31-content-final-qa` 360px 4(진행 중이던 1 포함 + Mac 완료분 1 재확인) · `b31-dark-navigation` 360·390 4 · `b31-story-map` 함수별 1건씩 5(46·63은 `main`에서 실패하지 않음, 10·85·124는 표본) = 13 | 2 통과(`b31-story-map` 46·63) · 11 실패 — 모두 `main`과 같은 원인(`기존 기업망 전체 구조도 더 보기`·`그림 확대하기`·`기존 요청·응답 상세 그림 더 보기` 요소 없음) |

### 263건 판정 (한 줄씩: [`regression-ledger-263.tsv`](../../reports/b41-s7-release/regression-ledger-263.tsv))

| 판정 | 건수 |
| --- | --- |
| 통과 — Mac 53 · Windows 94 | 147 |
| 환경 — 단독 재실행 통과(Mac `b11-three-pillars` 1 · Windows `mission-guide` 1) | 2 |
| `main`과 같은 기존 실패 — Mac 16 · Windows 19 | 35 |
| 설계상 생략(`main`도 생략) | 48 |
| **미실행** — `b31-story-map:124` 뷰포트 매트릭스 31건 | 31 |
| 합계 | 263 |

- **신규 회귀: 0.** `main`에 없는 실패 2건은 모두 단독 재실행 통과. `main` 기존 실패 67 = 브랜치 실행분 35 + 미실행 31 + `mission-learning-entry` 1(브랜치에서 기대값 갱신 후 통과).
- **미실행 31건은 PASS가 아니다.** 생략 근거: ① 31건 모두 `main`에서 실패(Mac 기준) ② 같은 테스트 함수(`:124`)의 표본 1건이 이 환경에서도 `main`과 같은 요소 없음으로 실패 — 첫 단계에서 멈추므로 B4-1이 닿을 수 있는 뒤 단계까지 가지 못해 실행해도 회귀를 가려낼 수 없음 ③ 대상 화면(`#/missions/main-M05/story-map`)의 소스·spec이 `main`과 같고 B4-1 변경(라우트 1개·`main-m07` 정의)이 이 경로를 지나지 않음.
- 통과 대응 확인: 브랜치 통과 147 + 환경 2 = 149 = `main` 통과 148 + `mission-learning-entry` 1.

### 분리한 과제 (B4-1 범위 밖, 별도 유지보수)

기존 실패 정비 — Playwright B3-1 58건(`b31-story-map` 34·`b31-content-final-qa` 16·`b31-dark-navigation` 8)·`mission-story-ui-v12` 8건·Vitest `glossary_visual_contract` 5건은 이후 승인된 화면·데이터 변경과 테스트 기대값 불일치로 보임. B4-1 PR에서 고치지 않는다. 처리 여부는 GPT·Owner 판단.

### 남은 것

- **배포 전:** GPT·Owner 최종 검토(이 기록 커밋 push 후).
- **배포 후(미실행):** S7 "배포 전 / 배포 후 확인" ①~⑤ → `RELEASE_GATE` 판정.
- 게이트: `READY_FOR_B41_RELEASE_FINAL_REVIEW`

## S7 정식 공개 통합·배포 준비 (2026-12-02)

- **기준:** `main` `b637ce9` · 시작 HEAD `1ec8a14` · Owner 승인 콘텐츠 `addfc85` · WORK_LEVEL L3 · Lead Claude Code · 구현 Codex(Herdr, `gpt-6.2-sol` high, `workspace-write`·`on-request`·`--no-daemon`) · 브라우저 검증·회귀·기록 Claude.
- **공개 경로:** `#/missions/main-M07/story`(인트로) · `?scene=1`~`13`(장면). 배포 후 주소 `https://hyun02063185-ax-beginner.github.io/codyssey-mission-tech-glossary/#/missions/main-M07/story`.

### 변경

| 파일 | 변경 |
| --- | --- |
| `src/App.tsx` | `B41Story` lazy 라우트 `/missions/main-M07/story` 추가(공개 빌드 포함) · DEV·`b41-p1` 전용 `/__preview/b41-p1` 라우트 삭제. 다른 라우트 무변경 |
| `src/b41Pilot/paths.ts`(신규) | `b41StoryPath` 상수 — `missionLearning.ts`가 스토리 청크를 끌어오지 않게 분리 |
| `src/b41Pilot/B41Pilot.tsx` → `B41Story.tsx` | 파일·컴포넌트 이름 변경, 미리보기 경로 상수 → `b41StoryPath`. 그 밖의 줄 동일 |
| `src/b41Pilot/scenes/Scene13.tsx` | prop 이름 `previewPath` → `storyPath`만 변경 |
| `src/missionLearning.ts` | `main-m07` 등록 — 소개·핵심 질문은 승인 화면 원고 문장 그대로, 자료는 **미션 스토리 1개**. 개념지도·학습가이드는 등록하지 않음(미션 소개에서 "준비 중 · 미제공", 링크 없음) |
| 공통 파일 4개 + `package.json` | `src/missionUI/MissionStoryOverview.tsx`·`storyOverview.test.tsx`·`src/b32Story/reviewMode.ts`·`playwright.config.ts`를 **`main` 판으로 되돌림**(B4-1은 준비 중 장면 표시·장면 선택기를 쓰지 않음, 미리보기 모드 분기 불필요) · `dev:b41-p1` 스크립트 삭제 → 다섯 파일 모두 `main`과 같음 |
| `playwright/b41-pilot.spec.ts` → `b41-story.spec.ts` | 경로를 정식 주소로, 기존 13장면·6뷰포트×Dark/Light 검사는 표준 개발 서버에서 실행 · 새 "B4-1 public route" 3건(개발·공개 빌드 양쪽) · 공개 빌드 숨김 검사를 "옛 미리보기 주소 = 없는 페이지 안내 + 기존 Story 주소 유지"로 개정 |
| `playwright/mission-learning-entry.spec.ts` | 추천 미션 수 5 → **7** + B4-1 링크 1개 확인. `main`에서 이미 6(B3-2 추가 후 기대값 미갱신, 기존 실패)이고 B4-1이 1을 더함 — 주석으로 근거 표시 |
| `src/b21Learning/service.test.tsx` | 과거 미션 정의 대조의 제외 목록에 `main-m07` 추가(B4-1만 새로 바뀜) |

**보호 확인:** `1ec8a14` 대비 `screenCopy.ts`·`copy.ts`·`simulation.ts`·`usePlayback.ts`·`SceneFrame.tsx`·`Provenance.tsx`·`ScreenText.tsx`·`pilot.css`·Scene13 외 장면 파일·`content/`·`docs/`(이 파일 제외)·`data/`·`public/`·`scripts/` 변경 0. `src/`에서 B4-1 폴더 밖 `main` 대비 차이는 `App.tsx` +3줄·`missionLearning.ts` +2줄·테스트 1줄뿐. 내부 CSS 클래스 `b41-pilot`은 보호 파일(`pilot.css`)이라 유지 — 화면 텍스트에는 나오지 않음(공개 경로 테스트로 확인).

### 검증 (실행한 것만 기재)

| 항목 | 결과 |
| --- | --- |
| `tsc -b` | PASS |
| Vitest 관련(`b41Pilot`·`missionUI`·`b32Story`·`missionLearning`·`data`) | 262 통과 |
| 전체 Vitest | 738 통과 · 5 실패 — `main` `b637ce9`에서 같은 환경으로 실행해도 **같은 5건**(`scripts/glossary_visual_contract.test.mjs`) → 기존 실패, 신규 0 |
| B4-1 Playwright(개발 서버) | `b41-story.spec.ts` 49 통과(13장면 동작·6뷰포트×Dark/Light·공개 경로 3건) · `mission-learning-entry` 기대값 수정 후 통과 |
| `npm run build` | PASS(`data:build`·`tsc`·`vite build`·`b21:build-check`) · 생성 파일 변경 0 |
| 공개 빌드(Pages base `/codyssey-mission-tech-glossary/`, `vite preview`) | `B32_PUBLIC_RELEASE=1` — B4-1 공개 경로 3 + B3-2 공개 회귀 7 = **10 통과**, 28 생략(무거운 매트릭스는 개발 서버에서 실행) · `dist`에 `__preview`·`b41-p1` 0건 · 청크 `B41Story-*.js/css` |
| 기존 공개 Story·공통 미션 UI 회귀(20 spec, 263건, `main`·브랜치 같은 환경 순차 실행) | **미완료.** `main`: 263건 실행 완료 — 148 통과 · 67 실패 · 48 생략(28.0분). 브랜치: **74/263건까지 실행 후 중단**(교육장 PC 사용 시간 제약) — 실패 18건 중 17건은 `main`과 같은 기존 실패, 1건(`b11-three-pillars` 1280 forest OS-dark, 브라우저 context 준비 시간 초과)은 단독 재실행 통과(6.4초) → 환경 요인. **나머지 189건 미실행 — PASS 아님.** → **S7-R(Windows)에서 이어 받아 완료:** 위 S7-R |
| 승인 화면 보존 | 인트로·장면 1·7·13 × 6뷰포트(1920·1440·1280·1000·390·360) × Dark/Light **42장을 변경 전(`1ec8a14` 미리보기)과 픽셀 비교 → 42장 모두 차이 0** · 가로 넘침 0 · 그림 밖 글자 0 · 라벨 최소 14.7px |
| 공개 진입·복귀(실제 Chrome, Pages base) | 미션 목록 → B4-1 카드 → 미션 소개 → 스토리 카드 → 인트로 → 강의 시작 → 장면 1 → `?scene=13` 새로고침 → 강의 소개로 → ← 미션 → ← 미션 학습. 1440·390 × Dark·Light, 콘솔 오류 0, 가로 넘침 0 |

S5·S5-P1·S5-P2 캡처와의 차이 8장은 그 캡처가 `addfc85` 마지막 CSS 조정(20:47 커밋, 캡처 20:39) 이전이어서 생긴 것으로, 변경 전 HEAD와 직접 비교해 차이 0을 확인했다.

### 기존 실패 분류

| 대상 | `main` | 브랜치 | 분류 |
| --- | --- | --- | --- |
| Vitest `glossary_visual_contract` 5건 | 실패 | 같은 5건 실패 | **기존 실패** — 용어 데이터·B3-1 SVG가 이후 승인 변경(예: `5b15acf` B3-1 그림 6종)으로 바뀌었는데 계약 해시·파일 목록 기대값이 갱신되지 않음(기대값 불일치로 보임). B4-1 무관 |
| Playwright `b31-content-final-qa` 16 · `b31-story-map` 34 · `b31-dark-navigation` 8 | 실패 | 실행한 범위에서 같은 17건 실패(`b31-content-final-qa` 13·`b31-dark-navigation` 4), `b31-story-map`·나머지는 **미실행** | **기존 실패** — 현재 화면에 없는 요소(`기존 기업망 전체 구조도 더 보기`, `그림 확대하기`)를 기다리다 시간 초과. 이후 B3-1 화면 변경과 테스트 기대값 불일치로 보임. B4-1 무관 |
| Playwright `mission-story-ui-v12` 8 | 실패 | **미실행** | **기존 실패** — 속성·요소 기대값 불일치. B4-1 무관 |
| Playwright `mission-learning-entry` 추천 수 | 실패(기대 5·실제 6) | 통과(기대 7) | **기존 기대값 불일치** — B4-1 추가로 이 단언을 바꿔야 해서 실제 값으로 갱신(위 변경 표) |
| 신규 실패 | — | 실행한 74건 중 0 | 환경 1건(단독 재실행 통과). 미실행 189건은 판정 없음 |

기존 실패의 원인 수정(B3-1 테스트·용어 계약 갱신)은 B4-1 범위 밖이라 하지 않았다. 처리 여부는 GPT·Owner 판단.

### 배포 전 / 배포 후 확인

- **배포 전(완료):** 위 검증 표에서 회귀 행을 뺀 전부. **배포 전(미완료):** 브랜치 기존 Story·공통 UI 회귀 나머지 189건 — 아래 "회귀 검증 재개".
- **배포 후(Owner 병합·Pages 배포 뒤, 미실행):** ① Pages 주소 `…/#/missions/main-M07/story` 인트로·`?scene=7` 직접 접근·새로고침 ② 미션 목록 → B4-1 → 스토리 → 복귀 ③ 옛 주소 `#/__preview/b41-p1`이 없는 페이지 안내 ④ B3-2(`#/missions/main-M06/story`, v0.7)·B6-1·B3-1·B2-1 Story 진입 ⑤ 모바일 1회. 이 확인 뒤 `RELEASE_GATE` 판정.

### 회귀 검증 재개 (다른 환경에서)

- **중단 지점:** 브랜치 회귀 74/263건(`b31-content-final-qa` 360px 구간). 교육장 PC 사용 시간 제약으로 Owner 요청에 따라 중단. `main` 기준 실행은 완료.
- **증빙(Git):** [`reports/b41-s7-release/`](../../reports/b41-s7-release/README.md) — `main` 실패 67건 목록·전체 로그, 브랜치 중단 로그·실패 18건, Vitest 결과(`main`·브랜치), 42화면 픽셀 비교, 화면 측정, 공개 진입·복귀 결과, 재실행 기록.
- **실행 환경(이번):** macOS(교육장 Mac) · Node·의존성은 저장소 `node_modules` · Chrome 157(`PLAYWRIGHT_CHANNEL=chrome`) · 개발 서버 `vite`(모드 없음) · `main` 기준은 `b637ce9` 임시 worktree.
- **재개 명령(브랜치, 이 커밋 checkout 후):**

  ```sh
  npm ci && npm run data:build
  S=(playwright/b11-three-pillars.spec.ts playwright/b2-1-learning-story.spec.ts playwright/b2-1-guide.spec.ts playwright/b31-packet-journey-story.spec.ts playwright/b31-story-map.spec.ts playwright/b31-slide-flow.spec.ts playwright/b31-slide-ux.spec.ts playwright/b31-dark-navigation.spec.ts playwright/b31-content-final-qa.spec.ts playwright/b32-story-web.spec.ts playwright/b32-learning-cycle.spec.ts playwright/b61-story-web.spec.ts playwright/b61-concept-map.spec.ts playwright/mission-story-ui-v12.spec.ts playwright/mission-ui-v11.spec.ts playwright/presentation-colors-v12.spec.ts playwright/mission-learning-entry.spec.ts playwright/mission-guide.spec.ts playwright/learning-story-m03.spec.ts playwright/accent-theme.spec.ts)
  PLAYWRIGHT_CHANNEL=chrome npx playwright test "${S[@]}" --reporter=line > b41-branch-regression.txt 2>&1
  git checkout -- reports   # 테스트가 다시 쓰는 기존 보고서 이미지·JSON 복원(증빙 폴더 제외)
  ```

  Windows는 `PLAYWRIGHT_CHANNEL`을 설치된 브라우저에 맞추고 spec 목록을 인자로 그대로 넘긴다. 약 30분(이번 Mac 기준). 이미 끝난 앞 74건만 빼려면 spec 순서상 `b11-three-pillars`·`b2-1-*`·`b31-packet-journey-story` 일부가 끝난 상태이나, 판정 단순화를 위해 **전체 263건 재실행을 권장**한다.
- **판정 방법:** 실패 목록을 `reports/b41-s7-release/main-regression-failures.txt`(67건)와 비교한다. 같으면 기존 실패, `mission-learning-entry` 추천 수는 브랜치에서 통과해야 정상(기대 7). `main`에 없는 실패는 단독 재실행 → 다시 실패하면 신규 회귀로 Lead·GPT·Owner 보고. 환경이 달라 `main` 기준도 다르게 나올 수 있으면 같은 환경에서 `main`(`b637ce9`)도 다시 실행해 비교한다.

### RELEASE_BLOCKERS (S7 이후)

1. ~~공개 경로 없음~~ **해결(S7):** `/missions/main-M07/story` 등록, 미리보기 경로 제거.
2. ~~기존 공개 Story 회귀 미완료~~ **해결(S7-R):** 미실행 192건 중 161건 Windows 실행, 신규 회귀 0, 미실행 31건(`main` 기존 실패 매트릭스)은 근거와 함께 생략 명시 — 위 S7-R. 아래는 S7 당시 기록: 이미 실행한 범위에서는 신규 실패 0, 공통 파일은 `main` 판과 같고 B4-1 밖 `src/` 차이는 라우트·레지스트리 5줄.
3. **기존 실패(B4-1 무관):** Vitest 5건 · Playwright B3-1 58건·`mission-story-ui-v12` 8건이 `main`에서도 실패 — 배포를 막는 B4-1 문제는 아니지만 기존 테스트 정비 여부는 GPT·Owner 판단. → **S8에서 별도 유지보수 과제 MAINT-TEST-1~4로 분리 기록.**
4. ~~push·병합·배포~~ **해결(S8):** PR #56 병합 `f146015` → Pages 배포 run `46906761710` 성공 → 배포 후 확인 ①~⑤ PASS → `RELEASE_GATE = PASS`.
5. **남은 제약(차단 아님):** 미션 소개 제목(`missions.json`의 "컴퓨터가 알아서 자기 상태를 점검하게 만들기")과 스토리 제목("Linux 서버 운영 환경 구축과 자동 점검")이 다름 — 기존 미션 데이터라 변경하지 않음 · 공식 미션 원문 전문 미보관 · 제공 Agent 내부 소스 미확인(화면에 표시됨).

### Herdr·Codex 기록

- 교육장 Mac · Herdr 0.9.5 · Codex CLI 0.172.0 `workspace-write`: 파일 수정·`tsc`·Vitest 정상. **로컬 포트 바인딩은 샌드박스에서 `listen EPERM`** → 개발 서버·Playwright·빌드 후 검증은 Lead가 실행. Codex 업데이트 안내는 건너뜀(전역 설치 금지). `git mv` 승인 요청은 Lead가 거절(Esc)하고 일반 `mv`·`git show`로 대체 지시 — Git 인덱스는 Lead 커밋 때만 변경.
- 게이트: `READY_FOR_B41_RELEASE_REGRESSION_RESUME`

## S6-P1 표준 병합 이후 브랜치 정리 (2026-12-02)

- **원격 상태:** 공통 표준 PR #57 **병합 완료** — `main` = `b637ce97b45ec34fa8122573488596589c4b0a5c`(운영 표준 v1.3 `7f40f2d` 포함). B4-1 PR #56은 표준 문서 충돌로 병합 불가 상태였다.
- **처리:** `origin/main`을 이 브랜치에 merge(rebase 아님) → merge commit `c98c0c0`. 충돌 8파일(`AGENTS.md`, `README.md`, `docs/mission-guides/{mission-start-gate, mission-story-production-guide, mission-ui-standard, workflow, learning-operation-policy, mission-repo-starter}.md`)은 모두 `origin/main` 판으로 통일. 이 브랜치에만 있던 내용은 같은 문서의 v1.2 이전 문장과 B4-1 파일 상대 링크뿐이며 `main` 판에 새 판(고정 커밋 링크)이 있어 잃는 내용 없음. 그 밖의 충돌 0.
- **검증:** 8파일 `origin/main`과 동일 · 미해결 파일 0 · 충돌 마커 0 · `git diff --check` 통과 · 승인 커밋 `addfc85`·종료 기록 `943f449` 이력 보존 · merge 전후 `src/`·`content/`·`playwright/`·승인 기록 변경 0. 테스트 재실행 없음(병합으로 바뀐 것은 문서 8개뿐).
- **PR #56 예상 변경 범위(`origin/main...HEAD`, 135파일):** `content/mission-stories/` 98 · `src/b41Pilot/` 27 · `docs/mission-guides/` 3(B4-1 상태·S5 구현 지시서·개정안 r5) · `playwright/b41-pilot.spec.ts`·`playwright.config.ts`·`package.json`(`dev:b41-p1`) · `src/App.tsx`(DEV + `b41-p1` 모드에서만 `/__preview/b41-p1`, **공개 라우트 아님**) · 공통 파일 3개 `src/missionUI/MissionStoryOverview.tsx`·`storyOverview.test.tsx`(준비 중 장면 표시, S2-P1)·`src/b32Story/reviewMode.ts` → 배포 준비 회귀 대상(RELEASE_BLOCKERS 2). 표준 문서 변경 0.
- 게이트: `READY_FOR_B41_RELEASE_PREPARATION`.

## S6 Owner 최종 승인·B4-1 제작 종료 (2026-12-02)

- **Owner 최종 승인 (2026-12-02):** 승인 기준 커밋 `addfc85cd4141ab33301772405202f064af04b0c`. "현재까지 검토하면서 발견한 수정사항은 모두 반영되었다. 실제 교육생과의 평가 및 학습 과정에서 추가 수정사항이 발생할 수 있으나, 현재 결과물을 최종 승인한다." 향후 교육 과정의 개선사항은 **배포 이후 유지보수**로 관리한다(표준 v1.3 §1-B 14).
- **승인 범위:** 인트로와 13장면 구성(STEP 0~11 + 전체 정리) · [화면 원고 r4](../../content/mission-stories/main-m07/s4-screen-copy-v0.1.md) · 기존 시각화 9종·새 정적 장면 3종·장면 7 보조 개념도·시뮬레이션 · Story First 이야기 구조([이야기 원고 r1.1](../../content/mission-stories/main-m07/story-steps-v0.1.md), [대응표](../../content/mission-stories/main-m07/s4-official-alignment-v0.1.md)) · 교육용 설명 문체. 승인된 콘텐츠와 구현은 불필요하게 다시 수정하지 않는다.

### 게이트 판정 (현행)

| 게이트 | 값 | 근거 |
| --- | --- | --- |
| `START_GATE` | PASS | 2026-12-01 판정(아래 "START_GATE 판정 근거") |
| `STORY_GATE` | **PASS** | S1 미션 수행: B4 `76571114` 최종 내역서 필수 13항목 PASS · S2 이야기 원고 STEP 0~11 r1.1 · S3 연속성 독립 검토: GPT 검토 PASS WITH MINOR REVISION(S4-P2, 지적 반영) → Owner 13장면 채택, 이후 Owner가 실제 화면을 순서대로 검토(S4-P3·S5·S5-P1·S5-P2)하며 끊김·불명확 지점을 지적하고 모두 반영 · S4 공식 목표 대응표(필수 13항목·학습 포인트 전부 대응, 원문 전문 미보관 부분 `확인 필요`) · S5 〔공식〕·〔설계〕·〔실습 환경〕·〔보너스〕 구분과 작업 유형 4종 · S6 실측·시험 입력·계산·개념도·미확인 구분(S5-P1·S5-P2) · Owner 최종 승인 |
| `CONTENT_GATE` | **PASS** | 승인 대상 = 화면 원고 **r4**(`addfc85`). r2.1 10장면 PASS(S3) → 13장면 화면 원고 r2(GPT 보완 7건 반영, S5 착수 전 GPT 전체 화면 원고 검토) → r3(S5-P1)·r4(S5-P2) Owner 검토 질문 반영 → Owner 최종 승인 |
| `VISUAL_DESIGN_GATE` | **PASS** | 10장면 `42fa1306`(D5 GPT·D6 Owner, S2-P4) + S4-P2 변경·신규 장면(1·2·4·6) 대표 시안 4장 GPT 검토 → Owner 구현 승인(S5 착수) · 장면 7 보조 개념도(S5-P2)는 승인 유형(정적 순서도) 안의 추가로 Owner 최종 승인에 포함 |
| `VISUAL_QA_GATE` | **PASS** | Q1~Q6: S5 13장면+인트로 × 6뷰포트 × Dark/Light 162화면(구현 Codex, 검수 Claude = 구현 담당 이외), S5-P1·S5-P2 변경 장면 재측정(가로 넘침 0, 필수 라벨 최소 14.1px). S5-P1·S5-P2는 Claude가 직접 구현했으므로 독립 판정은 Owner 실제 화면 검토 · Q7·Q8: Owner가 강사 설명 없이 실제 화면을 넘기며 학습자 관점 질문(방화벽 기본 차단, API Key, 계정 분리, 제공 프로그램 범위)을 제기 → 반영 → 최종 승인 · 화면 문장 추출 읽기(§5 #15) S5·S5-P1·S5-P2 |
| `RELEASE_GATE` | **PASS** (S8, 2026-12-02 배포 후 확인) | S6 당시 보류 → S7 공개 통합 · S7-R 회귀(신규 0) · PR #56 병합 `f146015` · Pages 배포 성공 · 실제 사이트 확인 56항목 실패 0 — 위 S8 |

### 검토 기록 정리 (GPT · Owner)

| 시점 | 검토자 | 대상 | 결과 |
| --- | --- | --- | --- |
| S1 (2026-12-01) | GPT | 설계·원고 v0.1 | 이야기 구조 적합, 수정 3건 → r1 반영 |
| S2-P4 | GPT → Owner | 10장면 시안 | D5 PASS → D6 승인 `42fa1306` (`VISUAL_DESIGN_GATE = PASS`) |
| S3 착수 | Owner | 원고 r2.1 | `CONTENT_GATE = PASS` |
| S3 결과 | Owner | 10장면 실제 화면 | 화면 품질 만족, 장면 연결 부자연스러움 → S4 재구성 |
| S4-P2 | GPT → Owner | STEP 원고·13장면 설계·시안 | PASS WITH MINOR REVISION → 13장면 채택 |
| S4-P3 | Owner | 문체 | 비유적 문체 → 교과서 수준 기술 설명체, 화면 원고 분리 |
| S5 착수 | GPT → Owner | 화면 원고 r2·대표 시안 4장 | 보완 7건 반영 → 구현 승인 |
| S5-P1 | Owner | 실제 화면 | UFW 기본 차단·API Key 질문 → r3 |
| S5-P2 | Owner | 실제 화면 | 계정 분리·시작 점검 주체·제공 Agent/`monitor.sh` 범위 질문 → r4 |
| **S6** | **Owner** | **`addfc85`** | **최종 승인** |

### RELEASE_BLOCKERS (배포 준비 단계 확인 대상)

1. ~~공개 경로 없음~~ **해결(S7, 아래 S7 절):** 당시 B4-1은 비공개 미리보기(`#/__preview/b41-p1`, 개발 서버·`B41_PILOT` 빌드 전용)다. 공개 route 추가는 Owner Gate이며 별도 지시로 한다.
2. **기존 공개 Story 회귀:** 공개 통합 시 B2-1·B3-1·B3-2·B6-1 기본 모드 무변경(UI 기준 v1.3 §10)과 기존 공개 Story Playwright 전체를 다시 확인한다. 이번까지 실행한 것은 `b41-pilot` 공개 경로 + `b32-public-release` 8건(통과).
3. **Vitest 실패 5건:** `scripts/glossary_visual_contract.test.mjs` 5건 — B4-1 변경 전 기준 커밋에서도 같은 실패(B4-1 무관). 배포 전 원인 확인 또는 Owner 판단.
4. ~~표준 병합 순서~~ **해결(S6-P1):** 표준 PR #57이 `main`에 병합되었고(`b637ce9`), 이 브랜치의 표준 문서 8개를 `main` 판으로 통일했다(`c98c0c0`).
5. **push:** 승인 커밋 `addfc85`은 원격에 있음. 이 종료 기록 커밋과 표준 브랜치 커밋은 Owner push 대기. Pages 실제 경로 확인(S3)은 공개 후.
6. **남은 제약(차단 아님):** 공식 미션 원문 전문 미보관 → 대응표의 공식 문구 `확인 필요` 유지 · 제공 Agent 내부 소스 미확인(화면에 표시됨).

### 제작 교훈의 처리

B4-1 회고·사례는 이 파일과 [Story First 개정안 r5](story-first-amendment-proposal-v0.1.md)(프로젝트 기록)에 보존한다. 다른 미션에도 쓰는 일반 규칙은 **운영 표준 v1.3**(Notion 정본 §1-B)과 Git 표준 브랜치 `docs/mission-standard-v1.2-ui-v1.3` `7f40f2d`(시작 게이트 §5-B, 공통 제작 가이드 v1.1, UI v1.3 보완)에 반영했다.

## S5-P2 제공 프로그램과 직접 구현 범위 명확화 (2026-12-02, S6 최종 승인 기준)

- **배경:** Owner 학습 검토 질문 — ① 같은 그룹인 `agent-admin`·`agent-dev`를 왜 나누는가 ② 환경변수·시작 조건 검사는 교육생 기능인가 제공 프로그램 기능인가 ③ 제공 Agent와 `monitor.sh`의 범위. 기준 `5ab1f57`. 13장면·이야기 순서·시뮬레이션 유지, 새 장면·시뮬레이션 없음. Claude 직접 수행(Codex 호출 없음).
- **근거(B4 `76571114`):** 3강 §2-1(세 계정 역할, 이름 ≠ 권한) · 3강 `monitor.sh` 750 구조 · 4강 머리말(소스 없음, 관찰 범위만)·실행 출력 S5-A(`Agent listening at port 15034`, `Agent Worker Started`) · `b4-1-agent-runtime.md` 작업 17(`Cycle: 0 -> 256MB/Lv10 -> 0`, `agent_app.log` `agent-admin:agent-core 660`) · 최종 내역서 §2.3~§2.9·§5(`agent_app.log` 순환 대상 아님) · `config/etc-logrotate.d-agent-app`(monitor.log만).
- **화면 원고 r4** ([s4-screen-copy-v0.1.md](../../content/mission-stories/main-m07/s4-screen-copy-v0.1.md) §6) = 구현:
  - 인트로: "작업의 네 가지 유형"(직접 설정 STEP 0~5 · 제공 Agent STEP 6 · 직접 개발 STEP 7~9 · 기존 도구 STEP 10~11), 제공 Agent = 개발 대상이 아니라 운영·모니터링 대상. 목차의 STEP마다 유형 표시.
  - 장면 4: 보충 신설(세 계정 역할, 같은 그룹이라도 소유권·개별 권한으로 실제 권한이 다름, 이름 ≠ 권한, 완전한 직무 분리 아님) · 그림 계정 상자에 역할.
  - 장면 6: 준비는 교육생, 검사는 제공 Agent · `secret.key` 640 문장 정정(root 읽기·쓰기 / `agent-core` 읽기 / 그 밖의 일반 계정 접근 불가).
  - 장면 7: 시작 점검은 제공 Agent 기능 · 그림 단계마다 "검사 · …"와 "준비 ← STEP n" · READY 이후(LISTEN, Worker, 순환 부하, `agent_app.log`) · **그림 아래 정적 보조 개념도**(시간별 실측값 아님 표시, Worker 내부 구현 미확인 표시) · 다음 단계: 시작 점검은 한 번뿐 → `monitor.sh`.
  - 장면 8: 대상(Agent)과 주체(`monitor.sh`) · LISTEN 소켓 소유 PID · 서버 전체 자원 · 시작 점검을 대신하지 않음 · 750 ↔ 장면 4 역할 · `ufw status` 조회 권한. "점점 늘어나는" → "올렸다 내리는" 정정.
  - 장면 10: `agent_app.log`(Agent 자체) / `monitor.log`(`monitor.sh`) 구분 · cron 대상 `monitor.sh`, logrotate 대상 `monitor.log` · 그림에 "`monitor.sh`가 기록 · Agent 로그와 별개"(PC).
  - 장면 13: 설명에 제공·직접 설정·직접 작성·기존 도구 표현 · 완성 칸의 `STEP n` 자리에 작업 유형(구조도 재설계 없음, 좌표 동일).
- **구현:** `screenCopy.ts` · `B41Pilot.tsx`(인트로 유형) · `Scene04`·`SetupDiagrams`(역할) · `Scene07` + 신규 `AfterReady.tsx`(보조 개념도) · `Scene10` · `Scene13`·`ServerDiagram`(유형 표시) · `copy.ts` 근거 · `pilot.css`(장면 7 PC 주 그림 최소 높이 유지, 모바일 실행 화면 제목 색 — 기존 Dark 모바일에서 거의 안 보이던 문제 함께 수정). Playwright: 그림 선택자에서 보조 그림 제외, 인트로 문단 수 3, 보충 장면에 4 추가, 장면 7 그림 2개 모두 접근 가능한 이름 확인.
- **검증:** `tsc -b` PASS · Vitest 246 통과 · 전체 Vitest 5 실패 = 기준과 같음 · Playwright 파일럿 28 통과·1 생략 · 공개 8 통과 · `vite build` PASS, `dist` 흔적 0 · 인트로·장면 4·6·7·8·10·13 × 1920·1280·1000·390·360 × Dark/Light 캡처: 가로 넘침 0, SVG 밖 글자 0, 필수 라벨 최소 14.1px(1000)·14.7px(360), 장면 7 보조 그림 14.7~21.8px. 검수 중 수정 3건: 장면 7 주 그림이 보조 그림 때문에 1920에서 14.8px로 줄어 최소 높이 규칙 추가(→ 20.1px), 장면 4 `→ STEP 8`이 상자 밖으로 나가 문구 축약, 목차 유형 표시 줄바꿈 정리 · 화면 문장 추출본 읽기.
- **개정안 r5** ([story-first-amendment-proposal-v0.1.md](story-first-amendment-proposal-v0.1.md) §9): 구성 요소의 출처 구분(직접 개발 · 환경 설정 · 제공 프로그램 · 기존 도구)과 동작 주체·관찰 대상 구분.
- 게이트: `READY_FOR_B41_FINAL_OWNER_REVIEW`.

## S5-P1 방화벽·API Key 학습 설명 보완 (2026-12-02, S5-P2로 보완)

- **배경:** Owner가 학습 내용을 검토하며 UFW 기본 차단(default deny)의 뜻과 Agent API Key의 역할을 질문. 기준 `a9d4d1b`. 13장면 구성·시각화·시뮬레이션 유지, 새 장면·시뮬레이션 없음. 소규모 보완이라 Claude가 직접 수행(Codex 호출 없음).
- **근거 확인(B4 `76571114`):** 2강 §8(`Default: deny (incoming), allow (outgoing)`, S2 실측에는 `deny (routed)`도) · 2강 §8-2·§13-1(허용 ≠ LISTEN, timeout/refused) · 4강 §7-1~§7-5(`AGENT_KEY_PATH`=디렉터리, `secret.key` `root:agent-core 0640`, 실습 문자열, 내용 출력 금지, 경로 전달 방식) · `b4-1-agent-runtime.md` 작업 17(시도 1~3, `[3/5] … Verified 'secret.key' with correct key string`) · `b4-1-final-evidence.md` §2.4(키 파일, 내용 일치만 확인). **서버가 먼저 시작한 연결의 응답 허용은 학습가이드에 명시 문장이 없어** 화면에 "UFW의 일반적인 동작, 이번 실습에서 시험하지 않음"으로 표시.
- **화면 원고 r3** ([s4-screen-copy-v0.1.md](../../content/mission-stories/main-m07/s4-screen-copy-v0.1.md) §5): 장면 3 설명(Default Deny · Inbound DENY / Outbound ALLOW · 새 TCP 연결 예외 20022·15034)과 보충 신설(응답 통신 · 허용 ≠ LISTEN) · 장면 5 보충 앞(API Key의 실제 목적 · 공용 작업 파일과 분리 · `api_keys` ↔ `agent-core`) · 장면 6 보충 뒤(`AGENT_KEY_PATH=/opt/agent-app/api_keys`, `secret.key`, `agent_api_key_test`는 실습 문자열, `root:agent-core 640`, 설정 파일 644에는 경로만, 비밀키 화면·로그 출력 금지) · 장면 7 보충 신설(3단계 = 파일 존재·문자열 일치, 외부 API 인증 아님, Agent 내부 소스 미확인 → 다른 네트워크 기능이 없다고 단정하지 않음) · 장면 11 다음 단계에 "매분 기록이 정상적으로 수행되면" · 장면 12 보충 "계산에 따른 추정치, 절대 상한 아님". 이야기 원고 r1.1과 최초 STEP 설명은 수정하지 않음.
- **구현:** `src/b41Pilot/screenCopy.ts`(r3 문장 그대로) · `copy.ts` 근거 줄·링크(2강 §8, 4강 §7, Agent 실행 기록) · 장면 3 그림 위 기본 정책 줄(PC `UFW 기본 정책(Default Deny) — 들어오는 새 연결 DENY · 허용 목록만 예외 · 나가는 연결 ALLOW`, 모바일 `들어오는 연결 DENY · 나가는 연결 ALLOW`) · 장면 6 키 경로 띠 문구 · 장면 7 3단계 부제 `파일·문자열 일치` · Playwright 보충 장면 목록에 3·7 추가.
- **검증:** `tsc -b` PASS · Vitest(b41Pilot·missionUI·b32Story) 246 통과 · 전체 Vitest 5 실패 = 기준과 같은 `glossary_visual_contract` 5건 · Playwright 파일럿 28 통과·1 생략 · 공개 빌드 8 통과 · `vite build` PASS, `dist`에 파일럿·새 문구 0 · 변경 장면 3·5·6·7·11·12 × 1920·1280·390(+장면 3 360) × Dark/Light 캡처: 가로 넘침 0, SVG 밖 글자 0, 필수 라벨 최소 14.1px. 모바일 장면 3 기본 정책 줄이 Mac→UFW 화살표와 겹쳐 오른쪽 정렬로 1회 수정 · 화면 문장 추출본과 r3 원고 대조 일치.
- **개정안 r4** ([story-first-amendment-proposal-v0.1.md](story-first-amendment-proposal-v0.1.md) §8): 실제 서비스의 목적 · 이 미션의 실습 목적 · 실습에서 확인한 범위를 구분해 쓴다.
- 게이트: `READY_FOR_B41_FINAL_OWNER_REVIEW`.

## S5 Story First 13장면 구현 (2026-12-02, S5-P1로 보완)

- **착수:** Owner 구현 승인 · GPT 전체 화면 원고·대표 시안 4장 검토 완료 · 기준 `c78e0b1`. Lead Claude, 구현 Codex(Herdr `codex-s3`), 독립 검토 GPT, 최종 승인 Owner. Codex는 commit·push하지 않음.
- **원고 확정(Claude):** [화면 원고 r2](../../content/mission-stories/main-m07/s4-screen-copy-v0.1.md) — GPT 보완 7건 반영(장면 5 ACL 의미·목적, 장면 6 실행용 셸 전달과 직접 읽기 구분, 장면 8 직접 작성·소유자·그룹·750, 장면 9 FAIL·PENDING 구분과 우선순위, 장면 10 기록 미남음 예외, 장면 11 일반 cron 동작과 이번 실습 관찰 구분, 장면 12 매분 누적량과 순환 한계), 인트로에 과제 목적·공식 필수 요구사항 13항목(출처 한계 표기)·학습 목표. 구현 중 텍스트만 읽기 검사에서 장면 9 다음 단계 문장 1건 정정("화면에서 사라짐" → "화면에만 출력되므로 따로 저장하지 않으면 남지 않음"). 대응표 [s4-official-alignment](../../content/mission-stories/main-m07/s4-official-alignment-v0.1.md) STEP 5·7 행을 S4-P2·P3 정정에 맞춤.
- **구현 지시서:** [b4-1-s5-implementation-brief.md](b4-1-s5-implementation-brief.md).
- **구현(Codex):** `src/b41Pilot/` 13장면 — 인트로(목적·요구사항 13·학습 목표·4파트 STEP 목록), `SceneFrame`(4파트 위치 줄 · 제목 · 설명 · 그림 · 보충 · 다음 단계 · 근거), 신규 정적 장면 2·4·6(PC 시안 SVG + 모바일 세로 그림), 장면 1(준비된 것과 열한 칸 점선 · 보기 5개 · 명령 전달 재생 유지), 장면 13(장면 1과 같은 좌표의 완성판 · 네 항목과 장면 링크는 그림 아래), 기존 장면 3·5·7~12는 그림·시뮬레이션 유지하고 STEP 참조·용어·문체만 교체, 장면 8 실행 순서 띠. 새 시뮬레이션 없음.
- **검수 1차(Claude → Codex):** 장면 2 root 줄 글자 겹침·22번 라벨 넘침, 장면 8 PID 라벨 넘침과 그림 축소(1920에서 라벨 14.5px → 19.2px), 장면 13 그림 크기를 장면 1과 같게(610px), 인트로 단계 요약 중복 제거.
- **기술 검증(Claude 재실행):** `tsc -b` PASS · 전체 Vitest 744개 중 5개 실패 = 기준 `c78e0b1`(임시 worktree)과 같은 `scripts/glossary_visual_contract.test.mjs` 5건(B4-1 무관) · `B41_PILOT=1` Playwright `b41-pilot.spec.ts` 28 통과·1 생략(공개 빌드 전용) · 공개 빌드 Playwright(`b41-pilot` 공개 경로 + `b32-public-release`) 8 통과 · 기본 `vite build` PASS(기존 500 kB 경고), `dist` 398개 파일에 파일럿 경로·고유 문구·근거 SHA·`b41` 이름 0 · Claude 캡처 13장면+인트로 × 6뷰포트 × Dark/Light 162화면: 가로 넘침 0, SVG 잘림 0, 필수 라벨 최소 19.2px(1920)·14.4(1440)·14.1(1280·1000)·15.3(390)·14.7(360).
- **이야기 전달력(Claude 사전 점검, 독립 검사 아님):** 인트로~장면 13의 화면 문장만 추출해 그림 없이 읽음 — 각 STEP의 이유·결과가 설명 안에 있음, 제공 Agent(장면 6·7)와 직접 작성하는 `monitor.sh`(장면 6 보충·8)의 역할 구분, 공식 필수 13항목 모두 장면에 대응. 장면 2·4는 이전 결과를 설명 대신 그림의 "이전 단계" 표시가 맡음(S4-P3 기록대로). 독립 검사는 GPT·Owner.
- **바꾸지 않은 것:** 다른 미션 Story·공통 컴포넌트 동작, 공개 라우트(`App.tsx` DEV·`b41-p1` 조건), 시안 원본, 이야기 원고 r1.1. main 병합·배포 없음.
- 게이트: `READY_FOR_B41_FINAL_OWNER_REVIEW`.

## S4-P3 교육용 설명 문체 정비 (2026-12-02, Owner 비교 검토 대기)

- **Owner 검토:** S4-P2 시안 4개 확인, 시각화 구성·13장면 방향 유지. 설명 문체가 어색하고 지나치게 비유적 → 고등학생 정보 교과서 수준의 존댓말 기술 설명체.
- **화면 원고 v0.1** ([s4-screen-copy-v0.1.md](../../content/mission-stories/main-m07/s4-screen-copy-v0.1.md)): 인트로 + 13장면의 제목(작업명) · 설명(이전 결과 → 이유 → 수행 → 결과) · 다음 단계 · 그림 라벨. 비유 → 기술 용어 정정표, 인과 점검표(작성자 점검), 이야기 원고 ↔ 화면 원고 ↔ 현재 구현 질문 대응표. 이야기 원고는 그대로 두고 **따로 관리**한다.
- **기술 정정:** S4-P2 장면 6의 "Agent와 `monitor.sh`가 설정 파일을 직접 읽는다"는 오류. Agent는 `agent-admin`의 실행용 셸이 파일을 읽어 만든 환경변수를 물려받고(B4 `docs/b4-1-agent-runtime.md` 실행 방법), `monitor.sh`는 스크립트 안에서 직접 읽는다. 이야기 원고 STEP 5도 r1.1로 정정.
- **문체 비교안** ([visual-design/s4-p3](../../content/mission-stories/main-m07/visual-design/s4-p3/README.md)): S4-P2 시안 4개의 문장만 교체(배치·좌표 그대로). 질문형 제목 → 작업명, 이어받기 줄 → 설명 단락 안으로. PC 4뷰포트 넘침 0, 필수 라벨 최소 14.0px(1000×720)·14.8px(1280×720).
- **개정안 r2** ([story-first-amendment-proposal-v0.1.md](story-first-amendment-proposal-v0.1.md) §6): 교훈 5개(쉬운 설명 ≠ 유치한 표현 · 용어를 숨기지 말고 이유와 의미 설명 · 시각화는 설명을 보완 · 연속성은 연결 문장 존재로 판정하지 않음 · 이야기 원고와 화면 원고 분리 관리)와 원인(비유가 정확한 동작을 가려 장면 6 오류 발생).
- **바꾸지 않은 것:** `src/`·`playwright/`·s2-p3·s4-p2 시안 원본·r2.1 원고·공통 가이드 본문·다른 미션. Codex 호출 없음.
- 게이트: `READY_FOR_B41_NARRATIVE_COPY_REVIEW`.

## S4-P2 원고 보완·13장면 설계 확정 (2026-12-02, Owner 검토 대기)

- **결정:** GPT 검토 **PASS WITH MINOR REVISION** · Owner **13장면 구성 채택**(STEP 0~11 = 12장면 + 전체 복습 1장면), 연결은 강사 노트가 아니라 화면에 둔다.
- **원고 r1** ([story-steps-v0.1.md](../../content/mission-stories/main-m07/story-steps-v0.1.md)): STEP 0 Linux 서버 조건 중심(OrbStack은 사례) · STEP 1 포트 변경의 의미와 한계(2강 §5 문장 그대로, 효과를 덧붙이지 않음) · STEP 6→7→8 Agent의 자원 사용(실측 S5-A·6강 §3)으로 연결 · STEP 7 실제 실행 순서(`bin/monitor.sh`: 준비 → 프로세스 → 포트 → 방화벽 → 자원 → **기록 → 최종 판정**)와 설명 순서 구분 · STEP 8 점검 오류(ERROR)·확인 불가(PENDING)와 종료 코드 우선순위를 r2.1·`verdict()`와 일치 · STEP 9 영구 기록과 콘솔 구분, 로그 한 줄에 WARNING·판정·종료 코드가 남지 않음 · STEP 10 cron은 로그인 셸이 아님(7강 §4-6, 관찰한 환경 값) · STEP 11 유지. 원고 작성 중 근거 라벨 1건 정정(root 키 등록 거부 = 환경 문서 §10 검증 기록, "회귀 기록" 아님).
- **시안** ([visual-design/s4-p2](../../content/mission-stories/main-m07/visual-design/s4-p2/README.md)): 장면 1 변경(준비된 것 ✓ · 열한 칸 점선 · 실습 환경 가라앉힘 · 4파트) + 새 장면 2(SSH)·4(계정·그룹)·6(환경변수), 모두 정적 그림·새 시뮬레이션 없음. 연결 세 겹 — 이어받기 줄 · 그림 안 세 상태(이어받음 ✓ / 이번 STEP / 아직 없음 점선) · 다음 STEP 줄. 측정: PC 4뷰포트 가로 넘침 0, 필수 라벨 최소 14.0px(1000×720)·15.6px(1280×720). 처음 그린 장면 1이 1280×720에서 11.3px라 `viewBox` 높이 600과 낮은 화면 규칙으로 고침. 기존 시안·장면의 기술 검증은 반복하지 않음.
- **설계서 r1** ([s4-scene-restructure-v0.1.md](../../content/mission-stories/main-m07/s4-scene-restructure-v0.1.md)): 13장면 채택 기록, 장면 13 = 장면 1과 같은 배치의 완성 모습, 13장면 전체의 그림 안 이어받기 요소 표(§3-1), 공통 변경(다음 STEP 줄·세 상태 클래스·`viewBox` 600).
- **개정안 r1** ([story-first-amendment-proposal-v0.1.md](story-first-amendment-proposal-v0.1.md) §5): 확인된 방향 6개와 교훈 3개(연결 문장 ≠ 연속성 검증 · 설명 순서와 실제 순서가 다르면 밝힘 · 보안 설정의 의미와 한계). 공통 표준 반영은 별도 승인·별도 문서 PR.
- **연속성 검사:** 시안 README에 작성자 사전 점검만 있다. 개정안 §8-0 S3의 독립 검사(GPT 또는 Owner)는 대기.
- **바꾸지 않은 것:** `src/`·`playwright/`·승인 시안 s2-p3·r2.1 원고·공통 가이드 본문·다른 미션. Codex 호출 없음.
- 게이트: `STORY_GATE` 독립 연속성 검사 후 판정 · `VISUAL_DESIGN_GATE` 보완(새 장면 D5·D6) 대기 · `READY_FOR_B41_STORY_VISUAL_INTEGRATION_REVIEW`.

## 재개 방법 (새 PC)

```sh
git clone https://github.com/hyun02063185-AX-beginner/codyssey-mission-tech-glossary.git
cd codyssey-mission-tech-glossary
git fetch origin && git switch docs/b41-pilot-design-guide   # 표준 확정 커밋은 Owner push 후에만 원격에 존재
git log --oneline -3
# 근거 저장소(읽기 전용)
git clone https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1.git && git -C Codyssey_B4-1 checkout 76571114afaa03983cab33016fa9b5d047e1a6e2
```

미리보기(비공개, 개발 서버 전용):

```sh
npm ci
npm run dev:b41-p1          # → http://127.0.0.1:4180/#/__preview/b41-p1  (장면 바로 열기 ?scene=2 등)
B41_PILOT=1 PLAYWRIGHT_CHANNEL=chrome npx playwright test playwright/b41-pilot.spec.ts
```

원격에 커밋이 없으면 이 PC의 로컬 커밋뿐이다 — Mac 초기화 전에 Owner push 필요. 회귀 Playwright 실행 후에는 `reports/` 캡처 변경을 되돌린다.

## 작업 기록 (표준 v1.1 §5-A)

```txt
WORK_LEVEL: L3 (미션스토리 신설) — 이번 Phase는 S1 설계만, 필요한 역할만 가동
LEAD_AGENT: Claude Code (Opus 5.5)
REVIEW_AGENT: pending — GPT 독립 콘텐츠 검토(다음 단계). Codex 사전 검토는 호출하지 않음:
              이번 단계에 코드·UI 변경이 없어 구현 리스크가 실행되지 않음. 식별한 구현 리스크는 S2 B-0 1회로 넘김(위 다음 작업 4)
SCOPE: touched = content/mission-stories/main-m07/{design,story}-s1-v0.1.md, docs/mission-guides/b4-1-status.md,
       AGENTS.md, README.md, docs/mission-guides/{mission-start-gate,mission-repo-starter,workflow,learning-operation-policy}.md (표기·한 줄)
       protected = src/ data/ public/ scripts/ playwright/ 설정, 기존 content/mission-stories/*, 용어·지도 데이터, UI v1.2
REUSED_BASELINE: main 8d71ca5 (PR #55). 코드 무변경이라 빌드·Playwright·Vitest 재실행 안 함
QA_RUN: git diff --check, Markdown 상대 링크·앵커 검사, 보호 경로 무변경 검사, 비밀값·로컬 경로 검사, 원고 사실 ↔ B4 근거 대조(작성자 자체 — 독립 검토 아님)
CONTEXT_HANDOFF: 이 파일 + 커밋 SHA (보고 참조)
USAGE: 미측정
TOKEN_WASTE_OBSERVED: none — B4 교재는 목차·장면 관련 절만 읽음

# r1 (GPT 검토 반영)
WORK_LEVEL: L2 범위의 제한 수정 (Notion S0 지시)
LEAD_AGENT: Claude Code · REVIEW_AGENT: GPT — 수정 부분 재검토 대기 · Codex 호출 없음
SCOPE: story-s1-v0.1.md 장면 6·7·8 문장, design-s1-v0.1.md 장면 6·7·8 사실 줄, 이 파일 상태 칸. 장면 구성·다른 장면·보호 경로 무변경
REUSED_BASELINE: a5396ef 검사 결과 · 전체 재분석 없음 (B4 bin/monitor.sh 34~45·61~100·106~149행만 재확인)
QA_RUN: git diff --check, 변경 파일 링크·앵커, 보호 경로, 비밀값 검사
USAGE: 미측정

# S2-D (파일럿 개선 설계·공통 가이드)
WORK_LEVEL: L2 — 문서 설계만, Claude 단독 (Codex·Herdr 호출 없음: 코드 변경 없음, 구현 리스크는 S2-P2 사전 검토로)
LEAD_AGENT: Claude Code · REVIEW_AGENT: Owner 검토 대기
SCOPE: touched = docs/mission-guides/mission-story-production-guide.md(신규), content/mission-stories/main-m07/pilot-improvement-design-v0.1.md(신규), 이 파일
       protected = src/ data/ public/ scripts/ playwright/ 설정, 다른 미션 스토리, S1 설계·원고, UI 기준·운영 정책 원문, B4 저장소
REUSED_BASELINE: S1 설계 정독 결과, S2-P1 캡처·QA (196843b). B4 0~7강은 목차 전체·Mermaid 31개 전문·장면 2·6 관련 절만 이번에 다시 읽음
QA_RUN: git diff --check, 상대 링크·앵커 검사, 보호 경로 무변경, 비밀값·로컬 경로 검사, 설계 사실 ↔ S1 설계·B4 근거 대조(작성자 자체)
USAGE: 미측정

# S2-P2 (파일럿 개선 구현)
WORK_LEVEL: L3 · Herdr 협업
LEAD_AGENT: Claude Code (명세·UX 검토·커밋) · IMPLEMENTER: Codex `codex-p2` (사전 검토 1·구현 1·수정 2)
REVIEW_AGENT: Claude 교육 UX 검토 1회 + 지적 영역 재확인 · Owner 실제 화면 검수 대기
SCOPE: touched = src/b41Pilot/*(Provenance.tsx 신규), playwright/b41-pilot.spec.ts, 이 파일
       protected = 공통 컴포넌트·presentationTheme.css·App 라우트·다른 미션·데이터·원고·UI 기준 원문·B4 저장소
REUSED_BASELINE: S2-P1 상태 머신·QA 196843b, S2-D 설계 39abf08
QA_RUN: 위 §S2-P2 QA 결과
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: F6 1회 재수정(원인 측정 없이 지시한 탓)

# 표준 v1.2 개정안 (Visual First·환경 독립 Herdr)
WORK_LEVEL: L2 — 문서 개정만 (정책 변경이므로 독립 검토 1회 + Owner 승인)
LEAD_AGENT: Claude Code (Opus 5.5 high) · REVIEW_AGENT: Codex `codexr` (gpt-6.2-sol high, read-only, 1차 + 지적 영역 재확인 1회) · GPT 대기
SCOPE: touched = AGENTS.md, README.md, docs/mission-guides/{mission-start-gate,mission-story-production-guide,workflow,learning-operation-policy,mission-repo-starter,b4-1-status}.md
       + Notion 하위 페이지 1개(개정안). protected = src/ data/ public/ scripts/ playwright/ 설정, UI 기준 원문, 원고·설계, Notion 정본 본문, 다른 미션
REUSED_BASELINE: 8cad587 · 2026-12-01 Windows Herdr TUI read-only 검증 결과. 코드 무변경 → 빌드·Vitest·Playwright 재실행 안 함
QA_RUN: git diff --check, 변경 파일 상대 링크·앵커 검사(0건), 보호 경로 무변경, Codex 정책 정합성 검토
ENVIRONMENT: Windows 11 · PowerShell 7.7 Store판 · Herdr TUI 0.9.5 · Codex CLI 0.172.0 (pane PATH 조정 + --no-daemon)
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 링크 검사 명령이 stdin 대기로 1회 중단(재실행)

# 표준 v1.2 확정 (GPT 검토 반영)
WORK_LEVEL: L2 · LEAD_AGENT: Claude Code (Opus 5.5 high) · REVIEW_AGENT: Codex `codexf` (gpt-6.2-sol medium, read-only, 1차 8건 + 재확인 1회) · GPT PASS WITH MINOR REVISION
SCOPE: touched = 표준 개정안과 같은 8파일 + Notion 정본 페이지(v1.1→v1.2)·개정안 페이지(변경 이력 표시)
       protected = src/ data/ public/ scripts/ playwright/ 설정, UI 기준 원문(v1.3 미착수), B4-1 파일럿 구현·원고·설계, 다른 미션
REUSED_BASELINE: 333cec2 (개정안 + Codex 1차 검토) · Windows Herdr TUI 검증 결과. 코드 무변경 → 빌드·브라우저 회귀 안 함
QA_RUN: git diff --check, 상대 링크·앵커 검사 0건, CRLF 유지 확인, Notion 반영 후 재조회, Codex 정합성 검토(Notion 정본 발췌 파일 대조)
ENVIRONMENT: 위와 같음 (재검증 없음)
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: none

# S2-P3 대표 장면 시각 설계
WORK_LEVEL: L3 프로젝트의 시각 설계 단계 · LEAD_AGENT: Claude Code (Opus 5.5 high) · REVIEW_AGENT: Codex `codexv3` (gpt-6.2-sol medium, read-only, 1차 8건 + 재확인 1회) · GPT·Owner 대기
SCOPE: touched = content/mission-stories/main-m07/visual-design/s2-p3/*(신규: html 3·css·README·png 15), docs/mission-guides/{mission-ui-standard(v1.3 개정안 절),mission-story-production-guide(Owner 결정 2줄·§6 한 행),b4-1-status}.md
       protected = src/(b41Pilot 포함) · playwright/ · 다른 미션 · canonical/Atlas/용어/개념지도 · 공개 라우트 · B4 저장소(읽기 전용 clone)
REUSED_BASELINE: S2-P1 인벤토리·S2-D 31개 판정 · B4 사실 대조(S1 설계) · Windows Herdr 절차(재검증 없음)
QA_RUN: 시안 렌더 4뷰포트 측정(가로 넘침 0), 파일럿 같은 뷰포트 캡처·측정, B4 원문 사실 대조, Codex 독립 검토, 링크 검사
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 캡처 출력 경로를 POSIX 형식으로 줘 1회 재실행

# S2-P3 시안 승인·전체 장면 설계 확대
WORK_LEVEL: L3 프로젝트의 시각 설계 단계 · LEAD_AGENT: Claude Code (Opus 5.5) · REVIEW_AGENT: Codex `codex-p2` (gpt-6.2-sol high, 읽기 전용 지시, 10건 1회) · GPT·Owner 대기
SCOPE: touched = content/mission-stories/main-m07/visual-design/s2-p3/*(scene-02·04·06·07·08·09·10.html·mockup.js 신규, scene-01·03·05.html·mockup.css·README 수정, png 36장), docs/mission-guides/{mission-ui-standard(v1.3 확정안 절),mission-story-production-guide(§6 링크 한 칸),b4-1-status}.md
       protected = src/(b41Pilot 포함) · playwright/ · 설정 · 다른 미션·공개 Story · canonical/Atlas/용어/개념지도 · 공개 라우트 · B4 저장소(읽기 전용 clone)
REUSED_BASELINE: c196955 대표 시안·D1 인벤토리·S2-D 31개 판정·S2-P2 장면 8 근거표 · 환경 재조사 없음
QA_RUN: 29상태 × 4뷰포트 측정(넘침 0, 라벨 최소 14.0px), Light 표본, 토큰 대비 계산, B4 원문·증빙 PNG 대조, Codex 사실 검토, 표준 8파일 분리 시험(임시 작업 트리), 링크·앵커 검사
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 캡처 스크립트의 `?state=` 분리 오류로 장면 4·5 캡처 1회 재실행

# S2-P4 시각 설계 승인·원고 r2·구현 준비
WORK_LEVEL: L3 프로젝트의 콘텐츠·준비 단계 · LEAD_AGENT: Claude Code (Opus 5.5) · REVIEW_AGENT: GPT(시각 설계 D5 완료, 원고 r2 대기) · Codex 호출 없음
SCOPE: touched = content/mission-stories/main-m07/{story-s1-v0.1.md(r2), s3-implementation-brief-v0.1.md(신규), visual-design/s2-p3/(README·scene-02·scene-07·png 6장)}, docs/mission-guides/{mission-ui-standard(v1.3), mission-story-production-guide(§6 세 줄), b4-1-status}.md
       + 별도 worktree 브랜치 docs/mission-standard-v1.2-ui-v1.3 (표준 8파일, 링크 2곳)
       protected = src/ · playwright/ · 설정 · 다른 미션·공개 Story · canonical/Atlas/용어/개념지도 · 공개 라우트 · B4 저장소
REUSED_BASELINE: 42fa130 시안·측정 · S2-P3 Codex 사실 검토 10건 · 표준 분리 시험(S2-P3)
QA_RUN: 바뀐 PNG 6장 재캡처·측정(넘침 0, PC 라벨 최소 14px), 링크·앵커 검사, git diff --check, 보호 경로 무변경, 표준 브랜치 링크 검사
NOTION: S0 페이지에 "S2-P4 시각 설계 승인 — VISUAL_DESIGN_GATE = PASS" 절 추가(승인 SHA·시안 경로·후속 작업)
STANDARD_PR: branch docs/mission-standard-v1.2-ui-v1.3 @ 0c000075d40d065feae5b04ae4072b8acb03506d (base origin/main 8d71ca5, worktree ~/codyssey-mission-tech-glossary-std-v13)
             8 files, +539 −25 · 상대 링크 0 깨짐 · B4-1 파일 링크 2곳 → blob/6abf4465…(이 브랜치 S2-P4 커밋, push 필요) · src/content/status 없음
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: none

# S4 Story First 재정비
WORK_LEVEL: L2 콘텐츠 설계 · LEAD_AGENT: Claude Code (Opus 5.5) · REVIEW_AGENT: 없음(Owner·GPT 대기) · Codex 호출 없음
SCOPE: touched = content/mission-stories/main-m07/{story-steps-v0.1.md, s4-official-alignment-v0.1.md, s4-scene-restructure-v0.1.md}(신규), docs/mission-guides/{story-first-amendment-proposal-v0.1.md(신규), b4-1-status.md}
       protected = src/ · playwright/ · 승인 시안 · story-s1 r2.1 · 공통 가이드·시작 게이트 본문 · 다른 미션 · 공개 라우트 · B4 저장소(읽기 전용 사본)
REUSED_BASELINE: r2.1 원고 사실·근거 · S3 구현 9cf170d · 120화면 QA(재실행 안 함)
QA_RUN: 상대 링크 검사, git diff --check, 구현 문구 대조(copy.ts·Scene01.tsx)
NOTION: S0 페이지에 "S4 Story First 재정비" 절 추가(제작 교훈·개선 원칙·산출물·Owner 결정)
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 원고 인용 문구를 구현 문구로 1회 정정

# S4-P2 원고 보완·13장면 설계 확정
WORK_LEVEL: L2 콘텐츠·시각 설계 · LEAD_AGENT: Claude Code (Opus 5.5) · REVIEW_AGENT: GPT(S4 PASS WITH MINOR REVISION, S4-P2 대기) · Codex 호출 없음
SCOPE: touched = content/mission-stories/main-m07/{story-steps-v0.1.md(r1), s4-scene-restructure-v0.1.md(r1), visual-design/s4-p2/(신규: html 4·s4.css·README·png 12)}, docs/mission-guides/{story-first-amendment-proposal-v0.1.md(r1), b4-1-status.md}
       protected = src/ · playwright/ · 승인 시안 s2-p3 · story-s1 r2.1 · 공통 가이드·시작 게이트 본문 · 다른 미션 · 공개 라우트 · B4 저장소(읽기 전용 사본)
REUSED_BASELINE: s2-p3 공통 틀·B4-1 설계 규칙 · S3 120화면 QA(재실행 안 함) · B4 bin/monitor.sh·2강 §5·6강 §3·7강 §4-6 대조
QA_RUN: 시안 4개 × PC 4뷰포트 + Light 측정(넘침 0, 라벨 최소 14.0px), 상대 링크 검사, git diff --check
NOTION: S0 페이지에 "S4-P2 원고 보완·13장면 확정" 절 추가
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 장면 1 첫 시안의 viewBox 680이 1280×720에서 라벨 11.3px → 600으로 1회 재작업
# S4-P3 교육용 설명 문체 정비
WORK_LEVEL: L2 콘텐츠 문장 · LEAD_AGENT: Claude Code (Opus 5.5) · REVIEW_AGENT: Owner 비교 검토 대기 · Codex 호출 없음
SCOPE: touched = content/mission-stories/main-m07/{s4-screen-copy-v0.1.md(신규), story-steps-v0.1.md(r1.1 STEP 5), visual-design/s4-p3/(신규: html 4·README·png 12)}, docs/mission-guides/{story-first-amendment-proposal-v0.1.md(r2), b4-1-status.md}
       protected = src/ · playwright/ · s2-p3·s4-p2 시안 · story-s1 r2.1 · 공통 가이드 본문 · 다른 미션 · 공개 라우트
REUSED_BASELINE: s4-p2 배치·s4.css·측정 스크립트 · B4 docs/b4-1-agent-runtime.md·4강 §6 대조(읽는 주체 정정)
QA_RUN: 비교안 4개 × PC 4뷰포트 + Light 측정(넘침 0, 라벨 최소 14.0px), 상대 링크 검사, git diff --check
NOTION: S0 페이지에 "S4-P3 교육용 설명 문체 정비" 절 추가
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 없음
# S5 Story First 13장면 구현
WORK_LEVEL: L3 구현 · LEAD_AGENT: Claude Code (Opus 5.5) · IMPL_AGENT: Codex (Herdr codex-s3, GPT-6.2-Sol high) · REVIEW_AGENT: GPT(원고 검토 완료, 구현 독립 검토 대기) · Owner 최종 승인 대기
SCOPE: touched = src/b41Pilot/**, playwright/b41-pilot.spec.ts, content/mission-stories/main-m07/{s4-screen-copy-v0.1.md(r2), s4-official-alignment-v0.1.md(STEP 5·7 행)}, docs/mission-guides/{b4-1-s5-implementation-brief.md(신규), story-first-amendment-proposal-v0.1.md(r3 §7), b4-1-status.md}
       protected = src/App.tsx 공개 조건 · 다른 미션 Story · 공통 missionUI 동작 · 시안 s2-p3·s4-p2·s4-p3 · 이야기 원고 r1.1 · 공통 가이드 본문 · main · 배포
REUSED_BASELINE: s4-p3 시안 SVG · S3 시뮬레이션·테스트 · 기준 c78e0b1 전체 Vitest(임시 worktree, 5 실패)
QA_RUN: tsc · 전체 Vitest · Playwright 파일럿 28/1 skip · 공개 빌드 8 · vite build·dist 흔적 0 · Claude 캡처 162화면 · 화면 문장 추출 읽기
NOTION: S0 페이지에 "S5 13장면 구현" 절 추가
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 검수 1회 왕복(장면 2·8·13·인트로) · Playwright 1회 포트 충돌(직접 띄운 미리보기 서버)
# S5-P1 방화벽·API Key 학습 설명 보완
WORK_LEVEL: L2 콘텐츠 보완(구현 포함) · LEAD_AGENT: Claude Code (Opus 5.5) · Codex 호출 없음(지시대로) · REVIEW_AGENT: Owner 최종 검토 대기
SCOPE: touched = src/b41Pilot/{screenCopy.ts, copy.ts, scenes/Scene03·06·07.tsx, scenes/SetupDiagrams.tsx}, playwright/b41-pilot.spec.ts(보충 장면 목록), content/mission-stories/main-m07/s4-screen-copy-v0.1.md(r3), docs/mission-guides/{story-first-amendment-proposal-v0.1.md(r4 §8), b4-1-status.md}
       protected = 13장면 구성 · 시뮬레이션 상태 머신 · 이야기 원고 r1.1·최초 STEP 설명 · 시안 원본 · 공개 라우트 · 다른 미션 · main · 배포
REUSED_BASELINE: S5 qa.mjs·text.mjs · 기준 전체 Vitest 실패 목록(base-fail.txt) · B4 읽기 전용 사본 76571114
QA_RUN: tsc · Vitest 246 · 전체 Vitest(5 = 기준) · Playwright 파일럿 28/1 skip · 공개 8 · vite build·dist 0 · 변경 6장면 캡처 38화면 · 화면 문장 ↔ r3 대조
NOTION: S0 페이지에 "S5-P1 방화벽·API Key 설명 보완" 절 추가
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 편집 스크립트 1회 인코딩 오류(stdin heredoc) → 파일로 재실행 · 모바일 장면 3 정책 줄 위치 1회 수정
# S5-P2 제공 프로그램과 직접 구현 범위 명확화
WORK_LEVEL: L2 콘텐츠 보완(구현·정적 보조 그림 포함) · LEAD_AGENT: Claude Code (Opus 5.5) · Codex 호출 없음(지시대로) · REVIEW_AGENT: Owner 최종 검토 대기
SCOPE: touched = src/b41Pilot/{screenCopy.ts, copy.ts, B41Pilot.tsx, pilot.css, scenes/Scene04·07·10·13.tsx, scenes/SetupDiagrams.tsx, scenes/ServerDiagram.tsx, scenes/AfterReady.tsx(신규)}, playwright/b41-pilot.spec.ts, content/mission-stories/main-m07/s4-screen-copy-v0.1.md(r4), docs/mission-guides/{story-first-amendment-proposal-v0.1.md(r5 §9), b4-1-status.md}
       protected = 13장면·이야기 순서 · 시뮬레이션 상태 머신 · 장면 13 구조도 좌표 · 이야기 원고 r1.1·최초 STEP 설명 · 시안 원본 · 공개 라우트 · 다른 미션 · main · 배포
REUSED_BASELINE: S5 qa.mjs·text.mjs · 기준 전체 Vitest 실패 목록 · B4 읽기 전용 사본 76571114 · 화면 원고는 screenCopy.ts에서 추출해 r4 문단 생성(불일치 방지)
QA_RUN: tsc · Vitest 246 · 전체 Vitest(5 = 기준) · Playwright 파일럿 28/1 skip · 공개 8 · vite build·dist 0 · 변경 6장면+인트로 × 5뷰포트 × Dark/Light 캡처 · 보조 그림 별도 측정 · 화면 문장 읽기
NOTION: S0 페이지에 "S5-P2 제공 프로그램과 직접 구현 범위 명확화" 절 추가
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 편집 스크립트 앵커 2회 재시도(문자열 중간 문장·640 문장) · 장면 7 보조 그림 1차 배치가 주 그림을 줄여 재작업
# S6 Owner 최종 승인 기록·공통 제작 표준 확정
WORK_LEVEL: L2 문서(승인 기록·표준 개정) · LEAD_AGENT: Claude Code (Opus 5.5) · Codex 호출 없음(지시대로) · REVIEW_AGENT: Owner 표준 최종 검토 대기
SCOPE: touched(B4-1) = docs/mission-guides/{b4-1-status.md, story-first-amendment-proposal-v0.1.md(상태 줄)} · touched(표준 7f40f2d) = AGENTS.md, README.md, docs/mission-guides/{mission-start-gate, mission-story-production-guide, mission-ui-standard, workflow, learning-operation-policy, mission-repo-starter}.md
       protected = 승인 콘텐츠·구현(src/·content/·playwright/ 무변경) · 다른 미션 · 공개 콘텐츠 · 표준 브랜치에 B4-1 React 없음 · main · 배포
REUSED_BASELINE: S5-P2 검증 결과(addfc85) 재사용 — 콘텐츠·코드 변경 없음
QA_RUN: git diff --check · 변경 문서 상대 링크 존재 확인 · 테스트 재실행 없음(문서만)
NOTION: 운영 표준 v1.2 → v1.3(§1-B, §2 이야기 게이트·유지보수, §7 기록) · B4-1 S0 페이지 "S6 최종 승인·제작 종료" 절
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: none
# S6-P1 표준 병합 이후 브랜치 정리
WORK_LEVEL: L1 충돌 해결 · LEAD_AGENT: Claude Code (Opus 5.5) · Codex 호출 없음 · REVIEW_AGENT: Owner
SCOPE: merge origin/main → c98c0c0 (표준 8파일 = origin/main) · 기록 = docs/mission-guides/b4-1-status.md · protected = src/·content/·playwright/·승인 기록 무변경, 공개 라우트·PR #56 병합·배포 없음
REUSED_BASELINE: S5-P2 검증(addfc85) — 코드·콘텐츠 변경 없음
QA_RUN: 8파일 origin/main 일치 · 미해결 0 · 충돌 마커 0 · git diff --check · 커밋 보존 · 보호 경로 diff 0
NOTION: B4-1 S0 페이지에 "S6-P1 표준 병합 이후 브랜치 정리" 절
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: zsh 변수 단어 분리로 checkout 1회 실패 → 배열로 재실행
# S7 정식 공개 통합·배포 준비
WORK_LEVEL: L3 · LEAD_AGENT: Claude Code (Opus 5.5) · IMPLEMENT_AGENT: Codex via Herdr (gpt-6.2-sol high, workspace-write, on-request, --no-daemon) · REVIEW_AGENT: GPT 독립 검토 대기 → Owner
SCOPE: touched = src/App.tsx, src/missionLearning.ts, src/b41Pilot/{B41Story.tsx(← B41Pilot.tsx), paths.ts, scenes/Scene13.tsx(prop)}, playwright/{b41-story.spec.ts(← b41-pilot.spec.ts), mission-learning-entry.spec.ts}, src/b21Learning/service.test.tsx, 공통 4파일·package.json(main 판 복원), docs/mission-guides/b4-1-status.md
       protected = 승인 화면 문장·그림·시뮬레이션(1ec8a14 대비 0) · 다른 미션 라우트·직접 주소 · B3-2 기본 v0.7 · content/·data/·public/ · main · 배포
REUSED_BASELINE: S5 qa.mjs(경로만 바꾼 사본) · 변경 전 HEAD 1ec8a14 미리보기를 임시 worktree로 띄워 픽셀 비교 · main b637ce9 임시 worktree에서 Vitest·Playwright 기준 실행
QA_RUN: tsc · Vitest 관련 262 · 전체 Vitest(5 = main) · b41-story 49 · npm run build · 공개 빌드 10 · dist 0 · 회귀 20 spec main 263 완료 / 브랜치 74/263 중단(미완료) · 42화면 픽셀 비교 · 공개 진입·복귀 8흐름
NOTION: B4-1 S0 페이지에 "S7 정식 공개 통합·배포 준비" 절
RESUME: 브랜치 회귀 189건 — 상태 문서 S7 "회귀 검증 재개" · 증빙 reports/b41-s7-release/
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 전체 Playwright 647건 기준 실행을 시작했다가 시간 과다로 20 spec 목표 회귀로 교체 · Codex 지시서의 git mv·checkout(인덱스 변경) 지시 → 승인 요청 발생 후 정정 · Codex 샌드박스 포트 바인딩 불가로 브라우저 검증 이관
# S8 정식 배포 확인·제작 종료
WORK_LEVEL: L1 확인·기록 · LEAD_AGENT: Claude Code (Opus 5.5) · Codex·Herdr 호출 없음(지시대로, 코드 변경 없음) · REVIEW_AGENT: Owner
SCOPE: touched = docs/mission-guides/b4-1-status.md, reports/b41-s8-release/{README.md, deploy.txt, live-check.mjs, live-check.txt}
       protected = src/·content/·playwright/·data/·public/·승인 콘텐츠·구현 무변경 · main 직접 커밋 없음(기록 브랜치)
REUSED_BASELINE: S7(c7e9a0a) 빌드·B4-1 49·공개 빌드 10·픽셀 42장 · S7-R 263건 판정 — db1e9b6 이후 코드 변경 0
QA_RUN: gh run/deployments 조회 · curl 자산 검사 · live-check.mjs 실제 공개 사이트 56항목 × 2회 PASS(스크립트 결함 4건 수정 후) · git diff --check
NOTION: B4-1 S0 페이지 "S8 정식 배포 확인·제작 종료" 절 · 미션 카드 현재 상태 줄
USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 확인 스크립트 선택자·대기 결함으로 3회 재실행
```

## 작업 중 확인한 사실 충돌

| 항목 | 기록 A | 기록 B | 채택 |
| --- | --- | --- | --- |
| 임계값 비교 | B4 `docs/b4-1-official-alignment.md`(작업 16): 소수 첫째 자리 반올림 값 기준 | B4 `bin/monitor.sh` 309행 · 6강 §6-3 · 최종 내역서 §2.8 · S7-D: **반올림 전 값** | B (현행 소스·실측). A는 이후 대체된 과거 기록 |
| sudo | 작업 16 문서: 세 계정 모두 sudo 없음 | 최종 내역서 §2.3·§2.7(작업 19): `agent-admin`만 `ufw status` 한 명령 | B (최종) |
| 기존 Story 회귀 | S2-P1 QA 결과: 5종 "54 passed" | S2-P2(2026-12-01): 같은 5종 96건 중 54 passed·42 failed, main 동등 소스에서도 같은 42건 실패 | B — S2-P1 기록은 실패 건수를 빠뜨렸을 가능성. 기존 실패 원인 조사는 별도 작업 |
| 운영 로그 크기 비율(장면 9) | S1 원고 r1 강사 노트: "기준의 약 3%" | 실측 S8 173,897 B ÷ 9,437,184 B ≈ 1.8% | B — 원고 수치는 근거를 찾지 못함. 원고 개정 때 정정 |
| 격리 순환 시험 근거(장면 9) | S2-P1·P2 파일럿: task22 회귀 출력 링크 | 9 MiB 경계·연속 14회는 `docs/b4-1-log-rotation.md` 작업 21(같은 문서 앞부분의 10M 시험과 구분) | B — 구현 때 근거 링크 정정 |
| 장면 7 출구 수 | S1 원고 r1: "두 곳"(화면·파일) | 설계 v0.1 §6-7·5강 구조도 3: 세 출구(콘솔·로그·종료 코드) | B — 원고 개정 대상 |
| 원고 사실 3건 해소 | 위 표의 "약 3%"·격리 근거·출구 수 | 원고 r2(S2-P4) | 해소 — 원고 r2가 B를 따름 |
