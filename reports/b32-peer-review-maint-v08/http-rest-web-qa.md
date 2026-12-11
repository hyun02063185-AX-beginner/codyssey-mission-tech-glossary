# 사전 필수 학습 「HTTP와 REST의 이해」 웹 통합 — 검증 · 독립 화면 검수 기록

> 2026-12-11 · 구현 Codex `b32-http-impl`(Herdr `w1:p5`, `-s workspace-write -a never`, Full Access 아님) · 독립 검토 · 화면 검수 Claude Code (Opus 5.5, 구현 외 담당)
> 작업지시 [codex-brief-http-rest.md](codex-brief-http-rest.md) · 빌드 원고 [learning-v0.8.md](../../content/mission-stories/main-m06/learning-v0.8.md) `### rest` · 승인 원고 [side-http-rest-v0.8-r2.md](../../content/mission-stories/main-m06/side-http-rest-v0.8-r2.md) · 승인 시안 [mockup-v0.8-http-rest/](../../content/mission-stories/main-m06/mockup-v0.8-http-rest/index.html)

## 1. 자동 검증 (macOS · Node v24.23.0 · 설치된 Chrome, `PLAYWRIGHT_CHANNEL=chrome`)

| 검증 | 결과 |
| --- | --- |
| `npx tsc -b` | PASS |
| `npx vitest run` (전체) | 822 PASS · 5 FAIL. FAIL 5건은 모두 `scripts/glossary_visual_contract.test.mjs`(용어사전 시각 계약 해시)이다. 기준 커밋 `a21335e`의 별도 작업 트리에서도 같은 5건이 실패해 **이번 변경과 무관한 기존 실패**로 확인했다. B3-2 관련(`src/b32Story` · `src/b32ConceptMap`) 227건은 모두 PASS |
| `vite build` — 공개(production) · `b32-v08` · `b32-v07` | 모두 PASS |
| Playwright `B32_V08=1` `b32-story-v08.spec.ts` + `b32-concept-map.spec.ts` | **62 PASS** |
| Playwright `B32_V07=1` `b32-learning-refine-v07.spec.ts` | **26 PASS** (v0.7 보존판 영향 없음) |
| Playwright `B32_PUBLIC_RELEASE=1` `b32-public-release.spec.ts` (production 빌드 미리 보기) | **7 PASS** (다른 미션 · 개념지도 · 용어사전 공개 진입 포함) |
| 독립 화면 검수 스크립트 [qa-http-rest.mjs](qa-http-rest.mjs) → [로그](qa-http-rest-log.txt) | **68 PASS · FAIL 0**: 6뷰포트 × (허브 + 8장면) 가로 넘침 0(접힘 모두 연 상태), 1920 첫 화면에 시각화 시작, 뷰포트마다 외부 요청 0 · 페이지 오류 0 |
| 실제 AI API 호출 | 0회 (네트워크 요청을 만드는 코드 · 테스트 없음, 검수 중 외부 요청 0) |

Playwright에 새로 들어간 주요 검사: 8장면 순서 · 진행 줄 · 이전/다음 · 장면 1 이전 = 허브 · 장면 8 다음 = 관점별 첫 Main 장면 또는 `ret` 장면 · 장면 2 부분 버튼 · 장면 3 메서드(화살표 키) · 장면 6 행 고르기 · 장면 4 반복 요청 네 사례와 초기화 · 장면 7 기준표 11행 재현 · 옛 주소(`side=rest-3`, `side=rest-1&lens=python`, `story=SQ03-4`) · 개념지도 HTTP 노드 왕복 · 허브 두 경로 · 관점 세 개 · 6뷰포트 넘침 · 1920/1280/390 내부 배치(메시지 줄 · 라디오 간격 · 요청 줄 한 줄).

## 2. 독립 화면 검수 — 발견 · 처리

| ID | 심각도 | 발견 (실제 화면) | 처리 |
| --- | --- | --- | --- |
| F1 | 중간 | 1920에서 오른쪽 위 `학습자료` 메뉴가 펼쳐진 채 카드를 덮음 | 일부는 검수 스크립트가 모든 `<details>`를 연 탓이었다. 구현도 사전 학습 장면 진입 때 메뉴를 닫힌 상태로 초기화하도록 정리. 스크립트는 본문 접힘만 열도록 고침 |
| F2 | 중간 | 복귀 버튼 `<제목>으로 돌아가기`의 조사가 모음 끝 제목에서 틀림 | `<제목> 장면으로 돌아가기`로 통일(버튼 · 아래 링크 · 테스트) |
| F3 | 낮음 | 사전 학습 장면 상단에 Main 장면과 같은 `학습 허브` 링크가 없음 | 같은 위치에 추가(관점 유지) |
| V1 | 높음 | 장면 2 요청 카드가 1920에서 글자 하나씩 세로로 쌓이고 카드 사이 `요청 하나에 최종 응답 하나`가 안 보임 | 원인: Main 장면 CSS와 클래스 이름 충돌. 사전 학습 전용 클래스로 분리. 1920 · 1280 · 390 배치 검사 추가 |
| V2 | 높음 | 장면 6 `요청 한 줄로 쓰면`의 라디오와 이름이 떨어지고 주소가 글자 단위로 줄바꿈 | 라디오 + 이름을 붙이고 `PATCH /memos/1` 한 줄. 간격 · 줄 높이 검사 추가 |
| V3 | 낮음 | 장면 1 · 6의 JSON 상자 위에 `{`가 따로 뜨고 `표현` 배지와 겹침 | 중복 여는 중괄호 제거 |
| — | 원고 | 장면 3 · 7 깊이 보기 첫 문장이 제작 지시문(“…표로 보인다”)이었음(Codex 보고) | 빌드 원고 문장을 학습자 문장으로 고침(Claude) |

