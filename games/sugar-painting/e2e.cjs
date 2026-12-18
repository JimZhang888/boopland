const {chromium}=require(process.env.SUGAR_PLAYWRIGHT || 'playwright');
(async()=>{const browser=await chromium.launch({executablePath:process.env.SUGAR_CHROME,headless:true});
try {const p=await browser.newPage({hasTouch:true,locale:"zh-CN",viewport:{width:390,height:844}});
const errors=[];p.on("pageerror",e=>errors.push(e.message)); p.on("requestfailed",r=>errors.push(r.url()));p.setDefaultTimeout(3300);
const here=require("node:url").pathToFileURL(require("node:path").resolve("index.html")).href;
await p.goto(here);await p.emulateMedia({reducedMotion:'reduce'});const assert=require('node:assert/strict');
const patterns=await p.evaluate(()=>sugarRecipes.map(lines=>lines.map(line=>line.filter((_,i)=>i%4===0||i===line.length-1))));
const cd=await p.context().newCDPSession(p);const click=sel=>p.locator(sel).first().click();
async function brush(points,touch=false){
 const box=await p.locator('#stone').boundingBox();
 for(let i=0;i<points.length;i++){
 const x=box.x+points[i][0]*box.width/400,y=box.y+points[i][1]*box.height/400;
 if(touch){await cd.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':'touchMove',touchPoints:[{x,y}]});}
 else {await p.mouse.move(x,y);if(i===0)await p.mouse.down();}
 }
 if(touch)await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.mouse.up();
}
const pay=async()=>{await click('#lift');await click('#lift');await p.waitForTimeout(100)};
const status=()=>p.evaluate(()=>[document.querySelector('#tips').textContent,document.querySelector('#modalName').textContent,document.querySelector('#balance').textContent,document.querySelector('#content').innerText.slice(0,110)]);
const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('boopland-sugar-painting-1')));

const sizes=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
for(const locale of await p.evaluate(()=>BooplandI18n.languages.map(l=>l.code))){
  await p.evaluate(locale=>BooplandI18n.setLanguage(locale,false),locale);
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    const fits=await p.evaluate(()=>{
      const d=document.documentElement;
      return d.scrollHeight<=innerHeight && d.scrollWidth<=innerWidth &&
        [...document.querySelectorAll('main button,main article,main h1,#name,#stone,#tips')].every(e=>{
          const r=e.getBoundingClientRect();
          return r.bottom<=innerHeight+1 && r.right<=innerWidth+1 && r.left>=-1 && e.scrollWidth<=e.clientWidth+2 && e.scrollHeight<=e.clientHeight+3;
        });
    });
    assert(fits,[locale,width,height].join(' '));
  }
}
console.log('8 locales x 9 sizes OK');
await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN',false));
await p.setViewportSize({width:390,height:844});
for(const master of [false,true]){
 if(master){
   await click('#orders');await click('.actions button:last-child');await click('.cards button:first-child');
 }
 for(let i=0;i<12;i++){
   const pattern=patterns[i];
   for(const line of pattern)await brush(line,master);
   const current=await save();
   await pay();
   const after=await save();
   assert.equal(after.sales,current.sales+1,'Order '+i+' '+JSON.stringify(await status()));
   assert.equal(after.id,i);assert.equal(after.master,master);
   assert.equal(after.archive[0].score,100);
   const expected=(12+Math.floor(i/3)*2)*(master?2:1)*(after.archive[0].daily?2:1)+(after.archive[0].rush?9:0);
   assert.equal(after.balance-current.balance,expected);
   assert.equal(await p.locator('#lift').isDisabled(),true);
   await click('#content button:last-child');
 }
 console.log(master?'Master touch OK':'Apprentice mouse OK', (await save()).balance);
}
const book=await save();
assert.equal(book.archive.length,12);
assert(book.express>=3);assert.equal(Object.keys(book.best).length,24);
await click('#stall');
for(let i=1;i<=4;i++)await click('.option:nth-of-type('+(i+2)+')');
const sold=await save();
assert.equal(sold.balance,book.balance-22-35-26-40);
assert(sold.owns.every(Boolean));
await click('#close');
await click('#free');await brush([[70,100],[70,200]]);await brush([[240,100],[240,200]]);
await pay();assert.equal(await p.locator('dialog[open]').count(),0);
await brush([[70,160],[240,160]]);await click('#undo');await click('#again');
await p.reload();await p.waitForSelector('#stone');
assert.equal((await save()).drafts.free.length,3);
await pay();assert.equal(await p.locator('dialog[open]').count(),1);
assert.equal((await save()).balance,sold.balance);
await click('#content button:last-child');await click('.cards button');assert.equal(await p.locator('.preview').count(),1);
await click('#close');
await click('#orders');await click('.cards button');
await brush([[88,88],[200,88],[200,104],[86,104],[86,120],[195,120]]);
await pay();assert.equal(await p.locator('dialog[open]').count(),0);assert.equal((await save()).balance,sold.balance);
await click('#clean');await click('#content button:last-child');
assert.equal(await p.locator('#lift').isDisabled(),true);
console.log('Economy, repeat order, gallery, failure / repair, draft reload, clear OK');
assert.deepEqual(errors,[]);
}finally{await browser.close()}})();