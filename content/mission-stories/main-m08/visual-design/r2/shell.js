// R2 대표 시안 셸. 목차는 12페이지와 선택 학습을 표시합니다.
(function () {
  const S = window.SCREEN;
  const titles = {
  "1": "시스템 장애 분석",
  "2": "실습 환경과 프로그램",
  "3": "환경변수를 이용한 장애 재현",
  "4": "프로세스와 관찰 대상",
  "5": "메모리 누수",
  "6": "메모리 보호와 종료",
  "7": "CPU 사용률",
  "8": "CPU 장애와 보호 기능",
  "9": "스레드와 공유 자원",
  "10": "교착상태의 발생",
  "11": "교착상태 진단과 회피",
  "12": "세 가지 장애 종합 정리",
  "SQ-1": "실제 로그의 실행 순서",
  "SQ-2": "FCFS · Round-Robin · Priority 비교",
  "SQ-3": "장단점과 어울리는 서비스"
};
  const groups = [["장애 분석 준비(1~4)",[1,2,3,4]],["메모리(5~6)",[5,6]],["CPU(7~8)",[7,8]],["교착상태(9~11)",[9,10,11]],["종합(12)",[12]],["보너스",["SQ-1","SQ-2","SQ-3"]]];
  const available = [2, 5, 8, 12];
  const groupIndex = groups.findIndex(([, ids]) => ids.includes(S.id));
  const navButton = (id, label) => available.includes(id)
    ? `<button type="button" data-screen="${id}">${label}</button>`
    : `<button type="button" disabled title="대표 시안 준비 범위 밖">${label}</button>`;
  const index = groups.map(([title, ids]) =>
    `<li class="grp">${title}</li>` + ids.map(id =>
      `<li>${available.includes(id) ? `<a data-screen="${id}" href="screen-${id}.html"${id === S.id ? ' aria-current="page"' : ''}>${id} · ${titles[id]}</a>` : `<span class="index-unavailable">${id} · ${titles[id]} (원고)</span>`}</li>`).join('')
  ).join('');
  const rail = groups.map(([title, ids], i) =>
    `<button type="button" data-index-rail aria-label="${title}"${i === groupIndex ? ' aria-current="step"' : ''}>${i + 1}</button>`).join('');
  const flowBand = groups.map(([title], i) =>
    `<li${i === groupIndex ? ' aria-current="step"' : ''}${i === 5 ? ' class="flow-side"' : ''}>${title}</li>`).join('');
  const figure = document.getElementById('figure').content.cloneNode(true);
  const previous = available[available.indexOf(S.id) - 1];
  const next = available[available.indexOf(S.id) + 1];
  const evidence = S.refs.map(([key, file, a, b]) => {
    const path = file.replace(/^ev\//, 'docs/evidence/m1.2-m1.4/');
    return `<li><a href="https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/${path}#L${a}-L${b}">${key} · ${path} ${a}–${b}행</a></li>`;
  }).join('');
  document.body.innerHTML = `
<div class="mission-presentation" data-presentation-theme="dark">
  <header class="gnb"><b>본과정 B4-2 · 미션 스토리</b><span class="gnb-right"><button type="button" data-theme-toggle>강의 테마</button></span></header>
  <div class="mission-story-shell"><div class="story-dock-frame">
    <div class="story-index-slot" data-story-index="">
      <nav class="story-index-rail" aria-label="학습 인덱스 레일" hidden>${rail}</nav>
      <dialog id="story-index-dialog" class="story-dock-panel story-index-dialog" aria-labelledby="story-index-title">
        <nav class="story-index-panel" aria-label="학습 인덱스">
          <div class="story-index-head"><h2 id="story-index-title">학습 인덱스</h2>
            <button type="button" data-switch="p">설명 (P)로 전환</button> <button type="button" data-close="index">닫기</button></div>
          <ol>${index}</ol>
        </nav>
      </dialog>
    </div>
    <div class="story-dock-stage"><main class="story-slide" data-b42-screen="${S.id}">
      <nav class="story-top-nav" aria-label="화면 이동 (위)">
        <button type="button" data-index-toggle aria-expanded="false">학습 인덱스</button>
        <span class="story-context">B4-2 학습 시안</span><span class="story-progress">화면 ${S.id} / 12</span>
        <div class="story-top-actions">${navButton(previous, '← 이전 시안')}${navButton(next, '다음 시안 →')}<button type="button" data-p-toggle aria-expanded="false" aria-keyshortcuts="P">설명 (P)</button></div>
      </nav>
      <ol class="story-flow" aria-label="미션 흐름">${flowBand}</ol>
      <h1 class="r2-title" tabindex="-1">${S.title}</h1>
      <p class="story-lead story-text">${S.core}</p>
      <div id="figure-slot"></div>
      <p class="story-caution story-text"><b>주의</b>${S.caution}</p>
      <p class="story-source">출처 · Codyssey_B4-2@6659f45 <button type="button" data-p-toggle>근거 및 설명 (P)</button></p>
      <p class="story-next story-text"><b>다음 단계</b> ${S.next}</p>
      <p class="r2-explain"><b>설명해 보기</b> ${S.explain}</p>
      <nav class="story-bottom-nav" aria-label="화면 이동 (아래)">${navButton(previous, '← 이전 시안')}${navButton(next, '다음 시안 →')}<button type="button" data-p-toggle aria-keyshortcuts="P">설명 보기 (P)</button></nav>
    </main></div>
    <dialog id="story-explanation" class="story-dock-panel story-explanation" aria-labelledby="story-explanation-title">
      <header><h2 id="story-explanation-title">설명 — ${S.title}</h2>
        <button type="button" data-switch="index">학습 인덱스로 전환</button><button type="button" data-close="p">닫기</button></header>
      <div class="story-explanation-body" tabindex="0">
        <h3>이어받기</h3><p>${S.from}</p>
        <h3>상세 설명</h3><p>${S.detail}</p>
        <h3>실측</h3><p>${S.actual}</p>
        <h3>시연 명령</h3><p class="story-token">${S.commands}</p>
        <h3>출처와 근거 전문</h3><ul>${evidence}</ul>
        <details><summary>발표자 노트</summary><p>${S.notes}</p></details>
      </div>
    </dialog>
  </div></div>
</div>`;
  document.getElementById('figure-slot').replaceWith(figure);
  document.querySelectorAll('[data-screen]').forEach(element => element.addEventListener('click', event => {
    event.preventDefault();
    const theme = document.querySelector('.mission-presentation').dataset.presentationTheme;
    location.href = 'screen-' + element.dataset.screen + '.html?theme=' + theme;
  }));
  // ── dock 판정 (B4-1 시안 v14.js와 같음) ──
  const params = new URLSearchParams(location.search);
  const root = document.querySelector('.mission-presentation');
  root.dataset.presentationTheme = params.get('theme') === 'light' ? 'light' : 'dark';
  const themeButton = document.querySelector('[data-theme-toggle]');
  const syncTheme = () => { themeButton.textContent = '강의 테마: ' + (root.dataset.presentationTheme === 'dark' ? 'Dark' : 'Light'); };
  themeButton.addEventListener('click', () => { root.dataset.presentationTheme = root.dataset.presentationTheme === 'dark' ? 'light' : 'dark'; syncTheme(); });
  syncTheme();
  const frame = document.querySelector('.story-dock-frame');
  const pDialog = document.getElementById('story-explanation');
  const indexDialog = document.getElementById('story-index-dialog');
  const indexSlot = document.querySelector('.story-index-slot');
  const railEl = document.querySelector('.story-index-rail');
  const pButtons = document.querySelectorAll('[data-p-toggle]');
  const indexButton = document.querySelector('[data-index-toggle]');
  const state = { p: params.get('p') === '1', index: params.get('index') === '1', last: params.get('p') === '1' ? 'p' : 'index' };
  const P = 440, INDEX = 288, RAIL = 56, MIN = 1280;
  function modes(W) {
    let p = null, idx = null;
    if (state.p) p = W - P >= MIN ? 'dock' : 'drawer';
    if (state.index) {
      const left = W - (p === 'dock' ? P : 0);
      idx = left - INDEX >= MIN ? 'dock' : p === 'dock' && left - RAIL >= MIN ? 'rail' : 'drawer';
    }
    if (p === 'drawer' && idx === 'drawer') { if (state.last === 'p') { idx = null; state.index = false; } else { p = null; state.p = false; } }
    return { p, index: idx };
  }
  const close = d => { if (d.open) d.close(); };
  function apply() {
    const W = frame.clientWidth, m = modes(W);
    close(pDialog); close(indexDialog);
    pDialog.dataset.storyP = m.p || '';
    if (m.p === 'dock') pDialog.show(); else if (m.p === 'drawer') pDialog.showModal();
    indexSlot.dataset.storyIndex = m.index || '';
    railEl.hidden = m.index !== 'rail';
    if (m.index === 'dock') indexDialog.show(); else if (m.index === 'drawer') indexDialog.showModal();
    pButtons.forEach(b => b.setAttribute('aria-expanded', String(Boolean(m.p))));
    indexButton.setAttribute('aria-expanded', String(Boolean(m.index)));
    document.documentElement.dataset.frameWidth = String(W);
  }
  pButtons.forEach(b => b.addEventListener('click', () => { state.p = !state.p; state.last = 'p'; apply(); }));
  indexButton.addEventListener('click', () => { state.index = !state.index; state.last = 'index'; apply(); });
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => { state[b.dataset.close] = false; apply(); }));
  document.querySelectorAll('[data-switch]').forEach(b => b.addEventListener('click', () => { const to = b.dataset.switch; state.p = to === 'p'; state.index = to === 'index'; state.last = to; apply(); }));
  [pDialog, indexDialog].forEach(d => d.addEventListener('cancel', e => { e.preventDefault(); state[d === pDialog ? 'p' : 'index'] = false; apply(); }));
  document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 'p' || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.target.closest && e.target.closest('input,textarea,[contenteditable]')) return;
    state.p = !state.p; state.last = 'p'; apply();
  });
  new ResizeObserver(apply).observe(frame);
  apply();
  document.querySelectorAll('[data-index-rail]').forEach(button => button.addEventListener('click', () => {
    state.p = false; state.index = true; state.last = 'index'; apply();
  }));
})();
