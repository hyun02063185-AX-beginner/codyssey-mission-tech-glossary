import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

type Panel = 'p' | 'index';
type PanelMode = 'dock' | 'drawer' | 'rail' | null;
type Frame = { width: number; minimum: number; explanation: number; index: number; rail: number | null };
type Panels = { p: boolean; index: boolean; expandedRail: boolean; last: Panel };
const closed: Panels = { p: false, index: false, expandedRail: false, last: 'index' };

export function planStoryDock(frame: Frame, pOpen: boolean, indexOpen: boolean) {
  const pDock = pOpen && frame.width - frame.explanation >= frame.minimum;
  const left = frame.width - (pDock ? frame.explanation : 0);
  const p: PanelMode = pOpen ? (pDock ? 'dock' : 'drawer') : null;
  const index: PanelMode = !indexOpen ? null : left - frame.index >= frame.minimum ? 'dock'
    : pDock && frame.rail !== null && left - frame.rail >= frame.minimum ? 'rail' : 'drawer';
  return { p, index };
}

function settle(frame: Frame, wanted: Panels): Panels {
  const mode = planStoryDock(frame, wanted.p, wanted.index);
  if (mode.p === 'drawer' && mode.index === 'drawer') {
    return { ...wanted, [wanted.last === 'p' ? 'index' : 'p']: false, expandedRail: false };
  }
  return wanted.expandedRail && mode.index !== 'rail' ? { ...wanted, expandedRail: false } : wanted;
}

export type StoryIndexStorage = 'local' | 'session';

export function storyIndexStorage(storage: StoryIndexStorage = 'local') {
  return storage === 'session' ? window.sessionStorage : window.localStorage;
}

type StoryDockOptions = {
  frame: RefObject<HTMLDivElement | null>;
  screenKey: string;
  storageKey?: string;
  storage?: StoryIndexStorage;
  railEnabled: boolean;
};

