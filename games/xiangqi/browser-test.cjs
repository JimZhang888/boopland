/* Standalone browser QA. Uses only Node built-ins and an isolated, headless Chromium.
   No shared browser, package installation, server or public workspace files. */
'use strict';
const fs=require('node:fs/promises');
const path=require('node:path');
const {spawn}=require('node:child_process');
const http=require('node:http');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const E=require('./engine.js');
const S=require('./session.js');
const out=path.join(__dirname,'qa');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const browserPath=process.env.XIANGQI_BROWSER||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const results=[],errors=[],viewports=[];
let proc,ws,id=0;
const pending=new Map();
async function run(){
  await fs.mkdir(out,{recursive:true});
  const profile=await fs.mkdtemp(path.join(out,'profile-'));
  proc=spawn(browserPath,['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
  proc.on('error',e=>errors.push(e.message));
  let port;
  for(let n=0;n<100;n++){try{port=Number((await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{await pause(100);}}
  if(!port)throw Error('Isolated Chromium did not start');
  const tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  ws.onmessage=event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(p)m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  await send('Page.enable');await send('Runtime.enable');
  async function evalJS(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value;}
  async function until(expression){for(let n=0;n<100;n++){if(await evalJS(expression))return;await pause(50);}throw Error('Timed out: '+expression);}
  const base=pathToFileURL(path.join(__dirname,'index.html')).href;
  async function goto(lang='zh-CN'){await send('Page.navigate',{url:base+'?lang='+lang});await until("document.readyState==='complete'&&document.querySelectorAll('.cell').length===90");await pause(50);}
  async function click(selector,touch=false){const rect=await evalJS(`(()=>{const n=document.querySelector(${JSON.stringify(selector)}),r=n.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);if(touch){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...rect,radiusX:1,radiusY:1}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else{await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...rect});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...rect});}}
  async function key(key,code=key){await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:key==='Enter'?13:key==='ArrowUp'?38:key==='Escape'?27:0});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:key==='Enter'?13:key==='ArrowUp'?38:key==='Escape'?27:0});}
  const saved=()=>evalJS("JSON.parse(localStorage.getItem('boopland-xiangqi-v1'))");
  const moves=n=>until(`JSON.parse(localStorage.getItem('boopland-xiangqi-v1')).moves.length===${n}`);
  async function newGame(mode='classic',difficulty='easy'){
    await click('#new-game');
    await evalJS(`document.getElementById('mode').value=${JSON.stringify(mode)};
      document.getElementById('difficulty').value=${JSON.stringify(difficulty)};
      document.getElementById('mode').dispatchEvent(new Event('change'));
      document.querySelector('#setup-form [type=submit]').scrollIntoView({block:'center'});`);
    await click('#setup-form [type=submit]');
    assert.equal(await evalJS('document.querySelector("dialog[open]")===null'),true);
  }
  async function check(name,fn){try{await fn();results.push({name,passed:true});console.log('PASS '+name);}catch(e){results.push({name,passed:false,error:e.message});console.log('FAIL '+name+': '+e.message);}}
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
  await goto();
  await check('direct file opening, correct title, board and language-preserving lobby link',async()=>{
    assert.equal(await evalJS('document.title'),'纸上象棋');assert.equal(await evalJS("document.querySelectorAll('.piece').length"),32);
    assert((await evalJS("document.querySelector('.back').href")).endsWith('games.html?lang=zh-CN'));
  });
  await check('mouse move, legal destinations and legal AI response',async()=>{
    await click('[data-square="54"]');assert.equal(await evalJS("document.querySelectorAll('.legal').length"),1);
    await click('[data-square="45"]');await moves(2);const save=await saved();const restored=S.restore(JSON.stringify(save));assert(restored);assert.equal(S.current(restored).turn,'r');
  });
  await check('undo returns to human decision point after AI reply',async()=>{await click('#undo');await moves(0);assert.equal(await evalJS("document.querySelectorAll('.piece').length"),32);});
  await check('keyboard selects and moves a pawn, and Escape clears selection',async()=>{
    await evalJS("document.querySelector('[data-square=\"54\"]').focus()");await key('Enter');assert.equal(await evalJS("document.querySelectorAll('.selected').length"),1);await key('Escape');assert.equal(await evalJS("document.querySelectorAll('.selected').length"),0);
    await key('Enter');await key('ArrowUp');await key('Enter');await moves(2);
  });
  await check('reload restores an active game and correct move history',async()=>{const before=await saved();await goto();assert.deepEqual(await saved(),before);assert((await evalJS("document.getElementById('message').textContent")).includes('恢复'));});
  await check('move list follows play and undo, pauses AI, and translates without losing the game',async()=>{
    await newGame();
    await click('[data-square="64"]');await click('[data-square="1"]');
    await click('#record');await pause(310);
    assert.equal((await saved()).moves.length,1);
    assert.match(await evalJS("document.querySelector('#move-list li').textContent"),/B3 × B10/);
    assert.match(await evalJS("document.getElementById('captured').textContent"),/你 1/);
    await evalJS("BooplandI18n.setLanguage('en',false)");
    assert.match(await evalJS("document.querySelector('#move-list li').textContent"),/Red cannon/);
    await click('[data-close="history"]');await moves(2);
    await click('#record');assert.equal(await evalJS("document.querySelectorAll('#move-list li').length"),2);
    await click('[data-close="history"]');await click('#undo');
    await click('#record');assert.equal(await evalJS("document.querySelectorAll('#move-list li').length"),0);
    await click('[data-close="history"]');await evalJS("BooplandI18n.setLanguage('zh-CN',false)");
  });
  await check('one-move mate, no reply after victory, undo and restart after result',async()=>{
    await newGame('rook','strong');await click('[data-square="9"]');await click('[data-square="0"]');await pause(250);
    assert.equal((await saved()).moves.length,1);assert.equal(await evalJS("document.getElementById('status').textContent"),'你赢了这盘棋');assert(await evalJS("document.getElementById('hint').disabled"));
    await click('#undo');await moves(0);await click('[data-square="9"]');await click('[data-square="0"]');await click('#new-game');await click('#restart');await moves(0);assert.equal((await saved()).mode,'rook');
  });
  await check('hint reveals a legal winning move without making it',async()=>{await click('#hint');assert.equal((await saved()).moves.length,0);assert.equal(await evalJS("document.querySelectorAll('.hint-cell').length"),1);assert((await evalJS("document.getElementById('message').textContent")).includes('试试'));});
  await check('help modal pauses pending AI and closing it resumes exactly one reply',async()=>{
    await newGame();await click('[data-square="54"]');await click('[data-square="45"]');await click('#help');await pause(350);assert.equal((await saved()).moves.length,1);await click('[data-close="rules"]');await moves(2);await pause(250);assert.equal((await saved()).moves.length,2);
  });
  await check('new game cancels an old pending AI response',async()=>{
    await newGame();await click('[data-square="54"]');await click('[data-square="45"]');await newGame('cannon');await pause(350);assert.equal((await saved()).mode,'cannon');assert.equal((await saved()).moves.length,0);
  });
  await check('touch input solves the cannon lesson',async()=>{
    await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});await click('[data-square="27"]',true);await click('[data-square="31"]',true);
    assert.equal(E.status(S.current(S.restore(JSON.stringify(await saved())))).winner,'r');await send('Emulation.setTouchEmulationEnabled',{enabled:false});
  });
  await check('resume while AI is to move completes one legal reply',async()=>{
    const s=S.move(S.create('classic','strong'),{from:54,to:45});await evalJS(`localStorage.setItem('boopland-xiangqi-v1',${JSON.stringify(S.serialize(s))})`);await goto();await moves(2);assert(S.restore(JSON.stringify(await saved())));
  });
  await check('three-game setup and prior-round score survive reload',async()=>{
    const s=S.create('match','strong',['r',null]);await evalJS(`localStorage.setItem('boopland-xiangqi-v1',${JSON.stringify(S.serialize(s))})`);await goto();assert.equal(await evalJS("document.getElementById('round-label').textContent"),'第 3 / 3 局');assert.equal(await evalJS("document.getElementById('score-label').textContent"),'挑战得分 3');
  });
  await check('corrupt storage starts a playable game with an explanation',async()=>{await evalJS("localStorage.setItem('boopland-xiangqi-v1','{bad json')");await goto();assert.equal((await saved()).moves.length,0);assert((await evalJS("document.getElementById('message').textContent")).includes('无法读取'));});
  await newGame('classic','easy');
  await check('all 8 languages fit portrait, landscape, tablet and desktop viewports',async()=>{
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']) {
      await evalJS(`BooplandI18n.setLanguage(${JSON.stringify(lang)},false)`);
      for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[844,390],[704,591],[768,1024],[1024,768],[1280,720],[1920,1080]]) {
        await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await evalJS('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
        const metrics=await evalJS(`(()=>{const r=document.getElementById('board').getBoundingClientRect();const controls=[...document.querySelectorAll('.topbar a,.actions button:not([hidden])')].map(n=>{const r=n.getBoundingClientRect();return {id:n.id||'back',x:r.x,y:r.y,right:r.right,bottom:r.bottom}});return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,board:{x:r.x,y:r.y,right:r.right,bottom:r.bottom},controls,title:document.title,lang:document.documentElement.lang}})()`);
        const context=`${lang} ${width}×${height}`;
        assert(metrics.scrollWidth<=width+1,context+' horizontal overflow '+JSON.stringify(metrics));assert(metrics.scrollHeight<=height+1,context+' vertical overflow '+JSON.stringify(metrics));assert(metrics.board.x>=0&&metrics.board.y>=0&&metrics.board.right<=width+1&&metrics.board.bottom<=height+1,context+' board clipped');
        for(const c of metrics.controls)assert(c.x>=0&&c.y>=0&&c.right<=width+1&&c.bottom<=height+1,context+' control clipped: '+c.id);
        assert(Math.abs((metrics.board.right-metrics.board.x)-.9*(metrics.board.bottom-metrics.board.y))<1, context+' board aspect ratio');
        assert(await evalJS(`['help','record'].every(id=>{
          const btn=document.getElementById(id), r=btn.getBoundingClientRect();
          return btn.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        })`),context+' guide or move list unreachable');
        assert.equal(metrics.lang,lang);assert(!metrics.title.includes('xiangqi.'));viewports.push({state:'active',lang,width,height});
      }
    }
  });
  await check('long translated rules remain scrollable with a visible close button',async()=>{
    await send('Emulation.setDeviceMetricsOverride',{width:320,height:568,deviceScaleFactor:1,mobile:false});await evalJS("BooplandI18n.setLanguage('de',false)");await click('#help');
    assert(await evalJS("(()=>{const d=document.getElementById('rules'),r=d.querySelector('.close').getBoundingClientRect();return d.scrollHeight>d.clientHeight&&r.y>=0&&r.bottom<=innerHeight})()"));await click('[data-close="rules"]');
  });
  await check('storage denied still allows moves, localization and lobby navigation',async()=>{
    const script=await send('Page.addScriptToEvaluateOnNewDocument',{source:"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}})"});
    await goto('fr');assert((await evalJS("document.getElementById('save-status').textContent")).includes('indisponible'));await click('[data-square="54"]');await click('[data-square="45"]');await until("document.getElementById('ply-label').textContent==='2 demi-coups'");assert((await evalJS("document.querySelector('.back').href")).includes('lang=fr'));await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});
  });
  await goto();
  await check('full-game victory advances the match, final score appears, and loss can be undone',async()=>{
    const win=JSON.parse(await fs.readFile(path.join(out,'win-fixture.json'),'utf8'));
    const loss=JSON.parse(await fs.readFile(path.join(out,'loss-fixture.json'),'utf8'));
    for(const [name,data] of [['round-won',win],['challenge-won',{...win,previous:['r','r']}],['round-lost',loss]]){
      await evalJS(`localStorage.setItem('boopland-xiangqi-v1',${JSON.stringify(JSON.stringify(data))})`);await goto();
      assert.equal(E.status(S.current(S.restore(JSON.stringify(await saved())))).winner,name==='round-lost'?'b':'r');
      if(name==='challenge-won')assert((await evalJS("document.getElementById('status').textContent")).includes('6 / 6'));
      for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR'])for(const [width,height] of [[320,568],[568,320],[704,591],[921,701]]){
        await evalJS(`BooplandI18n.setLanguage(${JSON.stringify(lang)},false)`);await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await evalJS('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
        const m=await evalJS("(()=>{const board=document.getElementById('board').getBoundingClientRect();return {scroll:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,boardBottom:board.bottom,controls:[...document.querySelectorAll('.actions button:not([hidden])')].map(n=>({id:n.id,bottom:n.getBoundingClientRect().bottom}))}})()");
        assert(m.scroll<=height+1&&m.width<=width+1&&m.boardBottom<=height+1,`${name} ${lang} ${width}x${height}: ${JSON.stringify(m)}`);
        for(const c of m.controls)assert(c.bottom<=height+1,`${name} ${lang} clipped ${c.id}`);
        viewports.push({state:name,lang,width,height});
      }
      await evalJS("BooplandI18n.setLanguage('zh-CN',false)");
      if(name==='round-won'){await click('#next-round');assert.equal((await saved()).previous.length,1);assert.equal((await saved()).moves.length,0);}
      else {await click('#undo');assert(!E.status(S.current(S.restore(JSON.stringify(await saved())))).over);}
    }
  });
  await check('static HTTP serving loads game assets and preserves Japanese on the lobby link',async()=>{
    const root=path.resolve(__dirname,'../..');
    const server=http.createServer(async(req,res)=>{
      try{const url=new URL(req.url,'http://127.0.0.1');const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}const data=await fs.readFile(file);res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'})[path.extname(file)]||'application/octet-stream');res.end(data);}catch{res.writeHead(404);res.end();}
    });
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    try{await send('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/games/xiangqi/index.html?lang=ja`});await until("document.readyState==='complete'&&document.querySelectorAll('.piece').length===32");assert.equal(await evalJS('document.title'),'紙のシャンチー');assert((await evalJS("document.querySelector('.back').href")).endsWith('/games.html?lang=ja'));}finally{await new Promise(r=>server.close(r));}
  });
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
  await goto('zh-CN');await newGame();
  for(const [name,width,height,lang] of [['desktop',1280,720,'zh-CN'],['portrait',390,844,'en'],['small-portrait',320,568,'de'],['landscape',568,320,'fr']]){
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await evalJS(`BooplandI18n.setLanguage(${JSON.stringify(lang)},false)`);await pause(70);
    const shot=await send('Page.captureScreenshot',{format:'png'});await fs.writeFile(path.join(out,name+'.png'),Buffer.from(shot.data,'base64'));
  }
  await check('browser reports no uncaught JavaScript errors',async()=>assert.deepEqual(errors,[]));
  const report={browser:await send('Browser.getVersion'),urlScheme:'file:',results,viewports,errors,passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length};
  await fs.writeFile(path.join(out,'browser-report.json'),JSON.stringify(report,null,2));
  console.log(`Browser checks: ${report.passed} passed, ${report.failed} failed; ${viewports.length} language/viewport combinations.`);
  try{await send('Browser.close');}catch{}ws.close();
  // The browser owns this unique temporary profile. Remove only that checked path after exit.
  if(proc.exitCode===null)await Promise.race([new Promise(r=>proc.once('exit',r)),pause(3000)]);
  const resolved=path.resolve(profile),root=path.resolve(out)+path.sep;
  if(resolved.startsWith(root)&&path.basename(resolved).startsWith('profile-'))await fs.rm(resolved,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});
  if(report.failed)process.exitCode=1;
}
function send(method,params={}){return new Promise((resolve,reject)=>{const call=++id;pending.set(call,{resolve,reject});ws.send(JSON.stringify({id:call,method,params}));});}
run().catch(async error=>{console.error(error);process.exitCode=1;try{if(ws?.readyState===1){await send('Browser.close');ws.close();}}catch{}if(proc&&proc.exitCode===null)proc.kill();});
