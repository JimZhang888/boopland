const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.BOOPLAND_PLAYWRIGHT||'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),plan=JSON.parse(fs.readFileSync(path.join(__dirname,'plan.json'),'utf8'));
const result={startedAt:new Date().toISOString(),routes:[],locales:[],errors:[]};
const adapters=require('./ux-adapters.cjs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BOOPLAND_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  for(const base of [pathToFileURL(path.join(root,'games.html')).href,'http://127.0.0.1:8765/games.html']){
   const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage();
   page.on('pageerror',e=>result.errors.push(e.message));
   page.on('response',r=>{if(r.status()>=400)result.errors.push(`HTTP ${r.status()} ${r.url()}`);});
   page.on('requestfailed',r=>{const error=r.failure()?.errorText||'';if(!/ABORTED/.test(error))result.errors.push(`${error} ${r.url()}`);});
   await page.goto(base+'?lang=zh-CN');
   assert.equal(await page.evaluate(()=>window.GAME_LIST.length),149,'all 149 records visible to lobby');
   for(const g of plan.games){
    await page.locator('#category-filter').selectOption('');
    await page.locator('#search').fill(g.title);
    const card=page.locator(`#game-grid a[href*="/games/${g.slug}/index.html"]`);
    await card.waitFor({state:'visible',timeout:3000});assert.equal(await card.count(),1,'one search result for assigned path');
    await card.click();await page.waitForURL(`**/games/${g.slug}/index.html?lang=zh-CN`,{timeout:6000});
    const modalBack=page.locator('dialog[open] a[href*="/games.html"]:visible, [role="dialog"][aria-modal="true"] a[href*="/games.html"]:visible').first();
    const activeDialog=page.locator('dialog[open]:visible, [role="dialog"][aria-modal="true"]:visible').last();
    let preparation='direct return';
    if(await activeDialog.count() && !await modalBack.count()){
     const close=activeDialog.getByRole('button',{name:/^(关闭|Close|×)$/i}).first();
     if(await close.count()&&await close.isEnabled()){await close.click();preparation='closed intro with its button';}
     else {const start=page.locator(adapters[g.slug].start).first();assert(await start.count(),`${g.slug}: modal has no return, close or start control`);await start.click();preparation='started game with its button';}
    }
    const back=(await modalBack.count())?modalBack:page.locator('a[href*="/games.html"]:visible').first();
    await back.waitFor({state:'visible',timeout:3000});
    assert.match(await back.getAttribute('href'),/lang=zh-CN/,'return preserves language');
    await back.click({timeout:4000});await page.waitForURL(u=>u.pathname.endsWith('/games.html'),{timeout:6000});
    result.routes.push({protocol:base.startsWith('file:')?'file':'http',slug:g.slug,search:true,enter:true,back:true,language:true,preparation});
   }
   if(base.startsWith('http:')){
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
     await page.evaluate(l=>window.BooplandI18n.setLanguage(l,false),lang);
     for(const g of plan.games){
      const entry=JSON.parse(fs.readFileSync(path.join(root,'games',g.slug,'catalog-entry.json'),'utf8'));
      const title=lang==='zh-CN'?entry.title:entry.locales[lang].title;
      await page.locator('#search').fill(title);
      const card=page.locator(`#game-grid a[href*="/games/${g.slug}/index.html"]`);
      await card.waitFor({state:'visible',timeout:3000});
      assert.ok((await card.innerText()).includes(title));
     }
     result.locales.push({language:lang,newGamesSearchable:20});
    }
    await page.locator('#search').fill('');
    await page.evaluate(()=>window.BooplandI18n.setLanguage('zh-CN',false));
    for(const viewport of [{width:320,height:568},{width:568,height:320},{width:1280,height:720}]){
     await page.setViewportSize(viewport);
     const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
     assert.ok(overflow<=1,`lobby horizontal overflow ${viewport.width}`);
    }
   }
   await context.close();
  }
 }catch(e){result.errors.push(e.stack);process.exitCode=1;}finally{await browser.close();result.finishedAt=new Date().toISOString();fs.writeFileSync(path.join(__dirname,'lobby-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({routes:result.routes.length,locales:result.locales.length,errors:result.errors}));}
})().catch(e=>{console.error(e);process.exitCode=1;});
