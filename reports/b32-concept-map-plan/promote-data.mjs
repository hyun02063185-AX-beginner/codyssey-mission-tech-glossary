// Promote the Owner-approved Phase A draft (c6ccb47) to the runtime location.
// Only the design-only fields are dropped: relation `kind` and node `rationale`. Nothing else changes.
// Usage: node reports/b32-concept-map-plan/promote-data.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const draft = 'content/mission-stories/main-m06/concept-map-draft-v0.1.json';
const target = 'data/mission-story-maps/main-m06/concept-map.json';
const data = JSON.parse(readFileSync(draft, 'utf8'));
for (const node of data.nodes) delete node.rationale;
for (const relation of data.relations) delete relation.kind;
writeFileSync(target, JSON.stringify(data, null, 2) + '\n');
console.log(`${target}: nodes ${data.nodes.length} · relations ${data.relations.length} · contrasts ${data.contrasts.length}`);
