import source from '../../content/mission-stories/main-m06/quests-v0.6.md?raw';
import { lessonV05 } from './lessonV05';
import { axes, goalOrder, parseQuestsV06, type Axis } from './parseQuestsV06';

export const questsV06 = parseQuestsV06(source, lessonV05.screens);
export const axisNames = Object.fromEntries(questsV06.hub.nodes.flatMap(node => node.axis ? [[node.axis, node.name]] : [])) as Record<Axis, string>;
export const mainGroups = goalOrder.map(id => ({ id, title: questsV06.goals.get(id), steps: questsV06.main.steps.filter(step => step.group === id) }));
export const sideGroups = questsV06.side.map(quest => ({ ...quest, axes: axes.filter(axis => quest.steps.some(step => step.axes.includes(axis))) }));
export const stepsById = new Map(questsV06.stages.map(step => [step.id, step]));
export const practiceById = new Map(questsV06.practice.steps.map(step => [step.lab, step]));
export const hubTabs = ['main', 'side', 'lab'] as const;
export type HubTab = typeof hubTabs[number];
export const hubTabNames = { main: 'Main Quest', side: 'Side Quest', lab: 'Practice Lab' };
export const hubItems = { main: questsV06.main.steps, side: sideGroups, lab: questsV06.practice.steps };

export function toggleAxis(selection: readonly Axis[], axis: Axis) {
  return axes.filter(item => item === axis ? !selection.includes(item) : selection.includes(item));
}

export function matchedAxis(item: { axes: readonly Axis[] }, selection: readonly Axis[]) {
  return selection.find(axis => item.axes.includes(axis));
}

export function sameSources(ids: readonly string[], currentPath: 'main' | 'side' | 'full') {
  const sharesSource = (step: { sourceScreens: readonly { id: string }[] }) => step.sourceScreens.some(screen => ids.includes(screen.id));
  return [
    ...questsV06.stages.filter(step => step.path !== currentPath && sharesSource(step)).map(step => step.id),
    ...questsV06.practice.steps.filter(sharesSource).map(step => `lab:${step.lab}`),
  ];
}
