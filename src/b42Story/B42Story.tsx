import { useCallback, useEffect, useRef, type MouseEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import LearningFocusNav from '../missionUI/LearningFocusNav';
import MissionStoryOverview from '../missionUI/MissionStoryOverview';
import { PresentationSurface } from '../missionUI/PresentationTheme';
import { B42Frame, StoryContents } from './B42Frame';
import { introCopy } from './introCopy';
import { resolveScreen, screenHref, type ScreenId } from './navigation';
import { b42StoryPath } from './paths';
import { Tag } from './screenCopy';
import { FirstRunScene } from './FirstRunScene';
import { MemoryScene } from './MemoryScene';
import { CpuScene } from './CpuScene';
import { DeadlockScene } from './DeadlockScene';
import { RebootScene, SamplingScene, ProcessScene, ThreadsScene, RunsScene, MonitoringScene } from './setupVisuals';
import { MemoryCycleScene, HeapRssScene, MemoryExitScene, CpuBeforeAfterScene } from './memoryCpuVisuals';
import { Sim2Scene } from './Sim2Scene';
import { LockScene, DeadlockEvidenceScene, DeadlockBeforeAfterScene } from './deadlockVisuals';
import { FailureMatrixScene, ReportScene, ObservationScene } from './caseSummaryVisuals';
import { SchedulingEvidenceScene, SchedulingModelScene, ScheduleTradeoffsScene } from './schedulingVisuals';
import { WorkTypes } from './visualLayout';
import '../b41Pilot/pilot.css';
import './story.css';

const visuals = {
  '1-1': RebootScene, '1-2': SamplingScene,
  '2-1': ProcessScene, '2-2': ThreadsScene,
  '3-1': RunsScene, '3-2': MonitoringScene, '3-3': FirstRunScene,
  '4-1': MemoryCycleScene, '4-2': HeapRssScene, '4-3': MemoryExitScene, '4-4': MemoryScene,
  '5-1': Sim2Scene, '5-2': CpuScene, '5-3': CpuBeforeAfterScene,
  '6-1': LockScene, '6-2': DeadlockScene, '6-3': DeadlockEvidenceScene, '6-4': DeadlockBeforeAfterScene,
  '7-1': FailureMatrixScene, '7-2': ReportScene, '7-3': ObservationScene,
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
  const id = resolveScreen(params.get('screen'));
  const root = useRef<HTMLDivElement>(null);
  const keyboardArrival = useRef(false);
  const focusNext = useCallback(() => { keyboardArrival.current = true; }, []);

  function rememberNavigation(event: MouseEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!(link instanceof HTMLAnchorElement) || link.target) return;
    const url = new URL(link.href);
    if (url.origin !== window.location.origin) return;
    const route = url.hash.startsWith('#/') ? new URL(url.hash.slice(1), url.origin) : url;
    if (route.pathname.toLowerCase() !== b42StoryPath.toLowerCase()) return;
    const destination = resolveScreen(route.searchParams.get('screen'));
    keyboardArrival.current = event.detail === 0 && destination !== id;
  }

  useEffect(() => {
    window.scrollTo(0, 0);
    if (keyboardArrival.current) {
      keyboardArrival.current = false;
      const heading = root.current?.querySelector('h1');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    }
  }, [id]);

  if (id !== null) {
    const Visual = visuals[id];
    return <PresentationSurface>
      <div className="b42-story b41-lecture" ref={root} onClickCapture={rememberNavigation}>
        <LearningFocusNav missionId="main-m08" active="story" />
        <B42Frame id={id} focusNext={focusNext}>
          <Visual />
        </B42Frame>
      </div>
    </PresentationSurface>;
  }

  return <div className="b42-story b42-overview" ref={root} onClickCapture={rememberNavigation}>
    <LearningFocusNav missionId="main-m08" active="story" />
    <MissionStoryOverview missionCode={introCopy.code} title={introCopy.title} subtitle={introCopy.lead}
      question={introCopy.question} scenes={[]} openOrientation orientation={<Orientation />}
      entryActions={<Link className="mission-story-start" to={screenHref('1-1')}>강의 시작하기 →</Link>} />
  </div>;
}
