# B3-2 v0.6 — Owner 작업 지시서 (원문 보존)

> Owner가 2026-11-30 Claude Code 대화에 전달한 지시서 01–20의 원문입니다. Claude가 수신 확인(01–20 모두 수신) 후 그대로 옮겼습니다. 설계·인수인계·RESUME 문서는 이 원문을 기준으로 합니다. 이 파일은 수정하지 않습니다.

# B3-2 v0.6 — Learning Hub & Quest-based Learning Architecture

[BEGIN B32-V06 INSTRUCTION]

## 01. Owner 승인 및 작업 목적

B3-2 v0.6 학습 허브 설계는 Owner와 GPT의 협의를 거쳐 승인되었다.

기존 v0.5의 상세한 학습 자료는 충분히 가치가 있다. 이번 작업은 콘텐츠의 전면 재제작이 아니라 학습 구조의 재편이다.

핵심 제작 원칙:

**전체 구조를 먼저 시각적으로 이해하고, 공식 학습 목표와 연관 기술 탐구, 실제 실습을 서로 다른 학습 스토리로 제공한다.**

- Main Quest: 공식 학습 목표 중심
- Side Quest: 미션에서 발견한 궁금증과 연관 기술 중심
- Practice Lab: 실제 실행과 관찰 중심
- Learning Hub: 전체 구조와 학습 경로 선택
- Learning Index: 현재 위치와 학습 경로 탐색

Owner는 B3-2에 한정한 학습 허브 제작 및 기존 인트로 UI 대체를 승인하였다.

다른 미션에는 적용하지 않는다.

## 02. 작업 환경

- Repository: `hyun02063185-AX-beginner/codyssey-mission-tech-glossary`
- Base Branch: `feature/b32-learning-index-v05`
- Base SHA: `ce5d4eb261dde736116f4951f75eec2fac383615`
- New Branch: `feature/b32-learning-hub-v06`
- Worktree: `~/codyssey-mission-tech-glossary-b32-v06`
- Review Mode: `b32-v06`
- Dev Command: `npm run dev:b32-v06`
- Review Port: 4177

AGENTS.md와 프로젝트 거버넌스, 학습 운영 정책, 미션 공통 UI 기준을 먼저 확인한다.

신규 브랜치 및 worktree를 구성한다.

기존 브랜치, worktree, 미커밋 변경을 삭제하거나 덮어쓰지 않는다.

## 03. Herdr 에이전트 협업

Claude Code:
- Opus 5.5 / High
- 총괄 관리, 콘텐츠 설계, 원고 편집, 교육적 검토, 로컬 커밋

Codex:
- GPT-6.2-Sol / High
- 설계 검토, 웹 구현, 테스트, 기술 QA

Claude는 Herdr Skill을 사용하여 Codex pane을 생성하고 직접 작업을 전달한다.

실제 모델과 추론 수준을 확인한다. 지정 모델을 사용할 수 없다면 임의 변경하지 않는다.

Herdr 상태값만 신뢰하지 말고 실제 pane 화면을 확인한다.

프롬프트 전달 여부도 실제 화면에서 검증한다.

Codex는 필요한 workspace-write 권한만 사용한다. 승인 우회 및 전체 시스템 접근을 금지한다.

두 에이전트가 동일 파일을 동시에 수정하지 않는다.

Claude가 모든 로컬 Git 커밋을 생성한다.

Owner만 Push한다.

main 병합 및 공개 배포는 금지한다.

## 04. 기준 자료

다음 v0.5 자료를 먼저 분석한다.

- `content/mission-stories/main-m06/storyboard-v0.5.md`
- `content/mission-stories/main-m06/design-v0.5.md`
- `content/mission-stories/main-m06/handover-v0.5.md`
- `reports/b32-learning-index-v05/README.md`
- `src/b32Story/`
- 기존 33개 슬라이드
- I1~I12 인터랙티브 콘텐츠
- Lab 01~09
- 실제 실행 증빙
- 기존 학습 인덱스와 로드맵
- 기존 URL 및 Lab 복귀 계약

