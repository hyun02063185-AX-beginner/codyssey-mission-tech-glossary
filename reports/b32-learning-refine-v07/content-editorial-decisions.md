# B3-2 v0.7 — 콘텐츠 편집 판단표

> Claude Code · Phase A · 2026-11-30 · 기준 `f75fd6a` (v0.6 최종) · 지시서 [owner-instruction.md](owner-instruction.md) §02·§11
>
> 판단 기준은 **학습 가치와 중복 여부**입니다. 화면 수·인터랙티브 보존율은 기준이 아닙니다. 모든 원본은 v0.5(`storyboard-v0.5.md`, `b32-v05` 모드)와 v0.6(`quests-v0.6.md`, `b32-v06` 모드)에 그대로 남고, 이 표의 RETIRE는 **v0.7 활성 학습 경로에서 제외**한다는 뜻입니다(파일 삭제 없음).
>
> v0.7 단위 ID는 [학습 원고](../../content/mission-stories/main-m06/learning-v0.7.md)와 [설계](../../content/mission-stories/main-m06/design-v0.7.md)가 정합니다. 대응 주소는 설계 §8의 호환 표가 정합니다.

## 0. Owner 검수 의견 정리 (지시서 §01)

| # | Owner가 v0.6을 학습하며 본 문제 | 원인 (Codex 사전 분석 §1·§2와 대조) | v0.7 대응 |
| --- | --- | --- | --- |
| O1 | 기술 축을 선택해도 학습 경로가 바뀌지 않는다 | 축은 허브 강조·관련 개수에만 반영. Main은 고정 15단계, 이전·다음·인덱스는 고정 배열. 슬라이드 URL은 축을 지움 | 축 → **학습 관점**(전체·Git·Python·외부 AI 중 하나). 관점마다 경로 질문·단위 순서·관련 Side·관련 Lab·시작 위치가 다르고, 이동·인덱스·분모가 그 경로에서 계산됨. 관점은 URL에 남아 Side·Lab을 거쳐도 유지 |
| O2 | 같은 도식과 설명이 여러 슬라이드에서 반복 | 원본 도식 8개·표/결과 5개가 Main과 Side에 중복 삽입 (사전 분석 §1) | 같은 시각화는 **한 단위에서만** 씀. Main과 Side가 같은 원본 자산을 쓰는 곳 0 (§3 대조) |
| O3 | 슬라이드 안에 기존 슬라이드·탭이 중첩 | 단계마다 원본 블록 2–3개 + 원본 머리·링크, 하위 덱 7곳(I3·I6·I10), 모드 탭(I4·I5·I7·I8·I10·I11) | 한 슬라이드 = 한 질문 = 한 핵심 시각화. 기존 컴포넌트를 통째로 넣지 않고 데이터·순수 로직만 재사용한 **단일 목적 시각화** 26개(기존 정적 SVG 2개 포함, 설계 §6). 하위 덱 0 · 주제 전환 탭 0 |
| O4 | 학습 중 전체 구조에서 현재 위치를 알기 어렵다 | 작은 구조도는 축 색만 칠함. 방향·Python 내부 단계 구분 없음 | **You Are Here**: 구조도에 현재 동작의 방향 화살표 또는 노드·Python 내부 구획(문맥·요청·검증)을 강조하고 같은 위치를 글자로도 표시. 관점 배지는 따로 |
| O5 | REST 설명이 API 클라이언트 개발 범위와 혼재 | M10 제목 “REST API 요청과 인증”, 해설이 REST 정의로 시작 (S4-1) | Main은 “외부 AI API 요청과 인증”(URL·POST·헤더·키·JSON). REST는 범위 안내 한 줄만. 설계 원리·CRUD는 **Side Quest B**로 이관 |
| O6 | Side Quest의 범위·분량이 지나치게 확장 | 5편 × 5단계 = 25화면, 주제가 Main과 겹침 (SQ02↔M03, SQ04↔M08·M09, SQ05↔M15) | **정확히 2편**: A Git 스테이징 4화면, B REST API와 CRUD 5화면. SQ02·SQ04는 필요한 부분만 Main·관점 단위로 통합, SQ05는 제외 |

## 1. v0.6 Main Quest 15단계

