// Writes reports/b42-story-v14-impl/content-placement.md when B42_PLACEMENT_REPORT=1 (evidence generator, not a gate).
import { renderToStaticMarkup } from 'react-dom/server';
import { it } from 'vitest';
import { screenOrder } from './navigation';
import { placement, screenSentences } from './placement';
import { screens } from './screenCopy';

const text = (node: unknown) => renderToStaticMarkup(<>{node as never}</>)
  .replace(/<span class="b42-tag">([^<]*)<\/span>/g, '〔$1〕').replace(/<\/?code>/g, '`').replace(/<\/?strong>/g, '**')
  .replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/\|/g, '\\|');

// Node built-ins are reached without type imports so this file type-checks under the browser tsconfig.
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};

it.runIf(env.B42_PLACEMENT_REPORT === '1')('writes the placement table', async () => {
  const fsModule = 'node:fs';
  const { writeFileSync } = await import(/* @vite-ignore */ fsModule) as { writeFileSync: (path: string, data: string) => void };
  const lines = ['# B4-2 v1.4 — 원문 ↔ 화면 배치 대응표 (CONTENT_GATE)', '',
    '- 원문: `src/b42Story/screenCopy.tsx`(화면 원고 r1.2) · 배치: `src/b42Story/placement.ts`(design-plan §2-3 r2) · 생성: `B42_PLACEMENT_REPORT=1 npx vitest run src/b42Story/placement-report.test.tsx`',
    '- 문장 ID: m = `message`(리드), iN = 도입 N번째 문장, sN = 보충 N번 항목(한 항목에 문장이 여럿이면 sNa · sNb). 증거 태그〔…〕는 앞 문장에 붙은 그대로.',
    '- 자리: **리드** · **주의** · **정리**(7-3 그림 안 자기 점검 질문) · **P** = 설명(P) 「화면에서 옮긴 문장 (원고 그대로)」. `next`는 24화면 모두 화면 「다음 단계」에 전문.',
    '- 보존 시험: `src/b42Story/placement.test.tsx` — 화면마다 모든 문장이 정확히 한 번, 글자·태그·코드 노드·순서 그대로(누락 0 · 중복 0 · 변경 0).', ''];
  let total = 0;
  const count = { 리드: 0, 주의: 0, 정리: 0, P: 0 };
  for (const id of screenOrder) {
    const copy = screens[id];
    const slot = placement[id];
    const { intro, supplement } = screenSentences(id);
    lines.push(`## ${id} · ${copy.short}`, '', '| ID | 자리 | 원문 |', '| --- | --- | --- |', `| m | 리드 | ${text(copy.message)} |`);
    count.리드++;
    for (const { id: key, sentence } of [...intro, ...supplement.flat()]) {
      const where = slot.lead.includes(key) ? '리드' : slot.caution === key ? '주의' : slot.recap.includes(key) ? '정리' : 'P';
      count[where]++;
      total++;
      lines.push(`| ${key} | ${where} | ${text(sentence)} |`);
    }
    lines.push(`| next | 다음 단계 | ${text(copy.next)} |`, '');
  }
  lines.splice(6, 0, `- 합계: message 24 + 도입·보충 ${total}문장 → 리드 ${count.리드}(message 24 + 6-2 i1) · 주의 ${count.주의} · 정리 ${count.정리} · P ${count.P}.`, '');
  writeFileSync('reports/b42-story-v14-impl/content-placement.md', lines.join('\n'));
});
