import screenSource from '../../content/mission-stories/main-m09/screen-s1.md?raw';
import sideSource from '../../content/mission-stories/main-m09/side-quests-s0-v0.1.md?raw';
import storySource from '../../content/mission-stories/main-m09/story-refine-s0-v0.1.md?raw';
import { escapeHtml } from './figures/kit.js';
import { isSide, screenHref, type ScreenId, type SideId } from './navigation';

// 화면 문장은 승인된 원고 3종에서 읽는다. 원고를 고치면 다시 빌드할 때 반영된다.
const base = 'https://github.com/hyun02063185-AX-beginner/codyssey-mission-tech-glossary/blob/main/content/mission-stories/main-m09/';
export type Section = { title: string; body: string };

/** 원고 사이의 링크는 화면에서 그 사이드 퀘스트의 절을 연다. */
function questLink(target: string) {
  const match = /^side-quests-s0-v0\.1\.md#(?:sq)?([1-4])-(\d(?=-))?/.exec(target);
  if (!match) return null;
  const id = `SQ${match[1]}` as SideId;
  const part = match[2] && `${match[1]}-${match[2]}`;
  return ` href="#${escapeHtml(screenHref(id, { part }))}" data-side="${id}"${part ? ` data-part="${part}"` : ''}`;
}

/** 원고에서 쓰는 문법만 바꾼다. HTML은 <br>만 허용하고 나머지는 글자로 보인다. */
export function inlineHtml(text: string): string {
  const pattern = /`([^`]+)`|\*\*((?:[^*]|\*(?!\*))+?)\*\*|\[([^\]]+)\]\(([^)]+)\)|<br>/g;
  let html = '';
  let end = 0;
  for (const match of text.matchAll(pattern)) {
    html += escapeHtml(text.slice(end, match.index));
    if (match[1] !== undefined) html += `<code>${escapeHtml(match[1])}</code>`;
    else if (match[2] !== undefined) html += `<strong>${inlineHtml(match[2])}</strong>`;
    else if (match[0] === '<br>') html += '<br>';
    else {
      const url = URL.canParse(match[4], base) ? new URL(match[4], base) : null;
      const attributes = questLink(match[4]) ?? (url && /^https?:$/.test(url.protocol) ? ` href="${escapeHtml(url.href)}"` : null);
      html += attributes ? `<a${attributes}>${inlineHtml(match[3])}</a>` : escapeHtml(match[0]);
    }
    end = match.index + match[0].length;
  }
  return html + escapeHtml(text.slice(end));
}

const joinLines = (lines: string[]) => lines.map((line, index) => {
  const html = inlineHtml(line);
  return html + (index < lines.length - 1 && !html.endsWith('<br>') ? '<br>' : '');
}).join('');

const answer = (text: string) => `<details class="b51-answer"><summary>답 보기</summary><p>${inlineHtml(text)}</p></details>`;

/** "질문? (답)"의 답을 접는다. 답 안의 괄호는 짝을 맞춰 찾는다. */
function quizHtml(text: string): string {
  const match = /\?\s*\(/.exec(text);
  if (!match) return inlineHtml(text);
  const open = match.index + match[0].length - 1;
  let depth = 0;
  let close = -1;
  for (let i = open; i < text.length && close < 0; i++) {
    if (text[i] === '(') depth++;
    if (text[i] === ')' && --depth === 0) close = i;
  }
  if (close < 0) return inlineHtml(text);
  const rest = text.slice(close + 1).trim();
  return inlineHtml(text.slice(0, match.index + 1)) + answer(text.slice(open + 1, close)) +
    (rest ? `<div class="b51-quiz-next">${quizHtml(rest)}</div>` : '');
}

export function markdownHtml(text: string) {
  const lines = text.trim().split(/\r?\n/);
  const out: string[] = [];
  let quiz = false;
  const row = (line: string, tag: 'th' | 'td') => '<tr>' + line.trim().replace(/^\||\|$/g, '').split('|')
    .map(cell => `<${tag}>${inlineHtml(cell.trim())}</${tag}>`).join('') + '</tr>';
  const listPattern = /^(?:([-*])|(\d+)\.)\s+(.+)$/;
  for (let i = 0; i < lines.length;) {
    const line = lines[i].trim();
    if (!line || line === '---') { i++; continue; }
    if (line.startsWith('```')) {
      const code: string[] = [];
      for (i++; i < lines.length && !lines[i].trim().startsWith('```'); i++) code.push(lines[i]);
      i++;
      out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
      continue;
    }
    const heading = /^(#{1,6})\s+(.+)/.exec(line);
    if (heading) {
      const tag = `h${Math.min(6, heading[1].length + 1)}`;
      out.push(`<${tag}>${inlineHtml(heading[2])}</${tag}>`);
      quiz = false; i++; continue;
    }
    if (line.startsWith('|') && /^\s*\|[\s:|-]+$/.test(lines[i + 1] ?? '')) {
      let table = `<table><thead>${row(line, 'th')}</thead><tbody>`;
      for (i += 2; i < lines.length && lines[i].trim().startsWith('|'); i++) table += row(lines[i], 'td');
      out.push(`<div class="b51-table">${table}</tbody></table></div>`);
      continue;
    }
    if (line.startsWith('>')) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) quote.push(lines[i++].trim().replace(/^>\s?/, ''));
      out.push(`<blockquote>${joinLines(quote)}</blockquote>`);
      continue;
    }
    const list = listPattern.exec(line);
    if (list) {
      const tag = list[2] ? 'ol' : 'ul';
      let html = `<${tag}${list[2] && list[2] !== '1' ? ` start="${list[2]}"` : ''}>`;
      for (let item; i < lines.length && (item = listPattern.exec(lines[i].trim())) && Boolean(item[2]) === Boolean(list[2]); i++) {
        html += `<li>${quiz ? quizHtml(item[3]) : inlineHtml(item[3])}</li>`;
      }
      out.push(`${html}</${tag}>`);
      continue;
    }
    if (line.startsWith('**이해 확인**')) {
      quiz = true;
      out.push(`<div class="b51-quiz">${quizHtml(line)}</div>`); i++; continue;
    }
    if (line.startsWith('**확인**')) {
      const end = line.indexOf('?');
      out.push(`<div class="b51-quiz">${end < 0 ? inlineHtml(line) : inlineHtml(line.slice(0, end + 1)) + answer(line.slice(end + 1).trim())}</div>`);
      i++; continue;
    }
    if (line.startsWith('**')) quiz = false;
    const paragraph = [line];
    for (i++; i < lines.length && lines[i].trim() && !/^(?:#|>|\||```|---|\*\*(?:이해 확인|확인)\*\*)/.test(lines[i].trim()) && !listPattern.test(lines[i].trim()); i++) {
      paragraph.push(lines[i].trim());
    }
    out.push(`<p>${joinLines(paragraph)}</p>`);
  }
  return out.join('\n');
}

