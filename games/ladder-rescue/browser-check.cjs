/* Optional integration check. Uses a separate, invisible Chrome process and no npm packages. */
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs/promises');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const root=__dirname, shots=process.env.LADDER_QA || path.join(root,'verification');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
class CDP {
  constructor(ws){this.ws=ws;this.id=0;this.pending=new Map();this.events=[];ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=this.pending.get(m.id);this.pending.delete(m.id);if(m.error)p.reject(new Error(JSON.stringify(m.error)));else p.resolve(m.result);}else this.events.push(m);});}
  call(method,params={}){return new Promise((resolve,reject)=>{const id=++this.id;this.pending.set(id,{resolve,reject});this.ws.send(JSON.stringify({id,method,params}));});}
  async evaluate(expression){const r=await this.call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
}
async function main(){
  await fs.mkdir(shots,{recursive:true});
  const profile=await fs.mkdtemp(path.join(shots,'.chrome-test-'));
  const browser=spawn(process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-component-update','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
  let cdp;
  try {
    let port;
    for(let i=0;i<100;i++){try{port=(await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0];break;}catch{await sleep(100);}}
    if(!port)throw new Error('Chrome debugging port unavailable');
    const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
    const ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});cdp=new CDP(ws);
    await cdp.call('Page.enable');await cdp.call('Runtime.enable');
    const url=pathToFileURL(path.join(root,'index.html')).href;
    async function load(lang='zh-CN') {await cdp.evaluate('window.__oldDocument=true');await cdp.call('Page.navigate',{url:url+'?lang='+lang});for(let i=0;i<100;i++){try{if(await cdp.evaluate('!!window.LadderGame && !window.__oldDocument'))return;}catch{}await sleep(50);}throw new Error('Page did not initialize');}
    async function click(selector){const rect=await cdp.evaluate(`(()=>{const b=document.querySelector(${JSON.stringify(selector)});if(!b)throw Error('Missing button');b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);await cdp.call('Input.dispatchMouseEvent',{type:'mousePressed',x:rect.x,y:rect.y,button:'left',clickCount:1});await cdp.call('Input.dispatchMouseEvent',{type:'mouseReleased',x:rect.x,y:rect.y,button:'left',clickCount:1});}
    async function key(key,code,ms=0){await cdp.call('Input.dispatchKeyEvent',{type:'keyDown',key,code});if(ms)await sleep(ms);await cdp.call('Input.dispatchKeyEvent',{type:'keyUp',key,code});}
    const get=()=>cdp.evaluate('LadderGame.inspect()');
    await load();
    await click('[data-command="start"]');await key('ArrowRight','ArrowRight',650);
    let s=await get();assert.ok(s.state.player.x>=4,'keyboard move');assert.ok(s.loopActive);
    await click('#pause');const tick=(await get()).state.tick;await sleep(400);assert.equal((await get()).state.tick,tick,'pause freezes simulation');
    await click('[data-command="retry"]');assert.equal((await get()).state.tick,0);await sleep(550);assert.ok((await get()).state.tick<=6,'restart has a single loop');
    await click('#pause');await click('[data-command="retry"]');await key('ArrowLeft','ArrowLeft',250);await click('#pause');
    s=await get();assert.equal(s.state.gold.length,11,'real keyboard collects a treasure');
    const before=s.state;await load();s=await get();assert.equal(s.state.gold.length,before.gold.length);assert.deepEqual(s.state.player,before.player);assert.equal(s.modal,'welcome');
    await click('[data-command="continueJourney"]');await click('#hint');assert.equal((await get()).modal,'hint');await click('[data-command="resume"]');
    const xy=await cdp.evaluate(`(()=>{const r=document.querySelector('[data-action="right"]').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};})()`);
    const oldX=(await get()).state.player.x;
    await cdp.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:xy.x,y:xy.y}]});await sleep(450);await cdp.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.ok((await get()).state.player.x>oldX,'touch holds direction');await click('#pause');
    await click('[data-command="retry"]');await key('z','KeyZ',160);assert.equal((await get()).state.holes.length,1,'real keyboard digs a trap');
    await key('ArrowLeft','ArrowLeft',600);assert.equal((await get()).state.player.y,16,'real player enters bottom trap');
    await key('ArrowUp','ArrowUp',180);await key('ArrowRight','ArrowRight',220);assert.ok((await get()).state.player.x>=2);assert.equal((await get()).state.player.y,15,'real player climbs out and leaves the ledge');await click('#pause');
    // Replay a complete level through actual keyboard events, at the real game clock.
    const witnesses=require('./verification/solutions.json'), E=require('./engine'),levels=require('./levels');
    const actionKeys={L:['ArrowLeft','ArrowLeft'],R:['ArrowRight','ArrowRight'],U:['ArrowUp','ArrowUp'],D:['ArrowDown','ArrowDown'],Z:['z','KeyZ'],X:['x','KeyX']};
    await click('[data-command="retry"]');let held=null;
    // Turn at actual waypoints. A delayed CDP packet should not permanently
    // desynchronise all subsequent inputs from the live, unmodified clock.
    const started=Date.now();
    for(const leg of 'L1 R21 L3 U11 L1 R21 L17 U7 R21 L1 R3 U3 L1 R21 L11 U1'.split(' ')){
      const axis='LR'.includes(leg[0])?'x':'y',goal=Number(leg.slice(1));
      for(;;){
        const run=await get();if(run.state.status==='won')break;
        assert.equal(run.state.status,'running','real keyboard replay must survive');
        assert.ok(Date.now()-started<45000,'keyboard timeout on '+leg);
        const current=run.state.player[axis];if(current===goal)break;
        const needed=actionKeys[axis==='x'?(goal>current?'R':'L'):(goal>current?'D':'U')];
        if(needed[0]!==held?.[0]){
          if(held)await cdp.call('Input.dispatchKeyEvent',{type:'keyUp',key:held[0],code:held[1]});
          await cdp.call('Input.dispatchKeyEvent',{type:'keyDown',key:needed[0],code:needed[1]});held=needed;
        }
        await sleep(10);
      }
    }
    if(held)await cdp.call('Input.dispatchKeyEvent',{type:'keyUp',key:held[0],code:held[1]});
    assert.equal((await get()).modal,'won');assert.deepEqual((await get()).completed,[1]);await click('[data-command="next"]');assert.equal((await get()).state.level,2);await click('#pause');
    const viewports=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
    const results=[];
    for(const [width,height] of viewports){
      await cdp.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
      await cdp.evaluate('BooplandI18n.setLanguage("zh-CN",false)');await sleep(60);
      // Start, inspect and pause through real clicks, preserving the same run.
      if((await get()).modal)await click('[data-command="resume"]');
      const metrics=await cdp.evaluate(`(()=>{const nodes=[...document.querySelectorAll('.topbar .icon-button,[data-action],canvas,.hud,.status')];return{width:innerWidth,height:innerHeight,scrollW:document.documentElement.scrollWidth,scrollH:document.documentElement.scrollHeight,rects:nodes.map(n=>{const r=n.getBoundingClientRect();return {name:n.id||n.dataset.action||n.className,x:r.x,y:r.y,w:r.width,h:r.height};})};})()`);
      assert.ok(metrics.scrollW<=width+1 && metrics.scrollH<=height+1,'no page overflow '+width+'x'+height);
      for(const r of metrics.rects){assert.ok(r.x>=-1&&r.y>=-1&&r.x+r.w<=width+1&&r.y+r.h<=height+1,'visible '+r.name+' at '+width+'x'+height);if(['up','down','left','right','digLeft','digRight'].includes(r.name))assert.ok(r.w>=44&&r.h>=44,'touch target');}
      const shot=await cdp.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile(path.join(shots,width+'x'+height+'.png'),Buffer.from(shot.data,'base64'));
      await click('#pause');results.push({width,height,overflow:false,controlsVisible:true});
    }
    const languages=Object.keys(require('./locales.js'));
    for(const language of languages){
      await cdp.evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)},false)`);
      assert.equal(await cdp.evaluate('document.title'),require('./locales.js')[language].title);
      assert.ok((await cdp.evaluate('document.querySelector("a.back").href')).includes('lang='+encodeURIComponent(language)));
      await click('[data-command="help"]');assert.equal((await get()).modal,'help');
      assert.equal(await cdp.evaluate('document.querySelectorAll(".rules li").length'),6);
      await click('[data-command="close"]');
    }
    await cdp.call('Emulation.setDeviceMetricsOverride',{width:320,height:568,deviceScaleFactor:1,mobile:false});await cdp.evaluate('BooplandI18n.setLanguage("de",false)');await sleep(50);
    await click('[data-command="resume"]');
    const de=await cdp.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile(path.join(shots,'320x568-de.png'),Buffer.from(de.data,'base64'));
    await click('#pause');
    // Saved boundary fixtures are generated by the real engine; UI transitions use real clicks.
    async function loadSaved(run,completed=[]){const data={version:1,completed,best:{},run:E.snapshot(run)};const hook=await cdp.call('Page.addScriptToEvaluateOnNewDocument',{source:'localStorage.setItem("boopland-ladder-rescue-v1",'+JSON.stringify(JSON.stringify(data))+')'});await load();await cdp.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:hook.identifier});}
    let lost=E.step(E.createState(levels[0]),'left');for(let i=0;i<1000&&lost.status==='running';i++)lost=E.step(lost,'wait');assert.equal(lost.status,'lost');await loadSaved(lost);await click('[data-command="continueJourney"]');assert.equal((await get()).modal,'lost');await click('[data-command="rescue"]');s=await get();assert.equal(s.state.gold.length,lost.gold.length);assert.equal(s.state.rescues,1);assert.ok(s.state.player.shield>0);await click('#pause');
    const lastWitness=witnesses.find(w=>w.level===20),decode={L:'left',R:'right',U:'up',D:'down','.':'wait',Z:'digLeft',X:'digRight'};
    let nearWin=E.createState(levels[19]);for(const code of lastWitness.trace.slice(0,-1))nearWin=E.step(nearWin,decode[code]);await loadSaved(nearWin,Array.from({length:19},(_,i)=>i+1));await click('[data-command="continueJourney"]');
    const finalKey=actionKeys[lastWitness.trace.at(-1)];if(finalKey)await key(...finalKey,180);else await sleep(180);assert.equal((await get()).modal,'won');assert.equal((await get()).completed.length,20);
    await click('[data-command="retry"]');assert.equal((await get()).state.level,20);assert.equal((await get()).state.gold.length,16);await click('#pause');
    await cdp.call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await click('[data-command="resume"]');await sleep(70);const lastShot=await cdp.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile(path.join(shots,'level-20.png'),Buffer.from(lastShot.data,'base64'));await click('#pause');
    // Corrupted and unavailable storage must not prevent a new game.
    const corrupt=await cdp.call('Page.addScriptToEvaluateOnNewDocument',{source:'localStorage.setItem("boopland-ladder-rescue-v1","{broken")'});await load();assert.equal((await get()).state.level,1);await click('[data-command="start"]');assert.ok((await get()).loopActive);await cdp.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:corrupt.identifier});
    await cdp.call('Page.addScriptToEvaluateOnNewDocument',{source:'Object.defineProperty(window,"localStorage",{get(){throw new Error("test storage blocked")}})'});
    await load();assert.equal((await get()).canSave,false);await click('[data-command="start"]');await key('ArrowRight','ArrowRight',250);assert.ok((await get()).state.player.x>2,'storage unavailable still plays');
    const errors=cdp.events.filter(e=>e.method==='Runtime.exceptionThrown');assert.deepEqual(errors,[],'no browser exceptions');
    const report={passed:true,mode:'isolated headless Chrome via CDP',entry:'file://',viewports:results,languages,checks:['real keyboard movement','treasure pickup','pause clock freeze','restart single animation loop','reload resume','hint dialog','real touch hold','real keyboard dig, fall into pit, climb and move to safety','complete level 1 via real keyboard events','next level unlock','all eight languages and return-link language','death and loot-preserving continue UI from engine snapshot','level 20 completion UI from engine snapshot','corrupt save fallback','blocked storage fallback'],consoleErrors:errors.length};
    await fs.writeFile(path.join(shots,'browser-results.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
  } finally {
    if(cdp){try{await cdp.call('Browser.close');}catch{}cdp.ws.close();}
    // Only this process and its own freshly-created profile are cleaned up.
    if(browser.exitCode===null)await Promise.race([new Promise(r=>browser.once('exit',r)),sleep(3000)]);
    if(browser.exitCode===null)browser.kill();
    const full=path.resolve(profile);if(full.startsWith(path.resolve(shots)+path.sep)&&path.basename(full).startsWith('.chrome-test-'))await fs.rm(full,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
