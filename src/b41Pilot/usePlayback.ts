import { useEffect, useReducer, useState } from 'react';
import { advancePlayback, initialPlayback, type PlaybackAction } from './simulation';

const motionQuery = '(prefers-reduced-motion: reduce)';

export function usePlayback(lastStep: number, startComplete = false) {
  const [state, dispatch] = useReducer(
    (current: typeof initialPlayback, action: PlaybackAction) => advancePlayback(current, action, lastStep),
    startComplete ? advancePlayback(initialPlayback, { type: 'jump', step: lastStep }, lastStep) : initialPlayback,
  );
  const [reduced, setReduced] = useState(() => window.matchMedia(motionQuery).matches);

  useEffect(() => {
    const query = window.matchMedia(motionQuery);
    function update() {
      setReduced(query.matches);
      if (query.matches) dispatch({ type: 'pause' });
    }
    query.addEventListener('change', update);
    update();
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reduced || state.phase !== 'playing') return;
    const timer = window.setTimeout(() => dispatch({ type: 'tick' }), 850);
    return () => window.clearTimeout(timer);
  }, [reduced, state.phase, state.step, lastStep]);

  return { state, dispatch, reduced, lastStep };
}
