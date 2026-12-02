import { useId, type ReactNode } from 'react';
import { accessCopy } from '../copy';
import { memberships } from '../simulation';
import { Arrow, ArrowMarkers } from './SceneDiagramParts';

export function StaticScene({ hint, children }: { hint: string; children: ReactNode }) {
  return <>
    <p className="b41-control-label">{hint}</p>
    <div className="b41-static-drawing">{children}</div>
  </>;
}

type MobileProps = { description: string };

function MobileDiagram({ description, height, children }: MobileProps & { height: number; children: ReactNode }) {
  return <svg className="b41-diagram b41-narrow" viewBox={`0 0 328 ${height}`} fontSize="14" role="img" aria-label={description}>
    {children}
  </svg>;
}

function Card({ x = 10, y, width = 308, height, tone, lines, mono }: {
  x?: number; y: number; width?: number; height: number;
  tone: 'carry' | 'later' | 'n-sel' | 'res-no' | 'res-pe' | 'node' | 'practice' | 'zone-3';
  lines: readonly string[]; mono?: boolean;
}) {
  const group = tone === 'carry' || tone === 'later' ? tone : undefined;
  return <g className={group}>
    <rect x={x} y={y} width={width} height={height} rx="8" className={group ? undefined : tone === 'n-sel' ? 'node n-sel' : tone}/>
    {lines.map((line, i) => <text key={line} x={x + 10} y={y + 23 + i * 21}
      fontSize={i === 0 ? 16 : 14} fontWeight={i === 0 ? 800 : undefined}
      className={i === 0 && mono ? 'mono' : i === 0 ? undefined : 'muted'}>
      {tone === 'carry' && line.startsWith('✓ ') ? <><tspan className="tick">✓ </tspan>{line.slice(2)}</> : line}
    </text>)}
  </g>;
}

export function SshDiagram({ description }: MobileProps) {
  const id = useId();
  return <MobileDiagram description={description} height={828}>
    <ArrowMarkers id={id} size={8}/>
    <text x="10" y="20" className="faint">이전 단계</text>
    <Card y={30} height={59} tone="carry" lines={['✓ STEP 0 · Linux 서버 b4-lab', 'systemd · sudo']}/>
    <text x="10" y="112" className="muted"><tspan className="mono">orb -m</tspan>은 실습용 관리 명령</text>
    <text x="10" y="133" className="muted">미션의 SSH 접속과 별개</text>
    <Card y={146} height={61} tone="node" lines={['관리자 컴퓨터', '이번 실습: 교육장 Mac']}/>
    <rect x="4" y="232" width="320" height="588" rx="12" className="zone-2 frame"/>
    <text x="16" y="256" fontWeight="800">Linux 서버 <tspan className="mono">b4-lab</tspan></text>
    <Arrow id={id} path="M164,207 V268" selected/>
    <Card x={38} y={274} width={280} height={81} tone="n-sel"
      lines={['20022 · SSH 서버(sshd)', '접속 대기(LISTEN) · 실측 S1', '응답 확인(배너) · 실측 S1·S2']}/>
    <text x="62" y="374" className="muted">로그인 성공을 뜻하지는 않음</text>
    <path d="M22,207 V221 H12 V569 H34" className="edge e-off" markerEnd={`url(#${id})`}/>
    <path d="M50,355 V493 H71 M50,411 H71" className="edge thin"/>
    <Card x={73} y={386} width={245} height={79} tone="res-no"
      lines={['✕ root 원격 로그인 차단', 'PermitRootLogin no · 설정 S1', '키를 등록해도 차단(환경 문서 §10)']}/>
    <Card x={73} y={476} width={245} height={62} tone="later"
      lines={['일반 계정의 로그인 방식', '이번 범위에서 정하지 않음']}/>
    <Card x={38} y={548} width={280} height={62} tone="node"
      lines={['22 · 기본 포트 · 실측 S1', '접속을 대기하는 프로그램 없음']}/>
    <Card x={38} y={620} width={280} height={62} tone="later"
      lines={['다른 포트 — 아직 제한하지 않음', '→ STEP 2 방화벽']}/>
    <Card x={15} y={691} width={303} height={115} tone="zone-3" lines={[
      '포트 변경의 의미와 한계 · 2강 §5',
      'SSH 접속을 20022번 포트로 한정',
      '포트 변경만으로는 보안이 충분하지 않음',
      '사용자 인증 · 관리자 권한 제한',
      '방화벽(STEP 2) · 업데이트',
    ]}/>
  </MobileDiagram>;
}

const accountRoles = ['운영 · 실행', '개발 · 수정', '권한 검증'] as const;

