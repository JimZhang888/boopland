const pw=require('playwright-core'),{pathToFileURL}=require('node:url');
(async()=>{const b=await pw.chromium.launch({channel:'chrome'});try{
 const context=await b.newContext({viewport:{width:390,height:844},hasTouch:true});
 const p=await context.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('requestfailed',r=>errs.push(r.failure().errorText));
 const start=Date.now();await p.goto(pathToFileURL(process.cwd()+'/index.html')+'?lang=zh-CN');
 await p.tap('#task');await p.tap('[data-action="job-1"]');
 for(let j=0;j<3;j++){
  if(j){await p.tap('#species');await p.tap('[data-action="species'+j+'"]');await p.tap('[data-action="yes"]');}
  await p.tap('[data-action="light'+j+'"]');
  for(let i=0;i<16;i++){
   await p.tap('#grow');await p.waitForTimeout(870);
   if(i===6){await p.tap('#save');await p.tap('#close');}
   if(i===9){await p.tap('#replay');await p.waitForTimeout(1150);let tab=await p.context().newPage();await tab.bringToFront();await tab.waitForTimeout(550);await p.bringToFront();await tab.close();await p.tap('#close');}
   if(i===11){await p.reload();await p.waitForSelector('#grow');}
  }
  await p.tap('#save');await p.tap('#close');
 }
 console.log('soak',Date.now()-start,errs,await p.evaluate(()=>JSON.parse(localStorage.getItem('boopland:four-season-bonsai:1')).album.map(r=>[r.species,r.steps.length])));
}finally{await b.close();}})();
