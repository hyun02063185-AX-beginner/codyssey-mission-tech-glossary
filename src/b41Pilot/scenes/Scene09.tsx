import { useState } from 'react';
import { verdictLabels } from '../copy';
import { resourceThresholds, warningConditions, warningResult, type AgentState, type WarningCondition } from '../simulation';
import { AgentChoice } from './SceneDiagramParts';

const description = 'CPU·메모리·디스크 사용률과 방화벽 상태를 점검하고, 경고와 별개로 장애와 오류의 우선순위에 따라 종료 코드를 판정합니다.';
const choices: Record<WarningCondition, string> = {
  none: '기준 이내',
  'mem-equal': 'MEM 10.0%',
  'mem-over': 'MEM 11.0%',
  'cpu-rounded': 'CPU 20.04%',
  'ufw-off': 'UFW 꺼짐',
};
const metrics = [
  { key: 'cpu', label: 'CPU' }, { key: 'memory', label: 'MEM' }, { key: 'disk', label: 'DISK' },
] as const;
const ladderRows = [
  { key: 'v1', label: '① FAIL·PENDING이 있나?', exit: 1 },
  { key: 'v2', label: '② 없고 ERROR가 있나?', exit: 2 },
  { key: 'v3', label: '③ 둘 다 없음', exit: 0 },
] as const;
type Result = ReturnType<typeof warningResult>;
type Zoom = { value: number; display: string; limits: readonly [number, number]; threshold: number; warning: boolean };

function boundaryZoom(condition: WarningCondition): Zoom | undefined {
  const input = warningConditions[condition];
  if (!('raw' in input)) return;
  const threshold = resourceThresholds[input.kind];
  return {
    value: input.raw, display: input.displayed, threshold, warning: input.raw > threshold,
    limits: input.kind === 'cpu' ? [19.9, 20.2] : [9, 12],
  };
}

function warningMark(item: 'OK' | 'WARNING') {
  return item === 'WARNING' ? { fill: 'res-pe', label: 'WARNING' } : { fill: 'res-ok', label: '✓ OK' };
}

function badge(x: number, y: number, width: number, height: number, fontSize: number, fill: string, text: string) {
  return <g>
    <rect x={x} y={y} width={width} height={height} rx={height > 40 ? 10 : 6} className={fill}/>
    <text x={x + width / 2} y={y + (height + fontSize * .69) / 2} fontSize={fontSize} textAnchor="middle" className={fill + '-t'}>{text}</text>
  </g>;
}

const finalLabel = (result: Result) =>
  `${verdictLabels[result.exit]} · exit ${result.exit}${result.warningCount ? ' + WARNING' : ''}`;
const finalBasis = (basis: Result['basis']) => basis === '해석' ? '해석 (조합)' : basis;

