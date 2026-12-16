// 시안 원고 보존 대조: 원고 장면 블록의 리드 · 이해 확인(질문 · 답) · 깊이 보기 문단 · 비교 표 행 · 발표자 노트가
// 시안 HTML(화면 + P)의 글자에 그대로 있는지 확인한다. 마크다운 강조(**, *, `)와 태그를 지우고 공백을 하나로 맞춰 비교.
// 사용: node verify-manuscript.mjs <repoRoot>   (차이가 있으면 exit 1)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? '.';
const md = readFileSync(join(root, 'content/mission-stories/main-m06/learning-v0.8.md'), 'utf8').replace(/\r\n/g, '\n');
const mockups = { 'rest-http': 's1-http.html', 'rest-safe-idem': 's4-repeat.html', 'rest-resource': 's5-resource.html', 'rest-sim': 's7-sim.html' };
const norm = s => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
  .replace(/\*\*|\*|`/g, '').replace(/\s+/g, ' ').trim();

let missing = 0;
for (const [id, file] of Object.entries(mockups)) {
  const start = md.indexOf(`#### ${id} `);
  const block = md.slice(start, md.indexOf('\n#### ', start + 5));
  const units = [];
  const field = name => { const m = block.match(new RegExp(`\\*\\*${name}\\*\\*([\\s\\S]*?)(?=\\n\\*\\*[^*\\n]+\\*\\*|$)`)); return m ? m[1] : ''; };
  for (const l of field('리드').split('\n')) if (/^\d+\. /.test(l)) units.push(['리드', l.replace(/^\d+\. /, '')]);
  const check = field('이해 확인').trim();
  if (check) { const [q, a] = check.split(' → '); units.push(['이해 확인 질문', q]); if (a) units.push(['이해 확인 답', a]); }
  const depth = field('깊이 보기').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('|'));
  if (depth.length) { units.push(['깊이 보기 제목', depth[0]]); for (const p of depth.slice(1)) units.push(['깊이 보기', p]); }
  const rule = field('표 실행 규칙').trim(); if (rule) units.push(['표 실행 규칙', rule]);
  for (const l of (field('비교 표') + '\n' + field('도식 표')).split('\n')) if (l.startsWith('| ') && !l.includes('---'))
    for (const c of l.slice(1, -1).split('|')) if (c.trim()) units.push(['표 칸', c.trim()]);
  for (const l of field('발표자 노트').split('\n')) if (l.startsWith('- ')) units.push(['발표자 노트', l.slice(2)]);
  const htmlText = norm(readFileSync(join(root, 'reports/b32-rest-visual-r1/mockup', file), 'utf8'));
  const miss = units.filter(([, t]) => !htmlText.includes(norm(t)));
  missing += miss.length;
  console.log(`${id} (${file}): ${units.length - miss.length}/${units.length}`);
  for (const [k, t] of miss) console.log(`  누락 · ${k} · ${norm(t).slice(0, 90)}`);
}
process.exit(missing ? 1 : 0);
