/* Optional integration check. Run with playwright-core on NODE_PATH and Chrome installed. */
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const entry=pathToFileURL(path.join(__dirname,'index.html')).href;
const key='boopland:four-season-bonsai:1';
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
const sizes=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
(async()=>{
 const start=Date.now(),browser=await chromium.launch({channel:'chrome',headless:true});
 const errors=[],layout=[];
 try{
   console.log(browser.version(),os.version(),process.version);
   async function setup(touch,language,dim){
     const page=await browser.newPage({viewport:{width:dim[0],height:dim[1]},hasTouch:touch});
     page.setDefaultTimeout(6000);
     page.on('pageerror',e=>errors.push(e.message));
     page.on('requestfailed',r=>{if(r.frame().url().includes('four-season-bonsai'))errors.push(path.basename(r.url())+' '+r.failure().errorText);});
     await page.goto(entry+'?lang='+language);
     return page;
   }
   const touch=await setup(true,'zh-CN',sizes[2]);
   const tap=sel=>touch.locator(sel).tap();
   const read=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   const button=a=>'[data-action="'+a+'"]';
   const current=async p=>(await read(p)).record;
   async function point(p,id){
     return p.evaluate(([id,k])=>{
       const cv=document.querySelector('#tree');
       const m=Bonsai.shape(Bonsai.play(JSON.parse(localStorage.getItem(k)).record));
       const f=Ink.frame(m,cv.clientWidth,cv.clientHeight),v=m.byId.get(id),box=cv.getBoundingClientRect();
       return {x:box.x+f.x+f.scale*v.mx,y:box.y+f.y+f.scale*v.my};
     },[id,key]);
   }
   await tap(button('light0'));await tap('#grow');await tap('#grow');
   await touch.waitForSelector('dialog[open]');
   assert.deepEqual((await read(touch)).seals,[0]);
   await tap(button('save'));assert.equal((await read(touch)).album.length,1);
   for(const [id,width,height] of [['portrait',1440,2560],['wide',2560,1440]]){
     const waiting=touch.waitForEvent('download');await tap(button(id));
     const file=await waiting,bytes=fs.readFileSync(await file.path());
     assert.equal(bytes.readUInt32BE(16),width);assert.equal(bytes.readUInt32BE(20),height);await file.delete();
   }
   await tap(button('replay'));await touch.waitForTimeout(1100);
   if(await touch.locator('#slider').inputValue()==='1')await tap('#play');
   await touch.locator('#slider').press('End');assert.equal(await touch.locator('#slider').inputValue(),'2');
   await tap('#close');await tap('#wire');
   const session=await touch.context().newCDPSession(touch),p=await point(touch,4);
   for(let i=0;i<=6;i++){
     await session.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i===6?'touchEnd':'touchMove',touchPoints:i===6?[]:[{x:p.x+i*7,y:p.y}]});
   }
   assert.equal((await current(touch)).steps.at(-1)[0],'wire');
   await touch.waitForTimeout(450);
   await tap('#cut');
   const q=await point(touch,5);
   await touch.waitForTimeout(100);
   await touch.touchscreen.tap(q.x,q.y);
   await tap(button('confirm'));
   assert.equal((await current(touch)).steps.at(-1)[0],'cut');
   await tap('#undo');assert.equal((await current(touch)).steps.length,3);
   await tap('#pot');await tap(button('pot3'));
   const before=await current(touch);await touch.reload();assert.deepEqual(await current(touch),before);
   await tap('#species');await tap(button('species2'));await tap(button('yes'));
   await tap('#task');await tap(button('job-1'));await tap('#grow');await tap('#save');
   assert.equal((await read(touch)).album.length,2);
   await tap(button('album'));await tap(button('work1'));await tap(button('resume'));await tap(button('yes'));
   assert.equal((await current(touch)).steps.length,2);
   await tap('#album');await tap(button('work0'));await tap(button('remove'));await tap(button('yes'));
   assert.equal((await read(touch)).album.length,1);
   await tap('#close');await tap('#task');await tap(button('job5'));
   console.log('touch, wire, cut, undo, reload, gallery, replay and PNG passed',Date.now()-start);
   for(const lang of languages){
     await touch.evaluate(l=>BooplandI18n.setLanguage(l),lang);
     assert.match(await touch.locator('#back').getAttribute('href'),new RegExp('lang='+lang));
     assert.equal((await current(touch)).steps.length,2);
     for(const [width,height] of sizes){
       await touch.setViewportSize({width,height});
       const failures=await touch.evaluate(async()=>{
         const $=id=>document.getElementById(id);
         const wait=()=>new Promise(resolve=>requestAnimationFrame(resolve));
         const issues=[];
         for(const action of ['light','cut','wire']){
           $(action).click();await wait();
           for(const node of document.querySelectorAll('main button,main a,h1,#stage')){
             const box=node.getBoundingClientRect();
             if(box.left<-.1||box.top<-.1||box.right>innerWidth+.1||box.bottom>innerHeight+.1||
               (node.id==='stage' && box.height<110)||node.scrollWidth>node.clientWidth+2)
               issues.push([action,node.id||node.nodeName,box.width,box.height,box.bottom]);
           }
         }
         for(const name of ['help','task','species','album']){
           $(name).click();const d=document.querySelector('dialog');
           if(d.scrollWidth>d.clientWidth+1 || !d.open || d.innerText.includes('bonsai.'))issues.push(name);
           d.close();
         }
         if(document.body.innerText.includes('bonsai.')||document.documentElement.scrollHeight>innerHeight)issues.push('body');
         return issues;
       });
       if(failures.length)layout.push([lang,width,height,failures]);
     }
   }
   console.log('language/layout',layout.length,JSON.stringify(layout.slice(0,5)),Date.now()-start);
   const desktop=await setup(false,'de',sizes[7]);
   const click=sel=>desktop.locator(sel).click();
   await click('#task');await click(button('job-1'));
   await click('#species');await click(button('species1'));await click(button('yes'));
   await click(button('light2'));await click('#grow');
   await click('#wire');
   const v=await point(desktop,4);
   await desktop.mouse.move(v.x,v.y);await desktop.mouse.down();
   await desktop.mouse.move(v.x-56,v.y,{steps:6});await desktop.mouse.up();
   assert.equal((await current(desktop)).steps.at(-1)[0],'wire');
   await click('#cut');await desktop.locator('#tree').press('ArrowDown');await desktop.locator('#tree').press('Enter');
   assert.equal((await current(desktop)).steps.at(-1)[0],'cut');
   await click('#undo');await click('#save');await click('#close');
   await desktop.emulateMedia({reducedMotion:'reduce'});
   const perf=await desktop.evaluate(async()=>{
     const durations=[];
     for(let i=0;i<100;i++){
       const t=performance.now();
       document.getElementById('grow').click();
       durations.push(performance.now()-t);
       await new Promise(r=>requestAnimationFrame(r));
     }
     durations.sort((a,b)=>a-b);
     return {median:durations[50],p95:durations[95],max:durations[99]};
   });
   const after=await current(desktop);
   await desktop.reload();assert.deepEqual(await current(desktop),after);
   await desktop.locator('#back').click();await desktop.waitForURL(/games\.html\?lang=de/);
   await desktop.waitForLoadState('networkidle');await desktop.goBack();assert.deepEqual(await current(desktop),after);
   console.log('100 grow tasks (ms)',perf,'total ms',Date.now()-start,'errors',errors);
   assert.deepEqual(errors,[]);assert.deepEqual(layout,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
