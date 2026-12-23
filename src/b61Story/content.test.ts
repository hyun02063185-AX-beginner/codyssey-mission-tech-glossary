import {describe,it,expect} from 'vitest';
import storyboard from '../../content/mission-stories/main-m11/storyboard-v0.2.md?raw';
const assets=import.meta.glob('../../content/mission-stories/main-m11/assets/*.svg',{eager:true,query:'?raw',import:'default'}) as Record<string,string>;
import preview from '../../content/mission-stories/main-m11/_tools/screens.json';
import {scenes,screens,type Screen} from './content';
import manuscript from '../../content/mission-stories/main-m11/screen-copy-v0.3-r2.md?raw';
const mockups=import.meta.glob('../../content/mission-stories/main-m11/visual-design/v0.3/s*.html',{eager:true,query:'?raw',import:'default'}) as Record<string,string>;
import {carryGuideReturn,guideHref,readGuideReturn,readStoryState,screenHref} from './navigation';
const mainCopy=manuscript.split('# 1부. 본편')[1].split('# 2부. 사이드퀘스트')[0];
const staticDiagrams={
 'S02-4':'fk-integrity','S03-4':'group-by','S03-5':'subquery',
 'S03-6':'pk-index','S03-7':'index-plan','S04-1':'request-roles',
} as const;
type Copy=Pick<Screen,'message'|'caption'|'question'|'caution'|'next'|'source'|'moved'|'more'|'table'>;
const approvedValue=(cell:string)=>cell.startsWith('(유지) ')?cell.slice('(유지) '.length):cell.match(/\*\*이후: (.+)\*\*$/)![1];
const approvedCopy=new Map<string,Copy>();
for(const [,id,title,caption] of mainCopy.matchAll(/^\| (S\d{2}-\d) \| (.+?) \| (.+?) \|$/gm)){
 approvedCopy.set(id,{message:approvedValue(title),caption:approvedValue(caption)});
}
for(const [,id] of mainCopy.matchAll(/^### (S\d{2}-\d) · /gm)){
 const block=mainCopy.split('### '+id+' · ')[1].split(/^#{2,3} /m)[0];
 const field=(label:string)=>block.match(new RegExp('^- \\*\\*'+label+':\\*\\* (.+)$','m'))![1];
 const list=(label:string)=>block.match(new RegExp('^- \\*\\*'+label+':\\*\\*\\n((?:  - .+\\n)+)','m'))?.[1].trimEnd().split('\n').map(line=>line.slice(4));
 const copy:Copy={message:field('제목'),caption:field('한 문장'),question:field('질문'),caution:field('주의'),source:field('출처'),next:field('다음'),moved:list('화면에서 옮긴 문장'),more:list('설명 더 보기')};
 if(id==='S03-4'){
  const rows=[...block.matchAll(/^\| (.+) \|$/gm)].map(([,row])=>row.split(' | '));
  copy.table={caption:block.match(/^\*\*(.+)\*\* \(설명 더 보기 안의 표\)$/m)![1],headers:rows[0],rows:rows.slice(2)};
 }
 approvedCopy.set(id,copy);
}
for(const [id,copy] of approvedCopy){
 const additions=[...mainCopy.matchAll(new RegExp('^- '+id+': (.+)$','gm'))].map(([,line])=>line);
 if(additions.length)copy.more=additions;
}

describe('approved B6-1 production adapter',()=>{
 it('contains exactly 17 screens in authored order and 3, 4, 7, 3 per scene',()=>{
  expect(scenes).toHaveLength(4);expect(screens).toHaveLength(17);
  expect(scenes.map(({id,...scene})=>scene)).toEqual(Object.values(preview.scenes));
  expect(scenes.map(scene=>screens.filter(screen=>screen.scene===scene.id).length)).toEqual([3,4,7,3]);
  expect(screens.map(screen=>screen.id)).toEqual([...approvedCopy.keys()].sort());
  for(const screen of screens)expect(screen.scene).toBe(screen.id.slice(1,3));
 });
 it('matches every r2 main-story sentence, disclosure and table cell exactly',()=>{
  expect(approvedCopy.size).toBe(17);
  for(const screen of screens){
   const {id,scene,diagram,state,html,...copy}=screen;
   expect(copy,id).toEqual(approvedCopy.get(id));
  }
  expect(screens.find(screen=>screen.id==='S03-4')?.table?.rows).toHaveLength(14);
 });
 it('preserves the existing 12 screen IDs, addresses and diagrams/states, except the replaced S04-1 diagram',()=>{
  for(const authored of preview.screens){
   const index=screens.findIndex(screen=>screen.id===authored.id),screen=screens[index];
   expect(index).toBeGreaterThanOrEqual(0);
   expect(screen.scene).toBe(authored.scene);
   const query='?scene='+authored.scene+'&screen='+authored.id.split('-')[1];
   expect(screenHref(index)).toBe('/missions/main-M11/story'+query);
   expect(readStoryState(query)).toMatchObject({index,notice:''});
   if(authored.id==='S04-1'){
    expect(screen.diagram).toBe('request-roles');expect(screen.state).toBeUndefined();expect(screen.html).toBeUndefined();
   }else{
    expect(screen.diagram?screen.diagram+'-desktop.svg':undefined).toBe(authored.desktop?.[0]);
    expect(screen.diagram?screen.diagram+'-mobile.svg':undefined).toBe(authored.mobile?.[0]);
    expect(screen.state).toBe(authored.desktop?.[1]);
    expect(screen.state).toBe(authored.mobile?.[1]);
    expect(screen.html).toBe(authored.html);
   }
  }
 });
 it('allows only static, self-contained SVG assets and authored states',()=>{
  const names=new Set(screens.flatMap(screen=>screen.diagram?(screen.state?[screen.diagram+'-desktop.svg',screen.diagram+'-mobile.svg']:[screen.diagram+'.svg']):[]));
  for(const name of names){
   const svg=assets[`../../content/mission-stories/main-m11/assets/${name}`];
   expect(svg).toBeDefined();
   expect(svg).not.toMatch(/<(script|foreignObject|iframe|image)\b|\son[a-z]+\s*=|<!DOCTYPE|<!ENTITY|@import/i);
   expect(svg).not.toMatch(/(?:href|xlink:href)\s*=\s*["'](?!#)|url\(\s*["']?(?!#)[^)'"\s]/i);
   for(const screen of screens.filter(screen=>screen.state&&name.startsWith(screen.diagram??'never'))){
    expect(svg.match(/data-states="([^"]+)"/)![1].split(' ')).toContain(screen.state);
   }
  }
 });
 it.each(Object.entries(staticDiagrams))('preserves the approved SVG geometry, text and aria-label for %s',(id,diagram)=>{
  const screen=screens.find(item=>item.id===id)!;
  expect(screen.diagram).toBe(diagram);expect(screen.state).toBeUndefined();
  const html=mockups[`../../content/mission-stories/main-m11/visual-design/v0.3/${id.toLowerCase()}.html`];
  const svg=assets[`../../content/mission-stories/main-m11/assets/${diagram}.svg`];
  expect(svg.replace(' xmlns="http://www.w3.org/2000/svg"','').replace(/\n<style>[\s\S]*?<\/style>\n/,'').trim()).toBe(html.match(/<svg\b[\s\S]*?<\/svg>/)![0]);
  const variables=[...svg.matchAll(/var\((--[^)]+)\)/g)].map(match=>match[1]);
  expect(variables.length).toBeGreaterThan(0);expect(variables.every(variable=>variable.startsWith('--presentation-'))).toBe(true);
 });
 it('applies the single authorized wording correction to both diagram variants',()=>{
  expect(storyboard).toContain('다대다(N:M) 관계는 연결 테이블로 표현할 수 있다.');
  for(const kind of ['desktop','mobile']){
   const svg=assets[`../../content/mission-stories/main-m11/assets/same-structure-${kind}.svg`];
   expect(svg).toContain('다대다(N:M) 관계는 연결 테이블로 표현할 수 있다.');expect(svg).not.toContain('일 때만 쓴다');
  }
 });
});
describe('B6-1 URLs and guide returns',()=>{
 it('distinguishes overview from directly addressed slides',()=>{expect(readStoryState('').overview).toBe(true);expect(readStoryState('?scene=03').index).toBe(7);});
 it.each(screens.map((screen,index)=>({screen,index})))('round trips $screen.id',({index})=>{
  const result=readStoryState(screenHref(index).split('?')[1].replace(/^/,'?'));expect(result.index).toBe(index);expect(result.notice).toBe('');
  const href=guideHref(index,'06-sql-joins'),[path,query]=href.split('?');expect(readGuideReturn(path,'?'+query)).toBe(screenHref(index));
 });
 it.each(['?scene=bad&screen=99','?scene=03&screen=999','?scene=02&screen=1&screen=2','?scene=04&screen=2&returnUrl=https://evil.test'])('safely recovers %s',query=>{
  const state=readStoryState(query);expect(state.notice).not.toBe('');expect(state.index).toBeGreaterThanOrEqual(0);expect(state.index).toBeLessThan(17);expect(readStoryState(state.canonical.split('?')[1].replace(/^/,'?')).notice).toBe('');
 });
 it.each(['https://evil.test','/missions/main-M11/story?scene=01&screen=1','scene=99&screen=1','scene=01&screen=1&view=x'])('rejects an unapproved return payload %s',value=>{
  expect(readGuideReturn('/missions/main-M11/guide','?'+new URLSearchParams({'b61-story':value}))).toBeNull();
 });
 it('keeps a validated position through guide chapter, document and fragment links only',()=>{
  const source=guideHref(8),search='?'+source.split('?')[1];
  expect(carryGuideReturn('/missions/main-M11/guide/06-sql-joins#example','/missions/main-M11/guide',search)).toContain('b61-story=scene%3D03%26screen%3D2#example');
  expect(carryGuideReturn('/terms/join','/missions/main-M11/guide',search)).toBe('/terms/join');
 });
 it('never shows a B6 return on another mission or arbitrary page',()=>{expect(readGuideReturn('/missions/main-M03/guide','?'+new URLSearchParams({'b61-story':'scene=01&screen=1'}))).toBeNull();});
});
