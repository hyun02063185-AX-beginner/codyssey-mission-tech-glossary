import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlayback } from '../b41Pilot/usePlayback';
import { b42Evidence } from './evidenceData';
import { Axes, numberLabel, plotScale, ResponsiveSvg, Series } from './figures';
import { PlaybackControls } from './playback';
import { Tag } from './screenCopy';
import { screenHref } from './navigation';
import {
  findMemoryRun, finishMemoryRun, initialMemoryState, memoryOptionNote, memoryOptions, memoryView, memoryXAxisEnd,
  selectMemoryLimit,
} from './sim1';

// File lines include the opening evidence header that is excluded from the run blocks.
const memoryEvidenceLines = { 128: '1–88', 200: '89–183', 256: '184–291' };
const seconds = (milliseconds: number) => (milliseconds / 1000).toFixed(1);
const durationText = (milliseconds: number) => (milliseconds / 1000).toFixed(3);
type MemoryRun = typeof b42Evidence.sim1[number];

/** worker RSS: no limit line (S1 rule). Parent exit = event mark on the time axis, not an RSS value. */
function MemoryChart({ current, samples, comparisons, finished }: {
  current: MemoryRun | undefined;
  samples: readonly (readonly [number, number])[];
  comparisons: readonly MemoryRun[];
  finished: boolean;
}) {
  const exits = [...comparisons.map(run => ({ run, selected: false })), ...(finished && current ? [{ run: current, selected: true }] : [])]
    .sort((first, second) => first.run.endS - second.run.endS);
  const label = ['MEMORY_LIMIT 128·200·256 실행의 worker RSS 1초 표본과 부모 종료 시각',
    ...exits.map(({ run }) => `${run.limit} 부모 종료 ${durationText(run.durationMs)}초`)].join('. ');
  return <ResponsiveSvg label={label} height={392}>{width => {
    const scale = plotScale(width, 18, 300, memoryXAxisEnd, 300_000);
    const ticks = width < 560 ? [0, 10, 20, 30, 35] : [0, 5, 10, 15, 20, 25, 30, 35];
    return <>
      <Axes scale={scale} xTicks={ticks} yTicks={[0, 100_000, 200_000, 300_000]} />
      {current && samples.length > 0 && <Series samples={samples} scale={scale} variant={`comparison-${current.limit}`} className="b42v-selected" dots={samples.length < 3} />}
      {comparisons.map(run => <Series key={run.limit} samples={run.samples} scale={scale} variant={`comparison-${run.limit}`} className="b42v-quiet" />)}
      {current && samples.length > 0 && <circle className="b42v-head" cx={scale.x(samples.at(-1)![0])} cy={scale.y(samples.at(-1)![1])} r={6} />}
      {exits.map(({ run, selected }, index) => {
        const x = scale.x(run.endS);
        const labelY = scale.bottom - 46 - (index % 2) * 30;
        return <g key={run.limit} className={selected ? 'b42v-exit b42v-exit-selected' : 'b42v-exit'}>
          <line x1={x} x2={x} y1={labelY + 8} y2={scale.bottom} />
          <path d={`M ${x - 8} ${scale.bottom - 8} l 16 16 m 0 -16 l -16 16`} />
          <text x={x - 8} y={labelY} textAnchor="end">{run.limit} 종료 {seconds(run.durationMs)}초</text>
        </g>;
      })}
      <text className="b42-svg-note" x={0} y={scale.bottom + 62}>
        × = 부모 종료 시각(RSS 값 아님) · <tspan className="b42v-tspan-sel">파란 선</tspan> 지금 재생 · 회색 선 끝난 실행 · 모두 실측
      </text>
    </>;
  }}</ResponsiveSvg>;
}

