import { CurrentSource } from '../Provenance';
import { rotationCopy, rotationFillMessage, ui } from '../copy';
import { rotationBoundary, rotationFill, rotationFillLastStep } from '../simulation';
import { usePlayback } from '../usePlayback';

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
  const { state, dispatch, reduced, lastStep } = usePlayback(rotationFillLastStep);
  const fill = rotationFill(state.step);
  const playing = state.phase === 'playing';
  const atEnd = state.step === lastStep;
  return <>
    <CurrentSource>{rotationCopy.fillSource}</CurrentSource>
    <div className="b41v-rotation-policy">
      <div><b className="story-role-code-key">logrotate.timer</b><span>하루 한 번 → 크기 검사</span></div>
      <div><b className="story-role-code-key">size 9M</b><span>9 MiB · 9,437,184 B 이상</span></div>
      <div><b className="story-role-code-key">rotate 9</b><span>보관본 9개 + 활성 1개 = 최대 10개</span></div>
    </div>
    <div className="b41v-drawing" data-story-diagram>
      <div className="b41v-rotation-status">
        <div><b>보관본 0개에서 시작</b> · <strong>하루 한 번 검사하여 9 MiB 이상이면 순환</strong></div>
        <span className="story-role-evidence">이해용 예시 · 재생 시간 축약</span>
      </div>
      <div className="b41v-controls">
        <div className="b41v-actions" role="group" aria-label={ui.playback}>
          <button type="button" className="b41v-action" disabled={reduced}
            onClick={() => dispatch({ type: playing ? 'pause' : atEnd ? 'replay' : 'play' })}>
            {playing ? 'Ⅱ 일시정지' : state.phase === 'paused' ? '▶ 재개' : atEnd ? '▶ 다시 재생' : '▶ 채우기 재생'}
          </button>
          <button type="button" className="b41v-action b41v-action-secondary" disabled={atEnd}
            onClick={() => dispatch({ type: 'step' })}>{ui.step}</button>
          <button type="button" className="b41v-action b41v-action-secondary"
            onClick={() => dispatch({ type: 'reset' })}>{ui.reset}</button>
        </div>
        {reduced && <span className="b41v-control-label">{ui.reduced}</span>}
      </div>
      <FillDiagram fill={fill}/>
      <p className="story-role-sub">실습 STEP 11 · 1 KiB 테스트 로그로 직접 순환을 시연하며 운영 로그·설정·타이머는 그대로 유지합니다.</p>
      <details className="b41v-detail">
        <summary>운영 환경의 실제 검증 · 순환 미발생</summary>
        <OperationEvidence/>
      </details>
      <p className="b41v-sr-only" role="status">순환 {fill.rotations}회 · 파일 {fill.files}개. {rotationFillMessage(fill)}</p>
    </div>
  </>;
}
