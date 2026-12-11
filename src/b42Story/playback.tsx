import type { usePlayback } from '../b41Pilot/usePlayback';

export function playbackAvailability(step: number, lastStep: number, reduced: boolean) {
  const canAdvance = step < lastStep;
  return { canAdvance, canPlay: canAdvance && !reduced };
}

export function PlaybackControls({ playback, onReset }: {
  playback: ReturnType<typeof usePlayback>;
  onReset?: () => void;
}) {
  const { state, dispatch, reduced, lastStep } = playback;
  const { canAdvance, canPlay } = playbackAvailability(state.step, lastStep, reduced);
  const playing = state.phase === 'playing';

  return <div className="b42-playback">
    <div className="b41-actions" role="group" aria-label="단계 재생">
      <button className="b41-action b41-action-secondary" type="button" disabled={!canAdvance}
        onClick={() => dispatch({ type: 'step' })}>한 단계</button>
      <button className="b41-action" type="button" disabled={!canPlay}
        onClick={() => dispatch({ type: playing ? 'pause' : 'play' })}>
        {playing ? 'Ⅱ 일시정지' : '▶ 재생'}
      </button>
      <button className="b41-action b41-action-secondary" type="button" disabled={!canAdvance}
        onClick={() => dispatch({ type: 'jump', step: lastStep })}>끝으로</button>
      <button className="b41-action b41-action-secondary" type="button"
        onClick={() => {
          dispatch({ type: 'reset' });
          onReset?.();
        }}>초기화</button>
    </div>
    {reduced && <p className="b41-control-label">동작 줄이기 설정으로 자동 재생을 끕니다. 한 단계와 끝으로는 사용할 수 있습니다.</p>}
  </div>;
}
