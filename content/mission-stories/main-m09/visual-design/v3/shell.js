// B5-1 시안 v3 전용 셸. 구현 코드가 아니다. 주소 인자: ?theme=light &p=1
// 그림 조각은 v1/mock.js, 색과 글자는 공개 화면의 b51Story.css를 그대로 쓴다.
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https:[^)]+)\)/g, '<a href="$2">$1</a>');
function blocks(md) {
  return md.trim().split(/\n\s*\n/).map(b => {
    if (b.startsWith('### ')) return `<h3>${inline(b.slice(4))}</h3>`;
    if (b.startsWith('|')) {
      const rows = b.split('\n').filter((_, i) => i !== 1).map((r, i) => '<tr>' + r.replace(/^\||\|$/g, '').split('|').map(c => i ? `<td>${inline(c.trim())}</td>` : `<th>${inline(c.trim())}</th>`).join('') + '</tr>');
      return `<div class="b51-table"><table>${rows.join('')}</table></div>`;
    }
    return `<p>${inline(b)}</p>`;
  }).join('');
}
async function mount3(S) {
  const text = await (await fetch('manuscript-draft.md')).text();
  const body = text.split(/^## /m).find(part => part.startsWith(S.id + '. ')), title = body.split('\n')[0].slice(S.id.length + 2);
  const [screen, more] = body.slice(body.indexOf('\n')).split(/^\*\*P\*\*$/m);
  const field = name => inline(new RegExp(`^\\*\\*${name}\\*\\* (.+)$`, 'm').exec(screen)?.[1] ?? '');
  const lead = inline(screen.trim().split(/\n\s*\n/).find(p => !p.startsWith('**')));
  const q = new URLSearchParams(location.search), nav = S.side ? '← 본편으로 돌아가기' : '강의 소개 보기';
  let open = q.get('p') === '1';
  document.title = `B5-1 시안 v3 ${S.id} · ${title}`;
  const figure = (f, i) => `${f.heading ? `<h2>${f.heading}</h2><p class="story-lead story-text">${f.lead}</p>` : ''}
<figure class="b51-figure"><svg class="fig" data-fig="${i}" viewBox="0 0 1280 ${f.height}" role="img" aria-label="${f.alt}">${DEFS.replaceAll('id="a-', `id="f${i}-a-`)}${f.render().replaceAll('url(#a-', `url(#f${i}-a-`)}</svg></figure>
${f.caution ? `<p class="story-caution story-text"><b>주의</b> ${f.caution}</p>` : ''}<p class="story-source">${f.source}</p>`;
  document.body.innerHTML = `<div class="mission-presentation" data-presentation-theme="${q.get('theme') === 'light' ? 'light' : 'dark'}">
<header class="gnb"><b>본과정 B5-1 · 미션 스토리</b><span class="mock">검토용 시안 v3 · 구현 아님</span><button type="button" id="theme">Dark / Light</button></header>
<div class="mission-story-shell b51-story"><div class="story-dock-frame"><div class="story-dock-stage story-deck"><main class="story-slide">
<nav class="story-top-nav" aria-label="화면 이동 (위)"><button type="button">학습 인덱스</button><span class="story-context">${S.group}</span><span class="b51-progress">${S.pos}</span><a href="#">${nav}</a>
<div class="story-top-actions"><button type="button">← 이전</button><button type="button" class="story-next-button">다음 →</button><button type="button" data-p>설명 (P)</button></div></nav>
<p class="story-scene-title">${S.id} · ${S.group}</p><h1 tabindex="-1">${title}</h1><p class="b51-question">${field('질문')}</p><p class="story-lead story-text">${lead}</p>
${S.side ?? ''}<div class="${S.side ? 'v3-side' : ''}">${S.figures.map(figure).join('')}</div>
${field('주의') ? `<p class="story-caution story-text"><b>주의</b> ${field('주의')}</p>` : ''}
${field('다음') ? `<p class="story-next story-text"><b>다음으로</b> ${field('다음')}</p>` : ''}
<nav class="story-bottom-nav" aria-label="화면 이동 (아래)"><button type="button">← ${S.prev}</button><button type="button" class="story-next-button">${S.next} →</button><button type="button" data-p>설명 보기 (P)</button></nav>
</main></div><dialog class="story-dock-panel story-explanation" aria-labelledby="p-title"><header><h2 id="p-title">설명 · ${title}</h2><button type="button" id="p-close">닫기</button></header>
<div class="story-explanation-body" tabindex="0"><div class="b51-prose">${blocks(more)}</div></div></dialog></div></div></div>`;
  const $ = s => document.querySelector(s), dialog = $('dialog');
  function panel() { // UI 기준 §11: 본문이 1280px 이상 남으면 붙이고, 아니면 서랍
    if (dialog.open) dialog.close();
    const dock = $('.story-dock-frame').clientWidth - 440 >= 1280;
    dialog.dataset.storyP = open ? (dock ? 'dock' : 'drawer') : '';
    if (open) dock ? dialog.show() : dialog.showModal();
  }
  const toggle = v => { open = v; panel(); };
  document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => toggle(!open));
  $('#p-close').onclick = () => toggle(false);
  dialog.oncancel = e => { e.preventDefault(); toggle(false); };
  $('#theme').onclick = () => { const d = $('.mission-presentation').dataset; d.presentationTheme = d.presentationTheme === 'dark' ? 'light' : 'dark'; };
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'p' && !e.ctrlKey && !e.metaKey && !e.altKey) toggle(!open); });
  panel();
  document.body.dataset.ready = '1';
}
const B = (x, y, w, h, s, c = 'box', t = 'key') => R(x, y, w, h, c) + T(x + w / 2, y + h / 2 + 8, s, t + ' m');
