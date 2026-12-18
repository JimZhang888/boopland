// Exercise all stages via the normal controls. Only rAF timestamps are accelerated.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright-core');
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
   const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{
     const raf=window.requestAnimationFrame.bind(window);
     window.requestAnimationFrame=cb=>raf(t=>cb(t*6));
   });
   await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href+'?lang=zh-CN');
   const start=Date.now();
   const end=await page.evaluate(async()=>{
     const $=id=>document.getElementById(id),log=[];
     $('model1').click();$('balance').click();$('balance').click();
     for(let i=0;i<70;i++){
       $('action').click();
       while($('outcome').hidden){
         if(!$('battle').hidden)$('action').click();
         await new Promise(r=>setTimeout(r,19));
       }
       const state=JSON.parse(localStorage.getItem('boopland:spinning-tops:1'));
       const {cfg,tick}=state.run;
       log.push([cfg.level+1,cfg.seed,(tick/120).toFixed(1),$('result').textContent]);
       if(state.cups)return {log,medals:state.medals,plays:state.plays,wins:state.wins};
       $('action').click();
     }
     return {log};
   });
   console.log(JSON.stringify(end),'elapsed seconds',(Date.now()-start)/1000);
   assert.equal(end.medals,255);assert.deepEqual(errors,[]);
   await page.reload();
   assert((await page.innerText('#result')).includes('捧杯'));
   await page.click('#album');
   assert.equal(await page.locator('.medals .dim').count(),0);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
