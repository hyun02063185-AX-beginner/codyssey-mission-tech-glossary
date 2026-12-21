// Source links stay pinned to the mission evidence revision.
import { cronResult, type AgentState, type CronCase, type Port } from './simulation';
import { screenCopy } from './screenCopy';

const evidence = 'https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1/blob/76571114afaa03983cab33016fa9b5d047e1a6e2/';
const lesson = (file: string) => evidence + 'docs/learning/' + file + '.md';
const server = lesson('01-server-overview');
const permissions = lesson('03-users-groups-permissions-acl');
const boot = lesson('04-env-agent-runtime');
const health = lesson('05-monitor-health-check');
const scheduling = lesson('07-cron-logrotate');
const practice = 'https://github.com/hyun02063185-AX-beginner/Codyssey_B4-1/blob/fe0207567cbcbcddaed9261bf4fe76b84c1794f4/docs/peer-review.md';
const regression = evidence + 'docs/evidence/task22-closeout-regression.txt';
const finalEvidence = evidence + 'docs/b4-1-final-evidence.md';
const monitor = evidence + 'bin/monitor.sh';
const cronEvidence = evidence + 'docs/b4-1-cron.md#L80-L90';
const screenshot = (name: string) => evidence + 'docs/evidence/screenshots/' + name + '.png';

export const requirementSources = [
  ['요구사항 정합성 문서', evidence + 'docs/b4-1-official-alignment.md'],
  ['수행 내역서', finalEvidence],
] as const;

export const acts = [
  { id: 'A', title: 'A 환경 구축', start: 0, end: 4 },
  { id: 'B', title: 'B 실행', start: 5, end: 6 },
  { id: 'C', title: 'C 모니터링 개발', start: 7, end: 9 },
  { id: 'D', title: 'D 자동화', start: 10, end: 11 },
] as const;

export type PilotSceneId = keyof typeof screenCopy;
export const sceneIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;
export const scenes = sceneIds.map(id => ({ id, title: screenCopy[id].title,
  step: id === 13 ? null : id - 1,
  part: acts.find(({ start, end }) => id - 1 >= start && id - 1 <= end)?.id,
}));

