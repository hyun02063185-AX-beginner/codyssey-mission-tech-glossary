// 시안 SVG의 점 좌표를 값으로 되돌려 src/b42Story/evidenceData.ts의 실측 표본과 대조한다.
// 점의 수가 다르거나, 좌표가 0.05px 넘게 다르거나, 종료선 위치가 다르면 FAIL.
// 사용: node reports/b42-learning-r2/check-figures.mjs
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const text = readFileSync(`${root}src/b42Story/evidenceData.ts`, 'utf8')
const ev = (0, eval)(`(${text.slice(text.indexOf('= {') + 2, text.lastIndexOf(' as const'))})`)

// Heap 256과 한도 30의 부하는 이름이 아니라 내용으로 찾고, 후보가 하나가 아니면 멈춘다.
const series = []
const walk = (o, path) => {
  if (Array.isArray(o) && o.length > 1 && o.every((p) => Array.isArray(p) && p.length === 2)) series.push({ path, points: o })
  else if (o && typeof o === 'object') for (const k in o) walk(o[k], `${path}.${k}`)
}
walk(ev, 'evidence')
const only = (name, test) => {
  const hit = series.filter((s) => test(s.points))
  if (hit.length !== 1) throw new Error(`${name}: 후보 ${hit.length}개 ${hit.map((h) => h.path)}`)
  console.log(`INFO ${name} = ${hit[0].path}`)
  return hit[0].points
}
const heap = only('Heap 256', (p) => p[0][1] === 25 && p.at(-1)[1] === 275)
const load30 = only('Load 한도 30', (p) => p[0][1] === 5 && p.at(-1)[0] > 140 && Math.max(...p.map((q) => q[1])) === 30)
const oom = ev.sim1.find((r) => r.limit === 256)
const rss = oom.samples.map(([t, kib]) => [t, kib / 1024])
const seen = (p) => p.filter(([, v]) => v !== null)
const lockY = (y) => () => y

const spec = {
  'screen-5.html': {
    heap: { maxT: 35, maxY: 300, stop: oom.endS, sets: { pt: heap } },
    rss: { maxT: 35, maxY: 300, stop: oom.endS, sets: { pt: rss } },
  },
  'screen-8.html': {
    'same-run': { maxT: 25, maxY: 100, stop: ev.cpu.endS, sets: { pt: ev.cpu.load, 'series-os': seen(ev.cpu.workerCpu) } },
    'before-after': { maxT: 150, maxY: 100, stop: ev.cpu.endS, sets: { pt: ev.cpu.load, 'series-alt': load30 } },
  },
  'screen-12.html': {
    'summary-memory': { maxT: 90, maxY: 300, stop: oom.endS, sets: { pt: rss } },
    'summary-cpu': { maxT: 90, maxY: 100, stop: ev.cpu.endS, sets: { pt: ev.cpu.load, 'series-os': seen(ev.cpu.workerCpu) } },
    'summary-lock': { maxT: 90, maxY: 1, sets: { pt: ev.deadlock.logTimes.map((t) => [t, 0]), 'series-alt': ev.deadlock.workerCpu.map(([t]) => [t, 0]) }, y: { pt: lockY(43), 'series-alt': lockY(105) } },
  },
}
const attr = (tag, name) => Number(new RegExp(`\\b${name}="([^"]+)"`).exec(tag)?.[1])
let fail = 0
const report = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${msg}`) }
for (const [file, charts] of Object.entries(spec)) {
  const html = readFileSync(`${root}content/mission-stories/main-m08/visual-design/r2/${file}`, 'utf8')
  for (const [id, c] of Object.entries(charts)) {
    const svg = new RegExp(`<svg id="${id}"[\\s\\S]*?</svg>`).exec(html)[0]
    const [, , w, h] = /viewBox="([^"]+)"/.exec(svg)[1].split(' ').map(Number)
    const X = (t) => 78 + (t / c.maxT) * (w - 24 - 78)
    const Y = (v) => h - 34 - (v / c.maxY) * (h - 34 - 15)
    for (const [cls, points] of Object.entries(c.sets)) {
      const tags = svg.match(new RegExp(`<(?:circle|rect)[^>]*class="${cls}"[^>]*>`, 'g')) ?? []
      const drawn = tags.map((t) => t.startsWith('<circle') ? [attr(t, 'cx'), attr(t, 'cy')] : [attr(t, 'x') + attr(t, 'width') / 2, attr(t, 'y') + attr(t, 'height') / 2])
      const bad = points.filter(([t, v], i) => !drawn[i] || Math.abs(drawn[i][0] - X(t)) > 0.05 || Math.abs(drawn[i][1] - (c.y ? c.y[cls](v) : Y(v))) > 0.05)
      report(drawn.length === points.length && !bad.length, `${file} #${id} .${cls} · 그린 점 ${drawn.length} / 실측 ${points.length} · 어긋남 ${bad.length}`)
    }
    if (c.stop) {
      const line = /<line class="event-line"[^>]*>/.exec(svg)?.[0]
      report(!!line && Math.abs(attr(line, 'x1') - X(c.stop)) < 0.05, `${file} #${id} 종료선 ${c.stop}초`)
    }
  }
}
process.exit(fail ? 1 : 0)