실제 미션 저장소 `hyun02063185-AX-beginner/Codyssey_B3-2`는 읽기 전용 참고 자료다.

## 05. 새로운 학습 체계

기존 33장은 핵심 학습, 심화 학습, 실습이 하나의 순서에 섞여 있다.

이를 세 가지 독립적인 학습 스토리로 재구성한다.

### Main Quest

공식 학습 목표를 모두 설명할 수 있는 핵심 스토리다.

다른 교육생에게 독립적으로 공유하고 강의할 수 있어야 한다.

### Side Quest

미션을 수행하다 발견한 기술적 궁금증에서 출발한다.

개별 용어의 나열이 아니라 기술이 왜 필요했고 미션에서 어떻게 사용되는지를 이야기로 구성한다.

### Practice Lab

직접 실행하고 결과를 관찰하며 학습 내용을 확인한다.

기존 9개 Lab을 재사용한다.

세 경로는 독립적으로 학습할 수 있고 관련 콘텐츠를 서로 탐색할 수 있어야 한다.

기존 전체 33장 통합 학습 경로도 보존한다.

## 06. Learning Hub — 승인된 첫 화면

이번 작업에서 가장 중요한 시각 디자인이다.

상세 설명보다 전체 미션 구조가 먼저 보여야 한다.

승인된 구조:

- 상단 중앙: 사용자 — 명령 입력
- 중앙: Python — 전체 흐름 제어
- Python 왼쪽: Git — 변경 정보 제공
- Python 오른쪽: 외부 AI — 초안 생성
- Python 아래: 형식 검증을 거친 초안 — 사용자가 최종 판단

사용자에서 Python으로 아래 방향 화살표를 연결한다.

Git과 Python은 양방향 화살표로 연결한다.

Python과 외부 AI도 양방향 화살표로 연결한다.

Python에서 검증된 초안으로 아래 방향 화살표를 연결한다.

Git과 외부 AI는 직접 연결하지 않는다.

색상:

- 사용자: Green
- Git: Amber / Orange
- Python: Blue
- 외부 AI: Purple
- 연결선: Gray

둥근 사각형 노드, 명확한 화살표, 넓은 여백, 큰 기술명 중심으로 구성한다.

Dark/Light 테마를 지원한다.

첫 화면의 정보 순서:

1. B3-2 미션 제목
2. 전체 미션 구조도
3. Main Quest / Side Quest / Practice Lab 선택 탭
4. 선택된 경로의 학습 목록과 시작 버튼
5. 공식 학습 목표 및 추가 설명

상세 기술 설명이나 긴 문단이 구조도보다 먼저 나오지 않게 한다.

기존 인트로 Scene 카드와 중복되는 정보는 신규 허브로 통합한다.

B3-2 v0.6 한정 인트로 UI 예외는 Owner 승인 완료 상태다.

## 07. 기술 축과 학습 경로의 조합

Git, Python, 외부 AI 노드는 클릭 가능한 학습 탐색 요소다.

기술 축을 선택하면 해당 기술과 관련된 Main / Side / Practice 항목을 필터링하거나 강조한다.

예:

Git:
- Main: Git 변경 정보가 Python 입력이 되는 과정
- Side: Git의 네 영역과 staging, diff
- Practice: README 수정 및 diff 비교

Python:
- Main: Git 실행, 데이터 수집, API 요청, 결과 검증
- Side: 운영체제, 프로세스, IPC, Pipe, stdout, stderr
- Practice: subprocess, 문맥 수집, 출력 분리

외부 AI:
- Main: 프롬프트, 모델, 파라미터, 응답
- Side: REST API, 생성 원리, 토큰과 비용
- Practice: API 연결, 초안 생성

기술 축은 복수 태그를 허용한다.

기본 상태는 전체 기술 축 + Main Quest다.

전체 보기 및 선택 해제 기능을 제공한다.

기술 축 필터는 탐색 도구이며 공식 학습 목표 전체를 대체하지 않는다.

