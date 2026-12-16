// 검토용 시안 공용 동작: 테마 · P/인덱스 dock 판정(UI §11 식 그대로) · 주소 해시 상태.
// #theme=light · #p=open · #index=open 으로 캡처 상태를 고른다. 외부 요청 없음.
(function () {
  const hash = new URLSearchParams(location.hash.slice(1));
  const html = document.documentElement;
  html.dataset.theme = hash.get('theme') === 'light' ? 'light' : 'dark';
  const P = 440, I = 288, R = 56, MIN = 1280;
  const state = { p: hash.get('p') === 'open', i: hash.get('index') === 'open', last: 'p' };

  function layout() {
    if (!document.getElementById('p-panel')) return;
    const W = html.clientWidth;               // 스크롤바를 뺀 프레임 폭
    const body = document.body;
    body.classList.remove('p-dock', 'p-drawer', 'i-dock', 'i-rail', 'i-drawer');
    const pDock = state.p && W - P >= MIN;
    const left = W - (pDock ? P : 0);
    let iMode = 'none';
    if (state.i) iMode = left - I >= MIN ? 'dock' : (pDock && left - R >= MIN) ? 'rail-open' : 'drawer';
    else if (pDock && left - R >= MIN) iMode = 'rail';
    // 서랍은 한 번에 하나: 둘 다 서랍이면 마지막에 연 것만
    let pOpen = state.p, iOpen = state.i;
    if (state.p && !pDock && iMode === 'drawer') { if (state.last === 'p') iOpen = false; else pOpen = false; }
    if (pOpen) body.classList.add(pDock ? 'p-dock' : 'p-drawer');
    if (iOpen && iMode === 'dock') body.classList.add('i-dock');
    else if (iOpen && (iMode === 'drawer' || iMode === 'rail-open')) body.classList.add('i-drawer');
    if (iMode === 'rail' || iMode === 'rail-open') body.classList.add('i-rail');
    document.getElementById('p-panel').classList.toggle('open', pOpen);
    document.getElementById('i-panel').classList.toggle('open', iOpen && iMode !== 'rail');
    document.querySelectorAll('[data-open="p"]').forEach(b => b.setAttribute('aria-expanded', String(pOpen)));
    document.querySelectorAll('[data-open="i"]').forEach(b => b.setAttribute('aria-expanded', String(iOpen)));
    body.dataset.frame = `W=${W} P=${pOpen ? (pDock ? 'dock' : 'drawer') : 'closed'} I=${iOpen ? iMode : iMode === 'rail' ? 'rail' : 'closed'}`;
  }
  function toggle(which) { state[which] = !state[which]; if (state[which]) state.last = which; layout(); }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-open]'); if (b) toggle(b.dataset.open);
    const c = e.target.closest('[data-close]'); if (c) { state[c.dataset.close] = false; layout(); }
    const t = e.target.closest('[data-theme-set]'); if (t) { html.dataset.theme = t.dataset.themeSet; syncTheme(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { state.p = false; state.i = false; layout(); }
    if ((e.key === 'p' || e.key === 'P') && !e.isComposing && !e.altKey && !e.ctrlKey && !e.metaKey && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) toggle('p');
  });
  function syncTheme() { document.querySelectorAll('[data-theme-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeSet === html.dataset.theme))); }
  // 사전 학습 8장면 · 단계 4개 (learning-v0.8.md `### rest` 그대로)
  const stages = ['HTTP 기초', 'HTTP 메서드', 'REST', '시뮬레이션과 미션 연결'];
  const scenes = [
    [0, 'HTTP란 무엇인가?', 's1-http.html'], [0, 'HTTP 요청과 응답의 구조'], [1, '대표 HTTP 메서드 9개의 기능'], [1, '안전성과 멱등성'],
    [2, 'REST의 자원 중심 API 설계', 's5-resource.html'], [2, 'REST와 CRUD'], [3, 'REST CRUD 시뮬레이션', 's7-sim.html'], [3, 'B3-2의 AI API 요청'],
  ];
  function chrome() {
    const n = Number(document.body.dataset.scene), cur = scenes[n - 1];
    const keep = location.hash;
    const flow = document.getElementById('flow');
    if (flow) flow.innerHTML = stages.map((s, i) => `<span class="${i === cur[0] ? 'now' : i < cur[0] ? 'done' : ''}"${i === cur[0] ? ' aria-current="step"' : ''}>${s}</span>`).join('');
    const pos = document.getElementById('pos'); if (pos) pos.textContent = `사전 학습 ${n} / 8`;
    const idx = document.getElementById('i-list');
    if (idx) idx.innerHTML = stages.map((s, g) => `<p class="idx-group">${s}</p>` + scenes.map((sc, i) => sc[0] !== g ? '' :
      `<a class="${i + 1 === n ? 'now' : ''}" href="${sc[2] ? sc[2] + keep : '#'}"${i + 1 === n ? ' aria-current="page"' : ''}>${i + 1}. ${sc[1]}</a>`).join('')).join('');
    const rail = document.getElementById('rail');
    if (rail) rail.innerHTML = '<button class="btn" data-open="i" aria-label="학습 인덱스">≡</button>' + scenes.map((_, i) => `<i class="${i + 1 === n ? 'now' : ''}"></i>`).join('');
  }
  addEventListener('resize', layout);
  addEventListener('DOMContentLoaded', () => { chrome(); syncTheme(); layout(); });
})();
