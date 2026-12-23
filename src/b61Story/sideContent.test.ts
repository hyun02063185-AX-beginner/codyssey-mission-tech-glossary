import {describe,it,expect} from 'vitest';
import manuscript from '../../content/mission-stories/main-m11/screen-copy-v0.3-r2.md?raw';
import design from '../../content/mission-stories/main-m11/side-quests-v0.3.md?raw';
import pkIndex from '../../content/mission-stories/main-m11/assets/pk-index.svg?raw';
import {screens} from './content';
import {sideQuests} from './sideContent';
import {readSideState,sideHref,readStoryState,screenHref,readGuideReturn} from './navigation';
import {readConceptState,readMapReturn} from '../b61ConceptMap/navigation';

const assets=import.meta.glob('../../content/mission-stories/main-m11/assets/side-*.svg',{eager:true,query:'?raw',import:'default'}) as Record<string,string>;
const mockups=import.meta.glob('../../content/mission-stories/main-m11/visual-design/v0.3/[abcd]-*.html',{eager:true,query:'?raw',import:'default'}) as Record<string,string>;
const sideCopy=manuscript.split('# 2부. 사이드퀘스트')[1].split('# 3부.')[0];
const allScreens=sideQuests.flatMap(side=>side.screens);

describe('B6-1 approved side quests',()=>{
 it('keeps the four quests and fourteen screens separate from the main story and matches the whole screen copy',()=>{
  expect(sideQuests.map(side=>side.id)).toEqual(['a','b','c','d']);
  expect(sideQuests.map(side=>side.screens.length)).toEqual([3,3,3,5]);
  expect(screens).toHaveLength(17);
  expect(allScreens).toHaveLength(14);
  expect(screens.some(screen=>allScreens.some(side=>side.id===screen.id))).toBe(false);
  expect(sideCopy.match(/^### [A-D]-\d+ · /gm)).toHaveLength(14);
  for(const side of sideQuests){
   const title=sideCopy.match(new RegExp('^## 사이드 '+side.id.toUpperCase()+' — (.+) \\(진입 (S\\d+-\\d+) → 복귀 (S\\d+-\\d+)\\)$','m'))!;
   expect([side.title,side.origin,side.resume]).toEqual(title.slice(1));
   for(const [index,screen] of side.screens.entries()){
    expect(screen.id).toBe(side.id.toUpperCase()+'-'+(index+1));
    const block=sideCopy.split('### '+screen.id+' · ')[1].split(/^#{2,3} /m)[0];
    const field=(label:string)=>block.match(new RegExp('^- \\*\\*'+label+':\\*\\* (.+)$','m'))![1];
    const more=block.match(/^- \*\*설명 더 보기:\*\*\n((?:  - .+\n)+)/m)![1].trimEnd().split('\n').map(line=>line.slice(4));
    expect(screen,screen.id).toEqual({
     id:screen.id,diagram:'side-'+screen.id.toLowerCase(),
     question:field('질문'),message:field('제목'),caption:field('한 문장'),
     caution:field('주의'),source:field('출처'),next:field('다음'),more,
    });
   }
  }
 });
 it('uses the exact entry and continuation IDs from section 6-2',()=>{
  const table=design.split('### 6-2. 이동')[1].split('### 6-3.')[0];
  const rows=[...table.matchAll(/^\| ([A-D](?: · [A-D])?) \| (S\d+-\d+) \| 본편 (S\d+-\d+)로 돌아가기 \| 본편 (S\d+-\d+) 이어 보기 \|$/gm)];
  const expected=rows.flatMap(([,letters,entry,back,next])=>{
   expect(back).toBe(entry);
   return letters.split(' · ').map(letter=>({id:letter.toLowerCase(),origin:entry,resume:next}));
  });
  expect(sideQuests.map(({id,origin,resume})=>({id,origin,resume}))).toEqual(expected);
  for(const {origin,resume} of sideQuests){
   const index=screens.findIndex(screen=>screen.id===origin);
   expect(index).toBeGreaterThanOrEqual(0);
   expect(screens[index+1]?.id).toBe(resume);
  }
 });
 it.each(allScreens)('preserves the approved SVG, CSS roles and safety for $id',screen=>{
  const svg=assets[`../../content/mission-stories/main-m11/assets/${screen.diagram}.svg`];
  const html=mockups[`../../content/mission-stories/main-m11/visual-design/v0.3/${screen.id.toLowerCase()}.html`];
  expect(svg.replace(' xmlns="http://www.w3.org/2000/svg"','').replace(/\n<style>[\s\S]*?<\/style>\n/,'').trim()).toBe(html.match(/<svg\b[\s\S]*?<\/svg>/)![0]);
  expect(svg).toContain('role="img" aria-label="');
  expect(svg.match(/<style>[\s\S]*?<\/style>/)![0]).toBe(pkIndex.match(/<style>[\s\S]*?<\/style>/)![0]);
  expect(svg).not.toMatch(/<(script|foreignObject|iframe|image)\b|\son[a-z]+\s*=|<!DOCTYPE|<!ENTITY|@import/i);
  expect(svg).not.toMatch(/(?:href|xlink:href)\s*=\s*["'](?!#)|url\(\s*["']?(?!#)[^)'"\s]/i);
 });
 it('contains exactly fourteen approved side SVGs',()=>{expect(Object.keys(assets)).toHaveLength(14);});
});

describe('B6-1 side addresses',()=>{
 const long='x'.repeat(1100);
 it.each([
  ['?side=a&screen=1','A-1',false],
  ['?side=d','D-1',false],
  ['?side=d&screen=9','D-1',true],
  ['?side=a&screen=2&x=1','A-2',true],
  ['?side=zz&screen=3','S01-1',true],
  ['?side=a&side=b&screen=1','A-1',true],
  ['?side=zz&side=a','S01-1',true],
  ['?side=a&screen=2&screen=3','A-2',true],
  ['?scene=02&side=a&screen=2','S02-2',true],
  ['?side=a&screen=2&x='+long+'&scene=02','A-2',true],
  ['?scene=02&screen=2&x='+long+'&side=a','S02-2',true],
  ['?x='+long+'&side=a&screen=2','S01-1',true],
  ['?side=c&screen=02','C-1',true],
  ['?side=&screen=2','S01-1',true],
  ['?side=a&screen=2'.padEnd(1024,'&'),'A-2',false],
  ['?side=a&screen=2'.padEnd(1025,'&'),'A-2',true],
  ['?side=d&screen=2&x='+long,'D-2',true],
 ] as const)('recovers %s to %s', (query,id,notice)=>{
  const sideState=readSideState(query),state=sideState??readStoryState(query);
  const screen=sideState?.side?sideState.side.screens[state.index]:screens[state.index];
  expect(screen.id).toBe(id);expect(Boolean(state.notice)).toBe(notice);
  expect(state.canonical).toBe(sideState?.side?sideHref(sideState.side.id,state.index):screenHref(state.index));
  const canonical=state.canonical.split('?')[1];
  expect((readSideState('?'+canonical)??readStoryState('?'+canonical)).notice).toBe('');
 });
 it('leaves regular main addresses and overview to the original adapter',()=>{
  expect(readSideState('')).toBeNull();
  for(const [index] of screens.entries())expect(readSideState('?'+screenHref(index).split('?')[1])).toBeNull();
 });
 it.each(sideQuests.flatMap(side=>side.screens.map((screen,index)=>({side,screen,index}))))('round trips $screen.id and rejects it as a main-story return',({side,screen,index})=>{
  const href=sideHref(side.id,index),query=href.split('?')[1];
  expect(href).toBe(`/missions/main-M11/story?side=${side.id}&screen=${index+1}`);
  const state=readSideState('?'+query)!;
  expect(state.side?.screens[state.index]).toEqual(screen);
  expect(state.canonical).toBe(href);expect(state.notice).toBe('');
  const origin=new URLSearchParams({'b61-story':query});
  expect(readGuideReturn('/missions/main-M11/guide','?'+origin)).toBeNull();
  const concept=readConceptState('?'+origin);
  expect(concept.origin).toBeNull();expect(concept.notice).not.toBe('');
  expect(readMapReturn('/missions/main-M11/guide','?'+new URLSearchParams({'b61-map':origin.toString()}))).toBeNull();
 });
});
