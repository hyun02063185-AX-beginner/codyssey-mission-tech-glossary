import { Fragment, useId, useState } from 'react';
import { bootCopy, ui } from '../copy';
import { bootLastStep, bootStatus, type BootStatus, type KeyPath } from '../simulation';
import { usePlayback } from '../usePlayback';
import { CurrentSource } from '../Provenance';
import { Arrow, ArrowMarkers } from './SceneDiagramParts';
import AfterReady from './AfterReady';

const description = 'Agent는 5단계 시작 점검을 통과하면 READY를 출력하고 15034번에서 연결을 대기합니다. 파일 경로를 사용하면 2단계에서 실패합니다.';
const gates = [
  { title: '계정 확인', prompt: '검사 · 실행 계정', note: '준비 ← STEP 3', output: '[1/5] Checking User Account' },
  { title: '환경변수 5개', prompt: '검사 · 변수 값', note: '준비 ← STEP 5', output: '[2/5] Verifying Environment Variables' },
  { title: '키 파일', prompt: '검사 · 파일·문자열', note: '준비 ← STEP 4·5', output: '[3/5] Checking Required Files' },
  { title: '포트 15034', prompt: '검사 · 사용 가능', note: '준비 ← STEP 2·5', output: '[4/5] Checking Port Availability' },
  { title: '로그 디렉터리', prompt: '검사 · 쓰기 권한', note: '준비 ← STEP 4', output: '[5/5] Verifying Log Permission' },
] as const;

const looks = {
  waiting: { label: '대기', fill: 'zone', ink: 'faint' },
  checking: { label: '검사 중', fill: 'res-sel', ink: 'res-sel-t' },
  pass: { label: '✓ OK', fill: 'res-ok', ink: 'res-ok-t' },
  fail: { label: '✕ FAIL', fill: 'res-no', ink: 'res-no-t' },
  skipped: { label: '건너뜀', fill: 'zone', ink: 'faint' },
};

type StageState = BootStatus | 'checking';
type Outcome = 'waiting' | 'ready' | 'stopped';
type ConsoleLine = { output: string; result?: 'OK' | 'FAIL'; context?: boolean };

function consoleLines(step: number, outcome: Outcome): ConsoleLine[] {
  const lines = gates.slice(0, step).map<ConsoleLine>(({ output }) => ({ output, result: 'OK' }));
  if (outcome === 'stopped') {
    lines[1].result = 'FAIL';
    lines.push(
      { output: '>>> ' + bootCopy.mismatch },
      { output: '(3~5단계 Skipped)', context: true },
      { output: 'System Boot Failed. Process Terminated.' },
    );
  }
  if (outcome === 'ready') lines.push({ output: 'All Boot Checks Passed!' }, { output: bootCopy.ready });
  return lines;
}

function environment(path: KeyPath) {
  return [
    ['AGENT_HOME', '/opt/agent-app'],
    ['AGENT_PORT', '15034'],
    ['AGENT_UPLOAD_DIR', '…/upload_files'],
    ['AGENT_KEY_PATH', path === 'file' ? '…/api_keys/t_secret.key' : '/opt/agent-app/api_keys'],
    ['AGENT_LOG_DIR', '/var/log/agent-app'],
  ];
}

type DiagramProps = {
  path: KeyPath;
  statuses: StageState[];
  outcome: Outcome;
  lines: ConsoleLine[];
};

