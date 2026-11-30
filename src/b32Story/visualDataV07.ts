import { lessonV05 } from './lessonV05';
import { gitContextFields } from './storyEvidence';

export function evidenceScreen(id: string) {
  const screen = lessonV05.screens.find(screen => screen.id === id);
  if (!screen) throw new Error(`B3-2 v0.7 · 원본 ${id} 누락`);
  return screen;
}

export const evidenceOutput = (id: string) => evidenceScreen(id).result!.output;
export const evidenceTable = (id: string) => evidenceScreen(id).table!;
export const gitContext = evidenceOutput('S3-7');
export const { contextLength, gitMemo } = gitContextFields(gitContext);
