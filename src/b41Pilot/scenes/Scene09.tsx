import { useId, useState } from 'react';
import { verdictLabels } from '../copy';
import { resourceThresholds, warningConditions, warningResult, type AgentState, type WarningCondition } from '../simulation';
import { CurrentSource } from '../Provenance';
import { AgentChoice, Arrow, ArrowMarkers } from './SceneDiagramParts';

const description = 'CPU·메모리·디스크 사용률과 방화벽 상태를 점검하고, 경고와 별개로 장애와 오류의 우선순위에 따라 종료 코드를 판정합니다.';
const choices: Record<WarningCondition, string> = {
  none: '기준 이내',
  'mem-low-threshold': 'MEM 임계값 1%',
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
  const id = useId();
  const { resources, firewall, checks, warningCount, ladder, exit, basis } = result;
  const verdictFill = exit === 0 ? 'res-ok' : 'res-no';
  const fw = warningMark(firewall.item);
  return <svg className="b41v-svg b41v-wide" viewBox="0 0 1280 650" role="img" aria-label={description}>
    <ArrowMarkers id={id} size={12}/>
    <rect x="0" y="0" width="720" height="600" rx="14" className="zone-2"/>
    <text x="20" y="36" className="u-sub faint" fontWeight="700">경고 점검 — 기준을 <tspan className="t-sel">넘을 때만</tspan> WARNING</text>
    {metrics.map(({ key, label }, index) => {
      const reading = resources[key];
      const y = 80 + index * 100;
      const thresholdX = 140 + 340 * reading.threshold / 100;
      const { fill, label: mark } = warningMark(reading.item);
      const trial = reading.basis.startsWith('시험 입력');
      return <g key={key} data-warning-metric={key}>
        <text x="20" y={y + 22} className="u-key">{label}</text>
        <rect x="140" y={y} width="340" height="26" rx="6" className="bar-bg"/>
        <rect x="140" y={y} width={reading.raw ? Math.max(4, 340 * reading.raw / 100) : 0} height="26" rx="6"
          className={reading.item === 'WARNING' ? 'res-pe' : trial ? 'res-sel' : 'res-ok'}/>
        <path d={`M${thresholdX},${y - 6} V${y + 32}`} className="threshold"/>
        <text x={thresholdX} y={y - 12} textAnchor="middle" className="u-sub faint">기준 {reading.threshold}%</text>
        <text x="140" y={y + 58}><tspan className="u-code-key mono">{reading.display}%</tspan>{' '}
          <tspan className="u-evidence muted">({reading.basis})</tspan>
        </text>
        {badge(520, y - 12, 180, 50, 28, fill, mark)}
      </g>;
    })}
    <g data-warning-metric="firewall">
      <text x="20" y="402" className="u-key">방화벽</text>
      <text x="140" y="402"><tspan className="u-code-key mono">{firewall.active ? 'active' : 'inactive'}</tspan>{' '}
        <tspan className="u-evidence muted">({firewall.basis})</tspan>
      </text>
      {badge(520, 370, 180, 50, 28, fw.fill, fw.label)}
    </g>
    <rect x="16" y="436" width="688" height="148" rx="12" className="zone"/>
    <text x="36" y="470" className="u-sub" fontWeight="700">경계 확대 <tspan fontWeight="400" className="muted">— 반올림 전 값으로 비교, 같으면 OK</tspan></text>
    {zoom ? <DesktopBoundary zoom={zoom}/> :
      <text x="36" y="524" className="u-sub muted">
        {!firewall.active ? '방화벽 비활성 시 WARNING (회귀 기록)' : resources.memory.threshold === 1 ? '실측 MEM 값과 임시 기준 1% 비교 · 이해용 예시' : '자원 사용률 기준 이내 · 경계 사례는 MEM·CPU 시험 입력으로 확인'}
      </text>}
    <text x="750" y="36" className="u-sub faint" fontWeight="700">Health Check → 최종 판정</text>
    <rect x="750" y="56" width="530" height="118" rx="14" className="node"/>
    <text x="770" y="88" className="u-sub muted">STEP 7에서 수행한 상태 점검</text>
    {checks.map((check, index) => {
      const label = index === 0 ? '프로세스' : '포트·PID';
      return <g key={label}>{badge(770 + index * 254, 104, 240, 52, 23, check === 'OK' ? 'res-ok' : 'res-no',
        check === 'OK' ? `✓ ${label} OK` : `✕ ${label} FAIL`)}</g>;
    })}
    <Arrow id={id} path="M1015,174 V266" selected/>
    <text x="1033" y="224" className="u-sub muted">점검 결과 · 오류 여부</text>
    <text x="700" y="36" textAnchor="end" className={warningCount ? 'u-sub t-pe' : 'u-sub muted'}>WARNING {warningCount}건</text>
    <text x="770" y="218" className="u-sub muted">WARNING은 코드 제외</text>
    {ladderRows.map(({ key, label, exit }, index) => {
      const y = 274 + index * 64;
      return <g key={key} className={ladder === key ? undefined : 'quiet'}>
        <rect x="750" y={y} width="530" height="56" rx="10" className={ladder === key ? 'n-sel' : 'node'}/>
        <text x="770" y={y + 37} className="u-key">{label}</text>
        <text x="1262" y={y + 37} textAnchor="end" className="u-code-key mono">→ exit {exit}</text>
      </g>;
    })}
    <g data-warning-result>
      <rect x="750" y="482" width="530" height="102" rx="14" className={verdictFill}/>
      <text x="770" y="524" className={'u-result mono ' + verdictFill + '-t'}>{finalLabel(result)}</text>
      <text x="1262" y="562" textAnchor="end" className={basis === '해석' ? 'u-sub t-sel' : 'u-sub muted'}>{finalBasis(basis)}</text>
    </g>
    <text x="0" y="626" className="u-sub muted"><tspan className="t-no">FAIL</tspan> 장애 · <tspan className="t-pe">PENDING</tspan> 확인 불가 · <tspan className="t-no">ERROR</tspan> 점검 자체의 오류 · <tspan className="t-pe">WARNING</tspan> 경고</text>
  </svg>;
}

