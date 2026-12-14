import type { ScreenId } from './navigation';
import { screens } from './screenCopy';
import { splitCopy, type Sentence } from './sentences';

/** i1… = intro sentences; s1… = supplement item (s2a · s2b when an item holds several sentences). */
export type SentenceId = `i${number}` | `s${number}` | `s${number}${'a' | 'b' | 'c'}`;

type Placement = {
  /** Sentences shown after `message` in the lead (6-2 only, design-plan §2-2). */
  lead: readonly SentenceId[];
  caution: SentenceId | null;
  /** Sentences shown inside the visual (7-3 self-check questions, UI §4 exception). */
  recap: readonly SentenceId[];
  /** Everything else moves to P 「화면에서 옮긴 문장」 in manuscript order. */
  moved: readonly SentenceId[];
};

const p = (caution: SentenceId | null, moved: readonly SentenceId[], extra: Partial<Placement> = {}): Placement =>
  ({ lead: [], caution, recap: [], moved, ...extra });

// Approved placement: design-plan.md §2-3 (r2, Owner approval of the r2 mockup (work order: VISUAL_DESIGN_GATE = PASS, base a3822d7)). Lead = `message` on every screen.
export const placement: Readonly<Record<ScreenId, Placement>> = {
  '1-1': p('s1', ['i1', 's2']),
  '1-2': p(null, ['i1', 'i2', 's1', 's2', 's3']),
  '2-1': p(null, ['i1', 'i2', 's1', 's2']),
  '2-2': p('s2', ['i1', 'i2', 's1a', 's1b']),
  '3-1': p('s2b', ['i1', 'i2', 's1', 's2a', 's3', 's4']),
  '3-2': p('s3b', ['i1', 'i2', 's1', 's2', 's3a']),
  '3-3': p('s4b', ['i1', 'i2', 's1a', 's1b', 's2', 's3a', 's3b', 's4a']),
  '4-1': p('s1b', ['i1', 'i2', 's1a', 's2a', 's2b', 's3']),
  '4-2': p('s1b', ['i1', 'i2', 's1a', 's2a', 's2b']),
  '4-3': p('s4b', ['i1', 'i2', 's1', 's2', 's3', 's4a']),
  '4-4': p('s4a', ['i1', 'i2', 's1', 's2a', 's2b', 's3', 's4b']),
  '5-1': p('s3a', ['i1', 's1', 's2', 's3b']),
  '5-2': p('s2b', ['i1', 'i2', 's1a', 's1b', 's2a', 's3']),
  '5-3': p('s3a', ['i1', 'i2', 's1a', 's1b', 's2a', 's2b', 's3b']),
  '6-1': p(null, ['i1', 'i2', 's1', 's2a', 's2b']),
  '6-2': p('s4', ['i2', 's1', 's2', 's3a', 's3b'], { lead: ['i1'] }),
  '6-3': p('s3a', ['i1', 'i2', 's1a', 's1b', 's2', 's3b']),
  '6-4': p('s3', ['i1', 'i2', 's1', 's2']),
  '7-1': p('s3', ['i1', 'i2', 's1', 's2']),
  '7-2': p('s2b', ['i1', 's1a', 's1b', 's2a', 's3']),
  '7-3': p(null, ['i1', 'i2'], { recap: ['s1a', 's1b', 's2a', 's2b'] }),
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

export function screenSentences(id: ScreenId): ScreenSentences {
  const copy = screens[id];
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
