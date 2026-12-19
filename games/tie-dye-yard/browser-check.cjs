// NODE_PATH must contain playwright-core. Run with node browser-check.cjs.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict'),os=require('node:os'),fs=require('node:fs');
const D=require('./dye');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const since=Date.now(), errors=[];
 try{
   console.log(os.version(),browser.version(),new Date().toISOString());
   const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
   p.setDefaultTimeout(5000);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
   const url=process.env.DYE_URL||pathToFileURL(__dirname+'/index.html').href;
   const click=sel=>p.locator(sel).click(),tap=sel=>p.locator(sel).tap();
   const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('boopland:tie-dye-yard:v1')));
   const cloth=async()=>{const s=await state();return s.drafts[s.id].d};
   const place=async(q,touch=false)=>{
     const r=await p.locator('#marks').boundingBox();
     await (touch?p.touchscreen.tap(r.x+r.width*q.x,r.y+r.height*q.y):p.mouse.click(r.x+r.width*q.x,r.y+r.height*q.y));
   };
   const check=async(label)=>{
     const bad=await p.evaluate(()=>{
       const bad=[];
       if(document.documentElement.scrollHeight>innerHeight+2||document.documentElement.scrollWidth>innerWidth+2)bad.push('document');
       for(const b of document.querySelectorAll('main button,main a,#marks')){
         const r=b.getBoundingClientRect();if(!r.width)continue;
         if(r.bottom>innerHeight+1||r.right>innerWidth+1||r.y<0||r.x<0||b.scrollWidth>b.clientWidth+2)bad.push([b.id||b.textContent,Math.round(r.bottom),b.scrollWidth-b.clientWidth]);
       }
       return bad;
     });
     assert.deepEqual(bad,[],label+' '+JSON.stringify(bad));
   };
   await p.goto(url+'?lang=zh-CN');
   const live=()=>p.locator('#live').evaluate(c=>c.toDataURL());
   const white=await live();
   assert(await p.locator('#finger').isVisible());
   assert.equal(await p.locator('#tools button').count(),0);
   await tap('#marks');assert.deepEqual((await cloth()).ties,D.recipe(0).ties);
   const trial=await live();assert.notEqual(white,trial);
   assert.equal((await cloth()).base,-1);
   await tap('#mine');assert.equal(await p.locator('.compare canvas').count(),2);await tap('#close');
   await tap('[data-color="2"]');assert.notEqual(await live(),trial);
   assert(await p.locator('#open').isHidden());
   await tap('[data-color="0"]');assert.equal(await live(),trial);
   await tap('#undo');assert.equal((await cloth()).base,2);
   await tap('#hint');await tap('#open');assert.equal((await state()).best[0],0);
   await tap('#next');await tap('[data-color="0"]');await tap('#open');assert.equal((await state()).best[0],100);
   await tap('#save');await p.reload();assert(await p.locator('#finish').isVisible());
   await tap('#book');await tap('.gallery button');await tap('article .pair button:first-child');
   assert.deepEqual(await cloth(),D.recipe(0));await tap('#undo');assert.deepEqual(await cloth(),D.blank());
   await tap('#redo');await tap('#clear');await tap('[data-tool=drop]');await place({x:.3,y:.6},true);
   await tap('#daily');await tap('[data-tool=dip]');await tap('[data-color="3"]');await tap('#open');
   console.log('daily', (await state()).id,await p.textContent('#ribbon'));
   await tap('#free');assert.equal((await cloth()).drops.length,1);
   await tap('#open');const [download]=await Promise.all([p.waitForEvent('download',{timeout:30000}),tap('#png')]);
   const png=fs.readFileSync(await download.path());assert.equal(png.readUInt32BE(16),2048);assert.equal(png.readUInt32BE(20),2048);
   console.log('touch, retry, gallery, reload, daily, PNG',png.length);
   await tap('#edit');await tap('#clear');await tap('[data-tool=tie]');
   await p.focus('#marks');await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');
   assert.equal((await cloth()).ties.length,1);
   await click('#orders');await click('[data-order="2"]');
   const start=Date.now();
   const phone=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
   for(let i=1;i<36;i++){
     const [width,height]=phone[(i-1)%9],s=D.recipe(i);await p.setViewportSize({width,height});await p.waitForTimeout(55);
     await check('start '+i);
     if(i<=2){
       assert(await p.locator('#finger').isVisible());
       await click('#hint'); // Solve manually as well as exercising the guided introduction.
     }
     if(s.fold){await click('[data-tool=fold]');await click('[data-fold="'+s.fold+'"]')}
     await click('[data-tool=tie]');
     for(const q of s.ties){await click('[data-size="'+D.radii.tie.indexOf(q.r)+'"]');await place(q)}
     await click('[data-tool=dip]');await click('[data-color="'+s.base+'"]');
     if(s.drops.length){
       await click('[data-tool=drop]');await check('drop '+i);
       for(const q of s.drops){await click('[data-size="'+D.radii.drop.indexOf(q.r)+'"]');await click('[data-color="'+q.c+'"]');await place(q)}
     }
     await click('#open');await check('result '+i);
     const grade=(await state()).best[i];
     if(grade!==100)console.log(i,s,await cloth());
     assert.equal(grade,100);
     if(i%6===5)console.log('order',i+1,grade,Math.round((Date.now()-start)/100)/10);
     if(i!==35)await click('#next');
   }
   console.log('continuous play ms',Date.now()-start);
   await click('#edit');await click('#hint');await click('#clear');
   assert(await p.locator('[data-fold="5"].suggest').isVisible());await click('#hint');
   for(const l of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
     await p.evaluate(l=>BooplandI18n.setLanguage(l),l);
     assert((await p.locator('a').getAttribute('href')).includes('lang='+l));
     for(const [width,height] of [phone[0],phone[3]]){
       await p.setViewportSize({width,height});await p.waitForTimeout(40);
       await check(l+width);await click('[data-tool=drop]');await check(l+width+' drop');
       await click('[data-tool=fold]');await check(l+width+' fold');
       await click('#help');assert(await p.locator('article p').count()===3);await click('#close');
     }
   }
   await p.setViewportSize({width:390,height:844});
   await tap('#free');await tap('[data-tool=fold]');
   const progress=()=>p.locator('#progress').evaluate(el=>el.valueAsNumber);
   const pictures=new Set();
   for(let i=0;i<7;i++){
     await tap('[data-fold="'+i+'"]');
     assert.equal(await p.locator('#progress').isVisible(),i!==6);
     if(i!==6)assert.equal(await progress(),100);
     pictures.add(await p.locator('#paint').evaluate(c=>c.toDataURL()));
   }
   assert.equal(pictures.size,7);
   await tap('[data-fold="3"]');
   const design=await cloth();
   await p.focus('#marks');await p.keyboard.press('ArrowLeft');assert.equal(await progress(),95);
   const r=await p.locator('#marks').boundingBox();
   await p.mouse.move(r.x+r.width*.8,r.y+r.height*.5);await p.mouse.down();
   await p.mouse.move(r.x+r.width*.5,r.y+r.height*.5,{steps:4});await p.mouse.up();
   assert(Math.abs(await progress()-50)<2);
   await tap('#replay');
   await p.waitForFunction(()=>document.querySelector('#progress').valueAsNumber<95);
   await p.waitForFunction(()=>document.querySelector('#progress').valueAsNumber===100);
   assert.deepEqual(await cloth(),design);
   await p.emulateMedia({reducedMotion:'no-preference'});
   await tap('[data-fold="5"]');
   await p.waitForFunction(()=>document.querySelector('#progress').valueAsNumber>5);
   assert(await progress()<100);
   await tap('[data-tool=tie]');await place({x:.2,y:.2},true);
   assert((await cloth()).ties.some(q=>Math.abs(q.x-.2)<.01&&Math.abs(q.y-.2)<.01));
   console.log('all locales, folds, scrubbing, replay and interruption; elapsed ms',Date.now()-since,'errors',errors);assert.deepEqual(errors,[]);
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
