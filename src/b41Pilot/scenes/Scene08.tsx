import { useId, useState } from 'react';
import { CurrentSource } from '../Provenance';
import { healthCopy, verdictLabels } from '../copy';
import { healthChecks, monitorMeasurements, monitorVerdict, type AgentState } from '../simulation';
import { AgentChoice, Arrow, ArrowMarkers } from './SceneDiagramParts';

const description = '설정 확인 뒤 프로세스와 포트 점검 결과를 모아 판정합니다. FAIL 또는 PENDING이면 exit 1, ERROR가 있으면 exit 2, 모두 없으면 exit 0입니다.';
const checks = [
  {
    key: 'process', title: '① Agent 프로세스', prompt: 'pgrep · Agent PID 확인', label: '① 프로세스',
    ok: '맞는 프로세스 있음', fail: '맞는 프로세스 없음', pending: '패턴이 설정되지 않음',
    x: 142.2, width: 256,
  },
  {
    key: 'port', title: '② 15034 포트', prompt: 'ss · LISTEN 소유 PID 확인', label: '② 포트',
    ok: '0.0.0.0 · Agent가 연결 대기', fail: '포트 닫힘 · 주소 또는 PID 불일치', pending: '포트 사용 프로세스 확인 불가',
    x: 426.7, width: 270.2,
  },
] as const;
const ruleBranches = ['OK', 'FAIL', 'PENDING'] as const;
const [portOwnerLabel, portOwnerPid] = healthCopy.running.port.split(' PID ');

type DiagramProps = { agent: AgentState; verdict: ReturnType<typeof monitorVerdict>; summary: string };

