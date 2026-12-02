import type { ReactNode } from 'react';

export const sourceId = (source: string) => 'b41-source-' + source;

export function Value({ name, source, children }: { name: string; source: string; children: ReactNode }) {
  return <span data-b41-value={name} aria-describedby={sourceId(source)}>{children}</span>;
}

export function SourceLine({ sources }: { sources: Record<string, string> }) {
  return <p className="b41-source-line">출처: {Object.entries(sources).map(([key, label], index) =>
    <span key={key}>{index > 0 && ' · '}<span id={sourceId(key)} data-b41-source>{label}</span></span>,
  )}</p>;
}

export function Evidence({ source, links }: { source: string; links: readonly (readonly [string, string])[] }) {
  return <footer className="b41-source">
    <p>{source}</p>
    <details className="b41-evidence" onKeyDown={event => {
      if (event.key === 'Escape' && event.currentTarget.open) {
        event.currentTarget.open = false;
        event.currentTarget.querySelector('summary')?.focus();
      }
    }}>
      <summary>근거 열기</summary>
      <ul>{links.map(([name, href]) =>
        <li key={name}><a href={href} target="_blank" rel="noreferrer">{name}</a></li>
      )}</ul>
    </details>
  </footer>;
}
