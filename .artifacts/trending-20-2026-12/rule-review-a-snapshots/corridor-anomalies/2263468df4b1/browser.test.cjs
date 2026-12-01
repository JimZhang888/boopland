'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fileURL=pathToFileURL(path.join(__dirname,'index.html')).href;
const KEY='boopland-corridor-anomalies-v1';
const shotDir=path.join(os.tmpdir(),'boopland-corridor-verification');
fs.mkdirSync(shotDir,{recursive:true});

test('real Chrome: layouts, rendering, complete UI playthrough and safe recovery',async t=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--allow-file-access-from-files']});
  const errors=[],external=[];
  async function open(width=1280,height=720,lang='zh-CN',setup){
    const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:true});
    if(setup)await context.addInitScript(setup);
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
    await page.goto(fileURL+'?lang='+lang);await page.waitForSelector('#scene svg');
    return {context,page};
  }
  async function onScreen(page,selector){
    const rect=await page.locator(selector).boundingBox();const viewport=page.viewportSize();
    assert.ok(rect&&rect.width>0&&rect.height>0,selector+' visible');
    assert.ok(rect.x>=-1&&rect.y>=-1&&rect.x+rect.width<=viewport.width+1&&rect.y+rect.height<=viewport.height+1,selector+' fits '+JSON.stringify({rect,viewport}));
  }
  async function noOverflow(page){
    const dim=await page.evaluate(()=>({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight}));
    assert.ok(dim.sw<=dim.w+1&&dim.sh<=dim.h+1,JSON.stringify(dim));
  }
  async function start(page){if(await page.locator('#modal').evaluate(e=>e.open))await page.locator('#modal-actions button').click();await page.locator('#advance').click();assert.equal(await page.locator('html').getAttribute('data-phase'),'decision');}
  try{
    for(const [width,height] of [[320,568],[568,320],[1280,720],[768,1024],[1024,768]])for(const lang of ['zh-CN','de']){
      await t.test(`${lang} ${width}×${height}: tutorial and playable screen fit`,async()=>{
        const {context,page}=await open(width,height,lang);
        await noOverflow(page);
        for(const selector of ['#modal','#modal-close','#modal-actions button','.modal-footer a'])await onScreen(page,selector);
        const modalOverflow=await page.locator('#modal').evaluate(e=>e.scrollHeight>e.clientHeight+1);assert.equal(modalOverflow,false,'dialog itself must not clip footer');
        await page.screenshot({path:path.join(shotDir,`${lang}-${width}x${height}-intro.png`)});
        await start(page);await noOverflow(page);
        for(const selector of ['.lobby','#scene','#back','#forward','#reference','#help','#journal','#restart','#correct','#streak'])await onScreen(page,selector);
        await page.screenshot({path:path.join(shotDir,`${lang}-${width}x${height}-play.png`)});
        assert.ok((await page.locator('.lobby').getAttribute('href')).endsWith('games.html?lang='+lang));
        await page.locator('#reference').click();assert.equal(await page.locator('#back').isDisabled(),true);
        assert.equal(await page.locator('#reference').getAttribute('aria-pressed'),'true');
        await page.locator('#reference').click();assert.equal(await page.locator('#back').isDisabled(),false);
        await context.close();
      });
    }
    await t.test('all 32 mutations change actual rasterized scene pixels',async()=>{
      const {context,page}=await open();
      const results=await page.evaluate(async()=>{
        const E=CorridorEngine,S=CorridorScene;
        async function pixels(svg){
          const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();
          const c=document.createElement('canvas');c.width=900;c.height=540;const ctx=c.getContext('2d');ctx.drawImage(img,0,0,900,540);return ctx.getImageData(0,0,900,540).data;
        }
        const baselines=[];for(let c=0;c<4;c++)baselines.push(await pixels(S.render(E.scene(c))));
        const results=[];
        for(const a of E.ANOMALIES){
          const normal=baselines[a.chapter],changed=await pixels(S.render(E.scene(a.chapter,a.id)));let count=0;
          for(let i=0;i<normal.length;i+=4)if(Math.abs(normal[i]-changed[i])+Math.abs(normal[i+1]-changed[i+1])+Math.abs(normal[i+2]-changed[i+2])>24)count++;
          results.push({id:a.id,pixels:count});
        }
        for(let c=0;c<4;c++){
          const repeat=await pixels(S.render(E.scene(c))),normal=baselines[c];let count=0;
          for(let i=0;i<normal.length;i++)if(normal[i]!==repeat[i])count++;
          results.push({id:'normal-'+c,pixels:count});
        }
        return results;
      });
      for(const result of results)assert.ok(result.id.startsWith('normal-')?result.pixels===0:result.pixels>150,JSON.stringify(result));
      fs.writeFileSync(path.join(shotDir,'pixel-results.json'),JSON.stringify(results,null,2));
      // A contact sheet also supports human inspection of every illustrated change.
      await page.locator('#modal-close').click();
      await page.evaluate(()=>{
        const gallery=document.createElement('div');gallery.id='verification-gallery';
        gallery.style.cssText='position:absolute;inset:0 auto auto 0;width:1280px;background:#f5f3eb;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:12px;z-index:99';
        for(const a of CorridorEngine.ANOMALIES){
          const card=document.createElement('div');card.style.cssText='border:1px solid #a8af98;padding:6px;background:#fffdf1';
          const x=Math.max(0,Math.min(500,a.region[0]-200)),y=Math.max(0,Math.min(300,a.region[1]-120));
          card.innerHTML=CorridorScene.render(CorridorEngine.scene(a.chapter,a.id),{prefix:'sheet-'+a.id,viewBox:[x,y,400,240].join(' ')});
          const svg=card.querySelector('svg');svg.style.cssText='width:100%;height:180px;display:block';
          const caption=document.createElement('p');caption.textContent=a.id+' · '+CorridorLocales.en['a'+CorridorEngine.ANOMALIES.indexOf(a)];caption.style.cssText='font:12px Segoe UI;margin:4px;min-height:36px';card.append(caption);gallery.append(card);
        }
        document.body.append(gallery);
      });
      await page.locator('#verification-gallery').screenshot({path:path.join(shotDir,'all-anomalies.png')});
      await context.close();
    });
    await t.test('80 actual decisions solve all chapters by comparing rendered SVG to reference',async()=>{
      const {context,page}=await open();
      await page.locator('#modal-actions button').click();
      for(let chapter=0;chapter<4;chapter++){
        assert.equal(await page.locator('html').getAttribute('data-phase'),'baseline');
        await page.screenshot({path:path.join(shotDir,`chapter-${chapter+1}-baseline.png`)});
        await page.locator('#advance').click();
        for(let round=0;round<20;round++){
          const changed=await page.evaluate(ch=>{const host=document.createElement('div');host.innerHTML=CorridorScene.render(CorridorEngine.scene(ch),{prefix:'main'});return host.innerHTML!==document.getElementById('scene').innerHTML;},chapter);
          await page.locator(changed?'#back':'#forward').click();
          assert.equal(await page.locator('html').getAttribute('data-phase'),'feedback');
          assert.ok((await page.locator('#message').getAttribute('class')).includes('correct'));
          assert.equal(await page.locator('#correct').textContent(),`正确 ${round+1} / 20`);
          await page.locator('#advance').click();
        }
      }
      assert.equal(await page.locator('html').getAttribute('data-phase'),'victory');
      assert.ok((await page.locator('#victory-stats').textContent()).includes('80'));
      assert.equal(await page.locator('#journal-progress').textContent(),'异常手记 32 / 32');
      await page.screenshot({path:path.join(shotDir,'victory.png')});
      await page.locator('#journal').click();assert.equal(await page.locator('.entry:not(.unknown)').count(),32);assert.equal(await page.locator('.entry.unknown').count(),0);
      await page.screenshot({path:path.join(shotDir,'complete-journal.png')});
      await page.locator('#modal-close').click();
      await page.evaluate(()=>BooplandI18n.setLanguage('de',false));
      for(const [width,height] of [[320,568],[568,320]]){
        await page.setViewportSize({width,height});await noOverflow(page);await onScreen(page,'#advance');await onScreen(page,'.lobby');
        await page.screenshot({path:path.join(shotDir,`de-${width}x${height}-victory.png`)});
        await page.locator('#journal').click();await onScreen(page,'#modal-actions button');await onScreen(page,'.modal-footer a');
        await page.locator('#modal-content').evaluate(e=>{e.scrollTop=e.scrollHeight;});
        await page.screenshot({path:path.join(shotDir,`de-${width}x${height}-journal.png`)});
        await page.locator('#modal-close').click();
      }
      await page.evaluate(()=>BooplandI18n.setLanguage('zh-CN',false));
      await page.reload();assert.equal(await page.locator('html').getAttribute('data-phase'),'victory');
      await page.locator('#restart').click();await page.locator('#modal-actions .primary').click();await page.locator('#modal-actions button').click();
      assert.equal(await page.locator('html').getAttribute('data-phase'),'baseline');assert.equal(await page.locator('#journal-progress').textContent(),'异常手记 0 / 32');
      await context.close();
    });
    await t.test('wrong UI decision resets streak; reload retains unresolved scene without a spoiler',async()=>{
      const {context,page}=await open();await start(page);
      const changed=await page.evaluate(()=>{const host=document.createElement('div');host.innerHTML=CorridorScene.render(CorridorEngine.scene(0),{prefix:'main'});return host.innerHTML!==document.getElementById('scene').innerHTML;});
      await page.locator(changed?'#forward':'#back').click();assert.ok((await page.locator('#message').getAttribute('class')).includes('wrong'));assert.equal(await page.locator('#streak').textContent(),'连胜 0 / 6');
      await page.locator('#advance').click();const before=await page.locator('#scene').innerHTML(),message=await page.locator('#message').textContent(),count=await page.locator('#journal-progress').textContent();
      await page.reload();assert.equal(await page.locator('html').getAttribute('data-phase'),'decision');assert.equal(await page.locator('#scene').innerHTML(),before);assert.equal(await page.locator('#message').textContent(),message);assert.equal(await page.locator('#journal-progress').textContent(),count);
      const current=await page.evaluate(key=>CorridorEngine.restore(localStorage.getItem(key)).state.current,KEY);
      if(current){const answer=await page.evaluate(id=>CorridorLocales['zh-CN']['a'+CorridorEngine.ANOMALIES.findIndex(a=>a.id===id)],current);assert.ok(!(await page.locator('body').innerText()).includes(answer));}
      await context.close();
    });
    await t.test('touch zoom and drag pan expose details without changing the answer',async()=>{
      const {context,page}=await open(320,568,'de');await start(page);
      const box=await page.locator('#scene').boundingBox(),x=box.x+box.width*.5,y=box.y+box.height*.5;
      const before=await page.evaluate(key=>localStorage.getItem(key),KEY);
      await page.touchscreen.tap(x,y);assert.equal(await page.locator('#scene').getAttribute('class'),'scene zoomed');
      const initialView=await page.locator('#scene svg').getAttribute('viewBox');
      const cdp=await context.newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-60,y:y-30}]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      assert.notEqual(await page.locator('#scene svg').getAttribute('viewBox'),initialView);
      await page.screenshot({path:path.join(shotDir,'touch-zoom.png')});
      await page.locator('#zoom-out').click();assert.equal(await page.locator('#scene svg').getAttribute('viewBox'),'0 0 900 540');
      assert.equal(await page.evaluate(key=>localStorage.getItem(key),KEY),before);
      await page.locator('#help').click();await page.keyboard.press('ArrowRight');assert.equal(await page.evaluate(key=>localStorage.getItem(key),KEY),before);
      await context.close();
    });
    await t.test('all eight UI languages localize titles, dialogue, actions and return links',async()=>{
      for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
        const {context,page}=await open(320,568,lang);
        const title=await page.evaluate(l=>CorridorLocales[l].title,lang);assert.equal(await page.title(),title+' · Boopland');
        assert.equal(await page.locator('html').getAttribute('lang'),lang);assert.ok(!(await page.locator('body').innerText()).includes('corridor.'));
        await start(page);const prior=await page.evaluate(key=>localStorage.getItem(key),KEY);
        await page.evaluate(()=>BooplandI18n.setLanguage('de',false));assert.equal(await page.evaluate(key=>localStorage.getItem(key),KEY),prior);
        assert.ok((await page.locator('.lobby').getAttribute('href')).includes('lang=de'));
        await context.close();
      }
    });
    await t.test('corrupt and unavailable storage safely fall back to a playable new game',async()=>{
      const {context,page}=await open(320,568,'en',()=>localStorage.setItem('boopland-corridor-anomalies-v1','{"broken":'));
      assert.ok((await page.locator('#save-status').textContent()).includes('Damaged'));await start(page);await page.locator('#forward').click();assert.equal(await page.locator('html').getAttribute('data-phase'),'feedback');await context.close();
      const blocked=await open(568,320,'de',()=>{Storage.prototype.getItem=()=>{throw new Error('blocked');};Storage.prototype.setItem=()=>{throw new Error('blocked');};});
      await start(blocked.page);assert.ok((await blocked.page.locator('#save-status').textContent()).includes('nicht möglich'));await blocked.page.locator('#back').click();assert.equal(await blocked.page.locator('html').getAttribute('data-phase'),'feedback');await blocked.context.close();
    });
    await t.test('original SVG cover renders and catalog metadata contains seven localized entries',async()=>{
      const catalog=JSON.parse(fs.readFileSync(path.join(__dirname,'catalog-entry.json'),'utf8'));
      assert.equal(catalog.category,'解谜');assert.equal(Object.keys(catalog.locales).length,7);assert.equal(catalog.path,'./games/corridor-anomalies/index.html');
      const context=await browser.newContext({viewport:{width:660,height:400}}),page=await context.newPage();
      await page.goto(pathToFileURL(path.join(__dirname,'cover.svg')).href);
      assert.equal(await page.locator('svg').first().getAttribute('viewBox'),'0 0 660 400');
      assert.ok(await page.locator('path').count()>70);
      await page.screenshot({path:path.join(shotDir,'cover.png')});await context.close();
    });
    await t.test('a plain static HTTP server loads relative assets and preserves language on return',async()=>{
      const root=path.resolve(__dirname,'../..'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json'};
      const server=http.createServer((req,res)=>{
        const url=new URL(req.url,'http://127.0.0.1');const target=path.resolve(root,'.'+decodeURIComponent(url.pathname));
        if(!target.startsWith(root+path.sep)){res.writeHead(403).end();return;}
        fs.readFile(target,(error,data)=>{if(error){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream'});res.end(data);});
      });
      await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
      const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage(),missing=[];
      page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)missing.push(r.url());});
      try{
        await page.goto(`http://127.0.0.1:${server.address().port}/games/corridor-anomalies/index.html?lang=fr`);
        await start(page);await page.locator('#forward').click();assert.equal(await page.locator('html').getAttribute('data-phase'),'feedback');
        assert.ok((await page.locator('.lobby').getAttribute('href')).endsWith('/games.html?lang=fr'));
        await page.locator('.lobby').click();assert.ok(page.url().endsWith('/games.html?lang=fr'));assert.deepEqual(missing,[]);
      }finally{await context.close();await new Promise(resolve=>server.close(resolve));}
    });
    await t.test('no page errors, console errors or remote requests',()=>{assert.deepEqual(errors,[]);assert.deepEqual(external,[]);});
    console.log('Screenshots and raster comparison:',shotDir);
  }finally{await browser.close();}
});
