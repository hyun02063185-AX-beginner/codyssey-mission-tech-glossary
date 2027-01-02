import { describe, expect, it } from 'vitest';
import draftStates from '../../content/mission-stories/main-m09/learning-draft/states.js?raw';
import figures, { drawFigure } from './figures/index.js';
import states from './figures/states.json';
import { SHA, SIX } from './figures/sq2.js';
import { figureText } from './StoryFigure';
import { field, leadOf, markdownHtml, relatedSection, screenSection, sideAreas, theoryParts, titleOf } from './manuscript';
import { defaultReturn, linkedFrom, mainScreens, resolveLocation, screenHref, screenNavigation, screenOrder, sideLinks, sideScreens, stepCount, isSide } from './navigation';

// 화면에는 명사형 제목과 평서체만 쓴다. 의문문은 이해 확인 문제에만 쓴다.
const question = /\?|[가-힣]까(?=[\s.,]|$)|[는은인]가(?=[\s.,]|$)|(?:보|하|두|놓|찾|넣)자(?=[\s.,]|$)/;

const resolve = (query: string) => resolveLocation(new URLSearchParams(query));

describe('B5-1 story navigation', () => {
  it('keeps the approved order of 18 main scenes and 4 side quests', () => {
    expect(mainScreens.join(' ')).toBe('I0 I1 S01 S02 S03 S04 S05 N1 N3 S06 S07 S08 S09 S10 S11 S12 S13 S14');
    expect(sideScreens).toEqual(['SQ1', 'SQ2', 'SQ3', 'SQ4']);
    for (const [index, id] of mainScreens.entries()) {
      expect(screenNavigation(id)).toMatchObject({ previous: mainScreens[index - 1], next: mainScreens[index + 1], position: index + 1, total: 18 });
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

  it('keeps addresses of the former 19 scenes working', () => {
    for (const [old, now] of [
      ['screen=I3', '?screen=I0'], ['screen=I3&step=1', '?screen=I0'], ['screen=N2', '?screen=SQ3&from=N3&part=3-1'], ['screen=N2&step=2', '?screen=SQ3&from=N3&part=3-1'],
      ['screen=SQ1&from=I3&part=1-2', '?screen=SQ1&from=I0&part=1-2'], ['screen=SQ3&from=N2&part=3-2', '?screen=SQ3&from=N3&part=3-4'],
      ['screen=SQ3&from=N2&part=3-5', '?screen=SQ3&from=N3&part=3-3'], ['screen=SQ1&step=3', '?screen=SQ1'], ['screen=SQ3&step=2', '?screen=SQ3'],
      ['screen=SQ2&step=2', '?screen=SQ2&step=2&part=2-2'], ['screen=SQ4&from=S10&step=3', '?screen=SQ4&step=3&from=S10&part=4-4'],
    ]) {
      expect(resolve(old).search, old).toBe(now);
      expect(resolve(now.slice(1)).search, now).toBe(now);
    }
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
    }
    for (const id of mainScreens) {
      expect(figures[id], id).toBeDefined();
      // S07과 S11의 설명은 이야기 원고에 모두 있어 보충 설명을 두지 않는다.
      expect(Boolean(field(screenSection(id), 'P')), id).toBe(!['S07', 'S11'].includes(id));
    }
    for (const id of sideScreens) {
      const blocks = sideAreas(id).flatMap(area => area.blocks);
      // 이론의 모든 절이 한 번 이상 그림과 이어지고, 순서가 같다.
      expect([...new Set(blocks.flatMap(block => block.parts))]).toEqual(theoryParts(id).parts.map(([number]) => number));
      expect(theoryParts(id).outro).toContain('이해 확인');
      for (const block of blocks) {
        expect(figures[block.figure], block.figure).toBeDefined();
        expect(block.title && block.lead, block.figure).toBeTruthy();
      }
    }
    // 어느 화면에서도 쓰지 않는 그림이 없다.
    const used = [...mainScreens, ...sideScreens.flatMap(id => sideAreas(id).flatMap(area => area.blocks.map(block => block.figure)))];
    expect(Object.keys(figures).sort()).toEqual([...used].sort());
    for (const links of Object.values(sideLinks)) for (const [id, part] of links) {
      expect(theoryParts(id).parts.map(([number]) => number)).toContain(part);
    }
  });

  it('leaves no draft marks, private links or raw markup in learner text', () => {
    for (const id of screenOrder) {
      const html = markdownHtml(screenSection(id).body) + markdownHtml(relatedSection(id).body) + JSON.stringify(isSide(id) ? sideAreas(id).flatMap(area => area.blocks.map(block => figures[block.figure])) : figures[id]);
      const text = html.replace(/<pre>[\s\S]*?<\/pre>|<code>.*?<\/code>/g, '').replace(/<[^>]*>/g, '');
      expect(text, id).not.toMatch(/시안|초안|파일럿|지시서|STORY_GATE|Owner|\(R\d+\)|\*\*|\]\(/);
      expect(html, id).not.toMatch(/href="(?!https:\/\/|#\/missions\/main-M09\/story\?)|visual-design|\/content\/mission-stories/);
    }
  });

  it('uses real hash values in side quest 2', async () => {
    const fnv = (text: string) => [...new TextEncoder().encode(text)].reduce((hash, byte) => BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n), 0xcbf29ce484222325n);
    for (const key of ['a', 'user:1', 'user:2']) expect(drawFigure('SQ2-1', 0)).toContain(fnv(key).toString(16));
    for (const key of ['user:1', 'user:2'] as const) {
      expect(drawFigure('SQ2-6', 0)).toContain(fnv(key).toString(16));
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
      expect(SHA[key]).toBe([...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join(''));
    }
    for (const [name, slot] of SIX) expect(Number(fnv('user:' + name) % 32n), String(name)).toBe(slot);
  });

  it('draws every state with values from the mission run', () => {
    const recorded: Record<string, unknown> = {};
    new Function('window', draftStates)(recorded);
    expect(states).toEqual({ commands: recorded.DRAFT_STATES, s14: recorded.DRAFT_S14, extra: recorded.DRAFT_EXTRA, r3: recorded.DRAFT_R3, r4: recorded.DRAFT_R4 });
    for (const [id, figure] of Object.entries(figures)) {
      expect(figure.alt ?? '', id).not.toMatch(question);
      for (const key of figure.keys ?? [undefined]) for (let step = 0; step < stepCount(id); step++) {
        expect(key && figure.keyStatus ? figure.keyStatus(key, step) : figureText(figure, 'status', step), `${id} ${step}`).not.toMatch(question);
      }
    }
    for (const [id, figure] of Object.entries(figures)) for (const key of figure.keys ?? [undefined]) for (let step = 0; step < stepCount(id); step++) {
      const svg = drawFigure(id, step, key);
      expect(svg, `${id} ${key} ${step}`).toContain('<text');
      expect(svg, `${id} ${key} ${step}`).not.toMatch(/undefined|NaN|\[object/);
      for (const [, text] of svg.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)) expect(text.replace(/<[^>]+>/g, ''), `${id} ${step}`).not.toMatch(question);
    }
    expect(figures.S14.steps).toHaveLength(states.s14.length);
  });
});
