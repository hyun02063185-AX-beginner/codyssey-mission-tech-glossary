import { createRoot } from 'react-dom/client';
import { PresentationSurface, PresentationThemeSelector } from '../missionUI/PresentationTheme';
import { InstructorNotes } from './InstructorNotes';
import { screens, screenOrder, type ScreenId } from './screenCopy';
import { FirstRunScene } from './FirstRunScene';
import { MemoryScene } from './MemoryScene';
import { CpuScene } from './CpuScene';
import { DeadlockScene } from './DeadlockScene';
import '../b41Pilot/pilot.css';
import './prototype.css';

const visuals = {
  '3-3': FirstRunScene,
  '4-4': MemoryScene,
  '5-2': CpuScene,
  '6-2': DeadlockScene,
};

function SceneLinks({ previous, next, label }: { previous?: ScreenId; next?: ScreenId; label: string }) {
  return <nav className="b41-scene-links" aria-label={label}>
    {previous
      ? <a className="b41-nav" href={`?screen=${previous}`}>← 이전</a>
      : <button className="b41-nav" type="button" disabled>← 이전</button>}
    {next
      ? <a className="b41-nav" href={`?screen=${next}`}>다음 →</a>
      : <button className="b41-nav" type="button" disabled>다음 →</button>}
  </nav>;
}

function Prototype({ id }: { id: ScreenId }) {
  const index = screenOrder.indexOf(id);
  const screen = screens[id];
  const Visual = visuals[id];
  const previous = screenOrder[index - 1];
  const next = screenOrder[index + 1];

  return <PresentationSurface>
    <main className="b42-preview b41-lecture b41-scene">
      <header className="b42-location">
        <div className="b42-location-copy">
          <span className="b42-review-title">B4-2 · S1 대표 시안 (검토 전용)</span>
          <span>{screen.part}</span>
          <b>화면 {id}</b>
          <span>시안 {index + 1} / {screenOrder.length}</span>
        </div>
        <div className="b42-location-tools">
          <SceneLinks previous={previous} next={next} label="상단 시안 이동" />
          <PresentationThemeSelector />
          <InstructorNotes script={screen.notes}>{screen.detail}</InstructorNotes>
        </div>
      </header>
      <div className="b41-qa b42-intro">
        <h1>{screen.question}</h1>
        <p><strong>{screen.message}</strong></p>
        <p>{screen.intro}</p>
      </div>
      <section className="b41-stage b42-stage" data-b42-visual={id} aria-label="화면 시각화">
        <Visual />
        <p className="b42-source">{screen.source}</p>
      </section>
      <ul className="b42-supplement" aria-label="보충 설명">{screen.supplement.map((paragraph, i) =>
        <li key={i}>{paragraph}</li>)}</ul>
      <div className="b42-next">
        <p><b>다음 단계</b> {screen.next}</p>
        <SceneLinks previous={previous} next={next} label="하단 시안 이동" />
      </div>
      <details className="b42-evidence">
        <summary>근거와 로그 원문</summary>
        {screen.evidence}
      </details>
    </main>
  </PresentationSurface>;
}

const requested = new URLSearchParams(window.location.search).get('screen');
const id = screenOrder.find(screen => screen === requested) ?? screenOrder[0];
createRoot(document.getElementById('root')!).render(<Prototype id={id} />);
