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
  return <ResponsiveSvg label={label} height={146}>{width => {
    const scale = plotScale(width, 10, 118, end, max);
    return <>
      <Axes scale={scale} xTicks={ticks} yTicks={[0, max / 2, max]} />
      {events.map(t => <line key={t} className="b42-event-guide" x1={scale.x(t)} x2={scale.x(t)} y1={10} y2={118} />)}
      <Series samples={samples} scale={scale} />
    </>;
  }}</ResponsiveSvg>;
}

const flushPairs = healthy30.flush.map(event => {
  const after = healthy30.rss.findIndex(([time]) => time >= event.t);
  return { event, before: healthy30.rss[after - 1][1], after: healthy30.rss[after][1] };
});

export function MemoryCycleScene() {
  return <figure className="b42-figure">
    <Legend><Tag>개념도</Tag> 메모리 순환 <Tag>실측</Tag> worker RSS (KiB)</Legend>
    <div className="b42-cycle-layout">
      <div className="b42-cycle">
        <h2>메모리를 다시 쓰는 과정</h2>
        <div className="b42-cycle-steps"><FlowNode>할당</FlowNode><span>→</span><FlowNode>사용</FlowNode><span>→</span><FlowNode>해제</FlowNode></div>
        <p className="b42-loop-back">↶ 다시 할당</p>
        <div className="b42-cycle-steps"><FlowNode>할당</FlowNode><span>→</span><FlowNode>사용</FlowNode><span>⇢</span><FlowNode>해제 없음</FlowNode></div>
        <p className="b42-branch">계속 할당 → 사용량 누적</p>
      </div>
      <div>
        <h3>누수 · 128 / 80 / false</h3>
        <RssPanel label="누수 실행 worker RSS가 한 방향으로 증가" samples={leak.samples}
          end={Math.ceil(leak.endS)} max={160_000} ticks={[0, 5, 10, 15]} />
        <p className="b42-graph-note">두 실측 그래프는 환경변수 값과 세로축 눈금이 다릅니다. 시나리오별 RSS 변화의 모양을 비교합니다.</p>
        <h3>정상 · 512 / 30 / false</h3>
        <RssPanel label="정상 실행 worker RSS가 정리 시점마다 감소" samples={healthy30.rss}
          end={representativeEnd} max={600_000} ticks={[0, 50, 100, 150]} events={healthy30.flush.map(event => event.t)} />
        <ul className="b42-flush-list">{flushPairs.map(({ event, before, after }) =>
          <li key={event.t}><code>Memory Cache Flushed</code> +{event.t}초 · {numberLabel(before)} → {numberLabel(after)} KiB</li>)}</ul>
      </div>
    </div>
    <p className="b42-source">{leak.run} · oom-memoryguard.txt 1–88행 / {healthy30.run} · cpu-threshold.txt {healthy30.sourceLines.join('–')}행</p>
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
    <Legend><Tag>실측</Tag> 같은 실행의 1초 RSS 표본과 Heap 로그 · 원점은 래퍼가 부모를 시작한 시각</Legend>
    <ResponsiveSvg label="위 worker RSS 선(KiB), 아래 앱 Heap 계단(MB). 오른쪽은 worker가 사라진 관측 구간." height={350}>{width => {
      const rss = plotScale(width, 34, 137, 34, 300_000);
      const heap = plotScale(width, 192, 306, 34, 300);
      const ticks = width < 500 ? [0, 10, 20, 34] : [0, 10, 20, 30, 34];
      return <>
        <text x={10} y={18} className="b42-node-label">worker RSS (KiB)</text>
        <text x={10} y={175} className="b42-node-label">앱 Current Heap (MB)</text>
        <rect className="b42-band" x={rss.x(oomEnd256.lastSeen)} y={28}
          width={rss.x(oomEnd256.firstMissing) - rss.x(oomEnd256.lastSeen)} height={278} />
        <Axes scale={rss} xTicks={ticks} yTicks={[0, 150_000, 300_000]} showTime={false} />
        <Axes scale={heap} xTicks={ticks} yTicks={[0, 150, 300]} />
        <Series samples={worker256.samples} scale={rss} dots />
        <Series samples={heap256} scale={heap} variant="app" stairs dots />
        {endEvents.map(({ time }, index) => {
          const y = index === 0 ? rss.top - 9 : 48 + 65 * index;
          return <g key={time}>
            <line className="b42-event-guide" x1={rss.x(time)} x2={rss.x(time)} y1={y} y2={306} />
            <text className="b42-end-label" x={rss.x(time) - 7} y={y} textAnchor="end">{index + 1}</text>
          </g>;
        })}
      </>;
    }}</ResponsiveSvg>
    <ol className="b42-events">{endEvents.map(({ time, label }, index) => <li key={time}>
      <b>+{time}초</b> · {label}
      {index === 1 && <div className="b42-app-log">{guard256.map(event => <code key={event.text}>{event.text}</code>)}</div>}
    </li>)}</ol>
    <p className="b42-caption">띠는 worker가 마지막으로 관측된 뒤 처음 미관측되기까지의 범위입니다.</p>
    <p>worker 1초 표본의 최대값(274,464 KiB)과 부모 종료 때 받은 <code>ru_maxrss</code>(299,860 KiB)는 대상과 재는 방법이 달라 섞지 않습니다 <Tag>실측</Tag>.</p>
    <p className="b42-source">{run256.run} · oom-memoryguard.txt 184–291행</p>
  </figure>;
}

