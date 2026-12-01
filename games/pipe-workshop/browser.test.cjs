'use strict';
// Optional browser QA. Node >=22 + an installed Chrome/Edge; no npm dependency.
// Only launches and closes its own hidden browser and writes inside this folder.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url'),http=require('node:http');
const E=require('./engine.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const output=path.join(__dirname,'qa');
const chromePath=process.env.PIPE_WORKSHOP_BROWSER||[
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
].find(p=>fs.existsSync(p));
if(!chromePath)throw new Error('Set PIPE_WORKSHOP_BROWSER to a Chromium browser executable.');
class CDP {
  constructor(child){
    this.child=child;this.id=0;this.pending=new Map();this.events=[];this.session=null;let buffer='';
    child.stdio[4].on('data',chunk=>{
      buffer+=chunk;let split;
      while((split=buffer.indexOf('\0'))>=0){
        const line=buffer.slice(0,split);buffer=buffer.slice(split+1);if(!line)continue;
        const item=JSON.parse(line);
        if(item.id){const task=this.pending.get(item.id);if(task){clearTimeout(task.timer);this.pending.delete(item.id);item.error?task.reject(new Error(item.error.message)):task.resolve(item.result);}}
        else this.events.push(item);
      }
    });
  }
  call(method,params={}){
    const id=++this.id,message={id,method,params};
    if(this.session&&!/^(Target|Browser)\./.test(method))message.sessionId=this.session;
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{this.pending.delete(id);reject(new Error('CDP timeout: '+method));},15000);
      this.pending.set(id,{resolve,reject,timer});this.child.stdio[3].write(JSON.stringify(message)+'\0');
    });
  }
  async val(fn,...args){
    const expression=typeof fn==='string'?fn:'('+fn.toString()+')('+args.map(a=>JSON.stringify(a)).join(',')+')';
    const result=await this.call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
    return result.result.value;
  }
  async nav(url){
    const marker=this.events.length;const result=await this.call('Page.navigate',{url});assert.ok(!result.errorText,result.errorText);
    for(let i=0;i<200;i++){if(this.events.slice(marker).some(e=>e.method==='Page.loadEventFired'))break;await sleep(20);}
    await this.val('document.fonts.ready.then(()=>true)');await sleep(60);
  }
  async size(width,height){
    await this.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<1000||height<500});
    await this.call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await sleep(65);
  }
  async point(selector){return this.val(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];},selector);}
  async click(selector,button='left'){
    const [x,y]=await this.point(selector);
    await this.call('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button,clickCount:1});
    await this.call('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button,clickCount:1});await sleep(12);
  }
  async tap(selector){const [x,y]=await this.point(selector);await this.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await this.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(25);}
  async key(key,code,modifiers=0){await this.call('Input.dispatchKeyEvent',{type:'keyDown',key,code,modifiers});await this.call('Input.dispatchKeyEvent',{type:'keyUp',key,code,modifiers});}
  errors(){return this.events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Network.loadingFailed'&&!e.params.canceled).map(e=>e.params.exceptionDetails?.exception?.description||e.params.errorText);}
}
async function main(){
  fs.mkdirSync(output,{recursive:true});
  const profile=fs.mkdtempSync(path.join(__dirname,'.browser-profile-'));
  const child=spawn(chromePath,['--headless=new','--disable-gpu','--disable-background-networking','--disable-breakpad','--disable-extensions','--disable-sync','--no-first-run','--no-default-browser-check','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
  const c=new CDP(child);let server;
  const result={browser:path.basename(chromePath),checks:[],viewports:[],screenshots:[],errors:[]};
  try{
    const target=await c.call('Target.createTarget',{url:'about:blank'});c.session=(await c.call('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId;
    for(const name of ['Page','Runtime','Network'])await c.call(name+'.enable');
    const url=pathToFileURL(path.join(__dirname,'index.html')).href;
    const save=()=>c.val("JSON.parse(localStorage.getItem('boopland-pipe-workshop-v1'))");
    await c.size(1280,720);await c.nav(url+'?lang=zh-CN');
    assert.equal(await c.val('document.querySelectorAll(".tile").length'),9);assert.equal((await save()).state.status,'playing');
    const before=(await save()).state;
    await c.click('.tile[data-index="0"]');assert.equal((await save()).state.moves,1);
    await c.click('#undo');assert.deepEqual((await save()).state.cells,before.cells);
    await c.click('.tile[data-index="0"]','right');assert.equal((await save()).state.locks[0],true);
    await c.click('.tile[data-index="0"]');assert.deepEqual((await save()).state.cells,before.cells);
    await c.key('f','KeyF');assert.equal((await save()).state.locks[0],false);
    await c.key('ArrowRight','ArrowRight');assert.equal(await c.val('document.activeElement.dataset.index'),'1');
    await c.key('Enter','Enter');assert.equal((await save()).state.moves,1);
    await c.key('q','KeyQ');assert.deepEqual((await save()).state.cells,before.cells);
    await c.click('#check');assert.ok(await c.val('document.querySelectorAll(".leak").length')>0);
    result.checks.push('mouse turn, right-click lock, locked turn, keyboard selection/turn/reverse, undo and failed check');
    await c.size(390,844);await c.tap('#lock-mode');await c.tap('.tile[data-index="2"]');assert.equal((await save()).state.locks[2],true);
    await c.tap('#lock-mode');await c.tap('#hint');assert.equal((await save()).state.hints,1);
    const resumed=(await save()).state;await c.nav(url+'?lang=zh-CN');const after=(await save()).state;
    for(const property of ['cells','locks','moves','hints','checks','history'])assert.deepEqual(after[property],resumed[property]);
    await c.tap('#undo');assert.equal((await save()).state.hints,0);
    result.checks.push('touch lock mode and hint, file:// reload restores state and undo history');
    await c.tap('#restart');await c.tap('#confirm-restart');assert.deepEqual((await save()).state.cells,E.create(0).cells);assert.equal((await save()).state.moves,0);
    // Solve by real pointer input, using only the engine's reference orientation to choose clicks.
    for(let i=0;i<9;i++){
      for(let n=0;n<3;n++){
        const s=(await save()).state;if(s.status==='solved'||s.cells[i]===E.puzzle(0).solution[i])break;
        await c.tap('.tile[data-index="'+i+'"]');
      }
    }
    assert.equal((await save()).state.status,'solved');assert.equal(await c.val('document.querySelector("#win-dialog").open'),true);
    assert.ok((await save()).completed['0']);await c.tap('#next-level');assert.equal((await save()).state.level,1);
    result.checks.push('restart, complete by touch rotations, win dialog and next-level progression');
    await c.tap('#levels');await c.tap('[data-level="29"]');assert.equal(await c.val('document.querySelectorAll(".tile").length'),49);
    const viewports=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
    function layout(){
      const bad=[];
      for(const e of document.querySelectorAll('.topbar a,.topbar button,.actions button,.secondary-actions button,.tile,#status')){
        const r=e.getBoundingClientRect();if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.width<=0||r.height<=0)bad.push(e.id||e.className);
        if(e.tagName==='BUTTON'||e.tagName==='A'){const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(!e.contains(hit))bad.push('covered:'+(e.id||e.className));}
      }
      const r=document.querySelector('#board').getBoundingClientRect();
      return {viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],bad,board:[r.width,r.height],tile:document.querySelector('.tile').getBoundingClientRect().width};
    }
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
      await c.val(l=>BooplandI18n.setLanguage(l,false),lang);
      assert.equal(await c.val('document.documentElement.lang'),lang);
      assert.ok((await c.val('document.querySelector("#back").href')).includes('lang='+lang));
      assert.ok(!(await c.val('document.title')).includes('pipeWorkshop.'));
      for(const [w,h] of viewports){
        await c.size(w,h);const measurement=await c.val(layout);
        assert.deepEqual(measurement.scroll,[w,h],lang+' '+w+'×'+h+' document overflow');
        assert.deepEqual(measurement.bad,[],lang+' '+w+'×'+h+' clipped/covered controls');
        assert.ok(Math.abs(measurement.board[0]-measurement.board[1])<1);result.viewports.push({lang,...measurement});
        if(lang==='zh-CN'&&[320,568,1280].includes(w)){
          const name='zh-CN-'+w+'x'+h+'.png';const screenshot=await c.call('Page.captureScreenshot',{format:'png'});
          fs.writeFileSync(path.join(output,name),Buffer.from(screenshot.data,'base64'));result.screenshots.push(name);
        }
      }
      await c.size(320,568);await c.tap('#help');assert.equal(await c.val('document.querySelector("#help-dialog").open'),true);
      const help=await c.val(()=>{const d=document.querySelector('#help-dialog');return {text:d.innerText,rect:[d.getBoundingClientRect().top,d.getBoundingClientRect().bottom],scroll:d.scrollHeight>d.clientHeight};});
      assert.ok(!help.text.includes('pipeWorkshop.'));assert.ok(help.rect[0]>=0&&help.rect[1]<=568);
      await c.tap('#help-dialog .close');
      for(const [w,h] of [[320,568],[568,320]]){
        await c.size(w,h);
        for(const action of ['#check','#lock-mode']){
          await c.tap(action);const m=await c.val(layout);assert.deepEqual(m.scroll,[w,h],lang+' dynamic status overflow');assert.deepEqual(m.bad,[]);
        }
        await c.tap('#lock-mode');await c.tap('#hint');
        const m=await c.val(layout);assert.deepEqual(m.scroll,[w,h]);assert.deepEqual(m.bad,[]);
        await c.tap('#undo');
        for(const [open,dialog] of [['#restart','#restart-dialog'],['#levels','#levels-dialog']]){
          await c.tap(open);
          const visible=await c.val(s=>{const d=document.querySelector(s),r=d.getBoundingClientRect(),b=d.querySelector('.close').getBoundingClientRect();return {open:d.open,inside:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,close:b.bottom<=innerHeight};},dialog);
          assert.deepEqual(visible,{open:true,inside:true,close:true});await c.tap(dialog+' .close');
        }
      }
    }
    result.checks.push('72 viewport/language combinations at 7×7 with all main controls visible and no page overflow; localized help and language-preserving lobby link');
    result.checks.push('eight languages: long check/lock/hint feedback and restart/level dialogs at 320×568 and 568×320');
    // Language changes must not alter the running puzzle.
    assert.equal((await save()).state.level,29);assert.ok((await save()).completed['0']);
    const corrupt=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:"localStorage.setItem('boopland-pipe-workshop-v1','{\"broken\":true}');"});
    await c.nav(url+'?lang=fr');
    await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:corrupt.identifier});
    assert.equal((await save()).state.level,0);assert.equal(await c.val('document.querySelectorAll(".tile").length'),9);
    const injected=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:"Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('Storage disabled','SecurityError')}});"});
    await c.nav(url+'?lang=de');await c.tap('.tile[data-index="0"]');assert.equal(await c.val('document.querySelector("#moves-value").textContent'),'1');
    await c.tap('#hint');assert.ok(await c.val('document.querySelectorAll(".locked").length')>0);
    assert.ok((await c.val('document.querySelector("#back").href')).includes('lang=de'));
    await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:injected.identifier});
    result.checks.push('corrupt save recovery and blocked localStorage remain playable with language propagation');
    const repo=path.resolve(__dirname,'../..');
    server=http.createServer((req,res)=>{
      const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(repo,'.'+pathname);
      if(!file.startsWith(repo+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
      res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'})[path.extname(file)]||'application/octet-stream');
      fs.createReadStream(file).pipe(res);
    });
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    await c.nav('http://127.0.0.1:'+server.address().port+'/games/pipe-workshop/index.html?lang=ja');
    assert.equal(await c.val('document.querySelectorAll(".tile").length'),9);await c.tap('.tile[data-index="0"]');assert.equal((await save()).state.moves,1);
    result.checks.push('ordinary static HTTP access and interaction');
    result.errors=c.errors();assert.deepEqual(result.errors,[]);
    fs.writeFileSync(path.join(output,'browser-results.json'),JSON.stringify(result,null,2));
    console.log(JSON.stringify({checks:result.checks,viewportChecks:result.viewports.length,errors:result.errors,screenshots:result.screenshots},null,2));
  }finally{
    try{await c.call('Browser.close');}catch{}
    for(let i=0;i<30&&child.exitCode===null;i++)await sleep(50);
    if(child.exitCode===null)child.kill(); // Only the process spawned above.
    if(server){server.closeAllConnections();await new Promise(r=>server.close(r));}
    await sleep(100);
    const resolved=path.resolve(profile),owner=path.resolve(__dirname)+path.sep;
    if(resolved.startsWith(owner)&&path.basename(resolved).startsWith('.browser-profile-')){
      try{fs.rmSync(resolved,{recursive:true,force:true,maxRetries:3,retryDelay:100});}catch{}
    }
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
