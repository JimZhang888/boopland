'use strict';
const {test,after}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'D:/boopland/.qa/p4art/node_modules/playwright-core');
const E=require('./engine.js'),{makePilot}=require('./solver.cjs'),messages=require('./text.js');
const entry=pathToFileURL(path.join(__dirname,'index.html')).href,KEY='boopland-deep-dig-notebook-v1';
const output=process.env.DEEP_DIG_QA||path.resolve(__dirname,'../../../.qa/upgrade88/deep-dig-notebook');fs.mkdirSync(output,{recursive:true});
let browser;const errors=[];
async function getBrowser(){return browser||=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});}
async function pageFor(viewport={width:1280,height:720},language='en'){
 const context=await(await getBrowser()).newContext({viewport,locale:language==='zh-CN'?'zh-CN':language,hasTouch:viewport.width<600});const page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto(entry+'?lang='+language);await page.waitForSelector('#modal-footer button');return {page,context};
}
const read=page=>page.evaluate(key=>window.DeepDig.deserialize(localStorage.getItem(key)).state,KEY);
async function dig(page,dx,dy,player){
 const {x,y}=player||await read(page);
 const b=await page.locator('#mine').boundingBox(), w=b.width,h=b.height;
 const tile=Math.max(26,Math.min(74,w/(w>700?17:10),h/7.5)),cols=w/tile,rows=h/tile;
 const cx=cols>=E.WIDTH?(E.WIDTH-cols)/2:Math.max(0,Math.min(E.WIDTH-cols,x-cols/2+.5));
 const cy=Math.max(-2,Math.min(E.HEIGHT-rows+2.1,y-rows*.44));
 await page.mouse.click(b.x+(x+dx+.5-cx)*tile,b.y+(y+dy+.5-cy)*tile);
}
async function begin(page){await page.locator('#modal-footer button').first().click();}
async function checkBox(page,selector){const b=await page.locator(selector).boundingBox();assert(b,'Missing '+selector);const vp=page.viewportSize();assert(b.x>=-.5&&b.y>=-.5&&b.x+b.width<=vp.width+.5&&b.y+b.height<=vp.height+.5,selector+' outside '+JSON.stringify({b,vp}));}
async function assertFit(page){const r=await page.evaluate(()=>({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight}));assert(r.sw<=r.w+1&&r.sh<=r.h+1,'Page overflow '+JSON.stringify(r));}
test('Chinese and German first-run/play layouts fit mobile portrait, short landscape, tablet and desktop',async()=>{
 for(const viewport of [{width:320,height:568},{width:568,height:320},{width:1280,height:720},{width:768,height:1024}])for(const lang of ['zh-CN','de']){
  const {page,context}=await pageFor(viewport,lang);await assertFit(page);await checkBox(page,'.modal-back');await checkBox(page,'#modal-footer button:first-child');assert.equal(await page.title(),messages[lang].title);
  await page.screenshot({path:path.join(output,`${lang}-${viewport.width}-intro.png`)});await begin(page);
  for(const selector of ['.back','#energy','#bag','#goal','#mine','#return','#cell','#camp','#route'])await checkBox(page,selector);
  const overlaps=await page.evaluate(()=>{const a=document.querySelector('#goal').getBoundingClientRect(),b=document.querySelector('.controls').getBoundingClientRect();return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;});assert(!overlaps,'Goal overlaps controls');
  for(let n=0;n<6;n++)await dig(page,0,1);const s=await read(page);assert(s.dug>0&&s.energy<32);assert.equal(await page.locator('#energy').textContent(),s.energy+'/32');
  await assertFit(page);await page.screenshot({path:path.join(output,`${lang}-${viewport.width}-play.png`)});
  await page.locator('#camp').click();assert.equal(await page.locator('#notice').textContent(),messages[lang].campOnly);
  await page.locator('#return').click();await page.locator('#camp').click();await checkBox(page,'#modal-footer button:first-child');await page.screenshot({path:path.join(output,`${lang}-${viewport.width}-shop.png`)});
  await context.close();
 }
});
test('all language titles, modal labels and lobby links are localized',async()=>{
 for(const lang of Object.keys(messages)){
  const {page,context}=await pageFor({width:568,height:320},lang);assert.equal(await page.title(),messages[lang].title);assert.equal(await page.locator('#modal-title').textContent(),messages[lang].helpTitle);assert((await page.locator('.back').getAttribute('href')).endsWith('games.html?lang='+lang));
  await begin(page);await page.locator('#goal').click();await checkBox(page,'#modal-footer button:first-child');assert((await page.locator('#modal-body').textContent()).includes(messages[lang].goal11));await context.close();
 }
});
test('distant clicks and taps leave the miner at the same size and facing',async()=>{
 const {page,context}=await pageFor({width:320,height:568});await begin(page);
 const mine=page.locator('#mine'),b=await mine.boundingBox(),tile=b.width/10;
 await mine.evaluate(canvas=>{
  const ctx=canvas.getContext('2d'),drawImage=ctx.drawImage;
  ctx.drawImage=function(image,...args){
   if(image.src.endsWith('/miner.webp')){
    const {a,d}=this.getTransform();
    canvas.dataset.minerScale=String(a/d);
   }
   return drawImage.call(this,image,...args);
  };
 });
 for(const direction of [1,-1]){
  await page.keyboard.press(direction===1?'ArrowRight':'ArrowLeft');
  const state=await read(page);
  assert.equal(await mine.getAttribute('data-miner-scale'),String(direction));
  for(const dx of [2*direction, -3*direction]){
   const x=b.x+b.width/2+dx*tile,y=b.y+3.5*tile;
   if(Math.abs(dx)===2)await page.mouse.click(x,y);else await page.touchscreen.tap(x,y);
   assert.equal(await page.locator('#notice').textContent(),messages.en.adjacent);
   assert.equal(await mine.getAttribute('data-miner-scale'),String(direction));
   assert.deepEqual(await read(page),state);
  }
 }
 await context.close();
});
test('holding an adjacent rock stops when that rock breaks',async()=>{
 const {page,context}=await pageFor({width:320,height:568});await begin(page);
 const b=await page.locator('#mine').boundingBox(),tile=b.width/10;
 const cdp=await context.newCDPSession(page);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+3.5*tile}]});
 await page.waitForFunction(k=>DeepDig.deserialize(localStorage.getItem(k)).state.y===1,KEY,{timeout:3000});
 const s=await read(page);
 assert.ok(s.turns>1);
 await page.waitForTimeout(350);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 assert.deepEqual(await read(page),s);
 await context.close();
});
test('actual touch, keyboard, pause, reload, restart and storage fallback work',async()=>{
 const {page,context}=await pageFor({width:320,height:568},'de');await begin(page);
 const tap=await page.evaluate(()=>{const c=document.getElementById('mine'),b=c.getBoundingClientRect(),tile=Math.max(29,Math.min(48,b.width/10,b.height/7.5)),cols=b.width/tile,rows=b.height/tile,cx=Math.max(0,Math.min(19-cols,9-cols/2+.5)),cy=Math.max(-2,Math.min(65-rows+1,-rows*.43));return {x:b.x+(9.5-cx)*tile,y:b.y+(1.5-cy)*tile};});
 await page.touchscreen.tap(tap.x,tap.y);let s=await read(page);assert.equal(s.turns,1);assert.equal(s.energy,31);
 await page.keyboard.press('ArrowDown');await page.locator('#pause').click();s=await read(page);await page.keyboard.press('ArrowDown');assert.deepEqual(await read(page),s);await begin(page);
 await page.keyboard.press('ArrowDown');s=await read(page);await page.reload();await begin(page);assert.deepEqual(await read(page),s);
 await page.locator('#restart').click();await page.locator('#modal-footer button').last().click();assert.deepEqual(await read(page),E.newGame());
 await page.addInitScript(key=>localStorage.setItem(key,'corrupt'),KEY);await page.reload();assert((await page.locator('#modal-body').textContent()).includes(messages.de.saveBroken));await begin(page);assert.deepEqual(await read(page),E.newGame());
 await context.close();
 const blocked=await(await getBrowser()).newContext({viewport:{width:568,height:320}});await blocked.addInitScript(()=>{Storage.prototype.getItem=function(){throw Error('Blocked');};Storage.prototype.setItem=function(){throw Error('Blocked');};});const p=await blocked.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(entry+'?lang=en');assert((await p.locator('#modal-body').textContent()).includes(messages.en.saveOff));await begin(p);await dig(p,0,1,{x:9,y:0});assert.equal(await p.locator('#energy').textContent(),'31/32');await blocked.close();
});
test('real browser completes the entire campaign by replaying legal controls and purchases',async()=>{
 const {log,state:expected}=makePilot(E.DEFAULT_SEED,{record:true}).run();const {page,context}=await pageFor();await begin(page);
 for(let i=0;i<log.length;i++){
  const a=log[i];if(a.type==='step'){
   const direction=a.dx===1?'ArrowRight':a.dx===-1?'ArrowLeft':a.dy===1?'ArrowDown':'ArrowUp';
   if(i%11===0)await dig(page,a.dx,a.dy);else await page.keyboard.press(direction);
  }else if(a.type==='upgrade'){await page.locator('#camp').click();await page.locator(`[data-gear="${a.gear}"]`).click();await begin(page);}
  else if(a.type==='return')await page.locator('#return').click();else if(a.type==='cell')await page.locator('#cell').click();else if(a.type==='rescue')await begin(page);
  if(i%100===0)await assertFit(page);
  if([250,450,650].includes(i))await page.screenshot({path:path.join(output,'expedition-'+i+'.png')});
 }
 const state=await read(page);assert.deepEqual(state,expected);assert.equal(await page.locator('#modal-title').textContent(),messages.en.winTitle);await checkBox(page,'#modal-footer button:first-child');await page.screenshot({path:path.join(output,'completed-campaign.png')});
 await page.reload();await begin(page);assert.equal(await page.locator('#modal-title').textContent(),messages.en.winTitle);assert.equal((await read(page)).completed,12);
 for(const [viewport,language]of [[{width:320,height:568},'de'],[{width:568,height:320},'zh-CN']]){await page.setViewportSize(viewport);await page.evaluate(lang=>window.BooplandI18n.setLanguage(lang),language);await checkBox(page,'#modal-footer button:first-child');await checkBox(page,'#modal-footer button:last-child');await assertFit(page);await page.screenshot({path:path.join(output,language+'-'+viewport.width+'-ending.png')});assert.equal((await read(page)).completed,12);}await context.close();
});
test('a genuinely exhausted expedition shows rescue and returns safely on small screens',async()=>{
 const exhausted=E.newGame();while(exhausted.phase==='playing'){const r=E.perform(exhausted,{type:'step',dx:0,dy:1});assert(r.ok);}assert.equal(exhausted.phase,'stranded');
 for(const [viewport,lang]of [[{width:320,height:568},'zh-CN'],[{width:568,height:320},'de']]){
  const {page,context}=await pageFor(viewport,lang);await page.addInitScript(({key,save})=>localStorage.setItem(key,save),{key:KEY,save:E.serialize(exhausted)});await page.reload();await begin(page);assert.equal(await page.locator('#modal-title').textContent(),messages[lang].lossTitle);await checkBox(page,'#modal-footer button:first-child');await page.screenshot({path:path.join(output,lang+'-'+viewport.width+'-rescue.png')});await begin(page);const s=await read(page);assert.equal(s.phase,'playing');assert.equal(s.y,0);assert.equal(s.rescues,1);assert.deepEqual(s.hp,exhausted.hp);assert.equal(s.lost.length,Math.floor(exhausted.bag.length/2));await context.close();
 }
});
test('static HTTP serves the same game without missing files or console errors',async()=>{
 const root=path.resolve(__dirname,'../..'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'};
 const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(file,(err,data)=>{res.writeHead(err?404:200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(err?'Not found':data);});});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const context=await(await getBrowser()).newContext(),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));const failed=[];page.on('response',r=>{if(r.status()>=400)failed.push(r.url());});await page.goto(`http://127.0.0.1:${server.address().port}/games/deep-dig-notebook/index.html?lang=fr`);await begin(page);await page.keyboard.press('ArrowDown');assert.equal(await page.locator('#energy').textContent(),'31/32');await context.close();await new Promise(r=>server.close(r));assert.deepEqual(failed,[]);assert.deepEqual(errors,[]);console.log('Screenshots: '+output);
});
after(async()=>{await browser?.close();});