export const sceneEvidence = {
  1: {
    source: '1강 시각자료 ① · Ubuntu 24.04.5 실측 S1 · 환경 문서 §9 사전검증 · 공식 요구사항 대조',
    evidence: [
      ['1강 시각자료 ① · Mac과 Ubuntu 구조', server],
      ['실측 S1', finalEvidence],
      ['환경 문서 §9 · systemd, sudo, x86-64 사전검증', evidence + 'docs/orbstack-environment.md#9-기본-실행환경-사전검증-기록'],
      ['공식 필수 요구사항 대조', evidence + 'docs/b4-1-official-alignment.md'],
    ],
  },
  2: {
    source: '2강 §4~§6·§10~§11 · 20022 LISTEN·22 없음 실측 S1 · 배너 실측 S1·S2 · root 차단 설정 S1·환경 문서 §10',
    evidence: [
      ['2강 §4~§6·§10~§11 · SSH와 UFW', lesson('02-ssh-ufw')],
      ['실측 S1·S2 · LISTEN 및 SSH 배너', finalEvidence],
      ['환경 문서 §10 · root 원격 로그인 차단', evidence + 'docs/orbstack-environment.md#10-ssh-20022-구성-및-검증-기록'],
    ],
  },
  3: {
    source: '2강 §3-1 판단 흐름·세 가지 성공·§8 기본 정책 · UFW = 실측 S2 · LISTEN = 실측 S1·S5-B · 응답 통신 허용 = UFW 일반 동작(이번 실습에서 시험하지 않음)',
    evidence: [
      ['2강 §3-1 판단 흐름 · SSH와 UFW', lesson('02-ssh-ufw')],
      ['2강 §8 · 기본 정책 deny (incoming)·allow (outgoing)와 허용 규칙', lesson('02-ssh-ufw') + '#8-b4-1에서는-어떤-통신을-허용했을까'],
      ['실측 S1·S2·S5-B · 배너·허용 규칙·Agent LISTEN', finalEvidence],
      ['회귀 기록 · 15034 연결·거부 및 차단 포트 시간 초과', regression],
      ['설정 S1 · Root 원격 로그인 차단(permitrootlogin no)', finalEvidence],
    ],
  },
  4: {
    source: '3강 §2~§4·§14 · 공식 계정·그룹 구성 · 소속 실측 S3-A · sudo 및 ufw status 예외 회귀 기록 · 계정 역할·이름≠권한 = 3강 §2-1 · monitor.sh 750 = 3강·최종 내역서 §2.6',
    evidence: [
      ['3강 §2~§4·§14 · 계정과 그룹', permissions],
      ['3강 §2-1 · 세 계정의 역할, 이름과 권한은 다름', permissions + '#2-1-b4-1에서-만든-세-사용자'],
      ['실측 S3-A 및 최종 내역서 §2.3 · 소속과 조회 권한', finalEvidence],
      ['공식 필수 요구사항 대조', evidence + 'docs/b4-1-official-alignment.md'],
    ],
  },
  5: {
    source: '3강 §3-2 관계도·§10 폴더 표 · 소속 실측 S3-A · 소유 그룹·권한 실측 S3-B1 · 결과 회귀 기록 · 3강 §11 · 실측 S3-B2 · API Key 분리 = 4강 §7',
    evidence: [
      ['3강 §3-2 관계도 및 §10 폴더 표', permissions],
      ['실측 S3-A·S3-B1 · 소속·소유 그룹·권한 2770', finalEvidence],
      ['회귀 기록 · 계정별 RW matrix', regression],
      ['회귀 기록 · agent-admin만 sudo로 ufw status 조회 가능(STEP 8)', evidence + 'docs/b4-1-monitor.md#작업-19-ufw-상태-점검과-최소-권한'],
      ['3강 §11 · 기본 ACL과 실측 S3-B2', permissions + '#11-acl은-무엇일까'],
      ['4강 §7 · 키 파일과 접근 권한', boot + '#7-키-파일과-접근-권한'],
      ['수행 내역서 §2.6 · monitor.sh 권한 750', finalEvidence],
    ],
  },
  6: {
    source: '4강 §1~§7·구조도 1 · 설정 S4 · 키 경로 회귀 기록 · B4 Agent 실행 기록 · bin/monitor.sh · 키 파일 root:agent-core 0640·내용 출력 금지 = 최종 내역서 §2.4·4강 §7-4·§7-5',
    evidence: [
      ['4강 §1~§7 · 환경변수 전달', boot],
      ['설정 S4 및 최종 내역서 §3 · 환경변수와 키 경로', finalEvidence],
      ['B4 Agent 실행 기록 · 실행용 셸', evidence + 'docs/b4-1-agent-runtime.md'],
      ['bin/monitor.sh · 스크립트에서 설정 파일 직접 읽기', monitor + '#L107-L141'],
      ['4강 §7 · 키 파일 경로·권한·실습 문자열·비밀값 출력 금지', boot + '#7-키-파일과-접근-권한'],
    ],
  },
  7: {
    source: '4강 구조도 2·§7-3 · 폴더 실측 S5-A·S5-B · 파일 경로·키 파일 없음 회귀 기록(시도 1·2) · 환경변수 설정 S4 · 3단계 출력 = Agent 실행 기록 · READY 이후 동작 = Agent 실행 기록 작업 17·4강 실행 출력(순환 그래프는 개념도)',
    evidence: [
      ['4강 구조도 1·2 · 환경변수 전달과 Boot Sequence', boot],
      ['실측 S5-A·S5-B · 수동 실행과 포트 대기', finalEvidence],
      ['회귀 기록 · 최종 내역서 §3 파일 경로 시도 1', finalEvidence],
      ['설정 S4 · 환경변수 5개', finalEvidence],
      ['B4 Agent 실행 기록 · 시도 1~3, 3단계 출력, READY 이후 Worker·순환 부하·agent_app.log', evidence + 'docs/b4-1-agent-runtime.md'],
    ],
  },
  8: {
    source: '5강 §3-1 구조도 2 · 값 실측 S6-A·S6-B · 판정 순서 설정 verdict() · 공식 정합성 수정 · 회귀 기록 · 점검 범위·소유권·ufw status 권한 = 최종 내역서 §2.6~§2.8',
    evidence: [
      ['5강 §3-1 · Health Check 결정도', health],
      ['실측 S6-A·S6-B · 프로세스·포트·기타 점검 및 집계', finalEvidence],
      ['설정 · monitor.sh verdict() 종료 코드 판정', monitor + '#L93-L100'],
      ['설정 · 설정 확인 실패는 점검 전 exit 2', monitor + '#L107-L141'],
      ['공식 정합성 수정 · monitor.sh 소유자와 권한', evidence + 'docs/b4-1-official-alignment.md'],
      ['최종 내역서 §2.6~§2.8 · 점검 범위, 소유권, ufw status 조회 권한', finalEvidence],
    ],
  },
  9: {
    source: '6강 구조도 1·5강 구조도 2 · 기준·판정 순서 설정 monitor.sh · 값과 조합의 근거는 그림에 표시',
    evidence: [
      ['6강 구조도 1 · 자원 사용률과 경고', lesson('06-resources-logging')],
      ['실습안내서 STEP 8 · 경고 임계값 변경', practice + '#step-8-장애와-경고-판정'],
      ['실측 S6-A·S6-B 및 시험 입력 S7-C·S7-D', finalEvidence],
      ['회귀 기록 · UFW 비활성 + Agent 실행 중', evidence + 'docs/b4-1-monitor.md#작업-19-ufw-상태-점검과-최소-권한'],
      ['설정 · 반올림 전 값이 기준을 넘는지 비교', monitor + '#L309'],
      ['설정 · 종료 코드 판정 순서', monitor + '#L93-L100'],
    ],
  },
  10: {
    source: '5강 구조도 3 · 실측 S6-A·S6-B(임시 로그) · 운영 형식·권한 실측 S8 · 줄 없음 예외 설정 · bin/monitor.sh · 회귀 기록 · agent_app.log = Agent 실행 기록 · logrotate 대상 = 설정 파일·최종 내역서 §5',
    evidence: [
      ['5강 구조도 3 · 점검 결과 3종', health],
      ['실측 S9 · 운영 로그 누적', screenshot('S9-cron-2026-11-18')],
      ['실습안내서 STEP 9 · 운영 로그 확인', practice + '#step-9-로그-기록'],
      ['실측 S6-A · 실행 중 콘솔과 종료 코드', screenshot('S6-A-monitor-healthy-2026-11-18')],
      ['실측 S6-B · 종료 후 콘솔, 종료 코드, 두 임시 로그 줄', screenshot('S6-B-monitor-unhealthy-2026-11-18')],
      ['실측 S8 · 운영 monitor.log 형식과 권한(agent-admin:agent-core 660)', finalEvidence],
      ['설정 · 기록 시도와 종료', monitor + '#L336-L337'],
      ['설정 · 자원 점검 전 종료 조건', monitor + '#L107-L141'],
      ['회귀 기록 · 로그 쓰기 실패와 기록 전 중단', regression],
      ['최종 내역서 §5 · agent_app.log는 순환 대상 아님', finalEvidence],
    ],
  },
  11: {
    source: '7강 구조도 2 · 12:00~12:03 이해용 시간 흐름 · 18:26~18:31 로그 실측 S9 · 7강 §4-6 · cron 기록 §3.1',
    evidence: [
      ['7강 §5 · 종료 상태와 로그', scheduling + '#5-cron-monitorsh-로그의-관계'],
      ['실습안내서 · 환경 구축 및 STEP 10', practice],
      ['실측 S9 · cron 등록과 기록', screenshot('S9-cron-2026-11-18')],
      ['monitor.sh · 기록 규칙', monitor + '#L36-L46'],
      ['monitor.sh · 종료 판정', monitor + '#L93-L100'],
      ['monitor.sh · 도구와 설정 검사', monitor + '#L107-L141'],
      ['monitor.sh · 기록 시도와 종료', monitor + '#L336-L337'],
      ['monitor 검증 §5 시험 9 · 잘못된 설정 10/10 exit 2', evidence + 'docs/b4-1-monitor.md#L129-L145'],
      ['monitor 검증 · 작업 11 시험 9·10 · 로그 쓰기 실패·비활성', evidence + 'docs/b4-1-monitor.md#L193-L208'],
      ['monitor 검증 · 작업 18', evidence + 'docs/b4-1-monitor.md#L280-L289'],
      ['회귀 기록 · b4-1-cron §4 · journal 실행 기록, 종료 코드 미기록, 미실행 판단', cronEvidence],
      ['7강 §4-6 · cron 실행 환경', scheduling],
      ['cron 기록 §3.1 · 환경 관찰', evidence + 'docs/b4-1-cron.md#L68-L79'],
    ],
  },
  12: {
    source: '7강 구조도 1·3 · 운영 실측 S8·S10-A·S10-B · 격리 회귀 기록 작업 21 · 7강 §7·§8·§10-2',
    evidence: [
      ['7강 구조도 1·3 · 검사와 순환', scheduling],
      ['실습안내서 STEP 11 · 1KiB 격리 시연', practice + '#step-11-logrotate'],
      ['실측 S8 · 운영 로그 크기 173,897 B', screenshot('S8-monitor-log-2026-11-18')],
      ['실측 S10-A · logrotate 설정과 타이머', screenshot('S10-A-logrotate-config-2026-11-18')],
      ['실측 S10-B · 운영 타이머 실행과 logrotate -d 출력', screenshot('S10-B-logrotate-verification-2026-11-18')],
      ['회귀 기록 · 격리 시험 log-rotation 작업 21', evidence + 'docs/b4-1-log-rotation.md#L186-L203'],
      ['7강 §7·§8·§10-2 · 순환 기준과 계산', scheduling],
    ],
  },
  13: {
    source: 'Owner 승인 인포그래픽 · STEP 0~11 전체 정리 · 미션 필수 요구사항',
    evidence: [['1강 시각자료 ① · Mac과 Ubuntu 구조', server], ['공식 필수 요구사항 대조', evidence + 'docs/b4-1-official-alignment.md']],
  },
} as const;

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

