import { useState } from 'react';
import { CurrentSource } from '../Provenance';
import { cronCopy, cronMinuteCopy, cronScenarioCopy, ui } from '../copy';
import { cronResult, type CronCase } from '../simulation';
import { usePlayback } from '../usePlayback';

const minutes = [
  { time: '12:00', scenario: 'normal' },
  { time: '12:01', scenario: 'normal' },
  { time: '12:02', scenario: 'agent-down' },
  { time: '12:03', scenario: 'agent-down' },
] as const;

const exceptions = ['early-stop', 'log-fail', 'cron-miss'] as const;
const rows = [
  { label: 'Agent', value: (scenario: CronCase) => scenario === 'normal' ? '계속 실행 ━' : '종료됨' },
  { label: 'cron', value: () => '실행 요청 ↓' },
  { label: 'monitor.sh', value: () => '점검 → 종료' },
  { label: '최종 판정', value: (scenario: CronCase) => cronResult(scenario).exit === 0 ? '정상 · exit 0' : '장애 · exit 1' },
  { label: 'monitor.log', value: (scenario: CronCase) => cronResult(scenario).pid === 'number' ? 'PID:숫자' : 'PID:N/A' },
] as const;

function Timeline({ step }: { step: number }) {
  return <div data-story-diagram aria-label="정상 실행 중부터 Agent 종료 후까지 매분 점검 흐름">
    <div className="b41v-cron-timeline">
      <table className="b41v-cron-table">
        <thead><tr><th scope="col">시간</th>{minutes.map(({ time }, index) =>
          <th key={time} scope="col" data-active-minute={step === index + 1}><time>{time}</time></th>)}</tr></thead>
        <tbody>{rows.map(({ label, value }, rowIndex) => <tr key={label}>
          <th scope="row"><code>{label}</code></th>
          {minutes.map(({ time, scenario }, index) => {
            const result = cronResult(scenario);
            const down = scenario === 'agent-down';
            const text = value(scenario);
            return <td key={time} data-active-minute={step === index + 1}
              data-cron-column={index} data-cron-row={rowIndex}>
              <span className={rowIndex === 0 ? down ? 'b41v-cron-agent-off' : 'b41v-cron-agent-on' :
                rowIndex === 3 ? down ? 'b41v-text-no' : 'b41v-text-ok' : undefined}>
                {rowIndex === 0 && index === 2 ? '✕ Agent 종료' : text}
              </span>
              {rowIndex === 4 && <small>+{result.appended}줄</small>}
            </td>;
          })}
        </tr>)}</tbody>
      </table>
    </div>
    <div className="b41v-cron-cards">
      {minutes.map(({ time, scenario }, index) => <section className="b41v-panel" key={time}
        data-active-minute={step === index + 1}>
        <h3 className="story-role-code-key">{time} · {index === 2 ? '✕ Agent 종료' : rows[0].value(scenario)}</h3>
        <dl>{rows.slice(1).map(({ label, value }) => <div key={label}><dt><code>{label}</code></dt><dd>{value(scenario)}{label === 'monitor.log' && ' · +1줄'}</dd></div>)}</dl>
      </section>)}
    </div>
    <div className="b41v-cron-total">
      <b>monitor.log</b><span>+1줄 → +1줄 → +1줄 → +1줄</span>
      <strong className="story-role-result b41v-text-ok">총 4줄 누적</strong>
    </div>
  </div>;
}

export default function Scene11() {
  const { state, dispatch, reduced, lastStep } = usePlayback(minutes.length, true);
  const [scenario, setScenario] = useState<CronCase>('early-stop');
  const result = cronMinuteCopy(scenario);
  const playing = state.phase === 'playing';
  const atEnd = state.step === lastStep;
  return <>
    <CurrentSource>12:00~12:03 이해용 예시 · 운용 기록 실측 S9 · 회귀 기록</CurrentSource>
    <div className="b41v-caption">
      <span className="story-role-key">사람이 직접 실행하지 않아도 어떻게 상태를 계속 기록할까요?</span>
      <span className="story-role-evidence">이해용 예시 · 재생 시간은 축약 · 1분마다 실제 실행</span>
    </div>
    <div className="b41v-controls">
      <div className="b41v-actions" role="group" aria-label={ui.playback}>
        <button type="button" className="b41v-action" disabled={reduced}
          onClick={() => dispatch({ type: playing ? 'pause' : atEnd ? 'replay' : 'play' })}>
          {playing ? 'Ⅱ 일시정지' : state.phase === 'paused' ? '▶ 재개' : '▶ 1분씩 재생'}
        </button>
        <button type="button" className="b41v-action b41v-action-secondary" disabled={atEnd}
          onClick={() => dispatch({ type: 'step' })}>{ui.step}</button>
        <button type="button" className="b41v-action b41v-action-secondary"
          onClick={() => dispatch({ type: 'reset' })}>{ui.reset}</button>
      </div>
      {reduced && <span className="b41v-control-label">{ui.reduced}</span>}
    </div>
    <div className="b41v-drawing" data-cron-step={state.step}>
      <Timeline step={state.step}/>
      <section className="b41v-panel b41v-refine-panel">
        <h3>실제 crontab · <code>agent-admin</code> 계정 · 매분</h3>
        <div className="b41v-console story-output"><code>{cronCopy.crontab}</code></div>
        <p className="story-role-sub">cron → 실행 요청 · monitor.sh → 점검·판정·기록 · 화면 및 오류 출력 → <code>/dev/null</code></p>
        <p className="story-role-sub">{cronCopy.noExitRecord} · Agent 복구는 수행하지 않음</p>
      </section>
      <details className="b41v-detail">
        <summary>기록이 남지 않는 경우 · 보조 시험</summary>
        <div className="b41v-controls">
          <div className="b41v-seg" role="group" aria-label="기록 예외">
            {exceptions.map(option => <button type="button" key={option} aria-pressed={scenario === option}
              onClick={() => setScenario(option)}>{cronScenarioCopy[option].label}</button>)}
          </div>
        </div>
        <div data-cron-result className="b41v-panel">
          <p>{result.called ? '✓ monitor.sh 실행 요청' : '✕ 실행 요청 없음'} · {result.check}</p>
          <p><strong className="b41v-text-no">+{result.appended}줄</strong> · {result.noLine} · {result.exit === null ? '반환할 종료 코드 없음' : 'exit ' + result.exit} ({result.exitBasis})</p>
          {result.evidence.map(note => <p key={note} className="story-role-evidence">{note}</p>)}
          {scenario === 'cron-miss' && <p>{cronCopy.missDiagnosis}</p>}
        </div>
      </details>
      <details className="b41v-detail">
        <summary>실제 검증 기록 · S9 (18:26~18:31)</summary>
        <p>실측 S9 · 18:31 기준 2760줄 · 6분 동안 1분 간격으로 기록된 PID:N/A</p>
        <div className="b41v-console story-output">
          {cronCopy.tail.map(({ line }) => <div key={line}><code>{line}</code></div>)}
        </div>
        <p className="story-role-evidence">S9에는 실제 Agent가 종료된 상태의 로그가 기록되어 있습니다.</p>
      </details>
      <p className="b41v-sr-only" role="status">{state.step > 0 ? minutes[state.step - 1].time : '재생 대기'} · 이해용 예시 · 정상 2회, 종료 후 장애 2회, 총 4줄 누적</p>
    </div>
  </>;
}
