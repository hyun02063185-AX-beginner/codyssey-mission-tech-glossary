import {test,expect} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import {screens} from '../src/b61Story/content';
import {sideQuests} from '../src/b61Story/sideContent';
import {screenHref,sideHref,guideHref} from '../src/b61Story/navigation';

test.describe.configure({mode:'parallel',timeout:60_000});
const output=process.env.B61_SIDE_QA_OUTPUT??'reports/b61-side-story';
mkdirSync(output,{recursive:true});
// Playwright cannot load the concept map's JSON import, so its approved return address is written here.
const conceptHref=(index:number)=>'/missions/main-M11/story/concepts?'+new URLSearchParams({'b61-story':screenHref(index).split('?')[1]});
const mainHref=(id:string)=>screenHref(screens.findIndex(screen=>screen.id===id));

for(const [width,height] of [[1920,1080],[1440,900],[1280,720]])for(const theme of ['dark','light'])test(`${width}×${height} ${theme}: fourteen approved side screens`,async({page})=>{
 page.setDefaultTimeout(5000);
 await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/#'+sideHref('a',0));
 await page.locator('.learning-focus-menu summary').click();
 await page.getByLabel('강의 화면 테마',{exact:true}).selectOption(theme);await page.keyboard.press('Escape');
 const metrics:unknown[]=[];
 for(const side of sideQuests)for(const [index,screen] of side.screens.entries()){
  await page.goto('/#'+sideHref(side.id,index));
  const lesson=page.locator('.b61-lesson'),details=lesson.locator('.b61-notes details'),svg=lesson.locator('.b61-art-host svg');
  await expect(lesson).toHaveAttribute('data-screen',screen.id);
  await expect(page.locator('.mission-presentation')).toHaveAttribute('data-presentation-theme',theme);
  await expect(page).toHaveTitle(`${screen.id} · B6-1 사이드퀘스트`);
  await expect(page.locator('#b61-message')).toHaveText(screen.message);
  await expect(lesson.locator('.b61-caption')).toHaveText(screen.caption);
  await expect(lesson.locator('.b61-scene')).toHaveText(`사이드 ${side.id.toUpperCase()} · ${side.title} — ${screen.question}`);
  await expect(lesson.locator('.b61-position')).toHaveText(`${screen.id} · ${index+1} / ${side.screens.length}`);
  await expect(lesson.locator('.b61-caution')).toHaveText('주의'+screen.caution);
  await expect(lesson.locator('.b61-nextline')).toHaveText('다음'+screen.next);
  await expect(lesson.locator('.b61-source')).toHaveText(screen.source);
  await expect(details).toHaveJSProperty('open',false);
  await expect(details.locator('summary')).toHaveText('설명 더 보기');
  await expect(lesson.locator('.b61-erd-actions')).toHaveCount(0);
  await expect(svg).toHaveAttribute('aria-label',/\S/);
  await expect(lesson.locator('.b61-art-frame')).toHaveAttribute('data-fixed','true');
  await page.evaluate(()=>document.fonts.ready);
  const measured=await svg.evaluate(el=>{
   const svg=el as SVGSVGElement,r=svg.getBoundingClientRect(),view=svg.viewBox.baseVal;
   const texts=[...svg.querySelectorAll('text')].filter(n=>n.getBoundingClientRect().width>0);
   const rgb=(v:string)=>v.match(/^rgb\(([^)]+)\)$/)?.[1].split(',').map(Number);
   const hex=getComputedStyle(svg).getPropertyValue('--presentation-bg').trim();
   const background=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
   const lum=(v:number[])=>v.map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}).reduce((a,b,i)=>a+b*[.2126,.7152,.0722][i],0);
   const shapes=[...svg.querySelectorAll('rect,circle,ellipse')].filter(n=>rgb(getComputedStyle(n).fill));
   const roles:Record<string,number>={r:26,k:21,c:20,s:17,e:16,m:18,n:20};
   const sizes=texts.map(n=>({text:n.textContent,size:parseFloat(getComputedStyle(n).fontSize)*r.width/view.width,role:[...n.classList].find(c=>c in roles)}));
   const contrastFailures=texts.flatMap((n,i)=>{
    const b=n.getBBox(),point=new DOMPoint(b.x+b.width/2,b.y+b.height/2);
    const shape=shapes.findLast(s=>(s.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING)!==0&&(s as SVGGeometryElement).isPointInFill(point));
    const bg=shape?rgb(getComputedStyle(shape).fill)!:background,ink=rgb(getComputedStyle(n).fill);
    const size=sizes[i].size,large=size>=24||size>=18.66&&Number(getComputedStyle(n).fontWeight)>=700;
    const ratio=ink?(Math.max(lum(ink),lum(bg))+.05)/(Math.min(lum(ink),lum(bg))+.05):0;
    return ratio<(large?3:4.5)?[{text:n.textContent,ratio,size}]:[];
   });
   const overlaps=texts.flatMap((a,i)=>texts.slice(i+1).flatMap(b=>{
    const x=a.getBBox(),y=b.getBBox();
    return x.x<y.x+y.width-1&&y.x<x.x+x.width-1&&x.y+5<y.y+y.height-5&&y.y+5< x.y+x.height-5?[[a.textContent,b.textContent]]:[];
   }));
   const rects=[...svg.querySelectorAll('rect')].map(rect=>rect.getBBox());
   const spill=texts.filter(n=>{
    const b=n.getBBox(),cx=b.x+2,cy=b.y+b.height/2;
    const box=rects.filter(r=>r.width>30&&cx>r.x&&cx<r.x+r.width&&cy>r.y&&cy<r.y+r.height).sort((a,b)=>a.width*a.height-b.width*b.height)[0];
    return box&&b.x+b.width>box.x+box.width-3;
   }).map(n=>n.textContent);
   const overflow=texts.filter(n=>{const b=n.getBBox();return b.x<-1||b.y<-1||b.x+b.width>view.width+1||b.y+b.height>view.height+1;}).map(n=>n.textContent);
   return {width:r.width,height:r.height,minText:Math.min(...sizes.map(n=>n.size)),small:sizes.filter(n=>!n.role||n.size<roles[n.role]-.05),overlaps,spill,overflow,contrastFailures};
  });
  expect(measured.small,screen.id).toEqual([]);expect(measured.overlaps,screen.id).toEqual([]);
  expect(measured.spill,screen.id).toEqual([]);expect(measured.overflow,screen.id).toEqual([]);
  expect(measured.contrastFailures,screen.id).toEqual([]);
  const layout=await lesson.evaluate(el=>{
   const selectors:Record<string,number>={'.b61-scene':15,'h1':32,'.b61-caption':18,'.b61-caution':18,'.b61-nextline':18,'.b61-source':15,'summary':16};
   const small=Object.entries(selectors).flatMap(([selector,min])=>[...el.querySelectorAll(selector)].filter(n=>parseFloat(getComputedStyle(n).fontSize)<min).map(()=>selector));
   const sections=[...el.querySelectorAll(':scope > .b61-heading,:scope > .b61-controls,:scope > .b61-stage,:scope > .b61-notes')].map(n=>n.getBoundingClientRect());
   const overlapping=sections.some((r,i)=>i>0&&r.top<sections[i-1].bottom-.5);
   const frame=el.querySelector('.b61-art-frame')!;
   const tooWide=[...el.querySelectorAll('h1,p,.b61-controls,summary')].filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.textContent);
   const rgb=(v:string)=>v.match(/^rgb\(([^)]+)\)$/)?.[1].split(',').map(Number);
   const lum=(v:number[])=>v.map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}).reduce((a,b,i)=>a+b*[.2126,.7152,.0722][i],0);
   const bg=rgb(getComputedStyle(el.closest('.mission-presentation')!).backgroundColor)!;
   const contrastFailures=[...el.querySelectorAll('h1,p,p b,summary')].flatMap(n=>{
    const style=getComputedStyle(n),ink=rgb(style.color)!,size=parseFloat(style.fontSize);
    const ratio=(Math.max(lum(ink),lum(bg))+.05)/(Math.min(lum(ink),lum(bg))+.05);
    return ratio<(size>=24||size>=18.66&&Number(style.fontWeight)>=700?3:4.5)?[{text:n.textContent,ratio}]:[];
   });
   return {small,overlapping,tooWide,contrastFailures,frameWidth:frame.clientWidth,frameScroll:frame.scrollWidth,pageHeight:document.documentElement.scrollHeight,pageWidth:document.documentElement.scrollWidth};
  });
  expect(layout.small,screen.id).toEqual([]);expect(layout.overlapping,screen.id).toBe(false);
  expect(layout.tooWide,screen.id).toEqual([]);expect(layout.contrastFailures,screen.id).toEqual([]);
  expect(layout.frameScroll).toBe(layout.frameWidth);expect(layout.pageWidth).toBeLessThanOrEqual(width);
  expect(layout.pageHeight,screen.id).toBeLessThanOrEqual(height);
  metrics.push({id:screen.id,...measured,layout});
  await page.screenshot({path:`${output}/${width}-${theme}-${screen.id}.png`,fullPage:true});
  await details.locator('summary').click();await expect(details).toHaveJSProperty('open',true);
  await expect(details.locator('.b61-more-copy li')).toHaveText([...screen.more]);
  await expect(details.locator('.b61-more-copy li').first()).toHaveCSS('font-size','17px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`${output}/${width}-${theme}-${screen.id}-details.png`,fullPage:true});
 }
 expect(errors).toEqual([]);
 writeFileSync(`${output}/${width}-${theme}.json`,JSON.stringify({width,height,theme,metrics},null,2));
});

