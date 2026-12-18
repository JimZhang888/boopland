// Optional local verification. No test dependency is loaded by index.html.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const {pathToFileURL}=require('url'), path=require('path');
const file=pathToFileURL(path.join(__dirname,'index.html')).toString();
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || undefined,headless:true});
try{
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,locale:'zh-CN',reducedMotion:'reduce'});
page.on('pageerror',e=>console.error(e));page.on('console',m=>{if(m.type()==='error') console.error(m.text())});
await page.goto(file+'?lang=zh-CN');const assert=require('assert/strict');
let errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push(r.url()));
const tap=s=>page.locator(s).tap({timeout:3000}), get=s=>page.locator(s).innerText();
const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("mirror-bunnies-v1")));
await page.reload();
let inspected=0,clipped=[];
for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]){
 await page.setViewportSize({width,height});
 for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
  const found=await page.evaluate(lang=>{
    window.BooplandI18n.setLanguage(lang);
    let issues=[];
    function check(stage) {
      const h=document.documentElement;
      if(h.scrollWidth>innerWidth||h.scrollHeight>innerHeight)issues.push([stage,'page',h.scrollWidth,h.scrollHeight]);
      for(const e of document.querySelectorAll('#game button,#stats,#message,#board,#back,h1')){
        const r=e.getBoundingClientRect();
        if(r.width&&r.height&&(r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||e.scrollWidth>e.clientWidth+1))issues.push([stage,e.id||e.textContent,r.x,r.y,r.width,r.height,e.scrollWidth]);
      }
    }
    check('main');
    const l=document.querySelector('#levels');l.click();document.querySelector('#inside .line button:nth-of-type(2)').click();document.querySelector('[data-level="21"]').click();
    check('ice');document.querySelector('#hint').click();check('hint');
    l.click();document.querySelector('#inside .line button:nth-of-type(1)').click();document.querySelector('[data-level="1"]').click();
    document.getElementById('edit').click();check('edit');
    document.querySelector('#tools .actions button').click();
    return issues;
  },lang);
  if(found.length)clipped.push([width,height,lang,found]);
  inspected+=4;
 }
}
console.log('layout',inspected,clipped.length,JSON.stringify(clipped.slice(0,5)));
await page.setViewportSize({width:390,height:844});
await page.evaluate(()=>window.BooplandI18n.setLanguage('zh-CN'));
const client=await page.context().newCDPSession(page);
await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:166,y:140}]});
await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:166,y:90}]});
await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
assert.equal((await state()).paths[1],'0');
await page.reload();assert.equal((await state()).paths[1],'0');
await tap('#undo');assert.equal((await state()).paths[1],'');
await tap('#hint');assert.equal(await page.locator('.lit').getAttribute('data-d'),'0');
await tap('#reset');await page.keyboard.press('ArrowUp');
await page.evaluate(()=>window.BooplandI18n.setLanguage('de'));
for(let j=0;j<3;j++)await tap('[data-d="1"]');
assert.equal((await state()).best[1].stars,3);
await page.locator('#stars').waitFor();
await tap('#inside button:nth-child(2)');await page.locator('#stars').waitFor({timeout:4500});
await tap('#inside button.primary');assert.equal((await state()).last,2);
await tap('#today');assert.equal((await state()).last,0);await tap('#edit');
await tap('[data-tool="P"]');
async function cell(x,y){
 const pt=await page.evaluate(({x,y})=>{const b=document.querySelector('#board'),v=b.createSVGPoint();v.x=x*100+50;v.y=y*100+50;const p=v.matrixTransform(b.getScreenCTM());return [p.x,p.y]},{x,y});
 await page.touchscreen.tap(...pt)
}
await cell(2,0);await tap('#tools .primary');assert(await page.locator('#tools').isVisible());
await cell(4,0);await tap('#tools .primary');assert.equal((await state()).last,-1);
await page.reload();for(let j=0;j<3;j++)await tap('[data-d="1"]');
await page.locator('#stars').waitFor();assert.equal((await state()).best[-1].stars,3);
await tap('#close');await tap('#levels');await tap('[data-level="1"]');
console.log('touch, keyboard, undo, editor, replay, saves, daily OK');
await page.evaluate(()=>window.BooplandI18n.setLanguage('zh-CN'));
const all=await page.evaluate(async()=>{
 let hits=0;
 for(let k=1;k<=100;k++){
  const l=MirrorLake.campaign(k),p=MirrorLake.search(l);
  for(const d of p){
    document.querySelector('[data-d="'+d+'"]').click();hits++;
  }
  await new Promise(r=>setTimeout(r,6));
  if(!document.querySelector('#stars') || document.querySelector('#stars').textContent!=='★★★')throw Error('Failed '+k);
  if(k<100)document.querySelector('#inside button.primary').click();
 }
 return hits;
});
console.log('100 levels complete, inputs',all,'errors',errors);
assert.equal(errors.length,0);assert.equal(clipped.length,0);}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