function DesktopDiagram({ result, zoom }: { result: Result; zoom: Zoom | undefined }) {
  const { resources, firewall, checks, warningCount, ladder, exit, basis } = result;
  const verdictFill = exit === 0 ? 'res-ok' : 'res-no';
  const fw = warningMark(firewall.item);
  return <svg className="b41-diagram b41-wide" viewBox="0 0 1800 660" preserveAspectRatio="xMidYMin meet"
    role="img" aria-label={description}>
    <rect x="10" y="10" width="1060" height="640" rx="14" className="zone-2"/>
    <text x="32" y="52" fontSize="26" fontWeight="700" className="faint">경고 점검 — 기준을 <tspan className="ink">넘을 때만</tspan> WARNING</text>
    {metrics.map(({ key, label }, index) => {
      const reading = resources[key];
      const y = 98 + index * 120;
      const thresholdX = 210 + 620 * resourceThresholds[key] / 100;
      const { fill, label: mark } = warningMark(reading.item);
      const trial = reading.basis.startsWith('시험 입력');
      return <g key={key} data-warning-metric={key}>
        <text x="32" y={y + 20} fontSize="30" fontWeight="800">{label}</text>
        <rect x="210" y={y} width="620" height="30" rx="6" className="zone-3"/>
        <rect x="210" y={y} width={reading.raw ? Math.max(4, 620 * reading.raw / 100) : 0} height="30" rx="6"
          className={reading.item === 'WARNING' ? 'res-pe' : trial ? 'res-sel' : 'res-ok'}/>
        <path d={`M${thresholdX},${y - 12} V${y + 42}`} className="edge b41-threshold"/>
        <text x={thresholdX} y={y - 16} fontSize="26" textAnchor="middle" className="faint">기준 {resourceThresholds[key]}%</text>
        <text x="210" y={y + 68} fontSize="26" className="mono">{reading.display}% ({reading.basis})</text>
        {badge(880, y - 12, 170, 54, 26, fill, mark)}
      </g>;
    })}
    <g data-warning-metric="firewall">
      <text x="32" y="474" fontSize="30" fontWeight="800">방화벽</text>
      <text x="210" y="474" fontSize="28" className="mono">{firewall.active ? 'active' : 'inactive'} ({firewall.basis})</text>
      {badge(880, 438, 170, 54, 26, fw.fill, fw.label)}
    </g>

    <rect x="26" y="506" width="1028" height="140" rx="12" className="zone"/>
    <text x="46" y="542" fontSize="26" fontWeight="700">경계 확대 <tspan fontWeight="400" className="muted">— 반올림 전 값으로 비교, 같으면 OK</tspan></text>
    {zoom
      ? <Boundary zoom={zoom} x={60} width={960} y={606} fontSize={26} desktop/>
      : <text x="46" y="600" fontSize="26" className="muted">
        {firewall.active ? '자원 사용률 기준 이내 · 경계 사례는 MEM·CPU 시험 입력으로 확인'
          : '방화벽 비활성 시 WARNING (회귀 기록)'}
      </text>}

    <text x="1110" y="52" fontSize="26" fontWeight="700" className="faint">최종 판정 — <tspan className="mono">verdict()</tspan> 순서</text>
    <rect x="1100" y="74" width="690" height="128" rx="14" className="node"/>
    <text x="1122" y="114" fontSize="26" className="muted">Health Check (← STEP 7)</text>
    {checks.map((check, index) => {
      const label = index === 0 ? '프로세스' : '포트';
      return <g key={label}>{badge(1122 + index * 268, 130, 250, 56, 26, check === 'OK' ? 'res-ok' : 'res-no',
        check === 'OK' ? `✓ ${label} OK` : `✕ ${label} FAIL`)}</g>;
    })}
    <rect x="1100" y="216" width="690" height="84" rx="14" className="node"/>
    <text x="1122" y="268" fontSize="26" className="muted">경고 점검</text>
    {badge(1300, 230, 340, 56, 26, warningCount ? 'res-pe' : 'res-ok', `WARNING ${warningCount}건`)}

    {ladderRows.map(({ key, label, exit }, index) => {
      const y = 320 + index * 72;
      return <g key={key} className={ladder === key ? undefined : 'quiet'}>
        <rect x="1100" y={y} width="690" height="62" rx="10" className={ladder === key ? 'res-sel n-sel' : 'zone'}/>
        <text x="1122" y={y + 41} fontSize="26">{label}</text>
        <text x="1768" y={y + 41} fontSize="26" textAnchor="end" className="mono">→ exit {exit}</text>
      </g>;
    })}
    <text x="1122" y="554" fontSize="24" className="faint sub">WARNING은 종료 코드에 영향을 주지 않습니다.</text>
    <g data-warning-result>
      <rect x="1100" y="570" width="690" height="80" rx="14" className={verdictFill}/>
      <text x="1122" y="622" fontSize="30" className={verdictFill + '-t mono'}>{finalLabel(result)}</text>
      <text x="1768" y="622" fontSize="26" textAnchor="end" className={basis === '해석' ? 't-sel' : 'muted'}>{finalBasis(basis)}</text>
    </g>
  </svg>;
}

