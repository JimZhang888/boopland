const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const http=require('node:http');
const {pathToFileURL}=require('node:url');
const {chromium}=require('D:/boopland/.qa/p4art/node_modules/playwright-core');
const D=require('./data.js');
const E=require('./engine.js');
const L=require('./locales.js');
const url=pathToFileURL(path.join(__dirname,'index.html')).href;
const shots='D:/boopland/.qa/upgrade45/relic-cabinet/regression';
fs.mkdirSync(shots,{recursive:true});
let browser;
test.before(async()=>{browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--mute-audio']});});
test.after(async()=>{await browser?.close();});
async function setup(viewport,lang='zh-CN',options={}){
  const context=await browser.newContext({viewport,locale:lang,hasTouch:viewport.width<=800,...options});
  const page=await context.newPage(),errors=[];page.setDefaultTimeout(6000);
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(url+'?lang='+lang);return{context,page,errors};
}
async function bounds(page,selectors){
  const result=await page.evaluate(selectors=>({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,els:selectors.map(selector=>{const e=document.querySelector(selector),r=e.getBoundingClientRect();return{selector,x:r.x,y:r.y,w:r.width,h:r.height};})}),selectors);
  assert.ok(result.sw<=result.w+1,JSON.stringify(result));assert.ok(result.sh<=result.h+1,JSON.stringify(result));
  for(const e of result.els){assert.ok(e.w>0&&e.h>0,e.selector);assert.ok(e.x>=-1&&e.y>=-1&&e.x+e.w<=result.w+1&&e.y+e.h<=result.h+1,JSON.stringify(e));}
}
async function begin(page){await page.locator('#modal-actions .primary').click();await page.locator('#modal-actions .primary').click();}
async function desk(page){if(await page.locator('.tabs').isVisible())await page.locator('[data-pane="desk"]').click();}
async function solveUI(page,s){
  const c=D.cases[s.index];
  const id=D.items.find(item=>item.family===c.family&&c.requirements.every(r=>{const v=r.ref===undefined?r.value:D.items[s.records[r.ref].item][r.key];return r.op==='eq'?item[r.key]===v:r.op==='lt'?item[r.key]<v:item[r.key]>v;})).id;
  await desk(page);await page.locator(`[data-item="${id}"]`).click();
  for(const tool of c.tools){await page.locator(`[data-tool="${tool}"]`).click();s=E.act(s,{type:'inspect',item:id,tool});}
  await page.locator('#open-atlas').click();await page.locator('#chapter').selectOption(String(c.family));
  await page.locator(`[data-identify="${id}"]`).click();s=E.act(s,{type:'identify',item:id,identity:id});
  await page.locator('#submit').click();s=E.act(s,{type:'submit',item:id});
  assert.equal(s.status,'receipt');assert.equal(await page.locator('#modal-title').textContent(),L.en.receipt.replace('{name}',L.en['item'+id]));
  await page.locator('#modal-actions .primary').click();s=E.act(s,{type:'next'});
  if(s.index%4===0&&s.index<24)await page.locator('#modal-actions .primary').click();
  return s;
}
for(const lang of ['zh-CN','de'])for(const viewport of [{width:320,height:568},{width:568,height:320},{width:1280,height:720}]){
  test(`first-run and play layout ${lang} ${viewport.width}x${viewport.height}`,async()=>{
    const{context,page,errors}=await setup(viewport,lang);
    try{
      assert.equal(await page.title(),L[lang].title);
      await bounds(page,['#modal-title','#modal-x','#modal-actions .primary','.modal-back']);
      await page.screenshot({path:path.join(shots,`${lang}-${viewport.width}-welcome.png`)});
      await page.locator('#modal-content summary').click();
      const scroll=await page.locator('#modal-content').evaluate(e=>e.scrollHeight>e.clientHeight);if(viewport.height<=568)assert.ok(scroll);
      await begin(page);await desk(page);
      await bounds(page,['.back','#tray','#stage','#tools','#open-atlas','#submit','#notes','#restart']);
      if(viewport.width>800){const positions=await page.evaluate(()=>({stage:document.querySelector('.workspace').getBoundingClientRect().bottom,footer:document.querySelector('footer').getBoundingClientRect().top}));assert.ok(positions.footer>=positions.stage,JSON.stringify(positions));}
      await page.locator('#tray button').first().click();await page.locator('[data-tool="lens"]').click();
      const read=await page.locator('#readings').textContent();assert.ok(!read.startsWith(L[lang].mark+'—'));
      await page.screenshot({path:path.join(shots,`${lang}-${viewport.width}-desk.png`)});
      await page.locator('#open-atlas').click();await page.locator('#chapter').selectOption('5');await page.locator('[data-identify="29"]').click();
      assert.ok((await page.locator('#identity').textContent()).includes(L[lang].item29));
      await page.locator('#submit').click();assert.ok(await page.locator('#modal').isVisible());await bounds(page,['#modal-actions .primary','.modal-back']);
      assert.ok((await page.locator('.back').getAttribute('href')).includes('lang='+lang));assert.deepEqual(errors,[]);
    }finally{await context.close();}
  });
}
test('actual browser solves all 24 cases, persists notes and progress, then chooses a complete ending',async()=>{
  const{context,page,errors}=await setup({width:1280,height:720},'en');
  try{
    await begin(page);let s=E.create();
    await page.locator('#notes').click();await page.locator('#note-input').fill('Wave / 40 g <not HTML>');await page.locator('#modal-actions .primary').click();
    for(let i=0;i<24;i++){
      s=await solveUI(page,s);
      if(i===7){await page.reload();assert.equal(await page.locator('#case-number').textContent(),'9 / 24');await page.locator('#notes').click();assert.equal(await page.locator('#note-input').inputValue(),'Wave / 40 g <not HTML>');await page.locator('#modal-actions .primary').click();}
    }
    assert.equal(await page.locator('#modal-title').textContent(),L.en.endingTitle);
    await page.locator('#modal-actions button').first().click();assert.equal(await page.locator('#modal-title').textContent(),L.en.wonHarbor);
    await page.screenshot({path:path.join(shots,'complete-ending.png')});
    await page.reload();assert.equal(await page.locator('#modal-title').textContent(),L.en.wonHarbor);
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('boopland-relic-cabinet-v1')));assert.equal(saved.status,'won');assert.equal(saved.records.length,24);assert.equal(saved.trust,6);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('touch workflow, hints, wrong submission, loss, retry, restart cancellation and reset',async()=>{
  const{context,page,errors}=await setup({width:320,height:568},'en');
  try{
    await begin(page);await page.locator('#hint').tap();await page.locator('#modal-actions button').first().tap();await page.locator('#modal-actions button').first().tap();assert.ok((await page.locator('#modal-content').textContent()).includes(L.en.item0));await page.locator('#modal-x').tap();
    await desk(page);const id=1;await page.locator(`[data-item="${id}"]`).tap();for(const tool of D.cases[0].tools)await page.locator(`[data-tool="${tool}"]`).tap();
    await page.locator('#open-atlas').tap();await page.locator(`[data-identify="${id}"]`).tap();
    for(let n=0;n<6;n++){await page.locator('#submit').tap();if(n<5){assert.ok((await page.locator('#modal-content').textContent()).includes('Trust −1'));await page.locator('#modal-actions .primary').tap();}}
    assert.equal(await page.locator('#modal-title').textContent(),L.en.lostTitle);await page.locator('#modal-actions .primary').tap();await page.locator('#modal-actions .primary').tap();assert.equal(await page.locator('#trust').textContent(),'Trust 6/6');
    await page.locator('#restart').tap();await page.locator('#modal-actions button').first().tap();assert.equal(await page.locator('#trust').textContent(),'Trust 6/6');
    await page.locator('#restart').tap();await page.locator('#modal-actions .primary').tap();await begin(page);
    let s=E.create();s=await solveUI(page,s);assert.equal(s.index,1);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('fourteen languages translate dynamic states; language changes retain progress',async()=>{
  const{context,page,errors}=await setup({width:768,height:1024},'en');
  try{
    await begin(page);await desk(page);for(const tool of D.tools)await page.locator(`[data-tool="${tool}"]`).click();
    const before=await page.evaluate(()=>localStorage.getItem('boopland-relic-cabinet-v1'));
    for(const lang of Object.keys(L)){
      await page.evaluate(lang=>BooplandI18n.setLanguage(lang),lang);assert.equal(await page.title(),L[lang].title);
      assert.equal(await page.locator('#notes').textContent(),L[lang].notes);assert.ok(!(await page.locator('body').innerText()).includes('relic.'));
      await page.locator('#help').click();assert.ok((await page.locator('#modal-content').textContent()).includes(L[lang].help0));await page.locator('#modal-x').click();
      await page.setViewportSize({width:320,height:568});await bounds(page,['.back','#readings','#tools','#submit','#notes']);
      const overlapping=await page.locator('.reading').evaluateAll(nodes=>nodes.some(n=>{const a=n.getBoundingClientRect(),b=n.querySelector('strong').getBoundingClientRect();return b.right>a.right+1||b.bottom>a.bottom+1;}));assert.equal(overlapping,false,lang);
      await page.setViewportSize({width:768,height:1024});
    }
    assert.equal(await page.evaluate(()=>localStorage.getItem('boopland-relic-cabinet-v1')),before);
    await bounds(page,['.back','#tools','#submit']);assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('damaged save falls back to playable introduction; blocked storage remains playable',async()=>{
  const{context,page,errors}=await setup({width:568,height:320},'de');
  try{
    await page.addInitScript(()=>localStorage.setItem('boopland-relic-cabinet-v1','{"status":"won"}'));await page.reload();assert.ok((await page.locator('#modal-content').textContent()).includes(L.de.recovered));await begin(page);await desk(page);await page.locator('[data-tool="lamp"]').click();assert.deepEqual(errors,[]);
  }finally{await context.close();}
  const blocked=await browser.newContext({viewport:{width:320,height:568}});await blocked.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}});});
  const p=await blocked.newPage(),fail=[];p.on('pageerror',e=>fail.push(e.message));
  try{await p.goto(url+'?lang=en');await begin(p);await desk(p);await p.locator('[data-tool="lens"]').click();assert.equal(await p.locator('#save-status').textContent(),L.en.saveUnavailable);assert.deepEqual(fail,[]);}finally{await blocked.close();}
});
test('static HTTP access loads without external requests and the back link keeps its language',async()=>{
  const root=path.resolve(__dirname,'../..');const server=http.createServer((req,res)=>{
    const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(p==='/favicon.ico'){res.writeHead(204);return res.end();}
    const file=path.join(root,p);fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);res.end();}else{res.setHeader('Content-Type',file.endsWith('.webp')?'image/webp':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(data);}});
  });await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const port=server.address().port;
  const context=await browser.newContext({viewport:{width:1024,height:768}}),page=await context.newPage(),errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))external.push(r.url());});
  try{await page.goto(`http://127.0.0.1:${port}/games/relic-cabinet/index.html?lang=de`);await begin(page);await bounds(page,['.back','#tools','#submit']);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.ok((await page.locator('.back').getAttribute('href')).endsWith('/games.html?lang=de'));}finally{await context.close();await new Promise(resolve=>server.close(resolve));}
});
