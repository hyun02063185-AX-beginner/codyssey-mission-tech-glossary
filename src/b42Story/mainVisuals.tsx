import { Fragment, type ReactNode } from 'react';
import { b42Evidence as evidence } from './evidenceData';
import { Axes, ResponsiveSvg, plotScale, type Sample } from './figures';
import { Tag } from './tag';
import type { MainScreenId } from './navigation';
import { StepScene, StepTable } from './steps/StepScene';
import { summaryTable } from './stepCopy';
import { introCopy } from './introCopy';
import { useSearchParams } from 'react-router-dom';
import { DiningScene, ProcessDeadlockScene, PreventionScene } from './preventionScenes';
import { theoryCopy } from './preventionCopy';

const rss = evidence.worker256.samples.map(([t, kib]) => [t, kib / 1024] as const);
const cpu = evidence.cpu.workerCpu.flatMap(([t, value]) => value === null ? [] : [[t, value] as const]);
const memoryEnd = evidence.oomEnd256.endS;
const cpuEnd = evidence.cpu.endS;
const deadlock = evidence.deadlock;

type PointSeries = {
  name: string;
  samples: readonly Sample[];
  shape?: 'circle' | 'ring' | 'square';
  format?: (value: number) => string;
};

function Point({ x, y, shape = 'circle', title }: { x: number; y: number; shape?: PointSeries['shape']; title: string }) {
  return shape === 'square'
    ? <rect className="r2-point square" data-sample="" x={x - 2} y={y - 2} width={4} height={4}><title>{title}</title></rect>
    : <circle className={`r2-point ${shape}`} data-sample="" cx={x} cy={y} r={shape === 'ring' ? 2.6 : 3.2}><title>{title}</title></circle>;
}

function PointChart({ id, label, series, xMax, yMax, xTicks, yTicks, end, compact = false, xUnit = '초' }: {
  id: string; label: string; series: readonly PointSeries[]; xMax: number; yMax: number;
  xTicks: readonly number[]; yTicks: readonly number[]; end?: number; compact?: boolean; xUnit?: string;
}) {
  const height = compact ? 180 : 210;
  return <div data-chart={id}>
    <ResponsiveSvg label={label} height={height}>{width => {
      const scale = plotScale(width, 15, height - 34, xMax, yMax, yMax >= 10000 ? 83 : width < 350 ? 54 : 76);
      const timeTicks = width < 380 && xTicks.length > 4
        ? xTicks.filter((_, index) => index === xTicks.length - 1 || (index % 2 === 0 && index < xTicks.length - 2))
        : xTicks;
      return <>
        <Axes scale={scale} xTicks={timeTicks} yTicks={yTicks} showTime={false}/>
        <g className="r2-axis-labels">{timeTicks.map(t => <text key={t} x={scale.x(t)} y={height - 10} textAnchor="middle">{t}</text>)}</g>
        {series.map(({ name, samples, shape, format }) => <g key={name} data-series={name}>
          {samples.map(([t, v], index) => <Point key={index} x={scale.x(t)} y={scale.y(v)} shape={shape}
            title={`${name}: ${t}${xUnit}, ${format ? format(v) : v}`}/>)}
        </g>)}
        {end !== undefined && <line className="r2-event" x1={scale.x(end)} x2={scale.x(end)} y1={scale.top} y2={scale.bottom}><title>부모 종료 {end.toFixed(3)}초</title></line>}
      </>;
    }}</ResponsiveSvg>
  </div>;
}

function Timeline({ id, compact = false }: { id: string; compact?: boolean }) {
  const height = compact ? 180 : 210;
  return <div data-chart={id}><ResponsiveSvg height={height} label="앱 로그 정지와 Worker 관찰 지속">{width => {
    const scale = plotScale(width, 15, height - 34, 90, 1, width < 350 ? 54 : 76);
    const ticks = [0, 30, 60, 90];
    return <>
      <g className="b42-axis">
        {ticks.map(t => <g key={t}><line x1={scale.x(t)} x2={scale.x(t)} y1={scale.top} y2={scale.bottom}/>
          <text x={scale.x(t)} y={height - 10} textAnchor="middle">{t}</text></g>)}
        <path className="b42-axis-base" d={`M${scale.left} ${scale.bottom}H${scale.right}`}/>
      </g>
      <text x={2} y={46}>로그</text><text x={2} y={111}>PID</text>
      <g data-series="앱 로그">{deadlock.logTimes.map((t, index) => <Point key={index} x={scale.x(t)} y={40} title={`앱 로그 ${t}초`}/>)}</g>
      <g data-series="Worker 생존">{deadlock.rss.map(([t]) => <Point key={t} x={scale.x(t)} y={105} shape="square" title={`Worker 관측 ${t}초`}/>)}</g>
    </>;
  }}</ResponsiveSvg></div>;
}

