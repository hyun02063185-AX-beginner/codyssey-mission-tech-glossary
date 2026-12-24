// peer-review.md의 "기록" 명령만 실제로 실행해 본다. 제공 앱은 실행하지 않는다.
// 허용: 저장소의 docs/ 파일을 읽는 grep / sed -n / cut / head. 그 밖의 명령이 보이면 실행하지 않고 FAIL.
// 사용: node reports/b42-learning-r2/check-record-commands.mjs <Codyssey_B4-2 경로> [bash 경로]
import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const repo = process.argv[2]
const bash = process.argv[3] ?? 'bash'
const lines = readFileSync(`${repo}/docs/peer-review.md`, 'utf8').replace(/\r/g, '').split('\n')
let step = '', record = false, inBlock = false, fail = 0, count = 0
for (const line of lines) {
  if (line.startsWith('## ')) { step = line.slice(3).replace(/ <a.*/, ''); record = false; continue }
  if (line.startsWith('```')) { inBlock = !inBlock && line.startsWith('```bash'); if (!inBlock) record = false; continue }
  if (!inBlock) { if (/^\**(실시간|기록)/.test(line)) record = /^\**기록/.test(line); continue }
  if (!record || !line.trim()) continue
  count++
  const stages = line.replace(/'[^']*'/g, "''").split('|').map((s) => s.trim())
  const safe = stages.every((s) => /^(grep|sed -n|cut|head)\b/.test(s)) && !/[;&><`$]/.test(stages.join(' '))
  if (!safe) { fail++; console.log(`FAIL 허용하지 않은 명령 · ${step}: ${line}`); continue }
  const r = spawnSync(bash, ['-c', line], { cwd: repo, encoding: 'utf8', timeout: 10000 })
  const out = r.stdout.split('\n').filter(Boolean)
  const ok = r.status === 0 && out.length > 0
  if (!ok) fail++
  console.log(`${ok ? 'PASS' : 'FAIL'} ${step} · ${out.length}줄 · ${line.slice(0, 90)}${r.stderr ? ` · ${r.stderr.trim()}` : ''}`)
  if (process.env.SHOW) console.log(out.slice(0, 14).map((l) => `     ${l.slice(0, 150)}`).join('\n'))
}
console.log(`기록 명령 ${count}줄 · 실패 ${fail}`)
process.exit(fail || !count ? 1 : 0)
