const fs=require('node:fs'),assert=require('node:assert/strict');
const E=require('../../games/paper-2048/engine.js');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const rotations=[[1920,1080],[320,568],[568,320],[1280,720],[320,568],[568,320]];
const initial={board:[131072,2,4,8,4,8,16,32,2,4,0,0,0,0,0,0],score:999999996,moves:1000000,stage:3,seed:12345,undo:null};
const report={startedAt:new Date().toISOString(),browser:'Isolated headless Chrome via Playwright',languages,rotations,fixture:initial,before:JSON.parse(fs.readFileSync(`${__dirname}/2048-score-resize-before.json`,'utf8')),cases:[],fixes:[{file:'games/paper-2048/game.js',change:'Disable tile transitions only while resolving responsive board dimensions, then immediately restore normal move transitions.'},{file:'games/paper-2048/style.css',change:'Scoped resize transition override; put long-score labels above their values in portrait layouts so translated labels do not split nine-digit scores.'}],limitations:['Desktop Chromium with emulated touch capability; no physical devices, Safari or Firefox.','Large-score fixtures are valid saved states, not a claim that one million moves were manually played.']};
const save=()=>fs.writeFileSync(`${__dirname}/2048-score-fixes.json`,JSON.stringify(report,null,2)+'\n');
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{for(const lang of languages){const context=await browser.newContext({viewport:{width:1280,height:720},hasTouch:true}),page=await context.newPage(),r={lang,resizeChecks:[],interactions:[],errors:[]};page.on('pageerror',e=>r.errors.push(e.message));
 try{
  await page.goto(`file:///D:/boopland/boopland/games/paper-2048/index.html?lang=${lang}`);await page.evaluate(s=>localStorage.setItem('boopland-paper-2048-v1',s),E.serialize(initial,initial.score));await page.reload();await page.waitForTimeout(80);
  await page.evaluate(()=>{
   window.captureScoreResize=()=>new Promise(resolve=>{
    const frames=[];let started;
    window.addEventListener('resize',()=>{
     const sample=()=>{
      if(started===undefined)started=performance.now();const elapsed=performance.now()-started;
      const board=document.querySelector('#board').getBoundingClientRect();
      const rects=[...document.querySelectorAll('.score-paper,.back-link,.actions button,.direction-controls button,#board')].map(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{id:e.id||e.className,x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,hit:!!hit&&(hit===e||e.contains(hit))};});
      const scores=[...document.querySelectorAll('.score-paper strong')].map(e=>{const range=document.createRange();range.selectNodeContents(e);const box=e.parentElement.getBoundingClientRect();return {value:e.textContent,lines:range.getClientRects().length,contained:[...range.getClientRects()].every(r=>r.left>=box.left&&r.right<=box.right)};});
      const tiles=[...document.querySelectorAll('.tile')].map(e=>{const r=e.getBoundingClientRect();return {value:e.textContent,x:r.x,y:r.y,right:r.right,bottom:r.bottom};});
      frames.push({elapsed,width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,board:board.toJSON(),rects,scores,tiles});
      if(frames.length<8||elapsed<160)requestAnimationFrame(sample);else resolve(frames);
     };requestAnimationFrame(sample);
    },{once:true});
   });
  });
  async function resize(width,height,phase){
   await page.evaluate(()=>{window.pendingScoreResize=captureScoreResize();});await page.setViewportSize({width,height});const frames=await page.evaluate(()=>pendingScoreResize);
   for(const [i,f]of frames.entries()){
    assert(f.scrollWidth<=width&&f.scrollHeight<=height,`${phase} frame ${i}: document ${f.scrollWidth}x${f.scrollHeight}`);
    for(const box of f.rects){assert(box.x>=-.5&&box.y>=-.5&&box.right<=width+.5&&box.bottom<=height+.5,`${phase} frame ${i}: ${box.id} clipped`);assert(box.hit,`${phase} frame ${i}: ${box.id} covered`);if(/direction|undo|new-game|help/.test(box.id))assert(box.width>=44&&box.height>=44,'primary control below 44px');}
    for(const score of f.scores){assert.equal(score.lines,1,`${lang} ${phase} score wraps`);assert(score.contained,`${lang} ${phase} score extends past card`);}
    for(const tile of f.tiles)assert(tile.x>=f.board.left-1&&tile.y>=f.board.top-1&&tile.right<=f.board.right+1&&tile.bottom<=f.board.bottom+1,`${phase} frame ${i}: tile ${tile.value} outside board`);
   }
   r.resizeChecks.push({phase,width,height,frames});
  }
  for(const [width,height]of rotations){await resize(width,height,'rotation');if((lang==='de'&&width===320)||(lang==='fr'&&height===320)||(lang==='zh-CN'&&width===1280))await page.screenshot({path:`${__dirname}/2048-score-${lang}-${width}x${height}-after.png`});}
  const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('boopland-paper-2048-v1')).game);assert.deepEqual(before,initial);
  const expected=E.move(before,'right');assert(expected.changed);const point=await page.locator('[data-direction="right"]').boundingBox();await page.mouse.click(point.x+point.width/2,point.y+point.height/2);
  const animated=await page.locator('.tile').evaluateAll(nodes=>nodes.some(e=>e.getAnimations().some(a=>a.transitionProperty==='transform')));assert(animated,'normal gameplay retains a real tile movement transition');
  await resize(320,568,'rotation during real move');await page.waitForTimeout(30);const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('boopland-paper-2048-v1')).game);assert.deepEqual(after,expected.game);r.interactions.push('Real direction click retains movement animation and matches the engine after rotation during the move.');
  await page.waitForFunction(()=>!document.querySelector('#undo').disabled);const undo=await page.locator('#undo').boundingBox();await page.mouse.click(undo.x+undo.width/2,undo.y+undo.height/2);await page.waitForTimeout(50);assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('boopland-paper-2048-v1')).game),initial);r.interactions.push('Real undo restores the million-move large-score fixture exactly.');
  assert.deepEqual(r.errors,[]);r.passed=true;
 }catch(e){r.passed=false;r.failure=e.message;}finally{await context.close();report.cases.push(r);save();console.log(JSON.stringify({lang,passed:r.passed,failure:r.failure,resizeChecks:r.resizeChecks.length}));}
}}finally{await browser.close();report.finishedAt=new Date().toISOString();report.summary={passed:report.cases.filter(c=>c.passed).length,failed:report.cases.filter(c=>!c.passed).length,resizeChecks:report.cases.reduce((n,c)=>n+c.resizeChecks.length,0),frameChecks:report.cases.reduce((n,c)=>n+c.resizeChecks.reduce((m,x)=>m+x.frames.length,0),0),realInteractionChecks:report.cases.reduce((n,c)=>n+c.interactions.length,0)};save();}
if(report.summary.failed)process.exitCode=1;
})().catch(e=>{report.error=e.stack;save();console.error(e);process.exitCode=1;});
