'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const E=require('./engine.js');
const Solver=require('./solver.cjs');
const out=path.join(os.tmpdir(),'paper-spire-qa');fs.mkdirSync(out,{recursive:true});
const url=pathToFileURL(path.join(__dirname,'index.html')).href;
const launch=()=>chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
async function geometry(page,selector){
  const result=await page.evaluate(selector=>{
    const el=document.querySelector(selector),r=el?.getBoundingClientRect();
    return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,rect:r?{x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}:null};
  },selector);
  assert.ok(result.scrollWidth<=result.width+1,JSON.stringify(result));assert.ok(result.scrollHeight<=result.height+1,JSON.stringify(result));
  assert.ok(result.rect&&result.rect.x>=-1&&result.rect.y>=-1&&result.rect.right<=result.width+1&&result.rect.bottom<=result.height+1,selector+' '+JSON.stringify(result));
}
async function clickAction(page,action){
  const result=await page.evaluate(a=>{
    function click(selector){const el=document.querySelector(selector);if(!el||el.disabled)throw new Error('Unavailable '+selector);el.click();}
    if(a.type==='enter')click(`[data-action="enter"][data-value="${a.lane}"]:not([disabled])`);
    if(a.type==='play'){
      click(`[data-action="select"][data-value="${a.uid}"]`);
      const enemy=document.querySelector(`[data-action="target"][data-value="${a.target??0}"]`);if(enemy&&!enemy.disabled)enemy.click();
      click('[data-action="play"]');
    }
    if(a.type==='endTurn')click('[data-action="endTurn"]');
    if(a.type==='reward'){if(a.index===-1)click('[data-action="skipReward"]');else{click(`[data-action="rewardSelect"][data-value="${a.index}"]`);click('[data-action="takeReward"]');}}
    if(a.type==='rest')click('[data-action="rest"]');
    if(a.type==='upgrade'||a.type==='remove'){click(`[data-action="${a.type}"]`);click(`[data-action="modalCard"][data-value="${a.uid}"]`);click('[data-modal="confirmCard"]');}
    if(a.type==='buy')click(a.kind==='relic'?'[data-action="buyRelic"]':`[data-action="buyCard"][data-value="${a.index}"]`);
    if(a.type==='leave')click('[data-action="leave"]');
    if(a.type==='event'){click(`[data-action="eventChoice"][data-value="${a.choice}"]`);if(document.querySelector('[data-modal="confirmCard"]')){click(`[data-action="modalCard"][data-value="${a.uid}"]`);click('[data-modal="confirmCard"]');}}
    return window.PaperSpireApp.snapshot();
  },action);return result;
}
test('file protocol: Chinese and German welcome/map/battle at 320×568, 568×320 and 1280×720',async()=>{
  const browser=await launch();const errors=[];const requests=[];
  try {
    for(const lang of ['zh-CN','de'])for(const [width,height] of [[320,568],[568,320],[1280,720]]){
      const context=await browser.newContext({viewport:{width,height},hasTouch:width<800});const page=await context.newPage();
      page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
      await page.goto(url+'?lang='+lang);await page.waitForSelector('[data-modal="start"]');
      assert.equal(await page.locator('html').getAttribute('lang'),lang);
      await geometry(page,'[data-modal="start"]');await geometry(page,'.back');
      await page.screenshot({path:path.join(out,`${lang}-${width}x${height}-welcome.png`)});
      await page.locator('#seed-input').fill('PAPER');await page.locator('[data-modal="start"]').click();
      await geometry(page,'.map-page');await geometry(page,'.back');
      assert.equal(await page.locator('[data-action="enter"]:not([disabled])').count(),3);
      await page.screenshot({path:path.join(out,`${lang}-${width}x${height}-map.png`)});
      await page.locator('[data-action="enter"]:not([disabled])').nth(1).click();
      await geometry(page,'[data-action="endTurn"]');await geometry(page,'[data-action="play"]');
      const before=await page.evaluate(()=>PaperSpireApp.snapshot());
      const uid=before.battle.hand.find(id=>E.CARD[before.deck.find(c=>c.uid===id).id].cost<=before.player.energy);
      if(width<800){await page.locator(`[data-action="select"][data-value="${uid}"]`).tap();await page.locator('[data-action="target"]').first().tap();await page.locator('[data-action="play"]').tap();}
      else {await page.locator(`[data-action="select"][data-value="${uid}"]`).click();await page.locator('[data-action="play"]').click();}
      const after=await page.evaluate(()=>PaperSpireApp.snapshot());assert.equal(after.stats.played,1);assert.equal(after.player.energy,before.player.energy-E.CARD[before.deck.find(c=>c.uid===uid).id].cost);
      await page.screenshot({path:path.join(out,`${lang}-${width}x${height}-battle.png`)});
      await page.reload();assert.deepEqual(await page.evaluate(()=>PaperSpireApp.snapshot()),after);assert.equal(await page.locator('#modal').isVisible(),false);
      assert.ok((await page.locator('.back').getAttribute('href')).includes('games.html?lang='+lang));
      await page.locator('#help-button').click();await geometry(page,'[data-modal="close"]');await page.locator('.modal-footer [data-modal="close"]').click();
      await context.close();
    }
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  }finally{await browser.close();}
});
test('full real browser journey uses only UI actions and equals the pure engine after every action',async()=>{
  const browser=await launch();const errors=[];let seen=new Set();
  try {
    const page=await browser.newPage({viewport:{width:568,height:320}});page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.goto(url+'?lang=de');await page.locator('#seed-input').fill('PAPER');await page.locator('[data-modal="start"]').click();
    const {trace}=Solver.run('PAPER');const expected=E.createGame('PAPER');
    for(let i=0;i<trace.length;i++){
      const actual=await clickAction(page,trace[i]);assert.equal(E.dispatch(expected,trace[i]).ok,true);assert.deepEqual(actual,expected,'action '+i+' '+JSON.stringify(trace[i]));
      if(!seen.has(actual.phase)){
        seen.add(actual.phase);const selector={map:'.map-page',battle:'[data-action="endTurn"]',reward:'[data-action="takeReward"]',shop:'[data-action="leave"]',camp:'[data-action="rest"]',event:'[data-action="eventChoice"]',won:'[data-action="restart"]'}[actual.phase];
        await geometry(page,selector);await page.screenshot({path:path.join(out,'full-de-568-'+actual.phase+'.png')});
      }
    }
    assert.equal(expected.phase,'won');assert.ok(['camp','event','shop','reward','won'].every(x=>seen.has(x)));
    await page.locator('[data-action="restart"]').click();await geometry(page,'[data-modal="start"]');await page.locator('[data-modal="start"]').click();
    assert.deepEqual(await page.evaluate(()=>PaperSpireApp.snapshot()),E.createGame('PAPER'));assert.deepEqual(errors,[]);
  }finally{await browser.close();}
});
test('damaged browser save falls back safely, title is localized, and in-session language change keeps state',async()=>{
  const browser=await launch();try{
    const page=await browser.newPage({viewport:{width:320,height:568}});await page.goto(url+'?lang=en');
    await page.evaluate(()=>localStorage.setItem(PaperSpireApp.storageKey,'{"broken":true}'));await page.reload();await page.waitForSelector('[data-modal="start"]');await page.locator('[data-modal="start"]').click();
    assert.equal((await page.evaluate(()=>PaperSpireApp.snapshot())).phase,'map');
    const s=await page.evaluate(()=>PaperSpireApp.snapshot());
    for(const lang of ['en','ja','ko','fr','de','es','pt-BR','zh-CN']){
      await page.evaluate(l=>BooplandI18n.setLanguage(l,false),lang);assert.deepEqual(await page.evaluate(()=>PaperSpireApp.snapshot()),s);assert.equal(await page.title(),await page.evaluate(()=>BooplandI18n.t('paper-spire.title')));assert.equal(await page.locator('html').getAttribute('lang'),lang);
    }
  }finally{await browser.close();}
});
test('checksummed inherited-key and nested-array saves fall back safely and allow real UI card play',async()=>{
  const phases={};Solver.run('PAPER',{check(s){if(!phases[s.phase])phases[s.phase]=E.clone(s);}});
  const browser=await launch(),errors=[];try{
    const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true});
    page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.goto(url+'?lang=zh-CN');
    for(const place of ['deck','reward','shop'])for(const id of ['toString','constructor','__proto__',['strike'],[['strike']]]){
      const bad=E.clone(phases[place==='deck'?'battle':place]);
      if(place==='deck')bad.deck.find(c=>c.uid===bad.battle.hand[0]).id=id;
      else if(place==='reward')bad.reward.cards[0]=id;
      else bad.shop.cards[0].id=id;
      const data=JSON.stringify(bad),raw=JSON.stringify({version:1,data,checksum:E.hash(data)});
      await page.evaluate(raw=>localStorage.setItem(PaperSpireApp.storageKey,raw),raw);await page.reload();
      await page.waitForSelector('[data-modal="start"]');
      assert.equal((await page.evaluate(()=>PaperSpireApp.snapshot())).phase,'map');
      await page.locator('#seed-input').fill('RECOVERY');await page.locator('[data-modal="start"]').tap();
      await page.locator('[data-action="enter"]:not([disabled])').first().tap();
      const before=await page.evaluate(()=>PaperSpireApp.snapshot()),uid=before.battle.hand[0],cost=E.getCard(before.deck.find(c=>c.uid===uid).id).cost;
      await page.locator(`[data-action="select"][data-value="${uid}"]`).tap();await page.locator('[data-action="play"]').tap();
      const after=await page.evaluate(()=>PaperSpireApp.snapshot());assert.equal(after.player.energy,before.player.energy-cost);assert.equal(after.stats.played,1);assert.equal(E.validate(after),true);
      await page.reload();assert.deepEqual(await page.evaluate(()=>PaperSpireApp.snapshot()),after);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
});
test('the pre-fix version-one save resumes in Chrome and the next UI play keeps its original result',async()=>{
  const fixture=require('./fixtures/legacy-v1-save.json'),browser=await launch(),errors=[];
  try{
    const page=await browser.newPage({viewport:{width:568,height:320}});page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.goto(url+'?lang=de');await page.evaluate(raw=>localStorage.setItem(PaperSpireApp.storageKey,raw),JSON.stringify(fixture.save));await page.reload();
    assert.equal(await page.locator('#modal').isVisible(),false);assert.deepEqual(await page.evaluate(()=>PaperSpireApp.snapshot()),JSON.parse(fixture.save.data));
    const after=await clickAction(page,fixture.nextAction);assert.equal(E.hash(JSON.stringify(after)),fixture.nextChecksum);assert.equal(E.validate(after),true);
    await page.reload();assert.deepEqual(await page.evaluate(()=>PaperSpireApp.snapshot()),after);assert.deepEqual(errors,[]);
  }finally{await browser.close();}
});
test('all saved game phases fit portrait, landscape, desktop and tablet, including long card descriptions',async()=>{
  const states={},s=E.createGame('PAPER');
  for(const action of Solver.run('PAPER').trace){E.dispatch(s,action);if(!states[s.phase])states[s.phase]=E.clone(s);if(s.phase==='battle'&&s.battle.turn>=5)states.lateBattle=E.clone(s);}
  const loss=E.createGame('LOSS');E.dispatch(loss,{type:'enter',lane:0});while(loss.phase==='battle')E.dispatch(loss,{type:'endTurn'});states.lost=loss;
  const browser=await launch();const errors=[];try{
    for(const lang of ['zh-CN','de'])for(const [width,height] of [[320,568],[568,320],[1280,720],[768,1024],[1024,768]]){
      const page=await browser.newPage({viewport:{width,height}});page.on('pageerror',e=>errors.push(String(e)));await page.goto(url+'?lang='+lang);
      for(const [phase,state] of Object.entries(states)){
        await page.evaluate(raw=>localStorage.setItem('boopland-paper-spire-v1',raw),E.serialize(state));await page.reload();
        const selector={map:'.map-page',battle:'[data-action="endTurn"]',lateBattle:'[data-action="endTurn"]',reward:'[data-action="takeReward"]',shop:'[data-action="leave"]',camp:'[data-action="rest"]',event:'[data-action="eventChoice"]',won:'[data-action="restart"]',lost:'[data-action="restart"]'}[phase];
        await geometry(page,selector);await geometry(page,'.back');
        const clipped=await page.evaluate(()=>[...document.querySelectorAll('.card')].filter(n=>n.scrollHeight>n.clientHeight+1).map(n=>n.innerText));
        assert.deepEqual(clipped,[],`${lang} ${width}×${height} ${phase}`);
        if(width===320&&lang==='de')await page.screenshot({path:path.join(out,`all-de-320-${phase}.png`)});
      }
      await page.close();
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
});
test('unavailable local storage does not block playing or the real defeat and restart flow',async()=>{
  const browser=await launch();try{
    const page=await browser.newPage({viewport:{width:320,height:568}});
    await page.addInitScript(()=>{Storage.prototype.getItem=function(){throw new Error('Storage disabled');};Storage.prototype.setItem=function(){throw new Error('Storage disabled');};});
    await page.goto(url+'?lang=en');await page.locator('[data-modal="start"]').click();assert.match(await page.locator('#save-status').innerText(),/unavailable/);
    await page.locator('[data-action="enter"]:not([disabled])').first().click();
    let count=0;while((await page.evaluate(()=>PaperSpireApp.snapshot())).phase==='battle'&&count++<50)await page.locator('[data-action="endTurn"]').click();
    assert.equal((await page.evaluate(()=>PaperSpireApp.snapshot())).phase,'lost');await geometry(page,'[data-action="restart"]');await page.locator('[data-action="restart"]').click();await page.locator('[data-modal="start"]').click();assert.equal((await page.evaluate(()=>PaperSpireApp.snapshot())).phase,'map');
  }finally{await browser.close();}
});
test('ordinary HTTP hosting uses relative resources and returns to the lobby with the chosen language',async()=>{
  const http=require('node:http'),root=path.resolve(__dirname,'../..');const server=http.createServer((req,res)=>{
    const requested=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+requested);
    if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
    fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);res.end();return;}const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream';res.setHeader('Content-Type',mime+'; charset=utf-8');res.end(data);});
  });await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const browser=await launch();try{
    const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
    const response=await page.goto(`http://127.0.0.1:${server.address().port}/games/paper-spire/index.html?lang=de`);assert.equal(response.status(),200);await page.locator('[data-modal="start"]').click();await page.locator('[data-action="enter"]:not([disabled])').first().click();assert.equal((await page.evaluate(()=>PaperSpireApp.snapshot())).phase,'battle');assert.deepEqual(errors,[]);
    await page.locator('.back').click();assert.match(page.url(),/\/games\.html\?lang=de$/);
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
});
