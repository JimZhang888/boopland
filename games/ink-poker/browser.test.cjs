'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs/promises');
const os=require('node:os');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const E=require('./engine.js'),D=require('./translations.js');
const {WEIGHT}=require('./simulation.cjs');
const URL=pathToFileURL(path.join(__dirname,'index.html')).href;
const OUT=path.join(os.tmpdir(),'boopland-ink-poker-verification');
let browser;
test.before(async()=>{await fs.mkdir(OUT,{recursive:true});browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});});
test.after(async()=>{await browser?.close();});
async function setup(size,locale='en',savedText){
  const context=await browser.newContext({viewport:{width:size[0],height:size[1]},locale,deviceScaleFactor:1,hasTouch:size[0]<700});
  const page=await context.newPage(),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  if(savedText!==undefined)await page.addInitScript(raw=>{if(!sessionStorage.getItem('ink-test-save-installed')){localStorage.setItem('boopland-ink-poker-v1',raw);sessionStorage.setItem('ink-test-save-installed','1');}},savedText);
  await page.goto(URL+'?lang='+locale);await page.locator('#overlay:not([hidden])').waitFor();
  return {context,page,errors,requests};
}
async function state(page){return page.evaluate(()=>InkPoker.deserialize(localStorage.getItem('boopland-ink-poker-v1')));}
async function start(page){await page.locator('#modalFooter .primary').click();await page.locator('#overlay').waitFor({state:'hidden'});}
async function bounds(page,selectors){
  const result=await page.evaluate(selectors=>{
    const w=innerWidth,h=innerHeight,violations=[];
    if(document.documentElement.scrollWidth>w+1||document.documentElement.scrollHeight>h+1)violations.push('document overflow '+document.documentElement.scrollWidth+'×'+document.documentElement.scrollHeight);
    for(const selector of selectors)for(const el of document.querySelectorAll(selector)){const r=el.getBoundingClientRect();if(r.width&&r.height&&(r.x<-.6||r.y<-.6||r.right>w+.6||r.bottom>h+.6))violations.push(selector+': '+JSON.stringify(r.toJSON()));}
    return violations;
  },selectors);assert.deepEqual(result,[]);
}
async function choose(page,ids){for(const id of ids)await page.locator('#hand [data-card="'+id+'"]').click();}
async function winTrial(page){
  let s=await state(page);while(s.phase==='play'){
    const best=E.bestHand(s);await choose(page,best.ids);
    const expected=await page.evaluate(n=>new Intl.NumberFormat(BooplandI18n.language,{maximumFractionDigits:2}).format(n),best.preview.score);
    assert.equal(await page.locator('#forecast').textContent(),expected);
    await page.locator('#play').click();const after=await state(page);assert.equal(after.score-s.score,best.preview.score);s=after;
  }assert.equal(s.phase,'shop');return s;
}
for(const locale of ['zh-CN','de'])for(const size of [[320,568],[568,320],[1280,720],[768,1024]]){
  test('file:// '+locale+' '+size.join('×')+' intro, touch cards, preview, shop and responsive controls',async()=>{
    const {context,page,errors,requests}=await setup(size,locale);
    try{
      assert.equal(await page.title(),D[locale].title);
      await bounds(page,['.modal','.modal>header','.modal footer','#modalFooter button','#modalFooter a']);
      assert.ok((await page.locator('#modalFooter a').getAttribute('href')).includes('lang='+locale));
      await page.screenshot({path:path.join(OUT,locale+'-'+size.join('x')+'-intro.png')});
      await start(page);await bounds(page,['.topbar','.dashboard','.arena','#hand .playing-card','.actions button','.back']);
      const before=await state(page);const id=before.hand[0];const card=page.locator('#hand [data-card="'+id+'"]');if(size[0]<700)await card.tap();else await card.click();assert.equal(await page.locator('#hand [data-card="'+id+'"]').getAttribute('aria-pressed'),'true');
      const proof=page.locator('#proofCards .filled');
      assert.equal(await proof.count(),1);
      assert.equal(await proof.textContent(),await card.locator('.corner').textContent());
      const prediction=E.preview(before,[id]);assert.equal(await page.locator('#forecast').textContent(),new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(prediction.score));
      await page.locator('#details').click();assert.ok(await page.locator('.trace-row').count()>=4);await bounds(page,['.modal footer button','.modal footer a']);await page.keyboard.press('Escape');
      await page.locator('#discard').click();const after=await state(page);assert.equal(after.discardsLeft,before.discardsLeft-1);assert.ok(!after.hand.includes(id));
      assert.equal(await proof.count(),0);
      await page.screenshot({path:path.join(OUT,locale+'-'+size.join('x')+'-play.png')});
      await winTrial(page);await bounds(page,['.modal','.modal footer','#nextTrial','#modalFooter a']);
      await page.screenshot({path:path.join(OUT,locale+'-'+size.join('x')+'-shop.png')});
      assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
    }finally{await context.close();}
  });
}
test('real shop clicks debit coins, raise a hand level, edit a card, save and continue',async()=>{
  const {context,page,errors}=await setup([1280,720]);
  try{
    await start(page);let s=await winTrial(page),money=s.money;
    await page.locator('.offer button:not(:disabled)').first().click();let after=await state(page);const bought=after.stamps.at(-1);assert.equal(after.money,money-E.STAMP_MAP[bought].price);assert.equal(after.stamps.length,3);
    money=after.money;await page.locator('#lessonSelect').selectOption('pair');await page.locator('#study').click();after=await state(page);assert.equal(after.levels.pair,2);assert.equal(after.money,money-5);
    await page.locator('#workbench').click();await page.locator('.deck-grid .playing-card').first().click();const id=await page.locator('.deck-grid .selected').getAttribute('data-card');money=(await state(page)).money;
    await page.locator('#applyEdit').click();after=await state(page);assert.equal(after.deck.find(c=>c.id===id).mark,'etch');assert.equal(after.money,money-4);assert.equal(after.shop.edits,1);
    await page.locator('#modalFooter button').first().click();s=await state(page);await page.reload();await page.locator('#modalFooter .primary').click();assert.deepEqual(await state(page),s);await page.locator('#nextTrial').click();after=await state(page);assert.equal(after.round,1);assert.equal(after.phase,'play');assert.equal(after.deck.find(c=>c.id===id).mark,'etch');
    const saved=await state(page);await page.evaluate(()=>BooplandI18n.setLanguage('de'));assert.equal(await page.title(),D.de.title);assert.deepEqual(await state(page),saved);
    await page.locator('#new').click();await page.locator('#seedInput').fill('UI-RESTART');await page.locator('#modalFooter .primary').click();s=await state(page);assert.deepEqual(s,E.newGame('UI-RESTART'));
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('loss is reached through legal UI play, result remains reachable, and restart resets it',async()=>{
  const {context,page,errors}=await setup([320,568],'de');
  try{
    await start(page);let s=await state(page),turns=0;
    while(['play','shop'].includes(s.phase)&&turns++<60){
      if(s.phase==='shop')await page.locator('#nextTrial').click();
      else{const c=E.cardsFor(s,s.hand).sort((a,b)=>a.rank-b.rank)[0];await choose(page,[c.id]);await page.locator('#play').click();}
      s=await state(page);
    }
    assert.equal(s.phase,'lost');assert.equal(await page.locator('#modalTitle').textContent(),D.de.lossTitle);await bounds(page,['.modal footer','.modal footer button','.modal footer a']);
    await page.screenshot({path:path.join(OUT,'de-320x568-loss.png')});
    await page.locator('#modalFooter .primary').click();const seed=s.seed;await page.locator('#modalFooter .primary').click();assert.deepEqual(await state(page),E.newGame(seed));assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('all fourteen languages localize title, dynamic guide and catalogue without replacing the run',async()=>{
  const {context,page,errors}=await setup([568,320]);
  try{
    await start(page);const baseline=await state(page);
    for(const locale of Object.keys(D)){
      await page.evaluate(l=>BooplandI18n.setLanguage(l),locale);assert.equal(await page.title(),D[locale].title);await page.locator('#book').click();assert.equal(await page.locator('#modalTitle').textContent(),D[locale].collection);
      assert.equal(await page.locator('.stamp-detail').count(),26);assert.ok((await page.locator('#modalBody').textContent()).includes(D[locale].desc_binding));assert.equal((await page.locator('#modalBody').textContent()).includes('ink.'),false);await bounds(page,['.modal footer','.modal footer button']);await page.keyboard.press('Escape');assert.deepEqual(await state(page),baseline);
    }assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('corrupted save and disabled browser storage both fall back safely',async()=>{
  for(const blocked of [false,true]){
    const context=await browser.newContext({viewport:{width:320,height:568}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
    await page.addInitScript(blocked=>{if(blocked){Storage.prototype.getItem=function(){throw new Error('blocked');};Storage.prototype.setItem=function(){throw new Error('blocked');};}else localStorage.setItem('boopland-ink-poker-v1','{broken');},blocked);
    await page.goto(URL+'?lang=en');assert.ok((await page.locator('#modalBody').textContent()).includes(D.en[blocked?'savedError':'restoreError']));await start(page);assert.equal(await page.locator('#hand .playing-card').count(),8);await page.locator('#hand .playing-card').first().click();assert.equal(await page.locator('#play').isEnabled(),true);assert.deepEqual(errors,[]);await context.close();
  }
});
function saveEnvelope(s){const data=JSON.stringify(s);let h=2166136261;for(const c of data){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return JSON.stringify({version:1,data,checksum:h>>>0});}
for(const field of ['offer','owned'])test('original '+field+' toString save falls back, then real purchases and sales recover finite coins',async()=>{
  const raw=await fs.readFile(path.join(__dirname,'fixtures/shop-v1.json'),'utf8'),bad=E.deserialize(raw);if(field==='offer')bad.shop.offers[0].id='toString';else bad.stamps[0]='toString';
  const {context,page,errors}=await setup([320,568],'zh-CN',saveEnvelope(bad));
  try{
    assert.ok((await page.locator('#modalBody').textContent()).includes(D['zh-CN'].restoreError));await start(page);assert.equal(E.validate(await state(page)),true);
    let s=await winTrial(page),price=E.STAMP_MAP[s.shop.offers[0].id].price;await page.locator('[data-buy="0"]').click();let after=await state(page);assert.equal(after.money,s.money-price);assert.equal(Number.isFinite(after.money),true);
    const beforeSale=after.money;await page.locator('[data-sell="graphite"]').click();after=await state(page);assert.equal(after.money,beforeSale+3);assert.equal(E.validate(after),true);assert.equal((await page.locator('#money').textContent()).includes('NaN'),false);
    await page.reload();assert.ok((await page.locator('#modalBody').textContent()).includes(D['zh-CN'].savedRun));assert.equal((await page.locator('#modalBody').textContent()).includes(D['zh-CN'].restoreError),false);await page.locator('#modalFooter .primary').click();assert.deepEqual(await state(page),after);assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('nested-array stamp IDs fall back in the browser and allow clean shop transactions',async()=>{
  const raw=await fs.readFile(path.join(__dirname,'fixtures/shop-v1.json'),'utf8');
  for(const field of ['offer','owned'])for(const depth of [1,2]){
    const bad=E.deserialize(raw);let id=field==='offer'?bad.shop.offers[0].id:bad.stamps[0];for(let n=0;n<depth;n++)id=[id];if(field==='offer')bad.shop.offers[0].id=id;else bad.stamps[0]=id;
    const {context,page,errors}=await setup([568,320],'de',saveEnvelope(bad));
    try{
      assert.ok((await page.locator('#modalBody').textContent()).includes(D.de.restoreError));await start(page);const before=await winTrial(page);await page.locator('[data-buy="0"]').click();const after=await state(page);assert.equal(after.money,before.money-E.STAMP_MAP[before.shop.offers[0].id].price);assert.equal(E.validate(after),true);assert.deepEqual(errors,[]);
    }finally{await context.close();}
  }
});
test('pre-fix v1 browser save resumes purchases, sales, lessons, edits, restocks and the same seeded next round',async()=>{
  const raw=await fs.readFile(path.join(__dirname,'fixtures/shop-v1.json'),'utf8'),expected=E.deserialize(raw);
  const {context,page,errors}=await setup([1280,720],'en',raw);
  try{
    assert.ok((await page.locator('#modalBody').textContent()).includes(D.en.savedRun));assert.equal((await page.locator('#modalBody').textContent()).includes(D.en.restoreError),false);
    await page.locator('#modalFooter .primary').click();assert.deepEqual(await state(page),expected);
    E.buyStamp(expected,0);await page.locator('[data-buy="0"]').click();assert.deepEqual(await state(page),expected);
    E.sell(expected,'graphite');await page.locator('[data-sell="graphite"]').click();assert.deepEqual(await state(page),expected);
    E.lesson(expected,'pair');await page.locator('#lessonSelect').selectOption('pair');await page.locator('#study').click();assert.deepEqual(await state(page),expected);
    const id=expected.deck[0].id;E.editCard(expected,id,'etch');await page.locator('#workbench').click();await page.locator('.deck-grid [data-card="'+id+'"]').click();await page.locator('#applyEdit').click();await page.locator('#modalFooter button').first().click();assert.deepEqual(await state(page),expected);
    await page.reload();await page.locator('#modalFooter .primary').click();assert.deepEqual(await state(page),expected);
    E.reroll(expected);await page.locator('[data-action="reroll"]').click();assert.deepEqual(await state(page),expected);
    E.next(expected);await page.locator('#nextTrial').click();assert.deepEqual(await state(page),expected);const best=E.bestHand(expected);await choose(page,best.ids);assert.equal(await page.locator('#forecast').textContent(),new Intl.NumberFormat('en').format(best.preview.score));E.play(expected,best.ids);await page.locator('#play').click();assert.deepEqual(await state(page),expected);assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
async function uiShop(page){
  for(let cycle=0;cycle<3;cycle++){
    let s=await state(page);
    const offers=[...s.shop.offers].sort((a,b)=>WEIGHT[b.id]-WEIGHT[a.id]);
    for(const offer of offers){
      s=await state(page);
      if(offer.sold||WEIGHT[offer.id]<53||s.money<E.STAMP_MAP[offer.id].price)continue;
      if(s.stamps.length===6){const worst=[...s.stamps].sort((a,b)=>WEIGHT[a]-WEIGHT[b])[0];if(WEIGHT[offer.id]<=WEIGHT[worst])continue;await page.locator('[data-sell="'+worst+'"]').click();}
      const i=s.shop.offers.findIndex(o=>o.id===offer.id);await page.locator('[data-buy="'+i+'"]').click();
    }
    s=await state(page);if(cycle===0&&s.money>14&&s.stamps.some(id=>WEIGHT[id]<60))await page.locator('[data-action="reroll"]').click();else break;
  }
  let s=await state(page);const phase=id=>['press','prism','velvet','folio','patience','binding'].includes(id)?1:0;const desired=[...s.stamps].sort((a,b)=>phase(a)-phase(b));
  for(let i=0;i<desired.length;i++){while((await state(page)).stamps.indexOf(desired[i])>i)await page.locator('[data-left="'+desired[i]+'"]').click();}
  for(let i=0;i<25;i++){
    s=await state(page);const type=s.levels.pair<20?'pair':s.levels.twoPair<20?'twoPair':'three';
    if(s.levels[type]>=20||s.money<E.lessonPrice(s,type)+3)break;
    await page.locator('#lessonSelect').selectOption(type);await page.locator('#study').click();
  }
  s=await state(page);
  if(s.money>=3&&s.deck.length>28){
    const counts={};s.deck.forEach(c=>counts[c.rank]=(counts[c.rank]||0)+1);const c=[...s.deck].sort((a,b)=>counts[a.rank]-counts[b.rank]||a.rank-b.rank)[0];
    await page.locator('#workbench').click();await page.locator('.deck-grid [data-card="'+c.id+'"]').click();await page.locator('#editSelect').selectOption('remove');await page.locator('#applyEdit').click();await page.locator('#modalFooter button').first().click();
  }
  await page.locator('#nextTrial').click();
}
test('entire 24-trial campaign wins through real mobile UI actions including all shop decisions',async()=>{
  const {context,page,errors}=await setup([320,568],'de');
  try{
    await start(page);await page.locator('#new').click();await page.locator('#seedInput').fill('PAPER');await page.locator('#modalFooter .primary').click();
    let s=await state(page),turns=0;const visited=new Set();
    while(['play','shop'].includes(s.phase)&&turns++<150){
      if(s.phase==='shop')await uiShop(page);
      else{
        visited.add(s.stage*3+s.round);const best=E.bestHand(s);await choose(page,best.ids);assert.equal(await page.locator('#forecast').textContent(),new Intl.NumberFormat('de').format(best.preview.score));
        await bounds(page,['.topbar','.scoreboard','.equation','.actions button','#hand .playing-card']);await page.locator('#play').click();const next=await state(page);assert.equal(next.score-s.score,best.preview.score);
      }
      s=await state(page);assert.equal(E.validate(s),true);
    }
    assert.equal(s.phase,'won');assert.equal(s.wins,24);assert.equal(visited.size,24);assert.equal(await page.locator('#modalTitle').textContent(),D.de.winTitle);await bounds(page,['.modal','.modal footer button','.modal footer a']);
    await page.screenshot({path:path.join(OUT,'de-320x568-victory.png')});assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('static HTTP subdirectory and language-preserving return link work without network services',async()=>{
  const http=require('node:http'),root=path.resolve(__dirname,'../..');
  const server=http.createServer(async(req,res)=>{
    try{const pathname=decodeURIComponent(new global.URL(req.url,'http://local').pathname);if(!pathname.startsWith('/preview/')){res.writeHead(404);return res.end();}const file=path.resolve(root,pathname.slice('/preview/'.length));if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}const data=await fs.readFile(file);res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'})[path.extname(file)]||'application/octet-stream');res.end(data);}catch{res.writeHead(404);res.end();}
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
    const base='http://127.0.0.1:'+server.address().port+'/preview/';await page.goto(base+'games/ink-poker/index.html?lang=ja');await start(page);assert.equal(await page.title(),D.ja.title);await page.locator('.back').click();assert.equal(page.url(),base+'games.html?lang=ja');assert.deepEqual(errors,[]);
  }finally{await context.close();await new Promise(r=>server.close(r));}
});
test('original SVG cover renders without external assets or script errors',async()=>{
  const context=await browser.newContext({viewport:{width:660,height:400}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{await page.goto(pathToFileURL(path.join(__dirname,'cover.svg')).href);assert.equal(await page.locator('svg').getAttribute('viewBox'),'0 0 660 400');await page.screenshot({path:path.join(OUT,'cover.png')});assert.deepEqual(errors,[]);}finally{await context.close();}
});

test('selection order, partial scoring, proof removal and keyboard sorting stay outside the saved run', async () => {
  const {context,page,errors} = await setup([390,844],'zh-CN',E.serialize(E.newGame('PAPER')));
  try {
    await start(page);
    const initial = await state(page);
    const cards = E.cardsFor(initial, initial.hand);
    const pair = cards.find(a => cards.some(b => b !== a && a.rank === b.rank));
    const ids = pair ? cards.filter(c => c.rank === pair.rank).slice(0,2).map(c => c.id) : [cards[0].id];
    ids.push(cards.find(c => c.rank !== (pair || cards[0]).rank).id);
    await choose(page,ids);
    const predicted = E.preview(initial,ids);
    const proof = page.locator('#proofCards .filled');
    assert.equal(await page.locator('#hand .scoring').count(),predicted.scoring.length);
    assert.equal(await page.locator('#hand .unused').count(),1);
    const order = await proof.allTextContents();
    await page.locator('#sort').tap();
    assert.deepEqual(await proof.allTextContents(),order);
    await proof.first().tap();
    assert.deepEqual(await proof.allTextContents(),order.slice(1));
    await page.locator('#hint').tap();
    assert.equal(await proof.count(),0);
    for (const key of '123456') await page.keyboard.press(key);
    assert.equal(await proof.count(),5);
    await page.keyboard.press('Escape');
    assert.equal(await proof.count(),0);
    assert.deepEqual(await state(page),initial);
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
});

test('the journal filters the remaining deck, retains navigation and does not reveal draw order',async()=>{
  const {context,page,errors} = await setup([360,640],'en');
  try {
    await page.locator('.guide-link').click();
    await page.locator('#modalFooter button').first().click();
    assert.equal(await page.locator('.rule').count(),12);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#overlay').getAttribute('data-kind'),'guide');
    await page.keyboard.press('Escape');
    await start(page);
    const initial = await state(page);
    await page.locator('#deck').tap();
    await page.locator('[data-tab="draw"]').tap();
    const ids = await page.locator('.pack [data-card]').evaluateAll(items => items.map(el => el.dataset.card));
    const expected = E.cardsFor(initial,initial.draw).sort((a,b) => E.SUITS.indexOf(a.suit)-E.SUITS.indexOf(b.suit)||a.rank-b.rank);
    assert.deepEqual(ids,expected.map(c=>c.id));
    await page.locator('[data-tab="route"]').tap();
    assert.equal(await page.locator('.itinerary').count(),8);
    await page.evaluate(()=>BooplandI18n.setLanguage('ja'));
    assert.equal(await page.locator('[data-tab="route"]').getAttribute('aria-pressed'),'true');
    await page.keyboard.press('Escape');
    assert.deepEqual(await state(page),initial);
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
});

test('shop previews use a copy, edits to retained cards redraw, and closing the receipt returns to shop', async () => {
  const raw = await fs.readFile(path.join(__dirname,'fixtures/shop-v1.json'),'utf8');
  const {context,page,errors} = await setup([1280,720],'zh-CN',raw);
  try {
    await page.locator('#modalFooter .primary').click();
    const initial = await state(page);
    await page.locator('.receipt').click();
    assert.ok(await page.locator('.trace-row').count() > 0);
    await page.keyboard.press('Escape');
    await page.locator('#workbench').click();
    const id = initial.hand[0];
    await page.locator('.deck-grid [data-card="' + id + '"]').click();
    await page.locator('#editSelect').selectOption('rank');
    assert.deepEqual(await state(page),initial);
    const next = E.clone(initial);
    assert.ok(E.editCard(next,id,'rank').ok);
    await page.locator('#applyEdit').click();
    assert.deepEqual(await state(page),next);
    const rank = next.deck.find(c=>c.id===id).rank;
    const shown = await page.locator('#hand [data-card="' + id + '"] .corner').textContent();
    assert.equal(shown.slice(0,-1),({11:'J',12:'Q',13:'K',14:'A'})[rank] || String(rank));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#overlay').getAttribute('data-kind'),'shop');
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
});

test('final trial fits long localized scores and selected cards in portrait and landscape', async () => {
  let late;
  require('./simulation.cjs').simulate('PAPER',{checkpoint(s){
    if (s.phase === 'play' && s.stage === 7 && s.round === 2) late = E.clone(s);
  }});
  const {context,page,errors} = await setup([320,568],'zh-CN',E.serialize(late));
  try {
    await page.emulateMedia({reducedMotion:'reduce'});
    await start(page);
    await choose(page,E.bestHand(late).ids);
    for (const [width,height] of [[320,568],[360,640],[390,844],[412,732],[568,320],[844,390],[960,540],
      [720,580],[768,1024],[1024,768],[1280,720],[1920,1080]]) {
      await page.setViewportSize({width,height});
      for (const locale of Object.keys(D)) {
        const issues = await page.evaluate(lang=>{
          BooplandI18n.setLanguage(lang);
          const box = el => el.getBoundingClientRect();
          const note = box(document.querySelector('.note')), errors = [];
          for (const item of document.querySelectorAll('.scoreboard,.equation,#hand .playing-card,.actions button,#score,#target,#forecast,#mult,#details')) {
            const r = box(item);
            if (item.scrollWidth > item.clientWidth + 2 || r.x < 0 || r.y < 0 || r.right > innerWidth || r.bottom > innerHeight) errors.push(item.id || item.className);
            if (item.matches('.playing-card') && r.top < note.bottom-1) errors.push('overlapping card');
            if (item.id === 'details' && r.bottom > note.top+1) errors.push('overlapping score');
          }
          return errors;
        },locale);
        assert.deepEqual(issues,[],locale+' '+width+'x'+height);
      }
    }
    assert.deepEqual(await state(page),late);
    assert.deepEqual(errors,[]);
  } finally {await context.close();}
});
