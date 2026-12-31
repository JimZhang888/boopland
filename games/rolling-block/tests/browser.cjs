'use strict';
// Real, isolated headless Chromium over its private CDP pipe. No npm packages.
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const assert=require('node:assert/strict'),http=require('node:http');
const root=path.resolve(__dirname,'..'),repo=path.resolve(root,'../..');
const out=process.env.ROLLING_BLOCK_QA||path.resolve(repo,'../.qa/upgrade88/rolling-block');fs.mkdirSync(out,{recursive:true});
const executable=process.env.ROLLING_BLOCK_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
if(!fs.existsSync(executable))throw Error('Set ROLLING_BLOCK_BROWSER to a Chromium executable.');
const profile=fs.mkdtempSync(path.join(out,'.chrome-'));
const child=spawn(executable,['--headless=new','--enable-unsafe-swiftshader','--disable-extensions','--disable-crash-reporter','--no-first-run','--no-default-browser-check','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
let sequence=0,session='',stream='';const pending=new Map(),events=[],allErrors=[];
child.stdio[4].on('data',chunk=>{
  stream+=chunk.toString();let at;
  while((at=stream.indexOf('\0'))>=0){const raw=stream.slice(0,at);stream=stream.slice(at+1);if(!raw)continue;const m=JSON.parse(raw);if(m.id){const p=pending.get(m.id);if(p){clearTimeout(p.timer);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}}else{events.push(m);if(m.method==='Runtime.exceptionThrown'||m.method==='Network.loadingFailed'&&!m.params.canceled)allErrors.push({...m.params,url:events.find(a=>a.method==='Network.requestWillBeSent'&&a.params.requestId===m.params.requestId)?.params.request.url});}}
});
function call(method,params={},global=false){const id=++sequence;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP timeout: '+method));},12000);pending.set(id,{resolve,reject,timer});child.stdio[3].write(JSON.stringify({id,method,params,...(!global&&session?{sessionId:session}:{})})+'\0');});}
async function evaluate(fn,...args){const expression=typeof fn==='string'?fn:'('+fn.toString()+')('+args.map(a=>JSON.stringify(a)).join(',')+')';const result=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);return result.result.value;}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function navigate(url){events.length=0;await call('Page.navigate',{url});for(let i=0;i<200;i++){await delay(20);if(events.some(e=>e.method==='Page.loadEventFired'))break;}assert.ok(events.some(e=>e.method==='Page.loadEventFired'),'navigation completed');await evaluate('document.fonts.ready.then(()=>true)');await delay(35);}
async function size(w,h){await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});await delay(35);}
async function click(selector,touch=false){
  const p=await evaluate(s=>{const e=document.querySelector(s);if(!e)throw Error('No element '+s);e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};},selector);
  await clickPoint(p,touch);
}
async function clickPoint(p,touch=false){
  if(touch){
    await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
    await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});
    await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
    await call('Input.dispatchMouseEvent',{type:'mouseMoved',...p});
    await call('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});
    await call('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1});
  }
  await delay(10);
}
async function firstLevelGrid(){
  const cells=await evaluate(()=>{
    const b=document.getElementById('board').getBoundingClientRect();
    return RollingBlockLevels[0].rows.map((row,y)=>Array.from(row,(_,x)=>{
      const [u,v]=testScene.project(x+.5,y+.5);
      return {x:b.x+u,y:b.y+v};
    }));
  });
  return (x,y)=>cells[y][x];
}
async function key(key){const virtual={ArrowUp:38,ArrowDown:40,ArrowLeft:37,ArrowRight:39,Escape:27,Backspace:8}[key]||key.toUpperCase().charCodeAt(0);const params={key,code:key.length===1?'Key'+key.toUpperCase():key,windowsVirtualKeyCode:virtual,nativeVirtualKeyCode:virtual};await call('Input.dispatchKeyEvent',{type:'keyDown',...params});await call('Input.dispatchKeyEvent',{type:'keyUp',...params});}
async function closeHelp(){if(await evaluate('document.getElementById("modal").open'))await click('#close');}
async function selectLevel(n){await click('#levels');await delay(30);await click(`[data-level="${n}"]`);}
async function capture(name){const shot=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(shot.data,'base64'));}
async function checkLayout(lang,w,h,phase){
  const info=await evaluate(()=>{
    const selectors=['.back','h1','#help','#levels','#board','#undo','#restart','#redo','#replay',...(document.getElementById('result').hidden?['#hint','#status']:['#next','#result'])];
    const outside=[];for(const s of selectors){const r=document.querySelector(s).getBoundingClientRect();if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.width<1||r.height<1)outside.push({s,x:r.x,y:r.y,w:r.width,h:r.height});}
    const clipped=[...document.querySelectorAll('.topbar,.heading,.actions,.status,.footer,.result')].filter(e=>!e.hidden&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2)).map(e=>({name:e.className,width:e.clientWidth,height:e.clientHeight,scrollW:e.scrollWidth,scrollH:e.scrollHeight}));
    const overlaps=[];if(document.getElementById('result').hidden){const a=document.getElementById('status').getBoundingClientRect(),b=document.querySelector('.actions').getBoundingClientRect(),c=document.querySelector('.heading').getBoundingClientRect();for(const [name,r]of[['actions',b],['heading',c]])if(a.left<r.right&&a.right>r.left&&a.top<r.bottom-.5&&a.bottom>r.top+.5)overlaps.push(name);}
    return{width:innerWidth,height:innerHeight,scrollW:document.documentElement.scrollWidth,scrollH:document.documentElement.scrollHeight,outside,clipped,overlaps,board:{w:document.getElementById('board').clientWidth,h:document.getElementById('board').clientHeight},pads:document.querySelectorAll('.dpad').length};
  });
  const entry={lang,viewport:`${w}x${h}`,phase,...info};report.viewportChecks.push(entry);
  assert.equal(info.outside.length,0,JSON.stringify(entry));assert.equal(info.clipped.length,0,JSON.stringify(entry));assert.equal(info.overlaps.length,0,JSON.stringify(entry));assert.ok(info.scrollW<=w+1&&info.scrollH<=h+1,JSON.stringify(entry));assert.equal(info.pads,0,JSON.stringify(entry));
}
const report={date:new Date().toISOString().slice(0,10),browser:'',viewportChecks:[],operationChecks:[],errors:[]};
let server;
(async()=>{
  const version=await call('Browser.getVersion',{},true);report.browser=version.product;
  const {targetId}=(await call('Target.getTargets',{},true)).targetInfos.find(t=>t.type==='page');({sessionId:session}=await call('Target.attachToTarget',{targetId,flatten:true},true));
  await call('Page.enable');await call('Runtime.enable');await call('Network.enable');
  // Read projected cell centres only in this isolated test. Every action still
  // goes through real pointer, touch or keyboard events.
  await call('Page.addScriptToEvaluateOnNewDocument',{source:`
    Object.defineProperty(window,'StoneScene',{set(factory){
      Object.defineProperty(window,'StoneScene',{value:(...args)=>window.testScene=factory(...args)});
    },configurable:true});
  `});
  const url=pathToFileURL(path.join(root,'index.html')).href+'?lang=zh-CN';
  await size(1280,720);await navigate(url);await closeHelp();
  assert.equal(await evaluate('document.getElementById("board").dataset.renderer'),'webgl');
  await capture('first-level');
  assert.equal(await evaluate('document.title'),'翻滚石块');report.operationChecks.push('file:// startup and translated title');
  const first=require('../levels.js')[0];const keyMap={up:'ArrowUp',right:'ArrowRight',down:'ArrowDown',left:'ArrowLeft'};
  await key(keyMap[first.solution[0]]);assert.equal(await evaluate('document.getElementById("moves").textContent'),'1');
  await key('z');assert.equal(await evaluate('document.getElementById("moves").textContent'),'0');
  await key(keyMap[first.solution[0]]);await navigate(url);await closeHelp();assert.equal(await evaluate('document.getElementById("moves").textContent'),'1');
  await click('#undo');assert.equal(await evaluate('document.getElementById("moves").textContent'),'0');report.operationChecks.push('keyboard movement, undo, reload continuation, undo after reload');
  await click('#hint');assert.ok((await evaluate('document.getElementById("status").textContent')).includes('下一步'));assert.equal(await evaluate('document.getElementById("moves").textContent'),'0');
  await click('#restart');report.operationChecks.push('one-step hint does not move; restart resets');
  const cell=await firstLevelGrid();
  for(const point of [cell(1,4),cell(2,3),cell(4,2)])await clickPoint(point);
  assert.equal(await evaluate('document.getElementById("moves").textContent'),'0','block, gap and distant goal do not roll');
  await clickPoint(cell(0,4));
  assert.equal(await evaluate('document.getElementById("status").dataset.tone'),'error','one unsupported end still causes a fall');
  await click('#undo');
  await call('Input.dispatchMouseEvent',{type:'mousePressed',...cell(1,4),button:'left',clickCount:1});
  await call('Input.dispatchMouseEvent',{type:'mouseMoved',...cell(2,4),buttons:1});
  await call('Input.dispatchMouseEvent',{type:'mouseReleased',...cell(2,4),button:'left',clickCount:1});
  assert.equal(await evaluate('document.getElementById("moves").textContent'),'1','mouse drag rolls once');
  await click('#undo');
  // In 3D, a long straight stroke along the row can cross 30 screen pixels
  // vertically. Only an actual turn should activate the two-step preview.
  for(const turn of [false,true]){
    await call('Input.dispatchMouseEvent',{type:'mousePressed',...cell(1,4),button:'left',clickCount:1});
    for(const x of [2,3,4,5])await call('Input.dispatchMouseEvent',{type:'mouseMoved',...cell(x,4),buttons:1});
    if(turn)await call('Input.dispatchMouseEvent',{type:'mouseMoved',...cell(5,5),buttons:1});
    await call('Input.dispatchMouseEvent',{type:'mouseReleased',...cell(5,turn?5:4),button:'left',clickCount:1});
    assert.equal(await evaluate('document.getElementById("moves").textContent'),turn?'2':'1');
    await click('#restart');
  }
  report.operationChecks.push('straight swipes along a tilted row and L gestures commit one and two steps respectively');
  const landings=[[3,4],[2,5],[1,5],[1,3],[1,2],[2,2],[4,2]];
  for(const [i,coords] of landings.entries()){
    await clickPoint(cell(...coords));
    assert.equal(await evaluate('document.getElementById("moves").textContent'),String(i+1),'one roll per click');
  }
  assert.equal(await evaluate('document.getElementById("result").hidden'),false,'win by clicking tiles');
  await click('#restart');report.operationChecks.push('mouse clicks on landing tiles solve level one in seven rolls');
  // Solve through actual key events, not by injecting game state.
  for(const d of first.solution)await key(keyMap[d]);assert.equal(await evaluate('document.getElementById("result").hidden'),false);
  assert.equal(await evaluate('document.getElementById("completed").textContent'),'1 / 48');report.operationChecks.push('first-level win, stars and next-level control');
  const viewports=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','id','tr','ru','it','zh-TW'];
  for(const lang of languages){await evaluate(l=>BooplandI18n.setLanguage(l,false),lang);for(const [w,h]of viewports){await size(w,h);await checkLayout(lang,w,h,'win');}}
  await size(390,844);await evaluate('BooplandI18n.setLanguage("zh-CN",false)');await capture('portrait-win');
  await click('#next');assert.ok((await evaluate('document.getElementById("levels").textContent')).includes('2 / 48'));
  await selectLevel(48);
  for(const lang of languages){await evaluate(l=>BooplandI18n.setLanguage(l,false),lang);for(const [w,h]of viewports){await size(w,h);await checkLayout(lang,w,h,'playing');}}
  await evaluate('BooplandI18n.setLanguage("zh-CN",false)');await size(1280,720);await capture('desktop');await size(390,844);await capture('portrait');await size(568,320);await capture('landscape');
  // A board tap and a real touch swipe both advance exactly once.
  await size(390,844);await selectLevel(1);
  const mobileCell=await firstLevelGrid();
  await clickPoint(mobileCell(2,4),true);
  assert.equal(await evaluate('document.getElementById("moves").textContent'),'1','tap a landing tile after resize');
  await click('#overhead',true);await delay(450);
  assert.equal(await evaluate('document.querySelector("#overhead").ariaPressed'),'true');
  const topCell=await firstLevelGrid();
  for(const [x,y] of landings.slice(1))await clickPoint(topCell(x,y),true);
  assert.equal(await evaluate('document.getElementById("result").hidden'),false,'change view and finish by touch');
  await click('#perspective',true);await delay(450);
  report.operationChecks.push('overhead projection preserves the run, all six remaining taps win');
  await click('#restart');await clickPoint(mobileCell(2,4));assert.equal(await evaluate('document.getElementById("moves").textContent'),'1');
  await click('#restart');
  const center=await evaluate(()=>{const r=document.getElementById('board').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};});
  const delta={up:[0,-65],down:[0,65],left:[-65,0],right:[65,0]}[first.solution[0]];
  await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[center]});await call('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:center.x+delta[0],y:center.y+delta[1]}]});await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert.equal(await evaluate('document.getElementById("moves").textContent'),'1');report.operationChecks.push('tile tap, mouse click and swipe each make one roll');
  await click('#restart');await click('#help');await key('ArrowRight');assert.equal(await evaluate('document.getElementById("moves").textContent'),'0');await key('Escape');assert.equal(await evaluate('document.getElementById("modal").open'),false);report.operationChecks.push('help dialog prevents movement and Escape closes it');
  await click('#hint');for(const lang of languages){await evaluate(l=>BooplandI18n.setLanguage(l,false),lang);for(const [w,h]of viewports){await size(w,h);await checkLayout(lang,w,h,'hint');}}
  await size(320,568);await evaluate('BooplandI18n.setLanguage("de",false)');await capture('small-german-hint');
  await click('#restart');for(let i=0;i<10;i++)await key('ArrowUp');assert.equal(await evaluate('document.getElementById("status").dataset.tone'),'error');
  for(const lang of languages){await evaluate(l=>BooplandI18n.setLanguage(l,false),lang);for(const [w,h]of viewports){await size(w,h);await checkLayout(lang,w,h,'failure');}}
  await click('#undo');assert.notEqual(await evaluate('document.getElementById("status").dataset.tone'),'error');report.operationChecks.push('edge failure is terminal and can be undone');
  // Every level is also finished using the UI to exercise bridge rendering and end states.
  await size(1280,720);
  for(const l of require('../levels.js')){await selectLevel(l.id);for(const d of l.solution)await key(keyMap[d]);assert.equal(await evaluate('document.getElementById("result").hidden'),false,`UI win ${l.id}`);}
  assert.equal(await evaluate('document.getElementById("completed").textContent'),'48 / 48');report.operationChecks.push('all 48 levels won via keyboard, including final notebook completion');
  for(const lang of languages){await evaluate(l=>BooplandI18n.setLanguage(l,false),lang);for(const [w,h]of viewports){await size(w,h);await checkLayout(lang,w,h,'all-complete');}}
  await evaluate('BooplandI18n.setLanguage("zh-CN",false)');await size(1280,720);
  await delay(500);await capture('all-complete');
  await selectLevel(1);await key('ArrowRight');await key('ArrowDown');
  await click('#daily');await click('#daily');
  assert.equal(await evaluate('document.getElementById("moves").textContent'),'2');
  await click('#replay');await click('#play');await click('#forward');await click('#stop');
  assert.equal(await evaluate('document.getElementById("moves").textContent'),'2');
  const saved=await evaluate('localStorage.getItem("boopland-rolling-block-v1")');
  await navigate(url+'&random=1');await key('ArrowLeft');await navigate(url+'&random=1');
  await navigate(url);
  assert.equal(await evaluate('localStorage.getItem("boopland-rolling-block-v1")'),saved);
  assert.equal(await evaluate('document.getElementById("moves").textContent'),'2');
  report.operationChecks.push('daily puzzle, replay and random entries preserve the normal save');
  const noGL=await call('Page.addScriptToEvaluateOnNewDocument',{source:`
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type.startsWith('webgl')?null:original.call(this,type,...args);
    };`});
  await navigate(url);await call('Page.removeScriptToEvaluateOnNewDocument',{identifier:noGL.identifier});
  assert.equal(await evaluate('document.getElementById("board").dataset.renderer'),'paper');
  await key('z');assert.equal(await evaluate('document.getElementById("moves").textContent'),'1');
  report.operationChecks.push('Canvas fallback plays the same save without WebGL');
  const corruptScript=await call('Page.addScriptToEvaluateOnNewDocument',{source:'localStorage.setItem("boopland-rolling-block-v1","broken-json")'});
  await navigate(url);await call('Page.removeScriptToEvaluateOnNewDocument',{identifier:corruptScript.identifier});await closeHelp();assert.equal(await evaluate('document.getElementById("moves").textContent'),'0');await key(keyMap[first.solution[0]]);assert.equal(await evaluate('document.getElementById("moves").textContent'),'1');report.operationChecks.push('corrupt storage recovers to a playable game');
  await call('Page.addScriptToEvaluateOnNewDocument',{source:'Object.defineProperty(window,"localStorage",{get(){throw new DOMException("Blocked","SecurityError")}})'});
  await navigate(url);await closeHelp();await key(keyMap[first.solution[0]]);assert.equal(await evaluate('document.getElementById("moves").textContent'),'1');assert.equal(await evaluate('document.getElementById("save-status").textContent'),'此浏览器未保存');assert.ok((await evaluate('document.querySelector(".back").href')).includes('lang=zh-CN'));report.operationChecks.push('blocked storage keeps gameplay and language-preserving lobby link functional');
  // Static-server mode uses an isolated ephemeral loopback server and the same plain files.
  server=http.createServer((req,res)=>{const target=path.resolve(repo,'.'+new URL(req.url,'http://127.0.0.1').pathname);if(!target.startsWith(repo+path.sep)||!fs.existsSync(target)){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',path.extname(target)==='.js'?'text/javascript':path.extname(target)==='.css'?'text/css':'text/html');fs.createReadStream(target).pipe(res);});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));await navigate(`http://127.0.0.1:${server.address().port}/games/rolling-block/index.html?lang=ja`);await closeHelp();assert.equal(await evaluate('document.title'),'ころがる石');await key(keyMap[first.solution[0]]);assert.equal(await evaluate('document.getElementById("moves").textContent'),'1');report.operationChecks.push('local HTTP startup, Japanese title and keyboard input');
  report.errors=allErrors;assert.equal(report.errors.length,0,JSON.stringify(report.errors));
  report.passed=true;console.log(JSON.stringify({passed:true,browser:report.browser,viewportChecks:report.viewportChecks.length,operations:report.operationChecks.length}));
})().catch(e=>{report.passed=false;report.failure=e.stack;process.exitCode=1;console.error(e.stack);}).finally(async()=>{
  fs.writeFileSync(path.join(out,'browser-report.json'),JSON.stringify(report,null,2)+'\n');
  if(!report.passed)try{await capture('failure');}catch{}
  if(server)server.close();try{await call('Browser.close',{},true);}catch{}
  await delay(300);if(child.exitCode===null)child.kill();
  // Only remove the private profile created by this process, inside this game's test directory.
  const absolute=path.resolve(profile),relative=path.relative(path.resolve(out),absolute);
  if(!relative.startsWith('..')&&!path.isAbsolute(relative)&&path.basename(absolute).startsWith('.chrome-')){
    try{fs.rmSync(absolute,{recursive:true,force:true,maxRetries:5,retryDelay:100});}catch{}
  }
});
