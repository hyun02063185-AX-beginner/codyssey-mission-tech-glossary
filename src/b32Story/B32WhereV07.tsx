import { useId } from 'react';
import { learning } from './learningV07';
import type { Lens } from './parseLearningV07';
import Markdown from './B32MarkdownV04';

type Structure = Pick<typeof learning, 'hub' | 'locations'>;

const geometry: Record<string, [number, number, number, number]> = {
  'user:python': [300, 47, 300, 64],
  'git:python': [173, 90, 228, 90],
  'python:ai': [372, 90, 427, 90],
  'python:draft': [300, 116, 300, 133],
};

export function MissionGraph({ lens, change, location, compact = false, related = false, structure = learning }: {
  lens?: Lens; change?: (lens: Lens) => void; location?: string; compact?: boolean; related?: boolean; structure?: Structure;
}) {
  const marker = useId();
  const here = location ? structure.locations.get(location) : undefined;
  return <div className="v07-graph" data-compact={compact || undefined} data-related={related || undefined}>
    <svg viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true">
      <defs>{['base', 'active'].map(size => <marker key={size} id={marker + size} viewBox="0 0 10 10"
        refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth={size === 'active' ? 26 : 12}
        markerHeight={size === 'active' ? 38 : 16} preserveAspectRatio="none" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 Z" fill="currentColor" className={`v07-marker-${size}`}/>
      </marker>)}</defs>
      {structure.hub.edges.map(({ from, to, both }) => {
        const key = `${from}:${to}`;
        const [x1, y1, x2, y2] = geometry[key];
        const reverse = here?.kind === '연결' && here.target === `${to} → ${from}`;
        const active = reverse || (here?.kind === '연결' && here.target === `${from} → ${to}`);
        const direction = active ? reverse ? `${to}-${from}` : `${from}-${to}` : undefined;
        const line = reverse ? `M ${x2} ${y2} L ${x1} ${y1}` : `M ${x1} ${y1} L ${x2} ${y2}`;
        return <g key={key}>
          {active && !related && <path d={line} className="v07-edge-flow"/>}
          <path d={line} className="v07-edge" data-direction={direction} data-active={active || undefined}
            markerStart={both && !active ? `url(#${marker}base)` : undefined}
            markerEnd={`url(#${marker}${active ? 'active' : 'base'})`}/>
        </g>;
      })}
    </svg>
    {structure.hub.nodes.map(node => {
      const active = here?.kind === '노드' && here.target === node.id || here?.kind === '구획' && node.id === 'python';
      const body = <><strong>{node.name}</strong>{!compact && <span>{node.role}</span>}
        {compact && node.id === 'python' && <span className="v07-divisions">{structure.hub.divisions.map(division =>
          <span key={division.id} data-active={here?.target === `python:${division.id}` || undefined}>{division.name}</span>)}</span>}</>;
      return change && node.lens ? <button type="button" key={node.id} className="v07-node" data-node={node.id}
        aria-label={node.name} aria-pressed={node.lens === lens} onClick={() => change(node.lens!)}>
        {body}<small aria-hidden="true">{node.lens === lens ? '선택' : '\u00a0'}</small>
      </button> : <div key={node.id} className="v07-node" data-node={node.id} data-active={active || undefined}>{body}</div>;
    })}
    {!compact && structure.hub.edges.map(edge => <span key={edge.from + ':' + edge.to} className="v07-edge-label" data-edge={edge.from + '-' + edge.to} aria-hidden="true">
      <Markdown components={{ p: ({ children }) => <>{children}</> }}>{edge.label}</Markdown>
    </span>)}
  </div>;
}

export default function B32WhereV07({ location, related = false, practice = false, structure = learning }: {
  location?: string; related?: boolean; practice?: boolean; structure?: Structure;
}) {
  const here = location ? structure.locations.get(location) : undefined;
  const label = here ? `${practice ? '지금 실행하는 동작' : related ? '미션에서의 관련 위치' : '지금 여기'} · ${here.name}`
    : '미션 밖 탐구 · B3-2 흐름에 직접 나오지 않는 개념';
  return <figure className="v07-where" data-location={location ?? 'outside'} aria-label={here ? `현재 위치: ${here.name}` : label}>
    <MissionGraph structure={structure} location={location} compact related={related}/><figcaption>{label}</figcaption>
  </figure>;
}
