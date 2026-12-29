import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { compareRows, conditions, methodCopy, theoryCopy, evidenceCombination, type MethodId } from './preventionCopy';
import { cellCount, cellWords, countCells, finishedAt, isCycle, methodIds, simulations, verdict } from './preventionState';
import { stepCopy } from './stepCopy';
import './steps/steps.css';
import './prevention.css';

type Anchor = 'start' | 'middle' | 'end';
type EdgeKind = 'hold' | 'wait' | 'use';

function Label({ x, y, children, tone = 'sub', anchor = 'middle' }: { x: number; y: number; children: ReactNode; tone?: string; anchor?: Anchor }) {
  return <text x={x} y={y} textAnchor={anchor} className={tone.split(' ').map(name => 'b42d-t-' + name).join(' ')}>{children}</text>;
}
function Box({ x, y, width, height, tone = '' }: { x: number; y: number; width: number; height: number; tone?: string }) {
  return <rect x={x} y={y} width={width} height={height} rx={9} className={'b42d-node' + (tone && ' b42d-' + tone)}/>;
}
function Edge({ id, d, kind, strong, both, fresh }: { id: string; d: string; kind: EdgeKind; strong?: boolean; both?: boolean; fresh?: boolean }) {
  const marker = `url(#${id}-${kind})`;
  return <path d={d} data-edge={kind} className={`b42d-edge b42d-edge-${kind}${strong ? ' b42d-strong' : ''}${fresh ? ' b42d-fresh' : ''}`}
    markerEnd={marker} markerStart={both ? marker : undefined}/>;
}
function Figure({ width, height, label, children }: { width: number; height: number; label: string; children: (id: string) => ReactNode }) {
  const id = 'b42d' + useId().replace(/[^\w]/g, '');
  const frame = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  // 좁은 화면에서 그림이 넘칠 때만 키보드로 스크롤하는 영역이 된다.
  useEffect(() => {
    const element = frame.current!;
    const observer = new ResizeObserver(() => setScrolls(element.scrollWidth > element.clientWidth + 1));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div ref={frame} className="b42d-figure" {...(scrolls ? { tabIndex: 0, role: 'region', 'aria-label': label + ' (가로로 스크롤)' } : {})}><svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={label}
    style={{ minWidth: Math.ceil(width * 15 / 17) }}>
    <defs>{(['hold', 'wait', 'use'] as const).map(kind => <marker key={kind} id={`${id}-${kind}`} viewBox="0 0 10 10" refX={9} refY={5}
      markerWidth={11} markerHeight={11} markerUnits="userSpaceOnUse" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 Z" className={'b42d-arrow-' + kind}/></marker>)}</defs>
    {children(id)}
  </svg></div>;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  return reduced;
}

/** 단계와 방법은 주소에 둔다. 새로고침해도 같은 상태로 열리고 방문 기록은 늘리지 않는다. */
function useSteps(last: number, initial: number, interval: number) {
  const [params, setParams] = useSearchParams();
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const raw = Number(params.get('step') ?? initial);
  const step = Math.max(1, Math.min(last, Number.isFinite(raw) ? Math.round(raw) : initial));
  function update(changes: Record<string, string>) {
    setParams(old => {
      const next = new URLSearchParams(old);
      for (const [key, value] of Object.entries(changes)) next.set(key, value);
      return next;
    }, { replace: true, preventScrollReset: true });
  }
  function go(to: number, keepPlaying = false) {
    if (!keepPlaying) setPlaying(false);
    if (to !== step) update({ step: String(to) });
  }
  useEffect(() => { if (reduced) setPlaying(false); }, [reduced]);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      go(step + 1, true);
      if (step + 1 >= last) setPlaying(false);
    }, interval);
    return () => clearTimeout(timer);
  // The timer restarts when the displayed step changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, step, last, interval]);
  function toggle() {
    if (playing) { setPlaying(false); return; }
    if (step === last) go(1, true);
    setPlaying(true);
  }
  return { params, step, last, playing, reduced, go, toggle, update, stop: () => setPlaying(false) };
}

function Controls({ steps, unit }: { steps: ReturnType<typeof useSteps>; unit: '단계' | '칸' }) {
  const { step, last, playing, reduced, go, toggle } = steps;
  return <div className="b42s-controls">
    <button type="button" disabled={step === 1} onClick={() => go(1)}>처음부터</button>
    <button type="button" disabled={step === 1} onClick={() => go(step - 1)}>이전 {unit}</button>
    <button type="button" className="b42d-play" disabled={reduced} onClick={toggle}>{playing ? '일시정지' : '재생'}</button>
    <button type="button" disabled={step === last} onClick={() => go(step + 1)}>다음 {unit}</button>
    <span className="b42s-position">{step} / {last}</span>
    {Array.from({ length: last }, (_, index) => <button type="button" key={index} className={'b42s-dot' + (index + 1 < step ? ' b42s-past' : '')}
      aria-label={`${index + 1}${unit}`} aria-current={index + 1 === step ? 'step' : undefined} onClick={() => go(index + 1)}></button>)}
    {reduced && <span role="status">동작 줄이기 설정으로 재생이 꺼져 있다.</span>}
  </div>;
}

function DiningText({ step }: { step: number }) {
  const { steps, mark } = theoryCopy.dining;
  return <div className="b42s-copy-stack" aria-live="polite">{steps.map((entry, index) =>
    <div key={entry.title} className="b42s-copy" aria-hidden={index + 1 !== step}>
      <div className="b42s-heading"><h2>{entry.title}</h2><span className="b42s-mark b42s-concept-mark">{mark}</span></div>
      <p>{entry.description}</p>
    </div>)}</div>;
}

function Legend() {
  return <p className="b42d-legend"><span><i aria-hidden="true"/>확보 · 자원 → 작업</span><span><i aria-hidden="true" className="b42d-legend-wait"/>대기 · 작업 → 자원</span></p>;
}

/* 9 · 멀티스레드와 멀티프로세스 */
function Crossing({ id, top, bottom, left, right }: { id: string; top: number; bottom: number; left: number; right: number }) {
  const from = top + 6, to = bottom - 6, middle = (top + bottom) / 2 + 6;
  return <>
    <Edge id={id} kind="hold" strong fresh d={`M${left - 20} ${to} V${from}`}/><Edge id={id} kind="hold" strong fresh d={`M${right + 20} ${to} V${from}`}/>
    <Edge id={id} kind="wait" strong fresh d={`M${left + 40} ${from} L${right - 50} ${to}`}/><Edge id={id} kind="wait" strong fresh d={`M${right - 40} ${from} L${left + 50} ${to}`}/>
    <Label x={left - 32} y={middle} tone="sub hold" anchor="end">확보</Label><Label x={right + 32} y={middle} tone="sub hold" anchor="start">확보</Label>
    <Label x={592} y={26} tone="result" anchor="end">순환 대기 → 교착상태</Label>
  </>;
}
const pair = [[1, 150], [2, 450]] as const;

function ThreadFigure({ step }: { step: number }) {
  const race = step === 2, ring = step === 3;
  return <Figure width={600} height={500} label={'멀티스레드 · ' + (step === 3 ? theoryCopy.process.title : stepCopy['9'][step - 1].title)}>{id => <>
    <Label x={8} y={24} tone="key" anchor="start">멀티스레드</Label>
    <Box x={4} y={40} width={592} height={344} tone="frame"/><Label x={20} y={66} anchor="start">프로세스 하나 · 주소 공간 하나</Label>
    {pair.map(([n, x]) => <g key={n}><Box x={x - 110} y={82} width={220} height={74} tone={ring ? 'wait' : ''}/>
      <Label x={x} y={112} tone="key">스레드 {n}</Label>
      <Label x={x} y={140} tone={ring ? 'sub wait' : 'sub'}>{ring ? (n === 1 ? 'A 확보 · B 대기' : 'B 확보 · A 대기') : '스택은 따로'}</Label></g>)}
    <Box x={24} y={250} width={552} height={118} tone={race ? 'focus' : ''}/>
    {ring ? <>
      {pair.map(([n, x]) => <g key={n}><Box x={x - 110} y={266} width={220} height={72} tone="hold"/>
        <Label x={x} y={296} tone="key">Lock {n === 1 ? 'A' : 'B'}</Label><Label x={x} y={323} tone="sub hold">스레드 {n} 확보</Label></g>)}
      <Label x={300} y={360}>함께 쓰는 메모리</Label><Crossing id={id} top={156} bottom={266} left={150} right={450}/>
    </> : <>
      <Label x={300} y={284} tone="key">함께 쓰는 메모리</Label><Label x={300} y={312}>코드 · 데이터 · Heap</Label>
      <Label x={300} y={346} tone={race ? 'sub real' : 'sub'}>{race ? '같은 값을 동시에 바꾸면 경쟁 → Lock' : '두 스레드가 같은 주소로 접근한다'}</Label>
      {pair.map(([n, x]) => <Edge key={n} id={id} kind="use" both d={`M${x} 162 V244`}/>)}
      <Label x={300} y={208}>{race ? '복사 없이 바로 사용' : '읽기 · 쓰기'}</Label>
    </>}
    <Box x={4} y={402} width={592} height={78} tone="frame"/><Label x={300} y={436}>DB · 파일 · IPC</Label><Label x={300} y={462}>스레드도 필요하면 사용한다</Label>
  </>}</Figure>;
}

function ProcessFigure({ step }: { step: number }) {
  const race = step === 2, ring = step === 3;
  return <Figure width={600} height={500} label={'멀티프로세스 · ' + (step === 3 ? theoryCopy.process.title : stepCopy['9'][step - 1].title)}>{id => <>
    <Label x={8} y={24} tone="key" anchor="start">멀티프로세스</Label>
    {pair.map(([n, x]) => <g key={n}><Box x={x - 146} y={40} width={292} height={196} tone={ring ? 'wait' : ''}/>
      <Label x={x} y={72} tone="key">프로세스 {n}</Label>
      <Label x={x} y={100} tone={ring ? 'sub wait' : 'sub'}>{ring ? (n === 1 ? 'DB 행 확보 · 파일 대기' : '파일 확보 · DB 행 대기') : '기본은 주소 공간이 따로'}</Label>
      <Box x={x - 126} y={118} width={252} height={100} tone="frame"/><Label x={x} y={152} tone="key">자기 메모리</Label>
      <Label x={x} y={180}>코드 · 데이터 · Heap</Label>{!ring && <Label x={x} y={205}>{race ? '상대가 직접 바꾸지 못한다' : '요청하면 일부를 공유한다'}</Label>}</g>)}
    <Box x={4} y={334} width={592} height={146} tone="frame"/>
    <Label x={300} y={468}>프로세스 밖에서 함께 쓰는 자원</Label>
    {([['DB 행', 112, 1], ['IPC', 300, 0], ['파일', 488, 2]] as const).map(([name, x, owner]) => <g key={name}>
      <Box x={x - 92} y={350} width={184} height={90} tone={ring && owner ? 'hold' : race && owner ? 'focus' : ''}/><Label x={x} y={388} tone="key">{name}</Label>
      <Label x={x} y={418} tone={ring && owner ? 'sub hold' : race && owner ? 'sub real' : 'sub'}>{!owner ? '데이터 전달' : ring ? `프로세스 ${owner} 확보` : race ? '동시에 바꾸면 경쟁' : '함께 사용'}</Label></g>)}
    {ring ? <Crossing id={id} top={236} bottom={350} left={112} right={488}/> : <>
      {pair.map(([n, x]) => <Edge key={n} id={id} kind="use" both d={`M${x} 242 V328`}/>)}
      <Label x={300} y={291}>{race ? '둘 다 같은 자원에 접근' : '읽기 · 쓰기 · 전달'}</Label></>}
  </>}</Figure>;
}

export function SharingScene({ step }: { step: 1 | 2 | 3 }) {
  const highlighted = step === 1 ? [0] : [1, 2];
  return <>
    <div className="b42d-pair" data-step-figure><ThreadFigure step={step}/><ProcessFigure step={step}/></div>
    {step === 3 ? <Legend/> :
      <div className="b42d-scroll"><table className="b42d-table"><thead><tr>{['비교', '멀티스레드', '멀티프로세스'].map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{compareRows.map(([name, thread, process], index) => <tr key={name} className={highlighted.includes(index) ? 'b42d-now' : undefined}>
          <th scope="row">{name}</th><td>{thread}</td><td>{process}</td></tr>)}</tbody></table></div>}
  </>;
}

export function ProcessDeadlockScene() {
  const { title, mark, description, caution } = theoryCopy.process;
  return <section className="b42s-scene b42d-process">
    <div className="b42s-heading"><h2>{title}</h2><span className="b42s-mark b42s-concept-mark">{mark}</span></div>
    <p>{description}</p>
    <SharingScene step={3}/>
    <p className="b42s-caution b42d-caution"><b>주의</b> {caution}</p>
  </section>;
}

export function EvidenceCombination() {
  const { rows, connection, inference, limit } = evidenceCombination;
  return <figure data-step-figure className="b42d-evidence-combination" aria-label="관측 결과를 결합한 교착상태 추론">
    <div className="b42d-evidence-grid">{rows.map(([observation, possibility]) => <div key={observation}>
      <strong>{observation}</strong><span>이것만 본다면</span><p>{possibility}</p>
    </div>)}</div>
    <div className="b42d-evidence-arrow" aria-hidden="true">↓</div>
    <div className="b42d-evidence-result"><p>{connection}</p><strong>{inference}</strong><p>{limit}</p></div>
  </figure>;
}

/* 10 · 식사하는 철학자들 문제 */
const seats = [1, 2, 3, 4, 5];
const heldForks = [0, 1, 5, 5, 5], waitingSeats = [0, 0, 1, 4, 5];
const tableCentre: Record<number, readonly [string, string, string]> = {
  1: ['포크 5개', '한 사람에게 2개 필요', 'key'], 2: ['포크 1', '철학자 1만 사용', 'key hold'],
  3: ['든 채로 기다림', '', 'key real'], 4: ['빼앗을 수 없다', '내려놓아야 쓸 수 있다', 'key real'], 5: ['교착상태', '', 'result'],
};
const at = (degree: number, radius: number) => [380 + radius * Math.cos(degree * Math.PI / 180), 286 + radius * Math.sin(degree * Math.PI / 180)] as const;
const seatAngle = (seat: number) => -90 + 72 * (seat - 1);
const line = (x1: number, y1: number, x2: number, y2: number) => `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`;

function DiningFigure({ step }: { step: number }) {
  const held = heldForks[step - 1], waiting = waitingSeats[step - 1];
  // 시계 방향 번호. 식탁을 보고 앉으면 왼쪽은 시계 방향 옆자리이다. 포크 n은 철학자 n과 n+1 사이에 있다.
  const fork = (n: number) => n <= held ? at(seatAngle(n) + 27, 132) : at(seatAngle(n) + 36, 112);
  const [big, small, tone] = tableCentre[step];
  return <Figure width={760} height={540} label={'철학자 다섯 명의 식탁 · ' + theoryCopy.dining.steps[step - 1].title}>{id => <>
    <circle cx={380} cy={286} r={148} className="b42d-node b42d-frame"/>
    {seats.map(seat => {
      const [x, y] = at(seatAngle(seat), 204), has = seat <= held, waits = seat <= waiting;
      const [hx, hy] = fork(seat), length = Math.hypot(x - hx, y - hy), u = (x - hx) / length, v = (y - hy) / length;
      const [wx, wy] = fork(seat === 1 ? 5 : seat - 1), [sx, sy] = at(seatAngle(seat) - 17, 158);
      const reach = Math.hypot(wx - sx, wy - sy), k = (reach - 25) / reach;
      return <g key={seat}>
        {has && <Edge id={id} kind="hold" strong={step === 5} fresh={step === (seat === 1 ? 2 : 3)} d={line(hx + u * 24, hy + v * 24, x - u * 57, y - v * 57)}/>}
        {waits && <Edge id={id} kind="wait" strong={step === 5} fresh={step === 5 ? seat === 5 : step === 4 ? seat > 1 : true} d={line(sx, sy, sx + (wx - sx) * k, sy + (wy - sy) * k)}/>}
        <circle cx={x} cy={y} r={54} className={'b42d-node' + (waits ? ' b42d-wait' : has ? ' b42d-hold' : '')}/>
        <Label x={x} y={y - 2} tone="key">철학자 {seat}</Label>
        <Label x={x} y={y + 23} tone={waits ? 'sub wait' : has ? 'sub hold' : 'sub'}>{waits ? '기다림' : has ? '왼쪽 포크' : '생각 중'}</Label>
      </g>;
    })}
    {seats.map(n => {
      const [x, y] = fork(n), has = n <= held;
      return <g key={n} data-fork={n}><circle cx={x} cy={y} r={23} className={'b42d-node' + (has ? ' b42d-hold' : '')}/>
        <path d={`M${x - 12} ${y - 14} v9 a4 4 0 0 0 8 0 v-9 M${x - 8} ${y - 14} V${y + 15}`} className={'b42d-fork' + (has ? ' b42d-fork-held' : '')}/>
        <Label x={x + 7} y={y + 7} tone={has ? 'key hold' : 'key'}>{n}</Label></g>;
    })}
    <Label x={380} y={small ? 282 : 294} tone={tone}>{big}</Label>{small && <Label x={380} y={308}>{small}</Label>}
  </>}</Figure>;
}

export function DiningScene() {
  const steps = useSteps(5, 1, 3500);
  const { step } = steps;
  return <section className="b42s-scene">
    <Controls steps={steps} unit="단계"/><DiningText step={step}/>
    <div className="b42s-stage b42d-stage"><DiningFigure step={step}/>
      <section className="b42d-side"><h2>교착상태의 네 조건</h2>
        <ul className="b42d-conditions">{conditions.map(([name, here, origin], index) =>
          <li key={name} className={index + 2 === step ? 'b42d-now' : index + 2 < step ? 'b42d-seen' : undefined} aria-current={index + 2 === step ? 'true' : undefined}>
            <b>{name}</b><span>{here}</span><small>{origin}</small></li>)}</ul></section></div>
    {step > 1 && <Legend/>}<p className="b42s-caution b42d-caution"><b>주의</b> {theoryCopy.dining.caution}</p>
  </section>;
}

/* 12 · 교착상태의 예방 */
type Point = readonly [number, number];
const curves: Record<string, readonly [Point, Point, Point, Point, Point]> = {
  '1A': [[261, 86], [190, 86], [118, 104], [118, 148], [150, 76]], '1B': [[261, 354], [190, 354], [118, 336], [118, 292], [150, 376]],
  '2B': [[499, 354], [570, 354], [642, 336], [642, 292], [610, 376]], '2A': [[499, 86], [570, 86], [642, 104], [642, 148], [610, 76]],
};

function RelationFigure({ method, step }: { method: MethodId; step: number }) {
  const simulation = simulations[method], cycle = isCycle(simulation, step), [big, small] = verdict(method, step);
  const now = [simulation.one[step - 1], simulation.two[step - 1]];
  return <Figure width={760} height={440} label={`${methodCopy[method].name} ${step}칸의 관계도${big && ' · ' + big}`}>{id => <>
    <Box x={4} y={4} width={752} height={432} tone="frame"/><Label x={20} y={30} anchor="start">{step}칸</Label>
    {([['A', 86], ['B', 354]] as const).flatMap(([name, y]) =>
      (simulation.split ? [[name + '₁', 303, 138], [name + '₂', 457, 138]] as const : [[name, 380, 230]] as const).map(([resource, x, width]) => {
        const owner = now.findIndex(cell => cell.held.includes(resource)) + 1;
        return <g key={resource}><Box x={x - width / 2} y={y - 42} width={width} height={84} tone={owner ? 'hold' : ''}/>
          <Label x={x} y={y - 4} tone="key">자원 {resource}</Label><Label x={x} y={y + 24} tone={owner ? 'sub hold' : 'sub'}>{owner ? `작업 ${owner} 확보` : '비어 있음'}</Label></g>;
      }))}
    {now.map((cell, index) => {
      const x = index ? 642 : 118, [first, second] = cellWords(cell);
      return <g key={index}>
        {(['A', 'B'] as const).map(name => {
          const holds = cell.held.some(resource => resource[0] === name), waits = cell.waits.includes(name);
          if (!holds && !waits) return null;
          const [start, c1, c2, end, label] = curves[`${index + 1}${name}`];
          const edgeOfResource: Point = simulation.split ? [index ? 528 : 232, start[1]] : start;
          const points = holds ? [edgeOfResource, c1, c2, end] : [end, c2, c1, edgeOfResource];
          return <g key={name}><Edge id={id} kind={holds ? 'hold' : 'wait'} strong={cycle} fresh
            d={`M${points[0].join(' ')} C${points.slice(1).map(point => point.join(' ')).join(' ')}`}/>
            <Label x={label[0]} y={label[1]} tone={holds ? 'sub hold' : 'sub wait'}>{holds ? '확보' : '대기'}</Label></g>;
        })}
        <Box x={x - 100} y={154} width={200} height={132} tone={cell.kind === 'wait' ? 'wait' : cell.held.length ? 'hold' : cell.kind === 'back' ? 'focus' : cell.kind === 'done' ? 'done' : ''}/>
        <Label x={x} y={190} tone="key">작업 {index + 1}</Label>
        <Label x={x} y={224} tone={cell.kind === 'back' ? 'sub real' : cell.kind === 'done' || cell.held.length ? 'sub hold' : 'sub'}>{first}</Label>
        {second && <Label x={x} y={252} tone={cell.kind === 'wait' ? 'sub wait' : cell.kind === 'back' ? 'sub real' : 'sub'}>{second}</Label>}
      </g>;
    })}
    {big && <Label x={380} y={small ? 216 : 228} tone={cycle ? 'result wait' : big === '모두 완료' ? 'result hold' : 'result'}>{big}</Label>}
    {small && <Label x={380} y={246}>{small}</Label>}
  </>}</Figure>;
}

function Lanes({ method, step, note }: { method: MethodId; step?: number; note: string }) {
  const simulation = simulations[method];
  return <table><caption>{methodCopy[method].name} <span>{note}</span></caption>
    <thead><tr><th scope="col">칸</th>{Array.from({ length: cellCount }, (_, index) =>
      <th key={index} scope="col" className={index + 1 === step ? 'b42d-now' : undefined}>{index + 1}</th>)}</tr></thead>
    <tbody>{[simulation.one, simulation.two].map((lane, row) => <tr key={row}><th scope="row">작업 {row + 1}</th>{lane.map((cell, index) => {
      const [first, second] = cellWords(cell);
      return <td key={index} className={`b42d-cell-${isCycle(simulation, index + 1) ? 'cycle' : cell.kind}${index + 1 === step ? ' b42d-now' : ''}`}>{first}{second && <><br/>{second}</>}</td>;
    })}</tr>)}</tbody></table>;
}

const methodGroups: readonly { title: string; ids: readonly MethodId[] }[] = [
  { title: '비교 기준', ids: ['none'] }, { title: '예방 · 없애는 조건', ids: ['split', 'batch', 'rollback', 'order'] }, { title: '발생한 뒤의 조치', ids: ['recover'] },
];

export function PreventionScene() {
  const [params] = useSearchParams();
  const method = methodIds.find(id => id === params.get('method')) ?? (params.has('method') ? 'none' : 'order');
  const { start, last } = simulations[method];
  const steps = useSteps(last, start, 1800);
  const { step } = steps, simulation = simulations[method], copy = methodCopy[method], finish = finishedAt(simulation);
  const { mark, description, comparisonTitle, comparisonDescription, caution } = theoryCopy.prevention;
  const say = (cell: Parameters<typeof cellWords>[0]) => cellWords(cell).filter(Boolean).join(', ');
  return <section className="b42s-scene">
    <div className="b42d-methods">{methodGroups.map(({ title, ids }) => <fieldset key={title}><legend>{title}</legend>{ids.map(id =>
      <button key={id} type="button" aria-pressed={id === method} onClick={() => { steps.stop(); steps.update({ method: id, step: String(simulations[id].start) }); }}>
        {methodCopy[id].condition && <small>{methodCopy[id].condition}</small>}{methodCopy[id].name}</button>)}</fieldset>)}</div>
    <Controls steps={steps} unit="칸"/>
    <div className="b42d-step-text" aria-live="polite">
      <div className="b42s-heading"><h2>{copy.name} · {step}칸</h2><span className="b42s-mark b42s-concept-mark">{mark}</span></div>
      <p>{description}</p><p>지금 칸 — 작업 1: {say(simulation.one[step - 1])} / 작업 2: {say(simulation.two[step - 1])}</p>
    </div>
    <div className="b42s-stage b42d-stage"><RelationFigure method={method} step={step}/>
      <section className="b42d-side"><h2>{copy.name}</h2>
        {copy.condition && <span className="b42s-mark b42s-concept-mark">없애는 조건 {copy.condition}</span>}
        {copy.kind && <span className="b42s-mark b42s-concept-mark">예방이 아니라 {copy.kind}</span>}
        {copy.text.map(([name, text]) => <p key={name}><strong>{name}</strong>{text}</p>)}</section></div>
    <Legend/>
    <div className="b42d-lanes" tabIndex={0} role="region" aria-label="시간 순서">
      {method !== 'none' && <Lanes method="none" note="비교 기준 · 4칸부터 교착상태"/>}
      <Lanes method={method} step={step} note={finish ? `${finish}칸에 모두 완료` : '끝나지 않는다'}/>
    </div>
    <section className="b42d-method-comparison">
      <h2>{comparisonTitle}</h2>
      <p>{comparisonDescription}</p>
      <MethodTable/>
    </section>
    <p className="b42s-caution b42d-caution"><b>주의</b> {caution}</p>
  </section>;
}

/** 방법별 비용과 적합한 상황을 비교한다. */
function MethodTable() {
  return <div className="b42d-scroll"><table className="b42d-table b42d-method-table"><thead><tr>{['방법 · 없애는 조건', '모두 끝난 칸', '기다린 칸', '되돌린 횟수', '알맞은 경우'].map(name =>
    <th key={name} scope="col">{name}</th>)}</tr></thead><tbody>{methodIds.filter(id => id !== 'none').map(id => <tr key={id}>
      <th scope="row">{methodCopy[id].name}<small>{methodCopy[id].condition ?? '없음 · ' + methodCopy[id].kind}</small></th>
      <td>{finishedAt(simulations[id])}</td><td>{countCells(simulations[id], 'wait')}</td><td>{countCells(simulations[id], 'back')}</td><td>{methodCopy[id].fit}</td></tr>)}</tbody></table></div>;
}