export function useStoryDock({ frame, screenKey, storageKey, storage, railEnabled }: StoryDockOptions) {
  const pDialog = useRef<HTMLDialogElement>(null);
  const indexDialog = useRef<HTMLDialogElement>(null);
  const pTitle = useRef<HTMLHeadingElement>(null);
  const indexTitle = useRef<HTMLHeadingElement>(null);
  const pTrigger = useRef<HTMLButtonElement>(null);
  const indexTrigger = useRef<HTMLButtonElement>(null);
  const railTrigger = useRef<HTMLButtonElement>(null);
  const openers = useRef<Partial<Record<Panel, HTMLElement>>>({});
  const pending = useRef<{ panel: Panel; returnTo?: HTMLElement | null } | null>(null);
  const [state, setState] = useState<{ frame: Frame; screen: string; panels: Panels }>();
  const current = state?.screen === screenKey ? state : undefined;
  const wanted = current?.panels ?? closed;
  const mode = current ? planStoryDock(current.frame, wanted.p, wanted.index) : { p: null, index: null };
  const indexModal = mode.index === 'drawer' || (mode.index === 'rail' && wanted.expandedRail);
  const modal = indexModal ? 'index' : mode.p === 'drawer' ? 'p' : null;

  useLayoutEffect(() => {
    if (!frame.current) return;
    const element = frame.current;
    pending.current = null;
    openers.current = {};
    const measure = () => {
      const tokens = getComputedStyle(element);
      const size = (name: string) => parseFloat(tokens.getPropertyValue('--story-' + name));
      const next = {
        width: Math.floor(element.getBoundingClientRect().width),
        minimum: size('dock-min'),
        explanation: size('p-width'),
        index: size('index-width'),
        rail: railEnabled ? size('rail-width') : null,
      };
      setState(previous => {
        if (previous?.screen === screenKey) {
          if (previous.frame.width === next.width && previous.frame.rail === next.rail) return previous;
          return { ...previous, frame: next, panels: settle(next, previous.panels) };
        }
        let pinned = false;
        try { pinned = storageKey !== undefined && storyIndexStorage(storage).getItem(storageKey) === 'open'; } catch { /* Storage is optional. */ }
        return { frame: next, screen: screenKey, panels: { ...closed,
          index: pinned && planStoryDock(next, false, true).index === 'dock' } };
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [frame, railEnabled, screenKey, storageKey, storage]);

  useLayoutEffect(() => {
    const p = pDialog.current;
    const index = indexDialog.current;
    return () => {
      if (p?.open) p.close();
      if (index?.open) index.close();
    };
  }, []);

  useLayoutEffect(() => {
    const panels = [
      { panel: 'p' as const, dialog: pDialog.current, visible: Boolean(mode.p), modal: mode.p === 'drawer' },
      { panel: 'index' as const, dialog: indexDialog.current, visible: mode.index === 'dock' || indexModal, modal: indexModal },
    ];
    const active = document.activeElement;
    let resizedFocus: Panel | undefined;
    let showedDock = false;
    for (const { panel, dialog, visible, modal } of panels) {
      if (dialog?.open && (!visible || dialog.matches(':modal') !== modal)) {
        if (mode[panel] && dialog.contains(active)) resizedFocus = panel;
        dialog.close();
      }
    }
    for (const { panel, dialog, visible, modal } of panels) {
      if (!visible || !dialog || dialog.open) continue;
      if (modal) {
        dialog.showModal();
        resizedFocus = panel;
      } else {
        dialog.show();
        showedDock = true;
      }
    }
    const request = pending.current;
    pending.current = null;
    const panel = request?.panel ?? resizedFocus;
    if (!panel) {
      if (showedDock && !modal && active instanceof HTMLElement && active.getClientRects().length) active.focus({ preventScroll: true });
      return;
    }
    const trigger = panel === 'p' ? pTrigger.current : indexTrigger.current;
    const title = panel === 'p' ? pTitle.current : indexTitle.current;
    const destination = mode[panel] === 'rail' && !indexModal ? railTrigger.current : title;
    const activeModal = modal === 'p' ? pDialog.current : modal === 'index' ? indexDialog.current : null;
    const candidates = request && 'returnTo' in request
      ? [request.returnTo, trigger]
      : [destination, trigger];
    const target = candidates.find(element => element?.getClientRects().length && (!activeModal || activeModal.contains(element)));
    target?.focus({ preventScroll: true });
  });

  function update(change: (old: Panels) => Panels) {
    const width = frame.current?.getBoundingClientRect().width;
    setState(previous => {
      if (previous?.screen !== screenKey) return previous;
      const measured = width === undefined ? previous.frame : { ...previous.frame, width: Math.floor(width) };
      return { ...previous, frame: measured, panels: settle(measured, change(previous.panels)) };
    });
  }

  function savePinned(open: boolean) {
    if (storageKey === undefined) return;
    try { storyIndexStorage(storage).setItem(storageKey, open ? 'open' : 'closed'); } catch { /* Storage is optional. */ }
  }

  function open(panel: Panel, opener: HTMLElement | null) {
    if (!current) return;
    if (opener) openers.current[panel] = opener;
    pending.current = { panel };
    if (panel === 'index' && planStoryDock(current.frame, wanted.p, true).index !== 'drawer') savePinned(true);
    update(old => ({ ...old, [panel]: true, last: panel }));
  }

  function close(panel: Panel) {
    if (panel === 'index' && wanted.expandedRail) {
      pending.current = { panel, returnTo: railTrigger.current };
      update(old => ({ ...old, expandedRail: false }));
      return;
    }
    if (panel === 'index' && mode.index && mode.index !== 'drawer') savePinned(false);
    pending.current = { panel, returnTo: openers.current[panel] };
    update(old => ({ ...old, [panel]: false }));
  }

  function switchTo(panel: Panel) {
    const from = panel === 'p' ? 'index' : 'p';
    openers.current[panel] = openers.current[from] ?? (from === 'p' ? pTrigger.current : indexTrigger.current) ?? undefined;
    pending.current = { panel };
    if (panel === 'index' && current && planStoryDock(current.frame, false, true).index === 'dock') savePinned(true);
    update(old => ({ ...old, [from]: false, [panel]: true, last: panel, expandedRail: false }));
  }

  function toggle(panel: Panel, opener: HTMLElement | null) {
    if (mode[panel]) close(panel);
    else open(panel, opener);
  }

  function expandRail() {
    pending.current = { panel: 'index' };
    update(old => ({ ...old, expandedRail: true, last: 'index' }));
  }

  // Escape inside a modal is handled by its cancel event. Escape in a dock closes the last open panel.
  useLayoutEffect(() => {
    function shortcuts(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      const activeModal = target?.closest('dialog:modal');
      if (activeModal && activeModal !== pDialog.current && activeModal !== indexDialog.current) return;
      if (event.key === 'Escape' && !modal) {
        const last = wanted.last;
        const other = last === 'p' ? 'index' : 'p';
        const panel = mode[last] ? last : mode[other] ? other : null;
        if (panel) {
          event.preventDefault();
          close(panel);
        }
      }
      if (event.key.toLowerCase() !== 'p' || target?.closest('input,textarea,select,[contenteditable]')) return;
      event.preventDefault();
      if (indexDialog.current?.matches(':modal')) switchTo('p');
      else toggle('p', pTrigger.current);
    }
    window.addEventListener('keydown', shortcuts);
    return () => window.removeEventListener('keydown', shortcuts);
  });

  return { pDialog, indexDialog, pTitle, indexTitle, pTrigger, indexTrigger, railTrigger,
    mode, modal, toggle, close, switchTo, expandRail };
}
