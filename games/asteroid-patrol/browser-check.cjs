'use strict';
/* Optional real-browser checks. Uses an existing Playwright installation; installs nothing. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const E = require('./engine.js');
const messages = require('./translations.js');
let playwright;
try { playwright = require('playwright'); }
catch {
  const bundled = process.env.BOOPLAND_PLAYWRIGHT || path.join(process.env.USERPROFILE || '', '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
  playwright = require(bundled);
}
const executable = process.env.BOOPLAND_BROWSER || [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'
].find(p => fs.existsSync(p));
const root = path.resolve(__dirname, '../..');
const output = process.env.PATROL_OUTPUT || path.join(__dirname, 'verification');
const SAVE = 'boopland-asteroid-patrol-v1';
const report = { browser: 'Chromium headless', scenarios: [], viewports: [], errors: [], screenshots: [] };
const sizes = [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
fs.mkdirSync(output, { recursive: true });
let server, browser;
async function layout(page, label) {
  const info = await page.evaluate(() => {
    const box = el => { const r=el.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; };
    return { w:innerWidth,h:innerHeight,scrollW:document.documentElement.scrollWidth,scrollH:document.documentElement.scrollHeight,
      back:box(document.querySelector('.back')),controls:[...document.querySelectorAll('.control')].map(box),
      stage:box(document.querySelector('#stage')),top:box(document.querySelector('.topbar')) };
  });
  assert.ok(info.scrollW <= info.w + 1, `${label}: horizontal scroll ${JSON.stringify(info)}`);
  assert.ok(info.scrollH <= info.h + 1, `${label}: vertical scroll ${JSON.stringify(info)}`);
  for (const r of [info.back,...info.controls,info.top,info.stage]) {
    assert.ok(r.x >= -1 && r.y >= -1 && r.x+r.w <= info.w+1 && r.y+r.h <= info.h+1, `${label}: clipped control ${JSON.stringify(r)}`);
  }
  assert.ok(info.stage.w > 250 && info.stage.h > 110, `${label}: tiny stage`);
  return info;
}
async function snapshot(page, name) {
  await page.screenshot({ path:path.join(output,name), fullPage:false }); report.screenshots.push(name);
}
async function pausedSave(page) {
  if (await page.locator('#overlay').isHidden()) await page.keyboard.press('KeyP');
  return page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE);
}
async function fixture(page, data, url) {
  // Leave the active run before replacing storage: pagehide intentionally saves it.
  await page.goto(url);
  await page.evaluate(({key,value})=>localStorage.setItem(key,value),{key:SAVE,value:E.serialize(data)});
  await page.reload(); await page.locator('[data-action="continueSave"]').click();
}
(async()=>{
  try {
    server=http.createServer((req,res)=>{
      const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
      const file=path.resolve(root,'.'+pathname);
      if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
      fs.readFile(file,(err,data)=>{
        if(err){res.writeHead(404);res.end();return;}
        const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
        res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data);
      });
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const url=`http://127.0.0.1:${server.address().port}/games/asteroid-patrol/index.html?lang=zh-CN`;
    const file=pathToFileURL(path.join(__dirname,'index.html')).href+'?lang=zh-CN';
    browser=await playwright.chromium.launch({headless:true,executablePath:executable,args:['--allow-file-access-from-files']});
    report.browser=await browser.version();
    const context=await browser.newContext({viewport:{width:1280,height:720},hasTouch:true});
    const page=await context.newPage();
    page.on('response',r=>{if(r.status()>=400)report.errors.push(r.url())});
    page.on('pageerror',error=>report.errors.push(String(error)));
    const failures=[];page.on('requestfailed',r=>failures.push(r.url()));
    await page.goto(file); await page.locator('[data-action="campaign"]').click();
    await page.keyboard.down('ArrowUp');await page.keyboard.down('Space');await page.waitForTimeout(800);
    await page.keyboard.up('ArrowUp');await page.keyboard.up('Space');
    const fileSave=await pausedSave(page);
    assert.ok(fileSave.elapsed>.4 && fileSave.stats.shots>=2);assert.ok(Math.hypot(fileSave.ship.vx,fileSave.ship.vy)>30);
    assert.ok((await page.locator('.back').getAttribute('href')).includes('lang=zh-CN'));
    report.scenarios.push('file:// startup, real keyboard thrust/fire, pause and language-preserving lobby link');

    await page.goto(url);await page.locator('[data-action="campaign"]').click();
    await page.keyboard.down('ArrowRight');await page.keyboard.down('ArrowUp');await page.keyboard.down('Space');
    await page.waitForTimeout(1100);await page.keyboard.up('ArrowRight');await page.keyboard.up('ArrowUp');await page.keyboard.up('Space');
    const flown=await pausedSave(page);assert.ok(flown.stats.shots>=4);assert.ok(flown.elapsed>.7);
    const paused=await page.evaluate(key=>localStorage.getItem(key),SAVE);
    await page.waitForTimeout(250);await page.keyboard.down('Space');await page.waitForTimeout(100);await page.keyboard.up('Space');
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),SAVE),paused);
    await page.locator('[data-action="resume"]').click();await page.waitForTimeout(200);const continued=await pausedSave(page);
    assert.ok(continued.elapsed>flown.elapsed && continued.elapsed<flown.elapsed+.6);
    await page.reload();await page.locator('[data-action="continueSave"]').click();await page.waitForTimeout(100);
    const reloaded=await pausedSave(page);assert.ok(reloaded.elapsed>=continued.elapsed);assert.equal(reloaded.wave,continued.wave);
    report.scenarios.push('HTTP startup, steering/thrust/fire, frozen pause, exact-time resume and saved reload');

    await page.locator('[data-action="restart"]').click();await page.locator('[data-action="cancel"]').click();
    assert.equal(await page.locator('#panel-title').textContent(),messages['zh-CN'].pauseTitle);
    await page.locator('[data-action="restart"]').click();await page.locator('[data-action="startOver"]').click();
    const restarted=await pausedSave(page);assert.equal(restarted.wave,1);assert.equal(restarted.lives,4);assert.equal(restarted.score,0);
    report.scenarios.push('restart confirmation, cancel and clean restart');

    await page.locator('[data-action="resume"]').click();await page.locator('#help').click();
    assert.equal(await page.locator('#panel-title').textContent(),messages['zh-CN'].helpTitle);
    await page.locator('[data-action="backGame"]').click();assert.ok(await page.locator('#overlay').isHidden());
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    assert.equal(await page.locator('#panel-title').textContent(),messages['zh-CN'].pauseTitle);
    report.scenarios.push('help pauses and resumes; focus loss pauses safely');

    await page.goto(url);await page.locator('[data-action="endless"]').click();await page.locator('[data-action="startOver"]').click();
    const shieldBox=await page.locator('[data-control="shield"]').boundingBox();
    await page.mouse.move(shieldBox.x+shieldBox.width/2,shieldBox.y+shieldBox.height/2);await page.mouse.down();
    await page.waitForTimeout(100);await page.mouse.up();
    const freshEndless=await pausedSave(page);assert.equal(freshEndless.mode,'endless');assert.equal(freshEndless.wave,1);assert.equal(freshEndless.stats.shields,1);
    report.scenarios.push('new endless run and real mouse shield control');

    const intermission=E.createGame({seed:22});intermission.rocks=[];intermission.rootsLeft=0;intermission.saucersLeft=0;
    E.advance(intermission,{},1/120);await fixture(page,intermission,url);
    assert.equal(await page.locator('button.upgrade').count(),3);await page.locator('[data-action="cannon"]').click();
    const upgraded=await pausedSave(page);assert.equal(upgraded.wave,2);assert.equal(upgraded.upgrades.cannon,1);
    const won=E.createGame({seed:22});won.wave=12;won.rocks=[];won.rootsLeft=0;won.saucersLeft=0;E.advance(won,{},1/120);
    await fixture(page,won,url);assert.equal(await page.locator('#panel-title').textContent(),messages['zh-CN'].wonTitle);
    await snapshot(page,'victory-desktop.png');
    await page.locator('[data-action="continueEndless"]').click();await page.locator('[data-action="engine"]').click();
    const infinite=await pausedSave(page);assert.equal(infinite.mode,'endless');assert.equal(infinite.wave,13);assert.equal(infinite.score,2400);
    const lost=E.createGame({seed:22});lost.lives=0;lost.phase='lost';await fixture(page,lost,url);
    assert.equal(await page.locator('#panel-title').textContent(),messages['zh-CN'].lostTitle);
    await page.locator('[data-action="playAgain"]').click();const again=await pausedSave(page);assert.equal(again.lives,4);assert.equal(again.wave,1);
    report.scenarios.push('saved fixtures: upgrade selection, victory, carryover to endless wave 13, defeat and replay');

    // Layout/localization checks use real clicks in every language and orientation.
    for(const locale of Object.keys(messages)) {
      for(const [width,height] of sizes) {
        await page.setViewportSize({width,height});
        await page.goto(url.replace('zh-CN',locale));
        assert.equal(await page.title(),messages[locale].pageTitle);
        assert.equal(await page.locator('html').getAttribute('lang'),locale);
        await layout(page,`${locale} ${width}×${height} menu`);
        assert.ok(await page.locator('#panel-stats').isHidden(), 'menu has no result placeholder');
        if(locale==='zh-CN'&&[320,1280].includes(width))await snapshot(page,`menu-${width}x${height}.png`);
        if(locale==='de'&&width===568)await snapshot(page,'menu-de-568x320.png');
        const label=await page.locator('.back').getAttribute('href');assert.ok(label.includes('lang='+locale));
        const staticBindings=await page.locator('[data-i18n]').evaluateAll(nodes=>nodes.filter(n=>n.textContent.includes('asteroidPatrol.')).map(n=>n.outerHTML));
        assert.deepEqual(staticBindings,[]);
        await page.locator('[data-action="campaign"]').click();
        if(await page.locator('[data-action="startOver"]').count())await page.locator('[data-action="startOver"]').click();
        assert.ok(await page.locator('#overlay').isHidden());
        await layout(page,`${locale} ${width}×${height} flight`);
        if(locale==='zh-CN'){
          if([320,390,568,768,1280].includes(width))await snapshot(page,`flight-${width}x${height}.png`);
          report.viewports.push({width,height});
        }
        await page.keyboard.press('KeyP');
        await layout(page,`${locale} ${width}×${height} pause`);
      }
    }
    report.scenarios.push('8 languages × 9 viewports: menu, live play and pause fit with visible lobby and controls');

    await page.setViewportSize({width:320,height:568});await page.goto(url);await page.locator('#help').click();
    await snapshot(page,'help-320x568.png');await page.locator('[data-action="backGame"]').click();

    await page.setViewportSize({width:390,height:844});await page.goto(url);await page.locator('[data-action="campaign"]').click();
    if(await page.locator('[data-action="startOver"]').count())await page.locator('[data-action="startOver"]').click();
    const session=await context.newCDPSession(page);
    const thrust=await page.locator('[data-control="thrust"]').boundingBox(),fire=await page.locator('[data-control="fire"]').boundingBox();
    const touches=[{x:thrust.x+thrust.width/2,y:thrust.y+thrust.height/2,id:1},{x:fire.x+fire.width/2,y:fire.y+fire.height/2,id:2}];
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:touches});await page.waitForTimeout(750);
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    const touched=await pausedSave(page);assert.ok(touched.stats.shots>=2);assert.ok(Math.hypot(touched.ship.vx,touched.ship.vy)>25);
    await page.setViewportSize({width:844,height:390});await page.locator('[data-action="resume"]').click();
    await page.waitForTimeout(100);const rotated=await pausedSave(page);assert.equal(rotated.wave,touched.wave);assert.ok(rotated.elapsed>=touched.elapsed);
    report.scenarios.push('real simultaneous multitouch thrust + fire; orientation change retains flight');

    await page.evaluate(()=>window.BooplandI18n.setLanguage('ja',false));
    assert.equal(await page.title(),messages.ja.pageTitle);
    const beforeLang=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE);
    await page.evaluate(()=>window.BooplandI18n.setLanguage('de',false));
    const afterLang=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE);
    assert.deepEqual(afterLang,beforeLang);report.scenarios.push('live language changes preserve flight');

    await page.goto(url);await page.evaluate(key=>localStorage.setItem(key,'{broken'),SAVE);await page.reload();
    assert.equal(await page.locator('[data-action="continueSave"]').count(),0);await page.locator('[data-action="campaign"]').click();
    assert.ok(await page.locator('#overlay').isHidden());report.scenarios.push('corrupt local save falls back to playable new flight');

    await context.close();
    const blocked=await browser.newContext({viewport:{width:360,height:640}});
    await blocked.addInitScript(()=>{
      for(const name of ['getItem','setItem','removeItem'])Object.defineProperty(Storage.prototype,name,{value(){throw new DOMException('Blocked','SecurityError');}});
    });
    const blockedPage=await blocked.newPage();blockedPage.on('pageerror',error=>report.errors.push(String(error)));
    await blockedPage.goto(file.replace('zh-CN','fr'));assert.ok((await blockedPage.locator('#panel-foot').textContent()).includes(messages.fr.noSaveFoot));
    await blockedPage.locator('[data-action="campaign"]').click();await blockedPage.keyboard.down('Space');await blockedPage.waitForTimeout(200);await blockedPage.keyboard.up('Space');
    await blockedPage.keyboard.press('KeyP');assert.equal(await blockedPage.locator('#panel-title').textContent(),messages.fr.pauseTitle);
    assert.ok((await blockedPage.locator('.back').getAttribute('href')).includes('lang=fr'));
    await layout(blockedPage,'blocked storage');await blocked.close();
    report.scenarios.push('storage denied on file:// remains playable and preserves URL language');

    assert.deepEqual(failures,[]);assert.deepEqual(report.errors,[]);
    report.scenarios.push('no page script errors or failed resource requests');
    report.status='passed';
    console.log(JSON.stringify(report,null,2));
  } catch(error) {report.status='failed';report.failure=String(error.stack||error);console.error(report.failure);process.exitCode=1;}
  finally {
    if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve));
    fs.writeFileSync(path.join(output,'browser-report.json'),JSON.stringify(report,null,2)+'\n');
  }
})();
