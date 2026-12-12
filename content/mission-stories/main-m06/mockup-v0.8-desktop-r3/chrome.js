// 시안 r3.1 공통 동작 v2: 학습 인덱스 · P 패널 · 테마 · 주소 상태 (정적 시안용, 운영 코드 아님)
// 원본: Claude artifact 「B3-2 PC 학습 화면 — Claude·Codex 교차 검토와 최종 시안」 r3/chrome.js · Owner 승인 2026-12-12
// 배치 판정은 뷰포트 상수가 아니라 실제 프레임 폭(스크롤바 제외 clientWidth)으로 한다.
//   본문 외곽 최소 1280 = --story-dock-min. 붙일 자리가 있으면 비모달로 옆에 붙이고(dock),
//   없으면 모달 서랍(dialog.showModal). 서랍은 한 번에 하나이며 서랍 안 전환 버튼으로 바꾼다.
// 주소 해시(시안 재현용): #case=2&p=1&idx=1&theme=light&pmode=dock
(() => {
  const UNITS = [
    ['intro', '명령 한 줄에서 검토용 초안까지'], ['git-ask', 'Python이 Git에게 묻는 것'],
    ['git-result', 'Git 실행 결과: 내용과 성공 여부'], ['context', '보내기 전에: Git 문맥과 Safe Mode'],
    ['prompt', '미션 규칙을 system 프롬프트로'], ['request-json', '요청 JSON: 규칙 · 문맥 · 생성 설정'],
    ['api-request', '외부 AI API 요청과 인증'], ['temperature', 'Temperature: 다음 표현을 고르는 확률'],
    ['max-tokens', 'Max Tokens: 생성 상한과 끊긴 초안'], ['http-response', 'HTTP 응답: 내용과 성공 여부'],
    ['response-extract', '응답 JSON에서 초안 꺼내기'], ['validate-exit', '출력 검증과 프로그램의 종료'],
    ['human-judgment', '형식 검증 다음은 사람의 판단'],
  ];
  const MOCK = { intro: 'intro.html', context: 'context.html', 'request-json': 'request-json.html', 'validate-exit': 'validate-exit.html' };
  const S = window.SCENE, body = document.body, root = document.documentElement;
  const hash = new URLSearchParams(location.hash.slice(1));
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const css = (v) => parseFloat(getComputedStyle(root).getPropertyValue(v));

  // 테마
  const themeBtn = document.querySelector('.site-bar .theme');
  const setTheme = (t) => { root.dataset.theme = t; themeBtn.textContent = '테마: ' + (t === 'light' ? 'Light' : 'Dark'); };
  setTheme(hash.get('theme') === 'light' ? 'light' : 'dark');
  themeBtn.addEventListener('click', () => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light'));
  const forceDock = hash.get('pmode') === 'dock';

  // 인덱스 · P 내용 (dialog 하나가 dock/서랍 두 모드를 모두 맡는다 → 내용 중복 없음)
  const idx = document.getElementById('idx'), pp = document.getElementById('pp');
  const items = UNITS.map(([id, t], i) => {
    const label = `${i + 1} · ${esc(t)}`;
    if (id === S.id) return `<li><span aria-current="page">${label}<br><small>현재 화면</small></span></li>`;
    return MOCK[id] ? `<li><a href="${MOCK[id]}">${label}</a></li>` : `<li><span>${label}</span></li>`;
  }).join('');
  const rail = UNITS.map(([id, t], i) => id === S.id ? `<span aria-current="page" aria-label="${i + 1} · ${esc(t)} (현재 화면)">${i + 1}</span>`
    : MOCK[id] ? `<a href="${MOCK[id]}" aria-label="${i + 1} · ${esc(t)}">${i + 1}</a>` : `<span aria-label="${i + 1} · ${esc(t)}">${i + 1}</span>`).join('');
  idx.innerHTML = `<div class="full"><div class="panel-head"><h2 id="idx-h" tabindex="-1">학습 인덱스</h2>
      <button type="button" class="switch" data-switch="p">설명 (P)로 전환</button><button type="button" data-close="idx">닫기</button></div>
    <p class="meta">관점: 전체 · Main ${S.n} / 13</p>
    <div class="grp">사전 필수 학습<small>화면 8개</small></div>
    <div class="grp">Main Quest<small>화면 13개 · 지금 여기</small></div><ol>${items}</ol>
    <div class="grp">Side Quest A — Git 스테이징<small>화면 4개</small></div><div class="grp">Practice Lab<small>Lab 01 ~ Lab 09</small></div><p class="meta"><a>학습 허브로</a> · <a>관점 바꾸기</a></p></div>
    <nav class="rail" aria-label="학습 인덱스 (접힘)"><button type="button" data-act="expand" aria-label="학습 인덱스 전체 보기">≡</button>${rail}</nav>`;
  pp.innerHTML = `<div class="panel-head"><h2 id="pp-h" tabindex="-1">${esc(S.title)}</h2>
      <button type="button" class="switch" data-switch="idx">학습 인덱스로 전환</button><button type="button" data-close="p">닫기 (Esc)</button></div><div class="body"></div>`;
  pp.querySelector('.body').append(document.getElementById('p-tpl').content.cloneNode(true));

  // 배치 판정 (실제 폭)
  function plan(pOpen, iOpen) {
    // 스크롤바·거터를 뺀 실제 프레임 폭 (Codex 2단계 1a: clientWidth 기록이 실제 배치보다 15px 컸음)
    const W = Math.floor(document.querySelector('.frame').getBoundingClientRect().width), min = css('--story-dock-min'), P = css('--p-w'), I = css('--idx-w'), R = css('--rail-w');
    const pDock = pOpen && (forceDock || W - P >= min);
    let iMode = null;
    if (iOpen) {
      const left = W - (pDock ? P : 0);
      iMode = left - I >= min ? 'dock' : (pDock && left - R >= min ? 'rail' : 'drawer');
    }
    return { p: pOpen ? (pDock ? 'dock' : 'drawer') : null, i: iMode };
  }
  let want = { p: false, i: false }, openers = {}, lastOpened = null;
  const shown = (el) => !!el && el.isConnected && el.getClientRects().length > 0;
  const firstShown = (...els) => els.find(shown) || document.querySelector('h1');
  function apply(focusWhich) {
    // 서랍은 하나: 둘 다 서랍이어야 하면 마지막으로 연 것만 남긴다
    if (!want.i) body.classList.remove('idx-expanded');
    let m = plan(want.p, want.i);
    if (m.p === 'drawer' && m.i === 'drawer') { if (lastOpened === 'p') want.i = false; else want.p = false; m = plan(want.p, want.i); }
    for (const [el, mode] of [[pp, m.p], [idx, m.i]]) {
      const modal = mode === 'drawer' || (el === idx && body.classList.contains('idx-expanded'));
      if (!mode) { if (el.open) el.close(); continue; }
      if (el.open && el.matches(':modal') !== modal) el.close();
      if (!el.open) modal ? el.showModal() : el.show();
      el.dataset.mode = el === idx && body.classList.contains('idx-expanded') ? 'drawer' : mode;
    }
    body.dataset.p = m.p || ''; body.dataset.i = m.i || '';
    document.querySelectorAll('[data-act="p"]').forEach((b) => b.setAttribute('aria-expanded', String(!!m.p)));
    document.querySelectorAll('[data-act="idx"]').forEach((b) => b.setAttribute('aria-expanded', String(!!m.i)));
    if (focusWhich) {
      const el = focusWhich === 'p' ? pp : idx;
      // 레일로 접힌 인덱스는 제목이 숨겨지므로 레일의 '전체 보기' 버튼으로 보낸다
      firstShown(el === idx && el.dataset.mode === 'rail' ? idx.querySelector('.rail [data-act="expand"]') : el.querySelector('h2'), el.querySelector('h2')).focus();
    }
  }
  function open(which, opener, focus = true) { want[which === 'p' ? 'p' : 'i'] = true; if (opener) openers[which] = opener; lastOpened = which; apply(focus && which); }
  function close(which, restore = true) {
    want[which === 'p' ? 'p' : 'i'] = false; if (which === 'idx') body.classList.remove('idx-expanded'); apply();
    if (restore) firstShown(openers[which], document.querySelector(`.topnav [data-act="${which}"]`)).focus();
  }
  const isOpen = (which) => (which === 'p' ? pp : idx).open;
  // 서랍 안 전환과 P 키가 같은 경로를 쓴다. 복귀 지점은 처음 연 도구의 트리거를 이어받는다.
  function switchTo(to) { const from = to === 'p' ? 'idx' : 'p'; want[from === 'p' ? 'p' : 'i'] = false; body.classList.remove('idx-expanded'); open(to, openers[from]); }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act],[data-close],[data-switch]'); if (!b) return;
    if (b.dataset.close) return close(b.dataset.close);
    if (b.dataset.switch) return switchTo(b.dataset.switch);
    if (b.dataset.act === 'expand') { body.classList.add('idx-expanded'); want.i = true; lastOpened = 'idx'; idx.close(); apply('idx'); return; }
    if (b.dataset.act === 'p' || b.dataset.act === 'idx') isOpen(b.dataset.act) ? close(b.dataset.act) : open(b.dataset.act, b);
  });
  for (const [el, which] of [[pp, 'p'], [idx, 'idx']]) el.addEventListener('cancel', (e) => { e.preventDefault(); if (which === 'idx' && body.classList.contains('idx-expanded')) { body.classList.remove('idx-expanded'); idx.close(); apply(); firstShown(idx.querySelector('.rail [data-act="expand"]'), idx.querySelector('h2')).focus(); return; } close(which); });
  document.addEventListener('keydown', (e) => {
    if (e.isComposing || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (e.key === 'Escape' && !document.querySelector('dialog:modal')) {
      const last = [lastOpened, lastOpened === 'p' ? 'idx' : 'p'].find((w) => w && isOpen(w)); if (last) { e.preventDefault(); close(last); }
    } else if (e.key === 'p' || e.key === 'P') {
      if (idx.matches(':modal')) switchTo('p'); else isOpen('p') ? close('p') : open('p', document.querySelector('.topnav [data-act="p"]'));
    }
  });
  new ResizeObserver(() => apply()).observe(root);
  if (hash.get('idx') === '1') { want.i = true; lastOpened = 'idx'; openers.idx = document.querySelector('.topnav [data-act="idx"]'); }
  if (hash.get('p') === '1') { want.p = true; lastOpened = 'p'; openers.p = document.querySelector('.topnav [data-act="p"]'); }
  apply();
})();
