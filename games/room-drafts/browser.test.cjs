const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const os=require('node:os');
const fs=require('node:fs/promises');
const http=require('node:http');
const {pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const E=require('./engine.js');
const {planAction}=require('./solver.cjs');
const screenshots=path.join(os.tmpdir(),'boopland-room-drafts-verification');
const url=pathToFileURL(path.join(__dirname,'index.html')).href;
let browser;
test.before(async()=>{await fs.mkdir(screenshots,{recursive:true});browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--allow-file-access-from-files']});});
test.after(async()=>{await browser?.close();});
async function setup(viewport,lang){
  const context=await browser.newContext({viewport,locale:lang,hasTouch:viewport.width<700});const page=await context.newPage(),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  await page.goto(`${url}?lang=${lang}&seed=1`);await page.waitForFunction(()=>!!window.ManorGame);return {page,context,errors,requests};
}
async function fits(page,selectors){
  const report=await page.evaluate(selectors=>{
    const rect=s=>{const el=document.querySelector(s),r=el.getBoundingClientRect();return {selector:s,x:r.x,y:r.y,w:r.width,h:r.height,visible:!!(r.width&&r.height),right:r.right,bottom:r.bottom};};
    return {w:innerWidth,h:innerHeight,scrollW:document.documentElement.scrollWidth,scrollH:document.documentElement.scrollHeight,items:selectors.map(rect)};
  },selectors);
  assert.ok(report.scrollW<=report.w+1,JSON.stringify(report));assert.ok(report.scrollH<=report.h+1,JSON.stringify(report));
  for(const r of report.items){assert.ok(r.visible,r.selector);assert.ok(r.x>=-1&&r.y>=-1&&r.right<=report.w+1&&r.bottom<=report.h+1,JSON.stringify(r));}
}
for(const [width,height] of [[320,568],[568,320],[1280,720]])for(const lang of ['zh-CN','de']){
  test(`file:// ${width}x${height} ${lang}: welcome, draft, rotate, choose, reload, notebook`,async()=>{
    const {page,context,errors,requests}=await setup({width,height},lang);
    try{
      await fits(page,['#modal','#modal-action','#modal-close','.modal-head a']);
      await page.screenshot({path:path.join(screenshots,`${width}x${height}-${lang}-intro.png`)});
      assert.ok((await page.title()).length>3);assert.equal(await page.locator('html').getAttribute('lang'),lang);
      assert.equal(new URL(await page.locator('.back').getAttribute('href')).searchParams.get('lang'),lang);
      if(width<700)await page.tap('#modal-action');else await page.click('#modal-action');
      await fits(page,['header .back','#board','#steps','#keys','#inspect','#room-preview','#restart']);
      await page.screenshot({path:path.join(screenshots,`${width}x${height}-${lang}-play.png`)});
      await page.click('[data-cell="3,5"]');assert.equal(await page.locator('.draft-card').count(),3);
      let s=await page.evaluate(()=>ManorGame.state);const rotation=s.pending.cards[0].rotation;
      await page.click('[data-rotate="0"]');s=await page.evaluate(()=>ManorGame.state);assert.equal(s.pending.cards[0].rotation,(rotation+1)%4);
      await fits(page,['#modal-action','#modal-close','[data-select="0"]','[data-select="2"]','[data-rotate="0"]','[data-rotate="2"]']);
      await page.screenshot({path:path.join(screenshots,`${width}x${height}-${lang}-draft.png`)});
      const legal=s.pending.cards.findIndex(c=>E.canPlace(s,s.pending.to,E.rotate(c.mask,c.rotation),c.type)&&E.BY_ID[c.type].cost<=s.keys);assert.ok(legal>=0);
      await page.click(`[data-select="${legal}"]`);await page.click('#modal-action');s=await page.evaluate(()=>ManorGame.state);assert.equal(s.drafted,1);assert.notEqual(s.pos,E.START);
      await page.reload();await page.waitForFunction(()=>!!window.ManorGame);const restored=await page.evaluate(()=>ManorGame.state);assert.deepEqual(restored,s);
      await page.click('#modal-action');await page.click('#book');await fits(page,['#modal-close','.modal-head a']);await page.click('#modal-close');
      await page.click('#restart');await page.click('#modal-action');assert.equal((await page.evaluate(()=>ManorGame.state)).drafted,0);
      assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
    }finally{await context.close();}
  });
}
test('rotated plans match the preview and explain blocked placements before confirming',async()=>{
  const {page,context,errors}=await setup({width:390,height:844},'zh-CN');
  try{
    await page.locator('.sketchbook').evaluate(img=>img.decode());
    await page.click('#modal-action');
    await page.locator('[data-cell="3,5"]').focus();
    await page.keyboard.press('Enter');
    await page.click('[data-select="1"]');
    const card=await page.evaluate(()=>ManorGame.state.pending.cards[1]);
    let conflicts=0;
    for(let i=0;i<4;i++){
      await page.click('[data-rotate="1"]');
      const s=await page.evaluate(()=>ManorGame.state);
      const mask=E.rotate(card.mask,card.rotation+i+1);
      const fits=E.canPlace(s,s.pending.to,mask,card.type);
      const preview=page.locator('.placement > g[transform="translate(0 0)"]');
      assert.equal(await preview.locator('image').getAttribute('href'),await page.locator('.selected image').getAttribute('href'));
      assert.deepEqual(await preview.locator('path').evaluateAll(paths=>paths.map(p=>p.getAttribute('d'))),
        await page.locator('.selected > svg path').evaluateAll(paths=>paths.map(p=>p.getAttribute('d'))));
      assert.equal(await page.isDisabled('#modal-action'),!fits);
      if(!fits){
        conflicts++;
        assert.equal(await page.textContent('#conflict'),require('./locales.js')['zh-CN'].badDoors);
        await page.screenshot({path:path.join(screenshots,'conflict.png')});
      }
    }
    assert.ok(conflicts>0);
    await page.click('#modal-close');
    await page.click('#resume-draft');
    assert.equal(await page.getAttribute('[data-select="1"]','aria-pressed'),'true');
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('chapter stamps and compass stay inside the page after exploration in all locales',async()=>{
  const {page,context,errors}=await setup({width:568,height:320},'de');
  try{
    await page.click('#modal-action');
    let state=await page.evaluate(()=>ManorGame.state);
    for(let i=0;i<90 && state.drafted<9;i++){
      const action=planAction(state);
      state=await page.evaluate(a=>{ManorGame.dispatch(a);return ManorGame.state;},action);
    }
    if(await page.locator('#modal').isVisible())await page.click('#modal-close');
    assert.equal(state.drafted,9);
    assert.equal(await page.locator('#clues .done').count(),state.notes.length);
    assert.equal(await page.textContent('#survey'),'9/12');
    for(const [width,height] of [[320,568],[568,320],[390,844],[844,390],[1280,720]]){
      await page.setViewportSize({width,height});
      for(const lang of Object.keys(require('./locales.js'))){
        await page.evaluate(l=>BooplandI18n.setLanguage(l),lang);
        const inside=await page.evaluate(()=>{
          const box=s=>document.querySelector(s).getBoundingClientRect();
          return box('.objective').top>=box('main').top && box('#room-preview').bottom<=box('footer').top &&
            box('#inspect').bottom<=box('footer').top && box('#message').bottom<=innerHeight &&
            box('#board').height>=Math.min(innerWidth,innerHeight)*.6 && document.documentElement.scrollWidth<=innerWidth;
        });
        assert.ok(inside,`${lang} ${width}x${height}`);
      }
    }
    assert.deepEqual(await page.evaluate(()=>ManorGame.state),state);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('all room illustrations load and the same plan survives rotation and language changes',async()=>{
  const {page,context,errors}=await setup({width:390,height:844},'zh-CN');
  try{
    await page.tap('#modal-close');
    await page.tap('#modal-action');
    await page.tap('[data-cell="3,5"]');
    await page.tap('[data-select="1"]');
    await page.tap('#modal-action');
    const before=await page.evaluate(()=>ManorGame.state);
    assert.equal(before.drafted,1);
    const art=await page.evaluate(async()=>{
      const ids=['foyer','exit',...ManorEngine.ROOMS.map(room=>room.id)];
      const urls=ids.map(id=>{
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.innerHTML=ManorGame.roomSvg(id,11);
        return svg.querySelector('image').getAttribute('href');
      });
      await Promise.all(urls.map(src=>{const img=new Image();img.src=src;return img.decode();}));
      return urls;
    });
    assert.equal(new Set(art).size,30);
    for(const [width,height] of [[390,844],[844,390],[360,640],[768,1024],[1024,768],[1920,1080]]){
      await page.setViewportSize({width,height});
      await page.evaluate(()=>BooplandI18n.setLanguage('de'));
      await fits(page,['#board','#steps','#keys','#survey','#inspect','#room-preview','#save-status']);
      assert.deepEqual(await page.evaluate(()=>ManorGame.state),before);
    }
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('all fourteen locale titles, translated controls and locale-preserving return links',async()=>{
  for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']){
    const {page,context,errors}=await setup({width:768,height:1024},lang);
    try{
      const missing=await page.locator('[data-i18n]').evaluateAll(nodes=>nodes.filter(n=>!n.textContent.trim()||n.textContent.startsWith('manor.')).map(n=>n.outerHTML));assert.deepEqual(missing,[]);
      assert.equal(await page.title(),require('./locales.js')[lang].title);await fits(page,['#modal-close','#modal-action','.modal-head a']);assert.deepEqual(errors,[]);
    }finally{await context.close();}
  }
});
test('full three-chapter game through real browser controls on 320x568 German',async()=>{
  const {page,context,errors}=await setup({width:320,height:568},'de');
  try{
    await page.click('#modal-action');let turns=0,solves=0;
    while(turns++<900){
      const s=await page.evaluate(()=>ManorGame.state);assert.ok(s);
      if(s.status==='won')break;
      const a=planAction(s);assert.ok(a,JSON.stringify({status:s.status,steps:s.steps,rooms:s.drafted}));
      if(await page.locator('#modal').evaluate(el=>el.open)){
        if(a.type==='next'){await page.click('#modal-action');await page.click('#modal-action');continue;}
        if(!['rotate','choose'].includes(a.type))await page.click('#modal-close');
      }
      if(a.type==='door')await page.click(`[data-cell="${E.neighbor(s.pos,a.dir)}"]`);
      else if(a.type==='walk')await page.click(`[data-cell="${a.to}"]`);
      else if(a.type==='rotate')await page.click(`[data-rotate="${a.index}"]`);
      else if(a.type==='choose'){await page.click(`[data-select="${a.index}"]`);await page.click('#modal-action');}
      else if(a.type==='solve'){
        await page.click('#inspect');await fits(page,['#modal-action','#modal-close']);
        const before=await page.evaluate(()=>ManorGame.state);
        for(const [w,h] of [[320,568],[568,320],[1280,720]])for(const language of ['zh-CN','de']){
          await page.setViewportSize({width:w,height:h});await page.evaluate(code=>BooplandI18n.setLanguage(code),language);
          assert.equal(await page.locator('#inspect').textContent(),require('./locales.js')[language].puzzle);
          await fits(page,['#modal-action','#modal-close','[data-edit="0"]',`[data-edit="${a.answer.length-1}"]`]);
          await page.screenshot({path:path.join(screenshots,`puzzle-${s.chapter}-${w}x${h}-${language}.png`)});
          assert.deepEqual(await page.evaluate(()=>ManorGame.state),before);
        }
        await page.setViewportSize({width:320,height:568});await page.evaluate(()=>BooplandI18n.setLanguage('de'));
        await page.click('#modal-action');assert.ok((await page.locator('.puzzle-message').textContent()).length);
        // Exercise all three hint levels, and fill the independently solved answer via actual dials/tiles.
        for(let i=0;i<3;i++)await page.click('#next-hint');
        const current=(await page.evaluate(()=>ManorGame.state)).answer;
        for(let i=0;i<a.answer.length;i++){const count=(a.answer[i]-current[i]+[4,5,2][s.chapter])%[4,5,2][s.chapter];for(let j=0;j<count;j++)await page.click(`[data-edit="${i}"]`);}
        await page.screenshot({path:path.join(screenshots,`puzzle-${s.chapter}-de.png`)});
        await page.click('#modal-action');assert.equal((await page.evaluate(()=>ManorGame.state)).solved,true);solves++;await page.click('#modal-close');
      } else assert.fail('Unexpected UI action '+a.type);
    }
    const won=await page.evaluate(()=>ManorGame.state);assert.equal(won.status,'won');assert.equal(won.notes.length,9);assert.equal(solves,3);
    await fits(page,['#modal-action','#modal-close','.modal-head a']);await page.screenshot({path:path.join(screenshots,'victory-de.png')});assert.deepEqual(errors,[]);
    await page.click('#modal-action');const fresh=await page.evaluate(()=>ManorGame.state);assert.equal(fresh.chapter,0);assert.equal(fresh.notes.length,9);assert.equal(fresh.drafted,0);
  }finally{await context.close();}
});
test('step exhaustion, loss dialog and retry are bound to actual map taps',async()=>{
  const {page,context,errors}=await setup({width:568,height:320},'de');
  try{
    await page.tap('#modal-action');await page.tap('[data-cell="3,5"]');await page.tap('#modal-action');
    const target=(await page.evaluate(()=>ManorGame.state)).pos;
    for(let i=0;i<100;i++){
      const s=await page.evaluate(()=>ManorGame.state);if(s.status==='lost')break;
      await page.tap(`[data-cell="${s.pos===target?E.START:target}"]`);
    }
    assert.equal((await page.evaluate(()=>ManorGame.state)).status,'lost');await fits(page,['#modal-action','#modal-close','.modal-head a']);
    await page.screenshot({path:path.join(screenshots,'loss-landscape-de.png')});await page.tap('#modal-action');
    const s=await page.evaluate(()=>ManorGame.state);assert.equal(s.status,'playing');assert.equal(s.steps,54);assert.equal(s.drafted,0);assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('damaged save recovery and blocked localStorage both keep the game playable',async()=>{
  const {page,context,errors}=await setup({width:568,height:320},'en');
  try{
    await page.evaluate(()=>{localStorage.setItem('boopland-room-drafts-run-v1','{broken');localStorage.setItem('boopland-room-drafts-notes-v1',JSON.stringify({version:1,notes:['herbarium']}));});
    await page.reload();await page.waitForFunction(()=>!!window.ManorGame);const s=await page.evaluate(()=>ManorGame.state);assert.ok(s.notes.includes('herbarium'));assert.equal(s.drafted,0);assert.match(await page.locator('#save-status').textContent(),/Damaged/);
    await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked storage');}});});
    await page.reload();await page.waitForFunction(()=>!!window.ManorGame);await page.click('#modal-action');await page.click('[data-cell="3,5"]');await page.click('#modal-action');assert.equal((await page.evaluate(()=>ManorGame.state)).drafted,1);assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('all four original invalid room-ID saves recover in the browser and accept real draft controls',async()=>{
  const {page,context,errors}=await setup({width:320,height:568},'en');
  try{
    for(let i=0;i<4;i++){
      const raw=await fs.readFile(path.join(__dirname,'fixtures',`invalid-room-id-${i}.json`),'utf8');
      await page.evaluate(save=>{
        localStorage.setItem('boopland-room-drafts-run-v1',save);
        localStorage.setItem('boopland-room-drafts-notes-v1',JSON.stringify({version:1,notes:['herbarium']}));
      },raw);
      await page.reload();await page.waitForFunction(()=>!!window.ManorGame);
      const recovered=await page.evaluate(()=>ManorGame.state);
      assert.ok(recovered);assert.equal(recovered.drafted,0);assert.equal(recovered.pending,null);
      assert.equal(recovered.steps,54);assert.equal(recovered.keys,3);assert.deepEqual(recovered.notes,['herbarium']);
      assert.match(await page.locator('#save-status').textContent(),/Damaged save/);
      await fits(page,['#modal-action','#modal-close','.modal-head a']);await page.tap('#modal-action');
      await page.tap('[data-cell="3,5"]');const pending=await page.evaluate(()=>ManorGame.state);
      const expected=E.action(pending,{type:'choose',index:0});assert.ok(expected.ok);await page.tap('#modal-action');
      const built=await page.evaluate(()=>ManorGame.state);assert.deepEqual(built,expected.state);
      assert.equal(await page.locator('#steps').textContent(),String(built.steps));assert.equal(await page.locator('#keys').textContent(),String(built.keys));
      assert.ok(Number.isFinite(built.steps)&&Number.isFinite(built.keys));assert.equal(built.drafted,1);
      await page.reload();await page.waitForFunction(()=>!!window.ManorGame);
      assert.deepEqual(await page.evaluate(()=>ManorGame.state),built);assert.doesNotMatch(await page.locator('#save-status').textContent(),/Damaged save/);
    }
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('a legitimate pre-fix pending save resumes, builds, walks and reloads through browser controls',async()=>{
  const {page,context,errors}=await setup({width:568,height:320},'de');
  try{
    const raw=await fs.readFile(path.join(__dirname,'fixtures','valid-pending-v1.json'),'utf8'),saved=E.restore(raw);assert.ok(saved);
    await page.evaluate(save=>{
      localStorage.setItem('boopland-room-drafts-run-v1',save);
      localStorage.setItem('boopland-room-drafts-notes-v1',JSON.stringify({version:1,notes:['herbarium']}));
    },raw);
    await page.reload();await page.waitForFunction(()=>!!window.ManorGame);assert.deepEqual(await page.evaluate(()=>ManorGame.state),saved);
    await page.tap('#modal-action');assert.equal(await page.locator('.draft-card').count(),3);
    await page.tap('[data-select="1"]');await page.tap('#modal-action');
    const expected=E.action(saved,{type:'choose',index:1});assert.ok(expected.ok);assert.deepEqual(await page.evaluate(()=>ManorGame.state),expected.state);
    await page.tap(`[data-cell="${E.START}"]`);const walked=E.action(expected.state,{type:'walk',to:E.START});assert.ok(walked.ok);
    assert.deepEqual(await page.evaluate(()=>ManorGame.state),walked.state);
    assert.equal(await page.locator('#steps').textContent(),String(walked.state.steps));assert.equal(await page.locator('#keys').textContent(),String(walked.state.keys));
    await page.reload();await page.waitForFunction(()=>!!window.ManorGame);assert.deepEqual(await page.evaluate(()=>ManorGame.state),walked.state);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test('HTTP relative resources work and do not request remote assets',async()=>{
  const root=path.resolve(__dirname,'../..'),requests=[];
  const server=http.createServer(async(req,res)=>{try{const target=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!target.startsWith(root+path.sep))throw Error();const data=await fs.readFile(target);const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'}[path.extname(target)]||'application/octet-stream';res.writeHead(200,{'Content-Type':mime});res.end(data);}catch{res.writeHead(404);res.end();}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const port=server.address().port;
  const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>requests.push(r.url()));
  try{await page.goto(`http://127.0.0.1:${port}/games/room-drafts/index.html?lang=en&seed=7`);await page.waitForFunction(()=>!!window.ManorGame);await page.click('#modal-action');await page.click('[data-cell="3,5"]');await page.click('#modal-action');assert.equal((await page.evaluate(()=>ManorGame.state)).drafted,1);assert.ok(requests.every(u=>u.startsWith(`http://127.0.0.1:${port}/`)));assert.deepEqual(errors,[]);}finally{await context.close();await new Promise(resolve=>server.close(resolve));}
});
