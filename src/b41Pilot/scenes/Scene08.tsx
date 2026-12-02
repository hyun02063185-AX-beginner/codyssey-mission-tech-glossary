import { useId, useState } from 'react';
import { healthCopy, verdictLabels } from '../copy';
import { healthChecks, monitorMeasurements, monitorVerdict, type AgentState } from '../simulation';
import { AgentChoice, Arrow, ArrowMarkers } from './SceneDiagramParts';

const description = '설정 확인 뒤 프로세스와 포트 점검 결과를 모아 판정합니다. FAIL 또는 PENDING이면 exit 1, ERROR가 있으면 exit 2, 모두 없으면 exit 0입니다.';
const checks = [
  {
    key: 'process', title: '① Agent 프로세스', prompt: 'Agent 프로세스 확인', label: '① 프로세스',
    ok: '맞는 프로세스 있음', fail: '맞는 프로세스 없음', pending: '패턴이 설정되지 않음',
    x: 200, width: 360,
  },
  {
    key: 'port', title: '② 15034 포트', prompt: '연결 대기 프로세스 확인', label: '② 포트',
    ok: '0.0.0.0 · Agent가 연결 대기', fail: '포트 닫힘 · 주소 또는 PID 불일치', pending: '포트 사용 프로세스 확인 불가',
    x: 600, width: 380,
  },
] as const;
const ruleBranches = ['OK', 'FAIL', 'PENDING'] as const;
const [portOwnerLabel, portOwnerPid] = healthCopy.running.port.split(' PID ');

type DiagramProps = { agent: AgentState; verdict: ReturnType<typeof monitorVerdict>; summary: string };

