import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, useSearchParams } from 'react-router-dom';
import '../../src/styles.css';
import '../../src/repair.css';
import '../../src/missionUI/presentationTheme.css';
import MissionStoryOverview from '../../src/missionUI/MissionStoryOverview';
import StoryShell from '../../src/missionUI/StoryShell';
import './prototype.css';

const scenes = [
  { id: '1', label: '관찰', question: '표본에서 어떤 값을 읽을 수 있나요?', lead: '표본에 적힌 길이를 단위와 함께 읽습니다.', value: '12 cm', next: '다음에는 두 길이를 같은 단위로 비교합니다.' },
  { id: '2', label: '비교', question: '어느 표본이 더 긴가요?', lead: '두 길이를 센티미터 단위로 비교합니다.', value: '3 cm 차이', next: '다음에는 비교 결과를 한 문장으로 남깁니다.' },
  { id: '3', label: '정리', question: '비교한 결과를 어떻게 기록하나요?', lead: '어떤 표본을 비교했고 차이가 얼마였는지 적습니다.', value: '기록 완료', next: '강의 소개에서 세 단계의 흐름을 다시 확인할 수 있습니다.' },
];

function Prototype() {
  const [params, updateParams] = useSearchParams();
  const sceneIndex = Math.max(0, scenes.findIndex(item => item.id === params.get('scene')));
  const scene = scenes[sceneIndex];
  const theme = params.get('theme') === 'light' ? 'light' : 'dark';
  const themeQuery = theme === 'light' ? '&theme=light' : '';
  const sceneHref = (id: string) => `?scene=${id}${themeQuery}`;
  const introHref = `?view=intro${themeQuery}`;
  const groups = scenes.map(item => ({
    id: item.id, title: item.label, screenCount: 1,
    content: <><small>이 단계의 질문</small><Link to={sceneHref(item.id)}
      aria-current={scene.id === item.id ? 'page' : undefined}>{item.question}</Link></>,
  }));

  return <>
    <header className="mission-presentation prototype-bar" data-presentation-theme={theme}>
      <Link to={introHref}>공통 스토리 셸 검토</Link>
      <label>강의 화면 테마 <select aria-label="강의 화면 테마" value={theme} onChange={event => {
        const updated = new URLSearchParams(params);
        updated.set('theme', event.target.value);
        updateParams(updated);
      }}><option value="dark">Dark</option><option value="light">Light</option></select></label>
    </header>
    {params.get('view') === 'intro' ? <MissionStoryOverview
      missionCode="예시" title="표본 길이 비교" question="두 표본을 어떻게 비교할까요?"
      orientation={<p>값을 읽고 같은 단위로 비교한 뒤 결과를 기록합니다.</p>}
      scenes={scenes.map(item => ({ id: item.id, label: item.label, title: item.question, href: sceneHref(item.id) }))}
      pcRecommendation /> :
      <div className="mission-presentation prototype-presentation" data-presentation-theme={theme}>
        <div className="mission-story-shell">
          <StoryShell screenKey={scene.id} deckData={{ 'data-scene': scene.id }}
            navigation={{
              context: <span>표본 길이 비교</span>, progress: <span>{scene.id} / {scenes.length}</span>,
              hub: <Link to={introHref}>강의 소개</Link>, position: `${scene.id} / ${scenes.length}`,
              previousTitle: scenes[sceneIndex - 1]?.label, nextTitle: scenes[sceneIndex + 1]?.label,
              move: offset => {
                const target = scenes[sceneIndex + offset];
                if (target) updateParams(new URLSearchParams(sceneHref(target.id)));
              },
              finalAction: <Link to={introHref}>강의 소개로 →</Link>,
            }}
            index={{
              currentScreen: scene.id, currentGroup: scene.id, groups,
              railItems: scenes.map(item => ({ id: item.id, href: sceneHref(item.id), label: item.label, text: item.label })),
              summary: <p>관찰부터 정리까지 단계별로 이동합니다.</p>,
              footer: <Link to={introHref}>강의 소개로</Link>,
            }}
            flow={<ol className="story-flow" aria-label="강의 흐름">
              {scenes.map(item => <li key={item.id} aria-current={item.id === scene.id ? 'step' : undefined}>{item.id === scene.id
                ? item.label
                : <Link to={sceneHref(item.id)}>{item.label}</Link>}</li>)}
            </ol>}
            sceneTitle={scene.label} question={scene.question} lead={<p className="story-lead">{scene.lead}</p>}
            visual={sourceLink => <>
              <figure className="prototype-figure" id="example-figure" aria-labelledby="example-caption">
                <figcaption className="story-role-key" id="example-caption">표본 길이 비교표</figcaption>
                <dl className="prototype-values">
                  <div><dt className="story-role-sub">첫 번째 표본</dt><dd><code className="story-role-code-key">12 cm</code></dd></div>
                  <div><dt className="story-role-sub">두 번째 표본</dt><dd><code className="story-role-code-key">9 cm</code></dd></div>
                  <div><dt className="story-role-evidence">현재 단계 결과</dt><dd className="story-role-result">{scene.value}</dd></div>
                </dl>
                <p className="story-role-meta">길이는 센티미터 단위의 가상 값입니다.</p>
              </figure>
              <p className="story-caution"><strong>주의</strong> 단위가 같을 때 숫자를 바로 비교할 수 있습니다.</p>
              <p className="story-source">출처 · 검토용 예시. 자세한 설명 {sourceLink('P')} · 화면 자료 <a href="#example-figure">표본 그림</a></p>
            </>}
            next={<p className="story-next">{scene.next}</p>}
            explanationTitle="장면 설명"
            explanation={<>
              <div>
                <h2>화면에서 옮긴 문장</h2>
                <p>측정한 물체가 달라도 단위가 같으면 수치를 비교할 수 있습니다.</p>
              </div>
              <div>
                <h3>표본별 길이</h3>
                <table className="prototype-table">
                  <thead><tr><th scope="col">표본</th><th scope="col">길이</th></tr></thead>
                  <tbody><tr><th scope="row">첫 번째</th><td>12 cm</td></tr><tr><th scope="row">두 번째</th><td>9 cm</td></tr></tbody>
                </table>
                <h4>확인할 점</h4>
                <p>비교 결과에 사용한 단위를 함께 적습니다.</p>
              </div>
            </>}
          />
        </div>
      </div>}
  </>;
}

createRoot(document.getElementById('root')!).render(<BrowserRouter><Prototype /></BrowserRouter>);
