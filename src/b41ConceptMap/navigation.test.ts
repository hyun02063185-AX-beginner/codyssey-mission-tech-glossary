import { describe, expect, it } from 'vitest';
import { scenes } from '../b41Pilot/copy';
import { b41StoryPath } from '../b41Pilot/paths';
import glossary from '../data/generated/glossary.json';
import { domainLabel } from '../missionConceptMap/conceptMapTypes';
import { learningForMission } from '../missionLearning';
import { conceptHref, conceptPath, data, mapQuery, navigation, readMapReturn } from './navigation';

const { nodes, relations, regions, contrasts } = data;
const extensions = nodes.flatMap(node => node.extensions ?? []);
const termPath = '/terms/ssh';
const returnSearch = (value: string) => `?${new URLSearchParams({ 'b41-map': value })}`;

describe('B4-1 concept map data', () => {
  it('keeps the approved concept, relation, region and card counts', () => {
    expect(nodes).toHaveLength(23);
    expect(nodes.filter(node => node.importance === 'core')).toHaveLength(20);
    expect(nodes.filter(node => node.importance === 'supplementary')).toHaveLength(3);
    expect(relations).toHaveLength(28);
    expect(regions).toHaveLength(5);
    expect(contrasts).toHaveLength(6);
    const questions = extensions.filter(card => card.title.startsWith('확인 질문 ·'));
    expect(questions).toHaveLength(7);
    expect(extensions.length - questions.length).toBe(7);
  });

  it('uses unique IDs and references real nodes and glossary terms', () => {
    const ids = [...nodes, ...relations, ...contrasts, ...extensions].map(item => item.id);
    expect(new Set(ids).size).toBe(ids.length);

    const nodeIds = new Set(nodes.map(node => node.id));
    for (const relation of relations) {
      expect(nodeIds.has(relation.from), relation.id).toBe(true);
      expect(nodeIds.has(relation.to), relation.id).toBe(true);
    }
    for (const card of contrasts) {
      for (const id of card.nodeIds) expect(nodeIds.has(id), `${card.id}: ${id}`).toBe(true);
    }

    const glossaryIds = new Set(glossary.map(term => term.id));
    for (const node of nodes) {
      for (const id of [...node.termIds, ...(node.relatedTermIds ?? [])]) {
        expect(glossaryIds.has(id), `${node.id}: ${id}`).toBe(true);
      }
    }
    for (const relation of relations) {
      for (const id of relation.relatedTermIds ?? []) expect(glossaryIds.has(id), `${relation.id}: ${id}`).toBe(true);
    }
    for (const card of extensions) {
      for (const id of card.termIds) expect(glossaryIds.has(id), `${card.id}: ${id}`).toBe(true);
    }
  });

  it('resolves all Story references to the implemented numeric scene IDs', () => {
    const storyIds = scenes.map(scene => String(scene.id));
    const mapIds = data.scenes.map(scene => scene.id);
    expect(storyIds).toEqual(Array.from({ length: 13 }, (_, i) => String(i + 1)));
    expect(mapIds).toEqual(storyIds);
    for (const item of [...nodes, ...relations, ...contrasts]) {
      for (const id of item.storyScenes) {
        expect(mapIds, item.id).toContain(id);
        expect(storyIds, item.id).toContain(id);
      }
    }
  });

  it('has the approved fixed layout for all nodes, routes and regions', () => {
    const layout = data.layout!;
    expect(Object.keys(layout.positions).sort()).toEqual(nodes.map(node => node.id).sort());
    expect(Object.keys(layout.routes).sort()).toEqual(relations.map(relation => relation.id).sort());
    expect(Object.keys(layout.regions).sort()).toEqual(regions.map(region => region.id).sort());
  });

  it('keeps editorial IDs and unconditional logging claims out of learner copy', () => {
    const copy = [data.title, data.question, navigation.help, navigation.legendNote,
      ...nodes.flatMap(node => [node.label, node.summary, node.description]),
      ...relations.flatMap(relation => [relation.label, relation.description]),
      ...regions.flatMap(region => [region.label, region.description]),
      ...data.views.flatMap(view => [view.label, view.description]),
      ...contrasts.flatMap(card => [card.title, card.explanation, card.noLineReason]),
      ...extensions.flatMap(card => [card.title, card.body]),
      ...data.scenes.map(scene => scene.title),
      ...data.sources.map(source => source.label),
      ...data.learningOrder.flatMap(item => [item.first, item.then]),
      ...Object.values(data.relationTypes ?? {}),
      ...(data.layout?.annotations ?? []).flatMap(note => [note.title, note.caption]),
    ].join('\n');
    expect(copy).not.toMatch(/\b[NR]\d{2}\b|\bC2\b|시안/);
    expect(copy).not.toMatch(/(?:매번|실행마다)\s*(?:반드시\s*)?(?:값\s*)?한\s*줄/);
  });
});

