# B4-2 학습 원고 R2 v0.1

> R1 검토용 화면 원고 · Owner 확정 12페이지 순서 · 기존 실측 근거 `6659f45`. 보너스 SQ-1~SQ-3 원고와 ID 유지. 독립 검토 1차 수정안을 반영했으며 재검토·승인 대기 중입니다.

## 전체 이야기

- B4-1에서 만든 서버 상태 점검을 B4-2의 연속 관찰로 확장합니다.
- Linux 실습 환경과 실행·관찰·기록 주체를 구별하고 장애별 조건과 관찰 대상을 정합니다.
- 메모리 할당·해제 및 CPU 사용 시간의 개념으로 각각의 증가와 보호 종료를 설명합니다.
- 스레드가 공유 자원을 기다리는 관계와 실제 로그·대기 상태를 연결해 교착을 추론합니다.
- 증거를 비교하여 임시 조치 전후를 설명하고 근본 해결 방향을 기술 리포트로 정리합니다.

## 1. 시스템 장애 분석

- 이어받기: B4-1에서는 서버의 동작 상태를 주기적으로 점검했습니다.
- 핵심 문장: 운영체제 Linux는 프로그램에 CPU 시간과 메모리를 나누어 줍니다. B4-1의 1분 간격 점검 사이에도 장애가 끝날 수 있어 B4-2에서는 더 촘촘하게 관찰합니다.
- 그림: 개념도 · B4-1의 주기 점검에서 B4-2의 연속 관찰로 이어지는 시간축과 세 장애의 관찰 대상.
  - 라벨: B4-1 서버 상태 점검(1분 간격) → B4-2 연속 관찰(1초 간격) → 원인 추론 · 메모리 증가 / 연산 부하 / 작업 멈춤
- 실측: 누수 실험 세 건은 약 17~33초 만에 끝났습니다.
- 주의: 재부팅 전에 가능한 증거를 확보합니다.
- 다음 단계: 연속 기록을 남기는 실습 환경과 프로그램을 살펴봅니다.
- 설명해 보기: B4-1의 점검만으로 짧은 장애를 놓칠 수 있는 이유를 말해 봅니다.

**P (설명 패널)**

