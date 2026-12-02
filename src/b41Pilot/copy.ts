// The lecture uses the approved S2-P3 questions and S1 r2.1 evidence.
import { cronResult, type AgentState, type CronCase, type Port } from './simulation';

const evidence = 'https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1/blob/76571114afaa03983cab33016fa9b5d047e1a6e2/';
const lesson = (file: string) => evidence + 'docs/learning/' + file + '.md';
const server = lesson('01-server-overview');
const permissions = lesson('03-users-groups-permissions-acl');
const boot = lesson('04-env-agent-runtime');
const health = lesson('05-monitor-health-check');
const scheduling = lesson('07-cron-logrotate');
const regression = evidence + 'docs/evidence/task22-closeout-regression.txt';
const finalEvidence = evidence + 'docs/b4-1-final-evidence.md';
const monitor = evidence + 'bin/monitor.sh';
const cronEvidence = evidence + 'docs/b4-1-cron.md#L80-L90';
const screenshot = (name: string) => evidence + 'docs/evidence/screenshots/' + name + '.png';

export const acts = [
  { id: 'A막', title: 'A 안전한 바탕' },
  { id: 'B막', title: 'B 실행과 판정' },
  { id: 'C막', title: 'C 사람 없이 계속' },
] as const;

export const scenes = [
  { id: '1', title: '서버의 위치' },
  { id: '2', title: '들어오는 길' },
  { id: '3', title: '열 수 있는 폴더' },
  { id: '4', title: 'Agent의 출발 점검' },
  { id: '5', title: '살아 있다는 판정' },
  { id: '6', title: '경고와 장애' },
  { id: '7', title: '기록 한 줄' },
  { id: '8', title: '매분 실행' },
  { id: '9', title: '기록 정리' },
  { id: '10', title: '전체 복귀' },
] as const;

