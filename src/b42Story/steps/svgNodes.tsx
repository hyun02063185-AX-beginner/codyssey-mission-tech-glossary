import type { ReactNode, SVGProps } from 'react';

export type DrawingNode = {
  tag: keyof React.JSX.IntrinsicElements;
  props: Record<string, unknown>;
  content?: ReactNode;
  children: DrawingNode[];
};
export function node(tag: DrawingNode['tag'], attrs: Record<string, unknown> = {}, content?: ReactNode, parent?: DrawingNode): DrawingNode {
  const props = Object.fromEntries(Object.entries(attrs).map(([key, value]) => [
    key === 'class' ? 'className' : key.startsWith('data-') || key.startsWith('aria-') ? key : key.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()),
    key === 'class' ? String(value).split(' ').filter(Boolean).map(name => 'b42s-' + name).join(' ') : value,
  ]));
  const result = { tag, props, content, children: [] };
  parent?.children.push(result);
  return result;
}
export function Drawing({ root }: { root: DrawingNode }) {
  const Element = root.tag as 'g';
  return <Element {...root.props as SVGProps<SVGGElement>}>{root.content}{root.children.map((child, index) => <Drawing key={index} root={child}/>)}</Element>;
}
