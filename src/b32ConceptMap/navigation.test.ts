import { describe, expect, it, vi } from 'vitest';
import { learning } from '../b32Story/learningV08';
import { storyPath } from '../b32Story/storyAddress';
import glossary from '../data/generated/glossary.json';
import { conceptHref, data, lensFor, mapQuery, navigation, origin, readMapReturn } from './navigation';
import { conceptPath, storyConceptHref } from './paths';

const { nodes, relations, contrasts, regions, views, scenes, sources, learningOrder } = data;
const extensions = nodes.flatMap(node => node.extensions ?? []);
const gitOrigin = 'unit=git-result&lens=git';
const sideOrigin = 'side=stage-3&lens=git&ret=git-ask';
const labOrigin = 'unit=git-result&lens=git&from-lab=05';
const termPath = '/terms/http-status-code';
const returnSearch = (value: string) => `?${new URLSearchParams({ 'b32-map': value })}`;
const storyParam = (query: string) => `story=${encodeURIComponent(query)}`;

describe('B3-2 concept map data', () => {
  it('keeps the approved node, relation, comparison, extension and region counts', () => {
    expect(nodes).toHaveLength(30);
    expect(nodes.every(node => node.importance === 'core')).toBe(true);
    expect(relations).toHaveLength(35);
    expect(contrasts).toHaveLength(10);
    expect(extensions).toHaveLength(4);
    expect(regions).toHaveLength(6);
  });

  it('uses unique IDs and references existing map nodes and glossary terms', () => {
    const ids = [...nodes, ...relations, ...contrasts, ...extensions, ...regions, ...views, ...scenes, ...sources, ...learningOrder]
      .map(item => item.id);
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
    const linkedTerms = [
      ...nodes.flatMap(node => [...node.termIds, ...(node.relatedTermIds ?? [])]),
      ...relations.flatMap(relation => relation.relatedTermIds ?? []),
      ...extensions.flatMap(card => card.termIds),
    ];
    for (const id of linkedTerms) expect(glossaryIds.has(id), id).toBe(true);
  });

  it('resolves scene references to the v0.8 Main units and both Side Quests', () => {
    const mapIds = new Set(scenes.map(scene => scene.id));
    for (const item of [...nodes, ...relations, ...contrasts]) {
      for (const id of item.storyScenes) expect(mapIds.has(id), `${item.id}: ${id}`).toBe(true);
    }
    for (const { id } of scenes) {
      const target = navigation.scene(id);
      expect(target && (learning.units.has(target) || learning.steps.has(target)), id).toBe(true);
      const step = target && learning.steps.get(target);
      if (step) {
        const quest = id.startsWith('stage-') ? 'stage' : 'rest';
        expect(id).toMatch(/^(stage|rest)-\d+$/);
        expect(step.quest).toBe(quest);
        expect(learning.quests.get(quest)?.steps.map(item => item.id)).toContain(target);
        expect(navigation.sceneLabel(target)).toBe(quest === 'stage' ? 'Side Quest A' : '사전 필수 학습');
      }
    }
    expect(navigation.sceneLabel('git-result')).toBe('Main');
  });

  it('has no direct relation between the Git and external AI regions', () => {
    const regionByNode = new Map(nodes.map(node => [node.id, node.region]));
    const direct = relations.filter(({ from, to }) => {
      const pair = [regionByNode.get(from), regionByNode.get(to)];
      return pair.includes('git') && pair.includes('ai');
    });
    expect(direct).toHaveLength(0);
  });

  it('keeps internal IDs and review terminology out of learner-facing copy', () => {
    const copy = [
      ...nodes.flatMap(node => [node.label, node.summary, node.description]),
      ...relations.flatMap(relation => [relation.label, relation.description]),
      ...contrasts.flatMap(card => [card.title, card.explanation, card.noLineReason]),
      ...extensions.flatMap(card => [card.title, card.body]),
    ].join('\n');
    expect(copy).not.toMatch(/\b[NRCE]\d{2}\b|시안|Phase/i);
  });
});