function Boundary({ zoom, x, width, y, fontSize, desktop }: {
  zoom: Zoom; x: number; width: number; y: number; fontSize: number; desktop?: boolean;
}) {
  const { limits: [min, max], threshold, value, display, warning } = zoom;
  const position = (v: number) => x + (v - min) / (max - min) * width;
  const center = position(threshold);
  const resultClass = warning ? 'k-pe' : 'k-ok';
  const barHeight = desktop ? 16 : 10;
  return <g data-boundary>
    <rect x={center} y={y - barHeight / 2} width={x + width - center} height={barHeight} className="res-pe"/>
    <path d={`M${x},${y} H${x + width}`} className="edge thin"/>
    <path d={`M${center},${y - barHeight} V${y + barHeight}`} className="edge b41-threshold"/>
    <circle cx={position(value)} cy={y} r={desktop ? 12 : 7} className={resultClass + ' b41-boundary-point'}/>
    <text x={center} y={y + (desktop ? 36 : 26)} fontSize={fontSize} textAnchor="middle" className="faint">기준 {threshold}%</text>
    <text x={x + width - 5} y={y + (desktop ? 36 : 26)} fontSize={fontSize} textAnchor="end" className="k-pe">WARNING 구역</text>
    <text x={desktop ? 46 : x} y={y - (desktop ? 28 : 23)} fontSize={fontSize} className="mono">
      실제 {value}% · 표시 {display}% → <tspan className={resultClass}>{warning ? 'WARNING' : 'OK'}</tspan>
    </text>
  </g>;
}

function MobileDiagram({ result, zoom }: { result: Result; zoom: Zoom | undefined }) {
  const { resources, firewall, checks, warningCount, ladder, exit, basis } = result;
  const verdictFill = exit === 0 ? 'res-ok' : 'res-no';
  const fw = warningMark(firewall.item);
  return <svg className="b41-diagram b41-narrow" viewBox="0 0 328 950" role="img" aria-label={description} fontSize="14">
    <rect x="6" y="6" width="316" height="523" rx="10" className="zone-2"/>
    <text x="18" y="30" fontSize="16" fontWeight="800">경고 점검 — 기준을 넘을 때만</text>
    {metrics.map(({ key, label }, index) => {
      const reading = resources[key];
      const y = 61 + index * 102;
      const thresholdX = 18 + 292 * resourceThresholds[key] / 100;
      const { fill, label: mark } = warningMark(reading.item);
      return <g key={key} data-warning-metric={key}>
        <text x="18" y={y + 13} fontSize="16" fontWeight="800">{label}</text>
        <text x="90" y={y + 13} className="faint">기준 {resourceThresholds[key]}%</text>
        {badge(214, y - 6, 96, 27, 14, fill, mark)}
        <rect x="18" y={y + 31} width="292" height="13" rx="4" className="zone-3"/>
        <rect x="18" y={y + 31} width={292 * reading.raw / 100} height="13" rx="3"
          className={reading.item === 'WARNING' ? 'res-pe' : reading.basis.startsWith('시험 입력') ? 'res-sel' : 'res-ok'}/>
        <path d={`M${thresholdX},${y + 27} V${y + 49}`} className="edge b41-threshold"/>
        <text x="18" y={y + 66} className="mono">{reading.display}% ({reading.basis})</text>
      </g>;
    })}
    <g data-warning-metric="firewall">
      <text x="18" y="378" fontSize="16" fontWeight="800">방화벽</text>
      {badge(214, 359, 96, 27, 14, fw.fill, fw.label)}
      <text x="18" y="403" className="mono">{firewall.active ? 'active' : 'inactive'} ({firewall.basis})</text>
    </g>
    <rect x="11" y="416" width="306" height="105" rx="8" className="zone"/>
    <text x="18" y="438" fontWeight="800">경계 확대 · 반올림 전 비교, 같으면 OK</text>
    {zoom
      ? <Boundary zoom={zoom} x={18} width={292} y={487} fontSize={14}/>
      : <text x="18" y="471" className="muted">
        {firewall.active ? '세 값 모두 기준 이내' : '방화벽을 끄면 WARNING'}
        <tspan x="18" dy="21">{firewall.active ? 'MEM·CPU 시험 입력에서 경계 확인' : '회귀 기록 · UFW 비활성'}</tspan>
      </text>}
    <path d="M33,530 V548" className="edge"/>
    <rect x="6" y="549" width="316" height="132" rx="9" className="node"/>
    <text x="18" y="573" fontSize="16" fontWeight="800">최종 판정 · verdict() 순서</text>
    <text x="18" y="597" className="muted">Health Check (← STEP 7)</text>
    {checks.map((check, index) => {
      const label = index === 0 ? '프로세스' : '포트';
      return <g key={label}>{badge(18 + 149 * index, 606, 142, 27, 14, check === 'OK' ? 'res-ok' : 'res-no',
        check === 'OK' ? `✓ ${label} OK` : `✕ ${label} FAIL`)}</g>;
    })}
    <text x="18" y="660" className="muted">경고 점검</text>
    {badge(167, 640, 142, 28, 14, warningCount ? 'res-pe' : 'res-ok', `WARNING ${warningCount}건`)}

    {ladderRows.map(({ key, label, exit }, index) => {
      const y = 691 + index * 42;
      return <g key={key} className={ladder === key ? undefined : 'quiet'}>
        <rect x="6" y={y} width="316" height="36" rx="7" className={ladder === key ? 'res-sel n-sel' : 'zone'}/>
        <text x="18" y={y + 23}>{label}</text>
        <text x="310" y={y + 23} textAnchor="end" className="mono">→ exit {exit}</text>
      </g>;
    })}
    <g data-warning-result>
      <rect x="6" y="819" width="316" height="69" rx="9" className={verdictFill}/>
      <text x="18" y="846" fontSize="16" className={verdictFill + '-t mono'}>{finalLabel(result)}</text>
      <text x="18" y="871" className={basis === '해석' ? 't-sel' : 'muted'}>{finalBasis(basis)}</text>
    </g>
    <text x="18" y="913" className="muted">경고 내용은 콘솔에만 표시</text>
    <text x="18" y="936" className="muted">설정 · monitor.sh verdict()</text>
  </svg>;
}

