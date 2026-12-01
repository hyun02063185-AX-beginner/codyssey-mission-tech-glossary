import { useEffect, useId, useReducer, useState, type ReactNode } from 'react';
import { accessCopy, bootCopy, cronCopy, diagram, healthCopy, rotationCopy, ui, type PilotSceneId } from './copy';
import { SourceLine, Value } from './Provenance';
import {
  advancePlayback, bootLastStep, bootStatus, connectionResult, cronCases, cronLineCount, cronResult, folderAccess,
  folderGroups, healthChecks, initialPlayback, memberships, monitorExit, ports, resourceThresholds,
  rotationBoundary, rotationResult, warningConditions, warningResult,
  type AgentState, type CronCase, type KeyPath, type Port, type WarningCondition,
} from './simulation';
import YouAreHere, { type CommandStep } from './YouAreHere';

const agentLabels = { running: '실행 중', stopped: '종료 후' };
const agentStates = ['running', 'stopped'] as const;

function AgentControls({ agent, onChange, disabled = false, stopped = agentLabels.stopped }: {
  agent: AgentState; onChange: (agent: AgentState) => void; disabled?: boolean; stopped?: string;
}) {
  return <div className="b41-control-group" role="group" aria-label="Agent 상태">
    {agentStates.map(value => <button type="button" key={value} disabled={disabled}
      aria-pressed={!disabled && agent === value} onClick={() => onChange(value)}>
      {value === 'running' ? agentLabels.running : stopped}
    </button>)}
  </div>;
}

