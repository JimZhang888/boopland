/* Run with NODE_PATH pointing at an existing Playwright installation. No install required. */
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const E=require('./engine.js'),S=require('./session.js');
const root=__dirname,base=pathToFileURL(path.join(root,'index.html')).href;
const chrome=process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
let browser;
test.before(async()=>{browser=await chromium.launch({headless:true,executablePath:chrome});fs.mkdirSync(path.join(root,'verification'),{recursive:true});});
test.after(async()=>{await browser?.close();});
async function fresh(options={}){
  const context=await browser.newContext({viewport:{width:1280,height:720},...options});const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('requestfailed',r=>errors.push(r.url()+': '+r.failure().errorText));
  return {context,page,errors};
}
async function start(page,lang='en',level='easy',side='w'){
  await page.goto(base+'?lang='+lang);await page.locator('#choose-level').selectOption(level);await page.locator('#choose-side').selectOption(side);await page.locator('#modal-content .primary').click();
}
async function saved(page){return page.evaluate(()=>JSON.parse(localStorage.getItem('paper-chess-v1')));}
async function clickMove(page,from,to){await page.locator(`[data-square="${from}"]`).click();await page.locator(`[data-square="${to}"]`).click();}
async function waitPlies(page,n){await page.waitForFunction(n=>JSON.parse(localStorage.getItem('paper-chess-v1')).game.moves.length===n,n,{timeout:20000});}
async function loadSave(page,data,lang='en'){
  await page.addInitScript(d=>localStorage.setItem('paper-chess-v1',JSON.stringify(d)),data);await page.goto(base+'?lang='+lang);
}
async function layout(page){
  return page.evaluate(()=>{
    const visible=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none';};
    const nodes=['.topbar .back','#help','#board-frame','#undo','#new','#resign','#status','#save-state'];
    const outside=nodes.flatMap(sel=>{const e=document.querySelector(sel),r=e.getBoundingClientRect();return visible(e)&&(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)?[{sel,rect:r.toJSON()}]:[];});
    return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,outside,board:document.querySelector('#board').getBoundingClientRect().toJSON(),cells:document.querySelectorAll('.square').length};
  });
}
test('file:// mouse moves, legal AI worker reply, round undo and refresh resume',async()=>{
  const {context,page,errors}=await fresh();try{
    let workers=0;page.on('worker',()=>workers++);await start(page,'zh-CN','hard');assert.equal(await page.locator('.square').count(),64);
    await page.locator('[data-square="e2"]').click();assert.equal(await page.locator('.legal').count(),2);await page.locator('[data-square="e4"]').click();await waitPlies(page,2);
    const data=await saved(page);assert.ok(E.Game.restore(data.game));assert.ok(workers>0,'Blob worker should run over file://');
    await page.reload();assert.equal((await saved(page)).game.moves.length,2);assert.match(await page.locator('#save-state').innerText(),/恢复/);
    await page.locator('#undo').click();assert.equal((await saved(page)).game.moves.length,0);assert.equal(await page.locator('[data-square="e2"] svg').count(),1);
    assert.match(await page.locator('.back').getAttribute('href'),/games\.html\?lang=zh-CN/);assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('keyboard navigation, flip, black opening and undo boundary',async()=>{
  const {context,page,errors}=await fresh();try{
    await start(page);await page.locator('[data-square="e2"]').focus();await page.keyboard.press('Enter');await page.keyboard.press('ArrowUp');await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');await waitPlies(page,2);assert.equal((await saved(page)).game.moves[0],'e2e4');
    await page.locator('#flip').click();assert.equal(await page.locator('.square').first().getAttribute('data-square'),'h1');
    await page.locator('#new').click();await page.locator('#choose-side').selectOption('b');await page.locator('#modal-content .primary').click();await waitPlies(page,1);assert.equal(await page.locator('#undo').isDisabled(),true);assert.equal((await saved(page)).firstSide,'b');assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('viewport fit: small portrait, short landscape, tablet and desktop',async()=>{
  const {context,page,errors}=await fresh();const report=[];try{
    await start(page,'zh-CN');
    for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]){
      await page.setViewportSize({width,height});await page.waitForTimeout(70);const l=await layout(page);report.push(l);
      assert.equal(l.outside.length,0,JSON.stringify(l));assert.ok(l.scrollWidth<=width&&l.scrollHeight<=height,JSON.stringify(l));assert.equal(l.cells,64);assert.ok(Math.abs(l.board.width-l.board.height)<1);
      await page.screenshot({path:path.join(root,'verification',`${width}x${height}.png`)});
      await page.locator('#help').click();const close=await page.locator('#close-modal').boundingBox();assert.ok(close.y>=0&&close.y+close.height<=height);await page.locator('#close-modal').click();
    }
    fs.writeFileSync(path.join(root,'verification','viewports.json'),JSON.stringify(report,null,2));assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('all fourteen locales, long text layouts, labels, language-preserving return',async()=>{
  const {context,page,errors}=await fresh();try{
    await start(page);
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']){
      await page.evaluate(lang=>BooplandI18n.setLanguage(lang,false),lang);assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.notEqual(await page.title(),'chess.pageTitle');
      assert.match(await page.locator('.back').getAttribute('href'),new RegExp('lang='+lang));
      for(const [width,height] of [[320,568],[568,320]]){await page.setViewportSize({width,height});await page.waitForTimeout(50);const l=await layout(page);assert.equal(l.outside.length,0,lang+JSON.stringify(l));assert.ok(l.scrollWidth<=width&&l.scrollHeight<=height,lang+JSON.stringify(l));}
      const missing=await page.evaluate(()=>[...document.querySelectorAll('[data-i18n],[data-i18n-label]')].filter(e=>(e.textContent||'').includes('chess.')||(e.getAttribute('aria-label')||'').includes('chess.')).length);assert.equal(missing,0);
      await page.locator('#help').click();assert.ok((await page.locator('#modal-content').innerText()).length>500);await page.locator('#close-modal').click();
    }
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('touch input and resizing preserve the current game',async()=>{
  const {context,page,errors}=await fresh({viewport:{width:390,height:844},hasTouch:true,isMobile:true});try{
    await start(page,'ja');await page.locator('[data-square="d2"]').tap();await page.locator('[data-square="d4"]').tap();await waitPlies(page,2);const before=(await saved(page)).game.moves;
    await page.setViewportSize({width:844,height:390});await page.waitForTimeout(80);assert.deepEqual((await saved(page)).game.moves,before);assert.equal((await layout(page)).outside.length,0);assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('resign, undo result, next games, completed match and restart',async()=>{
  const {context,page,errors}=await fresh();try{
    await start(page);
    async function resign(){await page.locator('#resign').click();await page.locator('#modal-content .primary').click();assert.match(await page.locator('#modal-content').innerText(),/resigned/);}
    await resign();await page.locator('#close-modal').click();await page.locator('#undo').click();assert.equal((await saved(page)).resigned,false);assert.equal(await page.locator('#human-score').innerText(),'0');
    for(let round=1;round<=3;round++){await resign();assert.equal(await page.locator('#computer-score').innerText(),String(round));if(round<3){await page.locator('#modal-content .primary').click();if(round===1)await waitPlies(page,1);}}
    assert.match(await page.locator('#modal-title').innerText(),/complete/);await page.locator('#modal-content .primary').click();await page.locator('#modal-content .primary').click();assert.equal((await saved(page)).archive.length,0);assert.equal((await saved(page)).game.moves.length,0);assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('saved checkmate wins and losses render, undo reopens play',async()=>{
  for(const [moves,winner] of [['f2f3 e7e5 g2g4 d8h4','b'],['e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7','w']]){
    const {context,page,errors}=await fresh();try{
      const m=new S.Match();for(const move of moves.split(' '))m.move(move);await loadSave(page,m.serialize());assert.match(await page.locator('#status').innerText(),winner==='w'?/You win/:/Computer wins/);
      assert.equal(await page.locator('.check').count(),1);await page.locator('#close-modal').click();await page.locator('#undo').click();assert.equal(S.Match.restore(await saved(page)).status().over,false);assert.deepEqual(errors,[]);
    }finally{await context.close();}
  }
});
test('corrupt storage, denied storage and unavailable Worker still allow play',async()=>{
  for(const mode of ['corrupt','denied','no-worker']){
    const {context,page,errors}=await fresh();try{
      if(mode==='denied')await context.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage denied','SecurityError');}});});
      if(mode==='no-worker')await context.addInitScript(()=>{window.Worker=function(){throw new Error('Worker unavailable');};});
      if(mode==='corrupt'){await page.addInitScript(()=>localStorage.setItem('paper-chess-v1','{not-json'));await page.goto(base+'?lang=en');assert.match(await page.locator('#save-state').innerText(),/Damaged/);await page.locator('#modal-content .primary').click();}
      else if(mode==='no-worker')await start(page);else await page.goto(base+'?lang=en');
      await clickMove(page,'e2','e4');await page.waitForFunction(()=>document.querySelectorAll('.move-row span')[2]?.textContent.length>0,{},{timeout:20000});
      if(mode==='denied')assert.match(await page.locator('#save-state').innerText(),/unavailable/);else assert.equal((await saved(page)).game.moves.length,2);
      await page.locator('#undo').click();assert.equal(await page.locator('[data-square="e2"] svg').count(),1);assert.deepEqual(errors,[]);
    }finally{await context.close();}
  }
});
test('undo and new-match cancel a pending computer calculation',async()=>{
  const {context,page,errors}=await fresh();try{
    await start(page,'en','hard');await page.evaluate(()=>{document.querySelector('[data-square="e2"]').click();document.querySelector('[data-square="e4"]').click();document.querySelector('#undo').click();});
    await page.waitForTimeout(500);assert.equal((await saved(page)).game.moves.length,0);
    await page.evaluate(()=>{document.querySelector('[data-square="d2"]').click();document.querySelector('[data-square="d4"]').click();document.querySelector('#new').click();});await page.locator('#modal-content .primary').click();await page.waitForTimeout(500);assert.equal((await saved(page)).game.moves.length,0);assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('real clicks complete castling, en-passant and all four promotion choices',async()=>{
  for(const [prefix,from,to,promotion] of [
    ['g1f3 g8f6 e2e4 e7e5 f1e2 f8e7','e1','g1',null],
    ['e2e4 a7a6 e4e5 d7d5','e5','d6',null],
    ...['q','r','b','n'].map(p=>['a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2','b7','a8',p])
  ]){
    const {context,page,errors}=await fresh();try{
      const m=new S.Match();for(const move of prefix.split(' '))assert.ok(m.move(move));await loadSave(page,m.serialize());
      await clickMove(page,from,to);
      if(promotion){assert.equal(await page.locator('[data-promotion]').count(),4);await page.locator(`[data-promotion="${promotion}"]`).click();}
      await waitPlies(page,prefix.split(' ').length+2);const data=await saved(page);assert.equal(data.game.moves[prefix.split(' ').length],from+to+(promotion||''));
      const g=E.Game.restore(data.game);g.undo();
      if(from==='e1'){assert.equal(g.state.board[E.index('g1')],'K');assert.equal(g.state.board[E.index('f1')],'R');}
      if(from==='e5'){assert.equal(g.state.board[E.index('d5')],null);assert.equal(g.state.board[E.index('d6')],'P');}
      if(promotion)assert.equal(g.state.board[0],promotion.toUpperCase());assert.deepEqual(errors,[]);
    }finally{await context.close();}
  }
});
test('draw result, half-point scoring, result layout and promotion cancel',async()=>{
  const {context,page,errors}=await fresh();try{
    const m=new S.Match();for(const move of 'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8'.split(' '))m.move(move);await loadSave(page,m.serialize(),'de');
    assert.equal(await page.locator('#human-score').innerText(),'½');assert.equal(await page.locator('#computer-score').innerText(),'½');await page.locator('#close-modal').click();
    for(const lang of ['de','pt-BR','ja'])for(const [width,height] of [[320,568],[568,320]]){
      await page.evaluate(lang=>BooplandI18n.setLanguage(lang,false),lang);await page.setViewportSize({width,height});await page.waitForTimeout(50);const l=await layout(page);assert.equal(l.outside.length,0,lang+JSON.stringify(l));assert.ok(l.scrollWidth<=width&&l.scrollHeight<=height,lang+JSON.stringify(l));
      const next=await page.locator('#next').boundingBox();assert.ok(next.y+next.height<=height);await page.screenshot({path:path.join(root,'verification',`result-${lang}-${width}x${height}.png`)});
    }
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
  const {context:c,page:p,errors:e}=await fresh();try{
    const m=new S.Match();for(const move of 'a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2'.split(' '))m.move(move);await loadSave(p,m.serialize());await clickMove(p,'b7','a8');await p.keyboard.press('Escape');assert.equal((await saved(p)).game.moves.length,8);assert.equal(await p.locator('#modal').evaluate(e=>e.open),false);await p.locator('#undo').click();assert.equal((await saved(p)).game.moves.length,6);assert.deepEqual(e,[]);
  }finally{await c.close();}
});
test('HTTP static hosting loads the same files without requests to remote services',async()=>{
  const http=require('node:http'),project=path.resolve(root,'../..'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
  const server=http.createServer((req,res)=>{
    const file=path.resolve(project,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!file.startsWith(project+path.sep)){res.writeHead(403).end();return;}
    fs.readFile(file,(error,data)=>{if(error){res.writeHead(404).end();return;}res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(data);});
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const {context,page,errors}=await fresh();const remote=[];
  page.on('request',request=>{if(!request.url().startsWith('http://127.0.0.1:')&&!request.url().startsWith('blob:'))remote.push(request.url());});
  try{
    await page.goto(`http://127.0.0.1:${server.address().port}/games/chess/index.html?lang=fr`);await page.locator('#modal-content .primary').click();await clickMove(page,'e2','e4');await waitPlies(page,2);assert.deepEqual(remote,[]);assert.deepEqual(errors,[]);assert.match(await page.locator('.back').getAttribute('href'),/lang=fr/);
  }finally{await context.close();await new Promise(resolve=>server.close(resolve));}
});
