import { useId, useState } from 'react';
import { CurrentSource } from '../Provenance';
import { cronCopy, cronMinuteCopy, cronScenarioCopy, ui } from '../copy';
import { cronCases, cronLastStep, cronObservedMinutes, cronTimeline, type CronCase } from '../simulation';
import { usePlayback } from '../usePlayback';
import { Arrow, ArrowMarkers } from './SceneDiagramParts';

const description = '분 단위 시간축에서 cron이 매분 monitor.sh를 실행하고 monitor.sh가 직접 monitor.log에 한 줄을 덧붙입니다. 18:32에는 선택한 경우에 따라 기록 여부가 달라집니다.';
const observedNote = '실측 S9 — 약 1분 간격 로그 6줄, 모두 PID:N/A · 각 분의 실행 흐름은 해석';
const journalNote = 'journal에 CRON … CMD 실행 줄이 있음 — 회귀 기록(b4-1-cron §4)';
const playLabel = '▶ 1분씩 재생';

type Result = ReturnType<typeof cronMinuteCopy>;
type DiagramProps = {
  scenario: CronCase;
  result: Result;
  timeline: ReturnType<typeof cronTimeline>;
};

function checkTitle(scenario: CronCase, result: Result) {
  return scenario === 'early-stop' ? '자원 점검 전 중단' : result.check;
}

function exitText(scenario: CronCase, result: Result) {
  if (result.exit === null) return '반환할 종료 코드 없음 · 해석';
  if (scenario === 'log-fail') return `exit ${result.exit} · Agent 없으면 exit 1`;
  return `exit ${result.exit} · ${result.exitBasis}`;
}

function checkFill(scenario: CronCase) {
  if (scenario === 'normal') return 'res-ok';
  if (scenario === 'agent-down') return 'res-no';
  return scenario === 'cron-miss' ? 'zone' : 'res-pe';
}

function DesktopDiagram({ scenario, result, timeline }: DiagramProps) {
  const tail = cronCopy.tail.filter(row => timeline.observed.some(minute => minute === row.minute));
  const active = timeline.showSimulation;
  return <div className="b41v-wide" data-story-diagram aria-label={description}>
    <ol className="b41v-cron-axis" aria-label="매분 cron 실행 → monitor.sh 점검 → monitor.log 기록">
      {cronObservedMinutes.map(minute => {
        const visible = timeline.observed.includes(minute);
        return <li key={minute} data-cron-minute={visible ? minute : undefined}>
          <span className="story-role-code-key">{minute}</span>
          <span className="story-role-sub">{visible ? 'cron 실행' : '대기'}</span>
          {visible && <>
            <span className="story-role-sub"><code>monitor.sh</code> 점검</span>
            <span className="story-role-result b41v-text-ok">+1줄</span>
            <span className="story-role-code-key">PID:N/A</span>
          </>}
        </li>;
      })}
    </ol>
    <p className="story-role-evidence">{observedNote}</p>
    <div className="b41v-panels">
      <section className="b41v-panel">
        <h3><code>crontab</code> · 실측 S9</h3>
        <div className="b41v-console story-output">{cronCopy.crontab}</div>
        <div className="b41v-console story-output">
          {tail.map(({ line }) => <div key={line}>{line}</div>)}
          {active && <div data-cron-sample>
            {result.sample
              ? <><code className="b41v-text-ok">{result.sample}</code>{' '}<span className="story-role-evidence">← 시뮬레이션</span></>
              : <span className="story-role-evidence b41v-text-no">18:32 새 줄 없음 · 마지막 줄 18:31</span>}
          </div>}
        </div>
        {timeline.observed.length === cronObservedMinutes.length &&
          <p className="story-role-evidence">2760줄 · 18:31 기준 · 실측 S9</p>}
      </section>
      <section className="b41v-panel">
        <h3><code>18:32</code> 이번 분 — 시뮬레이션</h3>
        {active ? <div data-cron-result>
          <ol className="b41v-cron-result">
            <li>① {result.called ? '✓ 실행' : '✕ 실행하지 않음'}</li>
            <li>② {checkTitle(scenario, result)}</li>
            <li>③ <strong className={'story-role-result ' + (result.appended ? 'b41v-text-ok' : 'b41v-text-no')}>+{result.appended}줄</strong> · {result.pid ?? result.noLine}</li>
            <li>④ {exitText(scenario, result)}</li>
          </ol>
          {result.called && <p className="story-role-sub">이번 구성에서 종료 코드 미기록</p>}
          {result.evidence.map(note => <p className="story-role-evidence" key={note}>{note}</p>)}
        </div> : <p className="story-role-sub">실측 6분 재생 후 표시</p>}
      </section>
    </div>
  </div>;
}

