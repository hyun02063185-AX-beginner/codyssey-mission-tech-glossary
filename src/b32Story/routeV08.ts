import { parsePath } from 'react-router-dom';
import { readStoryState, storyPath } from './storyAddress';
import { lessonV05 } from './lessonV05';
import { resultIndex } from './labContent';
import { learning, allowsMain, lensPath } from './learningV08';
import { lensIds, type Lens } from './parseLearningV08';
import { labPath } from './reviewMode';

const recovery = '잘못된 주소를 복구했습니다. 관점과 학습 위치를 확인해 주세요.';
const maxQuery = 1024;
export type StoryContext = { lens: Lens; id: string; ret?: string; fromLab?: string };
export type LabContext = { lens: Lens; from?: string; ret?: string };
type StoryLocation = { kind: 'hub'; lens: Lens; canonical: string; notice: string }
  | ({ kind: 'slide'; canonical: string; notice: string } & StoryContext);

function queryString(entries: [string, string | undefined][]) {
  const params = new URLSearchParams();
  for (const [key, value] of entries) if (value) params.set(key, value);
  return params.size ? `?${params}` : '';
}
const get = (params: URLSearchParams, key: string) => params.getAll(key).length === 1 ? params.get(key)! : undefined;
const lensValue = (lens: Lens) => lens === 'all' ? undefined : lens;
const isLens = (value: string | undefined): value is Lens => lensIds.includes(value as Lens);
const targetExists = (id: string) => learning.units.has(id) || learning.steps.has(id);
const validTarget = (id: string, lens: Lens) => learning.steps.has(id) || allowsMain(lens, id);
export const normalizeUnit = (id: string) => learning.aliases.get(id) ?? id;
export const normalizeSide = (id: string) => learning.sideAliases.get(id) ?? id;
function aliasTarget(id: string, key: string) {
  return (key === 'side' ? undefined : learning.aliases.get(id)) ??
    (key === 'unit' ? undefined : learning.sideAliases.get(id));
}
function legacyTarget(id: string | undefined) {
  if (id) return targetExists(id) ? id : aliasTarget(id, 'ret') ?? learning.legacy.get(id)?.target;
}

// Keep duplicate fields and unrelated parameters subject to canonical validation.
function normalizeAliases(query: string, keys: readonly string[]) {
  const params = new URLSearchParams(query);
  let changed = false;
  for (const key of keys) {
    const value = get(params, key);
    const target = value && aliasTarget(value, key);
    if (target) {
      params.set(key, target);
      changed = true;
    }
  }
  return changed ? params.toString() : query;
}

export const normalizeStoryAliases = (query: string) => normalizeAliases(query, ['unit', 'side', 'ret']);

function sideAliasNotice(...values: (string | undefined)[]) {
  return values.some(value => value && learning.sideAliases.has(value)) ? learning.sideAliasNotice : '';
}

export function hubHref(lens: Lens = 'all') {
  return storyPath + queryString([['lens', lensValue(lens)]]);
}

export function storyHref({ lens, id, ret, fromLab }: StoryContext) {
  return storyPath + queryString([[learning.steps.has(id) ? 'side' : 'unit', id], ['lens', lensValue(lens)], ['ret', ret], ['from-lab', fromLab]]);
}

export function prerequisiteBoundary(current: StoryContext, direction: -1 | 1) {
  if (direction === -1) return current.ret ? storyHref({ id: current.ret, lens: current.lens }) : hubHref(current.lens);
  return storyHref({ id: current.ret ?? lensPath(current.lens).order[0], lens: current.lens });
}

export function followStory(id: string, current: StoryContext) {
  const fromSide = learning.steps.has(current.id);
  if (fromSide && learning.steps.get(current.id)?.prerequisite && learning.steps.get(id)?.quest === learning.steps.get(current.id)?.quest) {
    return storyHref({ ...current, id });
  }
  const toSide = learning.steps.has(id);
  const ret = toSide ? fromSide ? current.ret : current.id : fromSide ? current.id : undefined;
  return storyHref({ id, lens: current.lens, ret: ret === id ? undefined : ret });
}