export default function Scene09() {
  const [condition, setCondition] = useState<WarningCondition>('none');
  const [agent, setAgent] = useState<AgentState>('running');
  const result = warningResult(condition, agent);
  const zoom = boundaryZoom(condition);
  return <>
    <div className="b41-stage-controls">
      <div className="b41-control-set b41-warning-choice">
        <span className="b41-control-label">경고 조건</span>
        <div className="b41-seg" role="group" aria-label="경고 조건">
          {(Object.keys(choices) as WarningCondition[]).map(option => <button type="button" key={option}
            aria-pressed={option === condition} onClick={() => setCondition(option)}>{choices[option]}</button>)}
        </div>
      </div>
      <AgentChoice value={agent} onChange={setAgent}/>
      <p className="b41-control-label">방화벽 상태는 <code>agent-admin</code>의 조회 권한으로 확인(← STEP 3)</p>
    </div>
    <div className="b41-drawing" data-verdict={result.ladder}>
      <DesktopDiagram result={result} zoom={zoom}/>
      <MobileDiagram result={result} zoom={zoom}/>
      <p className="b41-sr-only" role="status">
        {finalLabel(result)} · {finalBasis(result.basis)}. {' '}
        {metrics.map(({ key, label }) => {
          const { raw, display, item, basis } = result.resources[key];
          return `${label} ${display}%, ${raw !== Number(display) ? '실제 ' + raw + '%, ' : ''}${item}, ${basis}`;
        }).join('. ')}. 방화벽 {result.firewall.active ? 'active' : 'inactive'}, {result.firewall.item}, {result.firewall.basis}.
      </p>
    </div>
  </>;
}
