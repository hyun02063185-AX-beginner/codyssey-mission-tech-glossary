import type { MainScreenId } from "./navigation";

export type MainCopy = {
  title: string; lead: string; continuation: string; actual: string; actualLabel: string;
  caution: string; next: string; explain: string;
  detail: Record<"관측" | "해석" | "미확인" | "조치", string>;
  commands: readonly string[]; refs: readonly (readonly [string, string])[]; notes: string;
  terms: readonly string[]; steps: readonly number[];
};

export const mainCopy: Record<MainScreenId, MainCopy> = {
  "1": {
    "title": "시스템 장애 분석",
    "lead": "운영체제 Linux는 프로그램에 CPU 시간과 메모리를 나누어 줍니다. B4-1의 1분 간격 점검 사이에도 장애가 끝날 수 있어 B4-2에서는 더 촘촘하게 관찰합니다.",
    "continuation": "B4-1에서는 서버의 동작 상태를 주기적으로 점검했습니다.",
    "actual": "누수 실험 세 건은 약 17~33초 만에 끝났습니다.",
    "actualLabel": "실측",
    "caution": "재부팅 전에 가능한 증거를 확보합니다.",
    "next": "연속 기록을 남기는 실습 환경과 프로그램을 살펴봅니다.",
    "explain": "B4-1의 점검만으로 짧은 장애를 놓칠 수 있는 이유를 말해 봅니다.",
    "detail": {
      "관측": "실제 누수 실험은 17,467·23,480·32,709ms에 끝났습니다.",
      "해석": "Linux는 자원을 관리하는 운영체제입니다. B4-1의 monitor.sh health는 서버 상태를 한 시점에 판정하고 cron으로 매분 기록할 수 있습니다. 1분 간격 점검 사이에 장애가 시작되고 끝날 수 있습니다.",
      "미확인": "짧은 장애의 원인은 주기 점검 결과만으로 확인하기 어렵습니다.",
      "조치": "세 장애의 원인과 전후 비교를 리포트로 남깁니다."
    },
    "commands": [],
    "refs": [
      [
        "E-README-WHY",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/README.md#L17-L26"
      ],
      [
        "E-README-B41",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/README.md#L27-L50"
      ],
      [
        "E-OOM-128/200/256",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L3-L293"
      ]
    ],
    "notes": "대면 강의에서 1분 점검 사이에 짧은 장애를 놓칠 수 있는 이유를 연결합니다.",
    "terms": [
      "memory-leak",
      "cpu-spike",
      "deadlock",
      "observability",
      "process-id"
    ],
    "steps": [
      0
    ]
  },
  "2": {
    "title": "실습 환경과 프로그램",
    "lead": "Agent는 제공된 실습 프로그램입니다. 직접 개발한 Wrapper는 실행과 종료를 관리하고 Watch는 Linux 커널이 공개하는 /proc 정보를 읽습니다.",
    "continuation": "시간에 따른 변화를 기록하려면 실행 주체와 관찰 주체가 필요합니다.",
    "actual": "보존된 14회 실행에서 앱의 여섯 단계 부팅 점검을 통과했습니다.",
    "actualLabel": "실측",
    "caution": "앱 로그는 Agent가 스스로 쓴 값이고, 관제 데이터는 Watch가 운영체제에서 읽은 값입니다.",
    "next": "환경변수로 세 장애의 실험 조건을 정합니다.",
    "explain": "세 종류의 기록을 각각 누가 왜 남기는지 설명해 봅니다.",
    "detail": {
      "관측": "macOS OrbStack의 Ubuntu 24.04 Linux 게스트에서 일반 사용자 agent-runner로 실행했습니다. 관제 도구 자체 시험 145/145(조건부 5개 제외)는 합성 시험입니다.",
      "해석": "Agent(agent-leak-app)는 교육용 장애 재현 프로그램입니다. Wrapper(run-agent.sh·supervise.py)는 앱 실행, Watch 연결, 시간 제한, run.txt 기록을 담당합니다. Watch(monitor.sh watch)는 B4-1의 health에 추가했으며 /proc을 1초마다 읽어 CSV를 기록합니다.",
      "미확인": "제공 앱의 내부 구현은 확인하지 않았습니다. 디컴파일은 금지입니다.",
      "조치": "사전 점검에서 일반 사용자·키 파일·포트·로그 조건을 확인합니다. 포트 노출 확인과 실행 승인은 동료평가 안내서의 실습 절차를 따릅니다."
    },
    "commands": [
      "check-env.sh",
      "run-agent.sh",
      "monitor.sh watch"
    ],
    "refs": [
      [
        "E-README-ARCH",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/README.md#L69-L122"
      ],
      [
        "E-SELFTEST",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/mission/evidence.md#L25-L28"
      ],
      [
        "E-BOOT",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/first-run.txt#L50-L82"
      ],
      [
        "E-GUIDE-0",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/hands-on-guide.md#L10-L80"
      ]
    ],
    "notes": "제공 프로그램과 직접 개발 도구를 화살표 순서대로 짚습니다. 세 기록의 주체를 구별합니다.",
    "terms": [
      "observability",
      "ps",
      "top"
    ],
    "steps": [
      0,
      1,
      2
    ]
  },
  "3": {
    "title": "환경변수를 이용한 장애 재현",
    "lead": "환경변수는 프로그램이 실행될 때 읽는 설정값입니다. 장애별 전후 비교에서는 한 번에 환경변수 하나만 바꿉니다.",
    "continuation": "준비된 프로그램에 실행 조건을 전달합니다.",
    "actual": "세 장애의 기준 조건은 256 / 80 / false, 512 / 100 / false, 512 / 30 / true입니다. 각 전후 비교에서는 표시한 값 하나만 바꿨습니다.",
    "actualLabel": "실측",
    "caution": "MEMORY_LIMIT 256~300 사이는 시험하지 않았습니다.",
    "next": "실행 후 실제로 일을 하는 대상을 찾아 관찰합니다.",
    "explain": "각 장애를 선택한 실험 조건을 동료에게 설명해 봅니다.",
    "detail": {
      "관측": "128·200·256(80/false)은 누수 시나리오, 300·512(80/false)는 CPU 시나리오로 진행했습니다.",
      "해석": "MEMORY_LIMIT을 바꾸면 앱의 시나리오도 달라질 수 있습니다. 따라서 같은 장애 안에서 한 변수씩 비교합니다.",
      "미확인": "256~300 사이의 시나리오 선택 기준과 MULTI_THREAD_ENABLE의 내부 동작 방식은 확인하지 못했습니다.",
      "조치": "공식 실행 조건은 환경변수 8개(AGENT_* 다섯, 나머지 세 개), 일반 사용자, 키, 비어 있는 TCP 15034, 쓰기 가능한 로그 디렉터리입니다. MEMORY_LIMIT 허용 범위는 50~512, CPU_MAX_OCCUPY는 10~100입니다. 실행 조건과 명령은 시연 STEP 0~5를 참조합니다. 앱의 부팅 점검 결과와 네트워크 안전 확인을 구분합니다."
    },
    "commands": [],
    "refs": [
      [
        "E-BOOT",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/first-run.txt#L50-L82"
      ],
      [
        "E-RUNS",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/mission/RESUME.md#L80-L97"
      ],
      [
        "E-BANNER",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/hands-on-guide.md#L177-L178"
      ],
      [
        "E-GUIDE-0",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/hands-on-guide.md#L10-L80"
      ]
    ],
    "notes": "시험한 조합만 읽습니다. 나머지 조합의 분기 기준을 추정하지 않습니다.",
    "terms": [
      "environment-variable",
      "process",
      "docker"
    ],
    "steps": [
      0,
      1,
      2
    ]
  },
  "4": {
    "title": "프로세스와 관찰 대상",
    "lead": "프로세스는 실행 중인 프로그램이며 Linux는 PID라는 번호로 구별합니다. Agent의 부모가 만든 자식 프로세스(Worker)가 실제 작업을 하므로 그 대상을 관찰합니다.",
    "continuation": "실험 조건을 정했으니 실행 중인 대상을 식별합니다.",
    "actual": "부모만 관찰한 첫 누수 실행에서는 메모리 증가가 보이지 않았습니다. 같은 조건으로 다시 실행해 Worker 메모리 증가를 확인했습니다.",
    "actualLabel": "실측",
    "caution": "첫 실행 표본 원본은 삭제되어 수행 기록의 요약만 남았습니다.",
    "next": "Worker가 사용하는 메모리가 왜 계속 증가하는지 살펴봅니다.",
    "explain": "부모 PID만 관찰하면 장애를 놓칠 수 있는 이유를 말해 봅니다.",
    "detail": {
      "관측": "첫 실행 부모 메모리는 2,200 KiB, 래퍼의 ru_maxrss는 299,884 KiB였습니다. 첫 실행은 32.8초, 재실행은 32,709ms입니다. 재실행 Worker 표본은 18,424→274,464 KiB였습니다. 15회 중 14회 기록을 보존했습니다.",
      "해석": "운영체제는 각 프로세스에 자원을 배분합니다. ru_maxrss에는 부모가 거둔 자식의 최대값이 반영될 수 있습니다. 실제 작업 대상인 Worker를 관찰해야 증가를 볼 수 있었습니다.",
      "미확인": "첫 실행 표본 원본은 삭제되어 연속 값은 확인할 수 없습니다.",
      "조치": "PID·PPID로 부모와 Worker의 관계를 확인하고 /proc/PID에서 해당 프로세스 정보를 읽습니다."
    },
    "commands": [
      "ps -o pid,ppid,user,ni,nlwp,rss,stat,args -p \"$PP,$P\"",
      "pstree -aps \"$P\""
    ],
    "refs": [
      [
        "E-FIRST",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/mission/RESUME.md#L84-L114"
      ],
      [
        "E-README-ARCH",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/README.md#L99-L111"
      ],
      [
        "E-OOM-256",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L186-L293"
      ],
      [
        "E-MON-6",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/monitoring.md#L133-L138"
      ]
    ],
    "notes": "첫 실행의 고정 요약값을 연속 실측 그래프로 그리지 않습니다.",
    "terms": [
      "process",
      "process-id",
      "cpu-usage",
      "memory-usage",
      "kernel",
      "ps"
    ],
    "steps": [
      1,
      2
    ]
  },
  "5": {
    "title": "메모리 누수",
    "lead": "프로그램이 필요할 때 메모리를 할당하고 사용이 끝나면 해제합니다. 해제하지 않은 메모리가 계속 쌓이는 현상을 메모리 누수라고 합니다.",
    "continuation": "Worker에서 메모리 사용량이 계속 증가하는 것을 확인했습니다.",
    "actual": "Heap 로그는 25→275 MB, Worker RSS 표본은 약 18.0→268.0 MiB로 증가했습니다.",
    "actualLabel": "실측",
    "caution": "앱이 Heap을 계산하는 방식은 확인하지 못했습니다.",
    "next": "메모리가 계속 늘어난 실행에서 누가 종료했는지 확인합니다.",
    "explain": "두 메모리 지표의 뜻과 기록 주체를 구별하여 말해 봅니다.",
    "detail": {
      "관측": "256 실행의 Heap 로그는 2.179초에 25 MB, 32.705초에 275 MB였습니다. Watch의 RSS는 0.215초에 18,424 KiB, 32.218초에 274,464 KiB였습니다. 512/30/false 실행에서는 메모리 정리 로그와 RSS 감소를 관찰했습니다.",
      "해석": "Heap은 실행 중 동적으로 할당하는 메모리 영역입니다. RSS(Resident Set Size)는 현재 물리 메모리에 올라온 양입니다. Heap 로그와 RSS의 측정 기준과 단위가 다릅니다. 누수가 계속되면 다른 프로그램이 사용할 수 있는 메모리가 줄어듭니다.",
      "미확인": "앱 내부 자료구조와 할당·해제 구현, Heap의 계산 방식은 확인하지 못했습니다.",
      "조치": "다음 페이지에서 앱이 먼저 종료한 증거와 커널의 보호 기능을 확인합니다."
    },
    "commands": [
      "cut -d, -f1,10 \"$D/worker/proc.csv\"",
      "runlog \"$D\" | grep -E 'MemoryWorker|MemoryGuard'"
    ],
    "refs": [
      [
        "E-OOM-256",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L186-L293"
      ],
      [
        "E-MON-6",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/monitoring.md#L133-L138"
      ],
      [
        "E-FLUSH",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L208-L560"
      ]
    ],
    "notes": "두 축 단위와 기록 주체를 먼저 읽고 누수의 원인 구현은 추론임을 확인합니다.",
    "terms": [
      "memory-leak",
      "out-of-memory",
      "heap-memory",
      "resource-exhaustion",
      "memory-usage"
    ],
    "steps": [
      3
    ]
  },
  "6": {
    "title": "메모리 보호와 종료",
    "lead": "MemoryGuard는 한도를 넘으면 앱이 로그를 남기고 스스로 종료하도록 하는 보호 기능입니다. Linux의 OOM Killer는 시스템 메모리가 부족할 때 프로세스를 골라 강제 종료하여 메모리를 확보합니다.",
    "continuation": "누수가 계속되면 다른 프로그램이 사용할 수 있는 메모리가 줄어듭니다.",
    "actual": "256 실행에서 MemoryGuard가 Worker 42496의 자체 종료 메시지를 남겼습니다. 커널 종료 횟수는 0→0이었습니다.",
    "actualLabel": "실측",
    "caution": "run.txt의 signal은 부모 종료 상태이며 Worker의 종료 신호는 확인하지 못했습니다.",
    "next": "메모리와 함께 운영체제가 나누어 주는 CPU 시간을 살펴봅니다.",
    "explain": "앱의 자체 보호 종료와 커널의 메모리 부족 처리를 어떤 증거로 구별하는지 말해 봅니다.",
    "detail": {
      "관측": "256 실행의 32.705초 로그에 275MB >= 256MB와 Self-terminating process 42496이 기록되었습니다. Worker 마지막 표본은 32.218초, 첫 부재는 33.217초입니다. 부모 종료는 32.710초, signal=KILL, wrapper_sent=none, oom_kill 0→0입니다. 커널 로그에 OOM 기록도 없었습니다.",
      "해석": "앱의 메모리 보호 기능이 먼저 종료한 것으로 판단합니다. SIGTERM은 정리하고 끝내라는 요청이고, SIGKILL은 무시할 수 없는 강제 종료 신호입니다.",
      "미확인": "MemoryGuard의 정확한 측정 방식과 Worker의 종료 신호는 확인하지 못했습니다.",
      "조치": "128·200·256에서 한도를 높이자 종료가 늦어졌습니다. 300·512는 같은 80/false에서 CPU 시나리오로 바뀌었고 256~300 사이는 시험하지 않았습니다. 한도 변경은 임시 조치입니다. 다 쓴 메모리를 해제하는 근본 해결은 제공 앱에서 검증하지 않았습니다."
    },
    "commands": [
      "grep oom_kill /proc/vmstat",
      "grep -E '^(worker_pid|duration_ms|exit_kind|signal|wrapper_sent|stop_reason)=' \"$D/run.txt\""
    ],
    "refs": [
      [
        "E-OOM-128",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L3-L90"
      ],
      [
        "E-OOM-200",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L91-L185"
      ],
      [
        "E-OOM-256",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L186-L293"
      ],
      [
        "E-KERN",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/wrapper-and-kernel-checks.txt#L13-L18"
      ],
      [
        "E-CPU-300",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L294-L386"
      ]
    ],
    "notes": "종료 신호 하나로 종료 주체를 추정하지 않습니다.",
    "terms": [
      "out-of-memory",
      "kernel",
      "memory-leak",
      "workaround",
      "before-after-experiment",
      "root-cause-analysis"
    ],
    "steps": [
      3
    ]
  },
  "7": {
    "title": "CPU 사용률",
    "lead": "논리 CPU 하나는 한 순간에 스레드 하나만 실행합니다. 실행할 스레드가 논리 CPU보다 많으면 CPU를 오래 차지하는 작업 때문에 다른 작업이 차례를 기다리며 늦어질 수 있습니다.",
    "continuation": "운영체제는 메모리뿐 아니라 실행할 시간도 배분합니다.",
    "actual": "바쁜 스레드 하나를 논리 CPU 6개 머신에서 실행한 자체 시험입니다. 프로세스 기준 약 100%, 시스템 기준 약 17%입니다. 제공 앱의 기록이 아닙니다.",
    "actualLabel": "시험 입력(합성)",
    "caution": "같은 CPU 사용 시간도 측정 기준에 따라 다른 사용률로 표시됩니다.",
    "next": "앱이 기록하는 내부 부하와 OS 사용률을 비교합니다.",
    "explain": "Worker 사용률과 시스템 전체 사용률의 기준을 설명해 봅니다.",
    "detail": {
      "관측": "〔시험 입력(합성)〕 논리 CPU 6개 머신의 자체 시험에서 프로세스 기준 최대 100.61, 시스템 기준 최대 17.11을 관찰했습니다. 제공 앱 CPU 장애 실측과 구별합니다.",
      "해석": "CPU 사용률은 일정 시간 동안 CPU가 실행에 쓰인 시간의 비율입니다. 한 프로세스의 여러 스레드가 병렬 실행하면 사용률은 100%를 넘을 수 있습니다. 시스템 전체는 모든 논리 CPU 시간의 합을 기준으로 합니다. CPU를 오래 점유하면 실행할 다른 작업이 기다리는 시간이 늘어 시스템 응답이 늦어질 수 있습니다.",
      "미확인": "실제 커널의 실행 순서는 우선순위 등에 따라 달라집니다.",
      "조치": "Watch는 /proc에서 읽은 CPU 시간 차이로 구간 사용률을 계산합니다. ps의 pcpu는 시작 이후 평균입니다. 측정 기준을 확인한 뒤 앱의 부하 로그와 비교합니다."
    },
    "commands": [
      "top -b -d 3 -n 8 -p \"$P\""
    ],
    "refs": [
      [
        "E-MON-5",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/monitoring.md#L119-L132"
      ],
      [
        "E-SELFTEST M1.1",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.1-monitor-selftest.txt#L67-L68"
      ],
      [
        "E-SELFTEST M1.2",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-monitor-selftest.txt#L67-L68"
      ],
      [
        "E-CPU-100",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L113-L207"
      ]
    ],
    "notes": "분모 차이를 말로 확인한 뒤 실측으로 넘어갑니다.",
    "terms": [
      "cpu-usage",
      "scheduler",
      "thread",
      "cpu-spike"
    ],
    "steps": [
      4
    ]
  },
  "8": {
    "title": "CPU 장애와 보호 기능",
    "lead": "Watchdog은 자원 사용이나 응답을 감시하고 이상이 생기면 보호 조치를 하는 기능입니다. 이번 실습에서는 앱의 내부 부하(Current Load)는 올랐지만 OS가 측정한 CPU 사용률은 오르지 않았습니다.",
    "continuation": "OS가 측정한 CPU 사용률의 기준을 알았습니다.",
    "actual": "한도 100 실행의 앱 부하는 50.61%에서 위반했고 Worker CPU 사용률의 최대값은 4.01%였습니다. 한도 30은 30%에 도달하면 다시 낮아졌으며 150초 제한까지 진행했습니다.",
    "actualLabel": "실측",
    "caution": "앱 로그에는 Watchdog이라는 이름이 없습니다.",
    "next": "실행이 끝나지 않아도 작업이 멈추는 경우를 살펴봅니다.",
    "explain": "앱 부하와 OS가 잰 값의 차이 및 한도 변경 전후를 설명해 봅니다.",
    "detail": {
      "관측": "100 실행의 앱 Load는 23.941초에 50.61%, 24.043초에 CPU Threshold Violated!를 기록했습니다. 부모는 24.046초에 종료했습니다(signal=TERM, wrapper_sent=none). 위반 실행 6회의 OS CPU 표본은 Worker 기준 최대 4~5, 시스템 기준 최대 1.17%였습니다. 처음 CPU 표본은 사용률을 계산할 수 없었습니다.",
      "해석": "80과 100에서 모두 50% 근처에서 위반했으므로 위반 기준은 설정 한도와 따로 있는 것으로 보입니다. 로그 직후 종료한 상황은 앱의 감시 기능이 작동한 것으로 해석합니다.",
      "미확인": "Current Load의 계산 방식과 정확한 종료 주체는 확인하지 못했습니다. OS CPU 급상승을 관측하지 못했고 앱 로그에 Watchdog이라는 이름도 없어 해당 공식 요구는 PARTIAL입니다.",
      "조치": "30·10으로 한도를 낮춘 실행은 150초 제한까지 끝나지 않았습니다. 한도 변경은 임시 조치이며 그 이후 동작은 확인하지 못했습니다."
    },
    "commands": [
      "runlog \"$D\" | grep CpuWorker",
      "awk -F, 'NR>1 && $7+0>p {p=$7+0} NR>1 && $8+0>s {s=$8+0} END {print \"proc_cpu_pct max=\" p+0, \"sys_cpu_pct max=\" s+0}' \"$D/worker/proc.csv\""
    ],
    "refs": [
      [
        "E-CPU-100",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L113-L207"
      ],
      [
        "E-CPU-LOW",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L208-L930"
      ],
      [
        "E-CPU-ALL",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/reports/issue-2-cpu-threshold.md#L12-L72"
      ],
      [
        "E-INDEX",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/mission/evidence.md#L7-L20"
      ]
    ],
    "notes": "50.61과 4.01을 읽고 서로 다른 측정임을 설명합니다. 150초 뒤 정상 지속 여부는 모릅니다.",
    "terms": [
      "cpu-spike",
      "cpu-usage",
      "watchdog",
      "top",
      "top-h",
      "ps-l",
      "verification",
      "before-after-experiment",
      "workaround"
    ],
    "steps": [
      4
    ]
  },
  "9": {
    "title": "스레드와 공유 자원",
    "lead": "스레드는 한 프로세스 안의 실행 단위이며 메모리를 공유합니다. Lock은 공유 자원에 한 작업씩 접근하게 해 경쟁 상태를 막습니다.",
    "continuation": "실행이 살아 있어도 내부 작업이 진행되지 않을 수 있습니다.",
    "actual": "교착 실험에서 Worker에는 주 스레드와 작업 스레드 2개가 관측되었습니다.",
    "actualLabel": "실측",
    "caution": "Lock을 기다리는 상태 자체는 정상일 수도 있습니다.",
    "next": "두 자원을 서로 다른 순서로 잡으면 어떻게 되는지 확인합니다.",
    "explain": "공유 메모리를 안전하게 쓰기 위해 Lock이 필요한 이유를 말해 봅니다.",
    "detail": {
      "관측": "교착 실험에서 Worker에는 주 스레드와 작업 스레드 2개가 관찰되었습니다.",
      "해석": "같은 프로세스의 스레드는 코드·데이터·Heap을 공유하고 실행 위치와 스택(함수 호출 기록), 상태를 각각 가집니다. 같은 자원에 접근하는 순서에 따라 결과가 달라지는 현상을 경쟁 상태라고 합니다. Lock은 공유 자원 접근을 조절하고 Mutex는 상호 배제에 쓰는 락입니다.",
      "미확인": "실제 앱 내부의 락 구현은 확인하지 못했습니다.",
      "조치": "ps -L, top -H로 스레드별 상태를 확인하고 세부 용어는 용어사전에서 확장합니다."
    },
    "commands": [
      "ps -L -o pid,tid,stat,pcpu -p \"$P\""
    ],
    "refs": [
      [
        "E-MON-5",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/monitoring.md#L119-L132"
      ],
      [
        "E-DL1",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/deadlock.txt#L1-L170"
      ]
    ],
    "notes": "경쟁 상태의 개념도를 읽고 획득·해제 순서를 직접 말하게 합니다.",
    "terms": [
      "thread",
      "stack",
      "heap-memory",
      "concurrency",
      "ps-l",
      "top-h",
      "lock",
      "mutex",
      "race-condition"
    ],
    "steps": [
      5
    ]
  },
  "10": {
    "title": "교착상태의 발생",
    "lead": "교착상태는 각 작업이 다른 작업이 가진 자원을 기다려 진행할 수 없는 상태입니다. 서로의 자원을 기다리는 순환 대기가 형성되면 작업이 멈출 수 있습니다.",
    "continuation": "Lock으로 공유 자원을 보호하는 방법을 보았습니다.",
    "actual": "7.180·7.181초에 LOCK ACQUIRED, 9.191·9.192초에 WAITING/BLOCKED 로그가 남았습니다.",
    "actualLabel": "실측",
    "caution": "로그에서 락 관계를 추론했으며 스택 추적은 확보하지 못했습니다.",
    "next": "로그가 멈춘 뒤 실제 상태가 어떤지 여러 기록으로 확인합니다.",
    "explain": "두 작업의 점유와 대기를 화살표 없이 말로 재구성해 봅니다.",
    "detail": {
      "관측": "두 작업 스레드는 각각 자원을 하나씩 획득한 뒤 상대가 보유한 자원을 기다린다는 로그를 남겼습니다.",
      "해석": "교착의 네 조건은 상호 배제, 점유 대기, 비선점, 순환 대기입니다. 식사하는 철학자들 문제에서는 모두 왼쪽 포크를 먼저 쥐면 서로 오른쪽을 기다리는 상황이 생깁니다.",
      "미확인": "앱의 실제 내부 락 구조와 스택은 확인하지 못했습니다.",
      "조치": "다음 페이지에서 로그뿐 아니라 PID와 작업 스레드 대기 지점도 확인합니다."
    },
    "commands": [
      "runlog \"$D\" | grep -E 'LOCK ACQUIRED|WAITING'"
    ],
    "refs": [
      [
        "E-DL1",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/deadlock.txt#L59-L68"
      ],
      [
        "E-DL2",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/deadlock.txt#L171-L310"
      ],
      [
        "E-README-DL",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/README.md#L431-L497"
      ]
    ],
    "notes": "로그의 관측과 순환 대기 해석을 분리하여 읽습니다.",
    "terms": [
      "deadlock",
      "lock",
      "mutex",
      "thread"
    ],
    "steps": [
      5
    ]
  },
  "11": {
    "title": "교착상태 진단과 회피",
    "lead": "PID가 살아 있어도 작업 로그가 멈추고 CPU와 RSS가 거의 변하지 않을 수 있습니다. 두 작업 스레드의 대기 지점과 락 로그까지 함께 보면 교착상태를 추론할 수 있습니다.",
    "continuation": "순환 대기처럼 보이는 로그를 얻었습니다.",
    "actual": "true 실행에서는 마지막 로그가 9.192초에 남았고 Worker는 89.220초까지 관찰되었습니다. false 실행에서도 Worker에는 스레드 3개가 있었습니다.",
    "actualLabel": "실측",
    "caution": "주 스레드의 futex_wait와 CPU 0만으로 교착을 판단할 수 없습니다.",
    "next": "세 장애의 관찰 결과와 대응을 한 흐름으로 정리합니다.",
    "explain": "교착을 추론한 증거와 설정 변경의 한계를 말해 봅니다.",
    "detail": {
      "관측": "true 실행의 작업 TID 48601·48602는 각각 futex_wait 81표본, Worker CPU 표본은 0, RSS는 대체로 18,560 KiB였습니다. 90.026초에 시간 제한으로 Wrapper가 TERM을 보냈습니다. false(512/30) 실행의 작업 스레드들은 주로 do_select에서 대기했고 로그가 진행되었습니다.",
      "해석": "futex_wait는 동기화와 관련된 커널의 대기 지점입니다. 락 로그의 순서·작업 스레드의 대기 지점·로그 정지를 함께 읽어 순환 대기를 추론합니다. 주 스레드의 futex_wait는 정상 실행에도 147표본 있으므로 근거에서 제외합니다.",
      "미확인": "스택 추적을 확보하지 못해 정확한 내부 락 구현은 확인하지 못했습니다.",
      "조치": "MULTI_THREAD_ENABLE=false는 교착 시나리오를 피하는 임시 조치이며 세 스레드가 존재합니다. 락 획득 순서 통일·시간 제한과 해제는 근본 해결 제안으로 제공 앱에서 시험하지 않았습니다."
    },
    "commands": [
      "top -H -b -n 1 -p \"$P\" | tail -n 4",
      "for t in /proc/\"$P\"/task/*; do printf '%s ' \"${t##*/}\"; sudo cat \"$t/wchan\"; echo; done"
    ],
    "refs": [
      [
        "E-DL1",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/deadlock.txt#L1-L170"
      ],
      [
        "E-DL2",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/deadlock.txt#L171-L310"
      ],
      [
        "E-DL-NORMAL",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L550-L560"
      ],
      [
        "E-DL-NORMAL",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L925-L930"
      ]
    ],
    "notes": "주 스레드를 제외한 작업 스레드의 기록을 비교합니다. 스택 추적은 미확보입니다.",
    "terms": [
      "deadlock",
      "process-id",
      "ps-l",
      "top-h",
      "workaround",
      "before-after-experiment",
      "lock"
    ],
    "steps": [
      5
    ]
  },
  "12": {
    "title": "세 가지 장애 종합 정리",
    "lead": "자원 사용과 작업 진행 기록을 함께 읽으면 메모리 누수, CPU 장애, 교착상태를 구별할 수 있습니다. 증거를 남기고 조치 전후를 확인하여 근본 해결 방향을 제시합니다.",
    "continuation": "세 장애의 서로 다른 증거를 확보했습니다.",
    "actual": "메모리 실험의 부모는 32.710초, CPU 실험의 부모는 24.046초에 종료했습니다. 교착 실험은 90.026초에 시간 제한으로 종료했습니다.",
    "actualLabel": "실측",
    "caution": "환경변수 변경은 임시 조치이며 근본 해결은 제공 앱에서 시험하지 않았습니다.",
    "next": "기술 리포트로 설명을 정리하고 선택 학습에서 실행 순서를 살펴봅니다.",
    "explain": "세 장애의 구별 기준부터 근본 해결 제안까지 자기 말로 설명해 봅니다.",
    "detail": {
      "관측": "메모리는 RSS 증가와 MemoryGuard 로그, 커널 oom_kill 변화 없음이 증거입니다. CPU는 앱 Load 위반과 OS CPU 급상승 미관측이 증거입니다. 교착은 로그 정지·작업 스레드 대기·PID 유지가 증거입니다.",
      "해석": "세 장애는 각각 메모리 누수, 앱의 부하 위반, 순환 대기로 해석합니다. 육하원칙은 리포트 전체를 점검하는 기준입니다. 문장마다 관측 사실, 추론, 미확인을 근거와 함께 구분합니다.",
      "미확인": "OS CPU 급상승을 관측하지 못했으며 교착의 스택 추적도 확보하지 못했습니다. 공식 동료평가 문항도 확인하지 못했습니다.",
      "조치": "리포트의 네 절(Description, Evidence & Logs, Root Cause Analysis, Workaround & Verification)에 실행 조건·재현 경로·전후 비교를 기록합니다. 누가·언제·어디서·무엇을·어떻게·왜를 점검해 동료가 재현할 수 있도록 작성합니다. 리포트 3건은 작성 후 검토 대기 중이며 Issue 등록·제출·평가는 진행하지 않았습니다. 근본 해결은 메모리 해제, 작업량 조절, 락 순서 통일을 제안합니다."
    },
    "commands": [
      "grep -n '^## ' docs/reports/issue-*.md"
    ],
    "refs": [
      [
        "E-README-CMP",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/README.md#L498-L512"
      ],
      [
        "E-OOM-256",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/oom-memoryguard.txt#L186-L293"
      ],
      [
        "E-CPU-100",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/cpu-threshold.txt#L113-L207"
      ],
      [
        "E-DL1",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/evidence/m1.2-m1.4/deadlock.txt#L1-L170"
      ],
      [
        "E-INDEX",
        "https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/docs/mission/evidence.md#L7-L20"
      ]
    ],
    "notes": "대면 강의 이후 스토리로 흐름을 복습하고, 용어사전으로 확장하며 시연 안내서로 실행합니다. 보너스 SQ-1~3은 선택 학습입니다.",
    "terms": [
      "observability",
      "root-cause-analysis",
      "workaround",
      "verification",
      "github-issue",
      "before-after-experiment"
    ],
    "steps": [
      6
    ]
  }
};
