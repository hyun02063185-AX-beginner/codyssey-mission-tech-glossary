import { b42StoryPath } from './paths';

export const mainScreens = [
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12',
] as const;
export const sideScreens = ['SQ-1', 'SQ-2', 'SQ-3'] as const;
/** 교착상태 심화. 본편 9~11에서 들어와 출발한 화면으로 돌아간다. */
export const deepScreens = ['DP-1', 'DP-2', 'DP-3'] as const;
export const screenOrder = [...mainScreens, ...sideScreens, ...deepScreens] as const;
export type ScreenId = typeof screenOrder[number];
export type MainScreenId = typeof mainScreens[number];
export type SideScreenId = typeof sideScreens[number];
export type DeepScreenId = typeof deepScreens[number];
export type ReturnScreenId = '9' | '10' | '11';

const defaultReturn: Readonly<Record<DeepScreenId, ReturnScreenId>> = { 'DP-1': '9', 'DP-2': '10', 'DP-3': '11' };
/** 본편 화면과 짝이 되는 심화 장면 */
export const deepScreenOf: Readonly<Partial<Record<ScreenId, DeepScreenId>>> = { '9': 'DP-1', '10': 'DP-2', '11': 'DP-3' };

export function isDeepScreen(id: ScreenId): id is DeepScreenId {
  return (deepScreens as readonly ScreenId[]).includes(id);
}
export function resolveFrom(value: string | null): ReturnScreenId | undefined {
  return value === '9' || value === '10' || value === '11' ? value : undefined;
}
export function returnScreen(id: DeepScreenId, from?: ReturnScreenId): ReturnScreenId {
  return from ?? defaultReturn[id];
}

export const legacyAliases: Readonly<Record<string, MainScreenId>> = {
  '1-1': '1', '1-2': '1', '2-1': '4', '2-2': '9',
  '3-1': '3', '3-2': '2', '3-3': '4',
  '4-1': '5', '4-2': '5', '4-3': '6', '4-4': '6',
  '5-1': '7', '5-2': '8', '5-3': '8',
  '6-1': '9', '6-2': '10', '6-3': '11', '6-4': '11',
  '7-1': '12', '7-2': '12', '7-3': '12',
};

export function resolveScreen(value: string | null): ScreenId | null {
  if (value !== null && Object.prototype.hasOwnProperty.call(legacyAliases, value)) return legacyAliases[value];
  return screenOrder.find(id => id === value) ?? null;
}

/** from은 심화 장면의 주소에만 붙는다. */
export function screenHref(id: ScreenId | null, from?: ReturnScreenId) {
  return id === null ? b42StoryPath : b42StoryPath + '?screen=' + id + (from && isDeepScreen(id) ? '&from=' + from : '');
}

export function screenNavigation(id: ScreenId, from?: ReturnScreenId) {
  if (isDeepScreen(id)) {
    const position = deepScreens.indexOf(id);
    return {
      previous: position ? deepScreens[position - 1] : returnScreen(id, from),
      next: deepScreens[position + 1] ?? null,
      nextLabel: id === 'DP-3' ? '본편으로 돌아가기' : '다음 화면',
      position: position + 1, total: deepScreens.length, side: true,
    };
  }
  const index = screenOrder.indexOf(id);
  const side = index >= mainScreens.length;
  return {
    previous: screenOrder[index - 1],
    next: id === '12' ? null : id === 'SQ-3' ? '12' as const : screenOrder[index + 1],
    nextLabel: id === '12' ? '강의 소개로' : id === 'SQ-3' ? '본편 마무리로 돌아가기' : '다음 화면',
    position: side ? index - mainScreens.length + 1 : index + 1,
    total: side ? sideScreens.length : mainScreens.length,
    side,
  };
}
