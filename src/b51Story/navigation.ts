import figures from './figures/index.js';
import { b51StoryPath } from './paths';

export const sceneGroups = [
  { id: 'intro', title: '도입', ask: '왜 이런 저장소가 필요하고, 무엇으로 만들까', ids: ['I1', 'I3'] },
  { id: 'command', title: '명령', ask: '명령 한 줄은 어떻게 처리될까', ids: ['S01', 'S02'] },
  { id: 'find', title: '찾기', ask: '키를 어떻게 빠르게 찾을까', ids: ['S03', 'S04', 'S05', 'N1'] },
  { id: 'space', title: '공간', ask: '용량이 차면 무엇을 지울까', ids: ['N2', 'N3', 'S06', 'S07', 'S08'] },
  { id: 'time', title: '시간', ask: '유효 기간이 지난 값은 어떻게 없앨까', ids: ['S09', 'S10', 'S11'] },
  { id: 'wrap', title: '정리', ask: '모든 구조가 맞는지 어떻게 확인하고 설명할까', ids: ['S12', 'S13', 'S14'] },
  { id: 'side', title: '사이드 퀘스트', ask: '선택 학습', ids: ['SQ1', 'SQ2', 'SQ3', 'SQ4'] },
] as const;
export type ScreenId = typeof sceneGroups[number]['ids'][number];
export type SideId = Extract<ScreenId, `SQ${string}`>;
export type MainId = Exclude<ScreenId, SideId>;

export const screenOrder: readonly ScreenId[] = sceneGroups.flatMap(group => [...group.ids]);
export const isSide = (id: string): id is SideId => id.startsWith('SQ');
export const mainScreens = screenOrder.filter((id): id is MainId => !isSide(id));
export const sideScreens = screenOrder.filter(isSide);
export const groupOf = (id: ScreenId) => sceneGroups.find(group => (group.ids as readonly string[]).includes(id))!;

/** 본편 장면에서 여는 사이드 퀘스트의 절 */
export const sideLinks: Partial<Record<MainId, readonly (readonly [SideId, string])[]>> = {
  I3: [['SQ1', '1-2']], S03: [['SQ2', '2-1'], ['SQ2', '2-6']], S04: [['SQ2', '2-3']],
  S05: [['SQ2', '2-4'], ['SQ1', '1-4']], N1: [['SQ2', '2-5']], N2: [['SQ3', '3-2'], ['SQ3', '3-5']],
  N3: [['SQ3', '3-1']], S06: [['SQ3', '3-4']], S10: [['SQ4', '4-2'], ['SQ4', '4-4']],
  S11: [['SQ4', '4-7']], S14: [['SQ1', '1-5']],
};
/** 목차나 직접 주소로 열었을 때 돌아갈 본편 장면 */
export const defaultReturn: Record<SideId, MainId> = { SQ1: 'I3', SQ2: 'S03', SQ3: 'N2', SQ4: 'S10' };
export const linkedFrom = (side: SideId) => mainScreens.filter(id => sideLinks[id]?.some(([target]) => target === side));

export const stepCount = (figure: string) => figures[figure]?.steps.length ?? 1;

type Options = { step?: number; from?: MainId; part?: string };
/** step은 주소에서 1부터 센다. 첫 단계는 적지 않는다. */
export function screenSearch(id: ScreenId | null, { step = 0, from, part }: Options = {}) {
  if (id === null) return '';
  const params = new URLSearchParams({ screen: id });
  if (step > 0) params.set('step', String(step + 1));
  if (isSide(id) && from) params.set('from', from);
  if (isSide(id) && part) params.set('part', part);
  return '?' + params;
}
export const screenHref = (id: ScreenId | null, options?: Options) => b51StoryPath + screenSearch(id, options);

/** 모르는 화면은 강의 소개로, 없는 단계는 그 장면의 처음으로 보낸다. step이 없으면 undefined이다. */
export function resolveLocation(params: URLSearchParams) {
  const id = screenOrder.find(screen => screen === params.get('screen')) ?? null;
  if (id === null) return { id, step: undefined, from: undefined, part: undefined, search: '' };
  const raw = params.get('step');
  const number = raw !== null && /^\d{1,2}$/.test(raw) ? Number(raw) : 0;
  const step = number >= 1 && number <= stepCount(id) ? number - 1 : undefined;
  const from = isSide(id) ? mainScreens.find(screen => screen === params.get('from')) : undefined;
  const part = isSide(id) && new RegExp(`^${id.slice(2)}-\\d$`).test(params.get('part') ?? '') ? params.get('part')! : undefined;
  return { id, step, from, part, search: screenSearch(id, { step, from, part }) };
}

export function screenNavigation(id: ScreenId, from?: MainId) {
  if (isSide(id)) {
    const back = from ?? defaultReturn[id];
    return { side: true as const, back, previous: undefined, next: undefined,
      position: sideScreens.indexOf(id) + 1, total: sideScreens.length };
  }
  const index = mainScreens.indexOf(id);
  return { side: false as const, back: undefined, previous: mainScreens[index - 1], next: mainScreens[index + 1],
    position: index + 1, total: mainScreens.length };
}
