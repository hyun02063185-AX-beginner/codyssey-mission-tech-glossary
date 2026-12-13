import { createContext, useContext, useLayoutEffect } from 'react';

export const SceneSourceContext = createContext<(source: string) => void>(() => {});

export function CurrentSource({ children }: { children: string }) {
  const setSource = useContext(SceneSourceContext);
  useLayoutEffect(() => {
    setSource(children);
  }, [children, setSource]);
  return null;
}

export function Evidence({ source, links }: { source: string; links: readonly (readonly [string, string])[] }) {
  return <>
    <h3>출처와 근거 전문</h3>
    <p>{source}</p>
    <ul>{links.map(([name, href]) =>
      <li key={name}><a href={href} target="_blank" rel="noreferrer">{name}</a></li>
    )}</ul>
  </>;
}
