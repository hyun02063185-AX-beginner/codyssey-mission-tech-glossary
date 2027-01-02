import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom';
import LearningFocusNav from '../missionUI/LearningFocusNav';
import MissionStoryOverview from '../missionUI/MissionStoryOverview';
import { PresentationSurface, PresentationThemeSelector } from '../missionUI/PresentationTheme';
import { B51Frame, StoryContents } from './B51Frame';
import { introCopy } from './introCopy';
import { resolveLocation, sceneGroups, screenHref, type ScreenId } from './navigation';
import './b51Story.css';

function Orientation() {
  return <div className="b51-orientation">
    <h2>학습 목표</h2>
    <ol>{introCopy.goals.map(goal => <li key={goal}>{goal}</li>)}</ol>
    <h2>강의 흐름</h2>
    <ul>{sceneGroups.map(group => <li key={group.id}><b>{group.title}</b> · {group.about}</li>)}</ul>
    <h2>목차</h2>
    <StoryContents/>
  </div>;
}

export default function B51Story() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { id, step, from, part, search } = resolveLocation(params);
  // 그림마다 마지막으로 본 단계와 고른 키를 기억한다. 사이드 퀘스트에서 돌아오면 그대로 열린다.
  const [steps, setSteps] = useState<Record<string, number>>({});
  const [picks, setPicks] = useState<Record<string, string>>({});
  const origin = useRef<{ id: ScreenId; top: number } | null>(null);

  // 단계 버튼은 기억을 바로 고치고 주소는 뒤따라 고친다(REPLACE). 링크나 뒤로 가기로 온 주소의 단계만 기억보다 앞선다.
  const { key } = useLocation();
  const type = useNavigationType();
  const [seen, setSeen] = useState<string>();
  const fromAddress = step !== undefined && type !== 'REPLACE' && seen !== key;
  useEffect(() => {
    if (!fromAddress || id === null) return;
    setSteps(old => ({ ...old, [id]: step }));
    setSeen(key);
  }, [fromAddress, id, key, step]);

  const stepOf = (figure: string) => figure !== id ? steps[figure] ?? 0
    : fromAddress ? step : steps[figure] ?? step ?? 0;
  const setStep = (figure: string, next: number) => {
    setSteps(old => ({ ...old, [figure]: next }));
    if (figure === id) navigate(screenHref(id, { step: next, from, part }), { replace: true });
  };

  if ((params.size ? '?' + params : '') !== search) return <Navigate to={screenHref(null) + search} replace/>;

  if (id !== null) {
    return <PresentationSurface>
      <div className="mission-story-shell b51-story">
        <LearningFocusNav missionId="main-m09" active="story">
          <PresentationThemeSelector/>
        </LearningFocusNav>
        <B51Frame id={id} from={from} part={part} origin={origin}
          stepOf={stepOf} setStep={setStep} picks={picks}
          setPick={(figure, key) => { setPicks(old => ({ ...old, [figure]: key })); setStep(figure, 0); }}/>
      </div>
    </PresentationSurface>;
  }

  return <div className="b51-overview">
    <LearningFocusNav missionId="main-m09" active="story"/>
    <MissionStoryOverview missionCode={introCopy.code} title={introCopy.title} subtitle={introCopy.lead}
      question={introCopy.summary} orientation={<Orientation/>} openOrientation pcRecommendation scenes={[]}
      entryActions={<Link className="mission-story-start" to={screenHref('I0')}>강의 시작하기 →</Link>}/>
  </div>;
}
