// B4-2 R2 문서 기계 점검. Usage (저장소 루트): node reports/b42-learning-r2/check-docs.mjs <Codyssey_B4-2 경로>
// 원고 근거 링크, 동료평가 문서의 링크 · 앵커(옛 앵커 포함) · 명령 · 스토리 번호를 확인한다. (R1 초안용 판은 c259cbc)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const mission = process.argv[2], before = '87242d8'; // 문서를 바꾸기 전 main
const git = (...args) => execFileSync('git', ['-C', mission, ...args], { encoding: 'utf8', maxBuffer: 1e8 }).replace(/\r/g, '');
const read = f => fs.readFileSync(path.join(mission, f), 'utf8').replace(/\r/g, '');
const old = f => git('show', `${before}:${f}`);
let failures = 0;
const check = (ok, label, detail = '') => { if (!ok) failures++; console.log(ok ? 'PASS' : 'FAIL', label, ok ? '' : '\n     ' + [detail].flat().join('\n     ')); };

// 1. 원고 · 화면의 근거 링크 (고정 커밋의 파일 · 행)
const dir = 'content/mission-stories/main-m08/', cache = new Map();
const lines = f => { if (!cache.has(f)) { try { cache.set(f, git('show', '6659f45:' + f).split('\n').length); } catch { cache.set(f, 0); } } return cache.get(f); };
const refs = [...fs.readFileSync(dir + 'story-r2-content-v0.1.md', 'utf8').matchAll(/blob\/6659f45\/([^\s)"'#]+)(?:#L(\d+)(?:-L(\d+))?)?/g)].map(m => [m[1], +(m[3] ?? m[2] ?? 0)]);
const bad = refs.filter(([f, end]) => !lines(f) || end > lines(f));
check(refs.length && !bad.length, `원고 근거 링크 ${refs.length}개`, bad.map(String));

// 2. 저장소 전체 Markdown의 상대 링크와 앵커
const slug = h => h.replace(/<[^>]+>/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*]/g, '').trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}_\- ]/gu, '').replace(/ /g, '-');
const strip = t => t.replace(/^```[\s\S]*?^```/gm, '');
const anchorsOf = text => { const seen = new Map(), set = new Set([...text.matchAll(/<a id="([^"]+)"/g)].map(m => m[1]));
  for (const m of strip(text).matchAll(/^#{1,6} (.+)$/gm)) { const s = slug(m[1]), n = seen.get(s) ?? 0; seen.set(s, n + 1); set.add(n ? `${s}-${n}` : s); } return set; };
const files = git('ls-files', '-co', '--exclude-standard', '*.md').split('\n').filter(f => f && fs.existsSync(path.join(mission, f)));
const problems = []; let count = 0;
for (const f of files) for (const m of strip(read(f)).matchAll(/\]\((?!https?:|mailto:)([^)\s]+)\)/g)) {
  const [target, hash] = decodeURIComponent(m[1]).split('#'); count++;
  const to = target ? path.posix.normalize(path.posix.join(path.posix.dirname(f), target)) : f, full = path.join(mission, to);
  if (!fs.existsSync(full)) { problems.push(`${f}: 없는 파일 ${m[1]}`); continue; }
  if (!hash) continue;
  const range = /^L(\d+)(?:-L(\d+))?$/.exec(hash);
  if (range) { if (+(range[2] ?? range[1]) > read(to).split('\n').length) problems.push(`${f}: 없는 행 ${m[1]}`); }
  else if (to.endsWith('.md') && !anchorsOf(read(to)).has(hash)) problems.push(`${f}: 없는 앵커 ${m[1]}`);
}
check(!problems.length, `Markdown ${files.length}개의 상대 링크 · 앵커 ${count}개`, problems);

// 3. 옛 STEP 앵커 호환
const guide = 'docs/peer-review.md', command = 'docs/peer-review-command-guide.md';
for (const [f, extra] of [[guide, ['마지막-정리', '막혔을-때']], [command, ['마지막-정리']]]) {
  const need = [...anchorsOf(old(f))].filter(a => a.startsWith('step-')).concat(extra), have = anchorsOf(read(f)), miss = need.filter(a => !have.has(a));
  check(!miss.length, `${f} 옛 앵커 ${need.length}개 유지`, miss);
}
check([0, 1, 2, 3, 4, 5, 6, 7].every(n => anchorsOf(read(guide)).has('step-' + n)), 'peer-review.md 새 앵커 #step-0~7');

// 4. 스토리 링크: STEP별 신규 화면
const ids = { 0: '1,2,3', 1: '2,3,4', 2: '2,3,4', 3: '5,6', 4: '7,8', 5: '9,10,11', 6: '12', 7: 'SQ-1,SQ-2,SQ-3' };
const refsIn = text => { const defs = new Map([...text.matchAll(/^\[([^\]]+)\]:\s*(\S+)/gm)].map(m => [m[1].toLowerCase(), m[2]]));
  return [...text.matchAll(/\]\[([^\]]+)\]|\]\((https?:[^)]+)\)/g)].map(m => m[2] ?? defs.get(m[1].toLowerCase()) ?? 'undefined:' + m[1]); };
