import { Link, useSearchParams } from 'react-router-dom';
import LearningFocusNav from '../missionUI/LearningFocusNav';
import MissionStoryOverview from '../missionUI/MissionStoryOverview';
import { PresentationSurface, PresentationThemeSelector } from '../missionUI/PresentationTheme';
import { acts, sceneIds, scenes } from './copy';
import { intro } from './screenCopy';
import { b41StoryPath } from './paths';
import ScreenText from './ScreenText';
import SceneFrame from './SceneFrame';
import Scene01 from './scenes/Scene01';
import Scene02 from './scenes/Scene02';
import Scene03 from './scenes/Scene03';
import Scene04 from './scenes/Scene04';
import Scene05 from './scenes/Scene05';
import Scene06 from './scenes/Scene06';
import Scene07 from './scenes/Scene07';
import Scene08 from './scenes/Scene08';
import Scene09 from './scenes/Scene09';
import Scene10 from './scenes/Scene10';
import Scene11 from './scenes/Scene11';
import Scene12 from './scenes/Scene12';
import Scene13 from './scenes/Scene13';
import './pilot.css';

const links = scenes.map(scene => ({ ...scene, href: b41StoryPath + '?scene=' + scene.id }));
const visuals = {
  1: Scene01, 2: Scene02, 3: Scene03, 4: Scene04, 5: Scene05, 6: Scene06, 7: Scene07,
  8: Scene08, 9: Scene09, 10: Scene10, 11: Scene11, 12: Scene12,
  13: () => <Scene13 storyPath={b41StoryPath}/>,
};

function Orientation() {
  return <div className="b41-orientation">
    <h2>과제의 목적</h2>
    <p>{intro.purpose}</p>
    <h2>확인한 공식 필수 요구사항</h2>
    <p>Notion 미션 문서 정리 기준, 과제 원문 전체는 확인하지 못함</p>
    <ol>{intro.requirements.map((item, index) => <li key={index}><ScreenText copy={item}/></li>)}</ol>
    <h2>학습 목표</h2>
    <ol>{intro.goals.map((goal, index) => <li key={index}><ScreenText copy={goal}/></li>)}</ol>
    <h2>작업의 네 가지 유형</h2>
    <p>{intro.workTypesLead}</p>
    <ul className="b41-worktypes">{intro.workTypes.map(type => <li key={type.label}>
      <b className="b41-worktype">{type.label}</b> {type.title} ({type.steps}) — {type.detail}
    </li>)}</ul>
    <h2>단계 구성</h2>
    <nav className="b41-intro-toc" aria-label="Scene 목차">
      {acts.map(({ id }, index) => <section key={id}>
        <h3>{intro.partTitles[index]}</h3>
        <ol>{links.filter(link => link.part === id).map(({ id: scene, step, title, href }) =>
          <li key={scene}><Link to={href}>STEP {step} · {title}</Link>
            {step !== null && <span className="b41-worktype">{intro.stepTypes[step]}</span>}</li>)}</ol>
      </section>)}
      <section>
        <h3>{intro.partTitles[4]}</h3>
        <ol><li><Link to={links[12].href}>{links[12].title}</Link></li></ol>
      </section>
    </nav>
  </div>;
}

export default function B41Story() {
  const [params] = useSearchParams();
  const requested = params.get('scene');
  const scene = sceneIds.find(id => String(id) === requested);
  if (scene !== undefined) {
    const index = scene - 1;
    const Visual = visuals[scene];
    const closing = scene === 13;
    return <PresentationSurface>
      <div className="b41-pilot b41-lecture">
        <LearningFocusNav missionId="main-m07" active="story">
          <Link to={b41StoryPath}>강의 소개 보기</Link>
          <PresentationThemeSelector/>
        </LearningFocusNav>
        <SceneFrame scene={links[index]} previous={links[index - 1]}
          next={closing ? { href: b41StoryPath } : links[index + 1]} nextLabel={closing ? '강의 소개로 →' : undefined}>
          <Visual/>
        </SceneFrame>
      </div>
    </PresentationSurface>;
  }

  return <div className="b41-pilot b41-intro">
    <LearningFocusNav missionId="main-m07" active="story"/>
    <MissionStoryOverview missionCode={intro.code} title={intro.title} subtitle={intro.description}
      question={intro.question} scenes={[]} openOrientation orientation={<Orientation/>}
      entryActions={<Link className="mission-story-start" to={links[0].href}>강의 시작하기 →</Link>}/>
  </div>;
}
