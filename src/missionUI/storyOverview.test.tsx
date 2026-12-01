import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import MissionStoryOverview, {MissionStoryScenePicker} from './MissionStoryOverview';
import {readPresentationTheme} from './PresentationTheme';
const render=(node:React.ReactNode)=>renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>);
describe('reusable Story overview and presentation preference',()=>{
 it.each([0,3,9])('accepts %i scenes without fixing a mission-specific count',count=>{
  const scenes=Array.from({length:count},(_,i)=>({id:String(i),label:`Scene ${i+1}`,title:`장면 ${i+1}`,href:`/lesson?scene=${i+1}`}));
  const html=render(<MissionStoryOverview missionCode="TEST" title="강의" question="핵심 질문" orientation={<p>학습 목표</p>} scenes={scenes}/>);
  expect((html.match(/<li>/g)??[])).toHaveLength(count);
  expect(html.includes('강의 시작하기')).toBe(count>0);
  if(count)expect(html).toContain('href="/lesson?scene=1"');
  expect(html).toContain('학습 목표와 강의 흐름');
 });
 it('shows unavailable scenes without links and starts at the first available scene',()=>{
  const scenes=[
   {id:'1',label:'1',title:'첫 장면',unavailable:'원고만'},
   {id:'2',label:'2',title:'둘째 장면',href:'/lesson?scene=2'},
  ];
  const overview=render(<MissionStoryOverview missionCode="TEST" title="강의" question="핵심 질문" orientation={null} scenes={scenes}/>);
  expect(overview).toContain('aria-disabled="true"><span>1</span><b>첫 장면</b><small>원고만</small>');
  expect(overview).toContain('class="mission-story-start" href="/lesson?scene=2"');
  const picker=render(<MissionStoryScenePicker scenes={scenes} current="2" overviewHref="/lesson"/>);
  expect(picker).toContain('<option value="1" disabled="">1 · 첫 장면 (원고만)</option>');
 });
 it.each([null,'','forest','dark','invalid'])('defaults to Dark for missing or unrecognized preference %s',value=>{
  expect(readPresentationTheme({getItem:()=>value})).toBe('dark');
 });
 it('keeps an explicit Light preference independently of OS and site theme',()=>expect(readPresentationTheme({getItem:()=> 'light'})).toBe('light'));
 it('uses Dark when browser storage is unavailable',()=>expect(readPresentationTheme({getItem:()=>{throw new Error('blocked');}})).toBe('dark'));
});
