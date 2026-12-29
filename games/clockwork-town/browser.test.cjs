'use strict';
// Optional browser QA. Node >=22 + an installed Chrome/Edge; no npm dependency.
// Only launches and closes its own hidden browser and writes inside this folder.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url'),http=require('node:http');
const E=require('./engine.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const output=path.join(__dirname,'verification');
const R=require('./repairs.js');
const chromePath=process.env.CLOCKWORK_BROWSER||[
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
].find(p=>fs.existsSync(p));
if(!chromePath)throw new Error('Set CLOCKWORK_BROWSER to a Chromium browser executable.');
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
  async point(selector){return this.val(s=>{const e=document.querySelector(s);if(!e)throw new Error('Missing element: '+s);e.scrollIntoView({block:'nearest',inline:'nearest'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];},selector);}
  async click(selector,button='left'){
    const [x,y]=await this.point(selector);
    await this.call('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button,clickCount:1});
    await this.call('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button,clickCount:1});await sleep(12);
  }
  async tap(selector){const [x,y]=await this.point(selector);await this.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await this.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(25);}
  async key(key,code,modifiers=0){const virtual={Enter:13,Escape:27,Tab:9}[key]||0;await this.call('Input.dispatchKeyEvent',{type:'keyDown',key,code,modifiers,windowsVirtualKeyCode:virtual,nativeVirtualKeyCode:virtual,...(key==='Enter'?{text:'\r',unmodifiedText:'\r'}:{})});await this.call('Input.dispatchKeyEvent',{type:'keyUp',key,code,modifiers,windowsVirtualKeyCode:virtual,nativeVirtualKeyCode:virtual});await sleep(30);}
  errors(){return this.events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Network.loadingFailed'&&!e.params.canceled).map(e=>e.params.exceptionDetails?.exception?.description||e.params.errorText);}
}
async function main(){
  fs.mkdirSync(output,{recursive:true});
  const profile=fs.mkdtempSync(path.join(__dirname,'.browser-profile-'));
  const child=spawn(chromePath,['--headless=new','--disable-gpu','--disable-background-networking','--disable-breakpad','--disable-extensions','--disable-sync','--no-first-run','--no-default-browser-check','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
  const c=new CDP(child),result={checks:[],layouts:[],errors:[]};let server;
  const storage='boopland-clockwork-town-v1',repairKey='boopland-clockwork-town-repairs-v1';
  const url=pathToFileURL(path.join(__dirname,'index.html')).href;
  try{
    const target=await c.call('Target.createTarget',{url:'about:blank'});c.session=(await c.call('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId;
    for(const name of ['Page','Runtime','Network'])await c.call(name+'.enable');
    result.browser=await c.call('Browser.getVersion');
    const save=()=>c.val(k=>localStorage.getItem(k),storage),state=async()=>E.restore(await save());
    const book=async()=>R.restore(await c.val(k=>localStorage.getItem(k),repairKey));
    const shot=async name=>{const data=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(data.data,'base64'));};
    const close=async()=>{if(await c.val('document.querySelector("#dialog").open'))await c.click('#close-dialog');};
    const obj=id=>c.tap(`[data-object="${id}"]`),item=id=>c.tap(`[data-item="${id}"]`),action=id=>c.tap(`[data-dialog-action="${id}"]`),puzzle=(type,i)=>c.tap(`[data-puzzle="${type}"][data-index="${i}"]`);
    const repair=action=>c.tap(`#repairs-dialog [data-repair-action="${action}"]`);
    async function layout(label){
      const data=await c.val(()=>{
        const d=document.querySelector('dialog[open]'),r=d?.getBoundingClientRect(),w=innerWidth,h=innerHeight;
        const outside=[...(d||document).querySelectorAll(d?'button,a':'header button,header a,.scene-nav button,.inventory button')].filter(e=>{const q=e.getBoundingClientRect(),css=getComputedStyle(e);return q.width&&q.height&&css.visibility!=='hidden'&&(q.left<-.5||q.right>w+.5||q.top<-.5||q.bottom>h+.5);}).map(e=>e.id||e.dataset.repairAction||e.dataset.dialogAction||e.textContent.trim());
        return {w,h,dialogHeight:d?.clientHeight,contentHeight:d?.scrollHeight,lang:document.documentElement.lang,mode:d?.dataset.view||d?.dataset.mode||'scene',pageOverflow:document.documentElement.scrollWidth>w+1||document.documentElement.scrollHeight>h+1,dialogOverflow:!!d&&d.scrollHeight>d.clientHeight+2,outside};
      });result.layouts.push({label,...data});assert.equal(data.pageOverflow,false,JSON.stringify({label,...data}));assert.equal(data.dialogOverflow,false,JSON.stringify({label,...data}));assert.deepEqual(data.outside,[],JSON.stringify({label,...data}));
    }
    await c.size(1280,720);await c.nav(url+'?lang=zh-CN');await shot('adventure-desktop');
    if(process.argv.includes('--smoke')){console.log('smoke screenshot saved');return;}
    let pipeSave,signalSave,finishedSave,completedBook;
    if(!process.argv.includes('--layouts')){
    await c.tap('#repairs');assert.equal(await c.val('document.querySelectorAll("#repairs-dialog [data-level]:disabled").length'),6);await repair('close');
    await obj('magnet');await obj('cord');await item('magnet');await item('cord');await obj('drain');await action('fitGear');
    await puzzle('dial',0);await action('undo-lock');assert.deepEqual((await state()).dials,[0,0,0]);
    for(const [i,n] of [2,4,1].entries())for(let k=0;k<n;k++)await puzzle('dial',i);
    await close();await c.tap('#next-room');await c.tap('#posture');await obj('oil');await item('oil');await obj('generator');await obj('pipes');
    await puzzle('pipe',0);await action('undo-pipes');const before=await save();await c.nav(url+'?lang=zh-CN');assert.equal(await save(),before);await obj('pipes');
    pipeSave=await save();await shot('main-pipe-feedback');
    for(const [i,mask] of [10,12,null,6,9,null,3,10,10].entries())if(mask!==null)for(let n=0;n<4;n++){const s=await state();if(s.flags.power||s.pipes[i]===mask)break;await puzzle('pipe',i);}
    assert.ok((await state()).flags.power);await close();await obj('drawer');await c.tap('#next-room');await item('lens');await obj('beacon');
    await puzzle('mirror',0);await action('undo-mirrors');for(let i=0;i<3;i++)await puzzle('mirror',i);await action('go-greenhouse');
    await obj('arm');await obj('grip');await obj('pump');await action('makeCrank');await action('fit-crank');
    await puzzle('transfer',2);await action('undo-water');for(let n=0;n<3;n++)await puzzle('transfer',2);await puzzle('transfer',0);await action('collectKey');await action('go-bridge');
    await obj('cabinet');await action('fit-bridgeKey');await puzzle('weight',0);await puzzle('weight',3);await action('undo-balance');
    for(const i of [0,3,1,3,2,3])await puzzle('weight',i);await action('lowerBridge');await action('collectSpring');await action('go-station');
    await obj('clockDrive');await action('fit-mainspring');for(let n=0;n<5;n++)await puzzle('stamp',1);assert.deepEqual((await state()).signals,[]);
    await puzzle('stamp',0);await puzzle('stamp',1);await action('undo-signal');assert.deepEqual((await state()).signals,[0]);
    await action('showTimetable');await action('showSignal');signalSave=await save();
    await c.size(568,320);await layout('main-signal-landscape');await shot('main-signal-landscape');
    for(const i of [2,1,0,3])await puzzle('stamp',i);await action('depart');assert.ok((await state()).flags.finished);await layout('main-finished');await close();
    finishedSave=await save();result.checks.push('six chapters completed using browser mouse/touch input; wrong signals, all six undo controls, and file reload checked');
    await c.size(390,844);await c.tap('#repairs');
    for(const l of R.levels){
      await c.tap(`[data-repair-tab="${l.type}"]`);await c.tap(`[data-level="${l.id}"]`);
      if(l.id===0){
        await c.tap('#repairs-dialog [data-move="0"]');await repair('undo');assert.deepEqual((await book()).current.board,l.start);
        await repair('hint');assert.equal((await book()).current.assisted,true);await repair('retry');await repair('cancel');assert.equal((await book()).current.assisted,true);
        await repair('retry');await repair('restart');assert.equal((await book()).current.assisted,false);
      }
      const route=R.route(l,(await book()).current.board);
      for(const [n,move] of route.entries()){
        for(const i of move)await c.tap(`#repairs-dialog [data-move="${i}"]`);
        if(n===0&&[0,8,17].includes(l.id)){
          const draft=R.snapshot((await book()).current);await repair('list');await c.tap(`[data-level="${l.id===17?16:l.id+1}"]`);await repair('list');await c.tap(`[data-level="${l.id}"]`);assert.deepEqual(R.snapshot((await book()).current),draft);
          await c.nav(url+'?lang=zh-CN');await c.tap('#repairs');await c.tap(`[data-repair-tab="${l.type}"]`);await c.tap(`[data-level="${l.id}"]`);assert.deepEqual(R.snapshot((await book()).current),draft);
        }
      }
      const best=R.restoreRun((await book()).records[l.id]);assert.equal(R.stars(best),3);await layout('commission-solved-'+l.id);await repair('list');
    }
    assert.equal(await save(),finishedSave);result.checks.push('all 18 commissions solved by real touch events, 54 stars; three puzzle families retained drafts on switching and reload; adventure save unchanged');
    await shot('commissions-phone');
    completedBook=await c.val(k=>localStorage.getItem(k),repairKey);
    fs.writeFileSync(path.join(output,'checkpoints.json'),JSON.stringify({pipeSave,signalSave,finishedSave,completedBook}));
    }else{
      ({pipeSave,signalSave,finishedSave,completedBook}=JSON.parse(fs.readFileSync(path.join(output,'checkpoints.json'),'utf8')));
      await c.val((k,v)=>localStorage.setItem(k,v),storage,finishedSave);await c.val((k,v)=>localStorage.setItem(k,v),repairKey,completedBook);await c.nav(url+'?lang=zh-CN');await c.tap('#repairs');
    }
    if(!process.argv.includes('--keyboard')){
    for(const [w,h] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]){
      await c.size(w,h);await layout('commission-list');
      for(const id of [5,11,17]){
        await c.tap(`[data-repair-tab="${R.levels[id].type}"]`);await c.tap(`[data-level="${id}"]`);await repair('retry');await repair('restart');await layout('commission-play-'+id);
        if(w===568){await shot('commission-'+R.levels[id].type+'-landscape');}
        if(w===390&&id===11)await shot('commission-water-phone');
        if(w===1280&&id===17)await shot('commission-balance-desktop');
        await repair('list');
      }
    }
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'])for(const [w,h] of [[320,568],[568,320]]){
      await c.size(w,h);await c.nav(url+'?lang='+lang);await layout('localized-scene');await c.tap('#repairs');await layout('localized-list');
      for(const id of [5,11,17]){await c.tap(`[data-repair-tab="${R.levels[id].type}"]`);await c.tap(`[data-level="${id}"]`);await layout('localized-puzzle-'+id);await repair('hint');await layout('localized-hint-'+id);await repair('list');}
      await repair('close');
    }
    result.checks.push('nine viewports; all fourteen languages at 320x568 and 568x320, including list, three puzzle families and hints');
    await c.size(568,320);
    for(const [name,data,object] of [['pipes',pipeSave,'pipes'],['signal',signalSave,'signal']]){
      for(const lang of ['zh-CN','de']){await c.val((k,v)=>localStorage.setItem(k,v),storage,data);await c.nav(url+'?lang='+lang);await obj(object);await layout('main-'+name+'-'+lang);await close();}
    }
    }
    await c.val((k,v)=>localStorage.setItem(k,v),storage,finishedSave);await c.val((k,v)=>localStorage.setItem(k,v),repairKey,completedBook);await c.nav(url+'?lang=zh-CN');
    await c.size(768,1024);await c.tap('#repairs');await c.tap('[data-repair-tab="water"]');await c.val(()=>document.querySelector('[data-level="6"]').focus());await c.key('Enter','Enter');assert.equal(await c.val('document.querySelector("#repairs-dialog").dataset.view'),'play');await c.key('Escape','Escape');assert.equal(await c.val('document.activeElement.id'),'repairs');
    await c.tap('#restart');await action('close');assert.ok((await state()).flags.finished);await c.tap('#restart');await action('reset');assert.equal(E.progress(await state()),0);await c.tap('#repairs');assert.equal(Object.keys((await book()).records).length,18);await repair('close');
    result.checks.push('keyboard Enter/Escape focus return, adventure restart confirmation, and commission best records survive story restart');
    // HTTP subdirectory route and lobby round trip, separate from file:// saves.
    const root=path.resolve(__dirname,'../..');
    server=http.createServer((req,res)=>{
      const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),rel=pathname.replace(/^\/preview\//,'');const file=path.resolve(root,rel);
      if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);res.end();return;}
      res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
    });await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const httpUrl=`http://127.0.0.1:${server.address().port}/preview/`;
    await c.nav(httpUrl+'games/clockwork-town/index.html?lang=de');await c.click('.back');assert.ok((await c.val('location.href')).includes('games.html?lang=de'));
    await c.size(1280,720);
    const expected=await c.val(()=>window.GAME_LIST.map((g,i)=>({...g,i})).sort((a,b)=>(Number.isFinite(b.compositeScore)?b.compositeScore:-Infinity)-(Number.isFinite(a.compositeScore)?a.compositeScore:-Infinity)||a.i-b.i).map(g=>g.path));
    const townRank=expected.indexOf('./games/clockwork-town/index.html')+1,pages=Math.ceil(expected.length/12);
    // Page zero is a curated view, not part of the ranked catalogue.
    const pageIndex=()=>c.val(()=>Number(document.querySelector('.pagination-top .page-select').value));
    if(await pageIndex()===0)await c.click('.pagination-top .page-next');
    const listed=[];
    for(let page=1;page<=pages;page++){
      assert.equal(await pageIndex(),page);
      listed.push(...await c.val(()=>[...document.querySelectorAll('.game-card')].map(a=>new URL(a.href).pathname.replace('/preview/','./'))));
      if(page===Math.ceil(townRank/12)){assert.equal(listed.indexOf('./games/clockwork-town/index.html')+1,townRank);await c.val(()=>document.querySelector('a[href*="clockwork-town/index.html"]').scrollIntoView({block:'center'}));await shot('lobby-rank-'+townRank);}
      if(page<pages)await c.click('.pagination-top .page-next');
    }
    assert.deepEqual(listed,expected);result.checks.push(`all ${expected.length} lobby cards across ${pages} pages match stable score order; Clockwork Town is rank ${townRank} on page ${Math.ceil(townRank/12)}`);
    await c.val(()=>{const e=document.querySelector('input[type=search]');e.value='Clockwork';e.dispatchEvent(new Event('input',{bubbles:true}));});
    // Search by the localized title read directly from the registered game.
    await c.val(()=>{const g=window.GAME_LIST.find(g=>g.path.includes('clockwork-town'));const e=document.querySelector('input[type=search]');e.value=g.locales.de.title;e.dispatchEvent(new Event('input',{bubbles:true}));});
    await c.click('a[href*="clockwork-town/index.html"]');assert.ok((await c.val('location.href')).includes('clockwork-town/index.html?lang=de'));
    result.checks.push('HTTP subdirectory entry, localized lobby search and return link');
    // Storage failures remain playable and announce the limitation.
    const injected=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:'Storage.prototype.setItem=function(){throw new DOMException("blocked","SecurityError")};'});
    await c.nav(httpUrl+'games/clockwork-town/index.html?lang=zh-CN');await obj('cord');assert.match(await c.val('document.querySelector("#save-status").textContent'),/无法/);await c.tap('#repairs');await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:injected.identifier});
    const denied=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:'const originalGet=Storage.prototype.getItem;Storage.prototype.getItem=function(key){return key==='+JSON.stringify(storage)+'?'+JSON.stringify(finishedSave)+':originalGet.call(this,key)};Storage.prototype.setItem=function(){throw new DOMException("blocked","SecurityError")};'});
    await c.nav(httpUrl+'games/clockwork-town/index.html?lang=zh-CN');await c.tap('#repairs');await c.tap('[data-level="0"]');await c.tap('#repairs-dialog [data-move="0"]');assert.match(await c.val('document.querySelector("#repairs-dialog .dialog-footer span").textContent'),/无法/);await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:denied.identifier});
    result.checks.push('storage denial keeps adventure and commissions playable and reports unsaved progress');
    result.errors=c.errors();assert.deepEqual(result.errors,[]);console.log(JSON.stringify({checks:result.checks,layouts:result.layouts.length,errors:result.errors},null,2));
  }catch(error){result.failure=error.stack;try{const data=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(output,'failure.png'),Buffer.from(data.data,'base64'));}catch{}throw error;}
  finally{
    fs.writeFileSync(path.join(output,'browser-results.json'),JSON.stringify(result,null,2));
    if(server){server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
    try{await c.call('Browser.close');}catch{}if(child.exitCode===null)await Promise.race([new Promise(resolve=>child.once('exit',resolve)),sleep(3000)]);if(child.exitCode===null)child.kill();
    // Remove only the disposable profile created by this test inside its own directory.
    if(path.dirname(path.resolve(profile))===path.resolve(__dirname)&&path.basename(profile).startsWith('.browser-profile-'))fs.rmSync(profile,{recursive:true,force:true,maxRetries:8,retryDelay:200});
  }
}
if(require.main===module)main().catch(error=>{console.error(error);process.exitCode=1;});
module.exports={CDP,chromePath,sleep};
