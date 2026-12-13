import { useState } from 'react';
import { acts, ui } from '../copy';
import { commandView, commandZones, type CommandView } from '../simulation';
import { usePlayback } from '../usePlayback';
import ServerDiagram from './ServerDiagram';

const commandSteps = [
  '교육장 Mac의 터미널에서 명령을 입력합니다.',
  'OrbStack이 전달하고 Ubuntu b4-lab에서 실행합니다. sudo도 여기서 사용합니다.',
  '실행 결과가 Mac 터미널 화면으로 돌아옵니다.',
] as const;

export default function Scene01() {
  const [view, setView] = useState<CommandView>('all');
  const { state, dispatch, reduced, lastStep } = usePlayback(commandSteps.length);
  const selected = view === 'all' ? null : acts.filter(part => commandView(view).includes(part.id))
    .flatMap(({ start, end }) => Array.from({ length: end - start + 1 }, (_, index) => start + index));
  const playing = state.phase === 'playing';
  const atEnd = state.step === lastStep;

  function selectView(next: CommandView) {
    if (next === view) return;
    setView(next);
    if (playing) dispatch({ type: 'reset' });
  }

  return <>
    <div className="b41v-controls">
      <div className="b41v-control-set b41v-command-choice">
        <span className="b41v-control-label">보기</span>
        <div className="b41v-seg b41v-command-views" role="group" aria-label="파트 보기">
          <button type="button" aria-pressed={view === 'all'} onClick={() => selectView('all')}>전체</button>
          {commandZones.map((zone, index) => <button type="button" key={zone} aria-pressed={view === zone}
            onClick={() => selectView(zone)}>{acts[index].title}</button>)}
        </div>
      </div>
      <div className="b41v-actions" role="group" aria-label={ui.playback}>
        <button className="b41v-action" type="button" disabled={reduced || atEnd}
          onClick={() => dispatch({ type: playing ? 'pause' : 'play' })}>
          {playing ? 'Ⅱ 일시정지' : state.phase === 'paused' ? '▶ 재개' : '▶ 명령 전달 보기'}
        </button>
        <button className="b41v-action b41v-action-secondary" type="button" disabled={atEnd}
          onClick={() => dispatch({ type: 'step' })}>{ui.step}</button>
        <button className="b41v-action b41v-action-secondary" type="button"
          onClick={() => dispatch({ type: 'reset' })}>{ui.reset}</button>
      </div>
      {reduced && <p className="b41v-control-label">{ui.reduced}</p>}
    </div>
    <div className="b41v-static-drawing" data-command-step={state.step}>
      <ServerDiagram selected={selected} commandStep={state.step}/>
      <ServerDiagram narrow selected={selected} commandStep={state.step}/>
      <p className="b41v-sr-only" role="status">{commandSteps[state.step - 1]}</p>
    </div>
  </>;
}