export const accessCopy = {
  member: '소속',
  nonMember: '소속 없음',
  test: 'agent-test는 upload_files에만 접근할 수 있습니다.',
  membersEvidence: '실측 S3-A',
  entries: { rw: '읽기·쓰기 (R/W)', denied: '접근 거부' },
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
  running: { process: 'PID 180046 · 180047', port: '포트 사용 프로세스 PID 180047' },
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
  noop: '기준 크기 미만 · 순환하지 않음(정상)',
  limit: '크기는 하루 한 번만 확인하므로 실시간으로 최대 크기를 보장하지는 않습니다.',
  fillView: '처음부터 채우기',
  cycleView: '한 번 순환',
  fillSource: '보관본이 없는 상태부터의 이해용 예시 · 최대 10개 유지는 격리 회귀 기록 작업 21 · 묶음당 약 석 달은 추정치',
  fillNote: '#번호는 몇 번째로 채워진 9 MiB 묶음인지를 뜻합니다. 같은 묶음이 순환할 때마다 .1 → .9로 이동하고, 10번째 순환에서 삭제됩니다.',
  output: [
    'rotating pattern: …/monitor.log  9437184 bytes (9 rotations)',
    'considering log /var/log/agent-app/monitor.log',
    'log does not need rotating',
    "(log size is below the 'size' threshold)",
  ],
} as const;

