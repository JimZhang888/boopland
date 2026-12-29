const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const { chromium } = require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const E = require('./engine.js');
const bot = require('./solver.cjs');
const SAVE = 'boopland-paper-beast-v1';
const URL = pathToFileURL(path.join(__dirname, 'index.html')).href;
const screenshots = path.join(os.tmpdir(), 'paper-beast-lineage-qa');
fs.mkdirSync(screenshots, { recursive: true });
let browser;
test.before(async () => { browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true }); });
test.after(async () => { await browser?.close(); });
async function open(viewport, lang, save) {
  const context = await browser.newContext({ viewport, locale: lang === 'zh-CN' ? 'zh-CN' : 'de-DE' });
  await context.addInitScript(({ save, key }) => { localStorage.removeItem(key); if (save) localStorage.setItem(key, save); }, { save, key: SAVE });
  const page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL + '?lang=' + lang);
  await page.waitForFunction(() => window.PaperBeastGame);
  return { context, page, errors };
}
async function fits(page, selectors) {
  const overflow = await page.evaluate(() => ({ x: document.documentElement.scrollWidth > innerWidth, y: document.documentElement.scrollHeight > innerHeight }));
  assert.deepEqual(overflow, { x: false, y: false });
  for (const selector of selectors) {
    const rect = await page.locator(selector).boundingBox(); assert.ok(rect, selector + ' has bounds');
    const view = page.viewportSize();
    assert.ok(rect.x >= -1 && rect.y >= -1 && rect.x + rect.width <= view.width + 1 && rect.y + rect.height <= view.height + 1, selector + ' within viewport: ' + JSON.stringify(rect));
    assert.ok(rect.width > 15 && rect.height > 15, selector + ' usable size');
  }
}
for (const viewport of [{ width:320,height:568 },{ width:568,height:320 },{ width:1280,height:720 },{ width:768,height:1024 }]) for (const lang of ['zh-CN','de']) {
  test(`file UI, intro, movement, turns and overlays: ${viewport.width}x${viewport.height} ${lang}`, async () => {
    const { context,page,errors } = await open(viewport, lang);
    await fits(page, ['.back','#modal-action','#modal-close','.dialog-foot a']);
    assert.equal(await page.locator('#modal').evaluate(el => el.open), true);
    await page.screenshot({ path:path.join(screenshots,`${viewport.width}-${lang}-intro.png`) });
    await page.locator('#modal-action').click();
    await page.waitForSelector('.board');
    await fits(page, ['.back','.board','#primary','#family','#move-mode','#skill-select']);
    assert.equal(await page.locator('.cell').count(), 42);
    const before = await page.evaluate(() => PaperBeastGame.snapshot());
    await page.locator('.cell[data-x="0"][data-y="4"]').click();
    const moved = await page.evaluate(() => PaperBeastGame.snapshot());
    assert.equal(moved.battle.units[0].y, 4); assert.equal(moved.battle.units[0].ap, before.battle.units[0].ap - 1);
    await page.locator('#primary').click();
    assert.equal(await page.evaluate(() => PaperBeastGame.snapshot().battle.round), 2);
    await page.locator('[data-select="2"]').click();
    await page.locator('#skill-select').selectOption('dart');
    assert.ok(await page.locator('#skill-info').innerText());
    await page.screenshot({ path:path.join(screenshots,`${viewport.width}-${lang}-battle.png`) });
    await page.locator('#family').click(); await fits(page, ['#modal-close','#modal-action','.dialog-foot a']);
    await page.locator('#modal-action').click(); await page.locator('#help').click();
    await fits(page, ['#modal-close','#modal-action']); await page.locator('#modal-action').click();
    const saved = await page.evaluate(key => localStorage.getItem(key), SAVE);
    assert.deepEqual(E.restore(saved), await page.evaluate(() => PaperBeastGame.snapshot()));
    assert.ok((await page.locator('.back').getAttribute('href')).includes('lang=' + lang));
    assert.deepEqual(errors, []); await context.close();
  });
}
test('all fourteen dictionaries are complete, localized and title-linked', async () => {
  const { context,page,errors } = await open({width:1280,height:720}, 'en');
  const report = await page.evaluate(() => {
    const ds = PaperBeastMessages, keys = Object.keys(ds.en), issues = [];
    for (const [language, d] of Object.entries(ds)) {
      for (const key of keys) if (!d[key] || typeof d[key] !== 'string') issues.push(language + ':' + key);
      if (!['zh-CN','zh-TW','ja'].includes(language)) for (const key of keys) if (/[\u3400-\u9fff]/.test(d[key])) issues.push(language + ':Chinese:' + key);
    }
    return { count:keys.length, issues };
  });
  assert.deepEqual(report.issues, []);
  assert.equal(report.count, 147); // 144 original entries and three coordinated swap messages
  assert.ok(await page.evaluate(() => Object.values(PaperBeastMessages).every(d => d.relay && d.relayTip && d.err_relay)));
  for (const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']) {
    await page.evaluate(lang => BooplandI18n.setLanguage(lang,false), lang);
    assert.equal(await page.title(), await page.evaluate(lang => PaperBeastMessages[lang].title, lang));
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    assert.ok((await page.locator('.back').getAttribute('href')).includes('lang='+lang));
  }
  assert.deepEqual(errors, []); await context.close();
});
function earnedPhase(phase, cleared) {
  let s = E.newGame(17);
  for (let i=0;i<300;i++) { if (s.phase===phase && (cleared===undefined || s.cleared===cleared)) return s; bot.advance(s); }
  throw Error('Cannot reach '+phase);
}
test('reward, breeding previews, lineage, victory and retry bind to earned engine states', async () => {
  for (const viewport of [{width:320,height:568},{width:568,height:320},{width:1280,height:720}]) {
    const reward = earnedPhase('reward',4);
    const {context,page,errors} = await open(viewport,'de',E.serialize(reward));
    await fits(page,['#primary','#family','.back','.reward-options']);
    await page.locator('[data-select="2"]').click();
    const available = await page.locator('[data-reward]:not(:disabled)').first().getAttribute('data-reward');
    await page.locator('[data-reward="'+available+'"]').click(); await page.locator('#primary').click();
    assert.equal(await page.evaluate(() => PaperBeastGame.snapshot().phase),'breed');
    await fits(page,['#primary','#partner-select','#preview-details']);
    await page.locator('#partner-select').selectOption('3');
    await page.screenshot({path:path.join(screenshots,`${viewport.width}-de-breed.png`)});
    const breeding = await page.evaluate(() => PaperBeastGame.snapshot()), expected = E.offspring(breeding,3);
    await page.locator('#preview-details').click();
    assert.equal(await page.locator('.child-detail').count(),4); await fits(page,['#modal-action','#modal-close']);
    await page.locator('#modal-action').click(); await page.locator('#primary').click();
    const after = await page.evaluate(() => PaperBeastGame.snapshot());
    assert.equal(after.generation,2); assert.deepEqual(after.archive.slice(4),expected.children);
    await page.locator('#family').click(); assert.equal(await page.locator('.family-cards button').count(),8);
    await page.screenshot({path:path.join(screenshots,`${viewport.width}-de-family.png`)});
    await page.locator('#modal-action').click(); await page.locator('#primary').click();
    assert.equal(await page.evaluate(() => PaperBeastGame.snapshot().battle.units.filter(u=>u.team==='ally').length),4);
    assert.deepEqual(errors,[]); await context.close();
  }
  const won = bot.campaign(17,true).state;
  const {context,page,errors} = await open({width:320,height:568},'zh-CN',E.serialize(won));
  await fits(page,['#primary','#family','.back']);
  assert.equal(await page.evaluate(()=>PaperBeastGame.snapshot().phase),'victory');
  await page.locator('#primary').click(); await page.locator('#modal-action').click();
  assert.equal(await page.evaluate(()=>PaperBeastGame.snapshot().cleared),0);
  assert.deepEqual(errors,[]); await context.close();
});
test('reload preserves live battle; corrupted save safely recovers', async () => {
  const context=await browser.newContext({viewport:{width:568,height:320}}), page=await context.newPage(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(URL+'?lang=zh-CN'); await page.locator('#modal-action').click();
  await page.locator('.cell[data-x="0"][data-y="4"]').click();
  const old=await page.evaluate(()=>PaperBeastGame.snapshot()); await page.reload();
  assert.deepEqual(await page.evaluate(()=>PaperBeastGame.snapshot()),old);
  assert.equal(await page.locator('#modal').evaluate(el=>el.open),false);
  await page.evaluate(key=>localStorage.setItem(key,'{broken'),SAVE); await page.reload();
  assert.equal(await page.locator('#modal').evaluate(el=>el.open),true);
  assert.equal(await page.evaluate(()=>PaperBeastGame.snapshot().cleared),0);
  await page.locator('#modal-action').click(); assert.equal(await page.locator('.cell').count(),42);
  assert.deepEqual(errors,[]); await context.close();
});
test('original invalid skill saves show recovery and produce a reloadable new battle', async () => {
  const cases = [
    { fixture:'invalid-skill-array.json', viewport:{width:320,height:568}, lang:'zh-CN' },
    { fixture:'invalid-skill-nested-array.json', viewport:{width:568,height:320}, lang:'de' }
  ];
  for (const { fixture, viewport, lang } of cases) {
    const context = await browser.newContext({ viewport }), page = await context.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    try {
      await page.goto(URL + '?lang=' + lang);
      const raw = fs.readFileSync(path.join(__dirname, 'fixtures', fixture), 'utf8');
      await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), { key:SAVE, raw });
      await page.reload();
      assert.equal(await page.locator('#modal').evaluate(el => el.open), true);
      const warning = await page.evaluate(() => BooplandI18n.t('paper-beast.corrupt'));
      assert.ok((await page.locator('#modal-content').innerText()).includes(warning));
      assert.equal(await page.evaluate(() => PaperBeastGame.snapshot().phase), 'camp');
      await fits(page, ['#modal-action', '#modal-close', '.dialog-foot a']);
      await page.locator('#modal-action').click();
      await page.locator('.cell[data-x="0"][data-y="4"]').click();
      const live = await page.evaluate(() => PaperBeastGame.snapshot());
      const rawLive = await page.evaluate(key => localStorage.getItem(key), SAVE);
      assert.deepEqual(E.restore(rawLive), live);
      await page.reload();
      assert.equal(await page.locator('#modal').evaluate(el => el.open), false);
      assert.deepEqual(await page.evaluate(() => PaperBeastGame.snapshot()), live);
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  }
});
test('valid learned skill remains selectable after camp, battle and reload', async () => {
  const s = E.newGame(42); while (s.phase !== 'reward') bot.advance(s);
  assert.equal(E.chooseReward(s, 1, 'sunrise').ok, true); assert.equal(s.phase, 'camp');
  const context = await browser.newContext({viewport:{width:320,height:568}}), page = await context.newPage(), errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  try {
    await page.goto(URL + '?lang=de');
    await page.evaluate(({key,raw}) => localStorage.setItem(key,raw), {key:SAVE,raw:E.serialize(s)});
    await page.reload();
    assert.equal(await page.locator('#modal').evaluate(el => el.open), false);
    assert.deepEqual(await page.evaluate(() => PaperBeastGame.snapshot()), s);
    await page.locator('#primary').click();
    await page.locator('#skill-select').selectOption('sunrise');
    assert.equal(await page.locator('#skill-select').inputValue(), 'sunrise');
    assert.ok((await page.locator('#skill-info').innerText()).includes('3 AP'));
    await page.locator('#move-mode').click(); await page.locator('.cell[data-x="0"][data-y="4"]').click();
    const live = await page.evaluate(() => PaperBeastGame.snapshot());
    assert.deepEqual(E.restore(await page.evaluate(key => localStorage.getItem(key), SAVE)), live);
    await page.reload();
    assert.equal(await page.locator('#modal').evaluate(el => el.open), false);
    assert.deepEqual(await page.evaluate(() => PaperBeastGame.snapshot()), live);
    await page.locator('#skill-select').selectOption('sunrise');
    assert.equal(await page.locator('#skill-select').inputValue(), 'sunrise');
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
});
test('real touch attacks win a battle, teach a reward and advance the campaign', async () => {
  const context=await browser.newContext({viewport:{width:320,height:568},hasTouch:true,isMobile:true}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(URL+'?lang=zh-CN');await page.locator('#modal-action').tap();
  let commands=0, damageActions=0;
  // The external solver proposes commands on a copy. Every command is then
  // executed by actual touch UI controls, and compared with the independent engine.
  while(commands<100){
    const live=await page.evaluate(()=>PaperBeastGame.snapshot());if(live.phase!=='battle')break;
    const working=E.clone(live),actions=[];
    const recording=new Proxy({...E},{get(target,prop){
      if(['move','useSkill','endTurn'].includes(prop))return (s,...args)=>{actions.push({type:prop,args});return target[prop](s,...args);};
      return target[prop];
    }});
    // Load the independent policy against a recording facade, not the page engine.
    const vm=require('node:vm'),sandbox={module:{exports:{}},exports:{},require:k=>k==='./engine.js'?recording:require(k)};
    vm.runInNewContext(fs.readFileSync(path.join(__dirname,'solver.cjs'),'utf8'),sandbox);
    sandbox.module.exports.turn(working);
    for(const action of actions){
      if(action.type==='endTurn')await page.locator('#primary').tap();
      else {
        await page.locator('[data-select="'+action.args[0]+'"]').tap();
        if(action.type==='move'){
          await page.locator('#move-mode').tap();await page.locator(`.cell[data-x="${action.args[1]}"][data-y="${action.args[2]}"]`).tap();
        }else{
          await page.locator('#skill-select').selectOption(action.args[1]);await page.locator(`.cell[data-x="${action.args[2]}"][data-y="${action.args[3]}"]`).tap();damageActions++;
        }
      }
      commands++;
    }
    assert.deepEqual(await page.evaluate(()=>PaperBeastGame.snapshot()),working);
  }
  const won=await page.evaluate(()=>PaperBeastGame.snapshot());assert.equal(won.phase,'reward');assert.equal(won.cleared,1);assert.ok(damageActions>5);
  await page.locator('#primary').tap();assert.equal(await page.evaluate(()=>PaperBeastGame.snapshot().phase),'camp');
  await page.locator('#primary').tap();assert.equal(await page.evaluate(()=>PaperBeastGame.snapshot().battle.stage),1);
  assert.deepEqual(errors,[]);await context.close();
});
test('defeat and retry preserve lineage; unavailable storage stays playable', async () => {
  const lost=E.newGame(1);E.startBattle(lost);for(let i=0;i<31&&lost.phase==='battle';i++)E.endTurn(lost);
  assert.equal(lost.phase,'defeat');
  const {context,page,errors}=await open({width:568,height:320},'de',E.serialize(lost));
  await fits(page,['#primary','#family','.back']);await page.locator('#primary').click();
  const retried=await page.evaluate(()=>PaperBeastGame.snapshot());assert.equal(retried.phase,'battle');assert.equal(retried.battle.round,1);assert.deepEqual(retried.archive,lost.archive);
  assert.deepEqual(errors,[]);await context.close();
  const noStore=await browser.newContext({viewport:{width:320,height:568}});
  await noStore.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('Storage blocked');}});});
  const p=await noStore.newPage(),faults=[];p.on('pageerror',e=>faults.push(e.message));await p.goto(URL+'?lang=de');await p.locator('#modal-action').click();
  await p.locator('.cell[data-x="0"][data-y="4"]').click();assert.equal(await p.evaluate(()=>PaperBeastGame.snapshot().battle.units[0].y),4);
  assert.ok((await p.locator('#notice').innerText()).includes('Speichern'));assert.deepEqual(faults,[]);await noStore.close();
});
test('static HTTP entry loads relative assets without external requests', async () => {
  const root=path.resolve(__dirname,'../..'), server=http.createServer((req,res)=>{
    const file=path.join(root,decodeURIComponent(req.url.split('?')[0]));
    if (!file.startsWith(root)) {res.writeHead(403);res.end();return;}
    fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);res.end();return;} const ext=path.extname(file);res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'})[ext]||'application/octet-stream');res.end(data);});
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const context=await browser.newContext(),page=await context.newPage(),external=[],errors=[];
  page.on('request',req=>{if(!req.url().startsWith('http://127.0.0.1:'))external.push(req.url());});
  page.on('pageerror',e=>errors.push(e.message));
  try{
    const response=await page.goto('http://127.0.0.1:'+server.address().port+'/games/paper-beast-lineage/index.html?lang=de');
    assert.equal(response.status(),200);await page.locator('#modal-action').click();assert.equal(await page.locator('.cell').count(),42);assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
  }finally{await context.close();await new Promise(r=>server.close(r));}
});