| v0.6 | 판단 | v0.7 위치 | 근거 |
| --- | --- | --- | --- |
| M01 이 미션이 만드는 것과 전체 구조 | REVISE · MERGE | `intro` | 하위 덱 I10 + F2 그림 + 목표 표 3블록 → 실제 출력(F8) 하나. 전체 구조는 You Are Here와 허브가 이미 보여 줌(중복). 목표 표는 허브로 |
| M02 Git이 Python에게 건네는 변경 정보 | REVISE | `git-ask` | I2(add 전후)는 Side A의 질문이므로 이관. Main은 “Python이 Git에 묻는 다섯 가지와 두 diff” 한 질문 |
| M03 Python이 Git을 실행하고 결과를 받는다 | REVISE · MERGE | `git-result` (+ Python 관점 `capture`) | 결과·I5·I6 3블록 → 출력 통로와 종료 상태를 **분리해 그린** 시각화 하나. 종료 코드를 파이프의 문자열처럼 보이지 않게(지시서 §06 M03). `capture_output` 상속 비교는 Python 관점 단위로 분리 |
| M04 Git 문맥과 민감정보 처리 | REVISE | `context` | I6 하위 덱 제거, 한 장면(여섯 칸 → 535자 문맥 + 멈춤·가림 규칙) |
| M05 과제 요구사항을 프롬프트로 바꾸기 | REVISE | `prompt` | 작성 규칙에 집중. S5-1 실제 두 초안은 같은 문맥·다른 규칙의 결과로 P 해설에 한 줄 |
| M06 system과 user, 요청 JSON 만들기 | REVISE | `request-json` | “API가 정한 요청 구조”와 “우리가 원하는 글 형식”을 두 층으로 구분해 그림(지시서 §06 M05·M06) |
| M07 model · temperature · max_tokens | REVISE | `params` | I7 4모드 공통 머리 제거. 옵션 → JSON 키 / 범위 밖이면 보내기 전에 멈춤만 |
| M08 Temperature 시뮬레이션 | REVISE · MERGE | `temperature` | 커밋 제목 예시 하나만. SQ04-3의 토큰·샘플링 핵심을 P 해설로 통합 |
| M09 Max Tokens 시뮬레이션 | REVISE | `max-tokens` | 한도 → 생성·끊김 → 검증 결과 중심. 추론 모델 가정 토글·기존 화면 링크 제외 |
| M10 REST API 요청과 인증 | REVISE · MOVE | `api-request` | 제목·주제를 “외부 AI API 요청과 인증”으로. F7(REST·요청 범위 혼합) + I7 key → Python→외부 AI 방향의 요청 해부 하나. REST 정의는 Side B로 이관, 범위 안내 한 줄 유지 |
| M11 네트워크 · 인증 · 응답 오류 | REVISE | `http-response` | 응답이 **온 경우**(상태 코드)와 **오지 않은 경우**(상태 코드 없음)를 갈라 그림. Git 종료 코드·Python 종료 코드 설명 제외(→ `validate-exit`) |
| M12 응답 JSON에서 초안 꺼내기 | REVISE | `response-extract` | 외부 AI→Python 방향. 요청 구성 머리 제거(I7 공통 머리). 응답 JSON 구조(공급자)와 content 안의 글 형식(우리 규칙) 구분. “최소 연결 테스트 응답”을 초안 기록과 섞지 않음 |
| M13 Commit · PR 공식 출력 형식 | MERGE | `validate-exit` (P 해설·표) | 형식 규칙 표(S5-2)는 검증 단위의 P 근거로. 독립 화면이면 M14와 같은 질문을 반복 |
| M14 검증 · 후처리 · 사람의 판단 | REVISE · 분리 | `validate-exit` + `human-judgment` | 한 화면에 질문 둘(검증과 판단) → 둘로 나눔. `validate-exit`에서 HTTP 상태 코드와 Python 최종 종료 코드를 **처음이자 한 번만** 연결 |
| M15 전체 데이터 흐름과 다섯 목표 종합 | MERGE | `human-judgment` (P 해설) | I10 pipeline 하위 덱은 You Are Here가 대신함. 요구사항↔구현 비교표(S6-2)는 P로. 빈칸 채우기는 이해 확인 한 문항으로 |

