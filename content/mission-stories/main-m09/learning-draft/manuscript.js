// Small Markdown renderer for the three source manuscripts. Only <br> is allowed as HTML.
const escapeHtml = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function inlineMd(text, base) {
  const pattern = /\x60([^\x60]+)\x60|\*\*((?:[^*]|\*(?!\*))+?)\*\*|\[([^\]]+)\]\(([^)]+)\)|<br>/g;
  let html = '', end = 0;
  for (const match of text.matchAll(pattern)) {
    html += escapeHtml(text.slice(end, match.index));
    if (match[1] !== undefined) html += '<code>' + escapeHtml(match[1]) + '</code>';
    else if (match[2] !== undefined) html += '<strong>' + inlineMd(match[2], base) + '</strong>';
    else if (match[0] === '<br>') html += '<br>';
    else {
      let url;
      try { url = new URL(match[4], base); } catch { /* malformed link */ }
      html += url && ['http:', 'https:'].includes(url.protocol)
        ? '<a href="' + escapeHtml(url.href) + '">' + inlineMd(match[3], base) + '</a>'
        : escapeHtml(match[0]);
    }
    end = match.index + match[0].length;
  }
  return html + escapeHtml(text.slice(end));
}
function joinMdLines(lines, base) {
  return lines.map((line, i) => {
    const html = inlineMd(line, base);
    return html + (i < lines.length - 1 && !html.endsWith('<br>') ? '<br>' : '');
  }).join('');
}

// Find the closing parenthesis of an answer, including nested parentheses.
function answerEnd(text, open) {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '(') depth++;
    if (text[i] === ')' && --depth === 0) return i;
  }
  return -1;
}
function answerDetails(text, base) {
  return '<details class="answer"><summary>답 보기</summary><p>' + inlineMd(text, base) + '</p></details>';
}
function quizMd(text, base) {
  const match = /\?\s*\(/.exec(text);
  if (!match) return inlineMd(text, base);
  const open = match.index + match[0].length - 1;
  const close = answerEnd(text, open);
  if (close < 0) return inlineMd(text, base);
  const rest = text.slice(close + 1).trim();
  return inlineMd(text.slice(0, match.index + 1), base) +
    answerDetails(text.slice(open + 1, close), base) +
    (rest ? '<div class="quiz-followup">' + quizMd(rest, base) + '</div>' : '');
}

function markdown(text, base) {
  const lines = text.trim().split(/\r?\n/);
  const out = [];
  let quiz = false;
  const cells = line => line.trim().replace(/^\||\|$/g, '').split('|').map(s => s.trim());
  const row = (line, tag) => '<tr>' + cells(line).map(s => '<' + tag + '>' + inlineMd(s, base) + '</' + tag + '>').join('') + '</tr>';
  const listPattern = /^(?:([-*])|(\d+)\.)\s+(.+)$/;
  for (let i = 0; i < lines.length;) {
    const line = lines[i].trim();
    if (!line || line === '---') { i++; continue; }
    if (line.startsWith('```')) {
      const code = [];
      for (i++; i < lines.length && !lines[i].trim().startsWith('```'); i++) code.push(lines[i]);
      i++;
      out.push('<pre><code>' + escapeHtml(code.join('\n')) + '</code></pre>');
      continue;
    }
    const heading = /^(#{1,6})\s+(.+)/.exec(line);
    if (heading) {
      const tag = 'h' + Math.min(6, heading[1].length + 1);
      out.push('<' + tag + '>' + inlineMd(heading[2], base) + '</' + tag + '>');
      quiz = false; i++; continue;
    }
    if (line.startsWith('|') && /^\s*\|[\s:|-]+$/.test(lines[i + 1] || '')) {
      let table = '<table><thead>' + row(line, 'th') + '</thead><tbody>';
      for (i += 2; i < lines.length && lines[i].trim().startsWith('|'); i++) table += row(lines[i], 'td');
      out.push('<div class="table-scroll">' + table + '</tbody></table></div>');
      continue;
    }
    if (line.startsWith('>')) {
      const quote = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) quote.push(lines[i++].trim().replace(/^>\s?/, ''));
      out.push('<blockquote>' + joinMdLines(quote, base) + '</blockquote>');
      continue;
    }
    const list = listPattern.exec(line);
    if (list) {
      const tag = list[2] ? 'ol' : 'ul';
      let item;
      let html = '<' + tag + (list[2] && list[2] !== '1' ? ' start="' + list[2] + '"' : '') + '>';
      while (i < lines.length && (item = listPattern.exec(lines[i].trim())) && Boolean(item[2]) === Boolean(list[2])) {
        html += '<li>' + (quiz ? quizMd(item[3], base) : inlineMd(item[3], base)) + '</li>'; i++;
      }
      out.push(html + '</' + tag + '>');
      continue;
    }
    if (line.startsWith('**이해 확인**')) {
      quiz = true;
      out.push('<div class="quiz">' + quizMd(line, base) + '</div>'); i++; continue;
    }
    if (line.startsWith('**확인**')) {
      const questionEnd = line.indexOf('?');
      out.push('<div class="quiz">' + (questionEnd < 0 ? inlineMd(line, base)
        : inlineMd(line.slice(0, questionEnd + 1), base) + answerDetails(line.slice(questionEnd + 1).trim(), base)) + '</div>');
      i++; continue;
    }
    if (line.startsWith('**')) quiz = false;
    const paragraph = [line];
    for (i++; i < lines.length && lines[i].trim() && !/^(?:#|>|\||\x60\x60\x60|---|\*\*(?:이해 확인|확인)\*\*)/.test(lines[i].trim()) && !listPattern.test(lines[i].trim()); i++) {
      paragraph.push(lines[i].trim());
    }
    out.push('<p>' + joinMdLines(paragraph, base) + '</p>');
  }
  return out.join('\n');
}

function sections(text, pattern) {
  const matches = [...text.matchAll(pattern)];
  return Object.fromEntries(matches.map(match => {
    const level = match[0].match(/^#+/)[0].length;
    const rest = text.slice(match.index + match[0].length);
    const end = rest.search(new RegExp('^#{1,' + level + '}\\s', 'm'));
    return [match[1], {
      title: match[2].trim(),
      body: (end < 0 ? rest : rest.slice(0, end)).replace(/\n---\s*$/g, '').trim(),
    }];
  }));
}
function field(section, label) {
  return section?.body.match(new RegExp('^\\*\\*' + label + '\\*\\*\\s+([^\\n]+)', 'm'))?.[1] || '';
}
async function loadManuscripts() {
  const files = ['screen-s1.md', 'story-refine-s0-v0.1.md', 'side-quests-s0-v0.1.md'];
  const [screen, story, side] = await Promise.all(files.map(async file => {
    const base = new URL('../' + file, location.href);
    const response = await fetch(base);
    if (!response.ok) throw new Error(file + ' · HTTP ' + response.status);
    return { base, text: await response.text() };
  }));
  screen.parts = sections(screen.text, /^#{2,3} ((?:I|S|N|SQ)\d+)\. ([^\n]+)$/gm);
  story.parts = sections(story.text, /^### ((?:I|S|N)\d+)\. ([^\n]+)$/gm);
  side.parts = sections(side.text, /^## (SQ\d+|0)\. ([^\n]+)$/gm);
  return { screen, story, side };
}
