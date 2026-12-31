const $draft = selector => document.querySelector(selector);
const groups = {
  '도입': ['I1', 'I3'],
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
const sideLinks = {
  I3: [['SQ1', '1-2']], S03: [['SQ2', '2-1'], ['SQ2', '2-6']], S04: [['SQ2', '2-3']],
  S05: [['SQ2', '2-4'], ['SQ1', '1-4']], N1: [['SQ2', '2-5']], N2: [['SQ3', '3-2'], ['SQ3', '3-5']],
  N3: [['SQ3', '3-1']], S06: [['SQ3', '3-4']], S10: [['SQ4', '4-2'], ['SQ4', '4-4']],
  S11: [['SQ4', '4-7']], S14: [['SQ1', '1-5']],
};
const defaultReturn = { SQ1: 'I3', SQ2: 'S03', SQ3: 'N2', SQ4: 'S10' };
const sideFigures = { '1-2': 'SQ1', '2-2': 'SQ2', '2-5': 'SQ2-5', '3-1': 'SQ3', '4-4': 'SQ4' };
const demoMenus = { S01: 1, S02: 1, S12: 1, S03: 2, S04: 2, S05: 2, S06: 3, S07: 3, S08: 3, S09: 4, S10: 4, S11: 4, S14: 5 };
const origins = {};
let manuscripts, current = '', pOpen = false;
const visualKeys = {};
let pendingPart, pendingReturn, playTimer;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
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
function visualMetadata(S, field, step = 0) {
  const content = S[field];
  const value = Array.isArray(content) ? content[step] : content;
  return prototypeVisuals.has(S) ? (value || '') : escapeHtml(value || '');
}
const titleOf = id => manuscripts.screen.parts[id]?.title || id + ' · 원고 ID 오류';
const groupOf = id => Object.keys(groups).find(group => groups[group].includes(id));
const isSide = id => id.startsWith('SQ');
const address = (id, step = visualSteps[id] || 0) => '#' + id + (step ? '/' + step : '');
const stepLimit = id => Math.max(0, (visuals[id]?.steps.length || 1) - 1);
function parseAddress() {
  const match = /^#([A-Z0-9]+)(?:\/(\d+))?$/.exec(location.hash);
  if (match?.[1] === 'I2') return { id: 'I1', step: 0, alias: true };
  if (!match || !allIds.includes(match[1])) return { id: 'I1', step: 0 };
  const id = match[1];
  const step = match[2] === undefined ? (visualSteps[id] || 0) : Number(match[2]);
  return { id, step: step > stepLimit(id) ? 0 : step };
}
function goTo(id, step = visualSteps[id] || 0) {
  visualSteps[id] = step;
  const hash = address(id, step);
  if (location.hash === hash) route();
  else location.hash = hash;
}
function returnToMain() {
  const origin = origins[current] || { id: defaultReturn[current], step: visualSteps[defaultReturn[current]] || 0 };
  pendingReturn = origin;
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
  const actions = navigation + (!bottom && sideLinks[current] ? '<button type="button" data-quests>사이드 퀘스트</button>' : '') +
    '<button type="button" data-p aria-controls="explanation" aria-expanded="false">설명 (P)</button>';
  return bottom ? '<nav class="story-bottom-nav" aria-label="화면 이동 (아래)">' + actions + '</nav>'
    : '<nav class="story-top-nav" aria-label="화면 이동 (위)"><button type="button" data-index aria-controls="index">학습 인덱스</button><span class="story-context">' +
      groupOf(current) + '</span><span class="story-progress">' + (side ? current + ' · 본편 ' + (mainIds.indexOf((origins[current]?.id || defaultReturn[current])) + 1) : n + 1) + ' / ' + mainIds.length +
      '</span><div class="story-top-actions">' + actions + '</div></nav>';
}
function figure(id) {
  const S = visuals[id];
  if (!S) return '<p role="alert">그림 등록 오류 · ' + escapeHtml(id) + '</p>';
  const keyControls = S.keys ? '<div class="steps" role="group" aria-label="GET할 키 선택">' +
    S.keys.map(key => '<button type="button" data-key="' + key + '">GET ' + key + '</button>').join('') + '</div>' : '';
  const stepControls = S.steps.length > 1 ? '<div class="steps" role="group" aria-label="' + (S.topics ? '주제 선택' : '단계 선택') + '">' +
    S.steps.map((label, i) => '<button type="button" data-step="' + i + '">' + escapeHtml(label) + '</button>').join('') +
    '</div>' + (S.topics ? '' : '<button type="button" class="go" data-go>한 단계 ▶</button><button type="button" data-reset>초기화</button>') : '';
  const controls = S.keys ? '<div class="controls">' + keyControls + stepControls + '</div>' :
    S.play ? '<div class="controls playback" role="group" aria-label="단계 조작">' +
    '<button type="button" data-back>← 이전 단계</button><button type="button" class="go" data-play aria-pressed="false">▶ 재생</button>' +
    '<button type="button" data-go>다음 단계 →</button><button type="button" data-reset>초기화</button>' +
    '<span data-count></span><input type="range" data-seek min="0" max="' + stepLimit(id) + '" aria-label="단계"></div>' :
    stepControls ? '<div class="controls">' + stepControls + '</div>' : '';
  const status = '<p class="status" role="status"></p>';
  return '<figure data-visual="' + id + '">' + controls + (S.play ? status : '') +
    '<svg class="fig" viewBox="0 0 1280 ' + S.height + '" role="img" aria-label="' + escapeHtml(S.alt || S.question || titleOf(current)) +
    '"></svg>' + (S.play ? '' : status) + '</figure>';
}
function stopPlayback() {
  clearInterval(playTimer);
  playTimer = undefined;
  const button = slide.querySelector('[data-play]');
  if (button) { button.textContent = '▶ 재생'; button.setAttribute('aria-pressed', 'false'); }
}
function draw(fig, animate = false) {
  const id = fig.dataset.visual, S = visuals[id], step = visualSteps[id] || 0;
  const svg = fig.querySelector('svg');
  const key = S.keys ? (visualKeys[id] || S.keys[0]) : undefined;
  if (S.heights) svg.setAttribute('viewBox', '0 0 1280 ' + S.heights[step]);
  const old = new Map();
  svg.getAnimations?.({ subtree: true }).forEach(animation => animation.cancel());
  if (animate && !reducedMotion.matches) for (const element of svg.querySelectorAll('[data-k]')) {
    old.set(element.dataset.k, { box: element.getBBox(), text: element.textContent });
  }
  // A side quest may show several SVGs at once. Scope their marker IDs.
  svg.innerHTML = (DEFS + S.render(step, key)).replace(/(id="|url\(#)a-/g, '$1' + id + '-a-');
  if (animate && !reducedMotion.matches) for (const element of svg.querySelectorAll('[data-k]')) {
    const prior = old.get(element.dataset.k), box = element.getBBox();
    const dx = prior ? prior.box.x - box.x : 0, dy = prior ? prior.box.y - box.y : 0;
    const frames = !prior ? [{ opacity: 0 }, { opacity: 1 }] : dx || dy ?
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }] :
      prior.text !== element.textContent || element.hasAttribute('data-flash') ? [{ filter: 'brightness(1.6)' }, { filter: 'none' }] : null;
    if (frames) element.animate(frames, { duration: 440, easing: 'ease-out' });
  }
  fig.querySelector('.status').innerHTML = S.keys ? escapeHtml(S.keyStatus(key, step)) : visualMetadata(S, 'status', step);
  fig.querySelectorAll('[data-key]').forEach(button => button.setAttribute('aria-pressed', button.dataset.key === key));
  if (Array.isArray(S.source)) {
    slide.querySelector('[data-step-source="' + id + '"]').innerHTML = visualMetadata(S, 'source', step);
  }
  fig.querySelectorAll('[data-step]').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.step) === step));
  if (fig.querySelector('[data-go]')) fig.querySelector('[data-go]').disabled = step === stepLimit(id);
  if (S.play) {
    fig.querySelector('[data-back]').disabled = step === 0;
    fig.querySelector('[data-count]').textContent = (step + 1) + ' / ' + S.steps.length + ' · ' + S.steps[step];
    const seek = fig.querySelector('[data-seek]');
    seek.value = step;
    seek.setAttribute('aria-valuetext', S.steps[step]);
  }
}
function changeStep(fig, step, automatic = false) {
  const id = fig.dataset.visual;
  const before = visualSteps[id] || 0;
  if (!automatic) stopPlayback();
  visualSteps[id] = Math.max(0, Math.min(stepLimit(id), step));
  if (id === current) history.replaceState(null, '', address(current));
  draw(fig, visuals[id].play && visualSteps[id] === before + 1);
  if (visualSteps[id] === stepLimit(id)) stopPlayback();
}
function bindFigures() {
  for (const fig of slide.querySelectorAll('figure[data-visual]')) {
    fig.querySelectorAll('[data-key]').forEach(button => button.onclick = () => {
      const id = fig.dataset.visual;
      if (button.dataset.key === (visualKeys[id] || visuals[id].keys[0])) return;
      visualKeys[id] = button.dataset.key;
      changeStep(fig, 0);
    });
    fig.querySelectorAll('[data-step]').forEach(button => button.onclick = () => changeStep(fig, Number(button.dataset.step)));
    const next = fig.querySelector('[data-go]'), reset = fig.querySelector('[data-reset]');
    if (next) next.onclick = () => changeStep(fig, (visualSteps[fig.dataset.visual] || 0) + 1);
    if (reset) reset.onclick = () => changeStep(fig, 0);
    if (visuals[fig.dataset.visual].play) {
      const step = () => visualSteps[fig.dataset.visual] || 0;
      const play = fig.querySelector('[data-play]');
      fig.querySelector('[data-back]').onclick = () => changeStep(fig, step() - 1);
      const seek = fig.querySelector('[data-seek]');
      seek.onpointerdown = stopPlayback;
      seek.oninput = event => changeStep(fig, Number(event.target.value));
      play.onclick = () => {
        if (playTimer || reducedMotion.matches) { stopPlayback(); return; }
        if (step() === stepLimit(fig.dataset.visual)) changeStep(fig, 0);
        play.textContent = '❚❚ 일시정지';
        play.setAttribute('aria-pressed', 'true');
        const statusRect = fig.querySelector('.status').getBoundingClientRect();
        const figureRect = fig.querySelector('svg').getBoundingClientRect();
        if (statusRect.top < 0 || statusRect.bottom > window.innerHeight || figureRect.bottom > window.innerHeight) {
          fig.querySelector('.controls').scrollIntoView({ block: 'start', behavior: 'auto' });
        }
        playTimer = setInterval(() => changeStep(fig, step() + 1, true), 3200);
      };
    }
    draw(fig);
  }
}