키보드 접근성과 모바일 가독성을 확보한다.

## 08. Main Quest — 공식 학습 목표

공식 학습 목표의 번호와 의미를 유지한다.

1. REST API 요청 구성, 응답에서 결과 추출, 네트워크·인증·응답 오류 대응
2. model·temperature·max_tokens가 요청과 결과 품질에 미치는 영향
3. Git 명령 실행 결과가 Python 프로그램의 입력이 되는 자동화 흐름
4. 커밋·PR 양식과 변경 문맥을 반영한 프롬프트 구성
5. 결과 글의 길이·양식·표현 제한 검증과 후처리, 사람의 최종 판단

학습 순서는 실제 프로그램의 흐름에 따라 다음과 같이 구성한다.

Intro → 목표 3 → 목표 4 → 목표 2 → 목표 1 → 목표 5 → Outro

기존 README.md 변경 사례를 전체 이야기의 공통 사례로 사용한다.

Main Quest만 학습해도 공식 목표 5개를 설명할 수 있어야 한다.

## 09. Main Quest 슬라이드 구성

15장을 권장 기준으로 한다.

| ID | 주제 | 기존 자료 |
|---|---|---|
| M01 | 미션 목적·전체 구조·결과물 | S1-1~S1-4 |
| M02 | Git이 제공하는 변경 정보 | S2-3~S2-5 |
| M03 | Python의 Git 실행과 결과 수집 | S3-2, S3-4~S3-6 |
| M04 | Git 문맥과 민감정보 처리 | S3-6~S3-7 |
| M05 | 과제 요구사항과 프롬프트 | S4-3, S5-1 |
| M06 | System·User와 요청 JSON | S4-4 |
| M07 | Model·Temperature·Max Tokens | S4-5 |
| M08 | Temperature 시뮬레이션 | S4-5a, I11 |
| M09 | Max Tokens 시뮬레이션 | S4-5b, I12 |
| M10 | REST API 요청과 인증 | S4-1~S4-2 |
| M11 | 네트워크·인증·응답 오류 | S4-6 |
| M12 | AI 응답 JSON과 결과 추출 | S4-7 |
| M13 | Commit·PR 공식 출력 형식 | S5-1~S5-2 |
| M14 | 검증·후처리·사용자 판단 | S5-3, S5-5 |
| M15 | 전체 데이터 흐름과 목표 종합 | S6-1~S6-2 |

페이지 수를 강제하지 않는다.

핵심 내용과 대표 도식, 대표 실행 결과는 유지한다.

상세 실행 명령과 반복 실습은 Practice Lab으로 분리한다.

Temperature와 Max Tokens 시뮬레이션은 공식 목표에 직접 포함되므로 Main에서 유지한다.

공식 요구사항과 실제 구현 사이의 차이를 숨기지 않는다.

## 10. Side Quest — 다섯 개의 탐구 스토리

공통 구성:

궁금증 발견 → 실제 관찰 → 관련 기술 등장 → 동작 원리 → 미션과 다시 연결

### SQ01. 내가 수정한 파일은 어디에 있을까?

git add를 했더니 git diff 결과가 사라진 이유에서 시작한다.

- Git의 네 영역
- add, commit, push
- status, diff, diff --cached
- Python이 두 diff를 수집하는 이유

기존 S2-1·S2-3·S2-4·S2-5 및 I1·I2 활용.

Lab 03 연결.

### SQ02. Python은 어떻게 다른 프로그램을 실행할까?

Git 실행 결과가 화면에 나타나거나 Python 변수에 들어오는 차이에서 시작한다.

- CLI, argparse
- 운영체제, 프로세스
- subprocess
- IPC, Pipe, 메모리
- 표준 출력 통로 상속
- capture_output
- stdout, stderr, returncode

기존 S3-1~S3-5·S5-4 및 I3·I4·I5 활용.

stderr 출력 자체가 실패를 뜻하지 않는다는 설명 유지.

Lab 04·09 연결.

