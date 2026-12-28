'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const playwrightPath = process.env.PLAYWRIGHT_MODULE || 'D:/boopland/.qa/p4art/node_modules/playwright-core';
const { chromium } = require(playwrightPath);
const base = pathToFileURL(path.join(__dirname, 'index.html')).href;
const shots = process.env.CARD_QA || path.resolve(__dirname,'../../..','.qa/upgrade88/card-shop-notebook/legacy');
let browser;
test.before(async () => { fs.mkdirSync(shots,{recursive:true}); browser = await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--mute-audio']}); });
test.after(async () => { if(browser) await browser.close(); });
async function fresh(width=1280,height=720,lang='en') {
  const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:width<800});
  const page = await context.newPage(), errors=[];
  page.on('pageerror', e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(m.text());}); page.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));
  await page.goto(base+'?lang='+lang); await page.waitForFunction(()=>window.CardShopApp && !document.getElementById('modal-wrap').hidden);
  return {context,page,errors};
}
async function state(page){return page.evaluate(()=>window.CardShopApp.getState());}
async function visibleBounds(page,selector,withinSelector=null) {
  const box=await page.locator(selector).first().boundingBox(); assert(box,selector+' not visible');
  const vp=page.viewportSize(); assert(box.x>=-1&&box.y>=-1&&box.x+box.width<=vp.width+1&&box.y+box.height<=vp.height+1,selector+' outside viewport '+JSON.stringify(box));
  if(withinSelector){const parent=await page.locator(withinSelector).boundingBox();assert(box.y>=parent.y-1&&box.y+box.height<=parent.y+parent.height+1,selector+' clipped by '+withinSelector+' '+JSON.stringify({box,parent}));}
}
async function noOverflow(page){const r=await page.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,vw:innerWidth,vh:innerHeight}));assert(r.w<=r.vw+1&&r.h<=r.vh+1,JSON.stringify(r));}

for(const lang of ['zh-CN','de'])for(const [width,height] of [[320,568],[568,320],[1280,720]]) {
  test(`file:// ${lang} ${width}×${height}: welcome, touch controls, pack, upgrade and resume`,{timeout:60000},async()=>{
    const {context,page,errors}=await fresh(width,height,lang);
    try {
      await noOverflow(page); await visibleBounds(page,'#modal-footer .primary'); await visibleBounds(page,'#modal-footer a');
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      await page.screenshot({path:path.join(shots,`${lang}-${width}x${height}-welcome.png`)});
      if(width<800)await page.locator('[data-action="begin"]').tap();else await page.locator('[data-action="begin"]').click();
      await noOverflow(page); await visibleBounds(page,'.topbar .back'); await visibleBounds(page,'.main-action');
      for(const action of ['buy','fill','open'])await visibleBounds(page,`#panel [data-action="${action}"]`,'#panel');
      await page.screenshot({path:path.join(shots,`${lang}-${width}x${height}-shop.png`)});
      await page.locator('[data-action="select"][data-set="0"]').click();
      let s=await state(page), cash=s.cash, count=s.stock[0], price=s.prices[0];
      await page.locator('#panel [data-action="buy"]').click(); s=await state(page); assert.equal(s.cash,cash-36);assert.equal(s.stock[0],count+6);
      await page.locator('[data-action="price"][data-delta="1"]').click();assert.equal((await state(page)).prices[0],price+1);
      await page.locator('#panel [data-action="open"]').click();
      await visibleBounds(page,'#modal-footer .primary');assert.equal(await page.locator('.pack-cards svg').count(),3); s=await state(page);assert.equal(s.ledger.opened[0],1);
      await page.screenshot({path:path.join(shots,`${lang}-${width}x${height}-pack.png`)});
      await page.locator('#modal-footer [data-action="dismiss"]').click();
      await page.locator('[data-action="tab"][data-tab="album"]').click();assert.equal(await page.locator('.album-card').count(),12);
      const first=s.lastPack[0]; await page.locator(`[data-action="card"][data-card="${first}"]`).click();await page.locator('[data-action="showcase"]').click();assert.equal((await state(page)).showcase,first);
      await page.locator('[data-action="tab"][data-tab="upgrades"]').click();await page.locator('[data-action="upgrade"][data-key="table"]').click();assert.equal((await state(page)).upgrades.table,1);
      await page.locator('[data-action="tab"][data-tab="shop"]').click();await page.locator('[data-action="start"]').click();
      s=await state(page); assert.equal(s.queue.length,5); const start=s.cash;
      await visibleBounds(page,'.guest-note');
      const guestBox=await page.locator('.guest-note').boundingBox(),shelvesBox=await page.locator('.shelf-choices').boundingBox();
      assert(guestBox.y+guestBox.height<=shelvesBox.y+1,'customer details overlap shelves');
      await page.screenshot({path:path.join(shots,`${lang}-${width}x${height}-trade.png`)});
      await page.locator('[data-action="serve"]').click();s=await state(page);assert.equal(s.guest,1);assert(s.cash>=start);
      assert(!(await page.locator('#panel').innerText()).includes('undefined'));
      const saved=await state(page); await page.reload();await page.locator('[data-action="begin"]').click();assert.deepEqual(await state(page),saved);
      const href=await page.locator('.topbar .back').getAttribute('href');assert(href.includes('games.html')&&href.includes('lang='+lang));
      await noOverflow(page); assert.deepEqual(errors,[]);
    } finally {await context.close();}
  });
}