수정 뒤 재검증 결과가 §1이다. 최종 캡처: [qa-http-rest-captures/](qa-http-rest-captures/) (허브 + 8장면 × 1920 · 1280 · 390, 27장).

## 3. 보존 확인

| 항목 | 결과 |
| --- | --- |
| R7 REST CRUD 시뮬레이션 | 기존 v0.7/v0.8 `sim:crud`와 같은 `Crud` 컴포넌트(`B32VisualRestV07.tsx`)를 그대로 렌더링. 데이터(초기 메모 · 다음 ID · 기준표 11행 · 실행 규칙)는 원고 값 그대로이며 파서의 `runCrud` 대조 검사를 통과. `restCrudV06.ts` 변경 0 |
| R4 안전성 · 멱등성 | `restCrudV06.ts`의 `initialStore` · `runCrud`를 import(사본 없음). 네 사례 Playwright 통과 |
| Main Story 13장면 · 시뮬레이션 | 기존 v0.8 Main 테스트 전부 통과. Main 문장 변경은 D-H6(`validate-exit` commit 검사 문장, 검사 목록 불릿 라벨)과 `api-request` 발표자 노트의 `Side Quest B` 표기, 장면 7 · 10의 사전 학습 링크 이름뿐 |
| v0.7 · 다른 미션 | `*V07*` 파일 변경은 `B32VisualAiV07.tsx`의 선택 prop `sideLabel` 하나(생략 시 기존 라벨). 공유 개념지도(`src/missionConceptMap/*`)는 선택 훅 3개(`storyCopy` · `originNotice` · `storyState`)와 `sceneTargets`의 선택 인자 추가뿐이며, 훅이 없는 다른 미션은 기존 동작. v0.7 · 공개판 · 개념지도 스펙 통과 |
| 보호 영역 | `data/` · `assets/` · `scripts/` · `learning-v0.7.md` 이하 원고 · `restCrudV06.ts` · `Codyssey_B3-2` 변경 0 |
| Practice Lab | 허브 목록 · Lab 화면 · `관련 실습` 링크 유지(D-H7) |

## 4. Owner 결정 반영

| ID | 반영 |
| --- | --- |
| D-H1 | 단계 4개(HTTP 기초 · HTTP 메서드 · REST · 시뮬레이션과 미션 연결), 장면 8개 |
| D-H2 | 새 장면 ID 8개, `## Side 단계 별칭`으로 `side` · `ret` · Lab `from`/`ret` · `b32-lab` 토큰 · 용어사전 복귀 · 개념지도 원점/장면 링크 정규화, `SQ03-*` 대상 교체. `b32-v07` 모드는 옛 ID 그대로 |
| D-H3 | 개념지도 N22(HTTP) · N23(HTTPS)의 장면 링크 → `rest-http`(노드 기준 v0.8 덮어쓰기, 지도 데이터 · 관계 · 검증 스크립트 변경 없음) |
| D-H4 | 허브 `먼저 · 사전 필수 학습` / `다음 · Main Story` 두 칸, Main 시작 링크 제한 없음 |
| D-H5 | 새 용어는 화면 안에서 풀이, 용어사전 데이터 변경 없음 |
| D-H6 | `validate-exit` 해설의 commit 검사 문장(코드 블록 시작 · `#` · `-` · `Title:` 명시), 검사 목록 불릿 라벨 `세 부분마다 “- ” 뒤에 내용이 있는 줄 하나 이상` |
| D-H7 | Practice Lab 유지. README 병합 뒤 별도 작업 |
| D-H8 | 400 기록: 첫 실행의 오류 줄 · 요청 횟수와 별도 진단 요청의 HTML 본문을 나눠 설명(장면 2 깊이 보기). 옛 `rest-4` 문장은 장면 교체로 사라짐 |

## 5. 남은 것

- **Owner 실제 웹 검수**(VISUAL_QA는 구현 외 담당 검수까지 완료 · Owner 확인 대기). main 병합 · 배포는 그 뒤.
- README 병합 뒤: Practice Lab 메뉴 · 관련 학습 경로 정리와 README 링크 연결(원고 r2 §4-3 · §4-4).
- 기존 실패 `glossary_visual_contract.test.mjs` 5건은 이 작업 범위 밖(용어사전 작업 쪽 확인 필요).
