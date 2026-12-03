// Render the human-review screen copy (Markdown) from the C2 draft JSON and check it.
// Run: node reports/b41-concept-map-c2/render-copy.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const data = JSON.parse(readFileSync(new URL('content/mission-stories/main-m07/concept-map-c2-draft.json', root), 'utf8'));
const glossary = JSON.parse(readFileSync(new URL('src/data/generated/glossary.json', root), 'utf8'));
const terms = new Map(glossary.map(t => [t.id, t]));
const scenes = new Map(data.scenes.map(s => [s.id, s.title]));
const node = new Map(data.nodes.map(n => [n.id, n]));
const regionLabel = new Map(data.regions.map(r => [r.id, r.label]));
const work = { 'b41-configured': '직접 설정', 'b41-provided': '제공 Agent', 'b41-developed': '직접 개발', 'b41-existing-tool': '기존 도구', concept: '—' };

// ---- checks ---------------------------------------------------------------------------
const problems = [];
const allTermIds = new Set();
const checkTerms = (where, ids) => ids.forEach(id => { allTermIds.add(id); if (!terms.has(id)) problems.push(`${where}: 없는 용어 ${id}`); });
const checkScenes = (where, ids) => ids.forEach(id => { if (!scenes.has(id)) problems.push(`${where}: 없는 장면 ${id}`); });
const display = [];
for (const n of data.nodes) {
  checkTerms(n.id, [...n.termIds, ...(n.relatedTermIds ?? [])]); checkScenes(n.id, n.storyScenes);
  display.push([n.id, n.label], [n.id, n.summary], [n.id, n.description]);
  for (const e of n.extensions ?? []) { checkTerms(e.id, e.termIds); display.push([e.id, e.title], [e.id, e.body]); }
}
for (const r of data.relations) {
  checkTerms(r.id, r.relatedTermIds ?? []); checkScenes(r.id, r.storyScenes);
  if (!node.has(r.from) || !node.has(r.to)) problems.push(`${r.id}: 끝점 없음`);
  display.push([r.id, r.label], [r.id, r.description]);
}
for (const c of data.contrasts) { checkScenes(c.id, c.storyScenes); display.push([c.id, c.title], [c.id, c.explanation], [c.id, c.noLineReason]); }
for (const [id, text] of display) {
  if (/\b[NRCEQL]\d{2}\b/.test(text)) problems.push(`${id}: 화면 문장에 제작용 ID 노출 — ${text.match(/\b[NRCEQL]\d{2}\b/)[0]}`);
  if (/QA|게이트|GATE|시안|TODO/.test(text)) problems.push(`${id}: 화면 문장에 내부 용어`);
}
const longLabels = data.relations.filter(r => r.label.length > 22).map(r => `${r.id}(${r.label.length})`);

// ---- markdown --------------------------------------------------------------------------
const esc = s => String(s).replace(/\|/g, '\\|');
const termList = ids => ids.length ? ids.map(id => `\`${id}\``).join(' ') : '—';
const sceneList = ids => ids.map(id => `${id}`).join('·');
const ends = r => `${node.get(r.from).label} → ${node.get(r.to).label}`;
const md = [];
md.push(`# B4-1 개념지도 C2 화면 원고 v0.1`, '',
  `> **상태:** C2 초안 — GPT 검토 → Owner 검토 대기 (\`READY_FOR_B41_CONCEPT_MAP_VISUAL_DESIGN_REVIEW\`).`,
  `> **정본:** [concept-map-c2-draft.json](concept-map-c2-draft.json)(엔진 데이터 형식). 이 문서는 그 JSON에서 \`reports/b41-concept-map-c2/render-copy.mjs\`로 생성한 사람 검토용 원고다. 고칠 때는 JSON을 고치고 다시 생성한다.`,
  `> **설계·근거·결정 항목:** [concept-map-c2-visual-design-v0.1.md](concept-map-c2-visual-design-v0.1.md)`, '',
  `지도 제목: **${data.title}** · 보기 이름: **${data.views[0].label}**`, '', `지도 질문: ${data.question}`, '',
  `표기: 장면 번호는 공개 미션 스토리의 \`?scene=N\`. "작업 유형"은 미션 안의 구성 요소에만 붙이며 화면에서는 요약 문장 끝에 한 번 적는다. ID는 제작용이며 화면에 나오지 않는다.`, '');
