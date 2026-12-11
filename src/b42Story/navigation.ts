import { b42StoryPath } from './paths';

export const mainScreens = [
  '1-1', '1-2', '2-1', '2-2', '3-1', '3-2', '3-3',
  '4-1', '4-2', '4-3', '4-4', '5-1', '5-2', '5-3',
  '6-1', '6-2', '6-3', '6-4', '7-1', '7-2', '7-3',
] as const;
export const sideScreens = ['SQ-1', 'SQ-2', 'SQ-3'] as const;
export const screenOrder = [...mainScreens, ...sideScreens] as const;
export type ScreenId = typeof screenOrder[number];

export function resolveScreen(value: string | null): ScreenId | null {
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
    next: id === '7-3' ? null : id === 'SQ-3' ? '7-3' as const : screenOrder[index + 1],
    nextLabel: id === '7-3' ? '강의 소개로' : id === 'SQ-3' ? '본편 마무리로 돌아가기' : '다음 화면',
    position: side ? index - mainScreens.length + 1 : index + 1,
    total: side ? sideScreens.length : mainScreens.length,
    side,
  };
}
