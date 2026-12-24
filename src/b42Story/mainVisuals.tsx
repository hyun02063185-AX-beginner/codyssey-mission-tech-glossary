import { Fragment, type ReactNode } from 'react';
import { b42Evidence as evidence } from './evidenceData';
import { Axes, ResponsiveSvg, plotScale, type Sample } from './figures';
import { Tag } from './tag';
import type { MainScreenId } from './navigation';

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
      <Card title="B4-1 서버 상태 점검(1분 간격)">
        <ResponsiveSvg label="1분 간격 점검" height={110}>{width => <>
          <line className="b42-axis-base" x1={30} x2={width - 30} y1={48} y2={48}/>
          {[0, 1].map(v => <g key={v}><circle className="r2-point" r={8} cx={30 + v * (width - 60)} cy={48}/><text x={30 + v * (width - 60)} y={78} textAnchor="middle">{v}분</text></g>)}
          <rect className="r2-band" x={width * .25} y={30} width={width * .37} height={36} rx={6}/>
          <text x={width * .435} y={22} textAnchor="middle">장애</text>
        </>}</ResponsiveSvg>
      </Card>
      <span className="r2-observation-arrow" aria-hidden="true">→</span>
      <Card title="B4-2 연속 관찰(1초 간격)">
        <ResponsiveSvg label="1초 간격 연속 관찰" height={110}>{width => <>
          <line className="b42-axis-base" x1={30} x2={width - 30} y1={48} y2={48}/>
          {Array.from({ length: 61 }, (_, i) => <circle key={i} className="r2-point" r={Math.max(0, Math.min(3, (width - 60) / 180))} cx={30 + i * (width - 60) / 60} cy={48}/>)}
          <text x={30} y={78} textAnchor="middle">0초</text><text x={width - 30} y={78} textAnchor="middle">60초</text>
        </>}</ResponsiveSvg>
      </Card>
    </div>
    <div className="r2-box"><p className="u-key">원인 추론</p><p>메모리 증가 / 연산 부하 / 작업 멈춤</p></div>
  </figure>;
}

function ProgramStructure() {
  const label = 'Linux 실습 환경 개념도. Wrapper는 Agent와 Watch를 실행합니다. Agent의 상태는 /proc에 공개되고 Watch가 읽습니다. 각 프로그램은 자신의 기록을 남깁니다.';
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
        <text x="560" y="200" textAnchor="middle" className="u-key">/proc</text><text x="560" y="227" textAnchor="middle" className="u-sub">(Linux 커널이 보여 주는 정보)</text></g>
      <g className="r2-svg-arrows" markerEnd="url(#r2-arrow)">
        {['M440 92H165V174','M680 115H790V152H955V174','M680 80H835','M285 210H440','M835 210H680','M165 244V294','M955 244V294'].map(d => <path key={d} d={d}/>)}
      </g>
      <g className="u-sub" textAnchor="middle">
        <text x="305" y="82">실행</text><text x="742" y="140">실행</text><text x="757" y="70">기록</text><text x="362" y="198">상태 공개</text>
        <text x="757" y="198">읽기</text><text x="195" y="275">기록</text><text x="985" y="275">기록</text>
      </g>
    </svg>
    <div className="r2-program-narrow r2-linux">
      <p className="u-key">Linux 실습 환경 · 개념도</p>
      <Card title="Wrapper(직접 개발)"><p>↓ 기록 · 실험 기록(Wrapper)</p></Card>
      <p className="r2-link">↓ 실행</p>
      <Card title="Agent(제공 프로그램)"><p>↓ 기록 · 앱 로그(Agent)</p></Card>
      <p className="r2-link">↓ 상태 공개</p>
      <Card title="/proc"><p>Linux 커널이 보여 주는 정보</p></Card>
      <p className="r2-link">↑ 읽기</p>
      <Card title="Watch(직접 개발)"><p>Wrapper → 실행</p><p>↓ 기록 · 관제 데이터(Watch)</p></Card>
    </div>
  </figure>;
}

function Conditions() {
  return <figure className="r2-figure">
    <p className="u-key">실측 조건 · 공통: 일반 사용자, 키, 포트 15034, 로그</p>
    <div className="r2-grid three">
      <Card title="메모리 누수"><p>MEMORY_LIMIT: 메모리 한도(MB)</p><p className="u-result">128 → 200 → 256</p><p>CPU_MAX_OCCUPY: 80%</p><p>MULTI_THREAD_ENABLE: false</p></Card>
      <Card title="CPU 장애"><p>CPU_MAX_OCCUPY: CPU 한도(%)</p><p className="u-result">100 → 30</p><p>MEMORY_LIMIT: 512 MB</p><p>MULTI_THREAD_ENABLE: false</p></Card>
      <Card title="교착상태"><p>MULTI_THREAD_ENABLE: 멀티스레드 관련 설정(true/false)</p><p className="u-result">true → false</p><p>MEMORY_LIMIT: 512 MB</p><p>CPU_MAX_OCCUPY: 30%</p></Card>
    </div>
  </figure>;
}