export const sceneCopy = {
  '1': {
    act: 'A막',
    question: '이번 미션의 서버는 어디에 있고, 무엇으로 이루어져 있을까?',
    message: [
      '키보드를 치는 곳은 ', { tag: 'b', text: '교육장 Mac' },
      '이지만, 서버는 OrbStack이 켜 준 ', { tag: 'b', text: 'Ubuntu 컴퓨터 b4-lab' },
      '이다. ', { tag: 'code', text: 'orb -m b4-lab' }, ' 뒤에 쓴 명령은 Ubuntu 안에서 실행된다.',
    ],
    source: 'B4-1 1강 시각자료 ① · Ubuntu 24.04.5 = 실측 S1 · 선은 동작·관리 관계(패킷 흐름 아님)',
    evidence: [['1강 시각자료 ① · Mac과 Ubuntu 구조', server], ['실측 S1', finalEvidence]],
  },
  '2': {
    act: 'A막',
    question: '밖에서 이 서버로 들어오는 길은 어디까지 열려 있을까?',
    message: [
      '방화벽이 허용했다고 해서 누군가 기다리고 있는 것은 아니다. ',
      { tag: 'b', text: 'Agent를 끄면 15034번은 방화벽을 통과해도 받아 줄 프로그램이 없다.' },
    ],
    source: '2강 §3-1 판단 흐름·세 가지 성공 · UFW = 실측 S2 · LISTEN = 실측 S1·S5-B',
    evidence: [
      ['2강 §3-1 판단 흐름 · SSH와 UFW', lesson('02-ssh-ufw')],
      ['실측 S1·S2·S5-B · 배너·허용 규칙·Agent LISTEN', finalEvidence],
      ['회귀 기록 · 15034 연결·거부 및 차단 포트 시간 초과', regression],
      ['설정 S1 · Root 원격 로그인 차단(permitrootlogin no)', finalEvidence],
    ],
  },
  '3': {
    act: 'A막',
    question: '같은 서버에 들어온 세 계정은 왜 열 수 있는 폴더가 다를까?',
    message: [
      '세 폴더는 권한 숫자가 똑같이 ', { tag: 'b', text: '2770' },
      '이다. 그런데도 결과가 갈리는 것은 계정이 그 폴더의 ', { tag: 'b', text: '소유 그룹' },
      '에 속하느냐가 다르기 때문이다.',
    ],
    source: '3강 §3-2 관계도·§10 폴더 표 · 소속 실측 S3-A · 소유 그룹·권한 실측 S3-B1 · 결과 회귀 기록',
    evidence: [
      ['3강 §3-2 관계도 및 §10 폴더 표', permissions],
      ['실측 S3-A·S3-B1 · 소속·소유 그룹·권한 2770', finalEvidence],
      ['회귀 기록 · 계정별 RW matrix', regression],
      ['회귀 기록 · agent-admin만 sudo로 ufw status 조회 가능(장면 6)', evidence + 'docs/b4-1-monitor.md#작업-19-ufw-상태-점검과-최소-권한'],
    ],
  },
  '4': {
    act: 'B막',
    question: '제공 Agent는 무엇을 확인한 뒤에야 “준비 완료(READY)”가 될까?',
    message: [
      'Agent는 ', { tag: 'b', text: '다섯 관문' }, '을 스스로 검사하고, 모두 통과해야 ',
      { tag: 'b', text: 'Agent READY' }, '가 되어 15034번에서 기다리기 시작한다.',
    ],
    source: '4강 구조도 2 · 폴더 실측 S5-A·S5-B · 파일 경로 회귀 기록(시도 1) · 환경변수 설정 S4',
    evidence: [
      ['4강 구조도 1·2 · 환경변수 전달과 Boot Sequence', boot],
      ['실측 S5-A·S5-B · 수동 실행과 포트 대기', finalEvidence],
      ['회귀 기록 · 최종 내역서 §3 파일 경로 시도 1', finalEvidence],
      ['설정 S4 · 환경변수 5개', finalEvidence],
    ],
  },
  '5': {
    act: 'B막',
    question: [{ tag: 'code', text: 'monitor.sh' }, '는 Agent가 “살아 있다”는 것을 무엇으로 판정할까?'],
    message: [
      'Agent가 ', { tag: 'b', text: '실행 중' }, '이고 15034번 소켓의 ',
      { tag: 'b', text: '주인도 그 Agent' }, '여야 한다. 결과를 모아 ',
      { tag: 'b', text: 'FAIL·PENDING이 하나라도 있으면 UNHEALTHY' }, '다.',
    ],
    source: '5강 §3-1 구조도 2 · 값 실측 S6-A·S6-B · 판정 순서 설정 verdict()',
    evidence: [
      ['5강 §3-1 · Health Check 결정도', health],
      ['실측 S6-A·S6-B · 프로세스·포트·기타 점검 및 집계', finalEvidence],
      ['설정 · monitor.sh verdict() 종료 코드 판정', monitor + '#L93-L100'],
      ['설정 · 설정 확인 실패는 점검 전 exit 2', monitor + '#L107-L141'],
    ],
  },
  '6': {
    act: 'B막',
    question: 'CPU·메모리·디스크가 기준을 넘거나 방화벽이 꺼지면, 서버가 고장 난 걸까?',
    message: [
      '경고는 “살펴볼 필요가 있다”는 신호이고, 장애는 “지금 제대로 동작하지 않는다”는 뜻이다. ',
      { tag: 'b', text: '경고는 종료 코드를 바꾸지 않는다.' },
    ],
    source: '6강 구조도 1·5강 구조도 2 · 기준·판정 순서 설정 monitor.sh · 값과 조합의 근거는 그림에 표시',
    evidence: [
      ['6강 구조도 1 · 자원 사용률과 경고', lesson('06-resources-logging')],
      ['실측 S6-A·S6-B 및 시험 입력 S7-C·S7-D', finalEvidence],
      ['회귀 기록 · UFW 비활성 + Agent 실행 중', evidence + 'docs/b4-1-monitor.md#작업-19-ufw-상태-점검과-최소-권한'],
      ['설정 · 반올림 전 값이 기준을 넘는지 비교', monitor + '#L309'],
      ['설정 · 종료 코드 판정 순서', monitor + '#L93-L100'],
    ],
  },
  '7': {
    act: 'C막',
    question: '한 번의 점검 결과는 어디에, 어떤 모양으로 남을까?',
    message: [
      '결과는 세 곳으로 나간다. 사람이 읽는 ', { tag: 'b', text: '화면' },
      ', 파일 끝에 붙는 ', { tag: 'b', text: 'monitor.log 한 줄' },
      ', 다른 프로그램이 읽는 ', { tag: 'b', text: '종료 코드' }, '.',
    ],
    source: '5강 구조도 3 · 실측 S6-A·S6-B(임시 로그) · 운영 형식·권한 실측 S8 · 줄 없음 예외 설정',
    evidence: [
      ['5강 구조도 3 · 점검 결과의 세 출구', health],
      ['실측 S6-A · 실행 중 콘솔과 종료 코드', screenshot('S6-A-monitor-healthy-2026-11-18')],
      ['실측 S6-B · 종료 후 콘솔, 종료 코드, 두 임시 로그 줄', screenshot('S6-B-monitor-unhealthy-2026-11-18')],
      ['실측 S8 · 운영 monitor.log 형식과 권한(agent-admin:agent-core 660)', finalEvidence],
      ['설정 · 기록 시도와 종료', monitor + '#L336-L337'],
      ['설정 · 자원 점검 전 종료 조건', monitor + '#L107-L141'],
    ],
  },
  '8': {
    act: 'C막',
    question: ['아무도 터미널 앞에 없을 때, 누가 ', { tag: 'code', text: 'monitor.sh' }, '를 실행할까?'],
    message: [
      'cron이 하는 일은 ', { tag: 'b', text: '“실행해라”까지' },
      '다. 점검하고 monitor.log에 기록하는 것은 ', { tag: 'b', text: 'monitor.sh 자신' },
      '이다. 기록 단계 전에 멈추거나 쓰기에 실패하면 줄이 늘지 않는다.',
    ],
    source: '7강 구조도 2 · 18:26~18:31 로그 실측 S9 · 실행 흐름 해석 · 18:32 시뮬레이션',
    evidence: [
      ['7강 §5 · 종료 상태와 로그', scheduling + '#5-cron-monitorsh-로그의-관계'],
      ['실측 S9 · cron 등록과 기록', screenshot('S9-cron-2026-11-18')],
      ['monitor.sh · 기록 규칙', monitor + '#L36-L46'],
      ['monitor.sh · 종료 판정', monitor + '#L93-L100'],
      ['monitor.sh · 도구와 설정 검사', monitor + '#L107-L141'],
      ['monitor.sh · 기록 시도와 종료', monitor + '#L336-L337'],
      ['monitor 검증 §5 시험 9 · 잘못된 설정 10/10 exit 2', evidence + 'docs/b4-1-monitor.md#L129-L145'],
      ['monitor 검증 · 작업 11 시험 9·10 · 로그 쓰기 실패·비활성', evidence + 'docs/b4-1-monitor.md#L193-L208'],
      ['monitor 검증 · 작업 18', evidence + 'docs/b4-1-monitor.md#L280-L289'],
      ['회귀 기록 · b4-1-cron §4 · journal 실행 기록, 종료 코드 미기록, 미실행 판단', cronEvidence],
    ],
  },
  '9': {
    act: 'C막',
    question: '1분마다 한 줄씩 쌓이는 기록은 왜 끝없이 커지지 않을까?',
    message: [
      '기록 정리는 ', { tag: 'b', text: 'logrotate' }, '가 맡는다. 하루에 한 번 systemd 타이머가 깨우면 크기를 보고, ',
      { tag: 'b', text: '9 MiB 이상일 때만' }, ' 이름을 한 칸씩 밀어 최대 10개만 남긴다.',
    ],
    source: '7강 구조도 1·3 · 운영 실측 S8·S10-A·S10-B · 격리 회귀 기록 작업 21',
    evidence: [
      ['7강 구조도 1·3 · 검사와 순환', scheduling],
      ['실측 S8 · 운영 로그 크기 173,897 B', screenshot('S8-monitor-log-2026-11-18')],
      ['실측 S10-A · logrotate 설정과 타이머', screenshot('S10-A-logrotate-config-2026-11-18')],
      ['실측 S10-B · 운영 타이머 실행과 logrotate -d 출력', screenshot('S10-B-logrotate-verification-2026-11-18')],
      ['회귀 기록 · 격리 시험 log-rotation 작업 21', evidence + 'docs/b4-1-log-rotation.md#L186-L203'],
    ],
  },
  '10': {
    act: '',
    question: '이제 처음 질문에 내 말로 답할 수 있을까?',
    message: '“관리자가 계속 지켜보지 않아도, Linux 서버는 어떻게 안전하게 실행되고 스스로 상태를 점검해 기록할까?” — 장면 1의 그림에 모든 불이 켜졌다.',
    source: '장면 1의 구조 · 1강 시각자료 ① · 접속·설정·실행·관찰·기록·관리',
    evidence: [['1강 시각자료 ① · Mac과 Ubuntu 구조', server]],
  },
} as const;

