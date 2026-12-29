import type { MainScreenId } from "./navigation";

export type MainCopy = {
  title: string; lead?: string; continuation: string; actual: string; actualLabel: string;
  caution?: string; next: string; explain: string;
  detail: Record<"관측" | "해석" | "미확인" | "조치", string>;
  commands: readonly string[]; refs: readonly (readonly [string, string])[]; notes: string;
  terms: readonly string[]; steps: readonly number[];
};

export const mainCopy: Record<MainScreenId, MainCopy> = {
  "1": {
    "title": "시스템 장애 분석",
    "lead": "컴퓨터가 느려지거나 멈추면 원인을 알아야 고칠 수 있다. 프로그램의 로그에는 프로그램이 스스로 적은 내용만 남는다. CPU와 메모리를 실제로 얼마나 썼는지는 이 자원을 관리하는 Linux에서 확인해야 한다. 이 스토리에서는 장애 세 가지를 직접 실험하며 두 기록을 비교한다.",
    "continuation": "B4-1에서는 서버의 동작 상태를 주기적으로 점검했다.",
    "actual": "누수 실험 세 건은 약 17~33초 만에 끝났다.",
    "actualLabel": "실측",
    "caution": "짧은 장애는 1분 간격 점검으로 놓칠 수 있어 1초 간격으로 관찰한다. 재부팅하면 증거가 사라질 수 있으므로 기록을 먼저 확보한다.",
    "next": "장애를 재현할 실습용 프로그램과 두 기록을 남기는 도구를 살펴본다.",
    "explain": "프로그램의 로그만으로 장애 원인을 알기 어려운 이유를 말해 본다.",
    "detail": {
      "관측": "실제 누수 실험은 17,467·23,480·32,709ms에 끝났다.",
      "해석": "Linux는 자원을 관리하는 운영체제이다. B4-1의 monitor.sh health는 서버 상태를 한 시점에 판정하고 cron으로 매분 기록할 수 있다. 1분 간격 점검 사이에 장애가 시작되고 끝날 수 있다.",
      "미확인": "짧은 장애의 원인은 주기 점검 결과만으로 확인하기 어렵다.",
      "조치": "세 장애의 원인과 전후 비교를 리포트로 남긴다."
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
    "notes": "대면 강의에서 1분 점검 사이에 짧은 장애를 놓칠 수 있는 이유를 연결한다.",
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
    "lead": "Agent는 세 가지 시스템 장애 상황을 학습하기 위해 교육기관이 제공한 실습용 프로그램이다. 내부 구현은 공개되지 않았다. 그래서 환경변수를 바꿔 실행하고, 실행 로그와 운영체제의 관제 데이터를 비교하여 장애 원인을 분석한다.",
    "continuation": "두 기록을 비교하려면 장애를 재현할 프로그램과 기록을 남길 도구가 필요하다.",
    "actual": "보존된 14회 실행에서 앱의 여섯 단계 부팅 점검을 통과했다.",
    "actualLabel": "실측",
    "caution": "Agent의 로그와 Linux의 관제 데이터를 분석하는 것은 미션의 공식 요구이다. Wrapper는 실험을 관리하려고 우리가 추가한 도구이다. 이 스토리에서 ‘앱’은 Agent를 뜻한다.",
    "next": "내부 구현을 모르는 Agent를 어떻게 실험할지 정한다.",
    "explain": "Agent의 로그와 Linux의 기록을 각각 누가 남기는지, 왜 둘 다 필요한지 설명해 본다.",
    "detail": {
      "관측": "macOS OrbStack의 Ubuntu 24.04 Linux 게스트에서 일반 사용자 agent-runner로 실행했다. 관제 도구 자체 시험 145/145(조건부 5개 제외)는 합성 시험이다.",
      "해석": "Agent의 파일 이름은 agent-leak-app이다. Wrapper(run-agent.sh·supervise.py)는 앱 실행, Watch 연결, 시간 제한, run.txt 기록을 담당한다. Watch(monitor.sh watch)는 B4-1의 health에 추가했으며 /proc을 1초마다 읽어 CSV를 기록한다.",
      "미확인": "제공 앱의 내부 구현은 확인하지 않았다. 디컴파일은 금지이다.",
      "조치": "사전 점검에서 일반 사용자·키 파일·포트·로그 조건을 확인한다. 포트 노출 확인과 실행 승인은 동료평가 안내서의 실습 절차를 따른다."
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
    "notes": "제공 프로그램과 직접 개발 도구를 화살표 순서대로 짚는다. 세 기록의 주체를 구별한다.",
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
    "lead": "Agent의 내부 구현을 모르므로, 실행 조건을 바꾸고 결과가 어떻게 달라지는지 관찰한다. 이 조건은 프로그램이 실행될 때 읽는 설정값인 환경변수로 전달한다. 미션은 장애마다 바꿀 환경변수를 알려 주었고, 실제 동작은 실험으로 알아냈다.",
    "continuation": "Agent의 내부 구현은 공개되지 않았다.",
    "actual": "세 장애의 기준 조건은 256 / 80 / false, 512 / 100 / false, 512 / 30 / true이다. 각 전후 비교에서는 표시한 값 하나만 바꿨다.",
    "actualLabel": "실측",
    "caution": "확인한 동작은 이번 실험에서 관찰한 결과와 그에 따른 추론 · 해석이다. Agent의 내부 구현을 확인한 것은 아니다.",
    "next": "결과를 바르게 읽으려면 실제로 작업하는 대상을 찾아야 한다.",
    "explain": "미션이 알려 준 실행 조건과 실험으로 발견한 동작을 나누어 설명해 본다.",
    "detail": {
      "관측": "128·200·256(80/false)은 누수 시나리오, 300·512(80/false)는 CPU 시나리오로 진행했다.",
      "해석": "MEMORY_LIMIT을 바꾸면 앱의 시나리오도 달라질 수 있다. 따라서 같은 장애 안에서 한 변수씩 비교한다.",
      "미확인": "MEMORY_LIMIT 256~300 사이는 시험하지 않았다. 이 구간의 시나리오 선택 기준과 MULTI_THREAD_ENABLE의 내부 동작 방식은 확인하지 못했다.",
      "조치": "공식 실행 조건은 환경변수 8개(AGENT_* 다섯, 나머지 세 개), 일반 사용자, 키, 비어 있는 TCP 15034, 쓰기 가능한 로그 디렉터리이다. MEMORY_LIMIT 허용 범위는 50~512, CPU_MAX_OCCUPY는 10~100이다. 실행 조건과 명령은 시연 STEP 0~5를 참조한다. 앱의 부팅 점검 결과와 네트워크 안전 확인을 구분한다."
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
    "notes": "시험한 조합만 읽는다. 나머지 조합의 분기 기준을 추정하지 않는다.",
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
    "lead": "프로세스는 실행 중인 프로그램이며 Linux는 PID라는 번호로 구별한다. Agent는 자식 프로세스(Worker)를 만들어 실제 작업을 맡긴다. 그래서 부모가 아니라 Worker를 관찰해야 자원 사용량을 올바르게 확인할 수 있다.",
    "continuation": "실험 조건을 정했으니 자원 사용량을 잴 대상을 찾는다.",
    "actual": "부모만 관찰한 첫 누수 실행에서는 메모리 증가가 보이지 않았다. 같은 조건으로 다시 실행해 Worker 메모리 증가를 확인했다.",
    "actualLabel": "실측",
    "caution": "첫 실행 표본 원본은 삭제되어 수행 기록의 요약만 남았다.",
    "next": "첫 실험은 메모리 누수이다. Worker의 메모리가 어떻게 증가하는지 살펴본다.",
    "explain": "부모 PID만 관찰하면 장애를 놓칠 수 있는 이유를 말해 본다.",
    "detail": {
      "관측": "첫 실행 부모 메모리는 2,200 KiB, Wrapper의 ru_maxrss는 299,884 KiB였다. 첫 실행은 32.8초, 재실행은 32,709ms이다. 재실행 Worker 표본은 18,424→274,464 KiB였다. 15회 중 14회 기록을 보존했다.",
      "해석": "운영체제는 각 프로세스에 자원을 배분한다. ru_maxrss에는 부모가 거둔 자식의 최대값이 반영될 수 있다. 실제 작업 대상인 Worker를 관찰해야 증가를 볼 수 있었다.",
      "미확인": "첫 실행 표본 원본은 삭제되어 연속 값은 확인할 수 없다.",
      "조치": "PID·PPID로 부모와 Worker의 관계를 확인하고 /proc/PID에서 해당 프로세스 정보를 읽는다."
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
    "notes": "첫 실행의 고정 요약값을 연속 실측 그래프로 그리지 않는다.",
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
    "continuation": "Worker에서 메모리 사용량이 계속 증가하는 것을 확인했다.",
    "actual": "Heap 로그는 25→275 MB, Worker RSS 표본은 약 18.0→268.0 MiB로 증가했다.",
    "actualLabel": "실측",
    "next": "메모리가 계속 늘어난 실행에서 누가 종료했는지 확인한다.",
    "explain": "두 메모리 지표의 뜻과 기록 주체를 구별하여 말해 본다.",
    "detail": {
      "관측": "256 실행의 Heap 로그는 2.179초에 25 MB, 32.705초에 275 MB였다. Watch의 RSS는 0.215초에 18,424 KiB, 32.218초에 274,464 KiB였다. 512/30/false 실행에서는 메모리 정리 로그와 RSS 감소를 관찰했다.",
      "해석": "Heap은 실행 중 동적으로 할당하는 메모리 영역이다. RSS(Resident Set Size)는 Heap·Code·Data·Stack 등에서 현재 물리 메모리에 올라온 부분이다. Heap 로그와 RSS는 측정 범위와 시점, 단위가 다르다. 누수가 계속되면 다른 프로그램이 사용할 수 있는 메모리가 줄어든다.",
      "미확인": "앱 내부 자료구조와 할당·해제 구현, Heap의 계산 방식은 확인하지 못했다.",
      "조치": "다음 페이지에서 앱이 먼저 종료한 증거와 커널의 보호 기능을 확인한다."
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
    "notes": "두 축 단위와 기록 주체를 먼저 읽고 누수의 원인 구현은 추론임을 확인한다.",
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
    "continuation": "누수가 계속되면 다른 프로그램이 사용할 수 있는 메모리가 줄어든다.",
    "actual": "256 실행에서 MemoryGuard가 Worker 42496의 자체 종료 메시지를 남겼다. 커널 종료 횟수는 0→0이었다.",
    "actualLabel": "실측",
    "next": "메모리 다음으로, Linux가 프로그램에 나누어 주는 CPU 시간을 살펴본다.",
    "explain": "앱의 자체 보호 종료와 커널의 메모리 부족 처리를 어떤 증거로 구별하는지 말해 본다.",
    "detail": {
      "관측": "256 실행의 32.705초 로그에 275MB >= 256MB와 Self-terminating process 42496이 기록되었다. Worker 마지막 표본은 32.218초, 첫 부재는 33.217초이다. 부모 종료는 32.710초, signal=KILL, wrapper_sent=none, oom_kill 0→0이다. 커널 로그에 OOM 기록도 없었다.",
      "해석": "앱의 메모리 보호 기능이 먼저 종료한 것으로 판단한다. SIGTERM은 정리하고 끝내라는 요청이고, SIGKILL은 무시할 수 없는 강제 종료 신호이다.",
      "미확인": "MemoryGuard의 정확한 측정 방식과 Worker의 종료 신호는 확인하지 못했다.",
      "조치": "128·200·256에서 한도를 높이자 종료가 늦어졌다. 300·512는 같은 80/false에서 CPU 시나리오로 바뀌었고 256~300 사이는 시험하지 않았다. 한도 변경은 임시 조치이다. 다 쓴 메모리를 해제하는 근본 해결은 제공 앱에서 검증하지 않았다."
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
    "notes": "종료 신호 하나로 종료 주체를 추정하지 않는다.",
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
    "continuation": "운영체제는 메모리뿐 아니라 실행할 시간도 배분한다.",
    "actual": "바쁜 스레드 하나를 논리 CPU 6개 머신에서 실행한 자체 시험이다. 프로세스 기준 약 100%, 시스템 기준 약 17%이다. 제공 앱의 기록이 아니다.",
    "actualLabel": "시험 입력(합성)",
    "next": "실제 CPU 사용률은 낮았는데도 Agent가 끝난 이유를 확인한다.",
    "explain": "Agent가 CPU 과점유를 모의 재현한다고 추정한 근거를 설명해 본다.",
    "detail": {
      "관측": "〔시험 입력(합성)〕 논리 CPU 6개 머신의 자체 시험에서 프로세스 기준 최대 100.61, 시스템 기준 최대 17.11을 관찰했다. 제공 앱 CPU 장애 실측과 구별한다.",
      "해석": "CPU 사용률은 일정 시간 동안 CPU가 실행에 쓰인 시간의 비율이다. 한 프로세스의 여러 스레드가 병렬 실행하면 사용률은 100%를 넘을 수 있다. 시스템 전체는 모든 논리 CPU 시간의 합을 기준으로 한다. CPU를 오래 점유하면 실행할 다른 작업이 기다리는 시간이 늘어 시스템 응답이 늦어질 수 있다.",
      "미확인": "실제 커널의 실행 순서는 우선순위 등에 따라 달라진다.",
      "조치": "Watch는 /proc에서 읽은 CPU 시간 차이로 구간 사용률을 계산한다. ps의 pcpu는 시작 이후 평균이다. 측정 기준을 확인한 뒤 앱의 부하 로그와 비교한다."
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
    "notes": "2단계는 핵심 문장을 먼저 읽고 그래프를 근거로 짚는다. 분모 차이를 묻는 질문에는 위의 해석으로 답한다.",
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
    "continuation": "Agent의 내부 부하는 실제 CPU 사용률이 아니라 모의 재현에 쓰인 수치로 추정했다.",
    "actual": "한도 100 실행의 앱 부하는 50.61%에서 위반했고 Worker CPU 사용률의 최대값은 4.01%였다. 한도 30은 30%에 도달하면 다시 낮아졌으며 150초 제한까지 진행했다.",
    "actualLabel": "실측",
    "next": "실행이 끝나지 않아도 작업이 멈추는 경우를 살펴본다.",
    "explain": "설정값 100%와 보호 기준 약 50%의 차이, 설정 변경 전후에 달라진 것을 설명해 본다.",
    "detail": {
      "관측": "100 실행의 앱 Load는 23.941초에 50.61%, 24.043초에 CPU Threshold Violated!를 기록했다. 부모는 24.046초에 종료했다(signal=TERM, wrapper_sent=none). 위반 실행 6회의 OS CPU 표본은 Worker 기준 최대 4~5, 시스템 기준 최대 1.17%였다. 처음 CPU 표본은 사용률을 계산할 수 없었다.",
      "해석": "80과 100에서 모두 50% 근처에서 위반했으므로 위반 기준은 설정 한도와 따로 있는 것으로 보인다. 로그 직후 종료한 상황은 앱의 감시 기능이 작동한 것으로 해석한다.",
      "미확인": "Current Load의 계산 방식과 정확한 종료 주체는 확인하지 못했다. OS CPU 급상승을 관측하지 못했고 앱 로그에 Watchdog이라는 이름도 없어 해당 공식 요구는 PARTIAL이다.",
      "조치": "30·10으로 한도를 낮춘 실행은 150초 제한까지 끝나지 않았다. 한도 변경은 임시 조치이며 그 이후 동작은 확인하지 못했다."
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
    "notes": "50.61과 4.01을 읽고 서로 다른 측정임을 설명한다. 150초 뒤 정상 지속 여부는 모른다.",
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
    "lead": "스레드는 한 프로세스 안의 실행 단위이며 메모리를 함께 쓴다. 여러 실행 단위가 같은 자원을 동시에 바꾸면 결과가 잘못될 수 있어, Lock으로 한 번에 하나만 접근하게 한다.",
    "continuation": "실행이 살아 있어도 내부 작업이 진행되지 않을 수 있다.",
    "actual": "교착 실험에서 Worker에는 주 스레드와 작업 스레드 2개가 관측되었다.",
    "actualLabel": "실측",
    "next": "두 스레드가 자원 두 개를 서로 다른 순서로 얻으면 어떻게 되는지 확인한다.",
    "explain": "공유 메모리를 안전하게 쓰기 위해 Lock이 필요한 이유를 말해 본다.",
    "detail": {
      "관측": "교착 실험에서 Worker에는 주 스레드와 작업 스레드 2개가 관찰되었다.",
      "해석": "같은 프로세스의 스레드는 실행 위치와 스택(함수 호출 기록), 상태를 각각 가진다. IPC는 프로세스 사이에서 데이터를 전달하는 방법이다. 공유 메모리를 따로 요청하면 프로세스 사이에도 메모리 경쟁이 생길 수 있다. Mutex는 상호 배제에 쓰는 Lock이다.",
      "미확인": "실제 앱 내부의 락 구현은 확인하지 못했다.",
      "조치": "ps -L, top -H로 스레드별 상태를 확인하고 세부 용어는 용어사전에서 확장한다."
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
      ],
      [
        "pthreads(7) · 주소 공간과 스택",
        "https://man7.org/linux/man-pages/man7/pthreads.7.html"
      ],
      [
        "shm_overview(7) · 공유 메모리",
        "https://man7.org/linux/man-pages/man7/shm_overview.7.html"
      ]
    ],
    "notes": "경쟁 상태의 개념도를 읽고 획득·해제 순서를 직접 말하게 한다.",
    "terms": [
      "thread",
      "stack",
      "heap-memory",
      "concurrency",
      "ps-l",
      "top-h",
      "lock",
      "mutex",
      "race-condition",
      "process",
      "deadlock"
    ],
    "steps": [
      5
    ]
  },
  "10": {
    "title": "교착상태의 발생 원리",
    "lead": "두 스레드가 Lock을 서로 반대 순서로 얻으려 하면 상대가 가진 자원을 기다리게 될 수 있다. 서로 기다려 어느 쪽도 진행하지 못하는 상태가 교착상태이다.",
    "continuation": "Lock으로 공유 자원을 보호하는 방법을 보았다.",
    "actual": "7.180·7.181초에 LOCK ACQUIRED, 9.191·9.192초에 WAITING/BLOCKED 로그가 남았다.",
    "actualLabel": "실측",
    "next": "로그는 앱이 남긴 말일 뿐이다. 정말 멈췄는지 Linux의 기록과 맞추어 확인한다.",
    "explain": "두 작업의 점유와 대기를 화살표 없이 말로 재구성해 본다.",
    "detail": {
      "관측": "두 작업 스레드는 각각 자원을 하나씩 획득한 뒤 상대가 보유한 자원을 기다린다는 로그를 남겼다.",
      "해석": "앞의 세 조건은 자원을 쓰는 규칙이며 실행 순서가 맞물릴 때 순환 대기가 생긴다. 식탁과 프로세스 비교는 이론 설명이다. DB는 자신이 관리하는 잠금의 교착상태를 찾아 트랜잭션 하나를 중단하기도 한다. DB 밖의 파일 잠금까지 섞인 고리를 DB 혼자 확인하기는 어렵다. 두 프로세스가 서로 상대의 메시지를 먼저 받으려고 기다려도 고리가 생길 수 있다.",
      "미확인": "앱의 실제 내부 락 구조와 스택은 확인하지 못했다.",
      "조치": "다음 페이지에서 로그뿐 아니라 PID와 작업 스레드 대기 지점도 확인한다."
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
      ],
      [
        "PostgreSQL · Explicit Locking",
        "https://www.postgresql.org/docs/current/explicit-locking.html"
      ]
    ],
    "notes": "로그의 관측과 순환 대기 해석을 분리하여 읽는다.",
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
    "title": "교착상태의 관찰과 진단",
    "lead": "제공 Agent의 앱 로그와 우리가 작성한 Watch의 Linux 관제 데이터를 비교해 작업이 멈춘 원인을 추론한다.",
    "continuation": "순환 대기처럼 보이는 로그를 얻었다.",
    "actual": "true 실행의 마지막 로그는 9.192초이며 Worker는 89.220초까지 관측되었다.",
    "actualLabel": "실측",
    "next": "원인을 추론했으니, 설정을 바꾸면 무엇이 달라지고 무엇이 남는지 확인한다.",
    "explain": "각 관측값만으로 교착상태를 확정할 수 없는 이유와 여러 증거를 연결한 결과를 말해 본다.",
    "detail": {
      "관측": "true 실행의 작업 TID 48601·48602는 각각 futex_wait 81표본, Worker CPU 표본은 0, RSS는 대체로 18,560 KiB였다.",
      "해석": "주 스레드의 futex_wait는 정상 실행에도 147표본 있으므로 근거에서 제외한다. 개별 관측의 다른 가능성은 증거 결합 그림에서 확인한다.",
      "미확인": "스택 추적을 확보하지 못해 정확한 내부 락 구현은 확인하지 못했다.",
      "조치": "앱 로그와 Watch의 기록을 시간과 PID로 연결하고 작업 스레드의 대기 지점까지 확인한다."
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
    "notes": "주 스레드를 제외한 작업 스레드의 기록을 비교한다. 스택 추적은 미확보이다.",
    "terms": [
      "deadlock",
      "process-id",
      "ps-l",
      "top-h",
      "lock",
      "futex"
    ],
    "steps": [
      5
    ]
  },
  "12": {
    "title": "교착상태의 조치와 예방",
    "lead": "MULTI_THREAD_ENABLE=false로 바꾸자 이번 교착상태는 나타나지 않았다. 그러나 원인을 고쳤다는 근거는 없으므로, 교착상태가 생기지 않게 하는 자원 사용 규칙까지 확인한다.",
    "continuation": "앱 로그와 Linux 관제 데이터를 결합해 교착상태를 추론했다.",
    "actual": "false 실행에서도 작업 스레드는 2개였으며 마지막 로그는 149.992초에 남았다.",
    "actualLabel": "실측",
    "next": "세 장애에서 발견한 증거와 조치 전후의 검증 결과를 종합해 기술 리포트로 연결한다.",
    "explain": "환경변수 변경과 자원 확보 순서 통일의 차이를 말해 본다.",
    "detail": {
      "관측": "90.026초에 시간 제한으로 Wrapper가 TERM을 보냈다. false(512/30) 실행의 작업 스레드들은 주로 do_select에서 대기했고 로그가 진행되었다.",
      "해석": "운영체제 교재의 회피(avoidance)는 자원을 줄 때마다 안전한지 계산해 위험하면 미루는 방법이다. 미션에서 말하는 회피는 설정을 바꾸어 교착 시나리오가 나타나지 않게 하는 뜻이다.",
      "미확인": "스택 추적을 확보하지 못해 정확한 내부 락 구현은 확인하지 못했다.",
      "조치": "MULTI_THREAD_ENABLE=false는 임시 조치이다. 순서 통일, 독립 자원, 일괄 확보, 회수와 롤백은 예방 제안이며 제공 앱에서 시험하지 않았다. Wrapper 종료는 실험을 끝낸 것이며 자원을 회수해 작업을 이어 간 복구와 다르다."
    },
    "commands": [],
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
      ],
      [
        "PostgreSQL · Explicit Locking",
        "https://www.postgresql.org/docs/current/explicit-locking.html"
      ]
    ],
    "notes": "실제 설정 변경 결과와 예방 규칙의 차이를 설명하고 방법별 비용을 비교한다.",
    "terms": [
      "deadlock",
      "process-id",
      "ps-l",
      "top-h",
      "workaround",
      "before-after-experiment",
      "lock",
      "futex",
      "verification"
    ],
    "steps": [
      5
    ]
  },
  "13": {
    "title": "세 가지 장애 종합 정리",
    "lead": "컴퓨터가 느려지거나 프로그램이 멈추면 운영체제의 자원 사용 상태와 프로그램의 내부 로그를 함께 확인해야 한다. 두 기록을 비교해 원인을 추론하고, 조치 전후를 검증한 뒤 증거를 담은 기술 보고서로 정리한다.",
    "continuation": "세 장애의 관찰·진단·조치·검증을 살펴보았다.",
    "actual": "메모리 실험의 부모는 32.710초, CPU 실험의 부모는 24.046초에 종료했다. 교착 실험은 90.026초에 시간 제한으로 종료했다.",
    "actualLabel": "실측",
    "caution": "환경변수 변경은 임시 조치이며 근본 해결은 제공 앱에서 시험하지 않았다.",
    "next": "기술 리포트로 설명을 정리하고 선택 학습에서 실행 순서를 살펴본다.",
    "explain": "컴퓨터가 멈췄을 때 두 기록을 어떻게 비교할지 세 장애를 예로 설명해 본다.",
    "detail": {
      "관측": "메모리는 RSS 증가와 MemoryGuard 로그, 커널 oom_kill 변화 없음이 증거이다. CPU는 앱 Load 위반과 OS CPU 급상승 미관측이 증거이다. 교착은 로그 정지·작업 스레드 대기·PID 유지가 증거이다.",
      "해석": "세 장애는 각각 메모리 누수, 앱의 부하 위반, 순환 대기로 해석한다. 육하원칙은 리포트 전체를 점검하는 기준이다. 문장마다 관측 사실, 추론, 미확인을 근거와 함께 구분한다.",
      "미확인": "OS CPU 급상승을 관측하지 못했으며 교착의 스택 추적도 확보하지 못했다. 공식 동료평가 문항도 확인하지 못했다.",
      "조치": "리포트의 네 절(Description, Evidence & Logs, Root Cause Analysis, Workaround & Verification)에 실행 조건·재현 경로·전후 비교를 기록한다. 누가·언제·어디서·무엇을·어떻게·왜를 점검해 동료가 재현할 수 있도록 작성한다. 리포트 3건은 작성 후 검토 대기 중이며 Issue 등록·제출·평가는 진행하지 않았다. 근본 해결은 메모리 해제, 작업량 조절, 락 순서 통일을 제안한다."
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
    "notes": "대면 강의 이후 스토리로 흐름을 복습하고, 용어사전으로 확장하며 시연 안내서로 실행한다. 보너스 SQ-1~3은 선택 학습이다.",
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
