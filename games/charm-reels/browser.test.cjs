'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const os=require('node:os');
const fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const E=require('./engine.js');
const {play}=require('./simulate.cjs');
const CHROME=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE=pathToFileURL(path.join(__dirname,'index.html')).href;
const OUTPUT=path.join(os.tmpdir(),'boopland-charm-reels-checks');
const SAVE='boopland-charm-reels-v1';
async function setup(browser,size,lang='en',init){
 const context=await browser.newContext({viewport:size,deviceScaleFactor:1,locale:lang==='zh-CN'?'zh-CN':lang,hasTouch:size.width<800,reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('requestfailed',r=>errors.push('requestfailed '+r.url()));
 if(init)await page.addInitScript(init);
 await page.goto(BASE+'?lang='+lang);await page.waitForSelector('#modal[open]');
 return {context,page,errors};
}
async function fits(page,selectors){
 const result=await page.evaluate(selectors=>{
   const problems=[];const W=innerWidth,H=innerHeight;
   if(document.documentElement.scrollWidth>W+1||document.documentElement.scrollHeight>H+1)problems.push('page overflow '+document.documentElement.scrollWidth+'x'+document.documentElement.scrollHeight);
   for(const selector of selectors){const node=document.querySelector(selector);if(!node){problems.push('missing '+selector);continue;}const r=node.getBoundingClientRect();if(r.left<-.5||r.top<-.5||r.right>W+.5||r.bottom>H+.5||r.width===0||r.height===0)problems.push(selector+': '+JSON.stringify(r.toJSON()));}
   if(problems.length)problems.push(...[...document.querySelectorAll('body *')].filter(n=>n.getBoundingClientRect().right>W+1).slice(0,8).map(n=>'over: '+n.tagName+'.'+n.className));
   return problems;
 },selectors);assert.deepEqual(result,[]);
}
test('file browser: Chinese and German intro, active board, shop and help fit phone, landscape, tablet and desktop',async()=>{
 await fs.mkdir(OUTPUT,{recursive:true});const browser=await chromium.launch({executablePath:CHROME,headless:true});
 try{
  for(const lang of ['zh-CN','de'])for(const size of [{width:320,height:568},{width:568,height:320},{width:390,height:844},{width:768,height:1024},{width:1024,height:768},{width:1280,height:720}]){
   const {context,page,errors}=await setup(browser,size,lang);const tag=lang+'-'+size.width+'x'+size.height;
   await fits(page,['#modal','.modal-head a','#modal-actions .primary']);await page.screenshot({path:path.join(OUTPUT,tag+'-intro.png')});
   await page.locator('#modal-actions .primary').click();await fits(page,['.back','.meters','.quota-panel','#reels','#primary','#secondary','#bag','#details']);
   await page.locator('#primary').click();let state=await page.evaluate(()=>CharmApp.getState());assert.equal(state.phase,'select');assert.equal(state.spins,5);
   await page.locator('.tile[data-index="0"]').click();const held=state.board[0];await page.locator('#secondary').click();state=await page.evaluate(()=>CharmApp.getState());assert.equal(state.board[0],held);assert.equal(state.rerolls,0);assert.equal(state.locked[0],true);
   const displayed=await page.locator('#primary').textContent();assert.ok(displayed.includes(String(E.evaluate(state.board,state.charms,{spins:state.spins}).total)));
   await page.screenshot({path:path.join(OUTPUT,tag+'-active.png')});await fits(page,['.back','#reels','#primary','#secondary','#bag','#details']);
   await page.locator('#details').click();await fits(page,['#modal','.modal-head a','#modal-actions button']);assert.ok(await page.locator('.event').count()>9);await page.locator('#modal-close').click();
   await page.locator('#primary').click();state=await page.evaluate(()=>CharmApp.getState());assert.equal(state.phase,'ready');
   while(state.earned<E.QUOTAS[0]&&state.spins>0){await page.locator('#primary').click();await page.locator('#primary').click();state=await page.evaluate(()=>CharmApp.getState());}
   assert.ok(state.earned>=E.QUOTAS[0]);await page.locator('#secondary').click();await fits(page,['#modal','.modal-head a','#shop-next']);await page.screenshot({path:path.join(OUTPUT,tag+'-shop.png')});
   const item=await page.locator('[data-buy]').first().getAttribute('data-buy');const before=await page.evaluate(()=>CharmApp.getState());await page.locator('[data-buy]').first().click();const after=await page.evaluate(()=>CharmApp.getState());assert.equal(after.pool.length,before.pool.length+1);assert.equal(after.ink,before.ink-E.price(before,'symbol',item));
   await page.locator('#shop-next').click();assert.equal((await page.evaluate(()=>CharmApp.getState())).round,1);
   await page.locator('#help').click();await fits(page,['#modal','.modal-head a','#modal-actions button']);await page.locator('#modal-close').click();
   assert.equal(await page.locator('.back').evaluate(a=>new URL(a.href).searchParams.get('lang')),lang);assert.deepEqual(errors,[]);await context.close();
  }
 }finally{await browser.close();}
});
test('touch crank and keyboard holds share the same board and score across rotation',async()=>{
 const browser=await chromium.launch({executablePath:CHROME,headless:true});
 try{
  const {page,errors}=await setup(browser,{width:360,height:640},'zh-CN');
  await page.tap('#modal-actions .primary');
  await page.tap('#crank');
  await page.tap('#reels .tile:first-child');
  await page.keyboard.press('2');
  const before=await page.evaluate(()=>CharmApp.getState());
  assert.deepEqual(before.locked.slice(0,2),[true,true]);
  await page.setViewportSize({width:844,height:390});
  await fits(page,['#reels','#crank','#primary','#details','.back']);
  await page.tap('#crank');
  const after=E.reduce(before,{type:'reroll'});
  assert.deepEqual(await page.evaluate(()=>CharmApp.getState()),after);
  assert.equal(await page.locator('#reels .locked').count(),2);
  assert.ok(await page.isDisabled('#crank'));
  await page.setViewportSize({width:1920,height:1080});
  await fits(page,['#reels','#crank','#breakdown','#collection']);
  const sum=await page.locator('.subtotal strong').evaluateAll(nodes=>nodes.reduce((n,node)=>n+Number(node.textContent),0));
  assert.equal(sum,E.evaluate(after.board,after.charms,{spins:after.spins}).total);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
});
test('browser: an actual losing run remains readable in short German landscape and can restart',async()=>{
 const browser=await chromium.launch({executablePath:CHROME,headless:true});
 try{
  const {context,page,errors}=await setup(browser,{width:568,height:320},'de');await page.locator('#seed-input').fill('NO-UPGRADES');await page.locator('#modal-actions .primary').click();
  let state=await page.evaluate(()=>CharmApp.getState()),guard=0;
  while(!['won','lost'].includes(state.phase)&&guard++<150){
   if(state.phase==='shop')await page.locator('#shop-next').click();else if(state.phase==='ready'&&state.spins===0)await page.locator('#secondary').click();else await page.locator('#primary').click();
   state=await page.evaluate(()=>CharmApp.getState());
  }
  assert.equal(state.phase,'lost');await fits(page,['#modal','.modal-head a','#modal-actions .primary']);await page.screenshot({path:path.join(OUTPUT,'de-loss-landscape.png')});
  await page.locator('#modal-actions .primary').click();assert.equal((await page.evaluate(()=>CharmApp.getState())).round,0);assert.deepEqual(errors,[]);await context.close();
 }finally{await browser.close();}
});
test('browser: static HTTP serving loads relative assets, skips local analytics and keeps language',async()=>{
 const http=require('node:http'),root=path.resolve(__dirname,'../..'),requests=[];
 const server=http.createServer(async(req,res)=>{try{const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}const file=await fs.readFile(p);const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml'}[path.extname(p)]||'application/octet-stream';res.writeHead(200,{'Content-Type':mime+'; charset=utf-8'}).end(file);}catch{res.writeHead(404).end();}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const browser=await chromium.launch({executablePath:CHROME,headless:true});
 try{const context=await browser.newContext();const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});page.on('request',r=>requests.push(r.url()));await page.goto('http://127.0.0.1:'+server.address().port+'/games/charm-reels/index.html?lang=fr');await page.locator('#modal-actions .primary').click();await page.locator('#primary').click();assert.equal((await page.evaluate(()=>CharmApp.getState())).phase,'select');assert.equal(await page.locator('html').getAttribute('lang'),'fr');assert.ok(requests.every(u=>u.startsWith('http://127.0.0.1:')));assert.ok(!requests.some(u=>u.includes('/insights/')));assert.deepEqual(errors,[]);await context.close();}
 finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
});
test('browser: all eight languages, save reload, damaged-save fallback and blocked storage',async()=>{
 const browser=await chromium.launch({executablePath:CHROME,headless:true});
 try{
  for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
   const {context,page,errors}=await setup(browser,{width:1280,height:720},lang);await page.locator('#modal-actions .primary').click();await page.locator('#primary').click();await page.locator('.tile[data-index="1"]').click();
   const before=await page.evaluate(()=>CharmApp.getState());await page.reload();await page.locator('#modal-actions .primary').click();assert.deepEqual(await page.evaluate(()=>CharmApp.getState()),before);
   await page.locator('#secondary').click();const expected=E.reduce(before,{type:'reroll'});assert.deepEqual(await page.evaluate(()=>CharmApp.getState()),expected);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.ok(!(await page.title()).includes('charm.'));
   await page.locator('#bag').click();assert.ok(!(await page.locator('#modal').innerText()).includes('charm.'));await page.locator('#modal-actions button').first().click();assert.equal(await page.locator('.item').count(),20);
   await page.locator('.tabs button').nth(1).click();assert.equal(await page.locator('.item').count(),18);assert.ok(!(await page.locator('#modal').innerText()).includes('charm.'));
   assert.deepEqual(errors,[]);await context.close();
  }
  const damaged=await setup(browser,{width:320,height:568},'en',()=>localStorage.setItem('boopland-charm-reels-v1','{"broken":true}'));
  assert.equal(await damaged.page.locator('.warning').count(),1);await damaged.page.locator('#modal-actions .primary').click();assert.equal((await damaged.page.evaluate(()=>CharmApp.getState())).turn,0);assert.deepEqual(damaged.errors,[]);await damaged.context.close();
  const blocked=await setup(browser,{width:568,height:320},'de',()=>{Storage.prototype.setItem=()=>{throw new Error('storage blocked');};Storage.prototype.getItem=()=>{throw new Error('storage blocked');};});
  await blocked.page.locator('#modal-actions .primary').click();await blocked.page.locator('#primary').click();assert.equal((await blocked.page.evaluate(()=>CharmApp.getState())).phase,'select');assert.ok((await blocked.page.locator('#saved').textContent()).includes('nicht'));assert.deepEqual(blocked.errors,[]);await blocked.context.close();
 }finally{await browser.close();}
});
test('browser: checksum-valid impossible balances and nested IDs fall back to a playable fresh save',async()=>{
 const browser=await chromium.launch({executablePath:CHROME,headless:true});
 try{
  const fresh=E.newGame('BAD-SEMANTICS'),selected=E.reduce(fresh,{type:'spin'}),settled=E.reduce(selected,{type:'settle'});
  const cases=[
   {...fresh,phase:'ready',spins:0,earned:E.QUOTAS[0],ink:0},
   {...settled,ink:settled.earned-1},
   {...E.reduce(settled,{type:'spin'}),ink:settled.earned-1},
   {...fresh,pool:[['seed'],...fresh.pool.slice(1)]},
   {...selected,board:[['seed'],...selected.board.slice(1)]},
   {...settled,last:{...settled.last,resolved:[['seed'],...settled.last.resolved.slice(1)]}}
  ];
  for(const bad of cases){
   const data=JSON.stringify(bad),raw=JSON.stringify({version:E.VERSION,data,checksum:E.hash(data)});
   assert.equal(E.restore(raw),null);
   const {context,page,errors}=await setup(browser,{width:320,height:568},'en','localStorage.setItem('+JSON.stringify(SAVE)+','+JSON.stringify(raw)+');');
   assert.equal(await page.locator('.warning').count(),1);assert.equal(await page.locator('#seed-input').count(),1);
   await page.locator('#modal-actions .primary').click();assert.deepEqual(await page.evaluate(()=>CharmApp.getState()),E.newGame('PAPER-012'));
   await page.locator('#primary').click();await page.locator('#primary').click();
   const actual=await page.evaluate(()=>CharmApp.getState()),saved=await page.evaluate(key=>localStorage.getItem(key),SAVE);
   assert.equal(actual.phase,'ready');assert.deepEqual(E.restore(saved),actual);assert.deepEqual(errors,[]);await context.close();
  }
 }finally{await browser.close();}
});
test('browser: full 12-chapter strategy clicks real controls, reaches victory, replays cleanly and returns with language',async()=>{
 const browser=await chromium.launch({executablePath:CHROME,headless:true});
 try{
  const {context,page,errors}=await setup(browser,{width:1280,height:720},'en');
  await page.locator('#seed-input').fill('PAPER-012');await page.locator('#modal-actions .primary').click();
  const actions=[];const final=play('PAPER-012',(s,a)=>actions.push(a));assert.equal(final.phase,'won');
  for(const a of actions){
   if(a.type==='spin'||a.type==='settle')await page.locator('#primary').click();
   else if(a.type==='reroll'||a.type==='close')await page.locator('#secondary').click();
   else if(a.type==='lock')await page.locator('.tile[data-index="'+a.index+'"]').click();
   else if(a.type==='buySymbol'||a.type==='buyCharm')await page.locator('[data-buy="'+a.id+'"]').click();
   else if(a.type==='remove')await page.locator('[data-remove="'+a.id+'"]').click();
   else if(a.type==='refresh')await page.locator('#shop-refresh').click();
   else if(a.type==='next')await page.locator('#shop-next').click();
  }
  assert.deepEqual(await page.evaluate(()=>CharmApp.getState()),final);assert.equal(await page.locator('#modal-title').textContent(),'All twelve seals are complete');await page.screenshot({path:path.join(OUTPUT,'victory.png')});
  await fits(page,['#modal','.modal-head a','#modal-actions .primary']);await page.locator('#modal-actions .primary').click();assert.deepEqual(await page.evaluate(()=>CharmApp.getState()),E.newGame('PAPER-012'));
  await page.locator('.back').click();assert.ok(new URL(page.url()).pathname.endsWith('/games.html'));assert.equal(new URL(page.url()).searchParams.get('lang'),'en');assert.deepEqual(errors,[]);await context.close();
 }finally{await browser.close();}
});
