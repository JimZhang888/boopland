/* No npm packages needed. Launches an isolated headless Chrome/Edge process,
   uses the DevTools protocol for real input and screenshots, then closes only
   that process. Set CHROME_PATH if the browser is installed elsewhere. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const http=require('node:http');
const definitions=require('./levels.js');
const dictionaries=require('./translations.js');
const E=require('./engine.js');
const candidates=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium'].filter(Boolean);
const executable=candidates.find(file=>fs.existsSync(file));
if(!executable)throw new Error('No Chrome/Edge found. Browser verification was not run.');
const artifacts=process.env.AKARI_OUT||path.join(__dirname,'browser-artifacts');
fs.mkdirSync(artifacts,{recursive:true});
const profile=fs.mkdtempSync(path.resolve(artifacts,'.browser-test-profile-'));
const proc=spawn(executable,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const log=[];let passed=0,ws,sessionId,sequence=0,server;const pending=new Map(),errors=[],resourceFailures=[],requests=[];
async function main(){
  const browserUrl=await new Promise((resolve,reject)=>{
    let output='';const timer=setTimeout(()=>reject(new Error('Browser startup timed out')),20000);
    proc.stderr.on('data',chunk=>{output+=chunk;const m=output.match(/DevTools listening on (ws:\/\/[^\s]+)/);if(m){clearTimeout(timer);resolve(m[1]);}});
    proc.once('error',reject);proc.once('exit',code=>{clearTimeout(timer);reject(new Error('Browser exited '+code));});
  });
  ws=new WebSocket(browserUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
  ws.addEventListener('message',event=>{
    const data=JSON.parse(event.data);
    if(data.id){const p=pending.get(data.id);if(!p)return;pending.delete(data.id);clearTimeout(p.timer);data.error?p.reject(new Error(JSON.stringify(data.error))):p.resolve(data.result);}
    else if(data.method==='Runtime.exceptionThrown')errors.push(data.params.exceptionDetails.text+' '+(data.params.exceptionDetails.exception?.description||''));
    else if(data.method==='Network.loadingFailed'&&!data.params.canceled)resourceFailures.push(data.params.errorText);
    else if(data.method==='Network.requestWillBeSent')requests.push(data.params.request.url);
  });
  const target=(await command('Target.getTargets',{},false)).targetInfos.find(t=>t.type==='page');
  sessionId=(await command('Target.attachToTarget',{targetId:target.targetId,flatten:true},false)).sessionId;
  await command('Page.enable');await command('Runtime.enable');await command('Network.enable');
  await viewport(1280,720);
  const url=pathToFileURL(path.join(__dirname,'index.html')).href+'?lang=zh-CN';
  await navigate(url);
  await evaluate("localStorage.removeItem('boopland-akari-lanterns-v1')");await navigate(url);
  await check('file URL boots the complete 5×5 board',async()=>{
    assert.equal(await evaluate("document.querySelectorAll('.cell').length"),25);
    assert.equal(await evaluate('document.title'),dictionaries['zh-CN'].pageTitle);
    assert.ok(await evaluate("document.querySelector('.back').href.includes('lang=zh-CN')"));
  });
  await screenshot('first-puzzle-desktop.png');
  const first=definitions[0],white=first.rows.join('').split('').map((ch,i)=>ch==='.'?i:-1).filter(i=>i>=0),lamp=first.solution[0];
  const note=white.find(i=>i!==lamp);
  await check('mouse lamp, note mode, right click and undo update real UI',async()=>{
    await click(`[data-index="${lamp}"]`);assert.ok(await hasClass(lamp,'lamp'));
    await click('#mode-note');await click(`[data-index="${note}"]`);assert.ok(await hasClass(note,'note'));
    await click('#undo');assert.equal(await hasClass(note,'note'),false);
    await click(`[data-index="${note}"]`,'right');assert.ok(await hasClass(note,'note'));
    await click('#undo');await click('#mode-lamp');
  });
  await check('reload restores board and undo history',async()=>{
    await navigate(url);assert.ok(await hasClass(lamp,'lamp'));
    await click('#undo');assert.equal(await hasClass(lamp,'lamp'),false);
  });
  await check('keyboard focus, lamp, note, delete, arrows and Z work',async()=>{
    await evaluate(`document.querySelector('[data-index="${lamp}"]').focus()`);
    await key('l','KeyL');assert.ok(await hasClass(lamp,'lamp'));
    await key('n','KeyN');assert.ok(await hasClass(lamp,'note'));
    await key('Delete','Delete',46);assert.equal(await hasClass(lamp,'note'),false);
    await key('z','KeyZ');assert.ok(await hasClass(lamp,'note'));
    const before=await evaluate('document.activeElement.dataset.index');await key('ArrowDown','ArrowDown',40);
    assert.notEqual(await evaluate('document.activeElement.dataset.index'),before);
  });
  await check('changing language preserves lamps, notes, history and current puzzle',async()=>{
    const before=await evaluate("localStorage.getItem('boopland-akari-lanterns-v1')");
    await evaluate("BooplandI18n.setLanguage('fr',false)");
    assert.equal(await evaluate("localStorage.getItem('boopland-akari-lanterns-v1')"),before);
    assert.ok(await hasClass(lamp,'note'));await evaluate("BooplandI18n.setLanguage('zh-CN',false)");
  });
  await restart();
  await check('check reports incomplete puzzle, conflicts are visible, restart clears',async()=>{
    await click('#check');assert.ok(await evaluate("document.querySelector('#feedback').classList.contains('error')"));
    const l=E.parse(first.rows);const pair=l.white.flatMap(i=>l.rays[i].filter(j=>i!==j).map(j=>[i,j]))[0];
    await click(`[data-index="${pair[0]}"]`);await click(`[data-index="${pair[1]}"]`);
    assert.equal(await evaluate("document.querySelectorAll('.cell.conflict').length"),2);
    await click('#restart');await click('#restart-dialog [data-close]');assert.equal(await evaluate("document.querySelectorAll('.cell.lamp').length"),2);
    await restart();assert.equal(await evaluate("document.querySelectorAll('.cell.lamp,.cell.note').length"),0);
    assert.equal(await evaluate("document.querySelector('#undo').disabled"),true);
  });
  await check('a hint makes one undoable move',async()=>{
    await click('#hint');assert.ok(await evaluate("!document.querySelector('#study').hidden"));await click('#apply');assert.equal(await evaluate("document.querySelectorAll('.cell.lamp').length"),1);
    assert.equal(await evaluate("document.querySelectorAll('.cell.hinted').length"),1);
    await click('#undo');assert.equal(await evaluate("document.querySelectorAll('.cell.lamp').length"),0);
  });
  await restart();
  await check('active time advances, pauses in help, and survives reload',async()=>{
    await click(`[data-index="${lamp}"]`);await delay(1200);
    const before=await evaluate("document.querySelector('#elapsed').textContent");assert.notEqual(before,'0:00');
    await click('#help');await delay(1200);assert.equal(await evaluate("document.querySelector('#elapsed').textContent"),before);
    await screenshot('help-dialog.png');await key('Escape','Escape',27);
    await navigate(url);assert.equal(await evaluate("document.querySelector('#elapsed').textContent"),before);await restart();
  });
  await check('all 60 puzzles can be won through actual pointer input',async()=>{
    for(let i=0;i<definitions.length;i++){
      if(i>0){await click('#next');assert.equal(await evaluate("document.querySelectorAll('.cell').length"),definitions[i].rows.length**2);}
      for(const index of definitions[i].solution)await click(`[data-index="${index}"]`);
      assert.ok(await evaluate("document.querySelector('#win-dialog').open"),'win dialog '+(i+1));
      const saved=await evaluate("JSON.parse(localStorage.getItem('boopland-akari-lanterns-v1'))");
      assert.equal(saved.completed.length,i+1);
    }
    assert.equal(await evaluate("document.querySelector('#win-title').textContent"),dictionaries['zh-CN'].allWinTitle);
    await screenshot('complete-60.png');await click('#review');
  });
  await check('finished puzzle remains solved on reload; undo and restart preserve journey record',async()=>{
    await navigate(url);assert.equal(await evaluate("document.querySelectorAll('.cell.lamp').length"),definitions[59].solution.length);
    await click('#undo');assert.equal(await evaluate("document.querySelectorAll('.cell.lamp').length"),definitions[59].solution.length-1);
    await restart();assert.equal(await evaluate("document.querySelectorAll('.cell.lamp').length"),0);
    assert.equal((await evaluate("JSON.parse(localStorage.getItem('boopland-akari-lanterns-v1'))")).completed.length,60);
  });
  await check('eight languages localize title, dynamic UI, help, cells and lobby URL',async()=>{
    for(const language of Object.keys(dictionaries)){
      await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)},false)`);
      assert.equal(await evaluate('document.documentElement.lang'),language);
      assert.equal(await evaluate('document.title'),dictionaries[language].pageTitle);
      assert.equal(await evaluate("document.querySelector('#mode-note span:last-child').textContent"),dictionaries[language].note);
      assert.ok(await evaluate(`document.querySelector('.back').href.includes('lang='+${JSON.stringify(language)})`));
      assert.ok(!/akari\.|\{\w+\}/.test(await evaluate("document.body.innerText")));
      assert.ok((await evaluate("document.querySelector('.cell').getAttribute('aria-label')")).length>5);
      await click('#help');assert.equal(await evaluate("document.querySelector('#help-title').textContent"),dictionaries[language].helpTitle);await key('Escape','Escape',27);
    }
  });
  await evaluate("BooplandI18n.setLanguage('zh-CN',false)");
  const views=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
  await check('all nine viewports fit game controls and the largest board',async()=>{
    for(const [w,h]of views){
      await viewport(w,h);await delay(70);const layout=await layoutInfo();
      assert.ok(layout.scrollW<=w+1&&layout.scrollH<=h+1,`${w}x${h} page overflow: ${JSON.stringify(layout)}`);
      for(const rect of layout.rects)assert.ok(rect.x>=-1&&rect.y>=-1&&rect.right<=w+1&&rect.bottom<=h+1,`${w}x${h} clipped ${JSON.stringify(rect)}`);
      await screenshot(`viewport-${w}x${h}.png`);
      log.push({viewport:`${w}x${h}`,board:layout.board,overflow:false});
    }
  });
  await check('long translations fit small portrait and short landscape',async()=>{
    for(const language of Object.keys(dictionaries))for(const [w,h]of [[320,568],[568,320]]){
      await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)},false)`);await viewport(w,h);await delay(35);
      const layout=await layoutInfo();assert.ok(layout.scrollW<=w+1&&layout.scrollH<=h+1,`${language} ${w}x${h} overflow: ${JSON.stringify(layout)}`);
      for(const rect of layout.rects)assert.ok(rect.right<=w+1&&rect.bottom<=h+1,`${language} ${w}x${h} clipped ${JSON.stringify(rect)}`);
      if(language==='de'||language==='es')await screenshot(`${language}-${w}x${h}.png`);
    }
  });
  await check('touch input places a lamp and note at phone size',async()=>{
    await viewport(390,844);await delay(100);await command('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
    const index=definitions[59].solution[0];await tap(`[data-index="${index}"]`);assert.ok(await hasClass(index,'lamp'));
    await tap('#mode-note');const other=definitions[59].solution[1];await tap(`[data-index="${other}"]`);assert.ok(await hasClass(other,'note'));
    await command('Emulation.setTouchEmulationEnabled',{enabled:false});
    await evaluate("BooplandI18n.setLanguage('zh-CN',false)");await screenshot('active-puzzle-phone.png');
  });
  await check('corrupt JSON and corrupt state recover to a playable puzzle',async()=>{
    for(const broken of ['{broken',JSON.stringify({version:1,current:999,sessions:[{id:'lantern-01',cells:[99]}]})]){
      const injected=await command('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('boopland-akari-lanterns-v1',${JSON.stringify(broken)});`});
      await navigate(url);await command('Page.removeScriptToEvaluateOnNewDocument',{identifier:injected.identifier});
      assert.equal(await evaluate("document.querySelectorAll('.cell').length"),25);
      await click(`[data-index="${lamp}"]`);assert.ok(await hasClass(lamp,'lamp'));
    }
  });
  await check('disabled storage still permits lamps, hints and restart',async()=>{
    const source="Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('Blocked','SecurityError')}});";
    const injected=await command('Page.addScriptToEvaluateOnNewDocument',{source});await navigate(url);
    assert.equal(await evaluate("document.querySelector('#storage-notice').hidden"),false);
    await click(`[data-index="${lamp}"]`);assert.ok(await hasClass(lamp,'lamp'));await click('#hint');await click('#apply');await restart();
    assert.equal(await evaluate("document.querySelectorAll('.cell.lamp').length"),0);
    await command('Page.removeScriptToEvaluateOnNewDocument',{identifier:injected.identifier});
  });
  await check('loopback static server loads the game and keeps French in the lobby link',async()=>{
    const repoRoot=path.resolve(__dirname,'../..');
    server=http.createServer((req,res)=>{
      const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      if(pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}
      const file=path.resolve(repoRoot,'.'+pathname),relative=path.relative(repoRoot,file);
      if(relative.startsWith('..')||path.isAbsolute(relative)){res.writeHead(403);res.end();return;}
      fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'})[path.extname(file)]||'application/octet-stream');res.end(data);});
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    await navigate(`http://127.0.0.1:${server.address().port}/games/akari-lanterns/index.html?lang=fr`);
    assert.equal(await evaluate('document.title'),dictionaries.fr.pageTitle);
    assert.ok(await evaluate("document.querySelector('.back').href.endsWith('/games.html?lang=fr')"));
    await click(`[data-index="${lamp}"]`);assert.ok(await hasClass(lamp,'lamp'));
  });
  await check('all game resources load without remote requests or browser exceptions',async()=>{
    assert.deepEqual(resourceFailures,[]);assert.deepEqual(errors,[]);
    assert.ok(requests.every(url=>url.startsWith('file:')||url.startsWith('http://127.0.0.1:')));
  });
  assert.deepEqual(errors,[],'No uncaught browser exceptions');
  const report={browser:await command('Browser.getVersion',{},false),passed,failed:0,viewports:views.map(([w,h])=>`${w}x${h}`),checks:log,errors,resourceFailures};
  fs.writeFileSync(path.join(artifacts,'report.json'),JSON.stringify(report,null,2));
  const failureFile=path.join(artifacts,'failure.txt');if(fs.existsSync(failureFile))fs.unlinkSync(failureFile);
  console.log(`Browser checks passed: ${passed}; no uncaught errors.`);
}
function command(method,params={},page=true){
  return new Promise((resolve,reject)=>{
    const id=++sequence;const timer=setTimeout(()=>{pending.delete(id);reject(new Error('CDP timeout: '+method));},15000);
    pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params,...(page&&sessionId?{sessionId}:{})}));
  });
}
async function evaluate(expression){const r=await command('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
async function navigate(url){await command('Page.navigate',{url});for(let i=0;i<100;i++){await delay(30);try{if(await evaluate("document.readyState==='complete' && !!document.querySelector('.cell')"))return;}catch{}}throw new Error('Page did not load');}
async function viewport(width,height){await command('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});}
async function center(selector){const r=await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing target');const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,width:r.width,height:r.height};})()`);assert.ok(r.width>0&&r.height>0,selector+' is visible');return r;}
async function click(selector,button='left'){const r=await center(selector);await command('Input.dispatchMouseEvent',{type:'mousePressed',x:r.x,y:r.y,button,clickCount:1});await command('Input.dispatchMouseEvent',{type:'mouseReleased',x:r.x,y:r.y,button,clickCount:1});}
async function tap(selector){const r=await center(selector);await command('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y}]});await command('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(100);}
async function key(key,code,windowsVirtualKeyCode=0){await command('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode});await command('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode});}
async function hasClass(index,className){return evaluate(`document.querySelector('[data-index="${index}"]').classList.contains(${JSON.stringify(className)})`);}
async function restart(){await click('#restart');await click('#confirm-restart');}
async function screenshot(name){const result=await command('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(artifacts,name),Buffer.from(result.data,'base64'));}
async function layoutInfo(){return evaluate(`(()=>{const names=['.back','.topbar h1','#help','#board','#levels','#feedback','#mode-lamp','#mode-note','#undo','#hint','#check','#restart','#progress-label','#trial','#replay','#daily','#pause','#mode-ray'];return {scrollW:document.documentElement.scrollWidth,scrollH:document.documentElement.scrollHeight,board:document.querySelector('#board').getBoundingClientRect().width,rects:names.map(name=>{const r=document.querySelector(name).getBoundingClientRect();return {name,x:r.x,y:r.y,right:r.right,bottom:r.bottom};})};})()`);}
async function check(name,fn){await fn();passed++;log.push({name,passed:true});console.log('PASS '+name);}
main().catch(error=>{console.error(error);fs.writeFileSync(path.join(artifacts,'failure.txt'),String(error.stack));process.exitCode=1;}).finally(async()=>{
  if(ws?.readyState===WebSocket.OPEN){try{await command('Browser.close',{},false);}catch{}ws.close();}
  else proc.kill();
  if(server)server.close();
  for(let i=0;i<40&&proc.exitCode===null;i++)await delay(100);
  await delay(650);
  // Verify the sole deletion target is this game's isolated temporary profile.
  if(path.dirname(profile)===path.resolve(artifacts)&&/^\.browser-test-profile-[a-zA-Z0-9]{6}$/.test(path.basename(profile))){
    try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}catch(error){console.error('Temporary profile cleanup:',error.message);}
  }
});