test('all locales translate dynamic screens, titles and links without resetting a run',{timeout:60000},async()=>{
  const {context,page,errors}=await fresh();
  try{
    await page.locator('[data-action="begin"]').click();await page.locator('[data-action="open"]').click();
    const snap=await state(page);
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']) {
      await page.evaluate(lang=>BooplandI18n.setLanguage(lang),lang);assert.deepEqual(await state(page),snap);
      assert.equal(await page.title(),require('./texts.js')[lang].title);assert.equal(await page.locator('.pack-cards svg').count(),3);
      const body=await page.locator('body').innerText();assert(!body.includes('cardShop.')&&!body.includes('undefined'));
      const link=await page.locator('#modal-footer a').getAttribute('href');assert(link.includes('lang='+lang));
    }
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test('corrupt storage starts safely; blocked storage remains playable and warns clearly',{timeout:60000},async()=>{
  const {context,page,errors}=await fresh(320,568,'de');
  try{
    await page.evaluate(()=>localStorage.setItem('boopland-card-shop-notebook-v1','{broken'));await page.reload();
    assert(await page.locator('.save-warning').innerText());assert.equal((await state(page)).day,1);
    await page.locator('[data-action="begin"]').click();assert.equal((await state(page)).cash,240);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
  const c=await browser.newContext({viewport:{width:320,height:568}}),p=await c.newPage();
  try{
    await p.addInitScript(()=>{Storage.prototype.setItem=function(){throw new Error('blocked');};Storage.prototype.getItem=function(){throw new Error('blocked');};});
    await p.goto(base+'?lang=en');await p.locator('[data-action="begin"]').click();
    await p.locator('[data-action="start"]').click();assert.equal((await state(p)).phase,'trade');
    assert((await p.locator('.phase-label').innerText()).includes('Storage is unavailable'));
  }finally{await c.close();}
});

test('actual UI actions complete all 14 days and display a business victory',{timeout:60000},async()=>{
  const {context,page,errors}=await fresh();
  try{
    await page.locator('[data-action="begin"]').click();
    const result=await page.evaluate(()=>{
      const read=()=>CardShopApp.getState(), click=selector=>{const el=document.querySelector(selector);if(!el||el.disabled)throw new Error('Missing action '+selector);el.click();};
      let turns=0;
      while(read().phase!=='ended'&&turns++<1500){
        let s=read();
        if(s.phase==='summary'){click('#modal-footer [data-action="next"]');continue;}
        if(s.phase==='prep'){
          click('[data-action="tab"][data-tab="upgrades"]');
          if(s.upgrades.table<2&&s.cash>(s.upgrades.table?190:110)+160)click('[data-action="upgrade"][data-key="table"]');
          click('[data-action="tab"][data-tab="shop"]'); click('[data-action="start"]');continue;
        }
        if(s.phase==='trade'){
          const g=s.queue[s.guest],set=g.set;
          click('[data-action="select"][data-set="'+set+'"]');s=read();
          if(!s.stock[set])click('#panel [data-action="buy"]');
          if(!s.shelf[set])click('#panel [data-action="fill"]');
          const price=Math.min(g.budget,Math.round([13,17,21,25][set]*(g.kind===2?1.3:g.kind===1?1.12:1)));
          while(read().prices[set]!==price)click('[data-action="price"][data-delta="'+(read().prices[set]<price?1:-1)+'"]');
          click('[data-action="serve"]');continue;
        }
        if(s.phase==='closing')click('[data-action="close"]');
      }
      return {turns,state:read(),title:document.getElementById('modal-title').textContent};
    });
    assert(result.turns<1500);assert.equal(result.state.day,14);assert.equal(result.state.history.length,14);assert.equal(result.state.outcome,'win');assert.equal(result.title,require('./texts.js').en.win);
    await visibleBounds(page,'#modal-footer .primary');await page.screenshot({path:path.join(shots,'en-victory.png')});
    await page.locator('#modal-footer [data-action="restartAsk"]').click();await page.locator('[data-action="restartConfirm"]').click();
    const s=await state(page);assert.equal(s.day,1);assert.equal(s.cash,240);assert.equal(s.seed,result.state.seed);assert.equal(s.ledger.saleIncome,0);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test('UI failure and debt recovery terminate cleanly after skipped customers',{timeout:60000},async()=>{
  const {context,page,errors}=await fresh(568,320,'de');
  try{
    await page.locator('[data-action="begin"]').click();
    const s=await page.evaluate(()=>{
      const click=sel=>document.querySelector(sel).click(),read=()=>CardShopApp.getState();
      click('[data-action="tab"][data-tab="upgrades"]');click('[data-action="upgrade"][data-key="table"]');click('[data-action="upgrade"][data-key="display"]');
      for(let i=0;i<1000&&read().phase!=='ended';i++){
        const phase=read().phase;
        click(phase==='prep'?'[data-action="start"]':phase==='trade'?'[data-action="skip"]':phase==='closing'?'[data-action="close"]':'#modal-footer [data-action="next"]');
      }
      return read();
    });
    assert.equal(s.outcome,'bankrupt');assert.equal(s.rescues,2);await visibleBounds(page,'#modal-footer .primary');await noOverflow(page);
    await page.locator('#modal-footer [data-action="dismiss"]').click();assert.equal(await page.locator('.guest-note strong').innerText(),require('./texts.js').de.bankrupt);assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test('tablet portrait and landscape retain all primary controls',{timeout:60000},async()=>{
  for(const [width,height]of [[768,1024],[1024,768]]){
    const {context,page,errors}=await fresh(width,height,'de');
    try{
      await visibleBounds(page,'#modal-footer .primary');await page.locator('[data-action="begin"]').click();
      await noOverflow(page);for(const action of ['buy','fill','open'])await visibleBounds(page,`#panel [data-action="${action}"]`,'#panel');
      await page.locator('[data-action="start"]').click();await visibleBounds(page,'.main-action');await visibleBounds(page,'.guest-note');
      await page.screenshot({path:path.join(shots,`de-${width}x${height}-trade.png`)});assert.deepEqual(errors,[]);
    }finally{await context.close();}
  }
});

test('static HTTP serving under a subdirectory keeps all resources local',{timeout:60000},async()=>{
  const http=require('node:http'),root=path.resolve(__dirname,'../..');
  const server=http.createServer((req,res)=>{
    if(req.url.startsWith('/favicon.ico')){res.writeHead(204);res.end();return;}
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/boopland/,'');
    const file=path.resolve(root,'.'+pathname);
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
    res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage(),errors=[],remote=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:'))remote.push(r.url());});
  try{
    const url='http://127.0.0.1:'+server.address().port+'/boopland/games/card-shop-notebook/index.html?lang=ja';
    await page.goto(url);await page.locator('[data-action="begin"]').click();await page.locator('[data-action="open"]').click();
    assert.equal((await state(page)).lastPack.length,3);assert((await page.locator('#modal-footer a').getAttribute('href')).includes('/boopland/games.html?lang=ja'));
    assert.deepEqual(remote,[]);assert.deepEqual(errors,[]);
    await page.goto('http://127.0.0.1:'+server.address().port+'/boopland/games/card-shop-notebook/cover.svg');await page.setViewportSize({width:660,height:400});await page.screenshot({path:path.join(shots,'cover.png')});
  }finally{await context.close();await new Promise(resolve=>server.close(resolve));}
});

test('active touch play survives portrait/landscape rotation without state changes',{timeout:60000},async()=>{
  const {context,page,errors}=await fresh(320,568,'de');
  try{
    await page.locator('[data-action="begin"]').tap();await page.locator('[data-action="start"]').tap();const saved=await state(page);
    for(const viewport of [{width:568,height:320},{width:320,height:568}]){
      await page.setViewportSize(viewport);await noOverflow(page);await visibleBounds(page,'.main-action');await visibleBounds(page,'.topbar .back');
      for(const action of ['buy','fill','open'])await visibleBounds(page,`#panel [data-action="${action}"]`,'#panel');
      assert.deepEqual(await state(page),saved);
    }
    await page.locator('[data-action="serve"]').tap();assert.equal((await state(page)).guest,1);assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
