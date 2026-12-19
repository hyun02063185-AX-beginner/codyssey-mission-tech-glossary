import { Link, useSearchParams } from 'react-router-dom';
import LearningFocusNav from '../missionUI/LearningFocusNav';
import MissionStoryOverview from '../missionUI/MissionStoryOverview';
import { PresentationSurface, PresentationThemeSelector } from '../missionUI/PresentationTheme';
import { acts, requirementSources, sceneIds, scenes } from './copy';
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
import './b41Story.css';

const links = scenes.map(scene => ({ ...scene, href: b41StoryPath + '?scene=' + scene.id }));
const visuals = {
  1: Scene01, 2: Scene02, 3: Scene03, 4: Scene04, 5: Scene05, 6: Scene06, 7: Scene07,
  8: Scene08, 9: Scene09, 10: Scene10, 11: Scene11, 12: Scene12,
  13: () => <Scene13 storyPath={b41StoryPath}/>,
};

function Orientation() {
  return <div className="b41v-orientation">
    <h2>미션의 출발점</h2>
    <div className="b41v-intro-flow" aria-label="제공 자료에서 운영 환경 구축까지">
      <section>
        <h3>교육기관 제공</h3>
        <ul><li>기능 요구사항 문서</li><li>Agent 실행 프로그램</li></ul>
      </section>
      <span className="b41v-flow-arrow" aria-hidden="true">→</span>
      <section>
        <h3>교육생 구현 · STEP 0~9</h3>
        <ul><li>Linux 운영 환경 · 네트워크 보안</li><li>사용자 및 접근 권한 · 실행 환경 설정</li><li>모니터링 프로그램 <code>monitor.sh</code> 직접 개발</li></ul>
      </section>
      <span className="b41v-flow-arrow" aria-hidden="true">→</span>
      <section>
        <h3>기존 Linux 도구 · STEP 10~11</h3>
        <ul><li>cron · 매분 점검 실행</li><li>logrotate · 로그 파일 관리</li></ul>
      </section>
    </div>
    <p>{intro.workTypesLead}</p>
    <div className="b41v-intro-verify"><b>구축 완료 이후 → 실습안내서</b> · Ubuntu 환경의 설정과 동작을 직접 검증합니다.</div>
    <h2>과제의 목적</h2>
    <p>{intro.purpose}</p>
    <h2>확인한 공식 필수 요구사항</h2>
    <p>기존 요구사항 정합성 문서와 수행 내역서 기준, 과제 원문 전체는 확인하지 못함</p>
    <div className="b41v-intro-sources">{requirementSources.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noreferrer">{label} ↗</a>)}</div>
    <ol>{intro.requirements.map((item, index) => <li key={index}><ScreenText copy={item}/></li>)}</ol>
    <h2>학습 목표</h2>
    <ol>{intro.goals.map((goal, index) => <li key={index}><ScreenText copy={goal}/></li>)}</ol>
    <h2>단계 구성</h2>
    <nav className="b41v-intro-toc" aria-label="Scene 목차">
      {acts.map(({ id }, index) => <section key={id}>
        <h3>{intro.partTitles[index]}</h3>
        <ol>{links.filter(link => link.part === id).map(({ id: scene, step, title, href }) =>
          <li key={scene}><Link to={href}>STEP {step} · {title}</Link>
            {step !== null && <span className="b41v-worktype">{intro.stepTypes[step]}</span>}</li>)}</ol>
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
    const Visual = visuals[scene];
    return <PresentationSurface>
      <div className="mission-story-shell b41v-story">
        <LearningFocusNav missionId="main-m07" active="story">
          <PresentationThemeSelector/>
        </LearningFocusNav>
        <SceneFrame id={scene}><Visual key={scene}/></SceneFrame>
      </div>
    </PresentationSurface>;
  }

  return <div className="b41v-intro">
    <LearningFocusNav missionId="main-m07" active="story"/>
    <MissionStoryOverview missionCode={intro.code} title={intro.title} subtitle={intro.description}
      question={intro.question} scenes={[]} pcRecommendation openOrientation orientation={<Orientation/>}
      entryActions={<Link className="mission-story-start" to={links[0].href}>강의 시작하기 →</Link>}/>
  </div>;
}
