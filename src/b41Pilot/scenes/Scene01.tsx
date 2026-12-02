import { useId, useState } from 'react';
import { acts, ui } from '../copy';
import { commandView, commandZones, type CommandView } from '../simulation';
import { usePlayback } from '../usePlayback';

const commandSteps = [
  '교육장 Mac의 터미널에서 명령을 입력한다.',
  'OrbStack이 전달하고 Ubuntu b4-lab에서 실행한다. sudo도 여기서 사용한다.',
  '실행 결과가 Mac 터미널 화면으로 돌아온다.',
] as const;

const description = '교육장 Mac의 터미널과 OrbStack이 Ubuntu b4-lab에 명령을 전달하고, Ubuntu 안에 세 구역의 장치가 있는 구조도';
const zones = {
  A: [
    { name: 'SSH 20022 · UFW', note: '들어오는 길 — 장면 2', mono: false },
    { name: '계정 · 그룹 · ACL', note: '열 수 있는 폴더 — 장면 3', mono: false },
  ],
  B: [
    { name: '제공 Agent', note: '출발 점검 — 장면 4', mono: false },
    { name: 'monitor.sh', note: '살아 있다는 판정 — 장면 5·6', mono: true },
  ],
  C: [
    { name: 'cron', note: '매분 실행 — 장면 8', mono: true },
    { name: 'logrotate', note: '기록 정리 — 장면 9', mono: true },
    { name: 'monitor.log', note: '기록 한 줄 — 장면 7', mono: true },
  ],
};

type DiagramProps = { view: CommandView; step: number };

function DesktopDiagram({ view, step }: DiagramProps) {
  const id = useId();
  const arrow = `url(#${id}-arrow)`;
  const selectedArrow = `url(#${id}-selected-arrow)`;
  const highlighted = commandView(view);
  return <svg className="b41-diagram b41-wide" viewBox="0 0 1800 680" preserveAspectRatio="xMidYMid meet"
    role="img" aria-label={description}>
    <defs>
      <marker id={id + '-arrow'} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 Z" className="arrow-head"/>
      </marker>
      <marker id={id + '-selected-arrow'} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 Z" className="arrow-head selected"/>
      </marker>
    </defs>

    <rect x="40" y="6" width="1090" height="136" rx="16" className="zone frame"/>
    <text x="66" y="38" fontSize="26" fontWeight="700" className="faint">교육장 Mac · macOS</text>
    <rect x="80" y="52" width="350" height="80" rx="12" className={step === 1 || step === 3 ? 'node n-sel' : 'node'}/>
    <text x="104" y="88" fontSize="32" fontWeight="800">터미널 · Zsh</text>
    <text x="104" y="121" fontSize="24" className="muted sub">명령을 입력하는 곳</text>
    <path d="M430,92 H540" className={step === 2 ? 'edge e-sel' : 'edge'} markerEnd={step === 2 ? selectedArrow : arrow}/>
    <rect x="545" y="52" width="560" height="80" rx="12" className={step === 2 ? 'node n-sel' : 'node'}/>
    <text x="569" y="88" fontSize="32" fontWeight="800">OrbStack</text>
    <text x="569" y="121" fontSize="24" className="muted sub">Linux Machine을 켜고 명령을 전달</text>

    <g fontSize="26">
      <path d="M1170,34 H1250" className="edge" markerEnd={arrow}/>
      <text x="1266" y="42" className="muted">실행 · 기록 · 전달</text>
      <path d="M1170,76 H1250" className="edge dash" markerEnd={arrow}/>
      <text x="1266" y="84" className="muted">점검 대상 · 관리</text>
      <text x="1170" y="126" className="faint sub" fontSize="22">선은 동작·관리 관계 — 네트워크 패킷 흐름이 아니다</text>
    </g>

    <rect x="40" y="198" width="1720" height="476" rx="18" className={step === 2 ? 'zone-2 n-sel' : 'zone-2 frame'}/>
    <text x="68" y="238" fontSize="28" fontWeight="800">
      Ubuntu 24.04.5 Linux Machine · <tspan className="mono">b4-lab</tspan>
    </text>
    <text x="1732" y="238" fontSize="26" fontWeight="700" textAnchor="end" className="t-sel">● 명령이 실행되는 곳 (sudo 포함)</text>
    <rect x="68" y="254" width="1664" height="40" rx="8" className="band"/>
    <text x="900" y="283" fontSize="26" textAnchor="middle" className="muted">Linux 운영체제 — 아래 장치는 모두 이 운영체제 위에서 동작한다</text>

    {step === 3
      ? <g>
        <path d="M825,198 V162 H252 V139" className="edge e-sel" markerEnd={selectedArrow}/>
        <text x="848" y="178" fontSize="26" className="t-sel">실행 결과가 Mac 터미널로 돌아옴</text>
      </g>
      : <g>
        <path d="M825,142 V250" className={step === 2 ? 'edge e-sel' : 'edge command-edge'} markerEnd={selectedArrow}/>
        <text x="846" y="178" fontSize="26">
          <tspan className="mono t-sel">orb -m b4-lab …</tspan><tspan className="muted"> 으로 명령 전달</tspan>
        </text>
      </g>}

    {commandZones.map((zone, index) => {
      const x = [68, 630, 1192][index];
      const selected = view === zone;
      return <g key={zone} data-zone={zone} className={highlighted.includes(zone) ? undefined : 'quiet'}>
        <rect x={x} y="306" width="540" height="356" rx="14"
          className={`zone-3 zone-fill${selected ? ' n-sel' : ''}`}/>
        <text x={x + 22} y="340" fontSize="26" fontWeight="800" className="muted">{acts[index].title}</text>
        {zones[zone].map(({ name, note, mono }, node) => {
          const y = zone === 'C' && node < 2 ? 356 : node === 0 ? 356 : 518;
          const nodeX = zone === 'C' && node === 1 ? x + 276 : x + 20;
          return <g key={name}>
            <rect x={nodeX} y={y} width={zone === 'C' && node < 2 ? 244 : 500} height="114" rx="12" className="node"/>
            <text x={nodeX + 22} y={y + 48} fontSize={name === 'logrotate' ? 31 : 34} fontWeight="800" className={mono ? 'mono' : undefined}>
              {name}{name === '제공 Agent' && <tspan className="mono muted" fontSize="28"> TCP 15034</tspan>}
            </text>
            <text x={nodeX + 22} y={y + 90} fontSize="25" className="muted sub">{note}</text>
          </g>;
        })}
        {zone === 'B' && <g>
          <path d="M900,518 V476" className="edge dash" markerEnd={arrow}/>
          <text x="916" y="500" fontSize="26" className="muted">점검 대상</text>
        </g>}
        {zone === 'C' && <g>
          <path d="M1590,470 V512" className="edge dash" markerEnd={arrow}/>
          <text x="1606" y="500" fontSize="26" className="muted">관리</text>
        </g>}
      </g>;
    })}

    <g className={view === 'A' ? 'quiet' : undefined}>
      <path d="M1212,398 H1180 V552 H1156" className="edge" markerEnd={arrow}/>
      <text x="1162" y="386" fontSize="26" className="muted" textAnchor="middle">실행</text>
      <path d="M1150,598 H1206" className="edge" markerEnd={arrow}/>
      <text x="1178" y="652" fontSize="26" className="muted" textAnchor="middle">기록</text>
    </g>
  </svg>;
}

