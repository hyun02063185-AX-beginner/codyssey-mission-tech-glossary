const $draft = selector => document.querySelector(selector);
const groups = {
  '도입': ['I1', 'I2', 'I3'],
  '명령': ['S01', 'S02'],
  '찾기': ['S03', 'S04', 'S05', 'N1'],
  '공간': ['N2', 'N3', 'S06', 'S07', 'S08'],
  '시간': ['S09', 'S10', 'S11'],
  '정리': ['S12', 'S13', 'S14'],
  '사이드 퀘스트': ['SQ1', 'SQ2', 'SQ3', 'SQ4'],
};
const mainIds = Object.values(groups).slice(0, 6).flat();
const allIds = Object.values(groups).flat();
const visuals = {};
const prototypeVisuals = new WeakSet();
const visualSteps = {};
const sideLinks = { I3: 'SQ1', S03: 'SQ2', S04: 'SQ2', S05: 'SQ2', N1: 'SQ2', N2: 'SQ3', N3: 'SQ3', S06: 'SQ3', S10: 'SQ4', S11: 'SQ4' };
const defaultReturn = { SQ1: 'I3', SQ2: 'S03', SQ3: 'N2', SQ4: 'S10' };
const sideFigures = { '1-2': 'SQ1', '2-2': 'SQ2', '2-5': 'SQ2-5', '3-1': 'SQ3', '4-4': 'SQ4' };
const demoMenus = { S01: 1, S02: 1, S12: 1, S03: 2, S04: 2, S05: 2, S06: 3, S07: 3, S08: 3, S09: 4, S10: 4, S11: 4, S14: 5 };
const origins = {};
let manuscripts, current = '', keyChooser, pOpen = false;
const slide = $draft('#slide');
const indexDialog = $draft('#index');
const explanation = $draft('#explanation');

