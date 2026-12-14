import { b42Evidence } from './evidenceData';
import { Axes, EndMark, numberLabel, plotScale, ResponsiveSvg, Series, type Sample } from './figures';
import { Tag } from './screenCopy';
import { ComparisonTable, FlowNode, Legend } from './visualLayout';

const { cpu, healthy30, guard256, heap256, oomEnd256, worker256 } = b42Evidence;
const leak = b42Evidence.sim1.find(run => run.limit === 128)!;
const run256 = b42Evidence.sim1.find(run => run.limit === 256)!;
const representativeEnd = healthy30.durationMs / 1000;
const roundedDuration = (milliseconds: number) => (milliseconds / 1000).toFixed(1);

function RssPanel({ label, samples, end, max, ticks, events = [] }: {
  label: string;
  samples: readonly Sample[];
  end: number;
  max: number;
  ticks: number[];
  events?: readonly number[];
}) {
  return <ResponsiveSvg label={label} height={214}>{width => {
    const scale = plotScale(width, 12, 182, end, max);
    return <>
      <Axes scale={scale} xTicks={ticks} yTicks={[0, max / 2, max]} />
      {events.map(t => <line key={t} className="b42-event-guide" x1={scale.x(t)} x2={scale.x(t)} y1={12} y2={182} />)}
      <Series samples={samples} scale={scale} />
    </>;
  }}</ResponsiveSvg>;
}

const flushPairs = healthy30.flush.map(event => {
  const after = healthy30.rss.findIndex(([time]) => time >= event.t);
  return { event, before: healthy30.rss[after - 1][1], after: healthy30.rss[after][1] };
});

export function MemoryCycleScene() {
  const leakEnd = Math.ceil(leak.endS);
  return <figure className="b42-figure">
    <div className="b42v-model">
    <Legend><Tag>개념도</Tag> 메모리 순환 · 실측값 아님</Legend>
    <div className="b42v-cycle-row">
      <div>
        <h3>메모리를 다시 쓰는 과정</h3>
        <div className="b42-cycle-steps"><FlowNode>할당</FlowNode><span className="b42-arrow">→</span><FlowNode>사용</FlowNode><span className="b42-arrow">→</span><FlowNode>해제</FlowNode></div>
        <p className="b42-loop-back">↶ 다시 할당</p>
      </div>
      <div className="b42v-cycle-leak">
        <h3>해제하지 않으면</h3>
        <div className="b42-cycle-steps"><FlowNode>할당</FlowNode><span className="b42-arrow">→</span><FlowNode>사용</FlowNode><span className="b42-arrow">⇢</span><FlowNode>해제 없음</FlowNode></div>
        <p className="b42-branch">계속 할당 → 사용량 누적</p>
      </div>
    </div>
    </div>
    <div className="b42v-measured">
    <Legend><Tag>실측</Tag> worker RSS (KiB) · 두 실행</Legend>
    <div className="b42-cycle-layout">
      <div className="b42v-curve">
        <h3>누수 · <code>128 / 80 / false</code></h3>
        <p className="b42-graph-note">시간 0–{leakEnd}초 · 세로 0–160,000 KiB</p>
        <RssPanel label="누수 실행 worker RSS가 한 방향으로 증가" samples={leak.samples}
          end={leakEnd} max={160_000} ticks={[0, 5, 10, 15]} />
      </div>
      <div className="b42v-curve">
        <h3>정상 · <code>512 / 30 / false</code></h3>
        <p className="b42-graph-note">시간 0–{Math.round(representativeEnd)}초 · 세로 0–600,000 KiB · 점선 = 정리 로그 시각</p>
        <RssPanel label="정상 실행 worker RSS가 정리 시점마다 감소" samples={healthy30.rss}
          end={representativeEnd} max={600_000} ticks={[0, 50, 100, 150]} events={healthy30.flush.map(event => event.t)} />
        <ul className="b42-flush-list">{flushPairs.map(({ event, before, after }) =>
          <li key={event.t}><code>Memory Cache Flushed</code> +{event.t}초 · {numberLabel(before)} → {numberLabel(after)} KiB</li>)}</ul>
      </div>
    </div>
    <p className="b42-graph-note">두 실측 그래프는 환경변수 값과 세로축 눈금이 다릅니다. 시나리오별 RSS 변화의 모양을 비교합니다.</p>
    <p className="b42-source">{leak.run} · oom-memoryguard.txt 1–88행 / {healthy30.run} · cpu-threshold.txt {healthy30.sourceLines.join('–')}행</p>
  </div>
  </figure>;
}

const endEvents = [
  { time: oomEnd256.lastSeen, label: 'worker 마지막 표본' },
  { time: guard256[0].t, label: '앱 MemoryGuard 로그 2줄' },
  { time: oomEnd256.endS, label: '부모 종료 · SIG' + oomEnd256.signal },
  { time: oomEnd256.firstMissing, label: 'worker 처음 미관측' },
];

