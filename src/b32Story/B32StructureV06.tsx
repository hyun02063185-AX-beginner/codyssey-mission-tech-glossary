import { useId, useLayoutEffect, useRef, useState } from 'react';
import Markdown from './B32MarkdownV04';
import { axes, type Axis } from './parseQuestsV06';
import { axisNames, questsV06 } from './questsV06';

type Point = { x: number; y: number };
type Line = { start: Point; end: Point; labelY?: number };
const hub = questsV06.hub;
const defaultLines: Line[] = hub.edges.map(({ from, to }) => {
  if (from === 'user') return { start: { x: 50, y: 23 }, end: { x: 50, y: 38 } };
  if (to === 'draft') return { start: { x: 50, y: 62 }, end: { x: 50, y: 77 } };
  return { start: { x: from === 'git' ? 24 : 60, y: 50 }, end: { x: from === 'git' ? 40 : 76, y: 50 } };
});

export function AxisChips({ selected, all = false }: { selected: readonly Axis[]; all?: boolean }) {
  return <span className="b32-v06-chips">
    {(all ? axes : selected).map(axis => <span key={axis} data-tone={axis} data-current={selected.includes(axis) || undefined}>
      {axisNames[axis]}{all && selected.includes(axis) && <small> 현재</small>}
    </span>)}
  </span>;
}

export default function B32StructureV06({ selected, toggle }: { selected: readonly Axis[]; toggle?: (axis: Axis) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const marker = useId();
  const descriptionId = useId();
  const compact = !toggle;
  const [geometry, setGeometry] = useState({ width: 100, height: 100, arrowSize: compact ? 4 : 10, lines: defaultLines });
  const { width, height, arrowSize, lines } = geometry;

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const mobile = window.matchMedia('(max-width:700px)');
    const nodes = new Map([...element.querySelectorAll<HTMLElement>('[data-node]')].map(node => [node.dataset.node, node]));
    function measure() {
      const bounds = element!.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const points = hub.edges.map(({ from, to }) => {
        const a = nodes.get(from)!.getBoundingClientRect(), b = nodes.get(to)!.getBoundingClientRect();
        const vertical = from === 'user' || to === 'draft';
        const point = (x: number, y: number) => ({ x: x - bounds.left, y: y - bounds.top });
        return {
          start: vertical ? point(a.left + a.width / 2, a.bottom) : point(a.right, a.top + a.height / 2),
          end: vertical ? point(b.left + b.width / 2, b.top) : point(b.left, b.top + b.height / 2),
          // The top gap has one row for the user's command and a second for the horizontal labels.
          labelY: from === 'user' ? a.bottom - bounds.top + 5
            : vertical ? undefined : Math.min(a.top, b.top) - bounds.top - 5,
        };
      });
      setGeometry({ width: bounds.width, height: bounds.height, arrowSize: compact ? 4 : mobile.matches ? 6 : 10, lines: points });
    }
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(element);
    nodes.forEach(node => observer?.observe(node));
    mobile.addEventListener('change', measure);
    return () => {
      observer?.disconnect();
      mobile.removeEventListener('change', measure);
    };
  }, [compact]);

  const label = compact ? `현재 기술 축: ${selected.map(axis => axisNames[axis]).join(', ')}` : '전체 미션 구조도';
  return <figure className={`b32-v06-structure${compact ? ' is-compact' : ''}`} aria-label={label} aria-describedby={compact ? descriptionId : undefined}>
    <div className="b32-v06-structure-grid" ref={root} aria-hidden={compact || undefined}>
      <svg className="b32-v06-edges" aria-hidden="true" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth={arrowSize} markerHeight={arrowSize} orient="auto-start-reverse">
          <polygon points="0,0 10,5 0,10 2.5,5" fill="currentColor"/>
        </marker></defs>
        {hub.edges.map((edge, index) => {
          const { start, end } = lines[index];
          return <path key={edge.from + edge.to} data-from={edge.from} data-to={edge.to} d={`M ${start.x} ${start.y} L ${end.x} ${end.y}`}
            fill="none" stroke="currentColor" strokeWidth={compact ? 1 : 2} vectorEffect="non-scaling-stroke"
            markerStart={edge.direction === '양쪽' ? `url(#${marker})` : undefined} markerEnd={`url(#${marker})`}/>;
        })}
      </svg>
      {hub.nodes.map(({ role, name, description, axis }) => {
        const pressed = axis ? selected.includes(axis) : undefined;
        const contents = <><strong className={compact && !axis ? 'b32-index-visually-hidden' : undefined}>{name}</strong>{!compact && <span>{description}</span>}
          {!compact && axis && <small className="b32-v06-node-selected" aria-hidden="true">{pressed ? '선택됨' : '\u00a0'}</small>}</>;
        if (toggle && axis) return <button key={role} className="b32-v06-node" type="button" data-node={role} data-tone={role}
          data-neutral={(selected.length > 0 && !pressed) || undefined} aria-pressed={pressed} aria-label={name} onClick={() => toggle(axis)}>{contents}</button>;
        return <div key={role} className="b32-v06-node" data-node={role} data-tone={role}
          data-neutral={(compact && axis && !pressed) || undefined} data-active={(compact && pressed) || undefined}>{contents}</div>;
      })}
      {!compact && hub.edges.map((edge, index) => {
        const { start, end, labelY } = lines[index];
        const vertical = edge.from === 'user' || edge.to === 'draft';
        return <span key={edge.from + edge.to} aria-hidden="true" data-from={edge.from} className={`b32-v06-edge-label${vertical ? ' is-vertical' : ''}`}
          style={{ left: `${(start.x + end.x) / 2 / width * 100}%`, top: `${(labelY ?? (start.y + end.y) / 2) / height * 100}%` }}>
          <Markdown components={{ p: ({ children }) => <>{children}</> }}>{edge.description}</Markdown>
        </span>;
      })}
    </div>
    {compact && <span className="b32-v06-mobile-axes" aria-hidden="true"><AxisChips selected={selected} all/></span>}
    <figcaption id={descriptionId} className="b32-index-visually-hidden">{hub.description}</figcaption>
  </figure>;
}
