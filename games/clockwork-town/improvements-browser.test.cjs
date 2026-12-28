'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{pathToFileURL}=require('node:url');
const {CDP,chromePath,sleep}=require('./browser.test.cjs');
const E=require('./engine.js'),R=require('./repairs.js');
const output=path.join(__dirname,'verification/improvements'),storage='boopland-clockwork-town-v1',repairKey='boopland-clockwork-town-repairs-v1';
async function main(){
 fs.mkdirSync(output,{recursive:true});
 const profile=fs.mkdtempSync(path.join(__dirname,'.improvements-profile-'));
 const child=spawn(chromePath,['--headless=new','--disable-gpu','--disable-background-networking','--disable-extensions','--no-first-run','--remote-debugging-pipe','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']});
 const c=new CDP(child),result={checks:[],layouts:[],errors:[]};
 const url=pathToFileURL(path.join(__dirname,'index.html')).href;
 const save=()=>c.val(k=>localStorage.getItem(k),storage),state=async()=>E.restore(await save());
 const book=async()=>R.restore(await c.val(k=>localStorage.getItem(k),repairKey));
 const repair=a=>c.tap(`[data-repair-action="${a}"]`),action=a=>c.tap(`[data-dialog-action="${a}"]`);
 const shot=async name=>{const image=await c.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(image.data,'base64'));};
 const seed=async(data,lang='zh-CN')=>{await c.val((k,v)=>localStorage.setItem(k,v),storage,data);await c.nav(url+'?lang='+lang);};
 async function layout(label){
  const data=await c.val(()=>{
   const d=document.querySelector('dialog[open]'),w=innerWidth,h=innerHeight;
   const controls=[...(d||document).querySelectorAll(d?'button,a':'#inspect,header button,header a,.scene-nav button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden';});
   return {w,h,lang:document.documentElement.lang,mode:d?.dataset.view||d?.dataset.mode||'scene',overflow:document.documentElement.scrollWidth>w+1||document.documentElement.scrollHeight>h+1,dialogOverflow:!!d&&d.scrollHeight>d.clientHeight+2,outside:controls.filter(e=>{const r=e.getBoundingClientRect();return r.left<-.5||r.top<-.5||r.right>w+.5||r.bottom>h+.5;}).map(e=>e.outerHTML),small:[...document.querySelectorAll('dialog[open] [data-inspect],dialog[open] [data-mix-type],#inspect')].filter(e=>{const r=e.getBoundingClientRect();return r.width<44||r.height<44;}).map(e=>e.outerHTML)};
  });result.layouts.push({label,...data});assert.equal(data.overflow,false,JSON.stringify({label,...data}));assert.equal(data.dialogOverflow,false,JSON.stringify({label,...data}));assert.deepEqual(data.outside,[],JSON.stringify({label,...data}));assert.deepEqual(data.small,[],JSON.stringify({label,...data}));
 }
 try{
  const target=await c.call('Target.createTarget',{url:'about:blank'});c.session=(await c.call('Target.attachToTarget',{targetId:target.targetId,flatten:true})).sessionId;
  for(const name of ['Page','Runtime','Network'])await c.call(name+'.enable');result.browser=await c.call('Browser.getVersion');
  await c.size(320,568);await c.nav(url+'?lang=zh-CN');await layout('fresh-scene');await shot('scene-phone');
  await c.tap('#inspect');await layout('inspect-fresh');await shot('inspect-phone');
  assert.equal(await c.val('document.querySelectorAll("[data-inspect]").length'),5);
  await c.tap('[data-inspect="magnet"]');assert.ok((await state()).items.includes('magnet'));
  await c.tap('#inspect');assert.equal(await c.val('!!document.querySelector("[data-inspect=magnet]")'),false);
  await c.tap('[data-inspect="cord"]');for(const item of ['magnet','cord'])await c.tap(`[data-item="${item}"]`);
  await c.tap('#inspect');await c.tap('[data-inspect="drain"]');assert.ok((await state()).items.includes('gear'));
  assert.equal(await c.val('document.querySelector("#dialog").dataset.mode'),'gearFound');
  await action('fitGear');assert.equal(await c.val('document.querySelector("#dialog").dataset.mode'),'lock');
  await c.tap('[data-puzzle="dial"][data-index="0"]');const partial=await save();await c.nav(url+'?lang=zh-CN');assert.equal(await save(),partial);
  await c.tap('#inspect');await c.tap('[data-inspect="gate"]');assert.equal(await c.val('document.querySelector("#dialog").dataset.mode'),'lock');await c.key('Escape','Escape');assert.equal(await c.val('document.activeElement.id'),'inspect');
  result.checks.push('small-phone exploration shortcuts collected and combined items, recovered gear, installed it and opened the lock; dialog transitions, refresh and Escape focus verified');
  const checkpoints=JSON.parse(fs.readFileSync(path.join(__dirname,'verification/journey/checkpoints.json'),'utf8'));
  // The journey fixture persists chapters 7–20. Reconstruct 1–6 from the actual legacy replay.
  const legacy=JSON.parse(JSON.parse(fs.readFileSync(path.join(__dirname,'verification/checkpoints.json'),'utf8')).finishedSave),earlier=E.fresh();
  checkpoints.entered.yard=E.serialize(earlier);
  for(const a of legacy.actions){E.apply(earlier,a);if(!checkpoints.entered[earlier.room])checkpoints.entered[earlier.room]=E.serialize(earlier);}
  for(const room of E.rooms){assert.ok(checkpoints.entered[room],room);await seed(checkpoints.entered[room]);assert.equal((await state()).room,room);await c.tap('#inspect');await layout('inspect-'+room);await c.tap('#close-dialog');}
  const finished=checkpoints.twentyFinishedSave;await seed(finished);const mainBefore=await save();
  await c.tap('#repairs');await repair('mixes');await layout('mix-list-phone');await shot('mix-list-phone');
  for(const type of ['pipe','water','balance']){
   await c.tap(`[data-mix-type="${type}"]`);let s=(await book()).current,l=R.get(s.id);
   const first=R.route(l,s.board)[0];for(const i of first)await c.tap(`[data-move="${i}"]`);
   await repair('hint');assert.equal((await book()).current.assisted,true);
   await repair('undo');assert.deepEqual((await book()).current.board,l.start);
   await repair('retry');await repair('cancel');assert.equal((await book()).current.assisted,true);
   await repair('retry');await repair('restart');assert.equal((await book()).current.assisted,false);
   for(let n=0;n<2;n++){
    s=(await book()).current;l=R.get(s.id);const route=R.route(l,s.board);
    for(const [step,move] of route.entries()){
     for(const i of move)await c.tap(`[data-move="${i}"]`);
     if(step===0){const before=R.snapshot((await book()).current);await c.nav(url+'?lang=zh-CN');await c.tap('#repairs');await repair('mixes');await c.tap(`[data-mix-type="${type}"]`);assert.deepEqual(R.snapshot((await book()).current),before);}
    }
    assert.equal(R.stars((await book()).current),3);await layout(type+'-solved-'+n);await shot(type+'-solved-'+n);
    await repair('next');assert.equal((await book()).current.id,R.mixedId(type,n+2));
   }
   await repair('list');
  }
  assert.equal(await save(),mainBefore);result.checks.push('two generated tickets per type completed by touch with three stars; hints, undo, cancel/retry, next ticket, reload and separate drafts; adventure unchanged');
  await repair('close');
  for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'])for(const [w,h] of [[320,568],[568,320]]){
   await c.size(w,h);await seed(checkpoints.entered.workshop,lang);await c.tap('#inspect');await layout('localized-inspect');if(lang==='de'&&w===568)await shot('inspect-german-landscape');
   await seed(finished,lang);await c.tap('#repairs');await layout('localized-classic-list');await repair('mixes');await layout('localized-mix-list');
   for(const type of ['pipe','water','balance']){await c.tap(`[data-mix-type="${type}"]`);await layout('localized-'+type);await repair('hint');await layout('localized-'+type+'-hint');await repair('retry');await layout('localized-retry');await repair('cancel');await repair('list');}
   if(lang==='de'&&w===568)await shot('mix-german-landscape');await repair('close');
  }
  for(const [w,h] of [[360,640],[390,844],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]){
   await c.size(w,h);await seed(finished);await layout('responsive-scene');await c.tap('#inspect');await layout('responsive-inspect');await c.tap('#close-dialog');await c.tap('#repairs');await layout('responsive-classic');await repair('mixes');await layout('responsive-mixes');
   for(const type of ['pipe','water','balance']){await c.tap(`[data-mix-type="${type}"]`);await layout('responsive-'+type);await repair('list');}await repair('close');
  }
  result.checks.push('all twenty exploration menus; nine viewport sizes; fourteen locales at 320x568 and 568x320, classic list, mixed list, all three puzzles, hints and retry dialogs; new controls >=44px');
  await c.size(568,320);await seed(finished);await c.tap('#repairs');await repair('mixes');await c.val(()=>document.querySelector('[data-mix-type="water"]').focus());await c.key('Enter','Enter');assert.equal(await c.val('document.querySelector("#repairs-dialog").dataset.view'),'play');await c.key('Escape','Escape');assert.equal(await c.val('document.activeElement.id'),'repairs');
  const injected=await c.call('Page.addScriptToEvaluateOnNewDocument',{source:'Storage.prototype.setItem=function(){throw new DOMException("blocked","SecurityError")};'});
  await c.nav(url+'?lang=zh-CN');await c.tap('#repairs');await repair('mixes');await c.tap('[data-mix-type="pipe"]');await repair('hint');assert.match(await c.val('document.querySelector("#repairs-dialog .dialog-footer").textContent'),/无法/);await c.call('Page.removeScriptToEvaluateOnNewDocument',{identifier:injected.identifier});
  result.checks.push('keyboard Enter/Escape with focus return; denied storage keeps puzzles playable and reports unsaved progress');
  result.errors=c.errors();assert.deepEqual(result.errors,[]);console.log(JSON.stringify({checks:result.checks,layouts:result.layouts.length,errors:result.errors},null,2));
 }catch(error){result.failure=error.stack;try{await shot('failure');}catch{}throw error;}
 finally{
  fs.writeFileSync(path.join(output,'browser-results.json'),JSON.stringify(result,null,2));
  try{await c.call('Browser.close');}catch{}if(child.exitCode===null)await Promise.race([new Promise(resolve=>child.once('exit',resolve)),sleep(3000)]);if(child.exitCode===null)child.kill();
  if(path.dirname(path.resolve(profile))===path.resolve(__dirname)&&path.basename(profile).startsWith('.improvements-profile-'))fs.rmSync(profile,{recursive:true,force:true,maxRetries:8,retryDelay:200});
 }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
