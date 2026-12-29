// Uses an existing Playwright + Chrome installation. No package installation/build is needed by the game.
const {test,before,after,beforeEach,afterEach}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const messages=require('../translations.js');
const levels=require('../levels.js');
const game=path.resolve(__dirname,'..'),root=path.resolve(game,'../..');
const fileURL=pathToFileURL(path.join(game,'index.html')).href;
const evidence=path.join(game,'verification');fs.mkdirSync(evidence,{recursive:true});
let browser,context,page,server,baseURL;
const errors=[],externalRequests=[];
function watch(page){page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))externalRequests.push(r.url());});}
before(async()=>{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
  server=http.createServer((req,res)=>{
    const relative=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'');
    const target=path.resolve(root,relative);
    if(!target.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    if(!fs.existsSync(target)||!fs.statSync(target).isFile()){res.writeHead(404).end();return;}
    const types={'.js':'text/javascript','.css':'text/css','.html':'text/html'};
    res.setHeader('Content-Type',`${types[path.extname(target)]||'application/octet-stream'}; charset=utf-8`);fs.createReadStream(target).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  baseURL=`http://127.0.0.1:${server.address().port}/games/pocket-traffic/index.html`;
});
beforeEach(async()=>{
  context=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  page=await context.newPage();watch(page);
});
afterEach(async()=>{await context?.close();});
after(async()=>{await browser?.close();await new Promise(resolve=>server?server.close(resolve):resolve());});
async function fresh(target=page,url=fileURL,lang='zh-CN'){
  await target.goto(`${url}?lang=${lang}`);await target.waitForSelector('#car-X');
  await target.evaluate(()=>localStorage.removeItem('boopland-pocket-traffic-v1'));await target.reload();await target.waitForSelector('#car-X');
  const viewport=target.viewportSize();await fit(target,viewport.width,viewport.height);
}
async function moves(n,target=page){await target.waitForFunction(value=>document.getElementById('moves').textContent===String(value),n,{timeout:5000});}
async function fit(target,w,h){
  await target.setViewportSize({width:w,height:h});
  await target.waitForFunction(()=>{
    const a=document.getElementById('arena'),s=getComputedStyle(a);
    const expected=Math.max(100,Math.floor(Math.min(a.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight),a.clientHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom),560)));
    return Math.abs(document.getElementById('board-wrap').getBoundingClientRect().width-expected)<1;
  });
  await target.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const result=await target.evaluate(()=>({width:innerWidth,height:innerHeight,scrollW:document.documentElement.scrollWidth,scrollH:document.documentElement.scrollHeight,boxes:['.topbar','.stats','#board-wrap','.control-panel','#undo','#restart','#hint','#save-status'].map(selector=>{const r=document.querySelector(selector).getBoundingClientRect();return {selector,x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};})}));
  assert.ok(result.scrollW<=w+1,JSON.stringify(result));assert.ok(result.scrollH<=h+1,JSON.stringify(result));
  for(const b of result.boxes){assert.ok(b.x>=-1&&b.y>=-1&&b.right<=w+1&&b.bottom<=h+1,`${w}x${h}: ${JSON.stringify(b)}`);}
  return result;
}
async function dragCar(target,id,dx,dy){
  const box=await target.locator(`#car-${id}`).boundingBox(),cell=await target.locator('#board').evaluate(n=>n.clientWidth/6);
  await target.mouse.move(box.x+box.width/2,box.y+box.height/2);await target.mouse.down();
  await target.mouse.move(box.x+box.width/2+dx*cell,box.y+box.height/2+dy*cell,{steps:8});await target.mouse.up();
}
async function useHint(target=page){
  await target.locator('#hint').click();await target.waitForFunction(()=>document.getElementById('hint').textContent===BooplandI18n.t('pocketTraffic.hintApply'));
  await target.locator('#hint').click();
}

