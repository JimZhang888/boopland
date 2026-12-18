// Real pointer inputs, visible controls and public level data. No injected save.
const R=require('./river.js'),levels=require('./levels.js');
const {chromium}=require('playwright-core'), {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const pg=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
 pg.on('pageerror',e=>{throw e});pg.setDefaultTimeout(3200);
 await pg.goto(pathToFileURL(__dirname+'/index.html').href+'?lang=zh-CN');
 let taps=0;const t=Date.now(), seen={};
 for(let i=0;i<100;i++){
   const b=R.build(levels[i]), sol=R.solve(b);
   for(let j=0;j<sol.path.length;j++){
     const a=sol.path[j], selector='[data-action="'+R.id(a)+'"]';
     const box=await pg.locator(selector).boundingBox();
     if(!box)throw Error('No control '+selector);
     const x=box.x+box.width/2,y=box.y+box.height/2;
     if((i%10)<2)await pg.touchscreen.tap(x,y);
     else await pg.mouse.click(x,y);
     taps++;
     seen[a.kind]=(seen[a.kind]||0)+1;
   }
   await pg.locator('dialog[open]').waitFor();
   assert.equal(await pg.locator('#count').textContent(),String(sol.cost));
   assert.equal(await pg.locator('#caption').textContent(),'最少搬运');
   if(i%10===9)console.log(i+1,taps,Date.now()-t);
   if(i<99)await pg.locator('dialog .primary').click();
 }
 console.log({seen,taps,ms:Date.now()-t});
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
