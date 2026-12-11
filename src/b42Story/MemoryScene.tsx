import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlayback } from '../b41Pilot/usePlayback';
import { durationLabel, numberLabel, RssChart, type RssSeries } from './figures';
import { PlaybackControls } from './playback';
import { Tag } from './screenCopy';
import { screenHref } from './navigation';
import {
  findMemoryRun, finishMemoryRun, initialMemoryState, memoryOptionNote, memoryOptions, memoryView,
  selectMemoryLimit,
} from './sim1';

// File lines include the opening evidence header that is excluded from the run blocks.
const memoryEvidenceLines = { 128: '1–88', 200: '89–183', 256: '184–291' };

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

  const longestRun = Math.max(...view.results.map(({ run }) => run.durationMs));
  const latestSample = view.samples.at(-1);
  const comparisons = view.comparisons.map(run => ({
    samples: run.samples,
    variant: `comparison-${run.limit}`,
    termination: run,
  } satisfies RssSeries));
  const selected: RssSeries = { samples: view.samples, variant: run ? `comparison-${run.limit}` : undefined,
    termination: view.termination, selected: true };
  const legend = view.results.map(({ run: option, shown }) => ({
    limit: option.limit,
    duration: shown ? durationLabel(option.durationMs) + '초' : null,
    status: run?.limit === option.limit ? '현재' : shown ? '이전' : '재생 전',
  }));

  return <>
    <div className="b41-stage-controls b42-memory-controls">
      <div className="b41-control-set b42-limit-control">
        <span id="b42-limit-label">보호 한도 (<code>MEMORY_LIMIT</code>)</span>
        <div className="b41-seg b42-limits" role="group" aria-labelledby="b42-limit-label" aria-describedby="b42-limit-note">
          {memoryOptions.map(limit => <button key={limit} type="button" aria-pressed={memory.limit === limit}
            disabled={!findMemoryRun(limit)} onClick={() => {
              if (limit !== memory.limit) choose(limit);
            }}>{limit}</button>)}
        </div>
        <p id="b42-limit-note" className="b41-control-label">{memoryOptionNote}</p>
      </div>
      <PlaybackControls playback={playback} onReset={() => setMemory(initialMemoryState)} />
    </div>
    <figure className="b42-figure">
      <div className="b42-memory-grid">
        <div>
          <div className="b42-figure-heading">
            <h2>worker RSS (KiB)</h2>
            <ul className="b42-rss-legend" aria-label="RSS 선 범례">
              {legend.map(({ limit, duration, status }) => <li key={limit}>
                <svg className={`b42-series b42-series-comparison-${limit}`} width="35" height="12" viewBox="0 0 35 12" aria-hidden="true">
                  <path d="M 0 6 H 26" />
                  <path className="b42-legend-end" d="M 27 2 l 8 8 m 0 -8 l -8 8" />
                </svg>
                {limit} · {duration ? duration + ' · ' : ''}{status}
              </li>)}
            </ul>
          </div>
          <RssChart label="부모 시작 시각 기준 worker RSS 1초 표본"
            series={[selected, ...[...comparisons].reverse()]} />
          <p className="b42-graph-note">그래프 = 운영체제가 잰 worker RSS(KiB). 앱의 한도 비교는 아래 앱 로그</p>
          <p className="b42-graph-note"><Link to={screenHref('4-2')}>Heap과 종료 사건 자세히 · 4-2</Link></p>
          <div className="b42-app-log">
            <h3>앱 로그 · 앱이 계산한 Heap(MB)</h3>
            <code>MEMORY_LIMIT={run?.limit ?? '—'}</code>
            {view.termination?.guard.map(({ text }) => <code key={text}>[MemoryGuard] {text}</code>)}
          </div>
        </div>
        <div className="b42-survival">
          <h2>부모 생존 시간</h2>
          <ul aria-label="한도별 생존 시간">
            {view.results.map(({ run, shown }) => <li key={run.limit}
              className={memory.limit === run.limit ? 'b42-survival-selected' : undefined}>
              <div className="b42-bar-label">
                <b>{run.limit} MB</b>
                {shown ? <span>{durationLabel(run.durationMs)}초</span> : <span aria-label="재생 전">—</span>}
              </div>
              <div className="b42-bar" aria-hidden="true">
                {shown && <span style={{ width: `${run.durationMs / longestRun * 100}%` }} />}
              </div>
              {shown && <p>MemoryGuard 종료 · 부모 SIG{run.signal}</p>}
            </li>)}
          </ul>
        </div>
      </div>
      <figcaption className="b42-caption" aria-live="polite">
        <Tag>실측 재생</Tag>{' '}
        {!run ? '한도를 하나 고르세요' : view.termination
          ? <>{run.limit} MB · 마지막 표본 {numberLabel(latestSample![1])} KiB · 부모 생존 {durationLabel(run.durationMs)}초</>
          : <>{run.limit} MB · {state.step}/{run.samples.length} 표본{latestSample && <> · {numberLabel(latestSample[1])} KiB</>}</>}
      </figcaption>
      {run && <p className="b42-source">{run.run} · oom-memoryguard.txt {memoryEvidenceLines[run.limit]}행</p>}
    </figure>
  </>;
}
