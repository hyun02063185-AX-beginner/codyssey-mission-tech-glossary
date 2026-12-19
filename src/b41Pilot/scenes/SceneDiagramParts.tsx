import type { AgentState } from '../simulation';

const agentChoices = { running: '실행 중', stopped: '종료 후' } as const;

export function AgentChoice({ value, onChange, labels = agentChoices }: { value: AgentState; onChange: (next: AgentState) => void; labels?: Record<AgentState, string> }) {
  return <div className="b41v-control-set">
    <span className="b41v-control-label">Agent 상태</span>
    <div className="b41v-seg" role="group" aria-label="Agent 상태">
      {(Object.keys(agentChoices) as AgentState[]).map(option =>
        <button type="button" key={option} aria-pressed={option === value} onClick={() => onChange(option)}>
          {labels[option]}
        </button>)}
    </div>
  </div>;
}

export function ArrowMarkers({ id, size }: { id: string; size: number }) {
  return <defs>
    {[false, true].map(selected => <marker key={String(selected)} id={id + (selected ? '-selected' : '')}
      viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse"
      markerWidth={size} markerHeight={size} orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 Z" className={selected ? 'arrow-head selected' : 'arrow-head'}/>
    </marker>)}
  </defs>;
}

export function Arrow({ id, path, selected = false, blocked = false }: {
  id: string; path: string; selected?: boolean; blocked?: boolean;
}) {
  return <path d={path} className={selected ? 'edge e-sel' : blocked ? 'edge e-off' : 'edge'}
    markerEnd={`url(#${id}${selected ? '-selected' : ''})`}/>;
}
