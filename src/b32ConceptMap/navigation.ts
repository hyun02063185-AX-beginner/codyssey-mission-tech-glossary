import { readMapState, stateParams } from '../missionConceptMap/conceptMapAdapter';
import type { ConceptMapData, MapState } from '../missionConceptMap/conceptMapTypes';
import type { ConceptMapNavigation } from '../missionConceptMap/ConceptMapNavigation';
import { storyHref as storyHrefV08, hubHref, readStoryV08, normalizeStoryAliases, normalizeUnit, normalizeSide } from '../b32Story/routeV08';
import { storyPath } from '../b32Story/storyAddress';
import { learning, allowsMain } from '../b32Story/learningV08';
import { lensIds, prerequisiteLabel, type Lens } from '../b32Story/parseLearningV08';
import source from '../../data/mission-story-maps/main-m06/concept-map.json';
import { conceptPath } from './paths';

export const data = source as unknown as ConceptMapData;
const originKey = 'story', returnKey = 'b32-map', hub = 'hub';
const isLens = (value: string | null): value is Lens => lensIds.includes(value as Lens);
const questLabel = (quest: string) => quest === 'stage' ? 'Side Quest A' : quest === 'rest' ? prerequisiteLabel : 'Side Quest';

// Use the canonical story query to preserve the learner’s lens and return context.
export function origin(value: string | null) {
  if (!value || value.length > 300) return null;
  const query = normalizeStoryAliases(value);
  const location = readStoryV08('?' + query);
  return !location.notice && location.canonical === storyPath + '?' + query ? query : null;
}
const originLens = (map: string): Lens => {
  const value = origin(new URLSearchParams(map).get(originKey));
  const lens = value ? new URLSearchParams(value).get('lens') : null;
  return isLens(lens) ? lens : 'all';
};
// A node's scene link keeps the learner's lens when that lens contains the unit; otherwise 전체,
// otherwise the first lens that contains it (diff-hunk → Git, cli-entry·capture → Python).
export function lensFor(id: string, current: Lens): Lens {
  id = normalizeSide(normalizeUnit(id));
  if (learning.steps.has(id)) return current;
  if (allowsMain(current, id)) return current;
  if (allowsMain('all', id)) return 'all';
  return lensIds.find(lens => allowsMain(lens, id)) ?? 'all';
}
function scene(id: string) {
  const target = normalizeSide(normalizeUnit(id));
  return learning.units.has(target) || learning.steps.has(target) ? target : null;
}
const sceneTargets = (ids: readonly string[], nodeId?: string) => {
  const targets = nodeId === 'N22' || nodeId === 'N23'
    ? ids.map(id => id === 'rest-2' ? 'rest-http' : id)
    : ids;
  return [...new Set(targets.map(scene).filter(id => id !== null))];
};
const sceneTitle = (id: string) => (learning.units.get(id) ?? learning.steps.get(id))?.title;

function storyHref(target: string, map: string) {
  if (target === hub) return hubHref(originLens(map));
  if (target.includes('=')) return `${storyPath}?${target}`; // the origin itself (learning-material menu)
  const id = scene(target);
  return id ? storyHrefV08({ id, lens: lensFor(id, originLens(map)) }) : hubHref(originLens(map));
}

function sceneLabel(id: string) {
  const step = learning.steps.get(normalizeSide(id));
  if (step) return questLabel(step.quest);
  return learning.units.has(id) ? 'Main' : '';
}

function selectionExtras(params: URLSearchParams, state: MapState) {
  const result = new URLSearchParams();
  const detail = params.get('detail');
  const selected = state.selection?.kind === 'node' ? state.selection.id : null;
  // Keep an open comparison card (C…) or extension (E…) only while its own node is selected.
  const card = data.contrasts.find(item => item.id === detail && selected !== null && item.nodeIds.includes(selected));
  const extension = data.nodes.find(item => item.id === selected)?.extensions?.find(item => item.id === detail);
  if (detail && (card || extension)) result.set('detail', detail);
  return result;
}

export function mapQuery(query: string) {
  const input = new URLSearchParams(query.slice(0, 2049));
  const state = readMapState(data, input).state;
  const result = stateParams(state);
  const from = origin(input.get(originKey));
  if (from) result.set(originKey, from);
  selectionExtras(input, state).forEach((value, key) => result.set(key, value));
  return result.toString();
}
export function conceptHref(query: string) {
  const canonical = mapQuery(query);
  return canonical ? `${conceptPath}?${canonical}` : conceptPath;
}

export function readMapReturn(path: string, search: string) {
  if (!/^\/terms\/[a-z0-9-]+$/.test(path) || search.length > 4096) return null;
  const values = new URLSearchParams(search).getAll(returnKey);
  if (values.length !== 1) return null;
  const [value] = values;
  if (value.length > 2048) return null;
  const params = new URLSearchParams(value);
  const origins = params.getAll(originKey);
  const from = origin(origins[0] ?? null);
  const normalized = origins.length === 1 && from && from !== origins[0]
    ? value.split('&').map(part => part === new URLSearchParams({ [originKey]: origins[0] }).toString()
      ? new URLSearchParams({ [originKey]: from }).toString() : part).join('&')
    : value;
  if (mapQuery(normalized) !== normalized) return null;
  return { canonical: conceptHref(normalized), origin: from ? storyPath + '?' + from : null };
}

export const navigation: ConceptMapNavigation = {
  missionId: 'main-m06', title: data.title, originKey, defaultScene: hub, returnKey,
  origin, scene, sceneLabel, sceneTitle, sceneTargets, storyHref, conceptHref, mapQuery, selectionExtras,
  originNotice: value => {
    if (!value || !origin(value) || normalizeStoryAliases(value) === value) return '';
    const notice = readStoryV08('?' + value).notice;
    return notice.includes(learning.sideAliasNotice) ? learning.sideAliasNotice : '';
  },
  storyCopy: copy => copy.replaceAll('Side Quest B', prerequisiteLabel),
  storyState: query => ({ b32ConceptQuery: mapQuery(query) }),
  searchPlaceholder: 'diff, 종료 코드, HTTPS…', initialFit: true, missionLegend: true,
  legendNote: '실행 순서는 미션 스토리에서 다룹니다. 지도는 기술 사이의 의미 관계만 보여 줍니다. Git과 외부 AI 사이에는 선이 없습니다. 둘 사이는 늘 Python이 잇습니다.',
  frameRelated: true, labelFallback: true,
  help: '왼쪽부터 Git(변경 정보) → 운영체제(Git과 Python을 잇는 길) → Python(흐름을 제어하는 프로그램) → HTTP API(Python과 외부 AI를 잇는 길) → 외부 AI(초안을 만드는 쪽)입니다. 위의 사용자는 명령을 입력하고 마지막에 초안을 판단합니다. 헷갈리는 개념의 비교는 개념을 선택하면 상세 패널에 있습니다.',
};
