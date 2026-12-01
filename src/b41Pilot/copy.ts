// Screen copy: content/mission-stories/main-m07/story-s1-v0.1.md, S1 r1 (0f531f1).
// Scene positions and edge labels follow design-s1-v0.1.md §4.
// Pilot navigation, controls, and provenance labels follow the Owner's S2-P1 instructions.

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
    position: '교육장 Mac → OrbStack → Ubuntu',
    question: '이번 미션의 서버는 어디에 있고, 무엇으로 이루어져 있을까?',
    message: 'Mac에서 관리자 권한(sudo)이 없어도 Ubuntu 안에서는 서버를 설정할 수 있다. 둘은 서로 다른 컴퓨터 환경이다.',
    evidence: [['1강 시각자료 ① · Mac과 Ubuntu 구조', server], ['실측 S1', finalEvidence]],
  },
  '3': {
    act: 'A막',
    position: '계정 ─ 그룹 ─ 폴더',
    question: '같은 서버에 들어온 세 계정은 왜 열 수 있는 폴더가 다를까?',
    message: 'Linux는 계정을 그룹에 넣고, 폴더마다 어느 그룹에게 문을 열어 줄지 정한다.',
    evidence: [['3강 §3-2 · 사용자·그룹 관계도 / 실측 S3-A', permissions], ['회귀 기록 · RW matrix', regression]],
  },
  '4': {
    act: 'B막',
    position: '환경변수 → Agent',
    question: '제공 Agent는 무엇을 확인한 뒤에야 "준비 완료(READY)"가 될까?',
    message: 'Agent는 다섯 관문을 스스로 검사하고, 모두 통과해야 Agent READY가 되어 15034번에서 기다리기 시작한다.',
    evidence: [['4강 §6-8·§9-4 · 환경변수 전달과 Boot Sequence / 실측 S5-A·S5-B', boot], ['회귀 기록 · 파일 경로 시험', finalEvidence]],
  },
  '5': {
    act: 'B막',
    position: 'monitor.sh가 Agent를 관찰',
    question: 'monitor.sh는 Agent가 "살아 있다"는 것을 무엇으로 판정할까?',
    message: 'Agent는 점검을 받는 쪽이고, monitor.sh는 점검을 하는 쪽이다.',
    evidence: [['5강 §1-2·§3-1 · 관찰 관계와 Health Check 결정도 / 실측 S6-A·S6-B', health], ['monitor.sh · 종료 코드 판정', monitor]],
  },
  '8': {
    act: 'C막',
    position: 'cron → monitor.sh 실행',
    question: '아무도 터미널 앞에 없을 때, 누가 monitor.sh를 실행할까?',
    message: 'cron이 하는 일은 "실행해라"까지다. 점검하고 monitor.log에 한 줄을 쓰는 것은 monitor.sh 자신이다.',
    evidence: [['7강 §2-2·§5-2 · cron 실행 흐름 / 실측 S9', scheduling], ['monitor.sh · 기록 전 종료', monitor]],
  },
  '9': {
    act: 'C막',
    position: 'logrotate → monitor.log 관리',
    question: '1분마다 한 줄씩 쌓이는 기록은 왜 끝없이 커지지 않을까?',
    message: '기록 정리는 logrotate가 맡는다. logrotate는 하루에 한 번 systemd 타이머가 깨운다.',
    evidence: [['7강 §0-1·§9-2 · 검사와 순환 / 실측 S10-A·S10-B', scheduling], ['회귀 기록 · 격리 시험', regression]],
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
  unavailable: '원고만 — 파일럿 범위 밖',
  evidence: '근거',
  simulation: '시뮬레이션',
  concept: '개념',
  input: '시험 입력',
  regression: '회귀 기록',
  now: '지금:',
  expandStructure: '전체 구조 펼치기',
  collapseStructure: '전체 구조 접기',
  unknown: '대기',
  selection: '선택',
  play: '재생',
  pause: '일시정지',
  resume: '재개',
  reset: '초기화',
  nextStep: '한 단계 이동',
  reduced: '모션 감소 설정 · 한 단계 이동',
  playback: '재생 조작',
};

