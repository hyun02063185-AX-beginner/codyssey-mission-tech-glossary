import { useRef, type ReactNode } from 'react';

export function InstructorNotes({ script, children }: { script: string; children: ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  return <>
    <button className="b41-nav" type="button" ref={opener} aria-haspopup="dialog"
      aria-controls="b42-notes" onClick={() => drawer.current?.showModal()}>발표자 노트</button>
    <dialog id="b42-notes" className="b42-notes" ref={drawer} aria-labelledby="b42-notes-title"
      onClose={() => opener.current?.focus()}>
      <header>
        <h2 id="b42-notes-title">발표자 노트</h2>
        <button className="b41-nav" type="button" autoFocus onClick={() => drawer.current?.close()}>닫기</button>
      </header>
      <div className="b42-note-body">
        <blockquote>{script}</blockquote>
        <h3>화면 원고의 상세 설명</h3>
        {children}
      </div>
    </dialog>
  </>;
}
