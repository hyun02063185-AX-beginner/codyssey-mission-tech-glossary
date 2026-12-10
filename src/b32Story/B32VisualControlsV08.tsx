import type { KeyboardEvent } from 'react';

export function Segment({ label, labels, selected, onSelect }: {
  label: string; labels: readonly string[]; selected: number; onSelect: (index: number) => void;
}) {
  function onKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const offset = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 0;
    if (!offset) return;
    event.preventDefault();
    const next = (index + offset + labels.length) % labels.length;
    onSelect(next);
    event.currentTarget.parentElement?.querySelectorAll('button')[next]?.focus();
  }
  return <div className="controls">
    <span className="lbl" aria-hidden="true">{label}</span>
    <div className="seg" role="radiogroup" aria-label={label}>
      {labels.map((text, i) => <button key={text} type="button" role="radio" aria-checked={i === selected}
        tabIndex={selected === i ? 0 : -1} onClick={() => onSelect(i)} onKeyDown={event => onKeys(event, i)}>{text}</button>)}
    </div>
  </div>;
}

// The static draft values contain optional inline evidence and result highlights.
export function Annotated({ text }: { text: string }) {
  const pieces = text.split(/<span class="([\w -]+)">([^<]*)<\/span>/g);
  return <>{pieces[0]}{Array.from({ length: (pieces.length - 1) / 3 }, (_, i) => {
    const index = i * 3 + 1;
    return <span key={i}><span className={pieces[index]}>{pieces[index + 1]}</span>{pieces[index + 2]}</span>;
  })}</>;
}

export function Arrow() {
  return <span className="arrow-r" aria-hidden="true">›</span>;
}

export function Checks({ checks, statuses, labels, notes }: {
  checks: readonly (readonly (string | null)[])[]; statuses: string[]; labels: Record<string, string>; notes: (string | null)[];
}) {
  return <ol className="checks">{checks.map(([number, name, type, rule, detail], index) => {
    const status = statuses[index];
    return <li className={'ck ' + status} key={number}>
      <span className="n">{number}</span>
      <span className="body">
        <span className="nm">{name} <span className={'tag ' + (type ?? '')}>
          {type === 'regex' ? '정규식' : type === 'len' ? '글자 수' : '조립'}</span></span>
        <span className="rule">{rule}{detail && <> · <small>{detail}</small></>}</span>
      </span>
      <span className="res">{labels[status]}{notes[index] && <small>{notes[index]}</small>}</span>
    </li>;
  })}</ol>;
}
