import type { SideScreenId } from './navigation';
import { sideCopy } from './screenCopy';
import { splitCopy, type Sentence } from './sentences';

/** i1… = intro sentences; s1… = supplement item (s2a · s2b when an item holds several sentences). */
export type SentenceId = `i${number}` | `s${number}` | `s${number}${'a' | 'b' | 'c'}`;

type Placement = {
  caution: SentenceId | null;
  /** Everything else moves to P 「화면에서 옮긴 문장」 in manuscript order. */
  moved: readonly SentenceId[];
};

const p = (caution: SentenceId | null, moved: readonly SentenceId[]): Placement =>
  ({ caution, moved });

// Keep the previously approved Side Quest sentence placement.
export const placement: Readonly<Record<SideScreenId, Placement>> = {
  'SQ-1': p('s2b', ['i1', 'i2', 's1a', 's1b', 's2a']),
  'SQ-2': p('s2a', ['i1', 'i2', 's1a', 's1b', 's2b']),
  'SQ-3': p(null, ['i1', 'i2', 's1', 's2']),
};

export type ScreenSentences = {
  intro: readonly { id: SentenceId; sentence: Sentence }[];
  supplement: readonly (readonly { id: SentenceId; sentence: Sentence }[])[];
  byId: Readonly<Record<string, Sentence>>;
};

const letters = ['a', 'b', 'c'] as const;

export function screenSentences(id: SideScreenId): ScreenSentences {
  const copy = sideCopy[id];
  const intro = splitCopy(copy.intro).map((sentence, index) => ({ id: `i${index + 1}` as SentenceId, sentence }));
  const supplement = copy.supplement.map((item, itemIndex) => {
    const parts = splitCopy(item);
    return parts.map((sentence, index) => ({
      id: (parts.length > 1 ? `s${itemIndex + 1}${letters[index]}` : `s${itemIndex + 1}`) as SentenceId,
      sentence,
    }));
  });
  const byId = Object.fromEntries([...intro, ...supplement.flat()].map(({ id: key, sentence }) => [key, sentence]));
  return { intro, supplement, byId };
}
