import { readStoryState, screenHref, storyPath } from './content';
import { labPath } from './reviewMode';
import { getLab, resultIndex } from './labContent';
import { lessonV05 } from './lessonV05';
import { axes, type Axis } from './parseQuestsV06';
import { hubTabs, questsV06, stepsById, type HubTab } from './questsV06';

export const recoveryNotice = '잘못된 주소를 복구했습니다. 경로와 화면을 확인해 주세요.';
const maxQuery = 1024;
export type StoryPosition = { id: string; path: 'main' | 'side' | 'full' };
export type StoryContext = StoryPosition & { ret?: string; fromLab?: string };
export type LabContext = { from?: string; ret?: string };
type HubLocation = { kind: 'hub'; tab: HubTab; axes: Axis[]; canonical: string; notice: string };
type SlideLocation = StoryContext & { kind: 'slide'; canonical: string; notice: string };
export type StoryLocation = HubLocation | SlideLocation;

function queryValue(params: URLSearchParams, key: string) {
  return params.getAll(key).length === 1 ? params.get(key)! : undefined;
}

export function storyPosition(id: string | undefined): StoryPosition | undefined {
  if (!id) return;
  const stage = stepsById.get(id);
  if (stage) return { id, path: stage.path };
  if (questsV06.originalById.has(id)) return { id, path: 'full' };
}

export function hubHref(tab: HubTab = 'main', selection: readonly Axis[] = []) {
  const ordered = axes.filter(axis => selection.includes(axis));
  const parts = [tab !== 'main' && `hub=${tab}`, ordered.length > 0 && `axis=${ordered.join(',')}`].filter(Boolean);
  return storyPath + (parts.length ? `?${parts.join('&')}` : '');
}

export function storyHref(position: StoryContext) {
  const { id, path, ret, fromLab } = position;
  const target = path === 'full'
    ? screenHref(lessonV05.screens.findIndex(screen => screen.id === id), lessonV05.screens)
    : `${storyPath}?path=${path}&step=${id}`;
  return target + (ret ? `&ret=${ret}` : '') + (fromLab ? `&from-lab=${fromLab}` : '');
}

export function followStory(target: StoryPosition, current?: StoryContext) {
  const origin = current && (current.path === target.path ? current.ret : current.id);
  return storyHref({ ...target, ret: origin !== target.id ? origin : undefined });
}

export function readStoryV06(search: string): StoryLocation {
  if (search.length > maxQuery) return { kind: 'hub', tab: 'main', axes: [], canonical: storyPath, notice: recoveryNotice };
  const params = new URLSearchParams(search);
  const hasAny = (keys: string[]) => keys.some(key => params.has(key));
  const duplicate = (keys: string[]) => keys.some(key => params.getAll(key).length > 1);
  const stepKeys = ['path', 'step'];
  const fullKeys = ['scene', 'screen'];
  const hasStep = hasAny(stepKeys), hasFull = hasAny(fullKeys);
  const stepRepeated = duplicate(stepKeys), fullRepeated = duplicate(fullKeys);
  const path = queryValue(params, 'path'), id = queryValue(params, 'step');
  const stage = storyPosition(id);
  const validStage = !stepRepeated && stage && stage.path === path && stage.path !== 'full' ? stage : undefined;
  const fullParams = new URLSearchParams();
  for (const key of fullKeys) {
    const value = queryValue(params, key);
    if (value !== undefined) fullParams.set(key, value);
  }
  const original = hasFull && !fullRepeated ? readStoryState(`?${fullParams}`, lessonV05.screens) : undefined;
  const fullPosition: StoryPosition | undefined = original && { path: 'full', id: lessonV05.screens[original.index].id };

  let position = validStage ?? (original && !original.notice ? fullPosition : undefined);
  if (!hasFull && !stepRepeated && !position && id) {
    if (path === 'main') position = { path, id: questsV06.main.steps[0].id };
    if (path === 'side') {
      const quest = questsV06.side.find(quest => id.startsWith(`${quest.id}-`));
      if (quest) position = { path, id: quest.steps[0].id };
    }
  }
  if (!hasStep && !fullRepeated && !position) position = fullPosition;
  if (position) {
    const requestedRet = queryValue(params, 'ret');
    const ret = requestedRet !== position.id && storyPosition(requestedRet) ? requestedRet : undefined;
    const requestedLab = queryValue(params, 'from-lab');
    const fromLab = getLab(requestedLab)?.id;
    const validKeys = position.path === 'full' ? fullKeys : stepKeys;
    const valid = (position === validStage || (position === fullPosition && !original?.notice))
      && [...params.keys()].every(key => validKeys.includes(key) || (key === 'ret' && ret) || (key === 'from-lab' && fromLab));
    const target = { ...position, ret, fromLab };
    return { kind: 'slide', ...target, canonical: storyHref(target), notice: valid ? '' : recoveryNotice };
  }

  const requestedTab = queryValue(params, 'hub');
  const tab = hubTabs.find(tab => tab === requestedTab) ?? 'main';
  const requestedAxes = queryValue(params, 'axis');
  const rawAxes = requestedAxes ? requestedAxes.split(',') : [];
  const selection = axes.filter(axis => rawAxes.includes(axis));
  const valid = (!params.has('hub') || hubTabs.some(tab => tab === requestedTab))
    && (!params.has('axis') || (!duplicate(['axis']) && rawAxes.length === selection.length))
    && [...params.keys()].every(key => key === 'hub' || key === 'axis');
  return { kind: 'hub', tab, axes: selection, canonical: hubHref(tab, selection), notice: valid ? '' : recoveryNotice };
}