function MobileDiagram({ view, step }: DiagramProps) {
  const id = useId();
  const arrow = `url(#${id}-arrow)`;
  const selectedArrow = `url(#${id}-selected-arrow)`;
  const highlighted = commandView(view);
  return <svg className="b41-diagram b41-narrow" viewBox="0 0 328 655" role="img" aria-label={description} fontSize="14">
    <defs>
      <marker id={id + '-arrow'} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 Z" className="arrow-head"/>
      </marker>
      <marker id={id + '-selected-arrow'} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 Z" className="arrow-head selected"/>
      </marker>
    </defs>
    <rect x="6" y="6" width="316" height="88" rx="12" className="zone frame"/>
    <text x="18" y="31" className="faint">교육장 Mac · macOS</text>
    <rect x="18" y="44" width="134" height="38" rx="7" className={step === 1 || step === 3 ? 'node n-sel' : 'node'}/>
    <rect x="179" y="44" width="131" height="38" rx="7" className={step === 2 ? 'node n-sel' : 'node'}/>
    <text x="29" y="68" fontSize="16" fontWeight="800">터미널 · Zsh</text>
    <text x="193" y="68" fontSize="16" fontWeight="800">OrbStack</text>
    <path d="M152,63 H176" className={step === 2 ? 'edge e-sel' : 'edge'} markerEnd={step === 2 ? selectedArrow : arrow}/>
    {step === 3
      ? <path d="M85,150 V86" className="edge e-sel" markerEnd={selectedArrow}/>
      : <path d="M245,86 V150" className={step === 2 ? 'edge e-sel' : 'edge command-edge'} markerEnd={selectedArrow}/>}
    <text x={step === 3 ? 105 : 18} y="123" className="t-sel">{step === 3 ? '실행 결과가 Mac으로 돌아옴' : 'orb -m b4-lab … 명령 전달'}</text>

    <rect x="6" y="154" width="316" height="448" rx="12" className={step === 2 ? 'zone-2 n-sel' : 'zone-2 frame'}/>
    <text x="18" y="177" fontSize="16" fontWeight="800">Ubuntu 24.04.5 · b4-lab</text>
    <text x="18" y="198" className="t-sel">명령이 실행되는 곳 (sudo 포함)</text>
    <text x="310" y="177" textAnchor="end" className="faint">실측 S1</text>
    <rect x="18" y="210" width="292" height="25" rx="5" className="band"/>
    <text x="164" y="228" textAnchor="middle" className="muted">Linux 운영체제 · 아래 장치가 동작</text>

    {commandZones.map((zone, index) => {
      const y = [252, 348, 476][index];
      return <g key={zone} data-zone={zone} className={highlighted.includes(zone) ? undefined : 'quiet'}>
        <rect x="18" y={y} width="292" height={zone === 'A' ? 80 : zone === 'B' ? 106 : 115} rx="9"
          className={`zone-fill ${zone === 'A' ? 'zone-3' : 'zone'}${view === zone ? ' n-sel' : ''}`}/>
        <text x="28" y={y + 20} fontWeight="800">{acts[index].title}</text>
        {zones[zone].map(({ name, mono }, node) => {
          const x = zone === 'A' && node === 1 ? 166 : zone === 'C' && node === 1 ? 168 : 28;
          const top = y + (zone === 'B' && node === 1 ? 74 : zone === 'C' && node === 2 ? 80 : 28);
          const width = zone === 'B' ? 270 : zone === 'C' && node === 2 ? 235 : 130;
          return <g key={name}>
            <rect x={x} y={top} width={width} height="28" rx="5" className="node"/>
            <text x={x + 6} y={top + 19} fontSize={zone === 'A' ? 14 : 16} fontWeight="800" className={mono ? 'mono' : undefined}>
              {name}{name === '제공 Agent' && <tspan className="mono muted" fontSize="14"> TCP 15034</tspan>}
            </text>
          </g>;
        })}
        {zone === 'B' && <g>
          <path d="M148,422 V407" className="edge dash thin" markerEnd={arrow}/>
          <text x="163" y="418" className="muted">점검 대상</text>
        </g>}
        {zone === 'C' && <g>
          <path d="M226,532 V553" className="edge dash thin" markerEnd={arrow}/>
          <text x="235" y="550" className="muted">관리</text>
        </g>}
      </g>;
    })}
    <g className={view === 'A' ? 'quiet' : undefined}>
      <path d="M28,518 H12 V436 H24" className="edge thin" markerEnd={arrow}/>
      <text x="26" y="472" className="muted">실행</text>
      <path d="M298,435 H315 V570 H266" className="edge thin" markerEnd={arrow}/>
      <text x="275" y="472" className="muted">기록</text>
    </g>
    <path d="M12,621 H42" className="edge thin" markerEnd={arrow}/>
    <text x="51" y="626" className="muted">실행 · 기록 · 전달</text>
    <path d="M12,642 H42" className="edge dash thin" markerEnd={arrow}/>
    <text x="51" y="647" className="muted">점검 대상 · 관리</text>
  </svg>;
}