describe('B4-1 concept map navigation', () => {
  it('normalizes shared map state and keeps only valid scene IDs', () => {
    expect(mapQuery('?scene=13&node=N15&more=1&view=all&unknown=x')).toBe('more=1&node=N15&scene=13');
    expect(mapQuery('node=invalid&scene=1')).toBe('scene=1');
    expect(mapQuery('rel=R01&scene=14')).toBe('rel=R01');
    expect(mapQuery('rel=invalid&scene=01')).toBe('');
    expect(conceptPath).toBe('/missions/main-M07/story/concepts');
    expect(conceptHref('scene=7&rel=R04')).toBe(`${conceptPath}?rel=R04&scene=7`);
    expect(conceptHref('node=invalid')).toBe(conceptPath);
  });

  it('returns from a term to the canonical map state and optional Story scene', () => {
    expect(readMapReturn(termPath, returnSearch('more=1&node=N15&scene=8'))).toEqual({
      canonical: `${conceptPath}?more=1&node=N15&scene=8`, origin: `${b41StoryPath}?scene=8`,
    });
    expect(readMapReturn(termPath, returnSearch('rel=R01'))).toEqual({ canonical: `${conceptPath}?rel=R01`, origin: null });
    expect(readMapReturn(termPath, returnSearch(''))).toEqual({ canonical: conceptPath, origin: null });
  });

  it('rejects paths and return values outside the B1-1 validation rules', () => {
    const valid = returnSearch('node=N01');
    for (const path of ['/terms', '/terms/ssh/deeper', '/terms/SSH', '/missions/main-M07']) {
      expect(readMapReturn(path, valid)).toBeNull();
    }
    expect(readMapReturn(termPath, '?b11-map=node%3DN01')).toBeNull();
    expect(readMapReturn(termPath, `${valid}&b41-map=`)).toBeNull();
    expect(readMapReturn(termPath, returnSearch('scene=1&node=N01'))).toBeNull();
    expect(readMapReturn(termPath, returnSearch('node=invalid'))).toBeNull();
    expect(readMapReturn(termPath, returnSearch('scene=14'))).toBeNull();
    expect(readMapReturn(termPath, returnSearch('a'.repeat(2049)))).toBeNull();
    const limit = `${valid}&pad=${'a'.repeat(4096 - valid.length - '&pad='.length)}`;
    expect(readMapReturn(termPath, limit)?.canonical).toBe(`${conceptPath}?node=N01`);
    expect(readMapReturn(termPath, `${limit}a`)).toBeNull();
  });

  it('links to real Story scenes and uses the introduction without an origin', () => {
    for (const { id, step, title } of scenes) {
      const key = String(id);
      expect(navigation.scene(key)).toBe(key);
      expect(navigation.origin(key)).toBe(key);
      expect(navigation.storyHref(key, '')).toBe(`${b41StoryPath}?scene=${key}`);
      expect(navigation.sceneLabel(key)).toBe(step === null ? '전체 정리' : `STEP ${step}`);
      expect(navigation.sceneLabel(key)).not.toContain(title);
    }
    for (const invalid of [null, '', '0', '01', '14', '1.0', 'intro']) expect(navigation.origin(invalid)).toBeNull();
    expect(navigation.storyHref(navigation.defaultScene, 'node=N01')).toBe(b41StoryPath);
  });

  it('adds the map after the Story and preserves existing domain labels', () => {
    const { materials } = learningForMission('main-M07')!;
    expect(materials.map(item => item.kind)).toEqual(['story', 'concepts']);
    expect(materials[1].href).toBe(conceptPath);
    expect(domainLabel).toEqual({ general: '일반망', aws: 'B3-1 AWS', common: '공통', basics: '기초', web: '웹페이지', linux: 'Linux' });
  });
});
