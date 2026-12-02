// Screen prose transcribed from s4-screen-copy-v0.1.md r4 (S5-P2).
export type CopyPart = string | { tag: "code" | "b"; text: string };
export type RichCopy = string | readonly CopyPart[];

export const intro = {
  code: "B4-1",
  title: "Linux 서버 운영 환경 구축과 자동 점검",
  description: "이 미션에서는 과제가 제공한 Agent 프로그램을 Linux 서버에서 안전하게 실행하고, 관리자가 계속 지켜보지 않아도 서버가 스스로 상태를 점검하고 기록하도록 구성합니다. 작업은 열두 단계(STEP 0~11)로 진행되며, 각 단계는 앞 단계에서 구성한 결과를 바탕으로 합니다.",
  question: "관리자가 계속 지켜보지 않아도, Linux 서버는 어떻게 안전하게 실행되고 스스로 상태를 점검해 기록할까?",
  purpose: "Linux 서버에서 다중 사용자 권한, 네트워크 보안, 실행환경, 시스템 리소스 관제, 로그 자동화와 cron 운영을 직접 구성합니다. 서버 상태를 데이터로 기록하고 추적하는 운영 엔지니어링 기초를 학습합니다.",
  partTitles: ["A. Linux 서버 운영 환경 구축(STEP 0~4)", "B. 제공 프로그램 실행(STEP 5~6)", "C. 모니터링 프로그램 개발(STEP 7~9)", "D. 서버 운영 자동화(STEP 10~11)", "전체 정리"],
  requirements: [
    "SSH 포트 20022, root 원격 로그인 차단 — STEP 1",
    "방화벽 활성화, TCP 20022·15034만 허용 — STEP 2",
    ["사용자 ", { tag: "code", text: "agent-admin" }, "·", { tag: "code", text: "agent-dev" }, "·", { tag: "code", text: "agent-test" }, ", 그룹 ", { tag: "code", text: "agent-common" }, "·", { tag: "code", text: "agent-core" }, " — STEP 3"],
    [{ tag: "code", text: "upload_files" }, "는 ", { tag: "code", text: "agent-common" }, ", ", { tag: "code", text: "api_keys" }, "·", { tag: "code", text: "/var/log/agent-app" }, "은 ", { tag: "code", text: "agent-core" }, "만 읽기·쓰기 — STEP 4"],
    "환경변수 5개와 키 파일 — STEP 5",
    ["제공 Agent를 일반 계정으로 실행, 5단계 시작 점검·", { tag: "code", text: "Agent READY" }, "·15034 대기, 프로그램 수정 금지 — STEP 6"],
    [{ tag: "code", text: "monitor.sh" }, "를 Bash로 작성, 소유자 ", { tag: "code", text: "agent-dev" }, "·그룹 ", { tag: "code", text: "agent-core" }, "·권한 750 — STEP 7"],
    "프로세스·15034 포트 Health Check, 실패 시 종료 코드 1 — STEP 7",
    "방화벽 점검, 비활성이면 경고만 내고 계속 — STEP 8",
    "CPU·메모리·디스크 수집, 20%·10%·80% 초과 시 경고 — STEP 8",
    [{ tag: "code", text: "monitor.log" }, "에 정해진 형식으로 누적 기록 — STEP 9"],
    [{ tag: "code", text: "agent-admin" }, "의 crontab으로 매분 실행 — STEP 10"],
    "로그 최대 10MB·최대 10개 — STEP 11",
  ],
  workTypesLead: "이 미션의 작업은 성격에 따라 네 가지로 나뉩니다. 제공 Agent는 이 미션에서 개발하는 프로그램이 아닙니다. 과제가 실행 파일로 제공하며, 교육생은 코드를 수정하지 않고 실행합니다. 교육생은 Agent가 실행될 Linux 환경을 직접 설정하고, Agent를 실행해 검증한 뒤, 직접 작성한 Bash 스크립트로 Agent와 서버의 상태를 점검하고, 기존 Linux 도구로 이 점검을 자동화합니다. 즉 제공 Agent는 개발 대상이 아니라 운영하고 모니터링하는 대상입니다.",
  workTypes: [
    { label: "직접 설정", title: "Linux 운영 환경 직접 설정", steps: "STEP 0~5", detail: "서버 준비, SSH, 방화벽, 계정과 그룹, 디렉터리 권한, 환경변수와 키 파일" },
    { label: "제공 Agent", title: "제공 Agent 프로그램 실행 및 검증", steps: "STEP 6", detail: "과제가 준 실행 파일을 수정하지 않고 실행하고, Agent에 들어 있는 시작 점검의 결과를 확인" },
    { label: "직접 개발", title: "Bash 모니터링 프로그램 직접 개발", steps: "STEP 7~9", detail: "monitor.sh를 작성해 점검, 장애·경고 판정, 결과 기록" },
    { label: "기존 도구", title: "기존 Linux 도구를 이용한 운영 자동화", steps: "STEP 10~11", detail: "cron으로 매분 실행, logrotate로 로그 관리 — 도구를 만들지 않고 설정만 함" },
  ],
  stepTypes: ["직접 설정", "직접 설정", "직접 설정", "직접 설정", "직접 설정", "직접 설정", "제공 Agent", "직접 개발", "직접 개발", "직접 개발", "기존 도구", "기존 도구"],
  goals: [
    "외부 접속(SSH·방화벽)과 서버 내부 권한(사용자·그룹·디렉터리)이 어떻게 나뉘는지 설명할 수 있습니다.",
    "제공 Agent가 정상 실행되려면 무엇이 준비되어야 하는지 설명할 수 있습니다.",
    ["직접 작성한 ", { tag: "code", text: "monitor.sh" }, "가 장애와 경고를 어떻게 구분하고 무엇을 기록하는지 설명할 수 있습니다."],
    "cron과 logrotate가 각각 무엇을 담당하는지 설명할 수 있습니다.",
  ],
} as const;