// Replace the prototype mount. Keep the actual object (including status getters).
mount = S => {
  const id = ({ V2: 'SQ1', 'SQ2-2': 'SQ2', 'SQ2-5': 'SQ2-5', V5: 'SQ4' })[S.id] || S.pos;
  visuals[id] = S;
  prototypeVisuals.add(S);
};
function registerScene(id, config) {
  visuals[id] = config;
}
// Approved prototype scripts supply HTML. Draft metadata and manuscripts supply text.
function visualMetadata(S, field, step) {
  const value = field === 'status' ? S.status[step] : S[field];
  return prototypeVisuals.has(S) ? (value || '') : escapeHtml(value || '');
}
const titleOf = id => manuscripts.screen.parts[id]?.title || id + ' · 원고 ID 오류';
const groupOf = id => Object.keys(groups).find(group => groups[group].includes(id));
const isSide = id => id.startsWith('SQ');
const address = (id, step = visualSteps[id] || 0) => '#' + id + (step ? '/' + step : '');
const stepLimit = id => Math.max(0, (visuals[id]?.steps.length || 1) - 1);
function parseAddress() {
  const match = /^#([A-Z0-9]+)(?:\/(\d+))?$/.exec(location.hash);
  if (!match || !allIds.includes(match[1])) return { id: 'I1', step: 0 };
  const id = match[1];
  const step = match[2] === undefined ? (visualSteps[id] || 0) : Number(match[2]);
  return step > stepLimit(id) ? { id: 'I1', step: 0 } : { id, step };
}
function goTo(id, step = visualSteps[id] || 0) {
  visualSteps[id] = step;
  const hash = address(id, step);
  if (location.hash === hash) route();
  else location.hash = hash;
}
function returnToMain() {
  const origin = origins[current] || { id: defaultReturn[current], step: visualSteps[defaultReturn[current]] || 0 };
  goTo(origin.id, origin.step);
}
function adjacent(direction) {
  if (isSide(current)) { returnToMain(); return; }
  const id = mainIds[mainIds.indexOf(current) + direction];
  if (id) goTo(id);
}
function nav(bottom = false) {
  const n = mainIds.indexOf(current);
  const side = isSide(current);
  const prev = bottom && n > 0 ? '← ' + titleOf(mainIds[n - 1]) : '← 이전';
  const next = bottom && n < mainIds.length - 1 && n >= 0 ? titleOf(mainIds[n + 1]) + ' →' : '다음 →';
  const navigation = side ? '<button type="button" data-return>← 본편으로 돌아가기</button>'
    : '<button type="button" data-nav="-1"' + (n === 0 ? ' disabled' : '') + '>' + escapeHtml(prev) + '</button>' +
      '<button type="button" class="story-next-button" data-nav="1"' + (n === mainIds.length - 1 ? ' disabled' : '') + '>' + escapeHtml(next) + '</button>';
  const actions = navigation +
    '<button type="button" data-p aria-controls="explanation" aria-expanded="false">설명 (P)</button>';
  return bottom ? '<nav class="story-bottom-nav" aria-label="화면 이동 (아래)">' + actions + '</nav>'
    : '<nav class="story-top-nav" aria-label="화면 이동 (위)"><button type="button" data-index aria-controls="index">학습 인덱스</button><span class="story-context">' +
      groupOf(current) + '</span><span class="story-progress">' + (side ? current + ' · 본편 ' + (mainIds.indexOf((origins[current]?.id || defaultReturn[current])) + 1) + ' / 20' : (n + 1) + ' / 20') +
      '</span><div class="story-top-actions">' + actions + '</div></nav>';
}
function figure(id) {
  const S = visuals[id];
  if (!S) return '<p role="alert">그림 등록 오류 · ' + escapeHtml(id) + '</p>';
  const controls = S.steps.length > 1 ? '<div class="controls"><div class="steps" role="group" aria-label="단계 선택">' +
    S.steps.map((label, i) => '<button type="button" data-step="' + i + '">' + escapeHtml(label) + '</button>').join('') +
    '</div><button type="button" class="go" data-go>한 단계 ▶</button><button type="button" data-reset>초기화</button></div>' : '';
  return '<figure data-visual="' + id + '">' + controls +
    '<svg class="fig" viewBox="0 0 1280 ' + S.height + '" role="img" aria-label="' + escapeHtml(S.alt || S.question || titleOf(current)) +
    '"></svg><p class="status" role="status"></p></figure>';
}
function draw(fig) {
  const id = fig.dataset.visual, S = visuals[id], step = visualSteps[id] || 0;
  // A side quest may show several SVGs at once. Scope their marker IDs.
  fig.querySelector('svg').innerHTML = (DEFS + S.render(step)).replace(/(id="|url\(#)a-/g, '$1' + id + '-a-');
  fig.querySelector('.status').innerHTML = visualMetadata(S, 'status', step);
  fig.querySelectorAll('[data-step]').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.step) === step));
  if (fig.querySelector('[data-go]')) fig.querySelector('[data-go]').disabled = step === stepLimit(id);
}
function changeStep(fig, step) {
  const id = fig.dataset.visual;
  visualSteps[id] = Math.max(0, Math.min(stepLimit(id), step));
  if (id === current) history.replaceState(null, '', address(current));
  draw(fig);
}
function bindFigures() {
  if (current === 'S06' && keyChooser) slide.querySelector('.controls').prepend(keyChooser);
  for (const fig of slide.querySelectorAll('figure[data-visual]')) {
    fig.querySelectorAll('[data-step]').forEach(button => button.onclick = () => changeStep(fig, Number(button.dataset.step)));
    const next = fig.querySelector('[data-go]'), reset = fig.querySelector('[data-reset]');
    if (next) next.onclick = () => changeStep(fig, (visualSteps[fig.dataset.visual] || 0) + 1);
    if (reset) reset.onclick = () => changeStep(fig, 0);
    draw(fig);
  }
}