## 2. v0.6 Side Quest 5편 · 25단계

| v0.6 | 판단 | v0.7 위치 | 근거 |
| --- | --- | --- | --- |
| SQ01 내가 수정한 파일은 어디에 있을까? (5) | REVISE | **Side Quest A · Git 스테이징** `stage-1`–`stage-4` (4) | 지시서 §07 A. 출발 질문 유지 |
| ├ SQ01-1 add 했더니 diff가 사라졌다 | MERGE | `stage-1` | SQ01-2와 같은 관찰(같은 S2-3 기록) → 한 장 |
| ├ SQ01-2 세 명령을 나란히 놓고 관찰 | MERGE · MOVE | `stage-1` · 실행 명령은 Lab 03 | 함께 실습 명령은 Practice로(지시서 §08) |
| ├ SQ01-3 Git의 네 영역 | REVISE | `stage-2` | Working Tree·Staging Area·Local Repository 세 칸 중심. 원격은 “B3-2와 무관”으로 흐리게 한 칸 |
| ├ SQ01-4 diff는 두 칸을 비교한다 | REVISE · MOVE | `stage-3` · diff 읽기(F3)는 Git 관점 `diff-hunk` | 비교 쌍과 status 두 글자에 집중. 덩어리 읽기는 다른 질문 |
| └ SQ01-5 그래서 두 diff를 모두 읽는다 | REVISE | `stage-4` | 사용자의 세 상황(전부 add·안 함·일부) → 메모 줄의 칸. S1-2 표(커밋·PR 의미)는 제외(중복) |
| SQ02 Python은 어떻게 다른 프로그램을 실행할까? (5) | RETIRE (편) · MERGE (내용) | `cli-entry`·`capture`·`git-result` (Python 관점) · Lab 04·09 | 지시서 §07: 필요한 부분만 Main·Lab·용어사전으로. IPC·파이프·상속은 Python 관점 단위의 P 해설과 용어(`process`·`stdin-stdout`·`python-subprocess`)로 |
| ├ SQ02-1·2 화면엔 보이는데 변수엔 None | MERGE | `capture` | 같은 S3-4 기록. 한 장 |
| ├ SQ02-3 CLI·운영체제·프로세스 | MERGE | `cli-entry` | Python 관점의 시작 단위 |
| ├ SQ02-4 파이프·상속·returncode | MERGE | `git-result` | 종료 상태 분리 그림의 근거 |
| └ SQ02-5 B3-2도 같은 통로로 | MERGE · MOVE | `validate-exit` 시각화(stdout·stderr·종료 코드) · Lab 09 | 프로그램 자신의 출력 통로는 최종 종료 판단과 같은 질문 |
| SQ03 우리는 API를 만들었을까, 사용했을까? (5) | REVISE | **Side Quest B · REST API와 CRUD** `rest-1`–`rest-5` (5) | Owner가 특히 만족한 주제. 출발 질문을 지시서 §07 B로 교체 |
| ├ SQ03-1 목표에는 REST API, 미션에는 AI API | REVISE | `rest-1` | 클라이언트·서버 사실 표를 시각화로 |
| ├ SQ03-2 B3-2가 실제로 보낸 요청 | MOVE | Main `api-request` | 요청 해부는 Main 목표 ①의 내용. Side에서 반복하지 않음 |
| ├ SQ03-3 API · REST · HTTP · HTTPS · JSON | REVISE | `rest-2` | 표 → 층위 시각화. 표는 P |
| ├ SQ03-4 I13 CRUD 시뮬레이션 | REVISE | `rest-3` | 기능 선별(아래 §4 I13). 기준표는 P. 상태 코드 vs 본문 설계는 `rest-4`로 분리 |
| └ SQ03-5 API를 제공하는 쪽과 사용하는 쪽 | REVISE · 분리 | `rest-4` + `rest-5` | 404 본문 차이(설계자 선택)와 서버·클라이언트 기술 구성은 서로 다른 질문 |
| SQ04 AI는 왜 같은 질문에 다르게 답할까? (5) | RETIRE (편) · MERGE (내용) | `temperature`·`max-tokens`·`response-extract` P 해설 | 지시서 §07: 필요한 부분만 Main 파라미터 설명으로 |
| ├ SQ04-1·2 같은 요청, 다른 답 · usage | MERGE | `response-extract` (usage 한 줄) | S4-7 결과의 세 번째 반복 |
| ├ SQ04-3 토큰·토크나이저·샘플링 표 | MERGE | `temperature` P 해설 | 생성 원리 = 외부 AI 내부 위치 |
| ├ SQ04-4 두 시뮬레이션 다시 | RETIRE | — | M08·M09와 같은 컴포넌트 반복 |
| └ SQ04-5 사용량과 B3-2의 장치 | MERGE | `http-response`·`validate-exit` P (재시도 없음·요청 횟수) | 장치는 각 단위의 사실로 |
| SQ05 이 프로그램의 구조를 어디에 또 활용할까? (5) | RETIRE | — (v0.6 보관) | 지시서 §07: 활성 경로에서 제외. 신규 화면에 억지로 넣지 않음 |

