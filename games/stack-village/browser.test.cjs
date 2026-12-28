const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const http=require('node:http');
const E=require('./engine.js');
const {playCampaign}=require('./campaign-solver.cjs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const screenshots=fs.mkdtempSync(path.join(os.tmpdir(),'stack-village-browser-'));
const url=pathToFileURL(path.join(__dirname,'index.html')).href;
let browser;
before(async()=>{browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});});
after(async()=>{await browser?.close();console.log('Screenshots: '+screenshots);});

async function open(viewport,lang='zh-CN',options={}){
  const context=await browser.newContext({viewport,...options}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));
  await page.goto(url+'?lang='+lang);await page.waitForFunction(()=>window.CardValley&&document.querySelector('#modal').open);
  return {context,page,errors};
}
async function inViewport(page,selector){
  const box=await page.locator(selector).boundingBox(),v=page.viewportSize();assert(box,selector+' exists');
  assert(box.x>=-1&&box.y>=-1&&box.x+box.width<=v.width+1&&box.y+box.height<=v.height+1,selector+' remains reachable: '+JSON.stringify(box));
}
async function noPageOverflow(page){const size=await page.evaluate(()=>({w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,vw:innerWidth,vh:innerHeight}));assert(size.w<=size.vw+1&&size.h<=size.vh+1,JSON.stringify(size));}
async function findStack(page,type){
  for(let i=0;i<30;i++){
    const match=page.locator(`.stack[data-type="${type}"]`);if(await match.count())return match.first();
    if(await page.locator('#next').isDisabled())break;await page.locator('#next').click();
  }
  while(!await page.locator('#prev').isDisabled())await page.locator('#prev').click();
  for(let i=0;i<30;i++){const match=page.locator(`.stack[data-type="${type}"]`);if(await match.count())return match.first();if(await page.locator('#next').isDisabled())break;await page.locator('#next').click();}
  throw Error('Missing visible card '+type);
}

