import source from '../../content/mission-stories/main-m06/learning-v0.7.md?raw';
import { lessonV05 } from './lessonV05';
import { labs } from './labContent';
import { parseLearningV07, type Lens } from './parseLearningV07';

export const learning = parseLearningV07(source, { screens: lessonV05.screens, labIds: labs.map(lab => lab.id) });
export const goalTexts = lessonV05.intro.goals;
export const orientation = lessonV05.intro;

export function lensPath(lens: Lens) {
  return learning.paths.get(lens)!;
}

export function allowsMain(lens: Lens, id: string) {
  return lensPath(lens).order.includes(id);
}

export function labCauses(lens: Lens, id: string) {
  const path = lensPath(lens);
  return learning.labs.get(id)!.causes.filter(cause => allowsMain(lens, cause) ||
    path.side.includes(learning.steps.get(cause)?.quest ?? ''));
}

export function activeSlides(lens: Lens, id: string) {
  const step = learning.steps.get(id);
  return step ? learning.quests.get(step.quest)!.steps : lensPath(lens).order.map(unit => learning.units.get(unit)!);
}
