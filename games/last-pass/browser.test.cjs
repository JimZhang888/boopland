const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const L=require('./engine.js'),solution=require('./engine.test.cjs');
const url=process.argv[2]||pathToFileURL(__dirname+'/index.html').href+'?lang=zh-CN';
const dim=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
try{
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
p.setDefaultTimeout(5000);
const errors=[];p.on('pageerror',e=>{errors.push(e);console.log(e)});
await p.goto(url);
const click=sel=>p.locator('#'+sel).click(),status=()=>p.locator('#hint').innerText();
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('boopland-last-pass-v1')));
const box=async()=>p.locator('canvas').boundingBox();
const pos=async pt=>{const b=await box();return [b.x+pt.x*b.width/400,b.y+pt.y*b.height/480]};
const tap=async pt=>p.touchscreen.tap(...await pos(pt));
const cdp=await p.context().newCDPSession(p);
async function finger(type,pt){
  const [x,y]=pt?await pos(pt):[0,0];
  await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x,y}]:[]});
}
const swipe=async(a,b,mid)=>{
  if(process.env.TOUCH_ONLY){
    await finger('touchStart',a);
    if(mid)await finger('touchMove',mid);
    await finger('touchMove',b);await finger('touchEnd');return;
  }
  await p.mouse.move(...await pos(a));await p.mouse.down();
  if(mid)await p.mouse.move(...await pos(mid));
  await p.mouse.move(...await pos(b));await p.mouse.up();
};
for(const [width,height] of dim){
  await p.setViewportSize({width,height});
  for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']){
    const problems=await p.evaluate(lang=>{
      BooplandI18n.setLanguage(lang,false);
      const off=[];
      for(const el of document.querySelectorAll('header,button:not(dialog button),#pitch,#score,#mission,#hint,nav')){
        const b=el.getBoundingClientRect();
        if(b.left<-.5||b.right>innerWidth+.5||b.top<-.5||b.bottom>innerHeight+.5||el.scrollWidth>el.clientWidth+1)off.push(el.id||el.tagName);
      }
      if(document.body.scrollWidth>innerWidth||document.body.scrollHeight>innerHeight||document.body.innerText.includes('lastPass.'))off.push('body');
      return off
    },lang);
    if(problems.length)console.error(width,height,lang,problems);
    assert.deepEqual(problems,[])
  }
}
console.log('72 layouts');
await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN',false));
await p.setViewportSize({width:390,height:844});
await click('extra');await tap({x:200,y:54});
await p.waitForFunction(()=>document.getElementById('extra').textContent==='出球');
assert.match(await status(),/扑出/); assert.equal((await read()).game.moves.length,0);
await click('action');
await swipe({x:200,y:264},{x:263,y:54});
await p.waitForFunction(()=>document.getElementById('hint').textContent==='慢放');
await p.waitForFunction(()=>document.getElementById('extra').textContent==='下一场');
assert.equal((await read()).best[0].stars,3);
await click('extra');await tap({x:299,y:230});
await p.waitForFunction(()=>document.getElementById('extra').textContent==='预演');
assert.equal((await read()).game.moves.length,1);
await p.reload();await click('undo');assert.equal((await read()).game.moves.length,0);
console.log('preview, replay, launch, resume, undo');
async function score(){
  const {game}=await read();
  let s=L.level(game.index,game.rank,game.mirror);
  const moves=solution(s);assert.ok(moves);
  for(const m of moves){
    if(m.to===-1){
      const a=s.us[s.owner],goal={x:m.x,y:54};
      await swipe(a,goal,{x:(a.x+m.x)/2+m.bend,y:(a.y+54)/2});
    }else{
      if(m.lob)await click('action');
      const route=L.runs(s,m)[m.to];
      if(route.len>0)await swipe(s.us[m.to],route.path.at(-1));
      await tap(s.us[m.to]);
    }
    s=L.simulate(s,m).state;
    if(await p.locator('#action').innerText()==='跳过')await click('action');
    const record=await read();
    if(record.game.moves.length!==s.passes+Number(m.to===-1)){
      console.log('Wrong input',game.index+1,record.game,m,await status());process.exitCode=1;return false;
    }
  }
  const db=await read();
  const record=db.game;
  if(!game.cup&&db.best[game.index]?.stars!==3){
    console.log('Not perfect',game.index+1,JSON.stringify(record),await status());process.exitCode=1;return false
  }
  console.log(game.cup?'cup':'challenge',game.index+1,await status());
  return true;
}
for(let i=0;i<24;i++){
  await click('select');await p.locator('dialog .grid button').nth(i).click();await score()
}
await click('cup');await p.locator('dialog button.primary').click();
for(let i=0;i<4;i++){if(!await score())break;if(i<3)await click('extra')}
assert.equal((await read()).cups,1);
await p.reload();assert.equal((await read()).cups,1);assert.equal(errors.length,0);
console.log('4 cup rounds and 24 challenges',Object.keys((await read()).best).length);
await click('extra');await p.locator('dialog button.primary').click();
for(let chance=0;chance<3;chance++){
  let db=await read();
  assert.equal(db.cup.retries,2-chance);
  const s=L.level(db.game.index,db.game.rank,db.game.mirror);
  if(!L.shootable(s)){
    const winning=solution(s)[0];
    if(winning.lob)await click('action');
    const r=L.runs(s,winning)[winning.to];
    if(r.len)await swipe(s.us[winning.to],r.path.at(-1));
    await tap(s.us[winning.to]);await click('action');
  }
  await tap({x:94,y:54});await click('action');
  if(chance<2)await click('extra');
}
assert.equal((await read()).cup.done,'lost');assert.equal((await read()).cups,1);
console.log('cup loss and retry limits verified');
assert.equal(errors.length,0);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