export type PilotSceneId = keyof typeof sceneCopy;

export const intro = {
  code: 'B4-1',
  title: '컴퓨터가 알아서 자기 상태를 점검하게 만들기',
  question: '관리자가 계속 지켜보지 않아도, Linux 서버는 어떻게 안전하게 실행되고 스스로 상태를 점검해 기록할까?',
  goals: [
    '누가 어디로 접속하고, 누가 어떤 폴더를 열 수 있는지 설명한다.',
    '제공 Agent가 정상 실행되려면 무엇이 필요한지 설명한다.',
    'monitor.sh가 무엇을 보고 장애와 경고를 가르는지 설명한다.',
    'cron과 logrotate가 서로 다른 일을 한다는 것을 설명한다.',
  ],
  flow: 'A 안전한 바탕(1~3) → B 실행과 판정(4~6) → C 사람 없이 계속(7~9) → 전체 복귀(10)',
};

export const ui = {
  local: '비공개 로컬 미리보기',
  evidence: '근거',
  simulation: '시뮬레이션',
  concept: '개념',
  input: '시험 입력',
  regression: '회귀 기록',
  expandStructure: '전체 구조 펼치기',
  collapseStructure: '전체 구조 접기',
  unknown: '대기',
  play: '재생',
  pause: '일시정지',
  resume: '재개',
  reset: '초기화',
  step: '한 단계',
  reduced: '모션 감소 설정 · 한 단계 이동',
  playback: '재생 조작',
};

