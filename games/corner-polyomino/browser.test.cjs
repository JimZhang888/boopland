'use strict';
// Dependency-free, isolated headless Chromium checks. Does not use a visible browser,
// a shared profile, a fixed port, npm installation, or any game development server.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawn } = require('node:child_process');
const E = require('./engine');
const S = require('./session');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const root = __dirname, profile = path.resolve(root, `.browser-profile-${process.pid}`);
const artifacts = process.env.CORNER_ARTIFACTS || path.join(root, 'test-artifacts');
const gameURL = pathToFileURL(path.join(root, 'index.html')).href;
const storageKey = 'boopland-corner-polyomino-v1';
let child, socket, serial = 0, checked = 0;
const pending = new Map(), errors = [], report = { checks: [], viewports: [], languages: [] };
function check(name) { checked++; report.checks.push(name); console.log(`PASS ${name}`); }
function rpc(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++serial, timeout = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 15000);
    pending.set(id, { resolve: result => { clearTimeout(timeout); resolve(result); }, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await rpc('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
}
async function waitFor(expression, timeout = 5000) {
  const until = Date.now() + timeout;
  while (Date.now() < until) { if (await evaluate(expression)) return; await delay(30); }
  throw new Error(`Wait failed: ${expression}`);
}
async function navigate(language = 'zh-CN') {
  const previous = await evaluate('performance.timeOrigin');
  await rpc('Page.navigate', { url: `${gameURL}?lang=${language}` });
  await waitFor(`performance.timeOrigin!==${previous} && document.documentElement?.lang===${JSON.stringify(language)} && document.readyState==='complete' && !!window.CornerEngine && document.querySelectorAll('.piece').length===21`);
  await delay(80);
}
async function loadSave(text, language = 'zh-CN') {
  // Apply only after the old page's pagehide handler has saved its own state.
  const injection = await rpc('Page.addScriptToEvaluateOnNewDocument', {
    source: `localStorage.setItem(${JSON.stringify(storageKey)},${JSON.stringify(text)})`
  });
  await navigate(language);
  await rpc('Page.removeScriptToEvaluateOnNewDocument', { identifier: injection.identifier });
}
async function click(selector) {
  const rect = await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,disabled:e.disabled,w:r.width,h:r.height}})()`);
  assert.ok(rect.w > 0 && rect.h > 0, `visible ${selector}`); assert.ok(!rect.disabled, `enabled ${selector}`);
  await rpc('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
  await rpc('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x, y: rect.y, button: 'left', clickCount: 1 });
}
async function key(keyName, code, windowsVirtualKeyCode) {
  await rpc('Input.dispatchKeyEvent', { type: 'keyDown', key: keyName, code, windowsVirtualKeyCode });
  await rpc('Input.dispatchKeyEvent', { type: 'keyUp', key: keyName, code, windowsVirtualKeyCode });
}
const savedExpression = `JSON.parse(localStorage.getItem('${storageKey}'))`;
async function saved() { return evaluate(savedExpression); }
async function viewport(width, height) {
  await rpc('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 });
  await delay(100);
}
async function screenshot(name) {
  const result = await rpc('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await fs.writeFile(path.join(artifacts, name), Buffer.from(result.data, 'base64'));
}
async function geometry() {
  return evaluate(`(()=>{const ids=['board','place','rotate','flip','hint','undo','save','help','new'];return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,controls:ids.map(id=>{const r=document.getElementById(id).getBoundingClientRect();return {id,x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}})}})()`);
}
function completedSession(seed, rounds = 1) {
  let session = S.create({ seed, rounds }); const random = E.rng(seed);
  while (session.game.status === 'playing') {
    const choices = E.legalMoves(session.game);
    session = S.play(session, choices[Math.floor(random() * choices.length)]);
  }
  return session;
}
async function main() {
  const candidates = [process.env.CORNER_CHROME, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].filter(Boolean);
  let executable;
  for (const candidate of candidates) { try { await fs.access(candidate); executable = candidate; break; } catch {} }
  if (!executable) throw new Error('No local Chromium found. Set CORNER_CHROME to a Chromium executable.');
  await fs.mkdir(artifacts, { recursive: true });
  child = spawn(executable, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
  let port;
  for (let n = 0; n < 100; n++) { try { port = (await fs.readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]; break; } catch { await delay(100); } }
  if (!port) throw new Error('Isolated browser did not start');
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) { const p = pending.get(message.id); pending.delete(message.id); message.error ? p.reject(new Error(message.error.message)) : p.resolve(message.result); }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry.text);
  });
  await rpc('Page.enable'); await rpc('Runtime.enable'); await rpc('Log.enable');
  await viewport(1280, 720); await navigate();
  assert.ok(await evaluate(`document.getElementById('setup-dialog').open`));
  await click('#start'); await waitFor(`!document.querySelector('dialog[open]')`);
  check('file:// entry starts without build, network assets or script errors');
  assert.equal((await saved()).moves.length, 0);
  await click('[data-piece="I1"]'); await key('ArrowRight', 'ArrowRight', 39);
  assert.equal(await evaluate(`document.getElementById('place').disabled`), true);
  await key('ArrowLeft', 'ArrowLeft', 37); await key('Enter', 'Enter', 13);
  await waitFor(`${savedExpression}.moves.length>=2`);
  const played = await saved(); assert.equal(played.moves[0].piece, 'I1');
  assert.equal(played.moves[0].x, 4); assert.equal(played.moves[0].y, 4);
  check('real pointer selection, keyboard preview rejection, placement and legal AI reply');
  await click('#undo'); await waitFor(`${savedExpression}.moves.length===0`);
  check('undo restores the whole human decision including the AI reply');
  await evaluate(`document.querySelector('[data-piece="I1"]').click();document.getElementById('place').click();document.getElementById('undo').click()`);
  await delay(520); assert.equal((await saved()).moves.length, 0);
  check('immediate undo cancels the pending AI callback without a stale move');
  await click('[data-piece="F5"]');
  const before = await evaluate(`document.getElementById('orientation').textContent`);
  await key('r', 'KeyR', 82); assert.notEqual(await evaluate(`document.getElementById('orientation').textContent`), before);
  await key('f', 'KeyF', 70); await click('#hint'); assert.equal(await evaluate(`document.getElementById('place').disabled`), false);
  await click('#place'); await waitFor(`${savedExpression}.moves.length>=2`);
  check('rotate, mirror and hint controls produce a playable preview');
  await click('#save'); const beforeReload = (await saved()).moves;
  await navigate('fr'); assert.deepEqual((await saved()).moves, beforeReload);
  assert.ok((await evaluate(`document.querySelector('.back').href`)).includes('lang=fr'));
  check('manual save and file reload preserve the exact position and lobby language');
  await navigate();
  const viewports = [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
  for (const [w,h] of viewports) {
    await viewport(w,h); const g = await geometry();
    assert.ok(g.scrollWidth <= w + 1, `${w}x${h}: horizontal overflow ${g.scrollWidth}`);
    assert.ok(g.scrollHeight <= h + 1, `${w}x${h}: vertical overflow ${g.scrollHeight}`);
    for (const control of g.controls) assert.ok(control.x >= -1 && control.y >= -1 && control.right <= w + 1 && control.bottom <= h + 1 && control.width > 10 && control.height > 10, `${w}x${h}: ${JSON.stringify(control)}`);
    report.viewports.push({ width: w, height: h, ...g });
    if (['320x568','390x844','568x320','1280x720'].includes(`${w}x${h}`)) await screenshot(`${w}x${h}.png`);
  }
  check('nine portrait/landscape/tablet/desktop viewports keep the board and controls in one screen');
  const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
  for (const language of languages) {
    await viewport(320,568); await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)},false)`);
    const g = await geometry(); assert.ok(g.scrollWidth <= 321 && g.scrollHeight <= 569, language);
    assert.equal(await evaluate('document.documentElement.lang'), language);
    assert.ok(!(await evaluate('document.body.innerText')).includes('corner.'));
    assert.ok((await evaluate(`document.querySelector('.back').href`)).includes(`lang=${language}`));
    assert.ok(!(await evaluate('document.title')).includes('corner.'));
    await click('#help'); await waitFor(`document.getElementById('help-dialog').open`);
    assert.ok(await evaluate(`(()=>{const r=document.querySelector('#help-dialog .close').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})()`));
    await click('#help-dialog .close'); report.languages.push(language);
  }
  check('all eight live languages, titles, help dialogs and lobby links fit a small phone');
  assert.deepEqual((await saved()).moves, beforeReload);
  check('live language changes preserve the in-progress board');
  await viewport(390,844); await evaluate(`BooplandI18n.setLanguage('zh-CN',false)`);
  // Real touch events exercise the canvas coordinate mapping on a mobile viewport.
  await click('#hint');
  const canvas = await evaluate(`(()=>{const r=document.getElementById('board').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
  await rpc('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: canvas.x + canvas.w * .5, y: canvas.y + canvas.h * .5 }] });
  await rpc('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.ok((await evaluate(`document.getElementById('announcement').textContent`)).includes('8'));
  check('touch input updates the preview and accessible row/column feedback');
  // A complete, unmodified UI-driven three-round series.
  await click('#new'); await evaluate(`document.getElementById('mode').value='3';document.getElementById('difficulty').value='hard'`); await click('#start');
  for (let round = 0; round < 3; round++) {
    for (let attempts = 0; attempts < 100; attempts++) {
      const state = await evaluate(`(()=>{const d=${savedExpression},s=CornerSession.restore(JSON.stringify(d));return {over:s.game.status==='over',turn:s.game.turn}})()`);
      if (state.over) break;
      if (state.turn === 0) { await click('#hint'); await click('#place'); }
      await delay(185);
      if (attempts === 99) throw new Error('UI game failed to terminate');
    }
    await waitFor(`document.getElementById('result-dialog').open`);
    const data = await saved(), session = S.restore(JSON.stringify(data));
    assert.equal(session.game.status, 'over'); assert.equal(session.finished.length, round);
    if (round < 2) { await click('#next'); await delay(150); const next = S.restore(JSON.stringify(await saved())); assert.equal(next.game.first, (round+1)%2); }
    else { assert.ok(S.complete(session)); assert.ok(await evaluate(`document.getElementById('next').hidden`)); }
  }
  check('three whole rounds through real hint/place controls, AI turns, results and alternating starters');
  const finalMatch = await saved();
  await click('#analyse');
  for (const index of [0, 1, 2]) {
    await evaluate(`(()=>{const select=document.querySelector('#which');select.value=${index};select.dispatchEvent(new Event('change'));})()`);
    await click('#rewind'); await click('#forward');
    const first = (finalMatch.finished[index] || finalMatch.moves)[0];
    const left = await evaluate("[document.getElementById('you-left').textContent,document.getElementById('ai-left').textContent]");
    assert.equal(+left[first.player], 89-E.BY_ID[first.piece].size);
    assert.equal(+left[1-first.player], 89);
    await click('#last');
  }
  await screenshot('series-review.png');
  await click('#live'); assert.deepEqual(await saved(), finalMatch);
  check('review each round from its own starting position, leaving live save unchanged');
  await click('#results'); await click('#review'); await click('#undo');
  assert.equal(S.restore(JSON.stringify(await saved())).game.status, 'playing');
  check('terminal review and undo reopen the last human turn');
  // Replayed legal games exercise both result branches without fabricating board state.
  const fixtures = new Map();
  for (let seed = 1; seed < 50 && fixtures.size < 2; seed++) { const session = completedSession(seed); fixtures.set(E.score(session.game).winner, session); }
  for (const winner of [0,1]) {
    assert.ok(fixtures.has(winner));
    await loadSave(S.serialize(fixtures.get(winner))); await waitFor(`document.getElementById('result-dialog').open`);
    assert.ok((await evaluate(`document.getElementById('result-title').textContent`)).includes(winner === 0 ? '你赢了' : 'AI 胜'));
    await click('#review'); await click('#new'); await click('#start');
    assert.equal((await saved()).moves.length,0);
  }
  check('legal winning and losing saves show the right result and restart cleanly');
  await loadSave(S.serialize(fixtures.get(0))); await click('#review');
  for (const language of languages) {
    await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)},false)`);
    for (const [w,h] of [[320,568],[568,320]]) {
      await viewport(w,h); const g=await geometry();
      assert.ok(g.scrollWidth<=w+1 && g.scrollHeight<=h+1, `terminal ${language} ${w}x${h}`);
      for (const selector of ['#results','#undo','#save','.back']) {
        const r=await evaluate(`(()=>{const r=document.querySelector('${selector}').getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom}})()`);
        assert.ok(r.x>=-1&&r.y>=-1&&r.right<=w+1&&r.bottom<=h+1,`terminal ${language} ${selector}`);
      }
      await click('#results');
      assert.ok(await evaluate(`(()=>{const r=document.querySelector('#result-dialog .close').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})()`));
      await click('#result-dialog .close');
    }
  }
  check('terminal footer and result dialogs remain reachable in all languages on short portrait/landscape screens');
  await viewport(390,844);
  await loadSave('{broken');
  assert.ok(await evaluate(`document.getElementById('setup-dialog').open`)); await click('#start');
  assert.equal((await saved()).moves.length, 0);
  check('corrupt storage falls back to a playable new match');
  const injection = await rpc('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}})` });
  await navigate(); await click('#start'); await click('#hint'); await click('#place');
  await waitFor(`document.querySelectorAll('.piece.used').length===1 && !document.getElementById('hint').disabled`);
  await click('#save'); assert.ok((await evaluate(`document.getElementById('turn-status').textContent`)).includes('无法存档'));
  await click('#undo'); assert.equal(await evaluate(`document.querySelectorAll('.piece.used').length`),0);
  check('blocked storage still permits play, AI response, manual save feedback and undo');
  await rpc('Page.removeScriptToEvaluateOnNewDocument', { identifier: injection.identifier });
  assert.deepEqual(errors, []); check('no browser runtime errors');
  report.passed = checked; report.failed = 0; report.browser = executable; report.errors = errors;
  await fs.writeFile(path.join(artifacts,'browser-report.json'), JSON.stringify(report,null,2));
  await fs.rm(path.join(artifacts,'failure.png'),{force:true});
  await fs.rm(path.join(artifacts,'browser-failure.json'),{force:true});
  console.log(`Browser checks: ${checked} passed, 0 failed`);
}
(async()=>{
  try { await main(); }
  catch(error) { console.error(error.stack); process.exitCode=1; try { await screenshot('failure.png'); await fs.writeFile(path.join(artifacts,'browser-failure.json'),JSON.stringify({error:error.message,errors,geometry:await geometry()},null,2)); } catch {} }
  finally {
    if (socket && socket.readyState===WebSocket.OPEN) { try { await rpc('Browser.close'); } catch {} socket.close(); }
    if (child) { await delay(400); if (child.exitCode===null) child.kill(); }
    // Only remove this test process's own resolved profile directory.
    if (profile===path.resolve(root,`.browser-profile-${process.pid}`) && path.dirname(profile)===path.resolve(root)) {
      for(let n=0;n<8;n++){try{await fs.rm(profile,{recursive:true,force:true});break;}catch{await delay(200);}}
    }
  }
})();
