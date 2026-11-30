import { Link, useLocation, useParams } from 'react-router-dom';
import B32Lab from './B32Lab';
import { AxisChips } from './B32StructureV06';
import Markdown from './B32MarkdownV04';
import { storyPath } from './content';
import { lessonV05 } from './lessonV05';
import { getLab } from './labContent';
import { practiceById, questsV06, sideGroups, stepsById } from './questsV06';
import { labHrefV06, labStoryV06, labTermValue, readLabV06, relatedHref } from './routeV06';
import './b32HubV06.css';

const { hub, practice } = questsV06;

function PracticeHeader({ labId }: { labId: string }) {
  const step = practiceById.get(labId);
  if (!step) return null;
  return <div className="b32-v06-practice-head b32-v06-ui">
    <p><strong>{practice.title} · Lab {Number(labId)} / {practice.steps.length}</strong></p>
    <AxisChips selected={step.axes}/>
    <p><strong>관찰 질문</strong></p><Markdown>{step.observation}</Markdown>
    {['07', '08'].includes(labId) && <p className="b32-v06-cost">API 키 필요 · 실제 요청 1회 · 사용량·비용 발생 가능</p>}
    <nav aria-label="Practice Lab 관련 학습">
      <ul className="b32-v06-cross-links">
        {step.sourceScreens.map(screen => <li key={screen.id}><Link to={relatedHref(screen.id)}>원본 {screen.id} · {screen.title}</Link></li>)}
        {step.related.map(link => {
          const item = stepsById.get(link) ?? sideGroups.find(group => group.id === link);
          return <li key={link}><Link to={relatedHref(link)}>{item ? `${item.id} · ${item.title}` : `Lab ${link.slice(4)}`}</Link></li>;
        })}
        <li><Link to={storyPath}>학습 허브로</Link></li>
      </ul>
    </nav>
    {step.supplement && <details><summary>보충</summary><Markdown>{step.supplement}</Markdown>
      <ul className="b32-v06-cross-links">{step.sourceScreens.map(screen => <li key={screen.id}>
        <Link to={relatedHref(screen.id)}>{screen.id} · {screen.title}</Link>
      </li>)}</ul>
    </details>}
  </div>;
}

export default function B32LabV06() {
  const { labId } = useParams();
  const { search } = useLocation();
  const origin = readLabV06(search);
  const validLab = getLab(labId);
  return <B32Lab integratedScreens={lessonV05.screens} edition={{
    indexHeader: <section className="b32-v06-practice-head b32-v06-ui" aria-label="Practice Lab 안내">
      <p><strong>{practice.title}</strong></p><Markdown>{hub.introductions.lab}</Markdown><Markdown>{practice.story}</Markdown>
      <Link to={storyPath}>학습 허브로</Link>
    </section>,
    practiceHeader: id => <PracticeHeader labId={id}/>,
    returnHref: validLab ? labStoryV06(validLab.id, origin) : undefined,
    returnId: origin.from,
    anchorHref: hash => labHrefV06(validLab?.id, origin, hash),
    termValue: id => labTermValue(id, origin),
  }}/>;
}
