import { useState } from 'react';
import { Link } from 'react-router-dom';
import { recapPrompts } from '../screenCopy';
import ScreenText from '../ScreenText';
import { recapSelection, type RecapChoice } from '../simulation';
import ServerDiagram from './ServerDiagram';

const topics = [
  { id: '1', mark: '①' }, { id: '2', mark: '②' },
  { id: '3', mark: '③' }, { id: '4', mark: '④' },
] as const;
const choices = [{ id: 'all', mark: '전체' }, ...topics] as const;

export default function Scene13({ previewPath }: { previewPath: string }) {
  const [choice, setChoice] = useState<RecapChoice>('all');
  const selected = recapSelection(choice);
  return <>
    <div className="b41-stage-controls">
      <div className="b41-control-set b41-recap-choice">
        <span className="b41-control-label">함께 볼 곳</span>
        <div className="b41-seg" role="group" aria-label="함께 볼 곳">
          {choices.map(({ id, mark }) => <button type="button" key={id} aria-pressed={choice === id}
            onClick={() => setChoice(id)}>{mark}</button>)}
        </div>
      </div>
      <p className="b41-control-label">칸 오른쪽 표시 — 직접 설정 · 제공 Agent · 직접 개발 · 기존 도구(인트로의 작업 유형)</p>
    </div>
    <div className="b41-recap">
      <div className="b41-static-drawing">
        <ServerDiagram completed selected={selected}/>
        <ServerDiagram narrow completed selected={selected}/>
      </div>
      <aside aria-label="스스로 설명하기">
        <ol className="b41-recap-topics">
          {topics.map(({ id, mark }, index) => <li key={id} data-recap-topic={id}>
            <h2>{mark} <ScreenText copy={recapPrompts[index]}/></h2>
            <div className="b41-recap-links">
              {recapSelection(id)?.map(step => <Link key={step} className="b41-nav"
                to={previewPath + '?scene=' + (step + 1)}>← 장면 {step + 1}</Link>)}
            </div>
          </li>)}
        </ol>
      </aside>
    </div>
  </>;
}
