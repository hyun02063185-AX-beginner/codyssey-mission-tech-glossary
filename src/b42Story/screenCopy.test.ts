import { describe, expect, it } from 'vitest';
import manuscript from '../../content/mission-stories/main-m08/story-r3-content-v0.1.md?raw';
import oldManuscript from '../../content/mission-stories/main-m08/story-s1-content-v0.1.md?raw';
import mapping from '../../content/mission-stories/main-m08/story-r2-mapping-v0.1.md?raw';
import { legacyAliases, mainScreens, screenOrder, sideScreens } from './navigation';
import { screenGroups, sideCopy } from './screenCopy';
import { mainCopy } from './mainCopy';
import { stepCopy, proposals, summaryTable } from './stepCopy';
import { introCopy } from './introCopy';
import { placement, screenSentences } from './placement';

describe('B4-2 approved screen copy', () => {
  const sections = [...manuscript.matchAll(/^## (\d+)\. (.+)\r?\n([\s\S]*?)(?=^## \d+\.|(?![\s\S]))/gm)];
  it('matches the approved manuscript and table of contents order', () => {
    expect(sections.map(match => match[1])).toEqual(mainScreens);
    expect(Object.keys(mainCopy)).toEqual(mainScreens);
    expect(Object.keys(sideCopy)).toEqual(sideScreens);
    expect(screenGroups.flatMap(group => group.ids)).toEqual(screenOrder);
    const aliases = [...mapping.matchAll(/^\| `(\d-\d)` \| `(\d+)` \|/gm)].map(m => [m[1], m[2]]);
    expect(aliases).toHaveLength(21);
    expect(legacyAliases).toEqual(Object.fromEntries(aliases));
  });

  it.each(mainScreens)('%s preserves all approved prose, commands and links', id => {
    const [, , title, body] = sections.find(match => match[1] === id)!;
    const screen = mainCopy[id];
    const field = (label: string) => body.match(new RegExp('^- ' + label + ': (.+)$', 'm'))![1].trimEnd();
    expect(screen.title).toBe(title.trimEnd());
    expect(screen.lead).toBe(field('핵심 문장') === '없음' ? undefined : field('핵심 문장'));
    expect(screen.continuation).toBe(field('이어받기'));
    expect(screen.actual).toBe(field('(?:실측(?:\\(P\\))?|시험 입력\\(합성\\))'));
    expect(screen.caution).toBe(body.match(/^- 주의: (.+)$/m)?.[1]);
    expect(screen.next).toBe(field('다음 단계'));
    expect(screen.explain).toBe(field('설명해 보기'));
    for (const label of ['관측', '해석', '미확인', '조치'] as const) {
      expect(screen.detail[label]).toBe(body.match(new RegExp('^- \\*\\*' + label + '\\*\\* (.+)$', 'm'))![1].trimEnd());
    }
    expect(screen.commands).toEqual([...body.matchAll(/^  - `(.+)`\r?$/gm)].map(match => match[1]));
    expect(screen.refs).toEqual([...field('근거').matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g)].map(match => [match[1], match[2]]));
    expect(screen.notes).toBe(field('발표자 노트'));
  });

  it('preserves all 27 steps and three proposals verbatim', () => {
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
        const table=content.match(/^표: (.+)\n\n((?:\|.*\|\n?)+)/m);
        expect(copy.table).toEqual(table?{title:table[1],rows:table[2].trim().split('\n').filter(row=>!/^\|\s*---/.test(row)).map(row=>row.slice(1,-1).split('|').map(cell=>cell.trim()))}:undefined);
      }
    }
    expect(count).toBe(27);
    expect(proposalCount).toBe(3);
    expect(Object.values(stepCopy).flat()).toHaveLength(27);
    expect(Object.keys(proposals)).toHaveLength(3);
    const table=sections.find(section=>section[1]==='12')![3].match(/^표: (.+)\n\n((?:\|.*\|\n?)+)/m)!;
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
