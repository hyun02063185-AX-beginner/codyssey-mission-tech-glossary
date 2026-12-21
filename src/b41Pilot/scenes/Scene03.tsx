import { useId, useState } from 'react';
import { CurrentSource } from '../Provenance';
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
  return <svg className="b41v-svg b41v-wide" viewBox="0 0 1280 500" preserveAspectRatio="xMidYMin meet"
    role="img" aria-label={description}>
    <ConnectionArrows id={id} size={14}/>
    <text x="8" y="24" className="u-key t-sel">SSH 20022 ← STEP 1</text>
    <g transform="translate(0 36)">

      <rect x="7.1" y="28.4" width="163.6" height="270.2" rx="10" className="node"/>
      <text x="22.8" y="62.6" fontSize="23" fontWeight="800">교육장 Mac</text>
      <text x="22.8" y="91" fontSize="18" className="muted"><tspan className="mono">nc -z</tspan> 연결 시험</text>
      <text x="22.8" y="177.8" fontSize="18" className="faint">접속 대상 포트</text>
      <text x="22.8" y="216.2" fontSize="28" fontWeight="800" className="mono t-sel">→ {port}</text>

      <text x="206.2" y="19.9" fontSize="18" className="muted">UFW 기본 정책(Default Deny) — 들어오는 새 연결 <tspan className="k-no">DENY</tspan> · 허용 목록만 예외 · 나가는 연결 <tspan className="k-ok">ALLOW</tspan></text>
      <rect x="206.2" y="28.4" width="270.2" height="270.2" rx="10" className="node"/>
      <text x="221.9" y="62.6" fontSize="23" fontWeight="800">① 방화벽(UFW)</text>
      <text x="221.9" y="91" fontSize="18" className="muted">허용 여부</text>
      {rows.map((row, index) => <g key={row.label} className={row.selected ? undefined : 'quiet'}>
        <rect x="217.6" y={119.5 + index * 55.5} width="247.5" height="45.5" rx="7.1" className={row.selected ? 'zone n-sel' : 'zone'}/>
        <text x="230.4" y={149.3 + index * 55.5} fontSize="23" className={row.allowed ? 'mono' : undefined}>
          {row.allowed ? row.label + '/tcp' : row.label}
        </text>
        <text x="452.3" y={149.3 + index * 55.5} fontSize="18" textAnchor="end" className={row.allowed ? 'k-ok' : 'k-no'}>
          {row.allowed ? 'ALLOW' : '기본 차단'}
        </text>
      </g>)}
      <text x="221.9" y="289.4" fontSize="17" className="faint">실측 S2 <tspan className="mono sub">· ufw status</tspan></text>

      <rect x="504.9" y="28.4" width="270.2" height="270.2" rx="10" className={result.allowed ? 'node' : 'node quiet'}/>
      <text x="520.5" y="62.6" fontSize="23" fontWeight="800">② 연결 대기(LISTEN)</text>
      <text x="520.5" y="91" fontSize="18" className="muted">연결 대기 여부</text>
      {rows.map((row, index) => {
        const selected = row.selected && result.allowed;
        return <g key={row.label} className={selected ? undefined : 'quiet'}>
          <rect x="516.3" y={119.5 + index * 55.5} width="247.5" height="45.5" rx="7.1" className={selected ? 'zone n-sel' : 'zone'}/>
          <text x="529.1" y={149.3 + index * 55.5} fontSize="23" className={row.allowed ? 'mono' : undefined}>{row.label}</text>
          <text x="750.9" y={149.3 + index * 55.5} fontSize="18" textAnchor="end"
            className={row.listener.startsWith('없음') ? 'k-no' : row.allowed ? 'mono' : 'faint'}>{row.listener}</text>
        </g>;
      })}
      <text x="520.5" y="289.4" fontSize="18" className="faint">실측 S1·S5-B <tspan className="mono sub">· ss -tlnp</tspan></text>

      <rect x="803.6" y="28.4" width="192" height="270.2" rx="10" className="node"/>
      <text x="819.2" y="62.6" fontSize="23" fontWeight="800">TCP 연결</text>
      <text x="819.2" y="91" fontSize="18" className="muted">Mac에서 본 결과</text>
      <rect x="814.9" y="119.5" width="169.2" height="85.3" rx="8.5" className={connected ? 'res-ok' : 'res-no'}/>
      <text x="899.6" y="156.4" fontSize="28" textAnchor="middle" className={connected ? 'res-ok-t' : 'res-no-t'}>{tcpLabels[result.tcp]}</text>
      <text x="899.6" y="186.3" fontSize="17" textAnchor="middle" className="muted">{copy.basis}</text>
      {result.tcp !== 'connected' && <text x="819.2" y="234.7" fontSize="18" className="faint sub">
        {result.tcp === 'failed' ? '실패 원인(시간 초과·거부)은' : '방화벽은 통과했지만'}
        <tspan x="819.2" y="257.4">{result.tcp === 'failed' ? '제출 화면에 없다' : '연결 대기 프로그램 없음'}</tspan>
      </text>}

      <g className={result.banner ? undefined : 'quiet'}>
        <rect x="1024" y="28.4" width="248.9" height="270.2" rx="10" className="node"/>
        <text x="1039.6" y="62.6" fontSize="23" fontWeight="800">SSH 다음 단계</text>
        <text x="1039.6" y="91" fontSize="18" className="muted">
          {result.banner ? '20022 = SSH 서버' : port === 15034 ? '15034는 SSH 포트가 아닙니다.' : '연결 전에 멈춤'}
        </text>
        <rect x="1035.4" y="119.5" width="226.1" height="54" rx="7.1" className={result.banner ? 'res-ok' : 'zone'}/>
        <text x="1048.2" y="142.2" fontSize="18">배너 응답</text>
        <text x="1248.7" y="142.2" fontSize="18" textAnchor="end" className={result.banner ? 'res-ok-t' : 'faint'}>{result.banner ? '✓ 받음' : '—'}</text>
        {result.banner && <text x="1048.2" y="165" fontSize="18" className="mono muted">OpenSSH_9.6p1</text>}
        <g className="aside">
          {['사용자 인증', '로그인 세션'].map((label, index) => <g key={label}>
            <rect x="1035.4" y={182 + 54 * index} width="226.1" height="45.5" rx="7.1" className="zone frame dash"/>
            <text x="1048.2" y={211.2 + 54 * index} fontSize="18">{label}</text>
            <text x="1248.7" y={211.2 + 54 * index} fontSize="18" textAnchor="end">시험 안 함</text>
          </g>)}
        </g>
      </g>

      {['M170.7,68.3 H202', 'M476.4,68.3 H500.6', 'M775.1,68.3 H799.3', 'M995.6,68.3 H1019.7'].map((path, index) => {
        const reached = index < result.reach;
        return <path key={path} d={path} className={reached ? 'edge e-sel' : 'edge e-off'}
          markerEnd={`url(#${id}-${reached ? 'on' : 'off'})`}/>;
      })}

      <rect x="7.1" y="327.1" width="1265.8" height="128" rx="10" className="zone"/>
      <text x="28.4" y="364.1" fontSize="18" fontWeight="700" className="faint">이 포트의 결과</text>
      <text x="28.4" y="402.5" fontSize="28" className={connected ? 'res-ok-t' : 'res-no-t'}>{copy.result}</text>
      <text x="28.4" y="435.2" fontSize="18" className="muted">{copy.detail}</text>
    </g>
  </svg>;
}

