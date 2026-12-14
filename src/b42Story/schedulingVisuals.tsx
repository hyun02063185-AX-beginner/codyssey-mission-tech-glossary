import { useState } from 'react';
import { usePlayback } from '../b41Pilot/usePlayback';
import { b42Evidence } from './evidenceData';
import { ResponsiveSvg } from './figures';
import { PlaybackControls } from './playback';
import { Tag } from './screenCopy';
import { jobs, roundRobinQuantum, schedule, scheduleSteps, schedulingMethods, type SchedulingMethod } from './sq2';
import { Legend } from './visualLayout';

const workers = ['Thread-A', 'Thread-B', 'Thread-C'] as const;
const { events, run, file } = b42Evidence.scheduler;
const logEnd = events.at(-1)!.t;
const timeline = workers.map(worker => {
  const points = events.filter(event => event.who === worker);
  const turns: { start: number; end: number; lastCalculation: number }[] = [];
  let start = 0;
  let lastCalculation = 0;
  for (const point of points) {
    if (point.text.startsWith('Task Started') || point.text.startsWith('Resumed')) start = point.t;
    if (point.text.includes('Calculating')) lastCalculation = point.t;
    if (point.text.startsWith('Preempted')) turns.push({ start, end: point.t, lastCalculation });
  }
  return { worker, points, turns };
});

const firstTurn = timeline[0].turns[0];
const firstTurnMs = Math.round((firstTurn.end - firstTurn.start) * 1000 / 10) * 10;

/** Log events are points; the dashed span between a turn's first and last calculation is an interpretation. */
function SchedulerTimeline({ compact = false }: { compact?: boolean }) {
  const rowGap = compact ? 60 : 76;
  const firstRow = compact ? 34 : 64;
  const axisY = firstRow + rowGap * 2 + 46;
  return <ResponsiveSvg height={axisY + 40} label="Thread A, B, C가 같은 순서로 두 단계씩 실행하고 마지막 차례에 한 단계씩 마칩니다.">{width => {
    const narrow = width < 560;
    const left = narrow ? 40 : 120;
    const x = (time: number) => left + (width - left - 44) * time / logEnd;
    const ticks = narrow ? [0, .5, logEnd] : [0, .25, .5, .75, logEnd];
    return <>
      {!compact && <>
        <path className="b42-axis-base" d={`M ${x(firstTurn.start)} 30 v -8 H ${x(firstTurn.end)} v 8`} />
        <text x={x(firstTurn.end) + 8} y={30} className="b42-svg-note">(첫 차례 약 {firstTurnMs} ms · 계산)</text>
      </>}
      {timeline.map(({ worker, points, turns }, index) => {
        const y = firstRow + index * rowGap;
        return <g key={worker}>
          <text x={0} y={y} className="b42-node-label" dominantBaseline="central">{narrow ? worker.at(-1) : worker}</text>
          <line className="b42-axis-base" x1={x(0)} x2={x(logEnd)} y1={y} y2={y} />
          {turns.map(turn => <line key={turn.start} className="b42v-turn" x1={x(turn.start)} x2={x(turn.lastCalculation)} y1={y - 14} y2={y - 14} />)}
          {points.map(({ t, text, clock, line }) => {
            const progress = text.match(/\d+%/)?.[0];
            const paused = text.startsWith('Preempted');
            const resumed = text.startsWith('Resumed') || text.startsWith('Task Started');
            const cx = x(t);
            const r = 6;
            return <g key={line} className="b42-scheduler-point">
              <title>{clock + ' · ' + text}</title>
              {paused ? <rect x={cx - r} y={y - r} width={r * 2} height={r * 2} />
                : resumed ? <path d={`M ${cx} ${y - r - 2} l ${r + 2} ${r + 2} l ${-r - 2} ${r + 2} l ${-r - 2} ${-r - 2} z`} />
                : <circle cx={cx} cy={y} r={r - 1} />}
              {!compact && (paused || progress === '100%') && <text className="b42-svg-note" x={cx} y={y + 28}
                textAnchor="middle">{progress}</text>}
            </g>;
          })}
        </g>;
      })}
      <g className="b42-axis">
        <path className="b42-axis-base" d={`M ${x(0)} ${axisY} H ${x(logEnd)}`} />
        {ticks.map(t => <g key={t}><line x1={x(t)} x2={x(t)} y1={axisY - 5} y2={axisY + 5} />
          <text x={x(t)} y={axisY + 26} textAnchor="middle">{t}초</text></g>)}
      </g>
    </>;
  }}</ResponsiveSvg>;
}

export function SchedulingEvidenceScene() {
  return <figure className="b42-figure">
    <Legend><Tag>실측</Tag> 로그 사건 · ◇ 시작·재개 · ● 단계 진행 · □ 중단(Preempted) <Tag>해석</Tag> 점선 = 같은 차례로 본 구간 <Tag>계산</Tag> 괄호 = 첫 차례 길이</Legend>
    <SchedulerTimeline />
    <p className="b42-graph-note">첫 차례 길이는 Thread-A의 시작·진행·중단 로그 세 줄(7–9행)에서 첫 시각과 마지막 시각의 차이로 계산했습니다. 관측 범위 = 정상 실행 3회 중 대표 1회.</p>
    <p className="b42-source">{run} · {file} {events[0].line}–{events.at(-1)!.line}행 · 첫 로그 {events[0].clock}</p>
  </figure>;
}

const comparison = {
  FCFS: '실제 로그에서는 A가 끝나기 전에 B가 시작됐습니다.',
  'Round-Robin': '실제 로그와 순환 순서 및 한 차례의 몫이 같은 모양입니다.',
  Priority: '이 가정과 달리 실제 로그에서는 세 작업이 같은 몫을 번갈아 받았습니다. 우선순위 방식 전체를 판정할 수는 없습니다.',
};