export function labHrefV06(id?: string, context: LabContext = {}, hash = '') {
  const { from, ret } = context;
  return labPath + (id ? `/${id}` : '') + (from ? `?from=${from}${ret ? `&ret=${ret}` : ''}` : '') + hash;
}

export function readLabV06(search: string): LabContext {
  if (search.length > maxQuery) return {};
  const params = new URLSearchParams(search);
  const from = queryValue(params, 'from'), ret = queryValue(params, 'ret');
  if ([...params.keys()].some(key => key !== 'from' && key !== 'ret') || !storyPosition(from) ||
    (params.has('ret') && (!storyPosition(ret) || ret === from))) return {};
  return { from, ret };
}

export function labStoryV06(lab: string, context: LabContext) {
  const position = storyPosition(context.from);
  return position && storyHref({ ...position, ret: context.ret, fromLab: lab });
}

export function storyTermHref(term: string, current: StoryContext) {
  return `/terms/${term}?b32-story=${encodeURIComponent(storyHref(current).split('?')[1])}`;
}

export function labTermValue(id: string, context: LabContext) {
  return `${id}:${context.from ?? ''}${context.ret ? `:${context.ret}` : ''}`;
}

export function termReturnV06(search: string) {
  const params = new URLSearchParams(search);
  if (params.has('b32-lab') === params.has('b32-story')) return;
  if (params.has('b32-story')) {
    const value = queryValue(params, 'b32-story');
    if (!value) return;
    const state = readStoryV06(`?${value}`);
    if (state.kind === 'slide' && !state.notice && state.canonical.split('?')[1] === value) return { href: state.canonical, kind: 'story' } as const;
    return;
  }
  const value = queryValue(params, 'b32-lab');
  if (!value || value.length > maxQuery) return;
  const [id, from, ret, extra] = value.split(':');
  if (extra !== undefined) return;
  if (id === 'index' && ret === undefined && /^(0|[1-9]\d*)$/.test(from) && resultIndex[Number(from)]) {
    return { href: labHrefV06(undefined, {}, `#결과-${from}`), kind: 'lab' } as const;
  }
  if (!getLab(id) || from === undefined || (from && !storyPosition(from)) ||
    (ret !== undefined && (!from || !storyPosition(ret) || ret === from))) return;
  return { href: labHrefV06(id, { from, ret }), kind: 'lab' } as const;
}

export function relatedHref(id: string, current?: StoryContext) {
  if (id.startsWith('lab:')) return labHrefV06(id.slice(4), { from: current?.id, ret: current?.ret });
  const target = storyPosition(id) ?? storyPosition(questsV06.side.find(quest => quest.id === id)?.steps[0].id);
  return target ? followStory(target, current) : storyPath;
}
