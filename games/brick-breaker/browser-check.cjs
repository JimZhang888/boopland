/* Uses a separate headless Chrome profile. No shared browser, server or dependencies. */
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs/promises');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const out=path.join(__dirname,'verification');
const profile=path.join(out,'chrome-profile');
const exe=process.env.BRICK_BREAKER_CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
class CDP {
  constructor(url){this.socket=new WebSocket(url);this.id=0;this.pending=new Map();this.errors=[];this.socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id){const p=this.pending.get(m.id);this.pending.delete(m.id);m.error?p.reject(new Error(m.error.message)):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')this.errors.push(m.params.exceptionDetails.text+' '+JSON.stringify(m.params.exceptionDetails.exception));});}
  async ready(){if(this.socket.readyState!==WebSocket.OPEN)await new Promise((r,j)=>{this.socket.addEventListener('open',r,{once:true});this.socket.addEventListener('error',j,{once:true});});}
  send(method,params={}){return new Promise((resolve,reject)=>{const id=++this.id;this.pending.set(id,{resolve,reject});this.socket.send(JSON.stringify({id,method,params}));});}
  async eval(expression){const r=await this.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
}
(async()=>{
  await fs.mkdir(out,{recursive:true}); await fs.mkdir(profile,{recursive:true});
  // DevToolsActivePort belongs only to our profile. Remove a stale port marker, never a profile tree.
  await fs.rm(path.join(profile,'DevToolsActivePort'),{force:true});
  const child=spawn(exe,['--headless=new','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions','--disable-gpu','--window-size=1280,720','about:blank'],{windowsHide:true,stdio:'ignore'});
  let cdp; const report={browser:'Chrome (isolated headless)',protocol:'file://',viewports:[],languages:[],checks:[],errors:[]};
  try {
    let port;
    for(let i=0;i<100;i++){try{port=(await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split(/\r?\n/)[0];break;}catch{await delay(100);}}
    assert.ok(port,'Chrome launched');
    const tabs=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    cdp=new CDP(tabs.find(t=>t.type==='page').webSocketDebuggerUrl); await cdp.ready();
    await cdp.send('Runtime.enable'); await cdp.send('Page.enable');
    const url=pathToFileURL(path.join(__dirname,'index.html')).href;
    async function navigate(lang='en'){await cdp.send('Page.navigate',{url:url+'?lang='+lang});for(let i=0;i<60;i++){await delay(50);if(await cdp.eval("document.readyState==='complete' && !!document.querySelector('#primary') && document.querySelector('#primary').textContent.length>0"))break;}}
    async function viewport(w,h,mobile=false){await cdp.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile});await delay(90);}
    async function click(selector){const p=await cdp.eval(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p});await delay(40);}
    async function key(key,code){await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key,code});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key,code});await delay(40);}
    async function screenshot(name){const r=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));}
    async function layout(){return cdp.eval(`(()=>{const selectors=['.back','.hud','#stage','#launch','#restart'];return {overflowX:document.documentElement.scrollWidth>innerWidth+1,overflowY:document.documentElement.scrollHeight>innerHeight+1,visible:selectors.every(s=>{const r=document.querySelector(s).getBoundingClientRect();return r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;}),canvas:{w:document.querySelector('canvas').clientWidth,h:document.querySelector('canvas').clientHeight},modalScroll:document.querySelector('#card').scrollHeight>document.querySelector('#card').clientHeight};})()`);}
    await viewport(1280,720); await navigate('zh-CN');
    await cdp.eval(`localStorage.removeItem('boopland-brick-breaker-v1')`); await navigate('zh-CN');
    for(const [w,h] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]){
      await viewport(w,h,w<500); const result=await layout(); assert.ok(!result.overflowX&&!result.overflowY&&result.visible,`layout ${w}x${h}: ${JSON.stringify(result)}`);
      report.viewports.push({width:w,height:h,...result});
      if([[320,568],[568,320],[1280,720]].some(v=>v[0]===w&&v[1]===h))await screenshot(`intro-${w}x${h}`);
    }
    await viewport(390,844,true); await click('#help'); assert.equal(await cdp.eval("document.querySelector('#card').dataset.screen"),'help'); await click('#primary'); await click('#primary');
    assert.equal(await cdp.eval("document.querySelector('#overlay').hidden"),true); assert.equal(await cdp.eval("document.querySelector('#launch').disabled"),false);
    report.checks.push('help from intro returns to a working serve state');
    await click('#launch'); await delay(400); await key('p','KeyP'); assert.equal(await cdp.eval("document.querySelector('#card').dataset.screen"),'paused');
    const pauseText=await cdp.eval("document.querySelector('#result-strip').textContent"); await delay(1100); assert.equal(await cdp.eval("document.querySelector('#result-strip').textContent"),pauseText);
    await click('#primary'); await key('Escape','Escape'); assert.equal(await cdp.eval("document.querySelector('#card').dataset.screen"),'paused');
    report.checks.push('mouse serve, keyboard P/Escape pause, frozen elapsed time, resume');
    await click('#secondary'); assert.equal(await cdp.eval("document.querySelector('#card').dataset.screen"),'restart'); await click('#secondary'); assert.equal(await cdp.eval("document.querySelector('#card').dataset.screen"),'paused');
    await click('#secondary'); await click('#primary'); assert.equal(await cdp.eval("document.querySelector('#launch').disabled"),false); assert.equal(await cdp.eval("document.querySelector('#score').textContent"),'0');
    report.checks.push('restart cancel preserves pause; confirm resets score and ready state');
    await cdp.eval("(()=>{const original=PencilBreaker.setPaddle; PencilBreaker.setPaddle=function(s,x){original(s,x);window.__snapshot=()=>({x:s.paddle.x,status:s.status,level:s.level,score:s.score,elapsed:s.elapsed,balls:s.balls.map(b=>({x:b.x,y:b.y}))});};})()");
    await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
    const rect=await cdp.eval("(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};})()");
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rect.x+rect.w*.3,y:rect.y+rect.h*.8}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:rect.x+rect.w*.75,y:rect.y+rect.h*.8}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.ok(Math.abs((await cdp.eval('__snapshot()')).x-540)<3,'touch position maps to paddle');
    await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:rect.x+rect.w*.4,y:rect.y+rect.h*.7});
    assert.ok(Math.abs((await cdp.eval('__snapshot()')).x-288)<3,'mouse position maps to paddle');
    await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight'});await delay(180);await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight'});
    assert.ok((await cdp.eval('__snapshot()')).x>340,'keyboard moves paddle');
    await screenshot('touch-ready-390x844'); await key(' ','Space'); await delay(200); assert.equal((await cdp.eval('__snapshot()')).status,'playing');await key('p','KeyP'); report.checks.push('touch and mouse coordinate mapping, keyboard paddle movement and Space serve');
    const snapshot=await cdp.eval('__snapshot()'); await cdp.eval("BooplandI18n.setLanguage('de',false)"); assert.deepEqual(await cdp.eval('__snapshot()'),snapshot); await cdp.eval("BooplandI18n.setLanguage('zh-CN',false)"); report.checks.push('runtime language change preserves paused game state');
    await viewport(568,320); await click('#primary'); await delay(100); await screenshot('play-568x320'); await key('p','KeyP');
    await click('#help'); await screenshot('help-568x320'); assert.equal(await cdp.eval("document.querySelector('#card').dataset.screen"),'help'); await click('#primary');
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
      await viewport(320,568,true); await navigate(lang); const check=await cdp.eval(`(()=>({lang:document.documentElement.lang,title:document.title,back:document.querySelector('.back').href,missing:[...document.querySelectorAll('[data-i18n],[data-i18n-label]')].filter(e=>(e.textContent||'').includes('brickBreaker.')||(e.getAttribute('aria-label')||'').includes('brickBreaker.')).length}))()`);
      assert.equal(check.lang,lang); assert.ok(check.back.includes('lang='+lang)); assert.equal(check.missing,0); assert.ok((await layout()).visible); report.languages.push(check);
      if(lang==='de') await screenshot('intro-de-320x568');
    }
    // Corrupt saves and denied storage are injected before page code in a new navigation.
    const corrupt=await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:"localStorage.setItem('boopland-brick-breaker-v1','{broken');"}); await navigate('en'); assert.equal(await cdp.eval("document.querySelector('#primary').textContent"),'Start level 1'); await click('#primary'); assert.equal(await cdp.eval("document.querySelector('#launch').disabled"),false); await cdp.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:corrupt.identifier}); report.checks.push('corrupt JSON falls back to a new playable run');
    const script=await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError');}});"});
    await navigate('fr'); await click('#primary'); await click('#launch'); await delay(100); await key('p','KeyP'); assert.equal(await cdp.eval("document.querySelector('#card').dataset.screen"),'paused'); report.checks.push('denied storage still permits start, serve and pause');
    await cdp.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});
    report.errors=cdp.errors; assert.deepEqual(cdp.errors,[]);
    await click('.back'); assert.ok((await cdp.eval('location.href')).endsWith('games.html?lang=fr')); report.checks.push('actual lobby navigation preserves French language'); report.passed=true;
    await fs.writeFile(path.join(out,'browser-results.json'),JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify(report,null,2));
  } finally {
    if(cdp){try{await cdp.send('Browser.close');}catch{} cdp.socket.close();}
    await delay(300);
    // child is the isolated browser spawned above; no other session is signalled.
    if(child.exitCode===null)child.kill();
    await delay(200);
    const resolved=path.resolve(profile), expected=path.join(path.resolve(__dirname),'verification','chrome-profile');
    if(resolved!==expected||!resolved.startsWith(path.resolve(__dirname)+path.sep))throw new Error('Refusing cleanup outside game directory');
    await fs.rm(resolved,{recursive:true,force:true,maxRetries:4,retryDelay:150});
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
