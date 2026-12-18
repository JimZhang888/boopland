'use strict';
// Optional regression test. Requires playwright-core and locally installed Chrome.
// Set RAIL_SHOTS to an existing directory for screenshots. No files by default.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const url=pathToFileURL(path.join(__dirname,'index.html')).href;
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('requestfailed',r=>errors.push(r.url()));
    const shot=name=>process.env.RAIL_SHOTS?p.screenshot({path:path.join(process.env.RAIL_SHOTS,name+'.png')}):null;
    await p.goto(url+'?lang=zh-CN');
    await shot('start');
    const test=async()=>{
p.setDefaultTimeout(2600);
const start=Date.now(), reqs=[];
p.on('requestfailed',r=>reqs.push(r.url()));
console.log(await browser.version(),process.platform);
const click=s=>p.locator(s).click();
const tap=s=>p.locator(s).tap();
const done=()=>p.waitForSelector('#sheet [data-do=replay]');
const step=()=>p.waitForFunction(()=>!document.querySelector('#undo').disabled&&document.querySelector('#replay').disabled===false);
async function action(target,quantity,mobile){
 const press=mobile?tap:click;
 if(target!=null)await press('[data-track="'+target+'"]');
 if(quantity!=null)await press('[data-qty="'+quantity+'"]');
 await press('#go');
 await step();
}
const choose=async no=>{
 await click('#levels');
 const c=Math.floor((no-1)/12);
 for(let j=0;j<6;j++){
  if(await p.locator('[data-id="'+(no-1)+'"]').count())break;
  await click('[data-do=next]');
 }
 await click('[data-id="'+(no-1)+'"]')
}
await tap('[data-track="1"]');
console.log('empty', await p.locator('#guide').textContent());
await tap('[data-track="0"]'); await tap('#go'); await step();
await p.reload();await shot('coupled');
console.log('reload',await p.locator('#stats').textContent());
await tap('#undo');
await action(null,null,true);await action(null,null,true);await done();await shot('win');
await click('[data-do=replay]');await done();
await click('[data-do=next]');
await p.emulateMedia({reducedMotion:'reduce'});
await choose(13);await action(1,2,true);await action(2,-2,true);await done();
console.log('13',await p.locator('#sheet').innerText());await click('[data-do=close]');
await choose(36);
for(const no of [36,72]){
 if(no===72){await choose(no);await p.setViewportSize({width:1280,height:720})}
 for(let j=0;j<16;j++){
  await click('#hint');await action(null,null,no===36);
  if(await p.locator('dialog').isVisible())break;
 }
 assert(await p.locator('dialog').isVisible()); console.log(no,await p.locator('#sheet').innerText());
 await click('[data-do=reset]');
}
await click('#hint');await action();await click('#reset');await click('[data-do=reset]');
await click('#levels');await click('#daily');console.log('daily',await p.locator('#stats').textContent());
await click('#hint');await action();
const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const dims=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
for (const [w,h] of dims){
 await p.setViewportSize({width:w,height:h});
 for (const lang of langs){
  const check=await p.evaluate(lang=>{
    BooplandI18n.setLanguage(lang);
    const errors=[];
    const doc=document.documentElement;
    if(doc.scrollHeight>innerHeight||doc.scrollWidth>innerWidth)errors.push('doc '+doc.scrollWidth+'x'+doc.scrollHeight);
    document.querySelectorAll('button:not(dialog *),#order,#guide,#station,header,a').forEach(b=>{
      const rect=b.getBoundingClientRect();
      if(rect.bottom>innerHeight+.1||rect.right>innerWidth+.1||rect.top<-.1||rect.left<-.1||b.scrollWidth>b.clientWidth+2)errors.push(b.id||b.innerText);
    });
    if(!document.querySelector('a').href.endsWith('lang='+lang))errors.push('lang');
    return errors
  },lang);
  assert.deepEqual(check,[],w+' '+h+' '+lang)
  if(w===568&&lang==='fr'||w===320&&lang==='de')await shot(String(w));
  await p.locator('#help').evaluate(b=>b.click());
  assert(await p.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
  await p.keyboard.press('Escape')
 }
}
await p.setViewportSize({width:568,height:320});
await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN'));
await tap('#hint');await action(null,null,true);
console.log('short',await p.locator('#stats').textContent());
await p.setViewportSize({width:768,height:1024});await tap('#undo');
await p.setViewportSize({width:1920,height:1080});await click('#hint');await action();
console.log('done',Date.now()-start,reqs)
};
    await test();
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