export function rotationFillMessage(state: { step: number; filled: boolean; rotations: number; active: number; deleted: number | null }) {
  if (state.step === 0) return '처음 상태 · 보관본은 없고, 빈 monitor.log에 #1 묶음을 기록하기 시작합니다.';
  if (state.filled) return `monitor.log에 #${state.active} 묶음이 쌓여 9 MiB에 이르렀습니다. 다음 하루 1회 검사에서 순환합니다.`;
  if (state.deleted !== null) return `순환 ${state.rotations}회 · 가장 오래된 .9(#${state.deleted} 묶음)를 삭제하고, 나머지를 한 칸씩 옮기고, #${state.rotations} 묶음을 .1로 옮긴 뒤 새 monitor.log를 만듭니다. 이후 순환마다 하나씩 삭제되어 최대 10개를 유지합니다.`;
  if (state.rotations === 9) return '순환 9회 · .1~.9가 모두 찼습니다. 활성 1개와 보관본 9개, 최대 10개입니다. 다음 순환부터 가장 오래된 .9를 삭제합니다.';
  return `순환 ${state.rotations}회 · 기존 보관본을 한 칸씩 옮기고, 쓰던 #${state.rotations} 묶음을 .1로 옮긴 뒤 새 monitor.log를 만듭니다.`;
}

const connectionCopy = {
  '20022': {
    result: 'SSH 서버의 배너 응답을 확인했습니다. 로그인 성공을 뜻하지는 않습니다.',
    detail: '연결·배너 = 실측 S1·S2 · 사용자 인증과 로그인은 시험하지 않음 · Root 원격 로그인 차단 = 설정 S1',
    basis: '실측 S1·S2',
  },
  '15034-running': {
    result: 'Agent에 연결되었습니다.',
    detail: '회귀 기록(2026-11-14) · 제출 화면(S2)의 연결 시험 대상 아님',
    basis: '회귀 기록',
  },
  '15034-stopped': {
    result: '방화벽은 허용했지만, 연결을 대기하는 프로그램이 없어 연결이 거부되었습니다.',
    detail: '회귀 기록(2026-11-14) · 방화벽 허용 여부와 연결 대기 여부는 별개입니다.',
    basis: '회귀 기록',
  },
  '15035': {
    result: '허용 목록에 없는 포트로 연결에 실패했습니다.',
    detail: '연결 실패·허용 목록 = 실측 S2 · 방화벽 차단 판단 = 해석 · 회귀 기록에서는 시간 초과',
    basis: '실측 S2',
  },
  '22': {
    result: '허용 목록에 없는 포트입니다. SSH는 20022번에서 접속을 대기합니다.',
    detail: '연결 실패·허용 목록 = 실측 S2 · sshd 20022 = 실측 S1 · 방화벽 차단 판단 = 해석',
    basis: '실측 S2',
  },
} as const;

export function connectionCaseCopy(port: Port, agent: AgentState) {
  return connectionCopy[port === 15034 ? `15034-${agent}` as const : port];
}

export const verdictLabels = { 0: 'HEALTHY', 1: 'UNHEALTHY', 2: 'MONITOR_ERROR' } as const;
