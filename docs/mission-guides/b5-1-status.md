# B5-1 미션스토리 — 상태·재개 기록

> 이 파일은 B5-1(`main-m09`) 학습 콘텐츠의 **진행 상태와 재개 정보**다. 승인·병합·공개 기록이 아니다. 형식은 [미션 시작 게이트 §7](mission-start-gate.md#7-환경-독립-재개-계약).

## 현재 상태

| 항목 | 값 |
| --- | --- |
| Updated | 2026-12-14 · **참고 초안 v0.2 — GPT 독립 검토 R1~R5 기술 설명 정정**(v0.1 `cf435ea` 기준). 파일 이름은 `-v0.1` 유지, 각 문서 머리에 개정 이력 |
| 미션 | B5-1 — 정보를 엄청 빠르게 찾아주는 작은 저장소 만들기 · 저장소 ID `main-m09` |
| Notion | [B5-1 미션 카드](https://app.notion.com/p/3d462d4e038081219a0fc3358bbdf9f0) "B5-1 미션 스토리 선행 준비 — Owner 결정"(2026-12-14) · 표준 [v1.4](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) |
| 미션 저장소 | [Codyssey_B5-1](https://github.com/hyun02063185-AX-beginner/Codyssey_B5-1) `feat/m1-core` `ed230c5072812ebf4dd8eb1bcaa95ed4bbd6cf6c` (읽기 전용 참조, main 병합 전) — 121개 시험 PASS, FEATURE_GATE PARTIAL(Python 3.8 실제 실행 미검증) |
| 이 저장소 | branch `content/b51-story-draft` · base `origin/main` `16b66fb86f57888040c4cc532dfd34b8bb2a9108` · v0.1 `cf435ea9bd2266d8825c25fc98d26100ca85ad76`(push·GPT 검토 완료) · v0.2 = 이 파일을 담은 커밋 |
| 단계 | **선행 준비(학습용 참고 초안).** 운영 정책상 정식 S0·S1 승인과 S2는 Owner M2 직접 학습 이후 재검토. 이번 미션에 한정한 선행이며 표준 변경이 아니다 |
| 게이트 | `START_GATE = PASS`(미션) · `FEATURE_GATE = PARTIAL` · **`STORY_GATE = PARTIAL`**(v0.1 GPT 연속성 독립 검토 수행·수용, v0.2 차이 검토 대기, Owner M2 학습 미반영 — 승인 금지) · `CONTENT_GATE` 미승인 · `VISUAL_DESIGN_GATE` 미승인(텍스트 후보만, 시안 없음) · `VISUAL_QA_GATE` 미진행 · `RELEASE_GATE` 미진행 |
| Push / 병합 / 공개 | 로컬 커밋 · **Owner push 대기** · main 병합 금지 · Pages 배포 금지 |

## 산출물

| 파일 | 내용 |
| --- | --- |
| [story-s0-draft-v0.1.md](../../content/mission-stories/main-m09/story-s0-draft-v0.1.md) | §2 소스·요구 대조 · §3 이야기 원고 STEP 0~7·에필로그 · §5 공식 학습 목표 대응표 · §6 개념지도 관계 초안 · §7 Scene 후보(미확정) · §8 Side Quest · §9 재사용 범위 · §10 Owner 실습 체크포인트(비어 있음) · §11 Owner 결정 사항 |
| [story-s1-visual-candidates-v0.1.md](../../content/mission-stories/main-m09/story-s1-visual-candidates-v0.1.md) | 장면별 시각화 형식 후보, 해시 칸 번호 실제 계산값, SIM-1(한도 30바이트·GET 토글)·SIM-2(옛 만료 기록) 근거 점검, 대표 시안 후보 |

## v0.2 정정 기록 (GPT 독립 검토 R1~R5 · Notion "B5-1 참고 초안 v0.2 정정 착수 지시")

근거는 모두 미션 소스 `ed230c5`에서 다시 확인했다(`dlinkedlist.py` `move_to_front`·`_unlink`·`_link_after`, `minheap.py` `push`·`_grow`, `store.py` 공개 메서드·`_purge_expired`·`set`, `commands.py` `execute`). 검증 수치(버킷 값, 11·9·13 → 33 → 22, evicted 1, SIM-1 22/24, SIM-2, TTL 2)는 바꾸지 않았다.

| ID | 정정 전 (v0.1) | 정정 후 (v0.2) | 위치 |
| --- | --- | --- | --- |
| R1 | "연결 4개만 바꿔 맨 앞으로", "그 노드와 양옆의 연결만" | 떼어 내기(양옆 이웃끼리 연결, 노드 prev·next 비움) → 다시 잇기(머리 센티넬과 옛 첫 노드 사이) 두 단계, 이미 MRU면 이동 없음. "4개" 삭제 | S0 STEP 3 · S1 STEP 3 행 |
| R2 | 힙 넣기·꺼내기 "O(log n)", 루트 = "가장 이른 만료", 정리 비용 "만료된 개수에 비례" | H = 힙 기록 수(유효+오래된). peek O(1), push 분할 상환 O(log H)·배열 확장 때 O(H), pop O(log H), 꺼낸 기록 k개 정리 O(k log(H+1))(해시맵 평균 상수·고정 길이 키 비교 가정), k=0이면 루트 확인만. 유효/오래된(stale) 기록 정의, 루트 = "가장 이른 만료 후보", **백그라운드 만료 없음**(Store 호출 때만 정리) | S0 STEP 5·에필로그·§4·SQ1·SQ4·SQ6 · S1 STEP 5 행·점검표 |
| R3 | "모든 명령이 키 → 값 찾기", "모든 명령은 시작할 때 시계를 읽고" | 키 기반 명령 6개(SET·GET·DEL·EXISTS·EXPIRE·TTL)와 관리 명령(DBSIZE 개수·KEYS 전체 목록·CONFIG SET·INFO) 구분. 명령 처리 단계 검사에 걸리면 Store를 부르지 않음, Store 공개 메서드가 불릴 때 시각 1회·만료 정리. D-04는 원문 요구(키 기반 명령 전)보다 넓힌 설계임을 표시 | S0 §2 표 2곳 · STEP 1·2 · §4 · STEP 7 · S1 STEP 1 행 |
| R4 | "가장 덜 쓰인", "오래 쓰지 않은/안 쓴", "자주 쓰이더라도", OOM "변화 없음" 단일 서술, "한글 한 글자 3바이트·이모지 보통 4바이트" | LRU = "가장 오래 사용되지 않은"으로 통일, LFU(사용 횟수)와 구분 문장 추가. OOM: 선행 만료 정리(SET 호출 맨 앞, 같은 키 포함 가능)와 OOM 거부(살아 있는 데이터 보존)를 구분 — `store.set`에서 `_purge_expired` → `_expire_if_needed` → 크기 판정 순서 확인. UTF-8은 `Alice` 5 · `가` 3 · `😀` 4(계산) · `이름`+`김철수` 15(시험 입력) 실제 예시 | S0 STEP 3·4·6 표 주석·7 · §4 · SQ5 · S1 점검표 |
| R5 | ①층 "메모리가 한정되어 있으므로 … 지우고(LRU) … 없앤다(TTL)", "Redis 같은 저장소는 … 매우 빠르게", SQ5·SQ6 "실제 Redis는 근사 방식·능동·수동" 단정 | 제품 Redis는 여러 제거 정책·만료 기능을 제공하나 기본값·세부·성능은 미확인이며 이 구현과 동일시하지 않음, 후속 이론 자료에서 공식 문서로 근거 확인. 미확인 일반화 제거, "널리 쓰이는" → "이미 알려진" | S0 §1 · STEP 0·2 · SQ5·SQ6 · §9-2 |
| 관계 | R13 "힙 속성 → 최소 힙 · 포함"(포함 방향 역전), R12 "가장 이른 만료 시각" | R13 "최소 힙 → 힙 속성 · 포함", R12 "가장 이른 만료 후보". 노드·관계 추가 없음 | S0 §6 |

**유지:** STEP 0~7·에필로그 구조, 문체, 개념 관계 수(16)·대비 후보, Side Quest 범위, 시각화 형식·SIM-1·SIM-2 설계와 결과, 재사용 목록, Owner 체크포인트(비어 있음).
**하지 않음:** 용어사전·overlay·canonical·route·웹 코드 수정, 시각 시안, 파일 이름 변경, main 병합·Pages 배포.

## 확인된 사실 · 미확인

- 이야기에 쓴 동작은 미션 소스 `ed230c5`의 설계 문서·테스트 ID와 대조했다. 원문 참고 예시 수치(22·evicted 1·TTL 2)와 SIM-1 두 결과(22 / 24), SIM-2 대표 순서는 미션 Store를 직접 실행해 확인했다(2026-12-14, Python 3.14.6). 해시 칸 번호는 미션 `fnv1a_64`로 계산했다.
- **미확인:** Owner 직접 실습·학습 경험(지어 쓰지 않음, S0 §10 비어 있음) · Python 3.8 실제 실행 · 공식 플랫폼 원문 직접 대조 · 교육장 Mac.
- 공식 원문 전문과 미션 소스 전문은 옮기지 않았다(요약·위치만).

## 기존 콘텐츠와 다른 점 (수정하지 않음 — Owner Gate)

- 분야 지도 오버레이 `data/knowledge-maps/algorithms-data-structures/overlays/main-m09.json`: `min-heap` 맥락 "Top N structure", `queue` "publish/subscribe" — 실제 수행은 TTL 만료 관리, Pub/Sub는 보너스. 이중 연결 리스트·TTL 노드 없음. → S0 §9-3 수정 제안.
- 용어 `used-memory`·`max-memory` 일반 정의 ≠ 미션 규정(키+값 UTF-8 바이트). → 링크 시 주의 문구(S0 §9-2).
- 새 용어 후보 7개(`rehashing`·`sentinel-node`·`complete-binary-tree`·`priority-queue`·`lazy-deletion`·`fnv-1a`·`repl`) — 등록하지 않음.

## 기획 점검 (학습 운영 정책 §7 — 기획 착수 전)

| 항목 | 결과 |
| --- | --- |
| 공식 목표·시간·실제 구현·검증 조건 확인 | PASS (Notion 카드·미션 저장소 `ed230c5`) |
| 학습자 수준·핵심 질문·최소 선수개념·흐름 | PASS (초안) — L0, 중심 질문 1개, STEP 0~7 |
| 대면 강의 개념지도 노드·관계·시연 순서·실습 출발점 | 수정 필요 — 관계 초안만, 시연 순서는 Owner 학습 후 |
| 스토리·개념지도·용어사전·학습가이드 역할 분리 | PASS (초안) — S0 §6·§8·§9 |

## 다음 작업

1. **Owner:** `git push -u origin content/b51-story-draft` → 검토(S0 §11 Q1~Q5)
2. **GPT 독립 검토:** v0.1 완료(연속성 수용, R1~R5 정정 권고 → v0.2 반영). **다음: v0.2 정정분 차이 검토** — 재개 조건: Owner push 후 `cf435ea..<v0.2 커밋>` diff
3. **Owner M2 직접 학습:** S0 §10 체크포인트를 채움 → 정식 `STORY_GATE` 판정
4. 이후: 정식 S1(화면 원고 r1, 대표 시안 A·B·C 실제 크기 HTML/SVG) → `VISUAL_DESIGN_GATE` → S2(Codex 구현·실화면 QA) → Owner 공개 승인
5. 별도 승인 작업: 오버레이 `main-m09` 수정, 새 용어 후보

## 재개 (환경 독립)

`git clone` 또는 `git fetch` → `git switch content/b51-story-draft` → 이 파일 → S0 초안 → 미션 저장소 `ed230c5`의 `docs/mission/RESUME.md`. 웹 빌드·테스트는 필요 없다(문서만 변경).

## v1.1 기록

- WORK_LEVEL: v0.1 L2 · v0.2 L1(문서 한정 정정)
- LEAD_AGENT: Claude Opus 5.5 (단독 — 콘텐츠·설계)
- REVIEW_AGENT: v0.1 GPT 독립 검토 완료 · v0.2 GPT 차이 검토 대기
- SCOPE: v0.1 신규 문서 3개 · v0.2 같은 3개 문서만 수정. 기존 공개 콘텐츠·데이터·route·canonical 무변경
- REUSED_BASELINE: 미션 저장소 `ed230c5` 121개 시험 결과, v0.1 수치(GPT 독립 재현 일치)
- QA_RUN: v0.1 `git diff --check`·상대 링크·미션 Store 수치 재계산 / v0.2 `git diff --check`·상대 링크·검증 수치 보존 grep·정정 대상 문구 잔존 grep·소스 재확인
- USAGE: 미측정
- TOKEN_WASTE_OBSERVED: none
