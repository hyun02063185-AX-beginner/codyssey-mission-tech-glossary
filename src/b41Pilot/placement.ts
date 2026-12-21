import type { PilotSceneId } from './copy';
import { screenCopy, type CopyPart, type RichCopy } from './screenCopy';

type SentenceId = `d${number}` | `s${number}`;
type Placement = {
  lead: readonly SentenceId[];
  caution: SentenceId | null;
  recap: SentenceId | null;
  moved: readonly SentenceId[];
};

// Sentence IDs follow the current screen copy, with placement based on the approved v1.4 layout.
export const placement: Readonly<Record<PilotSceneId, Placement>> = {
  1: { lead: ['d1'], caution: null, recap: null,
    moved: ['d2', 'd3', 'd4'] },
  2: { lead: ['d1'], caution: 'd4', recap: null,
    moved: ['d2', 'd3', 'd5', 'd6'] },
  3: { lead: ['d2', 'd3'], caution: 's5', recap: null,
    moved: ['d1', 'd4', 'd5', 'd6', 'd7', 's1', 's2', 's3', 's4', 's6', 's7'] },
  4: { lead: ['d1'], caution: 's5', recap: null,
    moved: ['d2', 'd3', 'd4', 's1', 's2', 's3', 's4', 's6', 's7'] },
  5: { lead: ['d2'], caution: null, recap: null,
    moved: ['d1', 'd3', 'd4', 's1', 's2', 's3', 's4', 's5', 's6', 's7'] },
  6: { lead: ['d1', 'd2'], caution: 's10', recap: null,
    moved: ['d3', 'd4', 'd5', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's11'] },
  7: { lead: ['d1'], caution: 'd6', recap: null,
    moved: ['d2', 'd3', 'd4', 'd5', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'] },
  8: { lead: ['d2'], caution: 's1', recap: null,
    moved: ['d1', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'] },
  9: { lead: ['d3', 'd5'], caution: null, recap: null,
    moved: ['d1', 'd2', 'd4', 'd6', 'd7', 'd8', 'd9'] },
  10: { lead: ['d2'], caution: 'd4', recap: null,
    moved: ['d1', 'd3', 'd5', 'd6', 'd7', 's1', 's2', 's3', 's4', 's5', 's6'] },
  11: { lead: ['d2', 'd4'], caution: null, recap: null,
    moved: ['d1', 'd3', 'd5', 's1', 's2'] },
  12: { lead: ['d1'], caution: 'd5', recap: null,
    moved: ['d2', 'd3', 'd4', 's1', 's2', 's3', 's4', 's5', 's6', 's7'] },
  13: { lead: ['d1'], caution: null, recap: null, moved: [] },
};

export function splitSentences(copy: RichCopy): CopyPart[][] {
  const parts = typeof copy === 'string' ? [copy] : copy;
  const sentences: CopyPart[][] = [[]];
  const boundary = /(?<=[.?])\s+/g;
  for (const part of parts) {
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
  return sentences.filter(sentence => sentence.length > 0);
}

export function sceneSentences(id: PilotSceneId): Record<SentenceId, CopyPart[]> {
  const copy = screenCopy[id];
  const description = splitSentences(copy.description);
  const supplement = 'supplement' in copy ? splitSentences(copy.supplement) : [];
  return Object.fromEntries([
    ...description.map((sentence, index) => [`d${index + 1}`, sentence]),
    ...supplement.map((sentence, index) => [`s${index + 1}`, sentence]),
  ]);
}