export function AccountsDiagram({ description }: MobileProps) {
  return <MobileDiagram description={description} height={790}>
    <text x="10" y="20" className="faint">이전 단계</text>
    <Card y={30} height={79} tone="carry" lines={[
      '✓ STEP 0 · Linux 서버', '✓ STEP 1 · SSH 20022 · root 차단', '✓ STEP 2 · 방화벽 20022·15034 허용',
    ]}/>
    <Card y={121} height={62} tone="practice" lines={['root', '일상 작업에 사용하지 않음']}/>
    <text x="10" y="210" fontWeight="800">일반 사용자 계정 3 · sudo 권한 없음</text>
    <text x="181" y="240" fontWeight="800">그룹 2 · 실측 S3-A</text>
    <g className="edge e-sel" style={{ strokeWidth: 2 }}>
      {memberships.flatMap((groups, user) => groups.map(group =>
        <path key={user + group} d={`M143,${274 + user * 63} C158,${274 + user * 63} 163,${group === 'common' ? 279 : 409} 179,${group === 'common' ? 279 : 409}`}/>))}
    </g>
    {accessCopy.accounts.map((account, i) => <Card key={account} y={251 + i * 63} width={133} height={52} tone="n-sel" lines={[account, accountRoles[i]]} mono/>)}
    <Card x={179} y={251} width={139} height={63} tone="n-sel" lines={['agent-common', 'admin · dev · test']} mono/>
    <Card x={179} y={383} width={139} height={63} tone="n-sel" lines={['agent-core', 'admin · dev']} mono/>
    <Card y={454} height={82} tone="node" lines={['agent-admin 예외', '방화벽 상태 조회(ufw status)만 허용', '→ STEP 8']}/>
    <Card y={547} height={112} tone="later" lines={[
      '디렉터리 접근 권한 → STEP 4', 'upload_files · api_keys', '/var/log/agent-app', '그룹별 접근 권한은 아직 정하지 않음',
    ]}/>
    <Card y={671} height={108} tone="later" lines={[
      'Agent 실행 계정 → STEP 6', '일반 사용자 계정으로 실행(공식)',
      'cron 실행 계정 → STEP 10', 'agent-admin 계정의 cron이 점검 실행',
    ]}/>
  </MobileDiagram>;
}

const destinations = [
  ['AGENT_HOME', '프로그램 기본 디렉터리 /opt/agent-app'],
  ['AGENT_PORT', '✓ 15034번 포트 · STEP 2'],
  ['AGENT_UPLOAD_DIR', '✓ upload_files · STEP 4'],
  ['AGENT_KEY_PATH', '✓ api_keys 디렉터리 · STEP 4'],
  ['AGENT_LOG_DIR', '✓ /var/log/agent-app · STEP 4'],
] as const;

export function EnvironmentDiagram({ description }: MobileProps) {
  const id = useId();
  return <MobileDiagram description={description} height={909}>
    <ArrowMarkers id={id} size={8}/>
    <text x="10" y="20" className="faint">이전 단계</text>
    <Card y={30} height={79} tone="carry" lines={[
      '✓ STEP 2 · 15034번 포트 허용', '✓ STEP 3 · 사용자와 그룹', '✓ STEP 4 · 디렉터리 3곳 권한',
    ]}/>
    <rect x="10" y="123" width="308" height="375" rx="12" className="zone-3 n-sel"/>
    <text x="20" y="149" fontWeight="800">설정 파일 1개 · 설정 S4 · 공식 환경변수 5개</text>
    <text x="20" y="173" className="mono" fontSize="16">/etc/default/agent-app</text>
    <text x="20" y="197" className="faint">값이 가리키는 대상</text>
    {destinations.map(([variable, target], i) => <Card key={variable} x={20} y={208 + i * 56} width={288}
      height={51} tone={i === 0 ? 'node' : 'carry'} lines={[variable, target]} mono/>)}

    <path d="M22,498 V689 H42" className="edge dash thin" markerEnd={`url(#${id})`}/>
    <Arrow id={id} path="M163,498 V512" selected/>
    <Card x={47} y={516} width={271} height={100} tone="node" lines={[
      '제공 Agent → STEP 6', '공식 · 코드를 수정하지 않음',
      '실행용 셸이 설정 파일을 읽어', '환경변수로 전달',
    ]}/>
    <Card x={47} y={629} width={271} height={82} tone="later" lines={[
      'monitor.sh → STEP 7·10', '스크립트가 설정 파일을 직접 읽음',
    ]} mono/>
    <Card y={723} height={82} tone="res-pe" lines={[
      'AGENT_KEY_PATH · STEP 6에서 확인', '키 값이 아니라 디렉터리 경로를 전달', '과제 설명(파일 경로)과 다름',
    ]}/>
    <Card y={816} height={82} tone="zone-3" lines={[
      '로그인할 때 자동으로 설정되는 값이 아님', '실행할 때 읽어야 환경변수가 됨', '→ STEP 10',
    ]}/>
  </MobileDiagram>;
}
