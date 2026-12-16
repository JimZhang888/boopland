// Dependency-free real Chrome tests. Uses a separate hidden headless profile.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const chromePath = process.env.TENT_CAMP_CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const artifacts = process.env.TENT_CAMP_QA || path.resolve(__dirname, '../../../.qa/upgrade88/tent-camp');
const profile = path.resolve(artifacts, '.browser-profile-' + process.pid);

const gameURL = pathToFileURL(path.join(__dirname, 'index.html')).href;
const saveKey = 'boopland-tent-camp-v1';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const results = [], errors = [], layouts = [];
let browser, socket, send;

async function run() {
  fs.mkdirSync(profile, { recursive: true }); fs.mkdirSync(artifacts, { recursive: true });
  browser = spawn(chromePath, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-extensions', '--disable-sync', '--disable-component-update', '--hide-scrollbars', 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let port;
  for (let i = 0; i < 100; i++) {
    if (fs.existsSync(path.join(profile, 'DevToolsActivePort'))) { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; break; }
    await sleep(100);
  }
  if (!port) throw new Error('Isolated headless Chrome did not start');
  const tabs = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  socket = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let sequence = 0; const pending = new Map();
  send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++sequence; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  socket.addEventListener('message', event => {
    const value = JSON.parse(event.data);
    if (value.id) { const entry = pending.get(value.id); pending.delete(value.id); if (value.error) entry?.reject(new Error(JSON.stringify(value.error))); else entry?.resolve(value.result); }
    if (value.method === 'Runtime.exceptionThrown') errors.push(value.params.exceptionDetails.exception?.description || value.params.exceptionDetails.text);
    if (value.method === 'Log.entryAdded' && value.params.entry.level === 'error') errors.push(value.params.entry.text);
  });
  await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  };
  const settle = () => evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
  const viewport = async (width, height, mobile = false) => { await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile }); await settle(); };
  const navigate = async (lang = 'en') => {
    const previousOrigin = await evaluate('performance.timeOrigin');
    await send('Page.navigate', { url: gameURL + '?lang=' + lang });
    let loaded = false;
    for (let i = 0; i < 100; i++) { if (await evaluate('performance.timeOrigin !== ' + previousOrigin + ' && document.readyState === "complete" && !!document.querySelector(".cell")')) { loaded = true; break; } await sleep(50); }
    assert.ok(loaded, 'New document finished loading');
    await settle();
  };
  const click = async (selector, touch = false, right = false) => {
    if(selector.includes("data-level")){await evaluate('document.querySelector('+JSON.stringify(selector)+').scrollIntoView({block:"center"})');await settle();}
    const rect = await evaluate('(()=>{const e=document.querySelector(' + JSON.stringify(selector) + ');if(!e)throw Error("Missing selector");const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height,disabled:!!e.disabled};})()');
    assert.ok(rect.w > 0 && rect.h > 0 && !rect.disabled, 'Target is available: ' + selector);
    if (touch) { await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: rect.x, y: rect.y, id: 1 }] }); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else { await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: right ? 'right' : 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: right ? 'right' : 'left', clickCount: 1 }); }
    await settle();
  };
  const press = async (key, code = key, virtualKey) => {
    const params = { key, code }; if (virtualKey) params.windowsVirtualKeyCode = virtualKey;
    await send('Input.dispatchKeyEvent', { type: 'keyDown', ...params }); await send('Input.dispatchKeyEvent', { type: 'keyUp', ...params }); await settle();
  };
  const closeModal = async () => { if (await evaluate('document.querySelector("dialog").open')) await click('#dialog-close'); };
  const fresh = async () => {
    const script = await send('Page.addScriptToEvaluateOnNewDocument', { source: 'localStorage.removeItem(' + JSON.stringify(saveKey) + ');' });
    await navigate(); await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: script.identifier }); await closeModal();
  };
  const read = () => evaluate('JSON.parse(localStorage.getItem(' + JSON.stringify(saveKey) + '))');
  const screenshot = async name => { const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); fs.writeFileSync(path.join(artifacts, name + '.png'), Buffer.from(result.data, 'base64')); };
  const scenario = async (name, fn) => {
    try { await fn(); results.push({ name, passed: true }); console.log('PASS', name); }
    catch (error) { results.push({ name, passed: false, error: error.message }); console.error('FAIL', name, error.message); await screenshot('failure-' + results.length); }
  };
  await viewport(1280, 720); await navigate();
  await scenario('file URL loads scripts, translated title, welcome and language-preserving lobby link', async () => {
    assert.equal(await evaluate('document.title'), 'Woodland Tents');
    assert.equal(await evaluate('document.querySelectorAll(".cell").length'), 25);
    assert.equal(await evaluate('document.querySelector("dialog").open'), true);
    assert.ok(await evaluate('document.querySelector(".back-link").href.endsWith("games.html?lang=en")'));
    await closeModal();
  });
  await scenario('mouse tent/grass/erase, right-click, duplicate toggle and undo', async () => {
    const p = await evaluate('TentCampLevels[0]'); const i = p.solution[0];
    await click('[data-index="' + i + '"]'); assert.equal((await read()).sessions[p.id].cells[i], 1);
    await click('[data-index="' + i + '"]'); assert.equal((await read()).sessions[p.id].cells[i], 0);
    await click('[data-index="' + i + '"]', false, true); assert.equal((await read()).sessions[p.id].cells[i], 2);
    await click('#undo-button'); assert.equal((await read()).sessions[p.id].cells[i], 0);
    await click('#tool-grass'); await click('[data-index="' + i + '"]'); assert.equal((await read()).sessions[p.id].cells[i], 2);
    await click('#tool-erase'); await click('[data-index="' + i + '"]'); assert.equal((await read()).sessions[p.id].cells[i], 0);
  });
  await scenario('bad grass blocks solution, check explains failure, hint repairs and undo restores', async () => {
    await fresh(); const p = await evaluate('TentCampLevels[0]'), i = p.solution[0];
    await click('#tool-grass'); await click('[data-index="' + i + '"]'); await click('#check-button');
    assert.match(await evaluate('document.querySelector("#message").textContent'), /cannot lead/);
    for(let stage=0;stage<3;stage++)await click('#hint-button'); assert.equal((await read()).sessions[p.id].cells[i], 1);
    assert.equal(await evaluate('document.querySelectorAll(".cell.hinted").length'), 1);
    await click('#undo-button'); assert.equal((await read()).sessions[p.id].cells[i], 2);
  });
  await scenario('keyboard modes, roving focus, arrow movement, space and Z undo work', async () => {
    await fresh(); const p = await evaluate('TentCampLevels[0]'), i = p.solution[0];
    await click('[data-index="' + i + '"]'); await press('g', 'KeyG', 71); await press(' ', 'Space', 32);
    assert.equal((await read()).sessions[p.id].cells[i], 2);
    await press('z', 'KeyZ', 90); assert.equal((await read()).sessions[p.id].cells[i], 1);
    await press('ArrowDown', 'ArrowDown', 40); assert.equal(await evaluate('Number(document.activeElement.dataset.index)'), Math.min(i + 5, 24));
    assert.equal(await evaluate(`document.querySelectorAll('.cell[tabindex="0"]').length`), 1);
  });
  await scenario('reload restores marks and undo history; restart confirmation resets one level', async () => {
    await fresh(); const p = await evaluate('TentCampLevels[0]'), i = p.solution[0];
    await click('[data-index="' + i + '"]'); await navigate();
    assert.equal((await read()).sessions[p.id].cells[i], 1); assert.equal(await evaluate('document.querySelector("#undo-button").disabled'), false);
    await click('#restart-button'); await click('#dialog-content .dialog-actions button:last-child');
    const state = (await read()).sessions[p.id]; assert.equal(state.moves, 0); assert.equal(state.elapsed, 0); assert.ok(state.cells.every(x => x === 0));
  });
  await scenario('touch input marks grass and tents on a phone viewport', async () => {
    await viewport(390, 844, true); await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 }); await fresh();
    const p = await evaluate('TentCampLevels[0]'), i = p.solution[0];
    await click('#tool-grass', true); await click('[data-index="' + i + '"]', true); assert.equal((await read()).sessions[p.id].cells[i], 2);
    await click('#tool-tent', true); await click('[data-index="' + i + '"]', true); assert.equal((await read()).sessions[p.id].cells[i], 1);
    await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  });
  await scenario('victory modal, pairing overlay, undo after victory and next puzzle are functional', async () => {
    await viewport(1280, 720); await fresh(); const p = await evaluate('TentCampLevels[0]');
    for (const i of p.solution) await click('[data-index="' + i + '"]');
    assert.equal((await read()).sessions[p.id].won, true); assert.equal(await evaluate('document.querySelector("dialog").open'), true);
    assert.equal(await evaluate('document.querySelectorAll("#pair-links path").length'), p.trees.length);
    await screenshot('victory-desktop'); await closeModal(); await click('#undo-button'); assert.equal((await read()).sessions[p.id].won, false);
    await click('[data-index="' + p.solution.at(-1) + '"]'); await click('#dialog-content .dialog-actions button:last-child');
    assert.equal((await read()).current, 'camp-02'); assert.ok((await read()).completed[p.id]);
  });
  await scenario('level picker preserves independent unfinished boards', async () => {
    await fresh(); const p = await evaluate('TentCampLevels[0]'); await click('[data-index="' + p.solution[0] + '"]');
    await click('#levels-button'); await click('[data-level="23"]'); assert.equal(await evaluate('document.querySelectorAll(".cell").length'), 64);
    await click('#levels-button'); await click('[data-level="0"]'); assert.equal((await read()).sessions[p.id].cells[p.solution[0]], 1);
  });
  await scenario('active clock advances and pauses while instructions are open', async () => {
    await fresh(); await sleep(1200); const before = await evaluate('document.querySelector("#time").textContent');
    assert.notEqual(before, '00:00'); await click('#rules-button'); await sleep(1200);
    assert.equal(await evaluate('document.querySelector("#time").textContent'), before); await closeModal();
  });
  await scenario('all eight languages fit all nine portrait/landscape viewports on the 8x8 board', async () => {
    await click('#levels-button'); await click('[data-level="23"]');
    const languages = ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR'];
    const sizes = [[320, 568], [360, 640], [390, 844], [568, 320], [844, 390], [768, 1024], [1024, 768], [1280, 720], [1920, 1080]];
    for (const lang of languages) {
      await evaluate('BooplandI18n.setLanguage(' + JSON.stringify(lang) + ',false)');
      assert.equal(await evaluate('document.documentElement.lang'), lang);
      assert.ok(await evaluate('document.querySelector(".back-link").href.endsWith("lang=' + lang + '")'));
      assert.equal(await evaluate('document.title === TentCampMessages[' + JSON.stringify(lang) + '].title'), true);
      for (const [width, height] of sizes) {
        await viewport(width, height);
        const metrics = await evaluate(`(()=>{const ids=['.topbar','.back-link','#rules-button','#board-wrap','.notebook','#levels-button','#tool-tent','#tool-grass','#tool-erase','#undo-button','#hint-button','#check-button','#restart-button']; const bounds=ids.map(selector=>{const r=document.querySelector(selector).getBoundingClientRect();return {selector,x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height};});const cell=document.querySelector('.cell').getBoundingClientRect();return {scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,width:innerWidth,height:innerHeight,cell:cell.width,bounds};})()`);
        layouts.push({ lang, width, height, cell: Number(metrics.cell.toFixed(1)), scrollWidth: metrics.scrollWidth, scrollHeight: metrics.scrollHeight });
        assert.ok(metrics.scrollWidth <= width + 1 && metrics.scrollHeight <= height + 1, `${lang} ${width}x${height} page overflow: ${JSON.stringify(metrics)}`);
        for (const rect of metrics.bounds) assert.ok(rect.x >= -1 && rect.y >= -1 && rect.right <= width + 1 && rect.bottom <= height + 1 && rect.w > 0 && rect.h > 0, `${lang} ${width}x${height} ${JSON.stringify(rect)}`);
        if (lang === 'zh-CN' && [[320,568],[568,320],[390,844],[768,1024],[1280,720]].some(([w,h]) => w === width && h === height)) await screenshot('board-' + width + 'x' + height);
        if (lang === 'de' && [[320,568],[568,320]].some(([w,h]) => w === width && h === height)) await screenshot('german-' + width + 'x' + height);
      }
    }
  });
  await scenario('rules and level picker stay reachable in the shortest landscape viewport', async () => {
    await viewport(568, 320); await click('#rules-button');
    assert.ok(await evaluate('document.querySelector("dialog").getBoundingClientRect().bottom <= innerHeight'));
    assert.ok(await evaluate('document.querySelector("#dialog-content .dialog-scroll").scrollHeight > document.querySelector("#dialog-content .dialog-scroll").clientHeight'));
    await screenshot('rules-landscape'); await press('Escape', 'Escape', 27); assert.equal(await evaluate('document.querySelector("dialog").open'), false);
    await click('#levels-button'); await evaluate('document.querySelector("#dialog-content .dialog-scroll").scrollTop=10000'); await settle();
    await click('[data-level="59"]'); assert.equal(await evaluate('document.querySelector("dialog").open'), false);
  });
  await scenario('live language updates preserve marks and modal text', async () => {
    await viewport(1280,720); await fresh(); const p = await evaluate('TentCampLevels[0]'); await click('[data-index="' + p.solution[0] + '"]');
    await click('#rules-button'); await evaluate('BooplandI18n.setLanguage("de",false)');
    assert.equal((await read()).sessions[p.id].cells[p.solution[0]], 1);
    assert.equal(await evaluate('document.querySelector("#dialog-title").textContent'), 'Vier Regeln im Wald');
    await closeModal();
  });
  await scenario('all 60 puzzles are won through real clicks and the final notebook completion is reachable', async () => {
    await fresh(); const puzzles = await evaluate('TentCampLevels');
    for (let index = 0; index < puzzles.length; index++) {
      const p = puzzles[index];
      for (const i of p.solution) await click('[data-index="' + i + '"]');
      const campaign = await read(); assert.equal(campaign.sessions[p.id].won, true); assert.equal(Object.keys(campaign.completed).length, index + 1);
      if (index < puzzles.length-1) await click('#dialog-content .dialog-actions button:last-child');
    }
    assert.equal(await evaluate('document.querySelector("#dialog-title").textContent'), 'All 60 clearings are aglow.');
    await screenshot('campaign-complete'); await closeModal();
    for (const lang of ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR']) {
      await evaluate('BooplandI18n.setLanguage(' + JSON.stringify(lang) + ',false)');
      for (const [width, height] of [[320, 568], [360,640], [568,320], [844,390]]) {
        await viewport(width, height);
        const bounds = await evaluate(`(()=>{const r=document.querySelector('#next-button').getBoundingClientRect();const b=document.querySelector('#board-wrap').getBoundingClientRect();return {scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,bottom:r.bottom,boardBottom:b.bottom,boardTop:b.top,visible:r.width>0};})()`);
        assert.ok(bounds.visible && bounds.scrollWidth <= width + 1 && bounds.scrollHeight <= height + 1 && bounds.bottom <= height + 1 && bounds.boardBottom <= height + 1 && bounds.boardTop >= 0, 'Victory layout ' + lang + ' ' + width + 'x' + height + ' ' + JSON.stringify(bounds));
        if(lang === 'de' && width === 320) await screenshot('victory-german-phone');
      }
    }
    await viewport(1280,720); await click('#next-button'); assert.equal(await evaluate('document.querySelectorAll(".level-choice.done").length'),60); await closeModal();
  });
  await scenario('corrupt stored JSON is discarded and game remains playable', async () => {
    const script = await send('Page.addScriptToEvaluateOnNewDocument', { source: 'localStorage.setItem(' + JSON.stringify(saveKey) + ',"{broken");' });
    await navigate(); await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: script.identifier }); await closeModal();
    assert.equal(await evaluate('document.querySelectorAll(".cell").length'), 25);
    for(let stage=0;stage<3;stage++)await click('#hint-button'); assert.equal(Number(await evaluate('document.querySelector("#moves").textContent')), 1);
  });
  await scenario('blocked storage still supports playing, hints, undo and language links', async () => {
    const script = await send('Page.addScriptToEvaluateOnNewDocument', { source: 'Object.defineProperty(window,"localStorage",{get(){throw new DOMException("blocked","SecurityError")}});' });
    await navigate('ja'); await closeModal();
    assert.equal(await evaluate('document.querySelector("#save-note").textContent'), 'この訪問中のみ記録');
    for(let stage=0;stage<3;stage++)await click('#hint-button'); assert.equal(await evaluate('document.querySelector("#moves").textContent'), '1');
    await click('#undo-button'); assert.equal(await evaluate('document.querySelector("#moves").textContent'), '0');
    assert.ok(await evaluate('document.querySelector(".back-link").href.endsWith("lang=ja")'));
    await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: script.identifier });
  });
  await scenario('no browser script or resource errors occurred', async () => { assert.deepEqual(errors, []); });
  const report = { browser: 'Chrome headless (isolated profile)', urlMode: 'file://', passed: results.filter(r => r.passed).length, failed: results.filter(r => !r.passed).length, results, layouts, errors };
  fs.writeFileSync(path.join(artifacts, 'browser-results.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ passed: report.passed, failed: report.failed, viewportLanguageCombinations: layouts.length }));
  if (report.failed) process.exitCode = 1;
}
run().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => {
  if (send && socket?.readyState === 1) { try { await send('Browser.close'); } catch {} socket.close(); }
  if (browser && browser.exitCode === null) await Promise.race([new Promise(resolve => browser.once('exit', resolve)), sleep(3000)]);
  // Only the exact task-owned profile is eligible for recursive cleanup.
  if (path.dirname(profile) === path.resolve(artifacts) && path.basename(profile) === '.browser-profile-' + process.pid) {
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch { /* An OS lock may delay cleanup; no other directory is touched. */ }
  }
});
