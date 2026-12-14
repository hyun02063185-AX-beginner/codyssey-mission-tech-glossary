// B4-2 v1.4 시안 전용 — 구현 코드가 아니다.
// 1) window.SCREEN 설정으로 셸 화면(GNB · 인덱스 · 이동줄 · 흐름 띠 · 출처 · 용어 · 다음 단계 · P)을 만든다.
// 2) 공통 셸 dock 판정(useStoryDock, UI §11)은 B4-1 승인 시안 v14.js를 그대로 옮겼다.
// 주소 인자: ?theme=light|dark  &p=1(P 열기)  &index=1(인덱스 열기)  + 화면별 상태 인자
(function () {
  const S = window.SCREEN;
  const groups = [
    ['1', '문제 인식', [['1-1', '재부팅 대신 관찰'], ['1-2', 'B4-1 관제에서 B4-2 분석으로']]],
    ['2', '운영체제와 실행 자원', [['2-1', '프로그램과 프로세스, 그리고 잴 수 있는 값'], ['2-2', '프로세스와 스레드']]],
    ['3', '장애 관제 시스템', [['3-1', '실행 조건과 장애를 고르는 환경변수'], ['3-2', '실행·관찰·기록의 역할 나누기'], ['3-3', '첫 실행: 부모만 본 관측']]],
    ['4', 'Memory Leak과 OOM', [['4-1', '할당과 해제, 그리고 누수'], ['4-2', 'Heap 로그와 RSS 관측'], ['4-3', 'MemoryGuard와 OOM Killer'], ['4-4', 'MEMORY_LIMIT 변경 전후']]],
    ['5', 'CPU Spike', [['5-1', 'CPU 코어와 실행 시간 나누기'], ['5-2', '앱이 기록한 부하와 운영체제가 잰 CPU'], ['5-3', 'CPU_MAX_OCCUPY 변경 전후']]],
    ['6', 'Deadlock', [['6-1', '공유 자원과 락'], ['6-2', '순환 대기'], ['6-3', '살아 있지만 멈춘 프로세스'], ['6-4', 'MULTI_THREAD_ENABLE 변경 전후와 근본 해결']]],
    ['7', '세 장애 비교와 원인 분석', [['7-1', '세 장애 비교'], ['7-2', '증거 기반 기술 리포트'], ['7-3', '처음 질문에 답하기']]],
    ['SQ', 'Side Quest · 스케줄링 추론', [['SQ-1', '실제 로그의 실행 순서'], ['SQ-2', 'FCFS · Round-Robin · Priority 비교'], ['SQ-3', '장단점과 어울리는 서비스']]],
  ];
  const flow = ['문제 인식', '실행 자원', '관제 시스템', 'Memory Leak', 'CPU Spike', 'Deadlock', '비교와 분석', 'Side Quest'];
  const terms = { 'memory-leak': 'Memory Leak', 'workaround': 'Workaround', 'before-after-experiment': 'Before/After Experiment', 'root-cause-analysis': 'Root Cause Analysis', 'cpu-spike': 'CPU Spike', 'cpu-usage': 'CPU', 'watchdog': 'Watchdog', 'top': 'top', 'top-h': 'top -H', 'ps-l': 'ps -L', 'verification': 'Verification', 'deadlock': 'Deadlock', 'lock': 'Lock', 'mutex': 'Mutex', 'thread': 'Thread', 'first-come-first-served': 'FCFS', 'round-robin-scheduling': 'Round-Robin', 'priority-scheduling': 'Priority', 'scheduler': 'Scheduler' };
  const group = groups.find(g => g[2].some(([id]) => id === S.id));
  const groupIndex = groups.indexOf(group);
  const side = group[0] === 'SQ';

  const index = groups.map(([key, title, items]) =>
    `<li class="grp">${key === 'SQ' ? '' : key + ' '}${title}</li>` + (key === group[0]
      ? items.map(([id, t]) => `<li><a href="#"${id === S.id ? ' aria-current="page"' : ''}>${id} · ${t}</a></li>`).join('') : '')).join('');
  const rail = groups.map(([key, title], i) => `<a href="#" aria-label="${title}"${i === groupIndex ? ' aria-current="step"' : ''}>${key}</a>`).join('');
  const flowBand = flow.map((f, i) => `<li class="${i === 7 ? 'flow-side' : ''}"${i === groupIndex ? ' aria-current="step"' : ''}>${f}</li>`).join('');
  const progress = side ? `Side Quest ${S.pos} / 3` : `화면 ${S.pos} / 21`;
  const moved = S.moved.map(m => `<li><span class="moved-tag">${m[0]}</span>${m[1]}</li>`).join('');

  const figure = document.getElementById('figure').content.cloneNode(true);
  document.body.innerHTML = `
<div class="mission-presentation" data-presentation-theme="dark">
  <header class="gnb"><a href="#">← 미션</a><b>본과정 B4-2 · 미션 스토리</b>
    <span class="gnb-right"><button type="button" data-theme-toggle>강의 테마</button><button type="button">학습자료 ▾</button></span></header>
  <div class="mission-story-shell">
    <div class="story-dock-frame">
      <div class="story-index-slot" data-story-index="">
        <nav class="story-index-rail" aria-label="학습 인덱스 레일" hidden>${rail}</nav>
        <dialog id="story-index-dialog" class="story-dock-panel story-index-dialog" aria-labelledby="story-index-title">
          <nav class="story-index-panel" aria-label="학습 인덱스">
            <div class="story-index-head"><h2 id="story-index-title">학습 인덱스</h2>
              <button type="button" data-switch="p">설명 (P)로 전환</button> <button type="button" data-close="index">닫기</button></div>
            <ol><li><a href="#">강의 소개</a></li>${index}</ol>
          </nav>
        </dialog>
      </div>
      <div class="story-dock-stage">
        <main class="story-slide" data-b42-screen="${S.id}">
          <nav class="story-top-nav" aria-label="화면 이동 (위)">
            <button type="button" data-index-toggle aria-expanded="false">학습 인덱스</button>
            <span class="story-context">B4-2 미션 스토리</span><span class="story-progress">${progress}</span>
            <div class="story-top-actions">${side ? '<a class="story-return" href="#">본편으로 돌아가기</a>' : ''}<button type="button">← 이전</button><button type="button" class="story-next-button">다음 →</button><button type="button" data-p-toggle aria-expanded="false" aria-keyshortcuts="P">설명 (P)</button></div>
          </nav>
          <ol class="story-flow" aria-label="미션 흐름">${flowBand}</ol>
          <p class="story-scene-title">${S.eyebrow}</p>
          <h1 tabindex="-1">${S.title}</h1>
          <p class="story-lead story-text">${S.lead}</p>
          <div id="figure-slot"></div>
          ${S.caution ? `<p class="story-caution story-text"><b>주의</b>${S.caution}</p>` : ''}
          <p class="story-source">${S.source} — 화면 공통 출처와 근거 · 로그 원문은 <button type="button" data-p-toggle>설명 (P)</button></p>
          <p class="story-terms"><b>용어사전</b>${S.terms.map(t => `<a href="#">${terms[t] ?? t}</a>`).join('')}</p>
          <p class="story-next story-text"><b>다음 단계</b> ${S.next}</p>
          <nav class="story-bottom-nav" aria-label="화면 이동 (아래)">
            <button type="button">← 이전: ${S.prevTitle}</button><span>${progress.replace(/^[^0-9]+/, '')}</span>
            <button type="button" class="story-next-button">${S.nextTitle}</button>
            <button type="button" data-p-toggle aria-keyshortcuts="P">설명 보기 (P)</button>
          </nav>
        </main>
      </div>
      <dialog id="story-explanation" class="story-dock-panel story-explanation" aria-labelledby="story-explanation-title">
        <header><h2 id="story-explanation-title">설명 — ${S.short}</h2>
          <button type="button" data-switch="index">학습 인덱스로 전환</button><button type="button" data-close="p">닫기</button></header>
        <div class="story-explanation-body" tabindex="0">
          <h3>화면에서 옮긴 문장 (원고 그대로)</h3>
          <ul class="moved">${moved}</ul>
          <p class="muted">시안 발췌: 「화면에서 옮긴 문장」·출처 링크는 원문 전체, 상세 설명·로그 원문·발표자 노트의 “…”은 시안에서만 줄인 곳(구현은 원문 전체)</p>
          <h3>상세 설명 (원고 ③)</h3>${S.detail}
          <h3>출처와 근거 전문</h3><ul>${S.evidence.map(([key, file, a, b]) => { // screenCopy.tsx Reference()와 같은 규칙
              const path = file.startsWith('ev/') ? 'docs/evidence/m1.2-m1.4/' + file.slice(3) : file;
              const frag = a === undefined ? '' : '#L' + a + (b === undefined ? '' : '-L' + b);
              const loc = a === undefined ? path : path + ' ' + (b === undefined ? a : a + '–' + b) + '행';
              return `<li><b>${key}</b> · <a href="https://github.com/hyun02063185-AX-beginner/Codyssey_B4-2/blob/6659f45/${path}${frag}">${loc}</a></li>`; }).join('')}</ul>
          ${S.log ? `<h3>로그 원문</h3><pre>${S.log}</pre>` : ''}
          <details><summary>발표자 노트</summary><blockquote>${S.notes}</blockquote></details>
        </div>
      </dialog>
    </div>
  </div>
</div>`;
  document.getElementById('figure-slot').replaceWith(figure);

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
})();
