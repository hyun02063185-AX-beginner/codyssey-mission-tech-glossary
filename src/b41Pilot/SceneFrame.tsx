import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { acts, sceneEvidence, sceneIds, type scenes } from './copy';
import { screenCopy } from './screenCopy';
import ScreenText from './ScreenText';
import { Evidence } from './Provenance';

type SceneLink = { href: string };

export default function SceneFrame({ scene, previous, next, nextLabel = '다음 장면 →', children }: {
  scene: typeof scenes[number];
  previous?: SceneLink;
  next: SceneLink;
  nextLabel?: string;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const focusOnArrival = useRef(false);
  const { id, part, step, title } = scene;
  const copy = screenCopy[id];
  const comparisonCopy = id === 1 ? screenCopy[13] : id === 13 ? screenCopy[1] : undefined;
  const { source, evidence } = sceneEvidence[id];

  useEffect(() => {
    window.scrollTo(0, 0);
    if (focusOnArrival.current) {
      focusOnArrival.current = false;
      heading.current?.focus({ preventScroll: true });
    } else {
      heading.current?.blur();
    }
  }, [id]);

  function rememberKeyboardNavigation(event: MouseEvent<HTMLAnchorElement>) {
    focusOnArrival.current = event.detail === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey;
  }

  return <main className="b41-scene" data-b41-scene={id}>
    <nav className="b41-locbar" aria-label="장면 위치와 이동">
      <div className="b41-act-list" aria-label="미션 스토리 파트">
        {acts.map(({ id: act, title: label }) => <span key={act} aria-current={part === act ? 'step' : undefined}>{label}</span>)}
      </div>
      <span className="b41-position" data-b41-position>
        {step === null ? '전체 정리' : 'STEP ' + step} · 장면 <b>{id}</b> / {sceneIds.length}
        {step !== null && <> · <span data-b41-title>{title}</span></>}
      </span>
      <div className="b41-scene-links">
        {previous
          ? <Link className="b41-nav" to={previous.href} onClick={rememberKeyboardNavigation}>← 이전 장면</Link>
          : <button type="button" className="b41-nav" disabled>← 이전 장면</button>}
        <Link className="b41-nav" to={next.href} onClick={rememberKeyboardNavigation}>{nextLabel}</Link>
      </div>
    </nav>
    <div className={comparisonCopy ? 'b41-qa b41-qa-comparison' : 'b41-qa'}>
      <div>
        <h1 tabIndex={-1} ref={heading}><ScreenText copy={copy.heading}/></h1>
        <p className="b41-message"><ScreenText copy={copy.description}/></p>
      </div>
      {comparisonCopy && <div className="b41-qa-sizing" aria-hidden="true">
        <span className="b41-comparison-heading"><ScreenText copy={comparisonCopy.heading}/></span>
        <p><ScreenText copy={comparisonCopy.description}/></p>
      </div>}
    </div>
    <section className={comparisonCopy ? 'b41-stage b41-stage-comparison' : 'b41-stage'} data-b41-visual={id} aria-label="장면 시각화">
      {children}
    </section>
    {'supplement' in copy && <p className="b41-supplement"><ScreenText copy={copy.supplement}/></p>}
    {'next' in copy && <p className="b41-next"><b>다음 단계</b> <ScreenText copy={copy.next}/></p>}
    <Evidence key={id} source={source} links={evidence}/>
  </main>;
}
