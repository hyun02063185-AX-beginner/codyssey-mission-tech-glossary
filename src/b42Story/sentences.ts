import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';
import { Tag } from './tag';

export type CopyPart = string | ReactElement;
export type Sentence = CopyPart[];

/** Flatten fragments only; code, tags, links and emphasis stay whole as nodes. */
export function flattenCopy(node: ReactNode): CopyPart[] {
  const parts: CopyPart[] = [];
  Children.forEach(node, child => {
    if (child === null || child === undefined || typeof child === 'boolean') return;
    if (typeof child === 'string' || typeof child === 'number') parts.push(String(child));
    else if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) parts.push(...flattenCopy(child.props.children));
    else if (isValidElement(child)) parts.push(child);
  });
  return parts;
}

const isTag = (part: CopyPart) => typeof part !== 'string' && part.type === Tag;
const isBlank = (part: CopyPart) => typeof part === 'string' && part.trim() === '';

/**
 * Split approved copy into sentences without changing a character.
 * Boundary = whitespace after . ? ! inside a text node. Evidence tags written after
 * a sentence's period (e.g. "…설명합니다. [공식]") stay with that sentence.
 */
export function splitCopy(node: ReactNode): Sentence[] {
  const sentences: Sentence[] = [[]];
  const boundary = /(?<=[.?!])\s+/g;
  for (const part of flattenCopy(node)) {
    if (typeof part !== 'string') {
      sentences[sentences.length - 1].push(part);
      continue;
    }
    let start = 0;
    for (const match of part.matchAll(boundary)) {
      const end = match.index;
      if (end > start) sentences[sentences.length - 1].push(part.slice(start, end));
      sentences.push([]);
      start = end + match[0].length;
    }
    if (start < part.length) sentences[sentences.length - 1].push(part.slice(start));
  }
  const merged: Sentence[] = [];
  for (const sentence of sentences) {
    if (!sentence.length) continue;
    const trailing = sentence.every(part => isTag(part) || isBlank(part));
    if (trailing && merged.length) merged[merged.length - 1].push(' ', ...sentence);
    else merged.push(sentence);
  }
  return merged;
}

/** Re-join sentences the way the original copy wrote them (one space between). */
export function joinSentences(sentences: readonly Sentence[]): CopyPart[] {
  return sentences.flatMap((sentence, index) => index ? [' ', ...sentence] : sentence);
}