## 3. v0.5 원본 33화면 (콘텐츠 자산)

원본은 v0.5에서 그대로 볼 수 있습니다. v0.7은 아래처럼 **데이터·기록·문장 근거**로만 재사용하고 원본 화면을 삽입하지 않습니다. v0.7에서 33화면 전체 경로는 노출하지 않으며(지시서 §11), 옛 주소는 대응 단위로 안내합니다(설계 §8.3).

| 화면 | 판단 | v0.7 사용 | 메모 |
| --- | --- | --- | --- |
| S1-1 미션에서 만들고 배우는 것 | RETIRE | — | F2(사람 vs 프로그램 비교) 의미는 `intro` 메시지 한 줄로 충분 |
| S1-2 커밋과 PR | MERGE | `intro` P | 커밋·PR의 독자 차이 한 문단 |
| S1-3 실행 결과 | KEEP | `intro` 시각화(F8 실제 출력) | 실제 기록 |
| S1-4 전체 흐름 I10 | RETIRE | — | 허브 구조도 + You Are Here가 대신 |
| S2-1 네 영역 I1 | REVISE | `stage-2` | add·commit만 조작 |
| S2-2 실제 변경 만들기 | MOVE | Lab 03 | 실행 명령 |
| S2-3 add 전후 I2·기록 | REVISE | `stage-1`(기록) · `stage-3`(I2 비교 쌍) | Main에서는 쓰지 않음 |
| S2-4 diff 덩어리 F3 | KEEP | `diff-hunk` (Git 관점) | |
| S2-5 여섯 가지 표 | REVISE | `git-ask` 시각화 · `stage-4` 칸 | 같은 표를 두 번 그리지 않음: `git-ask`는 명령→칸, `stage-4`는 두 diff 칸만 |
| S3-1 argparse 실습 | REVISE | `cli-entry` (R0 `--help` 기록) | 실행은 Lab 01 |
| S3-2 프로세스 I3 launch | MERGE | `cli-entry` | 하위 덱 제거 |
| S3-3 파이프 I3 pipe | MERGE | `capture` P 해설 | |
| S3-4 상속 vs capture I4 | REVISE | `capture` | 두 칸 비교 한 장. R11(파일 리다이렉트)은 P |
| S3-5 returncode 네 사례 I5 | REVISE | `git-result` | 사례 선택 = 시뮬레이션 안 조건 선택 |
| S3-6 collect_changes I6 | MERGE | `git-ask`·`context` | 하위 덱 제거. 여섯 번 실행 사실은 `git-ask` P |
| S3-7 prepare_context I6 | REVISE | `context` | |
| S4-1 REST·HTTPS F7 | REVISE · MOVE | `api-request`(URL·HTTPS) · `rest-2`(REST 정의) | 범위 분리 |
| S4-2 환경변수와 키 I7 | MERGE | `api-request` | |
| S4-3 요구사항→프롬프트 I8 | KEEP (데이터) · REVISE (표시) | `prompt` | |
| S4-4 요청 JSON I7 body | REVISE | `request-json` | Lab 06 재현 기록 |
| S4-5 파라미터 I7 params | REVISE | `params` | 재현 R4 |
| S4-5a Temperature I11 | REVISE | `temperature` | 커밋 제목 예시만 |
| S4-5b Max Tokens I12 | REVISE | `max-tokens` | R12 |
| S4-6 HTTP 성공과 오류 I5 http | REVISE | `http-response` | 실제 400→200 |
| S4-7 응답 JSON I7 response | REVISE | `response-extract` | 최소 연결 테스트 |
| S5-1 COMMIT과 PR F8 | MERGE | `prompt` P | S1-3과 같은 그림 반복 방지 |
| S5-2 공식 형식 규칙 표 | MERGE | `validate-exit` P | |
| S5-3 검증·후처리 I9 | REVISE | `validate-exit` | R9 |
| S5-4 stdout·stderr I5 program | MERGE | `validate-exit` | 같은 종료 판단 질문 |
| S5-5 사람의 판단 F1 | REVISE | `human-judgment` | F1 대신 초안↔diff 대조 |
| S6-1 네 주체 역할 I10 roles | RETIRE | — | You Are Here와 중복. 역할 문장은 `human-judgment` P 한 줄 |
| S6-2 파이프라인 I10·비교표 | MERGE | `human-judgment` P(비교표) | |
| S6-3 다른 프로그램으로 넓히기 | RETIRE | — | SQ05와 함께 제외 |

