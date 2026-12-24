import { b42StoryPath } from './paths';

export const mainScreens = [
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12',
] as const;
export const sideScreens = ['SQ-1', 'SQ-2', 'SQ-3'] as const;
export const screenOrder = [...mainScreens, ...sideScreens] as const;
export type ScreenId = typeof screenOrder[number];
export type MainScreenId = typeof mainScreens[number];
export type SideScreenId = typeof sideScreens[number];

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

export function screenHref(id: ScreenId | null) {
  return id === null ? b42StoryPath : b42StoryPath + '?screen=' + id;
}

export function screenNavigation(id: ScreenId) {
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
