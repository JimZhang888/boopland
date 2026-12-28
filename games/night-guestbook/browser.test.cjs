'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const http=require('node:http');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const locales=require('./locales.js');
const {malformedSaves,legacySave,legacyExpected}=require('./save-fixtures.cjs');
const screenshots=process.env.QA_SCREENSHOTS||fs.mkdtempSync(path.join(os.tmpdir(),'night-guestbook-browser-'));
const baseUrl=pathToFileURL(path.join(__dirname,'index.html')).href;
let browser;
test.before(async()=>{browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});console.log('Screenshots: '+screenshots);});
test.after(async()=>{await browser?.close();});
async function pageFor(viewport={width:1280,height:720},lang='zh-CN',extra={},savedRaw,seed=11){
  const context=await browser.newContext({viewport,locale:lang,reducedMotion:'reduce',hasTouch:viewport.width<800,...extra});
  if(savedRaw!==undefined)await context.addInitScript(raw=>{
    // Inject once, before the first load. Reload must use the game's new save.
    if(sessionStorage.getItem('night-save-fixture-loaded'))return;
    localStorage.setItem('boopland-night-guestbook-v1',raw);
    sessionStorage.setItem('night-save-fixture-loaded','1');
  },savedRaw);
  const page=await context.newPage(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));
  const remote=[];page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))remote.push(r.url());});
  await page.goto(baseUrl+`?lang=${lang}&seed=${seed}`);await page.waitForFunction(()=>!!window.NightGuestbookUI);
  return {context,page,errors,remote};
}
async function visibleWithin(page,selector){
  const l=page.locator(selector);assert.equal(await l.isVisible(),true,selector+' is visible');const b=await l.boundingBox();const v=page.viewportSize();
  assert.ok(b && b.x>=-1 && b.y>=-1 && b.x+b.width<=v.width+1 && b.y+b.height<=v.height+1,`${selector} outside ${JSON.stringify(v)}: ${JSON.stringify(b)}`);
}
async function layout(page,dialog){
  const dimensions=await page.evaluate(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}));
  assert.ok(dimensions.scrollWidth<=dimensions.width+1,JSON.stringify(dimensions));
  assert.ok(dimensions.scrollHeight<=dimensions.height+1,JSON.stringify(dimensions));
  if(dialog){await visibleWithin(page,'#modal-primary');await visibleWithin(page,'.dialog-footer a');await visibleWithin(page,'#dialog-close');}
  else for(const selector of ['.back','#help','#guest-0','#guest-4','#ask','#register','#admit','#leave','#oil','#checks','#beds'])await visibleWithin(page,selector);
}
async function start(page){await page.locator('#modal-primary').click();await page.locator('#modal-primary').click();assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().phase),'receiving');}

for(const lang of ['zh-CN','de'])for(const viewport of [{width:320,height:568},{width:568,height:320},{width:1280,height:720}]){
  test(`${lang} ${viewport.width}x${viewport.height}: intro, preparation, play, taps and reload`,async()=>{
    const {context,page,errors,remote}=await pageFor(viewport,lang);
    try{
      await layout(page,true);
      assert.equal(await page.title(),locales[lang].title);
      assert.ok((await page.locator('.dialog-footer a').getAttribute('href')).endsWith('games.html?lang='+lang));
      await page.screenshot({path:path.join(screenshots,`${lang}-${viewport.width}-intro.png`)});
      await page.locator('#modal-primary').click();await layout(page,true);
      await page.screenshot({path:path.join(screenshots,`${lang}-${viewport.width}-prepare.png`)});
      await page.locator('#modal-primary').click();await layout(page,false);
      await page.screenshot({path:path.join(screenshots,`${lang}-${viewport.width}-play.png`)});
      const before=await page.evaluate(()=>NightGuestbookUI.snapshot().checks);
      const method=await page.evaluate(()=>NightGuestbook.publicGuest(NightGuestbookUI.snapshot(),0).kind==='neighbor'?'ask':'register');
      if(viewport.width<800)await page.locator('#'+method).tap();else await page.locator('#'+method).click();
      assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().checks),before-(method==='ask'?1:2));
      assert.equal(await page.locator('#'+method).isDisabled(),true);
      await page.locator('#leave').click();assert.equal(await page.locator('#admit').isDisabled(),true);
      await page.locator('#guest-1').click();
      const snapshot=await page.evaluate(()=>NightGuestbookUI.snapshot());
      await page.reload();await page.locator('#modal-primary').click();
      assert.deepEqual(await page.evaluate(()=>NightGuestbookUI.snapshot()),snapshot);
      await layout(page,false);
      await page.locator('#help').click();await layout(page,true);
      await page.locator('#modal-primary').click();
      assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
    }finally{await context.close();}
  });
}

