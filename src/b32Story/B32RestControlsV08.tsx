import type { KeyboardEvent, ReactNode } from 'react';

export const methodStyles: Record<string, string> = {
  GET: 'm-get', POST: 'm-post', PUT: 'm-put', PATCH: 'm-patch', DELETE: 'm-del',
  HEAD: 'm-get', OPTIONS: 'm-get', CONNECT: 'm-post', TRACE: 'm-get',
};

export function RadioChoices({ label, options, active, select, className, groupLabels }: {
  label: string; options: ReactNode[]; active: number; select: (index: number) => void; className: string;
  groupLabels?: Record<number, string>;
}) {
  function move(event: KeyboardEvent<HTMLDivElement>) {
    const offset = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1
      : ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 0;
    if (!offset) return;
    event.preventDefault();
    const next = (active + offset + options.length) % options.length;
    select(next);
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  }
  const buttons = options.map((option, index) => <button key={index} type="button" role="radio" aria-checked={index === active}
    tabIndex={index === active ? 0 : -1} onClick={() => select(index)}>{option}</button>);
  const groups = groupLabels ? Object.entries(groupLabels) : [];
  return <div className={className} role="radiogroup" aria-label={label} onKeyDown={move}>
    {groups.length ? groups.map(([first, title], i) => <div className="method-group" key={first} role="group" aria-label={title}>
      <span className="grp">{title}</span><div className="method-buttons">{buttons.slice(Number(first), groups[i + 1] ? Number(groups[i + 1][0]) : options.length)}</div>
    </div>) : buttons}
  </div>;
}

export function Property({ name, yes }: { name: string; yes: boolean }) {
  return <span className={yes ? 'prop y' : 'prop n'}>{name} {yes ? '✓' : '✕'}</span>;
}
