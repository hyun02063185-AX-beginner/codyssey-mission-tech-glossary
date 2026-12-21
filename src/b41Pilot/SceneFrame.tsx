import { useCallback, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StoryShell from '../missionUI/StoryShell';
import { acts, sceneEvidence, scenes, type PilotSceneId } from './copy';
import { b41StoryPath } from './paths';
import { placement, sceneSentences } from './placement';
import { intro, screenCopy } from './screenCopy';
import ScreenText from './ScreenText';
import { Evidence, SceneSourceContext } from './Provenance';

const groups = [...acts.map(({ id, title }) => ({ id, title })), { id: 'recap', title: '전체 정리' }];
const scenePath = (id: number) => b41StoryPath + '?scene=' + id;
const groupFor = (id: PilotSceneId) => scenes[id - 1].part ?? 'recap';

export default function SceneFrame({ id, children }: { id: PilotSceneId; children: ReactNode }) {
  const navigate = useNavigate();
  const [currentSource, setCurrentSource] = useState<{ scene: PilotSceneId; text: string }>();
  const setSource = useCallback((text: string) => {
    setCurrentSource(previous => previous?.scene === id && previous.text === text ? previous : { scene: id, text });
  }, [id]);
  const { step } = scenes[id - 1];
  const copy = screenCopy[id];
  const { source, evidence } = sceneEvidence[id];
  const groupId = groupFor(id);
  const previous = scenes[id - 2];
  const next = scenes[id];
  const slots = placement[id];
  const sentences = sceneSentences(id);
  const members = groups.map(group => ({
    ...group,
    members: scenes.filter(scene => groupFor(scene.id) === group.id),
  }));

  return <StoryShell
    screenKey={String(id)}
    storageKey="b41-story-learning-index"
    storage="session"
    deckData={{ 'data-b41-scene': String(id) }}
    navigation={{
      context: <strong>B4-1 미션 스토리</strong>,
      progress: <span data-b41-position>장면 {id} / {scenes.length}</span>,
      hub: <Link to={b41StoryPath}>강의 소개 보기</Link>,
      position: `장면 ${id} / ${scenes.length}`,
      previousTitle: previous?.title,
      nextTitle: next?.title,
      finalAction: <Link className="story-next-button" to={b41StoryPath}>강의 소개로 →</Link>,
      move: offset => {
        const destination = scenes[id - 1 + offset];
        if (destination) navigate(scenePath(destination.id));
      },
    }}
    index={{
      currentScreen: String(id),
      currentGroup: groupId,
      groups: members.map((group, index) => ({
        id: group.id,
        title: intro.partTitles[index],
        screenCount: group.members.length,
        content: <ol className="b41v-index-links">{group.members.map(scene => <li key={scene.id}>
          <Link aria-current={scene.id === id ? 'page' : undefined} to={scenePath(scene.id)}>
            {scene.step !== null && `STEP ${scene.step} · `}{scene.title}
          </Link>
        </li>)}</ol>,
      })),
      railItems: members.map(group => ({
        id: group.id, href: scenePath(group.members[0].id), label: group.title,
        text: group.id === 'recap' ? '정리' : group.id,
      })),
      summary: null,
      footer: null,
    }}
    flow={<ol className="story-flow" aria-label="미션 스토리 파트">
      {groups.map(group => <li key={group.id} aria-current={group.id === groupId ? 'step' : undefined}>{group.title}</li>)}
    </ol>}
    sceneTitle={step === null ? '전체 정리' : `STEP ${step} · ${intro.stepTypes[step]}`}
    question={copy.title}
    lead={<p className="story-lead">{slots.lead.map((sentence, index) =>
      <ScreenText key={sentence} copy={index ? [' ', ...sentences[sentence]] : sentences[sentence]}/>)}</p>}
    visual={sourceLink => <>
      <section className="b41v-visual" data-b41-visual={id} aria-label="장면 시각화">
        <SceneSourceContext.Provider value={setSource}>{children}</SceneSourceContext.Provider>
      </section>
      {slots.caution && <p className="story-caution"><b>주의</b> <ScreenText copy={sentences[slots.caution]}/></p>}
      <p className="story-source">출처 · {currentSource?.scene === id ? currentSource.text : source}
        {' · 장면 공통 출처와 근거 전문은 '}{sourceLink('설명 (P)')}</p>
    </>}
    next={'next' in copy && <p className="story-next"><b>다음 단계</b> <ScreenText copy={copy.next}/></p>}
    explanationTitle={`설명 — ${copy.title}`}
    explanation={<>
      {slots.moved.length > 0 && <h3>화면에서 옮긴 문장 (원고 그대로)</h3>}
      {(['d', 's'] as const).map(prefix => {
        const moved = slots.moved.filter(sentence => sentence.startsWith(prefix));
        return moved.length > 0 && <section key={prefix}>
          <h4>{prefix === 'd' ? '설명' : '보충'}</h4>
          <ul>{moved.map(sentence => <li key={sentence}><ScreenText copy={sentences[sentence]}/></li>)}</ul>
        </section>;
      })}
      <Evidence source={source} links={evidence}/>
    </>}
  />;
}
