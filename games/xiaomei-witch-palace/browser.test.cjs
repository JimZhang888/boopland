'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url'),E=require('./engine.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),out=path.join(__dirname,'verification'),key='boopland-xiaomei-witch-palace-v1';
const chrome=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
if(!chrome)throw new Error('A local Chromium browser is required.');
class CDP{
  constructor(child){this.child=child;this.id=0;this.pending=new Map();this.events=[];let buffer='';child.stdio[4].on('data',chunk=>{buffer+=chunk;let n;while((n=buffer.indexOf('\0'))>=0){const line=buffer.slice(0,n);buffer=buffer.slice(n+1);if(!line)continue;const msg=JSON.parse(line);if(msg.id){const p=this.pending.get(msg.id);if(p){clearTimeout(p.timer);this.pending.delete(msg.id);msg.error?p.reject(new Error(msg.error.message)):p.resolve(msg.result);}}else this.events.push(msg);}});}
  call(method,params={}){const id=++this.id,msg={id,method,params};if(this.session&&!/^(Target|Browser)\./.test(method))msg.sessionId=this.session;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Timeout '+method)),20000);this.pending.set(id,{resolve,reject,timer});this.child.stdio[3].write(JSON.stringify(msg)+'\0');});}
  async val(fn,...args){const expression=typeof fn==='string'?fn:'('+fn.toString()+')('+args.map(JSON.stringify).join(',')+')';const r=await this.call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
  async nav(url){const m=this.events.length;await this.call('Page.navigate',{url});for(let i=0;i<200;i++){if(this.events.slice(m).some(e=>e.method==='Page.loadEventFired'))break;await sleep(20);}await this.val('document.fonts.ready.then(()=>true)');await sleep(90);}
  async size(width,height){await this.call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});await this.call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await sleep(30);}
  async tap(sel){const point=await this.val(s=>{const e=document.querySelector(s);if(!e)throw new Error('Missing '+s);e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];},sel);await this.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:point[0],y:point[1]}]});await this.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(8);}
  async shot(name,clip){const r=await this.call('Page.captureScreenshot',{format:'png',...(clip?{clip}:{} )});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'));}
}
async function main(){
  fs.mkdirSync(out,{recursive:true});const profile=fs.mkdtempSync(path.join(__dirname,'.qa-profile-'));
  const child=spawn(chrome,['--headless=new','--disable-gpu','--disable-background-networking','--disable-extensions','--disable-sync','--no-first-run','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
  const c=new CDP(child),report={checks:[],layouts:[],errors:[]},url=pathToFileURL(path.join(__dirname,'index.html')).href;let server;
  const state=async()=>E.restore(await c.val(k=>localStorage.getItem(k),key));
  async function layout(label){const data=await c.val(()=>{const w=innerWidth,h=innerHeight,d=document.querySelector('dialog[open]'),r=d?.getBoundingClientRect();const primary=[...(d?d.querySelectorAll('.modal-head button,.puzzle-tools button'):document.querySelectorAll('header button,header a,.actionbar button,#primary'))];return {width:w,height:h,lang:document.documentElement.lang,view:d?.dataset.view||'scene',pageOverflow:document.documentElement.scrollWidth>w+1||document.documentElement.scrollHeight>h+1,dialogOutside:!!r&&(r.left<0||r.right>w+1||r.top<0||r.bottom>h+1),outside:primary.filter(e=>{const q=e.getBoundingClientRect();return q.width&&q.height&&(q.left<-.5||q.right>w+.5||q.top<-.5||q.bottom>h+.5);}).map(e=>e.id||e.textContent)};});report.layouts.push({label,...data});assert.equal(data.pageOverflow,false,JSON.stringify({label,...data}));assert.equal(data.dialogOutside,false,JSON.stringify({label,...data}));assert.deepEqual(data.outside,[],JSON.stringify({label,...data}));}
  async function act(a){if(Array.isArray(a)){await c.tap('[data-move="'+a[0]+'"]');await c.tap('[data-move="'+a[1]+'"]');}else await c.tap('[data-move="'+a+'"]');}
  try{
    const target=await c.call('Target.createTarget',{url:'about:blank'});c.session=(await c.call('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId;
    for(const p of ['Page','Runtime','Network'])await c.call(p+'.enable');await c.call('Page.bringToFront');await c.call('Emulation.setFocusEmulationEnabled',{enabled:true});await c.size(1280,720);await c.nav(url+'?lang=zh-CN');await c.tap('[data-action="start"]');
    await layout('desktop initial');await c.shot('desktop');
    // Verify actual animation and facing before turning on reduced motion for long playthrough.
    const startX=await c.val('document.querySelector("#hero").getBoundingClientRect().x');
    await c.call('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});await sleep(90);
    let middleX=await c.val('document.querySelector("#hero").getBoundingClientRect().x');for(let wait=0;wait<10&&middleX<=startX;wait++){await sleep(70);middleX=await c.val('document.querySelector("#hero").getBoundingClientRect().x');}if(middleX<=startX)console.log(await c.val('({left:document.querySelector("#hero").style.left,hidden:document.hidden,dialog:document.querySelector("#dialog").open,active:document.activeElement.outerHTML})'),c.events.filter(e=>e.method==='Runtime.exceptionThrown'));assert.ok(middleX>startX,'animated movement '+startX+' -> '+middleX);await sleep(300);
    await c.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    report.checks.push('Right-arrow movement animates before reduced-motion mode is enabled.');
    const sizes=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
    for(const [w,h]of sizes){await c.size(w,h);await layout('scene');if(w===320||w===568)await c.shot('scene-'+w+'x'+h);}
    if(process.argv.includes('--smoke'))return;
    await c.size(390,844);
    if(!process.argv.includes('--layouts')){
    for(const l of E.levels){
      assert.equal((await state()).room,l.id);await c.tap('.actionbar [data-object="relic"]');
      if(l.pieces===2){await c.tap('.actionbar [data-object="relic"]');await c.tap('[data-action="combine"]');}
      await c.tap('.actionbar [data-object="note"]');await layout('clue '+l.id);await c.tap('#close');
      await c.tap('.actionbar [data-object="shrine"]');
      for(let phase=0;phase<l.puzzles.length;phase++){
        const p=l.puzzles[phase];await layout('puzzle '+l.id+' phase '+phase);
        if(l.id===0&&phase===0){
          await act(E.solve(p)[0]);const before=await c.val(k=>localStorage.getItem(k),key);await c.nav(url+'?lang=zh-CN');assert.equal(await c.val(k=>localStorage.getItem(k),key),before);await c.tap('.actionbar [data-object="shrine"]');await c.tap('[data-action="undo"]');assert.equal((await state()).rooms[0].phases[0].history.length,0);
          await c.tap('[data-action="hint"]');await c.tap('[data-action="hint"]');assert.ok(await c.val('document.querySelector(".puzzle-status").textContent.length>3'));
          await c.tap('[data-action="resetPuzzle"]');await c.tap('[data-action="confirmReset"]');
          assert.equal((await state()).rooms[0].phases[0].hinted,false);report.checks.push('Partial puzzle survives reload; undo, two-stage hint and confirmed reset work.');
        }
        for(const a of E.solve(p))await act(a);
      }
      assert.ok(E.complete(l,(await state()).rooms[l.id]),'completed '+l.id);
      if(l.id%6===5){console.log('Completed story room '+(l.id+1));await c.shot('act-'+(l.act+1)+'-memory');}
      await c.tap('[data-action="advance"]');
    }
    await c.tap('[data-action="endingHome"]');assert.equal((await state()).ending,'home');await c.shot('ending');await c.tap('[data-action="endingGarden"]');assert.equal((await state()).ending,'garden');
    report.checks.push('All 24 rooms / 29 story mechanisms solved via touch; both endings selected.');
    await c.tap('[data-action="trials"]');
    for(const l of E.trials){
      await c.tap('[data-trial="'+l.id+'"]');for(const a of E.solve(l.puzzle))await act(a);assert.equal((await state()).trials[l.id].best,3,'trial '+l.id);await c.tap('[data-action="trials"]');
    }
    assert.equal((await state()).trials.reduce((n,r)=>n+r.best,0),54);console.log('Completed all 18 trials / 54 stars');report.checks.push('All 18 trials completed with minimum moves and 54 stars through touch controls.');
    await c.tap('#close');fs.writeFileSync(path.join(out,'completed-save.json'),await c.val(k=>localStorage.getItem(k),key));
    }else{
      const fixture=E.fresh();fixture.started=true;fixture.room=23;fixture.ending='garden';
      E.levels.forEach(l=>fixture.rooms[l.id]={pieces:(1<<l.pieces)-1,combined:true,installed:true,clue:true,phases:l.puzzles.map(p=>({history:E.solve(p),hinted:false}))});
      E.trials.forEach(l=>fixture.trials[l.id]={attempt:{history:E.solve(l.puzzle),hinted:false},best:3});const inject=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:'localStorage.setItem('+JSON.stringify(key)+','+JSON.stringify(JSON.stringify(fixture))+');'});await c.nav(url+'?lang=zh-CN');await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:inject.identifier});report.checks.push('Layout-only run uses a solved-state fixture; it does not count as a playthrough.');
    }
    const completeSave=await c.val(k=>localStorage.getItem(k),key);await c.nav(url+'?lang=zh-CN');assert.equal((await state()).ending,'garden');assert.equal((await state()).trials.reduce((n,r)=>n+r.best,0),54);
    for(const [w,h]of sizes){
      await c.size(w,h);await layout('completed scene');await c.tap('#map');await layout('map');await c.tap('#close');
      await c.tap('#trials');await layout('trials');for(let i=0;i<6;i++){await c.tap('[data-trial="'+i+'"]');await c.tap(await c.val('document.querySelector("[data-action=retryTrial]")?"[data-action=retryTrial]":"[data-action=resetPuzzle]"'));await c.tap('[data-action="confirmReset"]');await layout('trial type '+i);if(w===320||w===568)await c.shot('puzzle-'+i+'-'+w+'x'+h);await c.tap('[data-action="trials"]');}await c.tap('#close');
    }
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR'])for(const [w,h]of [[320,568],[568,320]]){
      await c.size(w,h);await c.val(l=>BooplandI18n.setLanguage(l),lang);await layout('localized scene');await c.tap('#trials');for(let i=0;i<6;i++){await c.tap('[data-trial="'+i+'"]');await layout('localized puzzle '+i);assert.ok(!await c.val('document.querySelector("#dialog-content").textContent.includes("palace.")'));await c.tap('[data-action="trials"]');}await c.tap('#close');
    }
    report.checks.push('Nine viewport sizes and all eight languages on 320×568 and 568×320; all six puzzle families checked.');
    await c.val('BooplandI18n.setLanguage("zh-CN")');await c.size(390,844);await c.tap('#trials');await c.tap('[data-trial="0"]');await act(E.solve(E.trials[0].puzzle)[0]);
    const partial=JSON.stringify((await state()).trials[0].attempt);await c.tap('[data-action="trials"]');await c.tap('[data-trial="1"]');await c.tap('[data-action="trials"]');await c.tap('[data-trial="0"]');assert.equal(JSON.stringify((await state()).trials[0].attempt),partial);
    await c.tap('#close');await c.nav(url+'?lang=zh-CN');await c.tap('#trials');await c.tap('[data-trial="0"]');assert.equal(JSON.stringify((await state()).trials[0].attempt),partial);await c.tap('[data-action="undo"]');assert.equal((await state()).trials[0].attempt.history.length,0);await c.tap('#close');
    await c.tap('#journal');await c.tap('[data-action="restart"]');await c.tap('[data-action="confirmReset"]');assert.equal(E.unlocked(await state()),0);assert.equal((await state()).trials.reduce((n,r)=>n+r.best,0),54);
    report.checks.push('Unfinished trial survives switching and reload; undo restores it; restarting the story preserves all 54 trial stars.');
    // Storage-denied browser context, isolated from the completed game.
    const script=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:'Object.defineProperty(window,"localStorage",{get(){throw new DOMException("blocked","SecurityError")}})'});
    await c.size(320,568);await c.nav(url+'?lang=zh-CN');await c.tap('[data-action="start"]');await c.tap('.actionbar [data-object="relic"]');assert.ok(await c.val('document.querySelector("#save-status").textContent.includes("无法")'));assert.notEqual(await c.val('getComputedStyle(document.querySelector("#save-status")).display'),'none');await layout('storage denied mobile');await c.tap('.actionbar [data-object="shrine"]');assert.equal(await c.val('document.querySelector("#dialog").dataset.view'),'puzzle');await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});
    report.checks.push('Storage disabled: collection and puzzle play still work with visible saving warning.');
    // Serve under a subdirectory and check HTTP plus lobby round-trip.
    const root=path.resolve(__dirname,'../..');server=http.createServer((req,res)=>{let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(!pathname.startsWith('/preview/')){res.writeHead(404);return res.end();}const p=path.resolve(root,pathname.slice(9));if(!p.startsWith(root+path.sep)){res.writeHead(403);return res.end();}fs.readFile(p,(err,data)=>{if(err){res.writeHead(404);return res.end();}res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(p)]||'application/octet-stream');res.end(data);});});
    await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/preview/';await c.size(1280,720);await c.nav(base+'games/xiaomei-witch-palace/index.html?lang=zh-CN');await c.tap('[data-action="start"]');await layout('HTTP subdirectory');await c.shot('desktop-final');
    const scene=await c.val(()=>{const r=document.querySelector('#scene').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,scale:1};});await c.shot('cover',scene);fs.copyFileSync(path.join(out,'cover.png'),path.join(__dirname,'assets/cover.png'));
    await c.tap('.back');await sleep(300);assert.ok((await c.val('location.href')).includes('games.html?lang=zh-CN'));
    for(let i=0;i<60;i++){if(await c.val('!!window.GAME_LIST'))break;await sleep(100);}
    assert.ok(await c.val('window.GAME_LIST.some(x=>x.path.includes("xiaomei-witch-palace"))'));
    await c.tap('#search');await c.call('Input.insertText',{text:'小美'});await sleep(250);
    assert.equal(await c.val('document.querySelectorAll("a.game-card[href*=xiaomei-witch-palace]").length'),1);await c.shot('lobby-search');
    await c.tap('a.game-card[href*=xiaomei-witch-palace]');await sleep(300);assert.ok((await c.val('location.href')).includes('xiaomei-witch-palace/index.html?lang=zh-CN'));
    report.checks.push('HTTP subdirectory, lobby search, gallery entry and language-preserving return link verified.');
    fs.writeFileSync(path.join(out,'completed-save.json'),completeSave);
    report.errors=c.events.filter(e=>e.method==='Runtime.exceptionThrown').map(e=>e.params.exceptionDetails.exception?.description||e.params.exceptionDetails.text);assert.deepEqual(report.errors,[]);
  }finally{
    fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify(report,null,2));server?.close();try{await c.call('Browser.close');}catch{}child.kill();await sleep(120);
    const verified=path.resolve(profile);if(verified.startsWith(path.resolve(__dirname)+path.sep+'.qa-profile-'))try{fs.rmSync(verified,{recursive:true,force:true});}catch{}
  }
  console.log('Browser checks passed: '+report.layouts.length+' layouts.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
