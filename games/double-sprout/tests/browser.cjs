'use strict';
// Run with NODE_PATH pointing at the directory containing playwright-core.
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
const S=require('../engine.js'),book=require('../levels.js');
const address=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const locales=['zh-CN',...Object.keys(require('../catalog-entry.json').locales)];
assert.equal(locales.length,14);
const sizes=[[320,568],[360,640],[375,667],[390,844],[430,932],[568,320],[667,375],[844,390],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080],[852,592],[700,680],[539,560]];
const failures=[];
const watch=p=>{
  p.on('pageerror',e=>failures.push(e.stack||String(e)));
  p.on('requestfailed',r=>failures.push([r.url(),r.failure()]));
  p.on('console',m=>{if(m.type()==='error')failures.push(m.text());});
  p.setDefaultTimeout(4500);
};
const saved=p=>p.evaluate(()=>JSON.parse((window.BooplandFeed?.storage??localStorage).getItem('boopland.doubleSprout.v1')));
const key=p=>async k=>p.keyboard.press(k);
async function survey(page,state) {
  for(const [width,height] of sizes) {
    await page.setViewportSize({width,height});
    const problems=await page.evaluate(languages=>{
      const issues=[];
      const record=(lang,info)=>issues.push([lang,info]);
      for(const lang of languages) {
        BooplandI18n.setLanguage(lang,false);
        const back=new URL(document.querySelector('.topbar a').href);
        if(document.documentElement.lang!==lang||back.searchParams.get('lang')!==lang)record(lang,['language or back link']);
        const board=document.getElementById('board').getBoundingClientRect();
        const root=document.documentElement;
        if(root.scrollWidth>innerWidth+1||root.scrollHeight>innerHeight+1)record(lang,['scroll',root.scrollWidth,root.scrollHeight]);
        if(board.width<208||board.height<231)record(lang,['board',board.width,board.height]);
        const elems=[...document.querySelectorAll('#garden button,#garden a,#garden p,#garden h1,#points,#target,#queue')];
        for(const el of elems) {
          const box=el.getBoundingClientRect();
          if(!box.width)continue;
          const name=el.id||el.textContent||el.className;
          if(box.top<0 || box.bottom>innerHeight+.5 || box.left<0 || box.right>innerWidth+.5)record(lang,['offscreen',name]);
          if(el.matches('button,a')&&(box.width<43.9||box.height<43.9)) record(lang,['tiny',name,box.width,box.height]);
          if(el.matches('button,h1,p') && el.scrollWidth>el.clientWidth+1) record(lang,['text clipped',name,el.scrollWidth,el.clientWidth]);
          if(el.innerText?.match(/doubleSprout\.|{\w+}/))record(lang,['translation',name]);
        }
        for(const [a,b] of [['.topbar','.tracker'],['.tracker','.tray'],['.tray','#message'],['#message','.tools']]) {
          if(document.querySelector(a).getBoundingClientRect().bottom>document.querySelector(b).getBoundingClientRect().top+.5) record(lang,['overlap',a,b]);
        }
      }
      return issues;
    },locales);
    if(problems.length)failures.push([state,width,height,problems]);
  }
  console.log('Survey',state,sizes.length*locales.length,'views.');
}
async function choose(p,tab,i) {
  await p.locator('#menu').click();
  await p.locator('.tabs button').nth(tab).click();
  if(tab===2) await p.locator('#contents .primary').click();
  else await p.locator('.level-grid button').nth(i).click();
}
async function layouts(b){
  const p=await b.newPage({reducedMotion:'reduce'});watch(p);
  await p.goto(address+'?lang=zh-CN');
  await p.evaluate(()=>document.fonts.ready);
  await survey(p,'new');
  await choose(p,1,23);
  await survey(p,'twin');
  const [base,...edit]=book.pairs[11], twin=S.parse(base);
  for(const k of S.solve(S.modified(twin,...edit)).route)await p.keyboard.press(k);
  await p.locator('#twin').click();
  for(const k of S.solve(twin).route)await p.keyboard.press(k);
  assert(await p.locator('.routes').isVisible());
  await survey(p,'comparison');
  await choose(p,0,47);
  await survey(p,'winter');
  for(const k of S.solve(S.parse(book.campaign[47])).route)await p.keyboard.press(k);
  await survey(p,'done');
  for(const [width,height] of [[320,568],[568,320],[390,844],[1024,768]]) {
    await p.setViewportSize({width,height});
    for(const lang of locales){
      await p.evaluate(l=>BooplandI18n.setLanguage(l,false),lang);
      for(const name of ['help','menu','journal']){
        const issue=await p.evaluate(name=>{
          document.getElementById(name).click();
          const sheet=document.getElementById('sheet'), rect=sheet.getBoundingClientRect();
          const bad=rect.bottom>innerHeight || rect.top<0 || sheet.scrollWidth>sheet.clientWidth+2;
          sheet.scrollTop=sheet.scrollHeight;
          const close=document.getElementById('dismiss').getBoundingClientRect();
          const ok=close.top>=0 && close.bottom<=innerHeight;
          sheet.close();
          return bad||!ok?[rect.width,rect.height,sheet.scrollWidth,sheet.clientWidth]:null;
        },name);
        if(issue) failures.push([name,lang,width,height,issue]);
      }
    }
  }
  await p.close();
}
async function input(b) {
  const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844},deviceScaleFactor:2});
  watch(p);await p.goto(address+'?lang=zh-CN');const press=key(p);
  const spots=p.locator('#spots button');
  await spots.nth(1).tap();
  assert.equal((await saved(p)).paths['0-0'],'2');
  await spots.nth(1).tap();
  assert.equal((await saved(p)).records['0-0'],3);
  await p.locator('#undo').tap();assert.equal(await p.locator('#points').innerText(),'2');
  await p.reload();assert.equal(await p.locator('#points').innerText(),'2');
  await p.locator('#reset').tap();
  const r=await p.locator('#spots').boundingBox();
  await p.mouse.move(r.x+8,r.y+8);await p.mouse.down();
  await p.mouse.move(r.x+r.width*.37,r.y+r.height*.7);await p.mouse.up();
  assert.equal((await saved(p)).paths['0-0'],'2');
  await p.mouse.down();await p.mouse.move(1,5);await p.mouse.up();assert.equal((await saved(p)).paths['0-0'],'2');
  await press('2');await p.locator('#next').tap();assert.equal((await saved(p)).id,1);
  await choose(p,1,0);
  await press('2');assert(!('1-0' in (await saved(p)).paths));
  assert.match(await p.locator('#message').innerText(),/地下/);
  await press('1');assert.equal(await p.locator('#points').innerText(),'3');
  await p.locator('#hint').tap();assert.match(await p.locator('#message').innerText(),/撤回 1/);
  await p.locator('#twin').tap();for(const k of '1214')await press(k);
  assert.equal((await saved(p)).records['1-1'],3);
  await p.locator('#twin').tap();assert.equal(await p.locator('#points').innerText(),'3');
  await press('z');await press('h');assert.match(await p.locator('#message').innerText(),/3 号/);
  for(const k of '3214')await press(k);
  assert.equal((await saved(p)).records['1-0'],3);
  assert.equal(await p.locator('#points').innerText(),'10');
  for(const name of ['help','journal','menu']){
    await p.locator('#'+name).tap();
    assert(await p.locator('#sheet').isVisible());
    await p.evaluate(()=>BooplandI18n.setLanguage('de',false));await press('Escape');
    await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN',false));
    assert.equal(await p.locator('#points').innerText(),'10');
  }
  await press('r');
  await press('ArrowRight');await press('ArrowRight');await press('ArrowRight');await press('Enter');
  assert.equal((await saved(p)).paths['1-0'],'3');
  const baseline=await saved(p);
  for(let i=0;i<2;i++) {
    await p.goto(address+'?lang=fr&random=1');
    if(i)await p.reload();
    const start=await saved(p);assert.equal(start.mode,0);assert.deepEqual(start.records,{});
    assert(start.id>=0&&start.id<48);
    assert.match(await p.locator('a.round').getAttribute('href'),/lang=fr/);
    await press(S.solve(S.parse(book.campaign[start.id])).route[0]);
    assert.equal(Object.keys((await saved(p)).paths).length,1);
    await p.locator('#help').tap();assert.match(await p.locator('#contents').textContent(),/Session en cours/);await press('Escape');
    await p.goto(address+'?lang=zh-CN');
    assert.deepEqual(await saved(p),baseline);
  }
  await choose(p,2);
  for(let i=0;i<3;i++){
    const d=await saved(p);assert.equal(d.id,i);assert.equal(d.mode,2);
    for(const k of S.solve(S.daily(d.day+i*218525)).route)await press(k);
    assert.equal((await saved(p)).round,i+1);
    await p.locator('#next').tap();
  }
  await p.reload();assert.equal((await saved(p)).round,3);
  await p.close();
  console.log('Touch, drag/release/cancel, keys, hold, rollover, hints, undo, paired save, daily continuation, language and random storage verified.');
}
async function levels(b) {
  const p=await b.newPage({reducedMotion:'reduce'});watch(p);
  await p.goto(address+'?lang=zh-CN');
  const progress=await p.evaluate(()=>{
    const key='boopland.doubleSprout.v1';
    for(let n=0;n<72;n++){
      const {mode,id}=JSON.parse(localStorage.getItem(key));
      if((n<48?0:1)!==mode||id!==(n<48?n:n-48)) throw Error('Level advance failed at '+n);
      const record=mode===0?Gardens.campaign[id]:Gardens.pairs[Math.floor(id/2)][0];
      let l=Sprout.parse(record);
      if(mode===1 && id%2) l=Sprout.modified(l,...Gardens.pairs[Math.floor(id/2)].slice(1));
      const best=Sprout.solve(l);
      const press=key=>document.dispatchEvent(new KeyboardEvent('keydown',{key}));
      for(const move of best.route) press(move);
      if(document.querySelector('#next').hidden || +document.querySelector('#points').innerText!==best.best) throw Error('Failed field '+n);
      press('z');
      if(!document.querySelector('#next').hidden)throw Error('Undo stopped working');
      press(best.route.at(-1));
      document.querySelector('#next').click();
    }
    return JSON.parse(localStorage.getItem(key));
  });
  assert.equal(Object.keys(progress.records).length,72);
  assert(Object.values(progress.records).every(n=>n===3));
  assert.equal(progress.mode,2);
  await p.close();
  console.log('All 72 boards completed with three stars, final move undone and replayed.');
}
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try {await Promise.all([layouts(b),input(b),levels(b)]);}
  finally {await b.close();console.log(JSON.stringify(failures));}
  assert.equal(failures.length,0);
})().catch(e=>{console.error(e);process.exitCode=1;});
