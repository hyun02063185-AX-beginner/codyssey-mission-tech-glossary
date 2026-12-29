# RESUME — B4-2 교착상태 심화 학습 (구현 단계)

- Updated: 2026-12-29
- Repo / Branch: `codyssey-mission-tech-glossary` · `content/b42-deadlock-prevention` · 승인 시안 `6746118` 위에 구현. HEAD는 `git log -1`로 확인
- Gate: Owner 시안 승인 완료 · GPT 설계 검토 완료 · 웹 구현 완료 · Claude 독립 검수 PASS · **GPT 최종 검수와 Owner 승인 대기. main에 병합하지 않음**
- LEAD_AGENT Claude Opus 5.6 · REVIEW_AGENT 별도 Claude(읽기 전용)

## 보는 곳

`npm ci && npm run dev` 뒤 `/#/missions/main-M08/story?screen=DP-1`(DP-2, DP-3). 상태 예: `?screen=DP-3&from=11&method=order&step=3`. 대표 캡처는 `shots/web/`.

## 구현 결과

| 대상 | 내용 |
| --- | --- |
| DP-1 | 주소 공간은 기본적으로 분리되고, 요청하면 메모리 일부를 공유할 수 있음을 본문 · 그림 · 표에 표시 |
| DP-2 | 승인된 5단계 시각화 유지 |
| DP-3 | 방법 6개를 칸 단위로 재생. 상세 비교표는 설명(P)으로 이동 |
| 이동 | 본편 9 · 10 · 11 → DP-1 · 2 · 3, 돌아가기는 출발한 본편(`from`). 본편 12장과 SQ-1~3 유지 |
| 본편 11 | 앱 로그와 외부 관제의 차이, futex_wait만으로 확정할 수 없음 |
| 용어 | Deadlock 네 조건 · 예방 · 복구, Watchdog 세 수준, Futex 신규(523 → 524개)와 관계 3개 |

CPU 관측 PARTIAL 판정과 실험 수치는 바꾸지 않았다. 새 실험과 제공 앱 실행도 없다.

## 변경 파일

- 웹: `src/b42Story/`의 `prevention*`(신규 5개), `navigation`, `B42Story`, `B42Frame`, `screenCopy`, `mainCopy`, `stepCopy`
- 원고: `story-dp-content-v0.2.md`(구현 원고, v0.1은 승인 시안용으로 보존), `story-r3-content-v0.1.md`(본편 11 문장)
- 용어 · 데이터: `content/terms/{deadlock,watchdog,futex}.md`, `data/curated/`, `data/encyclopedia/clusters/system-process.json`, 생성물(`data/knowledge-maps/atlas/`, `src/data/generated/`, `dist-extension/glossary.json`)
- 용어 수 524 반영: `README.md`, `docs/knowledge-encyclopedia/06-agent-governance-model.md`, `scripts/validate_encyclopedia.py`, 관련 시험. `scripts/build_web_data.py`는 표를 보여 줄 용어 3개 추가
- 시험: `playwright/b42-story.spec.ts`, `src/b42Story/*.test.ts`, `scripts/glossary_visual_contract.test.mjs`와 fixture

`dist-extension/glossary.json`에는 이번 범위 밖 5개 용어(access-control, access-control-list, relational-database, http, tcp)의 변경도 있다. 이전 커밋의 웹 데이터에는 이미 있던 내용이며, 뒤처져 있던 확장용 파일이 재생성으로 따라잡은 것이다.

## 테스트 결과

| 검사 | 결과 |
| --- | --- |
| 단위 시험 전체 | 975개 중 970 통과, 5 실패(기존 실패, 아래 1) |
| B4-2 브라우저 시험(배포 빌드) | 45개 모두 통과. 이동 · 복귀, 재생, 잘못된 주소, Dark/Light, 해상도별 글자 크기와 잘림 |
| 공통 화면 · 용어 찾기 · 사전 | 104개 중 95 통과, 9 실패. 1개는 용어 수 표기로 고친 뒤 통과, 8개는 기존 실패(아래 2) |
| B4-1 스토리 | 38개 중 37 통과, 1 실패(아래 3) |
| B1-1 · B2-1 · B3-1 · B6-1 등 스토리 | 84개 중 83 통과. 1개는 여러 시험을 함께 돌릴 때만 실패했고 따로 돌리면 통과 |
| B3-2 스토리 v08 | 64개 통과 |
| 개념 지도 · 기술 지도 | 46개 통과 |
| 데이터 검증 · 내용 무결성 · 빌드 | 오류 0, 통과 |

기존 실패는 승인 커밋 `6746118`에서도 같은 자리에서 실패하는 것을 확인했고, 범위 밖이라 고치지 않았다.
1. `scripts/glossary_visual_contract.test.mjs` 5개: 이전 http · tcp 용어 변경 뒤 옛 해시와 SVG 목록이 갱신되지 않은 것으로 본다.
2. `playwright/mission-story-ui-v12.spec.ts`의 "shared overview" 8개.
3. `playwright/b41-story.spec.ts`의 "does not inherit B4-2 styling": 없어진 화면 번호 `4-4`를 연다. 번호를 DP-3으로 바꾼 임시 시험에서는 통과해, 새 스타일이 B4-1에 섞이지 않음을 확인했다.

## 독립 검수 결과

차단 0, 권고 7. 5개 반영, 2개는 후속으로 남김. 재확인 최종 판정 PASS. 상세는 `review.md`.

## 미확인 · 남은 일

- 후속 1: 마지막 단계에서 "다음 단계"가 꺼지며 키보드 초점을 잃는다(기존 본편도 같음).
- 후속 2: 본편으로 돌아가면 보던 단계가 아니라 1단계부터 보인다.
- 확인하지 못함: Chrome 외 브라우저, 화면 읽기 프로그램, 실제 휴대전화, 200% 확대. 위 표에 없는 브라우저 시험은 돌리지 않았다.
- 제공 앱의 락과 watchdog 내부 구현은 미확인이며 화면과 용어에도 그렇게 적었다.
- Notion과 미션 저장소는 수정하지 않았다.

## 다음 작업

GPT 최종 검수 → Owner 승인 → 병합.