type SceneText = {
  title: string; heading: RichCopy; description: RichCopy;
  supplement?: RichCopy; next?: RichCopy;
};

export const screenCopy = {
  1: {
    title: "Linux 서버 준비",
    heading: "Linux 서버 준비",
    description: "이 미션의 설정과 프로그램은 모두 Linux 서버에서 동작합니다. 과제는 Ubuntu 22.04 LTS 또는 이와 같은 수준의 Linux 환경을 요구합니다. 이번 실습에서는 교육장 Mac에서 OrbStack으로 Ubuntu 24.04 서버를 만들고, 서비스를 관리하는 systemd, 서버 안에서 사용할 수 있는 관리자 권한(sudo), Agent 실행 파일과 같은 CPU 종류(x86-64)를 확인했습니다. 아래 그림의 점선 항목은 이후 단계에서 하나씩 구성합니다.",
    next: "서버는 보통 원격에서 관리하므로, 다른 컴퓨터에서 접속할 수 있도록 SSH 원격 접속 환경을 구성합니다.",
  },
  2: {
    title: "SSH 원격 접속 환경 구성",
    heading: "SSH 원격 접속 환경 구성",
    description: "서버를 운영하려면 서버 앞에 직접 앉아 있지 않더라도 다른 컴퓨터에서 접속하여 명령을 내릴 수 있어야 합니다. 이를 위해 SSH 서버를 설치하고 원격 접속에 필요한 보안 설정을 적용합니다. SSH 서버는 기본 포트 22 대신 과제에서 지정한 20022번 포트에서 접속을 기다리고, 가장 높은 권한을 가진 root 계정의 원격 로그인은 차단됩니다. 다만 포트 번호를 바꾸는 것만으로 서버가 안전해지지는 않으므로 사용자 인증, 관리자 권한 제한, 방화벽 설정이 함께 필요합니다.",
    next: "SSH 외의 다른 포트로 들어오는 접속은 아직 제한하지 않았습니다. 방화벽을 설정합니다.",
  },
  3: {
    title: "방화벽 설정",
    heading: "방화벽 설정",
    description: "앞 단계에서 SSH 서버가 20022번 포트에서 접속을 받도록 설정했습니다. 그러나 서버의 다른 프로그램이 다른 포트에서 연결을 대기하고 있다면 그 포트로도 접속할 수 있습니다. 그래서 방화벽(UFW)을 활성화하고, 허용 목록에 없는 접속은 모두 막는 기본 차단(Default Deny) 정책을 적용합니다. 서버로 들어오는 방향(Inbound)은 기본적으로 차단(DENY)하고, 서버에서 밖으로 나가는 방향(Outbound)은 기본적으로 허용(ALLOW)합니다. 들어오는 새 TCP 연결 중에는 SSH용 20022번과 Agent용 15034번만 예외로 허용합니다. 15034번은 STEP 6에서 실행할 Agent를 위해 미리 허용하는 포트입니다. 이제 외부에서 서버의 프로그램에 접속하려면 방화벽이 해당 포트를 허용하고, 그 포트에서 연결을 대기하는 프로그램이 있어야 합니다.",
    supplement: "기본 차단 정책은 필요한 접속만 하나씩 허용하는 방식이므로, 서버의 다른 프로그램이 다른 포트에서 연결을 대기하더라도 외부에서는 그 포트로 접속할 수 없습니다. 들어오는 방향을 차단해도 서버가 먼저 시작한 연결(예: 패키지 내려받기)의 응답은 정상적으로 들어옵니다. UFW는 연결 상태를 기억하여, 이미 허용된 연결의 응답을 새 접속과 구분해 통과시키기 때문입니다. 이것은 UFW의 일반적인 동작이며, 이번 실습에서 따로 시험하지는 않았습니다. 또한 방화벽의 허용과 프로그램의 연결 대기(LISTEN)는 서로 별개입니다. 15034번을 허용했더라도 Agent가 중지되어 있으면 연결은 거부됩니다.",
    next: "외부 접속 경로를 정리했습니다. 이제 서버 안에서 작업할 사용자 계정을 구성합니다.",
  },
  4: {
    title: "사용자와 그룹 구성",
    heading: "사용자와 그룹 구성",
    description: ["서버 안의 모든 작업을 관리자 계정(root)으로 수행하면 작은 실수가 서버 전체에 영향을 줄 수 있습니다. 또한 과제는 Agent를 일반 사용자 계정으로 실행하도록 요구합니다. 따라서 역할에 따라 일반 사용자 계정 ", { tag: "code", text: "agent-admin" }, ", ", { tag: "code", text: "agent-dev" }, ", ", { tag: "code", text: "agent-test" }, "를 만들고, 권한을 계정마다 따로 주는 대신 그룹 단위로 관리하기 위해 ", { tag: "code", text: "agent-common" }, "과 ", { tag: "code", text: "agent-core" }, " 그룹을 구성합니다. 세 계정에는 관리자 권한(sudo)을 주지 않으며, ", { tag: "code", text: "agent-admin" }, "에만 방화벽 상태 조회 명령 하나를 허용합니다."],
    supplement: ["세 계정은 이 미션에서 맡는 역할이 다릅니다. ", { tag: "code", text: "agent-admin" }, "은 Agent와 ", { tag: "code", text: "monitor.sh" }, "를 실행하는 운영 계정, ", { tag: "code", text: "agent-dev" }, "는 ", { tag: "code", text: "monitor.sh" }, "를 작성하고 수정하는 개발 계정, ", { tag: "code", text: "agent-test" }, "는 제한된 권한으로 작업하면서 접근 권한이 의도대로 막히는지 확인하는 계정입니다. ", { tag: "code", text: "agent-admin" }, "과 ", { tag: "code", text: "agent-dev" }, "는 같은 그룹에 속하므로 그룹에 준 권한은 함께 갖지만, 실제 권한은 파일의 소유자와 개별 권한 설정에 따라 달라집니다. 예를 들어 STEP 7의 ", { tag: "code", text: "monitor.sh" }, "는 소유자가 ", { tag: "code", text: "agent-dev" }, "이고 권한이 750이므로, ", { tag: "code", text: "agent-dev" }, "는 수정과 실행을 할 수 있고 ", { tag: "code", text: "agent-admin" }, "은 읽기와 실행만 할 수 있습니다. 또한 계정 이름에 admin이 들어 있다고 해서 관리자 권한이 생기지는 않습니다. 권한은 이름이 아니라 소속 그룹, 파일 권한, sudo 설정으로 정해집니다. 이번 구성은 역할에 따라 계정을 나누어 권한 차이를 실습하는 것이며, 실제 조직 수준의 완전한 직무 분리를 구현한 것은 아닙니다."],
    next: "그룹을 구성했지만 각 그룹이 어떤 디렉터리에 접근할 수 있는지는 아직 정하지 않았습니다. 디렉터리 권한을 설정합니다.",
  },
  5: {
    title: "디렉터리 접근 권한 설정",
    heading: "디렉터리 접근 권한 설정",
    description: ["앞 단계에서 계정과 그룹을 구성했습니다. Agent는 업로드 파일, API 키, 로그를 각각 다른 디렉터리에 저장하며, API 키와 로그처럼 보호해야 하는 정보는 필요한 사용자만 접근할 수 있어야 합니다. ", { tag: "code", text: "upload_files" }, "는 ", { tag: "code", text: "agent-common" }, " 그룹이, ", { tag: "code", text: "api_keys" }, "와 ", { tag: "code", text: "/var/log/agent-app" }, "은 ", { tag: "code", text: "agent-core" }, " 그룹만 읽고 쓸 수 있도록 디렉터리의 소유 그룹과 권한(2770)을 설정합니다. 그 결과 ", { tag: "code", text: "agent-admin" }, "과 ", { tag: "code", text: "agent-dev" }, "는 세 디렉터리를 모두 사용할 수 있고, ", { tag: "code", text: "agent-test" }, "는 ", { tag: "code", text: "upload_files" }, "만 사용할 수 있습니다."],
    supplement: ["실제 서비스에서 API Key는 프로그램이 다른 서비스에 자신이 허가된 사용자임을 증명할 때 쓰는 인증 정보입니다. 유출되면 다른 사람이 같은 권한으로 그 서비스를 사용할 수 있으므로, 여러 사람이 함께 쓰는 작업 파일과 분리하여 꼭 필요한 계정만 접근하게 합니다. 이번 미션에서는 세 계정이 모두 쓰는 ", { tag: "code", text: "upload_files" }, "와 달리 ", { tag: "code", text: "api_keys" }, " 디렉터리는 ", { tag: "code", text: "agent-core" }, " 그룹(", { tag: "code", text: "agent-admin" }, ", ", { tag: "code", text: "agent-dev" }, ")만 사용할 수 있게 하여 이 분리를 실습합니다. 기본 권한은 소유자, 소유 그룹, 그 외 사용자의 세 범주만 다룹니다. ACL(접근 제어 목록)을 사용하면 특정 그룹에 별도의 규칙을 줄 수 있고, 기본 ACL(", { tag: "code", text: "default:" }, ")을 지정하면 디렉터리 안에 새로 만들어지는 파일과 폴더에도 같은 규칙이 적용됩니다. 이번 구성은 ", { tag: "code", text: "api_keys" }, "와 로그 디렉터리에 ", { tag: "code", text: "agent-core" }, " 그룹 규칙과 기본 ACL을 두었습니다."],
    next: "계정, 디렉터리, 포트가 준비되었습니다. Agent가 이 정보를 사용할 수 있도록 실행 환경을 설정합니다.",
  },
  6: {
    title: "환경변수를 이용한 프로그램 실행 환경 설정",
    heading: "환경변수를 이용한 프로그램 실행 환경 설정",
    description: ["Agent 프로그램은 실행될 때 자신이 사용할 포트와 폴더 등의 정보를 알아야 합니다. 이러한 정보를 프로그램 코드에 직접 고정하지 않고 외부에서 전달할 수 있는 방법 중 하나가 환경변수입니다. 앞 단계에서 구성한 포트와 디렉터리를 가리키는 환경변수 5개를 정하고, 그 값을 설정 파일 ", { tag: "code", text: "/etc/default/agent-app" }, "에 저장합니다. 설정 파일에 적힌 값은 그 자체로는 환경변수가 아니므로, 프로그램을 실행할 때 이 파일을 읽어 환경변수로 만드는 과정이 필요합니다. 환경변수 5개와 키 파일을 준비하는 것은 교육생의 작업이고, 이 값과 파일이 맞는지 시작할 때 검사하는 기능은 제공 Agent 안에 구현되어 있습니다(STEP 6)."],
    supplement: ["이 설정 파일을 읽는 방법은 두 가지입니다. Agent는 ", { tag: "code", text: "agent-admin" }, " 계정의 실행용 셸이 파일을 읽어 환경변수로 만든 뒤 실행하므로, Agent 프로세스는 그 환경변수를 물려받습니다. 반면 STEP 7에서 작성할 ", { tag: "code", text: "monitor.sh" }, "는 스크립트 안에서 이 파일을 직접 읽습니다. 키 설정은 다음과 같습니다. ", { tag: "code", text: "AGENT_KEY_PATH=/opt/agent-app/api_keys" }, "처럼 환경변수에는 키 값이 아니라 키 파일이 들어 있는 디렉터리 경로를 넣고, 키 파일 ", { tag: "code", text: "/opt/agent-app/api_keys/secret.key" }, "에는 과제가 정한 실습용 문자열 ", { tag: "code", text: "agent_api_key_test" }, " 한 줄을 저장합니다. 이 문자열은 실제 외부 서비스의 API Key가 아닙니다. 키 파일은 소유자 ", { tag: "code", text: "root" }, ", 소유 그룹 ", { tag: "code", text: "agent-core" }, ", 권한 640입니다. 소유자 ", { tag: "code", text: "root" }, "는 읽고 쓸 수 있고, 소유 그룹 ", { tag: "code", text: "agent-core" }, "의 구성원(", { tag: "code", text: "agent-admin" }, ", ", { tag: "code", text: "agent-dev" }, ")은 읽기만 할 수 있으며, 그 밖의 일반 계정(", { tag: "code", text: "agent-test" }, " 등)은 접근할 수 없습니다. 반면 설정 파일은 다른 계정도 읽을 수 있으므로(권한 644) 비밀 값을 직접 넣지 않고 경로만 둡니다. 실제 비밀키는 화면, 터미널 기록, 로그에 출력하지 않아야 하며, 한 번이라도 노출되면 유출된 것으로 보고 새로 발급해야 합니다. 이번 실습에서도 키 파일의 내용은 출력하지 않고 일치 여부만 확인했습니다."],
    next: "Agent를 실제로 실행하여 환경변수와 앞 단계의 설정이 올바른지 확인합니다.",
  },
  7: {
    title: "제공 Agent 실행과 시작 점검",
    heading: "제공 Agent 실행과 시작 점검",
    description: ["앞 단계까지의 설정이 올바른지는 Agent를 실제로 실행해야 확인할 수 있습니다. ", { tag: "code", text: "agent-admin" }, " 계정의 셸에서 설정 파일을 읽어 환경변수를 만든 뒤 Agent를 실행하면, Agent는 그 환경변수를 물려받습니다. Agent는 시작할 때 실행 계정, 환경변수, 키 파일, 포트, 로그 디렉터리를 차례로 점검하는 5단계 시작 점검(Boot Sequence)을 수행합니다. 이 점검은 교육생이 작성한 기능이 아니라 제공 Agent에 들어 있는 기능이며, 교육생은 점검 대상인 계정, 설정값, 파일, 디렉터리를 앞 단계에서 준비했습니다. 다섯 단계를 모두 통과하면 Agent는 ", { tag: "code", text: "Agent READY" }, "를 출력한 뒤 15034번 포트에서 연결을 대기합니다. 키 경로를 과제 설명처럼 파일 경로로 지정했을 때는 2단계에서 실패했으므로, 실제 Agent가 요구하는 디렉터리 경로를 사용했습니다."],
    supplement: ["3단계(Checking Required Files)는 키 디렉터리 안에 ", { tag: "code", text: "secret.key" }, " 파일이 있는지, 그 내용이 과제가 정한 실습용 문자열과 일치하는지를 확인합니다. 외부 API 서비스에 접속해 키가 유효한지 인증하는 단계는 아닙니다. 격리 시험 환경에서 키 파일 없이 실행했을 때는 3단계에서 ", { tag: "code", text: "Missing File: secret.key" }, "로 멈추는 것도 확인했습니다. 다만 제공 Agent의 내부 소스는 확인하지 않았으므로, 이 프로그램에 다른 네트워크 기능이 없다고 단정할 수는 없습니다. READY 이후 Agent는 15034번 포트에서 연결을 대기하고 Worker 동작을 시작합니다(실행 출력 ", { tag: "code", text: "Agent listening at port 15034" }, ", ", { tag: "code", text: "Agent Worker Started" }, "). 이어서 메모리와 CPU 사용량을 단계적으로 올렸다가 다시 내리는 동작을 반복하며, Agent의 실행 출력에는 이 순환이 ", { tag: "code", text: "Cycle: 0 -> 256MB/Lv10 -> 0" }, "으로 표시됩니다. Agent는 자신의 동작을 ", { tag: "code", text: "/var/log/agent-app/agent_app.log" }, "에도 스스로 기록합니다. Worker가 내부에서 어떤 방식으로 부하를 만드는지는 소스 코드를 볼 수 없어 확인하지 않았으며, 그림 아래의 순환 그래프는 이 동작을 나타낸 개념도로 시간별 실측값이 아닙니다."],
    next: "Agent의 CPU와 메모리 사용량은 실행 중 계속 오르내리고, Agent는 언제든 중지될 수 있습니다. 시작 점검은 시작할 때 한 번만 수행되므로, 실행 중인 Agent와 서버 상태를 점검하는 프로그램을 직접 작성합니다.",
  },
  8: {
    title: "Bash 점검 스크립트 monitor.sh 작성",
    heading: ["Bash 점검 스크립트 ", { tag: "code", text: "monitor.sh" }, " 작성"],
    description: ["앞 단계에서 실행한 Agent는 CPU와 메모리 사용량을 올렸다 내리는 동작을 반복하고, 중지되더라도 서버가 이를 알려 주지 않습니다. 사람이 매번 직접 확인하면 점검 항목을 빠뜨리거나 기준이 달라질 수 있으므로, 점검 절차를 Bash 스크립트 ", { tag: "code", text: "monitor.sh" }, "로 작성합니다. ", { tag: "code", text: "monitor.sh" }, "는 제공 프로그램이 아니라 ", { tag: "b", text: "교육생이 직접 작성하는 스크립트" }, "입니다. 제공 Agent는 모니터링의 대상이고, ", { tag: "code", text: "monitor.sh" }, "는 모니터링을 수행하는 주체입니다. ", { tag: "code", text: "monitor.sh" }, "는 설정 파일을 직접 읽은 뒤, Agent 프로세스가 실행 중인지와 15034번 포트에서 연결을 대기(LISTEN)하는 소켓의 소유 프로세스(PID)가 그 Agent인지를 확인합니다. 이 두 가지가 Health Check이며, 하나라도 확인되지 않으면 종료 코드 1로 끝납니다. 같은 실행에서 방화벽 상태와 서버 전체의 CPU·메모리·디스크 사용률도 수집합니다."],
    supplement: [{ tag: "code", text: "monitor.sh" }, "는 Agent의 시작 점검(Boot Sequence)을 대신하는 프로그램이 아닙니다. 시작 점검은 Agent가 시작할 때 스스로 한 번 수행하고, ", { tag: "code", text: "monitor.sh" }, "는 실행될 때마다 Agent 바깥에서 프로세스, 포트, 방화벽, 서버 자원을 확인합니다. 과제는 ", { tag: "code", text: "$AGENT_HOME/bin/monitor.sh" }, "의 소유자를 ", { tag: "code", text: "agent-dev" }, ", 그룹을 ", { tag: "code", text: "agent-core" }, ", 권한을 750으로 지정하도록 요구합니다. 그 결과 소유자 ", { tag: "code", text: "agent-dev" }, "는 수정과 실행을, ", { tag: "code", text: "agent-core" }, " 그룹에 속한 ", { tag: "code", text: "agent-admin" }, "은 읽기와 실행만 할 수 있고, ", { tag: "code", text: "agent-test" }, "는 실행할 수 없습니다. STEP 10에서 ", { tag: "code", text: "agent-admin" }, "의 cron이 이 스크립트를 실행할 수 있는 것도 그룹 권한 덕분입니다. STEP 3에서 개발 계정과 운영 계정을 나눈 결과가 여기에서 드러납니다. 방화벽 상태는 STEP 3에서 ", { tag: "code", text: "agent-admin" }, "에만 허용한 방화벽 상태 조회 명령(", { tag: "code", text: "ufw status" }, ")으로 확인합니다."],
    next: "수집한 값 중에는 Agent가 정상이어도 기준을 넘는 값이 있을 수 있습니다. 장애와 경고를 구분합니다.",
  },
  9: {
    title: "장애와 경고 판정",
    heading: "장애와 경고 판정",
    description: ["앞 단계의 ", { tag: "code", text: "monitor.sh" }, "는 Agent의 상태와 서버의 자원 사용률을 함께 수집합니다. 모든 이상을 장애로 처리하면 정상 동작 중인 Agent를 고장으로 판단하게 되고, 모두 무시하면 위험 신호를 놓칩니다. 따라서 Agent 프로세스나 포트를 확인한 결과 문제가 있으면 장애(FAIL)로, 확인을 시도했지만 결과를 확정할 수 없으면(예: 포트를 사용하는 프로세스의 번호를 볼 수 없음) 확인 불가(PENDING)로, 방화벽이 비활성 상태이거나 CPU 20%, 메모리 10%, 디스크 80%를 초과하면 경고(WARNING)로 판정합니다. 경고는 종료 코드에 영향을 주지 않습니다. FAIL과 PENDING은 모두 Agent가 정상이라고 말할 수 없는 상태이므로, 최종 종료 코드는 FAIL이나 PENDING이 하나라도 있으면 1, 없고 점검 자체의 오류(ERROR: 설정 파일·명령 도구·로그 쓰기 문제 등)가 있으면 2, 둘 다 없으면 0입니다."],
    next: "판정 결과는 화면에만 출력되므로 따로 저장하지 않으면 남지 않습니다. 점검 결과를 파일에 기록합니다.",
  },
  10: {
    title: "점검 결과 기록",
    heading: "점검 결과 기록",
    description: ["화면(콘솔)에 출력된 판정 내용은 따로 저장하지 않으면 터미널을 닫을 때 사라집니다. 서버 상태를 시간에 따라 추적하려면 결과를 파일에 남겨야 하므로, ", { tag: "code", text: "monitor.sh" }, "는 실행할 때마다 ", { tag: "code", text: "/var/log/agent-app/monitor.log" }, "에 시각, Agent PID, CPU, 메모리, 디스크 사용률을 한 줄로 추가합니다. Agent를 찾지 못하면 PID 자리에 ", { tag: "code", text: "N/A" }, "를 씁니다. 이 한 줄은 최종 판정보다 먼저 기록되므로, 경고 문장과 판정 결과(HEALTHY·UNHEALTHY), 종료 코드는 로그에 저장되지 않습니다. 같은 로그 디렉터리에는 성격이 다른 로그 파일이 두 개 있습니다. ", { tag: "code", text: "agent_app.log" }, "는 제공 Agent가 스스로 남기는 동작 로그이고, ", { tag: "code", text: "monitor.log" }, "는 직접 작성한 ", { tag: "code", text: "monitor.sh" }, "가 남기는 점검 로그입니다. 이 단계에서 다루는 것은 ", { tag: "code", text: "monitor.log" }, "입니다."],
    supplement: ["다음 두 경우에는 기록이 남지 않습니다. 설정 파일이나 명령 도구에 문제가 있어 점검을 시작하기 전에 중단된 실행, 그리고 점검은 마쳤지만 로그 파일에 쓰지 못한 실행입니다. 따라서 로그에 줄이 없다는 것은 점검이 실행되지 않았다는 뜻일 수도, 기록 단계에 이르지 못했다는 뜻일 수도 있습니다. STEP 10의 cron이 실행하는 대상은 ", { tag: "code", text: "monitor.sh" }, " 스크립트이고, STEP 11의 logrotate가 크기와 개수를 관리하는 대상은 ", { tag: "code", text: "monitor.log" }, "입니다. ", { tag: "code", text: "agent_app.log" }, "는 이번 logrotate 설정의 대상이 아닙니다."],
    next: ["기록은 ", { tag: "code", text: "monitor.sh" }, "가 실행될 때만 생깁니다. 사람이 없어도 ", { tag: "code", text: "monitor.sh" }, "가 실행되도록 자동화합니다."],
  },
  11: {
    title: "cron을 이용한 자동 점검",
    heading: "cron을 이용한 자동 점검",
    description: ["지금까지는 사람이 ", { tag: "code", text: "monitor.sh" }, "를 실행해야 점검과 기록이 이루어졌습니다. cron은 정해진 시각에 등록된 명령을 실행하는 Linux 서비스이며, ", { tag: "code", text: "agent-admin" }, " 계정의 crontab에 매분 ", { tag: "code", text: "monitor.sh" }, "를 실행하도록 등록합니다. ", { tag: "code", text: "monitor.sh" }, "가 설정 파일을 직접 읽고 필요한 ", { tag: "code", text: "PATH" }, "도 스스로 지정하므로, cron으로 실행해도 사람이 실행할 때와 같은 값으로 점검합니다. cron은 실행만 담당하며, 점검과 기록은 ", { tag: "code", text: "monitor.sh" }, "가 수행합니다."],
    supplement: ["일반적으로 cron은 로그인 셸과 달리 사용자가 로그인할 때 읽는 설정 파일을 거치지 않고, 최소한의 환경으로 명령을 실행합니다. 이번 실습에서 관찰한 cron 환경에서도 ", { tag: "code", text: "PATH" }, "는 기본값, 셸은 ", { tag: "code", text: "/bin/sh" }, "였고 ", { tag: "code", text: "AGENT_*" }, " 환경변수는 없었습니다."],
    next: "매분 기록이 정상적으로 수행되면 하루 1,440줄이 쌓입니다. 로그 파일의 크기와 개수를 관리합니다.",
  },
  12: {
    title: "logrotate를 이용한 로그 관리",
    heading: "logrotate를 이용한 로그 관리",
    description: ["앞 단계에서 자동화한 점검은 매분 로그를 추가하므로, 로그 파일이 계속 커지면 디스크 공간을 차지합니다. 과제는 로그를 최대 10MB, 최대 10개로 관리하도록 요구하며, 이를 위해 logrotate를 설정합니다. logrotate는 하루 한 번 systemd 타이머에 의해 실행되어 ", { tag: "code", text: "monitor.log" }, "의 크기를 확인하고, 9MiB 이상이면 현재 파일을 보관 파일로 바꾸고 새 파일을 만듭니다. 보관 파일은 9개까지 유지하므로 현재 파일을 포함해 최대 10개가 됩니다. 크기는 하루 한 번만 확인하므로 실시간으로 최대 크기를 보장하지는 않습니다."],
    supplement: "매분 기록이 정상적으로 수행된다고 가정하면 한 줄 약 63~73바이트, 하루 1,440줄로 약 90~105KB가 쌓이고, 이 속도라면 9MiB에 이르기까지 대략 석 달이 걸립니다. 이 값들은 계산에 따른 추정치이며 절대적인 상한이 아닙니다. logrotate는 실행될 때만 크기를 확인하므로 검사와 검사 사이에는 파일이 기준 크기를 넘을 수 있습니다. 이번 구성은 이 차이를 고려해 기준을 10MB보다 낮은 9MiB로 정했고, 순환 직전 크기를 약 9.54MB로 추정합니다. 한 줄이 길어지거나 기록이 더 자주 쌓이면 이 추정도 달라집니다.",
    next: "전체 정리에서 완성된 서버 운영 환경을 확인합니다.",
  },
  13: {
    title: "완성된 서버 운영 환경",
    heading: "완성된 서버 운영 환경",
    description: ["STEP 0의 빈 Linux 서버가 열한 단계를 거쳐 완성되었습니다. 외부 접속은 SSH와 방화벽으로 제한되고, 서버 안에서는 그룹에 따라 접근할 수 있는 디렉터리가 다릅니다(A). 제공 Agent는 직접 설정한 환경변수로 실행 정보를 받아 동작하고(B), 직접 작성한 ", { tag: "code", text: "monitor.sh" }, "가 Agent와 서버 상태를 점검해 기록하며(C), 기존 Linux 도구인 cron과 logrotate가 이 과정을 사람 없이 유지합니다(D). 그림의 각 칸 오른쪽에는 그 구성이 직접 설정한 환경인지, 제공 Agent인지, 직접 개발한 프로그램인지, 기존 도구를 활용한 것인지를 표시했습니다. 아래 네 항목을 각 단계에서 배운 내용으로 설명해 봅니다."],
  },
} as const satisfies Record<number, SceneText>;

export const recapPrompts = [
  "A. 외부 접속과 서버 내부 권한은 어떻게 나뉘어 있습니까?",
  "B. Agent가 정상 실행되려면 무엇이 준비되어야 합니까?",
  ["C. ", { tag: "code", text: "monitor.sh" }, "는 장애와 경고를 어떻게 구분하고, 무엇을 기록합니까?"],
  "D. cron과 logrotate는 각각 무엇을 담당합니까?",
] as const;
