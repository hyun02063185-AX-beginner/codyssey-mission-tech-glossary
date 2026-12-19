import { useState, type CSSProperties } from 'react';
import { CurrentSource } from '../Provenance';
import { rotationCopy, rotationFillMessage, ui } from '../copy';
import {
  rotationBoundary, rotationFill, rotationFillLastStep, rotationScene,
  type RotationMode, type RotationSize, type RotationView,
} from '../simulation';
import { usePlayback } from '../usePlayback';

const number = new Intl.NumberFormat('en-US');
const filename = (index: number) => index === 0 ? 'monitor.log' : '.' + index;
type Result = ReturnType<typeof rotationScene>;
const resultLabel = (result: Result) => result.rotated ? '9 MiB 이상 → 순환' : '9 MiB 미만 → 그대로';

function RotationDiagram({ result, step }: { result: Result; step: number }) {
  const comparison = result.comparison!;
  return <section className="b41v-rotation-map" data-rotation-comparison aria-label="로그 파일의 순환 전후 이동">
    <h3 className="story-role-key">순환 전 <small>활성 로그 + 기존 보관본 9개</small></h3>
    <div className="b41v-rotation-grid" data-rotated={result.rotated}>
      {comparison.rows.map(({ before, after }) => {
        const col = before + 1;
        const target = after === null ? 11 : after + 1;
        const active = step === 10 - before && result.rotated;
        return <div key={before} className="b41v-rotation-pair" data-moving={active} style={{ '--before-col': col, '--after-col': target } as CSSProperties}>
          <div className="b41v-paper" data-rotation-before={before}>
            <code>{filename(before)}</code><small>{before === 0 ? '활성' : '기존'}</small>
          </div>
          <div className="b41v-rotation-arrow" aria-label={`${filename(before)} → ${after === null ? '삭제' : filename(after)}`}>
            <svg viewBox={result.rotated ? '0 0 200 68' : '0 0 100 68'} preserveAspectRatio="none" aria-hidden="true">
              <path d={result.rotated ? 'M50,3 C50,32 150,32 150,59 M142,49 L150,61 L158,49' : 'M50,3 V59 M42,49 L50,61 L58,49'}/>
            </svg>
            <span aria-hidden="true">→</span>
          </div>
          {after === null ? <div className="b41v-paper b41v-paper-deleted" data-rotation-deleted>
            <b>✕ 삭제</b><small>기존 .9</small>
          </div> : <div className="b41v-paper b41v-paper-retained" data-rotation-after={after}>
            <code>{filename(after)}</code><small>{result.rotated ? (before === 0 ? '활성 로그' : filename(before)) + ' 이동' : '유지'}</small>
          </div>}
        </div>;
      })}
      {comparison.newActive && <div className="b41v-paper b41v-paper-new" data-moving={step === 11} data-rotation-after={0} data-rotation-new>
        <code>monitor.log</code><small>새 파일 · 0 B</small>
      </div>}
    </div>
    <h3 className="story-role-key">순환 후 <small>{result.rotated ? '새 활성 1개 + 보관본 9개 · 기존 .9 삭제' : '기존 파일 그대로 유지'}</small></h3>
    <p className="story-role-evidence">보관본 .1~.9는 monitor.log.1~monitor.log.9입니다. 포화 상태의 파일 이동 개념도 · 격리 시험 작업 21.</p>
  </section>;
}

type Fill = ReturnType<typeof rotationFill>;
const months = (value: number) => value === 0 ? '0개월' : `약 ${value}개월`;

function FillDiagram({ fill }: { fill: Fill }) {
  return <section className="b41v-rotation-map b41v-fill-map" data-rotation-fill data-fill-step={fill.step}
    aria-label="보관본이 없는 상태부터 로그 파일이 채워지고 순환되는 과정">
    <div className="b41v-fill-stats">
      <div><span>순환 횟수</span><b data-fill-rotations>{fill.rotations}회</b></div>
      <div><span>파일 수 · 최대 10개</span><b data-fill-files>{fill.files}개</b></div>
      <div><span>경과 · 추정</span><b>{months(fill.estimatedMonths)}</b></div>
    </div>
    <div className="b41v-fill-grid" data-moved={fill.moved}>
      <div className="b41v-paper b41v-paper-new b41v-fill-active" data-fill-slot="0" data-fill-batch={fill.active} data-filled={fill.filled}>
        <code>monitor.log</code>
        <b>#{fill.active}</b>
        <meter className="b41v-rotation-meter" aria-label={`monitor.log 크기 #${fill.active}`} max={rotationBoundary}
          high={rotationBoundary - 1} value={fill.filled ? rotationBoundary : 0}/>
        <small>{fill.filled ? '9 MiB · 순환 대기' : '0 B · 기록 중'}</small>
      </div>
      {fill.archives.map((batch, index) => {
        const slot = index + 1;
        return batch === null
          ? <div key={slot} className="b41v-fill-empty" data-fill-slot={slot}><code>.{slot}</code><small>비어 있음</small></div>
          : <div key={slot} className="b41v-paper b41v-paper-retained" data-fill-slot={slot} data-fill-batch={batch} data-moving={fill.moved}>
            <code>.{slot}</code><b>#{batch}</b><small>보관</small>
          </div>;
      })}
      {fill.deleted === null
        ? <div className="b41v-fill-empty" data-fill-slot="deleted"><code>삭제</code><small>없음</small></div>
        : <div className="b41v-paper b41v-paper-deleted" data-fill-deleted={fill.deleted} data-moving="true">
          <b>✕ 삭제</b><small>#{fill.deleted} · 기존 .9</small>
        </div>}
    </div>
    <p className="story-role-key b41v-fill-message" data-fill-message>{rotationFillMessage(fill)}</p>
    <p className="story-role-evidence">{rotationCopy.fillNote}</p>
  </section>;
}

