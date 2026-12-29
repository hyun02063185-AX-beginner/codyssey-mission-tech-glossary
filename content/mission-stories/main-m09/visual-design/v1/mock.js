// B5-1 대표 시안 전용 셸. 구현 코드가 아니다. 주소 인자: ?step=0.. &theme=light &p=1
const R = (x, y, w, h, c, r = 10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
const T = (x, y, s, c = 'sub') => `<text x="${x}" y="${y}" class="${c}">${s}</text>`;
const O = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
// kind: ink | py | ok | warn, ends: 'end' | 'both' | ''
const L = (d, kind = 'ink', ends = 'end', extra = '') =>
  `<path d="${d}" class="l-${kind} ${extra}"${ends ? ` marker-end="url(#a-${kind})"` : ''}${ends === 'both' ? ` marker-start="url(#a-${kind})"` : ''}/>`;
const COLORS = { ink: '--presentation-muted', py: '--presentation-python', ok: '--presentation-app', warn: '--presentation-real' };
const DEFS = '<defs>' + Object.entries(COLORS).map(([k, v]) =>
  `<marker id="a-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="15" markerHeight="15" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(${v})"/></marker>`).join('') + '</defs>';
const SRC = 'https://github.com/hyun02063185-AX-beginner/Codyssey_B5-1/blob/e7492be938d9c83fa8f1149cc2336fe599488c18/';

function mount(S) {
  const q = new URLSearchParams(location.search);
  let step = Math.min(Number(q.get('step') ?? 0), S.steps.length - 1), open = q.get('p') === '1';
  document.title = `B5-1 시안 ${S.id} · ${S.title}`;
  document.body.innerHTML = `<div class="mission-presentation" data-presentation-theme="${q.get('theme') === 'light' ? 'light' : 'dark'}">
<header class="gnb"><b>본과정 B5-1 · Mini Redis</b><span class="mock">학습용 시안 ${S.id} · 구현 아님</span><button type="button" id="theme">Dark / Light</button></header>
<div class="mission-story-shell"><div class="story-dock-frame"><div class="story-dock-stage story-deck"><main class="story-slide">
<nav class="story-top-nav" aria-label="화면 이동 (위)"><button type="button">학습 인덱스</button><span class="story-context">${S.part}</span><span class="story-progress">${S.pos}</span>
<div class="story-top-actions"><button type="button">← 이전</button><button type="button" class="story-next-button">다음 →</button><button type="button" data-p>설명 (P)</button></div></nav>
<p class="story-scene-title">${S.place}</p>
<h1 tabindex="-1">${S.title}</h1>
<p class="question">${S.question}</p>
<p class="story-lead story-text">${S.lead}</p>
<figure><div class="controls"><div class="steps" role="group" aria-label="단계 선택">${S.steps.map((s, i) => `<button type="button" data-step="${i}">${s}</button>`).join('')}</div>
<button type="button" class="go" id="go">한 단계 ▶</button><button type="button" id="reset">초기화</button></div>
<svg class="fig" viewBox="0 0 1280 ${S.height}" role="img" aria-label="${S.alt}"></svg>
<p class="status" role="status"></p></figure>
<p class="story-caution story-text"><b>주의</b>${S.caution}</p>
<p class="story-source">${S.source}</p>
<p class="story-next story-text"><b>다음으로</b> ${S.next}</p>
<nav class="story-bottom-nav" aria-label="화면 이동 (아래)"><button type="button">← ${S.prevTitle}</button><button type="button" class="story-next-button">${S.nextTitle} →</button><button type="button" data-p>설명 보기 (P)</button></nav>
</main></div>
<dialog class="story-dock-panel story-explanation" aria-labelledby="p-title"><header><h2 id="p-title">설명 · ${S.title}</h2><button type="button" id="p-close">닫기</button></header>
<div class="story-explanation-body" tabindex="0"><h3>화면에서 옮긴 문장 (원고 그대로)</h3>${S.moved.map(m => `<blockquote>${m}</blockquote>`).join('')}${S.detail}
<h3>이해 확인</h3>${S.quiz}<h3>근거</h3>${S.evidence}</div></dialog></div></div></div>`;
  const $ = s => document.querySelector(s), dialog = $('dialog');
  function draw() {
    $('svg.fig').innerHTML = DEFS + S.render(step);
    $('.status').innerHTML = S.status[step];
    document.querySelectorAll('[data-step]').forEach((b, i) => b.setAttribute('aria-pressed', i === step));
    $('#go').disabled = step === S.steps.length - 1;
  }
  // UI 기준 §11: 본문이 1280px 이상 남으면 붙이고, 아니면 서랍
  function panel() {
    if (dialog.open) dialog.close();
    const dock = $('.story-dock-frame').clientWidth - 440 >= 1280;
    dialog.dataset.storyP = open ? (dock ? 'dock' : 'drawer') : '';
    if (open) dock ? dialog.show() : dialog.showModal();
    document.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-expanded', open));
  }
  const toggle = v => { open = v; panel(); };
  document.querySelectorAll('[data-step]').forEach((b, i) => b.onclick = () => { step = i; draw(); });
  document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => toggle(!open));
  $('#go').onclick = () => { step++; draw(); };
  $('#reset').onclick = () => { step = 0; draw(); };
  $('#p-close').onclick = () => toggle(false);
  dialog.oncancel = e => { e.preventDefault(); toggle(false); };
  $('#theme').onclick = () => { const d = $('.mission-presentation').dataset; d.presentationTheme = d.presentationTheme === 'dark' ? 'light' : 'dark'; };
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'p' && !e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) toggle(!open); });
  let width = 0;
  new ResizeObserver(() => { const w = $('.story-dock-frame').clientWidth; if (w !== width) { width = w; panel(); } }).observe($('.story-dock-frame'));
  draw();
}