test('real UI public-clue solver plays all ten nights and resumes during night four',async()=>{
  const {context,page,errors,remote}=await pageFor();
  const rank={woodworker:6,baker:5,gardener:3,lamplighter:2,weaver:1,scribe:1};
  try{
    await start(page);
    for(let night=1;night<=10;night++){
      const real=[];
      for(let i=0;i<5;i++){
        await page.locator('#guest-'+i).click();
        let g=await page.evaluate(i=>NightGuestbook.publicGuest(NightGuestbookUI.snapshot(),i),i);
        if(g.seal!==g.expected.seal||g.trace!==g.expected.trace)continue;
        if(g.relay){
          await page.locator('#relay').click();
          const values=await page.locator('.sources b').allTextContents(), {rule,claim}=g.relay;
          const expected=rule==='sum'?String(+values[0]+ +values[1]):rule==='gap'?String(Math.abs(values[0]-values[1])):values[0];
          await page.locator('#modal-primary').click();
          if((locales['zh-CN'][claim]||claim)!==expected)continue;
        }
        await page.locator(g.kind==='neighbor'?'#ask':'#register').click();
        g=await page.evaluate(i=>NightGuestbook.publicGuest(NightGuestbookUI.snapshot(),i),i);
        if(g.kind==='neighbor'?g.word===g.expected.word:g.ticket===g.serial)real.push({index:i,role:g.role});
      }
      if(night===4){
        const snap=await page.evaluate(()=>NightGuestbookUI.snapshot());await page.reload();await page.locator('#modal-primary').click();
        assert.deepEqual(await page.evaluate(()=>NightGuestbookUI.snapshot()),snap);
      }
      const chosen=real.sort((a,b)=>rank[b.role]-rank[a.role]).slice(0,3).map(g=>g.index);
      for(let i=0;i<5;i++){await page.locator('#guest-'+i).click();await page.locator(chosen.includes(i)?'#admit':'#leave').click();}
      await visibleWithin(page,'#advance');await page.locator('#advance').click();await layout(page,true);
      assert.equal(await page.locator('.report-row').count(),5);
      await page.locator('.report-row summary').first().click();
      assert.equal(await page.locator('.report-row').first().locator('li').count(),await page.locator('.report-row').first().locator('.sources').count()?4:3);
      if(night<10){await page.locator('#modal-primary').click();await page.locator('#modal-primary').click();}
    }
    const final=await page.evaluate(()=>NightGuestbookUI.snapshot());assert.equal(final.ending,'beacon');assert.equal(final.saved,30);assert.equal(final.reports.length,10);
    assert.equal(await page.locator('#dialog-title').textContent(),locales['zh-CN'].endingBeacon);
    await page.screenshot({path:path.join(screenshots,'complete-ten-nights.png')});
    await page.locator('#modal-primary').click();assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().night),1);
    assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().seed),11);assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().saved),0);
    assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
  }finally{await context.close();}
});