export function labHrefV08(id?: string, context: LabContext = { lens: 'all' }, hash = '') {
  return labPath + (id ? `/${id}` : '') + queryString([
    ['lens', lensValue(context.lens)], ['from', id ? context.from : undefined], ['ret', id && context.from ? context.ret : undefined],
  ]) + hash;
}

export function storyLabHref(id: string, current: StoryContext) {
  return labHrefV08(id, { lens: current.lens, from: current.id, ret: learning.steps.has(current.id) ? current.ret : undefined });
}

export function labBackHref(id: string, context: LabContext) {
  return context.from ? storyHref({ id: context.from, lens: context.lens, ret: context.ret, fromLab: id }) : undefined;
}

function previousId(params: URLSearchParams) {
  const story = get(params, 'story');
  if (story && learning.legacy.has(story)) return story;
  const path = get(params, 'path'), step = get(params, 'step');
  if (step && learning.legacy.has(step) && (path === 'main' && /^M/.test(step) || path === 'side' && /^SQ/.test(step))) return step;
  const scene = get(params, 'scene'), screen = get(params, 'screen');
  if (!scene || params.has('screen') && !screen) return;
  const candidate = readStoryState(queryString([['scene', scene], ['screen', screen]]), lessonV05.screens);
  if (!candidate.notice) return lessonV05.screens[candidate.index].id;
}

export function readStoryV08(search: string): StoryLocation {
  if (search.length > maxQuery) return { kind: 'hub', lens: 'all', canonical: hubHref(), notice: recovery };
  const params = new URLSearchParams(search);
  const rawUnit = get(params, 'unit'), rawStep = get(params, 'side');
  const step = rawStep && normalizeSide(rawStep);
  const unit = rawUnit && normalizeUnit(rawUnit);
  const current = params.has('unit') && params.has('side') ? undefined
    : unit && learning.units.has(unit) ? unit : step && learning.steps.has(step) ? step : undefined;
  const previous = current ? undefined : previousId(params);
  const old = previous ? learning.legacy.get(previous) : undefined;
  const id = current ?? old?.target;
  const rawLens = get(params, 'lens');
  let lens: Lens = isLens(rawLens) ? rawLens : 'all';
  if (!id && !params.has('lens') && !old) {
    const oldAxis = get(params, 'axis');
    if (isLens(oldAxis) && oldAxis !== 'all') lens = oldAxis;
  }
  const alias = current && rawUnit && learning.aliases.has(rawUnit);
  let notice = alias ? learning.aliasNotice : old?.notice ?? '';
  if (!id) {
    const canonical = hubHref(lens);
    return { kind: 'hub', lens, canonical, notice: notice || (canonical !== storyPath + search ? recovery : '') };
  }
  if (!validTarget(id, lens)) {
    lens = lensIds.find(candidate => allowsMain(candidate, id))!;
    notice = [notice, `이 화면은 선택한 관점의 경로에 없어 ${learning.paths.get(lens)!.name} 관점으로 열었습니다.`].filter(Boolean).join(' ');
  }
  const rawRet = get(params, 'ret');
  const retValue = legacyTarget(rawRet);
  const ret = retValue && retValue !== id && validTarget(retValue, lens) ? retValue : undefined;
  notice = [notice, sideAliasNotice(current && rawStep, ret && rawRet)].filter(Boolean).join(' ');
  const lab = get(params, 'from-lab');
  const fromLab = lab && learning.labs.has(lab) ? lab : undefined;
  const canonical = storyHref({ id, lens, ret, fromLab });
  if (params.has('ret') && !ret || params.has('from-lab') && !fromLab) {
    notice = [notice, recovery].filter(Boolean).join(' ');
  }
  return { kind: 'slide', id, lens, ret, fromLab, canonical, notice: notice || (canonical !== storyPath + search ? recovery : '') };
}

export function readLabV08(id: string | undefined, search: string, hash = '') {
  const params = new URLSearchParams(search.length <= maxQuery ? search : '');
  const requested = get(params, 'lens');
  const lens = isLens(requested) ? requested : 'all';
  const rawFrom = get(params, 'from'), rawRet = get(params, 'ret');
  const origin = legacyTarget(rawFrom);
  const from = id && learning.labs.has(id) && origin && validTarget(origin, lens) ? origin : undefined;
  const sourceRet = legacyTarget(rawRet);
  const ret = from && sourceRet && from !== sourceRet && validTarget(sourceRet, lens) ? sourceRet : undefined;
  const context: LabContext = { lens, from, ret };
  const canonical = labHrefV08(id, context, hash);
  return { context, canonical, notice: sideAliasNotice(from && rawFrom, ret && rawRet) || (canonical !== labPath + (id ? `/${id}` : '') + search + hash ? recovery : '') };
}