function MobileDiagram({ scenario, result, timeline }: DiagramProps) {
  const id = useId();
  const tail = cronCopy.tail.filter(row => timeline.observed.some(minute => minute === row.minute));
  const active = timeline.showSimulation;
  const lineFill = result.appended === 1 ? 'res-ok' : 'res-no';
  const runFill = result.called ? 'res-ok' : 'res-no';
  return <div className="b41v-narrow">
    <svg className="b41v-svg b41v-mobile-diagram" viewBox="0 0 328 688" role="img" aria-label={description} fontSize="14">
      <ArrowMarkers id={id} size={8}/>
      <rect x="6" y="6" width="316" height="68" rx="9" className="zone"/>
      <text x="18" y="30" fontSize="16" fontWeight="800">cron → monitor.sh → monitor.log</text>
      <text x="18" y="49" className="muted">매분 실행·점검 흐름은 해석</text>
      <text x="18" y="66" className="muted">로그 6줄 · PID:N/A = 실측 S9</text>
      <path d="M12,84 V449" className="edge thin"/>
      {cronObservedMinutes.map((minute, index) => {
        const y = 83 + 56 * index;
        const visible = timeline.observed.includes(minute);
        return <g key={minute} data-cron-minute={visible ? minute : undefined}>
          <path d={`M12,${y + 23} H24`} className={visible ? 'edge thin' : 'edge thin dim'}/>
          <rect x="24" y={y} width="298" height="48" rx="8" className={visible ? 'node' : 'zone-2'}/>
          {visible && <>
            <text x="37" y={y + 19} fontSize="16" fontWeight="800" className="mono">{minute}</text>
            <text x="37" y={y + 39} className="muted">실행 → 점검</text>
            <rect x="194" y={y + 10} width="118" height="29" rx="6" className="res-ok"/>
            <text x="253" y={y + 29} textAnchor="middle" className="mono res-ok-t">+1줄 PID:N/A</text>
          </>}
        </g>;
      })}
      <Arrow id={id} path="M12,449 H21" selected={active}/>
      <rect x="24" y="429" width="298" height="250" rx="9" className="node n-sel"/>
      <text x="36" y="454" fontSize="16" fontWeight="800">18:32 이번 분 — 시뮬레이션</text>
      {active ? <g data-cron-result>
        <rect x="36" y="466" width="274" height="34" rx="6" className={runFill}/>
        <text x="46" y="488" className={runFill + '-t'}>① {result.called ? '✓ 실행' : '✕ 실행하지 않음'}</text>
        <rect x="36" y="508" width="274" height="82" rx="6" className={checkFill(scenario)}/>
        <text x="46" y="531" fontWeight="800">② {checkTitle(scenario, result)}</text>
        <text x="46" y="554" className="muted">④ {exitText(scenario, result)}</text>
        {result.called && <text x="46" y="577" className="faint">이번 구성에서 종료 코드 미기록</text>}
        <rect x="36" y="598" width="274" height="55" rx="6" className={lineFill}/>
        <text x="46" y="621" fontSize="16" className={lineFill + '-t'}>③ +{result.appended}줄</text>
        <text x="46" y="643" className={result.pid ? 'mono' : 'muted'}>{result.pid ?? result.noLine}</text>
      </g> : <text x="36" y="493" className="faint">실측 6분 재생 후 표시</text>}
    </svg>
    <div className="b41v-cron-transcript">
      <h2>crontab · 실측 S9</h2>
      <p><code>{cronCopy.crontab}</code></p>
      <h2>monitor.log 끝부분</h2>
      {timeline.observed.length === cronObservedMinutes.length && <p>2760줄 · 18:31 기준 · 실측 S9</p>}
      {tail.map(({ line }) => <p key={line}><code>{line}</code></p>)}
      {active && <>
        <p data-cron-sample>{result.sample
          ? <><code>{result.sample}</code> ← 시뮬레이션</>
          : '18:32 새 줄 없음 · 마지막 줄 18:31'}</p>
        {scenario === 'cron-miss'
          ? <p>{cronCopy.missDiagnosis}</p>
          : <>{result.evidence.map(line => <p key={line}>{line}</p>)}
            <p>{cronCopy.noExitRecord}.</p></>}
      </>}
    </div>
  </div>;
}

