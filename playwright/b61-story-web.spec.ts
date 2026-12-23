import {test,expect} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import {scenes,screens} from '../src/b61Story/content';
import {screenHref} from '../src/b61Story/navigation';
test.describe.configure({mode:'parallel'});
const output=process.env.B61_QA_OUTPUT??'reports/b61-story-web';mkdirSync(output,{recursive:true});
for(const [width,height]of [[1920,1080],[1440,900],[1280,720],[1000,720],[360,800],[390,844]])for(const theme of ['dark','light'])test(`${width} ${theme}: B6-1 approved screens, diagrams, URLs and learning returns`,async({page})=>{
 test.setTimeout(150000);page.setDefaultTimeout(10000);await page.setViewportSize({width,height});await page.emulateMedia({reducedMotion:'reduce'});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/#/missions/main-M11');
 await expect(page.locator('[data-material="story"] a')).toHaveAttribute('href','#/missions/main-M11/story');
 await expect(page.locator('[data-material="concepts"] a')).toHaveAttribute('href','#/missions/main-M11/story/concepts');await expect(page.locator('[data-material="guide"] a')).toHaveAttribute('href','#/missions/main-M11/guide');
 await page.locator('[data-material="story"] a').click();await expect(page.locator('.mission-story-scenes li')).toHaveCount(4);await expect(page.locator('.b61-lesson')).toHaveCount(0);
 if(theme==='dark')await page.screenshot({path:`${output}/${width}-overview.png`,fullPage:true});
 await page.getByRole('link',{name:'강의 시작하기 →',exact:true}).click();await expect(page.locator('.mission-presentation')).toHaveAttribute('data-presentation-theme','dark');
 await page.locator('.learning-focus-menu summary').click();await page.getByLabel('강의 화면 테마',{exact:true}).selectOption(theme);await page.keyboard.press('Escape');
 const metrics:unknown[]=[],positions=new Map<string,string>();
 let controlsTop:number|undefined;
 for(const [index,screen]of screens.entries()){
  await expect(page.locator('.b61-lesson')).toHaveAttribute('data-screen',screen.id);await expect(page.locator('#b61-message')).toHaveText(screen.message);await expect(page.locator('.b61-caption')).toHaveText(screen.caption);
  const scene=scenes.find(item=>item.id===screen.scene)!;
  await expect(page.locator('.b61-scene')).toHaveText(`Scene ${scene.id} · ${screen.question?`${scene.title} — ${screen.question}`:scene.question}`);
  await expect(page.locator('.b61-position')).toHaveText(`${screen.id} · ${index+1} / 17`);
  await expect(page).toHaveURL(new RegExp(screenHref(index).replace(/[?]/g,'\\?')+'$'));await expect(page.locator('.mission-story-overview')).toHaveCount(0);
  await page.evaluate(()=>document.fonts.ready);
  const controls=await page.locator('.b61-controls').evaluate(el=>({top:el.getBoundingClientRect().top+window.scrollY,gap:el.getBoundingClientRect().top-el.previousElementSibling!.getBoundingClientRect().bottom}));
  expect(controls.gap,screen.id).toBe(12);
  if(width>=1280){
   controlsTop??=controls.top;
   expect(controls.top,screen.id).toBe(controlsTop);
  }
  const fixed=!!screen.diagram&&!screen.state;
  if(screen.diagram){
   const frame=page.locator('.b61-art-frame');
   await expect(frame).toHaveAttribute('data-layout',!fixed&&width<900?'mobile':'desktop');
   const svg=page.locator('.b61-art-host svg');
   if(screen.state)await expect(svg).toHaveAttribute('data-state',screen.state);
   else await expect(svg).toHaveAttribute('aria-label',/\S/);
   const measured=await svg.evaluate((el,fixed)=>{
    const svg=el as SVGSVGElement,r=el.getBoundingClientRect(),texts=[...el.querySelectorAll('text')].filter(n=>n.getBoundingClientRect().width>0&&!n.closest('[class*="b61s-deco"]'));
    const rgb=(v:string)=>v.match(/[\d.]+/g)?.slice(0,3).map(Number);
    const hex=getComputedStyle(el).getPropertyValue('--presentation-bg').trim();
    const background=hex.match(/^#[0-9a-f]{6}$/i)?[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)):rgb(hex);
    const lum=(v:number[])=>v.map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
    const opacity=(n:Element)=>{let value=1;for(let p:Element|null=n;p&&p!==el;p=p.parentElement)value*=Number(getComputedStyle(p).opacity);return value;};
    const boxes=[...el.querySelectorAll('rect,circle')].filter(n=>n.getBoundingClientRect().width>0&&opacity(n)>.99&&rgb(getComputedStyle(n).fill)).map(n=>({r:n.getBoundingClientRect(),fill:rgb(getComputedStyle(n).fill)!})).sort((a,b)=>a.r.width*a.r.height-b.r.width*b.r.height);
    const contrastFailures=texts.filter(n=>opacity(n)>.99).flatMap(n=>{const rect=n.getBoundingClientRect(),x=rect.x+rect.width/2,y=rect.y+rect.height/2,bg=boxes.find(b=>x>=b.r.left&&x<=b.r.right&&y>=b.r.top&&y<=b.r.bottom)?.fill??(fixed?background:undefined);const ink=rgb(getComputedStyle(n).fill);if(!bg||!ink)return fixed?[{text:n.textContent,ratio:0,size:0}]:[];
      const a=lum(ink),b=lum(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05),size=parseFloat(getComputedStyle(n).fontSize)*r.width/svg.viewBox.baseVal.width,large=size>=24||size>=18.66&&Number(getComputedStyle(n).fontWeight)>=700;
      return ratio<(large?3:4.5)?[{text:n.textContent,ratio,size}]:[];
    });
    const roles:Record<string,number>={r:26,k:21,c:20,s:17,e:16,m:18,n:20};
    const sizes=texts.map(n=>({text:n.textContent,size:parseFloat(getComputedStyle(n).fontSize)*r.width/svg.viewBox.baseVal.width,role:[...n.classList].find(c=>c in roles)}));
    const small=fixed?sizes.filter(n=>!n.role||n.size<roles[n.role]-.05):[];
    const overlaps=fixed?texts.flatMap((a,i)=>texts.slice(i+1).flatMap(b=>{
     const x=a.getBBox(),y=b.getBBox();
     return x.x<y.x+y.width-1&&y.x<x.x+x.width-1&&x.y+5<y.y+y.height-5&&y.y+5<x.y+x.height-5?[[a.textContent,b.textContent]]:[];
    })):[];
    const rects=[...el.querySelectorAll('rect')].map(rect=>rect.getBBox());
    const spill=fixed?texts.filter(n=>{
     const b=n.getBBox(),cx=b.x+2,cy=b.y+b.height/2;
     const box=rects.filter(r=>r.width>30&&cx>r.x&&cx<r.x+r.width&&cy>r.y&&cy<r.y+r.height).sort((a,b)=>a.width*a.height-b.width*b.height)[0];
     return box&&b.x+b.width>box.x+box.width-3;
    }).map(n=>n.textContent):[];
    return {contrastFailures,width:r.width,height:r.height,minText:Math.min(...sizes.map(n=>n.size)),small,overlaps,spill,positions:JSON.stringify([...el.querySelectorAll('rect.b61s-box')].map(n=>['x','y','width','height'].map(a=>n.getAttribute(a)))),overflow:texts.filter(n=>{const b=n.getBBox();return b.x<-1||b.y<-1||b.x+b.width>svg.viewBox.baseVal.width+1||b.y+b.height>svg.viewBox.baseVal.height+1;}).map(n=>n.textContent)};
   },fixed);
   expect(measured.minText).toBeGreaterThanOrEqual(13.99);expect(measured.overflow).toEqual([]);expect(measured.contrastFailures).toEqual([]);
   if(fixed){
    expect(measured.overlaps).toEqual([]);expect(measured.spill).toEqual([]);
    if(width>=1280)expect(measured.small).toEqual([]);
    const available=await frame.evaluate(el=>{
     const style=getComputedStyle(el);
     return {client:el.clientWidth,scroll:el.scrollWidth,padding:parseFloat(style.paddingLeft)+parseFloat(style.paddingRight)};
    });
    expect(Math.abs(measured.width-Math.max(1060,available.client-available.padding))).toBeLessThan(1);
    if(width>=1280){
     expect(available.scroll).toBe(available.client);
     await expect(svg).toHaveCSS('overflow','visible');
     const strokeInset=await svg.evaluate(el=>{
      const scale=el.getBoundingClientRect().width/(el as SVGSVGElement).viewBox.baseVal.width;
      const widths=[...el.querySelectorAll('*')].map(n=>getComputedStyle(n)).filter(style=>style.stroke!=='none').map(style=>parseFloat(style.strokeWidth));
      return Math.max(0,...widths)*scale/2;
     });
     const outer=(await frame.boundingBox())!,inner=(await svg.boundingBox())!;
     for(const inset of [inner.x-outer.x,inner.y-outer.y,outer.x+outer.width-inner.x-inner.width,outer.y+outer.height-inner.y-inner.height]){
      expect(inset,screen.id).toBeGreaterThanOrEqual(strokeInset);
     }
    }
    if(available.scroll>available.client){
     await expect(frame).toHaveAttribute('tabindex','0');
     const source=page.url();
     await frame.focus();await page.keyboard.press('ArrowRight');
     await expect.poll(()=>frame.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);expect(page.url()).toBe(source);
     await page.keyboard.press('ArrowLeft');await expect.poll(()=>frame.evaluate(el=>el.scrollLeft)).toBe(0);expect(page.url()).toBe(source);
    }else await expect(frame).not.toHaveAttribute('tabindex',/./);
   }else expect(measured.width).toBeLessThanOrEqual(1024);
   if(screen.diagram==='erd-story'){if(positions.has('erd'))expect(measured.positions).toBe(positions.get('erd'));else positions.set('erd',measured.positions);}
   if(screen.state==='read'||screen.state==='join'||screen.state==='return'){
    const highlighted=await svg.locator(`[class*="b61s-hi-${screen.state}"] ${screen.state==='return'?'.b61s-rel':'.b61s-box'}`).evaluateAll(els=>els.map(el=>getComputedStyle(el).strokeWidth));expect(highlighted.length).toBeGreaterThan(0);expect(highlighted.every(w=>w===(screen.state==='return'?'5px':'4px'))).toBe(true);
   }
   metrics.push({id:screen.id,...measured,pageHeight:await page.evaluate(()=>document.documentElement.scrollHeight)});
  }else await expect(page.locator('.b61-art-host')).toHaveCount(0);
  if(screen.id==='S03-2')await expect(page.locator('.b61-result')).toBeVisible({visible:width<900});
  else await expect(page.locator('.b61-result')).toHaveCount(0);
  if(screen.id==='S01-3')await expect(page.locator('.b61-art-host svg')).toHaveAttribute('aria-label',/다대다\(N:M\) 관계는 연결 테이블로 표현할 수 있다\./);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const notes=page.locator('.b61-notes'),details=notes.locator('details');
  if(screen.more){
   await expect(details).toHaveJSProperty('open',false);
   await expect(details.locator('summary')).toHaveText('설명 더 보기');
   if(screen.question){
    await expect(notes.locator('.b61-caution')).toHaveText('주의'+screen.caution);
    await expect(notes.locator('.b61-nextline')).toHaveText('다음'+screen.next);
    await expect(notes.locator('.b61-source')).toHaveText(screen.source!);
    if(width>=1280)expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBeLessThanOrEqual(height);
   }else await expect(notes.locator('.b61-caution,.b61-nextline,.b61-source')).toHaveCount(0);
  }else await expect(notes).toHaveCount(0);
  if(width>=1280||width===360&&['S01-1','S01-3','S02-3','S03-1','S03-2','S03-3','S04-1','S04-2','S04-3'].includes(screen.id)||theme==='dark'&&screen.id==='S03-2')await page.screenshot({path:`${output}/${width}-${theme}-${screen.id}.png`,fullPage:true});
  if(screen.more){
   await details.locator('summary').click();await expect(details).toHaveAttribute('open','');
   await expect(details.locator('.b61-more-copy li')).toHaveText([...screen.more]);
   if(screen.moved){
    await expect(details.locator('.b61-moved')).toHaveText(['화면에서 옮긴 문장','더 알아보기']);
    await expect(details.locator('.b61-moved-copy li')).toHaveText([...screen.moved]);
   }else await expect(details.locator('.b61-moved')).toHaveCount(0);
   if(screen.table){
    await expect(details.locator('caption')).toHaveText(screen.table.caption);
    await expect(details.locator('th')).toHaveText([...screen.table.headers]);
    await expect(details.locator('tbody tr')).toHaveCount(14);
    await expect(details.locator('td')).toHaveText(screen.table.rows.flat());
   }else await expect(details.locator('table')).toHaveCount(0);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   if(width>=1280)await page.screenshot({path:`${output}/${width}-${theme}-${screen.id}-details.png`,fullPage:true});
  }
  if(index===0)await expect(page.getByRole('button',{name:'이전',exact:true})).toBeDisabled();
  if(index<screens.length-1)await page.getByRole('button',{name:'다음',exact:true}).click();
 }
 await expect(page.getByRole('button',{name:'다음',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'이전',exact:true}).click();await expect(page.locator('.b61-lesson')).toHaveAttribute('data-screen','S04-2');
 await page.goBack();await expect(page.locator('.b61-lesson')).toHaveAttribute('data-screen','S04-3');await page.goForward();await page.reload();await expect(page.locator('.b61-lesson')).toHaveAttribute('data-screen','S04-2');await expect(page.locator('.mission-presentation')).toHaveAttribute('data-presentation-theme',theme);
 await page.getByLabel('Scene 선택',{exact:true}).selectOption('02');await expect(page.locator('.b61-lesson')).toHaveAttribute('data-screen','S02-1');
 await page.getByRole('link',{name:'간략 ERD로 이동',exact:true}).click();await expect(page.locator('.b61-lesson')).toHaveAttribute('data-screen','S01-1');await page.goBack();await expect(page.locator('.b61-lesson')).toHaveAttribute('data-screen','S02-1');
 await page.goto('/#'+screenHref(8));await page.reload();await expect(page.locator('.b61-art-host svg')).toHaveAttribute('data-state','join');const source=page.url();
 await page.locator('.learning-focus-menu summary').click();await page.locator('.learning-focus-menu').getByRole('link',{name:'학습가이드',exact:true}).click();
 await expect(page.locator('.guide-index nav li')).toHaveCount(10);await page.locator('.guide-index nav a').first().click();await page.reload();await expect(page.locator('.b61-story-return a')).toBeVisible();await page.locator('.b61-story-return a').click();await expect(page).toHaveURL(source);
 await page.locator('.learning-focus-menu summary').click();await page.getByRole('link',{name:'이 Scene 학습가이드',exact:true}).click();await expect(page.locator('.guide-prose h1')).toContainText('Chapter 6');await page.locator('.b61-story-return a').click();await expect(page).toHaveURL(source);
 await page.locator('.learning-focus-back').click();await expect(page.locator('[data-material="story"]')).toBeVisible();await page.goBack();await expect(page).toHaveURL(source);
 await page.goto('/#/missions/main-M11/story?scene=03&screen=999&returnUrl=https://evil.test');await expect(page).toHaveURL(/scene=03&screen=1$/);await expect(page.getByRole('status')).toContainText('주소를 복구');
 await page.locator('.learning-focus-menu summary').click();await page.getByRole('link',{name:'강의 소개 보기',exact:true}).click();await page.locator('.mission-story-scenes a').last().click();await expect(page.locator('.b61-lesson')).toHaveAttribute('data-screen','S04-1');
 expect(errors).toEqual([]);writeFileSync(`${output}/${width}-${theme}.json`,JSON.stringify({status:'PASS',width,height,theme,metrics},null,2));
});

test('B6-1 inherits an existing Light presentation preference and persists subsequent changes',async({page})=>{
 await page.goto('/#/missions/main-M03/story?scene=01&step=1');await page.locator('.learning-focus-menu summary').click();await page.getByLabel('강의 화면 테마',{exact:true}).selectOption('light');
 await page.goto('/#/missions/main-M11/story');await page.getByRole('link',{name:'강의 시작하기 →',exact:true}).click();await expect(page.locator('.mission-presentation')).toHaveAttribute('data-presentation-theme','light');await expect(page.locator('.b61-art-host svg .b61s-bg')).toHaveCSS('fill','rgb(251, 250, 247)');
 await page.locator('.learning-focus-menu summary').click();await page.getByLabel('강의 화면 테마',{exact:true}).selectOption('dark');await page.reload();await expect(page.locator('.mission-presentation')).toHaveAttribute('data-presentation-theme','dark');
});


test('responsive SVG switches by available space and restores desktop after resizing',async({page})=>{
 await page.goto('/#'+screenHref(8));
 for(const [width,layout]of [[950,'mobile'],[1000,'desktop'],[390,'mobile'],[1280,'desktop']] as const){
  await page.setViewportSize({width,height:800});await expect(page.locator('.b61-art-frame')).toHaveAttribute('data-layout',layout);await expect(page.locator('.b61-art-host svg')).toHaveAttribute('data-state','join');
  await expect(page.locator('.b61-result')).toBeVisible({visible:layout==='mobile'});
  if(layout==='mobile')expect((await page.locator('.b61-art-host').boundingBox())!.width).toBeLessThanOrEqual(420);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});

test('new diagrams retain one desktop SVG and only enter the tab order when horizontally scrollable',async({page})=>{
 await page.goto('/#/missions/main-M11/story?scene=03&screen=4');
 const frame=page.locator('.b61-art-frame'),svg=frame.locator('svg'),url=page.url();
 await expect(svg).toHaveAttribute('aria-label',/\S/);
 const original=await svg.evaluate(el=>el.outerHTML);
 for(const width of [1280,1000,390,1280]){
  await page.setViewportSize({width,height:720});
  await expect(frame).toHaveAttribute('data-layout','desktop');
  if(width<1280)await expect(frame).toHaveAttribute('tabindex','0');
  else await expect(frame).not.toHaveAttribute('tabindex',/./);
  expect(await svg.evaluate(el=>el.outerHTML)).toBe(original);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await expect(page).toHaveURL(url);
});