### SQ03. 우리는 API를 만들었을까, 사용했을까?

실제 미션에서는 AI API를 호출했는데 공식 목표에 왜 REST API가 등장하는지 탐구한다.

- API와 REST의 의미
- REST와 HTTP의 차이
- REST는 아키텍처 스타일이며 프로토콜이 아님
- HTTPS와 JSON의 역할
- REST와 CRUD는 동일한 개념이 아님
- HTTP 메서드와 자원 URL
- HTTP 표준 상태 코드
- 개발자가 정의하는 응답 본문
- API 제공 서버와 이용 클라이언트의 차이
- JavaScript/TypeScript, Node.js, Express의 관계
- Python, FastAPI, Uvicorn의 관계

기존 S4-1·S4-2를 재사용하고 신규 설명을 보강한다.

간단한 Express/FastAPI 동일 기능 코드 비교를 교육용 예시로 제공할 수 있다.

실제 B3-2는 urllib.request를 이용한 API 클라이언트 개발이며 REST API 서버 개발이 아니다.

코디세이 API의 내부 프레임워크와 엄밀한 REST 제약 충족 여부는 확인되지 않았다.

미션 작성자의 의도는 추정과 사실을 구분한다.

REST API와 CRUD의 관계를 보여주는 신규 인터랙티브 시뮬레이션을 제공한다.

GET·POST·PUT·PATCH·DELETE, 예시 상태 코드 및 JSON 응답, 초기화를 지원한다.

브라우저 내부의 가상 데이터만 사용하며 실제 서버를 구축하거나 호출하지 않는다.

Lab 06·07 연결.

### SQ04. AI는 왜 같은 질문에 다르게 답할까?

Temperature와 Max Tokens를 조절하며 생긴 궁금증에서 출발한다.

- Token과 글자의 차이
- Tokenizer
- 후보 선택 확률과 Sampling
- Temperature
- 생성 한도 및 내부 추론 토큰
- 사용량과 비용

기존 S4-5a·S4-5b·S4-7 및 I11·I12 재사용.

Main과 동일한 시뮬레이션을 중복 구현하지 않는다.

실제 공급자의 파라미터 지원은 미확인 상태를 유지한다.

### SQ05. 이 프로그램의 구조를 어디에 또 활용할까?

Git 변경 대신 다른 데이터를 AI에 제공하면 무엇을 만들 수 있을지 탐구한다.

수집 → 문맥 정리 → 프롬프트 → API → 검증 → 활용

기존 S6-2·S6-3 활용.

오류 로그 분석, 문서 요약, 회의 기록 정리 등의 가상 응용 사례를 사용할 수 있다.

실제 구현된 서비스로 오인시키지 않는다.

## 11. Practice Lab

실습 스토리 제목: README 한 줄의 여행

기존 Lab 9개를 보존하고 연결한다.

1. 실습 환경 준비
2. 변경 없는 상태 확인
3. README 수정과 Git diff
4. subprocess 실행 및 결과 비교
5. Git 문맥 수집 및 전처리
6. API 요청 JSON 구성
7. AI API 연결과 오류 대응
8. Commit·PR 초안 생성
9. 결과 확인 및 환경 정리

기존 실습 명령과 안전장치 및 실제 실행 증빙을 유지한다.

v0.5에서 추가한 subprocess 출력 상속 및 Git 반환값 비교 등도 해당 Lab이나 v0.6 보충 자료에서 찾을 수 있어야 한다.

기존 Lab 원고의 불필요한 변경은 하지 않는다.

개발 및 QA 중 실제 AI API 호출은 0회다.

실제 API Key 수집 및 노출 금지.

실제 호출이 필요한 학습 실습에는 비용 발생 가능성을 안내한다.

## 12. 기존 33장 보존 및 콘텐츠 데이터

기존 화면의 주요 재사용 대상:

- S1-1: Main
- S1-2: Main, SQ01
- S1-3: Main, Lab08
- S1-4: Hub, Main
- S2-1: SQ01
- S2-2: Lab03
- S2-3: Main, SQ01, Lab03
- S2-4: SQ01
- S2-5: Main, SQ01
- S3-1: SQ02, Lab01
- S3-2: SQ02
- S3-3: SQ02
- S3-4: Main, SQ02, Lab04
- S3-5: Main, SQ02, Lab04
- S3-6: Main, Lab05
- S3-7: Main, Lab05
- S4-1: Main, SQ03
- S4-2: Main, SQ03, Lab07
- S4-3: Main
- S4-4: Main, Lab06
- S4-5: Main
- S4-5a: Main, SQ04
- S4-5b: Main, SQ04
- S4-6: Main, Lab07
- S4-7: Main, SQ04
- S5-1: Main, Lab08
- S5-2: Main
- S5-3: Main
- S5-4: SQ02, Lab09
- S5-5: Main
- S6-1: Main
- S6-2: Main, SQ05
- S6-3: SQ05

Claude는 실제 원고와 위 대응표를 대조하여 정보 손실 여부를 확인한다.

기존 원고 파일을 수정하지 않고 v0.6 참조 및 확장 자료를 구성한다.

콘텐츠와 탐색 순서를 분리한다.

원본 콘텐츠 ID, 경로 ID, 퀘스트 ID, 학습 순서, 기술 축 태그, 공식 목표 ID, 관련 Lab·용어·원본 화면 관계를 데이터로 관리한다.

같은 콘텐츠와 시뮬레이션을 여러 곳에서 재사용할 때 불필요하게 복제하지 않는다.

목차와 화면 수는 데이터에서 계산한다.

기존 33장을 순서대로 볼 수 있는 전체 통합 경로도 제공한다.

## 13. 학습 인덱스 및 상세 슬라이드

기존 v0.5 학습 인덱스를 활용한다.

표시 정보:

- 현재 학습 경로
- 현재 퀘스트
- 현재 기술 축
- 현재 화면 및 경로 내 전체 화면 수
- 해당 경로의 슬라이드 목록
- 관련 Side Quest와 Lab
- 학습 허브로 돌아가기
- 기존 전체 학습 경로 보기

상세 화면에서도 Git·Python·외부 AI의 간략한 구조를 표시하고 현재 학습 중인 기술 축을 강조한다.

다수 기술 축에 해당하는 화면도 표현할 수 있어야 한다.

현재 위치를 학습 완료율로 표현하지 않는다.

PC의 펼침형 인덱스, 모바일 Drawer, P 설명 패널, 발표 모드, Dark/Light, 키보드 이동을 보존한다.

## 14. 경로 이동 및 URL 호환

Main → Side → Main

Main → Lab → Main

Side → Lab → Side

용어사전 진입 및 복귀

위 경로에서 원래 학습 화면으로 돌아갈 수 있어야 한다.

직접 URL 접근, 새로고침, 뒤로 가기, 앞으로 가기를 검증한다.

공유 가능한 안정적인 신규 ID를 제공한다.

기존 33개 화면 ID와 의미는 변경하지 않는다.

S4-5a와 S4-5b도 유지한다.

기존 직접 주소는 v0.6에서 원본 콘텐츠로 접근할 수 있어야 한다.

기존 공개 빌드, b32-review, b32-v04, b32-v05는 변경하지 않는다.

신규 구조는 b32-v06 검토 모드에서만 제공한다.

정확한 URL 계약은 Claude 설계 후 Codex와 검토하여 확정한다.

## 15. 공용 PC 체크포인트

교육장 Mac은 주기적으로 초기화된다.

다음 문서를 작성한다.

`reports/b32-learning-hub-v06/RESUME.md`

포함 내용:

- Owner 승인 및 전체 작업 요구사항
- 설계 문서 경로
- 기준 커밋과 브랜치
- 완료 Phase와 현재 상태
- 남은 작업
- 변경 파일
- 에이전트 인수인계
- 테스트 결과
- 알려진 문제
- 작업 재개 명령
- Owner Push 명령