function showIndex() {
  const sections = Object.entries(groups).map(([group, ids]) =>
    '<section><h3>' + group + '</h3>' + ids.map(id =>
      '<button type="button" data-jump="' + id + '"' + (id === current ? ' aria-current="page"' : '') + '>' + id + ' · ' + escapeHtml(titleOf(id)) +
      (isSide(id) ? '<small>연결 · ' + Object.keys(sideLinks).filter(key => sideLinks[key].some(([sq]) => sq === id)).join(' ') + '</small>' : '') + '</button>' +
      (id === 'I1' ? '<button type="button" data-alias="I2">I2 · Redis와 미션의 범위 (I1의 설명)</button>' : '')).join('') + '</section>');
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
function evidence(S, caution = false) {
  return S ? (S.detail || '') + (caution && S.caution ? '<h3>그림의 주의</h3><p>' + visualMetadata(S, 'caution') + '</p>' : '') + (S.evidence ? '<h3>근거</h3>' + S.evidence : '') : '';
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
    '<h2>자세한 이론</h2>' + markdown(intro, manuscripts.side.base);
  for (const [number, part] of Object.entries(parts)) {
    if (sideFigures[number]) {
      const visualId = sideFigures[number], S = visuals[visualId];
      html += figure(visualId);
      if (S?.caution) html += '<p class="story-caution"><b>주의</b> ' + visualMetadata(S, 'caution') + '</p>';
      if (S?.source) html += '<p class="story-source">' + visualMetadata(S, 'source') + '</p>';
    }
    html += '<details class="theory" data-part="' + number + '"><summary>' + number + ' · ' + escapeHtml(part.title) + '</summary>' +
      markdown(part.body, manuscripts.side.base) + '</details>';
  }
  const advanced = manuscripts.side.parts['0'];
  if (advanced) html += '<details class="theory"><summary>기존 심화 자료 A1~A3</summary>' + markdown(advanced.body, manuscripts.side.base) + '</details>';
  return html + '</div>';
}
function quests() {
  if (!sideLinks[current]) return '';
  return '<section class="side-quests"><h2>사이드 퀘스트 · 선택 학습</h2><p>본편을 멈추고 더 알아본다. 돌아오면 이 단계가 그대로 열린다.</p>' +
    sideLinks[current].map(([sq, number]) => {
      const part = theoryParts(manuscripts.side.parts[sq]).parts[number];
      return '<button type="button" class="side-link" data-side="' + sq + '" data-part="' + number + '">' + sq + ' · ' + number + ' ' + escapeHtml(part?.title || '원고 ID 오류') + ' →</button>';
    }).join('') + '</section>';
}
function openSide({ dataset }) {
  origins[dataset.side] = { id: current, step: visualSteps[current] || 0, scroll: window.scrollY };
  pendingPart = dataset.part;
  goTo(dataset.side);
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
    const caution = field(section, '주의') ? inlineMd(field(section, '주의'), screen.base) : S.caution ? visualMetadata(S, 'caution')
      : inlineMd(related.body.match(/^\*\*주의 문구\(화면\)\*\*\s*—\s*(.+)$/m)?.[1] || '', story.base);
    content = '<p class="story-lead story-text">' + inlineMd(lead, screen.base) + '</p>' + figure(current) +
      (caution ? '<p class="story-caution story-text"><b>주의</b> ' + caution + '</p>' : '') +
      '<p class="story-source"' + (Array.isArray(S.source) ? ' data-step-source="' + current + '"' : '') + '>' +
      (visualMetadata(S, 'source', visualSteps[current] || 0) || '교육용 예시') + '</p>' +
      (demoMenus[current] ? '<p class="demo-link">시연에서 확인 · 메뉴 ' + demoMenus[current] + '</p>' : '') +
      quests() +
      (next ? '<p class="story-next story-text"><b>' + (current === 'S14' ? '자기 확인' : '다음으로') + '</b> ' + inlineMd(next, screen.base) + '</p>' : '');
  }
  slide.innerHTML = nav() + '<p class="story-scene-title">' + current + ' · ' + groupOf(current) + '</p><h1 tabindex="-1">' + escapeHtml(section.title) + '</h1>' +
    (question ? '<p class="question">' + inlineMd(question, story.base) + '</p>' : '') + content + nav(true);
  explanation.querySelector('#p-title').textContent = '설명 · ' + section.title;
  const p = field(section, 'P');
  explanation.querySelector('.story-explanation-body').innerHTML =
    (p ? '<h3>보충 설명</h3>' + markdown(p, screen.base) : '') +
    '<h3>' + (sideScreen ? '이론' : '자세한 설명') + ' · ' + inlineMd(related.title, sideScreen ? side.base : story.base) + '</h3>' + markdown(related.body, sideScreen ? side.base : story.base) +
    (demoMenus[current] ? '<p>시연과 이야기에서 사용하는 예시 값은 일부 다르다.</p>' : '') +
    (sideScreen ? sideEvidence(current) : evidence(S, Boolean(field(section, '주의'))));
  // 원고 파일끼리의 링크는 화면에서 그 사이드 퀘스트의 절을 연다.
  explanation.querySelectorAll('a[href*="side-quests-s0-v0.1.md#"]').forEach(link => {
    const [, sq, part] = decodeURIComponent(new URL(link.href).hash).match(/^#(?:sq)?(\d)-(\d(?=-))?/) || [];
    if (!sq) return;
    link.dataset.side = 'SQ' + sq;
    if (part) link.dataset.part = sq + '-' + part;
    link.href = '#SQ' + sq;
  });
  bindFigures();
}
function route() {
  const { id, step, alias } = parseAddress();
  stopPlayback();
  const moved = id !== current;
  if (moved && origins[current]?.id === id && !pendingReturn) pendingReturn = origins[current];
  current = id;
  visualSteps[id] = step;
  if (location.hash !== address(id, step)) history.replaceState(null, '', address(id, step));
  if (moved) {
    slide.querySelectorAll('svg').forEach(svg => svg.getAnimations?.({ subtree: true }).forEach(animation => animation.cancel()));
    if (indexDialog.open) indexDialog.close();
    setExplanation(false);
    renderScene();
    window.scrollTo(0, 0);
    slide.querySelector('h1')?.focus({ preventScroll: true });
  } else {
    const fig = slide.querySelector('[data-visual="' + id + '"]');
    if (fig) draw(fig);
  }
  if (alias) {
    setExplanation(true);
    const heading = [...explanation.querySelectorAll('h3, h4, h5, h6')].find(h => h.textContent.startsWith('I2.'));
    if (heading) { heading.tabIndex = -1; heading.scrollIntoView({ block: 'start' }); heading.focus({ preventScroll: true }); }
  }
  if (pendingPart) {
    const part = slide.querySelector('.theory[data-part="' + pendingPart + '"]');
    pendingPart = undefined;
    if (part) { part.open = true; part.scrollIntoView({ block: 'start' }); part.querySelector('summary').focus({ preventScroll: true }); }
  }
  if (pendingReturn?.id === id) {
    if (pendingReturn.scroll !== undefined) window.scrollTo(0, pendingReturn.scroll);
    pendingReturn = undefined;
  }
}

async function startDraft() {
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
    if (!b.hasAttribute('data-play')) stopPlayback();
    if (b.hasAttribute('data-index')) showIndex();
    if (b.hasAttribute('data-p')) setExplanation(!pOpen);
    if (b.hasAttribute('data-nav')) adjacent(Number(b.dataset.nav));
    if (b.hasAttribute('data-quests')) {
      const quests = slide.querySelector('.side-quests');
      quests.scrollIntoView({ block: 'start' });
      quests.querySelector('button').focus({ preventScroll: true });
    }
    if (b.dataset.side) openSide(b);
    if (b.hasAttribute('data-return')) returnToMain();
  });
  indexDialog.addEventListener('click', event => {
    if (event.target.closest('[data-alias="I2"]')) {
      indexDialog.close();
      location.hash = '#I2';
      return;
    }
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
  explanation.onclick = event => {
    const link = event.target.closest('a[data-side]');
    if (link) { event.preventDefault(); openSide(link); }
    if (event.target === explanation) setExplanation(false);
  };
  $draft('#theme').onclick = event => {
    stopPlayback();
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
    if (event.key.toLowerCase() === 'p') { event.preventDefault(); stopPlayback(); setExplanation(!pOpen); }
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
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopPlayback(); });
  reducedMotion.addEventListener('change', () => {
    stopPlayback();
    if (reducedMotion.matches) slide.querySelectorAll('svg').forEach(svg => svg.getAnimations?.({ subtree: true }).forEach(animation => animation.cancel()));
  });
  route();
}