for(const protocol of ['file','http']){
  test(`feed on ${protocol}: retry and next work without replacing an ordinary save`,async()=>{
    const url=protocol==='file'?fileURL:baseURL;
    const regularSave=()=>page.evaluate(()=>localStorage.getItem('boopland-pocket-traffic-v1'));
    const levelText=()=>page.locator('#level-stat').textContent();
    page.setDefaultTimeout(7000);
    await fresh(page,url);
    await page.locator('#open-levels').click();
    await page.locator('[data-level="67"]').click();
    await useHint();await moves(1);
    const saved=await regularSave();
    assert.equal(JSON.parse(saved).current,67);

    await page.addInitScript(()=>{
      if(new URL(location.href).searchParams.get('random')==='1') Math.random=()=>0.38;
    });
    await page.goto(url+'?lang=zh-CN&random=1');
    await moves(0);
    assert.equal(await levelText(),'19 / 99');
    assert.equal(await page.locator('#save-status').textContent(),'进度仅本次有效');
    assert.ok(!(await page.locator('.back').getAttribute('href')).includes('random='));
    await page.locator('#open-levels').click();
    assert.equal(await page.locator('.level-button.completed').count(),0);
    await page.locator('#close-dialog').click();
    await useHint();await moves(1);
    await page.locator('#restart').click();await page.locator('#confirm-restart').click();
    await moves(0);assert.equal(await levelText(),'19 / 99');
    for(let n=1;n<=levels[18].optimal;n++){await useHint();await moves(n);}
    await page.getByRole('button',{name:messages['zh-CN'].next,exact:true}).click();
    await moves(0);assert.equal(await levelText(),'20 / 99');
    const recent=[19];
    for(let i=0;i<7;i++){
      await page.reload();await moves(0);
      const number=parseInt(await levelText(),10);
      assert.ok(number>=1&&number<=49&&!recent.slice(-5).includes(number));
      recent.push(number);
      assert.equal(await regularSave(),saved);
    }
    await page.goto(url+'?lang=zh-CN&random=0');await moves(1);
    assert.equal(await levelText(),'68 / 99');
    assert.equal(await regularSave(),saved);
    if(protocol==='http'){
      await page.locator('.back').click();
      await page.locator('#search').fill('口袋停车场');
      const card=page.locator('a.game-card[href*="/pocket-traffic/"]').first();
      assert.ok(!(await card.getAttribute('href')).includes('random='));
      await card.click();
      const frame=page.frameLocator('iframe');
      await frame.locator('#car-X').waitFor();
      assert.equal(await frame.locator('#level-stat').textContent(),'68 / 99');
      assert.equal(await frame.locator('#moves').textContent(),'1');
      await frame.locator('.back').click();
      await page.locator('#search').waitFor();
    }
    assert.deepEqual(errors,[]);
  });
}
test('feed without storage starts at most at level 49 and fits small screens',async()=>{
  await page.addInitScript(()=>{
    Math.random=()=>0.999999;
    Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError');}});
  });
  await page.goto(fileURL+'?lang=zh-CN&random=1');await moves(0);
  assert.equal(await page.locator('#level-stat').textContent(),'49 / 99');
  for(const lang of Object.keys(messages)){
    await page.evaluate(lang=>BooplandI18n.setLanguage(lang,false),lang);
    assert.notEqual(await page.locator('#save-status').textContent(),messages[lang].saved);
    for(const [w,h] of [[320,568],[568,320],[768,1024],[1280,720]])await fit(page,w,h);
  }
  assert.deepEqual(errors,[]);
});
test('file:// boots offline; blocked drag and wrong-axis key cannot move X',async()=>{
  await fresh();await fit(page,1280,720);
  await page.locator('#car-X').click();await page.keyboard.press('ArrowDown');await moves(0);
  assert.equal(await page.locator('#status').textContent(),messages['zh-CN'].wrongAxis);
  await dragCar(page,'X',4,0);await moves(0);
  assert.equal(await page.locator('#status').textContent(),messages['zh-CN'].blocked);
});
test('real mouse drag counts a multi-cell slide once; undo and keyboard preview work',async()=>{
  await fresh();await dragCar(page,'A',0,2);await moves(1);
  await page.locator('#undo').click();await moves(0);
  await page.locator('#car-A').focus();await page.keyboard.press('ArrowUp');await moves(0);
  await page.keyboard.press('Enter');await moves(1);
  await page.keyboard.press('u');await moves(0);
  await page.locator('#car-A').focus();await page.keyboard.press('ArrowDown');await page.keyboard.press('Escape');
  assert.equal(await page.locator('#commit').isDisabled(),true);
});
test('numbered destinations, explicit exit, win stars, undo from win and replay are usable',async()=>{
  await fresh();await page.locator('#car-A').click();
  await page.getByRole('button',{name:'小车 A：向上滑动 1 格',exact:true}).click();await moves(1);
  await page.locator('#car-B').click();await page.getByRole('button',{name:'小车 B：向上滑动 2 格',exact:true}).click();await moves(2);
  await page.locator('#car-X').click();await page.locator('#exit').click();await moves(3);
  await page.waitForSelector('#dialog[open]');assert.equal(await page.locator('#dialog-title').textContent(),messages['zh-CN'].victory);
  assert.equal(await page.locator('.win-stars').getAttribute('aria-label'),'获得 3 颗星，共 3 颗');
  await page.screenshot({path:path.join(evidence,'win-desktop.png')});
  await page.locator('#close-dialog').click();await page.locator('#undo').click();await moves(2);assert.equal(await page.locator('#car-X').isVisible(),true);
  await page.locator('#restart').click();await page.locator('#confirm-restart').click();await moves(0);assert.equal(await page.locator('#best').textContent(),'3');
});
test('hints solve first and last puzzles through real UI; next-level and best-result progression work',async()=>{
  await fresh();for(let n=1;n<=3;n++){await useHint();await moves(n);}
  await page.getByRole('button',{name:messages['zh-CN'].next,exact:true}).click();assert.equal(await page.locator('#level-stat').textContent(),'02 / 99');await moves(0);
  await page.locator('#open-levels').click();await page.locator('[data-level="98"]').click();
  for(let n=1;n<=levels[98].optimal;n++){await useHint();await moves(n);}
  assert.equal(await page.locator('#dialog-title').textContent(),messages['zh-CN'].victory);
  assert.equal(await page.locator('#best').textContent(),String(levels[98].optimal));
  await page.locator('#dialog').getByRole('button',{name:messages['zh-CN'].levels,exact:true}).click();assert.equal(await page.locator('[data-level="98"]').getAttribute('class'),'level-button completed current');
  await page.locator('#close-dialog').click();
});
test('reload preserves active level, exact state and undo; runtime language changes preserve play',async()=>{
  await fresh();await dragCar(page,'A',0,2);await moves(1);
  const before=await page.locator('#car-A').getAttribute('style');
  await page.reload();await moves(1);assert.equal(await page.locator('#car-A').getAttribute('style'),before);
  await page.evaluate(()=>BooplandI18n.setLanguage('ja',false));await moves(1);
  assert.equal(await page.title(),messages.ja.pageTitle);assert.ok((await page.locator('.back').getAttribute('href')).includes('lang=ja'));
  await page.locator('#undo').click();await moves(0);
});
test('all 14 languages fit 9 portrait and landscape viewports, with translated labels and titles',async()=>{
  await fresh();
  const viewports=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
  const results=[];
  for(const lang of Object.keys(messages)){
    await page.evaluate(lang=>BooplandI18n.setLanguage(lang,false),lang);
    assert.equal(await page.title(),messages[lang].pageTitle);
    assert.equal(await page.locator('#open-help').getAttribute('aria-label'),messages[lang].help);
    for(const [w,h] of viewports){results.push({lang,w,h,...await fit(page,w,h)});}
  }
  fs.writeFileSync(path.join(evidence,'layout-results.json'),JSON.stringify(results,null,2));
  await page.evaluate(()=>BooplandI18n.setLanguage('zh-CN',false));await fit(page,1280,720);await page.screenshot({path:path.join(evidence,'desktop-1280x720.png')});
  await fit(page,390,844);await page.screenshot({path:path.join(evidence,'phone-390x844.png')});
  await fit(page,320,568);await page.screenshot({path:path.join(evidence,'phone-320x568.png')});
  await page.evaluate(()=>BooplandI18n.setLanguage('de',false));await fit(page,568,320);await page.screenshot({path:path.join(evidence,'landscape-de-568x320.png')});
  await page.evaluate(()=>BooplandI18n.setLanguage('pt-BR',false));await fit(page,390,844);await page.screenshot({path:path.join(evidence,'phone-pt-390x844.png')});
});
test('painted vehicles fit their interactive bounds and the paper background loads in both layouts',async()=>{
  await fresh();
  await page.locator('#open-levels').click();
  await page.locator('[data-level="98"]').click();
  for(const [width,height] of [[1280,720],[390,844]]){
    await fit(page,width,height);
    const art=await page.evaluate(async()=>{
      const arena=document.getElementById('arena');
      const sceneURL=getComputedStyle(arena).backgroundImage;
      const background=new Image();
      background.src=sceneURL.slice(5,-2);
      await background.decode();
      const vehicles=[...document.querySelectorAll('.vehicle')];
      const models=new Set();
      for(const vehicle of vehicles){
        const img=vehicle.querySelector('img');
        await img.decode();
        models.add(img.currentSrc);
        const drawing=img.getBoundingClientRect(),button=vehicle.getBoundingClientRect();
        if(Math.abs(drawing.width-button.width)>1 || Math.abs(drawing.height-button.height)>1)
          throw new Error('Misaligned vehicle '+vehicle.dataset.car);
      }
      return {scene:background.src,models:models.size};
    });
    assert.ok(art.scene.endsWith('/art/park-paper.webp'));
    assert.equal(art.models,6);
  }
});
test('help and 99-level dialogs scroll internally and retain reachable close and lobby controls',async()=>{
  await fresh();await fit(page,320,568);await page.locator('#open-levels').click();
  assert.equal(await page.locator('.level-button').count(),99);assert.equal(await page.locator('.chapter-title').count(),11);
  await page.screenshot({path:path.join(evidence,'levels-320x568.png')});
  await page.locator('[data-level="98"]').click();assert.equal(await page.locator('#level-stat').textContent(),'99 / 99');
  await page.screenshot({path:path.join(evidence,'hard-puzzle-320x568.png')});
  await page.locator('#open-levels').click();
  await page.waitForFunction(()=>{const b=document.querySelector('[data-level="98"]').getBoundingClientRect(),c=document.getElementById('dialog-content').getBoundingClientRect();return b.top>=c.top&&b.bottom<=c.bottom;});
  await page.screenshot({path:path.join(evidence,'levels-last-320x568.png')});
  await page.locator('#close-dialog').click();
  await page.locator('#open-help').click();await page.locator('.dialog-footer a').scrollIntoViewIfNeeded();
  const link=await page.locator('.dialog-footer a').boundingBox();assert.ok(link.y>=0&&link.y+link.height<=568);
  await page.locator('#close-dialog').scrollIntoViewIfNeeded();await page.locator('#close-dialog').click();
  assert.equal(await page.locator('#dialog').isVisible(),false);
});
test('touch drag, touch buttons and rotation preserve progress',async()=>{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844},deviceScaleFactor:1});
  const touch=await ctx.newPage();watch(touch);await fresh(touch);
  const cdp=await ctx.newCDPSession(touch),box=await touch.locator('#car-A').boundingBox(),cell=await touch.locator('#board').evaluate(n=>n.clientWidth/6);
  await touch.evaluate(()=>{window.touchTrace=[];for(const name of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','click'])document.addEventListener(name,e=>window.touchTrace.push({type:e.type,target:e.target.id,x:e.clientX,y:e.clientY}),true);});
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let n=1;n<=8;n++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+2*cell*n/8}]});
  // Finish the drag at rest before rotating the emulated phone.
  await touch.waitForTimeout(100);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await touch.waitForTimeout(100);
  assert.equal(await touch.locator('#moves').textContent(),'1',JSON.stringify(await touch.evaluate(()=>({trace:window.touchTrace,status:document.getElementById('status').textContent,selected:document.getElementById('selection').textContent}))));
  await fit(touch,844,390);await moves(1,touch);
  // Let the emulated mobile viewport settle before starting a new touch gesture.
  await touch.waitForTimeout(600);
  await touch.locator('#undo').tap();await moves(0,touch);
  assert.equal(await touch.locator('#moves').textContent(),'0',JSON.stringify(await touch.evaluate(()=>({trace:window.touchTrace,status:document.getElementById('status').textContent,viewport:[innerWidth,innerHeight],undo:document.getElementById('undo').getBoundingClientRect().toJSON()}))));
  await touch.locator('#car-A').tap();await touch.getByRole('button',{name:'小车 A：向上滑动 1 格',exact:true}).tap();await moves(1,touch);
  await ctx.close();
});
test('blocked localStorage and corrupt saves recover without script errors',async()=>{
  const blocked=await browser.newContext({viewport:{width:390,height:844}});
  await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError');}}));
  const p=await blocked.newPage();watch(p);await p.goto(`${fileURL}?lang=fr`);await p.waitForSelector('#car-X');
  assert.equal(await p.locator('#save-status').textContent(),messages.fr.saveOff);await useHint(p);await moves(1,p);await p.locator('#undo').click();await moves(0,p);
  await blocked.close();
  await fresh();await page.addInitScript(()=>localStorage.setItem('boopland-pocket-traffic-v1','{broken'));await page.reload();await moves(0);
  assert.equal(await page.locator('#status').textContent(),messages['zh-CN'].recovered);
});
test('static HTTP access works and both lobby links preserve the language',async()=>{
  await fresh(page,baseURL,'es');await moves(0);
  for(const href of await page.locator('a[href]').evaluateAll(nodes=>nodes.map(n=>n.href))){assert.ok(href.endsWith('/games.html?lang=es'),href);}
  await useHint();await moves(1);await page.reload();await moves(1);
  assert.deepEqual(errors,[]);assert.deepEqual(externalRequests,[]);
});
test('the 99th completion shows campaign success, survives reload and keeps 297 stars on restart',async()=>{
  const records=Object.fromEntries(levels.slice(0,98).map(l=>[l.id,l.optimal]));
  await page.addInitScript(({records,trail})=>{
    if(sessionStorage.getItem('campaign-fixture'))return;
    sessionStorage.setItem('campaign-fixture','1');
    localStorage.setItem('boopland-pocket-traffic-v1',JSON.stringify({version:1,current:98,levelId:'p99',records,trail}));
  },{records,trail:levels[98].solution.slice(0,-1)});
  await page.goto(`${fileURL}?lang=zh-CN`);await moves(levels[98].optimal-1);await useHint();await moves(levels[98].optimal);
  assert.equal(await page.locator('#dialog-title').textContent(),messages['zh-CN'].allDone.replace('{total}',levels.length));
  assert.match(await page.locator('.win-card').textContent(),/297 \/ 297/);
  await page.reload();await page.waitForSelector('#dialog[open]');
  assert.equal(await page.locator('#dialog-title').textContent(),messages['zh-CN'].allDone.replace('{total}',levels.length));
  await page.locator('#close-dialog').click();await page.locator('#restart').click();await page.locator('#confirm-restart').click();await moves(0);
  await page.locator('#open-levels').click();assert.equal(await page.locator('.level-button.completed').count(),99);
  assert.ok((await page.locator('.level-overview').first().textContent()).includes('297 / 297'));
  assert.deepEqual(errors,[]);
});
test('an old fully completed 30-level save continues at level 31, then resumes and undoes new moves',async()=>{
  const legacy=require('../tools/legacy-levels.json');
  const fixture={version:1,current:29,levelId:'p30',records:Object.fromEntries(legacy.map(l=>[l.id,l.optimal])),trail:legacy[29].solution};
  await page.addInitScript(fixture=>{
    if(sessionStorage.getItem('legacy-fixture'))return;
    sessionStorage.setItem('legacy-fixture','1');localStorage.setItem('boopland-pocket-traffic-v1',JSON.stringify(fixture));
  },fixture);
  await page.goto(`${fileURL}?lang=zh-CN`);await page.waitForSelector('#dialog[open]');
  assert.equal(await page.locator('#dialog-title').textContent(),messages['zh-CN'].victory);
  assert.equal(await page.locator('#level-stat').textContent(),'30 / 99');
  await page.getByRole('button',{name:messages['zh-CN'].next,exact:true}).click();
  assert.equal(await page.locator('#level-stat').textContent(),'31 / 99');await moves(0);
  await useHint();await moves(1);await page.reload();await moves(1);
  await page.locator('#undo').click();await moves(0);
  for(let n=1;n<=levels[30].optimal;n++){await useHint();await moves(n);}
  assert.equal(await page.locator('#best').textContent(),String(levels[30].optimal));
  await page.locator('#close-dialog').click();await page.locator('#open-levels').click();
  assert.equal(await page.locator('.level-button.completed').count(),31);
  assert.ok((await page.locator('.level-overview').first().textContent()).includes('93 / 297'));
  assert.deepEqual(errors,[]);
});
