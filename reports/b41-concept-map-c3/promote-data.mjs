// C3: promote the Owner-approved C2 draft to the official B4-1 concept map data and
// apply the GPT C2-review technical copy corrections (log write conditions, exit-code
// priority). IDs, relations, glossary links, story scenes and layout are carried over as-is.
// Run from repo root: node reports/b41-concept-map-c3/promote-data.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const src = 'content/mission-stories/main-m07/concept-map-c2-draft.json';
const out = 'data/mission-story-maps/main-m07/concept-map.json';
const data = JSON.parse(readFileSync(src, 'utf8'));
data.mapId = 'main-m07-concept-map';

const node = id => data.nodes.find(n => n.id === id);
const rel = id => data.relations.find(r => r.id === id);
function replace(target, key, from, to) {
  const value = target[key];
  if (typeof value !== 'string' || value.split(from).length !== 2) throw new Error(`edit not unique/absent: ${key} :: ${from}`);
  target[key] = value.replace(from, to);
}

// N20 monitor.log — no "every run" wording; ERROR vs exit-code-1 priority.
replace(node('N20'), 'summary', 'monitor.sh가 실행될 때마다 서버 상태 값을 한 줄씩 덧붙이는 로그 파일.',
  'monitor.sh가 기록 단계에 도달해 쓰기에 성공하면 서버 상태 값을 한 줄 덧붙이는 로그 파일.');
replace(node('N20'), 'description', '쓰기에 실패하면 점검 오류(종료 코드 2)로 처리된다.',
  '쓰기에 실패하면 점검 오류(ERROR)로 처리되어 종료 코드 2가 된다. 다만 같은 실행의 Health Check에 FAIL이나 PENDING이 있으면 종료 코드 1이 우선한다.');
// N15 monitor.sh — log line only when the write step is reached and succeeds.
replace(node('N15'), 'description', '사용률 수집까지 마치면 monitor.log에 값을 한 줄 남긴 뒤, 전체 판정을 종료 코드로 돌려준다.',
  '사용률 수집까지 마쳐 기록 단계에 도달하면 monitor.log에 값을 한 줄 덧붙인다(쓰기에 성공한 경우). 마지막으로 전체 판정을 종료 코드로 돌려준다.');
// N16 resource usage — values enter the log only when the write step is reached.
replace(node('N17'), 'description', '수집한 값은 임계값과 비교하는 데 쓰이고 monitor.log 기록에도 들어간다.',
  '수집한 값은 임계값과 비교하는 데 쓰이고, 기록 단계에 도달하면 monitor.log 기록에도 들어간다.');
// N19 exit code — make the 1-over-2 priority explicit for log write failure.
replace(node('N19'), 'description', '둘 다 없으면 0이다.',
  '로그 기록 실패도 점검 오류이므로, FAIL이나 PENDING이 함께 있으면 2가 아니라 1이 된다. 둘 다 없으면 0이다.');
// N19 extension "three outputs".
const three = node('N19').extensions.find(e => e.title.startsWith('결과가 나가는 세 곳'));
replace(three, 'body', 'monitor.log에는 실행마다 값만 담긴 한 줄이 남는다.',
  'monitor.log에는 기록 단계에 도달해 쓰기에 성공한 실행마다 값만 담긴 한 줄이 남는다.');
// N21 cron.
replace(node('N21'), 'description', '화면 출력은 /dev/null로 보내 버리므로 결과는 monitor.log에만 남는다.',
  '화면 출력은 /dev/null로 보내 버리므로, 실행 뒤에 남는 것은 monitor.log에 덧붙은 값 기록뿐이다. 그 기록도 monitor.sh가 기록 단계에 도달해 쓰기에 성공한 실행에만 생긴다.');
// R20 monitor.sh -> monitor.log.
replace(rel('R20'), 'label', '실행마다 값 한 줄 추가', '쓰기 성공 시 값 한 줄 추가');
replace(rel('R20'), 'description', '앞 단계에서 멈추거나 쓰기에 실패한 실행은 기록이 남지 않는다.',
  '앞 단계에서 멈추거나 쓰기에 실패한 실행은 기록이 남지 않으며, 쓰기 실패는 점검 오류(ERROR)로 처리된다.');
// Contrast cron ≠ logrotate.
const cronCard = data.contrasts.find(c => c.explanation.includes('cron은 정해진 때에 monitor.sh를 실행해 기록이 생기게 하고'));
replace(cronCard, 'explanation', 'cron은 정해진 때에 monitor.sh를 실행해 기록이 생기게 하고',
  'cron은 정해진 때에 monitor.sh를 실행하고(기록은 monitor.sh가 남긴다)');

mkdirSync('data/mission-story-maps/main-m07', { recursive: true });
writeFileSync(out, JSON.stringify(data, null, 2) + '\n');

// Residual "every run" wording check across all learner-visible strings.
const hits = [];
(function walk(o, p) {
  if (typeof o === 'string') { if (/(?<!성공한 )실행마다 값|실행될 때마다 서버 상태|결과는 monitor\.log에만|기록이 생기게|매번 기록|monitor\.log에 값을 한 줄 남긴 뒤/.test(o)) hits.push(`${p}: ${o}`); }
  else if (o && typeof o === 'object') for (const k in o) walk(o[k], `${p}.${k}`);
})(data, '');
const ext = data.nodes.reduce((a, n) => a + (n.extensions ?? []).length, 0);
const checks = data.nodes.flatMap(n => n.extensions ?? []).filter(e => e.title.startsWith('확인 질문')).length;
console.log(`nodes ${data.nodes.length} · relations ${data.relations.length} · contrasts ${data.contrasts.length} · extensions ${ext} (확인 질문 ${checks}, 확장 ${ext - checks})`);
console.log(hits.length ? 'residual wording:\n' + hits.join('\n') : 'residual "every run" wording: none');
