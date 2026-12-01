import { useEffect, useReducer, useState } from 'react';
import {
  accessCopy, bootCopy, cronCopy, diagram, healthCopy, rotationCopy, ui, type PilotSceneId,
} from './copy';
import {
  advancePlayback, bootLastStep, bootStatus, cronCases, cronLineCount, folderAccess, folderGroups, healthChecks,
  initialPlayback, memberships, monitorExit, rotationBoundary, rotationResult, type CronCase, type KeyPath,
} from './simulation';
import { DiagramEdge } from './YouAreHere';

function Badge({ children }: { children: string }) {
  return <span className="b41-badge">{children}</span>;
}

const motionQuery = '(prefers-reduced-motion: reduce)';

function usePlayback(lastStep: number) {
  const [state, dispatch] = useReducer(
    (current: typeof initialPlayback, action: Parameters<typeof advancePlayback>[1]) =>
      advancePlayback(current, action, lastStep),
    initialPlayback,
  );
  const [reduced, setReduced] = useState(() => window.matchMedia(motionQuery).matches);
  useEffect(() => {
    const query = window.matchMedia(motionQuery);
    function update() {
      setReduced(query.matches);
      if (query.matches) dispatch({ type: 'pause' });
    }
    query.addEventListener('change', update);
    update();
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reduced || state.phase !== 'playing') return;
    const timer = window.setTimeout(() => dispatch({ type: 'tick' }), 850);
    return () => window.clearTimeout(timer);
  }, [reduced, state.phase, state.step]);

  return { state, dispatch, reduced, lastStep };
}

function PlaybackControls({ state, dispatch, reduced, lastStep }: ReturnType<typeof usePlayback>) {
  const playing = state.phase === 'playing';
  const atEnd = state.step === lastStep;

  return <div className="b41-controls" role="group" aria-label={ui.playback}>
    <button type="button" disabled={reduced || atEnd}
      onClick={() => dispatch({ type: playing ? 'pause' : 'play' })}>
      {playing ? ui.pause : state.phase === 'paused' ? ui.resume : ui.play}
    </button>
    <button type="button" disabled={atEnd} onClick={() => dispatch({ type: 'step' })}>{ui.nextStep}</button>
    <button type="button" onClick={() => dispatch({ type: 'reset' })}>{ui.reset}</button>
    {reduced && <span>{ui.reduced}</span>}
  </div>;
}

function Permissions() {
  const [account, setAccount] = useState(0);
  const access = folderAccess(account);
  return <>
    <div className="b41-controls" role="group" aria-label={diagram.account}>
      {accessCopy.accounts.map((name, index) => <button type="button" key={name}
        aria-pressed={index === account} onClick={() => setAccount(index)}>{name}</button>)}
    </div>
    <div className="b41-access" aria-live="polite">
      <div className="b41-badges"><Badge>{ui.simulation}</Badge><strong>{accessCopy.accounts[account]}</strong></div>
      {(['common', 'core'] as const).map(group => {
        const member = memberships[account].some(item => item === group);
        return <div className="b41-access-row" data-member={member} key={group}>
          <div className="b41-membership">
            <span className="b41-membership-line" aria-hidden="true"/>
            <strong>{accessCopy.groups[group]}</strong>
            <span>{member ? accessCopy.member : accessCopy.nonMember}</span>
            <Badge>{accessCopy.membersEvidence}</Badge>
          </div>
          <div className="b41-folders">
            {accessCopy.folders.map((folder, index) => folderGroups[index] === group &&
              <div key={folder} className="b41-folder" data-folder-access={access[index]}>
                <code>{folder}</code><strong>{accessCopy.entries[access[index]]}</strong><Badge>{ui.regression}</Badge>
              </div>)}
          </div>
        </div>;
      })}
    </div>
    {account === 2 && <p className="b41-note">{accessCopy.test}</p>}
  </>;
}