export function termStoryHref(term: string, context: StoryContext) {
  return `/terms/${term}` + queryString([['b32-story', storyHref(context).slice(storyPath.length + 1)]]);
}

const allowedAnchors = new Set(['results', 'b', 'c']);
export function labTokenV08(id: string | undefined, context: LabContext, anchor = '', row?: number) {
  const suffix = labHrefV08(id, context).split('?')[1] ?? '';
  const kind = id ? `lab:${id}` : `index:${row ?? ''}`;
  return `v07|${kind}|${suffix}|${anchor}`;
}

export function labTokenFromHashV08(id: string, route: string) {
  const { pathname, search, hash } = parsePath(route);
  if (!learning.labs.has(id) || pathname?.toLowerCase() !== `${labPath}/${id}`.toLowerCase()) return;
  const anchor = hash?.slice(1) ?? '';
  return labTokenV08(id, readLabV08(id, search ?? '').context, allowedAnchors.has(anchor) ? anchor : '');
}

export function termReturnV08(search: string) {
  const params = new URLSearchParams(search);
  if (params.has('b32-story') === params.has('b32-lab')) return;
  if (params.has('b32-story')) {
    const value = get(params, 'b32-story');
    if (!value || value.length > maxQuery) return;
    const normalized = normalizeStoryAliases(value);
    const inner = new URLSearchParams(normalized);
    const state = readStoryV08('?' + normalized);
    if (state.kind !== 'slide') return;
    const previous = previousId(inner);
    const keys = inner.has('story') ? ['story'] : previous && previous.startsWith('S') && !previous.startsWith('SQ') ? ['scene', 'screen'] : ['path', 'step'];
    const allowed = [...keys, 'lens', 'ret', 'from-lab'];
    const isPrevious = previous && learning.legacy.get(previous)?.target === state.id &&
      [...inner.keys()].every(key => allowed.includes(key) && get(inner, key) !== undefined) &&
      (!inner.has('lens') || isLens(get(inner, 'lens'))) && (!inner.has('ret') || state.ret) &&
      (!inner.has('from-lab') || state.fromLab);
    if (isPrevious || !state.notice && state.canonical === storyPath + '?' + normalized) {
      const original = new URLSearchParams(value);
      const notice = sideAliasNotice(get(original, 'side'), get(original, 'ret'));
      return { kind: 'story', href: state.canonical, ...(notice && { notice }) } as const;
    }
    return;
  }
  const value = get(params, 'b32-lab');
  if (!value || value.length > maxQuery) return;
  const [version, position, query, anchor, extra] = value.split('|');
  if (version !== 'v07' || anchor === undefined || extra !== undefined) return;
  const lab = /^lab:(0[1-9])$/.exec(position);
  const index = /^index:(0|[1-9]\d*)?$/.exec(position);
  if ((!lab && !index) || (lab && !learning.labs.has(lab[1])) || (anchor && (!lab || !allowedAnchors.has(anchor)))) return;
  const row = index?.[1];
  if (row !== undefined && !resultIndex[Number(row)]) return;
  const id = lab?.[1];
  const hash = anchor ? '#' + anchor : row !== undefined ? `#결과-${row}` : '';
  const normalized = normalizeAliases(query, ['from', 'ret']);
  const state = readLabV08(id, normalized ? '?' + normalized : '', hash);
  const canonicalToken = [version, position, normalized, anchor].join('|');
  if (state.notice || labTokenV08(id, state.context, anchor, row === undefined ? undefined : Number(row)) !== canonicalToken) return;
  const original = new URLSearchParams(query);
  const notice = sideAliasNotice(get(original, 'from'), get(original, 'ret'));
  return { kind: 'lab', href: state.canonical, ...(notice && { notice }) } as const;
}
