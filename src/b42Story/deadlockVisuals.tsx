import { usePlayback } from '../b41Pilot/usePlayback';
import { b42Evidence } from './evidenceData';
import { Axes, EndMark, numberLabel, plotScale, ResponsiveSvg, Series, type Sample } from './figures';
import { PlaybackControls } from './playback';
import { Tag } from './screenCopy';
import { Concept, FlowNode, Legend } from './visualLayout';

const lockSteps = [
  '공유 자원이 비어 있어 어느 스레드든 락을 획득할 수 있습니다.',
  '스레드 1이 락을 획득해 공유 자원을 점유합니다.',
  '스레드 2는 락을 요청하고, 해제될 때까지 잠들어 기다립니다.',
  '스레드 1이 락을 해제합니다. 스레드 2가 실행할 차례를 기다립니다.',
  '스레드 2가 락을 획득해 공유 자원을 점유합니다.',
];

export function LockScene() {
  const playback = usePlayback(lockSteps.length - 1);
  const { step } = playback.state;
  const firstHolds = step === 1 || step === 2;
  const secondHolds = step === 4;

  return <>
    <div className="b42v-controls"><PlaybackControls playback={playback} /></div>
    <figure className="b42-figure b42v-model">
      <Concept>실선 · 점유 / 점선 · 대기 · 6-2와 같은 표기</Concept>
      <div className="b42-lock-flow">
        <FlowNode><b>스레드 1</b><span>{firstHolds ? '점유' : step >= 3 ? '해제 완료' : '준비'}</span></FlowNode>
        <span className={firstHolds ? 'b42-lock-arrow b42-is-held' : 'b42-lock-arrow'}>
          {firstHolds ? '← 점유' : '—'}
        </span>
        <FlowNode><b>공유 자원</b><span>{firstHolds || secondHolds ? '락 획득 상태' : '사용 가능'}</span></FlowNode>
        <span className={secondHolds ? 'b42-lock-arrow b42-is-held' : step === 2 ? 'b42-lock-arrow b42-is-waiting' : 'b42-lock-arrow'}>
          {secondHolds ? '점유 →' : step === 2 ? '⇠ 대기' : step === 3 ? '차례 기다림' : '—'}
        </span>
        <FlowNode><b>스레드 2</b><span>{secondHolds ? '점유' : step === 2 ? '대기 · 잠듦' : '준비'}</span></FlowNode>
      </div>
      <figcaption className="b42-caption" aria-live="polite">{step} / {lockSteps.length - 1} · {lockSteps[step]}</figcaption>
    </figure>
  </>;
}

const { deadlock, healthy30 } = b42Evidence;
const lastLog = deadlock.logTimes.at(-1)!;
const deadlockCpu = deadlock.workerCpu.flatMap(([t, value]) => value === null ? [] : [[t, value] as const]);
const logCounts: Sample[] = [[0, 0], ...deadlock.logTimes.map((time, index) => [time, index + 1] as const),
  [deadlock.endS, deadlock.logTimes.length]];
const rssRange = {
  min: Math.min(...deadlock.rss.map(([, rss]) => rss)),
  max: Math.max(...deadlock.rss.map(([, rss]) => rss)),
};
const waitRows = deadlock.threads.filter(row => row.wchan === 'futex_wait').slice(1).map(row => ({
  ...row,
  total: deadlock.threads.filter(sample => sample.tid === row.tid).reduce((sum, sample) => sum + sample.samples, 0),
}));

