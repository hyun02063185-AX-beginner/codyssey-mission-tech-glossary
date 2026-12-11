import lab08 from '../../content/mission-stories/main-m06/assets/evidence/lab-v0.3-owner-2026-11-25.txt?raw';
import { gitComparison } from './storyEvidence';

// The PR output itself contains H2-like headings, so bound both outputs by the request-count line.
const source = lab08.replace(/\r\n/g, '\n').split('## Lab 08 ·')[1];
function draft(kind: 'COMMIT' | 'PR') {
  const opening = '=== 검토용 초안: ' + kind + ' ===';
  const start = source.indexOf(opening);
  const requestCount = 'AI API 요청 횟수: 1';
  const end = source.indexOf(requestCount, start);
  if (start < 0 || end < 0) throw new Error('B3-2 v0.8 · Lab 08 · ' + kind);
  return source.slice(start, end + requestCount.length);
}

export const introDiff = gitComparison.before.diff.split('\n').filter(line => /^\+(?!\+\+)/.test(line)).join('\n');
export const commitDraft = draft('COMMIT');
export const prDraft = draft('PR');
const prLines = prDraft.split('\n');
export const recordedPrLines = {
  title: prLines.find(line => line.startsWith('Title: '))!.slice(7),
  why: prLines[prLines.indexOf('## Why') + 1],
  what: prLines[prLines.indexOf('## What') + 1],
  run: prLines[prLines.indexOf('## How to Test') + 1],
};
