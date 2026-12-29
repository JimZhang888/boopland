// End-to-end input and persistence checks. Playwright Core + local Chrome,
// never loaded by the game. Run with NODE_PATH set to a test installation.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const http=require('node:http');
const {chromium}=require('playwright-core');
const entry=path.resolve(__dirname,'../index.html');
const local=pathToFileURL(entry).href+'?lang=zh-CN';
const store='boopland:sword-gather:v1';
const errors=[];
const root=path.resolve(__dirname,'../../..');
const server=http.createServer((req,res)=>{
  const name=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);
  if(!name.startsWith(root+path.sep)||!fs.existsSync(name)||!fs.statSync(name).isFile()) {
    res.writeHead(404);res.end();return;
  }
  const type={'js':'text/javascript','html':'text/html','css':'text/css','svg':'image/svg+xml','woff2':'font/woff2','webp':'image/webp'}[name.split('.').at(-1)];
  res.writeHead(200,{'Content-Type':type||'application/octet-stream'});
  fs.createReadStream(name).pipe(res);
});
function monitor(p) {
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('requestfailed',r=>{console.error('resource failure',r.url(),p.viewportSize());errors.push(r.url()+' '+r.failure().errorText);});
  p.setDefaultTimeout(4500);
}
const at=(p,selector)=>p.locator(selector);
const click=(p,id)=>at(p,'#'+id).click();
const snapshot=p=>p.evaluate(s=>localStorage.getItem(s),store);
async function route(p,id,mode='mouse',field='route') {
  const list=await p.evaluate(([i,k])=>GatherLevels[i][k],[id,field]);
  const box=await at(p,'#board').boundingBox();
  const points=list.map(([x,y])=>({x:box.x+x*box.width/480,y:box.y+y*box.height/432}));
  if(mode==='touch') {
    const cdp=await p.context().newCDPSession(p);
    for(const [i,pt] of points.entries()) {
      await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[pt]});
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await cdp.detach();
  } else if(mode==='tap') {
    for(const pt of points.slice(1)) await p.touchscreen.tap(pt.x,pt.y);
    await click(p,'action');
  } else {
    for(const [i,pt] of points.entries()) {
      await p.mouse.move(pt.x,pt.y,{steps:i?3:1});
      if(!i)await p.mouse.down();
    }
    await p.mouse.up();
  }
}
async function level(p,i) {
  await click(p,'pick');
  await at(p,'.levels:not(.daily) button').nth(i).click();
}
async function won(p,id) {
  await p.waitForFunction(()=>['下一关','选关','再来'].includes(document.getElementById('action').textContent));
  const msg=await at(p,'#message').innerText();
  assert.notEqual(await at(p,'#action').innerText(),'再来','unexpected failure on '+(id+1)+' '+msg);
  const recorded=await p.evaluate(([k,i])=>JSON.parse((window.BooplandFeed?.storage??localStorage).getItem(k)).records[i],[store,id]);
  assert.ok(recorded?.path?.length>1,'missing record '+(id+1));
  const medals=await at(p,'#stars').innerText();
  assert.equal(medals,'★★★');
}
async function dailyIds(p) {
  return p.evaluate(()=>{
    const d=new Date();
    let x=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
    return Array.from({length:5},(_,i)=>{
      x=(Math.imul(x,1664525)+1013904223)>>>0;
      return 48+i*6+(x>>>16)%(i===4?8:6);
    });
  });
}
async function mobile(b) {
  const p=await b.newPage({viewport:{width:360,height:640},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'});
  monitor(p);
  await p.goto(local);
  await route(p,0,'touch','foil');
  await p.waitForFunction(()=>document.getElementById('action').textContent==='再来');
  assert.match(await at(p,'#message').innerText(),/撞上/);
  await click(p,'guide');
  assert.equal(await at(p,'#action').innerText(),'收剑');
  await p.keyboard.press('r');
  for(let i=0;i<48;i++) {
    const choice=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024]][i%6];
    await p.setViewportSize({width:choice[0],height:choice[1]});
    await p.waitForTimeout(80);
    if(i===8) {
      await route(p,i,'touch','foil');
      await p.waitForFunction(()=>document.getElementById('action').textContent==='再来');
      assert.match(await at(p,'#message').innerText(),/灯灭/);
      assert.equal(await at(p,'#hits').innerText(),'2 / 2');
      await click(p,'action');
    }
    await route(p,i,'touch');
    await won(p,i);
    if(i<47) await click(p,'action');
    if(i%8===7) console.log('Touch campaign through',i+1);
  }
  const day=await dailyIds(p);
  await click(p,'action');
  await at(p,'.levels.daily button').first().click();
  await click(p,'mode');
  for(const [i,id] of day.entries()) {
    await route(p,id,'tap');
    await won(p,id);
    await click(p,'action');
  }
  assert.match(await at(p,'#list').innerText(),/15 \/ 15/);
  await click(p,'close');
  const saved=JSON.parse(await snapshot(p));
  assert.equal(Object.keys(saved.records).length,53);
  assert.equal(saved.daily.best.filter(Boolean).length,5);
  await p.waitForTimeout(100);
  await p.waitForLoadState('networkidle');
  await p.reload();
  await p.waitForLoadState('networkidle');
  assert.equal((await at(p,'#number').innerText()).split(' ')[0],'48');
  console.log('Daily set, tap planning and reload passed',day);
  await p.close();
}
async function desktop(b,url) {
  const p=await b.newPage({viewport:{width:1280,height:720}});
  monitor(p);
  await p.goto(url);
  await click(p,'action'); // passive demonstration
  await p.waitForTimeout(380);await click(p,'guide');
  const d=await at(p,'#distance').innerText();
  await p.waitForTimeout(260);
  assert.equal(await at(p,'#distance').innerText(),d);
  await click(p,'guide');
  await p.waitForFunction(()=>document.getElementById('mode').innerText==='回放');
  assert.equal(Object.keys(JSON.parse(await snapshot(p)).records).length,0);
  assert.equal(await at(p,'#guide').innerText(),'直冲');
  await click(p,'guide');
  await p.waitForFunction(()=>document.getElementById('guide').innerText==='绕行');
  assert.match(await at(p,'#message').innerText(),/撞上/);
  await click(p,'action');
  await route(p,0);
  await won(p,0);
  await click(p,'mode');
  await p.waitForFunction(()=>document.getElementById('mode').innerText==='回放');
  await click(p,'action');
  assert.equal(await at(p,'#action').innerText(),'下一关');
  await click(p,'action');
  await p.keyboard.down('ArrowDown');
  await p.waitForTimeout(155);await p.keyboard.up('ArrowDown');
  const before=await at(p,'#distance').innerText();
  assert.match(before,/\d+ \/ /);
  await p.keyboard.press('Backspace');await p.keyboard.press('r');
  await p.keyboard.press('h');
  assert.equal(await at(p,'#guide').getAttribute('aria-pressed'),'true');
  await level(p,8);
  await click(p,'action');
  await p.waitForFunction(()=>document.getElementById('guide').innerText==='走短线');
  await click(p,'guide');
  await p.waitForFunction(()=>document.getElementById('guide').innerText==='多走一步');
  assert.match(await at(p,'#message').innerText(),/灯灭/);
  await click(p,'action');
  await route(p,8);await won(p,8);
  await click(p,'audio');
  await p.waitForLoadState('networkidle');
  await p.reload();
  await p.waitForLoadState('networkidle');
  assert.equal(await at(p,'#audio').getAttribute('title'),'开启音效');
  const normal=await snapshot(p);
  await p.goto(url+'&random=1');
  const randomIndex=await p.evaluate(()=>BooplandFeed.pick(48));
  await route(p,randomIndex);
  await won(p,randomIndex);
  await click(p,'action');
  await p.waitForTimeout(120);
  await p.waitForLoadState('networkidle');
  await p.reload();
  await p.waitForLoadState('networkidle');
  assert.equal(await snapshot(p),normal);
  await p.goto(url);
  await p.waitForLoadState('networkidle');
  assert.equal(await snapshot(p),normal);
  assert.equal(await at(p,'#number').innerText(),'9 / 48');
  assert.match(await at(p,'.back').getAttribute('href'),/games\.html\?lang=zh-CN$/);
  await p.close();
  console.log('HTTP, mouse, keyboard, paused replay, stored audio setting and feed isolation passed');
}
async function loading(b,url) {
  const p=await b.newPage();
  await p.route(url=>url.pathname.endsWith('/levels.js'),async r=>{await new Promise(d=>setTimeout(d,1000));await r.continue();},{times:1});
  const wait=p.goto(url.replace('zh-CN','fr'));
  await at(p,'#boopland-loader .track').waitFor();
  const pct=Number(await at(p,'#boopland-loader .track').getAttribute('aria-valuenow'));
  assert.ok(pct>0&&pct<100);
  assert.match(await at(p,'#boopland-loader a').getAttribute('href'),/games\.html\?lang=fr$/);
  await wait;
  await at(p,'#boopland-loader').waitFor({state:'hidden'});
  await p.route(url=>url.pathname.endsWith('/game.js'),r=>r.abort(),{times:1});
  await p.reload();
  await at(p,'#boopland-loader button').click();
  await at(p,'#boopland-loader').waitFor({state:'hidden'});
  await at(p,'#board').waitFor();
  assert.equal(await at(p,'#action').innerText(),'Démo');
  await p.close();
  console.log('Delayed loader, retained language and retry after intentional failed script passed');
}
async function main() {
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url='http://127.0.0.1:'+server.address().port+'/games/sword-gather/index.html?lang=zh-CN';
  const b=await chromium.launch({channel:'chrome',headless:true});
  try {
    if(!process.argv.includes('--desktop')) await mobile(b);
    if(!process.argv.includes('--mobile')) {await desktop(b,url);await loading(b,url);}
    assert.deepEqual(errors,[]);
  } finally {await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