export function HeapRssScene() {
  return <figure className="b42-figure">
    <Legend><Tag>실측</Tag> 같은 실행의 1초 RSS 표본과 Heap 로그 · 원점은 래퍼가 부모를 시작한 시각 · 단위가 달라 위아래로 나눔</Legend>
    <ResponsiveSvg label="위 worker RSS 선(KiB), 아래 앱 Heap 계단(MB). 오른쪽 띠는 worker가 사라진 관측 구간." height={486}>{width => {
      // Four end events fall within one second: labels sit in a column right of the plots, joined by leader lines.
      const labelColumn = width >= 760 ? 190 : 0;
      const rss = plotScale(width - labelColumn, 44, 196, 34, 300_000);
      const heap = plotScale(width - labelColumn, 272, 424, 34, 300);
      const ticks = width < 560 ? [0, 10, 20, 34] : [0, 5, 10, 15, 20, 25, 30, 34];
      return <>
        <text x={0} y={22} className="b42-svg-title">worker RSS (KiB) <tspan className="b42-svg-note">· 운영체제 1초 표본</tspan></text>
        <text x={0} y={250} className="b42-svg-title">앱 Current Heap (MB) <tspan className="b42-svg-note">· 앱 로그 · 측정 방식 미확인</tspan></text>
        <rect className="b42-band" x={rss.x(oomEnd256.lastSeen)} y={38}
          width={rss.x(oomEnd256.firstMissing) - rss.x(oomEnd256.lastSeen)} height={386} />
        <Axes scale={rss} xTicks={ticks} yTicks={[0, 150_000, 300_000]} showTime={false} />
        <Axes scale={heap} xTicks={ticks} yTicks={[0, 150, 300]} />
        <Series samples={worker256.samples} scale={rss} dots />
        <Series samples={heap256} scale={heap} variant="app" stairs dots />
        {endEvents.map(({ time }, index) => {
          const x = rss.x(time);
          if (!labelColumn) return <line key={time} className="b42-event-guide" x1={x} x2={x} y1={38} y2={424} />;
          const y = 92 + 42 * index;
          return <g key={time}>
            <line className="b42-event-guide" x1={x} x2={x} y1={y} y2={424} />
            <line className="b42-event-guide" x1={x} x2={rss.right + 30} y1={y} y2={y} />
            <text className="b42-end-label" x={rss.right + 36} y={y + 6}>{index + 1} · +{time.toFixed(3)}초</text>
          </g>;
        })}
        {labelColumn > 0 && <text className="b42-svg-note" x={rss.right + 36} y={92 + 42 * 4 + 6}>띠 = 관측 범위</text>}
      </>;
    }}</ResponsiveSvg>
    <ol className="b42-events">{endEvents.map(({ time, label }) => <li key={time}>
      <b>+{time.toFixed(3)}초</b> · {label}
    </li>)}</ol>
    <div className="b42-app-log"><h3>앱 로그 · 2번 사건</h3>{guard256.map(event => <code key={event.text}>{event.text}</code>)}</div>
    <p className="b42-caption">띠는 worker가 마지막으로 관측된 뒤 처음 미관측되기까지의 범위입니다.</p>
    <p>worker 1초 표본의 최대값(274,464 KiB)과 부모 종료 때 받은 <code>ru_maxrss</code>(299,860 KiB)는 대상과 재는 방법이 달라 섞지 않습니다 <Tag>실측</Tag>.</p>
    <p className="b42-source">{run256.run} · oom-memoryguard.txt 184–291행</p>
  </figure>;
}

