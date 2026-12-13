// B4-1 v1.4 시안 전용 — 공통 셸 동작(useStoryDock §11 판정)을 흉내 낸다. 구현 코드가 아니다.
// 주소 인자: ?theme=light|dark  &p=1(P 열기)  &index=1(인덱스 열기)
(function () {
  const params = new URLSearchParams(location.search);
  const root = document.querySelector('.mission-presentation');
  root.dataset.presentationTheme = params.get('theme') === 'light' ? 'light' : 'dark';
  const themeButton = document.querySelector('[data-theme-toggle]');
  const syncTheme = () => { themeButton.textContent = '강의 테마: ' + (root.dataset.presentationTheme === 'dark' ? 'Dark' : 'Light'); };
  themeButton.addEventListener('click', () => {
    root.dataset.presentationTheme = root.dataset.presentationTheme === 'dark' ? 'light' : 'dark';
    syncTheme();
  });
  syncTheme();

  const frame = document.querySelector('.story-dock-frame');
  const pDialog = document.getElementById('story-explanation');
  const indexDialog = document.getElementById('story-index-dialog');
  const indexSlot = document.querySelector('.story-index-slot');
  const rail = document.querySelector('.story-index-rail');
  const pButtons = document.querySelectorAll('[data-p-toggle]');
  const indexButton = document.querySelector('[data-index-toggle]');
  const state = { p: params.get('p') === '1', index: params.get('index') === '1', last: params.get('p') === '1' ? 'p' : 'index' };
  const P = 440, INDEX = 288, RAIL = 56, MIN = 1280;

  function modes(W) {
    let p = null, index = null;
    if (state.p) p = W - P >= MIN ? 'dock' : 'drawer';
    if (state.index) {
      const left = W - (p === 'dock' ? P : 0);
      index = left - INDEX >= MIN ? 'dock' : p === 'dock' && left - RAIL >= MIN ? 'rail' : 'drawer';
    }
    if (p === 'drawer' && index === 'drawer') { if (state.last === 'p') { index = null; state.index = false; } else { p = null; state.p = false; } }
    return { p, index };
  }
  function close(d) { if (d.open) d.close(); }
  function apply() {
    const W = frame.clientWidth;
    const m = modes(W);
    close(pDialog); close(indexDialog);
    pDialog.dataset.storyP = m.p || '';
    if (m.p === 'dock') pDialog.show(); else if (m.p === 'drawer') pDialog.showModal();
    if (m.p) pDialog.querySelector('h2').setAttribute('tabindex', '-1'), pDialog.querySelector('h2').focus({ preventScroll: true });
    indexSlot.dataset.storyIndex = m.index || '';
    rail.hidden = m.index !== 'rail';
    if (m.index === 'dock') indexDialog.show(); else if (m.index === 'drawer') indexDialog.showModal();
    pButtons.forEach(b => b.setAttribute('aria-expanded', String(Boolean(m.p))));
    indexButton.setAttribute('aria-expanded', String(Boolean(m.index)));
    document.documentElement.dataset.frameWidth = String(W);
  }
  pButtons.forEach(b => b.addEventListener('click', () => { state.p = !state.p; state.last = 'p'; apply(); }));
  indexButton.addEventListener('click', () => { state.index = !state.index; state.last = 'index'; apply(); });
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => { state[b.dataset.close] = false; apply(); }));
  document.querySelectorAll('[data-switch]').forEach(b => b.addEventListener('click', () => {
    const to = b.dataset.switch; state.p = to === 'p'; state.index = to === 'index'; state.last = to; apply();
  }));
  [pDialog, indexDialog].forEach(d => d.addEventListener('cancel', e => { e.preventDefault(); state[d === pDialog ? 'p' : 'index'] = false; apply(); }));
  document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 'p' || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.target.closest && e.target.closest('input,textarea,[contenteditable]')) return;
    state.p = !state.p; state.last = 'p'; apply();
  });
  new ResizeObserver(apply).observe(frame);
  apply();
})();
