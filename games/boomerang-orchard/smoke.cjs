const {strict:assert}=require('node:assert');
const {chromium}=require(process.env.PW_PATH||'playwright');
const {pathToFileURL}=require('node:url');
const engine=require('./engine');
const url=process.env.ORCHARD_URL||pathToFileURL(__dirname+'/index.html').href+'?lang=zh-CN';
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
try{
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
p.setDefaultTimeout(3000);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(url);
await p.waitForTimeout(200);
for (const [width,height] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(70);
 const report=await p.evaluate(()=>{
  const issues=[];
  for(const {code} of BooplandI18n.languages) {
    BooplandI18n.setLanguage(code,false);
    if(document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight+1)issues.push(code+' overflow');
    for(const node of document.querySelectorAll('button,a,#board,#hint,h1')){
     let box=node.getBoundingClientRect();if(box.left<-.01||box.top<-.01||box.right>innerWidth+1||box.bottom>innerHeight+1||node.scrollWidth>node.clientWidth+2)issues.push(code+node.outerHTML.slice(0,30));
    }
    if(!document.querySelector('a').href.includes('lang='+code))issues.push(code+' link');
    for(const item of document.querySelectorAll('[data-i18n]'))if(!item.textContent||item.textContent.includes('orchard.'))issues.push(code+' locale');
  }
  BooplandI18n.setLanguage('zh-CN',false); return issues
 });
 assert.deepEqual(report,[],width+'×'+height+' '+JSON.stringify(report));
}
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(120);
await p.click('#help');await p.click('#panel button');
await p.click('#map');await p.click('.grid button:first-child');
let box=await p.locator('canvas#board').boundingBox();
const pos=(x,y)=>[box.x+x*box.width/480,box.y+y*box.height/568];
await p.mouse.move(...pos(244,103));await p.mouse.down();await p.mouse.up();
await p.waitForTimeout(400);await p.click('#pause');assert.equal(await p.textContent('#heading'),'暂停');
await p.waitForTimeout(250);await p.click('#panel button');await p.waitForTimeout(1600);
assert.equal(await p.textContent('.stars'),'★★★');
console.log('Wall-clock mouse harvest, help, map and pause OK');
await p.reload();await p.waitForTimeout(100);assert.equal(await p.textContent('#level'),'2/48');
await p.addInitScript(()=>{
 Math.random=()=>.18072;
 const real=window.requestAnimationFrame.bind(window);
 let q=[];
 window.requestAnimationFrame=callback=>callback.name==='frame'?q.push(callback):real(callback);
 window.stepFrames=n=>{for(let i=0;i<n;i++){let list=q.splice(0);window.gameTimestamp=Math.max(window.gameTimestamp||0,performance.now())+58;list.forEach(fn=>fn(window.gameTimestamp))}};
});
await p.reload();await p.waitForTimeout(100);
await p.click('#map');await p.click('.grid button:first-child');
let throws=0,stars=0;
for(let i=1;i<=48;i++){
 const b=engine.make(i);
 await p.tap('#guide');
 for(const g of b.guide){
   if(await p.locator('#sheet').isVisible())break;
   await p.touchscreen.tap(...pos(g.x,g.y));
   await p.touchscreen.tap(...pos(g.catch,500));
   await p.evaluate(()=>stepFrames(37));throws++;
 }
 const win=await p.locator('.stars').textContent().catch(()=>null);
 if(win!=='★★★')throw Error('Level '+i+' '+win+' '+await p.textContent('#fruit'));
 stars+=3;
 await p.tap('#panel .primary');
}
console.log({throws,stars,errors});
assert.equal(await p.textContent('#level'),'∞ 1');
await p.tap('#guide');
for(let j=0;j<3;j++){
 const data=await p.evaluate(()=>JSON.parse(localStorage.getItem('boomerang-orchard.v1')).current);
 const b=engine.make(data.level,data.seed+data.wave);
 for(const g of b.guide){
   if(await p.locator('#sheet').isVisible())break;
   await p.touchscreen.tap(...pos(g.x,g.y));await p.touchscreen.tap(...pos(g.catch,500));await p.evaluate(()=>stepFrames(37));
 }
 assert.equal(await p.textContent('#heading'),'收成满满！');
 await p.tap('#panel .primary');assert.equal(await p.textContent('#level'),'∞ '+(j+2));
 await p.tap('#guide');
}
await p.tap('#retry');
for(let i=0;i<6;i++){
 if(await p.locator('#sheet').isVisible())break;
 await p.touchscreen.tap(...pos(30,420));await p.evaluate(()=>stepFrames(38));
}
assert.equal(await p.textContent('#heading'),'投数用完啦');await p.tap('#panel .primary');
assert.equal(await p.textContent('#level'),'∞ 1');assert.deepEqual(errors,[]);
console.log('Endless waves, loss and restart OK');
await p.tap('#map');await p.tap('.grid button:nth-child(48)');
await p.tap('#guide');
const g=engine.make(48).guide[0];
await p.touchscreen.tap(...pos(g.x,g.y));await p.touchscreen.tap(...pos(g.catch,500));await p.evaluate(()=>stepFrames(37));
let before=await p.textContent('.score');await p.reload();await p.waitForTimeout(200);
assert.equal(await p.textContent('.score'),before);
await p.tap('#retry');
const old=await p.textContent('#throws');
await p.mouse.move(...pos(200,450));await p.mouse.down();await p.mouse.move(...pos(220,505));await p.mouse.up();
assert.equal(await p.textContent('#throws'),old);
await p.mouse.move(...pos(240,490));await p.mouse.down();
await p.mouse.move(...pos(130,297),{steps:6});await p.mouse.move(...pos(272,81),{steps:6});await p.mouse.up();
await p.evaluate(()=>stepFrames(40));
assert.equal(+(await p.textContent('#throws')),+old-1);
await p.tap('#retry');
await p.tap('#gear');await p.tap('#gear');
const idx=['橡木镖','月牙镖','飞燕镖'].indexOf(await p.textContent('#gearname'));
const b=engine.make(48);
let target;
for(let y=50;y<405&&!target;y+=12)for(let x=50;x<438&&!target;x+=13){
 let path=engine.path({x,y,bend:1,type:idx},b.logs);
 if(b.bees.some(bee=>path.some(point=>Math.hypot(bee.x-point.x,bee.y-point.y)<bee.r+engine.types[idx].r-8)))target=[x,y];
}
assert.ok(target);await p.touchscreen.tap(...pos(...target));await p.evaluate(()=>stepFrames(33));
assert.match(await p.textContent('#hint'),/蜂巢/);
assert.deepEqual(errors,[]);
console.log('Level 48 checkpoint, cancel, curve and hive stop OK');
}finally{await browser.close()}
})();
