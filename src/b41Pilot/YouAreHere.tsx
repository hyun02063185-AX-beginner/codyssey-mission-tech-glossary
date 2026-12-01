import type { ReactNode } from 'react';
import { diagram, sceneCopy, type PilotSceneId } from './copy';
import { Value } from './Provenance';

type EdgeKind = keyof typeof diagram.connections;
export type CommandStep = 1 | 2 | 3;

function DiagramEdge({ kind, active }: { kind: EdgeKind; active: boolean }) {
  return <span className="b41-edge" data-edge={kind} data-active={active || undefined}>
    <svg width="32" height="12" viewBox="0 0 32 12" aria-hidden="true" fill="none">
      {kind === 'connection'
        ? <path d="M1 4H26 M1 8H26"/>
        : <path className="b41-edge-line" d="M1 6H28"/>}
      <path d="m24 1 7 5-7 5"/>
    </svg>
    <span>{diagram.connections[kind]}</span>
  </span>;
}

function DiagramRow({ active, edge, children }: { active: boolean; edge?: EdgeKind; children: [ReactNode, ReactNode] }) {
  return <div className="b41-edge-row" data-active={active || undefined}>
    <span>{children[0]}</span>
    {edge ? <DiagramEdge kind={edge} active={active}/> : <span className="b41-relation" aria-hidden="true"/>}
    <span>{children[1]}</span>
  </div>;
}

export default function YouAreHere({ scene, commandStep }: {
  scene: PilotSceneId; commandStep?: CommandStep;
}) {
  const { act } = sceneCopy[scene];
  return <figure className="b41-structure" data-command={commandStep !== undefined || undefined} aria-label="미션 전체 구조">
    <div className="b41-machine" data-active={commandStep === 1 || commandStep === 3 || undefined}>
      <strong>{diagram.mac}</strong> <span>{diagram.terminal} → {diagram.orb}</span>
    </div>
    <p className="b41-layer-edge" data-active={commandStep !== undefined || undefined}>
      {commandStep === 3 ? '↑ 결과 반환' : '↓ 명령 전달'}
    </p>
    <div className="b41-machine" data-active={commandStep === 2 || undefined}>
      <strong><Value name="ubuntu-version" source="os">{diagram.ubuntu}</Value></strong>
      <div className="b41-acts">
        <section data-active={scene !== '1' && act === 'A막' || undefined}>
          <h2>{diagram.actA}</h2>
          <DiagramRow edge="connection" active={scene === '2'}>
            <Value name="structure-ports" source="diagram-ports">{diagram.external}</Value>
            {diagram.firewall + ' → ' + diagram.ports}
          </DiagramRow>
          <DiagramRow active={scene === '3'}>{diagram.account + ' ─ ' + diagram.group}{diagram.folders}</DiagramRow>
        </section>
        <section data-active={act === 'B막' || undefined}>
          <h2>{diagram.actB}</h2>
          <DiagramRow edge="setting" active={scene === '4'}>{diagram.env}{diagram.agent}</DiagramRow>
          <DiagramRow edge="observation" active={scene === '5' || scene === '6'}>{diagram.monitor}{diagram.agent + ' · ' + diagram.extra}</DiagramRow>
        </section>
        <section data-active={act === 'C막' || undefined}>
          <h2>{diagram.actC}</h2>
          <DiagramRow edge="execution" active={scene === '8'}>{diagram.cron}{diagram.monitor}</DiagramRow>
          <DiagramRow edge="record" active={scene === '8'}>{diagram.monitor}{diagram.log}</DiagramRow>
          <DiagramRow edge="execution" active={scene === '9'}>{diagram.timer}{diagram.logrotate}</DiagramRow>
          <DiagramRow edge="management" active={scene === '9'}>{diagram.logrotate}{diagram.log}</DiagramRow>
        </section>
      </div>
    </div>
  </figure>;
}
