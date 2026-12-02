import source from '../../data/mission-story-maps/main-m07/concept-map.json';
import { scenes } from '../b41Pilot/copy';
import { b41StoryPath } from '../b41Pilot/paths';
import { readMapState, stateParams } from '../missionConceptMap/conceptMapAdapter';
import type { ConceptMapData } from '../missionConceptMap/conceptMapTypes';
import type { ConceptMapNavigation } from '../missionConceptMap/ConceptMapNavigation';

export const data = source as unknown as ConceptMapData;
export const conceptPath = `${b41StoryPath}/concepts`;

const returnKey = 'b41-map';
const originKey = 'scene';
const scenesById = new Map(scenes.map(scene => [String(scene.id), scene]));
const validScene = (value: string | null) => value && /^(1[0-3]|[1-9])$/.test(value) ? value : null;

function storyHref(id: string) {
  const scene = validScene(id);
  return scene ? `${b41StoryPath}?${originKey}=${scene}` : b41StoryPath;
}

export function mapQuery(query: string) {
  const input = new URLSearchParams(query.slice(0, 2049));
  const result = stateParams(readMapState(data, input).state);
  const origin = validScene(input.get(originKey));
  if (origin) result.set(originKey, origin);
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
  const origin = validScene(new URLSearchParams(value).get(originKey));
  return { canonical: conceptHref(value), origin: origin ? storyHref(origin) : null };
}

export const navigation: ConceptMapNavigation = {
  missionId: 'main-m07', title: data.title, originKey, defaultScene: 'intro', returnKey,
  origin: validScene, scene: validScene,
  // The shared detail panel prints `${sceneLabel} · ${scene title}`: return only the step marker.
  sceneLabel: id => {
    const scene = scenesById.get(id);
    if (!scene) return id === 'intro' ? '미션 소개' : '';
    return scene.step === null ? '전체 정리' : `STEP ${scene.step}`;
  },
  storyHref, conceptHref, mapQuery,
  searchPlaceholder: '포트, cron, 권한…', initialFit: true, missionLegend: true,
  legendNote: '작업 순서는 미션 스토리에서 다룹니다. 지도는 기술 사이의 의미 관계만 보여 줍니다.',
  frameRelated: true, labelFallback: true,
  help: '위와 왼쪽은 Agent를 안전하게 실행하기 위한 준비(외부 접속 경계·Agent 실행 환경·계정과 권한), 오른쪽은 monitor.sh의 관찰(점검·판정·기록), 오른쪽 아래는 점검을 사람 없이 이어 가는 도구(운영 자동화)입니다. 지도는 기술 사이의 의미 관계이며, 작업 순서는 미션 스토리에서 다룹니다.',
};