function BootDiagram({ path, statuses, outcome, lines }: DiagramProps) {
  const keyNote = outcome === 'stopped' ? '✕ 파일 경로 — 2단계에서 멈춤 (회귀 기록)'
    : path === 'file' ? '파일 경로 — 과제 설명' : '✓ 디렉터리 경로 — 실제 Agent 요구';
  return <>
    <ol className="b41v-gates" aria-label={description}>
      {gates.map((gate, index) => <li key={gate.title} className="b41v-gate" data-state={statuses[index]} data-boot-stage={index + 1} data-status={statuses[index]}>
        <span className="gate-no">[{index + 1}/5]</span>
        <span className="story-role-key">{gate.title}</span>
        <span className="story-role-sub">{gate.prompt}</span>
        <span className="story-role-sub gate-prep">{gate.note}</span>
        <span className="gate-state story-role-result">{looks[statuses[index]].label}</span>
      </li>)}
    </ol>
    <div className="b41v-ready" data-outcome={outcome} data-boot-outcome={outcome}>
      {outcome === 'ready' ? <>
        <span className="story-role-result">→ {bootCopy.ready}</span>
        <span className="story-role-code-key">{bootCopy.listen}</span>
        <span className="story-role-evidence">실측 S5-A·S5-B</span>
      </> : outcome === 'stopped' ? <>
        <span className="story-role-result">✕ 실행 중단</span>
        <span className="story-role-key">READY·LISTEN에 도달 못 함</span>
        <span className="story-role-evidence">회귀 기록(시도 1)</span>
      </> : <>
        <span className="story-role-result">대기</span>
        <span className="story-role-sub">5단계 통과 후</span>
      </>}
    </div>
    <div className="b41v-panels">
      <section className="b41v-panel">
        <h3>Agent 실행 화면 — {path === 'file' ? '회귀 기록(시도 1)' : '실측 S5-A'}</h3>
        <div className="b41v-console story-output" data-boot-console>
          {lines.length ? lines.map(line => <div className="line" key={line.output}>
            <span className={line.context ? 'ctx' : line.output.startsWith('>>>') ? 'fail' : undefined}>{line.output}</span>
            {line.result && <span className={line.result === 'OK' ? 'ok' : 'fail'}>[{line.result}]</span>}
          </div>) : <div className="ctx">대기</div>}
        </div>
      </section>
      <section className="b41v-panel">
        <h3>환경변수 5개 — 설정 S4</h3>
        <dl className="b41v-env">{environment(path).map(([key, value]) => <Fragment key={key}>
          <dt className={key === 'AGENT_KEY_PATH' ? 'sel story-token' : 'story-token'}>{key}</dt>
          <dd className="story-token">{value}</dd>
        </Fragment>)}</dl>
        <p className="story-role-sub">{keyNote}</p>
      </section>
    </div>
  </>;
}

function MobileDiagram({ path, statuses, outcome, lines }: DiagramProps) {
  const id = useId();
  const ready = outcome === 'ready';
  const stopped = outcome === 'stopped';
  const resultStyle = ready ? looks.pass : stopped ? looks.fail : looks.waiting;
  return <div className="b41v-narrow">
    <p className="b41v-boot-owner"><b>제공 Agent에 구현된 시작 점검</b> · 교육생은 검사 대상을 앞 단계에서 준비</p>
    <svg className="b41v-svg b41v-mobile-diagram" viewBox="0 0 328 541" role="img" aria-label={description} fontSize="14">
      <ArrowMarkers id={id} size={8}/>
      {gates.map(({ title, prompt, note }, index) => {
        const y = 6 + index * 85;
        const status = statuses[index];
        const look = looks[status];
        return <g key={title} data-boot-stage={index + 1} data-status={status}
          className={status === 'waiting' || status === 'skipped' ? 'quiet' : undefined}>
          <rect x="6" y={y} width="316" height="66" rx="9" className={status === 'checking' || status === 'fail' ? 'node n-sel' : 'node'}/>
          <text x="17" y={y + 25} className="mono faint">[{index + 1}/5]</text>
          <text x="64" y={y + 25} fontSize="16" fontWeight="800">{title}</text>
          <text x="17" y={y + 51} className="muted">{prompt} · {note}</text>
          <rect x="225" y={y + 17} width="86" height="30" rx="6" className={look.fill}/>
          <text x="268" y={y + 37} textAnchor="middle" className={look.ink}>{look.label}</text>
          <Arrow id={id} path={`M30,${y + 66} V${y + 82}`} selected={status === 'pass'}
            blocked={status === 'fail' || status === 'skipped'}/>
        </g>;
      })}
      <g data-boot-outcome={outcome}>
        <rect x="6" y="431" width="316" height="104" rx="9" className={resultStyle.fill}/>
        <text x="17" y="457" fontSize="17" fontWeight="800" className={resultStyle.ink}>
          {ready ? bootCopy.ready : stopped ? bootCopy.stopped : '결과 대기'}
        </text>
        <text x="17" y="483" className={ready ? 'mono res-ok-t' : resultStyle.ink}>
          {ready ? bootCopy.listen : stopped ? 'READY·LISTEN에 도달 못 함' : '5단계 통과 후'}
        </text>
        {(ready || stopped) && <text x="17" y="512" className="muted">{ready ? bootCopy.evidence : '회귀 기록(시도 1)'}</text>}
      </g>
    </svg>
    <div className="b41v-boot-details" data-boot-console>
      <h2>Agent 실행 화면 — {path === 'file' ? '회귀 기록(시도 1)' : '실측 S5-A'}</h2>
      {lines.length === 0 ? <p>대기</p> : <ul>{lines.map(({ output, result, context }) => <li key={output}>
        {context ? output : <code>{output}</code>}
        {result && <strong className={result === 'FAIL' ? 'b41v-text-no' : 'b41v-text-ok'}> [{result}]</strong>}
      </li>)}</ul>}
    </div>
    <div className="b41v-boot-details">
      <h2>환경변수 5개 — 설정 S4</h2>
      <dl>{environment(path).map(([name, value]) => <div key={name}>
        <dt><code>{name}</code></dt><dd><code>{value}</code></dd>
      </div>)}</dl>
      <p>{stopped ? '✕ 파일 경로 — 2단계에서 멈춤 (회귀 기록)' : path === 'file' ? '파일 경로 — 과제 설명' : '✓ 디렉터리 경로 — 실제 Agent 요구'}</p>
    </div>
  </div>;
}