function Field({ title, name, source, label, failed, children }: {
  title: string; name: string; source: string; label?: string; failed?: boolean; children: ReactNode;
}) {
  return <div className="b41-field" data-status={failed ? 'fail' : undefined}>
    <dt>{title}</dt>
    <dd><Value name={name} source={source}>{children}</Value>{label && <small>{label}</small>}</dd>
  </div>;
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

function StepControls({ onNext, onReset, atEnd }: { onNext: () => void; onReset: () => void; atEnd: boolean }) {
  return <div className="b41-control-group" role="group" aria-label="단계 조작">
    <button type="button" disabled={atEnd} onClick={onNext}>{ui.step}</button>
    <button type="button" onClick={onReset}>{ui.reset}</button>
  </div>;
}

const commandStages = [
  <>Mac 터미널에서 <code>B sshd -T</code>를 입력한다.</>,
  <>OrbStack이 전달하고 Ubuntu <code>b4-lab</code>에서 실행한다. 관리자 권한(<code>sudo</code>)도 여기서 사용한다.</>,
  <>실행 결과가 Mac 터미널 화면으로 돌아온다.</>,
];

function CommandRoute({ structureId, expanded }: { structureId: string; expanded: boolean }) {
  const [step, setStep] = useState<CommandStep>(1);
  return <>
    <div className="b41-controls">
      <StepControls atEnd={step === 3}
        onNext={() => setStep(current => current === 1 ? 2 : 3)} onReset={() => setStep(1)}/>
    </div>
    <ol className="b41-progression b41-command" aria-label="명령 한 줄의 경로">
      {commandStages.map((label, index) => <li key={index} aria-current={step === index + 1 ? 'step' : undefined}>
        <Value name={'command-' + (index + 1)} source="command"><strong>{index + 1}.</strong> {label}</Value>
      </li>)}
    </ol>
    <div role="status" className="b41-sr-only">{step}단계. {commandStages[step - 1]}</div>
    <div id={structureId} className="b41-command-structure" data-expanded={expanded || undefined}>
      <YouAreHere scene="1" commandStep={step}/>
      {expanded && <p className="b41-note">화살표의 뜻 · {Object.values(diagram.connections).join(' · ')}</p>}
    </div>
    <SourceLine sources={{ command: ui.concept, os: diagram.measurement, 'diagram-ports': '실측 S2' }}/>
  </>;
}

const authentication = {
  'banner-only': { text: '배너 수신까지 확인 · 로그인은 확인하지 않음(이번 실습 범위 밖)', source: 'ssh' },
  'not-ssh': { text: '해당 없음 — SSH 포트가 아님', source: 'concept' },
  'connection-failed': { text: '진행하지 않음 — ③에서 연결 실패', source: 'firewall' },
} as const;
const tcpLabels = {
  connected: '연결됨',
  refused: '연결 거부 — 방화벽은 통과했지만 기다리는 프로그램이 없음',
  failed: '연결 실패',
};

function Connections() {
  const [port, setPort] = useState<Port>(20022);
  const [agent, setAgent] = useState<AgentState>('running');
  const result = connectionResult(port, agent);
  const auth = authentication[result.sshAuthentication];
  const tcpEvidence = port === 15034 ? ui.regression : port === 20022 ? '실측 S1·S2' : '실측 S2';
  const listenerEvidence = port === 15034 ? ui.regression : port === 15035 ? ui.concept : '실측 S1';
  const listenerSource = port === 15034 ? 'tcp' : port === 15035 ? 'concept' : 'ssh';
  const listener = result.listener ?? (port === 22
    ? '22번에서 기다리는 프로그램 없음 (SSH는 20022로 옮김)' : port === 15035 ? '미확인' : '없음');
  const sources = {
    simulation: ui.simulation,
    firewall: '실측 S2',
    ...(listenerSource === 'ssh' ? { ssh: '실측 S1' } : {}),
    concept: ui.concept,
    ...(port !== 22 && port !== 15035 ? { tcp: tcpEvidence } : {}),
    root: '설정 S1',
  };
  return <>
    <div className="b41-controls">
      <label className="b41-select">포트
        <select value={port} onChange={event => setPort(Number(event.target.value) as Port)}>
          {ports.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      <AgentControls agent={agent} onChange={setAgent} disabled={port !== 15034} stopped="중지"/>
    </div>
    <dl className="b41-fields b41-connection" aria-live="polite">
      <Field title="① 방화벽(UFW)" name="firewall" source="firewall" label={port === 22 || port === 15035 ? undefined : sources.firewall}>
        {result.allowed ? '허용' : '허용 목록에 없음'}
      </Field>
      <Field title="② LISTEN 프로그램" name="listener" source={listenerSource}
        label={listenerSource === 'concept' ? undefined : listenerEvidence}>{listener}</Field>
      <Field title="③ TCP 연결" name="tcp" source={port === 22 || port === 15035 ? 'firewall' : 'tcp'}
        label={port === 22 || port === 15035 ? undefined : tcpEvidence} failed={result.tcp !== 'connected'}>{tcpLabels[result.tcp]}</Field>
      <Field title="④ SSH 인증/로그인" name="ssh-auth" source={auth.source}>{auth.text}</Field>
    </dl>
    {result.banner && <p className="b41-note">
      <Value name="ssh-banner" source="ssh">SSH 배너 수신 <small>(실측 S1)</small> · 배너 ≠ 로그인</Value>
    </p>}
    <p className="b41-note"><Value name="root-policy" source="root">Root 원격 로그인 차단 <small>(설정 S1)</small></Value></p>
    <SourceLine sources={sources}/>
  </>;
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
      {(['common', 'core'] as const).map(group => {
        const member = memberships[account].some(item => item === group);
        return <div className="b41-access-row" data-member={member} key={group}>
          <p className="b41-membership">
            <strong>{accessCopy.groups[group]}</strong>
            <Value name={'membership-' + group} source="groups">{member ? accessCopy.member : accessCopy.nonMember}</Value>
          </p>
          <div className="b41-folders">
            {accessCopy.folders.map((folder, index) => folderGroups[index] === group &&
              <div key={folder} data-status={access[index] === 'denied' ? 'fail' : undefined}>
                <Value name={'folder-' + index} source="folders">
                  <code>{folder}</code><strong>{accessCopy.entries[access[index]]}</strong>
                </Value>
              </div>)}
          </div>
        </div>;
      })}
    </div>
    {account === 2 && <p className="b41-note">{accessCopy.test}</p>}
    <SourceLine sources={{ simulation: ui.simulation, groups: accessCopy.membersEvidence, folders: ui.regression }}/>
  </>;
}

function Boot() {
  const labelId = useId();
  const [path, setPath] = useState<KeyPath>('directory');
  const { state, dispatch, reduced, lastStep } = usePlayback(bootLastStep(path));
  const atEnd = state.step === lastStep;
  const playing = state.phase === 'playing';
  const outcome = atEnd ? path : null;
  const source = path === 'file' ? 'boot-file' : 'boot-measurement';
  const labels = { waiting: ui.unknown, pass: bootCopy.pass, fail: bootCopy.fail, skipped: bootCopy.skipped };

  return <>
    <div className="b41-controls b41-boot-controls">
      <div className="b41-control-group b41-key-path" role="group" aria-labelledby={labelId}>
        <span id={labelId}>키 경로(<code>AGENT_KEY_PATH</code>)</span>
        {(['directory', 'file'] as const).map(option => <button type="button" key={option} aria-label={bootCopy[option] + ' 경로'}
          aria-pressed={option === path} onClick={() => { setPath(option); dispatch({ type: 'reset' }); }}>
          {bootCopy[option]}
        </button>)}
      </div>
      <div className="b41-control-group" role="group" aria-label={ui.playback}>
        <button type="button" disabled={reduced || atEnd} onClick={() => dispatch({ type: playing ? 'pause' : 'play' })}>
          {playing ? ui.pause : state.phase === 'paused' ? ui.resume : ui.play}
        </button>
        <button type="button" disabled={atEnd} onClick={() => dispatch({ type: 'step' })}>{ui.step}</button>
        <button type="button" onClick={() => dispatch({ type: 'reset' })}>{ui.reset}</button>
      </div>
    </div>
    <ol className="b41-progression b41-boot" aria-label={bootCopy.sequence}>
      {bootCopy.stage.map((label, index) => {
        const status = bootStatus(path, state.step, index + 1);
        return <li key={label} data-status={status} aria-current={state.step === index + 1 ? 'step' : undefined}>
          <strong>[{index + 1}/5] {label}</strong>
          <Value name={'boot-step-' + (index + 1)} source={status === 'waiting' ? 'simulation' : source}>{labels[status]}</Value>
        </li>;
      })}
    </ol>
    <p className="b41-note" role="status">
      {outcome === 'file' ? <Value name="boot-result" source={source}><strong data-status="fail">{bootCopy.stopped}</strong> · <code>{bootCopy.mismatch}</code></Value>
        : outcome === 'directory' ? <Value name="boot-result" source={source}><strong>{bootCopy.ready}</strong> · <code>{bootCopy.listen}</code></Value>
        : <span className="b41-sr-only">{state.step ? bootCopy.stage[state.step - 1] + ' · ' + bootCopy.pass : ui.unknown}</span>}
    </p>
    <p className="b41-note">{bootCopy.manual}{reduced && ' · ' + ui.reduced} · <code>{bootCopy.variables}</code></p>
    <SourceLine sources={{ simulation: ui.simulation, [source]: path === 'file' ? ui.regression : bootCopy.evidence }}/>
  </>;
}

function Health() {
  const [agent, setAgent] = useState<AgentState>('running');
  const observed = healthCopy.case[agent];
  const exit = monitorExit(healthChecks[agent]);
  const failed = exit !== 0;
  return <>
    <div className="b41-controls"><AgentControls agent={agent} onChange={setAgent}/></div>
    <dl className="b41-fields b41-health" aria-live="polite">
      <Field title={healthCopy.process} name="process" source="monitor" failed={failed}>{observed.process}</Field>
      <Field title={healthCopy.port} name="port-owner" source="monitor" failed={failed}>{observed.port}</Field>
      <Field title="③ 최종 판정" name="verdict" source="monitor" failed={failed}>
        <strong>{observed.verdict}</strong> · <code>MONITOR_EXIT={exit}</code>
      </Field>
    </dl>
    <p className="b41-note">
      종료 코드 <Value name="exit-meanings" source="exit-rule"><code>0</code> 정상(HEALTHY) · <code>1</code> 장애 또는 확인 불가(UNHEALTHY) · <code>2</code> 점검 자체 오류(MONITOR_ERROR)</Value>
    </p>
    <p className="b41-note">{healthCopy.other}</p>
    <SourceLine sources={{ simulation: ui.simulation, monitor: observed.evidence, 'exit-rule': '설정(monitor.sh)' }}/>
  </>;
}

const warningLabels: Record<WarningCondition, string> = {
  none: '없음',
  'mem-equal': 'MEM 10.0%',
  'mem-over': 'MEM 11.0%',
  'cpu-rounded': 'CPU 표시 20.0%(실제 20.04%)',
  'ufw-off': 'UFW 꺼짐',
};
const warningEvidence: Record<WarningCondition, string> = {
  none: '실측 S7-B',
  'mem-equal': '시험 입력 S7-C',
  'mem-over': '시험 입력 S7-C',
  'cpu-rounded': '시험 입력 S7-D',
  'ufw-off': ui.regression,
};

function Warnings() {
  const [condition, setCondition] = useState<WarningCondition>('none');
  const [agent, setAgent] = useState<AgentState>('running');
  const result = warningResult(condition, agent);
  const input = warningConditions[condition];
  const itemEvidence = warningEvidence[condition];
  const finalEvidence = condition === 'none' ? (agent === 'running' ? '실측 S6-A·S7-B' : '실측 S6-B')
    : condition === 'ufw-off' && agent === 'running' ? ui.regression : '해석';
  const itemText = input.kind === 'baseline'
    ? 'CPU ' + input.resources.cpu + '% · MEM ' + input.resources.memory + '% · DISK ' + input.resources.disk + '% · UFW active'
    : 'raw' in input ? warningLabels[condition] + ' · 기준 ' + resourceThresholds[input.kind] + '%' : warningLabels[condition];
  const agentEvidence = agent === 'running' ? '실측 S6-A' : '실측 S6-B';
  const finalSource = finalEvidence === itemEvidence ? 'item' : finalEvidence === agentEvidence ? 'agent-checks' : 'final';
  const failed = result.exit !== 0;
  return <>
    <div className="b41-controls">
      <label className="b41-select">경고 조건
        <select value={condition} onChange={event => setCondition(event.target.value as WarningCondition)}>
          {Object.entries(warningLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <AgentControls agent={agent} onChange={setAgent}/>
    </div>
    <dl className="b41-fields b41-health" aria-live="polite">
      <Field title="선택 항목" name="warning-item" source="item" label={itemEvidence}>
        {itemText} · <strong data-status={result.item === 'WARNING' ? 'warning' : undefined}>{result.item}</strong>
      </Field>
      <Field title="Agent 점검" name="agent-checks" source="agent-checks" label={finalSource !== 'agent-checks' ? agentEvidence : undefined} failed={failed}>
        프로세스 {result.checks[0]} · 포트 {result.checks[1]}
      </Field>
      <Field title="최종 판정" name="warning-verdict" source={finalSource} label={finalSource !== 'item' ? finalEvidence : undefined} failed={failed}>
        <strong>{result.exit === 0 ? 'HEALTHY' : 'UNHEALTHY'}</strong> · <code>exit {result.exit}</code>
      </Field>
    </dl>
    <p className="b41-note">임계값은 반올림 전 사용률로 비교한다. 기준과 같으면 OK.</p>
    <p className="b41-note"><Value name="verdict-order" source="rule">{healthCopy.order}</Value></p>
    <p className="b41-note">값을 읽지 못하면 ERROR가 될 수 있다.</p>
    <SourceLine sources={{
      simulation: ui.simulation, item: itemEvidence, 'agent-checks': agentEvidence,
      ...(finalSource === 'final' ? { final: finalEvidence } : {}), rule: '설정(monitor.sh)',
    }}/>
  </>;
}

const cronSources = {
  simulation: ui.simulation,
  concept: ui.concept,
  regression: ui.regression,
  interpretation: '해석',
  's6-a': '실측 S6-A',
  's6-b': '실측 S6-B',
  's9': '실측 S9',
};
type CronSource = keyof typeof cronSources;

const cronScenarios: Record<CronCase, {
  name: string; condition: string; conditionSource: CronSource; logSource: CronSource; exitSource: CronSource;
  logDetail?: string; exitDetail?: string;
}> = {
  normal: {
    name: '정상 점검·기록', condition: 'Agent 실행 중, 설정·로그 정상',
    conditionSource: 's6-a', logSource: 'regression', exitSource: 'interpretation',
    logDetail: '작업 18에서 매분 4회 같은 PID가 기록됐다.',
    exitDetail: 'cron 종료 코드는 수동 실행 결과(S6-A)를 바탕으로 해석했다.',
  },
  'agent-down': {
    name: 'Agent 비정상, 점검·기록은 수행', condition: 'Agent 중지',
    conditionSource: 's6-b', logSource: 's9', exitSource: 'interpretation',
    logDetail: 'S9에 로그 총 2760줄과 약 1분 간격의 기록이 보인다.',
    exitDetail: 'cron 종료 코드는 수동 실행 결과(S6-B)를 바탕으로 해석했다.',
  },
  'early-stop': {
    name: '자원 점검 전 조기 종료', condition: 'env 파일 없음·설정값 오류·필수 명령 없음',
    conditionSource: 'regression', logSource: 'interpretation', exitSource: 'regression',
    exitDetail: '잘못된 설정 시험 10/10이 exit 2로 끝났다.',
  },
  'log-fail': {
    name: '로그 기록 실패', condition: '로그 파일 열기·쓰기 실패',
    conditionSource: 'regression', logSource: 'regression', exitSource: 'regression',
  },
  'cron-miss': {
    name: 'cron 미실행', condition: 'cron이 monitor.sh를 호출하지 않음 (cron 서비스 중지·crontab 항목 없음)',
    conditionSource: 'concept', logSource: 'concept', exitSource: 'concept',
  },
};

function Cron() {
  const [scenario, setScenario] = useState<CronCase>('normal');
  const [step, setStep] = useState(0);
  const copy = cronScenarios[scenario];
  const result = cronResult(scenario);
  const pid = result.pid === 'N/A' ? 'PID:N/A' : result.pid === 'number' ? 'PID 숫자' : null;
  const timesSource = scenario === 'normal' ? 'simulation' : copy.logSource;
  const logFailed = scenario === 'early-stop' || scenario === 'log-fail';
  const exitFailed = result.exit === 1 || result.exit === 2;
  const minuteCases = cronCopy.time.map(() => scenario);
  const exitText = scenario === 'log-fail'
    ? 'Agent 정상 exit ' + result.exit + ' · Agent 중지 exit ' + cronResult('log-fail', 'stopped').exit + ' (1 우선)'
    : result.exit === null ? 'monitor.sh가 실행되지 않아 종료 코드 없음'
    : 'exit ' + result.exit + ' · ' + ({ 0: 'HEALTHY', 1: 'UNHEALTHY', 2: 'MONITOR_ERROR' })[result.exit];
  const stepLabels = [
    cronCopy.steps[0],
    result.called || step < 2 ? cronCopy.steps[1] : 'cron이 monitor.sh를 호출하지 않는다.',
    step < 3 ? cronCopy.steps[2]
      : scenario === 'log-fail' ? '점검했지만 로그를 기록하지 못했다.'
      : result.reachedResources ? cronCopy.steps[2]
      : result.called ? '자원 점검 전에 멈춘다.' : '점검과 기록은 실행되지 않는다.',
    result.called || step < 4 ? cronCopy.steps[3] : '반환할 monitor.sh 종료 상태가 없다.',
  ];
  return <>
    <div className="b41-controls">
      <label className="b41-select">사례 선택
        <select value={scenario} onChange={event => { setScenario(event.target.value as CronCase); setStep(0); }}>
          {cronCases.map(key => <option key={key} value={key}>{cronScenarios[key].name}</option>)}
        </select>
      </label>
      <StepControls atEnd={step === 4} onNext={() => setStep(current => Math.min(current + 1, 4))}
        onReset={() => setStep(0)}/>
    </div>
    <ol className="b41-progression b41-cron-steps" aria-label="cron과 monitor.sh 네 단계">
      {stepLabels.map((label, index) => <li key={index}
        data-status={((step >= 3 && index === 2 && logFailed) || (step >= 4 && index === 3 && exitFailed)) ? 'fail' : undefined}
        aria-current={step === index + 1 ? 'step' : undefined}>
        <strong>{index + 1}.</strong> {label}
      </li>)}
    </ol>
    <p role="status" className="b41-sr-only">{step > 0 && step + '단계. ' + stepLabels[step - 1]}</p>
    <dl className="b41-fields b41-cron-fields" aria-live="polite">
      <Field title="조건" name="cron-condition" source={copy.conditionSource} label={cronSources[copy.conditionSource]}>{copy.condition}</Field>
      {step >= 3 && <Field title="monitor.log" name="cron-log" source={copy.logSource} label={cronSources[copy.logSource]} failed={logFailed}>
        {cronCopy.total(result.appended)}{pid && ' · ' + pid}
      </Field>}
      {step >= 4 && <Field title="종료 코드" name="cron-exit" source={copy.exitSource} label={cronSources[copy.exitSource]} failed={exitFailed}>{exitText}</Field>}
    </dl>
    {step >= 3 && result.appended === 1 && <ol aria-label={cronCopy.timeline} className="b41-cron-timeline">
      {cronCopy.time.map((time, index) => <li key={time}><Value name={'cron-record-' + time} source={timesSource}>
        <time dateTime={time}>{time}</time> · 누적 +{cronLineCount(minuteCases, index + 1)}줄
      </Value></li>)}
    </ol>}
    {step >= 3 && copy.logDetail && <p className="b41-note">
      <Value name="cron-log-detail" source={copy.logSource}>{copy.logDetail}</Value>
    </p>}
    {step >= 3 && <p className="b41-note">+1/+0은 완성된 기록 줄 기준.{scenario === 'normal' && ' 예시 시각은 시뮬레이션.'}</p>}
    {step >= 4 && copy.exitDetail && <p className="b41-note">
      <Value name="cron-exit-detail" source={copy.exitSource}>{copy.exitDetail}</Value>
    </p>}
    {step >= 4 && <p className="b41-note"><Value name="cron-no-recovery" source="regression">{cronCopy.noRecovery}</Value></p>}
    {step >= 4 && scenario === 'log-fail' && <p className="b41-note">
      <Value name="cron-log-gap" source="interpretation">이 구성의 알려진 한계는 쓰기 오류 출력이 /dev/null로 버려져 로그에 새 줄이 없는 것으로만 드러난다는 점이다.</Value>
    </p>}
    <SourceLine sources={{
      simulation: ui.simulation, [copy.conditionSource]: cronSources[copy.conditionSource],
      ...(step >= 3 ? { [copy.logSource]: cronSources[copy.logSource] } : {}),
      ...(step >= 4 ? { [copy.exitSource]: cronSources[copy.exitSource], regression: ui.regression } : {}),
      ...(step >= 4 && scenario === 'log-fail' ? { interpretation: cronSources.interpretation } : {}),
    }}/>
  </>;
}

const sizes = { under: rotationBoundary - 1, boundary: rotationBoundary, over: rotationBoundary + 1 } as const;

function RotationFiles({ archives, after = false }: { archives: number[]; after?: boolean }) {
  const label = after ? rotationCopy.after : rotationCopy.before;
  const prefix = after ? 'after' : 'before';
  return <div className="b41-rotation-state">
    <strong>{label}</strong>
    <ul className="b41-files" aria-label={label}>
      <li className="b41-active-log"><Value name={prefix + '-active'} source="rotation">
        <code>{after ? rotationCopy.fresh : diagram.log}</code> · {after ? rotationCopy.empty : rotationCopy.full}
      </Value></li>
      {archives.map(number => <li key={number}><Value name={prefix + '-archive-' + number} source="rotation">
        <code>.{number}</code>
      </Value></li>)}
    </ul>
    {after && <p><Value name="archive-deleted" source="rotation">
      <del><code>{rotationCopy.oldest}</code></del> · <strong>{rotationCopy.deleted}</strong>
    </Value></p>}
  </div>;
}

function Rotation() {
  const [mode, setMode] = useState<'operation' | 'isolated'>('operation');
  const [size, setSize] = useState<keyof typeof sizes>('boundary');
  const isolated = mode === 'isolated';
  const sizeLabel = isolated ? size : 'under';
  const result = rotationResult(sizes[sizeLabel]);

  return <>
    <div className="b41-controls">
      <div className="b41-control-group" role="group" aria-label={rotationCopy.prompt}>
        {(['operation', 'isolated'] as const).map(option => <button type="button" key={option}
          aria-pressed={option === mode} onClick={() => setMode(option)}>{rotationCopy[option]}</button>)}
      </div>
      {isolated && <label className="b41-select">{rotationCopy.size}
        <select value={size} onChange={event => setSize(event.target.value as keyof typeof sizes)}>
          {(['under', 'boundary', 'over'] as const).map(option => <option key={option} value={option}>{rotationCopy[option]}</option>)}
        </select>
      </label>}
    </div>
    <div aria-live="polite">
      <p className="b41-note">
        <strong><Value name="rotation-check" source="rotation">{isolated ? '격리 시험 크기 검사' : rotationCopy.check}</Value> → {diagram.logrotate}</strong>
        {' · '}<Value name="rotation-size" source={isolated ? 'size' : 'rotation'}>{rotationCopy[sizeLabel]}</Value>
      </p>
      <p className="b41-note"><Value name="rotation-result" source="rotation">{result.rotated ? rotationCopy.completed : rotationCopy.noop}</Value></p>
      {result.rotated && <div className="b41-rotation-comparison">
        <RotationFiles archives={result.archives}/>
        <span className="b41-rotation-arrow" aria-hidden="true"/>
        <RotationFiles archives={result.archives} after/>
      </div>}
      <p className="b41-note"><Value name="rotation-evidence" source="rotation">
        {isolated ? (result.rotated ? rotationCopy.regression : rotationCopy.belowBoundary) : rotationCopy.observed}
      </Value></p>
    </div>
    <p className="b41-note">{rotationCopy.limit}</p>
    <SourceLine sources={{
      simulation: ui.simulation, rotation: isolated ? ui.regression : rotationCopy.evidence,
      ...(isolated ? { size: ui.input } : {}),
    }}/>
  </>;
}

const visuals = {
  '2': Connections, '3': Permissions, '4': Boot, '5': Health, '6': Warnings, '8': Cron, '9': Rotation,
};

export function SceneVisual({ scene, structureId, expanded }: { scene: PilotSceneId; structureId: string; expanded: boolean }) {
  if (scene === '1') return <section className="b41-visual" data-b41-visual={scene} aria-label="장면 시각화">
    <CommandRoute structureId={structureId} expanded={expanded}/>
  </section>;
  const Visual = visuals[scene];
  return <section className="b41-visual" data-b41-visual={scene} aria-label="장면 시각화"><Visual/></section>;
}
