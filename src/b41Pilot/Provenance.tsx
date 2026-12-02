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