function DesktopBoundary({ zoom }: { zoom: Zoom }) {
  const { limits: [lower, upper], threshold, value, display, warning } = zoom;
  const position = (reading: number) => 56 + (reading - lower) / (upper - lower) * 620;
  const boundary = position(threshold);
  const tone = warning ? 't-pe' : 't-ok';
  return <g data-boundary>
    <text x="36" y="508" className="u-code-key mono">실제 {value}% · 표시 {display}% → <tspan className={tone}>{warning ? 'WARNING' : 'OK'}</tspan></text>
    <rect x={boundary} y="532" width={676 - boundary} height="14" className="res-pe"/>
    <path d="M56,539 H676" className="edge thin"/>
    <path d={`M${boundary},526 V552`} className="threshold"/>
    <circle cx={position(value)} cy="539" r="11" className={'point ' + tone}/>
    <text x={boundary} y="574" textAnchor="middle" className="u-sub faint">기준 {threshold}%</text>
    <text x="676" y="574" textAnchor="end" className="u-sub t-pe">WARNING 구역</text>
  </g>;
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
    <path d={`M${center},${y - barHeight} V${y + barHeight}`} className="edge b41v-threshold"/>
    <circle cx={position(value)} cy={y} r={desktop ? 12 : 7} className={resultClass + ' b41v-boundary-point'}/>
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
  return <svg className="b41v-svg b41v-narrow" viewBox="0 0 328 950" role="img" aria-label={description} fontSize="14">
    <rect x="6" y="6" width="316" height="523" rx="10" className="zone-2"/>
    <text x="18" y="30" fontSize="16" fontWeight="800">경고 점검 — 기준을 넘을 때만</text>
    {metrics.map(({ key, label }, index) => {
      const reading = resources[key];
      const y = 61 + index * 102;
      const thresholdX = 18 + 292 * reading.threshold / 100;
      const { fill, label: mark } = warningMark(reading.item);
      return <g key={key} data-warning-metric={key}>
        <text x="18" y={y + 13} fontSize="16" fontWeight="800">{label}</text>
        <text x="90" y={y + 13} className="faint">기준 {reading.threshold}%</text>
        {badge(214, y - 6, 96, 27, 14, fill, mark)}
        <rect x="18" y={y + 31} width="292" height="13" rx="4" className="zone-3"/>
        <rect x="18" y={y + 31} width={292 * reading.raw / 100} height="13" rx="3"
          className={reading.item === 'WARNING' ? 'res-pe' : reading.basis.startsWith('시험 입력') ? 'res-sel' : 'res-ok'}/>
        <path d={`M${thresholdX},${y + 27} V${y + 49}`} className="edge b41v-threshold"/>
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
        {!firewall.active ? '방화벽을 끄면 WARNING' : resources.memory.threshold === 1 ? 'MEM 임시 기준 1% → WARNING' : '세 값 모두 기준 이내'}
        <tspan x="18" dy="21">{!firewall.active ? '회귀 기록 · UFW 비활성' : resources.memory.threshold === 1 ? '실측값을 사용한 이해용 예시' : 'MEM·CPU 시험 입력에서 경계 확인'}</tspan>
      </text>}
    <path d="M33,530 V548" className="edge"/>
    <rect x="6" y="549" width="316" height="132" rx="9" className="node"/>
    <text x="18" y="573" fontSize="16" fontWeight="800">Health Check → 최종 판정</text>
    <text x="18" y="597" className="muted">STEP 7에서 수행한 상태 점검</text>
    {checks.map((check, index) => {
      const label = index === 0 ? '프로세스' : '포트·PID';
      return <g key={label}>{badge(18 + 149 * index, 606, 142, 27, 14, check === 'OK' ? 'res-ok' : 'res-no',
        check === 'OK' ? `✓ ${label} OK` : `✕ ${label} FAIL`)}</g>;
    })}
    <text x="18" y="660" className="muted">경고 (코드 제외)</text>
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
  const sources = new Set([finalBasis(result.basis), ...Object.values(result.resources).map(reading => reading.basis), result.firewall.basis]);
  return <>
    <CurrentSource>{[...sources].join(' · ')}</CurrentSource>
    <div className="b41v-controls">
      <div className="b41v-control-set b41v-warning-choice">
        <span className="b41v-control-label">경고 조건</span>
        <div className="b41v-seg" role="group" aria-label="경고 조건">
          {(Object.keys(choices) as WarningCondition[]).map(option => <button type="button" key={option}
            aria-pressed={option === condition} onClick={() => setCondition(option)}>{choices[option]}</button>)}
        </div>
      </div>
      <AgentChoice value={agent} onChange={setAgent} labels={{ running: "정상 실행 상태", stopped: "Agent 종료로 장애 감지 시험" }}/>
      <p className="b41v-control-label">실습 STEP 8 · Agent 실행 중 <code>monitor_demo MONITOR_MEM_WARN=1</code>로 한 번만 임계값을 낮춰 WARNING 확인</p>
      <p className="b41v-control-label">방화벽 상태는 <code>agent-admin</code>의 조회 권한으로 확인(← STEP 3)</p>
    </div>
    <div className="b41v-drawing" data-verdict={result.ladder}>
      <DesktopDiagram result={result} zoom={zoom}/>
      <MobileDiagram result={result} zoom={zoom}/>
      <div className="b41v-result-flow" aria-label="monitor.sh 실행 결과 세 종류">
        <div><b>상태 판정 → 터미널</b><span>{agent === 'stopped' ? 'FAIL 2건' : 'Health Check OK'} · WARNING {result.warningCount}건</span></div>
        <div><b>측정값 → monitor.log</b><span>1줄 추가 · PID:{agent === 'stopped' ? 'N/A' : '숫자'}</span></div>
        <div><b>최종 종료 코드</b><span className={result.exit === 0 ? 'b41v-text-ok' : 'b41v-text-no'}>exit {result.exit}</span></div>
      </div>
      <p className="story-role-sub">WARNING·FAIL 문구는 운영 로그에 남지 않습니다. 자동 알림·자동 복구 기능은 없으며 향후 별도 이벤트 로그를 추가할 수 있습니다.</p>
      <p className="b41v-sr-only" role="status">
        {finalLabel(result)} · {finalBasis(result.basis)}. {' '}
        {metrics.map(({ key, label }) => {
          const { raw, display, item, basis } = result.resources[key];
          return `${label} ${display}%, ${raw !== Number(display) ? '실제 ' + raw + '%, ' : ''}${item}, ${basis}`;
        }).join('. ')}. 방화벽 {result.firewall.active ? 'active' : 'inactive'}, {result.firewall.item}, {result.firewall.basis}.
      </p>
    </div>
  </>;
}
