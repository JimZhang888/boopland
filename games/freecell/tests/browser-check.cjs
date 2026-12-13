'use strict';
// Optional developer check. Uses an existing Playwright and browser installation.
// node tests/browser-check.cjs <playwright module path> <browser executable>
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.argv[2] || 'playwright');
const E = require('../engine.js');
const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const sizes = [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
const screenshots = path.join(__dirname, 'screenshots');
const report = { passed: [], failed: [], viewports: [], errors: [] };
let browser;
async function check(name, fn) {
  try { await fn(); report.passed.push(name); console.log(`PASS ${name}`); }
  catch (error) { report.failed.push({ name, error: error.message }); console.error(`FAIL ${name}: ${error.message}`); }
}
async function clickMove(page, board, m) {
  const source = m.from.type === 'column' ? `[data-focus="column-${m.from.index}-${board.columns[m.from.index].length - m.count}"]` : `[data-focus="cell-${m.from.index}-pile"]`;
  await page.locator(source).click({ position: { x: 8, y: 5 } });
  const target = m.to.type === 'column' && board.columns[m.to.index].length ? `[data-focus="column-${m.to.index}-${board.columns[m.to.index].length - 1}"]` : `[data-focus="${m.to.type}-${m.to.index}-pile"]`;
  await page.locator(target).click();
}
async function saved(page) { return page.evaluate(() => JSON.parse(localStorage.getItem('boopland-freecell-v1'))); }
async function layoutCheck(page, width, height) {
  await page.setViewportSize({ width, height });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const result = await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('.header,.stats,.table,.feedback,.toolbar,.toolbar button,.card,.pile,.rank-line,.center-suit')];
    const bad = nodes.filter(node => { const r = node.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.width < 1 || r.height < 1; }).map(node => ({ class: node.className, rect: node.getBoundingClientRect().toJSON() }));
    const obscured = [...document.querySelectorAll('.card')].filter(card => {
      const rank = card.querySelector('.rank-line').getBoundingClientRect();
      const bottom = (card.nextElementSibling || document.querySelector('#feedback')).getBoundingClientRect().top;
      return rank.bottom > bottom + 1.5 || rank.width < 1 || rank.height < 1;
    }).map(card => card.dataset.focus);
    return { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, bad, obscured };
  });
  assert.ok(result.width <= width, JSON.stringify(result));
  assert.ok(result.height <= height, JSON.stringify(result));
  assert.deepEqual(result.bad, [], JSON.stringify(result.bad));
  assert.deepEqual(result.obscured, [], `Obscured card ranks at ${width}x${height}: ${result.obscured}`);
  report.viewports.push(`${width}x${height}`);
}
(async () => {
  browser = await chromium.launch({ headless: true, executablePath: process.argv[3] || undefined });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: 'zh-CN' });
  const page = await context.newPage();
  page.on('pageerror', error => report.errors.push(error.message));
  await page.goto(`${url}?lang=zh-CN`);
  await check('file URL loads 52 cards and a language-preserving lobby link', async () => {
    assert.equal(await page.locator('.card').count(), 52);
    assert.equal(await page.title(), '空当接龙 · Boopland');
    assert.ok((await page.locator('a.back').getAttribute('href')).endsWith('games.html?lang=zh-CN'));
    assert.equal((await saved(page)).mode, 'notebook');
  });
  await check('mouse selection, legal move, illegal move, keyboard undo and reload', async () => {
    const before = E.newGame(1), m = { from: { type: 'column', index: 0 }, to: { type: 'cell', index: 0 }, count: 1 };
    await clickMove(page, before.board, m);
    let data = await saved(page); let loaded = E.deserialize(data.game); assert.deepEqual(loaded.game.board, E.play(before, m).game.board);
    const board = loaded.game.board;
    await page.locator(`[data-focus="column-1-${board.columns[1].length - 1}"]`).click();
    await page.locator('[data-focus="cell-0-pile"]').click();
    assert.equal((await saved(page)).game, data.game); assert.ok((await page.locator('#feedback').getAttribute('class')).includes('error'));
    await page.keyboard.press('Escape'); await page.reload();
    assert.equal(E.deserialize((await saved(page)).game).game.board.moves, 1);
    await page.keyboard.press('z'); assert.deepEqual(E.deserialize((await saved(page)).game).game, before);
  });
  await check('hint selects a legal move and collection can be undone', async () => {
    await page.locator('#hint').click(); assert.ok(await page.locator('.hint-target').count());
    assert.ok(await page.locator('.selected').count()); await page.keyboard.press('Escape');
    if (await page.locator('#collect').isEnabled()) { const prior = (await saved(page)).game; await page.locator('#collect').click(); await page.locator('#undo').click(); assert.equal((await saved(page)).game, prior); }
  });
  await check('seed validation, same-seed restart, daily and notebook choices', async () => {
    await page.locator('#new-game').click(); await page.locator('#seed-input').fill('0'); await page.locator('.seed-form button').click(); assert.ok(await page.locator('#seed-error').textContent());
    await page.locator('#seed-input').fill('617'); await page.locator('.seed-form button').click(); assert.equal(E.deserialize((await saved(page)).game).game.board.seed, 617);
    await page.locator('#new-game').click(); await page.getByRole('button', { name: '重开本局', exact: true }).click(); await page.getByRole('button', { name: '重新发牌', exact: true }).click(); assert.equal(E.deserialize((await saved(page)).game).game.board.moves, 0);
    await page.locator('#new-game').click(); await page.getByRole('button', { name: '今日牌局', exact: true }).click(); assert.equal((await saved(page)).mode, 'daily');
    await page.locator('#new-game').click(); await page.getByRole('button', { name: '三局笔记 · 1 → 617 → 2', exact: true }).click(); assert.equal((await saved(page)).mode, 'notebook');
  });
  await check('all eight languages change titles, controls, hints and accessible labels without resetting progress', async () => {
    const previous = (await saved(page)).game;
    for (const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']) {
      await page.evaluate(lang => window.BooplandI18n.setLanguage(lang), lang);
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      await page.locator('#hint').click();
      const text = await page.locator('body').innerText(); assert.ok(!text.includes('freecell.')); assert.ok(!text.includes('[object Object]'));
      assert.ok((await page.locator('.card').first().getAttribute('aria-label')).length > 10);
      assert.ok((await page.locator('a.back').getAttribute('href')).endsWith(`lang=${lang}`));
      assert.equal((await saved(page)).game, previous);
      await page.keyboard.press('Escape');
      await layoutCheck(page, 320, 568);
    }
    await page.evaluate(() => window.BooplandI18n.setLanguage('zh-CN'));
  });
  fs.mkdirSync(screenshots, { recursive: true });
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.activeElement.blur());
  for (const [width, height] of sizes) await check(`viewport ${width}x${height}`, async () => {
    await layoutCheck(page, width, height);
    if ([[320,568],[390,844],[568,320],[1280,720]].some(([w,h]) => w === width && h === height)) await page.screenshot({ path: path.join(screenshots, `${width}x${height}.png`) });
  });
  await check('column expansion and keyboard arrow navigation', async () => {
    await page.locator('[data-focus="inspect-0"]').click(); assert.equal(await page.locator('.inspect-list button').count(), 7);
    await page.locator('.inspect-list button').last().click(); assert.ok(await page.locator('.selected').count()); await page.keyboard.press('Escape');
    await page.locator('[data-focus="column-0-6"]').focus(); await page.keyboard.press('ArrowRight'); assert.equal(await page.evaluate(() => document.activeElement.dataset.index), '1');
  });
  await check('complete seed 1 through mouse moves, win, reload, undo, replay and next page', async () => {
    const solution = require('./solutions.json').find(s => s.seed === 1);
    await page.setViewportSize({ width: 1280, height: 720 });
    let game = E.newGame(1);
    for (const move of solution.moves) {
      await clickMove(page, game.board, move);
      game = E.play(game, move).game;
      assert.deepEqual(E.deserialize((await saved(page)).game).game.board, game.board);
    }
    assert.equal(await page.locator('#dialog-title').textContent(), '这一页，收齐了');
    assert.equal(E.isWon(E.deserialize((await saved(page)).game).game.board), true);
    await page.reload(); assert.equal(await page.locator('#dialog-title').textContent(), '这一页，收齐了');
    await page.locator('#dialog-content').getByRole('button', { name: '撤销', exact: true }).click();
    assert.equal(E.isWon(E.deserialize((await saved(page)).game).game.board), false);
    await clickMove(page, E.undo(game).board, solution.moves.at(-1));
    await page.getByRole('button', { name: '下一局', exact: true }).click();
    assert.equal((await saved(page)).page, 1); assert.equal(E.deserialize((await saved(page)).game).game.board.seed, 617);
  });
  await check('final notebook page completion and full-course restart', async () => {
    const solution = require('./solutions.json').find(s => s.seed === 2);
    let game = E.newGame(2); for (const move of solution.moves.slice(0,-1)) game = E.play(game,move).game;
    const win = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN' });
    await win.addInitScript(data => localStorage.setItem('boopland-freecell-v1', JSON.stringify(data)), { version:1,game:E.serialize(game),mode:'notebook',page:2,elapsed:100000 });
    const p = await win.newPage(); await p.goto(`${url}?lang=zh-CN`);
    await clickMove(p,game.board,solution.moves.at(-1)); assert.equal(await p.locator('#dialog-title').textContent(),'三页笔记，完成！');
    await p.getByRole('button',{name:'选择新牌局',exact:true}).click(); await p.getByRole('button',{name:'三局笔记 · 1 → 617 → 2',exact:true}).click();
    assert.equal((await saved(p)).page,0); assert.equal(E.deserialize((await saved(p)).game).game.board.seed,1); await win.close();
  });
  await check('a legally reached blocked game offers undo and restores its previous position', async () => {
    let state=0x51f0a123,blockedGame;
    const random=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0;};
    for(let seed=1;seed<=200&&!blockedGame;seed++){
      let game=E.newGame(seed);
      for(let n=0;n<80;n++){
        const moves=E.listMoves(game.board);
        if(!moves.length){if(!E.isWon(game.board))blockedGame=game;break;}
        game=E.play(game,moves[random()%moves.length]).game;
      }
    }
    assert.ok(blockedGame);
    const blocked=await browser.newContext({viewport:{width:568,height:320},locale:'zh-CN'});
    await blocked.addInitScript(data=>localStorage.setItem('boopland-freecell-v1',JSON.stringify(data)),{version:1,game:E.serialize(blockedGame),mode:'single',page:0,elapsed:300000});
    const p=await blocked.newPage();await p.goto(`${url}?lang=zh-CN`);
    assert.equal(await p.locator('#dialog-title').textContent(),'暂时无路可走');
    await p.locator('#dialog-content').getByRole('button',{name:'撤销',exact:true}).click();
    assert.deepEqual(E.deserialize((await saved(p)).game).game.board,E.undo(blockedGame).board);await blocked.close();
  });
  await check('double-click foundation move and safe collection each undo correctly', async () => {
    const solution=require('./solutions.json').find(s=>s.seed===1);
    let game=E.newGame(1),foundationMove;
    for(const move of solution.moves){
      if(move.to.type==='foundation'&&E.collectMoves(game.board).length){foundationMove=move;break;}
      game=E.play(game,move).game;
    }
    assert.ok(foundationMove);
    const fixture=await browser.newContext({viewport:{width:1280,height:720},locale:'zh-CN'});
    await fixture.addInitScript(data=>localStorage.setItem('boopland-freecell-v1',JSON.stringify(data)),{version:1,game:E.serialize(game),mode:'single',page:0,elapsed:10000});
    const p=await fixture.newPage();await p.goto(`${url}?lang=zh-CN`);
    const source=foundationMove.from.type==='column'?`[data-focus="column-${foundationMove.from.index}-${game.board.columns[foundationMove.from.index].length-1}"]`:`[data-focus="cell-${foundationMove.from.index}-pile"]`;
    await p.locator(source).dblclick({position:{x:8,y:5}});
    assert.deepEqual(E.deserialize((await saved(p)).game).game.board,E.play(game,foundationMove).game.board);
    await p.locator('#undo').click();assert.equal((await saved(p)).game,E.serialize(game));
    const safe=E.collectMoves(game.board);await p.locator('#collect').click();
    assert.deepEqual(E.deserialize((await saved(p)).game).game.board,E.playTurn(game,safe).game.board);
    await p.locator('#undo').click();assert.equal((await saved(p)).game,E.serialize(game));await fixture.close();
  });
  await check('rules and seed dialogs stay reachable in all languages on short landscape', async () => {
    await page.setViewportSize({width:568,height:320});
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
      await page.evaluate(lang=>window.BooplandI18n.setLanguage(lang),lang);
      await layoutCheck(page,568,320);
      await page.locator('#help').click();
      assert.ok(await page.locator('#dialog-content').innerText());
      const bounds=await page.locator('#close-dialog').boundingBox();assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.y+bounds.height<=320);
      await page.keyboard.press('Escape');await page.locator('#new-game').click();
      await page.locator('#seed-input').fill('999999999');await page.locator('.seed-form button').click();
      assert.equal(E.deserialize((await saved(page)).game).game.board.seed,999999999);
      await layoutCheck(page,568,320);
    }
    await page.evaluate(()=>window.BooplandI18n.setLanguage('zh-CN'));
  });
  await check('corrupt save safely opens a fresh deal', async () => {
    // Set corruption before app startup; pagehide intentionally saves the live
    // session, so writing just before reload would be overwritten by that save.
    await page.addInitScript(() => localStorage.setItem('boopland-freecell-v1', '{broken')); await page.reload();
    assert.equal(await page.locator('.card').count(), 52); assert.equal(E.deserialize((await saved(page)).game).game.board.moves, 0);
    assert.ok((await page.locator('#feedback').textContent()).includes('旧存档'));
  });
  await check('disabled storage remains playable', async () => {
    const blocked = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'en' });
    await blocked.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } }); });
    const p = await blocked.newPage(); p.on('pageerror', e => report.errors.push(e.message)); await p.goto(`${url}?lang=en`);
    assert.equal(await p.locator('.card').count(), 52); await clickMove(p, E.deal(1), { from: { type: 'column', index: 0 }, to: { type: 'cell', index: 0 }, count: 1 });
    assert.equal(await p.locator('.card').count(), 51); assert.equal(await p.locator('#moves').textContent(), '1 moves'); assert.ok((await p.locator('#save-mark').getAttribute('aria-label')).includes('unavailable'));
    await p.locator('#undo').click(); assert.equal(await p.locator('.card').count(), 52); await blocked.close();
  });
  await check('touch tap selection and move on a small portrait screen', async () => {
    const touch = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'en' });
    const p = await touch.newPage(); await p.goto(`${url}?lang=en`);
    await p.locator('[data-focus="column-0-6"]').tap(); await p.locator('[data-focus="cell-0-pile"]').tap();
    assert.equal(await p.locator('.card').count(), 51);
    await layoutCheck(p,568,320);
    assert.equal(await p.locator('.cell.occupied .center-suit').getAttribute('data-suit'), '♠');
    await p.locator('#undo').tap(); assert.equal(await p.locator('.card').count(), 52);
    await touch.close();
  });
  await check('plain static HTTP loads offline assets and preserves the language', async () => {
    const root=path.resolve(__dirname,'../../..');
    const files=new Set(['/i18n.js','/analytics.js','/assets/game-grain.svg','/assets/pencil-suits.css','/assets/pencil-suits.webp',
      ...['index.html','style.css','engine.js','game.js','translations.js'].map(f=>`/games/freecell/${f}`)]);
    const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
      '.svg':'image/svg+xml','.webp':'image/webp'};
    const server=http.createServer((request,response)=>{
      const pathname=new URL(request.url,'http://localhost').pathname;
      if(!files.has(pathname)){response.writeHead(404).end();return;}
      const file=path.join(root,'.'+pathname);const ext=path.extname(file);
      response.setHeader('Content-Type',types[ext]);
      response.end(fs.readFileSync(file));
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const httpContext=await browser.newContext();
    try{
      const p=await httpContext.newPage(),requests=[];p.on('request',r=>requests.push(r.url()));p.on('pageerror',e=>report.errors.push(e.message));
      p.on('response',r=>{ if (!r.ok()) report.errors.push(`${r.status()} ${r.url()}`); });
      await p.goto(`http://127.0.0.1:${server.address().port}/games/freecell/index.html?lang=fr`);
      assert.equal(await p.locator('.card').count(),52);assert.equal(await p.locator('html').getAttribute('lang'),'fr');
      await clickMove(p,E.deal(1),{from:{type:'column',index:0},to:{type:'cell',index:0},count:1});
      assert.equal(E.deserialize((await saved(p)).game).game.board.moves,1);
      assert.ok(requests.every(url=>new URL(url).hostname==='127.0.0.1'));
      assert.ok(requests.some(url=>url.endsWith('/assets/pencil-suits.webp')));
      assert.ok((await p.locator('a.back').getAttribute('href')).endsWith('games.html?lang=fr'));
    }finally{await httpContext.close();await new Promise(resolve=>server.close(resolve));}
  });
  await check('no JavaScript runtime errors', async () => assert.deepEqual(report.errors, []));
  await context.close();
})().catch(error => { report.failed.push({ name: 'browser harness', error: error.stack }); console.error(error); }).finally(async () => {
  if (browser) await browser.close();
  report.viewports = [...new Set(report.viewports)];
  fs.writeFileSync(path.join(__dirname, 'browser-results.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`${report.passed.length} passed, ${report.failed.length} failed`);
  process.exitCode = report.failed.length ? 1 : 0;
});
