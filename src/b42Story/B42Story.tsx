import { Navigate, Link, useSearchParams } from 'react-router-dom';
import LearningFocusNav from '../missionUI/LearningFocusNav';
import MissionStoryOverview from '../missionUI/MissionStoryOverview';
import { PresentationSurface, PresentationThemeSelector } from '../missionUI/PresentationTheme';
import { B42Frame, StoryContents } from './B42Frame';
import { introCopy } from './introCopy';
import { resolveLocation, screenHref, type ScreenId } from './navigation';
import { Tag } from './screenCopy';
import { mainVisuals } from './mainVisuals';
import { SchedulingEvidenceScene, SchedulingModelScene, ScheduleTradeoffsScene } from './schedulingVisuals';
import { WorkTypes } from './visualLayout';
import './b42Story.css';

const visuals = {
  ...mainVisuals,
  'SQ-1': SchedulingEvidenceScene, 'SQ-2': SchedulingModelScene, 'SQ-3': ScheduleTradeoffsScene,
} satisfies Record<ScreenId, () => React.ReactNode>;

function Orientation() {
  return <div className="b42-orientation">
    <h2>학습 목표 <Tag>공식</Tag></h2>
    <ol>{introCopy.goals.map(goal => <li key={goal}>{goal}</li>)}</ol>
    <h2>강의 흐름</h2>
    <p>{introCopy.flow}</p>
    <h2>이번 미션에서 하는 일의 종류</h2>
    <WorkTypes />
    <h2>목차</h2>
    <StoryContents />
  </div>;
}

export default function B42Story() {
  const [params] = useSearchParams();
  const { id, params: canonical } = resolveLocation(params);
  if (params.toString() !== canonical.toString()) {
    return <Navigate to={screenHref(null) + (canonical.size ? '?' + canonical : '')} replace/>;
  }

  if (id !== null) {
    const Visual = visuals[id];
    return <PresentationSurface>
      <div className="mission-story-shell b42v-story">
        <LearningFocusNav missionId="main-m08" active="story">
          <PresentationThemeSelector/>
        </LearningFocusNav>
        <B42Frame id={id}><Visual key={id}/></B42Frame>
      </div>
    </PresentationSurface>;
  }

  return <div className="b42-story b42-overview">
    <LearningFocusNav missionId="main-m08" active="story" />
    <MissionStoryOverview missionCode={introCopy.code} title={introCopy.title} subtitle={introCopy.lead}
      question={introCopy.question} scenes={[]} pcRecommendation openOrientation orientation={<Orientation />}
      entryActions={<Link className="mission-story-start" to={screenHref('1')}>강의 시작하기 →</Link>} />
  </div>;
}
