import { useId, useState } from 'react';
import { connectionCaseCopy } from '../copy';
import { connectionResult, ports, type AgentState, type Port } from '../simulation';

const description = '접속 대상 포트의 방화벽(UFW) 허용 여부와 연결 대기(LISTEN) 여부를 확인한 뒤 TCP 연결과 SSH 서버 응답을 확인합니다.';
const tcpLabels = { connected: '✓ 연결됨', refused: '✕ 연결 거부', failed: '✕ 연결 실패' };
const agents = [
  { id: 'running', title: '실행 중' },
  { id: 'stopped', title: '중지' },
] as const;

type DiagramProps = {
  port: Port;
  result: ReturnType<typeof connectionResult>;
  copy: ReturnType<typeof connectionCaseCopy>;
};

function ConnectionArrows({ id, size }: { id: string; size: number }) {
  return <defs>
    <marker id={id + '-on'} viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse"
      markerWidth={size} markerHeight={size} orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 Z" className="arrow-head selected"/>
    </marker>
    <marker id={id + '-off'} viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse"
      markerWidth={size} markerHeight={size} orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 Z" className="arrow-head"/>
    </marker>
  </defs>;
}

function gateRows(port: Port, result: DiagramProps['result']) {
  return [
    { label: '20022', selected: port === 20022, allowed: true, listener: 'sshd' },
    { label: '15034', selected: port === 15034, allowed: true,
      listener: port === 15034 && !result.listener ? '없음 (Agent 꺼짐)' : 'Agent' },
    { label: '그 외 포트', selected: !result.allowed, allowed: false, listener: '확인 안 함' },
  ];
}