function DesktopDiagram({ agent, verdict, summary }: DiagramProps) {
  const id = useId();
  const { ladder, counts } = verdict;
  const statuses = healthChecks[agent];

  return <svg className="b41v-svg b41v-wide" viewBox="0 0 1280 491" preserveAspectRatio="xMidYMin meet"
    role="img" aria-label={description}>
    <ArrowMarkers id={id} size={14}/>
    <g className="aside">
      <rect x="7.1" y="21.3" width="113.8" height="78.2" rx="10" className="node"/>
      <text x="19.9" y="55.5" fontSize="23" fontWeight="800">설정 확인</text>
      <text x="19.9" y="82.5" fontSize="18">통과하면 →</text>
      <text x="19.9" y="130.8" fontSize="18" className="sub">문제면 점검 전</text>
      <text x="19.9" y="152.2" fontSize="18" className="sub">종료 · exit 2</text>
    </g>
    <Arrow id={id} path="M120.9,60.4 H138"/>

    {checks.map((check, index) => {
      const { x, width, title, prompt, label, key } = check;
      const status = statuses[index];
      const passed = status === 'OK';
      return <g key={key}>
        <rect x={x} y="21.3" width={width} height="78.2" rx="10" className="node"/>
        <text x={x + 16} y="55.5" fontSize="23" fontWeight="800">{title}</text>
        <text x={x + 16} y="85.3" fontSize="18" className="muted">{prompt}</text>
        <path d={`M${x},84 H${x - 10} V423 H${x}`} className="edge e-sel"/>
        {ruleBranches.map((branch, i) => {
          const y = 107 + i * 88;
          const active = branch === status;
          const showPortOwner = active && key === 'port' && passed;
          const branchFill = branch === 'OK' ? 'res-ok' : 'res-no';
          return <g key={branch} data-text-card={showPortOwner ? 'port-owner' : undefined}
            className={branch === 'PENDING' ? 'aside' : active ? undefined : 'quiet'}>
            <path d={`M${x - 10},${y + 40} H${x}`} className={active ? 'edge e-sel' : 'edge thin'}/>
            <rect x={x} y={y} width={width} height="79.6" rx="8.5" className={active ? branchFill + ' n-sel' : 'zone'}/>
            <text x={x + 16} y={y + 26} fontSize="18" fontWeight="800"
              className={branch === 'OK' ? 'k-ok' : branch === 'FAIL' ? 'k-no' : 'muted'}>{branch}</text>
            <text x={showPortOwner ? x + width - 12 : x + 16} y={y + (showPortOwner ? 26 : 48)}
              textAnchor={showPortOwner ? 'end' : undefined} fontSize="18" className="muted">
              {branch === 'OK' ? check.ok : branch === 'FAIL' ? check.fail : '확인할 수 없음'}
            </text>
            {showPortOwner ? <text x={x + 16} y={y + 48} fontSize="18" className="muted">
              {portOwnerLabel}{' '}<tspan x={x + 16} y={y + 72} className="mono">PID {portOwnerPid}</tspan>
            </text> : (active || branch === 'PENDING') && <text x={x + 16} y={y + 71} fontSize="18"
              className={active && (passed || key === 'port') ? 'mono' : 'muted'}>
              {active ? healthCopy[agent][key] : check.pending}
            </text>}
          </g>;
        })}
        <rect x={x} y="391.1" width={width} height="64" rx="8.5" className={passed ? 'res-ok' : 'res-no'}/>
        <text x={x + 16} y="416.7" fontSize="18" fontWeight="700">{label}</text>
        <text x={x + 16} y="443.7" fontSize="28" className={passed ? 'res-ok-t' : 'res-no-t'}>{passed ? '✓ OK' : '✕ FAIL'}</text>
        <Arrow id={id} path={index === 0 ? 'M398.2,60.4 H422.4' : 'M696.9,60.4 H714'}/>
      </g>;
    })}

    <g className="aside">
      <rect x="718.2" y="21.3" width="113.8" height="78.2" rx="10" className="node"/>
      <text x="731" y="55.5" fontSize="23" fontWeight="800">기타 점검</text>
      <text x="731" y="82.5" fontSize="18">방화벽·자원</text>
    </g>
    <path d="M775.1,99.6 V386.8" className="edge thin dash"/>
    <rect x="718.2" y="391.1" width="113.8" height="64" rx="8.5" className="res-ok"/>
    <text x="731" y="416.7" fontSize="18" fontWeight="700">방화벽·자원</text>
    <text x="731" y="443.7" fontSize="18" className="res-ok-t">✓ OK</text>
    <path d="M270.2,455.1 V472.2 M561.8,455.1 V472.2 M775.1,455.1 V472.2" className="edge"/>
    <Arrow id={id} path="M270.2,472.2 H843.4 V67.6 H856.2" selected/>
    <text x="157.9" y="479.3" fontSize="18" className="muted">기록 후</text>

    <rect x="860.4" y="28.4" width="163.6" height="78.2" rx="10" className="node frame"/>
    <text x="942.2" y="61.2" fontSize="18" fontWeight="800" textAnchor="middle">FAIL · PENDING</text>
    <text x="942.2" y="88.2" fontSize="18" fontWeight="800" textAnchor="middle">하나라도 있나?</text>
    <Arrow id={id} path="M1024,67.6 H1083.7" selected={ladder === 'v1'}/>
    <text x="1055.3" y="56.9" fontSize="18" className="muted" textAnchor="middle">있음</text>
    {counts.fail > 0 && <text x="1055.3" y="92.4" fontSize="18" className="k-no" textAnchor="middle">FAIL {counts.fail}</text>}
    <Arrow id={id} path="M942.2,106.7 V145.1" selected={ladder !== 'v1'}/>
    <text x="954.3" y="132.3" fontSize="18" className="muted">없음</text>

    <g className={ladder === 'v1' ? 'quiet' : undefined}>
      <rect x="860.4" y="149.3" width="163.6" height="78.2" rx="10" className="node frame"/>
      <text x="942.2" y="182" fontSize="18" fontWeight="800" textAnchor="middle">ERROR가</text>
      <text x="942.2" y="209.1" fontSize="18" fontWeight="800" textAnchor="middle">하나라도 있나?</text>
    </g>
    <Arrow id={id} path="M1024,188.4 H1083.7" selected={ladder === 'v2'}/>
    <text x="1055.3" y="177.8" fontSize="18" className="muted" textAnchor="middle">있음</text>
    <Arrow id={id} path="M942.2,227.6 V266" selected={ladder === 'v3'}/>
    <text x="954.3" y="253.2" fontSize="18" className="muted">없음</text>

    {[
      { exit: 1, x: 1088, y: 28.4, width: 185, fill: 'res-no' },
      { exit: 2, x: 1088, y: 149.3, width: 185, fill: 'res-no' },
      { exit: 0, x: 860.4, y: 270.2, width: 163.6, fill: 'res-ok' },
    ].map(({ exit, x, y, width, fill }) => {
      const code = exit as keyof typeof verdictLabels;
      const active = verdict.exit === exit;
      return <g key={exit} className={exit === 2 ? 'aside' : active ? undefined : 'quiet'}>
        <rect x={x} y={y} width={width} height="78.2" rx="10" className={active ? fill : 'node'}/>
        <text x={x + width / 2} y={y + 34} fontSize={exit === 2 ? 22 : 28} textAnchor="middle"
          fontWeight="800" className={active ? fill + '-t mono' : 'mono'}>{verdictLabels[code]}</text>
        <text x={x + width / 2} y={y + 63} fontSize="18" textAnchor="middle" className={active ? fill + '-t mono' : 'mono'}>
          exit {exit}{exit === 2 && ' · STEP 8'}
        </text>
      </g>;
    })}
    <g className="aside">
      <text x="1059.6" y="291.6" fontSize="18">WARNING·UNKNOWN은</text>
      <text x="1059.6" y="315.7" fontSize="18">종료 코드 판정에서 제외</text>
      <text x="1059.6" y="339.9" fontSize="18">→ STEP 8</text>
    </g>
    <text x="860.4" y="389.7" fontSize="18" className="u-evidence muted">{monitorMeasurements[agent]}</text>
    <text x="860.4" y="412.4" fontSize="18" className="mono muted">{summary}</text>
    <text x="860.4" y="436.6" fontSize="18" className="faint sub">※ ①에서 Agent를 찾지 못하면</text>
    <text x="860.4" y="459.4" fontSize="18" className="faint sub">②에서 포트 사용 PID 비교 생략</text>
  </svg>;
}