for(const viewport of [{width:320,height:568},{width:568,height:320},{width:1280,height:720},{width:768,height:1024}])for(const lang of ['zh-CN','de'])test(`file layout, tutorial and tap stacking ${viewport.width}x${viewport.height} ${lang}`,async()=>{
  const {context,page,errors}=await open(viewport,lang,{hasTouch:true});
  try{
    await inViewport(page,'#modal-action');await inViewport(page,'.modal-foot a');await noPageOverflow(page);
    assert.equal(await page.locator('#modal-close').isVisible(),false);
    const footerLink=await page.locator('.modal-foot a').getAttribute('href');assert(footerLink.includes('games.html')&&footerLink.includes('lang='+lang));
    await page.screenshot({path:path.join(screenshots,`${viewport.width}x${viewport.height}-${lang}-intro.png`)});
    await page.locator('#modal-action').tap();
    await page.locator('#pause').tap();assert(await page.evaluate(()=>CardValley.state.paused));
    for(const selector of ['.back','#pause','#speed','#book','#menu','#prev','#next','#mission','#table'])await inViewport(page,selector);
    await noPageOverflow(page);
    const person=await findStack(page,'villager');await person.tap();assert(await page.evaluate(()=>CardValley.selected!==null));
    const forest=await findStack(page,'forest');await forest.tap();
    assert.equal(await page.evaluate(()=>CardValley.state.stacks.filter(x=>x.job?.recipe==='logging').length),1);
    const time=await page.evaluate(()=>CardValley.state.time);await page.waitForTimeout(260);assert.equal(await page.evaluate(()=>CardValley.state.time),time);
    await page.screenshot({path:path.join(screenshots,`${viewport.width}x${viewport.height}-${lang}-playing.png`)});
    await page.locator('#book').tap();await inViewport(page,'#modal-action');assert.equal(await page.locator('.recipe-row').count(),33);
    await page.locator('#modal-content').evaluate(el=>el.scrollTop=el.scrollHeight);await inViewport(page,'#modal-action');await page.locator('#modal-action').tap();
    await page.locator('#help').tap();await inViewport(page,'#modal-close');await page.locator('#modal-close').tap();
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test('mouse drag, illegal drop, fast production, save, reload and restart use live UI',async()=>{
  const {context,page,errors}=await open({width:1280,height:720},'en');
  try{
    await page.locator('#modal-action').click();await page.locator('#pause').click();
    const person=await findStack(page,'villager'),forest=await findStack(page,'forest');const a=await person.boundingBox(),b=await forest.boundingBox();
    await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:12});await page.mouse.up();
    assert.equal(await page.evaluate(()=>CardValley.state.stacks.filter(x=>x.job?.recipe==='logging').length),1);
    await page.waitForTimeout(80);
    const river=await findStack(page,'river'),quarry=await findStack(page,'quarry');await river.click();await quarry.click();
    assert(await page.locator('#toast').isVisible());assert.equal(await page.evaluate(()=>CardValley.state.stacks.filter(x=>x.cards.some(c=>c.type==='river'))[0].cards.length),1);
    await river.click();
    await page.locator('#speed').click();await page.locator('#speed').click();assert.equal(await page.evaluate(()=>CardValley.state.speed),4);
    await page.locator('#pause').click();await page.waitForFunction(()=>CardValley.state.stats.produced.wood>=2,{},{timeout:8000});await page.locator('#pause').click();
    await page.locator('#menu').click();await page.locator('[data-menu="save"]').click();assert((await page.locator('#save-status').textContent()).startsWith('Saved'));
    const saved=await page.evaluate(()=>({seed:CardValley.state.seed,wood:StackVillage.count(CardValley.state,'wood'),time:CardValley.state.time}));
    await page.reload();await page.waitForFunction(()=>window.CardValley&&document.querySelector('#modal').open);assert.equal(await page.locator('#modal-action').textContent(),'Continue save');
    const restored=await page.evaluate(()=>({seed:CardValley.state.seed,wood:StackVillage.count(CardValley.state,'wood'),time:CardValley.state.time}));assert.deepEqual(restored,saved);
    await page.locator('#modal-action').click();await page.locator('#menu').click();await page.locator('[data-menu="restart"]').click();await page.locator('#modal-action').click();
    assert.equal(await page.evaluate(()=>CardValley.state.day),1);assert.equal(await page.evaluate(()=>StackVillage.count(CardValley.state,'wood')),2);assert.equal(await page.evaluate(()=>CardValley.state.seed),saved.seed);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test('all fourteen languages render without fallback keys or page errors',async()=>{
  for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']){
    const {context,page,errors}=await open({width:390,height:844},lang);
    try{assert.equal(await page.locator('html').getAttribute('lang'),lang);assert(!/stack-village\./.test(await page.locator('body').innerText()));assert.equal(await page.title(),await page.evaluate(()=>BooplandI18n.t('stack-village.title')));await page.locator('#modal-action').click();await page.locator('#book').click();assert(!/stack-village\./.test(await page.locator('#modal-content').innerText()));await noPageOverflow(page);assert.deepEqual(errors,[]);}finally{await context.close();}
  }
});

test('damaged storage recovers with an explanation and a playable new game',async()=>{
  const context=await browser.newContext({viewport:{width:320,height:568}});await context.addInitScript(()=>localStorage.setItem('boopland-stack-village-v1','{"broken":true}'));
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{await page.goto(url+'?lang=de');await page.waitForFunction(()=>window.CardValley);assert((await page.locator('#modal-content').textContent()).includes('beschädigt'));await page.locator('#modal-action').click();assert.equal(await page.evaluate(()=>StackVillage.validate(CardValley.state)),true);await inViewport(page,'#pause');assert.deepEqual(errors,[]);}finally{await context.close();}
});

for(const name of ['stack-village-4.json','stack-village-5.json'])test(`original malformed ID fixture safely recovers, saves and resumes in Chrome: ${name}`,async()=>{
  const raw=fs.readFileSync(path.join(__dirname,'fixtures',name),'utf8');
  const context=await browser.newContext({viewport:{width:320,height:568},hasTouch:true}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));
  await context.addInitScript(raw=>{
    if(!sessionStorage.getItem('save-boundary-injected')){localStorage.setItem('boopland-stack-village-v1',raw);sessionStorage.setItem('save-boundary-injected','1');}
  },raw);
  try{
    await page.goto(url+'?lang=zh-CN');await page.waitForFunction(()=>window.CardValley&&document.querySelector('#modal').open);
    assert((await page.locator('#modal-content').textContent()).includes('存档损坏'));
    assert.equal(await page.locator('#modal-action').textContent(),'走进河谷');
    assert.equal(await page.evaluate(()=>StackVillage.count(CardValley.state,'meadow')),1);
    assert(await page.evaluate(()=>CardValley.state.stacks.every(s=>s.cards.every(c=>typeof c.type==='string'))));
    await inViewport(page,'#modal-action');await page.locator('#modal-action').tap();await page.locator('#pause').tap();
    await (await findStack(page,'villager')).tap();await (await findStack(page,'meadow')).tap();
    assert(await page.evaluate(()=>CardValley.state.stacks.some(s=>s.job?.recipe==='forage')));
    await page.locator('#menu').tap();await page.locator('[data-menu="save"]').tap();
    const saved=await page.evaluate(()=>StackVillage.snapshot(CardValley.state));assert(E.restore(saved).ok);
    await page.reload();await page.waitForFunction(()=>window.CardValley&&document.querySelector('#modal').open);
    assert.equal(await page.locator('#modal-action').textContent(),'继续存档');
    assert(!(await page.locator('#modal-content').textContent()).includes('存档损坏'));
    assert.equal(await page.evaluate(()=>StackVillage.snapshot(CardValley.state)),saved);
    await page.locator('#modal-action').tap();await page.locator('#speed').tap();await page.locator('#speed').tap();
    await page.waitForFunction(()=>CardValley.state.stats.produced.berry===2,{},{timeout:8000});await page.locator('#pause').tap();
    assert.equal(await page.evaluate(()=>StackVillage.count(CardValley.state,'berry')),10);
    assert(await page.evaluate(()=>StackVillage.validate(CardValley.state)));
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test('live final night keeps the victory dialog visible and free play starts from it',async()=>{
  const {beforeFinal}=playCampaign(42);assert(beforeFinal);
  for(const viewport of [{width:320,height:568},{width:568,height:320}]){
    const context=await browser.newContext({viewport}),page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await context.addInitScript(raw=>localStorage.setItem('boopland-stack-village-v1',raw),beforeFinal);
    try{
      await page.goto(url+'?lang=de');await page.locator('#modal-action').click();
      await page.waitForFunction(()=>CardValley.state.status==='won');await page.waitForTimeout(300);
      assert.equal(await page.locator('#modal-title').textContent(),'Licht kehrt ins Tal zurück');
      await inViewport(page,'#modal-action');await inViewport(page,'.modal-foot a');await noPageOverflow(page);
      await page.screenshot({path:path.join(screenshots,`${viewport.width}x${viewport.height}-de-victory.png`)});
      await page.locator('[data-menu="restart"]').click();await page.locator('#modal-close').click();
      assert.equal(await page.locator('#modal-title').textContent(),'Licht kehrt ins Tal zurück');
      await page.locator('#modal-action').click();assert.equal(await page.evaluate(()=>CardValley.state.mode),'free');assert.equal(await page.evaluate(()=>CardValley.state.day),13);assert.equal(await page.locator('#modal').isVisible(),false);
      assert.deepEqual(errors,[]);
    }finally{await context.close();}
  }
});

test('live defeat and night summaries retain reachable actions on a small phone',async()=>{
  const loss=E.create(123);for(let i=0;i<3;i++){E.pause(loss,false);E.tick(loss,120);}E.pause(loss,false);E.tick(loss,54);assert.equal(loss.status,'playing');assert.equal(E.people(loss).length,1);
  const night=E.create(123);E.pause(night,false);E.tick(night,119);
  for(const [name,raw]of [['defeat',E.snapshot(loss)],['night',E.snapshot(night)]]){
    const context=await browser.newContext({viewport:{width:320,height:568}}),page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));await context.addInitScript(raw=>localStorage.setItem('boopland-stack-village-v1',raw),raw);
    try{
      await page.goto(url+'?lang=zh-CN');await page.locator('#modal-action').click();
      await page.waitForFunction(()=>document.querySelector('#modal').open);await page.waitForTimeout(250);
      assert.equal(await page.locator('#modal-title').textContent(),name==='defeat'?'这一页暂时结束':'第 1 夜');
      await inViewport(page,'#modal-action');await inViewport(page,'.modal-foot a');await noPageOverflow(page);
      await page.screenshot({path:path.join(screenshots,`320x568-zh-CN-${name}.png`)});
      await page.locator('#modal-action').click();assert.equal(await page.evaluate(()=>CardValley.state.status),'playing');assert.equal(await page.evaluate(()=>CardValley.state.day),name==='defeat'?1:2);assert.deepEqual(errors,[]);
    }finally{await context.close();}
  }
});

test('static HTTP entry, language refresh, inspector, cancellation and blocked storage',async()=>{
  const root=path.resolve(__dirname,'../..');
  const server=http.createServer((req,res)=>{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname),file=path.resolve(root,'.'+pathname);
    if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
    fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end();}res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8');res.end(data);});
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const context=await browser.newContext({viewport:{width:568,height:320}}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  try{
    await page.goto(`http://127.0.0.1:${server.address().port}/games/stack-village/index.html?lang=en`);await page.locator('#modal-action').click();await page.locator('#pause').click();
    await (await findStack(page,'villager')).click();await page.locator('#inspect').click();assert.equal(await page.locator('[data-pick]').count(),3);await page.locator('[data-pick]').first().click();
    await (await findStack(page,'forest')).click();await (await findStack(page,'villager')).click();
    // Inspect the exact running stack rather than a different idle villager pile.
    while(!await page.locator('#prev').isDisabled())await page.locator('#prev').click();await page.locator('.stack.working').click();
    if(await page.locator('#cancel').isDisabled())await page.locator('.stack.working').click();
    await page.locator('#repeat').click();assert(await page.evaluate(()=>CardValley.state.stacks.some(x=>x.job?.repeat)));
    await page.locator('#cancel').click();assert.equal(await page.evaluate(()=>CardValley.state.stacks.filter(x=>x.job).length),0);
    const before=await page.evaluate(()=>({seed:CardValley.state.seed,ids:CardValley.state.stacks.flatMap(s=>s.cards.map(c=>c.id))}));
    await page.evaluate(()=>BooplandI18n.setLanguage('de'));
    assert.equal(await page.title(),'Kartensiedlung');const after=await page.evaluate(()=>({seed:CardValley.state.seed,ids:CardValley.state.stacks.flatMap(s=>s.cards.map(c=>c.id))}));assert.deepEqual(after,before);assert((await page.locator('.back').getAttribute('href')).includes('lang=de'));
    await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new Error('blocked for test');};});await page.locator('#menu').click();await page.locator('[data-menu="save"]').click();assert((await page.locator('#save-status').textContent()).includes('nicht verfügbar'));
    await inViewport(page,'#modal-action');assert.deepEqual(errors,[]);
    await page.goto(pathToFileURL(path.join(__dirname,'cover.svg')).href);await page.setViewportSize({width:660,height:400});await page.screenshot({path:path.join(screenshots,'cover.png')});
  }finally{await context.close();await new Promise(resolve=>server.close(resolve));}
});
