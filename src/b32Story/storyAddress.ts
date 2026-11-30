import source from '../../content/mission-stories/main-m06/_tools/screens.json';

export const storyPath = '/missions/main-M06/story';
export const guideRoot = 'https://github.com/hyun02063185-AX-beginner/Codyssey_B3-2/tree/be21c4994a93bc943a6783ea380c50f61aa7c45b/docs/learning/';
export const { screens } = source;
export type ScreenAddress = { id: string; scene: string };

export function screenHref(index: number, available: readonly ScreenAddress[] = screens) {
  const screen = available[index] ?? available[0];
  return `${storyPath}?scene=${screen.scene}&screen=${screen.id.split('-')[1]}`;
}

export const storyRecoveryNotice = '잘못된 강의 주소를 복구했습니다. Scene과 화면을 확인해 주세요.';
export function readStoryState(search: string, available: readonly ScreenAddress[] = screens) {
  if (!search) return { overview: true, index: 0, canonical: storyPath, notice: '' };
  const params = new URLSearchParams(search.slice(0, 1025));
  const scene = params.get('scene') ?? '1', number = params.get('screen') ?? '1';
  const found = available.findIndex(screen => screen.id === `S${scene}-${number}`);
  const index = found < 0 ? Math.max(0, available.findIndex(screen => screen.scene === scene)) : found;
  const invalid = found < 0 || search.length > 1024 ||
    [...params.keys()].some(key => !['scene', 'screen'].includes(key) || params.getAll(key).length !== 1);
  return { overview: false, index, canonical: screenHref(index, available), notice: invalid ? storyRecoveryNotice : '' };
}