function DesktopDiagram({ agent, verdict, summary }: DiagramProps) {
  const id = useId();
  const { ladder, counts } = verdict;
  const statuses = healthChecks[agent];

  return <svg className="b41-diagram b41-wide" viewBox="0 0 1800 690" preserveAspectRatio="xMidYMin meet"
    role="img" aria-label={description}>
    <ArrowMarkers id={id} size={20}/>
    <g className="aside">
      <rect x="10" y="30" width="160" height="110" rx="14" className="node"/>
      <text x="28" y="78" fontSize="28" fontWeight="800">설정 확인</text>
      <text x="28" y="116" fontSize="26">통과하면 →</text>
      <text x="28" y="184" fontSize="24" className="sub">문제면 점검 전</text>
      <text x="28" y="214" fontSize="24" className="sub">종료 · exit 2</text>
    </g>
    <Arrow id={id} path="M170,85 H194"/>

    {checks.map((check, index) => {
      const { x, width, title, prompt, label, key } = check;
      const status = statuses[index];
      const passed = status === 'OK';
      return <g key={key}>
        <rect x={x} y="30" width={width} height="110" rx="14" className="node"/>
        <text x={x + 22} y="78" fontSize="32" fontWeight="800">{title}</text>
        <text x={x + 22} y="120" fontSize="26" className="muted">{prompt}</text>
        <path d={`M${x},118 H${x - 14} V595 H${x}`} className="edge e-sel"/>
        {ruleBranches.map((branch, i) => {
          const y = 150 + i * 124;
          const active = branch === status;
          const showPortOwner = active && key === 'port' && passed;
          const branchFill = branch === 'OK' ? 'res-ok' : 'res-no';
          return <g key={branch} data-text-card={showPortOwner ? 'port-owner' : undefined}
            className={branch === 'PENDING' ? 'aside' : active ? undefined : 'quiet'}>
            <path d={`M${x - 14},${y + 56} H${x}`} className={active ? 'edge e-sel' : 'edge thin'}/>
            <rect x={x} y={y} width={width} height="112" rx="12" className={active ? branchFill + ' n-sel' : 'zone'}/>
            <text x={x + 22} y={y + 36} fontSize="26" fontWeight="800"
              className={branch === 'OK' ? 'k-ok' : branch === 'FAIL' ? 'k-no' : 'muted'}>{branch}</text>
            <text x={showPortOwner ? x + width - 17 : x + 22} y={y + (showPortOwner ? 36 : 68)}
              textAnchor={showPortOwner ? 'end' : undefined} fontSize="26" className="muted">
              {branch === 'OK' ? check.ok : branch === 'FAIL' ? check.fail : '확인할 수 없음'}
            </text>
            {showPortOwner ? <text x={x + 22} y={y + 68} fontSize="26" className="muted">
              {portOwnerLabel}{' '}<tspan x={x + 22} y={y + 101} className="mono">PID {portOwnerPid}</tspan>
            </text> : (active || branch === 'PENDING') && <text x={x + 22} y={y + 100} fontSize="26"
              className={active && (passed || key === 'port') ? 'mono' : 'muted'}>
              {active ? healthCopy[agent][key] : check.pending}
            </text>}
          </g>;
        })}
        <rect x={x} y="550" width={width} height="90" rx="12" className={passed ? 'res-ok' : 'res-no'}/>
        <text x={x + 22} y="586" fontSize="26" fontWeight="700">{label}</text>
        <text x={x + 22} y="624" fontSize="28" className={passed ? 'res-ok-t' : 'res-no-t'}>{passed ? '✓ OK' : '✕ FAIL'}</text>
        <Arrow id={id} path={index === 0 ? 'M560,85 H594' : 'M980,85 H1004'}/>
      </g>;
    })}

    <g className="aside">
      <rect x="1010" y="30" width="160" height="110" rx="14" className="node"/>
      <text x="1028" y="78" fontSize="28" fontWeight="800">기타 점검</text>
      <text x="1028" y="116" fontSize="26">방화벽·자원</text>
    </g>
    <path d="M1090,140 V544" className="edge thin dash"/>
    <rect x="1010" y="550" width="160" height="90" rx="12" className="res-ok"/>
    <text x="1028" y="586" fontSize="26" fontWeight="700">방화벽·자원</text>
    <text x="1028" y="624" fontSize="28" className="res-ok-t">✓ OK</text>
    <path d="M380,640 V664 M790,640 V664 M1090,640 V664" className="edge"/>
    <Arrow id={id} path="M380,664 H1186 V95 H1204" selected/>
    <text x="222" y="674" fontSize="26" className="muted">모아서</text>

    <rect x="1210" y="40" width="230" height="110" rx="14" className="node frame"/>
    <text x="1325" y="86" fontSize="26" fontWeight="800" textAnchor="middle">FAIL · PENDING</text>
    <text x="1325" y="124" fontSize="26" fontWeight="800" textAnchor="middle">하나라도 있나?</text>
    <Arrow id={id} path="M1440,95 H1524" selected={ladder === 'v1'}/>
    <text x="1484" y="80" fontSize="26" className="muted" textAnchor="middle">있음</text>
    {counts.fail > 0 && <text x="1484" y="130" fontSize="26" className="k-no" textAnchor="middle">FAIL {counts.fail}</text>}
    <Arrow id={id} path="M1325,150 V204" selected={ladder !== 'v1'}/>
    <text x="1342" y="186" fontSize="26" className="muted">없음</text>

    <g className={ladder === 'v1' ? 'quiet' : undefined}>
      <rect x="1210" y="210" width="230" height="110" rx="14" className="node frame"/>
      <text x="1325" y="256" fontSize="26" fontWeight="800" textAnchor="middle">ERROR가</text>
      <text x="1325" y="294" fontSize="26" fontWeight="800" textAnchor="middle">하나라도 있나?</text>
    </g>
    <Arrow id={id} path="M1440,265 H1524" selected={ladder === 'v2'}/>
    <text x="1484" y="250" fontSize="26" className="muted" textAnchor="middle">있음</text>
    <Arrow id={id} path="M1325,320 V374" selected={ladder === 'v3'}/>
    <text x="1342" y="356" fontSize="26" className="muted">없음</text>

    {[
      { exit: 1, x: 1530, y: 40, width: 260, fill: 'res-no' },
      { exit: 2, x: 1530, y: 210, width: 260, fill: 'res-no' },
      { exit: 0, x: 1210, y: 380, width: 230, fill: 'res-ok' },
    ].map(({ exit, x, y, width, fill }) => {
      const code = exit as keyof typeof verdictLabels;
      const active = verdict.exit === exit;
      return <g key={exit} className={exit === 2 ? 'aside' : active ? undefined : 'quiet'}>
        <rect x={x} y={y} width={width} height="110" rx="14" className={active ? fill : 'node'}/>
        <text x={x + width / 2} y={y + 48} fontSize={exit === 2 ? 26 : 30} textAnchor="middle"
          fontWeight="800" className={active ? fill + '-t mono' : 'mono'}>{verdictLabels[code]}</text>
        <text x={x + width / 2} y={y + 88} fontSize="26" textAnchor="middle" className={active ? fill + '-t mono' : 'mono'}>
          exit {exit}{exit === 2 && ' · STEP 8'}
        </text>
      </g>;
    })}
    <g className="aside">
      <text x="1490" y="410" fontSize="26">WARNING·UNKNOWN은</text>
      <text x="1490" y="444" fontSize="26">종료 코드 판정에서 제외</text>
      <text x="1490" y="478" fontSize="26">→ STEP 8</text>
    </g>
    <text x="1210" y="548" fontSize="26" className="muted">{monitorMeasurements[agent]}</text>
    <text x="1210" y="580" fontSize="26" className="mono muted">{summary}</text>
    <text x="1210" y="614" fontSize="24" className="faint sub">※ ①에서 Agent를 찾지 못하면</text>
    <text x="1210" y="646" fontSize="24" className="faint sub">②에서 포트 사용 PID 비교 생략</text>
  </svg>;
}