const schedules = schedulingMethods.map(method => ({ method, ...schedule(method) }));
const timeTicks = [0, 5, 10, scheduleSteps];

export function SchedulingModelScene() {
  const [highlight, setHighlight] = useState<SchedulingMethod>('FCFS');
  const playback = usePlayback(scheduleSteps);
  const { step } = playback.state;

  return <>
    <div className="b42v-controls b42-stage-controls">
      <div className="b42v-seg" role="group" aria-label="스케줄링 방식 강조">
        {schedulingMethods.map(method => <button key={method} type="button" aria-pressed={highlight === method}
          onClick={() => setHighlight(method)}>{method}</button>)}
      </div>
      <PlaybackControls playback={playback} />
    </div>
    <figure className="b42-figure">
      <div className="b42v-model">
      <Legend><Tag>개념 모델</Tag> 실측값 아님 · 앱과 연결되지 않음 <Tag>계산</Tag> 실행·대기·응답</Legend>
      <p>작업 A·B·C는 동시에 도착하고 각각 {jobs[0].burst}칸을 실행합니다. Round-Robin의 몫은 {roundRobinQuantum}칸이며 비선점 Priority의 우선순위 가정은 C &gt; B &gt; A입니다.</p>
      <div className="b42-schedule-model">
        {schedules.map(({ method, segments }) => <div key={method} className="b42-schedule-row"
          data-active={highlight === method}>
          <b>{method}{highlight === method && <span className="b42-method-indicator"> · 강조</span>}
            {method === 'Priority' && <span className="b42v-assumption">가정의 예 · C &gt; B &gt; A</span>}</b>
          <div className="b42-schedule-slots" role="img" aria-label={method + ' · ' + segments.filter(seg => seg.start < step).map(seg =>
            seg.job + ' ' + seg.start + '–' + Math.min(step, seg.end)).join(', ')}>
            {segments.filter(seg => seg.start < step).map(({ job, start, end }) => <span key={start} data-job={job}
              style={{ gridColumn: (start + 1) + ' / ' + (Math.min(end, step) + 1) }}>{job}</span>)}
          </div>
        </div>)}
        <div className="b42-schedule-axis" aria-hidden="true">
          <span>시간 (칸)</span><div>{timeTicks.map(tick => <span key={tick}>{tick}</span>)}</div>
        </div>
      </div>
      <p className="b42-caption" aria-live="polite">{step} / {scheduleSteps}칸 · 강조 {highlight}.
        {step === scheduleSteps && <> <Tag>해석</Tag> {comparison[highlight]}</>}</p>
      {step === scheduleSteps && <>
        <table className="b42-table b42-schedule-results" aria-label="스케줄링 결과">
          <thead><tr><th scope="col">방식</th><th scope="col">완료 시각 A·B·C</th><th scope="col">평균 대기</th><th scope="col">평균 응답</th></tr></thead>
          <tbody>{schedules.map(result => <tr key={result.method} data-active={highlight === result.method}>
            <th scope="row">{result.method}</th><td>{result.results.map(job => job.completion).join(' · ')}</td>
            <td>{result.averageWaiting}칸</td><td>{result.averageResponse}칸</td>
          </tr>)}</tbody>
        </table>
        <p className="b42-graph-note">대기 시간은 완료 시각에서 실행 시간을 뺀 값이며, 응답 시간은 첫 실행까지 걸린 시간입니다. 각 방식에서 세 작업의 평균을 표시합니다.</p>
      </>}
      </div>
      <div className="b42v-measured">
        <p className="b42v-zone-head"><Tag>실측</Tag> SQ-1 앱 로그 사건 · <code>{file}</code> <Tag>해석</Tag> 점선 = 같은 차례로 본 구간</p>
        <SchedulerTimeline compact />
        <p><Tag>해석</Tag> A → B → C 순환 · 앞 두 차례는 두 단계씩, 마지막 차례는 한 단계 · 앱 로그만으로 본 순서이며 Linux 커널의 스케줄링 방식은 판단할 수 없음</p>
      </div>
    </figure>
  </>;
}

const tradeoffs = [
  { method: 'Round-Robin', cells: ['짧은 간격으로 차례를 받아 응답이 고름', '작업 전환 비용 · 긴 작업의 완료 지연', '대화형·시분할 · 다중 사용자'] },
  { method: 'FCFS', cells: ['단순하고 작업 전환이 적음', '긴 작업 뒤에서 짧은 작업도 기다림', '배치 처리 · 순서 보장'] },
  { method: 'Priority', cells: ['중요한 작업을 먼저 처리', '낮은 우선순위는 계속 밀릴 수 있음(기아)', '실시간·제어 · 지연이 치명적인 작업'] },
] as const;

export function ScheduleTradeoffsScene() {
  return <figure className="b42-figure">
    <Legend><Tag>개념</Tag> 방식별 장단점과 서비스 예</Legend>
    <table className="b42-table b42-tradeoffs" aria-label="스케줄링 방식의 장단점과 어울리는 서비스">
      <thead><tr>{['방식', '장점', '단점', '어울리는 서비스'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{tradeoffs.map(({ method, cells }) => <tr key={method}>
        <th scope="row">{method}<span className="b42-schedule-icon" aria-hidden="true">{schedule(method).segments.map(({ job, start, end }) =>
          <i key={start} data-job={job} style={{ flexGrow: end - start }} />)}</span></th>
        {cells.map(cell => <td key={cell}>{cell}</td>)}
      </tr>)}</tbody>
    </table>
  </figure>;
}
