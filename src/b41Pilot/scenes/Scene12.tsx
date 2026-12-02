import { useId, useState } from 'react';
import { rotationCopy } from '../copy';
import { rotationBoundary, rotationScene, rotationSlots, type RotationMode, type RotationSize } from '../simulation';
import { Arrow, ArrowMarkers } from './SceneDiagramParts';

const description = '운영에서는 하루 한 번 logrotate가 크기를 확인합니다. 격리 시험에서는 직접 실행해 9 MiB 경계에서 파일 순환 전후를 비교합니다.';
const dates = ['11-17 00:00', '11-18 00:00', '11-19 00:00'];
const filename = (index: number) => index ? 'monitor.log.' + index : 'monitor.log';
const number = new Intl.NumberFormat('en-US');
type Result = ReturnType<typeof rotationScene>;
const resultLabel = (result: Result) => result.rotated ? '9 MiB 이상 → 순환' : '9 MiB 미만 → 그대로';
const valueBasis = (isolated: boolean) => isolated ? '회귀 기록 · 작업 21 경계 시험' : '실측 S8 · 기준의 약 1.8%';

function DesktopDiagram({ result }: { result: Result }) {
  const id = useId();
  const { bytes, rotated, comparison } = result;
  const fillHeight = 390 * bytes / (10 * 1024 * 1024);
  const boundaryY = 620 - 390 * rotationBoundary / (10 * 1024 * 1024);
  return <svg className="b41-diagram b41-wide" viewBox="0 0 1800 650" preserveAspectRatio="xMidYMin meet"
    role="img" aria-label={description}>
    <ArrowMarkers id={id} size={18}/>
    <g className={comparison ? 'quiet' : undefined}>
      <text x="20" y="52" fontSize="30" fontWeight="800">하루 한 번</text>
      <text x="20" y="90" fontSize="26" className="mono muted">logrotate.timer</text>
      <path d="M280,70 H1240" className="edge"/>
      {dates.map((date, index) => {
        const x = 420 + index * 380;
        return <g key={date} textAnchor="middle">
          <circle cx={x} cy="70" r="10" className={index < 2 ? 'res-ok-t' : 'b41-muted-dot'}/>
          <text x={x} y="40" fontSize="26" className="mono">{date}</text>
          <text x={x} y="114" fontSize="26" className="muted">{index < 2 ? '✓ 실행' : '다음 예정'}</text>
        </g>;
      })}
      <text x="1310" y="62" fontSize="26">타이머 실행 → <tspan className="mono">logrotate</tspan> → 크기 확인</text>
      <text x="1310" y="100" fontSize="26" className="faint">운영 · 실측 S10-A·S10-B</text>
    </g>
    {comparison && <text x="1310" y="134" fontSize="26" className="t-sel">{rotationCopy.direct}</text>}
    <path d="M10,154 H1790" className="edge thin"/>

    <text x="20" y="200" fontSize="26" fontWeight="700" className="faint"><tspan className="mono">monitor.log</tspan> 크기</text>
    <rect x="40" y="230" width="90" height="390" rx="8" className="zone-3"/>
    <rect x="40" y={620 - fillHeight} width="90" height={fillHeight} rx="8" className={rotated ? 'res-pe' : 'res-ok'}/>
    <path d={`M30,${boundaryY} H150`} className="edge"/>
    <text x="160" y="262" fontSize="26" fontWeight="800">기준 9 MiB</text>
    <text x="160" y="296" fontSize="26" className="mono muted">9,437,184 B</text>
    <text x="160" y="420" fontSize="28" className={rotated ? 'k-pe' : 'k-ok'}>{resultLabel(result)}</text>
    <text x="160" y="456" fontSize="26" className="muted">
      {comparison ? 'logrotate를 직접 실행해 확인' : '하루 한 번 크기 확인'}
    </text>
    <text x="160" y="560" fontSize="26" className="mono">{number.format(bytes)} B</text>
    <text x="160" y="596" fontSize="26" className="faint">{valueBasis(!!comparison)}</text>

    {comparison ? <g data-rotation-comparison>
      <text x="640" y="214" fontSize="28" fontWeight="800">순환 전</text>
      <text x="1330" y="214" fontSize="28" fontWeight="800">순환 후</text>
      <text x="1760" y="214" fontSize="26" textAnchor="end" className="muted">{rotated ? '활성 1개 + 보관본 9개' : '순환 없음 · 그대로'}</text>
      {comparison.rows.map(({ before, after }) => {
        const y = 236 + before * 40;
        return <g key={before} data-rotation-before={before}>
          <rect x="640" y={y} width="440" height="36" rx="8" className={after === null ? 'res-no' : before === 0 && rotated ? 'res-pe' : 'zone'}/>
          <text x="654" y={y + 27} fontSize="26" className="mono">{filename(before)}</text>
          {before === 0 && <text x="1066" y={y + 27} fontSize="26" textAnchor="end" className="muted">{rotated ? '9 MiB 이상' : '9,437,183 B'}</text>}
          {after === null
            ? <text x="1066" y={y + 27} fontSize="26" textAnchor="end" className="k-no" data-rotation-deleted>이전 .9 → 삭제</text>
            : <Arrow id={id} path={`M1080,${y + 18} L1323,${254 + after * 40}`}/>}
        </g>;
      })}
      {rotationSlots.map(after => {
        const y = 236 + after * 40;
        return <g key={after} data-rotation-after={after}>
          <rect x="1330" y={y} width="440" height="36" rx="8" className={rotated && after === 0 ? 'res-ok' : rotated && after === 1 ? 'res-sel' : 'zone'}/>
          <text x="1344" y={y + 27} fontSize="26" className="mono">{filename(after)}</text>
          {rotated && after === 0 && <text x="1756" y={y + 27} fontSize="26" textAnchor="end" className="muted">새 파일 0 B · 0660</text>}
        </g>;
      })}
    </g> : <g data-rotation-operation>
      <rect x="620" y="180" width="1170" height="300" rx="14" className="zone-2 frame"/>
      <text x="644" y="222" fontSize="26" fontWeight="700">운영 사전 점검 · <tspan className="mono">logrotate -d</tspan> · 실측 S10-B</text>
      {rotationCopy.output.map((line, index) => <text key={line} x="644" y={272 + index * 40} fontSize="26" className={index === 2 ? 'mono k-ok' : 'mono muted'}>{line}</text>)}
      <rect x="620" y="500" width="1170" height="130" rx="14" className="res-ok"/>
      <text x="644" y="552" fontSize="32" className="res-ok-t">{rotationCopy.noop}</text>
      <text x="644" y="598" fontSize="26" className="muted">S10 확인 시점까지 운영 로그 순환 없음 · 강제 순환 안 함</text>
    </g>}
  </svg>;
}