function MobileDiagram({ agent, verdict, summary }: DiagramProps) {
  const id = useId();
  const statuses = healthChecks[agent];
  return <svg className="b41-diagram b41-narrow" viewBox="0 0 328 955" role="img" aria-label={description} fontSize="14">
    <ArrowMarkers id={id} size={8}/>
    <rect x="6" y="6" width="316" height="58" rx="9" className="zone"/>
    <text x="18" y="29" fontSize="16" fontWeight="800">설정 확인</text>
    <text x="18" y="49" className="muted">통과하면 점검 · 설정 문제면 exit 2</text>
    <Arrow id={id} path="M33,64 V82"/>

    {checks.map((check, index) => {
      const y = index === 0 ? 86 : 285;
      const status = statuses[index];
      return <g key={check.key}>
        <rect x="6" y={y} width="316" height="175" rx="9" className="node"/>
        <text x="18" y={y + 23} fontSize="16" fontWeight="800">{check.title}</text>
        <text x="18" y={y + 43} className="muted">{check.prompt}</text>
        <path d={`M18,${y + 52} V${y + 161} H27`} className="edge thin"/>
        {ruleBranches.map((branch, i) => {
          const top = y + 54 + i * 36;
          const active = status === branch;
          const fill = branch === 'OK' ? 'res-ok' : 'res-no';
          return <g key={branch} className={branch === 'PENDING' ? 'aside' : active ? undefined : 'quiet'}>
            <path d={`M18,${top + 15} H28`} className={active ? 'edge e-sel' : 'edge thin'}/>
            <rect x="28" y={top} width="282" height="32" rx="6" className={active ? fill + ' n-sel' : 'zone'}/>
            <text x="38" y={top + 21} className={active ? fill + '-t' : 'muted'}>{branch}</text>
            <text x="298" y={top + 21} textAnchor="end" className={active ? 'mono' : 'muted'}>
              {active ? healthCopy[agent][check.key] : branch === 'PENDING' ? '확인할 수 없음' : branch === 'OK' ? check.ok : check.fail}
            </text>
          </g>;
        })}
        <Arrow id={id} path={`M33,${y + 175} V${y + 195}`}/>
      </g>;
    })}

    <rect x="6" y="484" width="316" height="46" rx="9" className="zone"/>
    <text x="18" y="513" fontWeight="800">기타 점검 · 방화벽·자원</text>
    <text x="310" y="513" textAnchor="end" className="k-ok">✓ OK</text>
    <Arrow id={id} path="M33,530 V550"/>
    <rect x="6" y="554" width="316" height="114" rx="9" className="node"/>
    <text x="18" y="577" fontSize="16" fontWeight="800">결과 모아서</text>
    <text x="310" y="577" textAnchor="end" className="muted">{monitorMeasurements[agent]}</text>
    {[...statuses, 'OK'].map((status, index) => {
      const x = 18 + index * 99;
      const fill = status === 'OK' ? 'res-ok' : 'res-no';
      return <g key={index}>
        <rect x={x} y="590" width="93" height="31" rx="5" className={fill}/>
        <text x={x + 46} y="611" textAnchor="middle" className={fill + '-t'}>
          {['①', '②', '기타'][index]} {status}
        </text>
      </g>;
    })}
    <text x="18" y="648" className="mono muted">{summary}</text>
    <Arrow id={id} path="M33,668 V690" selected/>
    {[
      { code: 1, label: 'FAIL·PENDING이 있나?' },
      { code: 2, label: '없고 ERROR가 있나?' },
      { code: 0, label: '둘 다 없음' },
    ].map(({ code, label }, index) => {
      const y = 694 + index * 72;
      const active = verdict.exit === code;
      const fill = code === 0 ? 'res-ok' : 'res-no';
      return <g key={code} className={active ? undefined : 'quiet'}>
        <rect x="6" y={y} width="316" height="61" rx="8" className={active ? fill + ' n-sel' : 'node'}/>
        <text x="18" y={y + 23} fontWeight="800">{label}</text>
        <text x="18" y={y + 45} className={active ? fill + '-t mono' : 'muted mono'}>
          → {verdictLabels[code as keyof typeof verdictLabels]} · exit {code}
        </text>
        {index < 2 && <Arrow id={id} path={`M33,${y + 61} V${y + 70}`} selected={verdict.exit === 0}/>}
      </g>;
    })}
    <text x="18" y="927" className="muted">WARNING·UNKNOWN은 판정에서 제외</text>
    <text x="18" y="947" className="muted">설정 · monitor.sh verdict()</text>
  </svg>;
}

export default function Scene08() {
  const [agent, setAgent] = useState<AgentState>('running');
  const verdict = monitorVerdict([...healthChecks[agent], 'OK']);
  const { fail, pending, error } = verdict.counts;
  const summary = `fail=${fail} pending=${pending} error=${error}`;
  const result = `${verdictLabels[verdict.exit]} · exit ${verdict.exit}`;
  return <>
    <div className="b41-stage-controls">
      <AgentChoice value={agent} onChange={setAgent}/>
      <p className="b41-execution-order">실제 실행 순서 — 준비(도구·설정 파일·설정값) → <b>① 프로세스 → ② 포트</b> → ③ 방화벽 → ④ 자원 → 기록 → 최종 판정</p>
    </div>
    <div className="b41-drawing" data-verdict={verdict.ladder}>
      <DesktopDiagram agent={agent} verdict={verdict} summary={summary}/>
      <MobileDiagram agent={agent} verdict={verdict} summary={summary}/>
      <p className="b41-sr-only" role="status">
        {result} · {monitorMeasurements[agent]}. {healthCopy[agent].process}. {healthCopy[agent].port}. 방화벽·자원 OK. {summary}.
      </p>
    </div>
  </>;
}