function showIndex() {
  const sections = Object.entries(groups).map(([group, ids]) =>
    '<section><h3>' + group + '</h3>' + ids.map(id =>
      '<button type="button" data-jump="' + id + '"' + (id === current ? ' aria-current="page"' : '') + '>' + id + ' · ' + escapeHtml(titleOf(id)) + '</button>').join('') + '</section>');
  indexDialog.querySelector('.index-body').innerHTML = sections.join('');
  indexDialog.showModal();
  indexDialog.querySelector('[aria-current]')?.focus();
}
function setExplanation(open) {
  pOpen = open;
  if (explanation.open) explanation.close();
  if (open) {
    const dock = $draft('.story-dock-frame').clientWidth - 440 >= 1280 + 48;
    explanation.dataset.storyP = dock ? 'dock' : 'drawer';
    dock ? explanation.show() : explanation.showModal();
  }
  slide.querySelectorAll('[data-p]').forEach(button => button.setAttribute('aria-expanded', open));
}
function evidence(S) {
  return S ? (S.detail || '') + (S.evidence ? '<h3>근거</h3>' + S.evidence : '') : '';
}
function theoryParts(section) {
  const parts = sections(section.body, /^### (\d+-\d+)\. ([^\n]+)$/gm);
  const intro = section.body.split(/^### /m)[0].trim();
  return { intro, parts };
}
function sideEvidence(id) {
  const numbers = Object.keys(sideFigures).filter(key => key.startsWith(id.slice(2) + '-'));
  return numbers.map(key => {
    const S = visuals[sideFigures[key]];
    return '<h3>' + key + ' · ' + escapeHtml(S.title || titleOf(id)) + '</h3>' + evidence(S);
  }).join('');
}
function renderSide(section, theory) {
  const { intro, parts } = theoryParts(theory);
  let html = '<div class="manuscript">' + markdown(section.body, manuscripts.screen.base) +
    '<h2>이론 원고</h2>' + markdown(intro, manuscripts.side.base);
  for (const [number, part] of Object.entries(parts)) {
    if (sideFigures[number]) {
      const visualId = sideFigures[number], S = visuals[visualId];
      html += figure(visualId);
      if (S?.caution) html += '<p class="story-caution"><b>주의</b> ' + visualMetadata(S, 'caution') + '</p>';
      if (S?.source) html += '<p class="story-source">' + visualMetadata(S, 'source') + '</p>';
    }
    html += '<details class="theory"><summary>' + number + ' · ' + escapeHtml(part.title) + '</summary>' +
      markdown(part.body, manuscripts.side.base) + '</details>';
  }
  const advanced = manuscripts.side.parts['0'];
  if (advanced) html += '<details class="theory"><summary>기존 심화 자료 A1~A3</summary>' + markdown(advanced.body, manuscripts.side.base) + '</details>';
  return html + '</div><p class="story-source">출처 · 화면 원고 S1 · 사이드 퀘스트 원고 S0</p>';
}
function renderScene() {
  const { screen, story, side } = manuscripts;
  const section = screen.parts[current], S = visuals[current];
  const related = isSide(current) ? side.parts[current] : story.parts[current];
  document.title = 'B5-1 · ' + current + ' · ' + titleOf(current);
  if (!section || !related || !S) {
    slide.innerHTML = nav() + '<h1 tabindex="-1">원고 또는 그림 등록 오류</h1><p role="alert">' + current +
      ' · ' + [!section && 'screen-s1.md', !related && (isSide(current) ? 'side-quests-s0-v0.1.md' : 'story-refine-s0-v0.1.md'), !S && '그림'].filter(Boolean).join(', ') + '에서 ID를 찾지 못했다.</p>' + nav(true);
    explanation.querySelector('.story-explanation-body').textContent = '원고를 확인할 수 없다.';
    return;
  }
  const sideScreen = isSide(current);
  const previous = mainIds[mainIds.indexOf(current) - 1];
  const question = S.question || related.body.match(/^\*\*학습 질문:\*\*\s*(.+)$/m)?.[1] || field(screen.parts[previous], '다음');
  const lead = section.body.split(/\n\s*\n/)[0];
  let content;
  if (sideScreen) content = renderSide(section, related);
  else {
    const next = field(section, '다음') || field(section, '자기 확인');
    const caution = S.caution ? visualMetadata(S, 'caution')
      : inlineMd(related.body.match(/^\*\*주의 문구\(화면\)\*\*\s*—\s*(.+)$/m)?.[1] || '', story.base);
    content = '<p class="story-lead story-text">' + inlineMd(lead, screen.base) + '</p>' + figure(current) +
      (caution ? '<p class="story-caution story-text"><b>주의</b> ' + caution + '</p>' : '') +
      '<p class="story-source">' + (visualMetadata(S, 'source') || '출처 · 화면 원고 S1 · 이야기 원고 S0') + '</p>' +
      (demoMenus[current] ? '<p class="demo-link">시연에서 확인 · 메뉴 ' + demoMenus[current] + '</p>' : '') +
      (sideLinks[current] ? '<button type="button" class="side-link" data-side="' + sideLinks[current] + '">사이드 퀘스트 · ' + escapeHtml(titleOf(sideLinks[current])) + ' →</button>' : '') +
      (next ? '<p class="story-next story-text"><b>' + (current === 'S14' ? '자기 확인' : '다음으로') + '</b> ' + inlineMd(next, screen.base) + '</p>' : '');
  }
  slide.innerHTML = nav() + '<p class="story-scene-title">' + current + ' · ' + groupOf(current) + '</p><h1 tabindex="-1">' + escapeHtml(section.title) + '</h1>' +
    (question ? '<p class="question">' + inlineMd(question, story.base) + '</p>' : '') + content + nav(true);
  explanation.querySelector('#p-title').textContent = '설명 · ' + section.title;
  const p = field(section, 'P');
  explanation.querySelector('.story-explanation-body').innerHTML =
    (p ? '<h3>화면 원고 · P</h3>' + markdown(p, screen.base) : '') +
    '<h3>' + (sideScreen ? '이론 원고' : '이야기 원고') + ' · ' + inlineMd(related.title, sideScreen ? side.base : story.base) + '</h3>' + markdown(related.body, sideScreen ? side.base : story.base) +
    (demoMenus[current] ? '<p>시연과 이야기에서 사용하는 예시 값은 일부 다르다.</p>' : '') +
    (sideScreen ? sideEvidence(current) : evidence(S));
  bindFigures();
}
function route() {
  const { id, step } = parseAddress();
  const moved = id !== current;
  current = id;
  visualSteps[id] = step;
  if (location.hash !== address(id, step)) history.replaceState(null, '', address(id, step));
  if (moved) {
    if (indexDialog.open) indexDialog.close();
    setExplanation(false);
    renderScene();
    window.scrollTo(0, 0);
    slide.querySelector('h1')?.focus({ preventScroll: true });
  } else {
    const fig = slide.querySelector('[data-visual="' + id + '"]');
    if (fig) draw(fig);
  }
}

async function startDraft() {
  keyChooser = $draft('#registration .controls > .steps');
  keyChooser?.remove();
  $draft('#registration').remove();
  try { manuscripts = await loadManuscripts(); }
  catch (error) {
    slide.innerHTML = '<h1>원고 읽기 오류</h1><p role="alert">' + escapeHtml(error.message) + '</p>';
    return;
  }
  const missing = allIds.filter(id => !visuals[id] || !manuscripts.screen.parts[id] || !(isSide(id) ? manuscripts.side : manuscripts.story).parts[id]);
  if (missing.length) {
    $draft('.gnb').insertAdjacentHTML('afterend', '<p role="alert" class="draft-error">ID 등록 오류 · ' + escapeHtml(missing.join(', ')) + '</p>');
  }
  slide.addEventListener('click', event => {
    const b = event.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-index')) showIndex();
    if (b.hasAttribute('data-p')) setExplanation(!pOpen);
    if (b.hasAttribute('data-nav')) adjacent(Number(b.dataset.nav));
    if (b.dataset.side) {
      origins[b.dataset.side] = { id: current, step: visualSteps[current] || 0 };
      goTo(b.dataset.side);
    }
    if (b.hasAttribute('data-return')) returnToMain();
  });
  indexDialog.addEventListener('click', event => {
    const id = event.target.closest('[data-jump]')?.dataset.jump;
    if (id) {
      delete origins[id];
      indexDialog.close();
      goTo(id);
    }
  });
  indexDialog.querySelector('[data-close]').onclick = () => indexDialog.close();
  explanation.querySelector('[data-close]').onclick = () => setExplanation(false);
  explanation.oncancel = event => { event.preventDefault(); setExplanation(false); };
  explanation.onclick = event => { if (event.target === explanation) setExplanation(false); };
  $draft('#theme').onclick = event => {
    const theme = $draft('.mission-presentation').dataset;
    theme.presentationTheme = theme.presentationTheme === 'dark' ? 'light' : 'dark';
    event.target.textContent = theme.presentationTheme === 'dark' ? 'Light' : 'Dark';
  };
  addEventListener('keydown', event => {
    if (event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (indexDialog.open) return;
    if (event.key === 'Escape' && pOpen && !explanation.matches(':modal')) {
      event.preventDefault();
      setExplanation(false);
      return;
    }
    if (event.target.closest?.('input, textarea, select, [contenteditable], .controls, [role="group"], summary, a')) return;
    if (event.key.toLowerCase() === 'p') { event.preventDefault(); setExplanation(!pOpen); }
    else if (!explanation.matches(':modal') && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault(); adjacent(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  let dock = false;
  new ResizeObserver(() => {
    const next = $draft('.story-dock-frame').clientWidth - 440 >= 1280 + 48;
    if (pOpen && next !== dock) setExplanation(true);
    dock = next;
  }).observe($draft('.story-dock-frame'));
  addEventListener('hashchange', route);
  route();
}
