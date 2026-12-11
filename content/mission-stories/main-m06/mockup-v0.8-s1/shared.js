/* B3-2 v0.8 S1 대표 시안 — 공통 스크립트(검토용). 외부 요청 없음. */
(function () {
  const hash = new URLSearchParams(location.hash.slice(1));
  const theme = hash.get('theme') === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;

  window.MOCK = { hash };

  /* 처리 흐름 띠 — 일곱 단계 + 외부 AI 안 구간 */
  const STAGES = [
    { id: 'user', nm: '① 사용자', tone: 'user' },
    { id: 'git', nm: '② Git', tone: 'git', ticks: ['묻기 →', '← 결과'] },
    { id: 'context', nm: '③ 문맥 준비', tone: 'python' },
    { id: 'request', nm: '④ 외부 AI 요청', tone: 'python', ticks: ['규칙', '본문', '전송 →'] },
    { id: 'ai', gap: true, nm: '외부 AI 안 · 개념 시뮬레이션' },
    { id: 'response', nm: '⑤ 응답', tone: 'python', ticks: ['← 판정', '꺼내기'] },
    { id: 'verify', nm: '⑥ 출력 검증', tone: 'python' },
    { id: 'judge', nm: '⑦ 사람의 판단', tone: 'user' },
  ];
  window.renderFlow = function (el, cur) {
    const idx = STAGES.findIndex(s => s.id === cur.stage);
    const items = STAGES.map((s, i) => {
      const state = i < idx ? 'done' : i === idx ? 'now' : 'todo';
      if (s.gap) {
        return `<li class="ai-gap"><span class="aiseg ${state === 'now' ? 'now' : ''}">${s.nm}${state === 'now' ? ' · 지금' : ''}</span></li>`;
      }
      const ticks = s.ticks ? `<span class="sub">${s.ticks.map(t => `<span class="${state === 'now' && cur.tick === t ? 'on' : ''}">${t}</span>`).join('')}</span>` : '';
      const arrow = i < STAGES.length - 1 ? '<span class="arrow" aria-hidden="true">›</span>' : '';
      return `<li><span class="st ${state}" data-tone="${s.tone}"${state === 'now' ? ' aria-current="step"' : ''}><span class="nm">${s.nm}</span>${ticks}</span>${arrow}</li>`;
    }).join('');
    const realIdx = STAGES.filter(s => !s.gap);
    const curStage = STAGES[idx];
    const dots = realIdx.map(s => {
      const j = STAGES.indexOf(s);
      return `<i class="${j < idx ? 'done' : j === idx ? 'now' : ''}"></i>`;
    }).join('');
    const mobileName = curStage.gap ? '외부 AI 안 · 개념 시뮬레이션' : curStage.nm + (cur.tick ? ' · ' + cur.tick : '');
    el.innerHTML = `<ol aria-label="처리 흐름 일곱 단계">${items}</ol>` +
      `<div class="mobile-line"><span class="dots" aria-hidden="true">${dots}</span><strong>${mobileName}</strong><span style="margin-left:auto;color:var(--muted)">${cur.scene} / 13</span></div>`;
    const c = document.createElement('span');
    c.className = 'count'; c.textContent = `장면 ${cur.scene} / 13`;
    el.querySelector('ol').appendChild(c);
    el.setAttribute('aria-label', `처리 흐름 · 지금 ${mobileName} · 장면 ${cur.scene} / 13`);
  };

  /* 상태 선택(세그먼트) — 라디오 그룹. 결과는 시각화 쪽에서 바뀜 */
  window.bindSeg = function (groupEl, onChange) {
    const buttons = [...groupEl.querySelectorAll('button')];
    const pick = (i, focus) => {
      buttons.forEach((b, j) => { b.setAttribute('aria-checked', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      if (focus) buttons[i].focus();
      onChange(Number(buttons[i].dataset.v));
    };
    buttons.forEach((b, i) => {
      b.setAttribute('role', 'radio');
      b.addEventListener('click', () => pick(i));
      b.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); pick((i + 1) % buttons.length, true); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); pick((i - 1 + buttons.length) % buttons.length, true); }
      });
    });
    groupEl.setAttribute('role', 'radiogroup');
    const init = Math.max(0, buttons.findIndex(b => b.dataset.v === (hash.get('case') || buttons[0].dataset.v)));
    pick(init);
  };

  /* 테마 전환 버튼 */
  document.addEventListener('DOMContentLoaded', () => {
    const t = document.getElementById('theme');
    if (!t) return;
    const label = () => { t.textContent = document.documentElement.dataset.theme === 'dark' ? 'Light' : 'Dark'; };
    label();
    t.addEventListener('click', () => {
      document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      label();
    });
  });
})();
