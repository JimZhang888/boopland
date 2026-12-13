'use strict';
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const path=require('node:path'),fs=require('node:fs'),os=require('node:os'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const http=require('node:http');
const output=fs.mkdtempSync(path.join(os.tmpdir(),'backpack-frontier-'));
const base=pathToFileURL(path.join(__dirname,'index.html')).href;
async function reachable(page,selector){const e=page.locator(selector),b=await e.boundingBox();assert(b&&b.width>0&&b.height>0,selector+' invisible');const vp=page.viewportSize();assert(b.x>=-1&&b.y>=-1&&b.x+b.width<=vp.width+1&&b.y+b.height<=vp.height+1,selector+' outside '+JSON.stringify(b));}
async function tapCell(page,x,y){const b=await page.locator('#board [data-x="'+x+'"][data-y="'+y+'"]').boundingBox();await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);}
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'}),errors=[],network=[],results=[];
  try{
    for(const lang of ['zh-CN','de'])for(const size of [[320,568],[568,320],[1280,720]]){
      const context=await browser.newContext({viewport:{width:size[0],height:size[1]},hasTouch:true});const page=await context.newPage();
      page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
      await page.goto(base+'?lang='+lang+'&seed=frontier');await page.locator('#startButton').waitFor();
      for(const selector of ['#startButton','#modalClose','.modal-back'])await reachable(page,selector);
      await page.screenshot({path:path.join(output,lang+'-'+size.join('x')+'-intro.png')});
      await page.locator('#startButton').click();
      for(const selector of ['.back','#board','#fight','#recipes','#refresh','#rotate','#stow','#sell'])await reachable(page,selector);
      const offerShape='[data-offer="0"] .shape-preview';
      await reachable(page,offerShape);assert.equal(await page.locator(offerShape+' rect').count(),3);
      const overflow=await page.evaluate(()=>({x:document.documentElement.scrollWidth>innerWidth,y:document.documentElement.scrollHeight>innerHeight}));assert.deepEqual(overflow,{x:false,y:false});
      await page.screenshot({path:path.join(output,lang+'-'+size.join('x')+'-play.png')});
      assert((await page.locator('.back').getAttribute('href')).includes('lang='+lang));
      await page.locator('[data-offer="0"]').tap();await page.locator('#lockButton').tap();assert.equal((await page.evaluate(()=>FrontierApp.snapshot())).shop[0].locked,true);await page.locator('#modalClose').tap();
      const before=(await page.evaluate(()=>FrontierApp.snapshot()));await page.locator('#refresh').tap();const refreshed=await page.evaluate(()=>FrontierApp.snapshot());assert.equal(refreshed.gold,before.gold-2);assert.equal(refreshed.shop[0].type,before.shop[0].type);
      await page.locator('[data-offer="0"]').tap();await page.locator('#buyButton').tap();let s=await page.evaluate(()=>FrontierApp.snapshot()),item=s.items.at(-1);assert.equal(item.x,null);
      await reachable(page,'.selected-footprint');
      assert.equal(await page.locator('.selected-footprint span').textContent(),require('./texts.js')[lang].footprintSize.replace('{n}','3'));
      assert.equal(await page.locator('#placementAnchors circle[cx="84"][cy="36"]').count(),0);
      await page.locator('#rotate').tap();s=await page.evaluate(()=>FrontierApp.snapshot());assert.equal(s.items.at(-1).rot,1);
      assert.equal(await page.locator('#placementAnchors circle[cx="84"][cy="36"]').count(),1);
      assert.equal(await page.locator('#placementAnchors circle[cx="276"][cy="228"]').count(),0);
      if(lang==='zh-CN'&&size[0]===320){
        const point=await page.locator('#board [data-x="0"][data-y="0"]').boundingBox();
        const input=await context.newCDPSession(page);
        await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:point.x+point.width/2,y:point.y+point.height/2}]});
        await page.locator('#placementPreview .drop-target').first().waitFor();
        assert.equal(await page.locator('#placementPreview .drop-target').count(),3);
        assert.equal((await page.evaluate(()=>FrontierApp.snapshot())).items.at(-1).x,null);
        await page.screenshot({path:path.join(output,'zh-CN-320-footprint.png')});
        await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await page.waitForFunction(()=>FrontierApp.snapshot().items.at(-1).x===0);
        await input.detach();
      }else await tapCell(page,0,0);
      s=await page.evaluate(()=>FrontierApp.snapshot());assert.equal(s.items.at(-1).x,0);assert.equal(s.items.at(-1).y,0);
      const saved=JSON.stringify(s);await page.reload();await page.locator('#startButton').click();assert.equal(JSON.stringify(await page.evaluate(()=>FrontierApp.snapshot())),saved);
      await page.locator('#fight').tap();await page.locator('#pauseButton').tap();const paused=await page.locator('#battleClock').textContent();await page.waitForTimeout(150);assert.equal(await page.locator('#battleClock').textContent(),paused);await page.locator('#skipButton').tap();await reachable(page,'#nextButton');
      const r=await page.evaluate(()=>FrontierApp.snapshot());assert.equal(r.phase,'report');assert.equal(r.history.length,1);await page.locator('#nextButton').tap();assert.equal((await page.evaluate(()=>FrontierApp.snapshot())).round,2);
      results.push({lang,size:size.join('x'),intro:true,play:true,transactions:true,touch:true,footprints:true,pause:true,save:true,report:true});await context.close();
    }
    // Every dictionary must render a modal, shop, item description and report without missing keys.
    for(const lang of ['en','ja','ko','fr','es','pt-BR']){
      const context=await browser.newContext({viewport:{width:768,height:1024}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
      await page.goto(base+'?lang='+lang);await page.locator('#startButton').click();await page.locator('[data-offer="1"]').click();assert(!/backpack-frontier\./.test(await page.locator('body').innerText()));assert.equal(await page.locator('html').getAttribute('lang'),lang);await context.close();results.push({lang,size:'768x1024',dictionary:true});
    }
    {
      const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage();
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(base+'?lang=zh-CN&seed=frontier');await page.locator('#startButton').click();
      // Sample every cell, including the holes in irregular pockets, in all orientations.
      const outlineErrors=await page.evaluate(()=>{
        const errors=[],svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
        document.body.append(svg);
        for(const type of Object.keys(Frontier.ITEMS))for(let rot=0;rot<4;rot++){
          const item={type,rot,x:0,y:0},cells=Frontier.cells(item);
          svg.innerHTML=FrontierArt.piece(item,cells,'red','pack');
          const path=svg.querySelector('.piece-base');
          for(let y=0;y<Frontier.H;y++)for(let x=0;x<Frontier.W;x++){
            const covered=path.isPointInFill(new DOMPoint(36+x*48,36+y*48));
            if(covered!==cells.some(([a,b])=>a===x&&b===y))errors.push({type,rot,x,y});
          }
        }
        svg.remove();
        return errors;
      });
      assert.deepEqual(outlineErrors,[]);
      results.push({gearOutlines:true,rotations:4});
      await page.locator('[data-offer="3"]').click();await page.locator('#buyButton').click();
      const footprint=page.locator('.selected-footprint rect');
      const coords=rects=>rects.evaluateAll(nodes=>nodes.map(node=>[Number(node.getAttribute('x')),Number(node.getAttribute('y'))]));
      assert.deepEqual(await coords(footprint),[[0,0],[0,20],[20,20]]);
      for(let i=0;i<3;i++)await page.locator('#rotate').click();
      assert.deepEqual(await coords(footprint),[[0,20],[20,20],[20,0]]);
      const cell=(x,y)=>page.locator(`#board [data-x="${x}"][data-y="${y}"]`);
      const preview=page.locator('#placementPreview');
      await cell(5,4).hover();
      assert.equal(await preview.locator('.placement-symbol').textContent(),'×');
      await cell(2,2).hover({force:true});
      assert.equal(await preview.locator('.placement-symbol').textContent(),'✓');
      assert.deepEqual(await coords(preview.locator('.drop-target')),[[109,157],[157,157],[157,109]]);
      assert.equal((await page.evaluate(()=>FrontierApp.snapshot())).items.at(-1).x,null);
      await page.screenshot({path:path.join(output,'zh-CN-1280-footprint.png')});
      await cell(2,2).press('ArrowLeft');
      assert.equal(await cell(1,2).evaluate(node=>node===document.activeElement),true);
      assert.equal(await preview.locator('.placement-symbol').textContent(),'×');
      await page.keyboard.press('ArrowRight');
      assert.equal(await preview.locator('.placement-symbol').textContent(),'✓');
      await page.keyboard.press('Enter');
      const item=(await page.evaluate(()=>FrontierApp.snapshot())).items.at(-1);
      assert.deepEqual([item.x,item.y,item.rot],[2,2,3]);
      assert.equal(await preview.locator('.drop-target').count(),0);
      results.push({rotatedFootprint:true,hoverPreview:true,keyboardPreview:true,packingFromHollowAnchor:true});await context.close();
    }
    {
      const context=await browser.newContext({viewport:{width:320,height:568},hasTouch:true}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
      await page.goto(base+'?lang=zh-CN&seed=frontier');await page.locator('#startButton').click();
      await page.locator('#recipes').tap();await page.locator('[data-craft="0"]').tap();assert((await page.evaluate(()=>FrontierApp.snapshot())).items.some(i=>i.type==='flintblade'));assert(await page.locator('[data-craft="0"]').isDisabled());await page.screenshot({path:path.join(output,'zh-CN-320-recipes.png')});await page.locator('#modalClose').tap();
      // Select and buy the second recipe ingredient, place it with touch, and craft via the UI.
      await page.locator('[data-offer="2"]').tap();await page.locator('#buyButton').tap();await tapCell(page,3,2);await page.locator('#recipes').tap();await page.locator('[data-craft="3"]').tap();await page.locator('#modalClose').tap();assert((await page.evaluate(()=>FrontierApp.snapshot())).items.some(i=>i.type==='springflask'));
      await page.locator('[data-offer="0"]').tap();await page.locator('#buyButton').tap();let saved=JSON.stringify(await page.evaluate(()=>FrontierApp.snapshot()));await tapCell(page,5,4);assert.equal(JSON.stringify(await page.evaluate(()=>FrontierApp.snapshot())),saved);await tapCell(page,1,1);assert.equal(JSON.stringify(await page.evaluate(()=>FrontierApp.snapshot())),saved);await tapCell(page,0,0);
      await page.locator('#scout').tap();await reachable(page,'#modalClose');await page.screenshot({path:path.join(output,'zh-CN-320-enemy.png')});await page.locator('#modalClose').tap();
      await page.locator('#fight').tap();await page.locator('#skipButton').tap();await page.screenshot({path:path.join(output,'zh-CN-320-report.png')});saved=JSON.stringify(await page.evaluate(()=>FrontierApp.snapshot()));await page.reload();await page.locator('#startButton').tap();assert.equal(JSON.stringify(await page.evaluate(()=>FrontierApp.snapshot())),saved);await page.locator('#nextButton').tap();
      await page.locator('#restartButton').tap();await page.locator('#modalActions button').nth(1).tap();assert.equal((await page.evaluate(()=>FrontierApp.snapshot())).round,1);assert.equal((await page.evaluate(()=>FrontierApp.snapshot())).wins,0);
      await page.evaluate(()=>localStorage.setItem(FrontierApp.storageKey,'{bad save'));await page.reload();await page.locator('#startButton').tap();assert((await page.locator('#notice').textContent()).includes('存档损坏'));assert.equal((await page.evaluate(()=>FrontierApp.snapshot())).round,1);
      results.push({crafting:true,invalidPlacement:true,reportRestore:true,restart:true,corruptSave:true});await context.close();
    }
    {
      const context=await browser.newContext({viewport:{width:568,height:320},hasTouch:true}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
      await page.goto(base+'?lang=de&seed=123');await page.locator('#startButton').tap();
      for(let round=1;round<=16;round++){
        assert.equal(await page.locator('#route .current').count(),1);
        await page.locator('#fight').tap();
        assert.equal(await page.locator('.battle-scene').evaluate(el=>getComputedStyle(el).backgroundImage), 'none');
        await page.locator('#skipButton').tap();await page.locator('#nextButton').tap();
      }
      const state=await page.evaluate(()=>FrontierApp.snapshot());assert.equal(state.phase,'finished');assert.equal(state.history.length,16);assert(state.wins<10);assert.equal(await page.locator('.stamp').count(),16);await reachable(page,'#modalActions button:last-child');await page.screenshot({path:path.join(output,'de-568-finished.png')});
      await page.locator('#modalActions button:first-child').tap();assert.equal((await page.evaluate(()=>FrontierApp.snapshot())).phase,'shop');results.push({fullBrowserCampaign:16,lossEnd:true,restart:true});await context.close();
    }
    {
      // The winning save is earned by the independent solver through all 16 public-rule rounds.
      const E=require('./engine.js'),earned=require('./solver.cjs').solve('frontier').state;
      assert(earned.wins>=10);const context=await browser.newContext({viewport:{width:320,height:568},hasTouch:true}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
      await page.goto(base+'?lang=de');await page.evaluate(save=>localStorage.setItem('boopland-backpack-frontier-v1',save),E.serialize(earned));await page.reload();await page.locator('#startButton').tap();assert.equal(await page.locator('#modalTitle').textContent(),require('./texts.js').de.victory);await reachable(page,'#modalActions button:last-child');await page.screenshot({path:path.join(output,'de-320-victory.png')});await page.locator('#modalActions button:first-child').tap();const before=JSON.stringify(await page.evaluate(()=>FrontierApp.snapshot()));await page.evaluate(()=>BooplandI18n.setLanguage('fr'));assert.equal(JSON.stringify(await page.evaluate(()=>FrontierApp.snapshot())),before);assert((await page.locator('.back').getAttribute('href')).includes('lang=fr'));assert((await page.title()).startsWith(require('./texts.js').fr.title));results.push({earnedVictoryRestore:true,languageChangePreservesState:true});await context.close();
    }
    {
      // Raw JSON intentionally bypasses serialize: restore must reject hostile IDs before rendering.
      const E=require('./engine.js'),ids=['toString','constructor','__proto__',['knife']];
      for(const invalidType of ids)for(const kind of ['offer','stash','event']){
        const state=E.newGame('INDEPENDENT-CORRUPT');
        if(kind==='offer')state.shop[0].type=invalidType;
        else if(kind==='stash')state.items.push({uid:state.nextId++,type:invalidType,x:null,y:null,rot:0});
        else{E.runRound(state);state.report.events[0].item=invalidType;}
        const raw=JSON.stringify(state);assert.equal(E.restore(raw,99).recovered,true);
        const context=await browser.newContext({viewport:{width:1280,height:720},hasTouch:true}),page=await context.newPage();
        page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
        await page.goto(base+'?lang=en&seed=corruption-regression');
        await page.evaluate(save=>localStorage.setItem('boopland-backpack-frontier-v1',save),raw);await page.reload();await page.locator('#startButton').click();
        assert.equal(await page.locator('#notice').textContent(),require('./texts.js').en.recovered);
        const recovered=await page.evaluate(()=>FrontierApp.snapshot());assert.equal(recovered.phase,'shop');assert.equal(recovered.gold,12);assert.equal(recovered.items.length,4);assert(E.validate(recovered));
        // Click the formerly corrupt offer, buy it, explicitly select the stash item, and sell it.
        await page.locator('[data-offer="0"]').click();await page.locator('#buyButton').click();
        const purchased=await page.evaluate(()=>FrontierApp.snapshot()),bought=purchased.items.at(-1),price=E.ITEMS[bought.type].price;
        await page.locator('[data-stash="'+bought.uid+'"]').click();await page.locator('[data-stash="'+bought.uid+'"]').click();await page.locator('#sell').click();
        const sold=await page.evaluate(()=>FrontierApp.snapshot());assert.equal(sold.gold,12-price+Math.max(1,Math.floor(price/2)));assert(Number.isFinite(sold.gold));assert.equal(sold.items.length,4);assert(E.validate(sold));
        await page.reload();await page.locator('#startButton').click();assert.deepEqual(await page.evaluate(()=>FrontierApp.snapshot()),sold);assert.notEqual(await page.locator('#notice').textContent(),require('./texts.js').en.recovered);
        await page.locator('#fight').click();await page.locator('#skipButton').click();assert(E.validate(await page.evaluate(()=>FrontierApp.snapshot())));await reachable(page,'#nextButton');
        results.push({corruptItemId:invalidType,location:kind,rejected:true,offerClick:true,stashSale:true,goldAfter:sold.gold,saveResume:true,report:true});await context.close();
      }
    }
    {
      const context=await browser.newContext({viewport:{width:1024,height:768}});await context.addInitScript(()=>{Storage.prototype.getItem=function(){throw new Error('storage disabled');};Storage.prototype.setItem=function(){throw new Error('storage disabled');};});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'?lang=de');await page.locator('#startButton').click();await page.locator('#fight').click();await page.locator('#skipButton').click();assert.equal((await page.evaluate(()=>FrontierApp.snapshot())).phase,'report');results.push({blockedStorage:true});await context.close();
    }
    {
      const root=path.resolve(__dirname,'../..'),mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml'};
      const server=http.createServer((req,res)=>{const local=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!local.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(local,(err,data)=>{if(err){res.writeHead(404).end();return;}res.setHeader('Content-Type',mime[path.extname(local)]||'text/plain');res.end(data);});});
      await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
      try{const context=await browser.newContext({viewport:{width:1024,height:768}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port+'/games/backpack-frontier/index.html?lang=en');await page.locator('#startButton').click();assert.equal(await page.locator('#board [data-uid]').count(),4);await page.locator('#fight').click();await page.locator('#skipButton').click();await page.locator('#nextButton').click();assert.equal((await page.evaluate(()=>FrontierApp.snapshot())).round,2);results.push({http:true,size:'1024x768'});await context.close();}finally{await new Promise(resolve=>server.close(resolve));}
    }
    assert.deepEqual(errors,[]);assert.deepEqual(network,[]);console.log(JSON.stringify({passed:results.length,failed:0,errors,network,output,results},null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);console.error('Screenshots:',output);process.exitCode=1;});
