const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..');
const result={startedAt:new Date().toISOString(),status:'running',engine:'real headless Google Chrome Canvas 2D',viewport:{width:1280,height:720},
  productionFilesChanged:false,method:'The served game.js response receives a transient test hook exposing closure state. Original Canvas drawing, Path2D, hit testing, scoring and UI event handlers are unchanged. State injection is explicitly distinguished from Playwright mouse/keyboard input.',
  scenes:[],errors:[],limits:['Desktop mouse/keyboard only; no physical touch device verification.','Goals for acts 2–6 are injected into the original actor state; those acts are not claimed to be manually solved with pointers.']};
const hook=`
  window.__shadowQA = {
    snapshot() {
      const actual=pixels(actors),score=compareShadowMasks(targetPixels,targetCount,actual);
      const box=screen.getBoundingClientRect();
      return {sceneIndex,actors:actors.map(a=>({...a})),goals:scenes[sceneIndex].pieces.map(p=>pose(p.kind,p.goal)),
        selected,solved,matched,held:held?{...held}:null,targetCount,score,mapping:{...mapping},screen:{x:box.x,y:box.y,width:box.width,height:box.height},
        bounds:actors.map(worldBox),targetBox:{...targetBox},maskBytes:actual.length,
        coverageText:$('coverage').textContent,spillText:$('spill').textContent,successVisible:!$('success').hidden};
    },
    setGoalState(dx=0,dy=0) {
      actors=scenes[sceneIndex].pieces.map(p=>pose(p.kind,p.goal));
      actors.forEach(a=>{a.x+=dx;a.y+=dy;confine(a);});
      checkDirty=true;updateControls();measure();redraw();
    },
    hitPoint(id) {
      const actor=actors[id];
      for(let radius=0;radius<=50;radius+=5) for(let angle=0;angle<Math.PI*2;angle+=Math.PI/8){
        const p={x:actor.x+Math.cos(angle)*radius,y:actor.y+Math.sin(angle)*radius};
        if(hit(actor,p))return p;
      }
      return {x:actor.x,y:actor.y};
    }
  };
`;
let browser;
function finiteNumbers(obj){for(const value of Object.values(obj)){if(typeof value==='number')assert.ok(Number.isFinite(value));else if(value&&typeof value==='object')finiteNumbers(value);}}
(async()=>{
  browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu']});
  const page=await browser.newPage({viewport:result.viewport,deviceScaleFactor:1});
  page.on('pageerror',e=>result.errors.push(e.stack||String(e)));
  page.on('console',m=>{if(m.type()==='error')result.errors.push(m.text());});
  await page.route('**/games/shadow-theatre/game.js',async route=>{
    const original=fs.readFileSync(path.join(root,'games/shadow-theatre/game.js'),'utf8');
    assert.ok(original.includes('  openScene(0);'));
    await route.fulfill({status:200,contentType:'application/javascript',body:original.replace('  openScene(0);',hook+'\n  openScene(0);')});
  });
  await page.goto('http://127.0.0.1:8765/games/shadow-theatre/index.html?lang=zh-CN',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>window.__shadowQA&&window.__shadowQA.snapshot().mapping.k>0);
  const snapshot=()=>page.evaluate(()=>window.__shadowQA.snapshot());
  const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  async function drag(id,dx,dy){
    await page.locator('#cast button').nth(id).click();await frame();
    const before=await snapshot(),p=await page.evaluate(id=>window.__shadowQA.hitPoint(id),id);
    const x=before.screen.x+before.mapping.x+p.x*before.mapping.k;
    const y=before.screen.y+before.mapping.y+p.y*before.mapping.k;
    await page.mouse.move(x,y);await page.mouse.down();
    await page.mouse.move(x+dx*before.mapping.k,y+dy*before.mapping.k,{steps:10});await page.mouse.up();await frame();
    return{before,after:await snapshot()};
  }
  async function injectGoalAndCheck(){
    await page.evaluate(()=>window.__shadowQA.setGoalState());await frame();
    const state=await snapshot();assert.equal(state.score.coverage,1);assert.equal(state.score.spill,0);assert.equal(state.score.matched,true);
    await page.locator('#screen').dispatchEvent('keyup',{key:'ArrowRight'});await frame();
    const done=await snapshot();assert.equal(done.solved,true);assert.equal(done.successVisible,true);return done;
  }
  for(let i=0;i<6;i++){
    const initial=await snapshot();assert.equal(initial.sceneIndex,i);assert.equal(initial.solved,false);assert.equal(initial.successVisible,false);assert.ok(initial.targetCount>0);assert.equal(initial.score.matched,false);finiteNumbers(initial);
    const row={act:i+1,pieces:initial.actors.length,targetOpaquePixels:initial.targetCount,initialScore:initial.score,steps:[]};
    const moved=await drag(0,12,8);
    assert.equal(moved.after.selected,0);assert.ok(Math.hypot(moved.after.actors[0].x-initial.actors[0].x,moved.after.actors[0].y-initial.actors[0].y)>5);
    assert.equal(moved.after.held,null);row.steps.push({type:'real Playwright mouse',action:'Select actor, drag original Canvas hit point by 12/8 world units, release pointer capture',passed:true});
    await page.locator('#reset').click();await frame();let reset=await snapshot();assert.deepEqual(reset.actors,initial.actors);assert.equal(reset.solved,false);
    if(i===0){
      for(let id=0;id<initial.actors.length;id++){
        const now=await snapshot();const goal=now.goals[id],a=now.actors[id];await drag(id,goal.x-a.x,goal.y-a.y);
      }
      const pointerWin=await snapshot();assert.equal(pointerWin.solved,true);assert.equal(pointerWin.score.coverage,1);assert.equal(pointerWin.score.spill,0);
      row.steps.push({type:'real Playwright mouse',action:'Complete act 1 entirely through two original Canvas drags',passed:true,score:pointerWin.score});
      await page.locator('#reset').click();await frame();
    }
    await page.evaluate(()=>window.__shadowQA.setGoalState(-120,0));await frame();
    const wrong=await snapshot();finiteNumbers(wrong);assert.equal(wrong.score.matched,false);
    await page.locator('#screen').dispatchEvent('keyup',{key:'ArrowRight'});await frame();assert.equal((await snapshot()).solved,false);
    row.steps.push({type:'test-injected legal actor positions + original keyup handler',action:'Offset target poses by -120 world units; original Canvas raster scoring rejects incorrect silhouettes',passed:true,score:wrong.score});
    const won=await injectGoalAndCheck();finiteNumbers(won);
    assert.deepEqual(won.actors,won.goals);assert.equal(won.coverageText,'100%');assert.equal(won.spillText,'0%');
    row.steps.push({type:'test-injected target poses + original keyup handler',action:'All authored goal poses rasterize to 100% coverage / 0% spill and show victory',passed:true,score:won.score});
    await page.locator('#screen').focus();await page.keyboard.press('ArrowLeft');await frame();assert.deepEqual((await snapshot()).actors,won.actors);
    await page.locator('#reset').click();await frame();reset=await snapshot();assert.deepEqual(reset.actors,initial.actors);assert.equal(reset.solved,false);assert.equal(reset.successVisible,false);assert.equal(reset.held,null);finiteNumbers(reset);
    row.steps.push({type:'real Playwright keyboard/button clicks',action:'Victory ignores movement; reset restores every initial actor and clears victory/capture',passed:true});
    await injectGoalAndCheck();
    if(i===5){const png=path.join(__dirname,'shadow-theatre-act6-verified.png');await page.screenshot({path:png});result.screenshot=png;}
    await page.locator('#next').click();await frame();assert.equal((await snapshot()).sceneIndex,(i+1)%6);
    row.steps.push({type:'real Playwright button click',action:i===5?'Finale restarts act 1':'Next button advances exactly one act',passed:true});
    result.scenes.push(row);
  }
  assert.equal(result.errors.length,0);result.status='passed';
})().catch(error=>{result.status='failed';result.failure=error.stack||String(error);process.exitCode=1;}).finally(async()=>{
  if(browser)await browser.close();result.finishedAt=new Date().toISOString();
  fs.writeFileSync(path.join(__dirname,'shadow-browser-results.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify({status:result.status,acts:result.scenes.length,errors:result.errors,failure:result.failure,screenshot:result.screenshot},null,2));
});
