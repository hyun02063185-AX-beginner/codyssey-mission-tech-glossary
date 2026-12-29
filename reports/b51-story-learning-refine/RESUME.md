# RESUME — B5-1 미션 스토리 학습 콘텐츠 보강 (S0)

- **Updated:** 2026-12-29 (KST)
- **Repo / Branch / Base:** `codyssey-mission-tech-glossary` / `content/b51-story-learning-refine` / `origin/main` `16b94f2e949b7183ed9e1c61923fb584076647b9`. 최종 HEAD는 `git log -1 --format=%H`로 확인한다.
- **단계:** S0 v0.3 — Owner 학습에서 발견된 설명 부족(해시맵, 배열·연결 리스트) 보강과 시안 v2 준비 완료. **Owner push·시안 검토 대기**
- **게이트:** 이번 Owner 승인은 **학습 내용과 보강 방향**에 대한 것이며 정식 게이트 승인이 아니다. `START_GATE = PASS` · `FEATURE_GATE = PARTIAL`(Python 3.8 실제 실행 미검증) · **`STORY_GATE = PARTIAL`**(학습자 직접 실습·자기 설명 미확인, 연속성 독립 검토 전) · `CONTENT_GATE`·`VISUAL_DESIGN_GATE` 미승인 · `VISUAL_QA_GATE` 미진행
- **Notion:** [미션 카드](https://app.notion.com/p/3d462d4e038081219a0fc3358bbdf9f0) · [운영 표준 v1.4](https://app.notion.com/p/42962d4e03808166a75fd2f5383b0d9e). 이번 단계에서는 카드를 고치지 않았다. 카드에는 1차 초안이 push 대기라고 적혀 있으나 `10c20fe`는 push되었다.

## 이력

| 단계 | 커밋 | 내용 |
| --- | --- | --- |
| S0 v0.1 | `10c20fe` (push 완료) | 도입 3장면, 기존 14장면 연결 보강, 사이드 퀘스트 4종 |
| S0 v0.2 | `495befd` (push 완료) | 원고 검토 사항 반영, 대표 시안 V1~V5 |
| S0 v0.3 | 이 파일을 담은 커밋 | 해시맵·연결 리스트 설명 보강, N1~N3 추가, 시안 v2 |

## 산출물

| 파일 | 내용 |
| --- | --- |
| [story-refine-s0-v0.1.md](../../content/mission-stories/main-m09/story-refine-s0-v0.1.md) | 보강된 전체 이야기 원고 20장면(도입 I1~I3 + 기존 S01~S14 + 추가 N1~N3) |
| [side-quests-s0-v0.1.md](../../content/mission-stories/main-m09/side-quests-s0-v0.1.md) | 사이드 퀘스트 4종의 학습 목표와 원고, 기존 심화 자료 연결 |
| [story-refine-design-v0.1.md](../../content/mission-stories/main-m09/story-refine-design-v0.1.md) | 유지·수정·추가 판단표, 바꾼 승인 문장, 공식 목표 대응표와 **장면별 학습 목표**, 시각화 후보, 출처, 구현·예시·조사 구분, Owner 결정 요청 |
| [visual-design/v2/](../../content/mission-stories/main-m09/visual-design/v2/README.md) | **현재 시안** 11화면의 이미지 69장, v1 대비 변경, 연결 검토, 기술적 정확성 검토, 확인 스크립트. V5는 v1을 그대로 쓴다 |
| [visual-design/v1/](../../content/mission-stories/main-m09/visual-design/v1/README.md) | 대표 시안 V1~V5의 이미지 37장, 학습 목표·설명, **장면 간 연결 검토**, HTML 원본, 값 확인·캡처 스크립트 |

## v0.3에서 반영한 내용

| 지시 | 반영한 곳 |
| --- | --- |
| 해시값 → 인덱스, 두 충돌, 체이닝, 확장, 재해싱 | S03~S05를 해시값 19·27로 다시 씀, V3-1~V3-3 |
| 삭제와 버킷 배열의 유지, 상한 없음 | N1, V3-4. 코드와 실행으로 확인 |
| 축소 정책, 분할 상환 비용 | SQ2 2-5와 시안, SQ1 1-4 |
| 배열의 칸, 떨어진 노드, 필드, 논리적 순서, 찾기 | N2, V4-1 |
| 연결 해제와 재연결, 배열의 이동과 비교 | N3, V4-2 |
| 해시맵과 LRU, GET 단계 조작, O(1)의 조건 | S06, V4-3(GET할 키 선택) |
| Cache-Aside | I1, V1 |
| 최대 횟수·이상적인 예시·실측 평균 구분 | SQ1 1-2, V2 |
| V5 유지 | v1의 V5를 그대로 사용 |

본편으로 옮긴 내용은 SQ2·SQ3에서 줄여 반복을 피했다. 확인용 미션 기준은 `e7492be`이다.

## v0.2에서 반영한 검토 사항

| 검토 사항 | 반영한 곳 |
| --- | --- |
| 최소 힙의 실제 저장 구조는 배열 | S10 핵심 설명·설명, SQ4 4-2, V5 |
| 해시값 충돌과 버킷 인덱스 충돌 구분 | S03, S04, SQ2 2-3, V3 |
| Big-O 비교의 목적과 전제조건 | SQ1 1-2(같은 일로 비교하도록 표 교체), 1-5(전제조건 열), V2 |
| O(1) 이동에는 아는 노드 참조가 필요 | I3, S06, SQ3 3-3·3-4, V4 |
| 해시 계산과 배열 확장의 실제 비용 | S03, S05, S10, SQ1 1-3·1-4, SQ2 2-1·2-4, SQ4 4-2 |
| S07·S10 제목 명사형 | 본편, 판단표 §1-1에 이전 문구 보존 |
| 승인된 시각화·시뮬레이션 유지 | 기존 14장면의 그림은 바꾸지 않음. 신규 그림은 I1과 SQ1~SQ4에만 사용 |

## 시작할 때 확인한 상태 (v0.1)

v0.2 시작 때 다시 확인: `HEAD` = `origin/content/b51-story-learning-refine` = `10c20fe`, `origin/main` = `16b94f2`, 작업 트리 깨끗함.

| 저장소 | 확인한 값 | 지시와 비교 |
| --- | --- | --- |
| 기술용어사전 `origin/main` | `16b94f2` | 일치 |
| Codyssey_B5-1 `origin/main` | `e7492be` (PR #5, 2026-12-28 15:48 UTC 병합, head `5bc4fdd`) | 일치 |
| my-tech-story-b51-pilot `master` | `62ee59d` (비공개 저장소) | 일치 |
| `origin/content/b51-story-draft` | `72317d8` | 일치. 병합하지 않고 읽기만 함 |

- Notion 카드의 "PR 병합 대기"는 이전 상태여서 PR #5 병합 증빙에 맞춰 고쳤다. Owner의 직접 조작 검수 결과는 기록이 없으므로 완료로 쓰지 않았다.
- Codyssey_B5-1 `docs/mission/RESUME.md`에도 "Push 대기" 문구가 남아 있다. 이번 작업의 변경 금지 범위라 고치지 않았다.

## 주요 판단

- v0.3에서 S03~S06의 그림을 교체하는 시안을 만들었다. 파일럿 화면은 고치지 않았다. 아래는 v0.2까지의 판단이다.
- 기존 14장면은 순서·그림·시뮬레이션을 유지했다. 제목 2건과 핵심 설명 2건만 검토 지시에 따라 바꾸고, 10장면의 설명을 보강했다.
- 시안의 색은 공통 UI 기준 v1.4의 토큰만 썼다. 파일럿의 리스트 보라색은 공통 토큰에 없어 결정 요청으로 남겼다.
- 파일럿의 P 패널 전문은 옮기지 않고 위치만 적었다. 파일럿은 비공개이고 이 저장소는 공개이기 때문이다.
- 심화 자료의 "Side 1~3"과 이름이 겹치지 않도록 새 사이드 퀘스트는 SQ1~SQ4, 기존 자료는 심화 A1~A3으로 부른다.
- 새 용어·관계·지도 데이터는 등록하지 않았다.

## 검증

| 확인 | 결과 |
| --- | --- |
| 승인 문장 보존 | S04·S07·S10에서 일부러 바꾼 4건과 v0.3에서 바꾼 S05의 다음 질문 1건을 빼고 제목·핵심 설명·다음 질문이 파일럿 원고와 일치 |
| **v0.3** 시안의 값 | `v2/check_values.py`로 미션 소스에서 다시 계산해 일치 |
| **v0.3** 시안의 화면 | `v2/capture.mjs`: 3개 해상도 × Dark, Light × 모든 단계·P·GET 키 4종, 420개 화면에서 문제 0건 |
| **v0.3** 시안 이미지 | 작성자가 69장 중 31장을 직접 봄(모든 시안의 대표 단계 포함) |
| **v0.3** 원고와 P | 옮긴 문장이 원고와 일치, 상대 링크와 앵커 확인 |
| 이야기의 상태 변화 | 미션 `Store`와 가상 시계로 S01~S12를 실행해 바이트·LRU 순서·힙·TTL·`evicted_keys` 일치 |
| 사이드 퀘스트의 수치 | 해시값·칸 번호 9개, 비교 횟수, 힙 배열 변화를 미션 소스로 계산해 일치 |
| 시안의 값 | `check_values.py`로 미션 소스에서 다시 계산해 `data.js`와 일치 |
| 시안의 화면 | `capture.mjs`: 1920×1080, 1440×900, 1280×720 × Dark, Light × 모든 단계와 P, 162개 화면에서 문제 0건(역할별 최소 글자, 외곽 1328·내용 1280, 가로 넘침, 글자 겹침, 선과 글자 겹침) |
| 시안 이미지 | 작성자가 주요 단계의 이미지를 직접 보고 겹침과 뜻이 모호한 표시를 고침. 37장 전부를 눈으로 본 것은 아니다 |
| 시안의 P 문장 | 「화면에서 옮긴 문장」 14개가 원고와 일치 |
| 링크 | 저장소 안 상대 링크, 미션 저장소 문서와 절 앵커 확인 |
| 조사 지식 | Redis 공식 문서 8개, RFC 9923, NIST, OWASP 원문에서 해당 문장 확인 |

계산 환경은 macOS, Python 3.9.6이다. 제품 테스트 121건과 웹 빌드는 코드 변경이 없어 다시 실행하지 않았다.

## 미검증

- 작성자 외 1명의 연속성 독립 검토
- 학습자의 직접 실습·자기 설명, 실제 입문자가 읽었을 때의 이해도
- 시안의 GPT 독립 검토와 Owner 방향 승인, 실제 강의장 화면에서의 가독성
- 시안의 화면 낭독기 사용, PC 200% 확대, 1000px 미만 화면

## 작업 환경 주의

같은 Mac에서 B4-2 세션이 `~/codyssey-mission-tech-glossary`를 쓰고 있어, 이 브랜치는 별도 worktree `~/codyssey-mission-tech-glossary-b51`에서 작업했다. 다른 환경에서는 브랜치를 받아 이어가면 된다.

## 다음 작업

1. Owner push: `git push origin content/b51-story-learning-refine`
2. Owner 검토 — [시안 v2](../../content/mission-stories/main-m09/visual-design/v2/README.md)와 [결정 요청 7건](../../content/mission-stories/main-m09/story-refine-design-v0.1.md#6-owner-검토-요청)
3. GPT 또는 Owner의 연속성 독립 검토 → 지적 반영
4. Owner의 직접 실습과 자기 설명 → `STORY_GATE` 판정
5. 정식 S1: 화면 원고 작성, 시안 방향 확정 뒤 `VISUAL_DESIGN_GATE` 판정

웹 구현, 배포, AI 재평가는 하지 않았다.

- WORK_LEVEL: L2 · LEAD_AGENT: Claude Opus 5.6 단독 · REVIEW_AGENT: pending · SCOPE: `content/mission-stories/main-m09/`와 이 폴더만. 다른 미션·공통 UI·용어 데이터·route 변경 없음 · REUSED_BASELINE: 미션 `ed230c5` 테스트 기록, 파일럿 원고 v1.0 · QA_RUN: 위 검증 표 · CONTEXT_HANDOFF: 이 파일 · USAGE: 미측정 · TOKEN_WASTE_OBSERVED: 공용 체크아웃의 브랜치 충돌로 worktree 재구성 1회, 캡처 스크립트의 비효율로 2분 실행 2회(13초로 개선)
