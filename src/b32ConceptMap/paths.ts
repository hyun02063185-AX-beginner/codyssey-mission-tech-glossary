export const conceptPath = '/missions/main-M06/story/concepts';

export function storyConceptHref(storyQuery: string) {
  return storyQuery ? `${conceptPath}?story=${encodeURIComponent(storyQuery)}` : conceptPath;
}
