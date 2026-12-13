import { useId, useState } from 'react';
import { CurrentSource } from '../Provenance';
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
  const { bytes, rotated, comparison } = result;
  return <div className="b41v-wide" data-story-diagram aria-label={description}>
    <section className="b41v-panel b41v-rotation-timer" aria-label="logrotate 타이머">
      <div>
        <span className="story-role-key">하루 한 번</span>
        <div className="story-role-code-key">logrotate.timer</div>
        <div className="story-role-evidence">운영 · 실측 S10-A·S10-B</div>
      </div>
      <ol className="b41v-rotation-schedule">{dates.map((date, index) => <li key={date}>
        <span className="story-role-code-key">{date}</span>
        <span className="story-role-sub">{index < 2 ? '✓ 실행' : '다음 예정'}</span>
      </li>)}</ol>
      <div className="story-role-sub">{comparison ? rotationCopy.direct : <>타이머 실행 → <code>logrotate</code> → 크기 확인</>}</div>
    </section>
    <div className="b41v-rotation-layout">
      <section className="b41v-panel">
        <h3><code>monitor.log</code> 크기</h3>
        <meter aria-label="로그 크기" max={10 * 1024 * 1024} high={rotationBoundary} value={bytes}/>
        <p className="story-role-sub">기준 9 MiB · {number.format(rotationBoundary)} B</p>
        <p className="story-role-code-key">{number.format(bytes)} B</p>
        <p className={rotated ? 'story-role-result b41v-text-warn' : 'story-role-result b41v-text-ok'}>{resultLabel(result)}</p>
        <p className="story-role-evidence">{valueBasis(!!comparison)}</p>
      </section>
      {comparison ? <section className="b41v-panel" data-rotation-comparison>
        <h3>{rotated ? '활성 1개 + 보관본 9개' : '순환 없음 · 그대로'}</h3>
        <table className="b41v-rotation-table">
          <thead><tr><th scope="col">순환 전</th><th scope="col">순환 후</th></tr></thead>
          <tbody>{comparison.rows.map(({ before, after }) => <tr key={before}>
            <td data-rotation-before={before}>
              <code className="story-token">{filename(before)}</code>
              {before === 0 && <span className="story-role-sub">{rotated ? '9 MiB 이상' : '9,437,183 B'}</span>}
              {after === null && <span className="story-role-sub b41v-text-no" data-rotation-deleted>이전 .9 → 삭제</span>}
            </td>
            <td data-rotation-after={before} data-rotation-new={rotated && before === 0 || undefined}>
              <code className="story-token">{filename(before)}</code>
              {rotated && <span className="story-role-sub">{before === 0 ? '새 파일 0 B · 0660' : filename(before - 1) + '에서 이동'}</span>}
            </td>
          </tr>)}</tbody>
        </table>
      </section> : <section className="b41v-panel" data-rotation-operation>
        <h3>운영 사전 점검 · <code>logrotate -d</code> · 실측 S10-B</h3>
        <div className="b41v-console story-output">{rotationCopy.output.map(line => <div key={line}>{line}</div>)}</div>
        <p className="story-role-result b41v-text-ok">{rotationCopy.noop}</p>
        <p className="story-role-evidence">S10 확인 시점까지 운영 로그 순환 없음 · 강제 순환 안 함</p>
      </section>}
    </div>
  </div>;
}

function MobileDiagram({ result }: { result: Result }) {
  const id = useId();
  const { bytes, rotated, comparison } = result;
  return <div className="b41v-narrow">
    <svg className="b41v-svg b41v-mobile-diagram" viewBox={`0 0 328 ${comparison ? 725 : 289}`} role="img" aria-label={description} fontSize="14">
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
    {!comparison && <div className="b41v-cron-transcript" data-rotation-operation>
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
    <CurrentSource>{mode === 'operation' ? '운영 실측 S8·S10-A·S10-B' : valueBasis(true)}</CurrentSource>
    <div className="b41v-controls">
      <div className="b41v-control-set b41v-rotation-choice">
        <span className="b41v-control-label">어디서</span>
        <div className="b41v-seg" role="group" aria-label="환경">
          {(['operation', 'isolated'] as const).map(option => <button key={option} type="button" aria-pressed={mode === option}
            onClick={() => setMode(option)}>{rotationCopy[option]}</button>)}
        </div>
      </div>
      <div className="b41v-control-set">
        <span className="b41v-control-label">크기</span>
        <div className="b41v-seg" role="group" aria-label="파일 크기" aria-describedby={mode === 'operation' ? 'b41v-size-reason' : undefined}>
          {(['under', 'boundary'] as const).map(option => <button key={option} type="button" disabled={mode === 'operation'}
            aria-pressed={mode === 'isolated' && size === option} onClick={() => setSize(option)}>{rotationCopy[option]}</button>)}
        </div>
      </div>
      {mode === 'operation' && <span className="b41v-control-label" id="b41v-size-reason">크기는 격리 시험에서만 바꿀 수 있습니다.</span>}
      {result.rotated && <p className="b41v-control-label">새 파일 소유자·권한 ← STEP 4·9</p>}
    </div>
    <div className="b41v-drawing">
      <DesktopDiagram result={result}/>
      <MobileDiagram result={result}/>
      <p className="b41v-sr-only" role="status">
        {number.format(result.bytes)} B · {resultLabel(result)} · {valueBasis(mode === 'isolated')}.
        {mode === 'operation' ? ' ' + rotationCopy.noop : result.rotated ? ' 활성 1개와 보관본 9개. 이전 .9 삭제.' : ' 순환 전후 그대로.'}
      </p>
    </div>
  </>;
}
