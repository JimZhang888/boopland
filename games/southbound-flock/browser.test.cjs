/* Optional Playwright check. Requires playwright-core and a local Chrome.
   Run with node browser.test.cjs. Set SHOTS=1 only when reviewing screenshots. */
'use strict';
const {chromium}=require('playwright-core');
const {strict:assert}=require('node:assert');
const path=require('node:path'), fs=require('node:fs'),url=require('node:url'),http=require('node:http');
const F=require('./flight.js'), {run}=require('./bot.cjs');
const root=path.resolve(__dirname,'../..');
const key='boopland.southbound.1';
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
const sizes=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json','.webp':'image/webp','.png':'image/png'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const f=path.resolve(root,'.'+pathname);
 if(!f.startsWith(root+path.sep)||!types[path.extname(f)]||!fs.existsSync(f)){
  res.writeHead(404);return res.end();
 }
 res.setHeader('Content-Type',types[path.extname(f)]);fs.createReadStream(f).pipe(res);
});
async function test(){
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const started=Date.now(),errors=[];
 console.log('Chrome',b.version(),process.platform);
 const file=url.pathToFileURL(path.join(__dirname,'index.html')).href;
 const base='http://127.0.0.1:'+server.address().port+'/games/southbound-flock/index.html';
 const create=async(touch,width,height,timezoneId)=>{
  const context=await b.newContext({hasTouch:touch,isMobile:touch,viewport:{width,height},timezoneId});
  const p=await context.newPage();
  p.setDefaultTimeout(3500);
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('requestfailed',r=>{if(!r.failure().errorText.includes('ABORTED'))errors.push(r.url())});
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  return p;
 };
 const action=a=>'[data-act="'+a+'"]', bird=i=>'.bird[data-id="'+i+'"]';
 const state=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const snap=async(p,name)=>{if(process.env.SHOTS)await p.screenshot({path:path.join(__dirname,'_'+name+'.png')})};
 const setLang=(p,l)=>p.evaluate(l=>BooplandI18n.setLanguage(l),l);
 let p=await create(true,390,844);
 const matrix=async name=>{
   const saved=p.viewportSize(),old=await p.evaluate(()=>BooplandI18n.language);
   const snapshot=await state(p);
   for(const [width,height] of [[320,568],[568,320]]){
    await p.setViewportSize({width,height});
    for(const lang of languages){
     await setLang(p,lang);
     const ok=await p.evaluate(()=>{
       const d=document.querySelector('[aria-labelledby=heading]');
       const bad=v=>/undefined|NaN|\\{names\\}/.test(v);
       return d.scrollWidth<=d.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight&&!bad(document.body.textContent)&&new URL(document.querySelector('#home').href).searchParams.get('lang')===document.documentElement.lang;
     });
     assert.ok(ok,name+' '+width+' '+lang);assert.deepEqual(await state(p),snapshot);
     if(lang==='fr'&&width===568)await snap(p,'fr'+name);
    }
   }
   await p.setViewportSize(saved);await setLang(p,old);
   await p.waitForTimeout(400);
 };
 let click=sel=>p.tap(sel);
 await p.goto(file+'?lang=zh-CN');
 await snap(p,'start');
 await click(bird(1));await click(bird(0));
 assert.deepEqual((await state(p)).s.order,[1,0,2,3,4]);
 await p.waitForTimeout(390);
 await click('#meal');await click(bird(4));assert.equal((await state(p)).s.meal,4);
 await p.reload();
 assert.equal((await state(p)).s.meal,4);
 await click('#meal');
 await click('#guide');await snap(p,'guide');await click('#close');
 await click('#aid');await click(action('close'));assert.equal((await state(p)).s.kit,1);
 await click('#log');await click(action('retry'));await click(action('close'));
 assert.equal((await state(p)).s.order[0],1);
 await click('#log');await click(action('retry'));await click(action('start'));
 for(let i=0;i<8;i++){
   await click('#go');await p.waitForTimeout(380);
   if(await p.locator(action('force')).isVisible())break;
   if(await p.locator(action('camp')).isVisible()){
    await p.tap('.options button:first-child');await click(action('camp'));
   }
 }
 await matrix('danger');await click(action('close'));await click('#go');await click(action('force'));
 assert.equal((await state(p)).s.phase,'lost');
 await snap(p,'lost');await matrix('lost');
 await click(action('retry'));assert.equal((await state(p)).s.leg,0);
 console.log('file touch, meal, reload, risk, loss, retry OK');
 await p.close();
 for(const route of ['high','low']){
  const touch=route==='high';
  // Local day differs from UTC on both sides of midnight.
  p=await create(touch,touch?390:1280,touch?844:720,touch?'Asia/Shanghai':'America/Los_Angeles');
  click=sel=>touch?p.tap(sel):p.click(sel);
  await p.clock.setFixedTime(new Date(touch?'2026-12-18T17:00:00Z':'2026-12-19T06:00:00Z'));
  await p.goto((touch?file:base)+'?lang='+(touch?'zh-CN':'en'));
  if(!touch){
    const pos=async i=>{const r=await p.locator(bird(i)).boundingBox();return [r.x+r.width/2,r.y+r.height/2]};
    const swap=async()=>{const a=await pos(3),b=await pos(1);await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:6});await p.mouse.up();await p.waitForTimeout(400)};
    await swap();assert.deepEqual((await state(p)).s.order,[0,3,2,1,4]);await swap();
  }
  await click('#log');await click(action('daily'));
  const seed=(await state(p)).s.seed,bot=run(seed,route,'craft');
  assert.equal(seed,touch?20261219:20261218);assert.equal(bot.s.phase,'won');
  for(const [i,[[a,c],soar,rescue,feed,road]] of bot.moves.entries()){
   if(a!==-1&&a!==c){await click(bird(a));await click(bird(c));await p.waitForTimeout(385)}
   if(soar)await click('#up');
   if(rescue){await click('#aid');await click(action('recover'))}
   if(feed!=null){await click('#meal');await click(bird(feed))}
   const prior=await state(p),forecast=F.preview(prior.s);
   assert.equal(forecast.failed.length,0,'leg '+i+JSON.stringify(prior));
   if(i===5){
    await p.reload();assert.deepEqual(await state(p),prior);
    const other=await p.context().newPage();await other.goto('about:blank');await other.close();
   }
   if(i===7){await snap(p,route+'play');if(touch)await matrix('flight')}
   await click('#go');
   await p.waitForTimeout(378);
   const cur=(await state(p)).s;
   assert.deepEqual(cur.energy,forecast.energy);assert.equal(cur.leg,i+1);
   if(road!=null){
     await click(action('road'+road));
     if(i===2){await snap(p,route+'fork');if(touch)await matrix('fork')}
     await click(action('camp'));
   }
  }
  const result=await state(p);
  assert.equal(result.stats.wins,1);assert.equal(result.stats.best,result.s.km);
  assert.deepEqual(result.s,{...bot.s,daily:true});
  await snap(p,route+'won');if(touch)await matrix('won');
  await p.reload();assert.equal(await p.locator('dialog[aria-labelledby=heading]').isVisible(),true);
  console.log('won',route,JSON.stringify(result));
  await click(action('random'));assert.equal((await state(p)).s.daily,false);
  if(touch)await p.close();
 }
 let issues=[];
 const layout=async label=>{
   const issue=await p.evaluate(()=>{
     const errs=[],W=innerWidth,H=innerHeight;
     const dialog=document.querySelector('dialog');
     if(document.documentElement.scrollWidth>W||document.documentElement.scrollHeight>H)errs.push('doc '+document.documentElement.scrollHeight);
     if(dialog.open&&dialog.scrollWidth>dialog.clientWidth+1)errs.push('dialogX');
     for(const e of document.querySelectorAll('#actions button,button.bird,.pill,#hints,#go,#status,#skies,.sky,header>*')){
       const r=e.getBoundingClientRect();
       if(r.left<-.5||r.right>W+.5||r.top<-.5||r.bottom>H+.5)errs.push(e.id||e.className);
       if(e.matches('#go,#actions button,.sky')&&e.scrollWidth>e.clientWidth+1)errs.push('x:'+e.id);
     }
     const hint=document.querySelector('#hints').getBoundingClientRect();
     if(hint.bottom>document.querySelector('#actions').getBoundingClientRect().top+1)errs.push('hintOverlap');
     if(new URL(document.querySelector('a').href).searchParams.get('lang')!==document.documentElement.lang)errs.push('lang');
     if(/undefined|\{names\}/.test(document.body.textContent))errs.push('text');
     return errs;
   });
   if(issue.length)issues.push([label,...issue]);
 };
 await p.emulateMedia({reducedMotion:'reduce'});
 for(const [width,height] of sizes){
   await p.setViewportSize({width,height});
   for(const lang of languages){
     const id=lang+' '+width;
     await setLang(p,lang);
     await layout(id);
     if(width===320||width===568){
       await p.locator(bird(1)).evaluate(n=>n.click());await layout('select '+id);
       await p.locator(bird(1)).evaluate(n=>n.click());
       for(const name of ['guide','log','aid']){
         await p.locator('#'+name).evaluate(n=>n.click());await layout(name+' '+id);
         await p.locator('#close').evaluate(n=>n.click());
       }
       if(lang==='de')await snap(p,'de'+width);
     }
   }
 }
 await p.setViewportSize({width:320,height:568});
 await p.evaluate(()=>document.querySelector('#go').click());
 const before=await state(p);
 for(const lang of languages){await setLang(p,lang);await layout('leg2 '+lang);assert.deepEqual(before,await state(p))}
 await p.click('#home');await p.waitForURL(u=>u.pathname.endsWith('/games.html')&&u.searchParams.get('lang')===languages.at(-1));
 await p.goBack();await p.waitForLoadState('load');assert.equal((await state(p)).s.leg,1);
 console.log('issues',JSON.stringify(issues),'errors',errors,'elapsed',(Date.now()-started)/1000);
 assert.deepEqual(issues,[]);assert.deepEqual(errors,[]);
 }finally{await b.close()}
}
server.listen(0,'127.0.0.1',()=>test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()));