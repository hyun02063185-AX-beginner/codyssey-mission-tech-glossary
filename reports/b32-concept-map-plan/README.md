# B3-2 개념지도 Phase A — 설계·시안 보고

B3-2(`main-m06`) 미션 개념지도의 **설계와 시각 설계 시안**이다. 웹 통합·라우터 등록·학습자료 등록·main 병합·배포는 하지 않았다(`WEB IMPLEMENTATION: NOT STARTED`). 재개 방법은 [RESUME.md](RESUME.md).

## 산출물

| 작업지시 산출물 | 위치 |
| --- | --- |
| 개념지도 설계서 (START_GATE 판정 포함) | [concept-map-design-v0.1.md](../../content/mission-stories/main-m06/concept-map-design-v0.1.md) |
| 노드 목록과 선정 근거 | 설계서 §4 (30개, 모두 기본 보기) |
| 관계 목록과 기술적 근거 | 설계서 §5 (35개, 근거 ID 8종) · 비교 카드 10 · 확장 4 |
| 기술 축별 배치 계획 | 설계서 §3 · [layout.mjs](layout.mjs) (교차 0 · 겹침 0 · 카드 통과 0) |
| 미션 스토리·용어사전 연결표 | 설계서 §7 (주소 계약 · 관점 복귀 규칙 · 노드별 연결표 · 미등록 용어) |
| PC·모바일 시각 설계 시안 | [preview/](preview/) · [captures/](captures/) 20장 |
| Codex 독립 설계 검토 | [codex-review.md](codex-review.md) (1차 엔진 분석 · 2차 설계 검토) |
| 구현 범위와 재사용 엔진 | 설계서 §9 (공통 엔진 `MissionConceptMapEngine`, 엔진 변경 0) |
| 미확인 사항 · Owner 결정 | 설계서 §12 · §11 |
| 재개 문서 | [RESUME.md](RESUME.md) |
| 데이터 초안 | [concept-map-draft-v0.1.json](../../content/mission-stories/main-m06/concept-map-draft-v0.1.json) |

## 시안 여는 법

저장소 루트에서(의존성은 사이트와 같다: `npm ci`):

```sh
npx vite --config reports/b32-concept-map-plan/preview/vite.config.mts
```

브라우저에서 `http://localhost:5188/#/missions/main-M06/story/concepts`를 연다. 필수 시안 다섯 개는 주소로 바로 열 수 있다.

| 필수 시안 | 주소 뒤에 붙일 것 | 캡처 |
| --- | --- | --- |
| ① 기본 전체 지도 | (없음) | `captures/01-default-1920.png` 외 1440·1280·1000·390 |
| ② Git–Python 관계 선택 | `?rel=R07` 또는 `?node=N13&story=unit%3Dgit-result%26lens%3Dgit` | `captures/02-*.png` |
| ③ Python–AI 관계 선택 | `?rel=R29` 또는 `?node=N21` | `captures/03-*.png` |
| ④ 혼동 개념 비교 | `?node=N25&detail=C04` · `?node=N03&detail=C01` · `?node=N01&detail=C10` | `captures/04-*.png` (확장 펼침 `?node=N26&detail=E03`은 `06-extension-1440.png`) |
| ⑤ 모바일 탐색과 상세 패널 | 브라우저 폭 390 또는 360에서 `?node=N13…` · `?rel=R29` · 기본 화면에서 "읽기 크기" | `captures/05-*.png` |

지도 밖으로 나가는 링크(스토리·용어사전)는 시안에 없는 화면이라 "검토용 시안 밖의 경로" 화면이 정식 서비스의 주소를 보여 준다.

## 검증 명령

| 명령 | 결과 (2026-12-03) |
| --- | --- |
| `node reports/b32-concept-map-plan/layout.mjs` | 1960×804 · 교차 0 · 겹침 0 · 카드 통과 0 (실행하면 JSON의 `layout`을 다시 쓴다) |
| `python reports/b32-concept-map-plan/validate_draft.py` | PASS — 공통 계약(`scripts/mission_concept_map_common.py`) + v0.7 단위·단계 ID와 제목 26개 일치 + 기본 보기 연결성(한 덩어리) + 고정 좌표·선 경로의 시작·끝·직각·교차 + 생성 용어사전 ID 53개 실재 + Git↔AI 직접 관계 0 + 이웃하지 않는 층 직결 0 + REST·서버 기술 용어는 확장에만. 일부러 깨뜨린 사본으로 연결성·경로 검사가 실패하는 것도 확인 |
| `python reports/b32-concept-map-plan/render_tables.py` | 설계서 표 5종을 JSON에서 다시 그림 |
| `node reports/b32-concept-map-plan/capture.mjs .` (시안 서버 실행 중) | 20장 · 콘솔 오류 0 · 가로 넘침 0 · 테마 실제 적용 · 링크 확인 8건(`ret`·`from-lab` 보존 포함) (`captures/capture-log.txt`) |
| `npx tsc --noEmit … preview/main.tsx` | 오류 0 |

사이트 빌드·Playwright 회귀는 실행하지 않았다. 사이트 코드를 바꾸지 않았기 때문이며, Phase C 구현 때 실행한다. 시안 캡처는 구현 담당(Claude)의 확인이며 `VISUAL_QA_GATE`가 아니다.