export function MemoryExitScene() {
  return <figure className="b42-figure">
    <Legend><Tag>실측</Tag> 이번 실행의 흔적 <Tag>개념</Tag> 두 종료 경로 <Tag>해석</Tag> 종료 주체</Legend>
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
    <div className="b42-app-log">{guard256.map(({ clock, text }) => <code key={text}>{clock} [MemoryGuard] {text}</code>)}</div>
    <p className="b42-caption">래퍼 기록 · 부모 종료 SIG{run256.signal} · 래퍼가 보낸 신호 없음. 세 기록으로 앱의 MemoryGuard가 종료한 것으로 판단합니다.</p>
    <p className="b42-source">{run256.run} · oom-memoryguard.txt 249–253행 · wrapper-and-kernel-checks.txt 13–18행</p>
  </figure>;
}

export function CpuBeforeAfterScene() {
  return <figure className="b42-figure">
    <Legend><Tag>실측</Tag> 앱 로그 Current Load (%) · OS CPU는 두 실행에서 모두 낮았음</Legend>
    <ResponsiveSvg height={335} label="CPU_MAX_OCCUPY 100과 30 비교. 100은 위반 뒤 종료, 30은 시간 제한까지 진행.">{width => {
      const before = plotScale(width, 38, 130, representativeEnd, 60, 43);
      const after = plotScale(width, 194, 300, representativeEnd, 60, 43);
      const ticks = width < 520 ? [0, Math.round(cpu.endS), 150] : [0, Math.round(cpu.endS), 50, 100, 150];
      return <>
        <text x={10} y={20} className="b42-node-label">512 / 100 / false</text>
        <text x={10} y={175} className="b42-node-label">512 / 30 / false</text>
        <Axes scale={before} xTicks={ticks} yTicks={[0, 30, 60]} showTime={false} />
        <Axes scale={after} xTicks={ticks} yTicks={[0, 30, 60]} />
        <Series samples={cpu.load} scale={before} variant="app" stairs />
        <Series samples={healthy30.load} scale={after} variant="app" stairs />
        <EndMark x={before.x(cpu.endS)} y={before.y(cpu.load.at(-1)![1])} />
        <text x={before.x(cpu.endS) + 10} y={before.y(cpu.load.at(-1)![1]) + 6}>위반 · 종료 {roundedDuration(cpu.durationMs)}초</text>
        <line className="b42-event-guide" x1={after.right} x2={after.right} y1={after.top} y2={after.bottom} />
        <text x={after.right - 7} y={after.top + 14} textAnchor="end">{Math.round(representativeEnd)}초 시간 제한</text>
      </>;
    }}</ResponsiveSvg>
    <p className="b42-caption">30 실행 종료 이유 · <code>{healthy30.stopReason}</code> (래퍼 시간 제한)</p>
    <p className="b42-source">{cpu.run} · cpu-threshold.txt {cpu.sourceLines.join('–')}행 / {healthy30.run} · 같은 파일 {healthy30.sourceLines.join('–')}행</p>
  </figure>;
}