function sections(source: string, pattern: RegExp): Record<string, Section> {
  const text = source.replace(/\r\n/g, '\n');
  return Object.fromEntries([...text.matchAll(pattern)].map(match => {
    const level = /^#+/.exec(match[0])![0].length;
    const rest = text.slice(match.index + match[0].length);
    const end = rest.search(new RegExp(`^#{1,${level}}\\s`, 'm'));
    return [match[1], { title: match[2].trim(), body: (end < 0 ? rest : rest.slice(0, end)).replace(/\n---\s*$/g, '').trim() }];
  }));
}

const screens = sections(screenSource, /^#{2,3} ((?:I|S|N|SQ)\d+)\. ([^\n]+)$/gm);
const story = sections(storySource, /^### ((?:I|S|N)\d+)\. ([^\n]+)$/gm);
const side = sections(sideSource, /^## (SQ\d+|0)\. ([^\n]+)$/gm);

/** 화면 원고의 `**이름** 문장` 한 줄 */
export const field = (section: Section, label: string) =>
  section.body.match(new RegExp(`^\\*\\*${label}\\*\\*\\s+([^\\n]+)`, 'm'))?.[1] ?? '';

/** 화면 원고의 절. 첫 문단이 본문이다. */
export const screenSection = (id: ScreenId) => screens[id];
/** 설명 (P)에 이어지는 이야기 원고 또는 이론 원고 */
export const relatedSection = (id: ScreenId) => isSide(id) ? side[id] : story[id];
export const titleOf = (id: ScreenId) => screens[id].title;
export const leadOf = (id: ScreenId) => screens[id].body.split(/\n\s*\n/)[0];
export const advanced = side['0'];

/** 사이드 퀘스트의 영역. 화면 원고의 `#### 영역 | 이론의 절 | 그림의 제목 | 그림 이름`을 읽는다. */
export type SideBlock = { parts: string[]; title: string; figure: string; lead: string; caution: string };
export type SideArea = { title: string; parts: string[]; blocks: SideBlock[] };
export function sideAreas(id: SideId): SideArea[] {
  const areas: SideArea[] = [];
  for (const text of screens[id].body.split(/^#### /m).slice(1)) {
    const [heading, ...rest] = text.split('\n');
    const [area, numbers, title, figure] = heading.split('|').map(value => value.trim());
    const body = rest.join('\n').trim();
    const parts = numbers.split(',').map(value => value.trim());
    if (areas.at(-1)?.title !== area) areas.push({ title: area, parts: [], blocks: [] });
    const current = areas.at(-1)!;
    current.parts = [...new Set([...current.parts, ...parts])];
    current.blocks.push({ parts, title, figure, lead: body.split(/\n\s*\n/)[0], caution: field({ title, body }, '주의') });
  }
  return areas;
}

export function theoryParts(id: SideId) {
  // 마지막 절 뒤의 이해 확인과 이어서 보기는 화면에 따로 놓는다.
  const [body, outro = ''] = side[id].body.split(/^(?=\*\*이해 확인\*\*)/m);
  return { intro: body.split(/^### /m)[0].trim(), parts: Object.entries(sections(body, /^### (\d+-\d+)\. ([^\n]+)$/gm)), outro };
}
