import { useId, useLayoutEffect, useRef, useState } from 'react';
import { CurrentSource } from '../Provenance';
import { cronCopy, recordExamples, verdictLabels } from '../copy';
import { AgentChoice, Arrow, ArrowMarkers } from './SceneDiagramParts';
import type { AgentState } from '../simulation';

const description = 'monitor.sh 한 번 실행하면 콘솔 출력, monitor.log 한 줄, 종료 코드가 생깁니다. 로그 한 줄은 시각, PID, CPU, MEM, DISK_USED로 구성됩니다.';
const consoleNotes = ['사람이 바로 읽는다', '스크롤백에는 보이지만', '저장 안 하면 영구 기록 아님'] as const;

type RecordExample = typeof recordExamples[AgentState];
type FieldLayout = 'mobile' | 'compact';
type FieldBounds = { x: number; width: number };
const fieldLayouts = {
  mobile: { xs: [34, 220, 34], ys: [496, 496, 550], size: 14, drop: 6, depth: 6, label: 32 },
  compact: { xs: [34, 34, 34], ys: [496, 550, 604], size: 14, drop: 6, depth: 6, label: 32 },
} as const;

function RecordFields({ example, layout }: { example: RecordExample; layout: FieldLayout }) {
  const fields = useRef<SVGTextElement>(null);
  const [bounds, setBounds] = useState<FieldBounds[]>([]);
  const { xs, ys, size, drop, depth, label } = fieldLayouts[layout];
  const labels = ['시각', example.exit === 0 ? '← STEP 7' : 'Agent 없음', '측정값 ← STEP 8'];

  useLayoutEffect(() => {
    const text = fields.current;
    const svg = text?.ownerSVGElement;
    if (!text || !svg) return;

    let active = true;
    const measure = () => {
      if (!active || svg.getBoundingClientRect().width === 0) return;
      const next = Array.from(text.querySelectorAll('tspan'), (field) => {
        const { x, width } = field.getBBox();
        return { x, width };
      });
      if (next.some(({ width }) => width === 0)) return;
      setBounds(previous => previous.length === next.length &&
        previous.every((box, index) => box.x === next[index].x && box.width === next[index].width) ? previous : next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    void document.fonts.ready.then(measure);
    document.fonts.addEventListener('loadingdone', measure);
    return () => {
      active = false;
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', measure);
    };
  }, [example]);

  return <g data-log-record>
    <text ref={fields} fontSize={size} fontWeight="700" className="mono" xmlSpace="preserve">
      {example.fields.map((field, index) => <tspan key={index} x={xs[index]} y={ys[index]}
        data-log-field={index}
        className={index === 1 ? example.exit === 0 ? 't-sel' : 'k-no' : undefined}>{field}</tspan>)}
    </text>
    {bounds.map(({ x, width }, index) => {
      const y = ys[index] + drop;
      return <g key={index}>
        <path d={`M${x + 1},${y} V${y + depth} H${x + width - 1} V${y}`}
          data-log-bracket={index} className="edge thin"/>
        <text x={x} y={ys[index] + label} fontSize={size}
          className={index === 1 ? example.exit === 0 ? 't-sel' : 'k-no' : 'muted'}>{labels[index]}</text>
      </g>;
    })}
  </g>;
}

function ConsoleExcerpt({ line }: { line: string }) {
  const split = line.indexOf(' ') + 1;
  const ink = line.startsWith('[FAIL]') ? 'no' : line.startsWith('[OK]') ? 'ok' : 'info';
  return <><span className={`b41v-console-${ink}`}>{line.slice(0, split)}</span>{line.slice(split)}</>;
}

function DesktopDiagram({ example }: { example: RecordExample }) {
  const id = useId();
  const healthy = example.exit === 0;
  const labels = ['시각', healthy ? '← STEP 7' : 'Agent 없음', '측정값 ← STEP 8'];
  return <div className="b41v-wide" data-story-diagram>
    <svg className="b41v-svg b41v-wide" viewBox="0 0 1280 174" role="img" aria-label={description}>
      <ArrowMarkers id={id} size={12}/>
      <rect x="2" y="42" width="230" height="84" rx="12" className="node"/>
      <text x="20" y="76" className="u-code-key mono">monitor.sh</text>
      <text x="20" y="104" className="u-sub muted">한 번 실행 · 점검값 수집</text>
      <Arrow id={id} path="M232,84 H270" selected/>
      <rect x="276" y="42" width="320" height="84" rx="12" className="node n-sel"/>
      <text x="296" y="76" className="u-key">① 파일에 한 줄 기록</text>
      <text x="296" y="104" className="u-sub muted">판정 · 경고 · 종료 코드 미기록</text>
      <Arrow id={id} path="M596,84 H635" selected/>
      <rect x="642" y="42" width="258" height="84" rx="12" className="node"/>
      <text x="661" y="76" className="u-key">최종 판정</text>
      <text x="661" y="104" className="u-sub muted">판정 기준 ← STEP 8</text>
      <Arrow id={id} path="M116,42 V15 H940 V44 H971"/>
      <Arrow id={id} path="M900,94 H940 V133 H971"/>
      <rect x="977" y="8" width="301" height="72" rx="12" className="node"/>
      <text x="996" y="42" className="u-key">② 화면(콘솔)</text>
      <text x="996" y="66" className="u-sub muted">점검과 판정 중 출력</text>
      <rect x="977" y="96" width="301" height="72" rx="12" className="node"/>
      <text x="996" y="141" className="u-key">③ 종료 코드</text>
    </svg>
    <section className="b41v-panel b41v-record-file" aria-label="파일에 남은 기록">
      <h3><code>monitor.log</code> · {example.basis} — 임시 로그 파일에 쓴 줄 · 운영 파일과 같은 형식</h3>
      <div className="b41v-record-output story-output" data-log-record>
        {example.fields.map((field, index) => <div key={index}>
          <code data-log-field={index}>{field}</code>
          <span className="story-role-sub" data-log-bracket={index}>{labels[index]}</span>
        </div>)}
      </div>
      <p className="story-role-sub">로그 디렉터리 권한 ← STEP 4 · Agent 로그와 별개 · 점검 전 중단 또는 쓰기 실패 시 로그 미기록</p>
    </section>
    <div className="b41v-panels">
      <section className="b41v-panel" aria-label="콘솔 출력">
        <h3>{example.basis} 화면 발췌</h3>
        <div className="b41v-console story-output" data-console-excerpt>
          {example.console.map(line => <div key={line}><ConsoleExcerpt line={line}/></div>)}
        </div>
        <p className="story-role-sub">{consoleNotes.join(' · ')}</p>
      </section>
      <section className="b41v-panel" aria-label="종료 코드">
        <h3>실행을 요청한 쪽에 전달 · 판정 기준 ← STEP 8</h3>
        <p className={healthy ? 'story-role-result b41v-text-ok' : 'story-role-result b41v-text-no'}>MONITOR_EXIT={example.exit}</p>
        <p className="story-role-evidence">{example.basis} — {verdictLabels[example.exit]}</p>
      </section>
    </div>
  </div>;
}

function MobileDiagram({ example, compact = false }: { example: RecordExample; compact?: boolean }) {
  const id = useId();
  const extra = compact ? 54 : 0;
  const fill = example.exit === 0 ? 'res-ok' : 'res-no';
  return <svg className={`b41v-svg b41v-narrow ${compact ? 'b41v-record-compact' : 'b41v-record-mobile'}`}
    viewBox={`0 0 328 ${794 + extra}`} role="img" aria-label={description} fontSize="14">
    <ArrowMarkers id={id} size={8}/>
    <rect x="6" y="6" width="316" height="54" rx="9" className="node n-sel"/>
    <text x="18" y="36" className="mono" fontSize="17" fontWeight="800">monitor.sh</text>
    <text x="308" y="36" textAnchor="end" className="muted">한 번 실행 → 결과 3종</text>
    <path d={`M12,60 V${704 + extra}`} className="edge"/>
    <Arrow id={id} path="M12,103 H23"/>
    <Arrow id={id} path="M12,415 H23"/>
    <Arrow id={id} path={`M12,${704 + extra} H23`}/>

    <rect x="26" y="77" width="296" height="293" rx="9" className="zone-2 frame"/>
    <text x="38" y="102" fontSize="16" fontWeight="800">① 화면(콘솔)</text>
    <text x="310" y="102" textAnchor="end" className="faint">{example.basis}</text>
    {consoleNotes.map((line, index) => <text key={line} x="38" y={125 + index * 20} className="muted">{line}</text>)}
    <foreignObject x="38" y="177" width="274" height="183" data-console-excerpt>
      <ul className="b41v-record-console">
        {example.console.map(line => <li key={line}><ConsoleExcerpt line={line}/></li>)}
      </ul>
    </foreignObject>

    <rect x="26" y="388" width="296" height={278 + extra} rx="9" className="node n-sel"/>
    <text x="38" y="415" fontSize="16" fontWeight="800">② <tspan className="mono">monitor.log</tspan></text>
    <text x="38" y="438" className="muted">파일에 남는 기록 · 권한 ← STEP 4</text>
    <text x="38" y="460" className="faint">{example.basis} · 임시 로그(운영과 같은 형식)</text>
    <RecordFields example={example} layout={compact ? 'compact' : 'mobile'}/>
    <text x="38" y={607 + extra} className="muted">
      {example.exit === 0 ? '확인된 Agent 번호를 PID에 기록합니다.' : 'Agent가 없으면 PID:N/A.'}
    </text>
    <text x="38" y={628 + extra} className="muted">두 경우 모두 CPU·MEM·DISK를 기록합니다.</text>
    <text x="38" y={650 + extra} className="faint">자원 점검 전 중단·쓰기 실패 시 줄 없음</text>

    <rect x="26" y={678 + extra} width="296" height="110" rx="9" className="zone-2"/>
    <text x="38" y={704 + extra} fontSize="16" fontWeight="800">③ 종료 코드</text>
    <rect x="38" y={718 + extra} width="152" height="31" rx="6" className={fill}/>
    <text x="114" y={739 + extra} textAnchor="middle" className={`mono ${fill}-t`}>MONITOR_EXIT={example.exit}</text>
    <text x="308" y={739 + extra} textAnchor="end" className="faint">{example.basis}</text>
    <text x="38" y={774 + extra} className="muted">실행을 요청한 쪽에 전달</text>
  </svg>;
}

export default function Scene10() {
  const [agent, setAgent] = useState<AgentState>('running');
  const example = recordExamples[agent];
  return <>
    <CurrentSource>{example.basis + ' · 임시 로그 · 운영 로그 실측 S9'}</CurrentSource>
    <section className="b41v-panel b41v-record-compare" aria-label="Agent 실행 중과 종료 후의 기록 비교">
      <h2 className="story-role-key">운영 monitor.log에는 측정값이 계속 누적됩니다.</h2>
      <div className="b41v-result-flow">
        <div><b>터미널 출력</b><span>OK · FAIL · WARNING 등 상태</span></div>
        <div><b>종료 코드</b><span>0 · 1 · 2</span></div>
        <div><b>monitor.log</b><span>시각 · PID · CPU · MEM · DISK</span></div>
      </div>
      <div className="b41v-console story-output" aria-label="실제 운영 로그 S9">
        {cronCopy.tail.map(({ line }) => <div key={line}><code>{line}</code></div>)}
      </div>
      <p className="story-role-evidence">실측 S9 · Agent 종료 후에도 매분 누적 · 18:31 기준 2,760줄</p>
      <dl className="b41v-record-samples">
        <dt>Agent 실행 중 · 예시</dt><dd><code>[시각] <strong className="b41v-text-ok">PID:336754</strong> CPU:3.7% MEM:5.4% DISK_USED:0.2%</code></dd>
        <dt>Agent 종료 후 · 예시</dt><dd><code>[시각] <strong className="b41v-text-no">PID:N/A</strong> CPU:…% MEM:…% DISK_USED:…%</code></dd>
      </dl>
      <p className="story-role-evidence">위 비교 두 줄은 이해용 예시입니다. 아래 실측 S6-A·S6-B는 시연용 임시 로그의 실제 기록이며, 운영 로그와 구분됩니다.</p>
    </section>
    <div className="b41v-controls">
      <AgentChoice value={agent} onChange={setAgent}/>
      <p className="b41v-control-label">monitor.sh 한 번 실행의 결과</p>
    </div>
    <div className="b41v-drawing">
      <DesktopDiagram example={example}/>
      <p className="b41v-narrow story-role-sub">한 번 실행 → 파일에 한 줄 기록 → 최종 판정 → 콘솔·종료 코드</p>
      <MobileDiagram example={example}/>
      <MobileDiagram example={example} compact/>
      <p className="b41v-sr-only" role="status">{example.basis} 임시 로그. {example.fields.join(' ')}. MONITOR_EXIT={example.exit}.</p>
    </div>
  </>;
}