for(const side of sideQuests)test(`Side ${side.id.toUpperCase()}: entry, explicit returns, menu links and reload`,async({page})=>{
 page.setDefaultTimeout(5000);await page.setViewportSize({width:1440,height:900});
 const origin=mainHref(side.origin),resume=mainHref(side.resume);
 const lesson=page.locator('.b61-lesson'),menu=page.locator('.learning-focus-menu');
 await page.goto('/#'+origin);
 const entry=page.getByRole('link',{name:`사이드 ${side.id.toUpperCase()} · ${side.title} (${side.screens.length}화면) →`,exact:true});
 await expect(entry).toBeHidden();
 await lesson.locator('.b61-notes summary').click();
 await expect(lesson.locator('.b61-side-heading')).toHaveText('선택 학습');
 await expect(lesson.locator('.b61-side-link')).toHaveCount(side.origin==='S02-2'?2:1);
 await expect(entry).toHaveAttribute('href','#'+sideHref(side.id,0));await entry.click();
 await expect(lesson).toHaveAttribute('data-screen',side.screens[0].id);
 await expect(page.getByRole('button',{name:'이전',exact:true})).toBeDisabled();
 await page.goBack();await expect(page).toHaveURL('/#'+origin);
 await lesson.locator('.b61-notes summary').click();await entry.click();
 const back=page.getByRole('link',{name:`본편 ${side.origin}로 돌아가기`,exact:true});
 await expect(back).toHaveAttribute('href','#'+origin);await back.click();await expect(page).toHaveURL('/#'+origin);
 await page.goto('/#'+sideHref(side.id,side.screens.length-1));await page.reload();
 await expect(lesson).toHaveAttribute('data-screen',side.screens.at(-1)!.id);
 await page.getByRole('button',{name:`본편 ${side.resume} 이어 보기`,exact:true}).click();
 await expect(page).toHaveURL('/#'+resume);
 const source='/#'+sideHref(side.id,1);
 const originIndex=screens.findIndex(screen=>screen.id===side.origin);
 await page.goto(source);await menu.locator('summary').click();
 await expect(menu.getByRole('link',{name:'미션 스토리',exact:true})).toHaveAttribute('href','#'+origin);
 await expect(menu.getByRole('link',{name:'개념지도',exact:true})).toHaveAttribute('href','#'+conceptHref(originIndex));
 await expect(menu.getByRole('link',{name:'학습가이드',exact:true})).toHaveAttribute('href','#'+guideHref(originIndex));
 await menu.getByRole('link',{name:'개념지도',exact:true}).click();
 await expect(page.locator('.b61cm-story')).toHaveAttribute('href','#'+origin);
 await page.locator('.b61cm-story').click();await expect(page).toHaveURL('/#'+origin);
 await page.goto(source);await menu.locator('summary').click();await menu.getByRole('link',{name:'학습가이드',exact:true}).click();
 await expect(page.locator('.b61-story-return a')).toHaveAttribute('href','#'+origin);
 await page.locator('.b61-story-return a').click();await expect(page).toHaveURL('/#'+origin);
 await page.goto(source);await menu.locator('summary').click();await menu.getByRole('link',{name:'미션 스토리',exact:true}).click();
 await expect(page).toHaveURL('/#'+origin);
});