describe('B3-2 concept map navigation', () => {
  it.each([gitOrigin, sideOrigin, labOrigin, 'lens=git'])('accepts the canonical Story origin %s', query => {
    expect(origin(query)).toBe(query);
    expect(navigation.storyHref(query, storyParam(query))).toBe(`${storyPath}?${query}`);
  });

  it.each([
    'unit=diff-hunk&lens=ai', 'lens=git&unit=git-result', 'unit=git-result&lens=git&lens=git',
    'x'.repeat(301), 'https://evil.example', '//evil', '',
  ])('rejects noncanonical Story origin %s', query => {
    expect(origin(query)).toBeNull();
  });

  it('keeps the current lens when possible and falls back according to the target unit', () => {
    expect(lensFor('diff-hunk', 'ai')).toBe('git');
    expect(lensFor('capture', 'all')).toBe('python');
    expect(lensFor('intro', 'python')).toBe('all');
    expect(lensFor('git-result', 'git')).toBe('git');
    expect(lensFor('stage-3', 'git')).toBe('git');
    expect(lensFor('rest-3', 'python')).toBe('python');
    expect(navigation.storyHref('capture', storyParam(gitOrigin))).toBe(`${storyPath}?unit=capture&lens=python`);
    expect(navigation.storyHref(navigation.defaultScene, 'node=N13')).toBe(storyPath);
  });

  it('normalizes an old Story origin and the N27 scene links', () => {
    const alias = 'unit=params&lens=python&ret=context&from-lab=06';
    const canonical = alias.replace('params', 'request-json');
    expect(origin(alias)).toBe(canonical);
    const query = 'node=N27&' + storyParam(alias);
    const canonicalMap = 'node=N27&' + storyParam(canonical);
    expect(mapQuery(query)).toBe(canonicalMap);
    expect(navigation.storyHref(origin(alias)!, query)).toBe(storyPath + '?' + canonical);
    expect(readMapReturn(termPath, returnSearch(canonicalMap))?.origin).toBe(storyPath + '?' + canonical);
    expect(readMapReturn(termPath, returnSearch(query))).toEqual({
      canonical: conceptPath + '?' + canonicalMap, origin: storyPath + '?' + canonical,
    });
    const n27 = nodes.find(node => node.id === 'N27')!;
    const targets = navigation.sceneTargets!([...n27.storyScenes, 'request-json', 'params']);
    expect(targets.filter(id => id === 'request-json')).toHaveLength(1);
    expect(targets).not.toContain('params');
    expect(navigation.storyHref(navigation.scene('params')!, query)).toBe(storyPath + '?unit=request-json&lens=python');
    expect(navigation.sceneTitle!('request-json')).toBe(learning.units.get('request-json')?.title);
  });

  it('normalizes old Side origins and deduplicates scene links for N26', () => {
    const old = 'side=rest-3&lens=python&ret=rest-1&from-lab=06';
    const query = 'side=rest-sim&lens=python&ret=rest-mission&from-lab=06';
    const oldMap = 'node=N26&' + storyParam(old);
    const canonicalMap = 'node=N26&' + storyParam(query);
    expect(origin(old)).toBe(query);
    expect(mapQuery(oldMap)).toBe(canonicalMap);
    expect(readMapReturn(termPath, returnSearch(oldMap))?.origin).toBe(storyPath + '?' + query);
    expect(navigation.originNotice?.(old)).toBe(learning.sideAliasNotice);
    const n26 = nodes.find(node => node.id === 'N26')!;
    const targets = navigation.sceneTargets!(n26.storyScenes, n26.id);
    expect(targets.filter(id => id === 'rest-mission')).toHaveLength(1);
    expect(targets).toContain('rest-sim');
    expect(navigation.sceneTitle!('rest-mission')).toBe('B3-2의 AI API 요청');
    expect(navigation.storyHref('rest-3', oldMap)).toBe(storyPath + '?side=rest-sim&lens=python');
  });

  it.each(['N22', 'N23'])('links %s to the HTTP introduction by node ID', id => {
    const node = nodes.find(node => node.id === id)!;
    const targets = navigation.sceneTargets!(node.storyScenes, node.id);
    expect(targets).toContain('rest-http');
    expect(targets).not.toContain('rest-resource');
    expect(navigation.scene('rest-2')).toBe('rest-resource');
    expect(navigation.sceneLabel('rest-http')).toBe('사전 필수 학습');
    expect(navigation.sceneTitle!('rest-http')).toBe('HTTP란 무엇인가?');
  });

  it('drops invalid selections and retains cards only on their own nodes', () => {
    const from = storyParam(gitOrigin);
    expect(mapQuery(`node=invalid&${from}&detail=C04`)).toBe(from);
    expect(mapQuery(`rel=invalid&${from}&detail=E03`)).toBe(from);
    expect(mapQuery('node=N25&detail=invalid')).toBe('node=N25');
    expect(mapQuery(`detail=C04&${from}&node=N25`)).toBe(`node=N25&${from}&detail=C04`);
    expect(mapQuery('node=N11&detail=C04')).toBe('node=N11&detail=C04');
    expect(mapQuery('node=N26&detail=C04')).toBe('node=N26');
    expect(mapQuery('node=N26&detail=E03')).toBe('node=N26&detail=E03');
    expect(mapQuery('node=N25&detail=E03')).toBe('node=N25');
    expect(mapQuery('rel=R29&detail=C04')).toBe('rel=R29');
  });

  it('round-trips Story addresses through storyConceptHref, mapQuery and conceptHref', () => {
    expect(storyConceptHref('')).toBe(conceptPath);
    expect(conceptHref('node=invalid')).toBe(conceptPath);
    for (const query of [gitOrigin, sideOrigin, labOrigin, 'lens=git']) {
      const address = storyConceptHref(query);
      const search = address.slice(conceptPath.length + 1);
      expect(search).toBe(storyParam(query));
      expect(mapQuery(search)).toBe(search);
      expect(conceptHref(search)).toBe(address);
    }
  });

  it('returns from a term to the same selection, open card and optional Story origin', () => {
    const value = `node=N25&${storyParam(sideOrigin)}&detail=C04`;
    expect(readMapReturn(termPath, returnSearch(value))).toEqual({
      canonical: `${conceptPath}?${value}`, origin: `${storyPath}?${sideOrigin}`,
    });
    expect(readMapReturn(termPath, returnSearch('rel=R29'))).toEqual({
      canonical: `${conceptPath}?rel=R29`, origin: null,
    });
    expect(readMapReturn(termPath, returnSearch(''))).toEqual({ canonical: conceptPath, origin: null });
  });

  it('rejects invalid term routes, duplicate keys, noncanonical values and excessive lengths', () => {
    const valid = returnSearch('node=N25');
    for (const path of ['/terms', '/terms/', '/terms/a/b', '/terms/HTTP', '/missions/main-M06', 'https://evil.example/terms/git']) {
      expect(readMapReturn(path, valid), path).toBeNull();
    }
    const atLimit = `${valid}&pad=${'a'.repeat(4096 - valid.length - '&pad='.length)}`;
    expect(readMapReturn(termPath, atLimit)?.canonical).toBe(`${conceptPath}?node=N25`);
    for (const search of [
      '', `${valid}&b32-map=`, returnSearch('detail=C04&node=N25'), returnSearch('node=invalid'),
      returnSearch('https://evil.example'), returnSearch('//evil'),
      returnSearch(storyParam('https://evil.example')), returnSearch('a'.repeat(2049)), atLimit + 'a',
    ]) {
      expect(readMapReturn(termPath, search)).toBeNull();
    }
  });

  it('registers the learning materials in Story, concepts, guide order in development', async () => {
    vi.stubEnv('MODE', 'development');
    try {
      vi.resetModules();
      const { learningForMission: learningInDevelopment } = await import('../missionLearning');
      const { materials } = learningInDevelopment('main-M06')!;
      expect(materials.map(item => item.kind)).toEqual(['story', 'concepts', 'guide']);
      expect(materials[1].href).toBe(conceptPath);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
