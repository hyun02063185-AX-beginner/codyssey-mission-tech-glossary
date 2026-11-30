import source from '../../content/mission-stories/main-m06/_tools/screens.json';
import storyboard from '../../content/mission-stories/main-m06/storyboard-v0.1.md?raw';
export { guideRoot, readStoryState, screenHref, screens, storyPath, storyRecoveryNotice, type ScreenAddress } from './storyAddress';
export const {intro,scenes}=source;
export const guideLinks=Object.fromEntries([...storyboard.matchAll(/^\[g(\d+)\]: (https:\/\/\S+)$/gm)].map(match=>[match[1],match[2]]));
export function authoredScreen(id:string){
  const block=storyboard.split(`### ${id} · `)[1]?.split('\n---')[0]??'';
  const field=(name:string)=>block.match(new RegExp(`\\*\\*${name}\\*\\* ?([\\s\\S]*?)(?=\\n\\*\\*|$)`))?.[1].trim()??'';
  return {notes:field('강사 스크립트'),explanation:field('학습자 접힘 설명'),check:field('이해 확인'),output:field('실제 출력 전문')};
}
export const introNotes=storyboard.split('**강사 스크립트 — 시작 (3분)**')[1]?.split('\n---')[0].trim()??'';
export const demoNotes=storyboard.split('## 동료평가 시연 — 발표자 노트')[1]?.split('\n---')[0].trim()??'';