test('side navigation: history, bounded shortcuts, focus, disclosures and theme preference',async({page})=>{
 page.setDefaultTimeout(5000);await page.setViewportSize({width:1440,height:900});
 const lesson=page.locator('.b61-lesson'),heading=lesson.locator('h1'),select=page.getByLabel('사이드 선택',{exact:true}),details=lesson.locator('.b61-notes details');
 const at=async(id:string)=>{await expect(lesson).toHaveAttribute('data-screen',id);await expect(heading).toBeFocused();await expect(details).toHaveJSProperty('open',false);expect(await page.evaluate(()=>scrollY)).toBe(0);};
 await page.goto('/#'+sideHref('a',0));await at('A-1');
 await heading.press('ArrowLeft');await heading.press('PageUp');await at('A-1');
 await details.locator('summary').click();await expect(details).toHaveJSProperty('open',true);
 await details.locator('summary').press('ArrowRight');await details.locator('summary').press('PageDown');
 await expect(lesson).toHaveAttribute('data-screen','A-1');await expect(details).toHaveJSProperty('open',true);
 await heading.focus();await heading.press('ArrowRight');await at('A-2');
 await heading.press('PageDown');await at('A-3');
 await heading.press('ArrowRight');await heading.press('PageDown');await at('A-3');
 await heading.press('PageUp');await at('A-2');await heading.press('ArrowLeft');await at('A-1');
 await page.getByRole('button',{name:'다음',exact:true}).click();await at('A-2');
 await expect(select.locator('option')).toHaveCount(4);
 await select.selectOption('d');await at('D-1');
 await expect(page.getByRole('link',{name:'본편 S03-7로 돌아가기'})).toBeVisible();
 await page.goBack();await at('A-2');await page.goForward();await at('D-1');
 await page.goBack();await at('A-2');
 await select.focus();await select.press('ArrowLeft');await expect(lesson).toHaveAttribute('data-screen','A-2');
 // macOS opens the native list on ArrowDown, so change the value with the option's first letter.
 await select.press('b');await at('B-1');
 await select.selectOption('a');await at('A-1');
 await page.getByRole('button',{name:'다음',exact:true}).click();await at('A-2');
 await page.getByRole('button',{name:'이전',exact:true}).click();await at('A-1');
 await page.locator('.learning-focus-menu summary').click();await page.getByLabel('강의 화면 테마',{exact:true}).selectOption('light');await page.keyboard.press('Escape');
 await page.reload();await at('A-1');await expect(page.locator('.mission-presentation')).toHaveAttribute('data-presentation-theme','light');
 await page.getByRole('link',{name:'본편 S02-2로 돌아가기'}).click();await expect(page.locator('.mission-presentation')).toHaveAttribute('data-presentation-theme','light');
});