function MobileDiagram({ agent, verdict, summary }: DiagramProps) {
  const id = useId();
  const statuses = healthChecks[agent];
  return <svg className="b41v-svg b41v-narrow" viewBox="0 0 328 955" role="img" aria-label={description} fontSize="14">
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
    <text x="18" y="513" fontWeight="800">계속 점검 · 방화벽·자원</text>
    <text x="310" y="513" textAnchor="end" className="k-ok">✓ OK</text>
    <Arrow id={id} path="M33,530 V550"/>
    <rect x="6" y="554" width="316" height="114" rx="9" className="node"/>
    <text x="18" y="577" fontSize="16" fontWeight="800">기록 후 결과 모아서</text>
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
    <CurrentSource>{monitorMeasurements[agent]}</CurrentSource>
    <div className="b41v-lifetime-compare" aria-label="두 프로그램의 실행 방식 비교 · 개념도">
      <div className="b41v-lifetime"><b>Agent · 제공</b><span className="b41v-life-start">시작</span><span className="b41v-life-bar" data-active="true">서비스 계속 실행 · 종료할 때까지 ━━━▶</span></div>
      <div className="b41v-lifetime"><b>monitor.sh · 직접 개발</b><span className="b41v-life-start">시작</span><span className="b41v-life-start">→ 한 차례 점검 → 기록 → 종료</span></div>
    </div>
    <div className="b41v-check-targets" aria-label="monitor.sh가 점검하는 두 대상">
      <section className="b41v-panel"><h2 className="story-role-key">Agent 상태 점검 · Health Check</h2>
        <div className="b41v-check-pair"><span><code>pgrep</code> → Agent PID</span><b aria-label="PID 일치 확인">=</b><span><code>ss</code> → 15034 포트 소유 PID</span></div>
        <p className="story-role-sub">프로세스 실행 및 LISTEN 소유 PID 일치 여부</p>
      </section>
      <section className="b41v-panel"><h2 className="story-role-key">Linux 시스템 상태 점검</h2>
        <div className="b41v-check-pair"><b>CPU</b><b>메모리</b><b>디스크</b><b>방화벽</b></div>
        <p className="story-role-sub">OrbStack이 Ubuntu에 노출한 시스템 전체 사용률 (Agent 개별·Mac 전체 사용률과 구분)</p>
        <p className="story-role-sub">동료평가 실측 사례 · 약 15GiB 메모리, 논리 CPU 5개 → 낮은 사용률</p>
      </section>
    </div>
    <div className="b41v-controls">
      <AgentChoice value={agent} onChange={setAgent}/>
      <p className="b41v-control-label">하나의 monitor.sh · STEP 7 점검 → STEP 8 판정 기준 → STEP 9 기록</p>
      <ol className="b41v-execution-order" aria-label="실제 실행 순서">
        {['준비(도구·설정 파일·설정값)', '① 프로세스 판단', '② 포트 판단', '③ 방화벽 판단', '④ 자원 판단', '기록', '최종 판정·종료 코드'].map(label =>
          <li key={label}>{label}</li>)}
      </ol>
    </div>
    <p className="story-role-sub">Agent를 종료해도 일반 점검 흐름에서는 방화벽·자원 점검과 로그 기록을 마친 뒤 종료합니다.</p>
    <div className="b41v-drawing" data-verdict={verdict.ladder}>
      <DesktopDiagram agent={agent} verdict={verdict} summary={summary}/>
      <MobileDiagram agent={agent} verdict={verdict} summary={summary}/>
      <p className="b41v-sr-only" role="status">
        {result} · {monitorMeasurements[agent]}. {healthCopy[agent].process}. {healthCopy[agent].port}. 방화벽·자원 OK. {summary}.
      </p>
    </div>
  </>;
}
