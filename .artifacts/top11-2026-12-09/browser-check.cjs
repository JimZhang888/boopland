'use strict';
const { chromium } = require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), vm = require('node:vm');
const { pathToFileURL } = require('node:url');
const http=require('node:http'),{execFileSync}=require('node:child_process');
const root = path.resolve(__dirname, '../..'), baseline = process.argv.includes('--baseline');
const registry = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, 'gamelist.js'), 'utf8'), registry);
const top = JSON.parse(fs.readFileSync(path.join(__dirname,'scope.json'),'utf8')).games;
const results = { phase: baseline ? 'before' : 'after', games: top.map(g=>({title:g.title,path:g.path,score:g.compositeScore})), checks: [], errors: [] };
let browser,server,baseURL;
const original=new Map();
function originalFile(relative){if(!original.has(relative))original.set(relative,execFileSync('git',['show','HEAD:'+relative],{cwd:root,windowsHide:true,maxBuffer:20e6}));return original.get(relative);}
async function open(slug, options={}) {
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce', ...options});
  page.setDefaultTimeout(7000);
  if(slug==='maxtd')await page.addInitScript(()=>Object.defineProperty(window,'PaperTD',{configurable:true,set(api){const Original=api.Game;api.Game=class extends Original {constructor(...args){super(...args);window.testGame=this;}};Object.defineProperty(window,'PaperTD',{value:api});}}));
  page.on('pageerror', e=>results.errors.push({slug,message:e.message}));
  await page.goto((baseURL?baseURL+'games/'+slug+'/index.html':pathToFileURL(path.join(root,'games',slug,'index.html')).href)+'?lang=zh-CN');
  await page.evaluate(()=>document.fonts.ready);
  return page;
}
async function check(name, fn) {
  try { await fn(); results.checks.push({name,passed:true}); console.log('PASS '+name); }
  catch(e) { results.checks.push({name,passed:false,error:e.message}); console.log('FAIL '+name+': '+e.message.slice(0,240)); }
}
async function focused(page, selector) { return page.locator(selector).evaluate(e=>e===document.activeElement); }
(async()=>{
  if(baseline||process.argv.includes('--http')){
    server=http.createServer((req,res)=>{
      try{const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/boopland\//,'');const file=path.resolve(root,rel);if(!file.startsWith(root+path.sep))throw Error('path');
        const data=baseline?originalFile(rel.replace(/\\/g,'/')):fs.readFileSync(file);
        res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream');res.end(data);
      }catch{res.writeHead(404);res.end();}
    });await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));baseURL='http://127.0.0.1:'+server.address().port+'/boopland/';
  }
  browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  try {
    await check('ink-poker: selecting a card preserves its keyboard focus',async()=>{
      const p=await open('ink-poker'); try {
        await p.locator('#modalFooter .primary').click();
        const id=await p.locator('#hand [data-card]').first().getAttribute('data-card');
        await p.locator(`#hand [data-card="${id}"]`).focus(); await p.keyboard.press('Space');
        assert.ok(await focused(p,`#hand [data-card="${id}"]`));
        assert.equal(await p.locator(`#hand [data-card="${id}"]`).getAttribute('aria-pressed'),'true');
        await p.keyboard.press('Space');assert.equal(await p.locator(`#hand [data-card="${id}"]`).getAttribute('aria-pressed'),'false');
      } finally {await p.close();}
    });
    await check('paper-spire: Enter on a target selects it without playing a card',async()=>{
      const p=await open('paper-spire'); try {
        await p.locator('#seed-input').fill('PAPER');await p.locator('[data-modal=start]').click();
        await p.locator('[data-action=enter]:not(:disabled)').first().click();
        await p.keyboard.press('1'); const before=await p.evaluate(()=>PaperSpireApp.snapshot());
        await p.locator('[data-action=target]:not(:disabled)').first().focus();await p.keyboard.press('Enter');
        const after=await p.evaluate(()=>PaperSpireApp.snapshot());
        assert.deepEqual(after,before); assert.ok(await focused(p,'[data-action=target]:not(:disabled)'));
        await p.locator('[data-action=play]').focus();await p.keyboard.press('Enter');
        assert.ok(!(await p.evaluate(()=>PaperSpireApp.snapshot())).battle.hand.includes(before.battle.hand[0]));
        await p.locator('[data-action=target]:not(:disabled)').first().focus();await p.keyboard.press('1');
        assert.ok(await p.evaluate(()=>document.activeElement===document.body));
      } finally {await p.close();}
    });
    await check('skybound-caravan: cargo dialog isolates background and preserves cell focus',async()=>{
      const p=await open('skybound-caravan');try {
        await p.locator('[data-a=start]').click();await p.keyboard.press('Escape');await p.locator('[data-a=cargo]').click();
        assert.ok(await p.locator('[data-a=pause]').evaluate(e=>!!e.closest('[inert]')));
        const cell='[data-a=cell][data-x="5"][data-y="2"]';await p.locator(cell).focus();await p.keyboard.press('Enter');
        assert.ok(await focused(p,cell));await p.keyboard.press('r');assert.ok(await focused(p,cell));
        for(let n=0;n<40;n++){await p.keyboard.press('Tab');assert.ok(await p.evaluate(()=>!!document.activeElement.closest('#modal-root')));}
        await p.keyboard.press('Escape');
        assert.ok(await focused(p,'[data-a=cargo]'));
      } finally {await p.close();}
    });
    await check('paper-2048: fast direction input is buffered through animation',async()=>{
      const p=await open('paper-2048',{reducedMotion:'no-preference'});try {
        const dirs=await p.evaluate(()=>{const g=JSON.parse(localStorage.getItem('boopland-paper-2048-v1')).game;for(const a of Paper2048.DIRECTIONS){const r=Paper2048.move(g,a);if(r.changed)for(const b of Paper2048.DIRECTIONS)if(Paper2048.move(r.game,b).changed)return [a,b];}});
        for(const dir of dirs)await p.keyboard.press('Arrow'+dir[0].toUpperCase()+dir.slice(1));
        await p.keyboard.press('Arrow'+dirs[1][0].toUpperCase()+dirs[1].slice(1));
        await p.waitForTimeout(300);
        assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('boopland-paper-2048-v1')).game.moves),2);
      } finally {await p.close();}
    });
    await check('pocket-traffic: restart confirmation protects a started puzzle',async()=>{
      const p=await open('pocket-traffic');try {
        await p.locator('#hint').click();await p.waitForFunction(()=>!document.querySelector('#hint').disabled);await p.locator('#hint').click();
        const before=await p.locator('#moves').textContent();await p.locator('#restart').click();
        assert.ok(await p.locator('#dialog').evaluate(e=>e.open));assert.equal(await p.locator('#moves').textContent(),before);
        await p.keyboard.press('Escape');assert.equal(await p.locator('#moves').textContent(),before);
        await p.keyboard.press('r');await p.locator('#confirm-restart').click();assert.equal((await p.locator('#moves').textContent()).trim(),'0');
      } finally {await p.close();}
    });
    await check('pocket-civilization: next unit hands keyboard control to the map',async()=>{
      const p=await open('pocket-civilization');try {
        await p.locator('#start-game').click();await p.locator('#next-unit').click();assert.ok(await focused(p,'#map'));
        const before=await p.locator('#screen-status').textContent();await p.keyboard.press('ArrowRight');
        assert.notEqual(await p.locator('#screen-status').textContent(),before);
      } finally {await p.close();}
    });
    await check('hex-meadow: preview includes quest rewards without changing state',async()=>{
      let E=require(path.join(root,'games/hex-meadow/engine.js'));
      if(baseline){const box={module:{exports:{}}};vm.runInNewContext(originalFile('games/hex-meadow/engine.js').toString(),box);E=box.module.exports;}
      let s=E.create(12),found=false;
      for(let turn=0;turn<50&&!s.ended&&!found;turn++){
        const choices=E.frontier(s).flatMap(c=>Array.from({length:6},(_,rotation)=>({...c,rotation}))).filter(a=>E.evaluate(s,a.q,a.r,a.rotation).valid);
        const completes=a=>{const copy=JSON.parse(JSON.stringify(s));return E.apply(copy,{kind:'place',...a}).finished.length;};
        const action=choices.find(completes)||choices[turn%choices.length];
        const before=JSON.stringify(s),preview=E.preview?E.preview(s,action.q,action.r,action.rotation):E.evaluate(s,action.q,action.r,action.rotation);assert.equal(JSON.stringify(s),before);
        const result=E.apply(s,{kind:'place',...action});assert.equal(preview.gained??preview.points,result.gained);if(preview.finished)assert.deepEqual(preview.finished,result.finished);found=result.finished.length>0;
      }
      assert.ok(found,'must cover an actual quest completion');
    });
    await check('pipe-workshop: keyboard hint keeps selected tile and focus together',async()=>{
      const p=await open('pipe-workshop');try {await p.locator('#board [tabindex="0"]').focus();await p.keyboard.press('h');assert.ok(await focused(p,'#board .hinted'));await p.keyboard.press('f');assert.equal(await p.locator('#board .selected').getAttribute('aria-pressed'),'false');}finally{await p.close();}
    });
    await check('cloud-vow: cultivation tabs retain focus when redrawn',async()=>{
      const p=await open('cloud-vow');try {
        await p.locator('#far-journey').click();
        const buttons=await p.locator('#modal-body button').evaluateAll(es=>es.map(e=>({act:e.dataset.act,text:e.textContent})));
        const start=buttons.find(b=>b.act==='j:fresh');assert.ok(start,JSON.stringify(buttons));await p.locator(`[data-act="${start.act}"]`).click();
        while(await p.locator('#dialogue').isVisible())await p.locator('[data-act=nextDialogue]').click();
        await p.locator('#team').click();const tab='[data-act="j:modal:jSkills"]';await p.locator(tab).focus();await p.keyboard.press('Enter');assert.ok(await focused(p,tab));
      }finally{await p.close();}
    });
    await check('backpack-frontier: selecting equipment retains board focus',async()=>{
      const p=await open('backpack-frontier');try {
        if(await p.locator('#modal').evaluate(e=>e.open))await p.locator('#modalClose').click();
        const item=p.locator('#board [data-uid]').first(),uid=await item.getAttribute('data-uid');await item.focus();await p.keyboard.press('Enter');
        assert.ok(await focused(p,`#board [data-uid="${uid}"]`));await p.keyboard.press('ArrowRight');assert.ok(await p.evaluate(()=>document.activeElement.hasAttribute('data-x')));
      }finally{await p.close();}
    });
    await check('maxtd: holding an arrow moves the grid cursor repeatedly',async()=>{
      const p=await open('maxtd');try {
        await p.locator('#battlefield').focus();await p.keyboard.press('1');
        await p.keyboard.down('ArrowRight');await p.keyboard.down('ArrowRight');await p.keyboard.up('ArrowRight');await p.keyboard.press('Enter');
        assert.ok(await p.evaluate(()=>!!testGame.buildingAt(6,6)));
      }finally{await p.close();}
    });
  } finally {
    await browser.close();if(server)await new Promise(resolve=>server.close(resolve));fs.writeFileSync(path.join(__dirname,baseline?'before.json':baseURL?'after-http.json':'after.json'),JSON.stringify(results,null,2));
  }
  if(!baseline&&(results.checks.some(r=>!r.passed)||results.errors.length))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