## 4. 인터랙티브·정적 도식

| 자산 | 판단 | v0.7 | 남기는 조작 / 버리는 조작 |
| --- | --- | --- | --- |
| I1 Git 영역 | REVISE | `stage-2` | 남김: 수정·add·commit·처음으로. 버림: push 이동 |
| I2 add 전후 비교 | REVISE | `stage-3` | 남김: add 전·후 전환. 버림: `mm` 상태(P에서 언급) |
| I3 프로세스·파이프 덱 | MERGE | `git-result`·`capture` 그림의 일부 | 버림: 6단계 하위 덱·모드 탭 |
| I4 상속 vs capture | REVISE | `capture` | 버림: 4모드 버튼. 두 칸 정적 비교 |
| I5 출력 통로·종료 코드 | 분리 | `git-result`(git-cases) · `http-response`(http) · `validate-exit`(program) | 각 단위에 필요한 카드만. 모드 탭 제거 |
| I6 문맥 준비 덱 | REVISE | `context` | 남김: 가림 전/후 전환. 버림: collect·prepare 하위 덱 |
| I7 API 요청 4모드 | 분리 | `request-json`(body) · `params` · `api-request`(key) · `response-extract`(response) | 4칸 공통 머리 제거. 요청과 응답을 방향별 다른 그림으로 |
| I8 요구사항↔프롬프트 | KEEP · REVISE | `prompt` | 남김: 커밋/PR 규칙 선택·요구사항 누르기 |
| I9 검증기 | MERGE | `validate-exit` | 남김: 결과 시나리오 선택(R9 사례 포함). 전문 접힘은 P |
| I10 전체 여정 | RETIRE | — | You Are Here가 대신 |
| I11 Temperature | REVISE | `temperature` | 남김: 슬라이더·0.2/1.0/2.0. 버림: 문장 예시 전환·비교 버튼 |
| I12 Max Tokens | REVISE | `max-tokens` | 남김: 한도 슬라이더·생성 재생·검증 결과. 버림: 추론 모델 가정 토글·기존 화면 링크 |
| I13 CRUD | REVISE | `rest-3` | 남김: 메서드 5·대상·본문 필드(포함/값)·보내기·초기화·상태/헤더/본문·저장소 표·CRUD 칩. 기준표 → P |
| F1 개요 그림 | RETIRE | — | |
| F2 사람 vs 프로그램 | RETIRE | — | |
| F3 diff 덩어리 | KEEP | `diff-hunk` | |
| F7 요청·응답 개요 | RETIRE | — | REST·요청 범위 혼합(O5). 방향별 새 그림으로 대체 |
| F8 실제 두 출력 | KEEP | `intro` | S5-1 재사용은 버림 |
| 허브 구조도 (B32StructureV06) | KEEP · REVISE | 허브 · You Are Here | 배치·색 유지. 다중 토글 → 단일 관점 선택, 방향·Python 구획 추가 |

## 5. Practice Lab

