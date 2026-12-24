// B4-2 R1 문서 기계 점검. Usage (저장소 루트): node reports/b42-learning-r2/check-docs.mjs <Codyssey_B4-2 경로>
// 대응표 21화면 · 12제목 · 근거 링크(커밋 6659f45의 파일 · 행) · 시연 명령이 기존 문서에 있는지 확인한다.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const mission = process.argv[2];
const dir = 'content/mission-stories/main-m08/';
const mapping = fs.readFileSync(dir + 'story-r2-mapping-v0.1.md', 'utf8');
const story = fs.readFileSync(dir + 'story-r2-content-v0.1.md', 'utf8');
const draft = fs.readFileSync(mission + '/docs/peer-review-r2-draft.md', 'utf8');
const git = (...args) => execFileSync('git', ['-C', mission, ...args], { encoding: 'utf8', maxBuffer: 1e8 });
let failures = 0;
const check = (ok, label, detail = '') => { if (!ok) failures++; console.log(ok ? 'PASS' : 'FAIL', label, ok ? '' : detail); };

const old = ['1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '3-3', '4-1', '4-2', '4-3', '4-4', '5-1', '5-2', '5-3', '6-1', '6-2', '6-3', '6-4', '7-1', '7-2', '7-3'];
const rowsWith = id => mapping.split('\n').filter(l => l.startsWith('|') && new RegExp(`(^|[^\\d-])${id}([^\\d-]|$)`).test(l.split('|')[1] ?? '')).length;
check(old.every(id => rowsWith(id) >= 1), '기존 21화면이 모두 대응표에 있음', old.filter(id => !rowsWith(id)).join(', '));

const titles = ['시스템 장애 분석', '실습 환경과 프로그램', '환경변수를 이용한 장애 재현', '프로세스와 관찰 대상', '메모리 누수', '메모리 보호와 종료', 'CPU 사용률', 'CPU 장애와 보호 기능', '스레드와 공유 자원', '교착상태의 발생', '교착상태 진단과 회피', '세 가지 장애 종합 정리'];
const headings = story.split('\n').filter(l => /^#{1,3} /.test(l));
const at = titles.map((t, i) => headings.findIndex(h => h.includes(t) && new RegExp(`(^|\\D)${i + 1}(\\D|$)`).test(h)));
check(at.every((v, i) => v >= 0 && (i === 0 || v > at[i - 1])), '12페이지 제목과 순서', JSON.stringify(at));

const cache = new Map();
const lines = file => { if (!cache.has(file)) { try { cache.set(file, git('show', '6659f45:' + file).split('\n').length); } catch { cache.set(file, 0); } } return cache.get(file); };
const refs = [];
for (const file of [dir + 'story-r2-content-v0.1.md', dir + 'story-r2-mapping-v0.1.md', ...fs.readdirSync(dir + 'visual-design/r2').filter(f => /\.(html|js|md)$/.test(f)).map(f => dir + 'visual-design/r2/' + f)])
  for (const m of fs.readFileSync(file, 'utf8').matchAll(/Codyssey_B4-2\/blob\/6659f45\/([^\s)"'#`<$]+)(?:#L(\d+)(?:-L(\d+))?)?/g)) refs.push([file.split('/').pop(), m[1], +(m[3] ?? m[2] ?? 0)]);
const broken = refs.filter(([, f, end]) => !lines(f) || end > lines(f));
check(refs.length > 0 && !broken.length, `근거 링크 ${refs.length}개의 파일 · 행 범위`, JSON.stringify(broken));

const local = [...draft.matchAll(/\]\((?!https?:|#)([^)#\s]+)(?:#[^)]*)?\)/g)].map(m => m[1]);
const missing = local.filter(f => !fs.existsSync(mission + '/docs/' + f));
check(!missing.length, `시연 재구성안 상대 링크 ${local.length}개`, missing.join(', '));

const known = ['peer-review.md', 'peer-review-command-guide.md', 'hands-on-guide.md'].map(f => fs.readFileSync(mission + '/docs/' + f, 'utf8')).join('\n').replace(/\s+/g, ' ');
const commands = [...draft.matchAll(/```bash\n([\s\S]*?)```/g)].flatMap(m => m[1].replace(/\\\n\s*/g, ' ').split('\n')).map(l => l.replace(/\s+/g, ' ').trim()).filter(l => l && !l.startsWith('#'));
const flat = known.replace(/\\ /g, '');
const fresh = commands.filter(c => !flat.includes(c));
console.log(`INFO 시연 명령 ${commands.length}줄 중 기존 문서와 글자가 다른 것 ${fresh.length}줄`); fresh.forEach(c => console.log('  ·', c));

const steps = [...draft.matchAll(/^## .*STEP (\d)/gm)].map(m => +m[1]);
check(steps.join() === '0,1,2,3,4,5,6,7', '시연 STEP 0~7', steps.join());
for (const [name, text] of [['원고', story], ['시연안', draft]]) {
  check(/PARTIAL/.test(text), `${name}: CPU 요구 PARTIAL 표기`);
  check(!/스레드를? (모두 )?(끄|끈다|없앤|끕니다)/.test(text), `${name}: "스레드를 끈다" 표현 없음`, (text.match(/.{20}스레드를? (모두 )?(끄|끈다|없앤|끕니다).{20}/) ?? [''])[0]);
}
console.log(`본문 분량: 원고 ${story.length}자 · 시연안 ${draft.split('\n').length}줄 (현재 ${fs.readFileSync(mission + '/docs/peer-review.md', 'utf8').split('\n').length}줄)`);
process.exitCode = failures ? 1 : 0;
