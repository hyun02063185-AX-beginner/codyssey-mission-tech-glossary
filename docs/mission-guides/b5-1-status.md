# B5-1 미션스토리 — 상태·재개 기록

> 이 파일은 B5-1(`main-m09`) 학습 콘텐츠의 **진행 상태와 재개 정보**다. 승인·병합·공개 기록이 아니다. 형식은 [미션 시작 게이트 §7](mission-start-gate.md#7-환경-독립-재개-계약).

## 현재 상태

| 항목 | 값 |
| --- | --- |
| Updated | 2026-12-14 · **학습용 참고 초안 v0.1 작성**(S0 이야기 원고·대응표·개념 관계 초안·Side Quest 분류·재사용 범위, S1 시각화 후보) |
| 미션 | B5-1 — 정보를 엄청 빠르게 찾아주는 작은 저장소 만들기 · 저장소 ID `main-m09` |
| Notion | [B5-1 미션 카드](https://app.notion.com/p/3d462d4e038081219a0fc3358bbdf9f0) "B5-1 미션 스토리 선행 준비 — Owner 결정"(2026-12-14) · 표준 [v1.4](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e) |
| 미션 저장소 | [Codyssey_B5-1](https://github.com/hyun02063185-AX-beginner/Codyssey_B5-1) `feat/m1-core` `ed230c5072812ebf4dd8eb1bcaa95ed4bbd6cf6c` (읽기 전용 참조, main 병합 전) — 121개 시험 PASS, FEATURE_GATE PARTIAL(Python 3.8 실제 실행 미검증) |
| 이 저장소 | branch `content/b51-story-draft` · base `origin/main` `16b66fb86f57888040c4cc532dfd34b8bb2a9108` · HEAD = 이 파일을 담은 커밋 |
| 단계 | **선행 준비(학습용 참고 초안).** 운영 정책상 정식 S0·S1 승인과 S2는 Owner M2 직접 학습 이후 재검토. 이번 미션에 한정한 선행이며 표준 변경이 아니다 |
| 게이트 | `START_GATE = PASS`(미션) · `FEATURE_GATE = PARTIAL` · **`STORY_GATE = PARTIAL`**(S3 연속성 독립 검토 미실시, Owner 학습 미반영 — 승인 금지) · `CONTENT_GATE` 미승인 · `VISUAL_DESIGN_GATE` 미승인(텍스트 후보만, 시안 없음) · `VISUAL_QA_GATE` 미진행 · `RELEASE_GATE` 미진행 |
| Push / 병합 / 공개 | 로컬 커밋 · **Owner push 대기** · main 병합 금지 · Pages 배포 금지 |

## 산출물

| 파일 | 내용 |
| --- | --- |
| [story-s0-draft-v0.1.md](../../content/mission-stories/main-m09/story-s0-draft-v0.1.md) | §2 소스·요구 대조 · §3 이야기 원고 STEP 0~7·에필로그 · §5 공식 학습 목표 대응표 · §6 개념지도 관계 초안 · §7 Scene 후보(미확정) · §8 Side Quest · §9 재사용 범위 · §10 Owner 실습 체크포인트(비어 있음) · §11 Owner 결정 사항 |
| [story-s1-visual-candidates-v0.1.md](../../content/mission-stories/main-m09/story-s1-visual-candidates-v0.1.md) | 장면별 시각화 형식 후보, 해시 칸 번호 실제 계산값, SIM-1(한도 30바이트·GET 토글)·SIM-2(옛 만료 기록) 근거 점검, 대표 시안 후보 |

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
2. **GPT 독립 검토:** 공식 원문·미션 소스 대비 사실 검토 + 이야기 연속성(가이드 §8-0 S3)
3. **Owner M2 직접 학습:** S0 §10 체크포인트를 채움 → 정식 `STORY_GATE` 판정
4. 이후: 정식 S1(화면 원고 r1, 대표 시안 A·B·C 실제 크기 HTML/SVG) → `VISUAL_DESIGN_GATE` → S2(Codex 구현·실화면 QA) → Owner 공개 승인
5. 별도 승인 작업: 오버레이 `main-m09` 수정, 새 용어 후보

## 재개 (환경 독립)

`git clone` 또는 `git fetch` → `git switch content/b51-story-draft` → 이 파일 → S0 초안 → 미션 저장소 `ed230c5`의 `docs/mission/RESUME.md`. 웹 빌드·테스트는 필요 없다(문서만 변경).

## v1.1 기록

- WORK_LEVEL: L2
- LEAD_AGENT: Claude Opus 5.5 (단독 — 콘텐츠·설계)
- REVIEW_AGENT: none (GPT 독립 검토 대기)
- SCOPE: 신규 문서 3개(`content/mission-stories/main-m09/` 2개, 이 파일). 기존 공개 콘텐츠·데이터·route·canonical 무변경
- REUSED_BASELINE: 미션 저장소 `ed230c5` 121개 시험 결과
- QA_RUN: `git diff --check`, 상대 링크 존재 확인, 미션 Store로 예시 수치 재계산
- USAGE: 미측정
- TOKEN_WASTE_OBSERVED: none
