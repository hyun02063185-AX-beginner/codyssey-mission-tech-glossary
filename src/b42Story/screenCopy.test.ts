import { describe, expect, it } from 'vitest';
import manuscript from '../../content/mission-stories/main-m08/story-r2-content-v0.1.md?raw';
import oldManuscript from '../../content/mission-stories/main-m08/story-s1-content-v0.1.md?raw';
import mapping from '../../content/mission-stories/main-m08/story-r2-mapping-v0.1.md?raw';
import { legacyAliases, mainScreens, screenOrder, sideScreens } from './navigation';
import { screenGroups, sideCopy } from './screenCopy';
import { mainCopy } from './mainCopy';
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
    expect(screen.lead).toBe(field('핵심 문장'));
    expect(screen.continuation).toBe(field('이어받기'));
    expect(screen.actual).toBe(field('(?:실측(?:\\(P\\))?|시험 입력\\(합성\\))'));
    expect(screen.caution).toBe(field('주의'));
    expect(screen.next).toBe(field('다음 단계'));
    expect(screen.explain).toBe(field('설명해 보기'));
    for (const label of ['관측', '해석', '미확인', '조치'] as const) {
      expect(screen.detail[label]).toBe(body.match(new RegExp('^- \\*\\*' + label + '\\*\\* (.+)$', 'm'))![1].trimEnd());
    }
    expect(screen.commands).toEqual([...body.matchAll(/^  - `(.+)`\r?$/gm)].map(match => match[1]));
    expect(screen.refs).toEqual([...field('근거').matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g)].map(match => [match[1], match[2]]));
    expect(screen.notes).toBe(field('발표자 노트'));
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
