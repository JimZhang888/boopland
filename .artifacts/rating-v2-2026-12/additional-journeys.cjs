'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {inspectLayout}=require('../trending-20-2026-12/ux-audit.cjs');
const root=path.resolve(__dirname,'../..'),output=path.join(__dirname,'additional-journeys.json');
const sizes=[[1280,720],[320,568],[568,320],[768,1024]],langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const report=fs.existsSync(output)?JSON.parse(fs.readFileSync(output,'utf8')):{date:'2026-12-05',ruleVersion:'v2.1',method:'Browser mouse, keyboard and emulated touch. Read-only planning; no gameplay state injection or clock acceleration. Audio excluded by user.',games:[]};
const save=()=>fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
function feedback(code,guess){let exact=0,near=0,a=[];for(let i=0;i<4;i++){if(code[i]===guess[i])exact++;else a.push(code[i]);}for(let i=0;i<4;i++)if(code[i]!==guess[i]){const n=a.indexOf(guess[i]);if(n>=0){near++;a.splice(n,1);}}return exact*5+near;}
const tasks={
 'color-code':async({p,act,shot,matrix,r})=>{
  const all=Array.from({length:1296},(_,n)=>Array.from({length:4},(_,i)=>Math.floor(n/6**i)%6));
  const guess=async a=>{for(let i=0;i<4;i++){await act(p.locator('.row.current .slot').nth(i));await act(p.locator('#palette .stamp').nth(a[i]));}await act('#submit');return (await p.locator('.feedback').allTextContents()).filter(Boolean).at(-1).match(/\d/g).map(Number);};
  await act('#submit');assert.match(await p.locator('#status').innerText(),/填|四|空/);await matrix('incomplete');
  for(let round=0;round<3;round++){
   if(round)await act('#submit');await p.setViewportSize({width:sizes[round][0],height:sizes[round][1]});r.touch=round>0;
   let candidates=all,code=0,trace=[];
   for(let n=0;n<8;n++){
    let choice=round===1?candidates[0]:n===0?[0,0,1,1]:null;
    if(!choice){let best=Infinity;for(const g of candidates){const buckets={};for(const c of candidates){const f=feedback(c,g);buckets[f]=(buckets[f]||0)+1;}const worst=Math.max(...Object.values(buckets));if(worst<best){best=worst;choice=g;}}}
    const [exact,near]=await guess(choice);code=exact*5+near;trace.push({guess:choice,exact,near});if(exact===4)break;
    candidates=candidates.filter(c=>feedback(c,choice)===code);assert(candidates.length>0);if(n===0&&round===0){await shot('feedback');await matrix('feedback');}
   }
   assert.equal(code,20,'feedback-only solver must win within eight guesses');r.rounds.push({round:round+1,strategy:round===1?'first consistent candidate':'minimax remaining candidates',trace,answer:trace.at(-1).guess});await shot('won-'+round);if(round===2)await matrix('win');
  }
  await act('#submit');for(let n=0;n<8;n++){await guess([0,0,0,0]);if(await p.locator('.row.current').count()===0)break;}await shot('repeated-guess-result');r.checks.push('Three feedback-only solved games with two planning strategies; incomplete guess feedback; deliberate repeated-guess ending; replay');
  await act('#submit');await p.locator('.row.current .slot').first().focus();await p.keyboard.press('2');await p.keyboard.press('Backspace');await act('#help');await matrix('help');await p.keyboard.press('Escape');r.outcomes=3;r.roundsRequired=3;
 },
 'memory-album':async({p,act,shot,matrix,r})=>{
  for(let round=0;round<3;round++){
   const modes=p.locator('#modes button'),count=Number(await modes.nth(round).getAttribute('data-count'));await act(modes.nth(round));await p.setViewportSize({width:sizes[round][0],height:sizes[round][1]});r.touch=round>0;
   const known=new Map(),removed=new Set();let flips=0,misses=0;
   const flip=async i=>{await act(`[data-index="${i}"]`);flips++;const text=await p.locator(`[data-index="${i}"]`).getAttribute('aria-label');const picture=await p.locator(`[data-index="${i}"] .front`).innerHTML();known.set(i,picture);return picture;};
   while(removed.size<count*2&&flips<160){
    const available=Array.from({length:count*2},(_,i)=>i).filter(i=>!removed.has(i));
    let a,b;outer:for(const i of available)for(const j of available)if(j>i&&known.has(i)&&known.get(i)===known.get(j)){a=i;b=j;break outer;}
    if(a===undefined)a=available.find(i=>!known.has(i))??available[0];
    const face=await flip(a);if(b===undefined)b=available.find(i=>i!==a&&known.get(i)===face)??available.find(i=>i!==a&&!known.has(i))??available.find(i=>i!==a);
    const other=await flip(b);if(face===other)removed.add(a).add(b);else misses++;
    if(flips===2&&round===0){await shot('first-pair');}
    await p.waitForTimeout(face===other?570:1190);
   }
   assert.equal(await p.locator('.album-print').count(),count);await shot('album-'+count);if(round===2)await matrix('complete');r.rounds.push({pairs:count,flips,misses,method:'Memory records only after a card is visibly flipped; no concealed-deck peeking'});
  }
  const before=await p.locator('#best').innerText();await p.reload();await act(p.locator('#modes button').nth(2));assert.equal(await p.locator('#best').innerText(),before);await act('#new');await p.locator('.photo').first().focus();await p.keyboard.press('Enter');await p.keyboard.press('ArrowRight');await shot('keyboard');await matrix('playing');await act('#help');await matrix('help');await p.keyboard.press('Escape');r.outcomes=3;r.checks.push('All three board sizes completed; mismatches turn back; matched pairs enter album; record survives reload; new game and keyboard');
 },
 'peg-solitaire':async({p,act,shot,matrix,r})=>{
  const routes=await p.evaluate(()=>PegPuzzles.boards.map(b=>b.route.map(m=>[m.from.name,m.to.name])));
  for(let i=0;i<routes.length;i++){
   await act(`[data-level="${i}"]`);await p.setViewportSize({width:sizes[i%4][0],height:sizes[i%4][1]});r.touch=i>0;
   const initial=await p.locator('#count').innerText();await act('#hint');await shot('hint-'+i);await act(`[data-cell="${routes[i][0][1]}"]`);await act('#undo');assert.equal(await p.locator('#count').innerText(),initial);
   for(const [from,to]of routes[i]){await act(`[data-cell="${from}"]`);await act(`[data-cell="${to}"]`);}assert.equal(await p.locator('.plate').getAttribute('data-state'),'won');await shot('won-'+i);if(i===4)await matrix('win');r.rounds.push({level:i+1,moves:routes[i].length});
  }
  await p.reload();assert.equal(await p.locator('.level.done').count(),5);await act('#help');await matrix('help');await p.keyboard.press('Escape');await p.locator('.hole[tabindex="0"]').focus();await p.keyboard.press('Enter');await matrix('playing');await act('#restart');r.outcomes=5;r.checks.push('Five levels completed via real source/destination inputs; each first hint and undo; completion records reload; keyboard');
 },
 'last-ferry':async({p,act,shot,matrix,r})=>{
  const E=require('../../games/last-ferry/puzzles.js');
  await act('#sail');await shot('empty-departure');await matrix('error');
  for(let i=0;i<6;i++){
   if(i)await act('#dialog-body .primary');await p.setViewportSize({width:sizes[i%4][0],height:sizes[i%4][1]});r.touch=i>0;
   const route=E.shortest(E.levels[i]);
   for(const group of route){for(let bit=1;bit<=group;bit<<=1)if(group&bit)await act(`[data-bit="${bit}"]`);await act('#sail');await p.waitForFunction(()=>!document.querySelector('#sail').disabled);}
   await p.locator('#dialog[open]').waitFor();assert.equal(Number(await p.locator('#trips').innerText()),route.length);await shot('arrival-'+i);if(i===5)await matrix('conclusion');r.rounds.push({level:i+1,crossings:route.length,manifests:route});
  }
  await act('#close');await act('#undo');assert(await p.locator('.ticket:not(:disabled)').count()>0);await shot('undo-arrival');await matrix('playing');await act('#help');await matrix('help');await act('#dialog-body .dialog-action');assert.equal(await p.locator('#trips').innerText(),'00');await p.reload();await act('#atlas');assert.equal(await p.locator('.route-list [aria-label]').count(),6);r.outcomes=6;r.checks.push('Six complete ordinary crossing puzzles; empty departure, undo after arrival, restart through help, persistent route badges');
 },
 'woodblock-print':async({p,act,shot,matrix,r})=>{
  const works=await p.evaluate(()=>WoodArt.works.map(w=>({ink:w.ink,start:w.start,blocks:w.blocks.length})));
  for(let i=0;i<4;i++){
   if(i)await act('#next');await p.setViewportSize({width:sizes[i%4][0],height:sizes[i%4][1]});r.touch=i>0;const w=works[i];
   for(let id=0;id<w.blocks;id++){
    await act(`[data-block="${id}"]`);await act(`[data-ink="${w.ink[id]}"]`);
    const [x,y,angle]=w.start[id];for(let n=0;n<Math.abs(x);n++)await act(`[data-dx="${x>0?-1:1}"]`);for(let n=0;n<Math.abs(y);n++)await act(`[data-dx="0"][data-dy="${y>0?-1:1}"]`);for(let n=0;n<Math.abs(angle);n++)await act(`[data-turn="${angle>0?-1:1}"]`);
    if(id===0&&i===0){await shot('aligned');await matrix('playing');}
    await act('#print');if(id===0){await act('#undo');await act('#print');}
   }
   assert.equal(await p.locator('#score').innerText(),'100/100');await shot('edition-'+i);r.rounds.push({work:i+1,score:100,layers:w.blocks});if(i===3)await matrix('result');
  }
  await act('#next');await matrix('gallery');await act('#close');await act('#help');await matrix('help');await act('#close');await p.reload();await act('#collection');assert.equal(await p.locator('[data-work]').count(),4);r.outcomes=4;r.checks.push('Four prints at 100/100 by actual alignment, ink and order controls; layer undo; collection survives reload');
 },
 'post-office-99':async({p,act,shot,matrix,r})=>{
  const levels=await p.evaluate(()=>PostRoutes.levels);
  function solve(l){const walk=(at,via,seq)=>{if(seq.length===l.steps)return at===l.stop&&via===l.via.length?seq:null;for(const edge of l.around[at])if(!edge.closed&&(!(seq.length===l.steps-1)||!l.last||edge.dir===l.last)){const out=walk(edge.to,via+(edge.to===l.via[via]?1:0),[...seq,edge.dir]);if(out)return out;}return null;};return walk(l.start,0,[]);}
  for(let i=0;i<6;i++){
   await p.setViewportSize({width:sizes[i%4][0],height:sizes[i%4][1]});r.touch=i>0;const route=solve(levels[i]);assert(route);
   if(i===0){await act('[data-dir="W"]');await act('#send');await p.waitForTimeout(700);await shot('wrong-route');await act('#erase');}
   for(const dir of route)await act(`[data-dir="${dir}"]`);await act('#send');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('boopland-post99-v1')).delivered);await shot('delivered-'+i);if(i===4){const before=await p.evaluate(()=>localStorage.getItem('boopland-post99-v1'));await p.reload();assert.equal(await p.evaluate(()=>localStorage.getItem('boopland-post99-v1')),before);}if(i===5)await matrix('album');r.rounds.push({letter:i+1,route});if(i<5)await act('#send');
  }
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('boopland-post99-v1')).done),6);await act('#close');await act('#help');await matrix('help');await act('#close');await act('#album');await act(p.locator('.album-item').first());await matrix('playing');await p.keyboard.press('ArrowRight');await p.keyboard.press('Backspace');r.outcomes=6;r.checks.push('All six letters solved via direction stamps and normal animated delivery; wrong path correction, reload, collection, keyboard');
 },
 'fold-cat':async({p,act,shot,matrix,r})=>{
  for(let level=0;level<6;level++){
   await p.setViewportSize({width:sizes[level%4][0],height:sizes[level%4][1]});r.touch=level>0;let folds=0;
   while(folds++<25){await p.waitForFunction(()=>document.querySelector('#dialog').open||!document.querySelector('#hint').disabled);if(await p.locator('#dialog').evaluate(d=>d.open))break;await act('#hint');const hinted=p.locator('.fold.hinted');assert.equal(await hinted.count(),1);if(level===2&&folds===1){await shot('hint');await matrix('playing');}await act(hinted);}
   assert.equal(await p.locator('#dialog').getAttribute('data-kind'),'win');await shot('page-'+level);if(level===5)await matrix('win');r.rounds.push({page:level+1,folds:folds-1,method:'Uses visible in-game hint then actual fold button, no injected progress'});await act(p.locator('#modalActions button').first());
  }
  assert.equal(await p.locator('.page-pick:enabled').count(),6);await matrix('pages');await act(p.locator('#modalActions button').first());await act('#help');await matrix('help');await act(p.locator('#modalActions button').first());await p.reload();r.outcomes=6;r.checks.push('Six sequential pages, visible hints, actual fold controls, normal animation timing and final collection; refresh');
 }
};
Object.assign(tasks,require('./puzzle-routes.cjs')({sizes}));
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const queue=process.argv.slice(2).length?process.argv.slice(2):Object.keys(tasks);
 const worker=async()=>{while(queue.length){const slug=queue.shift(),start=Date.now(),context=await browser.newContext({viewport:{width:1280,height:720},hasTouch:true,reducedMotion:'reduce'}),p=await context.newPage();p.setDefaultTimeout(6000);const dir=path.join(__dirname,'additional',slug);fs.mkdirSync(dir,{recursive:true});const r={slug,startedAt:new Date().toISOString(),checks:[],rounds:[],inputs:0,mouse:0,touchInputs:0,screens:[],matrix:[],errors:[],outcomes:0};p.on('pageerror',e=>r.errors.push(e.message));
 const act=async target=>{const loc=typeof target==='string'?p.locator(target).first():target;if(r.touch){await loc.tap();r.touchInputs++;}else{await loc.click();r.mouse++;}r.inputs++;};
 const shot=async name=>{const file=path.join(dir,name+'.png');await p.screenshot({path:file});r.screens.push(path.relative(root,file).replaceAll('\\','/'));};
 const matrix=async phase=>{const old=p.viewportSize();for(const [width,height]of sizes){await p.setViewportSize({width,height});for(const lang of langs){await p.evaluate(l=>BooplandI18n.setLanguage(l,false),lang);await p.waitForTimeout(50);const d=await p.evaluate(inspectLayout);r.matrix.push({phase,lang,width,height,title:await p.title(),body:(await p.locator('body').innerText()).slice(0,4000),language:d.language,overflowX:Math.max(0,d.document.scrollWidth-width),overflowY:Math.max(0,d.document.scrollHeight-height),keys:d.untranslatedKeys,unreachable:d.controls.filter(c=>c.primary&&(!c.inside||!c.hit)&&!c.ancestors.some(a=>a.canScroll)).map(c=>({text:c.text,inside:c.inside,hit:c.hit}))});if(lang==='zh-CN'||lang==='de')await shot(`${phase}-${lang}-${width}x${height}`);}}await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN',false));await p.setViewportSize(old);};
 try{await p.goto(pathToFileURL(path.join(root,'games',slug,'index.html')).href+'?lang=zh-CN');await shot('entry');await tasks[slug]({p,act,shot,matrix,r,context});const before=await p.evaluate(()=>({storage:JSON.stringify(localStorage),title:document.title}));const other=await context.newPage();await other.goto('about:blank');await p.waitForTimeout(1200);await p.bringToFront();await other.close();assert.equal(await p.title(),before.title);const modalBack=p.locator('dialog[open] a[href*="games.html"]');if(await modalBack.count())await modalBack.first().click();else{if(await p.locator('dialog[open]').count())await p.keyboard.press('Escape');await p.locator('a[href*="games.html"]').first().click();}assert.match(p.url(),/games\.html\?lang=zh-CN$/);assert.deepEqual(r.errors,[]);r.status='passed';r.checks.push('Switch-away/return then language-preserving lobby exit; no page exceptions');}catch(e){r.status='needs-review';r.error=e.stack;try{await shot('failure');}catch{}}finally{r.elapsedMs=Date.now()-start;r.finishedAt=new Date().toISOString();delete r.touch;await context.close();report.games=report.games.filter(g=>g.slug!==slug);report.games.push(r);save();console.log(JSON.stringify({slug,status:r.status,outcomes:r.outcomes,inputs:r.inputs,ms:r.elapsedMs,error:r.error?.split('\n')[0]}));}
 }};await Promise.all([worker(),worker()]);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
