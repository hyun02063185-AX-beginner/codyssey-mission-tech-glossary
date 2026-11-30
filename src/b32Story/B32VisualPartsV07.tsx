import type { ReactNode } from 'react';
import Markdown from './B32MarkdownV04';

export function VisualCard({ title, tone, selected, children }: {
  title: string; tone?: string; selected?: boolean; children: ReactNode;
}) {
  return <section className="v07-card" data-tone={tone} data-emphasis={selected || undefined}><h3>{title}</h3>{children}</section>;
}

export function Choice<T extends string | number>({ label, options, value, onChange }: {
  label: string; options: readonly { value: T; label: string; disabled?: boolean }[]; value: T; onChange: (value: T) => void;
}) {
  return <div className="v07-choices" role="group" aria-label={label}>
    {options.map(option => <button key={option.value} type="button" aria-pressed={value === option.value}
      disabled={option.disabled} onClick={() => onChange(option.value)}>{option.label}</button>)}
  </div>;
}

export function Flow({ from, to, reverse = false, interrupted = false, children }: {
  from: string; to: string; reverse?: boolean; interrupted?: boolean; children: ReactNode;
}) {
  return <div className="v07-flow" data-reverse={reverse || undefined}>
    <strong>{reverse ? to : from}</strong>
    <div><span className="v07-flow-line" data-interrupted={interrupted || undefined} aria-hidden="true">{interrupted ? '╱' : reverse ? '←' : '→'}</span>
      {children}</div>
    <strong>{reverse ? from : to}</strong>
  </div>;
}

export function Sample({ children, label }: { children: ReactNode; label?: string }) {
  return <pre className="v07-sample" tabIndex={0} aria-label={label}><code>{children}</code></pre>;
}

export function Inline({ children }: { children: string }) {
  return <Markdown components={{ p: ({ children }) => <>{children}</> }}>{children}</Markdown>;
}
