# B4-1 S4 — 과제 목표·필수 요구사항 ↔ STEP 대응표 v0.1

> **상태:** 초안 — Owner 검토 전 (`READY_FOR_B41_STORY_RESTRUCTURE_REVIEW`). 작성 Claude Code · 2026-12-02 · 브랜치 `docs/b41-pilot-design-guide`
> **대상 원고:** [STEP 0~11 기준 원고](story-steps-v0.1.md)

## 0. 근거와 한계

| 근거 | 위치 | 이 표에서의 지위 |
| --- | --- | --- |
| Notion 미션 관리 문서 | [B4-1 — 컴퓨터가 알아서 자기 상태를 점검하게 만들기](https://app.notion.com/p/3d462d4e03808133b4ebc6d921d56d7e) "공식 목적" · "Mission Core — 공식 요구사항" · "보너스 요구사항" · "완료 기준 / 제출물" · "공식 미션 원문 수신 — 1차 대조 (2026-11-13)" | **공식 요구의 기준.** 단, 이 문서는 Owner가 2026-11-13 채팅으로 받은 공식 원문을 **정리한 기록**이다 |
| 미션 저장소 | [Codyssey_B4-1](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1) `76571114` — `docs/b4-1-final-evidence.md` §1(필수 13항목), `docs/b4-1-official-alignment.md`, `README.md` §3.2~3.3 | 수행 결과와 구분 표시([관리자료]·[설계]·[확인 필요]) |
| 학습가이드 | 같은 저장소 `docs/learning/` 0~7강 | STEP별 상세 학습 |

- **공식 원문 전문은 Notion과 GitHub 어디에도 보관되어 있지 않다.** 수행 내역서도 "공식 미션 원문 전체를 저장소에 보관하지는 않으며, 최종 대조는 Owner 검수에서 합니다"라고 적었다. 그래서 아래 "공식 요구" 열은 Notion 정리 문구를 옮긴 것이며, **원문 문구와의 직접 대조는 `확인 필요`** 로 남긴다.
- **공식 "학습 목표" 문항은 확인하지 못했다.** Notion에는 "공식 목적" 한 문단과 "주요 기술 / 학습 포인트" 목록만 있다. 현재 Story 인트로의 학습 목표 4개는 S0 교육 시나리오 기획에서 만든 것이며 공식 문구가 아니다(§3).

## 1. 공식 목적 ↔ 파트

> 공식 목적 (Notion 정리): "Linux 서버에서 다중 사용자 권한, 네트워크 보안, 실행환경, 시스템 리소스 관제, 로그 자동화와 cron 운영을 직접 구성한다. 서버 상태를 데이터로 기록하고 추적하는 운영 엔지니어링 기초를 학습한다."

| 공식 목적의 구성 요소 | STEP | 파트 |
| --- | --- | --- |
| (Linux 서버) | 0 | A |
| 네트워크 보안 | 1 · 2 | A |
| 다중 사용자 권한 | 3 · 4 | A |
| 실행환경 | 5 · 6 | B |
| 시스템 리소스 관제 | 7 · 8 | C |
| 서버 상태를 데이터로 기록·추적 | 9 | C |
| 로그 자동화와 cron 운영 | 10 · 11 | D |

## 2. 필수 요구사항 ↔ STEP

번호는 수행 내역서 §1의 필수 13항목. 판정은 모두 PASS(작업 22, 2026-11-14)이며 화면 증빙 S1~S10 확보.

| # | 공식 요구 (Notion 정리) | STEP | 이번 수행에서 고른 설계 〔설계〕 | 실습 환경 〔실습 환경〕 |
| --- | --- | --- | --- | --- |
| — | Ubuntu 22.04 LTS 또는 동등한 Linux. 이전 미션의 Linux 실습 환경(컨테이너/VM) 사용 권장 — 정확한 미션 번호는 원문에 없음(확인 필요) | 0 | systemd가 있는 Linux Machine 선택(서비스 관리), 제공 실행 파일 CPU 종류 확인 | 교육장 Mac(sudo 불가) 안의 OrbStack Ubuntu 24.04 `b4-lab` |
| 1 | SSH 포트 20022, Root 원격 로그인 차단 | 1 | 설정 조각 파일 하나, `ssh.socket` 비활성·`ssh.service` 상시 실행 | OrbStack 관리 경로(`orb -m`)와 미션 SSH를 구분 |
| 2 | UFW 또는 firewalld 활성, TCP 20022·15034만 인바운드 허용 | 2 | UFW 선택, 나가는 통신 허용, 활성화 전 20022 규칙 먼저 | 연결 시험은 Mac → Machine IP |
| 3 | 계정 `agent-admin`·`agent-dev`·`agent-test`, 그룹 `agent-common`(admin·dev·test)·`agent-core`(admin·dev) | 3 | 세 계정 sudo 없음, `agent-admin`만 `ufw status` 한 명령 허용(최소 권한) | — |
| 4 | `upload_files` = agent-common R/W, `api_keys`·`/var/log/agent-app` = agent-core만 R/W | 4 | `/opt/agent-app` 경로(공식 예시는 `/home/agent-admin/agent-app`), `2770`+ACL | — |
| 5 | 환경변수 `AGENT_HOME`·`AGENT_PORT`·`AGENT_UPLOAD_DIR`·`AGENT_KEY_PATH`·`AGENT_LOG_DIR`. 키 파일에 실습 문자열 한 줄 | 5 | `/etc/default/agent-app` 한 파일에 모음 — Agent는 실행용 셸이 읽어 만든 환경변수를 물려받고, `monitor.sh`는 직접 읽음(S4-P3 정정). **`AGENT_KEY_PATH`는 공식 설명(`…/api_keys/t_secret.key`)과 달리 실제 Agent 요구(폴더 `…/api_keys`, 안의 `secret.key`)를 따름** | — |
| 6 | 제공 앱을 일반 계정으로 실행 → Boot Sequence 5단계 `[OK]`, `Agent READY`, `0.0.0.0:15034` LISTEN. 앱은 수정하지 않음 | 6 | `agent-admin` 수동 실행, 상주 서비스로 만들지 않음 | 제공 ZIP 안의 x86-64 실행 파일 사용(arm64판도 있음) |
| 7 | `$AGENT_HOME/bin/monitor.sh` Bash 구현(Python 대체 금지), 소유자 agent-dev·그룹 agent-core·750 | 7 | 실행 순서(준비·설정→프로세스→포트→방화벽→자원→기록→최종 판정, S4-P2 정정) | — |
| 8 | 프로세스·TCP 15034 Health Check, 실패 시 `exit 1` | 7 | 포트 **주인 PID**까지 비교, 확인 불가는 PENDING | — |
| 9 | 방화벽 점검, 비활성 시 WARNING만 내고 계속 | 8 | 권한 거부는 UNKNOWN, 도구 오류는 `exit 2` | 비활성 시험은 격리 시험 Machine에서만 |
| 10 | CPU·MEM·DISK 수집, CPU>20%·MEM>10%·DISK_USED>80%면 WARNING | 8 | 반올림 전 값으로 엄격한 `>` 비교 | — |
| 11 | `monitor.log`에 `[YYYY-MM-DD HH:MM:SS] PID:… CPU:…% MEM:…% DISK_USED:…%` 누적 | 9 | Agent 없으면 `PID:N/A`, 스크립트가 직접 덧붙임, `agent-admin:agent-core 660` | — |
| 12 | 로그 최대 10MB / 최대 10개 | 11 | logrotate `size 9M`·`rotate 9`, 일 1회 타이머(실시간 최대 보장 아님) | 실제 순환은 격리 시험 Machine에서 입증 |
| 13 | `agent-admin` crontab으로 매분 실행 | 10 | 출력 `/dev/null`, 스크립트가 설정 파일을 직접 로드 | — |
| — | 제출물: 요구사항 수행 내역서 1개 + `monitor.sh` 소스 | 스토리 밖 | — | — |
| + | (요구 아님) 환경 복구 자동화 `bootstrap-orbstack.sh` | 스토리 밖 | — | 교육장 Mac 주기 초기화 대비 |

**보너스 〔보너스〕** — 착수하지 않음. 스토리에서 "완료"로 표현하지 않는다.

| 보너스 (Notion 정리) | STEP 연결 | 처리 |
| --- | --- | --- |
| `report.sh`로 CPU·MEM·DISK 평균·최대·최소·샘플 수 요약 | 9 다음 | 에필로그 "넣지 않은 것" |
| 7일 로그 압축 → `/var/log/monitor/agent-app/archive/`, 30일 지나면 삭제 | 11 다음 | 에필로그 "넣지 않은 것" |

**공식 주의사항 (Notion "현재 결정 / 주의사항")** — 자동화 스크립트는 Bash만(STEP 7) · 제공 앱은 실행 대상(STEP 6, 프롤로그) · sudo는 필요한 경우에만(STEP 0·3).

## 3. 학습 목표 ↔ STEP

**공식 학습 포인트 (Notion "주요 기술 / 학습 포인트")**: Ubuntu/Linux(0), SSH(1), UFW/firewalld(2), 사용자·그룹·ACL(3·4), 환경변수(5), Bash(7), process/port monitoring(7), CPU/MEM/DISK(8), logging(9), cron(10), log rotation(11). **모두 STEP에 대응한다. 대응하지 않는 학습 포인트는 없다.**

**Story 학습 목표 (S0 기획 — 공식 문구 아님)**

| # | 목표 (현재 인트로) | STEP | 파트 |
| --- | --- | --- | --- |
| 1 | 누가 어디로 접속하고, 누가 어떤 폴더를 열 수 있는지 설명한다 | 1~4 | A |
| 2 | 제공 Agent가 정상 실행되려면 무엇이 필요한지 설명한다 | 5~6 | B |
| 3 | `monitor.sh`가 무엇을 보고 장애와 경고를 가르는지 설명한다 | 7~9 | C |
| 4 | cron과 logrotate가 서로 다른 일을 한다는 것을 설명한다 | 10~11 | D |

목표 4개가 파트 A~D와 1:1로 맞는다. 인트로에는 "공식 목적"을 그대로 싣고, 이 4개는 "이 Story로 설명할 수 있게 되는 것"으로 표기하는 안을 제안한다(설계서 §3).

## 4. 확인 필요 목록

| 항목 | 현재 처리 |
| --- | --- |
| 공식 원문 전문과 위 표의 문구 대조 | Owner 검수. 원문을 저장소에 보관할지는 Owner 결정 |
| 공식 "학습 목표" 문항의 존재 여부 | 없으면 현행(공식 목적 + S0 목표) 유지 |
| `agent-*` 계정의 SSH 로그인 방식, `PasswordAuthentication` 요구 | STEP 1에서 "정하지 않음"으로 표기 |
| 선행 미션 번호(이전 Linux 실습 환경) | STEP 0에서 언급하지 않음 |
| 키 경로 — 공식 설명(파일)과 제공 Agent(폴더)의 차이를 공식 쪽에서 정정했는지 | STEP 5·6에서 "실제 프로그램 요구를 따랐다"로 사실만 표기 |
