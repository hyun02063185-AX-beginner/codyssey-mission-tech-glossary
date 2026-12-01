import type {ReactNode} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import './missionStoryOverview.css';

export type MissionStorySceneLink={id:string;label:string;title:string}&(
  {href:string;unavailable?:never}|{href?:never;unavailable:string}
);
type Props={missionCode:string;title:string;subtitle?:string;question:string;orientation:ReactNode;entryActions?:ReactNode;openOrientation?:boolean;scenes:readonly MissionStorySceneLink[]};
/** Shared lecture entrance only. Scene content and navigation contracts stay mission owned. */
export default function MissionStoryOverview({missionCode,title,subtitle,question,orientation,entryActions,openOrientation,scenes}:Props){
  const first = scenes.find(scene => scene.href);
  return <article className="mission-story-overview" aria-labelledby="mission-story-overview-title">
    <header className="mission-story-overview-heading"><p className="eyebrow">미션 스토리 · {missionCode}</p><h1 id="mission-story-overview-title">{missionCode} — {title}</h1>{subtitle&&<p className="mission-story-overview-subtitle">{subtitle}</p>}<p className="mission-story-overview-question">{question}</p>
      <details className="mission-story-orientation" open={openOrientation}><summary>학습 목표와 강의 흐름</summary>{orientation}</details>
    </header>
    {entryActions}
    {first?.href&&<Link className="mission-story-start" to={first.href}>강의 시작하기 →</Link>}
    <nav className="mission-story-scenes" aria-label="Scene 목차"><ol>{scenes.map((scene,index)=><li key={scene.id}>
      {scene.href ? <Link to={scene.href}><span>{scene.label}</span><b>{scene.title}</b><small>{index+1} / {scenes.length}</small></Link>
        : <div className="mission-story-scene-unavailable" aria-disabled="true"><span>{scene.label}</span><b>{scene.title}</b><small>{scene.unavailable}</small></div>}
    </li>)}</ol></nav>
  </article>;
}
/** Compact navigation while a diagram lecture is running; never repeats the overview grid. */
export function MissionStoryScenePicker({scenes,current,overviewHref}:{scenes:readonly MissionStorySceneLink[];current:string;overviewHref:string}){
  const navigate=useNavigate();
  return <nav className="mission-story-scene-picker" aria-label="강의 Scene 이동"><Link to={overviewHref}>← 강의 소개</Link><label>Scene 선택 <select aria-label="Scene 선택" value={current} onChange={event=>{const scene=scenes.find(item=>item.id===event.target.value);if(scene?.href)navigate(scene.href);}}>{scenes.map(scene=><option key={scene.id} value={scene.id} disabled={!scene.href}>{scene.label} · {scene.title}{scene.unavailable && ` (${scene.unavailable})`}</option>)}</select></label></nav>;
}