function OperationEvidence() {
  return <section className="b41v-panel b41v-operation-proof" data-rotation-operation>
    <h3>운영 사전 점검 · <code>logrotate -d</code> · 실측 S10-B</h3>
    <p className="story-role-code-key">173,897 B · 9 MiB 기준의 약 1.8% (실측 S8)</p>
    <div className="b41v-console story-output">{rotationCopy.output.map(line => <div key={line}>{line}</div>)}</div>
    <p className="story-role-key b41v-text-ok">{rotationCopy.noop}</p>
    <p className="story-role-evidence">11-17 · 11-18 00:00 타이머 실행 성공 · 11-19 00:00 다음 예정 (실측 S10-A·S10-B). 확인 시점까지 운영 로그 순환 없음.</p>
  </section>;
}

export default function Scene12() {
  const [mode, setMode] = useState<RotationMode>('isolated');
  const [view, setView] = useState<RotationView>('fill');
  const [size, setSize] = useState<RotationSize>('boundary');
  const result = rotationScene(mode, size);
  const { state, dispatch, reduced, lastStep } = usePlayback(11, true);
  const fillPlayback = usePlayback(rotationFillLastStep);
  const fill = rotationFill(fillPlayback.state.step);
  const showFill = mode === 'isolated' && view === 'fill';
  const playing = state.phase === 'playing';
  const atEnd = state.step === lastStep;
  const fillPlaying = fillPlayback.state.phase === 'playing';
  const fillAtEnd = fillPlayback.state.step === fillPlayback.lastStep;
  function chooseMode(next: RotationMode) {
    setMode(next);
    dispatch({ type: 'jump', step: lastStep });
    fillPlayback.dispatch({ type: 'pause' });
  }
  function chooseView(next: RotationView) {
    setView(next);
    dispatch({ type: 'jump', step: lastStep });
    fillPlayback.dispatch({ type: 'pause' });
  }
  function chooseSize(next: RotationSize) {
    setSize(next);
    dispatch({ type: 'jump', step: lastStep });
  }
  const source = mode === 'operation' ? '운영 실측 S8·S10-A·S10-B'
    : showFill ? rotationCopy.fillSource : '격리 회귀 기록 작업 21 · 파일 이동 개념도';
  const status = mode === 'operation' ? `${number.format(result.bytes)} B · ${resultLabel(result)}. ${rotationCopy.noop}`
    : showFill ? `${rotationCopy.fillView} · 순환 ${fill.rotations}회 · 파일 ${fill.files}개. ${rotationFillMessage(fill)}`
      : `${number.format(result.bytes)} B · ${resultLabel(result)}. ${result.rotated ? '활성 1개와 보관본 9개. 이전 .9 삭제.' : '순환 전후 그대로.'}`;
  return <>
    <CurrentSource>{source}</CurrentSource>
    <div className="b41v-rotation-policy">
      <div><b className="story-role-code-key">logrotate.timer</b><span>하루 한 번 → 크기 검사</span></div>
      <div><b className="story-role-code-key">size 9M</b><span>9 MiB · 9,437,184 B 이상</span></div>
      <div><b className="story-role-code-key">rotate 9</b><span>보관본 9개 + 활성 1개 = 최대 10개</span></div>
    </div>
    <div className="b41v-controls">
      <div className="b41v-control-set">
        <span className="b41v-control-label">환경</span>
        <div className="b41v-seg" role="group" aria-label="환경">
          {(['isolated', 'operation'] as const).map(option => <button key={option} type="button" aria-pressed={mode === option}
            onClick={() => chooseMode(option)}>{rotationCopy[option]}</button>)}
        </div>
      </div>
      <div className="b41v-control-set">
        <span className="b41v-control-label">보기</span>
        <div className="b41v-seg" role="group" aria-label="보기">
          {(['fill', 'cycle'] as const).map(option => <button key={option} type="button" disabled={mode === 'operation'}
            aria-pressed={mode === 'isolated' && view === option} onClick={() => chooseView(option)}>{rotationCopy[`${option}View`]}</button>)}
        </div>
      </div>
      <div className="b41v-control-set">
        <span className="b41v-control-label">크기</span>
        <div className="b41v-seg" role="group" aria-label="파일 크기">
          {(['under', 'boundary'] as const).map(option => <button key={option} type="button" disabled={mode === 'operation' || view === 'fill'}
            aria-pressed={mode === 'isolated' && view === 'cycle' && size === option} onClick={() => chooseSize(option)}>{rotationCopy[option]}</button>)}
        </div>
      </div>
    </div>
    <div className="b41v-drawing" data-story-diagram>
      {showFill ? <>
        <div className="b41v-rotation-status">
          <div><b>보관본 0개에서 시작</b> · <strong>9 MiB마다 순환</strong></div>
          <span className="story-role-evidence">이해용 예시 · 재생 시간은 축약 · 실제 검사는 하루 1회</span>
        </div>
        <div className="b41v-controls">
          <div className="b41v-actions" role="group" aria-label={ui.playback}>
            <button type="button" className="b41v-action" disabled={fillPlayback.reduced}
              onClick={() => fillPlayback.dispatch({ type: fillPlaying ? 'pause' : fillAtEnd ? 'replay' : 'play' })}>
              {fillPlaying ? 'Ⅱ 일시정지' : fillPlayback.state.phase === 'paused' ? '▶ 재개' : fillAtEnd ? '▶ 다시 재생' : '▶ 채우기 재생'}
            </button>
            <button type="button" className="b41v-action b41v-action-secondary" disabled={fillAtEnd}
              onClick={() => fillPlayback.dispatch({ type: 'step' })}>{ui.step}</button>
            <button type="button" className="b41v-action b41v-action-secondary"
              onClick={() => fillPlayback.dispatch({ type: 'reset' })}>{ui.reset}</button>
          </div>
          {fillPlayback.reduced && <span className="b41v-control-label">{ui.reduced}</span>}
          <span className="story-role-sub">채움과 순환을 번갈아 20단계로 보여 줍니다. 10번째 순환에서 처음으로 .9가 삭제됩니다.</span>
        </div>
        <FillDiagram fill={fill}/>
        <details className="b41v-detail">
          <summary>운영 환경의 실제 검증 · 순환 미발생</summary>
          <OperationEvidence/>
        </details>
      </> : mode === 'isolated' ? <>
        <div className="b41v-rotation-status">
          <div><b className="story-role-code-key">{number.format(result.bytes)} B</b> · <strong className={result.rotated ? 'b41v-text-warn' : 'b41v-text-ok'}>{resultLabel(result)}</strong></div>
          <span className="story-role-evidence">{rotationCopy.direct} · 9 MiB 경계 검증</span>
        </div>
        <meter className="b41v-rotation-meter" aria-label="로그 크기" max={10 * 1024 * 1024} high={rotationBoundary} value={result.bytes}/>
        <div className="b41v-controls">
          <div className="b41v-actions" role="group" aria-label={ui.playback}>
            <button type="button" className="b41v-action" disabled={reduced || !result.rotated}
              onClick={() => dispatch({ type: playing ? 'pause' : atEnd ? 'replay' : 'play' })}>
              {playing ? 'Ⅱ 일시정지' : state.phase === 'paused' ? '▶ 재개' : '▶ 순환 재생'}
            </button>
            <button type="button" className="b41v-action b41v-action-secondary" disabled={!result.rotated || atEnd}
              onClick={() => dispatch({ type: 'step' })}>{ui.step}</button>
            <button type="button" className="b41v-action b41v-action-secondary" disabled={!result.rotated}
              onClick={() => dispatch({ type: 'reset' })}>{ui.reset}</button>
          </div>
          {reduced && <span className="b41v-control-label">{ui.reduced}</span>}
          <span className="story-role-sub">재생은 오래된 보관본 삭제부터 새 활성 로그 생성까지 이동 순서를 강조합니다.</span>
        </div>
        <RotationDiagram result={result} step={state.step}/>
        <details className="b41v-detail">
          <summary>운영 환경의 실제 검증 · 순환 미발생</summary>
          <OperationEvidence/>
        </details>
      </> : <OperationEvidence/>}
      <p className="b41v-sr-only" role="status">{status}</p>
    </div>
  </>;
}