export default function Scene11() {
  const [scenario, setScenario] = useState<CronCase>('agent-down');
  const { state, dispatch, reduced, lastStep } = usePlayback(cronLastStep, true);
  const timeline = cronTimeline(state.step);
  const result = cronMinuteCopy(scenario);
  const playing = state.phase === 'playing';
  const atEnd = state.step === lastStep;

  function choose(next: CronCase) {
    if (next === scenario) return;
    setScenario(next);
    dispatch({ type: 'reset' });
  }

  return <>
    <CurrentSource>{timeline.showSimulation ? '실측 S9 · 18:32 시뮬레이션 · ' + result.lineBasis : '18:26~18:31 로그 실측 S9 · 실행 흐름 해석'}</CurrentSource>
    <div className="b41v-controls">
      <div className="b41v-control-set b41v-cron-choice">
        <span className="b41v-control-label">이번 분(18:32)</span>
        <div className="b41v-seg" role="group" aria-label="이번 분의 경우">
          {cronCases.map(option => <button type="button" key={option} aria-pressed={scenario === option}
            onClick={() => choose(option)}>{cronScenarioCopy[option].label}</button>)}
        </div>
      </div>
      <div className="b41v-actions" role="group" aria-label={ui.playback}>
        <button type="button" className="b41v-action" disabled={reduced}
          onClick={() => dispatch({ type: playing ? 'pause' : atEnd ? 'replay' : 'play' })}>
          {playing ? 'Ⅱ 일시정지' : state.phase === 'paused' ? '▶ 재개' : playLabel}
        </button>
        <button type="button" className="b41v-action b41v-action-secondary" disabled={atEnd}
          onClick={() => dispatch({ type: 'step' })}>{ui.step}</button>
        <button type="button" className="b41v-action b41v-action-secondary"
          onClick={() => dispatch({ type: 'reset' })}>{ui.reset}</button>
      </div>
      {reduced && <p className="b41v-control-label">{ui.reduced}</p>}
      <p className="b41v-control-label">직전까지는 사람이 <code>monitor.sh</code>를 실행해야 기록이 생겼습니다.</p>
      <p className="b41v-control-label"><code>agent-core</code> 그룹 권한으로 실행 ← STEP 3 · 설정 파일 직접 읽기 ← STEP 5 · 화면 출력 → <code>/dev/null</code></p>
    </div>
    <div className="b41v-drawing" data-cron-step={state.step}>
      <DesktopDiagram scenario={scenario} result={result} timeline={timeline}/>
      <MobileDiagram scenario={scenario} result={result} timeline={timeline}/>
      <p className="b41v-sr-only" role="status">
        {timeline.showSimulation
          ? `18:32 시뮬레이션. ${result.label}. ${result.check}. ${exitText(scenario, result)}. +${result.appended}줄 · ${result.lineBasis}. ${result.pid ?? result.noLine}. ${result.called ? cronCopy.noExitRecord + '. ' + journalNote : cronCopy.missDiagnosis}`
          : timeline.observed.length > 0 ? `${timeline.observed.at(-1)} · 실측 S9 PID:N/A · ${timeline.observed.length}/6분` : '재생 대기'}
      </p>
    </div>
  </>;
}
