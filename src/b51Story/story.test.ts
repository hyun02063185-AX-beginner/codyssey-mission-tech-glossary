import { describe, expect, it } from 'vitest';
import draftStates from '../../content/mission-stories/main-m09/learning-draft/states.js?raw';
import figures, { drawFigure } from './figures/index.js';
import states from './figures/states.json';
import { field, leadOf, markdownHtml, relatedSection, screenSection, theoryParts, titleOf } from './manuscript';
import { defaultReturn, linkedFrom, mainScreens, resolveLocation, screenHref, screenNavigation, screenOrder, sideLinks, sideScreens, stepCount } from './navigation';

const resolve = (query: string) => resolveLocation(new URLSearchParams(query));

describe('B5-1 story navigation', () => {
  it('keeps the approved order of 19 main scenes and 4 side quests', () => {
    expect(mainScreens.join(' ')).toBe('I1 I3 S01 S02 S03 S04 S05 N1 N2 N3 S06 S07 S08 S09 S10 S11 S12 S13 S14');
    expect(sideScreens).toEqual(['SQ1', 'SQ2', 'SQ3', 'SQ4']);
    for (const [index, id] of mainScreens.entries()) {
      expect(screenNavigation(id)).toMatchObject({ previous: mainScreens[index - 1], next: mainScreens[index + 1], position: index + 1, total: 19 });
    }
  });

  it('opens a deep link, its step and its return scene, and canonicalizes everything else', () => {
    for (const id of screenOrder) expect(resolve(screenHref(id).split('?')[1])).toMatchObject({ id, step: undefined });
    expect(resolve('screen=S05&step=3')).toMatchObject({ id: 'S05', step: 2, search: '?screen=S05&step=3' });
    expect(resolve('screen=S05&step=1')).toMatchObject({ step: 0, search: '?screen=S05' });
    for (const step of ['0', '99', '-1', '1.5', 'x']) expect(resolve('screen=S05&step=' + step)).toMatchObject({ step: undefined, search: '?screen=S05' });
    expect(resolve('screen=SQ2&from=S05&part=2-4')).toMatchObject({ from: 'S05', part: '2-4', search: '?screen=SQ2&from=S05&part=2-4' });
    expect(resolve('screen=SQ2&from=SQ1&part=1-4').search).toBe('?screen=SQ2');
    expect(resolve('screen=S05&from=S04&part=2-4&junk=1').search).toBe('?screen=S05');
    for (const unknown of ['', 'screen=', 'screen=I2', 'screen=__proto__', 'screen=constructor']) expect(resolve(unknown)).toMatchObject({ id: null, search: '' });
  });

  it('returns a side quest to the scene that opened it', () => {
    for (const id of sideScreens) {
      expect(screenNavigation(id).back).toBe(defaultReturn[id]);
      expect(linkedFrom(id)).toContain(defaultReturn[id]);
    }
    expect(screenNavigation('SQ1', 'S14').back).toBe('S14');
  });
});

describe('B5-1 story content', () => {
  it('finds every manuscript section, theory part and figure', () => {
    for (const id of screenOrder) {
      expect(titleOf(id), id).toBeTruthy();
      expect(leadOf(id), id).toBeTruthy();
      expect(relatedSection(id).body, id).toBeTruthy();
      expect(figures[id], id).toBeDefined();
    }
    for (const id of mainScreens) expect(field(screenSection(id), 'P'), id).toBeTruthy();
    for (const links of Object.values(sideLinks)) for (const [id, part] of links) {
      expect(theoryParts(id).parts.map(([number]) => number)).toContain(part);
    }
  });

  it('leaves no draft marks, private links or raw markup in learner text', () => {
    for (const id of screenOrder) {
      const html = markdownHtml(screenSection(id).body) + markdownHtml(relatedSection(id).body) + JSON.stringify(figures[id]);
      const text = html.replace(/<pre>[\s\S]*?<\/pre>|<code>.*?<\/code>/g, '').replace(/<[^>]*>/g, '');
      expect(text, id).not.toMatch(/시안|초안|파일럿|지시서|STORY_GATE|Owner|\(R\d+\)|\*\*|\]\(/);
      expect(html, id).not.toMatch(/href="(?!https:\/\/|#\/missions\/main-M09\/story\?)|visual-design|\/content\/mission-stories/);
    }
  });

  it('draws every state with values from the mission run', () => {
    const recorded: Record<string, unknown> = {};
    new Function('window', draftStates)(recorded);
    expect(states).toEqual({ commands: recorded.DRAFT_STATES, s14: recorded.DRAFT_S14, extra: recorded.DRAFT_EXTRA, r3: recorded.DRAFT_R3, r4: recorded.DRAFT_R4 });
    for (const [id, figure] of Object.entries(figures)) for (const key of figure.keys ?? [undefined]) for (let step = 0; step < stepCount(id); step++) {
      const svg = drawFigure(id, step, key);
      expect(svg, `${id} ${key} ${step}`).toContain('<text');
      expect(svg, `${id} ${key} ${step}`).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(figures.S14.steps).toHaveLength(states.s14.length);
  });
});