const whole = read(guide), defs = whole.split('\n').filter(l => /^\[[^\]]+\]:/.test(l)).join('\n');
for (const part of whole.split(/^(?=## )/m)) { const n = /^## STEP (\d)/.exec(part)?.[1]; if (n === undefined) continue;
  const got = [...new Set(refsIn(part + '\n' + defs).map(u => /screen=([\w-]+)/.exec(u)?.[1]).filter(Boolean))].join();
  check(got === ids[n], `STEP ${n} → 스토리 ${ids[n]}`, got); }
for (const f of [guide, command, 'docs/peer-review-checklist.md', 'README.md']) {
  const undef = refsIn(strip(read(f))).filter(u => u.startsWith('undefined')), stale = [...read(f).matchAll(/screen=(\d-\d)/g)].map(m => m[1]);
  check(!undef.length && !stale.length, `${f} 참조 링크 정의 · 옛 화면 번호 없음`, [...undef, ...stale]);
}

// 5. 명령: 이전 문서에 있던 글자 그대로인지, 공통 함수가 보존됐는지
const flat = t => t.replace(/\\\n\s*/g, ' ').replace(/\s+/g, ' ');
const known = flat([guide, command, 'docs/hands-on-guide.md', 'README.md'].map(old).join('\n'));
const blocks = t => [...t.matchAll(/```bash\n([\s\S]*?)```/g)].map(m => m[1]);
for (const f of [guide, command]) { const cmds = blocks(read(f)).flatMap(b => b.replace(/\\\n\s*/g, ' ').split('\n')).map(l => l.replace(/\s+/g, ' ').trim()).filter(l => l && !l.startsWith('#'));
  const fresh = cmds.filter(c => !known.includes(c)); console.log(`INFO ${f} 명령 ${cmds.length}줄 · 이전 문서와 다른 것 ${fresh.length}줄`); fresh.forEach(c => console.log('     ·', c)); }
const fn = old(guide).match(/^RUNS=\(\)\n[\s\S]*?agent_app\.log\n\}$/m)[0];
check(read(command).includes(fn), '공통 셸 함수가 명령어 안내서에 그대로 있음');

// 6. 순서 · 분량 · 한계 문구
check([...whole.matchAll(/^## STEP (\d)/gm)].map(m => m[1]).join('') === '01234567', 'STEP 0~7 순서');
const size = whole.trimEnd().split('\n').length; check(size <= 350, `peer-review.md ${size}줄 (R1 초안 347줄, 이전 641줄)`);
check(!fs.existsSync(path.join(mission, 'docs/peer-review-r2-draft.md')), 'R1 초안 파일 정리');
for (const [f, words] of [[guide, ['PARTIAL', 'Git Bash', '스택 추적']], ['docs/peer-review-checklist.md', ['PARTIAL', '3/20', '18/20', '스택 추적', '미확보']]])
  check(words.every(w => read(f).includes(w)), `${f} 필수 표기 ${words.join(' · ')}`, words.filter(w => !read(f).includes(w)));
const changed = git('status', '--short').split('\n').filter(Boolean).map(l => l.slice(3)); console.log('INFO 바뀐 파일:', changed.join(', '));
process.exitCode = failures ? 1 : 0;