function DesktopDiagram({ port, result, copy }: DiagramProps) {
  const id = useId();
  const connected = result.tcp === 'connected';
  const rows = gateRows(port, result);
  return <svg className="b41-diagram b41-wide" viewBox="0 0 1800 650" preserveAspectRatio="xMidYMin meet"
    role="img" aria-label={description}>
    <ConnectionArrows id={id} size={20}/>

    <rect x="10" y="40" width="230" height="380" rx="14" className="node"/>
    <text x="32" y="88" fontSize="30" fontWeight="800">교육장 Mac</text>
    <text x="32" y="128" fontSize="26" className="muted"><tspan className="mono">nc -z</tspan> 연결 시험</text>
    <text x="32" y="250" fontSize="26" className="faint">접속 대상 포트</text>
    <text x="32" y="304" fontSize="46" fontWeight="800" className="mono t-sel">→ {port}</text>

    <text x="290" y="28" fontSize="26" className="muted">UFW 기본 정책(Default Deny) — 들어오는 새 연결 <tspan className="k-no">DENY</tspan> · 허용 목록만 예외 · 나가는 연결 <tspan className="k-ok">ALLOW</tspan></text>
    <rect x="290" y="40" width="380" height="380" rx="14" className="node"/>
    <text x="312" y="88" fontSize="30" fontWeight="800">① 방화벽(UFW)</text>
    <text x="312" y="128" fontSize="26" className="muted">허용 여부</text>
    {rows.map((row, index) => <g key={row.label} className={row.selected ? undefined : 'quiet'}>
      <rect x="306" y={168 + index * 78} width="348" height="64" rx="10" className={row.selected ? 'zone n-sel' : 'zone'}/>
      <text x="324" y={210 + index * 78} fontSize="28" className={row.allowed ? 'mono' : undefined}>
        {row.allowed ? row.label + '/tcp' : row.label}
      </text>
      <text x="636" y={210 + index * 78} fontSize="26" textAnchor="end" className={row.allowed ? 'k-ok' : 'k-no'}>
        {row.allowed ? 'ALLOW' : '기본 차단'}
      </text>
    </g>)}
    <text x="312" y="407" fontSize="26" className="faint">실측 S2 <tspan className="mono sub">· ufw status</tspan></text>

    <rect x="710" y="40" width="380" height="380" rx="14" className={result.allowed ? 'node' : 'node quiet'}/>
    <text x="732" y="88" fontSize="30" fontWeight="800">② 연결 대기(LISTEN)</text>
    <text x="732" y="128" fontSize="26" className="muted">연결 대기 여부</text>
    {rows.map((row, index) => {
      const selected = row.selected && result.allowed;
      return <g key={row.label} className={selected ? undefined : 'quiet'}>
        <rect x="726" y={168 + index * 78} width="348" height="64" rx="10" className={selected ? 'zone n-sel' : 'zone'}/>
        <text x="744" y={210 + index * 78} fontSize="28" className={row.allowed ? 'mono' : undefined}>{row.label}</text>
        <text x="1056" y={210 + index * 78} fontSize="26" textAnchor="end"
          className={row.listener.startsWith('없음') ? 'k-no' : row.allowed ? 'mono' : 'faint'}>{row.listener}</text>
      </g>;
    })}
    <text x="732" y="407" fontSize="26" className="faint">실측 S1·S5-B <tspan className="mono sub">· ss -tlnp</tspan></text>

    <rect x="1130" y="40" width="270" height="380" rx="14" className="node"/>
    <text x="1152" y="88" fontSize="30" fontWeight="800">TCP 연결</text>
    <text x="1152" y="128" fontSize="26" className="muted">Mac에서 본 결과</text>
    <rect x="1146" y="168" width="238" height="120" rx="12" className={connected ? 'res-ok' : 'res-no'}/>
    <text x="1265" y="220" fontSize="30" textAnchor="middle" className={connected ? 'res-ok-t' : 'res-no-t'}>{tcpLabels[result.tcp]}</text>
    <text x="1265" y="262" fontSize="26" textAnchor="middle" className="muted">{copy.basis}</text>
    {result.tcp !== 'connected' && <text x="1152" y="330" fontSize="24" className="faint sub">
      {result.tcp === 'failed' ? '실패 원인(시간 초과·거부)은' : '방화벽은 통과했지만'}
      <tspan x="1152" y="362">{result.tcp === 'failed' ? '제출 화면에 없다' : '연결 대기 프로그램 없음'}</tspan>
    </text>}

    <g className={result.banner ? undefined : 'quiet'}>
      <rect x="1440" y="40" width="350" height="380" rx="14" className="node"/>
      <text x="1462" y="88" fontSize="30" fontWeight="800">SSH 다음 단계</text>
      <text x="1462" y="128" fontSize="26" className="muted">
        {result.banner ? '20022 = SSH 서버' : port === 15034 ? '15034는 SSH 포트가 아닙니다.' : '연결 전에 멈춤'}
      </text>
      <rect x="1456" y="168" width="318" height="76" rx="10" className={result.banner ? 'res-ok' : 'zone'}/>
      <text x="1474" y="200" fontSize="26">배너 응답</text>
      <text x="1756" y="200" fontSize="26" textAnchor="end" className={result.banner ? 'res-ok-t' : 'faint'}>{result.banner ? '✓ 받음' : '—'}</text>
      {result.banner && <text x="1474" y="232" fontSize="26" className="mono muted">OpenSSH_9.6p1</text>}
      <g className="aside">
        {['사용자 인증', '로그인 세션'].map((label, index) => <g key={label}>
          <rect x="1456" y={256 + 76 * index} width="318" height="64" rx="10" className="zone frame dash"/>
          <text x="1474" y={297 + 76 * index} fontSize="26">{label}</text>
          <text x="1756" y={297 + 76 * index} fontSize="26" textAnchor="end">시험 안 함</text>
        </g>)}
      </g>
    </g>

    {['M240,96 H284', 'M670,96 H704', 'M1090,96 H1124', 'M1400,96 H1434'].map((path, index) => {
      const reached = index < result.reach;
      return <path key={path} d={path} className={reached ? 'edge e-sel' : 'edge e-off'}
        markerEnd={`url(#${id}-${reached ? 'on' : 'off'})`}/>;
    })}

    <rect x="10" y="460" width="1780" height="180" rx="14" className="zone"/>
    <text x="40" y="512" fontSize="26" fontWeight="700" className="faint">이 포트의 결과</text>
    <text x="40" y="566" fontSize="32" className={connected ? 'res-ok-t' : 'res-no-t'}>{copy.result}</text>
    <text x="40" y="612" fontSize="26" className="muted">{copy.detail}</text>
  </svg>;
}

