'use strict';
// Runs the new story through real browser input; isolated temporary profile only.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const {CDP,chromePath,sleep}=require('./browser.test.cjs');
const E=require('./engine.js'),J=require('./journey.js');
const output=path.join(__dirname,'verification/journey'),storage='boopland-clockwork-town-v1';
async function main(){
 fs.mkdirSync(output,{recursive:true});
 const profile=fs.mkdtempSync(path.join(__dirname,'.journey-profile-'));
 const child=spawn(chromePath,['--headless=new','--disable-gpu','--disable-background-networking','--disable-extensions','--no-first-run','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
 const c=new CDP(child),result={checks:[],layouts:[],fonts:[],errors:[]},checkpoints={entered:{},installed:{}};
 const url=pathToFileURL(path.join(__dirname,'index.html')).href,legacy=JSON.parse(fs.readFileSync(path.join(__dirname,'verification/checkpoints.json'),'utf8')).finishedSave;
 const save=()=>c.val(k=>localStorage.getItem(k),storage),state=async()=>E.restore(await save());
 const action=id=>c.tap(`[data-dialog-action="${id}"]`),obj=id=>c.tap(`[data-object="${id}"]`),move=i=>c.tap(`[data-puzzle="journeyMove"][data-index="${i}"]`);
 const close=async()=>{if(await c.val('document.querySelector("#dialog").open'))await c.tap('#close-dialog');};
 const seed=async(data,lang='zh-CN')=>{await c.val((k,v)=>localStorage.setItem(k,v),storage,data);await c.nav(url+'?lang='+lang);};
 const shot=async(name,clip)=>{const image=await c.call('Page.captureScreenshot',{format:'png',...(clip?{clip}: {})});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(image.data,'base64'));};
 async function layout(label){
  const data=await c.val(()=>{
   const d=document.querySelector('dialog[open]'),w=innerWidth,h=innerHeight;
   const outside=[...(d||document).querySelectorAll(d?'button,a':'header button,header a,.scene-nav button,.inventory button')].filter(e=>{const q=e.getBoundingClientRect(),css=getComputedStyle(e);return q.width&&q.height&&css.visibility!=='hidden'&&(q.left<-.5||q.right>w+.5||q.top<-.5||q.bottom>h+.5);}).map(e=>e.id||e.dataset.dialogAction||e.textContent.trim());
   const tiny=[...(d||document).querySelectorAll('[data-puzzle],.map-pages button,.chapter-map button')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&q.height&&(q.width<43.5||q.height<43.5);}).map(e=>({text:e.textContent.trim(),w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}));
   return {w,h,lang:document.documentElement.lang,mode:d?.dataset.mode||'scene',pageOverflow:document.documentElement.scrollWidth>w+1||document.documentElement.scrollHeight>h+1,dialogOverflow:!!d&&d.scrollHeight>d.clientHeight+2,outside,tiny};
  });result.layouts.push({label,...data});assert.equal(data.pageOverflow,false,JSON.stringify({label,...data}));assert.equal(data.dialogOverflow,false,JSON.stringify({label,...data}));assert.deepEqual(data.outside,[],JSON.stringify({label,...data}));assert.deepEqual(data.tiny,[],JSON.stringify({label,...data}));
 }
 try{
  const target=await c.call('Target.createTarget',{url:'about:blank'});c.session=(await c.call('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId;
  for(const name of ['Page','Runtime','Network','DOM','CSS'])await c.call(name+'.enable');
  await c.size(1440,900);await c.nav(url);await seed(legacy);
  if(process.argv.includes('--layouts'))Object.assign(checkpoints,JSON.parse(fs.readFileSync(path.join(output,'checkpoints.json'),'utf8')));
  else {
   assert.equal(E.progress(await state()),6);await c.tap('#next-room');
   for(const [n,l] of J.levels.entries()){
    assert.equal((await state()).room,l.id);checkpoints.entered[l.id]=await save();await c.size(1440,900);await close();await shot(l.id+'-desktop');await layout(l.id+'-desktop');
    const {root}=await c.call('DOM.getDocument');const {nodeId}=await c.call('DOM.querySelector',{nodeId:root.nodeId,selector:'#room-title'});
    const fonts=(await c.call('CSS.getPlatformFontsForNode',{nodeId})).fonts;assert.ok(fonts.some(f=>f.isCustomFont&&f.familyName.includes('Huiwen')));result.fonts.push({room:l.id,fonts});
    await c.size(...[[320,568],[390,844],[568,320]][n%3]);await layout(l.id+'-small-scene');
    if(l.high){await obj('jPart');assert.equal(J.run(await state()).taken,false);await c.tap('#posture');}
    await obj('jPart');assert.ok(J.run(await state()).taken);await obj('jMachine');await layout(l.id+'-install');await action('journeyInstall');assert.ok(J.run(await state()).installed);
    await action('journeyNote');await layout(l.id+'-clue');await action('journeyOpen');
    for(let phase=0;phase<(l.phases?.length||1);phase++){
     checkpoints.installed[l.id+':'+phase]=await save();await layout(l.id+'-phase-'+phase);await shot(l.id+'-puzzle-'+phase);
     let s=await state(),r=J.run(s),p=J.puzzle(l,r),route=J.route(p,r.board);
     if(route.length>1){
      const before=r.board.slice();for(const i of route[0])await move(i);
      const saved=await save();await c.nav(url+'?lang=zh-CN');assert.equal(await save(),saved);await obj('jMachine');await action('journeyUndo');assert.deepEqual(J.run(await state()).board,before);
      for(const i of route[0])await move(i);await action('journeyReset');assert.deepEqual(J.run(await state()).board,p.start);
     }
     r=J.run(await state());route=J.route(p,r.board);for(const m of route)for(const i of m)await move(i);
     if(phase<(l.phases?.length||1)-1)assert.equal(J.run(await state()).phase,phase+1);
    }
    assert.ok((await state()).flags[J.flag(l.id)]);assert.equal(E.progress(await state()),n+7);await layout(l.id+'-done');await close();await c.size(1440,900);await shot(l.id+'-restored');
    if(J.levels[n+1])await c.tap('#next-room');
   }
   checkpoints.twentyFinishedSave=await save();assert.ok((await state()).flags.journeyFinished);fs.writeFileSync(path.join(output,'checkpoints.json'),JSON.stringify(checkpoints));
   result.checks.push('all fourteen new chapters completed with real touch input, including all three finale phases; per-puzzle refresh, undo and reset; old six-chapter save continued to twenty');
  }
  // Eight locales, both smallest orientations, seven puzzle families plus all finale phases.
  const representatives=['windmill:0','bakery:0','harbor:0','music:0','cableway:0','postoffice:0','observatory:0','heart:0','heart:1','heart:2'];
  for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'])for(const [w,h] of [[320,568],[568,320]]){
   await c.size(w,h);
   for(const id of representatives){
    await seed(checkpoints.installed[id],lang);await obj('jMachine');await layout(id+'-localized-puzzle');await action('journeyNote');await layout(id+'-localized-clue');await close();await c.tap('#mobile-hint');await layout(id+'-hint1');await action('hint');await layout(id+'-hint2');
   }
   await close();await obj('jMachine');for(const m of J.route(J.get('heart').phases[2],J.run(await state()).board))for(const i of m)await move(i);await layout('localized-finale');
   await seed(checkpoints.twentyFinishedSave,lang);await c.tap(w>=500?'#mobile-notebook':'#notebook');for(let page=0;page<4;page++){await c.tap(`[data-map-page="${page}"]`);await layout('map-'+page);}
  }
  result.checks.push('fourteen languages at 320x568 and 568x320: seven puzzle families, three finale phases, clues, both hint levels and all four map pages; controls at least 44px');
  // Every scene uses one character master and fits three representative viewport shapes.
  let earlier=E.fresh();const old=JSON.parse(legacy);checkpoints.entered.yard=E.serialize(earlier);
  for(const a of old.actions||old.history||[]){E.apply(earlier,a);if(!checkpoints.entered[earlier.room])checkpoints.entered[earlier.room]=E.serialize(earlier);}
  let master;
  for(const room of E.rooms){
   assert.ok(checkpoints.entered[room],room);await c.size(1440,900);await seed(checkpoints.entered[room]);
   // Walked x/pose are neutralized by rendering the same master at the same position.
   const hero=await c.val(room=>{const s=ClockworkTown.fresh();s.room=room;const host=document.createElement('div');host.innerHTML='<svg>'+ClockworkArt.scene(s,330)+'</svg>';return host.querySelector('.scene-robot').innerHTML.replaceAll(/(?:yard|chapter)-/g,'master-');},room);
   if(master)assert.equal(hero,master,room+' robot changed');else master=hero;
   const clip=await c.val(()=>{const q=document.querySelector('#scene-frame').getBoundingClientRect();return {x:q.x,y:q.y,width:q.width,height:q.height,scale:1};});await shot(room+'-scene',clip);
   for(const [w,h] of [[1440,900],[390,844],[568,320]]){await c.size(w,h);await layout(room+'-scene');}
  }
  result.checks.push('all twenty scene crops captured; identical robot master in all twenty; all scenes fit desktop, portrait and short landscape');
  await c.size(390,844);await seed(checkpoints.installed['windmill:0']);await obj('jMachine');await c.val(()=>document.querySelector('[data-puzzle="journeyMove"]').focus());const before=J.run(await state()).board.slice();await c.key('Enter','Enter');assert.notDeepEqual(J.run(await state()).board,before);await c.key('Escape','Escape');assert.equal(await c.val('document.activeElement.dataset.object'),'jMachine');
  const injected=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:'Storage.prototype.getItem=function(key){return key==='+JSON.stringify(storage)+'?'+JSON.stringify(checkpoints.installed['windmill:0'])+':null};Storage.prototype.setItem=function(){throw new DOMException("blocked","SecurityError")};'});
  await c.nav(url+'?lang=zh-CN');await obj('jMachine');await move(0);assert.match(await c.val('document.querySelector("#save-status").textContent'),/无法/);await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:injected.identifier});
  result.checks.push('new mechanism keyboard Enter/Escape and focus return; denied storage still allows play and announces unsaved progress');
  const words=require('./translations.js')['zh-CN'];
  const gallery=`<!doctype html><meta charset="utf-8"><title>发条小镇 · 二十章旅程</title><style>@font-face{font-family:Huiwen;src:url('../../assets/huiwen-clockwork-titles.woff2')}*{box-sizing:border-box}body{margin:0;padding:24px;background:#f7efd8;color:#42604b;font-family:system-ui}h1{font:32px Huiwen,serif;margin:0 0 8px}p{font-size:14px;margin:0 0 20px;color:#768168}main{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}article{padding:8px;background:#fff9e9;border:1px solid #d6c9a8;border-radius:10px;box-shadow:0 3px 0 #dcd2b6}img{display:block;width:100%;aspect-ratio:920/505}h2{font:20px Huiwen,serif;margin:7px 5px 3px}small{font:12px system-ui;letter-spacing:2px;margin-right:8px}</style><h1>发条小镇 · 二十章旅程</h1><p>陪阿铜修复小镇的二十处机关</p><main>${E.rooms.map((room,i)=>`<article><img src="${room}-scene.png"><h2><small>${String(i+1).padStart(2,'0')}</small>${words[room]}</h2></article>`).join('')}</main>`;
  fs.writeFileSync(path.join(output,'twenty-chapters.html'),gallery);await c.size(1600,1440);await c.nav(pathToFileURL(path.join(output,'twenty-chapters.html')).href);await shot('twenty-chapters');
  result.errors=c.errors();assert.deepEqual(result.errors,[]);console.log(JSON.stringify({checks:result.checks,layouts:result.layouts.length,errors:result.errors},null,2));
 }catch(error){result.failure=error.stack;try{await shot('failure');}catch{}throw error;}
 finally{
  fs.writeFileSync(path.join(output,'browser-results.json'),JSON.stringify(result,null,2));
  try{await c.call('Browser.close');}catch{}if(child.exitCode===null)await Promise.race([new Promise(resolve=>child.once('exit',resolve)),sleep(3000)]);if(child.exitCode===null)child.kill();
  if(path.dirname(path.resolve(profile))===path.resolve(__dirname)&&path.basename(profile).startsWith('.journey-profile-'))fs.rmSync(profile,{recursive:true,force:true,maxRetries:8,retryDelay:200});
 }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
