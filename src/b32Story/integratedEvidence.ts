import { integratedLesson } from './lessonV04';
import { gitContextFields } from './storyEvidence';

export { gitComparison, journeyRows, prompts, record, validatorCases } from './storyEvidence';

export function screenResult(id: string) {
  const output = integratedLesson.screens.find(screen => screen.id === id)?.result?.output;
  if (!output) throw new Error(`B3-2 v0.4 근거 누락 · ${id}`);
  return output;
}

export const gitContext = screenResult('S3-7');
export const { contextLength, changedStatus, branch, gitMemo } = gitContextFields(gitContext);
export const connectResponse = JSON.parse(screenResult('S4-7').slice('HTTP/2 200\n'.length)) as {
  model: string;
  choices: [{ message: { content: string } }];
  usage: Record<string, number>;
};
