import { useState } from 'react';
import { usePlayback } from '../b41Pilot/usePlayback';
import { PlaybackControls } from './playback';
import { Tag } from './screenCopy';
import { advanceSim2, cpuModel, cpuSteps, initialSim2, type CpuSituation } from './sim2';
import { Legend } from './visualLayout';

export function Sim2Scene() {
  const [situation, setSituation] = useState(initialSim2.situation);
  const playback = usePlayback(cpuSteps);
  const { step } = playback.state;
  const model = cpuModel(situation, step);

  function choose(next: CpuSituation) {
    const updated = advanceSim2({ situation, playback: playback.state }, { type: 'situation', situation: next });
    if (updated.situation === situation) return;
    setSituation(updated.situation);
    playback.dispatch({ type: 'reset' });
  }

  return <>
    <div className="b41-stage-controls b42-stage-controls">
      <div className="b41-seg" role="group" aria-label="CPU 상황">
        <button type="button" aria-pressed={situation === 'A'} onClick={() => choose('A')}>A · CPU 1 / 작업 3</button>
        <button type="button" aria-pressed={situation === 'B'} onClick={() => choose('B')}>B · CPU 6 / 작업 1</button>
      </div>
      <PlaybackControls playback={playback} />
    </div>
    <figure className="b42-figure">
      <Legend><Tag>개념 모델</Tag> 실측값 아님 · 앱과 연결되지 않음 <Tag>계산</Tag> CPU 시간 비율</Legend>
      <p className="b42-graph-note">작업마다 스레드 하나가 계속 실행을 기다립니다. 다른 작업의 CPU 사용은 없으며 실행 시간은 고르게 배분한다고 가정합니다.</p>
      <div className="b42-model-layout">
        <table className="b42-cpu-grid" aria-label="논리 CPU별 실행과 대기">
          <thead><tr><th scope="col">논리 CPU</th>{model.slots.map((_, index) =>
            <th scope="col" key={index}>{index + 1}</th>)}</tr></thead>
          <tbody>
            {Array.from({ length: model.cores }, (_, core) => <tr key={core}>
              <th scope="row">CPU {core + 1}</th>
              {model.slots.map((slot, index) => <td key={index}
                className={slot && core === 0 ? 'b42-slot-running' : 'b42-slot-idle'}>
                {slot && (core === 0 ? <><b>{slot.job}</b><span>실행</span></> : '쉼')}
              </td>)}
            </tr>)}
            <tr><th scope="row">대기</th>{model.slots.map((slot, index) =>
              <td key={index} className={slot?.waiting.length ? 'b42-slot-wait' : 'b42-slot-idle'}>
                {slot && (slot.waiting.length ? slot.waiting.join('·') : '—')}
              </td>)}</tr>
          </tbody>
        </table>
        <div className="b42-model-result" aria-live="polite">
          <h2>CPU 사용률</h2>
          <p>{step} / {cpuSteps}칸</p>
          {model.results && <>
            <ul>{model.results.jobs.map(({ job, percent }) => <li key={job}>
              작업 {job} · 프로세스 CPU {Number(percent.toFixed(1))}%
            </li>)}</ul>
            <p>시스템 CPU {Number(model.results.system.toFixed(1))}%</p>
            <p className="b42-graph-note">프로세스 = 실행 칸 ÷ 시간 칸. 시스템 = 전체 실행 칸 ÷ (논리 CPU 수 × 시간 칸).</p>
          </>}
        </div>
      </div>
    </figure>
  </>;
}
