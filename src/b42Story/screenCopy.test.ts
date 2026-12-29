import { Children, isValidElement, type ReactNode } from 'react';
import { Tag } from './tag';
import { describe, expect, it } from 'vitest';
import manuscript from '../../content/mission-stories/main-m08/story-r3-content-v0.1.md?raw';
import integratedManuscript from '../../content/mission-stories/main-m08/story-r4-content-v0.1.md?raw';
import oldManuscript from '../../content/mission-stories/main-m08/story-s1-content-v0.1.md?raw';
import mapping from '../../content/mission-stories/main-m08/story-r2-mapping-v0.1.md?raw';
import { legacyAliases, mainScreens, screenOrder, sideScreens } from './navigation';
import { screenGroups, sideCopy } from './screenCopy';
import { mainCopy } from './mainCopy';
import { stepCopy, proposals, summaryTable, memoryPrerequisites } from './stepCopy';
import { introCopy } from './introCopy';
import { placement, screenSentences } from './placement';

describe('B4-2 approved screen copy', () => {
  const sectionPattern = /^## (\d+)\. (.+)\r?\n([\s\S]*?)(?=^## \d+\.|(?![\s\S]))/gm;
  const sections = [...[...manuscript.matchAll(sectionPattern)].filter(match => Number(match[1]) <= 8), ...integratedManuscript.matchAll(sectionPattern)];
  it('matches the approved manuscript and table of contents order', () => {
    expect(sections.map(match => match[1])).toEqual(mainScreens);
    expect(Object.keys(mainCopy)).toEqual(mainScreens);
    expect(Object.keys(sideCopy)).toEqual(sideScreens);
    expect(screenGroups.flatMap(group => group.ids)).toEqual(screenOrder);
    const aliases = [...mapping.matchAll(/^\| `(\d-\d)` \| `(\d+)` \|/gm)].map(m => [m[1], m[2]]);
    expect(aliases).toHaveLength(21);
    expect(legacyAliases).toEqual({ ...Object.fromEntries(aliases), '6-4': '12', '7-1': '13', '7-2': '13', '7-3': '13' });
  });

  it.each(mainScreens)('%s preserves all approved prose, commands and links', id => {
    const [, , title, body] = sections.find(match => match[1] === id)!;
    const screen = mainCopy[id];
    const field = (label: string) => body.match(new RegExp('^- ' + label + ': (.+)$', 'm'))![1].trimEnd();
    expect(screen.title).toBe(title.trimEnd());
    expect(screen.lead).toBe(field('핵심 문장') === '없음' ? undefined : field('핵심 문장'));
    expect(screen.continuation).toBe(field('이어받기'));
    expect(screen.actual).toBe(field('(?:실측(?:\\(P\\))?|시험 입력\\(합성\\))'));
    expect(screen.caution).toBe(body.split('**단계 원고**')[0].match(/^- 주의: (.+)$/m)?.[1]);
    expect(screen.next).toBe(field('다음 단계'));
    expect(screen.explain).toBe(field('설명해 보기'));
    for (const label of ['관측', '해석', '미확인', '조치'] as const) {
      expect(screen.detail[label]).toBe(body.match(new RegExp('^- \\*\\*' + label + '\\*\\* (.+)$', 'm'))![1].trimEnd());
    }
    expect(screen.commands).toEqual([...body.matchAll(/^  - `(.+)`\r?$/gm)].map(match => match[1]));
    expect(screen.refs).toEqual([...field('근거').matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g)].map(match => [match[1], match[2]]));
    expect(screen.notes).toBe(field('발표자 노트'));
  });

  it('matches all 28 integrated steps and two proposals verbatim', () => {
    let count = 0, proposalCount = 0;
    for (const [,id,,body] of sections) {
      const chunks = [...body.matchAll(/^### (단계 (\d+)|근본 해결 제안)\. (.+)\n([\s\S]*?)(?=^### |(?![\s\S]))/gm)];
      for (const [, , number, title, content] of chunks) {
        const copy = number ? stepCopy[id][Number(number)-1] : proposals[id];
        number ? count++ : proposalCount++;
        const field = (label: string) => content.match(new RegExp('^- '+label+': (.+)$','m'))?.[1];
        expect(copy.title).toBe(title);
        expect(copy.mark).toBe(field('표식'));
        expect(copy.description).toBe(field('설명'));
        expect(copy.key).toBe(field('핵심'));
        expect(copy.caution).toBe(field('단계 주의'));
        expect(copy.paragraphs).toEqual([...content.matchAll(/^- 문단(?: (.*?))?: (.+)$/gm)].map(m=>[m[1]??'',m[2]]));
        expect(copy.lists).toEqual([...content.matchAll(/^- 목록 (.+):\n((?:  - .+\n?)+)/gm)].map(m=>({title:m[1],items:[...m[2].matchAll(/^  - (.+)$/gm)].map(x=>x[1])})));
        const details=content.match(/^- 상세 증적:\n((?:  - .+\n?)+)/m)?.[1]??'';
        expect(copy.details).toEqual([...details.matchAll(/^  - (.+)$/gm)].map(m=>m[1]));
        const table=id==='11'&&number==='4'?null:content.match(/^표: (.+)\n\n((?:\|.*\|\n?)+)/m);
        expect(copy.table).toEqual(table?{title:table[1],rows:table[2].trim().split('\n').filter(row=>!/^\|\s*---/.test(row)).map(row=>row.slice(1,-1).split('|').map(cell=>cell.trim()))}:undefined);
      }
    }
    expect(count).toBe(28);
    expect(proposalCount).toBe(2);
    expect(Object.values(stepCopy).flat()).toHaveLength(28);
    expect(Object.keys(proposals)).toHaveLength(2);
    const table=sections.find(section=>section[1]==='13')![3].match(/^표: (.+)\n\n((?:\|.*\|\n?)+)/m)!;
    expect(summaryTable).toEqual({title:table[1],rows:table[2].trim().split('\n').filter(row=>!/^\|\s*---/.test(row)).map(row=>row.slice(1,-1).split('|').map(cell=>cell.trim()))});
    expect(introCopy.flow).toBe(manuscript.match(/^- 강의 흐름: (.+)$/m)![1]);
  });

  it.each(sideScreens)('%s preserves the prior SQ copy and sentence placement', id => {
    const screen = sideCopy[id];
    expect(oldManuscript).toContain(`#### ${id} · STEP B — ${screen.short}`);
    expect(screen.question.trim()).not.toBe('');
    expect(screen.message.trim()).not.toBe('');
    const { byId } = screenSentences(id);
    const slots = placement[id];
    expect([...slots.moved, ...(slots.caution ? [slots.caution] : [])].sort()).toEqual(Object.keys(byId).sort());
  });
});

function prose(node: ReactNode): string {
  return Children.toArray(node).map(child => {
    if (typeof child === 'string' || typeof child === 'number') return String(child);
    if (isValidElement<{ children?: ReactNode }>(child) && child.type !== Tag) return prose(child.props.children);
    return '';
  }).join('').trimEnd();
}

describe('B4-2 final content corrections', () => {
  it('preserves both memory prerequisites verbatim', () => {
    const section = manuscript.split('## 5. ')[1].split('## 6. ')[0];
    const chunks = [...section.matchAll(/^### 먼저 알기 \d+\. (.+)\n([\s\S]*?)(?=^### |(?![\s\S]))/gm)];
    expect(chunks).toHaveLength(2);
    expect(memoryPrerequisites).toEqual(chunks.map(([, title, body]) => {
      const sentences = [...body.matchAll(/^- 문장: (.+)$/gm)].map(match => match[1]);
      const table = body.match(/^표: (.+)\n\n((?:\|.*\|\n?)+)/m);
      return { title, sentences, ...(table ? { table: {
        title: table[1],
        rows: table[2].trim().split('\n').filter(row => !/^\|\s*---/.test(row)).map(row => row.slice(1,-1).split('|').map(cell => cell.trim())),
      } } : {}) };
    }));
  });

  it.each(sideScreens)('%s matches every final manuscript sentence', id => {
    const copy = sideCopy[id];
    const field = (label: string) => manuscript.match(new RegExp('^- '+id+' '+label+': (.+)$', 'm'))![1];
    expect(copy.question).toBe(field('제목'));
    expect(copy.message).toBe(field('핵심'));
    expect(prose(copy.intro)).toBe(field('도입'));
    expect(copy.supplement.map(prose)).toEqual([field('보충 1'), field('보충 2')]);
    expect(prose(copy.next)).toBe(field('다음'));
    expect(prose(copy.detail)).toBe(field('상세'));
  });

  it('uses plain speech in story source text', () => {
    const sources = import.meta.glob<string>('./**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true });
    for (const [path, content] of Object.entries(sources)) {
      if (path.endsWith('.test.ts')) continue;
      const lines = content.split('\n').filter(line => !/^\s*(?:\/\/|\*|\/\*)/.test(line));
      expect(lines.join('\n'), path).not.toMatch(/(?<!아)니다|까[요]/);
    }
  });
});
