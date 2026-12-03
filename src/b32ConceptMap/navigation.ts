import { readMapState, stateParams } from '../missionConceptMap/conceptMapAdapter';
import type { ConceptMapData, MapState } from '../missionConceptMap/conceptMapTypes';
import type { ConceptMapNavigation } from '../missionConceptMap/ConceptMapNavigation';
import { storyHref as storyHrefV07, hubHref, readStoryV07 } from '../b32Story/routeV07';
import { storyPath } from '../b32Story/storyAddress';
import { learning, allowsMain } from '../b32Story/learningV07';
import { lensIds, type Lens } from '../b32Story/parseLearningV07';
import source from '../../data/mission-story-maps/main-m06/concept-map.json';
import { conceptPath } from './paths';

export const data = source as unknown as ConceptMapData;
const originKey = 'story', returnKey = 'b32-map', hub = 'hub';
const isLens = (value: string | null): value is Lens => lensIds.includes(value as Lens);
const questLabel = (quest: string) => quest === 'stage' ? 'Side Quest A' : quest === 'rest' ? 'Side Quest B' : 'Side Quest';

// Origin = the v0.7 address the learner came from, carried as one value (its query string).
// The story's own parser decides: only an address v0.7 already writes in canonical form is kept,
// so unit/side · lens · ret · from-lab survive the round trip and anything else is dropped.
export function origin(value: string | null) {
  if (!value || value.length > 300) return null;
  const location = readStoryV07('?' + value);
  return !location.notice && location.canonical === `${storyPath}?${value}` ? value : null;
}
const originLens = (map: string): Lens => {
  const value = origin(new URLSearchParams(map).get(originKey));
  const lens = value ? new URLSearchParams(value).get('lens') : null;
  return isLens(lens) ? lens : 'all';
};
// A node's scene link keeps the learner's lens when that lens contains the unit; otherwise 전체,
// otherwise the first lens that contains it (diff-hunk → Git, cli-entry·capture → Python).
export function lensFor(id: string, current: Lens): Lens {
  if (learning.steps.has(id)) return current;
  if (allowsMain(current, id)) return current;
  if (allowsMain('all', id)) return 'all';
  return lensIds.find(lens => allowsMain(lens, id)) ?? 'all';
}
const scene = (id: string) => learning.units.has(id) || learning.steps.has(id) ? id : null;

function storyHref(target: string, map: string) {
  if (target === hub) return hubHref(originLens(map));
  if (target.includes('=')) return `${storyPath}?${target}`; // the origin itself (learning-material menu)
  return storyHrefV07({ id: target, lens: lensFor(target, originLens(map)) });
}

function sceneLabel(id: string) {
  const step = learning.steps.get(id);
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
  if (value.length > 2048 || mapQuery(value) !== value) return null;
  const from = origin(new URLSearchParams(value).get(originKey));
  return { canonical: conceptHref(value), origin: from ? `${storyPath}?${from}` : null };
}

export const navigation: ConceptMapNavigation = {
  missionId: 'main-m06', title: data.title, originKey, defaultScene: hub, returnKey,
  origin, scene, sceneLabel, storyHref, conceptHref, mapQuery, selectionExtras,
  searchPlaceholder: 'diff, 종료 코드, HTTPS…', initialFit: true, missionLegend: true,
  legendNote: '실행 순서는 미션 스토리에서 다룹니다. 지도는 기술 사이의 의미 관계만 보여 줍니다. Git과 외부 AI 사이에는 선이 없습니다. 둘 사이는 늘 Python이 잇습니다.',
  frameRelated: true, labelFallback: true,
  help: '왼쪽부터 Git(변경 정보) → 운영체제(Git과 Python을 잇는 길) → Python(흐름을 제어하는 프로그램) → HTTP API(Python과 외부 AI를 잇는 길) → 외부 AI(초안을 만드는 쪽)입니다. 위의 사용자는 명령을 입력하고 마지막에 초안을 판단합니다. 헷갈리는 개념의 비교는 개념을 선택하면 상세 패널에 있습니다.',
};