export function MemoryExitScene() {
  return <figure className="b42-figure">
    <Legend><Tag>실측</Tag> 이번 실행의 세 기록 <Tag>해석</Tag> 종료 주체</Legend>
    <div className="b42v-judge" aria-label="세 기록을 교차해 종료 주체를 판단">
      <div className="b42v-record"><b>앱 로그</b><span>MemoryGuard 자체 종료 메시지 ✓</span><Tag>실측</Tag></div>
      <div className="b42v-record"><b>부모 종료 상태</b><span>SIG{run256.signal} · 래퍼가 보낸 신호 없음</span><Tag>실측</Tag></div>
      <div className="b42v-record"><b>커널 기록</b><span><code>oom_kill</code> 0 → 0 · OOM 로그 없음</span><Tag>실측</Tag></div>
      <span className="b42-arrow" aria-hidden="true">→</span>
      <div className="b42v-verdict"><span>종료 주체</span><span className="b42v-result">앱의 MemoryGuard</span><Tag>해석</Tag></div>
    </div>
    <Legend><Tag>개념</Tag> 두 종료 경로</Legend>
    <div className="b42-exit-desktop">
    <ComparisonTable label="두 종료 경로와 이번 실험의 흔적" columns={['앱의 MemoryGuard', '이번 실험', '커널의 OOM Killer']} rows={[
      { label: '누가 판단하나', cells: ['앱', '✓ 자체 종료 메시지 있음', '운영체제 커널'] },
      { label: '무엇을 보나', cells: ['앱이 정한 한도', '앱이 한도 초과를 기록', '시스템 전체 메모리 부족'] },
      { label: '무엇이 남나', cells: ['앱 로그', <>× <code>oom_kill</code> 0 → 0 · 커널 로그에 OOM 없음</>, <><code>oom_kill</code> 증가 · 커널 로그</>] },
    ]} />
    </div>
    <div className="b42-exit-mobile">
      <h3>앱의 MemoryGuard</h3>
      <p>앱이 정한 한도 · 앱 로그에 자체 종료 메시지 ✓</p>
      <h3>커널의 OOM Killer</h3>
      <p>시스템 전체 메모리 부족 · 이번 실행에서 <code>oom_kill</code> 0 → 0 × · OOM 로그 없음 ×</p>
    </div>
    <div className="b42-app-log"><h3>앱 로그</h3>{guard256.map(({ clock, text }) => <code key={text}>{clock} [MemoryGuard] {text}</code>)}</div>
    <p className="b42-caption">래퍼 기록 · 부모 종료 SIG{run256.signal} · 래퍼가 보낸 신호 없음. 세 기록으로 앱의 MemoryGuard가 종료한 것으로 판단합니다.</p>
    <p className="b42-source">{run256.run} · oom-memoryguard.txt 249–253행 · wrapper-and-kernel-checks.txt 13–18행</p>
  </figure>;
}

export function CpuBeforeAfterScene() {
  return <figure className="b42-figure">
    <Legend><Tag>실측</Tag> 대표 실행 2회 · 앱 로그 Current Load (%) · <code>MEMORY_LIMIT=512</code> · <code>MULTI_THREAD_ENABLE=false</code> 고정</Legend>
    <ResponsiveSvg height={440} label="CPU_MAX_OCCUPY 100과 30 비교. 100은 위반 뒤 종료, 30은 150초 시간 제한까지 진행했고 이후는 확인하지 않음.">{width => {
      const before = plotScale(width, 44, 172, representativeEnd, 60, 60);
      const after = plotScale(width, 250, 378, representativeEnd, 60, 60);
      const ticks = width < 560 ? [0, Math.round(cpu.endS), 150] : [0, Math.round(cpu.endS), 50, 75, 100, 125, 150];
      const endY = before.y(cpu.load.at(-1)![1]);
      return <>
        <text x={0} y={22} className="b42-svg-title"><tspan className="mono">CPU_MAX_OCCUPY=100</tspan> <tspan className="b42-svg-note">· 512 / 100 / false</tspan></text>
        <text x={0} y={228} className="b42-svg-title"><tspan className="mono">CPU_MAX_OCCUPY=30</tspan> <tspan className="b42-svg-note">· 512 / 30 / false</tspan></text>
        <Axes scale={before} xTicks={ticks} yTicks={[0, 30, 60]} showTime={false} />
        <Axes scale={after} xTicks={ticks} yTicks={[0, 30, 60]} />
        <Series samples={cpu.load} scale={before} variant="app" stairs />
        <Series samples={healthy30.load} scale={after} variant="app" stairs />
        <EndMark x={before.x(cpu.endS)} y={endY} />
        <text className="b42-end-label" x={before.x(cpu.endS) + 14} y={endY + 6}>위반 · 종료 {roundedDuration(cpu.durationMs)}초</text>
        <line className="b42-event-guide" x1={after.right} x2={after.right} y1={after.top} y2={after.bottom} />
        <text className="b42-end-label" x={after.right - 10} y={after.top + 16} textAnchor="end">{Math.round(representativeEnd)}초 시간 제한 · 이후 미확인</text>
      </>;
    }}</ResponsiveSvg>
    <div className="b42-cpu-outcome">
      <div className="b42v-measured">
        <p className="b42v-zone-head"><Tag>실측</Tag> 같은 조건의 다른 실행 묶음</p>
        <p><b><code>CPU_MAX_OCCUPY</code> 80 · 100</b> → 위반 로그와 함께 종료 · 5회</p>
        <p><b><code>CPU_MAX_OCCUPY</code> 30 · 10</b> → 150초 시간 제한까지 진행 · 2회</p>
        <p className="b42-graph-note">위 두 그래프는 그중 대표 1회씩입니다.</p>
      </div>
      <p className="b42v-partial"><b>PARTIAL</b> · 공식 요구(관제 도구로 CPU 급상승 확인) · 두 경우 모두 OS 측정 CPU 급상승 미관측 — 5-2와 같은 판정</p>
    </div>
    <p className="b42-caption">30 실행 종료 이유 · <code>{healthy30.stopReason}</code> (래퍼 시간 제한)</p>
    <p className="b42-source">{cpu.run} · cpu-threshold.txt {cpu.sourceLines.join('–')}행 / {healthy30.run} · 같은 파일 {healthy30.sourceLines.join('–')}행</p>
  </figure>;
}
