'use strict';
// Optional real-browser acceptance check. No npm packages or visible browser.
// Uses a private, temporary profile inside this game's qa/ directory only.
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const http = require('node:http');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const messages = require('./translations.js');
const browserPath = process.env.MAHJONG_BROWSER || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
].find(candidate => fs.existsSync(candidate));
if (!browserPath) throw new Error('Chrome or Edge is required. Set MAHJONG_BROWSER to its executable.');
const qa = process.env.MAHJONG_QA || path.resolve(__dirname, 'qa');
fs.mkdirSync(qa, { recursive: true });
const profile = fs.mkdtempSync(path.join(qa, 'browser-profile-'));
const browser = spawn(browserPath, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
const checks = [], errors = [];
let ws, sessionId, seq = 0, previewServer;
const pending = new Map();
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
function command(method, params = {}, target = sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++seq;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 20000);
    pending.set(id, { resolve: result => { clearTimeout(timer); resolve(result); }, reject: error => { clearTimeout(timer); reject(error); } });
    ws.send(JSON.stringify({ id, method, params, ...(target ? { sessionId: target } : {}) }));
  });
}
async function evaluate(expression) {
  const response = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(JSON.stringify(response.exceptionDetails));
  return response.result.value;
}
async function waitFor(expression, description) {
  for (let i = 0; i < 150; i++) {
    try { if (await evaluate(expression)) return; } catch { /* navigation replaces execution contexts */ }
    await delay(40);
  }
  throw new Error(`Timed out: ${description}`);
}
const frame = () => evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
async function click(selector, touch = false) {
  const point = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el || el.hidden || el.disabled) throw Error('Unavailable control: '+${JSON.stringify(selector)}); const r=el.getBoundingClientRect(); return { x:r.x+r.width/2, y:r.y+r.height/2, hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button,a')===el }; })()`);
  assert.equal(point.hit, true, `Control obscured: ${selector}`);
  if (touch) {
    await command('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: point.x, y: point.y, radiusX: 2, radiusY: 2 }] });
    await command('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await command('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 });
    await command('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 });
  }
  await frame();
}
async function key(key) {
  const code = key.length === 1 ? `Key${key.toUpperCase()}` : key;
  const keyCode = { Enter: 13, Escape: 27, ArrowRight: 39, ArrowLeft: 37, ArrowUp: 38, ArrowDown: 40 }[key] || key.toUpperCase().charCodeAt(0);
  await command('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode, ...(key.length === 1 ? { text: key } : key === 'Enter' ? { text: '\r', unmodifiedText: '\r' } : {}) });
  await command('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode });
  await frame();
}
async function size(width, height, mobile = width < 900) {
  await command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile, screenWidth: width, screenHeight: height });
  await command('Emulation.setTouchEmulationEnabled', { enabled: mobile, maxTouchPoints: 1 });
  await frame();
}
const entryUrl = pathToFileURL(path.join(__dirname, 'index.html')).href;
async function navigate(language = 'zh-CN') {
  await command('Page.navigate', { url: `${entryUrl}?lang=${language}` });
  await waitFor(`location.protocol === 'file:' && document.readyState === 'complete' && !!window.MahjongSolitaire && !!document.querySelector('#menu-dialog[open]')`, 'game startup');
  await frame();
}
async function installSession(value) {
  await installSave(JSON.stringify(E.sessionSnapshot(value)));
  await click('#resume');
}
async function installSave(raw) {
  // Install after navigation: the departing game legitimately saves on pagehide.
  const injection = await command('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('boopland-mahjong-solitaire-v1', ${JSON.stringify(raw)})` });
  await navigate();
  await command('Page.removeScriptToEvaluateOnNewDocument', { identifier: injection.identifier });
}
async function assertLayout(label) {
  const layout = await evaluate(`(() => { const rect = el => { const r=el.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; }; const b=rect(document.querySelector('#board')); const v=rect(document.querySelector('#viewport')); return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,board:b,viewport:v,controls:[...document.querySelectorAll('.topbar a,.topbar button,.controls button')].map(rect),dialogOpen:!!document.querySelector('dialog[open]')}; })()`);
  assert.equal(layout.dialogOpen, false, label);
  assert.ok(layout.scrollWidth <= layout.width + 1 && layout.scrollHeight <= layout.height + 1, `Page overflow: ${label} ${JSON.stringify(layout)}`);
  for (const rect of layout.controls) {
    assert.ok(rect.x >= -1 && rect.y >= -1 && rect.x + rect.w <= layout.width + 1 && rect.y + rect.h <= layout.height + 1, `Control outside viewport: ${label}`);
    assert.ok(rect.h >= 39, `Control too short: ${label}`);
  }
  assert.ok(layout.board.w <= layout.viewport.w + 1 && layout.board.h <= layout.viewport.h + 1, `Board clipped: ${label}`);
  checks.push({ name: `Viewport ${label}`, passed: true });
}
async function screenshot(name) {
  const result = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.writeFileSync(path.join(qa, `${name}.png`), Buffer.from(result.data, 'base64'));
}

(async () => {
  try {
    const endpoint = await new Promise((resolve, reject) => {
      let output = '';
      const timer = setTimeout(() => reject(new Error('Headless browser did not start')), 20000);
      browser.stderr.on('data', chunk => {
        output += chunk;
        const match = output.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (match) { clearTimeout(timer); resolve(match[1]); }
      });
      browser.once('error', reject);
    });
    ws = new WebSocket(endpoint);
    await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
    ws.addEventListener('message', event => {
      const data = JSON.parse(event.data);
      if (data.id && pending.has(data.id)) {
        const task = pending.get(data.id); pending.delete(data.id);
        if (data.error) task.reject(new Error(JSON.stringify(data.error))); else task.resolve(data.result);
      } else if (data.method === 'Runtime.exceptionThrown') errors.push(data.params.exceptionDetails);
      else if (data.method === 'Log.entryAdded' && data.params.entry.level === 'error') errors.push(data.params.entry);
    });
    const target = (await command('Target.getTargets', {}, null)).targetInfos.find(t => t.type === 'page');
    sessionId = (await command('Target.attachToTarget', { targetId: target.targetId, flatten: true }, null)).sessionId;
    await command('Page.enable'); await command('Runtime.enable'); await command('Log.enable');
    await size(1280, 720, false); await navigate(); await screenshot('intro-desktop');
    await click('#start');
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`), '144');
    const freePair = await evaluate(`MahjongSolitaire.pairs(MahjongSolitaire.readSave(localStorage,'boopland-mahjong-solitaire-v1').session.game)[0]`);
    for (const id of freePair) await click(`[data-id="${id}"]`);
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`), '142');
    await click('#undo');
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`), '144');
    await key('h');
    assert.equal(await evaluate(`document.querySelectorAll('.is-hint').length`), 2);
    await key('Escape');
    assert.equal(await evaluate(`document.querySelectorAll('.is-hint').length`), 0);
    checks.push({ name: 'Actual mouse pair, undo, keyboard hint and Escape', passed: true });
    await evaluate(`document.querySelector('.tile.is-free').focus()`);
    const firstFocus = await evaluate(`document.activeElement.dataset.id`);
    await key('ArrowRight');
    assert.notEqual(await evaluate(`document.activeElement.dataset.id`),firstFocus);
    await key('Enter');
    assert.equal(await evaluate(`document.activeElement.getAttribute('aria-pressed')`),'true');
    await key('Escape');
    const keyboardPair = await evaluate(`MahjongSolitaire.pairs(MahjongSolitaire.readSave(localStorage,'boopland-mahjong-solitaire-v1').session.game)[0]`);
    for(const id of keyboardPair) {
      await evaluate(`document.querySelector('[data-id="${id}"]').focus()`);
      await key('Enter');
    }
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`),'142');
    await key('u');
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`),'144');
    checks.push({ name:'Keyboard arrows, Enter pairing and U undo',passed:true });
    await delay(1100);
    const beforePause = await evaluate(`document.querySelector('#time').textContent`);
    await click('#menu'); await delay(1300);
    assert.equal(await evaluate(`document.querySelector('#time').textContent`),beforePause);
    await click('#resume');
    checks.push({ name:'Menu pauses the clock without changing progress',passed:true });

    const views = [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
    for (const [width,height] of views) {
      await size(width,height); await assertLayout(`${width}×${height}`);
      if (['390×844','568×320','768×1024','1280×720'].includes(`${width}×${height}`)) await screenshot(`board-${width}x${height}`);
    }
    await size(390,844);
    await click('#zoom', true);
    assert.equal(await evaluate(`document.querySelector('#zoom').getAttribute('aria-pressed')`), 'true');
    const zoomSize = await evaluate(`document.querySelector('.tile:not([hidden])').getBoundingClientRect().width`);
    assert.ok(zoomSize >= 44);
    await screenshot('zoom-phone');
    await click('#zoom', true);
    const touchPair = await evaluate(`MahjongSolitaire.pairs(MahjongSolitaire.readSave(localStorage,'boopland-mahjong-solitaire-v1').session.game)[0]`);
    for (const id of touchPair) await click(`[data-id="${id}"]`, true);
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`), '142');
    checks.push({ name: 'Emulated touch pair and 44px enlarged tiles', passed: true });
    await navigate();
    assert.equal(await evaluate(`document.querySelector('#resume').hidden`), false);
    await click('#resume');
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`), '142');
    await click('#menu'); await click('#restart');
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`), '144');
    checks.push({ name: 'Refresh, continue and restart preserve the deal correctly', passed: true });

    await size(1280,720,false);
    await installSession(E.createSession('journey', 20261201));
    const certificate = E.createSession('journey', 20261201).game.solution;
    for (const pair of certificate) for (const id of pair) await click(`[data-id="${id}"]`);
    assert.equal(await evaluate(`document.querySelector('#result-dialog').open`), true);
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`), '0');
    await screenshot('victory');
    await click('#result-undo');
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`), '2');
    for (const id of certificate.at(-1)) await click(`[data-id="${id}"]`);
    await click('#next');
    assert.equal(await evaluate(`MahjongSolitaire.readSave(localStorage,'boopland-mahjong-solitaire-v1').session.round`), 1);
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`), '144');
    checks.push({ name: 'Entire 144-tile board cleared through real clicks; victory undo and next chapter', passed: true });
    let journeyReference=E.createSession('journey',20261201);
    for(let round=0;round<3;round++) {
      if(round>0) {
        for(const pair of journeyReference.game.solution) for(const id of pair) await click(`[data-id="${id}"]`);
        assert.equal(await evaluate(`document.querySelector('#remaining').textContent`),'0');
        if(round===1) await click('#next');
      }
      for(const pair of journeyReference.game.solution) journeyReference.game=E.removePair(journeyReference.game,...pair).state;
      if(round<2) journeyReference=E.advance(journeyReference);
    }
    assert.equal(await evaluate(`document.querySelector('#result-title').textContent`),messages['zh-CN'].journeyWon);
    checks.push({name:'All three 144-tile layouts completed using actual mouse input',passed:true});

    let finalJourney = E.createSession('journey', 100);
    for (let round=0; round<3; round++) {
      for (const pair of finalJourney.game.solution) finalJourney.game = E.removePair(finalJourney.game, ...pair).state;
      if (round < 2) finalJourney = E.advance(finalJourney);
    }
    await installSession(finalJourney);
    assert.equal(await evaluate(`document.querySelector('#result-title').textContent`), messages['zh-CN'].journeyWon);
    assert.match(await evaluate(`document.querySelector('#result-text').textContent`), /432/);
    checks.push({ name: 'Completed journey resumes to the final 432-tile result', passed: true });

    let stuck = null;
    for (let seed=0;seed<50&&!stuck;seed++) {
      const candidate = E.createSession('garden',seed), rng=E.random(seed);
      while (E.status(candidate.game)==='playing') {
        const pairs=E.pairs(candidate.game);
        candidate.game=E.removePair(candidate.game,...pairs[Math.floor(rng()*pairs.length)]).state;
      }
      if (E.status(candidate.game)==='stuck') stuck=candidate;
    }
    assert.ok(stuck);
    await installSession(stuck);
    assert.equal(await evaluate(`document.querySelector('#result-title').textContent`), messages['zh-CN'].stuckTitle);
    await click('#result-undo');
    assert.equal(await evaluate(`document.querySelector('#result-dialog').open`), false);
    assert.ok(Number(await evaluate(`document.querySelector('#pairs').textContent`))>0);
    checks.push({ name: 'Real dead-end save shows loss and undo restores a legal pair', passed: true });

    await installSession(E.createSession('bridge',9));
    const translationPair=E.createSession('bridge',9).game.solution[0];
    for(const id of translationPair) await click(`[data-id="${id}"]`);
    for (const locale of Object.keys(messages)) {
      await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(locale)},false)`);
      await size(320,568); await assertLayout(`${locale} 320×568`);
      assert.equal(await evaluate('document.title'), messages[locale].pageTitle);
      assert.equal(await evaluate(`document.querySelector('.back-link').href.includes('lang='+encodeURIComponent(${JSON.stringify(locale)}))`), true);
      assert.equal(await evaluate(`document.querySelector('.tile.is-free').getAttribute('aria-label').includes('stackPairs.')`), false);
      await click('#help');
      const helpFit = await evaluate(`(() => {const d=document.querySelector('#help-dialog'),r=d.getBoundingClientRect();return r.x>=0&&r.y>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&d.scrollHeight>=d.clientHeight;})()`);
      assert.equal(helpFit,true);
      for(const atBottom of [false,true]) {
        await evaluate(`(() => {const d=document.querySelector('#help-dialog');d.scrollTop=${atBottom ? 'd.scrollHeight' : '0'};})()`);
        await frame();
        assert.equal(await evaluate(`(() => {const link=document.querySelector('#help-dialog .dialog-nav a'),r=link.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===link;})()`),true,`Persistent help exit in ${locale}`);
      }
      await click('#close-help');
      assert.equal(await evaluate(`document.querySelector('#remaining').textContent`),'142');
      if(locale==='de') await screenshot('german-320x568');
    }
    checks.push({ name: 'Eight languages: title, tile labels, live changes, help dialog, progress and lobby language', passed: true });

    await installSave('{broken');
    assert.equal(await evaluate(`document.querySelector('#save-note').textContent`),messages['zh-CN'].saveBad);
    await click('#start');
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`),'144');
    checks.push({ name:'Damaged storage is rejected and a new game remains playable',passed:true });

    // Verify relative assets under a URL subdirectory on an ephemeral loopback server.
    const allowed = new Map([
      ...['index.html','style.css','translations.js','engine.js','game.js','leaf.webp','stone.webp','star.webp','blossom.webp'].map(name=>[`/preview/games/mahjong-solitaire/${name}`,path.join(__dirname,name)]),
      ...['game-loader.js','loading-notes.js','assets/illustrated-play.css','assets/game-paper.css','assets/game-grain.svg','assets/desk-linen.svg',...fs.readdirSync(path.resolve(__dirname,'../../assets/fonts')).filter(f=>/^huiwen-game-titles-\d+\.woff2$/.test(f)).map(f=>'assets/fonts/'+f),'assets/fonts/huiwen-loading.woff2'].map(name => ['/preview/'+name,path.resolve(__dirname,'../../'+name)]),
      ['/preview/i18n.js',path.resolve(__dirname,'../../i18n.js')],
      ['/preview/analytics.js',path.resolve(__dirname,'../../analytics.js')]
    ]);
    previewServer=http.createServer((request,response)=>{
      const pathname=new URL(request.url,'http://localhost').pathname;
      if(pathname==='/favicon.ico') {response.writeHead(204);response.end();return;}
      const filename=allowed.get(pathname);
      if(!filename) {response.writeHead(404);response.end();return;}
      response.setHeader('Content-Type',filename.endsWith('.webp')?'image/webp':filename.endsWith('.svg')?'image/svg+xml':filename.endsWith('.woff2')?'font/woff2':filename.endsWith('.css')?'text/css':filename.endsWith('.js')?'text/javascript':'text/html; charset=utf-8');
      response.end(fs.readFileSync(filename));
    });
    await new Promise(resolve=>previewServer.listen(0,'127.0.0.1',resolve));
    const serverUrl=`http://127.0.0.1:${previewServer.address().port}/preview/games/mahjong-solitaire/index.html?lang=fr`;
    await command('Page.navigate',{url:serverUrl});
    await waitFor(`location.protocol==='http:'&&document.readyState==='complete'&&!!document.querySelector('#menu-dialog[open]')`,'HTTP preview');
    await frame(); await click('#start');
    assert.equal(await evaluate('document.title'),messages.fr.pageTitle);
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`),'144');
    assert.equal(await evaluate(`document.querySelector('.back-link').href.endsWith('/preview/games.html?lang=fr')`),true);
    checks.push({name:'Static HTTP subdirectory loading with translated lobby URL',passed:true});

    await command('Page.addScriptToEvaluateOnNewDocument',{source:`Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError')}})`});
    await navigate();
    assert.equal(await evaluate(`document.querySelector('#save-note').textContent`),messages['zh-CN'].saveOff);
    await click('#start');
    await size(390,844);
    const blockedPair=await evaluate(`(() => {const groups={};for(const el of document.querySelectorAll('.tile[data-free="true"]')){const face=el.dataset.face,key=MahjongSolitaire.matchKey(face);(groups[key]??=[]).push(+el.dataset.id);}return Object.values(groups).find(ids=>ids.length>=2).slice(0,2);})()`);
    for(const id of blockedPair) await click(`[data-id="${id}"]`,true);
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`),'142');
    await key('u');
    assert.equal(await evaluate(`document.querySelector('#remaining').textContent`),'144');
    checks.push({name:'Denied localStorage still supports pair removal and undo',passed:true});
    assert.deepEqual(errors,[],'Browser console and resource errors');
    checks.push({name:'No JavaScript exceptions or missing-resource errors',passed:true});
    const version=await command('Browser.getVersion',{},null);
    const report={browser:version.product,protocols: ['file:','http: (loopback, subdirectory)'],checks,passed:checks.length,failed:0,errors,limitations:['Headless Chrome with emulated touch; physical devices and assistive technologies were not tested.','The 15–35 minute journey length is a design target, not a measured user-study result.']};
    fs.writeFileSync(path.join(qa,'browser-report.json'),JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify(report,null,2));
  } catch(error) {
    try { await screenshot('failure'); } catch {}
    fs.writeFileSync(path.join(qa,'browser-report.json'),JSON.stringify({checks,passed:checks.length,failed:1,error:error.stack,errors},null,2)+'\n');
    console.error(error.stack); process.exitCode=1;
  } finally {
    if(previewServer) previewServer.close();
    if(ws?.readyState===WebSocket.OPEN) {try{await command('Browser.close',{},null);}catch{} ws.close();}
    if(browser.exitCode===null) { await Promise.race([new Promise(resolve=>browser.once('exit',resolve)),delay(2500)]); }
    if(browser.exitCode===null) browser.kill();
    await delay(500);
    const resolved=path.resolve(profile);
    if(resolved.startsWith(qa+path.sep)) {try{fs.rmSync(resolved,{recursive:true,force:true,maxRetries:5,retryDelay:200});}catch{}}
  }
})();