각 Phase 종료 시 문서를 갱신하고 로컬 커밋한다.

Herdr 및 에이전트 대화 기록이 없어도 다른 PC에서 재개할 수 있게 한다.

Owner가 중단을 요청하면 안전한 체크포인트를 만들고 SAFE_TO_PUSH_AND_RESUME으로 보고한다.

자동 Push는 금지한다.

## 16. Phase A~D 실행

### Phase A — Claude 설계 및 콘텐츠

- v0.6 설계서
- 공식 목표 대응표
- 기존 33장 재사용 대응표
- Main Quest 원고
- Side Quest 스토리
- Practice Lab 연결 계획
- 학습 허브 시각 디자인 명세
- 데이터 및 URL 계약
- Codex 인수인계 문서
- RESUME.md

작성 후 로컬 커밋.

### Phase B-0 — Codex 설계 검토

데이터 중복, 콘텐츠 보존, URL 호환, 반응형 UI, 접근성, P 패널, 학습 경로 복귀 및 구현 가능성을 검토한다.

Claude와 협의 후 설계를 확정한다.

### Phase B — Codex 구현

Learning Hub, Main Quest, Side Quest, Practice Lab, Learning Index, 경로 이동·복귀 기능 및 REST 시뮬레이션을 구현한다.

기존 컴포넌트와 콘텐츠를 재사용한다.

### Phase C — 교차 검토

Claude는 실제 구현 화면을 검토한다.

특히 첫 화면이 승인된 시각화 중심의 구조인지, Main만으로 공식 목표 5개를 이해하는지, Side가 이야기로 연결되는지 확인한다.

Codex가 수정한다.

추가 수정 사이클은 최대 2회로 제한한다.

해결되지 않은 문제는 최종 보고서에 기록한다.

### Phase D — 최종 QA

필수 테스트를 수행하고 결과를 기록한다.

Claude가 최종 로컬 커밋을 생성한다.

RESUME.md를 완료 상태로 갱신한다.

Owner에게 Push 명령 및 검토 방법을 제공한다.

## 17. 필수 QA

콘텐츠:
- 공식 목표 5/5
- 기존 화면 33/33 보존
- 기존 I1~I12 보존
- 기존 Lab 9/9 보존
- Side Quest 5개
- 실제 기록과 교육용 예시 구분
- REST 설명 정확성
- 실제 구현과 과제 요구사항의 차이 보존

학습 허브:
- 시각화 우선 배치
- 세 기술 축 선택 및 해제
- Main/Side/Practice 전환
- 기술 축 필터
- 전체 학습 경로 접근
- 공식 목표 확인

탐색:
- 이전·다음 및 키보드 이동
- 인덱스 위치 동기화
- 직접 URL
- 새로고침
- 뒤로·앞으로 가기
- Main/Side/Lab/용어사전 간 복귀
- 잘못된 URL 복구

화면:
- 360·390·1000·1280·1440px
- Dark/Light
- P 패널
- 발표 모드
- 인덱스 동시 사용
- 가로 넘침
- 접근성 및 초점 관리

시뮬레이션:
- 기존 I1~I12 정상 동작
- REST CRUD 동작과 초기화
- HTTP 상태 코드 및 예시 응답의 일관성
- 인덱스와 P 패널 조작 시 불필요한 상태 초기화 방지

기술 검증:
- TypeScript
- 공개 빌드
- v0.6 검토 빌드
- Unit Test
- 신규 v0.6 Playwright
- 기존 v0.5·v0.4·v0.3·B3-2 회귀 테스트
- 민감정보 검사
- 실제 API 호출 0회

기준 결과:
- v0.5 Playwright 20/20
- v0.4 Playwright 29/29
- v0.3 Playwright 16/16
- 기존 B3-2 Playwright 69/69
- Vitest 580/585
- 기존 glossary_visual_contract 실패 5건
- 기존 mission:ui-check 실패

기존 실패와 신규 실패를 구분한다.

실제로 검증하지 않은 항목은 통과로 보고하지 않는다.

