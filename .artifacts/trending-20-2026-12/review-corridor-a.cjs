const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {PNG}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pngjs');
const {finalSnapshot,saveEvidence,base,sha}=require('./review-a-helpers.cjs');
function diff(a,b){let changed=0,x0=Infinity,y0=Infinity,x1=-1,y1=-1;for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){const i=(y*a.width+x)*4;if([0,1,2].some(c=>Math.abs(a.data[i+c]-b.data[i+c])>8)){changed++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}return {changed,bounds:changed?{x:x0,y:y0,width:x1-x0+1,height:y1-y0+1}:null};}
(async()=>{
 const game=finalSnapshot('corridor-anomalies'),E=game.engine,R=require(path.join(game.snapshot,'scene.js'));
 const out=path.join(base,'corridor-scenes-a',game.revision);fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const sceneRows=[],baselines=[],images=[];
 try {
  const page=await browser.newPage({viewport:{width:900,height:540},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  async function render(chapter,id){const svg=R.render(E.scene(chapter,id));await page.setContent('<style>html,body{margin:0;width:900px;height:540px}svg{display:block;width:900px;height:540px}</style>'+svg);const file=path.join(out,id||`baseline-${chapter}`)+'.png';const buffer=await page.screenshot({path:file});images.push({chapter,id,file});return {svg,file,hash:sha(buffer),png:PNG.sync.read(buffer)};}
  for(let chapter=0;chapter<4;chapter++){
   const baseline=await render(chapter,null);baselines[chapter]=baseline;
   const unique=new Set([baseline.hash]);
   for(const anomaly of E.ANOMALIES.filter(a=>a.chapter===chapter)){
    const shot=await render(chapter,anomaly.id),difference=diff(baseline.png,shot.png);
    const duplicate=unique.has(shot.hash);unique.add(shot.hash);
    sceneRows.push({id:anomaly.id,feature:anomaly.feature,declaredRegion:anomaly.region,screenshot:shot.file,...difference,duplicate,passed:difference.changed>0&&!duplicate});
   }
   const chapterImages=images.filter(image=>image.chapter===chapter);
   const html=`<!doctype html><meta charset="utf-8"><style>body{margin:12px;background:#f5f3eb;color:#424c40;font:15px sans-serif}main{display:grid;grid-template-columns:repeat(3,450px);gap:12px}figure{margin:0;border:1px solid #ccd1bd}img{display:block;width:448px;height:269px}figcaption{padding:6px}</style><main>${chapterImages.map(image=>`<figure><img src="${path.basename(image.file)}"><figcaption>${image.id||'BASELINE'}</figcaption></figure>`).join('')}</main>`;
   const file=path.join(out,`chapter-${chapter}.html`);fs.writeFileSync(file,html);
   await page.setViewportSize({width:1400,height:950});await page.goto(pathToFileURL(file).href);await page.screenshot({path:path.join(out,`chapter-${chapter}.png`),fullPage:true});await page.setViewportSize({width:900,height:540});
  }
  assert.equal(errors.length,0,JSON.stringify(errors));
 } finally {await browser.close();}
 const baselineSvg=Array.from({length:4},(_,chapter)=>R.render(E.scene(chapter,null)));
 const visualChoice=s=>R.render(E.view(s).scene)===baselineSvg[s.chapter]?'forward':'back';
 const runs=[];
 for(let seed=1;seed<=24;seed++){
  let s=E.create(seed),decisions=0,restores=0,duplicateRejections=0;
  while(s.phase!=='victory'&&decisions<200){
   if(s.phase==='baseline')s=E.step(s,'begin');
   else if(s.phase==='decision'){
    const view=E.view(s);assert.equal(view.feedback,null);assert.equal(view.scene.chapter,s.chapter);
    const resume=E.restore(E.save(s));assert.equal(resume.recovered,true);assert.equal(resume.corrupt,false);assert.deepEqual(resume.state,s);assert.deepEqual(E.view(resume.state),view);restores++;
    const action=visualChoice(s);s=E.step(resume.state,action);decisions++;assert.equal(s.last.correct,true);
    const before=JSON.stringify(s);assert.throws(()=>E.step(s,action));assert.equal(JSON.stringify(s),before);duplicateRejections++;
   } else if(s.phase==='feedback')s=E.step(s,'next');else throw Error('Unexpected phase '+s.phase);
  }
  assert.equal(s.phase,'victory');assert.equal(s.completed.length,4);assert.equal(s.journal.length,32);assert.equal(s.mistakes,0);
  assert.equal(s.totalRounds,E.REQUIRED*4);assert.equal(decisions,E.REQUIRED*4);assert(decisions>=48);runs.push({seed,decisions,restores,duplicateRejections,journal:s.journal.length});
 }
 let wrong=E.step(E.create(17),'begin');const first=visualChoice(wrong),opposite=first==='back'?'forward':'back';wrong=E.step(wrong,opposite);assert.equal(wrong.streak,0);assert.equal(wrong.correct,0);assert.equal(wrong.mistakes,1);assert.equal(wrong.phase,'feedback');
 const corruptInputs=['{','null','[]','{}',JSON.stringify({version:1,seed:-1,actions:[]}),JSON.stringify({version:1,seed:1,actions:['next']}),JSON.stringify({version:1,seed:1,actions:['begin','begin']}),JSON.stringify({version:1,seed:1,actions:Array(4097).fill('begin')})];
 for(const raw of corruptInputs){const restored=E.restore(raw,91);assert.equal(restored.corrupt,true);assert.equal(restored.recovered,false);assert.deepEqual(restored.state,E.create(91));}
 const result={slug:game.slug,revision:game.revision,sourceUnchanged:game.unchanged(),sceneChecks:sceneRows,renderedAnomalies:sceneRows.length,distinctVisibleAnomalies:sceneRows.filter(s=>s.passed).length,legalCampaignRuns:runs,corruptInputs:corruptInputs.length,wrongChoiceReset:true,visualInspection:'pending; contact sheets must be reviewed manually',passed:sceneRows.every(s=>s.passed)&&game.unchanged()};
 saveEvidence('corridor-rules-a.json',result);console.log(JSON.stringify({slug:game.slug,revision:game.revision,visibleAnomalies:result.distinctVisibleAnomalies,campaigns:runs.length,corruptInputs:corruptInputs.length,sourceUnchanged:result.sourceUnchanged,sceneDirectory:out}));assert(result.passed);
})().catch(error=>{console.error(error);process.exitCode=1;});
