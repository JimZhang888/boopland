'use strict';
// No npm dependencies. Uses a private headless Chromium process and Node 22+ CDP.
const fs=require('node:fs'), path=require('node:path'), {spawn}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const http=require('node:http');
const base=__dirname, output=process.env.MAZE_OUTPUT||path.join(base,'verification'), key='boopland-maze-muncher-v1';
const candidates=[process.env.MAZE_CHROME,'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe','C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].filter(Boolean);
const executable=candidates.find(p=>fs.existsSync(p));
if(!executable)throw Error('Set MAZE_CHROME to a Chromium executable. Browser tests were not run.');
fs.mkdirSync(output,{recursive:true});
const profile=fs.mkdtempSync(path.join(output,'profile-'));
const child=spawn(executable,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-extensions','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let stderr='',socket,id=0,server;const pending=new Map(),errors=[],reports=[];let passed=0;
child.stderr.on('data',d=>{stderr=(stderr+d).slice(-5000);});
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(fn,timeout=10000){const start=Date.now();let last;while(Date.now()-start<timeout){try{const result=await fn();if(result)return result;}catch(e){last=e;}await sleep(30);}throw last||Error('Timed out');}
function send(method,params={}){return new Promise((resolve,reject)=>{const messageId=++id;const timer=setTimeout(()=>{pending.delete(messageId);reject(Error('CDP timeout: '+method));},10000);pending.set(messageId,{resolve,reject,timer});socket.send(JSON.stringify({id:messageId,method,params}));});}
async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
function check(condition,message){assert.ok(condition,message);passed++;}
async function navigate(url){await send('Page.navigate',{url});await until(()=>evaluate('document.readyState==="complete" && !!window.MazeMuncher && document.getElementById("board").width>1'));await sleep(60);}
async function reload(){await send('Page.reload');await until(()=>evaluate('document.readyState==="complete" && !!window.MazeMuncher && document.getElementById("board").width>1'));await sleep(70);}
async function loadFixture(raw){const script=await send('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem(${JSON.stringify(key)},${JSON.stringify(raw)});`});await reload();await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});}
async function click(selector){const p=await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,disabled:e.disabled};})()`);assert.ok(!p.disabled,selector+' is enabled');await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:p.x,y:p.y});await send('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',clickCount:1});await sleep(35);}
async function press(key){await send('Input.dispatchKeyEvent',{type:'keyDown',key});await send('Input.dispatchKeyEvent',{type:'keyUp',key});await sleep(25);}
async function state(){return evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(key)}))`);}
async function waitForLayout(){await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))');}
async function boardPoint(col,row){
  const rect=await evaluate('document.getElementById("board").getBoundingClientRect().toJSON()');
  return {x:rect.x+rect.width*(col+.5)/23,y:rect.y+rect.height*(row+.5)/23};
}
async function tapBoard(col,row,end='touchEnd'){
  const point=await boardPoint(col,row);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...point,id:1}]});
  await send('Input.dispatchTouchEvent',{type:end,touchPoints:[]});
}
async function layout(){return evaluate(`(()=>{const selectors=['.back','#help','#pause','#board','#route','[data-dir="left"]','[data-dir="right"]','.hud'];return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,rects:selectors.map(selector=>{const r=document.querySelector(selector).getBoundingClientRect();return {selector,x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};}),title:document.title,lang:document.documentElement.lang,back:document.querySelector('.back').href,dialog:document.querySelector('.paper-card').getBoundingClientRect().toJSON()};})()`);}
async function screenshot(name){const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(r.data,'base64'));}
let report={status:'running',browser:'',passed:0,failed:0,viewports:[],languages:[],errors:[]};
(async()=>{
  try{
    const port=await until(()=>{const file=path.join(profile,'DevToolsActivePort');return fs.existsSync(file)&&Number(fs.readFileSync(file,'utf8').split('\n')[0]);});
    const version=await(await fetch('http://127.0.0.1:'+port+'/json/version')).json();report.browser=version.Browser;
    const pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
    socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
    socket.addEventListener('message',event=>{const data=JSON.parse(event.data);if(data.id&&pending.has(data.id)){const p=pending.get(data.id);clearTimeout(p.timer);pending.delete(data.id);if(data.error)p.reject(Error(data.error.message));else p.resolve(data.result);}if(data.method==='Runtime.exceptionThrown')errors.push(data.params.exceptionDetails.exception?.description||data.params.exceptionDetails.text);if(data.method==='Runtime.consoleAPICalled'&&data.params.type==='error')errors.push(data.params.args.map(a=>a.value||a.description).join(' '));if(data.method==='Network.loadingFailed')errors.push(data.params.errorText);});
    await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
    await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
    const url=pathToFileURL(path.join(base,'index.html')).href+'?lang=zh-CN';
    await send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
    await navigate(url);
    check(await evaluate('document.getElementById("dialog-title").textContent.includes("小豆")'),'file entry displays translated introduction');
    await evaluate('document.fonts.ready.then(()=>true)');
    await screenshot('opening');
    check(await evaluate('document.querySelector(".frontispiece img").naturalWidth>0'),'opening illustration loaded');
    await click('#primary');
    check(await evaluate('document.getElementById("overlay").hidden'),'start closes introduction');
    const initial=await state();
    const dir=await evaluate(`(()=>{const s=MazeMuncher.restore(localStorage.getItem(${JSON.stringify(key)}));return MazeMuncher.neighbors(s.map,s.player)[0].dir;})()`);
    await press({up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'}[dir]);await sleep(550);await press('p');
    const moved=await state();check(moved.remaining<initial.remaining,'keyboard movement collects beans');check(moved.phase==='paused','P pauses');
    const snapshot=JSON.stringify(moved);await sleep(150);check(JSON.stringify(await state())===snapshot,'pause freezes saved state');
    await reload();const restored=await state();check(restored.remaining===moved.remaining&&restored.lives===moved.lives,'reload retains current beans and lives');
    check(await evaluate('!document.getElementById("overlay").hidden'),'reload requires explicit resume');
    const viewports=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
    const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
    for(const lang of languages){
      await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(lang)},false)`);
      for(const [width,height] of viewports){
        await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<900});await sleep(25);
        const r=await layout();check(r.scrollWidth<=width&&r.scrollHeight<=height,lang+' '+width+'×'+height+' no page overflow');
        for(const box of r.rects)check(box.x>=-1&&box.y>=-1&&box.right<=width+1&&box.bottom<=height+1,lang+' '+width+'×'+height+' visible '+box.selector);
        check(r.lang===lang&&r.back.includes('lang='+lang),'locale and lobby link '+lang);
        check(r.dialog.y>=50&&r.dialog.bottom<=height+1,'dialog stays below navigation and inside viewport');
        reports.push({language:lang,viewport:[width,height],board:[Math.round(r.rects[3].width),Math.round(r.rects[3].height)],overflow:false});
      }
    }
    report.viewports=viewports;report.languages=languages;
    await evaluate('BooplandI18n.setLanguage("zh-CN",false)');
    for(const [name,width,height] of [['desktop',1280,720],['portrait',390,844],['landscape',568,320]]){
      await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<900});
      await waitForLayout();
      await click('#primary');await sleep(80);
      check(await evaluate('document.body.dataset.view==="playing" && document.querySelector("#board").checkVisibility({visibilityProperty:true})'),name+' screenshot shows playable board');
      await screenshot(name);await press('p');
    }
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await click('#primary');
    await click('#route');check(await evaluate('document.getElementById("route").getAttribute("aria-pressed")==="true"'),'route button shows guidance');
    await press('h');check(await evaluate('document.getElementById("route").getAttribute("aria-pressed")==="false"'),'H hides guidance');
    await click('[data-dir="up"]');await press('p');let after=await state();check(after.queued==='up'||after.player.dir==='up','mouse direction button queues a turn');
    await click('#primary');await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
    const rect=await evaluate('document.getElementById("board").getBoundingClientRect().toJSON()');const x=rect.x+rect.width/2,y=rect.y+rect.height/2;
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
    await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+50,y,id:1}]});
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await press('p');after=await state();
    check(after.queued==='right'||after.player.dir==='right','real touch swipe queues a right turn');
    check(!after.destination,'releasing a swipe does not set a destination');
    const engine=require('./engine.js'),tapGame=engine.createGame(42);
    tapGame.player.dir='down'; // Face a wall so the first tap starts at the spawn.
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});
    await loadFixture(engine.serialize(tapGame));await click('#primary');
    await tapBoard(21,1);await sleep(100);await screenshot('tap-route');
    await tapBoard(1,1,'touchCancel');await press('p');after=await state();
    check(after.destination?.x===21&&after.destination.y===1,'high-DPI tap targets the star and canceled touch leaves it alone');
    // Capturing the high-DPI image can take longer than the walk past the junction.
    // Repeat the two taps from spawn, so the four-bean route has a fixed starting point.
    await loadFixture(engine.serialize(tapGame));await click('#primary');
    await tapBoard(21,1);
    await tapBoard(13,18.35); // Just above the turn at (13,19), on its wall.
    await until(()=>evaluate('Number(document.getElementById("beans").textContent)<='+ (tapGame.remaining-4)));
    await sleep(350);await press('p');after=await state();
    check(after.destination?.x===13&&after.destination.y===19,'wall tap retargets to the nearest passage');
    check(after.player.x===13&&after.player.y===19&&!after.player.to&&after.score===40,'tap turns a corner, eats four beans and stops');
    await send('Emulation.setTouchEmulationEnabled',{enabled:false});
    await send('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
    await waitForLayout();
    await click('#primary');
    const point=await boardPoint(1,21);
    for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1});
    await press('p');after=await state();
    check(after.destination?.x===1&&after.destination.y===21,'mouse click targets a board cell after resize');
    await click('#primary');await press('ArrowLeft');await press('p');
    check(!(await state()).destination,'keyboard takes over from auto-walk');
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await waitForLayout();
    await click('#help');check(await evaluate('document.querySelectorAll(".instructions section").length===6'),'help shows all six rule sections');await screenshot('help');await click('#primary');
    check(await evaluate('document.getElementById("dialog-title").textContent.includes("书签")'),'help returns to paused game');
    await click('#help');await click('#help');check(await evaluate('!document.querySelector(".instructions")'),'help can close from the fixed top button without scrolling');
    const beforeCancel=await state();await click('#secondary');await click('#secondary');check((await state()).score===beforeCancel.score,'canceling restart retains progress');
    await click('#secondary');await click('#primary');await press('p');const reset=await state();check(reset.level===1&&reset.lives===4&&reset.score===0,'confirmed restart resets campaign');
    await loadFixture('broken-json');
    check(await evaluate('document.getElementById("dialog-body").textContent.includes("无法读取")'),'corrupted save falls back to playable intro');await click('#primary');await press('p');
    for(const phase of ['clear','lost','won']){
      const E=require('./engine.js'),fixture=E.createGame(20261201);
      if(phase==='won')for(let i=1;i<12;i++){fixture.phase='clear';E.nextLevel(fixture);}
      fixture.phase=phase;
      if(phase==='lost')fixture.lives=0;else{fixture.pellets.fill(0);fixture.remaining=0;}
      await loadFixture(E.serialize(fixture));check(await evaluate('!document.getElementById("overlay").hidden'),phase+' result screen opens');await click('#primary');await press('p');
      check((await state()).level===(phase==='clear'?2:1),phase+' primary action transitions correctly');
    }
    const injection=await send('Page.addScriptToEvaluateOnNewDocument',{source:'Object.defineProperty(window,"localStorage",{get(){throw new DOMException("Blocked","SecurityError")}});'});
    await reload();await click('#primary');await press('ArrowLeft');await sleep(100);await press('p');
    check(await evaluate('document.getElementById("save-state").textContent.includes("本次")'),'storage disabled still permits starting, movement and pause');
    await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:injection.identifier});
    const repo=path.resolve(base,'../..');
    server=http.createServer((request,response)=>{
      const pathname=decodeURIComponent(new URL(request.url,'http://localhost').pathname);
      if(pathname==='/favicon.ico'){response.writeHead(204);response.end();return;}
      const file=path.resolve(repo,'.'+pathname);
      if(!file.startsWith(repo+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){response.writeHead(404);response.end();return;}
      response.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'})[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(response);
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const httpUrl='http://127.0.0.1:'+server.address().port+'/games/maze-muncher/index.html?lang=ja';
    await navigate(httpUrl);check(await evaluate('document.documentElement.lang==="ja"&&document.title.includes("おまめ")'),'ordinary static HTTP entry works in Japanese');
    await click('#primary');await press('ArrowLeft');await sleep(150);
    await send('Page.navigate',{url:'about:blank'});await sleep(100);await navigate(httpUrl);
    check(await evaluate('document.getElementById("dialog-title").textContent.includes("しおり")'),'leaving an active page saves a paused continuation');
    const resumed=await state();check(resumed.phase==='paused'&&resumed.totalMs>0,'returning from another page preserves elapsed play time');
    await click('#primary');
    const other=await send('Target.createTarget',{url:'about:blank'});await send('Target.activateTarget',{targetId:other.targetId});await sleep(120);
    check(await evaluate('document.hidden'),'second private browser tab hides the game');
    check((await state()).phase==='paused','actual tab backgrounding auto-pauses the game');
    await send('Target.closeTarget',{targetId:other.targetId});
    check(errors.length===0,'no uncaught browser exceptions');
    report.status='passed';report.passed=passed;report.failed=0;report.errors=errors;report.layouts=reports;
    console.log(JSON.stringify({browser:report.browser,passed,failed:0,viewports:viewports.length,languages:languages.length,errors},null,2));
  }catch(error){report.status='failed';report.passed=passed;report.failed=1;report.errors=[...errors,error.stack];console.error(error);process.exitCode=1;}
  finally{
    fs.writeFileSync(path.join(output,'browser-report.json'),JSON.stringify(report,null,2)+'\n');
    if(socket&&socket.readyState===WebSocket.OPEN){try{await send('Browser.close');}catch{}socket.close();}
    if(server)await new Promise(resolve=>server.close(resolve));
    await until(()=>child.exitCode!==null,5000).catch(()=>{child.kill();});
    // This is our own generated profile, verified inside this game's verification directory.
    if(path.dirname(path.resolve(profile))===path.resolve(output)&&path.basename(profile).startsWith('profile-')){
      await sleep(100);try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:200});}catch{}
    }
  }
})().catch(error=>{console.error(error,stderr);process.exitCode=1;});
