import { useId } from 'react';
import { usePlayback } from '../b41Pilot/usePlayback';
import { b42Evidence } from './evidenceData';
import { ResponsiveSvg } from './figures';
import { PlaybackControls } from './playback';
import { Tag } from './screenCopy';
import { deadlockSteps, deadlockView, type LockEdge, type LockNode } from './sim3';

const lockLabels = {
  A: ['자원 A', 'Shared_Memory_A'],
  T1: ['Thread-1'],
  B: ['자원 B', 'Socket_Pool_B'],
  T2: ['Thread-2'],
} as const;

const steps = [
  'T1 · A 획득',
  'T2 · B 획득',
  'T1 · B 요청 · BLOCKED',
  'T2 · A 요청 · BLOCKED',
];

function LockDiagram({ edges, cycle = false, compact = false, label }: {
  edges: readonly LockEdge[];
  cycle?: boolean;
  compact?: boolean;
  label: string;
}) {
  const id = useId();
  const height = compact ? 176 : 300;
  return <ResponsiveSvg label={label} height={height}>{width => {
    const boxWidth = compact ? 56 : Math.min(210, (width - 90) / 2);
    const boxHeight = compact ? 42 : 66;
    const left = boxWidth / 2 + (compact ? 4 : 12);
    const right = width - left;
    const top = boxHeight / 2 + 6;
    const bottom = height - top;
    const positions = { A: [left, top], T1: [right, top], B: [right, bottom], T2: [left, bottom] } as const;
    return <g className={cycle ? 'b42-lock-cycle' : undefined}>
      <defs>
        {(['held', 'waiting'] as const).map(kind => <marker key={kind} id={id + kind}
          markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto" markerUnits="userSpaceOnUse">
          <path className={`b42-lock-head b42-lock-${kind}`} d="M 0 0 L 12 6 L 0 12 Z" />
        </marker>)}
      </defs>
      {edges.map(({ from, to, kind }) => {
        const [fromX, fromY] = positions[from];
        const [toX, toY] = positions[to];
        const horizontal = fromY === toY;
        const xDirection = Math.sign(toX - fromX);
        const yDirection = Math.sign(toY - fromY);
        const textX = horizontal ? (fromX + toX) / 2 : fromX + (fromX < width / 2 ? 10 : -10);
        const textY = horizontal ? fromY - 12 : (fromY + toY) / 2 + 6;
        return <g className={`b42-lock-${kind}`} key={from + to}>
          <line x1={fromX + xDirection * boxWidth / 2} y1={fromY + yDirection * boxHeight / 2}
            x2={toX - xDirection * (boxWidth / 2 + 3)} y2={toY - yDirection * (boxHeight / 2 + 3)}
            markerEnd={`url(#${id}${kind})`} />
          <text x={textX} y={textY} textAnchor={horizontal ? 'middle' : fromX < width / 2 ? 'start' : 'end'}>
            {kind === 'held' ? '점유' : compact ? '대기' : '대기 · BLOCKED'}
          </text>
        </g>;
      })}
      {(Object.keys(lockLabels) as LockNode[]).map(node => {
        const [x, y] = positions[node];
        const [name, resource] = lockLabels[node];
        return <g key={node} textAnchor="middle">
          <rect className={`b42-node ${resource ? 'b42-resource-node' : ''}`}
            x={x - boxWidth / 2} y={y - boxHeight / 2} width={boxWidth} height={boxHeight} rx={7} />
          <text className="b42-node-label" x={x} y={y + (resource && !compact ? -6 : 6)}>{compact ? node : name}</text>
          {resource && !compact && <text className="b42-svg-note mono" x={x} y={y + 18}>{resource}</text>}
        </g>;
      })}
      {cycle && <text className="b42-cycle-label" x={width / 2} y={height / 2 + 8} textAnchor="middle">↻ 순환 대기</text>}
    </g>;
  }}</ResponsiveSvg>;
}

const sameOrderWaiting: LockEdge[] = [
  { from: 'A', to: 'T1', kind: 'held' },
  { from: 'B', to: 'T1', kind: 'held' },
  { from: 'T2', to: 'A', kind: 'waiting' },
];
const sameOrderAfter: LockEdge[] = [{ from: 'A', to: 'T2', kind: 'held' }];