export const diagram = {
  mac: '교육장 Mac (macOS)',
  terminal: '터미널',
  orb: 'OrbStack',
  ubuntu: 'Ubuntu 24.04.5 · b4-lab',
  measurement: '실측 S1',
  connections: { connection: '접속', setting: '설정', execution: '실행', observation: '관찰', record: '기록', management: '관리' },
  actA: 'A 안전한 바탕',
  actB: 'B 실행과 판정',
  actC: 'C 사람 없이 계속',
  external: '외부 (20022 / 15034)',
  firewall: 'UFW',
  ports: 'sshd · Agent 포트',
  account: '계정',
  group: '그룹',
  folders: 'upload_files · api_keys · 로그 폴더',
  env: '환경변수',
  agent: 'Agent',
  monitor: 'monitor.sh',
  cron: 'cron',
  log: 'monitor.log',
  logrotate: 'logrotate',
  timer: 'systemd 타이머',
  extra: 'CPU/MEM/DISK · UFW',
};

export const accessCopy = {
  member: '소속',
  nonMember: '소속 없음',
  test: 'agent-test는 upload_files에는 들어가지만 api_keys와 로그 폴더에서는 거절된다.',
  membersEvidence: '실측 S3-A',
  entries: { rw: '읽기·쓰기 (R/W)', denied: '거부' },
  groups: { common: 'agent-common', core: 'agent-core' },
  accounts: ['agent-admin', 'agent-dev', 'agent-test'],
  folders: ['upload_files', 'api_keys', '/var/log/agent-app'],
};

export const bootCopy = {
  manual: '검증할 때 수동 실행',
  ready: 'Agent READY',
  listen: '0.0.0.0:15034 LISTEN',
  mismatch: 'Key Path Mismatch. Expected: /opt/agent-app/api_keys',
  stopped: '실행 중단',
  evidence: '실측 S5-A·S5-B',
};

