import { useState } from 'react';
import { Link } from 'react-router-dom';
import { recapPrompts } from '../screenCopy';
import { placement, sceneSentences } from '../placement';
import ScreenText from '../ScreenText';
import { recapSelection, type RecapChoice } from '../simulation';
import ServerDiagram from './ServerDiagram';

const topics = [
  { id: '1', mark: '①' }, { id: '2', mark: '②' },
  { id: '3', mark: '③' }, { id: '4', mark: '④' },
] as const;
const { recap } = placement[13];
const choices = [{ id: 'all', mark: '전체' }, ...topics] as const;

export default function Scene13({ storyPath }: { storyPath: string }) {
  const [choice, setChoice] = useState<RecapChoice>('all');
  const selected = recapSelection(choice);
  return <>
    <div className="b41v-controls">
      <div className="b41v-control-set b41v-recap-choice">
        <span className="b41v-control-label">함께 볼 곳</span>
        <div className="b41v-seg" role="group" aria-label="함께 볼 곳">
          {choices.map(({ id, mark }) => <button type="button" key={id} aria-pressed={choice === id}
            onClick={() => setChoice(id)}>{mark}</button>)}
        </div>
      </div>
      <p className="b41v-control-label">칸 오른쪽 표시 — 직접 설정 · 제공 Agent · 직접 개발 · 기존 도구(인트로의 작업 유형)</p>
    </div>
    <div className="b41v-recap">
      <div className="b41v-static-drawing">
        <ServerDiagram completed selected={selected}/>
        <ServerDiagram narrow completed selected={selected}/>
      </div>
      <ol className="b41v-flow b41v-recap-flow" aria-label="전체 서버 운영 흐름">
        {['보안 환경 구축', 'Agent 실행', 'monitor.sh 상태 점검', 'cron 반복 실행', 'monitor.log 누적', 'logrotate 로그 관리'].map(label =>
          <li key={label}><b>{label}</b></li>)}
      </ol>
      <aside aria-labelledby="b41v-recap-heading">
        <h2 id="b41v-recap-heading" className="story-role-key">{recap && <ScreenText copy={sceneSentences(13)[recap]}/>}</h2>
        <ol className="b41v-recap-topics">
          {topics.map(({ id, mark }, index) => <li key={id} data-recap-topic={id}>
            <h3 className="story-role-sub">{mark} <ScreenText copy={recapPrompts[index]}/></h3>
            <div className="b41v-recap-links">
              {recapSelection(id)?.map(step => <Link key={step} className="b41v-nav"
                to={storyPath + '?scene=' + (step + 1)}>← 장면 {step + 1}</Link>)}
            </div>
          </li>)}
        </ol>
      </aside>
    </div>
  </>;
}
