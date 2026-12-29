import { methodIds } from './preventionState';
import { b42StoryPath } from './paths';

export const mainScreens = [
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13',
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
  '6-1': '9', '6-2': '10', '6-3': '11', '6-4': '12',
  '7-1': '13', '7-2': '13', '7-3': '13',
};

export function screenHref(id: ScreenId | null) {
  return id === null ? b42StoryPath : b42StoryPath + '?screen=' + id + (id === '12' ? '&v=2&view=actual' : id === '10' ? '&view=app' : '');
}

/** 기존 직접 주소를 현재 장면과 보기로 옮긴다. 기존 12는 공개 동료평가 문서의 종합 화면이다. */
export function resolveLocation(params: URLSearchParams) {
  const next = new URLSearchParams(params);
  let value = next.get('screen');
  next.delete('from');
  if (value === 'DP-1') {
    const raw = Number(next.get('step') ?? 1);
    if (Math.round(raw) >= 3 && Number.isFinite(raw)) {
      value = '10';
      next.set('view', 'process');
      next.delete('step');
    } else {
      value = '9';
      next.delete('view');
    }
  } else if (value === 'DP-2') {
    value = '10';
    next.set('view', 'dining');
  } else if (value === 'DP-3') {
    value = '12';
    next.set('view', 'prevention');
    if (!next.has('method')) next.set('method', 'none');
  } else if (value === '11' && next.get('step') === '5') {
    // 옛 진단 장면의 다섯 번째 단계는 새 조치 결과의 두 번째 단계로 이동했다.
    value = '12';
    next.set('view', 'actual');
    next.set('step', '2');
  } else if (value === '12' && next.get('v') !== '2') {
    value = '13';
  } else if (value !== null && Object.hasOwn(legacyAliases, value)) {
    value = legacyAliases[value];
  }
  const id = screenOrder.find(screen => screen === value) ?? null;
  if (id === null) {
    if (value !== null) next.delete('screen');
  } else next.set('screen', id);
  if (id === '12') next.set('v', '2');
  else next.delete('v');
  if (id === '10') {
    if (!['app', 'dining', 'process'].includes(next.get('view') ?? '')) next.set('view', 'app');
    if (next.get('view') === 'process') next.delete('step');
  } else if (id === '12') {
    if (!['actual', 'prevention'].includes(next.get('view') ?? '')) next.set('view', 'actual');
  } else next.delete('view');
  if (id === '12' && next.get('view') === 'prevention') {
    const method = next.get('method');
    next.set('method', methodIds.find(candidate => candidate === method) ?? (method === null ? 'order' : 'none'));
  } else next.delete('method');
  if (id === '13' || id === null) next.delete('step');
  if (id === '12') {
    // 공개된 옛 12와 새 12를 구분하는 버전 표식을 장면 번호 바로 뒤에 둔다.
    const canonical = new URLSearchParams({ screen: id, v: '2' });
    next.forEach((value, key) => {
      if (key !== 'screen' && key !== 'v') canonical.append(key, value);
    });
    return { id, params: canonical };
  }
  return { id, params: next };
}

export function screenNavigation(id: ScreenId) {
  const index = screenOrder.indexOf(id);
  const side = index >= mainScreens.length;
  return {
    previous: screenOrder[index - 1],
    next: id === '13' ? null : id === 'SQ-3' ? '13' as const : screenOrder[index + 1],
    nextLabel: id === '13' ? '강의 소개로' : id === 'SQ-3' ? '본편 마무리로 돌아가기' : '다음 화면',
    position: side ? index - mainScreens.length + 1 : index + 1,
    total: side ? sideScreens.length : mainScreens.length,
    side,
  };
}