- **관측** 실제 누수 실험은 17,467·23,480·32,709ms에 끝났습니다.
- **해석** Linux는 자원을 관리하는 운영체제입니다. B4-1의 monitor.sh health는 서버 상태를 한 시점에 판정하고 cron으로 매분 기록할 수 있습니다. 1분 간격 점검 사이에 장애가 시작되고 끝날 수 있습니다.
- **미확인** 짧은 장애의 원인은 주기 점검 결과만으로 확인하기 어렵습니다.
- **조치** 세 장애의 원인과 전후 비교를 리포트로 남깁니다.
- 근거: [E-README-WHY](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/README.md#L17-L26) · [E-README-B41](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/README.md#L27-L50) · [E-OOM-128/200/256](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L3-L293)
- 발표자 노트: 대면 강의에서 1분 점검 사이에 짧은 장애를 놓칠 수 있는 이유를 연결합니다.

## 2. 실습 환경과 프로그램

- 이어받기: 시간에 따른 변화를 기록하려면 실행 주체와 관찰 주체가 필요합니다.
- 핵심 문장: Agent는 제공된 실습 프로그램입니다. 직접 개발한 Wrapper는 실행과 종료를 관리하고 Watch는 Linux 커널이 공개하는 /proc 정보를 읽습니다.
- 그림: 개념도 · Linux 실습 환경 안에서 Wrapper가 Agent와 Watch를 실행하고, Agent의 상태가 /proc에 공개됩니다. Watch가 /proc을 읽으며 각 프로그램에서 자신의 기록으로 화살표를 연결합니다.
  - 라벨: Linux 실습 환경 · 개념도 · Wrapper(직접 개발) · Agent(제공 프로그램) · Watch(직접 개발) · /proc(Linux 커널이 보여 주는 정보) · 실행 · 상태 공개 · 읽기 · 기록 · 실험 기록(Wrapper) · 앱 로그(Agent) · 관제 데이터(Watch)
- 실측(P): 보존된 14회 실행에서 앱의 여섯 단계 부팅 점검을 통과했습니다.
- 주의: 앱 로그는 Agent가 스스로 쓴 값이고, 관제 데이터는 Watch가 운영체제에서 읽은 값입니다.
- 다음 단계: 환경변수로 세 장애의 실험 조건을 정합니다.
- 설명해 보기: 세 종류의 기록을 각각 누가 왜 남기는지 설명해 봅니다.

**P (설명 패널)**

- **관측** macOS OrbStack의 Ubuntu 24.04 Linux 게스트에서 일반 사용자 agent-runner로 실행했습니다. 관제 도구 자체 시험 145/145(조건부 5개 제외)는 합성 시험입니다.
- **해석** Agent(agent-leak-app)는 교육용 장애 재현 프로그램입니다. Wrapper(run-agent.sh·supervise.py)는 앱 실행, Watch 연결, 시간 제한, run.txt 기록을 담당합니다. Watch(monitor.sh watch)는 B4-1의 health에 추가했으며 /proc을 1초마다 읽어 CSV를 기록합니다.
- **미확인** 제공 앱의 내부 구현은 확인하지 않았습니다. 디컴파일은 금지입니다.
- **조치** 사전 점검에서 일반 사용자·키 파일·포트·로그 조건을 확인합니다. 포트 노출 확인과 실행 승인은 동료평가 안내서의 실습 절차를 따릅니다.
- **시연 명령**
  - `check-env.sh`
  - `run-agent.sh`
  - `monitor.sh watch`
- 근거: [E-README-ARCH](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/README.md#L69-L122) · [E-SELFTEST](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/mission/evidence.md#L25-L28) · [E-BOOT](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/first-run.txt#L50-L82) · [E-GUIDE-0](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/hands-on-guide.md#L10-L80)
- 발표자 노트: 제공 프로그램과 직접 개발 도구를 화살표 순서대로 짚습니다. 세 기록의 주체를 구별합니다.

## 3. 환경변수를 이용한 장애 재현

- 이어받기: 준비된 프로그램에 실행 조건을 전달합니다.
- 핵심 문장: 환경변수는 프로그램이 실행될 때 읽는 설정값입니다. 장애별 전후 비교에서는 한 번에 환경변수 하나만 바꿉니다.
- 그림: 실측 조건 카드 세 개에 장애별 기준 조건과 바꾸는 값 하나를 표시합니다. 서로 다른 장애의 조건은 여러 값이 함께 다를 수 있습니다.
  - 라벨: 공통 · 일반 사용자 / 키 / 포트 15034 / 로그 · MEMORY_LIMIT: 메모리 한도(MB) · CPU_MAX_OCCUPY: CPU 한도(%) · MULTI_THREAD_ENABLE: 멀티스레드 관련 설정(true/false) · 메모리 누수: 128→200→256 / 80 / false · CPU 장애: 512 / 100→30 / false · 교착상태: 512 / 30 / true→false
- 실측: 세 장애의 기준 조건은 256 / 80 / false, 512 / 100 / false, 512 / 30 / true입니다. 각 전후 비교에서는 표시한 값 하나만 바꿨습니다.
- 주의: MEMORY_LIMIT 256~300 사이는 시험하지 않았습니다.
- 다음 단계: 실행 후 실제로 일을 하는 대상을 찾아 관찰합니다.
- 설명해 보기: 각 장애를 선택한 실험 조건을 동료에게 설명해 봅니다.

**P (설명 패널)**

- **관측** 128·200·256(80/false)은 누수 시나리오, 300·512(80/false)는 CPU 시나리오로 진행했습니다.
- **해석** MEMORY_LIMIT을 바꾸면 앱의 시나리오도 달라질 수 있습니다. 따라서 같은 장애 안에서 한 변수씩 비교합니다.
- **미확인** 256~300 사이의 시나리오 선택 기준과 MULTI_THREAD_ENABLE의 내부 동작 방식은 확인하지 못했습니다.
- **조치** 공식 실행 조건은 환경변수 8개(AGENT_* 다섯, 나머지 세 개), 일반 사용자, 키, 비어 있는 TCP 15034, 쓰기 가능한 로그 디렉터리입니다. MEMORY_LIMIT 허용 범위는 50~512, CPU_MAX_OCCUPY는 10~100입니다. 실행 조건과 명령은 시연 STEP 0~5를 참조합니다. 앱의 부팅 점검 결과와 네트워크 안전 확인을 구분합니다.
- 근거: [E-BOOT](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/first-run.txt#L50-L82) · [E-RUNS](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/mission/RESUME.md#L80-L97) · [E-BANNER](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/hands-on-guide.md#L177-L178) · [E-GUIDE-0](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/hands-on-guide.md#L10-L80)
- 발표자 노트: 시험한 조합만 읽습니다. 나머지 조합의 분기 기준을 추정하지 않습니다.

## 4. 프로세스와 관찰 대상

- 이어받기: 실험 조건을 정했으니 실행 중인 대상을 식별합니다.
- 핵심 문장: 프로세스는 실행 중인 프로그램이며 Linux는 PID라는 번호로 구별합니다. Agent의 부모가 만든 자식 프로세스(Worker)가 실제 작업을 하므로 그 대상을 관찰합니다.
- 그림: 개념도 · 부모 PID에서 자식 Worker PID로 연결하고 Watch가 /proc에서 읽는 화살표를 표시합니다. 첫 실행 요약과 재실행 표본 범위를 나란히 둡니다.
  - 라벨: 부모 → 자식 Worker · PID · Watch → /proc · 첫 실행 부모 메모리 약 2.1 MiB(수행 기록 요약) · 재실행 Worker 메모리 약 18.0 → 268.0 MiB(Watch) · 원본 KiB를 1024로 나눔, 표시값은 소수 첫째 자리
- 실측: 부모만 관찰한 첫 누수 실행에서는 메모리 증가가 보이지 않았습니다. 같은 조건으로 다시 실행해 Worker 메모리 증가를 확인했습니다.
- 주의: 첫 실행 표본 원본은 삭제되어 수행 기록의 요약만 남았습니다.
- 다음 단계: Worker가 사용하는 메모리가 왜 계속 증가하는지 살펴봅니다.
- 설명해 보기: 부모 PID만 관찰하면 장애를 놓칠 수 있는 이유를 말해 봅니다.

**P (설명 패널)**

- **관측** 첫 실행 부모 메모리는 2,200 KiB, 래퍼의 ru_maxrss는 299,884 KiB였습니다. 첫 실행은 32.8초, 재실행은 32,709ms입니다. 재실행 Worker 표본은 18,424→274,464 KiB였습니다. 15회 중 14회 기록을 보존했습니다.
- **해석** 운영체제는 각 프로세스에 자원을 배분합니다. ru_maxrss에는 부모가 거둔 자식의 최대값이 반영될 수 있습니다. 실제 작업 대상인 Worker를 관찰해야 증가를 볼 수 있었습니다.
- **미확인** 첫 실행 표본 원본은 삭제되어 연속 값은 확인할 수 없습니다.
- **조치** PID·PPID로 부모와 Worker의 관계를 확인하고 /proc/PID에서 해당 프로세스 정보를 읽습니다.
- **시연 명령**
  - `ps -o pid,ppid,user,ni,nlwp,rss,stat,args -p "$PP,$P"`
  - `pstree -aps "$P"`
- 근거: [E-FIRST](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/mission/RESUME.md#L84-L114) · [E-README-ARCH](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/README.md#L99-L111) · [E-OOM-256](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L186-L293) · [E-MON-6](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/monitoring.md#L133-L138)
- 발표자 노트: 첫 실행의 고정 요약값을 연속 실측 그래프로 그리지 않습니다.

## 5. 메모리 누수

- 이어받기: Worker에서 메모리 사용량이 계속 증가하는 것을 확인했습니다.
- 핵심 문장: 프로그램이 필요할 때 메모리를 할당하고 사용이 끝나면 해제합니다. 해제하지 않은 메모리가 계속 쌓이는 현상을 메모리 누수라고 합니다.
- 그림: 개념도 · 할당→사용→해제와 해제 누락→누적→다른 프로그램이 쓸 메모리 감소. 실측 · MEMORY_LIMIT=256 동일 실행의 두 점 그래프에 독립 세로축과 공통 시간축을 사용합니다.
  - 라벨: 개념도 · 메모리 사용 · 할당 → 사용 → 해제 → 다른 작업에 사용 가능 · 해제 누락 → 누적 → 다른 프로그램이 쓸 메모리 감소 · 실측 · MEMORY_LIMIT=256 · 부모 시작 후 시간(초) · 점은 기록된 표본 · Heap · 동적 메모리 영역 · Agent 로그 Current Heap · MB · 25 → 275 MB · 앱 로그의 메모리 값 증가 · RSS · 물리 메모리에 올라온 양 · Watch · Worker /proc · MiB · 약 18.0 → 268.0 MiB · OS가 잰 물리 메모리 사용량 증가 · 원본 KiB를 1024로 나눔(표시값은 소수 첫째 자리) · 점선은 부모 종료 32.710초
- 실측: Heap 로그는 25→275 MB, Worker RSS 표본은 약 18.0→268.0 MiB로 증가했습니다.
- 주의: 앱이 Heap을 계산하는 방식은 확인하지 못했습니다.
- 다음 단계: 메모리가 계속 늘어난 실행에서 누가 종료했는지 확인합니다.
- 설명해 보기: 두 메모리 지표의 뜻과 기록 주체를 구별하여 말해 봅니다.

**P (설명 패널)**

- **관측** 256 실행의 Heap 로그는 2.179초에 25 MB, 32.705초에 275 MB였습니다. Watch의 RSS는 0.215초에 18,424 KiB, 32.218초에 274,464 KiB였습니다. 512/30/false 실행에서는 메모리 정리 로그와 RSS 감소를 관찰했습니다.
- **해석** Heap은 실행 중 동적으로 할당하는 메모리 영역입니다. RSS(Resident Set Size)는 현재 물리 메모리에 올라온 양입니다. Heap 로그와 RSS의 측정 기준과 단위가 다릅니다. 누수가 계속되면 다른 프로그램이 사용할 수 있는 메모리가 줄어듭니다.
- **미확인** 앱 내부 자료구조와 할당·해제 구현, Heap의 계산 방식은 확인하지 못했습니다.
- **조치** 다음 페이지에서 앱이 먼저 종료한 증거와 커널의 보호 기능을 확인합니다.
- **시연 명령**
  - `cut -d, -f1,10 "$D/worker/proc.csv"`
  - `runlog "$D" | grep -E 'MemoryWorker|MemoryGuard'`
- 근거: [E-OOM-256](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L186-L293) · [E-MON-6](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/monitoring.md#L133-L138) · [E-FLUSH](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L208-L560)
- 발표자 노트: 두 축 단위와 기록 주체를 먼저 읽고 누수의 원인 구현은 추론임을 확인합니다.

## 6. 메모리 보호와 종료

- 이어받기: 누수가 계속되면 다른 프로그램이 사용할 수 있는 메모리가 줄어듭니다.
- 핵심 문장: MemoryGuard는 한도를 넘으면 앱이 로그를 남기고 스스로 종료하도록 하는 보호 기능입니다. Linux의 OOM Killer는 시스템 메모리가 부족할 때 프로세스를 골라 강제 종료하여 메모리를 확보합니다.
- 그림: 실측 · 앱 로그와 커널 기록을 나란히 두고 한도 128·200·256의 부모 생존 시간 점 그래프를 배치합니다.
  - 라벨: MemoryGuard Self-terminating process · 커널 oom_kill(커널이 메모리 부족으로 종료한 횟수) 0→0 · 래퍼 wrapper_sent=none · 〔해석〕 커널의 메모리 부족 처리 전에 앱이 먼저 종료 · 대상 부모 실행 생존 시간 / Wrapper run.txt / ms · 17,467 / 23,480 / 32,709 · 한도 증가 시 종료 지연
- 실측: 256 실행에서 MemoryGuard가 Worker 42496의 자체 종료 메시지를 남겼습니다. 커널 종료 횟수는 0→0이었습니다.
- 주의: run.txt의 signal은 부모 종료 상태이며 Worker의 종료 신호는 확인하지 못했습니다.
- 다음 단계: 메모리와 함께 운영체제가 나누어 주는 CPU 시간을 살펴봅니다.
- 설명해 보기: 앱의 자체 보호 종료와 커널의 메모리 부족 처리를 어떤 증거로 구별하는지 말해 봅니다.

**P (설명 패널)**

- **관측** 256 실행의 32.705초 로그에 275MB >= 256MB와 Self-terminating process 42496이 기록되었습니다. Worker 마지막 표본은 32.218초, 첫 부재는 33.217초입니다. 부모 종료는 32.710초, signal=KILL, wrapper_sent=none, oom_kill 0→0입니다. 커널 로그에 OOM 기록도 없었습니다.
- **해석** 앱의 메모리 보호 기능이 먼저 종료한 것으로 판단합니다. SIGTERM은 정리하고 끝내라는 요청이고, SIGKILL은 무시할 수 없는 강제 종료 신호입니다.
- **미확인** MemoryGuard의 정확한 측정 방식과 Worker의 종료 신호는 확인하지 못했습니다.
- **조치** 128·200·256에서 한도를 높이자 종료가 늦어졌습니다. 300·512는 같은 80/false에서 CPU 시나리오로 바뀌었고 256~300 사이는 시험하지 않았습니다. 한도 변경은 임시 조치입니다. 다 쓴 메모리를 해제하는 근본 해결은 제공 앱에서 검증하지 않았습니다.
- **시연 명령**
  - `grep oom_kill /proc/vmstat`
  - `grep -E '^(worker_pid|duration_ms|exit_kind|signal|wrapper_sent|stop_reason)=' "$D/run.txt"`
- 근거: [E-OOM-128](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L3-L90) · [E-OOM-200](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L91-L185) · [E-OOM-256](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L186-L293) · [E-KERN](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/wrapper-and-kernel-checks.txt#L13-L18) · [E-CPU-300](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L294-L386)
- 발표자 노트: 종료 신호 하나로 종료 주체를 추정하지 않습니다.

## 7. CPU 사용률

- 이어받기: 운영체제는 메모리뿐 아니라 실행할 시간도 배분합니다.
- 핵심 문장: 논리 CPU 하나는 한 순간에 스레드 하나만 실행합니다. 실행할 스레드가 논리 CPU보다 많으면 CPU를 오래 차지하는 작업 때문에 다른 작업이 차례를 기다리며 늦어질 수 있습니다.
- 그림: 개념도 · 논리 CPU 하나의 실행 시간 칸에 스레드가 줄을 서서 기다리는 흐름을 먼저 보여 줍니다. 시험 입력 예시로 CPU 사용률의 두 기준을 비교합니다.
  - 라벨: 논리 CPU 1개 · 실행 / 대기 · CPU를 오래 점유 → 다른 작업 대기 시간 증가 → 시스템 지연 · 프로세스 사용률 = CPU 사용 시간 / 경과 시간 · 시스템 사용률 = 전체 CPU 사용 시간 / 전체 CPU 시간 · 〔시험 입력〕 바쁜 스레드 하나 · 논리 CPU 6개 → 프로세스 기준 약 100%, 시스템 기준 약 17% · 제공 앱의 기록이 아님
- 시험 입력(합성): 바쁜 스레드 하나를 논리 CPU 6개 머신에서 실행한 자체 시험입니다. 프로세스 기준 약 100%, 시스템 기준 약 17%입니다. 제공 앱의 기록이 아닙니다.
- 주의: 같은 CPU 사용 시간도 측정 기준에 따라 다른 사용률로 표시됩니다.
- 다음 단계: 앱이 기록하는 내부 부하와 OS 사용률을 비교합니다.
- 설명해 보기: Worker 사용률과 시스템 전체 사용률의 기준을 설명해 봅니다.

**P (설명 패널)**

- **관측** 〔시험 입력(합성)〕 논리 CPU 6개 머신의 자체 시험에서 프로세스 기준 최대 100.61, 시스템 기준 최대 17.11을 관찰했습니다. 제공 앱 CPU 장애 실측과 구별합니다.
- **해석** CPU 사용률은 일정 시간 동안 CPU가 실행에 쓰인 시간의 비율입니다. 한 프로세스의 여러 스레드가 병렬 실행하면 사용률은 100%를 넘을 수 있습니다. 시스템 전체는 모든 논리 CPU 시간의 합을 기준으로 합니다. CPU를 오래 점유하면 실행할 다른 작업이 기다리는 시간이 늘어 시스템 응답이 늦어질 수 있습니다.
- **미확인** 실제 커널의 실행 순서는 우선순위 등에 따라 달라집니다.
- **조치** Watch는 /proc에서 읽은 CPU 시간 차이로 구간 사용률을 계산합니다. ps의 pcpu는 시작 이후 평균입니다. 측정 기준을 확인한 뒤 앱의 부하 로그와 비교합니다.
- **시연 명령**
  - `top -b -d 3 -n 8 -p "$P"`
- 근거: [E-MON-5](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/monitoring.md#L119-L132) · [E-SELFTEST M1.1](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.1-monitor-selftest.txt#L67-L68) · [E-SELFTEST M1.2](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-monitor-selftest.txt#L67-L68) · [E-CPU-100](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L113-L207)
- 발표자 노트: 분모 차이를 말로 확인한 뒤 실측으로 넘어갑니다.

## 8. CPU 장애와 보호 기능

- 이어받기: OS가 측정한 CPU 사용률의 기준을 알았습니다.
- 핵심 문장: Watchdog은 자원 사용이나 응답을 감시하고 이상이 생기면 보호 조치를 하는 기능입니다. 이번 실습에서는 앱의 내부 부하(Current Load)는 올랐지만 OS가 측정한 CPU 사용률은 오르지 않았습니다.
- 그림: 실측 · 한도 100 실행 하나의 앱 부하와 Worker CPU를 동일한 0~25초·0~100% 축에 표시합니다. 다음 그림은 한도 100과 30의 앱 부하를 0~150초 축에서 비교합니다.
  - 라벨: 실측 · 부모 시작 후 시간(초) · 세로축 % · 점은 기록된 표본 · 같은 한도 100 실행 · ● Current Load(Agent 로그) · ○ Worker CPU(Watch · /proc, 논리 CPU 1개=100) · 50.61%에서 위반 후 종료 · Worker CPU 최대 4.01% · 한도 변경 전후의 앱 Current Load(Agent 로그) · ● 한도 100 · ■ 한도 30 · 한도 100: 부모 24.046초 종료(점선) · 한도 30: 30%에 도달하면 다시 낮아졌으며 150초 제한까지 진행 · 〔해석〕 80과 100에서 모두 50% 근처에서 위반했으므로 위반 기준은 설정한 한도와 따로 있는 것으로 보입니다. · 공식 요구 ‘CPU 급상승을 관제 도구로 확인’ — 급상승을 관측하지 못해 PARTIAL
- 실측: 한도 100 실행의 앱 부하는 50.61%에서 위반했고 Worker CPU 사용률의 최대값은 4.01%였습니다. 한도 30은 30%에 도달하면 다시 낮아졌으며 150초 제한까지 진행했습니다.
- 주의: 앱 로그에는 Watchdog이라는 이름이 없습니다.
- 다음 단계: 실행이 끝나지 않아도 작업이 멈추는 경우를 살펴봅니다.
- 설명해 보기: 앱 부하와 OS가 잰 값의 차이 및 한도 변경 전후를 설명해 봅니다.

**P (설명 패널)**

- **관측** 100 실행의 앱 Load는 23.941초에 50.61%, 24.043초에 CPU Threshold Violated!를 기록했습니다. 부모는 24.046초에 종료했습니다(signal=TERM, wrapper_sent=none). 위반 실행 6회의 OS CPU 표본은 Worker 기준 최대 4~5, 시스템 기준 최대 1.17%였습니다. 처음 CPU 표본은 사용률을 계산할 수 없었습니다.
- **해석** 80과 100에서 모두 50% 근처에서 위반했으므로 위반 기준은 설정 한도와 따로 있는 것으로 보입니다. 로그 직후 종료한 상황은 앱의 감시 기능이 작동한 것으로 해석합니다.
- **미확인** Current Load의 계산 방식과 정확한 종료 주체는 확인하지 못했습니다. OS CPU 급상승을 관측하지 못했고 앱 로그에 Watchdog이라는 이름도 없어 해당 공식 요구는 PARTIAL입니다.
- **조치** 30·10으로 한도를 낮춘 실행은 150초 제한까지 끝나지 않았습니다. 한도 변경은 임시 조치이며 그 이후 동작은 확인하지 못했습니다.
- **시연 명령**
  - `runlog "$D" | grep CpuWorker`
  - `awk -F, 'NR>1 && $7+0>p {p=$7+0} NR>1 && $8+0>s {s=$8+0} END {print "proc_cpu_pct max=" p+0, "sys_cpu_pct max=" s+0}' "$D/worker/proc.csv"`
- 근거: [E-CPU-100](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L113-L207) · [E-CPU-LOW](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L208-L930) · [E-CPU-ALL](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/reports/issue-2-cpu-threshold.md#L12-L72) · [E-INDEX](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/mission/evidence.md#L7-L20)
- 발표자 노트: 50.61과 4.01을 읽고 서로 다른 측정임을 설명합니다. 150초 뒤 정상 지속 여부는 모릅니다.

## 9. 스레드와 공유 자원

- 이어받기: 실행이 살아 있어도 내부 작업이 진행되지 않을 수 있습니다.
- 핵심 문장: 스레드는 한 프로세스 안의 실행 단위이며 메모리를 공유합니다. Lock은 공유 자원에 한 작업씩 접근하게 해 경쟁 상태를 막습니다.
- 그림: 개념도 · 하나의 프로세스 안 작업 스레드 2개와 공유 메모리, Lock 획득→사용→해제 순서.
  - 라벨: 프로세스 · 스레드 A / B · 공유 메모리 · 경쟁 상태 · Lock(한 작업씩 접근) · 획득 → 사용 → 해제
- 실측: 교착 실험에서 Worker에는 주 스레드와 작업 스레드 2개가 관측되었습니다.
- 주의: Lock을 기다리는 상태 자체는 정상일 수도 있습니다.
- 다음 단계: 두 자원을 서로 다른 순서로 잡으면 어떻게 되는지 확인합니다.
- 설명해 보기: 공유 메모리를 안전하게 쓰기 위해 Lock이 필요한 이유를 말해 봅니다.

**P (설명 패널)**

- **관측** 교착 실험에서 Worker에는 주 스레드와 작업 스레드 2개가 관찰되었습니다.
- **해석** 같은 프로세스의 스레드는 코드·데이터·Heap을 공유하고 실행 위치와 스택(함수 호출 기록), 상태를 각각 가집니다. 같은 자원에 접근하는 순서에 따라 결과가 달라지는 현상을 경쟁 상태라고 합니다. Lock은 공유 자원 접근을 조절하고 Mutex는 상호 배제에 쓰는 락입니다.
- **미확인** 실제 앱 내부의 락 구현은 확인하지 못했습니다.
- **조치** ps -L, top -H로 스레드별 상태를 확인하고 세부 용어는 용어사전에서 확장합니다.
- **시연 명령**
  - `ps -L -o pid,tid,stat,pcpu -p "$P"`
- 근거: [E-MON-5](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/monitoring.md#L119-L132) · [E-DL1](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/deadlock.txt#L1-L170)
- 발표자 노트: 경쟁 상태의 개념도를 읽고 획득·해제 순서를 직접 말하게 합니다.

## 10. 교착상태의 발생

- 이어받기: Lock으로 공유 자원을 보호하는 방법을 보았습니다.
- 핵심 문장: 교착상태는 각 작업이 다른 작업이 가진 자원을 기다려 진행할 수 없는 상태입니다. 서로의 자원을 기다리는 순환 대기가 형성되면 작업이 멈출 수 있습니다.
- 그림: 실측 로그 순서와 해석 도식 · 두 작업 스레드와 자원 A·B, 보유는 실선, 대기는 점선 화살표.
  - 라벨: 1번: Shared_Memory_A 보유 → Socket_Pool_B 대기 · 2번: Socket_Pool_B 보유 → Shared_Memory_A 대기 · 순환 대기 (해석)
- 실측: 7.180·7.181초에 LOCK ACQUIRED, 9.191·9.192초에 WAITING/BLOCKED 로그가 남았습니다.
- 주의: 로그에서 락 관계를 추론했으며 스택 추적은 확보하지 못했습니다.
- 다음 단계: 로그가 멈춘 뒤 실제 상태가 어떤지 여러 기록으로 확인합니다.
- 설명해 보기: 두 작업의 점유와 대기를 화살표 없이 말로 재구성해 봅니다.

**P (설명 패널)**

- **관측** 두 작업 스레드는 각각 자원을 하나씩 획득한 뒤 상대가 보유한 자원을 기다린다는 로그를 남겼습니다.
- **해석** 교착의 네 조건은 상호 배제, 점유 대기, 비선점, 순환 대기입니다. 식사하는 철학자들 문제에서는 모두 왼쪽 포크를 먼저 쥐면 서로 오른쪽을 기다리는 상황이 생깁니다.
- **미확인** 앱의 실제 내부 락 구조와 스택은 확인하지 못했습니다.
- **조치** 다음 페이지에서 로그뿐 아니라 PID와 작업 스레드 대기 지점도 확인합니다.
- **시연 명령**
  - `runlog "$D" | grep -E 'LOCK ACQUIRED|WAITING'`
- 근거: [E-DL1](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/deadlock.txt#L59-L68) · [E-DL2](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/deadlock.txt#L171-L310) · [E-README-DL](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/README.md#L431-L497)
- 발표자 노트: 로그의 관측과 순환 대기 해석을 분리하여 읽습니다.

## 11. 교착상태 진단과 회피

- 이어받기: 순환 대기처럼 보이는 로그를 얻었습니다.
- 핵심 문장: PID가 살아 있어도 작업 로그가 멈추고 CPU와 RSS가 거의 변하지 않을 수 있습니다. 두 작업 스레드의 대기 지점과 락 로그까지 함께 보면 교착상태를 추론할 수 있습니다.
- 그림: 실측 · true 실행의 앱 로그 발생 점과 Worker 생존 표본을 동일 시간축에 놓고, false 실행의 진행 로그 및 작업 스레드 대기 지점을 비교합니다.
  - 라벨: 앱 로그 발생 (Agent / 시각 초) · Worker 생존 (Watch / 시각 초) · 작업 스레드 futex_wait · CPU 0 / RSS 정체 · true: 로그 정지 / false: 진행 · 임시 회피
- 실측: true 실행에서는 마지막 로그가 9.192초에 남았고 Worker는 89.220초까지 관찰되었습니다. false 실행에서도 Worker에는 스레드 3개가 있었습니다.
- 주의: 주 스레드의 futex_wait와 CPU 0만으로 교착을 판단할 수 없습니다.
- 다음 단계: 세 장애의 관찰 결과와 대응을 한 흐름으로 정리합니다.
- 설명해 보기: 교착을 추론한 증거와 설정 변경의 한계를 말해 봅니다.

**P (설명 패널)**

- **관측** true 실행의 작업 TID 48601·48602는 각각 futex_wait 81표본, Worker CPU 표본은 0, RSS는 대체로 18,560 KiB였습니다. 90.026초에 시간 제한으로 Wrapper가 TERM을 보냈습니다. false(512/30) 실행의 작업 스레드들은 주로 do_select에서 대기했고 로그가 진행되었습니다.
- **해석** futex_wait는 동기화와 관련된 커널의 대기 지점입니다. 락 로그의 순서·작업 스레드의 대기 지점·로그 정지를 함께 읽어 순환 대기를 추론합니다. 주 스레드의 futex_wait는 정상 실행에도 147표본 있으므로 근거에서 제외합니다.
- **미확인** 스택 추적을 확보하지 못해 정확한 내부 락 구현은 확인하지 못했습니다.
- **조치** MULTI_THREAD_ENABLE=false는 교착 시나리오를 피하는 임시 조치이며 세 스레드가 존재합니다. 락 획득 순서 통일·시간 제한과 해제는 근본 해결 제안으로 제공 앱에서 시험하지 않았습니다.
- **시연 명령**
  - `top -H -b -n 1 -p "$P" | tail -n 4`
  - `for t in /proc/"$P"/task/*; do printf '%s ' "${t##*/}"; sudo cat "$t/wchan"; echo; done`
- 근거: [E-DL1](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/deadlock.txt#L1-L170) · [E-DL2](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/deadlock.txt#L171-L310) · [E-DL-NORMAL](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L550-L560) · [E-DL-NORMAL](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L925-L930)
- 발표자 노트: 주 스레드를 제외한 작업 스레드의 기록을 비교합니다. 스택 추적은 미확보입니다.

## 12. 세 가지 장애 종합 정리

- 이어받기: 세 장애의 서로 다른 증거를 확보했습니다.
- 핵심 문장: 자원 사용과 작업 진행 기록을 함께 읽으면 메모리 누수, CPU 장애, 교착상태를 구별할 수 있습니다. 증거를 남기고 조치 전후를 확인하여 근본 해결 방향을 제시합니다.
- 그림: 실측 · 부모 시작 후 0~90초의 동일 시간 눈금으로 세 장애를 비교합니다. 메모리는 RSS 증가 후 종료, CPU는 앱 부하 상승 후 종료, 교착은 로그 정지 후에도 Worker가 관찰됩니다. 아래에 대응 절차를 표시합니다.
  - 라벨: 실측 · 부모 시작 후 0~90초 · 세로축은 각 측정 단위 · 점은 실제 기록 · 메모리 누수 · Worker RSS · Watch · MiB · 오르다 끊김 · 약 18.0 → 268.0 MiB · 부모 종료 32.710초 · MemoryGuard · 원본 KiB를 1024로 나눔 · CPU 장애 · ● 앱 Load · Agent · % · ○ Worker CPU · Watch · % · 앱 부하만 상승 · 부모 종료 24.046초 · OS가 잰 CPU는 오르지 않음 · 교착상태 · ● 로그 · Agent · 초 · ■ Worker 생존 · Watch · 초 · 로그 멈춤 · PID 유지 · 로그 9.192초 · PID 89.220초까지 관측 · 래퍼 시간 제한 종료 90.026초 · 관찰 대상 확인 → 증거 확보 → 장애 구별 → 임시 조치 → 전후 확인 → 근본 해결
- 실측: 메모리 실험의 부모는 32.710초, CPU 실험의 부모는 24.046초에 종료했습니다. 교착 실험은 90.026초에 시간 제한으로 종료했습니다.
- 주의: 환경변수 변경은 임시 조치이며 근본 해결은 제공 앱에서 시험하지 않았습니다.
- 다음 단계: 기술 리포트로 설명을 정리하고 선택 학습에서 실행 순서를 살펴봅니다.
- 설명해 보기: 세 장애의 구별 기준부터 근본 해결 제안까지 자기 말로 설명해 봅니다.

**P (설명 패널)**

- **관측** 메모리는 RSS 증가와 MemoryGuard 로그, 커널 oom_kill 변화 없음이 증거입니다. CPU는 앱 Load 위반과 OS CPU 급상승 미관측이 증거입니다. 교착은 로그 정지·작업 스레드 대기·PID 유지가 증거입니다.
- **해석** 세 장애는 각각 메모리 누수, 앱의 부하 위반, 순환 대기로 해석합니다. 육하원칙은 리포트 전체를 점검하는 기준입니다. 문장마다 관측 사실, 추론, 미확인을 근거와 함께 구분합니다.
- **미확인** OS CPU 급상승을 관측하지 못했으며 교착의 스택 추적도 확보하지 못했습니다. 공식 동료평가 문항도 확인하지 못했습니다.
- **조치** 리포트의 네 절(Description, Evidence & Logs, Root Cause Analysis, Workaround & Verification)에 실행 조건·재현 경로·전후 비교를 기록합니다. 누가·언제·어디서·무엇을·어떻게·왜를 점검해 동료가 재현할 수 있도록 작성합니다. 리포트 3건은 작성 후 검토 대기 중이며 Issue 등록·제출·평가는 진행하지 않았습니다. 근본 해결은 메모리 해제, 작업량 조절, 락 순서 통일을 제안합니다.
- **시연 명령**
  - `grep -n '^## ' docs/reports/issue-*.md`
- 근거: [E-README-CMP](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/README.md#L498-L512) · [E-OOM-256](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L186-L293) · [E-CPU-100](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L113-L207) · [E-DL1](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/deadlock.txt#L1-L170) · [E-INDEX](https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/mission/evidence.md#L7-L20)
- 발표자 노트: 대면 강의 이후 스토리로 흐름을 복습하고, 용어사전으로 확장하며 시연 안내서로 실행합니다. 보너스 SQ-1~3은 선택 학습입니다.
