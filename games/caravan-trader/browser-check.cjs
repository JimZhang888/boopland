/* Optional real-browser regression check. Uses a separate, invisible Chromium profile.
   No packages, server, shared browser, or global dependency changes are required. */
'use strict';
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const ROOT = __dirname, OUT = process.env.CARAVAN_QA_OUT || path.join(ROOT, 'verification');
const executable = process.env.CARAVAN_BROWSER || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const KEY = 'boopland-caravan-trader-v1';
const base = pathToFileURL(path.join(ROOT, 'index.html')).href;
async function run() {
  if (!executable) throw new Error('No Chromium browser found. Set CARAVAN_BROWSER to an executable path.');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'caravan-trader-qa-'));
  fs.mkdirSync(OUT, { recursive: true });
  const child = spawn(executable, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
  let endpoint, stderr = '', socket, seq = 0, session;
  const pending = new Map(), errors = [], failures = [], checks = [];
  child.stderr.on('data', chunk => { stderr += chunk.toString(); endpoint ||= stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/)?.[1]; });
  child.on('error', error => failures.push(error.message));
  function call(method, params = {}, onTarget = true) {
    return new Promise((resolve, reject) => {
      const id = ++seq, timer = setTimeout(() => { pending.delete(id); reject(new Error('CDP timeout: ' + method)); }, 10000);
      pending.set(id, { resolve: value => { clearTimeout(timer); resolve(value); }, reject: err => { clearTimeout(timer); reject(err); } });
      socket.send(JSON.stringify({ id, method, params, ...(onTarget && session ? { sessionId: session } : {}) }));
    });
  }
  const evaluate = async expression => { const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ': ' + r.exceptionDetails.exception?.description); return r.result.value; };
  const click = async (selector, touch = false) => {
    const box = await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e||e.disabled||!e.getClientRects().length)throw Error('Unavailable button: '+${JSON.stringify(selector)}); const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
    if (touch) { await call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x, y: box.y }] }); await call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
    else { await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: box.x, y: box.y, button: 'left', clickCount: 1 }); await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: box.x, y: box.y, button: 'left', clickCount: 1 }); }
    await delay(38);
  };
  const navigate = async url => {
    await call('Page.navigate', { url });
    for (let i = 0; i < 60; i++) { if (await evaluate('!!(window.CaravanEngine && document.getElementById("goods")?.children.length)')) return; await delay(100); }
    throw new Error('Page did not initialize');
  };
  const saveState = () => evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})).state`);
  const inject = async state => { await evaluate(`localStorage.setItem(${JSON.stringify(KEY)}, ${JSON.stringify(E.serialize(state))})`); await navigate(base + '?lang=zh-CN'); };
  const resize = (width, height, mobile = false) => call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 3 : 1, mobile });
  const screenshot = async name => { const shot = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(shot.data, 'base64')); };
  try {
    const portFile = path.join(profile, 'DevToolsActivePort');
    for (let i = 0; !endpoint && i < 150; i++) {
      await delay(100);
      if (fs.existsSync(portFile)) {
        const [port, uri] = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
        if (port && uri) endpoint = 'ws://127.0.0.1:' + port + uri;
      }
    }
    if (!endpoint) throw new Error('Browser did not start: ' + stderr.slice(-1000));
    socket = new WebSocket(endpoint); await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
    socket.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.id && pending.has(message.id)) { const p = pending.get(message.id); pending.delete(message.id); if (message.error) p.reject(new Error(message.error.message)); else p.resolve(message.result); }
      if(message.method==='Network.loadingFailed' && !message.params.canceled)errors.push(message.params.errorText+' '+message.params.type);
      if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
    });
    const target = await call('Target.createTarget', { url: 'about:blank' }, false); session = (await call('Target.attachToTarget', { targetId: target.targetId, flatten: true }, false)).sessionId;
    await call('Network.enable'); await call('Page.enable'); await call('Runtime.enable'); const browserInfo=await call('Browser.getVersion',{},false);await resize(1280, 720); await navigate(base + '?lang=zh-CN');
    await evaluate('localStorage.clear()'); await navigate(base + '?lang=zh-CN');
    assert.equal(await evaluate('document.getElementById("dialog").open'), false);
    await evaluate('Promise.all(Array.from(document.images, image => image.decode())).then(() => true)');
    await screenshot('desktop-start');
    const open = await saveState();
    assert.equal(open.mode,'charter');
    await click('#buy');
    assert.equal((await saveState()).cargo[2],20);
    await click('#quick-go');
    const landing = await saveState();
    assert.equal(landing.city,1);
    assert.equal(landing.turn,1);
    assert.equal(await evaluate('Number(document.getElementById("quantity").textContent)'),landing.cargo[2]);
    await click('#sell');
    assert.equal((await saveState()).cargo[2],0);
    checks.push('Direct entry, first purchase, departure, automatic arrival quantity and sale in three clicks');
    await inject(E.act(E.create({seed:27}),{type:'buy',good:2,qty:20}).state);
    assert.equal(await evaluate('document.querySelector("#quick-go.primary").hidden'),false);
    await click('#quick-go');await click('#sell');
    assert.equal((await saveState()).cash,1449);
    assert.ok(await evaluate('document.getElementById("message").textContent.includes("249")'));
    checks.push('Reload with a fresh purchase suggests travel and computes actual first-trip profit');
    await click('#new');await click('[data-mode="guild"]');await click('.modal-buttons .primary');
    assert.equal((await saveState()).mode,'guild');
    await click('#new');await click('[data-mode="charter"]');await click('.modal-buttons .primary'); const first = await saveState(); assert.equal(first.turn, 0); assert.equal(first.cash, 1200); checks.push('New game via actual mouse input');
    assert.equal(await evaluate('document.querySelectorAll(".specialty-badge").length'),2);
    assert.equal(await evaluate('document.querySelectorAll(".good-prices strong").length'),12);
    await click('#plan-route'); assert.equal(await evaluate('document.getElementById("map").hidden'),false);
    const initialRoute=await evaluate('document.getElementById("route-line").getAttribute("d")');
    await click('[data-city="2"]');assert.notEqual(await evaluate('document.getElementById("route-line").getAttribute("d")'),initialRoute);
    assert.equal(await evaluate('document.querySelector(".map-city.selected img").getAttribute("src").split("?")[0]'), './assets/journal/pine.webp');
    assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('.map-city img'), img => img.getAttribute('src').split('?')[0])`),
      E.CITIES.map(name => './assets/journal/' + name + '.webp'));
    assert.deepEqual(await saveState(),first);await click('[data-view="market"]');
    checks.push('Specialties and separate buy/sell quotes; route shortcut and route line update without consuming a turn');
    await click('[data-good="2"]'); await click('#buy'); const bought = await saveState(); assert.equal(bought.cargo[2], 20); assert.ok(bought.cash < first.cash);
    assert.ok(await evaluate('parseFloat(document.getElementById("cargo-meter").style.width)>0'));
    assert.ok(await evaluate('document.getElementById("quick-go").classList.contains("primary")'));
    await click('[data-view="map"]'); await click('[data-city="1"]'); await click('[data-style="careful"]'); await click('#risk'); assert.equal(await evaluate('document.querySelectorAll(".risk-row").length'), 6); await click('#dialog-back');
    await click('#travel'); const arrived = await saveState(); assert.equal(arrived.city, 1); assert.equal(arrived.turn, 1); await click('#max-sell'); await click('#sell'); assert.ok((await saveState()).cargo[2] < arrived.cargo[2]); checks.push('Buy, route selection, risk preview, travel and sell');
    await click('[data-view="caravan"]'); await click('[data-service="upgrades"]'); await click('[data-upgrade="guard"]'); assert.equal((await saveState()).upgrades.guard, 1); checks.push('Paid caravan upgrade');
    await navigate(base + '?lang=zh-CN'); assert.equal((await saveState()).upgrades.guard, 1); assert.equal(await evaluate('document.getElementById("dialog").open'), false); checks.push('Reload restores actual autosave');
    const beforeLanguage = await saveState();
    const sizes = [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
    const langs = ['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
    for (const [width, height] of sizes) {
      await resize(width, height);
      for (const lang of langs) {
        await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(lang)},false)`);
        for (const tab of ['market','map','caravan','ledger']) {
          await click('[data-view="' + tab + '"]');
          const issues = await evaluate(`(()=>{ const w=innerWidth,h=innerHeight;const issues=[];if(document.documentElement.scrollWidth>w+1||document.documentElement.scrollHeight>h+1)issues.push('page overflow '+document.documentElement.scrollWidth+'x'+document.documentElement.scrollHeight);for(const b of document.querySelectorAll('.game-shell button,.game-shell a')){if(!b.getClientRects().length)continue;const r=b.getBoundingClientRect();if(r.width&&r.height&&(r.left< -1||r.right>w+1||r.top< -1||r.bottom>h+1))issues.push('offscreen '+(b.id||b.dataset.city||b.textContent.slice(0,22)));}for(const p of document.querySelectorAll('.pane:not([hidden]),.pane:not([hidden]) .goods-grid,.pane:not([hidden]) .service-list:not([hidden]),.pane:not([hidden]) .service-list:not([hidden]) .service-card')){if(p.scrollHeight>p.clientHeight+2)issues.push('panel overflow '+(p.id||p.className)+': '+p.scrollHeight+'/'+p.clientHeight);}return issues;})()`);
          for (const issue of issues) failures.push(`${width}x${height} ${lang} ${tab}: ${issue}`);
          if (tab === 'map') {
            const obscured = await evaluate(`Array.from(document.querySelectorAll('.map-city')).filter(button => {
              const label = button.querySelector('.town-label').getBoundingClientRect();
              return !button.contains(document.elementFromPoint(label.x + label.width / 2, label.y + label.height / 2));
            }).map(button => button.dataset.city)`);
            for (const city of obscured) failures.push(`${width}x${height} ${lang} map: inaccessible town ${city}`);
          }
          if (tab === 'market') {
            const clipped = await evaluate(`Array.from(document.querySelectorAll('.good')).flatMap(card => {
              const bounds = card.getBoundingClientRect();
              return Array.from(card.querySelectorAll('.good-name,.good-prices,.good-stock')).filter(label => {
                const range = document.createRange();
                range.selectNodeContents(label);
                return Array.from(range.getClientRects()).some(r => r.width && (
                  r.left < bounds.left - 1 || r.right > bounds.right + 1 ||
                  r.top < bounds.top - 1 || r.bottom > bounds.bottom + 1));
              }).map(label => card.dataset.good + '/' + label.className);
            })`);
            for (const item of clipped) failures.push(`${width}x${height} ${lang} market: clipped ${item}`);
          }
          if(width===320&&lang==='es'&&tab==='market')await screenshot('320x568-es-market');
          if(tab==='caravan'){
            await click('[data-service="upgrades"]');
            const upgradeIssues=await evaluate(`Array.from(document.querySelectorAll('#caravan,#upgrades-list,#upgrades-list .service-card')).filter(p=>p.scrollHeight>p.clientHeight+2).map(p=>(p.id||p.className)+': '+p.scrollHeight+'/'+p.clientHeight)`);
            for(const issue of upgradeIssues)failures.push(width+'x'+height+' '+lang+' upgrades: '+issue);
            if(width===568&&lang==='fr')await screenshot('568x320-fr-upgrades');
            if(width===320&&lang==='de')await screenshot('320x568-de-upgrades');
            await click('[data-service="orders"]');
          }
        }
      }
      await evaluate('BooplandI18n.setLanguage("zh-CN",false)'); await click('[data-view="market"]');
      if ([320,390,568,1280].includes(width)) await screenshot(width + 'x' + height + '-market');
      await click('[data-view="map"]'); if ([320,390,568,1280].includes(width)) await screenshot(width + 'x' + height + '-map');
    }
    assert.deepEqual(await saveState(), beforeLanguage); checks.push('9 viewports × 8 languages × 4 panels plus upgrades: viewport containment; language changes preserve state');
    for (const [width, height] of [[390, 650], [393, 700], [412, 760]]) {
      await resize(width, height, true);
      await inject(E.create({ seed: 27 }));
      for (const lang of langs) {
        await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(lang)},false)`);
        const issues = await evaluate(`(() => {
          const issues = [];
          const inside = (rect, box) => rect.left >= box.left - 1 && rect.right <= box.right + 1 &&
            rect.top >= box.top - 1 && rect.bottom <= box.bottom + 1;
          const check = (container, selectors) => {
            const box = container.getBoundingClientRect();
            for (const label of container.querySelectorAll(selectors)) {
              const range = document.createRange();
              range.selectNodeContents(label);
              if (Array.from(range.getClientRects()).some(rect => rect.width && !inside(rect, box))) {
                issues.push((container.dataset.good ?? container.className) + '/' + (label.id || label.className));
              }
            }
          };
          check(document.querySelector('.city-copy'), '#season, #city-name');
          check(document.getElementById('trade-hint'), 'span');
          for (const card of document.querySelectorAll('.good')) {
            check(card, '.good-name, .good-prices, .good-stock, .specialty-badge');
          }
          const market = document.getElementById('market');
          if (!inside(document.getElementById('buy').getBoundingClientRect(), market.getBoundingClientRect())) {
            issues.push('trade controls below the fold');
          }
          if (innerWidth === 393 && document.documentElement.lang === 'zh-CN' &&
              !inside(document.getElementById('plan-route').getBoundingClientRect(), market.getBoundingClientRect())) {
            issues.push('route shortcut below the fold');
          }
          return issues;
        })()`);
        for (const issue of issues) failures.push(`${width}x${height} ${lang} mobile market: ${issue}`);
      }
      if (width === 393) {
        await evaluate('BooplandI18n.setLanguage("zh-CN",false)');
        await screenshot('393x700-mobile-market');
        await call('Emulation.setTouchEmulationEnabled', { enabled: true });
        await click('#atlas', true);
        assert.equal(await evaluate('document.getElementById("dialog").open'), true);
        await click('#dialog-back', true);
        await click('[data-good="5"]', true);
        await click('#buy', true);
        assert.ok((await saveState()).cargo[5] > 0);
        await call('Emulation.setTouchEmulationEnabled', { enabled: false });
      }
    }
    checks.push('Mobile emulation checks city text, three-digit prices, specialty labels and visible trade controls');
    await resize(390, 450, true);
    await inject(E.create({ seed: 27 }));
    await evaluate('BooplandI18n.setLanguage("de",false)');
    assert.equal(await evaluate('document.documentElement.scrollWidth'), 390);
    await call('Emulation.setTouchEmulationEnabled', { enabled: true });
    await click('[data-good="0"]', true);
    await evaluate('document.getElementById("buy").scrollIntoView({ block: "nearest" })');
    assert.ok(await evaluate('document.getElementById("buy").getBoundingClientRect().bottom<=innerHeight && window.scrollY === 0'));
    await click('#buy', true);
    assert.ok((await saveState()).cargo[0] > 0);
    await call('Emulation.setTouchEmulationEnabled', { enabled: false });
    checks.push('Extra-short mobile viewport scrolls within the market and keeps touch trading available');
    await resize(1280,720);
    for(let city=0;city<6;city++){
      const scenic=E.create({seed:27});scenic.city=city;scenic.visited[city]=true;
      await inject(scenic);await delay(500);
      assert.equal(await evaluate(`(async () => {
        const scene = document.querySelector('#town-mark img');
        await scene.decode();
        return scene.getAttribute('src').split('?')[0];
      })()`), './assets/journal/' + E.CITIES[city] + '.webp');
      assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('.good:has(.specialty-badge) img'), img => img.getAttribute('src').split('?')[0])`),
        E.GOODS.filter((_, g) => E.FACTORS[city][g] < .9).map(good => './assets/' + good + '.webp'));
      assert.ok((await evaluate('document.getElementById("city-name").textContent')).length>0);
      await screenshot('art-city-'+E.CITIES[city]);
    }
    const orderPreview = E.create({seed:27});await inject(orderPreview);await click('[data-view="caravan"]');
    const remoteOrder=orderPreview.orders.find(order=>order.city!==orderPreview.city);
    await click('[data-prepare="'+remoteOrder.id+'"]');
    assert.equal(await evaluate('Number(document.getElementById("quantity").textContent)'),remoteOrder.qty);
    assert.equal(await evaluate('Number(document.querySelector(".good[aria-pressed=true]").dataset.good)'),remoteOrder.good);
    assert.deepEqual(await saveState(), orderPreview);
    await click('[data-view="caravan"]');
    await click('[data-order-route="'+remoteOrder.id+'"]');
    assert.equal(await evaluate('document.getElementById("destination").textContent'),require('./locales.js').dictionaries['zh-CN'][E.CITIES[remoteOrder.city]]);
    assert.deepEqual(await saveState(),orderPreview);
    const partial=E.create({seed:27});
    partial.delivered=2;
    partial.cargo[0]=3;
    await inject(partial);
    await click('[data-view="caravan"]');
    await click('[data-prepare="1"]');
    assert.equal(await evaluate('Number(document.getElementById("quantity").textContent)'),10);
    await click('#buy');
    assert.equal((await saveState()).cargo[0],13);
    await click('#quick-go');
    assert.equal((await saveState()).city,2);
    await click('#quick-go');
    assert.equal((await saveState()).delivered,3);
    assert.equal(await evaluate('document.getElementById("dialog").dataset.kind'),'relay');
    await click('.modal-buttons .primary');
    const freight=await saveState();
    assert.equal(freight.relay.accepted,true);
    await click('#travel');
    const paid=await saveState();
    assert.equal(paid.city,freight.relay.city);
    assert.equal(paid.relay.leg,2);
    await click('#dialog-back');
    checks.push('Buy only missing crates, travel and deliver in the market, load relay freight and receive the second offer');
    await inject(orderPreview);
    await click('[data-view="caravan"]');await screenshot('desktop-orders');
    await click('[data-service="upgrades"]');await screenshot('desktop-upgrades');
    await click('#goal');assert.equal(await evaluate('document.querySelectorAll(".goal-row").length'),3);await screenshot('desktop-goals');await click('#dialog-back');
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    assert.equal(await evaluate('getComputedStyle(document.querySelector(".route-trail")).animationName'),'none');
    await call('Emulation.setEmulatedMedia',{features:[]});
    checks.push('Six city illustrations, order route shortcut, three explicit goal meters and reduced-motion preference');
    await resize(390,844); await call('Emulation.setTouchEmulationEnabled',{enabled:true}); await click('[data-view="market"]',true); await click('[data-good="0"]',true); assert.equal(await evaluate(`document.querySelector('[data-good="0"]').getAttribute('aria-pressed')`),'true'); await call('Emulation.setTouchEmulationEnabled',{enabled:false}); checks.push('Touch input selects a good');
    await call('Input.dispatchKeyEvent',{type:'keyDown',key:'r',code:'KeyR',windowsVirtualKeyCode:82}); await call('Input.dispatchKeyEvent',{type:'keyUp',key:'r',code:'KeyR',windowsVirtualKeyCode:82}); assert.equal(await evaluate('document.getElementById("map").hidden'),false); checks.push('Keyboard navigation');
    await evaluate('BooplandI18n.setLanguage("ja",false)'); assert.ok((await evaluate('document.querySelector(".back").href')).includes('lang=ja')); checks.push('Return link preserves selected language');
    let orderState=E.create({seed:27});const order=orderState.orders[0];orderState.city=order.city;orderState.visited[order.city]=true;orderState.cargo[order.good]=order.qty;await inject(orderState);await click('[data-view="caravan"]');await click('[data-order="'+order.id+'"]');assert.equal((await saveState()).delivered,1);checks.push('Destination delivery button removes cargo and pays the order');
    await click('[data-view="ledger"]');await call('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:OUT},false);const exported=path.join(OUT,'caravan-27-0.json');if(fs.existsSync(exported))fs.unlinkSync(exported);await click('#export');for(let n=0;n<30&&!fs.existsSync(exported);n++)await delay(100);assert.ok(fs.existsSync(exported));const exportedState=E.deserialize(fs.readFileSync(exported,'utf8'));assert.equal(exportedState.delivered,1);await inject(E.create({seed:2026}));await click('[data-view="ledger"]');
    const documentNode=await call('DOM.getDocument');const input=(await call('DOM.querySelector',{nodeId:documentNode.root.nodeId,selector:'#import-file'})).nodeId;await call('DOM.setFileInputFiles',{nodeId:input,files:[exported]});await delay(150);assert.deepEqual(await saveState(),exportedState);checks.push('Actual file export and file-input import preserve state');
    const broken=path.join(OUT,'invalid-import.json');fs.writeFileSync(broken,'{broken');await call('DOM.setFileInputFiles',{nodeId:input,files:[broken]});await delay(100);assert.deepEqual(await saveState(),exportedState);checks.push('Invalid import leaves current game untouched');
    for(const [width,height] of [[320,568],[568,320]]){await resize(width,height);for(const lang of langs){await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(lang)},false)`);for(const selector of ['#help','#goal']){await click(selector);const contained=await evaluate(`(()=>{const r=document.getElementById('dialog').getBoundingClientRect(),b=document.querySelector('.modal-footer').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1&&b.bottom<=innerHeight+1})()`);if(!contained)failures.push(width+'x'+height+' '+lang+' modal '+selector);await click('#dialog-back');}}}checks.push('Rules and goals dialogs keep close/back controls inside both small orientations');
    await resize(390,844);
    let end = E.create({seed:27}); while(end.turn<40)end=E.act(end,{type:'work'}).state;
    await inject(end); await click('#goal'); await click('#dialog-body .primary'); assert.equal((await saveState()).status,'lost'); await screenshot('loss'); await click('#dialog-body .primary'); assert.equal((await saveState()).mode,'free'); await click('[data-view="caravan"]'); await click('#work'); assert.equal((await saveState()).turn,41); checks.push('Final settlement, loss and free continuation via UI');
    end.cash=14000;end.delivered=3;end.visited.fill(true);await inject(end);await click('#goal');await click('#dialog-body .primary');assert.equal((await saveState()).status,'won');await screenshot('win');await click('#dialog-body .modal-buttons button:nth-child(2)');assert.equal((await saveState()).turn,0);assert.equal((await saveState()).cash,1200);checks.push('Winning settlement and same-seed restart via UI');
    await evaluate(`localStorage.setItem(${JSON.stringify(KEY)},'{broken')`);await navigate(base+'?lang=fr');assert.equal(await evaluate('document.getElementById("dialog").open'),true);await click('.modal-buttons .primary');assert.equal((await saveState()).cash,1200);checks.push('Corrupt autosave recovers to playable start');
    await call('Page.addScriptToEvaluateOnNewDocument',{source:'Object.defineProperty(window,"localStorage",{get(){throw new DOMException("Blocked","SecurityError")}})'});await navigate(base+'?lang=de');await click('#buy');assert.ok((await evaluate('document.getElementById("selected-held").textContent')).includes('20'));assert.ok((await evaluate('document.getElementById("save-label").textContent')).includes('nicht verfügbar'));checks.push('Blocked localStorage still permits buying');
    assert.equal(errors.length,0,errors.join('\n'));
    const report = { browser:path.basename(executable), version:browserInfo.product, headless:true, protocol:'file://', viewports:sizes, languages:langs, checks, consoleErrors:errors, layoutFailures:failures, passed:failures.length===0 };
    fs.writeFileSync(path.join(OUT,'browser-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
    assert.equal(failures.length,0,'Layout failures: '+failures.slice(0,20).join('\n'));
  } finally {
    if(socket?.readyState===1){try{await call('Browser.close',{},false);}catch{}socket.close();}
    await delay(700);
    if(child.exitCode===null)child.kill();
    // Only remove this checker’s own, resolved profile, never another browser profile.
    if (path.dirname(profile) === path.resolve(os.tmpdir()) && path.basename(profile).startsWith('caravan-trader-qa-')) {
      fs.rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 });
    }
  }
}
run().catch(error=>{console.error(error);process.exitCode=1;});