export function MemoryScene() {
  const [memory, setMemory] = useState(initialMemoryState);
  const run = findMemoryRun(memory.limit);
  const playback = usePlayback(run?.samples.length ?? 0);
  const { state, dispatch } = playback;
  const view = memoryView(memory, state.step);

  useEffect(() => {
    if (run && state.phase === 'finished') {
      setMemory(current => finishMemoryRun(current, run, state.step));
    }
  }, [run, state.phase, state.step]);

  function choose(limit: number) {
    setMemory(current => selectMemoryLimit(current, limit));
    dispatch({ type: 'reset' });
  }

  const latestSample = view.samples.at(-1);
  const finished = view.termination !== undefined;

  return <>
    <div className="b42v-controls b42-memory-controls">
      <div className="b42v-control-set b42-limit-control">
        <span id="b42-limit-label" className="b42v-control-label">보호 한도 (<code>MEMORY_LIMIT</code>)</span>
        <div className="b42v-seg b42-limits" role="group" aria-labelledby="b42-limit-label" aria-describedby="b42-limit-note">
          {memoryOptions.map(limit => <button key={limit} type="button" aria-pressed={memory.limit === limit}
            disabled={!findMemoryRun(limit)} onClick={() => {
              if (limit !== memory.limit) choose(limit);
            }}>{limit}</button>)}
        </div>
        <p id="b42-limit-note" className="b42v-control-label">{memoryOptionNote}</p>
      </div>
      <PlaybackControls playback={playback} onReset={() => setMemory(initialMemoryState)} />
    </div>
    <figure className="b42-figure">
      <p className="b42v-same">같은 조건 <code>CPU_MAX_OCCUPY=80</code> · <code>MULTI_THREAD_ENABLE=false</code> — <b><code>MEMORY_LIMIT</code>만 변경</b> · 한도별 1회 · 128–256만</p>
      <div className="b42-memory-grid">
        <div className="b42v-curve">
          <div className="b42-figure-heading">
            <h2>worker RSS (KiB)</h2>
            <span className="b42-graph-note">운영체제가 잰 1초 표본</span>
            <Tag>실측</Tag>
          </div>
          <MemoryChart current={run} samples={view.samples} comparisons={view.comparisons} finished={finished} />
          <ul className="b42-rss-legend" aria-label="선 모양 범례">
            <li>선 모양</li>
            {b42Evidence.sim1.map(({ limit }) => <li key={limit}>
              <svg className={`b42-series-comparison-${limit}`} width="44" height="12" viewBox="0 0 44 12" aria-hidden="true">
                <path d="M 0 6 H 44" />
              </svg>{limit}
            </li>)}
          </ul>
        </div>
        <div className="b42-survival">
          <h2>부모 생존 시간</h2>
          <ul aria-label="한도별 생존 시간">
            {view.results.map(({ run: option, shown }) => <li key={option.limit}
              className={memory.limit === option.limit ? 'b42-survival-selected' : undefined}>
              <div className="b42-bar-label">
                <b>{option.limit} MB</b>
                {shown ? <span className="b42v-result">{seconds(option.durationMs)}초</span> : <span className="b42v-pending">재생 전</span>}
              </div>
              <div className="b42-bar" aria-hidden="true">
                {shown && <span style={{ width: `${option.durationMs / (memoryXAxisEnd * 1000) * 100}%` }} />}
              </div>
              <p>{shown ? <>MemoryGuard 종료 로그 · 부모 SIG{option.signal}</> : '한도를 골라 재생하면 채워짐'}</p>
            </li>)}
          </ul>
          <p className="b42-graph-note">막대 눈금 = 왼쪽 시간축과 같은 0–{memoryXAxisEnd}초</p>
        </div>
      </div>
      <div className="b42-app-log">
        <h3>앱 로그 · 앱이 계산한 Heap(MB)</h3>
        <code>MEMORY_LIMIT={run?.limit ?? '—'}</code>
        {view.termination?.guard.map(({ text }) => <code key={text} className="b42v-crit">[MemoryGuard] {text}</code>)}
      </div>
      <figcaption className="b42-caption" aria-live="polite">
        <Tag>실측 재생</Tag>{' '}
        {!run ? '한도를 하나 고르세요' : view.termination
          ? <><b>{run.limit} MB</b> · 마지막 표본 {numberLabel(latestSample![1])} KiB · 부모 생존 <b>{durationText(run.durationMs)}초</b></>
          : <><b>{run.limit} MB</b> · {state.step}/{run.samples.length} 표본{latestSample && <> · {numberLabel(latestSample[1])} KiB</>}</>}
      </figcaption>
      <p className="b42-source">{run && <>{run.run} · oom-memoryguard.txt {memoryEvidenceLines[run.limit]}행 · </>}
        <Link to={screenHref('4-2')}>Heap과 종료 사건 자세히 · 4-2</Link></p>
    </figure>
  </>;
}