function MobileDiagram({ port, result, copy }: DiagramProps) {
  const id = useId();
  const connected = result.tcp === 'connected';
  const rows = gateRows(port, result);
  return <>
    <svg className="b41v-svg b41v-narrow" viewBox="0 0 328 626" role="img" aria-label={description} fontSize="14">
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
    <div className="b41v-connection-result b41v-narrow">
      <p className="b41v-control-label">이 포트의 결과</p>
      <p className={connected ? 'b41v-text-ok' : 'b41v-text-no'}><strong>{copy.result}</strong></p>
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
    <CurrentSource>{copy.basis}</CurrentSource>
    <div className="b41v-direction" aria-label="UFW 기본 정책과 통신 방향">
      <div><b>incoming <span className="b41v-text-no">DENY</span></b><span>외부 → Ubuntu</span><small>20022·15034 TCP 예외 허용</small></div>
      <div><b>outgoing <span className="b41v-text-ok">ALLOW</span></b><span>Ubuntu → 외부</span><small>서버에서 시작하는 연결</small></div>
      <div><b>routed <span className="b41v-text-no">DENY</span></b><span>외부 → Ubuntu → 다른 목적지</span><small>서버를 경유하는 전달 트래픽</small></div>
    </div>
    <div className="b41v-controls">
      <div className="b41v-control-set">
        <span className="b41v-control-label">접속 대상 포트</span>
        <div className="b41v-seg" role="group" aria-label="연결할 포트">
          {ports.map(option => <button className="b41v-mono" type="button" key={option} aria-pressed={port === option}
            onClick={() => setPort(option)}>{option}</button>)}
        </div>
      </div>
      <div className="b41v-control-set">
        <span className="b41v-control-label">Agent</span>
        <div className="b41v-seg" role="group" aria-label="Agent 상태" aria-describedby={reason}>
          {agents.map(({ id, title }) => <button type="button" key={id} disabled={port !== 15034}
            aria-pressed={port === 15034 && agent === id} onClick={() => setAgent(id)}>{title}</button>)}
        </div>
      </div>
      <p className="b41v-control-label" id={reason}>Agent 실행 여부 — STEP 6 이후. 15034번 포트에만 영향을 줍니다.</p>
    </div>
    <div className="b41v-drawing" data-reach={result.reach}>
      <DesktopDiagram port={port} result={result} copy={copy}/>
      <MobileDiagram port={port} result={result} copy={copy}/>
      <p className="b41v-sr-only" role="status">
        {copy.result} {copy.detail} {result.banner ? '배너는 OpenSSH_9.6p1입니다. 사용자 인증과 로그인 세션은 시험하지 않았습니다.'
          : !result.allowed ? '연결 대기 여부는 확인하지 않았습니다.' : 'SSH 포트가 아닙니다.'}
      </p>
    </div>
  </>;
}
