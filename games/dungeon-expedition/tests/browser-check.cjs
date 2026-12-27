'use strict';
// Dependency-free CDP smoke and layout check. Uses a separate hidden Chrome
// process and a disposable profile inside this game directory only.
const fs=require('node:fs/promises');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const E=require('../engine.js');
const {decide}=require('./solver.cjs');
const root=path.resolve(__dirname,'..'),output=path.join(root,'test-results');
const chrome=process.env.DUNGEON_CHROME||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let child,ws,profile;const pending=new Map(),exceptions=[],failedRequests=[];let serial=0,session;
async function call(method,params={},useSession=true){const id=++serial;return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>{pending.delete(id);reject(new Error('CDP timeout '+method));},15000);pending.set(id,{resolve:v=>{clearTimeout(timeout);resolve(v);},reject:e=>{clearTimeout(timeout);reject(e);}});ws.send(JSON.stringify({id,method,params,...(useSession&&session?{sessionId:session}:{})}));});}
async function evaluate(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text+': '+r.exceptionDetails.exception?.description);return r.result.value;}
async function click(selector){const r=await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('missing selector');e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);await call('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...r});await call('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...r});await sleep(35);}
async function key(key,code=key){await call('Input.dispatchKeyEvent',{type:'keyDown',key,code});await call('Input.dispatchKeyEvent',{type:'keyUp',key,code});await sleep(30);}
async function size(width,height,mobile=false){await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});await sleep(65);}
async function screenshot(name){const r=await call('Page.captureScreenshot',{format:'png'});await fs.writeFile(path.join(output,name+'.png'),Buffer.from(r.data,'base64'));}
async function navigate(url){await call('Page.navigate',{url});for(let i=0;i<80;i++){await sleep(40);try{if(await evaluate('document.readyState === "complete" && !!window.DungeonEngine && !!document.querySelector("dialog[open]")'))return;}catch{}}throw Error('Page did not become ready');}
async function saveState(){return evaluate('DungeonEngine.deserialize(localStorage.getItem("boopland-dungeon-expedition-v1"))');}
async function injectSave(raw,url){const r=await call('Page.addScriptToEvaluateOnNewDocument',{source:'localStorage.setItem("boopland-dungeon-expedition-v1",'+JSON.stringify(raw)+');'});await navigate(url);await call('Page.removeScriptToEvaluateOnNewDocument',{identifier:r.identifier});}
function terminalFixture(win){const s=E.newGame({seed:'browser-terminal'});s.map.tiles=Array.from({length:391},(_,i)=>i%23>0&&i%23<22&&Math.floor(i/23)>0&&Math.floor(i/23)<16?1:0);s.map.seen=Array(391).fill(true);s.map.entry=48;s.map.exit=342;s.map.camp=96;s.player.x=5;s.player.y=5;s.player.hp=1;s.items=[];s.key=!win;s.floor=win?15:1;s.enemies=[{id:'end',type:win?'boss':'rat',x:6,y:5,hp:win?1:100,maxHP:100,attack:10,defense:0,intent:{tiles:[120]},pattern:0}];return E.serialize(s);}
(async()=>{
 await fs.mkdir(output,{recursive:true});profile=await fs.mkdtemp(path.join(output,'.chrome-'));
 child=spawn(chrome,['--headless=new','--remote-debugging-port=0','--no-first-run','--no-default-browser-check','--disable-background-networking','--disable-gpu','--allow-file-access-from-files','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
 const address=await new Promise((resolve,reject)=>{let stderr='';const timer=setTimeout(()=>reject(new Error('Chrome startup timeout')),20000);child.on('error',reject);child.stderr.on('data',data=>{stderr+=data;const found=stderr.match(/DevTools listening on (ws:\/\/\S+)/);if(found){clearTimeout(timer);resolve(found[1]);}});});
 ws=new WebSocket(address);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
 ws.onmessage=event=>{const msg=JSON.parse(event.data);if(msg.id){const p=pending.get(msg.id);pending.delete(msg.id);if(p)msg.error?p.reject(new Error(JSON.stringify(msg.error))):p.resolve(msg.result);}else if(msg.method==='Runtime.exceptionThrown')exceptions.push(msg.params.exceptionDetails);else if(msg.method==='Network.loadingFailed'&&!msg.params.canceled)failedRequests.push(msg.params.errorText);};
 const target=await call('Target.createTarget',{url:'about:blank'},false);const attached=await call('Target.attachToTarget',{targetId:target.targetId,flatten:true},false);session=attached.sessionId;
 await call('Page.enable');await call('Runtime.enable');await call('Network.enable');
 const url=pathToFileURL(path.join(root,'index.html')).href+'?lang=zh-CN';await size(1280,720);await navigate(url);
 await evaluate('document.querySelector("#seed-input").value="browser-demo"');
 await evaluate('document.fonts.ready.then(()=>document.querySelector(".expedition-cover").decode())');
 for(const [w,h] of [[1280,720],[390,844],[320,568],[568,320]]){
   await size(w,h);
   const fits=await evaluate(`['#role-select','#difficulty-select','#seed-input','.dialog-actions .primary','.dialog-tools a'].every(selector=>{
     const el=document.querySelector(selector),r=el.getBoundingClientRect();
     return r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   })`);
   assert.ok(fits,'setup controls obscured at '+w+'x'+h);
   if(w===1280||w===390)await screenshot('setup-'+w+'x'+h);
 }
 await evaluate(`document.querySelector('#role-select').value='scout'; document.querySelector('#difficulty-select').value='gentle'`);
 await click('#dialog-body .dialog-actions button:last-child');
 await evaluate('BooplandI18n.setLanguage("de",false)');
 await click('#dialog-body .dialog-actions .primary');
 await evaluate('BooplandI18n.setLanguage("zh-CN",false)');
 assert.deepEqual(await evaluate('[...document.querySelectorAll("#role-select,#difficulty-select,#seed-input")].map(el=>el.value)'),['scout','gentle','browser-demo']);
 await evaluate(`document.querySelector('#role-select').value='guardian';document.querySelector('#difficulty-select').value='normal'`);
 await size(1280,720);
 await click('#dialog-body .dialog-actions .primary');let s=await saveState();assert.equal(s.turn,0);
 await key('g','KeyG');s=await saveState();assert.equal(s.turn,1);
 const dir=E.DIRS.find(([dx,dy])=>E.walkable(s,s.player.x+dx,s.player.y+dy));const expected=E.step(s,{type:'move',dx:dir[0],dy:dir[1]}).state;await key(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][E.DIRS.indexOf(dir)]);assert.deepEqual(await saveState(),expected);
 await click('#help');const paused=(await saveState()).turn;await key('g','KeyG');assert.equal((await saveState()).turn,paused);await click('#dialog-close');
 const current=await saveState();await navigate(url);assert.equal(await evaluate('document.querySelector("#dialog-title").textContent'),'远征菜单');await click('#dialog-body .dialog-actions .primary');assert.deepEqual(await saveState(),current);
 // Real touch event on the guard button.
 await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});const tr=await evaluate('(()=>{const r=document.querySelector("#guard").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()');await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[tr]});await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(50);assert.equal((await saveState()).turn,current.turn+1);
 // Traverse two actual generated floors through UI input, including combat,
 // collecting equipment, a camp decision and unlocking/using stairs.
 const played=new Set();let capturedCombat=false;
 for(let n=0;n<600;n++){const before=await saveState();if(before.floor>=3)break;assert.equal(before.status,'playing');let action=decide(before);if(action.type==='bomb'){const visible=E.visible(before),near=before.enemies.filter(e=>visible[E.index(e.x,e.y)]).sort((a,b)=>E.distance(a,before.player)-E.distance(b,before.player))[0];action={type:'bomb',target:near.id};}
 const expected=E.step(before,action);assert.equal(expected.accepted,true);played.add(action.type);
 if(!capturedCombat&&before.enemies.some(e=>e.intent)){await sleep(500);await screenshot('combat');capturedCombat=true;}
 if(action.type==='move'){const name=action.dx===1?'ArrowRight':action.dx===-1?'ArrowLeft':action.dy===1?'ArrowDown':'ArrowUp';await key(name,name);}
 else if(action.type==='rest'||action.type==='forge'){await key('e','KeyE');assert.equal((await saveState()).turn,before.turn);await click('#dialog-body .dialog-actions button:nth-child('+(action.type==='rest'?1:2)+')');}
 else {const k={guard:'g',sweep:'x',potion:'h',bomb:'b',descend:'e'}[action.type];await key(k,'Key'+k.toUpperCase());}
 assert.deepEqual(await saveState(),expected.state);
 }
 assert.equal((await saveState()).floor,3);assert.ok(played.has('move')&&played.has('sweep')&&played.has('descend')&&played.has('forge'));
 const layouts=[];for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){await evaluate('BooplandI18n.setLanguage('+JSON.stringify(lang)+',false)');for(const [w,h]of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]){await size(w,h);const layout=await evaluate(`(()=>{const els=[...document.querySelectorAll('.topbar,.status,.board-wrap,.controls,.action-buttons')];return {width:innerWidth,height:innerHeight,scrollW:document.documentElement.scrollWidth,scrollH:document.documentElement.scrollHeight,boxes:els.map(e=>{const r=e.getBoundingClientRect();return {name:e.className,x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};}),buttons:[...document.querySelectorAll('.controls button')].map(e=>({text:e.textContent,w:e.clientWidth,sw:e.scrollWidth,h:e.clientHeight,sh:e.scrollHeight})),untranslated:document.body.innerText.match(/dungeon\.[a-zA-Z]+|\{\w+\}/g),title:document.title,back:document.querySelector('.back').href};})()`);assert.ok(layout.scrollW<=w+1&&layout.scrollH<=h+1,lang+' '+w+'x'+h+' document overflow '+JSON.stringify(layout));for(const b of layout.boxes)assert.ok(b.x>=-1&&b.y>=-1&&b.right<=w+1&&b.bottom<=h+1,lang+' clipped '+JSON.stringify(b));for(const b of layout.buttons)assert.ok(b.sw<=b.w+2&&b.sh<=b.h+2,lang+' button overflow '+JSON.stringify(b));assert.equal(layout.untranslated,null);assert.ok(layout.back.includes('lang='+lang));layouts.push({lang,width:w,height:h,overflow:false});if(lang==='zh-CN'&&[[320,568],[568,320],[1280,720]].some(([x,y])=>x===w&&y===h))await screenshot('layout-'+w+'x'+h);}}
 await size(390,844);await evaluate('BooplandI18n.setLanguage("de",false)');await click('#help');await screenshot('help-de-390x844');assert.ok(await evaluate('document.querySelector("#dialog-body .dialog-scroll").scrollHeight > document.querySelector("#dialog-body .dialog-scroll").clientHeight'));await evaluate('document.querySelector("#dialog-body .dialog-scroll").scrollTop=1000');assert.ok(await evaluate('(()=>{const a=document.querySelector(".dialog-tools a"),r=a.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&a.href.includes("lang=de");})()'));await key('Escape','Escape');
 // Corrupt storage is ignored, then a new game remains playable.
 await injectSave('broken',url);assert.ok(await evaluate('document.querySelector(".storage-note").textContent.includes("损坏")'));await click('#dialog-body .dialog-actions .primary');assert.equal((await saveState()).turn,0);
 // Death and victory through genuine keyboard actions on valid saved fixtures.
 // Selecting a nearby enemy must not spend a turn or prevent a melee attack.
 for(const style of ['melee','bomb','unarmed']){
   const initial=E.deserialize(terminalFixture(false));
   initial.player.hp=80;
   if(style==='unarmed')initial.player.bombs=0;
   await injectSave(E.serialize(initial),url);
   await click('#dialog-body .dialog-actions .primary');
   const target=await evaluate('(()=>{const b=document.querySelector("#board").getBoundingClientRect(),rows=Math.max(6.3,Math.min(8.65,b.height/45));return {x:b.x+b.width/2+Math.min(88,b.width/8.45,b.height/rows),y:b.y+b.height/2};})()');
   const tapEnemy=async()=>{
     await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[target]});
     await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   };
   if(initial.player.bombs){
     await tapEnemy();
     assert.equal((await saveState()).turn,0);
   }
   if(style==='bomb')await click('#bomb');else await tapEnemy();
   const action=style==='bomb'?{type:'bomb',target:'end'}:{type:'move',dx:1,dy:0};
   assert.deepEqual(await saveState(),E.step(initial,action).state);
 }
 for(const won of [false,true]){await injectSave(terminalFixture(won),url);await click('#dialog-body .dialog-actions .primary');await key(won?'ArrowRight':'g',won?'ArrowRight':'KeyG');assert.equal((await saveState()).status,won?'won':'lost');assert.ok(await evaluate('document.querySelector("dialog").open'));await evaluate('document.querySelector(".result-art").decode()');await screenshot(won?'victory':'defeat');await click('#dialog-body .dialog-actions .primary');await click('#dialog-body .dialog-actions .primary');assert.equal((await saveState()).turn,0);assert.equal((await saveState()).status,'playing');}
 // Deny all browser storage before the page loads: play must remain functional.
 const blocked=await call('Page.addScriptToEvaluateOnNewDocument',{source:'Object.defineProperty(window,"localStorage",{get(){throw new DOMException("disabled","SecurityError")}});'});await navigate(url);assert.ok(await evaluate('document.querySelector(".storage-note").textContent.includes("不可用")'));await click('#dialog-body .dialog-actions .primary');await key('g','KeyG');assert.equal(await evaluate('document.querySelector("#turn").textContent'),'第 1 回合');await call('Page.removeScriptToEvaluateOnNewDocument',{identifier:blocked.identifier});
 // Observe real board draws at reproducible times. Keep the fake clock inside
 // this single synchronous evaluation, after the normal input tests.
 await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 await injectSave('broken',url);
 await evaluate('document.querySelector("#seed-input").value="browser-demo"');
 await click('.dialog-actions .primary');
 const motion=await evaluate(`(()=>{
   const board=document.querySelector('#board'),ctx=board.getContext('2d');
   const draw=ctx.drawImage,request=window.requestAnimationFrame;
   let now=performance.now(),next,hero;
   const move=key=>board.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
   const state=()=>DungeonEngine.deserialize(localStorage.getItem("boopland-dungeon-expedition-v1"));
   const frame=ms=>{now+=ms;const tick=next;next=null;tick?.(now);return hero};
   try{
     performance.now=()=>now;
     window.requestAnimationFrame=fn=>{next=fn;return 0};
     ctx.drawImage=function(image,sx,sy,...args){
       if(image.src?.endsWith('expedition-sprites.webp')&&sx===0&&sy===0){
         const {e:x,f:y}=this.getTransform();
         hero={x,y};
       }
       draw.call(this,image,sx,sy,...args);
     };
     move('ArrowRight');
     const start=hero,saved=state(),middle=frame(80),end=frame(160);
     move('ArrowRight');
     const pan=frame(80),settled=frame(160);
     document.querySelector('#overview').click();
     const mapStart=hero;
     move('ArrowLeft');
     const mapMid=frame(80),mapEnd=frame(160);
     return {start,middle,end,pan,settled,mapStart,mapMid,mapEnd,turn:saved.turn,
       dx:saved.player.x-saved.map.entry%23,finalTurn:state().turn,resting:!next};
   }finally{
     delete performance.now;
     window.requestAnimationFrame=request;
     ctx.drawImage=draw;
   }
 })()`);
 assert.equal(motion.turn,1);
 assert.equal(motion.dx,1);
 assert.ok(motion.start.x<motion.middle.x && motion.middle.x<motion.end.x);
 assert.ok(motion.middle.y<motion.start.y && motion.start.y===motion.end.y);
 assert.ok(motion.pan.x>motion.settled.x && Math.abs(motion.settled.x-motion.end.x)<.01);
 assert.ok(motion.mapStart.x>motion.mapMid.x && motion.mapMid.x>motion.mapEnd.x);
 assert.equal(motion.finalTurn,3);
 assert.ok(motion.resting);
 assert.deepEqual(exceptions,[]);assert.deepEqual(failedRequests,[]);
 const report={browser:'isolated headless Chrome',fileProtocol:true,realMouseKeyboardTouch:true,naturalPlayFloorsCompleted:2,naturalActions:[...played],layouts,checks:['setup controls','setup retained across help and language changes','start','move','guard','combat and pickups','camp forge','keeper seal and stairs','pause in help','reload/continue','language propagation','corrupt save recovery','death (valid fixture)','victory (valid fixture)','restart','disabled storage','step interpolation, camera follow and overview'],exceptions:exceptions.length,failedRequests:failedRequests.length};await fs.writeFile(path.join(output,'browser-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({passed:true,layoutChecks:layouts.length,checks:report.checks,naturalActions:report.naturalActions,exceptions:0,failedRequests:0}));
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{if(ws?.readyState===1){try{await call('Browser.close',{},false);}catch{}ws.close();}if(child&&!child.killed)child.kill();if(profile){const resolved=path.resolve(profile);assert.equal(path.dirname(resolved),path.resolve(output));assert.ok(path.basename(resolved).startsWith('.chrome-'));for(let i=0;i<8;i++){try{await fs.rm(resolved,{recursive:true,force:true});break;}catch{await sleep(150);}}}});
