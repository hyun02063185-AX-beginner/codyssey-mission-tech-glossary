export const conceptPath = '/missions/main-M06/story/concepts';

export function storyConceptHref(storyQuery: string, mapQuery?: string) {
  if (mapQuery) {
    const params = new URLSearchParams(mapQuery);
    if (storyQuery) params.set('story', storyQuery);
    else params.delete('story');
    return params.size ? `${conceptPath}?${params}` : conceptPath;
  }
  return storyQuery ? `${conceptPath}?story=${encodeURIComponent(storyQuery)}` : conceptPath;
}
