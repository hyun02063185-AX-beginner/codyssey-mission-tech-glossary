import { useState } from 'react';
import { diagram, rotationCopy, ui } from './copy';
import { SourceLine, Value } from './Provenance';
import { rotationBoundary, rotationResult } from './simulation';

const sizes = { under: rotationBoundary - 1, boundary: rotationBoundary, over: rotationBoundary + 1 } as const;

function RotationFiles({ archives, after = false }: { archives: number[]; after?: boolean }) {
  const label = after ? rotationCopy.after : rotationCopy.before;
  const prefix = after ? 'after' : 'before';
  return <div className="b41-rotation-state">
    <strong>{label}</strong>
    <ul className="b41-files" aria-label={label}>
      <li className="b41-active-log"><Value name={prefix + '-active'} source="rotation">
        <code>{after ? rotationCopy.fresh : diagram.log}</code> · {after ? rotationCopy.empty : rotationCopy.full}
      </Value></li>
      {archives.map(number => <li key={number}><Value name={prefix + '-archive-' + number} source="rotation">
        <code>.{number}</code>
      </Value></li>)}
    </ul>
    {after && <p><Value name="archive-deleted" source="rotation">
      <del><code>{rotationCopy.oldest}</code></del> · <strong>{rotationCopy.deleted}</strong>
    </Value></p>}
  </div>;
}

export function SceneVisual() {
  const [mode, setMode] = useState<'operation' | 'isolated'>('operation');
  const [size, setSize] = useState<keyof typeof sizes>('boundary');
  const isolated = mode === 'isolated';
  const sizeLabel = isolated ? size : 'under';
  const result = rotationResult(sizes[sizeLabel]);

  return <>
    <div className="b41-controls">
      <div className="b41-control-group" role="group" aria-label={rotationCopy.prompt}>
        {(['operation', 'isolated'] as const).map(option => <button type="button" key={option}
          aria-pressed={option === mode} onClick={() => setMode(option)}>{rotationCopy[option]}</button>)}
      </div>
      {isolated && <label className="b41-select">{rotationCopy.size}
        <select value={size} onChange={event => setSize(event.target.value as keyof typeof sizes)}>
          {(['under', 'boundary', 'over'] as const).map(option => <option key={option} value={option}>{rotationCopy[option]}</option>)}
        </select>
      </label>}
    </div>
    <div aria-live="polite">
      <p className="b41-note">
        <strong><Value name="rotation-check" source="rotation">{isolated ? '격리 시험 크기 검사' : rotationCopy.check}</Value> → {diagram.logrotate}</strong>
        {' · '}<Value name="rotation-size" source={isolated ? 'size' : 'rotation'}>{rotationCopy[sizeLabel]}</Value>
      </p>
      <p className="b41-note"><Value name="rotation-result" source="rotation">{result.rotated ? rotationCopy.completed : rotationCopy.noop}</Value></p>
      {result.rotated && <div className="b41-rotation-comparison">
        <RotationFiles archives={result.archives}/>
        <span className="b41-rotation-arrow" aria-hidden="true"/>
        <RotationFiles archives={result.archives} after/>
      </div>}
      <p className="b41-note"><Value name="rotation-evidence" source="rotation">
        {isolated ? (result.rotated ? rotationCopy.regression : rotationCopy.belowBoundary) : rotationCopy.observed}
      </Value></p>
    </div>
    <p className="b41-note">{rotationCopy.limit}</p>
    <SourceLine sources={{
      simulation: ui.simulation, rotation: isolated ? ui.regression : rotationCopy.evidence,
      ...(isolated ? { size: ui.input } : {}),
    }}/>
  </>;
}
