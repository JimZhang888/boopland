/* Local integration checks: stock Node 22+ and an installed Chrome/Edge.
   Launches its own hidden headless process and removes only its own profile. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const E = require('./engine.js');
const messages = require('./translations.js');
const SAVE_KEY = 'boopland-paper-2048-v1';
const artifacts = path.join(__dirname,'verification');
const root = path.resolve(__dirname,'../..');
const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));
const checks=[];
const errors=[];
let processHandle, socket, profile, server, sessionId;
const pending = new Map();
let commandId=0;
function send(method,params={},target=sessionId) {
  const id=++commandId;
  return new Promise((resolve,reject)=> {
    const timer=setTimeout(()=>{ pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); },12000);
    pending.set(id,{resolve,reject,timer});
    socket.send(JSON.stringify({id,method,params,...(target?{sessionId:target}:{})}));
  });
}
async function evaluate(expression) {
  const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
  return result.result.value;
}
async function ready() {
  for(let n=0;n<80;n++) {
    try { if(await evaluate("document.readyState === 'complete' && document.querySelectorAll('#cells .cell').length === 16 && document.getElementById('board').style.getPropertyValue('--board-size') !== ''")) return; } catch {}
    await sleep(50);
  }
  throw new Error('Page did not initialize');
}
async function navigate(url) { await send('Page.navigate',{url}); await ready(); await sleep(80); }
async function reload() { await send('Page.reload'); await sleep(30); await ready(); await sleep(60); }
async function viewport(width,height,touch=false) {
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  await send('Emulation.setTouchEmulationEnabled',{enabled:touch,maxTouchPoints:1});
  await sleep(60);
}
async function state() { return JSON.parse(await evaluate(`localStorage.getItem(${JSON.stringify(SAVE_KEY)})`)); }
async function fixture(game,best=0) { await evaluate(`localStorage.setItem(${JSON.stringify(SAVE_KEY)},${JSON.stringify(E.serialize(game,best))})`); await reload(); }
async function click(selector) {
  const point=await evaluate(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});
  await sleep(180);
}
async function key(keyName) {
  const code={ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40,Escape:27,u:85,r:82}[keyName]||0;
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:keyName,code:keyName,windowsVirtualKeyCode:code});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:keyName,code:keyName,windowsVirtualKeyCode:code});
  await sleep(180);
}
async function screenshot(name) {
  const result=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
  fs.writeFileSync(path.join(artifacts,name+'.png'),Buffer.from(result.data,'base64'));
}
async function check(name,fn) { await fn(); checks.push(name); console.log('PASS '+name); }
const gameFrom = (board,extra={}) => ({board,score:0,moves:0,seed:12345,stage:0,undo:null,...extra});
const rowBoard = row => row.concat(Array(12).fill(0));

async function main() {
  const browser=process.env.PAPER2048_BROWSER || [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
  ].find(p=>fs.existsSync(p));
  if(!browser) throw new Error('No browser found. Set PAPER2048_BROWSER to a Chrome/Edge executable.');
  fs.mkdirSync(artifacts,{recursive:true});
  profile=fs.mkdtempSync(path.join(__dirname,'.browser-profile-'));
  processHandle=spawn(browser,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-component-update','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
  const endpoint=await new Promise((resolve,reject)=>{
    let output=''; const timer=setTimeout(()=>reject(new Error('No browser debugging endpoint')),15000);
    processHandle.on('error',reject);
    processHandle.stderr.on('data',chunk=>{output+=chunk; const match=output.match(/DevTools listening on (ws:\/\/[^\s]+)/); if(match){clearTimeout(timer);resolve(match[1]);}});
  });
  socket=new WebSocket(endpoint);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  socket.addEventListener('message',event=>{
    const data=JSON.parse(event.data);
    if(data.id){const p=pending.get(data.id);if(!p)return;clearTimeout(p.timer);pending.delete(data.id);data.error?p.reject(new Error(data.error.message)):p.resolve(data.result);}
    else if(data.method==='Runtime.exceptionThrown') errors.push(data.params.exceptionDetails.exception?.description||data.params.exceptionDetails.text);
    else if(data.method==='Log.entryAdded'&&data.params.entry.level==='error') errors.push(data.params.entry.text);
  });
  const target=await send('Target.createTarget',{url:'about:blank'},null);
  sessionId=(await send('Target.attachToTarget',{targetId:target.targetId,flatten:true},null)).sessionId;
  await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');
  await viewport(390,844,true);
  const fileURL=pathToFileURL(path.join(__dirname,'index.html')).href+'?lang=zh-CN';

  await check('direct file launch initializes and preserves lobby language',async()=>{
    await navigate(fileURL);
    assert.equal(await evaluate('document.title'),messages['zh-CN'].title);
    assert.equal((await state()).game.board.filter(Boolean).length,2);
    const href=await evaluate("document.querySelector('.back-link').href");
    assert.equal(new URL(href).searchParams.get('lang'),'zh-CN');
    assert(new URL(href).pathname.endsWith('/games.html'));
    assert.equal(await evaluate('document.querySelectorAll("select").length'),0);
  });
  await check('real arrow key merges four equal tiles once and updates score',async()=>{
    await fixture(gameFrom(rowBoard([2,2,2,2])));
    await key('ArrowLeft');
    const saved=await state(); assert.deepEqual(saved.game.board.slice(0,2),[4,4]); assert.equal(saved.game.score,8); assert.equal(saved.best,8);
    assert.equal(await evaluate("document.getElementById('score').textContent"),'8');
  });
  await check('undo shortcut restores RNG; repeating the same move reproduces the tile',async()=>{
    const previous=(await state()).game;
    await key('u'); const undone=(await state()).game;
    assert.deepEqual(undone.board,rowBoard([2,2,2,2])); assert.equal(undone.undo,null); assert.equal((await state()).best,8);
    assert.equal(await evaluate("document.getElementById('undo').disabled"),true);
    await key('ArrowLeft'); assert.deepEqual((await state()).game,previous);
  });
  await check('invalid arrow key does not spawn or change saved state',async()=>{
    await fixture(gameFrom(rowBoard([2,4,8,16])));
    const before=await state(); await key('ArrowLeft'); assert.deepEqual(await state(),before);
    assert.equal(await evaluate("document.getElementById('status').textContent"),messages['zh-CN'].invalid);
  });
  await check('mouse direction buttons perform real moves',async()=>{
    await click('[data-direction="down"]'); assert.equal((await state()).game.moves,1);
  });
  await check('touch swipe performs the requested direction',async()=>{
    await fixture(gameFrom(rowBoard([2,2,4,4])));
    const rect=await evaluate("(()=>{const r=document.getElementById('board').getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}})()");
    const y=rect.y+rect.height/2,x1=rect.x+rect.width*.8,x2=rect.x+rect.width*.2;
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y,id:1}]});
    await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x2,y,id:1}]});
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await sleep(200);
    assert.equal((await state()).game.score,12); assert.equal((await state()).game.moves,1);
  });
  await check('reload resumes score, board, RNG and undo',async()=>{
    const before=await state(); await reload(); assert.deepEqual(await state(),before);
    assert.equal(await evaluate("document.getElementById('status').textContent"),messages['zh-CN'].resumed);
  });
  await check('new game confirmation cancels safely and restart keeps best',async()=>{
    const before=await state(); await click('#new-game'); assert.equal(await evaluate("document.getElementById('dialog').open"),true);
    await click('#dialog-actions button:first-child'); assert.deepEqual(await state(),before);
    await key('r'); await click('#dialog-actions button:nth-child(2)');
    const saved=await state(); assert.equal(saved.game.score,0); assert.equal(saved.game.moves,0); assert.equal(saved.game.undo,null); assert.equal(saved.best,before.best);
  });
  await check('2048 win opens outcome, continue retains board and undo crosses victory',async()=>{
    await fixture(gameFrom(rowBoard([1024,1024,2,4]))); await key('ArrowLeft');
    assert.equal(await evaluate("document.getElementById('dialog').open"),true);
    assert.match(await evaluate("document.getElementById('dialog-title').textContent"),/2048/);
    await screenshot('win-390x844');
    const won=(await state()).game; await click('#dialog-actions button:first-child');
    const continued=(await state()).game; assert.deepEqual(continued.board,won.board); assert.equal(continued.stage,1); assert.equal(E.status(continued),'playing');
    await click('#undo'); assert.equal((await state()).game.stage,0); assert.deepEqual((await state()).game.board,rowBoard([1024,1024,2,4]));
  });
  await check('4096 and 8192 outcomes continue into free play',async()=>{
    for(const [stage,value] of [[1,2048],[2,4096]]) {
      await fixture(gameFrom(rowBoard([value,value,2,4]),{stage})); await key('ArrowLeft');
      assert.match(await evaluate("document.getElementById('dialog-title').textContent"),new RegExp(String(value*2)));
      await click('#dialog-actions button:first-child'); assert.equal((await state()).game.stage,stage+1);
    }
    assert.equal(await evaluate("document.getElementById('goal-label').textContent"),messages['zh-CN'].beyond);
  });
  await check('a blocked saved board shows game over and can restart',async()=>{
    const lost=[2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2];
    await fixture(gameFrom(lost,{score:128,moves:50}),256);
    assert.equal(await evaluate("document.getElementById('dialog-title').textContent"),messages['zh-CN'].overTitle);
    await click('#dialog-actions button:first-child'); assert.equal(E.status((await state()).game),'playing'); assert.equal((await state()).best,256);
  });
  await check('undo from the loss dialog restores a playable authentic previous turn',async()=>{
    let terminal=E.create(11);
    for(let turn=0;turn<3000 && E.status(terminal)!=='over';turn++) {
      if(E.status(terminal)==='won') terminal=E.continueGame(terminal);
      const valid=E.DIRECTIONS.filter(d=>E.slide(terminal.board,d).moved);
      terminal=E.move(terminal,valid[turn%valid.length]).game;
    }
    assert.equal(E.status(terminal),'over'); assert(terminal.undo);
    await fixture(terminal); await click('#dialog-actions button:nth-child(2)');
    const restored=await state(); assert.equal(E.status(restored.game),'playing'); assert.deepEqual(restored.game,E.undo(terminal)); assert.equal(restored.best,terminal.score);
  });
  await check('victory on a blocked board proceeds to a functional loss dialog',async()=>{
    await fixture(gameFrom([2048,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2]));
    await click('#dialog-actions button:first-child');
    assert.equal(await evaluate("document.getElementById('dialog-title').textContent"),messages['zh-CN'].overTitle);
    await evaluate("BooplandI18n.setLanguage('en',false)");
    assert.equal(await evaluate("document.getElementById('dialog-title').textContent"),messages.en.overTitle);
    await click('#dialog-actions button:first-child');
  });
  await check('all eight languages update title, cells, help and dynamic states without resetting',async()=>{
    await fixture(gameFrom(rowBoard([2,2,2,2]))); await key('ArrowLeft');
    const before=await state();
    for(const [language,strings] of Object.entries(messages)) {
      await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)},false)`);
      assert.equal(await evaluate('document.title'),strings.title);
      assert.equal(await evaluate('document.documentElement.lang'),language);
      assert.equal(new URL(await evaluate("document.querySelector('.back-link').href")).searchParams.get('lang'),language);
      const label=await evaluate("document.querySelector('.cell').getAttribute('aria-label')"); assert(!/paper2048|\{\w+\}/.test(label));
      await click('#help'); assert.equal(await evaluate("document.getElementById('dialog-title').textContent"),strings.howTo);
      assert.equal(await evaluate("document.querySelector('#rules li').textContent"),strings.rule1);
      await key('Escape'); assert.deepEqual(await state(),before);
    }
  });
  const viewports=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
  await check('large desktop to phone resizing preserves the board without intrinsic-width overflow',async()=>{
    const before=await state();
    for(const [width,height] of viewports) {
      await viewport(1920,1080); await viewport(width,height);
      const geometry=await evaluate("(()=>{const r=document.getElementById('board').getBoundingClientRect();return {scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,left:r.left,right:r.right,top:r.top,bottom:r.bottom}})()");
      assert(geometry.scrollWidth<=width&&geometry.scrollHeight<=height,`${width}x${height}: ${JSON.stringify(geometry)}`);
      assert(geometry.left>=0&&geometry.right<=width&&geometry.top>=0&&geometry.bottom<=height);
      assert.deepEqual(await state(),before);
    }
  });
  await check('all eight languages fit nine portrait and landscape viewports',async()=>{
    for(const language of Object.keys(messages)) {
      await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)},false)`);
      for(const [width,height] of viewports) {
        await viewport(width,height);
        const layout=await evaluate(`(()=>{const selectors=['.topbar','.score-strip','#board','.actions','.direction-controls','#status'];return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,rects:selectors.map(s=>{const r=document.querySelector(s).getBoundingClientRect();return {s,x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}}),buttons:[...document.querySelectorAll('.actions button,.direction-controls button')].map(n=>({width:n.offsetWidth,height:n.offsetHeight}))}})()`);
        const tag=`${language} ${width}x${height}`;
        assert(layout.scrollWidth<=width,tag+' horizontal overflow'); assert(layout.scrollHeight<=height,tag+' vertical overflow');
        for(const r of layout.rects) assert(r.x>=-.5&&r.y>=-.5&&r.right<=width+.5&&r.bottom<=height+.5,tag+' clipped '+r.s+' '+JSON.stringify(r));
        for(const r of layout.buttons) assert(r.width>=44&&r.height>=44,tag+' undersized control');
      }
    }
    await fixture(gameFrom([2,4,2,0,4,8,16,0,16,32,64,0,256,128,512,1024],{score:16128,moves:940}),32768);
    for(const [language,width,height,name] of [['zh-CN',390,844,'portrait-390x844'],['de',320,568,'small-de-320x568'],['fr',568,320,'landscape-fr-568x320'],['en',768,1024,'tablet-768x1024'],['zh-CN',1280,720,'desktop-1280x720']]) {
      await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)},false)`); await viewport(width,height);
      assert(await evaluate("[...document.querySelectorAll('.score-paper strong')].every(n=>{const r=document.createRange();r.selectNodeContents(n);return r.getClientRects().length===1})"),`${language} ${width}x${height} score split across lines`);
      await screenshot(name);
    }
  });
  await check('large scores and free-play values remain reachable on small screens',async()=>{
    await fixture(gameFrom([131072,2,4,8,4,8,16,32,2,4,0,0,0,0,0,0],{score:999999996,moves:1000000,stage:3}),999999996);
    for(const language of Object.keys(messages)) for(const [width,height] of [[320,568],[568,320]]) {
      await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)},false)`); await viewport(width,height);
      const geometry=await evaluate("({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,bottom:document.querySelector('.direction-controls').getBoundingClientRect().bottom})");
      assert(geometry.width<=width&&geometry.height<=height&&geometry.bottom<=height,`${language} ${width}x${height} large score overflow: ${JSON.stringify(geometry)}`);
    }
  });
  await check('help remains scrollable with reachable close and lobby links on a short viewport',async()=>{
    await viewport(568,320); await evaluate("BooplandI18n.setLanguage('de',false)"); await click('#help');
    const geometry=await evaluate("(()=>{const d=document.getElementById('dialog'),r=d.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height,scrollHeight:d.scrollHeight,clientHeight:d.clientHeight,overflow:getComputedStyle(d).overflowY}})()");
    assert(geometry.top>=0&&geometry.bottom<=320); assert.equal(geometry.overflow,'auto'); assert(geometry.scrollHeight>geometry.clientHeight);
    await evaluate("document.querySelector('.dialog-back').scrollIntoView({block:'end'})");
    const bottom=await evaluate("document.querySelector('.dialog-back').getBoundingClientRect().bottom"); assert(bottom<=320);
    await screenshot('help-de-568x320'); await key('Escape');
  });
  await check('malformed storage recovers to a playable board',async()=>{
    await evaluate(`localStorage.setItem(${JSON.stringify(SAVE_KEY)},'{broken')`); await reload();
    assert.equal((await state()).game.board.filter(Boolean).length,2);
    assert.equal(await evaluate("document.getElementById('status').textContent"),messages.de.recovered);
    const before=(await state()).game; const direction=E.DIRECTIONS.find(d=>E.slide(before.board,d).moved);
    await click(`[data-direction="${direction}"]`); assert.equal((await state()).game.moves,1);
  });
  await check('storage denial still allows keyboard play, undo and restart',async()=>{
    const injected=await send('Page.addScriptToEvaluateOnNewDocument',{source:"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError')}});"});
    await reload();
    assert.equal(await evaluate("document.getElementById('status').textContent"),messages.de.noStorage);
    for(const k of ['ArrowLeft','ArrowDown','ArrowRight']) await key(k);
    assert.notEqual(await evaluate("document.getElementById('moves').textContent"),'0 Züge');
    await click('#undo'); await key('r'); await click('#dialog-actions button:nth-child(2)');
    assert.equal(await evaluate("document.getElementById('score').textContent"),'0');
    await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:injected.identifier});
  });
  await check('reduced motion keeps moves immediately playable',async()=>{
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await reload(); await fixture(gameFrom(rowBoard([2,2,4,4])));
    await key('ArrowLeft'); assert.equal((await state()).game.score,12); assert.equal(await evaluate("document.getElementById('undo').disabled"),false);
    await send('Emulation.setEmulatedMedia',{features:[]});
  });
  await check('HTTP serving and real lobby navigation preserve language',async()=>{
    server=http.createServer((req,res)=>{
      const decoded=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
      if(decoded==='/favicon.ico'){res.writeHead(204);res.end();return;}
      const file=path.resolve(root,'.'+decoded);
      if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
      const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream';
      fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);res.end();}else{res.writeHead(200,{'Content-Type':mime});res.end(data);}});
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const origin=`http://127.0.0.1:${server.address().port}`;
    await navigate(origin+'/games/paper-2048/index.html?lang=fr');
    await fixture(gameFrom(rowBoard([2,2,2,2]))); await key('ArrowLeft'); assert.equal((await state()).game.score,8);
    await click('.back-link');
    const location=await evaluate('location.href'); assert.equal(new URL(location).pathname,'/games.html'); assert.equal(new URL(location).searchParams.get('lang'),'fr');
  });
  await check('game runtime has no uncaught exceptions or missing game resources',async()=>{assert.deepEqual(errors,[]);});
  fs.writeFileSync(path.join(artifacts,'browser-results.json'),JSON.stringify({passed:checks.length,failed:0,browser,viewports,languageLayouts:72,checks,errors},null,2)+'\n');
  console.log(`Browser checks: ${checks.length} passed, 0 failed.`);
}

main().catch(error=>{console.error(error); process.exitCode=1; fs.mkdirSync(artifacts,{recursive:true});fs.writeFileSync(path.join(artifacts,'browser-results.json'),JSON.stringify({passed:checks.length,failed:1,checks,error:String(error),errors},null,2)+'\n');}).finally(async()=>{
  if(socket?.readyState===1){try{await send('Browser.close',{},null);}catch{}socket.close();}
  if(processHandle && processHandle.exitCode===null) { await Promise.race([new Promise(resolve=>processHandle.once('exit',resolve)),sleep(2000)]); if(processHandle.exitCode===null)processHandle.kill(); }
  if(server) await new Promise(resolve=>server.close(resolve));
  if(profile) {
    const resolved=path.resolve(profile), base=path.resolve(__dirname)+path.sep;
    if(resolved.startsWith(base)&&path.basename(resolved).startsWith('.browser-profile-')) fs.rmSync(resolved,{recursive:true,force:true,maxRetries:5,retryDelay:200});
  }
});