export const healthCopy = {
  running: { process: 'PID 180046 · 180047', port: '주인 PID 180047' },
  stopped: { process: '찾은 PID 없음', port: '15034 LISTEN 없음' },
} as const;

export const recordExamples = {
  running: {
    basis: '실측 S6-A',
    fields: ['[2026-11-18 16:20:45]', 'PID:180047', 'CPU:4.2% MEM:4.0% DISK_USED:0.2%'],
    console: [
      '[OK] PROCESS … pid=[180046 180047]',
      '[OK] PORT tcp/15034 LISTEN on 0.0.0.0 … owner pid=[180047] …',
      '[OK] CPU usage=4.2% (threshold 20%)',
      '[INFO] SUMMARY result=HEALTHY exit=0 fail=0 pending=0 warning=0 …',
    ],
    exit: 0,
  },
  stopped: {
    basis: '실측 S6-B',
    fields: ['[2026-11-18 16:25:33]', 'PID:N/A', 'CPU:0.0% MEM:3.3% DISK_USED:0.2%'],
    console: [
      '[FAIL] PROCESS no process matches pattern …',
      '[FAIL] PORT tcp/15034 not LISTEN',
      '[OK] CPU usage=0.0% (threshold 20%)',
      '[INFO] SUMMARY result=UNHEALTHY exit=1 fail=2 pending=0 warning=0 …',
    ],
    exit: 1,
  },
} as const satisfies Record<AgentState, { basis: string; fields: readonly [string, string, string]; console: readonly string[]; exit: number }>;

export const cronCopy = {
  crontab: '* * * * * MONITOR_TRIGGER=cron /opt/agent-app/bin/monitor.sh >/dev/null 2>&1',
  tail: [
    { minute: '18:29', line: '[2026-11-18 18:29:02] PID:N/A CPU:0.0% MEM:3.1% DISK_USED:0.2%' },
    { minute: '18:30', line: '[2026-11-18 18:30:02] PID:N/A CPU:0.0% MEM:3.0% DISK_USED:0.2%' },
    { minute: '18:31', line: '[2026-11-18 18:31:03] PID:N/A CPU:0.0% MEM:3.1% DISK_USED:0.2%' },
  ],
  noExitRecord: '이번 구성에서 cron은 종료 코드를 기록하지 않음',
  missDiagnosis: 'monitor.log 새 줄 없음 + journal CRON … CMD 없음 — 회귀 기록(b4-1-cron §4)',
};

export const cronScenarioCopy = {
  normal: {
    label: '정상', check: '점검 → HEALTHY', exitBasis: '해석', lineBasis: '회귀 기록',
    noLine: '', evidence: ['+1줄·종료 코드 미기록 = 회귀 기록', '이번 분 exit 0 = 해석'],
  },
  'agent-down': {
    label: 'Agent 꺼짐', check: '점검 → UNHEALTHY', exitBasis: '설정', lineBasis: '실측 S9 모양',
    noLine: '', evidence: ['기록 모양 = 실측 S9 · exit 1 = 설정', 'cron은 장애로 해석하거나 복구하지 않음'],
  },
  'early-stop': {
    label: '기록 전 멈춤', check: '설정·도구 문제로 자원 점검 전 중단', exitBasis: '회귀 기록', lineBasis: '회귀 기록',
    noLine: '기록 단계까지 가지 않음', evidence: ['회귀 기록 · monitor 검증 §5 시험 9', '10/10 exit 2'],
  },
  'log-fail': {
    label: '기록 실패', check: '점검 완료 · 쓰기 실패', exitBasis: '회귀 기록', lineBasis: '회귀 기록',
    noLine: '파일에 쓰지 못함', evidence: ['회귀 기록 · 작업 11 시험 9·10 · 작업 18', 'Agent가 없으면 exit 1 우선', '쓰기 오류 출력은 /dev/null로 보냄'],
  },
  'cron-miss': {
    label: 'cron 미실행', check: 'monitor.sh가 실행되지 않음', exitBasis: '해석', lineBasis: '해석',
    noLine: '종료 코드도 없음', evidence: ['monitor.log 새 줄 없음 +', 'journal CRON … CMD 없음', '회귀 기록(b4-1-cron §4)'],
  },
} as const satisfies Record<CronCase, { label: string; check: string; exitBasis: string; lineBasis: string; noLine: string; evidence: readonly string[] }>;