function MobileDiagram({ result }: { result: Result }) {
  const id = useId();
  const { bytes, rotated, comparison } = result;
  return <div className="b41-narrow">
    <svg className="b41-diagram b41-mobile-diagram" viewBox={`0 0 328 ${comparison ? 725 : 289}`} role="img" aria-label={description} fontSize="14">
      <ArrowMarkers id={id} size={8}/>
      <rect x="6" y="6" width="316" height="125" rx="9" className="node"/>
      <g className={comparison ? 'quiet' : undefined}>
        <text x="18" y="28" fontSize="16" fontWeight="800">하루 한 번 · logrotate.timer</text>
        {dates.map((date, index) => <g key={date} textAnchor="middle">
          <text x={61 + index * 102} y="56" className="mono">{date}</text>
          <text x={61 + index * 102} y="77" className="muted">{index < 2 ? '✓ 실행' : '다음 예정'}</text>
        </g>)}
        <text x="18" y="99" className="muted">운영 · 실측 S10-A·S10-B</text>
      </g>
      {comparison && <text x="18" y="121" className="t-sel">{rotationCopy.direct}</text>}
      <rect x="6" y="141" width="316" height="140" rx="9" className="zone"/>
      <text x="18" y="164" fontSize="16" fontWeight="800">monitor.log 크기</text>
      <text x="310" y="164" textAnchor="end" className="faint">기준 9 MiB</text>
      <rect x="18" y="176" width="292" height="14" rx="4" className="zone-3"/>
      <rect x="18" y="176" width={292 * bytes / (10 * 1024 * 1024)} height="14" rx="4" className={rotated ? 'res-pe' : 'res-ok'}/>
      <path d="M280.8,171 V195" className="edge thin"/>
      <text x="18" y="214" className="mono">{number.format(bytes)} B</text>
      <text x="18" y="237" className={rotated ? 'k-pe' : 'k-ok'}>{resultLabel(result)}</text>
      <text x="18" y="261" className="muted">{valueBasis(!!comparison)}</text>
      {comparison && <g data-rotation-comparison>
        <text x="15" y="310" fontSize="16" fontWeight="800">순환 전</text>
        <text x="180" y="310" fontSize="16" fontWeight="800">순환 후</text>
        {comparison.newActive && <g data-rotation-after="0">
          <rect x="177" y="322" width="143" height="33" rx="6" className="res-ok"/>
          <text x="15" y="343" className="muted">새 활성 파일</text>
          <text x="184" y="343" className="mono res-ok-t">monitor.log</text>
          <text x="309" y="343" textAnchor="end" className="muted">0 B</text>
        </g>}
        {comparison.rows.map(({ before, after }) => {
          const y = 361 + before * 34;
          return <g key={before}>
            <g data-rotation-before={before}>
              <rect x="8" y={y} width="141" height="27" rx="5" className={after === null ? 'res-no' : 'node'}/>
              <text x="15" y={y + 18} className="mono">{filename(before)}</text>
            </g>
            <Arrow id={id} path={`M149,${y + 14} H172`} blocked={after === null}/>
            {after === null
              ? <text x="184" y={y + 18} className="k-no" data-rotation-deleted>이전 .9 삭제</text>
              : <g data-rotation-after={after}>
                <rect x="177" y={y} width="143" height="27" rx="5" className="node"/>
                <text x="184" y={y + 18} className="mono">{filename(after)}</text>
              </g>}
          </g>;
        })}
        <text x="15" y="711" className="muted">{rotated ? '활성 1개 + 보관본 9개 · 회귀 기록 작업 21' : '순환 없음 · 앞뒤 파일 그대로'}</text>
      </g>}
    </svg>
    {!comparison && <div className="b41-cron-transcript" data-rotation-operation>
      <h2>운영 사전 점검 · logrotate -d · 실측 S10-B</h2>
      {rotationCopy.output.map(line => <p key={line}><code>{line}</code></p>)}
      <p><strong>{rotationCopy.noop}</strong></p>
      <p>{rotationCopy.limit}</p>
    </div>}
  </div>;
}

