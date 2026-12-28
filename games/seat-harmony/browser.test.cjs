const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const levels=require('./levels.js'),oracle=require('./solver-oracle.cjs');
const file=pathToFileURL(path.join(__dirname,'index.html')).href;
const shots=process.env.SH_SCREENSHOTS==='1';
let browser;
test.before(async()=>{browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--allow-file-access-from-files']});if(shots)fs.mkdirSync(path.join(__dirname,'test-artifacts'),{recursive:true});});
test.after(async()=>{await browser?.close();});
async function fresh(viewport={width:1280,height:720},lang='en',touch=false){
  const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('requestfailed',r=>errors.push(r.url()+': '+r.failure()?.errorText));
  await page.goto(file+'?lang='+lang);await page.waitForFunction(()=>window.SeatHarmonyApp);
  return {context,page,errors};
}
async function fits(page,modal){
  const checks=await page.evaluate(modal=>{
    const w=innerWidth,h=innerHeight,selectors=modal?['#modal','.dialog-header','.dialog-actions','#modal-actions button','.dialog-header .back','#modal-close']:['.topbar .back','#journey','#help','#board','#roster','#inspector','#undo','#hint','#restart','.seat'];
    const bad=[];
    for(const sel of selectors)for(const e of document.querySelectorAll(sel)){
      const r=e.getBoundingClientRect();if(r.left < -.5||r.top<-.5||r.right>w+.5||r.bottom>h+.5||r.width<1||r.height<1)bad.push({sel,rect:{x:r.x,y:r.y,w:r.width,h:r.height},viewport:[w,h]});
    }
    if(document.documentElement.scrollWidth>w||document.documentElement.scrollHeight>h)bad.push({pageOverflow:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],viewport:[w,h]});
    if(!modal)for(const e of document.querySelectorAll('.seat,.guest-card,.actions button')){const r=e.getBoundingClientRect();if(r.width<43.5||r.height<43.5)bad.push({smallTarget:e.className,w:r.width,h:r.height});}
    if(!modal){
      const board=document.querySelector('#board').getBoundingClientRect();
      const markers=[...document.querySelectorAll('.seat-label,.seat-markers:not(:empty),.seat .status-dot')];
      const rects=markers.map(el=>el.getBoundingClientRect());
      rects.forEach((a,i)=>{
        if(!a.width||!a.height||a.left<board.left||a.top<board.top||a.right>board.right||a.bottom>board.bottom)
          bad.push({clipped:markers[i].outerHTML,viewport:[w,h]});
        for(const b of rects.slice(i+1)){
          if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)
            bad.push({overlap:markers[i].outerHTML,viewport:[w,h]});
        }
      });
      for(const seat of document.querySelectorAll('.seat')){
        for(const feature of ['window','aisle']){
          if(seat.classList.contains(feature)!==!!seat.querySelector('.seat-label .icon-'+feature))
            bad.push({seat:seat.dataset.seat,feature});
        }
      }
    }
    return bad;
  },modal);
  assert.deepEqual(checks,[]);
}
for(const viewport of [{width:320,height:568},{width:568,height:320},{width:1280,height:720}])for(const lang of ['zh-CN','de']){
  test(`file:// initial guide and active board fit ${viewport.width}×${viewport.height} ${lang}`,async()=>{
    const {page,context,errors}=await fresh(viewport,lang,true);
    await fits(page,true);assert.ok(await page.locator('#modal-actions button').isVisible());
    if(shots)await page.screenshot({path:path.join(__dirname,`test-artifacts/${viewport.width}-${lang}-intro.png`)});
    await page.locator('#modal-actions .primary').tap();await fits(page,false);
    await page.locator('[data-person="0"]').tap();await page.locator('[data-seat="1"]').tap();
    assert.equal((await page.evaluate(()=>SeatHarmonyApp.snapshot())).state.placements[0],1);
    assert.match(await page.locator('.topbar .back').getAttribute('href'),new RegExp('games.html\\?lang='+lang));
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    if(shots)await page.screenshot({path:path.join(__dirname,`test-artifacts/${viewport.width}-${lang}-play.png`)});
    await page.locator('#journey').tap();await fits(page,true);await page.locator('#modal-close').tap();
    assert.deepEqual(errors,[]);await context.close();
  });
}
test('real touch: seat uniqueness, swap, removal, undo, three hints, restart and progress reload',async()=>{
  const {page,context,errors}=await fresh({width:320,height:568},'de',true);
  await page.locator('#modal-actions .primary').tap();
  const put=async(p,s)=>{await page.locator(`[data-person="${p}"]`).tap();await page.locator(`[data-seat="${s}"]`).tap();};
  await put(0,0);await put(1,0);assert.deepEqual((await page.evaluate(()=>SeatHarmonyApp.snapshot())).state.placements,[null,0,null]);
  await put(0,1);await put(1,1);assert.deepEqual((await page.evaluate(()=>SeatHarmonyApp.snapshot())).state.placements,[0,1,null]);
  await page.locator('#undo').tap();assert.deepEqual((await page.evaluate(()=>SeatHarmonyApp.snapshot())).state.placements,[1,0,null]);
  await page.locator('[data-person="0"]').tap();await page.locator('#return-waiting').tap();assert.deepEqual((await page.evaluate(()=>SeatHarmonyApp.snapshot())).state.placements,[null,0,null]);
  for(let i=1;i<=3;i++){await page.locator('#hint').tap();assert.ok((await page.locator('#hint-note').textContent()).length>10);if(i>1)assert.ok(await page.locator('.hint-seat').count()>0);}
  const saved=await page.evaluate(()=>SeatHarmonyApp.snapshot());assert.equal(saved.state.hints,3);
  await page.reload();assert.deepEqual(await page.evaluate(()=>SeatHarmonyApp.snapshot()),saved);assert.equal(await page.locator('#modal').isVisible(),false);
  await page.locator('#restart').tap();await fits(page,true);await page.locator('#modal-actions .primary').tap();
  const freshState=await page.evaluate(()=>SeatHarmonyApp.snapshot().state);assert.deepEqual(freshState.placements,[null,null,null]);assert.equal(freshState.moves,0);assert.equal(freshState.hints,0);
  await page.addInitScript(()=>localStorage.setItem('boopland-seat-harmony-v1','{broken'));
  await page.reload();assert.equal(await page.locator('#modal').isVisible(),true);assert.deepEqual((await page.evaluate(()=>SeatHarmonyApp.snapshot())).state.placements,[null,null,null]);
  assert.deepEqual(errors,[]);await context.close();
});
test('mouse drag from waiting to seat, seated swap, and drag back to waiting',async()=>{
  const {page,context,errors}=await fresh();await page.locator('#modal-actions .primary').click();
  const drag=async(from,to)=>{const a=await page.locator(from).boundingBox(),b=await page.locator(to).boundingBox();await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:12});await page.mouse.up();};
  await drag('[data-person="0"]','[data-seat="0"]');assert.equal((await page.evaluate(()=>SeatHarmonyApp.snapshot())).state.placements[0],0);
  await drag('[data-person="1"]','[data-seat="1"]');await drag('[data-seat="0"]','[data-seat="1"]');assert.deepEqual((await page.evaluate(()=>SeatHarmonyApp.snapshot())).state.placements,[1,0,null]);
  await drag('[data-seat="1"]','#roster');assert.deepEqual((await page.evaluate(()=>SeatHarmonyApp.snapshot())).state.placements,[null,0,null]);
  assert.deepEqual(errors,[]);await context.close();
});
test('touch drag uses pointer events on a 320×568 phone viewport',async()=>{
  const {page,context,errors}=await fresh({width:320,height:568},'zh-CN',true);await page.locator('#modal-actions .primary').tap();
  const cdp=await context.newCDPSession(page);
  const a=await page.locator('[data-person="0"]').boundingBox(),b=await page.locator('[data-seat="2"]').boundingBox();
  const x=a.x+a.width/2,y=a.y+a.height/2,tx=b.x+b.width/2,ty=b.y+b.height/2;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let step=1;step<=10;step++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(tx-x)*step/10,y:y+(ty-y)*step/10}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert.equal((await page.evaluate(()=>SeatHarmonyApp.snapshot())).state.placements[0],2);
  assert.deepEqual(errors,[]);await context.close();
});
test('real Chrome completes all 32 levels using independent answers and actual UI; all scenes resize',async()=>{
  const {page,context,errors}=await fresh();await page.locator('#modal-actions .primary').click();
  for(const l of levels){
    const answer=oracle.solve(l)[0];
    for(let person=0;person<answer.length;person++){
      await page.locator(`[data-person="${person}"]`).click();await page.locator(`[data-seat="${answer[person]}"]`).click();
      const snap=await page.evaluate(()=>SeatHarmonyApp.snapshot());assert.equal(snap.state.placements[person],answer[person]);
      // Every environmental marker is checked against a separate geometry calculation.
      const marks=await page.locator('.seat').evaluateAll(nodes=>nodes.map(e=>({noise:e.dataset.noise==='true',scent:e.dataset.scent==='true'})));
      for(let j=0;j<l.seats.length;j++){
        const occupant=snap.state.placements.indexOf(j),seat=l.seats[j];
        for(const [trait,flag] of [['noisy','noise'],['scented','scent']]){
          const expected=!!seat[flag]||l.people.some((p,i)=>i!==occupant&&p[trait]&&snap.state.placements[i]!==null&&Math.abs(seat.x-l.seats[snap.state.placements[i]].x)+Math.abs(seat.y-l.seats[snap.state.placements[i]].y)<=1);
          assert.equal(marks[j][flag],expected,`level ${l.id+1}, seat ${j}, ${flag}`);
        }
      }
    }
    const snapshot=await page.evaluate(()=>SeatHarmonyApp.snapshot());assert.equal(snapshot.stars[l.id],3);assert.equal(await page.locator('#modal').isVisible(),true);
    if([7,15,23,31].includes(l.id)){
      for(const viewport of [{width:320,height:568},{width:390,height:844},{width:568,height:320},{width:768,height:1024},{width:1280,height:720}]){
        await page.setViewportSize(viewport);await page.evaluate(()=>BooplandI18n.setLanguage('de',false));await fits(page,true);
        await page.locator('#modal-close').click();await fits(page,false);
        // Every guest's actual rule status in the UI equals the shared evaluation.
        for(let i=0;i<l.people.length;i++){
          await page.locator(`[data-person="${i}"]`).click();
          const statuses=await page.locator('.wish-list li').evaluateAll(ns=>ns.map(n=>n.dataset.ok));assert.ok(statuses.every(v=>v==='true'));
        }
        if(shots)await page.screenshot({path:path.join(__dirname,`test-artifacts/scene${l.scene}-${viewport.width}-de.png`)});
        await page.reload();await page.waitForFunction(()=>window.SeatHarmonyApp);assert.equal(await page.locator('#modal').isVisible(),true);
      }
    }
    if(l.id<31)await page.locator('#modal-actions .primary').click();
  }
  assert.equal((await page.evaluate(()=>SeatHarmonyApp.snapshot())).stars.reduce((a,b)=>a+b,0),96);
  await page.reload();assert.equal((await page.evaluate(()=>SeatHarmonyApp.snapshot())).current,31);
  await page.locator('#modal-actions .primary').click();assert.equal(await page.locator('.map-level:disabled').count(),0);
  assert.deepEqual(errors,[]);await context.close();
});
test('all fourteen locales update the live game and its title without resetting moves',async()=>{
  const {page,context,errors}=await fresh();await page.locator('#modal-actions .primary').click();
  await page.locator('[data-person="0"]').click();await page.locator('[data-seat="0"]').click();
  const before=await page.evaluate(()=>SeatHarmonyApp.snapshot());
  for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']){
    await page.evaluate(lang=>BooplandI18n.setLanguage(lang,false),lang);assert.deepEqual(await page.evaluate(()=>SeatHarmonyApp.snapshot()),before);
    assert.equal(await page.title(),require('./locales.js')[lang].title);
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.ok(!(await page.locator('body').innerText()).includes('seat-harmony.'));
    await page.locator('#help').click();assert.ok(!(await page.locator('#modal').innerText()).includes('seat-harmony.'));await page.locator('#modal-close').click();
  }
  assert.deepEqual(errors,[]);await context.close();
});
test('ordinary HTTP hosting, unavailable storage fallback, and returning to the language-preserving lobby',async()=>{
  const http=require('node:http');
  const root=path.resolve(__dirname,'../..');
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};
  const server=http.createServer((req,res)=>{
    const url=new URL(req.url,'http://localhost'),target=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(!target.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
    if(url.pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}
    fs.readFile(target,(err,data)=>{res.writeHead(err?404:200,{'Content-Type':types[path.extname(target)]||'application/octet-stream'});res.end(err?'Not found':data);});
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const context=await browser.newContext({viewport:{width:768,height:1024}}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await context.addInitScript(()=>{Storage.prototype.getItem=function(){throw new DOMException('disabled','SecurityError');};Storage.prototype.setItem=function(){throw new DOMException('disabled','SecurityError');};});
  try{
    await page.goto(`http://127.0.0.1:${server.address().port}/games/seat-harmony/index.html?lang=de`);
    await page.locator('#modal-actions .primary').click();await fits(page,false);
    await page.locator('[data-person="0"]').click();await page.locator('[data-seat="0"]').click();
    assert.equal((await page.evaluate(()=>SeatHarmonyApp.snapshot())).state.placements[0],0);
    assert.match(await page.locator('#toast').textContent(),/Speichern/);
    assert.deepEqual(errors,[]);
    await page.locator('.topbar .back').click();assert.match(page.url(),/\/games\.html\?lang=de$/);
    assert.equal(await page.locator('html').getAttribute('lang'),'de');
  }finally{await context.close();await new Promise(resolve=>server.close(resolve));}
});
test('original illustrated SVG cover renders without missing assets',async()=>{
  const context=await browser.newContext({viewport:{width:660,height:400}}),page=await context.newPage();
  await page.goto(pathToFileURL(path.join(__dirname,'cover.svg')).href);
  assert.equal(await page.locator('svg').getAttribute('viewBox'),'0 0 660 400');
  if(shots)await page.screenshot({path:path.join(__dirname,'test-artifacts/cover.png')});
  await context.close();
});