function Flow({ items, warning }: { items: readonly string[]; warning?: string }) {
  return <div className="r2-flow">{items.map((item, index) => <Fragment key={index}>
    {index > 0 && <b aria-hidden="true">→</b>}<span className={item === warning ? 'warning' : undefined}>{item}</span>
  </Fragment>)}</div>;
}

function Card({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="r2-box"><p className="u-key">{title}</p>{children}</div>;
}

function Observation() {
  return <figure className="r2-figure" aria-label="주기 점검과 연속 관찰">
    <p className="u-meta">개념도</p>
    <div className="r2-observation">
      <Card title="이전 미션 B4-1 · 1분 간격 점검">
        <ResponsiveSvg label="1분 간격 점검" height={110}>{width => <>
          <line className="b42-axis-base" x1={30} x2={width - 30} y1={48} y2={48}/>
          {[0, 1].map(v => <g key={v}><circle className="r2-point" r={8} cx={30 + v * (width - 60)} cy={48}/><text x={30 + v * (width - 60)} y={78} textAnchor="middle">{v}분</text></g>)}
          <rect className="r2-band" x={width * .25} y={30} width={width * .37} height={36} rx={6}/>
          <text x={width * .435} y={22} textAnchor="middle">장애</text>
        </>}</ResponsiveSvg>
      </Card>
      <span className="r2-observation-arrow" aria-hidden="true">→</span>
      <Card title="이번 미션 B4-2 · 1초 간격 관찰">
        <ResponsiveSvg label="1초 간격 연속 관찰" height={110}>{width => <>
          <line className="b42-axis-base" x1={30} x2={width - 30} y1={48} y2={48}/>
          {Array.from({ length: 61 }, (_, i) => <circle key={i} className="r2-point" r={Math.max(0, Math.min(3, (width - 60) / 180))} cx={30 + i * (width - 60) / 60} cy={48}/>)}
          <text x={30} y={78} textAnchor="middle">0초</text><text x={width - 30} y={78} textAnchor="middle">60초</text>
        </>}</ResponsiveSvg>
      </Card>
    </div>
    <div className="r2-box"><p className="u-key">구별할 장애</p><p><b>메모리 누수</b> · 다 쓴 메모리를 돌려주지 않아 계속 쌓인다</p><p><b>CPU 과점유</b> · 한 프로그램이 CPU를 오래 차지한다</p><p><b>교착상태</b> · 서로 상대의 자원을 기다려 작업이 멈춘다</p></div>
    <p className="u-key">이번 미션의 순서</p><Flow items={["장애 실험","관찰","진단","조치","검증","보고"]}/>
  </figure>;
}

function ProgramStructure() {
  const label = 'Linux 실습 환경 개념도. Wrapper는 Agent와 Watch를 실행한다. Linux 커널은 Agent의 자원을 관리하고 사용 상태를 /proc으로 제공한다. Watch가 /proc을 읽는다. 각 프로그램은 자신의 기록을 남긴다.';
  return <figure className="r2-figure r2-program" aria-label={label}>
    <svg className="r2-program-wide" viewBox="0 0 1120 372" role="img" aria-label={label}>
      <defs><marker id="r2-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path fill="var(--presentation-ink)" d="M0 0L10 5L0 10Z"/>
      </marker></defs>
      <rect x="10" y="10" width="1100" height="350" rx="12" className="r2-svg-frame"/>
      <text x="35" y="40" className="u-key">Linux 실습 환경</text><text x="250" y="40" className="u-sub">개념도</text>
      {[
        [440,60,64,'Wrapper(직접 개발)'], [835,60,64,'실험 기록(Wrapper)'],
        [45,174,70,'Agent(제공 프로그램)'], [835,174,70,'Watch(직접 개발)'],
        [45,294,50,'앱 로그(Agent)'], [835,294,50,'관제 데이터(Watch)'],
      ].map(([x,y,h,title]) => <g key={String(title)} className="r2-svg-box"><rect x={x} y={y} width="240" height={h} rx="8"/>
        <text x={Number(x)+120} y={Number(y)+Number(h)/2+7} textAnchor="middle" className="u-key">{title}</text></g>)}
      <g className="r2-svg-box"><rect x="440" y="174" width="240" height="70" rx="8"/>
        <text x="560" y="200" textAnchor="middle" className="u-key">Linux 커널</text><text x="560" y="227" textAnchor="middle" className="u-sub">(/proc으로 사용 상태 제공)</text></g>
      <g className="r2-svg-arrows" markerEnd="url(#r2-arrow)">
        {['M440 92H165V174','M680 115H790V152H955V174','M680 80H835','M440 210H285','M835 210H680','M165 244V294','M955 244V294'].map(d => <path key={d} d={d}/>)}
      </g>
      <g className="u-sub" textAnchor="middle">
        <text x="305" y="82">실행</text><text x="742" y="140">실행</text><text x="757" y="70">기록</text><text x="362" y="198">자원 관리</text>
        <text x="757" y="198">읽기</text><text x="195" y="275">기록</text><text x="985" y="275">기록</text>
      </g>
    </svg>
    <div className="r2-program-narrow r2-linux">
      <p className="u-key">Linux 실습 환경 · 개념도</p>
      <Card title="Wrapper(직접 개발)"><p>↓ 기록 · 실험 기록(Wrapper)</p></Card>
      <p className="r2-link">↓ 실행</p>
      <Card title="Agent(제공 프로그램)"><p>↓ 기록 · 앱 로그(Agent)</p></Card>
      <p className="r2-link">↑ 자원 관리</p>
      <Card title="Linux 커널"><p>(/proc으로 사용 상태 제공)</p></Card>
      <p className="r2-link">↑ 읽기</p>
      <Card title="Watch(직접 개발)"><p>Wrapper → 실행</p><p>↓ 기록 · 관제 데이터(Watch)</p></Card>
    </div>
    <div className="b42s-roles">{[
      ['Agent(제공)','장애 상황을 재현하고 자신의 로그를 남긴다'],
      ['Linux(운영체제)','프로그램을 실행하고 자원을 관리하며 실제 사용 상태를 기록한다'],
      ['Watch(직접 개발)','Linux의 기록을 1초마다 읽어 자원 사용률을 기록한다'],
      ['Wrapper(직접 개발)','실험의 실행과 종료를 관리하고 실행 결과를 기록한다'],
    ].map(([name,role])=><Card key={name} title={name}><p>{role}</p></Card>)}</div>
  </figure>;
}

function Conditions() {
  const cards = [
    ['메모리 누수','MEMORY_LIMIT을 바꿔 생존 시간을 비교한다','128 → 200 → 256 MB','고정 CPU_MAX_OCCUPY 80%, MULTI_THREAD_ENABLE false','실제 물리 메모리 사용량이 증가했다','실측'],
    ['CPU 과점유','CPU_MAX_OCCUPY를 바꿔 전후를 비교한다','100 → 30%','고정 MEMORY_LIMIT 512 MB, MULTI_THREAD_ENABLE false','실제 과점유 대신 내부 부하 수치로 모의 재현한 것으로 추정한다','실측과 추론'],
    ['교착상태','MULTI_THREAD_ENABLE을 바꿔 재현과 회피를 비교한다','true → false','고정 MEMORY_LIMIT 512 MB, CPU_MAX_OCCUPY 30%','작업을 나누어 맡은 스레드들이 서로의 자원을 기다리며 진행이 멈췄다','실측과 해석'],
  ];
  return <figure className="r2-figure">
    <p className="u-key">공통 · 일반 사용자 / 키 / 포트 15034 / 로그 · 비교할 값은 우리가 정했다</p>
    <div className="b42s-conditions">{cards.map(([title,requirement,value,fixed,result,tag])=><div className="b42s-condition" key={title}>
      <p className="u-key">{title}</p><div><strong>미션이 요구한 실험</strong><p>{requirement}</p><p className="u-result">{value}</p><p>{fixed}</p></div>
      <div><strong>실험으로 확인한 동작</strong><p>{result}</p><Tag>{tag}</Tag></div>
    </div>)}</div>
  </figure>;
}

function ProcessTarget() {
  return <figure className="r2-figure">
    <p className="u-meta">개념도</p>
    <div className="r2-target">
      <Card title="부모 · PID"/>
      <p className="r2-target-link">생성 <span aria-hidden="true">→</span></p>
      <div className="r2-box r2-target-worker"><p className="u-key">자식 Worker · PID</p><p>실제 작업 · 관찰 대상</p></div>
      <p className="r2-target-link">커널이 기록 <span aria-hidden="true">→</span></p>
      <Card title="/proc"/>
      <p className="r2-target-link">읽기 <span aria-hidden="true">←</span></p>
      <Card title="Watch"/>
    </div>
    <div className="r2-grid">
      <Card title="첫 실행 부모 메모리"><p className="u-result">약 {(evidence.firstRun.parentRssKiB / 1024).toFixed(1)} MiB</p><p>수행 기록 요약</p></Card>
      <Card title="재실행 Worker 메모리"><p className="u-result">약 {rss[0][1].toFixed(1)} → {rss.at(-1)![1].toFixed(1)} MiB</p><p>실측 · Watch</p></Card>
    </div>
    <p className="u-meta">원본 KiB를 1024로 나눔, 표시값은 소수 첫째 자리</p>
  </figure>;
}

const memorySeries = { name: 'Worker RSS', samples: rss, format: (v: number) => `${v.toFixed(1)} MiB` };
const loadSeries = { name: 'Current Load (%)', samples: evidence.cpu.load };
const cpuSeries = { name: 'Worker CPU (%)', samples: cpu, shape: 'ring' as const };
const memoryTicks = [0, 100, 200, 300];
const cpuTicks = [0, 25, 50, 75, 100];
const summaryTicks = [0, 30, 60, 90];

function Summary() {
  return <figure className="r2-figure" aria-label="세 장애의 실측 비교와 장애 대응 절차">
    <p className="u-meta">실측 · 부모 시작 후 0~90초 · 세로축은 각 측정 단위 · 점은 실제 기록</p>
    <div className="r2-grid three">
      <div className="r2-chart"><p className="u-key">메모리 누수</p><p className="u-sub">Worker RSS · Watch · MiB</p>
        <PointChart id="summary-memory" label="RSS 증가 후 종료 (MiB)" series={[memorySeries]} xMax={90} yMax={300} xTicks={summaryTicks} yTicks={memoryTicks} end={memoryEnd} compact/>
        <p className="u-result">오르다 끊김</p><p className="u-sub">약 18.0 → 268.0 MiB<br/>부모 종료 32.710초 · MemoryGuard<br/>원본 KiB를 1024로 나눔</p></div>
      <div className="r2-chart"><p className="u-key">CPU 과점유</p><p className="u-sub">● 내부 부하 · Agent · %<br/>○ Worker CPU · Watch · %</p>
        <PointChart id="summary-cpu" label="앱 Load만 증가하고 OS CPU는 낮음" series={[loadSeries,cpuSeries]} xMax={90} yMax={100} xTicks={summaryTicks} yTicks={cpuTicks} end={cpuEnd} compact/>
        <p className="u-result">내부 부하만 상승</p><p className="u-sub">부모 종료 24.046초<br/>OS가 잰 CPU는 급상승하지 않음</p></div>
      <div className="r2-chart"><p className="u-key">교착상태</p><p className="u-sub">● 로그 · Agent · 초<br/>■ Worker 생존 · Watch · 초</p>
        <Timeline id="summary-lock" compact/>
        <p className="u-result">로그 멈춤 · PID 유지</p><p className="u-sub">로그 9.192초 · PID 89.220초까지 관측<br/>Wrapper 시간 제한 종료 90.026초</p></div>
    </div>
    <StepTable table={summaryTable}/><div className="r2-procedure" aria-label="대응 절차"><Flow items={introCopy.flow.split(' → ')}/></div>
  </figure>;
}

function ViewPicker({ views, defaultView, children }: {
  views: readonly (readonly [string, string])[];
  defaultView: string;
  children: (view: string) => ReactNode;
}) {
  const [params, setParams] = useSearchParams();
  const view = params.get('view') ?? defaultView;
  return <>
    <div className="b42s-scene b42d-views" role="group" aria-label="보기 선택">
      {views.map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => {
        if (view === id) return;
        setParams(old => {
          const next = new URLSearchParams(old);
          next.set('view', id);
          next.delete('step');
          next.delete('method');
          if (id === 'prevention') next.set('method', 'order');
          return next;
        }, { replace: true, preventScrollReset: true });
      }}>{label}</button>)}
    </div>
    <Fragment key={view}>{children(view)}</Fragment>
  </>;
}