export default function Scene12() {
  const [mode, setMode] = useState<RotationMode>('operation');
  const [size, setSize] = useState<RotationSize>('boundary');
  const result = rotationScene(mode, size);
  return <>
    <div className="b41-stage-controls">
      <div className="b41-control-set b41-rotation-choice">
        <span className="b41-control-label">어디서</span>
        <div className="b41-seg" role="group" aria-label="환경">
          {(['operation', 'isolated'] as const).map(option => <button key={option} type="button" aria-pressed={mode === option}
            onClick={() => setMode(option)}>{rotationCopy[option]}</button>)}
        </div>
      </div>
      <div className="b41-control-set">
        <span className="b41-control-label">크기</span>
        <div className="b41-seg" role="group" aria-label="파일 크기" aria-describedby={mode === 'operation' ? 'b41-size-reason' : undefined}>
          {(['under', 'boundary'] as const).map(option => <button key={option} type="button" disabled={mode === 'operation'}
            aria-pressed={mode === 'isolated' && size === option} onClick={() => setSize(option)}>{rotationCopy[option]}</button>)}
        </div>
      </div>
      {mode === 'operation' && <span className="b41-control-label" id="b41-size-reason">크기는 격리 시험에서만 바꿀 수 있습니다.</span>}
      {result.rotated && <p className="b41-control-label">새 파일 소유자·권한 ← STEP 4·9</p>}
    </div>
    <div className="b41-drawing">
      <DesktopDiagram result={result}/>
      <MobileDiagram result={result}/>
      <p className="b41-sr-only" role="status">
        {number.format(result.bytes)} B · {resultLabel(result)} · {valueBasis(mode === 'isolated')}.
        {mode === 'operation' ? ' ' + rotationCopy.noop : result.rotated ? ' 활성 1개와 보관본 9개. 이전 .9 삭제.' : ' 순환 전후 그대로.'}
      </p>
    </div>
  </>;
}