md.push(`## 1. 영역`, '', '| 영역 | 설명(마우스를 올렸을 때) |', '| --- | --- |',
  ...data.regions.map(r => `| ${r.label} | ${esc(r.description)} |`), '');
md.push(`## 2. 개념 카드와 상세 설명`, '');
for (const region of data.regions) {
  md.push(`### ${region.label}`, '');
  for (const n of data.nodes.filter(x => x.region === region.id).sort((a, b) => a.order - b.order)) {
    md.push(`#### ${n.label} ${n.importance === 'core' ? '' : '· 보충'}`.trimEnd(), '',
      `- **요약:** ${n.summary}`, `- **자세한 설명:** ${n.description}`,
      `- **작업 유형:** ${work[n.implementationStatus] ?? n.implementationStatus} · **용어사전:** ${termList(n.termIds)} · 관련 ${termList(n.relatedTermIds ?? [])}`,
      `- **스토리 장면:** ${n.storyScenes.map(id => `${id} ${scenes.get(id)}`).join(' · ')}`);
    for (const e of n.extensions ?? []) md.push(`- **${e.id.startsWith('Q') ? '확인 질문' : '확장 카드'} · ${e.title.replace(/^확인 질문 · /, '')}:** ${e.body}${e.termIds.length ? ` (용어 ${termList(e.termIds)})` : ''}`);
    md.push('');
  }
}
md.push(`## 3. 관계선`, '', '이름표는 관계를 선택했을 때 선 위에 나오고, 설명은 관계 패널의 "연결 이유"에 나온다.', '',
  '| ID | 연결 | 유형 | 이름표 | 설명 | 장면 | 중요도 |', '| --- | --- | --- | --- | --- | --- | --- |',
  ...data.relations.map(r => `| ${r.id} | ${esc(ends(r))} | ${r.type} | ${esc(r.label)} | ${esc(r.description)} | ${sceneList(r.storyScenes)} | ${r.importance === 'core' ? '핵심' : '보충'} |`), '');
md.push(`## 4. 선 없는 비교 카드`, '', '| 제목 | 대상 | 설명 | 선을 긋지 않은 이유 | 장면 |', '| --- | --- | --- | --- | --- |',
  ...data.contrasts.map(c => `| ${esc(c.title)} | ${c.nodeIds.map(id => node.get(id).label).join(' · ')} | ${esc(c.explanation)} | ${esc(c.noLineReason)} | ${sceneList(c.storyScenes)} |`), '');
md.push(`## 5. 관계 유형 범례와 학습 순서`, '', ...Object.entries(data.relationTypes).map(([k, v]) => `- **${k}** · ${v}`), '',
  ...data.learningOrder.map(l => `- ${l.first} → ${l.then}`), '');
md.push(`## 6. 자동 검사 결과`, '',
  `- 개념 ${data.nodes.length}(핵심 ${data.nodes.filter(n => n.importance === 'core').length}·보충 ${data.nodes.filter(n => n.importance !== 'core').length}) · 관계 ${data.relations.length}(핵심 ${data.relations.filter(r => r.importance === 'core').length}·보충 ${data.relations.filter(r => r.importance !== 'core').length}; ${['역할', '포함', '연관'].map(t => `${t} ${data.relations.filter(r => r.type === t).length}`).join('·')}) · 비교 카드 ${data.contrasts.length} · 확장 카드 ${data.nodes.flatMap(n => n.extensions ?? []).filter(e => e.id.startsWith('E')).length} · 확인 질문 ${data.nodes.flatMap(n => n.extensions ?? []).filter(e => e.id.startsWith('Q')).length}`,
  `- 용어 ID ${allTermIds.size}개 — 용어사전(${glossary.length}개)에 모두 ${problems.some(p => p.includes('없는 용어')) ? '있지 않음' : '있음'}`,
  `- 화면 문장의 제작용 ID·내부 용어 노출: ${problems.some(p => p.includes('노출') || p.includes('내부 용어')) ? '있음' : '없음'}`,
  `- 22자를 넘는 관계 이름표: ${longLabels.length ? longLabels.join(', ') : '없음'}`,
  `- 문제: ${problems.length ? problems.join(' / ') : '없음'}`, '');
writeFileSync(new URL('content/mission-stories/main-m07/concept-map-c2-screen-copy-v0.1.md', root), md.join('\n'));
console.log(md.slice(-7).join('\n'));
if (problems.length) process.exitCode = 1;