function Boot() {
  const [path, setPath] = useState<KeyPath>('directory');
  const playback = usePlayback(bootLastStep(path));
  const { state, dispatch } = playback;
  const outcome = state.phase === 'finished' ? path : null;
  const labels = { waiting: ui.unknown, pass: bootCopy.pass, fail: bootCopy.fail, skipped: bootCopy.skipped };

  return <>
    <div className="b41-badges"><Badge>{ui.simulation}</Badge><Badge>{bootCopy.manual}</Badge></div>
    <div className="b41-controls" role="group" aria-label={bootCopy.prompt}>
      <span>{bootCopy.prompt}</span>
      {(['directory', 'file'] as const).map(option => <button type="button" key={option}
        aria-pressed={option === path} onClick={() => { setPath(option); dispatch({ type: 'reset' }); }}>
        {bootCopy[option]}
      </button>)}
    </div>
    <PlaybackControls {...playback}/>
    <ol className="b41-stages" aria-label={bootCopy.sequence}>
      {bootCopy.stage.map((label, index) => {
        const status = bootStatus(path, state.step, index + 1);
        return <li key={label} data-status={status} aria-current={state.step === index + 1 ? 'step' : undefined}>
          <span className="b41-step-number">[{index + 1}/5]</span><strong>{label}</strong><span>{labels[status]}</span>
        </li>;
      })}
    </ol>
    <div className="b41-result" role="status">
      {outcome === 'file' ? <><Badge>{ui.regression}</Badge><strong>{bootCopy.stopped}</strong><code>{bootCopy.mismatch}</code></>
        : outcome === 'directory' ? <><Badge>{bootCopy.evidence}</Badge><strong>{bootCopy.ready}</strong><code>{bootCopy.listen}</code></>
        : <span>{state.step ? bootCopy.stage[state.step - 1] + ' · ' + bootCopy.pass : ui.unknown}</span>}
    </div>
    <p className="b41-note"><code>{bootCopy.variables}</code></p>
  </>;
}

function Health() {
  const [scenario, setScenario] = useState<keyof typeof healthCopy.case>('running');
  const observed = healthCopy.case[scenario];
  const exit = monitorExit(healthChecks[scenario]);
  return <>
    <div className="b41-controls" role="group" aria-label={healthCopy.prompt}>
      {(['running', 'stopped'] as const).map(option => <button type="button" key={option}
        aria-pressed={option === scenario} onClick={() => setScenario(option)}>{healthCopy.case[option].name}</button>)}
    </div>
    <div aria-live="polite">
      <div className="b41-badges"><Badge>{ui.simulation}</Badge><Badge>{observed.evidence}</Badge></div>
      <div className="b41-health-flow">
        <div><strong>{healthCopy.process}</strong><span>{observed.process}</span></div>
        <div><strong>{healthCopy.port}</strong><span>{observed.port}</span></div>
        <div data-status={exit === 0 ? 'pass' : 'fail'}><strong>{observed.verdict}</strong><code>MONITOR_EXIT={exit}</code></div>
      </div>
    </div>
    <div className="b41-other"><span aria-hidden="true">└┄</span> {healthCopy.other}</div>
    <p className="b41-note">{healthCopy.script} <code>{healthCopy.order}</code></p>
  </>;
}

const outcomeKeys = Object.keys(cronCases) as CronCase[];

function Cron() {
  const playback = usePlayback(cronCopy.time.length);
  const { state, dispatch } = playback;
  const [outcomes, setOutcomes] = useState<CronCase[]>(() => cronCopy.time.map(() => 'normal'));
  const selected = Math.max(0, state.step - 1);
  const outcome = outcomes[selected];
  const result = cronCases[outcome];

  return <>
    <div className="b41-badges"><Badge>{ui.simulation}</Badge></div>
    <PlaybackControls {...playback}/>
    <div className="b41-controls b41-time" role="group" aria-label={cronCopy.timeline}>
      {cronCopy.time.map((time, index) => <button type="button" key={time}
        aria-pressed={state.step === index + 1} onClick={() => dispatch({ type: 'jump', step: index + 1 })}>{time}</button>)}
    </div>
    <label className="b41-field">{cronCopy.outcome}
      <select value={outcome} onChange={event => {
        const choice = event.target.value as CronCase;
        setOutcomes(previous => previous.map((value, index) => index === selected ? choice : value));
        dispatch({ type: 'pause' });
      }}>
        {outcomeKeys.map(key => <option key={key} value={key}>{cronCopy.scenario[key]}</option>)}
      </select>
    </label>
    <div className="b41-result" role="status">
      {state.step > 0 ? <>
        <strong>{cronCopy.time[selected]}</strong>
        {result.called ? <>
          <span>{diagram.cron} <small>({cronCopy.crontab})</small></span>
          <DiagramEdge kind="execution" active/><code>{cronCopy.call}</code>
          {result.appended > 0 && <><DiagramEdge kind="record" active/><code>{diagram.log}</code></>}
          <code>exit {result.exit}</code>
        </> : <span>{cronCopy.missed}</span>}
        <strong>{cronCopy.total(result.appended)}</strong>
        {outcome === 'missing' && <p>{cronCopy.pid}</p>}
        {outcome === 'early' && <p>{cronCopy.stops}</p>}
      </> : <span>{ui.unknown}</span>}
    </div>
    <p className="b41-note"><strong>{diagram.log} · <output>{cronCopy.total(cronLineCount(outcomes, state.step))}</output></strong></p>
    <p className="b41-note">{cronCopy.console} · {cronCopy.noRecovery}</p>
    <div className="b41-badges"><Badge>{cronCopy.evidence}</Badge><span>{cronCopy.recorded}</span></div>
  </>;
}