test('illustrated guide keeps the seed and the start action accessible', async () => {
  const {context, page, errors} = await open({ width: 320, height: 568 }, 'zh-CN');
  try {
    await page.locator('.welcome-art').evaluate(img => img.decode());
    await page.fill('#seed-input', '17');
    await page.click('#guide-toggle');
    assert.equal(await page.locator('#intro-guide .tutorial-row').count(), 7);
    assert.match(await page.locator('#intro-guide').textContent(), /换位互护/);
    assert.ok(await page.locator('#intro-guide').isVisible());
    await fits(page, ['#modal-action', '#modal-close', '#guide-toggle']);
    await page.click('#guide-toggle');
    assert.ok(await page.locator('#intro-guide').isHidden());
    await page.click('#modal-action');
    assert.equal(await page.evaluate(() => PaperBeastGame.snapshot().seed), E.newGame(17).seed);
    await page.locator('.cell.enemy').first().click();
    assert.ok(await page.locator('.detail-hero .beast-art').isVisible());
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
});

test('pair sketches track each pairing without changing the saved pedigree', async () => {
  const state = earnedPhase('breed', 8);
  const {context, page, errors} = await open({ width: 390, height: 844 }, 'zh-CN', E.serialize(state));
  try {
    for (const partner of [1, 2, 3, 1]) {
      await page.selectOption('#partner-select', String(partner));
      const labels = await page.locator('.pair').evaluateAll(pairs => pairs.map(p => p.getAttribute('aria-label')));
      const ids = labels.map(label => label.match(/\d+/g).map(Number));
      assert.deepEqual(ids, E.offspring(state, partner).pairs);
      assert.equal(await page.locator('.pair .beast-art').count(), 8);
      assert.deepEqual(await page.evaluate(() => PaperBeastGame.snapshot()), state);
    }
    await page.click('#primary');
    await page.click('#family');
    assert.equal(await page.locator('.family-links').count(), 2);
    assert.equal(await page.locator('.family-cards button').count(), 12);
    await page.locator('.family-cards [data-details="12"]').click();
    assert.match(await page.innerText('#modal-title'), /12/);
    assert.deepEqual(errors, []);
  } finally { await context.close(); }
});