대표 화면 캡처와 테스트 로그를 보존한다.

## 18. 작업 범위 제한

다음은 금지하거나 후속 작업으로 유지한다.

- 기존 v0.5 원고 및 증빙 삭제
- 기존 v0.2~v0.5 브랜치 변경
- PR #53 변경
- 다른 미션 콘텐츠 변경
- 실제 B3-2 프로그램 수정
- 개념지도 신규 제작
- 기술용어사전 대규모 신규 작성
- 다른 미션의 학습 허브 적용
- 공통 엔진 대규모 개편
- 실제 API 서버 구축
- 실제 AI API 호출
- 게임 점수 및 보상 시스템
- 학습자 추적 시스템
- 권한 승인 우회
- 자동 Push
- main 병합 및 공개 배포

Quest는 학습 경로 구분을 위한 명칭이며 게임 시스템 개발이 아니다.

## 19. 최종 보고 및 완료 기준

최종 보고서 경로:

`reports/b32-learning-hub-v06/README.md`

보고 항목:

```
PROJECT: B3-2 v0.6

CLAUDE MODEL:
CODEX MODEL:
HERDR COLLABORATION:

BRANCH:
BASE SHA:
HEAD:
WORKTREE:

LEARNING HUB:
GIT / PYTHON / AI AXIS:
AXIS FILTER:
LEARNING PATH SWITCH:

MAIN QUEST SCREENS:
OFFICIAL LEARNING GOALS: /5
SIDE QUEST STORIES: /5
PRACTICE LABS: /9
EXISTING SCREENS: /33
EXISTING INTERACTIVE CONTENT: /12
ORIGINAL FULL LEARNING PATH:
REST CONTENT AND SIMULATION:

LEARNING INDEX:
CURRENT POSITION:
CROSS-PATH RETURN:
URL COMPATIBILITY:
P PANEL:
PRESENTER MODE:

CROSS REVIEW:
REVISION CYCLES:
BUILD:
UNIT TEST:
V0.6 PLAYWRIGHT:
V0.5 REGRESSION:
V0.4 REGRESSION:
V0.3 REGRESSION:
LEGACY REGRESSION:
DESKTOP QA:
MOBILE QA:
NEW REGRESSIONS:
SECRET CHECK:
ACTUAL AI API CALLS:

OTHER MISSIONS UNCHANGED:
EXISTING VERSIONS PRESERVED:
PR #53 PRESERVED:

CHECKPOINT COMMITS:
RESUME DOCUMENT:
KNOWN ISSUES:
FINAL REPORT:

LOCAL RUN COMMAND:
LOCAL REVIEW URL:
OWNER PUSH COMMAND:

LOCAL COMMIT: COMPLETE
PUSH: PENDING OWNER
MAIN MERGE: NOT PERFORMED
DEPLOYMENT: NOT PERFORMED

GATE: READY_FOR_OWNER_PUSH_AND_REVIEW
```

필수 요구사항이 미완료라면 위 완료 상태를 선언하지 말고 실제 중단 상태와 남은 작업을 보고한다.

## 20. 최종 실행 지시

이 지시서의 01~20 항목을 모두 수신했는지 먼저 확인한다.

누락된 항목이 있다면 작업을 시작하지 말고 Owner에게 보고한다.

전부 수신했다면 승인된 설계와 기존 콘텐츠 보존 원칙을 기준으로 Herdr에서 Claude와 Codex가 Phase A부터 Phase D까지 연속 협업한다.

일반적인 세부 설계 판단마다 Owner에게 반복 승인을 요청하지 않는다.

권한 확대, 범위 변경, 중요한 요구사항 충돌은 기존 거버넌스에 따라 확인한다.

가장 중요한 결과물은 학습 허브의 시각적 구성과 세 가지 독립적인 학습 스토리다.

기존 콘텐츠를 폐기하거나 처음부터 다시 제작하지 않는다.

작업을 시작하라.

[END B32-V06 INSTRUCTION]