export default function Scene01() {
  const [view, setView] = useState<CommandView>('all');
  const { state, dispatch, reduced, lastStep } = usePlayback(commandSteps.length);
  const playing = state.phase === 'playing';
  const atEnd = state.step === lastStep;

  function selectView(next: CommandView) {
    if (next === view) return;
    setView(next);
    if (playing) dispatch({ type: 'reset' });
  }

  return <>
    <div className="b41-stage-controls">
      <div className="b41-control-set">
        <span className="b41-control-label">보기</span>
        <div className="b41-seg b41-command-views" role="group" aria-label="구역 보기">
          <button type="button" aria-pressed={view === 'all'} onClick={() => selectView('all')}>전체</button>
          {commandZones.map((zone, index) => <button type="button" key={zone} aria-pressed={view === zone}
            onClick={() => selectView(zone)}>{acts[index].title}</button>)}
        </div>
      </div>
      <div className="b41-actions" role="group" aria-label={ui.playback}>
        <button className="b41-action" type="button" disabled={reduced || atEnd}
          onClick={() => dispatch({ type: playing ? 'pause' : 'play' })}>
          {playing ? 'Ⅱ 일시정지' : state.phase === 'paused' ? '▶ 재개' : '▶ 명령 전달 보기'}
        </button>
        <button className="b41-action b41-action-secondary" type="button" disabled={atEnd}
          onClick={() => dispatch({ type: 'step' })}>{ui.step}</button>
        <button className="b41-action b41-action-secondary" type="button"
          onClick={() => dispatch({ type: 'reset' })}>{ui.reset}</button>
      </div>
      {reduced && <p className="b41-control-label">{ui.reduced}</p>}
    </div>
    <div className="b41-drawing" data-command-step={state.step}>
      <DesktopDiagram view={view} step={state.step}/>
      <MobileDiagram view={view} step={state.step}/>
      <p className="b41-sr-only" role="status">{commandSteps[state.step - 1]}</p>
    </div>
  </>;
}
