import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import LearningFocusNav from '../missionUI/LearningFocusNav';
import MissionStoryOverview, { MissionStoryScenePicker, type MissionStorySceneLink } from '../missionUI/MissionStoryOverview';
import { intro, sceneCopy, scenes, ui, type PilotSceneId } from './copy';
import { SceneVisual } from './SceneVisuals';
import YouAreHere from './YouAreHere';
import './pilot.css';

const previewPath = '/__preview/b41-p1';
const links: MissionStorySceneLink[] = scenes.map(({ id, title }) => ({
  id,
  label: id,
  title,
  ...(isPilotScene(id) ? { href: previewPath + '?scene=' + id } : { unavailable: ui.unavailable }),
}));

function isPilotScene(id: string | null): id is PilotSceneId {
  return id !== null && Object.hasOwn(sceneCopy, id);
}

export default function B41Pilot() {
  const [params] = useSearchParams();
  const requested = params.get('scene');
  const scene = isPilotScene(requested) ? requested : null;
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (scene) heading.current?.focus({ preventScroll: true });
  }, [scene]);

  const selected = scenes.find(({ id }) => id === scene);
  const copy = scene && sceneCopy[scene];

  return <div className="b41-pilot">
    <LearningFocusNav missionId="main-m07" active="story"/>
    {scene && copy && selected ? (
      <main className="b41-scene" data-b41-scene={scene}>
        <p className="b41-private">{ui.local}</p>
        <MissionStoryScenePicker scenes={links} current={scene} overviewHref={previewPath}/>
        <YouAreHere key={'location-' + scene} scene={scene} title={selected.title}/>
        <header className="b41-scene-heading">
          <p>{scene} · {selected.title}</p>
          <h1 tabIndex={-1} ref={heading}>{copy.question}</h1>
        </header>
        {scene !== '1' && <SceneVisual key={scene} scene={scene}/>}
        <p className="b41-message">{copy.message}</p>
        <details className="b41-evidence">
          <summary>{ui.evidence}</summary>
          <ul>{copy.evidence.map(([name, href]) =>
            <li key={name}><a href={href} target="_blank" rel="noreferrer">{name}</a></li>
          )}</ul>
        </details>
      </main>
    ) : (
      <MissionStoryOverview missionCode={intro.code} title={intro.title} subtitle={ui.local}
        question={intro.question} scenes={links}
        orientation={<><ol>{intro.goals.map(goal => <li key={goal}>{goal}</li>)}</ol><p>{intro.flow}</p></>}/>
    )}
  </div>;
}