export default function Scene07() {
  const [path, setPath] = useState<KeyPath>('directory');
  const { state, dispatch, reduced, lastStep } = usePlayback(bootLastStep(path), true);
  const atEnd = state.step === lastStep;
  const playing = state.phase === 'playing';
  const outcome = !atEnd ? 'waiting' : path === 'file' ? 'stopped' : 'ready';
  const statuses = gates.map<StageState>((_, index) =>
    path === 'directory' && playing && index === state.step ? 'checking' : bootStatus(path, state.step, index + 1));
  const lines = consoleLines(state.step, outcome);

  function choose(next: KeyPath) {
    if (next === path) return;
    setPath(next);
    dispatch({ type: 'reset' });
  }

  return <>
    <CurrentSource>{path === 'file' ? '회귀 기록(시도 1) · 환경변수 설정 S4' : '폴더 실측 S5-A·S5-B · 환경변수 설정 S4'}</CurrentSource>
    <div className="b41v-controls">
      <div className="b41v-control-set b41v-key-choice">
        <span className="b41v-control-label">키 경로 <code>AGENT_KEY_PATH</code></span>
        <div className="b41v-seg" role="group" aria-label="키 경로 조건">
          <button type="button" aria-pressed={path === 'directory'} onClick={() => choose('directory')}>디렉터리 — Agent가 요구</button>
          <button type="button" aria-pressed={path === 'file'} onClick={() => choose('file')}>파일 — 과제 설명</button>
        </div>
      </div>
      <div className="b41v-actions" role="group" aria-label={ui.playback}>
        <button type="button" className="b41v-action" disabled={reduced}
          onClick={() => dispatch({ type: playing ? 'pause' : atEnd ? 'replay' : 'play' })}>
          {playing ? 'Ⅱ 일시정지' : state.phase === 'paused' ? '▶ 재개' : '▶ 재생'}
        </button>
        <button type="button" className="b41v-action b41v-action-secondary" disabled={atEnd}
          onClick={() => dispatch({ type: 'step' })}>{ui.step}</button>
        <button type="button" className="b41v-action b41v-action-secondary"
          onClick={() => dispatch({ type: 'reset' })}>{ui.reset}</button>
      </div>
      <p className="b41v-control-label">{bootCopy.manual}{reduced && ' · ' + ui.reduced}</p>
    </div>
    <div className="b41v-drawing" data-boot-step={state.step}>
      <div className="b41v-wide" data-story-diagram>
        <div className="b41v-caption">
          <span className="story-role-sub"><b>제공 Agent에 구현된 시작 점검(Boot Sequence)</b> · 교육생은 검사 대상을 앞 단계에서 준비</span>
        </div>
        <BootDiagram path={path} statuses={statuses} outcome={outcome} lines={lines}/>
      </div>
      <MobileDiagram path={path} statuses={statuses} outcome={outcome} lines={lines}/>
      <p className="b41v-sr-only" role="status">
        {outcome === 'ready' ? bootCopy.ready + ' · ' + bootCopy.listen
          : outcome === 'stopped' ? '2단계 FAIL. 3~5단계 건너뜀. READY·LISTEN에 도달 못 함. ' + bootCopy.mismatch
            : state.step ? gates[state.step - 1].title + ' · OK' : '대기'}
      </p>
    </div>
    <div className="b41v-lifetime">
      <b>Agent 실행 수명</b>
      <span className="b41v-life-start">시작 점검 1회</span><span aria-hidden="true">→</span>
      <span className="b41v-life-bar" data-active={outcome === 'ready'}>{outcome === 'ready' ? '서비스 계속 실행 · TCP 15034 연결 대기 → 종료할 때까지' : '시작 점검 통과 후에만 계속 실행'}</span>
    </div>
    <AfterReady ready={outcome === 'ready'}/>
  </>;
}
