// Emulate a host entirely inside Playwright, including a delayed or failed script request.
const {chromium}=require('playwright-core');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true});
  try {
    const p=await b.newPage({viewport:{width:320,height:568}});
    let mode='slow';
    p.setDefaultTimeout(5000);
    const entry='http://localhost/boop/games/six-face-hero/index.html?lang=fr';
    await p.route('**/*',async r=>{
      const file=new URL(r.request().url()).pathname;
      const known=['/boop/assets/game-progress.js','/boop/i18n.js','/boop/analytics.js','/boop/game-loader.js','/boop/games.html'];
      if(!known.includes(file)&&!/^\/boop\/games\/six-face-hero\/(index.html|style.css|game.js|words.js|engine.js|art.js)$/.test(file))return r.abort();
      if(file.endsWith('/engine.js')){
        if(mode==='slow')await new Promise(resolve=>setTimeout(resolve,1400));
        if(mode==='fail')return r.abort('failed');
      }
      await r.fulfill({path:path.join(__dirname,'../..',file.slice(6))});
    });
    await p.goto(entry,{waitUntil:'commit'});
    const loader=p.locator('#boopland-loader');
    await loader.locator('[role=progressbar]').waitFor();
    console.log('progress',await loader.locator('[role=progressbar]').getAttribute('aria-valuenow'));
    await loader.locator('a').click();
    await p.waitForURL('**/games.html?lang=fr',{waitUntil:'commit'});
    mode='fail';
    await p.goto(entry);
    await loader.locator('button').waitFor();
    mode='normal';
    await loader.locator('button').click();
    await p.locator('[data-do=play]').waitFor();
    assert.equal(await p.title(),'Héros à six faces');
    await p.locator('header a').click();
    await p.waitForURL('**/games.html?lang=fr',{waitUntil:'commit'});
    console.log('return and retry OK');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
