import { learning } from './learningV08';
import type { FlowPosition } from './parseLearningV08';

const tones = { user: 'user', git: 'git', context: 'python', request: 'python',
  inside: 'ai', response: 'python', verify: 'python', judge: 'user' };
const indexOf = (id: FlowPosition['stage']) => learning.flow.findIndex(stage => stage.id === id);

export default function B32FlowStripV08({ position, scene, total, hideCount = false }: {
  position: FlowPosition; scene: number; total: number; hideCount?: boolean;
}) {
  const current = indexOf(position.stage);
  const stage = learning.flow[current];
  const matchesTick = (text: string) => text.replace(/[←→]/g, '').trim() === position.tick;
  const inside = '외부 AI 안 · 개념 시뮬레이션';
  const compact = stage.id === 'inside' ? inside : [stage.number + ' ' + stage.name, stage.ticks.find(matchesTick)].filter(Boolean).join(' · ');
  const count = '장면 ' + scene + ' / ' + total;
  const state = (index: number) => index < current ? 'done' : index === current ? 'now' : 'todo';
  return <div className="flow" role="group" data-stage={stage.id} data-tick={position.tick}
    aria-label={['처리 흐름', '지금 ' + compact, count].join(' · ')}>
    <ol aria-hidden="true">
      {learning.flow.map((item, index) => <li key={item.id} className={item.id === 'inside' ? 'ai-gap' : undefined}>
        {item.id === 'inside' ? <span className={'aiseg ' + state(index)}>{inside}{index === current && ' · 지금'}</span>
          : <span className={'st ' + state(index)} data-tone={tones[item.id]}>
            <span className="nm">{item.number} {item.name}</span>
            {item.ticks.length > 0 && <span className="sub">{item.ticks.map(tick =>
              <span className={index === current && matchesTick(tick) ? 'on' : undefined} key={tick}>{tick}</span>)}</span>}
          </span>}
        {index < learning.flow.length - 1 && <span className="arrow">›</span>}
      </li>)}
      {!hideCount && <li className="count">{count}</li>}
    </ol>
    <div className="mobile-line" aria-hidden="true">
      <span className="dots">{learning.flow.filter(item => item.id !== 'inside').map(item => <i key={item.id} className={state(indexOf(item.id))}/>)}</span>
      <strong>{compact}</strong>{!hideCount && <span>{count}</span>}
    </div>
  </div>;
}
