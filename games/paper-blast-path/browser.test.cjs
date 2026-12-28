'use strict';
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const E=require('./engine.js');
const {solveRoom,steer}=require('./replay.cjs');
const locales=require('./locales.js');
const target=pathToFileURL(path.join(__dirname,'index.html')).href;
const out=path.join(os.tmpdir(),'paper-blast-path-qa');fs.mkdirSync(out,{recursive:true});
let browser;
before(async()=>{browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});});
after(async()=>{await browser?.close();});
async function open(viewport,lang='en',save){
  const context=await browser.newContext({viewport,deviceScaleFactor:1,hasTouch:true});
  if(save!==undefined)await context.addInitScript(value=>localStorage.setItem('boopland-paper-blast-path-v1',value),save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',err=>errors.push(String(err)));page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});page.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));
  await page.goto(target+'?lang='+lang);await page.waitForFunction(()=>!!window.PaperBlastGame);return {context,page,errors};
}
async function fits(page,selectors){
  const bad=await page.evaluate(selectors=>{const result=[],w=innerWidth,h=innerHeight;if(document.documentElement.scrollWidth>w+1||document.documentElement.scrollHeight>h+1)result.push('page overflow '+document.documentElement.scrollWidth+'x'+document.documentElement.scrollHeight);
    for(const selector of selectors){for(const e of document.querySelectorAll(selector)){if(!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.x<-.5||r.y<-.5||r.right>w+.5||r.bottom>h+.5)result.push(selector+' '+JSON.stringify({x:r.x,y:r.y,w:r.width,h:r.height}));}}return result;},selectors);
  assert.deepEqual(bad,[]);
}
const sizes=[{width:320,height:568},{width:568,height:320},{width:1280,height:720}];
for(const lang of ['zh-CN','de'])for(const viewport of sizes){
  test(`${lang} ${viewport.width}×${viewport.height}: first-run dialog, running room and help fit`,async()=>{
    const {context,page,errors}=await open(viewport,lang);
    assert.equal(await page.title(),locales[lang].title);assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.match(await page.locator('.back').getAttribute('href'),new RegExp('games.html\\?lang='+lang));
    await fits(page,['.dialog','.dialog-head','.dialog-actions','#primaryButton','.dialog-actions a']);
    await page.screenshot({path:path.join(out,`${lang}-${viewport.width}-intro.png`)});
    await page.locator('#primaryButton').click();await page.waitForTimeout(100);
    await fits(page,['.topbar','.roomline','.hud','#scene','.notice','.controls button','.back']);
    assert.equal((await page.evaluate(()=>PaperBlastGame.snapshot())).paused,false);
    await page.screenshot({path:path.join(out,`${lang}-${viewport.width}-play.png`)});
    await page.locator('#helpButton').click();await fits(page,['.dialog','.dialog-actions','#primaryButton','.dialog-actions a']);
    const scroll=await page.locator('.dialog-scroll').evaluate(e=>({client:e.clientHeight,total:e.scrollHeight}));assert.ok(scroll.total>=scroll.client);
    await page.locator('#primaryButton').click();assert.deepEqual(errors,[]);await context.close();
  });
}
test('tablet and additional phone orientations keep canvas and all controls visible',async()=>{
  const {context,page,errors}=await open({width:390,height:844},'de');await page.locator('#primaryButton').click();
  for(const viewport of [{width:390,height:844},{width:768,height:1024},{width:1024,height:768},{width:844,height:390}]){await page.setViewportSize(viewport);await page.waitForTimeout(40);await fits(page,['.back','.hud','#scene','.notice','.controls button']);}
  assert.deepEqual(errors,[]);await context.close();
});
test('all remaining locales render translated UI, title and help without errors',async()=>{
  for(const lang of ['en','ja','ko','fr','es','pt-BR','vi','tr','id','zh-TW','ru','it']){const {context,page,errors}=await open({width:568,height:320},lang);assert.equal(await page.title(),locales[lang].title);await page.locator('#primaryButton').click();await page.locator('#helpButton').click();assert.match(await page.locator('#dialogBody').textContent(),new RegExp(locales[lang].popDesc.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));await fits(page,['.dialog-actions','.back','.controls']);assert.deepEqual(errors,[]);await context.close();}
});
test('keyboard controls place, detonate, steer, pause, reset and restart real physics',async()=>{
  const {context,page,errors}=await open({width:1280,height:720});await page.locator('#primaryButton').click();await page.waitForTimeout(70);
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(300);await page.keyboard.up('ArrowRight');await page.waitForTimeout(130);
  const moved=await page.evaluate(()=>PaperBlastGame.snapshot());assert.ok(moved.player.x>100);
  await page.keyboard.press('KeyX');await page.waitForTimeout(40);assert.ok((await page.evaluate(()=>PaperBlastGame.snapshot())).bomb);
  const contrast=await page.locator('#blastButton.armed:enabled').evaluate(b=>{
    const luminance=color=>color.match(/\d+/g).slice(0,3).reduce((sum,v,i)=>{
      const n=v/255;
      return sum+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
    },0);
    const css=getComputedStyle(b);
    const a=luminance(css.color),bg=luminance(css.backgroundColor);
    return (Math.max(a,bg)+.05)/(Math.min(a,bg)+.05);
  });
  assert.ok(contrast>=4.5,'Pop label must be readable as soon as the kernel lands');
  await page.keyboard.press('Space');await page.waitForTimeout(120);const launched=await page.evaluate(()=>PaperBlastGame.snapshot());assert.equal(launched.bomb,null);assert.ok(launched.player.y<460);
  await page.keyboard.press('Escape');const paused=await page.evaluate(()=>PaperBlastGame.snapshot());await page.waitForTimeout(150);assert.equal((await page.evaluate(()=>PaperBlastGame.snapshot())).frames,paused.frames);
  await page.locator('#primaryButton').click();await page.keyboard.press('KeyR');await page.waitForTimeout(40);const reset=await page.evaluate(()=>PaperBlastGame.snapshot());assert.equal(reset.player.x,70);assert.equal(reset.player.y,507);
  await page.keyboard.press('Escape');await page.locator('#secondaryButton').click();await page.locator('#primaryButton').click();await page.waitForTimeout(40);const fresh=await page.evaluate(()=>PaperBlastGame.snapshot());assert.equal(fresh.room,0);assert.equal(fresh.stats.seals,0);assert.equal(fresh.stats.stamps,0);assert.deepEqual(errors,[]);await context.close();
});
test('real touch hold and tap move and launch on 320px; rotation preserves the journey',async()=>{
  const {context,page,errors}=await open({width:320,height:568},'zh-CN');await page.locator('#primaryButton').tap();await page.waitForTimeout(80);
  const cdp=await context.newCDPSession(page),right=await page.locator('#right').boundingBox();
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:right.x+right.width/2,y:right.y+right.height/2,id:1}]});await page.waitForTimeout(350);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(100);
  const walked=await page.evaluate(()=>PaperBlastGame.snapshot());assert.ok(walked.player.x>110);
  await page.locator('#placeButton').tap();await page.waitForTimeout(40);assert.ok((await page.evaluate(()=>PaperBlastGame.snapshot())).bomb);await page.locator('#blastButton').tap();await page.waitForTimeout(100);assert.ok((await page.evaluate(()=>PaperBlastGame.snapshot())).player.y<470);
  await page.locator('#pauseButton').tap();const before=await page.evaluate(()=>PaperBlastGame.snapshot());await page.setViewportSize({width:568,height:320});await page.waitForTimeout(70);const after=await page.evaluate(()=>PaperBlastGame.snapshot());assert.equal(after.frames,before.frames);assert.deepEqual(after.checkpoint,before.checkpoint);assert.equal(after.player.x,before.player.x);assert.equal(after.player.y,before.player.y);await fits(page,['.dialog-actions','#primaryButton']);await page.locator('#primaryButton').tap();await fits(page,['.controls button','.back','#scene']);assert.deepEqual(errors,[]);await context.close();
});
test('saved progress resumes, map revisits work, and corrupt storage safely recovers',async()=>{
  const state=E.create(345);for(let i=0;i<7;i++)solveRoom(state,true);
  const {context,page,errors}=await open({width:320,height:568},'de',E.save(state));
  assert.equal(await page.locator('#primaryButton').textContent(),locales.de.continue);await page.locator('#primaryButton').click();let snap=await page.evaluate(()=>PaperBlastGame.snapshot());assert.equal(snap.room,7);assert.equal(snap.stats.stamps,7);assert.equal(await page.locator('[data-type=gust]').isEnabled(),true);assert.equal(await page.locator('[data-type=echo]').isEnabled(),false);
  await page.locator('[data-type=gust]').click();await page.waitForTimeout(30);assert.equal((await page.evaluate(()=>PaperBlastGame.snapshot())).type,'gust');
  assert.equal(await page.locator('#sideHint').textContent(),locales.de.gustDesc);
  await page.locator('#mapButton').click();await page.locator('[data-room="2"]').click();snap=await page.evaluate(()=>PaperBlastGame.snapshot());assert.equal(snap.room,2);assert.equal(snap.stats.stamps,7);
  assert.deepEqual(errors,[]);await context.close();
  const broken=await open({width:320,height:568},'de','{broken');assert.equal((await broken.page.evaluate(()=>PaperBlastGame.snapshot())).room,0);assert.ok((await broken.page.locator('#dialogBody').textContent()).includes(locales.de.recovered));assert.deepEqual(broken.errors,[]);await broken.context.close();
});
test('finished saves show the real ending and permit revisiting and a new journey',async()=>{
  const state=E.create(57);for(let i=0;i<24;i++)solveRoom(state,true);
  const ending=await open({width:390,height:844},'zh-CN',E.save(state));
  try {
    await ending.page.locator('.ending-art').evaluate(img=>img.decode());
    await ending.page.locator('#primaryButton').click();
    for(const room of [0,6,17,23]) {
      await ending.page.locator('[data-room="'+room+'"]').click();
      await ending.page.waitForFunction(id=>PaperBlastGame.snapshot().room===id && !PaperBlastGame.snapshot().paused,room);
      await ending.page.locator('[data-type=echo]').click();
      assert.equal(await ending.page.locator('#sideHint').textContent(),locales['zh-CN'].echoDesc);
      await fits(ending.page,['#scene','#sketch','.hud','.controls button']);
      await ending.page.locator('#mapButton').click();
    }
    assert.deepEqual(ending.errors,[]);
  } finally { await ending.context.close(); }
  const {context,page,errors}=await open({width:568,height:320},'de',E.save(state));assert.equal((await page.evaluate(()=>PaperBlastGame.snapshot())).modal,'win');assert.equal(await page.locator('#dialogTitle').textContent(),locales.de.winTitle);assert.match(await page.locator('.ending-stats').textContent(),/74\/74/);await fits(page,['.dialog-actions','#primaryButton']);await page.locator('#primaryButton').click();await page.locator('[data-room="13"]').click();assert.equal((await page.evaluate(()=>PaperBlastGame.snapshot())).won,false);assert.equal((await page.evaluate(()=>PaperBlastGame.snapshot())).room,13);assert.deepEqual(errors,[]);await context.close();
});
test('cover SVG renders as a complete local illustration',async()=>{const context=await browser.newContext({viewport:{width:660,height:400}}),page=await context.newPage();await page.goto(pathToFileURL(path.join(__dirname,'cover.svg')).href);assert.equal(await page.locator('svg').count(),1);await page.screenshot({path:path.join(out,'cover.png')});await context.close();});
test('a full room is completed via browser buttons and keyboard; UI and saved checkpoint agree',async()=>{
  const {context,page,errors}=await open({width:1280,height:720},'en');await page.clock.install();await page.locator('#primaryButton').click();await page.clock.runFor(80);
  let held=0;
  async function drive(x,top){
    for(let i=0;i<250;i++){
      const s=await page.evaluate(()=>PaperBlastGame.snapshot());
      if(s.player.grounded&&Math.abs(s.player.x-x)<5&&Math.abs(s.player.vx)<25&&(top===undefined||Math.abs(s.player.y-(top-13))<1))break;
      const dir=steer(s.player,x);
      if(dir!==held){if(held)await page.keyboard.up(held>0?'ArrowRight':'ArrowLeft');if(dir)await page.keyboard.down(dir>0?'ArrowRight':'ArrowLeft');held=dir;}
      await page.clock.runFor(40);
      if(i===249)throw Error('Browser route failed: '+JSON.stringify(s));
    }
    if(held){await page.keyboard.up(held>0?'ArrowRight':'ArrowLeft');held=0;}await page.clock.runFor(70);
  }
  await drive(100);
  for(const [x,top]of [[250,400],[465,280],[690,385]]){
    await page.locator('#placeButton').click();await page.clock.runFor(25);await page.locator('#blastButton').click();await page.clock.runFor(20);await drive(x,top);
  }
  let snap=await page.evaluate(()=>PaperBlastGame.snapshot());assert.equal(snap.stats.seals,3);assert.equal(await page.locator('#sealStatus').textContent(),'Petals 3/3');assert.equal(await page.locator('#doorStatus').textContent(),'Door open');
  assert.deepEqual(snap.checkpoint,{room:0,x:465,y:267});
  const stored=await page.evaluate(()=>localStorage.getItem('boopland-paper-blast-path-v1'));assert.equal(E.load(stored).recovered,false);assert.equal(E.load(stored).state.rooms[0].seals.length,3);
  await page.keyboard.down('ArrowRight');for(let i=0;i<70;i++){await page.clock.runFor(40);if((await page.evaluate(()=>PaperBlastGame.snapshot())).room===1)break;}await page.keyboard.up('ArrowRight');
  snap=await page.evaluate(()=>PaperBlastGame.snapshot());assert.equal(snap.room,1);assert.equal(snap.stats.cleared,1);assert.equal(await page.locator('#roomName').textContent(),locales.en.room1);
  await page.screenshot({path:path.join(out,'browser-room-2.png')});assert.deepEqual(errors,[]);await context.close();
});
test('blocked localStorage still starts and plays without an uncaught error',async()=>{
  const context=await browser.newContext({viewport:{width:320,height:568}});
  await context.addInitScript(()=>{Storage.prototype.getItem=function(){throw new DOMException('denied','SecurityError');};Storage.prototype.setItem=function(){throw new DOMException('denied','SecurityError');};});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto(target+'?lang=en');await page.waitForFunction(()=>!!window.PaperBlastGame);assert.ok((await page.locator('#dialogBody').textContent()).includes(locales.en.storageOff));await page.locator('#primaryButton').click();await page.waitForTimeout(50);assert.equal((await page.evaluate(()=>PaperBlastGame.snapshot())).paused,false);assert.deepEqual(errors,[]);await context.close();
});
test('ordinary static HTTP serving resolves local assets and preserves the return language',async()=>{
  const loaded=new Set();
  const http=require('node:http'),root=path.resolve(__dirname,'../..');
  const server=http.createServer((req,res)=>{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+pathname);
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return;}loaded.add(path.basename(file));const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp'}[path.extname(file)]||'application/octet-stream';res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});res.end(data);});
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('requestfailed',r=>errors.push(r.url()));
  try{const port=server.address().port;await page.goto(`http://127.0.0.1:${port}/games/paper-blast-path/index.html?lang=ja`);await page.waitForFunction(()=>!!window.PaperBlastGame);assert.equal(await page.title(),locales.ja.title);assert.equal(await page.locator('.back').getAttribute('href'),`http://127.0.0.1:${port}/games.html?lang=ja`);await page.locator('#primaryButton').click();await page.waitForTimeout(50);assert.equal((await page.evaluate(()=>PaperBlastGame.snapshot())).paused,false);assert.deepEqual(errors,[]);}
  finally{await context.close();await new Promise(resolve=>server.close(resolve));}
  assert.ok(!loaded.has('landscapes.webp'));
  for(const asset of ['art.js','courier-boop.webp','stationery.webp','sprig.svg'])assert.ok(loaded.has(asset),asset);
});