function MobileDiagram({ port, result, copy }: DiagramProps) {
  const id = useId();
  const connected = result.tcp === 'connected';
  const rows = gateRows(port, result);
  return <>
    <svg className="b41-diagram b41-narrow" viewBox="0 0 328 626" role="img" aria-label={description} fontSize="14">
      <ConnectionArrows id={id} size={8}/>
      <text x="316" y="75" textAnchor="end" className="muted">들어오는 연결 <tspan className="k-no">DENY</tspan> · 나가는 연결 <tspan className="k-ok">ALLOW</tspan></text>
      <rect x="6" y="6" width="316" height="52" rx="9" className="node"/>
      <text x="20" y="30" fontSize="16" fontWeight="800">교육장 Mac</text>
      <text x="20" y="49" className="muted">접속 대상 포트</text>
      <text x="306" y="46" textAnchor="end" fontSize="19" fontWeight="800" className="mono t-sel">{port}</text>

      {(['ufw', 'listen'] as const).map((gate, gateIndex) => {
        const ufw = gate === 'ufw';
        const y = ufw ? 82 : 244;
        return <g key={gate}>
          <rect x="6" y={y} width="316" height="138" rx="9" className={ufw || result.allowed ? 'node' : 'node quiet'}/>
          <text x="20" y={y + 24} fontSize="16" fontWeight="800">{ufw ? '① 방화벽(UFW) 허용 여부' : '② 연결 대기(LISTEN) 여부'}</text>
          <text x="307" y={y + 24} textAnchor="end" className="faint">{ufw ? '실측 S2' : '실측 S1·S5-B'}</text>
          {rows.map((row, index) => {
            const active = row.selected && (ufw || result.allowed);
            const label = ufw ? row.allowed ? 'ALLOW' : '기본 차단' : row.listener;
            const top = y + 34 + 32 * index;
            return <g key={row.label} className={active ? undefined : 'quiet'}>
              <rect x="20" y={top} width="287" height="27" rx="5" className={active ? 'zone n-sel' : 'zone'}/>
              <text x="30" y={top + 18} className={row.allowed ? 'mono' : undefined}>
                {gateIndex === 0 && row.allowed ? row.label + '/tcp' : row.label}
              </text>
              <text x="296" y={top + 18} textAnchor="end"
                className={ufw ? row.allowed ? 'k-ok' : 'k-no' : row.listener.startsWith('없음') ? 'k-no' : 'muted'}>{label}</text>
            </g>;
          })}
        </g>;
      })}

      <rect x="6" y="406" width="316" height="56" rx="9" className={connected ? 'res-ok' : 'res-no'}/>
      <text x="20" y="429" fontSize="16" fontWeight="800">TCP 연결</text>
      <text x="307" y="429" textAnchor="end" fontSize="16" className={connected ? 'res-ok-t' : 'res-no-t'}>{tcpLabels[result.tcp]}</text>
      <text x="307" y="449" textAnchor="end" className="muted">{copy.basis}</text>

      <g className={result.banner ? undefined : 'quiet'}>
        <rect x="6" y="486" width="316" height="136" rx="9" className="node"/>
        <text x="20" y="510" fontSize="16" fontWeight="800">SSH 다음 단계</text>
        <rect x="20" y="520" width="287" height="26" rx="5" className={result.banner ? 'res-ok' : 'zone'}/>
        <text x="30" y="538">배너 응답</text>
        <text x="296" y="538" textAnchor="end" className={result.banner ? 'mono res-ok-t' : 'muted'}>
          {result.banner ? '✓ OpenSSH_9.6p1' : port === 15034 ? 'SSH 아님' : '연결 전에 멈춤'}
        </text>
        <g className="aside">
          {['사용자 인증', '로그인 세션'].map((label, index) => <g key={label}>
            <rect x="20" y={553 + index * 32} width="287" height="26" rx="5" className="zone frame dash"/>
            <text x="30" y={571 + index * 32}>{label}</text>
            <text x="296" y={571 + index * 32} textAnchor="end">시험 안 함</text>
          </g>)}
        </g>
      </g>
      {[58, 220, 382, 462].map((y, index) => {
        const reached = index < result.reach;
        return <path key={y} d={`M34,${y} V${y + 21}`} className={reached ? 'edge e-sel' : 'edge e-off'}
          markerEnd={`url(#${id}-${reached ? 'on' : 'off'})`}/>;
      })}
    </svg>
    <div className="b41-connection-result b41-narrow">
      <p className="b41-control-label">이 포트의 결과</p>
      <p className={connected ? 'b41-text-ok' : 'b41-text-no'}><strong>{copy.result}</strong></p>
      <p>{copy.detail}</p>
    </div>
  </>;
}

export default function Scene03() {
  const [port, setPort] = useState<Port>(20022);
  const [agent, setAgent] = useState<AgentState>('running');
  const reason = useId();
  const result = connectionResult(port, agent);
  const copy = connectionCaseCopy(port, agent);

  return <>
    <div className="b41-stage-controls">
      <div className="b41-control-set">
        <span className="b41-control-label">접속 대상 포트</span>
        <div className="b41-seg" role="group" aria-label="연결할 포트">
          {ports.map(option => <button className="b41-mono" type="button" key={option} aria-pressed={port === option}
            onClick={() => setPort(option)}>{option}</button>)}
        </div>
      </div>
      <div className="b41-control-set">
        <span className="b41-control-label">Agent</span>
        <div className="b41-seg" role="group" aria-label="Agent 상태" aria-describedby={reason}>
          {agents.map(({ id, title }) => <button type="button" key={id} disabled={port !== 15034}
            aria-pressed={port === 15034 && agent === id} onClick={() => setAgent(id)}>{title}</button>)}
        </div>
      </div>
      <p className="b41-control-label" id={reason}>Agent 실행 여부 — STEP 6 이후. 15034번 포트에만 영향을 줍니다.</p>
    </div>
    <div className="b41-drawing" data-reach={result.reach}>
      <DesktopDiagram port={port} result={result} copy={copy}/>
      <MobileDiagram port={port} result={result} copy={copy}/>
      <p className="b41-sr-only" role="status">
        {copy.result} {copy.detail} {result.banner ? '배너는 OpenSSH_9.6p1입니다. 사용자 인증과 로그인 세션은 시험하지 않았습니다.'
          : !result.allowed ? '연결 대기 여부는 확인하지 않았습니다.' : 'SSH 포트가 아닙니다.'}
      </p>
    </div>
  </>;
}