export const diagram = {
  mac: '교육장 Mac (macOS)',
  macShort: 'Mac',
  terminal: '터미널',
  orb: 'OrbStack',
  ubuntu: 'Ubuntu 24.04.5 · b4-lab',
  ubuntuShort: 'Ubuntu',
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

export const layers = {
  mac: '교육장 Mac 터미널에서 orb -m b4-lab …을 입력한다.',
  orb: 'OrbStack은 Mac에서 입력한 명령을 Ubuntu로 전달한다.',
  ubuntu: '명령이 실제로 실행되는 곳은 Ubuntu 안이다. 관리자 권한(sudo)으로 서버를 설정하는 곳도 여기다.',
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
  sequence: 'Boot Sequence',
  manual: '검증할 때 수동 실행',
  prompt: '과제 설명대로 키 경로에 파일을 주면?',
  directory: '폴더 경로',
  file: '파일 경로',
  stage: ['계정 확인', '환경변수 5개', '키 파일', '포트 15034 비어 있음', '로그 폴더 쓰기'],
  pass: 'OK',
  fail: 'FAIL',
  skipped: 'Skipped · 건너뜀',
  ready: 'Agent READY',
  listen: '0.0.0.0:15034 LISTEN',
  mismatch: 'Key Path Mismatch. Expected: /opt/agent-app/api_keys',
  stopped: '실행 중단',
  evidence: '실측 S5-A·S5-B',
  variables: 'AGENT_HOME · AGENT_PORT · AGENT_UPLOAD_DIR · AGENT_KEY_PATH · AGENT_LOG_DIR',
};

export const healthCopy = {
  prompt: 'Agent 실행 중 / 종료 후',
  process: '① 프로세스 찾기',
  port: '② 포트 주인 확인',
  case: {
    running: { name: '실행 중', process: 'OK — PID 180046·180047', port: 'OK — 소켓 주인 PID 180047', verdict: 'HEALTHY', evidence: '실측 S6-A' },
    stopped: { name: '종료 후', process: 'PROCESS FAIL', port: 'PORT FAIL — 15034 LISTEN 없음', verdict: 'UNHEALTHY', evidence: '실측 S6-B' },
  },
  other: '기타 점검 · 장면 6에서',
  script: '종료 코드 0·1·2의 뜻은 monitor.sh가 정한 약속이다.',
  order: 'FAIL·PENDING → 1 · ERROR → 2 · 그 외 → 0',
};

export const cronCopy = {
  timeline: '분 단위 시간축',
  time: ['18:26', '18:27', '18:28', '18:29'],
  crontab: 'agent-admin의 cron 목록',
  outcome: '실행 결과',
  scenario: {
    normal: 'exit 0 · 로그 +1줄',
    missing: 'exit 1 · Agent 없음 · 로그 +1줄',
    early: '설정·도구 오류로 조기 종료 · 로그 +0줄',
    missed: 'cron 미실행 · 로그 +0줄',
  },
  call: 'monitor.sh(agent-admin)',
  missed: 'cron이 실행하지 않음',
  stops: '자원 점검 전에 멈춘 실행',
  pid: 'PID:N/A는 Agent를 찾지 못했다는 신호다. cron 성공의 증거 아님.',
  console: '화면 출력 → /dev/null',
  noRecovery: 'cron은 이 종료 상태를 기록하거나 자동으로 복구하지 않는다.',
  evidence: '실측 S9',
  recorded: '로그 2760줄, 약 1분 간격',
  total: (lines: number) => '로그 +' + lines + '줄',
};

export const rotationCopy = {
  before: '순환 전',
  after: '순환 후',
  full: '9 MiB 이상',
  fresh: '새 monitor.log',
  empty: '비어 있음',
  oldest: '이전 monitor.log.9',
  deleted: '삭제',
  prompt: '운영 환경 / 격리 시험',
  operation: '운영 환경 b4-lab',
  isolated: '격리 시험 Machine',
  size: '크기 확인',
  under: '9 MiB 미만',
  boundary: '9 MiB',
  over: '9 MiB 초과',
  check: '00:00 타이머',
  day: (step: number) => step + '일째',
  noop: '아무것도 하지 않는다',
  observed: '9437184 bytes (9 rotations) → does not need rotating',
  evidence: '실측 S10-A·S10-B',
  completed: '활성 1개 + 보관본 9개 · 가장 오래된 것은 지운다.',
  regression: '연속 순환 후 파일 10개 유지, 순환 중 기록 손실 없음',
  limit: '크기는 타이머가 돌 때만 확인하므로 실시간 최대 크기 보장 아님.',
};
