import { useId, useState, type ReactNode } from 'react';
import { diagram, layers, sceneCopy, ui, type PilotSceneId } from './copy';

type EdgeKind = keyof typeof diagram.connections;

export function DiagramEdge({ kind, active = false }: { kind: EdgeKind; active?: boolean }) {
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

function Node({ active = false, children }: { active?: boolean; children: ReactNode }) {
  return <span className="b41-node" data-active={active || undefined}>{children}</span>;
}

function Relation() {
  return <span className="b41-relation" aria-hidden="true"/>;
}

function Act({ title, active, full, children }: { title: string; active: boolean; full: boolean; children: ReactNode }) {
  const collapsed = !full && !active;
  return <div className="b41-act" data-active={active || undefined} data-collapsed={collapsed || undefined}>
    <strong>{title}</strong>
    {!collapsed && children}
  </div>;
}

export default function YouAreHere({ scene, title }: { scene: PilotSceneId; title: string }) {
  const [layer, setLayer] = useState<keyof typeof layers>('ubuntu');
  const [expanded, setExpanded] = useState(false);
  const structureId = useId();
  const copy = sceneCopy[scene];
  const showLayers = scene === '1';
  const full = showLayers || expanded;
  const position = ui.now + ' ' + copy.act + ' › ' + scene + ' ' + title;

  const layerLabel = (key: keyof typeof layers, name: string) => showLayers
    ? <button type="button" aria-pressed={layer === key} onClick={() => setLayer(key)}>{name}</button>
    : <strong>{name}</strong>;

  return <figure className="b41-location" data-compact={!full || undefined} aria-label={position}>
    <figcaption><strong>{position}</strong><span>{copy.position}</span></figcaption>
    {!showLayers && <div className="b41-location-tools">
      {!full && <span>{diagram.macShort} → {diagram.orb} → {diagram.ubuntuShort}</span>}
      <button type="button" aria-expanded={expanded} aria-controls={structureId} onClick={() => setExpanded(!expanded)}>
        {expanded ? ui.collapseStructure : ui.expandStructure}
      </button>
    </div>}
    <div id={structureId} className="b41-location-structure">
      {full && <>
        <div className="b41-mac" data-active={showLayers && layer === 'mac' || undefined}>
          {layerLabel('mac', diagram.mac)}
          <span>{diagram.terminal} <span aria-hidden="true">→</span></span>
          {layerLabel('orb', diagram.orb)}
        </div>
        <div className="b41-layer-edge" data-active={showLayers || undefined} aria-hidden="true">↓</div>
      </>}
      <div className="b41-ubuntu" data-active={showLayers && layer === 'ubuntu' || undefined}>
        {full && <div className="b41-ubuntu-title">
          {layerLabel('ubuntu', diagram.ubuntu)}
          <span className="b41-badge">{diagram.measurement}</span>
        </div>}
        <div className="b41-acts">
          <Act title={diagram.actA} active={scene === '3'} full={full}>
            {full && <div className="b41-edge-row">
              <Node>{diagram.external}</Node><DiagramEdge kind="connection"/>
              <Node>{diagram.firewall}</Node><DiagramEdge kind="connection"/><Node>{diagram.ports}</Node>
            </div>}
            <div className="b41-edge-row" data-active={scene === '3' || undefined}>
              <Node active={scene === '3'}>{diagram.account}</Node><Relation/>
              <Node active={scene === '3'}>{diagram.group}</Node><Relation/>
              <Node active={scene === '3'}>{diagram.folders}</Node>
            </div>
          </Act>
          <Act title={diagram.actB} active={copy.act === 'B막'} full={full}>
            {(full || scene === '4') && <div className="b41-edge-row">
              <Node active={scene === '4'}>{diagram.env}</Node><DiagramEdge kind="setting" active={scene === '4'}/>
              <Node active={scene === '4'}>{diagram.agent}</Node>
            </div>}
            {(full || scene === '5') && <div className="b41-edge-row">
              <Node active={scene === '5'}>{diagram.monitor}</Node><DiagramEdge kind="observation" active={scene === '5'}/>
              <Node active={scene === '5'}>{diagram.agent}</Node>{full && <Node>{diagram.extra}</Node>}
            </div>}
          </Act>
          <Act title={diagram.actC} active={copy.act === 'C막'} full={full}>
            {(full || scene === '8') && <div className="b41-edge-row">
              <Node active={scene === '8'}>{diagram.cron}</Node><DiagramEdge kind="execution" active={scene === '8'}/>
              <Node active={scene === '8'}>{diagram.monitor}</Node><DiagramEdge kind="record" active={scene === '8'}/>
              <Node active={scene === '8'}>{diagram.log}</Node>
            </div>}
            {(full || scene === '9') && <div className="b41-edge-row">
              <Node active={scene === '9'}>{diagram.timer}</Node><DiagramEdge kind="execution" active={scene === '9'}/>
              <Node active={scene === '9'}>{diagram.logrotate}</Node><DiagramEdge kind="management" active={scene === '9'}/>
              <Node active={scene === '9'}>{diagram.log}</Node>
            </div>}
          </Act>
        </div>
      </div>
    </div>
    {showLayers && <div className="b41-result" role="status">
      <span className="b41-badge">{ui.concept}</span><span>{layers[layer]}</span>
    </div>}
  </figure>;
}