function DeadlockViews() {
  return <ViewPicker defaultView="app" views={[[ 'app', '실제 앱 로그'], ['dining', '식사하는 철학자들'], ['process', '프로세스 사이의 교착상태']]}>
    {view => view === 'dining' ? <DiningScene/> : view === 'process' ? <ProcessDeadlockScene/> : <StepScene page={10}/>}
  </ViewPicker>;
}

function ActionViews() {
  return <>
    <div className="b42d-action-comparison">
      <div><strong>{theoryCopy.prevention.temporaryTitle}</strong><p>{theoryCopy.prevention.temporary}</p></div>
      <div><strong>{theoryCopy.prevention.fundamentalTitle}</strong><p>{theoryCopy.prevention.fundamental}</p></div>
    </div>
    <ViewPicker defaultView="actual" views={[[ 'actual', '실제 조치 결과'], ['prevention', '예방 시뮬레이션']]}>
      {view => view === 'prevention' ? <PreventionScene/> : <StepScene page={12}/>}
    </ViewPicker>
  </>;
}

export const mainVisuals = {
  '1': Observation, '2': ProgramStructure, '3': Conditions, '4': ProcessTarget,
  '5': () => <StepScene page={5}/>, '6': () => <StepScene page={6}/>, '7': () => <StepScene page={7}/>,
  '8': () => <StepScene page={8}/>, '9': () => <StepScene page={9}/>, '10': DeadlockViews,
  '11': () => <StepScene page={11}/>, '12': ActionViews, '13': Summary,
} satisfies Record<MainScreenId, () => ReactNode>;
