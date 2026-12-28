// Check the final board in each language before, during and after a throw.
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
const dims=[[320,568],[360,640],[390,844],[430,690],[480,700],[520,750],[414,896],[375,667],[375,812],
  [568,320],[640,360],[780,360],[812,375],[844,390],[896,414],[768,1024],[1024,768],[1280,720],[1920,1080],
  [600,600],[1440,900],[1280,640],[1280,712],[1280,768],[768,580]];
const frames=['idle','aim','result','miss','repair','paused'];
function check() {
  const errors=[];
  for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']) {
    BooplandI18n.setLanguage(lang);
    if (BooplandI18n.language!==lang || document.documentElement.lang!==lang)
      errors.push([lang,'locale mismatch']);
    if (new URL(document.querySelector('.back').href).searchParams.get('lang')!==lang)
      errors.push([lang,'back link language']);
    if (document.querySelector('h1').innerText!==document.title)
      errors.push([lang,'title mismatch']);
    const root=document.documentElement;
    const dx=root.scrollWidth-innerWidth,dy=root.scrollHeight-innerHeight;
    if(dx>1||dy>1)errors.push([lang,'document',dx,dy]);
    const names='#game,#controls,#arena,#status,#stage,.topbar,#game button,#game a,#message,#distance,#number,h1,#review,#seek,#step';
    for(const e of document.querySelectorAll(names)) {
      const box=e.getBoundingClientRect(), name=e.id||e.className||e.tagName;
      if(e.scrollWidth>e.clientWidth+1) errors.push([lang,name,'width',e.scrollWidth-e.clientWidth]);
      if(e.matches('a,button') && (box.width<43.95||box.height<43.95)) errors.push([lang,name,'undersized']);
      if(e.matches('#game a,#game button,#arena') && (box.left<-1||box.top<-1||box.right>innerWidth+1||box.bottom>innerHeight+1))
        errors.push([lang,name,'outside']);
    }
  }
  BooplandI18n.setLanguage('zh-CN');
  return errors;
}
async function run() {
  const b=await chromium.launch({channel:'chrome',headless:true});
  try {
    const p=await b.newPage({viewport:{width:768,height:580}});
    const address=pathToFileURL(resolve(__dirname,'../index.html')).href+'?lang=zh-CN';
    await p.goto(address);
    await p.locator('#pick').click();
    await p.locator('.levels:not(.daily) button').nth(47).click();
    const failures=[];
    for(const frame of frames) {
      if(frame==='aim') {
        const route=await p.evaluate(()=>GatherLevels[47].route);
        const box=await p.locator('#board').boundingBox();
        for(const [i,[x,y]] of route.entries()) {
          await p.mouse.move(box.x+x*box.width/480,box.y+y*box.height/432,{steps:i?3:1});
          if(!i)await p.mouse.down();
        }
        await p.waitForFunction(()=>document.getElementById('arena').dataset.ready==='yes');
      }
      if(frame==='result') {
        await p.mouse.up();
        await p.waitForFunction(()=>document.getElementById('action').textContent==='选关');
      }
      if(frame==='miss') {
        await p.locator('#pick').click();
        await p.locator('.levels:not(.daily) button').first().click();
        const box=await p.locator('#board').boundingBox();
        const path=await p.evaluate(()=>[...GatherLevels[0].route,[435,184]]);
        for(const [i,[x,y]] of path.entries()) {
          await p.mouse.move(box.x+x*box.width/480,box.y+y*box.height/432,{steps:i?3:1});
          if(!i)await p.mouse.down();
        }
        await p.mouse.up();
        await p.waitForFunction(()=>document.getElementById('action').textContent==='再来');
      }
      if(frame==='repair') {
        await p.locator('#seek').focus();await p.keyboard.press('ArrowLeft');
        await p.waitForFunction(()=>document.getElementById('action').textContent==='收剑');
      }
      if(frame==='paused') {
        await p.keyboard.press('r');
        await p.locator('#action').click();await p.locator('#guide').click();
        await p.waitForFunction(()=>document.getElementById('guide').innerText==='继续');
      }
      for(const [width,height] of dims) {
        await p.setViewportSize({width,height});await p.waitForTimeout(58);
        const issues=await p.evaluate(check);
        if(issues.length) failures.push({frame,width,height,issues});
      }
    }
    assert.deepEqual(failures,[]);
    console.log(dims.length+' viewports × 14 languages × '+frames.length+' states verified.');
  } finally {await b.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
