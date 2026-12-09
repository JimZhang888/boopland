const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),out=[];
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
async function check(slug,fn,init){
 if(process.env.GAMES&&!process.env.GAMES.split(',').includes(slug))return;
 const c=await browser.newContext({viewport:{width:1280,height:720},locale:'zh-CN',reducedMotion:'reduce'}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));if(init)await p.addInitScript(init);
 try{await p.goto(pathToFileURL(path.join(root,'games',slug,'index.html')).href+'?lang=zh-CN');await fn(p);assert.deepEqual(errors,[]);out.push({slug,pass:true});}
 catch(e){out.push({slug,pass:false,error:e.stack,errors});}
 await p.screenshot({path:path.join(__dirname,slug+'-feature.png')}).catch(()=>{});await c.close();console.log(JSON.stringify(out.at(-1)));fs.writeFileSync(path.join(__dirname,'features-browser'+(process.env.GAMES?'-selected':'')+'.json'),JSON.stringify(out,null,2));
}
await check('mirror-lighthouse',async p=>{
 for(let i=6;i<10;i++){
  await p.locator('.chart-choice').nth(i).click();assert.match(await p.locator('#chart-title').innerText(),/挑战/);
  const route=await p.evaluate(i=>{const E=MirrorOptics,m=E.maps[i],a=[];let mask=m.start;for(let n=0;n<15&&!E.trace(m,mask).complete;n++){const c=E.hint(m,mask);a.push(String.fromCharCode(65+c.x)+(c.y+1));mask^=1<<c.index;}return a;},i);
  for(const pos of route)await p.locator('.turn[data-pos="'+pos+'"]').click();assert.equal(await p.locator('.turn:enabled').count(),0);
 }
});
await check('fold-cat',async p=>{
 await p.locator('#pages').click();await p.locator('.page-pick').nth(6).click();
 assert.match(await p.locator('#name').innerText(),/挑战/);
 for(let n=0;n<15;n++){
  if(await p.locator('#dialog').evaluate(e=>e.open))break;
  await p.locator('#hint').click();const hinted=p.locator('#folds .hinted');assert.equal(await hinted.count(),1);await hinted.click();
  await p.waitForFunction(()=>document.querySelector('#dialog').open||!document.querySelector('#hint').disabled,{},{timeout:10000});
 }
 assert.ok(await p.locator('#dialog').evaluate(e=>e.open));
},()=>localStorage.setItem('boopland-fold-cat-folds-v2',JSON.stringify([1,1,1,1,1,1])));
await check('peg-solitaire',async p=>{
 for(let i=5;i<8;i++){
  await p.locator('[data-level="'+i+'"]').click();assert.match(await p.locator('#levelName').innerText(),/挑战/);
  const route=await p.evaluate(i=>PegPuzzles.boards[i].route.map(m=>[m.from.name,m.to.name]),i);
  for(const [from,to]of route){await p.locator('[data-cell="'+from+'"]').click();await p.locator('[data-cell="'+to+'"]').click();}
  assert.ok(await p.locator('[data-level="'+i+'"] ').evaluate(e=>e.classList.contains('done')));
 }
});
await check('last-ferry',async p=>{
 for(let n=0;n<7;n++){
  if(await p.locator('#quality-hint').isDisabled())break;
  await p.locator('#quality-hint').click();await p.locator('#sail').click();await p.waitForTimeout(1000);
 }
 assert.ok(await p.locator('#quality-hint').isDisabled());assert.match(await p.locator('#message').innerText(),/辅助/);
 assert.equal(await p.evaluate(()=>localStorage.getItem('boopland-last-ferry-best-v1')),null);
});
await check('post-office-99',async p=>{
 for(let i=0;i<3;i++)await p.locator('#quality-hint').click();assert.equal(await p.locator('#n-stamps').innerText(),'3 / 3');
 await p.locator('#send').click();await p.waitForTimeout(2000);assert.ok(await p.locator('#status').evaluate(e=>e.classList.contains('success')));
});
await check('clockmakers-bench',async p=>{
 await p.locator('#quality-hint').click();assert.equal(await p.locator('#parts .quality-hint').count(),1);await p.locator('#parts .quality-hint').click();
 await p.locator('#run').click();await p.waitForTimeout(3400);assert.ok(await p.locator('#next').isVisible());
});
await check('pencil-fences',async p=>{
 await p.locator('#quality-hint').click();assert.ok(await p.locator('#undo').isEnabled());await p.locator('#undo').click();assert.ok(await p.locator('#undo').isDisabled());
});
await check('memory-album',async p=>{
 await p.locator('#quality-preview').click();assert.equal(await p.locator('#flips').innerText(),'4');assert.equal(await p.locator('#board .up').count(),12);
 await p.waitForTimeout(2400);assert.equal(await p.locator('#board .up').count(),0);assert.ok(await p.locator('#quality-preview').isDisabled());
 await p.locator('#new').click();assert.ok(await p.locator('#quality-preview').isEnabled());assert.equal(await p.locator('#flips').innerText(),'0');
});
await check('tangram-landscapes',async p=>{
 const piece=p.locator('.tan[data-id="0"]');await piece.click();const before=await piece.getAttribute('transform');await p.keyboard.press('ArrowRight');const moved=await piece.getAttribute('transform');assert.notEqual(before,moved);await p.locator('#quality-undo').click();assert.equal(await piece.getAttribute('transform'),before);
});
await check('shadow-theatre',async p=>{
 await p.locator('#screen').focus();await p.keyboard.press('ArrowRight');await p.locator('#quality-undo').click();assert.ok(await p.locator('#screen').isVisible());
});
await check('hillside-inn',async p=>{
 await p.locator('#quality-forecast').click();assert.equal(await p.locator('#sheetBody .guestRow').count(),5);await p.locator('#dismiss').click();
 await p.locator('#card-sora').click();assert.equal(await p.locator('#rooms small').count(),6);await p.locator('#room-203').click();assert.match(await p.locator('#room-203').innerText(),/山岚/);
});
await check('elevator-dispatch',async p=>{
 await p.locator('#quality-hint').click();const b=p.locator('#keys .quality-hint');assert.equal(await b.getAttribute('value'),'1');await b.click();await p.waitForTimeout(1500);assert.notEqual(await p.locator('#capacity').innerText(),'0 / 4');
});
await check('school-goalkeeper',async p=>{
 await p.locator('#action').click();await p.waitForTimeout(3700);assert.ok(await p.locator('#quality-retry').isEnabled());await p.locator('#quality-retry').click();assert.equal(await p.locator('#counter').innerText(),'1 / 10');assert.ok(await p.locator('#quality-retry').isDisabled());
});
await check('gusu-hidden-objects',async p=>{
 assert.equal(await p.locator('#total').innerText(),'2 / 8');await p.reload();assert.equal(await p.locator('#total').innerText(),'2 / 8');
},()=>{if(!localStorage.getItem('boopland-gusu-progress-v2'))localStorage.setItem('boopland-gusu-progress-v2',JSON.stringify({found:['fan','cup'],umbrella:true,tray:true,selected:'pin',camera:{x:500,y:400,zoom:1.2}}));});
await check('woodblock-print',async p=>{
 const before=await p.locator('#live').getAttribute('transform');for(let n=0;n<6&&await p.locator('#print').isVisible();n++){await p.locator('#print').click();await p.waitForTimeout(150);}await p.locator('#retry').click();assert.notEqual(await p.locator('#live').getAttribute('transform'),before);await p.locator('#surface').focus();await p.keyboard.press('ArrowRight');assert.ok(await p.locator('#live').isVisible());
});
await check('old-driver',async p=>{const start=p.locator('#primary-action');if(await start.isVisible())await start.click();await p.keyboard.down('ArrowUp');await p.waitForTimeout(450);await p.keyboard.up('ArrowUp');await p.keyboard.down('ArrowRight');await p.waitForTimeout(200);await p.keyboard.up('ArrowRight');});
await check('paper-flight',async p=>{await p.locator('#start').click();await p.keyboard.down('ArrowLeft');await p.waitForTimeout(350);await p.keyboard.up('ArrowLeft');await p.locator('#erase').click();assert.equal(await p.locator('#erasers').innerText(),'1');});
await check('one-cast',async p=>{await p.locator('#action').click();await p.waitForSelector('#bite-callout:not([hidden])',{timeout:8000});await p.locator('#action').click();assert.equal(await p.locator('#caught').innerText(),'1');});
await check('slalom-sketch',async p=>{await p.locator('#go').click();await p.waitForTimeout(250);assert.ok(await p.locator('#pause').isEnabled());await p.locator('#pause').click();await p.locator('#resume').click();},()=>localStorage.setItem('boopland-slalom-sketch-v1-meadow-trail',JSON.stringify([{x:0,y:0,angle:0,time:0},{x:0,y:100,angle:0,time:2}])));
await check('nantong-changpai',async p=>{await p.locator('#modal-content .primary').click();assert.ok(await p.locator('#hand .face-caption').count()>0);await p.locator('#hand .card').first().click();assert.ok(await p.locator('#hand .selected').count()>0);});
await check('kite-on-the-wind',async p=>{await p.locator('#start').click();await p.keyboard.down('ArrowUp');await p.waitForTimeout(450);await p.keyboard.up('ArrowUp');await p.locator('#pause').click();assert.ok(await p.locator('#sheetTitle').isVisible());});
await check('woodland-shutter',async p=>{await p.locator('#shoot').click();assert.ok(await p.locator('#shoot').isVisible());});
await check('tightrope-walk',async p=>{
 await p.locator('#start').click();await p.waitForTimeout(300);await p.locator('#pause').click();assert.ok(await p.locator('#quality-retry').isVisible());await p.locator('#quality-retry').click();assert.ok(await p.locator('#quality-retry').isHidden());
 // Accelerate the real simulation with a balancing controller to inspect the result UI.
 await p.evaluate(()=>{const step=RopeWalk.step;RopeWalk.step=s=>{for(let i=0;i<120&&s.status==='walking';i++)step(s,Math.max(-1,Math.min(1,(-s.angle*4-s.velocity*4-RopeWalk.weather(s).force)/66)));};});
 await p.waitForFunction(()=>document.querySelector('#sheet').dataset.mode==='crossed');assert.match(await p.locator('#results small').innerText(),/最佳/);assert.ok(Number(await p.evaluate(()=>localStorage.getItem('boopland-tightrope-best-0')))>0);
 await p.setViewportSize({width:568,height:320});await p.waitForTimeout(100);
 for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
  await p.evaluate(lang=>BooplandI18n.setLanguage(lang,false),lang);
  for(const viewport of [{width:568,height:320},{width:320,height:568}]){
   await p.setViewportSize(viewport);await p.waitForTimeout(60);
   const clipped=await p.evaluate(()=>{const panel=document.querySelector('#panel').getBoundingClientRect();return [...document.querySelectorAll('.panel-actions button')].some(e=>{const r=e.getBoundingClientRect();return r.bottom>panel.bottom||r.top<panel.top||r.left<panel.left||r.right>panel.right;});});assert.ok(!clipped,lang+': result actions clipped');
  }
 }
 await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN',false));await p.setViewportSize({width:568,height:320});await p.waitForTimeout(100);
 await p.screenshot({path:path.join(__dirname,'tightrope-result-landscape.png')});
 await p.locator('#quality-retry').click();
});
await check('tidepool-journal',async p=>{await p.locator('.spot').first().click();await p.locator('.tool').first().click();assert.ok(await p.locator('#spots').isVisible());});
await browser.close();process.exitCode=out.some(r=>!r.pass)?1:0;
})().catch(e=>{console.error(e);process.exitCode=1;});