export function DeadlockScene() {
  const playback = usePlayback(deadlockSteps.length);
  const step = playback.state.step;
  const { cycle, edges, log, conditions } = deadlockView(step);
  const timeLimit = Math.round(b42Evidence.deadlock.endS);

  return <>
    <div className="b42v-controls">
      <PlaybackControls playback={playback} />
    </div>
    <figure className="b42-figure">
      <div className="b42-deadlock">
        <div className="b42-lock-run b42v-measured">
          <div className="b42v-zone-head">
            <h2>실제 로그 재생 — <code>512 / 30 / true</code></h2>
            <Tag>실측 로그</Tag>
          </div>
          <p className="b42-legend">실선 = 점유 · 점선 = 대기(BLOCKED) · 로그 한 줄 = 화살표 하나 <Tag>해석</Tag> 화살표가 이루는 원</p>
          <LockDiagram edges={edges} cycle={cycle}
            label={`실제 로그 단계 ${step}. ${cycle ? '네 화살표가 순환 대기를 이룹니다.' : '점유는 자원에서 스레드로, 대기는 스레드에서 자원으로 향합니다.'}`} />
          <div className="b42-lock-status" aria-live="polite">
            <p><b>{step}/{deadlockSteps.length}</b> · {log ? <>{steps[step - 1]} · <time>{log.clock}</time></> : '두 스레드 시작 · 점유한 자원 없음'}</p>
            {cycle && <p>↻ 원이 닫힘 · 둘 다 진행 못 함 · 이후 로그 없음({timeLimit}초 시간 제한까지)</p>}
          </div>
        </div>
        <div className="b42-lock-model b42v-model">
          <div className="b42v-zone-head">
            <h2>같은 순서(A → B)로 잡으면</h2>
            <Tag>개념도 · 제공 앱에서 시험하지 않음</Tag>
          </div>
          <div className="b42-lock-model-grid">
            <div>
              <h3>① T1이 먼저 획득</h3>
              <LockDiagram compact edges={sameOrderWaiting} label="T1이 A를 먼저, B를 다음에 획득하고 T2가 A를 기다립니다." />
              <p>T1은 A를 먼저, B를 다음에 획득해 둘 다 점유합니다. T2는 A를 기다립니다.</p>
            </div>
            <div>
              <h3>② T1 해제 후 T2 획득</h3>
              <LockDiagram compact edges={sameOrderAfter} label="T1이 두 자원을 해제한 뒤 T2가 A를 점유합니다." />
              <p>T1이 A와 B를 해제한 뒤 T2가 A를 획득합니다.</p>
            </div>
          </div>
          <p className="b42-model-result">기다림은 생겨도 원은 생기지 않음</p>
        </div>
      </div>
      <div className="b42v-measured b42v-lock-logbox">
        <ol className="b42v-lock-log" aria-label="재생한 로그 줄">
          {step === 0 && <li className="b42v-after"><span>—</span><span>재생하면 로그 줄이 하나씩 나타납니다.</span></li>}
          {deadlockSteps.slice(0, step).map((line, index) => <li key={line.line}
            aria-current={index === step - 1 ? 'step' : undefined}>
            <span className="b42v-when">{line.clock} · +{line.t.toFixed(3)}초</span>
            <span>{line.text.split(/(BLOCKED)/).map((part, i) => part === 'BLOCKED' ? <b key={i} className="b42v-blocked">{part}</b> : part)}</span>
          </li>)}
          {cycle && <li className="b42v-after"><span /><span>— 이후 로그 없음 ({timeLimit}초 시간 제한까지) —</span></li>}
        </ol>
        <p className="b42-source">{b42Evidence.deadlock.run} · deadlock.txt {deadlockSteps[0].line}–{deadlockSteps.at(-1)!.line}행 · +초 = 실행 시작부터</p>
      </div>
      {conditions.length > 0 && <div className="b42-conditions b42v-model">
        <p><Tag>개념</Tag> 교착상태의 네 조건 {conditions.map(condition => <span key={condition}>✓ {condition}</span>)}</p>
        <p className="b42-graph-note">앱의 실제 락 구현은 미확인</p>
      </div>}
    </figure>
  </>;
}
