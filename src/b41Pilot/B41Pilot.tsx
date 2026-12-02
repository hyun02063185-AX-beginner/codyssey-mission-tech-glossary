import { Link, useSearchParams } from 'react-router-dom';
import LearningFocusNav from '../missionUI/LearningFocusNav';
import MissionStoryOverview, { type MissionStorySceneLink } from '../missionUI/MissionStoryOverview';
import { PresentationSurface, PresentationThemeSelector } from '../missionUI/PresentationTheme';
import { intro, sceneCopy, scenes, ui, type PilotSceneId } from './copy';
import SceneFrame from './SceneFrame';
import { SceneVisual } from './SceneVisuals';
import Scene01 from './scenes/Scene01';
import Scene02 from './scenes/Scene02';
import Scene03 from './scenes/Scene03';
import Scene04 from './scenes/Scene04';
import Scene05 from './scenes/Scene05';
import Scene06 from './scenes/Scene06';
import Scene07 from './scenes/Scene07';
import Scene08 from './scenes/Scene08';
import './pilot.css';

const previewPath = '/__preview/b41-p1';
const links: MissionStorySceneLink[] = scenes.map(({ id, title }) => ({
  id,
  label: id,
  title,
  ...(isPilotScene(id) ? { href: previewPath + '?scene=' + id } : { unavailable: ui.unavailable }),
}));
const activeLinks = links.flatMap(({ id, title, href }) => href ? [{ id, title, href }] : []);
const migratedScenes = {
  '1': Scene01, '2': Scene02, '3': Scene03, '4': Scene04, '5': Scene05, '6': Scene06,
  '7': Scene07, '8': Scene08,
};

function isPilotScene(id: string | null): id is PilotSceneId {
  return id !== null && Object.hasOwn(sceneCopy, id);
}

function Lecture({ scene }: { scene: PilotSceneId }) {
  const index = activeLinks.findIndex(link => link.id === scene);
  const Visual = scene === '9' ? SceneVisual : migratedScenes[scene];
  return <SceneFrame scene={scene} title={activeLinks[index].title}
    previous={activeLinks[index - 1]} next={activeLinks[index + 1]} svg={scene !== '9'}>
    <Visual/>
  </SceneFrame>;
}

export default function B41Pilot() {
  const [params] = useSearchParams();
  const requested = params.get('scene');
  if (isPilotScene(requested)) {
    return <PresentationSurface>
      <div className="b41-pilot b41-lecture">
        <LearningFocusNav missionId="main-m07" active="story">
          <Link to={previewPath}>강의 소개 보기</Link>
          <PresentationThemeSelector/>
        </LearningFocusNav>
        <Lecture scene={requested}/>
      </div>
    </PresentationSurface>;
  }

  return <div className="b41-pilot">
    <LearningFocusNav missionId="main-m07" active="story"/>
    <MissionStoryOverview missionCode={intro.code} title={intro.title} subtitle={ui.local}
      question={intro.question} scenes={links}
      orientation={<><ol>{intro.goals.map(goal => <li key={goal}>{goal}</li>)}</ol><p>{intro.flow}</p></>}/>
  </div>;
}
