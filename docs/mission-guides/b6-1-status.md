# B6-1 미션스토리 — 상태·재개 기록

> 이 파일은 B6-1(`main-m11`) 학습 콘텐츠의 **진행 상태와 재개 정보**다. 승인·병합·공개 기록이 아니다. 형식은 [미션 시작 게이트 §7](mission-start-gate.md#7-환경-독립-재개-계약).

## 현재 상태

| 항목 | 값 |
| --- | --- |
| Updated | 2026-12-23 · **원고·시안 r2 Owner 승인(`95c17a9`). M3-1 본편 웹 구현 진행 중** |
| 미션 | B6-1 — 정보를 깔끔하게 정리하는 디지털 서랍장 만들기 · 저장소 ID `main-m11` |
| Notion | [B6-1 미션 카드](https://app.notion.com/p/3d462d4e03808153837ed10693a8bf05) · 운영 표준 v1.4 |
| 미션 저장소 | [Codyssey_B6-1](https://github.com/hyun02063185-AX-beginner/Codyssey_B6-1) `main` `d4c078157bb419b23ae7179c2ac29661c997eb48` (읽기 전용 참조) |
| 이 저장소 | branch `content/b61-post-review-revision` · base `main` `cebceb2` · M1 `32d2e2d` · M2 `1d57e6d` · **M2-R(승인 기준) `95c17a9`** · HEAD = 이 파일을 담은 커밋 |
| 단계 | 공개 중인 스토리(4개 장면·12개 화면)의 **유지보수 — M3-1(본편 웹 구현)**. 본편 17개 화면(기존 12 + 새 화면 5), 사이드퀘스트 4편 14개 화면 |
| 게이트 (개정분) | `START_GATE = PASS` · **`STORY_GATE = PASS`** · **`VISUAL_DESIGN_GATE = PASS`** · **`CONTENT_GATE = PASS`** · `VISUAL_QA_GATE` 미진행 · `RELEASE_GATE` 미진행 |
| 공개본 | 변경 없음. v0.2 원고와 웹 구현을 그대로 유지 |
| Push / 병합 / 공개 | 로컬 커밋 · **Owner push 대기** · 웹 구현·main 병합·배포 없음 |

## 산출물

| 내용 | 위치 |
| --- | --- |
| 전체 화면 원고 r2 · 정보 대응표 · r1과의 비교표 | [screen-copy-v0.3-r2.md](../../content/mission-stories/main-m11/screen-copy-v0.3-r2.md) |
| 시각 설계 · 주소와 개념지도 대응표 · 자체 점검 · 독립 검토 기록(§9) | [visual-design-v0.3.md](../../content/mission-stories/main-m11/visual-design-v0.3.md) |
| 대표 시안 9개와 캡처 | [visual-design/v0.3](../../content/mission-stories/main-m11/visual-design/v0.3/README.md) |
| 사이드퀘스트 A~D 설계 · 사실 근거 | [side-quests-v0.3.md](../../content/mission-stories/main-m11/side-quests-v0.3.md) |
| 이야기 원고 (M1-R 반영) | [story-steps-v0.3.md](../../content/mission-stories/main-m11/story-steps-v0.3.md) |
| 개정 설계서 · M1-R 반영 기록(§9) | [revision-design-v0.3.md](../../content/mission-stories/main-m11/revision-design-v0.3.md) |
| 공식 목표 대응표 | [official-alignment-v0.3.md](../../content/mission-stories/main-m11/official-alignment-v0.3.md) |

## STORY_GATE — PASS

| # | 확인 | 판정 | 근거 |
| --- | --- | --- | --- |
| S1 | 미션 수행 완료 | PASS | 원본 SQL·실행 증빙 확인. AI 사전평가 100%·동료평가·최종 통과는 **Owner 진술** |
| S2 | 이야기 원고 | PASS | STEP 1~11 다섯 항목 모두 있음, SQL 문장 없음 |
| S3 | 연속성 독립 검토 | PASS | **GPT 독립 검토**. 결과는 Owner가 M1-R 지시서로 전달했다 |
| S4 | 공식 목표 대응표 | PASS | GPT 검토에서 대응 적합. 공식 원문 대조는 `확인 필요`로 남음 |
| S5 | 환경·구성 요소 구분 | PASS | 원고의 요구 구분 표시, 대응표 §4 |
| S6 | 사실의 종류 구분 | PASS | 원고의 사실 구분 표시, 대응표 §5 |

**PASS로 정리한 근거:** Owner의 M1-R / M2 지시서(2026-12-23)가 ① 독립 검토에서 기술 설명·사례 활용·공식 목표 대응·SQL 실행 결과가 적합하다고 전했고 ② 보완 5건을 지정했으며 ③ STORY_GATE 정리와 배치 대안 A에 따른 M2 착수를 지시했다. 보완 5건은 모두 반영했다([반영 기록](../../content/mission-stories/main-m11/revision-design-v0.3.md#9-m1-r-반영-기록-2026-12-23)).

**이 판정의 한계:** 검토 원문과 STEP 전환별 판정표는 받지 않았다. 보완한 문장은 독립 검토자가 다시 읽지 않았다. 아래 M2 검수에서 함께 확인한다.

**피드백 출처:** Owner가 평가 과정에서 제기한 질문이다. 다른 평가자의 발언은 확인하지 못했으므로 기록하지 않는다.

## M2-R 게이트 점검

| 게이트 | 항목 | 판정 |
| --- | --- | --- |
| `VISUAL_DESIGN_GATE` | D1 재사용 인벤토리 · D2 장면 표 · D3 시안(두 크기, 두 테마) · D4 자체 점검 | 완료 |
| | D5 독립 검토 | 완료 — Codex, 1차 지적 11건과 2차 부분 반영 2건 처리([기록](../../content/mission-stories/main-m11/visual-design-v0.3.md#9-독립-검토-기록-m2-r)) |
| | D6 Owner 승인(커밋 SHA) | 완료 — 2026-12-23 Owner가 커밋 `95c17a9`의 시안 r2(본편 6개)를 승인. 사이드 시안은 승인 대상이 아니다 |
| `CONTENT_GATE` | 화면 원고 r2 · 정보 대응표 | 완료 |
| | 원고 담당이 아닌 1명의 원문 대조 | 완료 — Codex. 마지막 두 곳의 수정은 작성자만 확인 |
| | Owner 승인 | 완료 — 2026-12-23, 커밋 `95c17a9`의 원고 r2(본편 1부) |

## 자체 검토 결과 (작성자, 2026-12-23)

| 항목 | 판정 | 내용 |
| --- | --- | --- |
| 수치·동작 | PASS | 화면과 시안의 수치를 원본 SQL로 새 메모리 DB(SQLite 3.43.2)에서 다시 실행한 값과 대조. 점수 30개, 14그룹 평균, 16건·10건, 인덱스 선택, 페이지 수, 거절 4종 포함 |
| Q15 표현 | PASS | 만들기 전에도 인덱스로 찾았음을 그림과 주의에 표시. 속도가 빨라졌다는 표현 0 |
| 개념과 실행의 구분 | PASS | 화면마다 출처 줄에 구분을 표시. S03-6은 그림 안에도 "설명용"을 표시 |
| 첫 화면 높이 | PASS | 1280×720에서 본편 시안 6개가 모두 720px. 그림·주의·다음·출처가 스크롤 없이 보인다(r1은 1,020~1,132px) |
| 시안 측정 | PASS | 72개 상태에서 가로 넘침·최소 글자 미달·글자 겹침·상자 넘침 0. 글자 대비 최저 4.8:1 |
| 시안 육안 확인 | PASS | 본편 6개를 직접 보고 수정한 뒤 다시 확인. S03-4는 접힘을 펼친 상태도 확인 |
| 문체·링크 | PASS | 화면 원고 평서체, 상대 링크 끊김 0 |
| 변경 범위 | PASS | `src/`·공통 UI·라우트·개념지도·학습 가이드·용어사전·다른 미션 변경 0. 미션 저장소 변경 0 |
| B6-1 시험 | PASS | 스토리·개념지도 시험 43개 통과(M2-R에서 다시 실행) |
| 전체 단위 시험 | **기존 실패 5건** | 949개 통과, 5개 실패. 모두 용어사전 시험 `scripts/glossary_visual_contract.test.mjs`이며, 변경이 없는 `main` `cebceb2`에서도 같은 5건이 실패한다. 이번 변경과 무관해 고치지 않았다. 전체 시험은 M2 때 실행했다. 웹 코드 변경이 없어 M2-R에서는 전체 시험과 웹 빌드를 실행하지 않음 |
| 강의실 화면에서의 가독성 | **미검증** | 실제 투사 화면에서 보지 않음 |
| MySQL의 자료형·FK 동작 | **미검증** | 공식 문서의 검색 인용으로만 확인. 공개 전 본문 재확인 |
| 공식 미션 원문 대조 | **미검증** | Notion 정리본 기준 |

## 확인된 불일치 (수정하지 않음)

| 위치 | 내용 |
| --- | --- |
| Notion B6-1 카드 | 상태가 "미착수"(마지막 편집 2026-10-02)로 남아 있어 최종 통과와 다르다 |
| 미션 저장소 `results/evidence.md` | 최종 통과가 아직 기록되지 않았다 |
| 미션 저장소 쿼리 주석(Q15) | "전체 스캔 대신 인덱스 탐색을 하도록"이라고 적혀 있으나, 인덱스를 만들기 전에도 자동 인덱스로 탐색했다. 스토리는 실제 실행 계획을 따른다 |
| `storyboard-v0.2.md` · `review.md` | 웹 구현 전 상태로 적혀 있으나 스토리와 개념지도가 이미 구현되어 있다 |
| `scripts/glossary_visual_contract.test.mjs` | `main`에서 5건이 실패한다. 용어사전 쪽에서 별도로 확인해야 한다 |
| 용어사전 `subquery` · `query-execution`, 가이드 8장 | "안쪽이 먼저" 등은 이번 원고보다 단정적이다. 수정은 이번 범위가 아니다 |

## 보호 범위

- 수정하지 않음: `src/`, 공개 라우트, 공통 UI, 개념지도, 학습 가이드, 용어사전, 기존 스토리 원고(v0.2)·그림, 다른 미션의 파일, 미션 저장소의 SQL·증빙.
- 바꾼 파일: `content/mission-stories/main-m11/`의 v0.3 문서와 시안 폴더, 이 문서.

## Owner 결정 사항

**결정됨 (2026-12-23 지시서):** 기존 B6-1 화면 틀 유지 · 핵심 문장을 제목으로 사용 · 보충은 "설명 더 보기" · 본편 17개 화면 먼저 구현 · 개념지도 번호 3개(SQL 6→7 · JOIN 8→9 · DBMS 9→14) 수정 허용 · 사이드퀘스트 4편의 웹 구현 보류.

**승인됨 (2026-12-23):** 원고 r2와 본편 시안 r2(커밋 `95c17a9`). M3-1의 구현 기준이다. 사이드퀘스트 구현·push·병합·배포는 보류.

## 사이드퀘스트에서 나중에 보완할 것 (이번에는 기록만)

- A-1 · D-3 · D-4 시안은 1280×720에서 전체 높이가 774~819px이다. 그림은 첫 화면에 들어오지만 아래 문장까지 보려면 줄여야 한다.
- 본편의 "설명 더 보기"에서 사이드퀘스트를 가리키는 문장을 뺐다. 구현할 때 S02-2 · S02-4 · S03-7에 진입 위치를 다시 넣는다.
- 본편에 새로 적용한 "화면에서 옮긴 문장" 자리와 코드 글자 크기 기준(18·20px)을 사이드 화면에도 적용한다.
- MySQL 문서는 본문을 직접 확인하지 못했다. 공개 전에 다시 확인한다.

## 다음 작업

1. **Codex:** M3-1 구현([구현 지시서](b6-1-m3-implementation-brief.md))
2. **Claude Code:** 웹 화면 검수(1920×1080 · 1440×900 · 1280×720, Dark · Light), 기존 주소 12개, 개념지도 왕복, 시험·빌드
3. **Owner:** 실제 화면 검수

## 재개 (환경 독립)

`git clone` 또는 `git fetch` → `git switch content/b61-post-review-revision` → 이 파일 → 화면 원고 r2 → 시각 설계서. 시안을 다시 만드는 방법은 [시안 README](../../content/mission-stories/main-m11/visual-design/v0.3/README.md)에 있다. 수치를 다시 확인하려면 미션 저장소 `d4c0781`의 `sql/01_schema.sql` → `02_sample_data.sql` → `03_queries.sql`을 새 메모리 DB에서 실행한다. `student_mgmt.db`를 지우고 다시 만드는 `scripts/run_all.sh`는 쓰지 않는다.

## 작업 기록

- WORK_LEVEL: L2(문서·시안 설계)
- LEAD_AGENT: Claude Code (Opus 5.6)
- REVIEW_AGENT: GPT — M1 연속성 검토(Owner 전달) · Codex(`gpt-6.2-sol`, 읽기 전용) — M2-R 독립 검토
- REUSED_BASELINE: 미션 저장소 `d4c0781` 증빙, 스토리 v0.2, 가이드 1~10장, B4-1 v1.4 시안 형식
- USAGE: 미측정