export function cronMinuteCopy(scenario: CronCase) {
  const outcome = cronResult(scenario);
  const copy = cronScenarioCopy[scenario];
  const pid = outcome.pid === 'number' ? 'PID:<Agent PID>' : outcome.pid === 'N/A' ? 'PID:N/A' : null;
  return {
    ...copy,
    ...outcome,
    pid,
    sample: pid ? `[2026-11-18 18:32:··] ${pid} CPU:…% MEM:…% DISK_USED:…%` : null,
  };
}

export const rotationCopy = {
  operation: '운영 환경 b4-lab',
  isolated: '격리 시험 Machine',
  under: '9 MiB 미만',
  boundary: '9 MiB 이상',
  direct: '격리 시험은 타이머가 아닌 직접 실행',
  noop: '아무것도 하지 않는다 — 순환 없음이 정상',
  limit: '타이머가 돌 때만 확인 · 실시간 최대 크기 보장 아님',
  output: [
    'rotating pattern: …/monitor.log  9437184 bytes (9 rotations)',
    'considering log /var/log/agent-app/monitor.log',
    'log does not need rotating',
    "(log size is below the 'size' threshold)",
  ],
} as const;

export const recapTopics = [
  { id: '1', mark: '①', title: '누가 어디로 접속하고, 누가 어떤 폴더를 여는가',
    check: '“방화벽 허용”과 “기다리는 프로그램”을 구분했는가 · 거부되는 칸을 말했는가', scenes: [2, 3] },
  { id: '2', mark: '②', title: 'Agent가 READY가 되려면',
    check: '다섯 관문 중 앞 장면과 이어지는 것을 셋 이상 말했는가', scenes: [4] },
  { id: '3', mark: '③', title: 'monitor.sh는 무엇으로 장애와 경고를 가르나',
    check: '포트 주인 확인 · 경고는 종료 코드를 바꾸지 않음 · 한 줄 기록을 말했는가', scenes: [5, 6, 7] },
  { id: '4', mark: '④', title: 'cron과 logrotate는 무엇이 다른가',
    check: '누가 실행하고(매분·매일), 누가 쓰고, 누가 정리하는지 말했는가', scenes: [8, 9] },
] as const;

const connectionCopy = {
  '20022': {
    result: '두 관문을 지나 SSH 서버가 배너로 대답했다 — 로그인 성공은 아니다',
    detail: '연결·배너 = 실측 S1·S2 · 사용자 인증과 로그인은 시험하지 않음 · Root 원격 로그인 차단 = 설정 S1',
    basis: '실측 S1·S2',
  },
  '15034-running': {
    result: '두 관문을 지나 Agent에 연결됐다',
    detail: '회귀 기록(2026-11-14) · 제출 화면(S2)의 연결 시험 대상은 아니었다',
    basis: '회귀 기록',
  },
  '15034-stopped': {
    result: '방화벽은 통과했지만, 기다리는 프로그램이 없어 연결이 거부됐다',
    detail: '회귀 기록(2026-11-14) · 방화벽 허용과 프로그램 대기는 별개다',
    basis: '회귀 기록',
  },
  '15035': {
    result: '허용 목록에 없는 포트 — 연결 실패',
    detail: '연결 실패·허용 목록 = 실측 S2 · 방화벽 차단 판단 = 해석 · 회귀 기록에서는 시간 초과',
    basis: '실측 S2',
  },
  '22': {
    result: '허용 목록에 없는 포트 — 연결 실패. SSH는 20022에서 기다린다',
    detail: '연결 실패·허용 목록 = 실측 S2 · sshd 20022 = 실측 S1 · 방화벽 차단 판단 = 해석',
    basis: '실측 S2',
  },
} as const;

export function connectionCaseCopy(port: Port, agent: AgentState) {
  return connectionCopy[port === 15034 ? `15034-${agent}` as const : port];
}

export const verdictLabels = { 0: 'HEALTHY', 1: 'UNHEALTHY', 2: 'MONITOR_ERROR' } as const;