test('side address recovery replaces history and retains its notice',async({page})=>{
 page.setDefaultTimeout(5000);
 const base='/#/missions/main-M11/story',notice=page.locator('.b61-recovery');
 await page.goto('/#'+mainHref('S02-2'));await page.goto(base+'?side=d');
 await expect(page).toHaveURL('/#'+sideHref('d',0));await expect(notice).toHaveCount(0);
 await page.goBack();await expect(page).toHaveURL('/#'+mainHref('S02-2'));
 await page.goto(base+'?side=a&screen=2&screen=3');
 await expect(page).toHaveURL('/#'+sideHref('a',1));await expect(notice).toContainText('주소를 복구');
 await page.goBack();await expect(page).toHaveURL('/#'+mainHref('S02-2'));
 await page.goto(base+'?side=zz&screen=3');
 await expect(page).toHaveURL('/#'+mainHref('S01-1'));await expect(notice).toContainText('주소를 복구');
 await notice.getByRole('button',{name:'안내 닫기'}).click();await expect(notice).toHaveCount(0);
 await page.goBack();await expect(page).toHaveURL('/#'+mainHref('S02-2'));
 await page.goto(base+'?scene=02&side=a&screen=2');
 await expect(page).toHaveURL('/#'+mainHref('S02-2'));await expect(notice).toContainText('주소를 복구');
});

for(const theme of ['dark','light'])test(`390×844 ${theme}: side drawings scroll only in their frames`,async({page})=>{
 page.setDefaultTimeout(5000);await page.setViewportSize({width:390,height:844});
 await page.goto('/#'+sideHref('a',0));await page.locator('.learning-focus-menu summary').click();
 await page.getByLabel('강의 화면 테마',{exact:true}).selectOption(theme);await page.keyboard.press('Escape');
 for(const side of sideQuests)for(const [index,screen] of side.screens.entries()){
  const source='/#'+sideHref(side.id,index);
  await page.goto(source);await expect(page.locator('.b61-lesson')).toHaveAttribute('data-screen',screen.id);
  const frame=page.getByRole('region',{name:'그림 가로 이동'});
  await expect(frame).toHaveAttribute('tabindex','0');
  expect(await frame.evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await frame.focus();await page.keyboard.press('ArrowRight');
  await expect.poll(()=>frame.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);await expect(page).toHaveURL(source);
  await page.keyboard.press('ArrowLeft');await expect.poll(()=>frame.evaluate(el=>el.scrollLeft)).toBe(0);await expect(page).toHaveURL(source);
  await page.locator('.b61-notes summary').click();
  await expect(page.locator('.b61-more-copy li')).toHaveText([...screen.more]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
