import { afterEach, expect, it, vi } from 'vitest';
import { storyIndexStorage } from './useStoryDock';

afterEach(() => vi.unstubAllGlobals());

it('keeps existing missions on local storage by default', () => {
  const localStorage = { getItem: vi.fn() };
  const sessionStorage = { getItem: vi.fn() };
  vi.stubGlobal('window', { localStorage, sessionStorage });
  expect(storyIndexStorage()).toBe(localStorage);
  expect(storyIndexStorage('local')).toBe(localStorage);
});

it('routes an explicit session preference to session storage', () => {
  const localStorage = { setItem: vi.fn() };
  const sessionStorage = { setItem: vi.fn() };
  vi.stubGlobal('window', { localStorage, sessionStorage });
  storyIndexStorage('session').setItem('b41-story-learning-index', 'open');
  expect(localStorage.setItem).not.toHaveBeenCalled();
  expect(sessionStorage.setItem).toHaveBeenCalledWith('b41-story-learning-index', 'open');
});