test('all fourteen languages cover titles, dynamic evidence, guides and language changes without progress loss',async()=>{
  const {context,page,errors}=await pageFor();
  try{
    await start(page);await page.locator('#ask').click();const original=await page.evaluate(()=>NightGuestbookUI.snapshot());
    for(const lang of Object.keys(locales)){
      await page.evaluate(lang=>BooplandI18n.setLanguage(lang),lang);
      assert.equal(await page.title(),locales[lang].title);assert.equal(await page.locator('#guest-type').textContent(),`${locales[lang][original.guests[0].kind]} · ${locales[lang][original.guests[0].role]}`);
      await page.locator('#help').click();assert.equal(await page.locator('#dialog-title').textContent(),locales[lang].ruleTitle);
      assert.equal((await page.locator('body').innerText()).includes('night-guestbook.'),false);
      await page.locator('#modal-primary').click();assert.deepEqual(await page.evaluate(()=>NightGuestbookUI.snapshot()),original);
      assert.ok((await page.locator('.back').getAttribute('href')).endsWith('games.html?lang='+lang));
    }
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test('resource plan, oil, full beds, closure and restart are bound to real UI state',async()=>{
  const {context,page,errors}=await pageFor({width:568,height:320},'de',{},undefined,39);
  try{
    await page.locator('#modal-primary').click();
    let first=true;
    for(let n=0;n<10;n++){
      await page.locator('input[value="cots"]').check();await page.locator('#modal-primary').click();
      assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().beds),4);
      if(first){
        assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().checks),6);
        await page.locator('#oil').click();assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().checks),9);
        assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().warmth),7);assert.equal(await page.locator('#oil').isDisabled(),true);first=false;
      }
      for(let i=0;i<4;i++){await page.locator('#guest-'+i).click();await page.locator('#admit').click();}
      await page.locator('#guest-4').click();assert.equal(await page.locator('#admit').isDisabled(),true);
      await page.locator('#leave').click();await page.locator('#advance').click();await layout(page,true);
      if(await page.evaluate(()=>NightGuestbookUI.snapshot().phase==='ended'))break;
      await page.locator('#modal-primary').click();
    }
    assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().ending),'closed');
    assert.equal(await page.locator('#dialog-title').textContent(),locales.de.endingClosed);
    await page.screenshot({path:path.join(screenshots,'de-568-closed.png')});
    await page.locator('#modal-primary').click();assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().night),1);
    assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().seed),39);assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().warmth),9);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test('damaged saves safely reset, while unavailable storage still allows actual play',async()=>{
  const {context,page,errors}=await pageFor();
  try{
    // Corrupt on the new document: the outgoing page correctly saves at pagehide.
    await page.addInitScript(()=>localStorage.setItem('boopland-night-guestbook-v1','{broken'));
    await page.reload();assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().phase),'prepare');
    assert.equal(await page.locator('#notice').textContent(),locales['zh-CN'].saveCorrupt);await start(page);
    await page.locator('#leave').click();assert.equal(await page.evaluate(()=>Object.keys(NightGuestbookUI.snapshot().decisions).length),1);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
  const blocked=await browser.newContext({viewport:{width:320,height:568}});
  await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('unavailable','SecurityError');}}));
  const p=await blocked.newPage(), failures=[];p.on('pageerror',e=>failures.push(e.message));
  try{
    await p.goto(baseUrl+'?lang=de&seed=11');await start(p);await p.locator('#ask').click();
    assert.equal(await p.locator('#notice').textContent(),locales.de.saveUnavailable);assert.equal(await p.evaluate(()=>NightGuestbookUI.snapshot().checks),6);
    assert.deepEqual(failures,[]);await layout(p,false);
  }finally{await blocked.close();}
});