function ProcessTarget() {
  return <figure className="r2-figure">
    <p className="u-meta">개념도</p>
    <div className="r2-target">
      <Card title="부모 · PID"/>
      <p className="r2-target-link">생성 <span aria-hidden="true">→</span></p>
      <div className="r2-box r2-target-worker"><p className="u-key">자식 Worker · PID</p><p>실제 작업 · 관찰 대상</p></div>
      <p className="r2-target-link">상태 공개 <span aria-hidden="true">→</span></p>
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

function MemoryLeak() {
  return <figure className="r2-figure" aria-label="할당과 해제 개념 및 Heap과 RSS 실측">
    <div className="r2-model">
      <p className="u-meta">개념도 · 메모리 사용</p>
      <Flow items={['할당','사용','해제','다른 작업에 사용 가능']}/>
      <Flow items={['할당','사용','해제 누락','누적','다른 프로그램이 쓸 메모리 감소']} warning="해제 누락"/>
    </div>
    <p className="u-sub"><Tag>실측</Tag> MEMORY_LIMIT=256 · 부모 시작 후 시간(초) · 점은 기록된 표본</p>
    <div className="r2-grid">
      <div className="r2-chart"><p className="u-key">Heap · 동적 메모리 영역</p><p className="u-sub">Agent 로그 Current Heap · MB</p>
        <PointChart id="heap" label="Heap 로그 증가" series={[{name:'Current Heap (MB)', samples:evidence.heap256}]} xMax={35} yMax={300} xTicks={[0,10,20,30,35]} yTicks={memoryTicks} end={memoryEnd}/>
        <p className="u-result">25 → 275 MB</p><p className="u-sub">앱 로그의 메모리 값 증가</p>
      </div>
      <div className="r2-chart"><p className="u-key">RSS · 물리 메모리에 올라온 양</p><p className="u-sub">Watch · Worker /proc · MiB</p>
        <PointChart id="rss" label="Worker RSS 증가 (MiB)" series={[memorySeries]} xMax={35} yMax={300} xTicks={[0,10,20,30,35]} yTicks={memoryTicks} end={memoryEnd}/>
        <p className="u-result">약 18.0 → 268.0 MiB</p><p className="u-sub">OS가 잰 물리 메모리 사용량 증가</p>
      </div>
    </div>
    <p className="u-meta">원본 KiB를 1024로 나눔(표시값은 소수 첫째 자리) · 점선은 부모 종료 32.710초</p>
  </figure>;
}

function MemoryProtection() {
  return <figure className="r2-figure">
    <p className="u-meta">실측</p>
    <div className="r2-grid three">
      <Card title="앱 로그 · MemoryGuard"><p className="u-key">Self-terminating process</p></Card>
      <Card title="커널 기록 · oom_kill"><p>커널이 메모리 부족으로 종료한 횟수</p><p className="u-result">0 → 0</p></Card>
      <Card title="래퍼 기록 · 보낸 종료 신호"><p className="u-key">wrapper_sent=none</p></Card>
    </div>
    <p className="u-key">〔해석〕 커널의 메모리 부족 처리 전에 앱이 먼저 종료</p>
    <div className="r2-chart"><p className="u-key">한도별 부모 실행 생존 시간(ms)</p><p>기록: Wrapper의 run.txt · 가로축 MEMORY_LIMIT(MB) · 점은 기록된 표본</p>
      <PointChart id="survival" label="한도별 생존 시간" series={[{name:'부모 실행 생존 시간 (ms)',samples:evidence.sim1.map(run => [run.limit,run.durationMs] as const)}]} xMax={300} yMax={40000} xTicks={[0,128,200,256]} yTicks={[0,10000,20000,30000,40000]} xUnit=" MB"/>
      <p className="u-result">{evidence.sim1.map(run => run.durationMs.toLocaleString('en-US')).join(' / ')} ms</p><p>한도 증가 시 종료 지연</p>
    </div>
  </figure>;
}

function CpuUsage() {
  return <figure className="r2-figure">
    <p className="u-meta">개념도 · 논리 CPU 1개</p>
    <div className="r2-grid">
      <Card title="실행"><div className="r2-cpu-slots">{['A','A','A','B','C'].map((t,i) => <span key={i}>{t}</span>)}</div></Card>
      <Card title="대기"><Flow items={['스레드 B','스레드 C']}/></Card>
    </div>
    <Flow items={['CPU를 오래 점유','다른 작업 대기 시간 증가','시스템 지연']}/>
    <div className="r2-grid">
      <Card title="프로세스 사용률"><p>CPU 사용 시간 / 경과 시간</p><p className="u-result">약 100%</p></Card>
      <Card title="시스템 사용률"><p>전체 CPU 사용 시간 / 전체 CPU 시간</p><p className="u-result">약 17%</p></Card>
    </div>
    <p className="u-sub">〔시험 입력〕 바쁜 스레드 하나 · 논리 CPU 6개 → 프로세스 기준 약 100%, 시스템 기준 약 17% · 제공 앱의 기록이 아님</p>
  </figure>;
}

function CpuProtection() {
  return <figure className="r2-figure" aria-label="CPU 동일 실행의 두 지표 비교 및 한도 변경 전후">
    <p className="u-meta">실측 · 부모 시작 후 시간(초) · 세로축 % · 점은 기록된 표본</p>
    <div className="r2-grid">
      <div className="r2-chart"><p className="u-key">같은 한도 100 실행</p><p className="u-sub">● Current Load(Agent 로그)<br/>○ Worker CPU(Watch · /proc, 논리 CPU 1개=100)</p>
        <PointChart id="same-run" label="한도 100의 앱 부하와 Worker CPU 같은 시간축" series={[loadSeries,cpuSeries]} xMax={25} yMax={100} xTicks={[0,5,10,15,20,25]} yTicks={cpuTicks} end={cpuEnd}/>
        <p className="u-result">50.61%에서 위반 후 종료</p><p className="u-sub">Worker CPU 최대 4.01%</p>
      </div>
      <div className="r2-chart"><p className="u-key">한도 변경 전후의 앱 Current Load(Agent 로그)</p><p className="r2-legend u-sub"><span>● 한도 100</span><span>■ 한도 30</span></p>
        <PointChart id="before-after" label="한도 100과 30 앱 부하 변경 전후" series={[{...loadSeries,name:'한도 100 (%)'},{name:'한도 30 (%)',samples:evidence.healthy30.load,shape:'square'}]} xMax={150} yMax={100} xTicks={[0,30,60,90,120,150]} yTicks={cpuTicks} end={cpuEnd}/>
        <p className="u-sub">한도 100: 부모 24.046초 종료(점선)<br/>한도 30: 30%에 도달하면 다시 낮아졌으며 150초 제한까지 진행</p>
      </div>
    </div>
    <p className="u-sub">〔해석〕 80과 100에서 모두 50% 근처에서 위반했으므로 위반 기준은 설정한 한도와 따로 있는 것으로 보입니다.</p>
    <div className="r2-status"><p className="u-key">공식 요구 ‘CPU 급상승을 관제 도구로 확인’ — 급상승을 관측하지 못해 <span className="r2-result">PARTIAL</span></p></div>
  </figure>;
}

function SharedResources() {
  return <figure className="r2-figure">
    <p className="u-meta">개념도</p>
    <div className="r2-linux"><p className="u-key">프로세스</p>
      <div className="r2-grid">
        <div className="r2-box">
          <p className="u-key">경쟁 상태</p>
          <div className="r2-thread-columns"><Card title="스레드 A"/><Card title="스레드 B"/></div>
          <div className="r2-thread-columns r2-thread-arrows"><p>↓</p><p>↓</p></div>
          <Card title="공유 메모리"/>
        </div>
        <div className="r2-box">
          <p className="u-key">Lock(한 작업씩 접근)</p>
          <div className="r2-thread-columns"><Card title="스레드 A"/><Card title="스레드 B"/></div>
          <div className="r2-thread-columns r2-thread-arrows"><p>↓</p><p>↓</p></div>
          <Card title="Lock"/>
          <p className="r2-link">↓</p>
          <Card title="공유 메모리"/>
        </div>
      </div>
    </div>
    <Flow items={['획득','사용','해제']}/>
  </figure>;
}

function CircularWait() {
  return <figure className="r2-figure">
    <p className="u-meta">실측 · 앱 로그(Agent) · 부모 시작 후 시간(초)</p>
    <div className="r2-grid">
      {deadlock.steps.map(step => <p className="r2-box" key={step.line}><b>{step.t.toFixed(3)}초</b> {step.text}</p>)}
    </div>
    <p className="u-key">순환 대기 (해석)</p>
    <div className="r2-cycle">
      <div className="r2-box"><p className="u-key">작업 스레드 1</p></div>
      <div className="r2-cycle-edge r2-held"><span>←</span> 보유</div>
      <div className="r2-box"><p className="u-key">Shared_Memory_A</p></div>
      <div className="r2-cycle-edge r2-wait vertical">↓ 대기</div>
      <div/>
      <div className="r2-cycle-edge r2-wait vertical">↑ 대기</div>
      <div className="r2-box"><p className="u-key">Socket_Pool_B</p></div>
      <div className="r2-cycle-edge r2-held">보유 →</div>
      <div className="r2-box"><p className="u-key">작업 스레드 2</p></div>
    </div>
    <div className="r2-cycle-narrow">
      <Card title="작업 스레드 1"><p className="r2-held">Shared_Memory_A 보유</p><p className="r2-wait">Socket_Pool_B 대기</p></Card>
      <Card title="작업 스레드 2"><p className="r2-held">Socket_Pool_B 보유</p><p className="r2-wait">Shared_Memory_A 대기</p></Card>
    </div>
  </figure>;
}

function DeadlockDiagnosis() {
  return <figure className="r2-figure">
    <p className="u-meta">실측 · 부모 시작 후 시간(초) · 시간축: true 0~90초, false 0~150초</p>
    <div className="r2-grid">
      <div className="r2-chart"><p className="u-key">true: 로그 정지</p>
        <p className="u-sub">● 로그 · Agent<br/>■ Worker 생존 · Watch</p>
        <Timeline id="deadlock" compact/>
        <p className="u-sub">로그 9.192초 · PID 89.220초까지 관측</p>
        <p>작업 스레드 futex_wait · CPU 0 / RSS 정체</p>
      </div>
      <div className="r2-chart"><p className="u-key">false: 진행</p>
        <p className="u-sub">● 앱 Current Load · Agent<br/>세로축 %</p>
        <PointChart id="deadlock-false" label="false 실행의 앱 로그 진행" series={[{name:'Current Load (%)',samples:evidence.healthy30.load}]} xMax={150} yMax={100} xTicks={[0,30,60,90,120,150]} yTicks={cpuTicks} compact/>
        <p>작업 스레드 do_select · 로그 진행</p>
        <p className="u-result">임시 회피</p>
      </div>
    </div>
  </figure>;
}

function Summary() {
  return <figure className="r2-figure" aria-label="세 장애의 실측 비교와 장애 대응 절차">
    <p className="u-meta">실측 · 부모 시작 후 0~90초 · 세로축은 각 측정 단위 · 점은 실제 기록</p>
    <div className="r2-grid three">
      <div className="r2-chart"><p className="u-key">메모리 누수</p><p className="u-sub">Worker RSS · Watch · MiB</p>
        <PointChart id="summary-memory" label="RSS 증가 후 종료 (MiB)" series={[memorySeries]} xMax={90} yMax={300} xTicks={summaryTicks} yTicks={memoryTicks} end={memoryEnd} compact/>
        <p className="u-result">오르다 끊김</p><p className="u-sub">약 18.0 → 268.0 MiB<br/>부모 종료 32.710초 · MemoryGuard<br/>원본 KiB를 1024로 나눔</p></div>
      <div className="r2-chart"><p className="u-key">CPU 장애</p><p className="u-sub">● 앱 Load · Agent · %<br/>○ Worker CPU · Watch · %</p>
        <PointChart id="summary-cpu" label="앱 Load만 증가하고 OS CPU는 낮음" series={[loadSeries,cpuSeries]} xMax={90} yMax={100} xTicks={summaryTicks} yTicks={cpuTicks} end={cpuEnd} compact/>
        <p className="u-result">앱 부하만 상승</p><p className="u-sub">부모 종료 24.046초<br/>OS가 잰 CPU는 오르지 않음</p></div>
      <div className="r2-chart"><p className="u-key">교착상태</p><p className="u-sub">● 로그 · Agent · 초<br/>■ Worker 생존 · Watch · 초</p>
        <Timeline id="summary-lock" compact/>
        <p className="u-result">로그 멈춤 · PID 유지</p><p className="u-sub">로그 9.192초 · PID 89.220초까지 관측<br/>래퍼 시간 제한 종료 90.026초</p></div>
    </div>
    <div className="r2-procedure" aria-label="대응 절차"><Flow items={['관찰 대상 확인','증거 확보','장애 구별','임시 조치','전후 확인','근본 해결']}/></div>
  </figure>;
}

export const mainVisuals = {
  '1': Observation, '2': ProgramStructure, '3': Conditions, '4': ProcessTarget,
  '5': MemoryLeak, '6': MemoryProtection, '7': CpuUsage, '8': CpuProtection,
  '9': SharedResources, '10': CircularWait, '11': DeadlockDiagnosis, '12': Summary,
} satisfies Record<MainScreenId, () => ReactNode>;
