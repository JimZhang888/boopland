'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),out=path.join(__dirname,'focused-journeys.json'),{inspectLayout}=require('../trending-20-2026-12/ux-audit.cjs');
const sizes=[[1280,720],[320,568],[568,320],[768,1024]],langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const report={date:'2026-12-05',method:'Script-planned routes performed with real pointer/keyboard input; no gameplay-state injection, no human-time or subjective audio claims.',games:[]};
if(fs.existsSync(out))report.games=JSON.parse(fs.readFileSync(out,'utf8')).games;
function save(){fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');}
const tasks={
 'one-page-detective':async({p,act,shot,matrix,r})=>{
  const definitions=await p.evaluate(()=>DetectiveCases.definitions);
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('boopland-one-page-detective-v1')));
  for(let i=0;i<3;i++){
   await p.setViewportSize({width:sizes[i][0],height:sizes[i][1]});r.touch=i!==0;
   if(i){await act('#archive');await act(`[data-open-case="${i}"]`);}
   for(let clue=0;clue<6;clue++)await act(`[data-clue="${clue}"]`);
   await act('#tab-witnesses');const d=definitions[i],wrong=[0,1,2].flatMap(w=>Array.from({length:6},(_,e)=>({w,e}))).find(x=>!d.pairs.some(y=>y.w===x.w&&y.e===x.e));
   await act(`[data-witness="${wrong.w}"]`);await act(`[data-evidence="${wrong.e}"]`);await act('#challenge');assert.equal((await state()).cases[i].links.length,0);await shot(`case-${i+1}-wrong-pair`);
   for(const pair of d.pairs){await act('#tab-witnesses');await act(`[data-witness="${pair.w}"]`);await act(`[data-evidence="${pair.e}"]`);await act('#challenge');}
   await act('#reconstruct');await act(`[data-actor="${(d.actor+1)%3}"]`);await act('[data-action="submit"]');assert.equal((await state()).cases[i].solved,false);await act(`[data-actor="${d.actor}"]`);
   for(let target=0;target<3;target++){let current=(await state()).cases[i].order.indexOf(d.order[target]);while(current>target){await act(`[data-move="${current}"][data-direction="-1"]`);current--;}}
   await act('[data-action="submit"]');assert.equal((await state()).cases[i].solved,true);await shot(`case-${i+1}-solved`);if(i===2)await matrix('conclusion');await act('#dialog-close');
   const before=await state();await p.reload();assert.deepEqual(await state(),before);r.checks.push(`case ${i+1}: six clues, wrong/correct contradiction, wrong actor, reordered timeline, solved, refresh persisted`);
  }
  await act('#help');await matrix('help');await act('#dialog-close');await act('#tab-witnesses');await p.locator('#tab-witnesses').focus();await p.keyboard.press('ArrowRight');assert.equal((await state()).cases[2].tab,'evidence');
  const beforeRestart=await state();await act('#restart');await act('[data-action="close"]');assert.deepEqual(await state(),beforeRestart);await act('#restart');await act('[data-action="reset"]');const reset=await state();assert.equal(reset.cases[2].solved,false);assert.equal(reset.cases[2].found.length,0);assert.deepEqual(reset.cases.slice(0,2),beforeRestart.cases.slice(0,2));await act('#hint');await shot('progressive-hint');await act('#dialog-close');r.checks.push('Keyboard tabs, cancelled restart, confirmed current-case reset preserves other cases, progressive hint');r.fullJourney=true;r.samples=3;
 },
 'lights-out':async({p,act,shot,matrix,r})=>{
  const E=require('../../games/lights-out/puzzle.js');
  for(const [round,n] of [3,4,5].entries()){
   await p.setViewportSize({width:sizes[round][0],height:sizes[round][1]});r.touch=round!==0;await act(`[data-size="${n}"]`);
   const read=()=>p.locator('#board .lamp').evaluateAll(es=>es.reduce((bits,e,i)=>bits|(e.classList.contains('lit')?1<<i:0),0));
   const initial=await read();await act('[data-index="0"]');await act('#undo');assert.equal(await read(),initial);await act('#hint');assert.equal(await p.locator('.lamp.hinted').count(),1);
   const solution=E.solve(initial,n);for(const i of solution)await act(`[data-index="${i}"]`);assert.equal(await read(),0);assert.ok(await p.locator('#win').isVisible());await shot(`solved-${n}x${n}`);if(n===5)await matrix('win');r.checks.push(`${n}x${n}: real solution of ${solution.length} moves, hint and undo`);
  }
  await act('#next');assert.ok(await p.locator('.lamp.lit').count()>0);await p.locator('[data-index="0"]').focus();await p.keyboard.press('Enter');await act('#reset');assert.equal(await p.locator('#moves').innerText(),'0');await act('.help-open');await matrix('help');await act('#close-help');r.checks.push('Keyboard Enter triggers a move; reset clears move count; next round starts normally');r.fullJourney=true;r.samples=3;r.saveScope='No multi-level campaign or long-session progress; refresh intentionally creates a new short puzzle.';
 },
 'pencil-nonogram':async({p,act,shot,matrix,r})=>{
  const puzzles=require('../../games/pencil-nonogram/puzzles.js');
  for(const [round,index] of [0,5,11].entries()){
   await p.setViewportSize({width:sizes[round][0],height:sizes[round][1]});r.touch=round!==0;await act('#levels');await act(p.locator('.page-card').nth(index));const puzzle=puzzles[index];
   await act('[data-mode="1"]');
   for(let i=0;i<puzzle.solution.length;i++)if(puzzle.solution[i])await act(`[data-index="${i}"]`);
   await p.locator('#result-dialog[open]').waitFor({timeout:5000});await shot(`puzzle-${index+1}-complete`);if(round===2)await matrix('win');r.checks.push(`puzzle ${index+1}: ${puzzle.size}x${puzzle.size}, completed via cells, no board injection`);
   await act('#result-dialog [data-close]');await p.reload();assert.equal(await p.locator('#album').innerText().then(t=>t.includes(String(round+1))),true);
  }
  await act('#help');await matrix('help');await act('#help-dialog [data-close]');await act('#restart');await act('#confirm-restart');await act('#hint');await act('#undo');await p.locator('[data-index="0"]').focus();await p.keyboard.press('Enter');await shot('restart-hint-undo-keyboard');r.checks.push('Confirmed reset, hint, undo and keyboard cell input');r.fullJourney=true;r.samples=3;
 },
 'paper-wardrobe':async({p,act,shot,matrix,r,dir})=>{
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('boopland-paper-wardrobe-v1')));
  for(let i=0;i<3;i++){
   await p.setViewportSize({width:sizes[i][0],height:sizes[i][1]});r.touch=i!==0;await act('#inspire');await act(p.locator('[data-item]').nth(i));const before=await state();await act('#submit');const after=await state();assert.equal(after.album.length,i+1);await act('#submit');assert.equal((await state()).album.length,i+1);await shot(`look-${i+1}-saved`);await p.reload();assert.deepEqual((await state()).outfit,before.outfit);
  }
  const albumHidden=!(await p.locator('#album').isVisible());const helpHidden=!(await p.locator('#help').isVisible());if(albumHidden||helpHidden){await shot('short-landscape-hidden-controls');r.defects=[{severity:'P1',dimension:'D10',viewport:p.viewportSize(),message:'Short landscape hides the only album and help controls; saved looks cannot be viewed or managed from this layout.',albumHidden,helpHidden}];await p.setViewportSize({width:1280,height:720});r.touch=false;}
  await act('#album');assert.equal(await p.locator('[data-delete]').count(),3);p.once('dialog',d=>d.accept());await act('[data-delete="1"]');assert.equal((await state()).album.length,2);await shot('album-delete');await matrix('album');await act('#close-dialog');
  await act('#export');await p.locator('#dialog-content a[download]').waitFor({timeout:10000});const dl=p.waitForEvent('download');await act('#dialog-content a[download]');await (await dl).saveAs(path.join(dir,'postcard.png'));await shot('export-preview');await matrix('export');await act('#close-dialog');r.fullJourney=true;r.samples=3;r.checks.push('Three distinct looks saved, duplicate does not consume slot, refresh restoration, individual deletion, real PNG export');
 }
};
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{for(const slug of process.argv.slice(2).length?process.argv.slice(2):Object.keys(tasks)){
 const ctx=await b.newContext({viewport:{width:1280,height:720},hasTouch:true,locale:'zh-CN'}),p=await ctx.newPage();p.setDefaultTimeout(5000);const r={slug,startedAt:new Date().toISOString(),checks:[],inputs:[],screens:[],layouts:[],errors:[],fullJourney:false,samples:0},dir=path.join(__dirname,'journeys',slug);fs.mkdirSync(dir,{recursive:true});p.on('pageerror',e=>r.errors.push(e.message));
 const act=async selector=>{const loc=typeof selector==='string'?p.locator(selector).first():selector;await loc.scrollIntoViewIfNeeded();if(r.touch)await loc.tap();else await loc.click();r.inputs.push({selector:typeof selector==='string'?selector:String(selector),kind:r.touch?'touch':'mouse'});};
 const shot=async name=>{const file=path.join(dir,name+'.png');await p.screenshot({path:file});r.screens.push(path.relative(root,file).replaceAll('\\','/'));};
 const matrix=async phase=>{const old=p.viewportSize();for(const [width,height] of sizes){await p.setViewportSize({width,height});for(const lang of langs){await p.evaluate(l=>BooplandI18n.setLanguage(l,false),lang);await p.waitForTimeout(35);const l=await p.evaluate(inspectLayout);r.layouts.push({phase,lang,width,height,actualLanguage:l.language,overflowX:Math.max(0,l.document.scrollWidth-width),overflowY:Math.max(0,l.document.scrollHeight-height),keys:l.untranslatedKeys,controls:l.controls.filter(c=>c.primary&&(!c.inside||!c.hit)).map(c=>({text:c.text,inside:c.inside,hit:c.hit,scrollable:c.ancestors.some(a=>a.canScroll)}))});}await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN',false));}await p.setViewportSize(old);};
 try{await p.goto(pathToFileURL(path.join(root,'games',slug,'index.html')).href+'?lang=zh-CN');await shot('start');await tasks[slug]({p,act,shot,matrix,r,dir});const back=p.locator('a[href*="games.html"]').first();await back.click();assert.match(p.url(),/\/games\.html\?lang=zh-CN$/);r.checks.push('Returned to lobby with language preserved');assert.deepEqual(r.errors,[]);r.status='passed';}catch(e){r.status='needs-review';r.error=e.stack;try{await shot('failure');}catch{}}finally{await ctx.close();r.finishedAt=new Date().toISOString();delete r.touch;report.games=report.games.filter(g=>g.slug!==slug);report.games.push(r);save();console.log(JSON.stringify({slug,status:r.status,samples:r.samples,inputs:r.inputs.length,error:r.error?.split('\n')[0]}));}
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
