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
    <div className="b42v-controls b42-stage-controls">
      <div className="b42v-seg" role="group" aria-label="CPU 상황">
        <button type="button" aria-pressed={situation === 'A'} onClick={() => choose('A')}>A · CPU 1 / 작업 3</button>
        <button type="button" aria-pressed={situation === 'B'} onClick={() => choose('B')}>B · CPU 6 / 작업 1</button>
      </div>
      <PlaybackControls playback={playback} />
    </div>
    <figure className="b42-figure">
      <div className="b42v-model">
      <Legend><Tag>개념 모델</Tag> 실측값 아님 · 앱과 연결되지 않음 <Tag>계산</Tag> CPU 시간 비율 · 상황 {situation === 'A' ? 'A · 논리 CPU 1개 · 작업 3개' : 'B · 논리 CPU 6개 · 작업 1개'}</Legend>
      <p className="b42-graph-note">작업마다 스레드 하나가 계속 실행을 기다립니다. 다른 작업의 CPU 사용은 없으며 실행 시간은 고르게 배분한다고 가정합니다.</p>
      <div className="b42-model-layout">
        <table className="b42-cpu-grid" aria-label="논리 CPU별 실행과 대기">
          <thead><tr><th scope="col">시간 칸</th>{model.slots.map((_, index) =>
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
              작업 {job} · 프로세스 CPU <b>{Number(percent.toFixed(1))}%</b>
            </li>)}</ul>
            <p>시스템 CPU <span className="b42v-result">{Number(model.results.system.toFixed(1))}%</span></p>
            <p className="b42-graph-note">프로세스 = 실행 칸 ÷ 시간 칸. 시스템 = 전체 실행 칸 ÷ (논리 CPU 수 × 시간 칸).</p>
          </>}
        </div>
      </div>
      </div>
      <div className="b42v-measured b42v-selftest">
        <Tag>시험 입력</Tag><span>관제 도구 자체 시험 · 바쁜 반복문 합성 프로세스 · 논리 CPU 6개</span>
        <span>프로세스 기준 최대 <b>100.61</b></span><span>시스템 기준 최대 <b>17.11</b></span>
      </div>
    </figure>
  </>;
}