export function DeadlockEvidenceScene() {
  return <figure className="b42-figure">
    <Legend><Tag>실측</Tag> 부모 시작 기준 · 점선은 마지막 <code>BLOCKED</code> 로그</Legend>
    <ResponsiveSvg height={456} label="마지막 BLOCKED 로그 뒤 시간 제한까지 PID가 유지되었고 로그 누적·worker CPU·RSS가 정체합니다.">{width => {
      const xMax = deadlock.endS;
      const rows = [
        { label: '앱 로그 누적 (줄)', top: 40, max: logCounts.at(-1)![1], samples: logCounts, stairs: true },
        { label: 'PID · 시간 제한까지 유지', top: 140, max: 2, samples: [[0, 1], [xMax, 1]] as const, stairs: false },
        { label: 'worker CPU (%)', top: 240, max: 5, samples: deadlockCpu, stairs: false },
        { label: 'worker RSS (KiB)', top: 340, max: 20_000, samples: deadlock.rss, stairs: false },
      ];
      const ticks = width < 560 ? [0, 45, 90] : [0, 15, 30, 45, 60, 75, 90];
      const anchor = plotScale(width, 40, 396, xMax, 1);
      return <>
        {rows.map(({ label, top, max, samples, stairs }, index) => {
          const scale = plotScale(width, top, top + 56, xMax, max);
          return <g key={label}>
            <text className="b42-node-label" x={0} y={top - 12}>{label}</text>
            <Axes scale={scale} xTicks={ticks} yTicks={index === 1 ? [] : [0, max]} showTime={index === 3} />
            <Series samples={samples} scale={scale} stairs={stairs} variant={index === 0 ? 'app' : 'measured'} />
            {index === 1 && <EndMark x={scale.x(xMax)} y={scale.y(1)} />}
          </g>;
        })}
        <line className="b42-event-guide" x1={anchor.x(lastLog)} x2={anchor.x(lastLog)} y1={34} y2={396} />
        <text className="b42-end-label" x={anchor.x(lastLog) + 10} y={34}>마지막 BLOCKED +{lastLog}초</text>
      </>;
    }}</ResponsiveSvg>
    <p className="b42-caption">마지막 로그 +{lastLog}초 · 종료 +{deadlock.endS}초 (<code>{deadlock.stopReason}</code>) · RSS {numberLabel(rssRange.min)}–{numberLabel(rssRange.max)} KiB</p>
    <div className="b42-wait-counts">
      <h2>작업 스레드의 대기 지점 집계</h2>
      {waitRows.map(({ tid, samples, total }, index) => <div key={tid}>
        <b>작업 스레드 {index + 1}</b>
        <div className="b42-wait-bar" aria-hidden="true"><span style={{ width: samples / total * 100 + '%' }} /></div>
        <span><code>futex_wait</code> {samples} / 전체 {total}</span>
      </div>)}
      <p className="b42-graph-note">실행 전체의 표본을 지점별로 센 값입니다. 대기가 시작된 시각은 나타내지 않습니다.</p>
    </div>
    <p className="b42-source">{deadlock.run} · deadlock.txt {deadlock.sourceLines.join('–')}행</p>
  </figure>;
}

export function DeadlockBeforeAfterScene() {
  const threads = (rows: readonly { tid: number }[]) => new Set(rows.map(row => row.tid)).size;
  return <figure className="b42-figure">
    <Legend><Tag>실측</Tag> <code>MULTI_THREAD_ENABLE</code> 전후 · <code>512 / 30</code> 고정</Legend>
    <table className="b42-table b42-deadlock-before" aria-label="교착 전후 비교">
      <thead><tr><th scope="col">관측</th>
        <th scope="col"><code>true</code><br />worker 스레드 {threads(deadlock.threads)}개</th>
        <th scope="col"><code>false</code><br />worker 스레드 {threads(healthy30.threads)}개</th></tr></thead>
      <tbody>
        <tr><th scope="row">로그</th><td><code>BLOCKED</code> 뒤 멈춤</td><td>계속 기록</td></tr>
        <tr><th scope="row">CPU / RSS</th><td>작업 스레드 생성 뒤 CPU 0 · RSS 정체</td><td>정상 진행</td></tr>
        <tr><th scope="row">작업 스레드</th><td><code>futex_wait</code></td><td><code>do_select</code></td></tr>
        <tr><th scope="row">프로세스</th><td>{Math.round(deadlock.endS)}초 시간 제한으로 종료</td>
          <td>{Math.round(healthy30.durationMs / 1000)}초 시간 제한까지 진행</td></tr>
      </tbody>
    </table>
    <p className="b42-source">{deadlock.run} · deadlock.txt {deadlock.sourceLines.join('–')}행 / {healthy30.run} · cpu-threshold.txt {healthy30.sourceLines.join('–')}행</p>
  </figure>;
}
