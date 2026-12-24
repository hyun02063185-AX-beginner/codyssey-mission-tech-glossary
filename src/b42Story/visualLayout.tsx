import type { ReactNode } from 'react';
import { workTypes } from './introCopy';
import { Tag } from './screenCopy';

export function Legend({ children }: { children: ReactNode }) {
  return <div className="b42-visual-legend" aria-label="범례">{children}</div>;
}

export function WorkTypes() {
  return <ul className="b42-work-types">{workTypes.map(([title, detail]) =>
    <li key={title}><Tag>{title}</Tag> {detail}</li>)}</ul>;
}