test('all four original checksummed malformed-ID saves reset safely and then save real UI progress',async()=>{
  for(const {name,raw} of malformedSaves){
    const {context,page,errors,remote}=await pageFor({width:320,height:568},'zh-CN',{},raw);
    try{
      assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().phase),'prepare',name);
      assert.deepEqual(await page.evaluate(()=>NightGuestbookUI.snapshot().log),[]);
      assert.equal(await page.locator('#notice').textContent(),locales['zh-CN'].saveCorrupt);
      await layout(page,true);await start(page);
      assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().checks),7);
      await page.locator('#ask').click();
      const guest=await page.evaluate(()=>NightGuestbook.publicGuest(NightGuestbookUI.snapshot(),0));
      assert.equal(typeof guest.word,'string');assert.deepEqual(guest.checked,['ask']);
      assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().checks),6);
      assert.ok((await page.locator('#evidence').textContent()).includes(guest.kind==='neighbor'?locales['zh-CN'][guest.word]:locales['zh-CN'].answer.replace('{value}',locales['zh-CN'][guest.word])));
      const before=await page.evaluate(()=>NightGuestbookUI.snapshot());
      await page.reload();assert.equal(await page.locator('#dialog-title').textContent(),locales['zh-CN'].resumeTitle);
      await page.locator('#modal-primary').click();assert.deepEqual(await page.evaluate(()=>NightGuestbookUI.snapshot()),before);
      assert.equal(await page.locator('#ask').isDisabled(),true);await layout(page,false);
      assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
    }finally{await context.close();}
  }
});

test('a pre-fix legal v1 save restores exact resources and evidence and continues through the UI',async()=>{
  const {context,page,errors,remote}=await pageFor({width:320,height:568},'zh-CN',{},legacySave);
  try{
    assert.equal(await page.locator('#dialog-title').textContent(),locales['zh-CN'].resumeTitle);
    await page.locator('#modal-primary').click();
    const actual=await page.evaluate(()=>{
      const s=NightGuestbookUI.snapshot();
      return {phase:s.phase,night:s.night,selected:s.selected,checks:s.checks,beds:s.beds,used:s.used,warmth:s.warmth,trust:s.trust,word:NightGuestbook.publicGuest(s,0).word,serial:NightGuestbook.publicGuest(s,1).serial,decisions:s.decisions};
    });
    assert.deepEqual(actual,legacyExpected);assert.equal(await page.locator('#register').isDisabled(),true);
    await page.locator('#guest-2').click();await page.locator('#ask').click();
    assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().checks),legacyExpected.checks-1);
    await page.locator('#leave').click();
    for(const i of [3,4]){await page.locator('#guest-'+i).click();await page.locator('#leave').click();}
    await page.locator('#advance').click();assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().phase),'review');
    await page.locator('#modal-primary').click();await page.locator('#modal-primary').click();
    assert.equal(await page.evaluate(()=>NightGuestbookUI.snapshot().night),2);
    const before=await page.evaluate(()=>NightGuestbookUI.snapshot());await page.reload();await page.locator('#modal-primary').click();
    assert.deepEqual(await page.evaluate(()=>NightGuestbookUI.snapshot()),before);await layout(page,false);
    assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
  }finally{await context.close();}
});

test('static HTTP entry works with only relative local resources and preserves the lobby language',async()=>{
  const root=path.resolve(__dirname,'../..');
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost');const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    fs.readFile(file,(error,content)=>{
      if(error){res.writeHead(404).end();return;}
      const type={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream';
      res.writeHead(200,{'Content-Type':type});res.end(content);
    });
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const context=await browser.newContext(), page=await context.newPage(), errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.goto(`http://127.0.0.1:${server.address().port}/games/night-guestbook/index.html?lang=pt-BR&seed=11`);
    await start(page);assert.equal(await page.title(),locales['pt-BR'].title);
    assert.equal(new URL(await page.locator('.back').getAttribute('href')).pathname,'/games.html');
    assert.equal(new URL(await page.locator('.back').getAttribute('href')).searchParams.get('lang'),'pt-BR');assert.deepEqual(errors,[]);
  }finally{await context.close();await new Promise(resolve=>server.close(resolve));}
});