const sizes = { under: rotationBoundary - 1, boundary: rotationBoundary, over: rotationBoundary + 1 } as const;
const reviewDays = 3;

function RotationFiles({ archives, after = false }: { archives: number[]; after?: boolean }) {
  const label = after ? rotationCopy.after : rotationCopy.before;
  return <div className="b41-rotation-state">
    <strong>{label}</strong>
    <ul className="b41-files" aria-label={label}>
      <li className="b41-active-log">
        <code>{after ? rotationCopy.fresh : diagram.log}</code>
        <span>{after ? rotationCopy.empty : rotationCopy.full}</span>
      </li>
      {archives.map(number => <li key={number}><code>.{number}</code></li>)}
    </ul>
    {after && <p className="b41-rotation-deleted"><del><code>{rotationCopy.oldest}</code></del> · <strong>{rotationCopy.deleted}</strong></p>}
  </div>;
}

function Rotation() {
  const [mode, setMode] = useState<'operation' | 'isolated'>('operation');
  const [size, setSize] = useState<keyof typeof sizes>('boundary');
  const playback = usePlayback(reviewDays);
  const { state, dispatch } = playback;
  const checked = state.step > 0;
  const isolated = mode === 'isolated';
  const sizeLabel = isolated ? size : 'under';
  const result = rotationResult(sizes[sizeLabel]);

  return <>
    <div className="b41-badges"><Badge>{ui.simulation}</Badge></div>
    <div className="b41-controls" role="group" aria-label={rotationCopy.prompt}>
      {(['operation', 'isolated'] as const).map(option => <button type="button" key={option}
        aria-pressed={option === mode} onClick={() => { setMode(option); dispatch({ type: 'reset' }); }}>{rotationCopy[option]}</button>)}
    </div>
    {isolated && <label className="b41-field"><Badge>{ui.input}</Badge>
      <span>{rotationCopy.size}</span>
      <select value={size} onChange={event => { setSize(event.target.value as keyof typeof sizes); dispatch({ type: 'reset' }); }}>
        {(['under', 'boundary', 'over'] as const).map(option => <option key={option} value={option}>{rotationCopy[option]}</option>)}
      </select>
    </label>}
    <PlaybackControls {...playback}/>
    <div className="b41-result" role="status">
      {checked ? <>
        <strong>{rotationCopy.day(state.step)} · {rotationCopy.check}</strong>
        <DiagramEdge kind="execution" active/><code>{diagram.logrotate}</code>
        <span>{rotationCopy.size} · {rotationCopy[sizeLabel]}</span>
        <p>{result.rotated ? rotationCopy.completed : rotationCopy.noop}</p>
      </> : <span>{ui.unknown}</span>}
    </div>
    {checked && result.rotated && <div className="b41-rotation-comparison">
      <RotationFiles archives={result.archives}/>
      <span className="b41-rotation-arrow" aria-hidden="true"/>
      <RotationFiles archives={result.archives} after/>
    </div>}
    <p className="b41-note">{rotationCopy.limit}</p>
    <div className="b41-badges">
      <Badge>{isolated ? ui.regression : rotationCopy.evidence}</Badge>
      <span>{isolated ? rotationCopy.regression : rotationCopy.observed}</span>
    </div>
  </>;
}

const visuals = { '3': Permissions, '4': Boot, '5': Health, '8': Cron, '9': Rotation };

export function SceneVisual({ scene }: { scene: Exclude<PilotSceneId, '1'> }) {
  const Visual = visuals[scene];
  return <div className="b41-visual" data-b41-visual={scene}><Visual/></div>;
}
