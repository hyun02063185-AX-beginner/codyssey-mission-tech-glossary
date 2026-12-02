import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { acts, sceneCopy, type PilotSceneId } from './copy';
import { Evidence } from './Provenance';

type SceneLink = { title: string; href: string };
type CopyPart = string | { tag: 'b' | 'code'; text: string };

function renderCopy(copy: string | readonly CopyPart[]) {
  return typeof copy === 'string' ? copy : copy.map((part, index) => {
    if (typeof part === 'string') return part;
    const { tag: Tag, text } = part;
    return <Tag key={index}>{text}</Tag>;
  });
}

export default function SceneFrame({ scene, title, previous, next, svg, children }: {
  scene: PilotSceneId;
  title: string;
  previous?: SceneLink;
  next?: SceneLink;
  svg: boolean;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const focusOnArrival = useRef(false);
  const copy = sceneCopy[scene];

  useEffect(() => {
    window.scrollTo(0, 0);
    if (focusOnArrival.current) {
      focusOnArrival.current = false;
      heading.current?.focus({ preventScroll: true });
    } else {
      heading.current?.blur();
    }
  }, [scene]);

  function rememberKeyboardNavigation(event: MouseEvent<HTMLAnchorElement>) {
    focusOnArrival.current = event.detail === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey;
  }

  return <main className={svg ? 'b41-scene b41-svg-scene' : 'b41-scene'} data-b41-scene={scene}>
    <nav className="b41-locbar" aria-label="장면 위치와 이동">
      <div className="b41-act-list" aria-label="미션 스토리 막">
        {acts.map(({ id, title }) => <span key={id} aria-current={copy.act === id ? 'step' : undefined}>{title}</span>)}
      </div>
      <span className="b41-position" data-b41-position>장면 <b>{scene}</b> / 10 · <span data-b41-title>{title}</span></span>
      <div className="b41-scene-links">
        {previous
          ? <Link className="b41-nav" to={previous.href} onClick={rememberKeyboardNavigation}>← 이전 장면</Link>
          : <button type="button" className="b41-nav" disabled>← 이전 장면</button>}
        {next
          ? <Link className="b41-nav" to={next.href} onClick={rememberKeyboardNavigation}>다음 장면 →</Link>
          : <button type="button" className="b41-nav" disabled>다음 장면 →</button>}
      </div>
    </nav>
    <div className="b41-qa">
      <h1 tabIndex={-1} ref={heading}>{renderCopy(copy.question)}</h1>
      <p className="b41-message">{renderCopy(copy.message)}</p>
    </div>
    <section className={svg ? 'b41-stage' : 'b41-visual'} data-b41-visual={scene} aria-label="장면 시각화">
      {children}
    </section>
    <Evidence key={scene} source={'source' in copy ? copy.source : copy.evidence[0][0]} links={copy.evidence}/>
  </main>;
}
