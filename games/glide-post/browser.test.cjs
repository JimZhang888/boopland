'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{pathToFileURL}=require('node:url'),http=require('node:http');
const {CDP,sleep}=require('./qa-cdp.cjs'),E=require('./engine'),L=require('./levels');
const output=path.join(__dirname,'qa'),KEY='boopland-glide-post-v1';
const chrome=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p=>fs.existsSync(p));
async function main(){
 fs.mkdirSync(output,{recursive:true});const profile=fs.mkdtempSync(path.join(output,'profile-'));
 const child=spawn(chrome,['--headless=new','--disable-gpu','--disable-background-networking','--disable-extensions','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
 let browserLog='';child.stderr.on('data',d=>browserLog+=d);
 const activePort=path.join(profile,'DevToolsActivePort');for(let i=0;i<200&&!fs.existsSync(activePort);i++)await sleep(50);
 if(!fs.existsSync(activePort)){child.kill();throw Error('Browser did not start: '+browserLog);}
 const [port,wsPath]=fs.readFileSync(activePort,'utf8').trim().split(/\r?\n/),socket=new WebSocket('ws://127.0.0.1:'+port+wsPath);
 await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
 const c=new CDP(socket),result={checks:[],viewports:[],screenshots:[],errors:[]},started=Date.now();let server;
 try{
  const target=await c.call('Target.createTarget',{url:'about:blank'});c.session=(await c.call('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId;
  for(const name of ['Page','Runtime','Network'])await c.call(name+'.enable');result.browser=(await c.call('Browser.getVersion')).product;
  const url=pathToFileURL(path.join(__dirname,'index.html')).href;
  const save=()=>c.val(key=>JSON.parse(localStorage.getItem(key)),KEY);
  const shot=async name=>{await sleep(250);const s=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(s.data,'base64'));result.screenshots.push(name+'.png');};
  async function layout(label){const r=await c.val(()=>{const ids=['board','journey','help','undo','hint','restart','status'];return{width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,items:ids.map(id=>{const b=document.getElementById(id).getBoundingClientRect();return{id,x:b.x,y:b.y,w:b.width,h:b.height};})};});assert.ok(r.scrollWidth<=r.width+1,JSON.stringify(r));assert.ok(r.scrollHeight<=r.height+1,JSON.stringify(r));for(const b of r.items){assert.ok(b.x>=-1&&b.y>=-1&&b.x+b.w<=r.width+1&&b.y+b.h<=r.height+1,label+' '+JSON.stringify(b));}result.viewports.push({label,width:r.width,height:r.height,board:r.items[0].w});}
  async function choose(index){await c.click('#journey');await c.click('[data-level="'+index+'"]');assert.equal((await save()).state.id,'c:'+index);}
  async function finish(index,touch=false){
   const state=(await save()).state,solution=E.search(L[index],state.positions).route;
   for(const m of solution){if(touch){await c.tap('[data-select="'+m.who+'"]');await c.tap('[data-land="'+m.dir+'"]');}else{await c.key(String(m.who+1),'Digit'+(m.who+1));await c.key(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][m.dir],['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][m.dir]);}}
   await sleep(280);assert.equal(await c.val('document.querySelector("#dialog").open'),true);assert.ok(E.solved(L[index],(await save()).state.positions));
  }
  await c.size(1280,720);await c.nav(url+'?lang=zh-CN');await shot('desktop-start');await c.click('#begin');
  await c.key('ArrowRight','ArrowRight');assert.equal((await save()).state.moves,1);await c.key('z','KeyZ');assert.equal((await save()).state.moves,0);
  await c.key('ArrowLeft','ArrowLeft');assert.equal((await save()).state.moves,0);await finish(0);assert.equal((await save()).records['c:0'].stars,3);await shot('desktop-win');await c.click('#next');assert.equal((await save()).state.id,'c:1');
  result.checks.push('First-use rules, actual keyboard movement, blocked move, undo, perfect finish and next level');
  await choose(20);await c.click('#hint');await sleep(120);assert.equal((await save()).state.hints,1);assert.equal((await save()).state.moves,0);const m=E.search(L[20]).route[0];await c.click('[data-land="'+m.dir+'"]');assert.equal((await save()).state.moves,1);await c.click('#undo');assert.equal((await save()).state.hints,1);
  await c.click('[data-land="'+m.dir+'"]');const before=(await save()).state;await c.nav(url+'?lang=zh-CN');assert.deepEqual((await save()).state,before);await c.click('#undo');assert.equal((await save()).state.moves,0);
  await c.click('#restart');await c.click('#cancel');assert.equal((await save()).state.hints,1);await c.click('#restart');await c.click('#confirm');assert.equal((await save()).state.hints,0);
  result.checks.push('Hint is advisory; undo does not refund hints; file reload restores positions/history; restart confirm/cancel');
  await c.size(390,844);await choose(24);await shot('phone-game');
  // Real emulated touch swipe, then undo. Direction is read from the solver only
  // to ensure the gesture has a legal move; no state mutation or move hook used.
  await c.val(()=>{window.inputLog=[];for(const type of ['pointerdown','pointerup','click','touchstart','touchend'])document.addEventListener(type,e=>window.inputLog.push({type,target:e.target.id||e.target.outerHTML.slice(0,120),x:e.clientX,y:e.clientY,t:performance.now()}),true);});
  const first=E.search(L[24]).route[0];await c.tap('[data-select="'+first.who+'"]');const rect=await c.val(()=>{const r=document.querySelector('#board').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};});const [dx,dy]=E.DIRS[first.dir];
  await c.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[rect]});await c.call('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:rect.x+dx*55,y:rect.y+dy*55}]});await c.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(100);assert.equal((await save()).state.moves,1);await c.tap('#undo');await sleep(400);if((await save()).state.moves!==0){await shot('touch-debug');console.log(await c.val('JSON.stringify(window.inputLog)'));}assert.equal((await save()).state.moves,0);
  await finish(24,true);await shot('phone-win');await c.tap('#view-board');await c.tap('#undo');assert.equal((await save()).state.moves,L[24].par-1);assert.ok((await save()).records['c:24']);
  result.checks.push('Touch swipe, courier switching and buttons; complete mid-game route; undo after result preserves earned record');
  await c.size(1280,720);await choose(47);await shot('desktop-game');await finish(47);await c.click('#view-board');
  result.checks.push('Last level completed via real keyboard input (three couriers, 18 moves)');
  await choose(28);
  const sizes=[[320,568],[375,667],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
  for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']){
   await c.val(l=>BooplandI18n.setLanguage(l),lang);const prev=(await save()).state;
   for(const [w,h] of sizes){await c.size(w,h);await layout(lang);}
   await c.size(320,568);await c.click('#hint');await sleep(80);assert.ok(!/^glide\./.test(await c.val('document.querySelector("#status").textContent')));await c.click('#help');assert.ok((await c.val('document.querySelector("#dialog-body").innerText')).length>200);await c.click('#close');await c.click('#journey');assert.equal(await c.val('document.querySelectorAll("[data-level]").length'),48);await c.click('#close');assert.deepEqual((await save()).state.positions,prev.positions);assert.ok((await c.val('document.querySelector(".back").href')).includes('lang='+lang));
  }
  await c.size(568,320);await c.val(()=>BooplandI18n.setLanguage('de'));await shot('short-landscape-de');await c.size(320,568);await shot('small-phone-de');
  result.checks.push('14 languages × 9 viewports; live language changes preserve state; translated hints/help/menu and return links');
  await c.size(1280,720);await c.click('#journey');await c.click('#daily');const daily=(await save()).state,dl=E.generate(Number(daily.id.slice(2)),6,2,9,12);assert.deepEqual(daily.positions,dl.start);let route=E.search(dl).route;
  for(const m of route){await c.key(String(m.who+1),'Digit'+(m.who+1));await c.key(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][m.dir],['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][m.dir]);}
  await sleep(300);assert.ok((await save()).records[daily.id]);await c.click('#view-board');await c.click('#journey');await c.click('#random');const random=(await save()).state;assert.equal(random.id[0],'r');await c.nav(url+'?lang=en');assert.deepEqual((await save()).state,random);
  result.checks.push('Daily route completes; generated random route resumes with identical seed and positions');
  // Storage failure and invalid saves are exercised in isolated reloads.
  async function seedSave(raw){const script=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:'localStorage.setItem('+JSON.stringify(KEY)+','+JSON.stringify(raw)+');'});await c.nav(url+'?lang=en');await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:script.identifier});}
  // Opening the help page must not overwrite the original save. Starting play repairs it.
  await seedSave('{broken');assert.equal(await c.val(k=>localStorage.getItem(k),KEY),'{broken');
  assert.ok((await c.val('document.querySelector("#storage-note").textContent')).includes('could not'));
  await c.click('#begin');assert.equal((await save()).state.id,'c:0');
  const bad=await save();bad.state.positions=[999];await seedSave(JSON.stringify(bad));
  assert.deepEqual((await save()).state.positions,[999]);await c.click('#begin');assert.equal((await save()).state.positions[0],20);
  const blocker=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:"Storage.prototype.getItem=function(){throw new DOMException('blocked','SecurityError')};Storage.prototype.setItem=function(){throw new DOMException('blocked','SecurityError')};"});await c.nav(url+'?lang=en');await c.click('#begin');await c.key('ArrowRight','ArrowRight');assert.equal(await c.val('document.querySelector("#moves").textContent'),'1');assert.ok((await c.val('document.querySelector("#storage-note").textContent')).includes('cannot be saved'));await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:blocker.identifier});
  result.checks.push('Malformed JSON, out-of-range save and denied localStorage recover safely without blocking gameplay');
  // Also run from a server under a subdirectory, preserving relative URLs.
  const root=path.resolve(__dirname,'../..');server=http.createServer((req,res)=>{let p;try{p=decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/preview\//,'');}catch{res.writeHead(400);return res.end();}const f=path.resolve(root,p);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end();}const type={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)]||'application/octet-stream';res.writeHead(200,{'Content-Type':type});fs.createReadStream(f).pipe(res);});await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port+'/preview/';await c.nav(base+'games/glide-post/index.html?lang=zh-CN');await c.click('#begin');await c.key('ArrowRight','ArrowRight');assert.equal((await save()).state.moves,1);await c.click('.back');for(let i=0;i<100;i++){if((await c.val('location.href')).includes('/preview/games.html?lang=zh-CN'))break;await sleep(30);}assert.ok((await c.val('location.href')).includes('/preview/games.html?lang=zh-CN'),await c.val(()=>JSON.stringify({url:location.href,link:document.querySelector('.back')?.href,dialog:document.querySelector('#dialog')?.open,hit:document.elementFromPoint(34,37)?.outerHTML})));
  result.checks.push('HTTP under a site subdirectory; game input and return to lobby preserve language');
  await c.click('#search');
  await c.call('Input.insertText',{text:'滑行邮差'});
  const card = '.game-card[href*="/glide-post/"]';
  await c.val(async selector => {
   const cover = document.querySelector(selector + ' .cover img');
   await cover.decode();
  }, card);
  assert.equal(await c.val(selector=>document.querySelectorAll(selector).length,card),1);
  await shot('lobby-desktop');
  await c.size(390,844);
  await shot('lobby-phone');
  await c.click(card);
  const gameReady=()=>c.val(()=>!!document.querySelector('.game-player iframe:not([aria-hidden])')?.contentDocument?.querySelector('#board'));
  for(let i=0;i<150&&!await gameReady();i++)await sleep(30);
  assert.ok(await gameReady());
  assert.ok((await c.val('location.href')).includes('/glide-post/index.html?lang=zh-CN'));
  await c.val(async ()=>{
    const game=document.querySelector('.game-player iframe').contentDocument;
    game.querySelector('#help').click();
    await game.querySelector('.welcome-art').decode();
    game.querySelector('#close').click();
  });
  assert.equal((await save()).state.moves,1);
  result.checks.push('Search finds the illustrated card; its cover decodes, and the card reopens the saved route and rules artwork');
  result.errors=c.errors();assert.deepEqual(result.errors,[]);result.elapsedSeconds=Math.round((Date.now()-started)/1000);fs.writeFileSync(path.join(output,'browser-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({browser:result.browser,checks:result.checks,viewports:result.viewports.length,elapsedSeconds:result.elapsedSeconds,errors:result.errors},null,2));
 }finally{if(server)server.close();try{await c.call('Browser.close');}catch{}socket.close();child.kill();await sleep(400);const resolved=path.resolve(profile);if(resolved.startsWith(path.resolve(output)+path.sep)&&path.basename(resolved).startsWith('profile-')){try{fs.rmSync(resolved,{recursive:true,force:true,maxRetries:5,retryDelay:100});}catch{}}}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