| 자산 | 판단 | 근거 |
| --- | --- | --- |
| Lab 01–09 본문 (`lab-guide-v0.3-r1.md`) | KEEP | 실행 명령·안전장치·실제/재현 기록. 다른 판과 공유하므로 원고는 바꾸지 않음 |
| Lab 개수 | KEEP 9 · 관점별 선별 | 관점마다 다른 묶음(설계 §5). 개수 유지가 목적은 아니지만 Lab 원고를 바꾸지 않고 줄일 수 있는 중복은 없음(각 Lab이 한 실행 단계) |
| v0.6 Practice 머리 (관찰 질문·원본 링크·이어 보기) | REVISE | **실행 → 관찰 → 원인 이해** 세 줄로. 원인 이해는 v0.7 단위 링크. 원본 화면 링크 제거 |
| P04 보충(S3-4·S3-5 원본 링크) | MOVE | `capture`·`git-result` 단위 링크로 |
| Lab 07·08 비용·키 안내 | KEEP | |
| 함께 실습 명령(S2-2·S2-3·S3-4·S3-7·S5-4) | MOVE | 같은 명령이 Lab 01·03·04·05·09에 있음(v0.4 테스트 기준). 슬라이드에서는 보이지 않음 |

## 6. UI 기능

| 기능 | 판단 | 근거 |
| --- | --- | --- |
| 허브 구조도 배치·색 | KEEP | 지시서 §05 |
| 다중 기술 축 토글·`관련 n / N` 강조 | RETIRE | 단일 관점 선택으로 대체(O1) |
| 허브 Main/Side/Practice 탭 | RETIRE | 관점 패널 하나에 세 목록. 조작 하나 줄임 |
| 허브 F1 그림 접힘·`전체 33화면` 링크 | RETIRE | |
| 허브 공식 목표·초안 안내·전제 | KEEP · REVISE | 구조도 아래 접힘. 목표마다 전체 관점의 단위 범위(계산) |
| 슬라이드 원본 머리·`원본 화면 보기`·근거 상세 | RETIRE | 본문 링크 과다(지시서 §09). 근거는 시각화의 배지 한 줄 + P |
| 복습 영역(원본 화면·같은 원본을 쓰는 다른 경로) | RETIRE | 원본 경로를 노출하지 않음 |
| 복습 영역(이해 확인·용어·이어 보기) | MOVE | P 패널로 |
| P 패널 · Dark/Light · 발표 틀 · 키보드 | KEEP | 지시서 §12 |
| 학습 인덱스 (고정 열·레일·drawer) | KEEP · REVISE | 내용은 현재 관점 경로만(+ 관련 Side·Lab) |
| 작은 구조도(축 색) | REVISE | You Are Here(방향·구획·글자) |
| `ret` 한 단계 복귀 · `from-lab` 안내 | KEEP | 관점 함께 보존 |
| 용어사전 복귀 | KEEP | 관점 함께 보존 |

## 7. 결과 요약

| 구분 | v0.6 | v0.7 | KEEP | REVISE | MERGE | MOVE | RETIRE |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Main 단계 | 15 | 전체 관점 14 (+ 관점 전용 3) | 0 | 13 | 2 (M13·M15) | 0 | 0 |
| Side 단계 | 25 (5편) | 9 (2편) | 0 | 7 | 11 | 1 (SQ03-2) | 6 (SQ04-4 · SQ05 ×5) |
| 원본 33화면 | 자산 | 자산 | 3 | 16 | 9 | 1 | 4 |
| 인터랙티브 I1–I13 | 13 | 단일 목적 시각화로 재편 | 1 | 9 | 2 | 0 | 1 (I10) |
| Lab | 9 | 9 (관점별 선별) | 9 (본문) | 1 (머리) | 0 | 1 (함께 실습 명령) | 0 |

한 자산에 판단이 둘인 경우(예: REVISE · MOVE)는 **앞에 적은 주된 판단**으로 한 번만 셌습니다. 편 단위 판단(SQ02·SQ04 RETIRE)은 단계 수에 넣지 않았습니다. v0.7 학습 경로의 실제 슬라이드 수는 전체 14 · Git 6 · Python 10 · 외부 AI 8, Side A 4 · Side B 5입니다(설계 §4).
