// Advance only the frame clock. Use ordinary inputs, without setting or reading game internals.
const {chromium}=require(process.env.PLAYWRIGHT_DIR||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
  try{
    const page=await browser.newPage({viewport:{width:360,height:640},locale:'en'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      const orig=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>{if(fn.name==='frame'){window.tick=fn;return 0}return orig(fn)};
    });
    await page.goto(pathToFileURL(path.resolve(__dirname,'index.html')).href+'?lang=en');
    await page.click('#cup');await page.click('#content .primary');
    for(let i=0;i<12;i++){
      const result=await page.evaluate(i=>{
        const sail=document.getElementById('tack'),panel=document.querySelector('dialog');
        sail.click();
        let now=performance.now(),n=0;
        while(!panel.open&&n<4500){
          if(n%14===0&&getComputedStyle(sail).display!=='none'&&document.querySelector('#note').textContent.includes('Headwind'))sail.click();
          if(n%16===0){
            const code=['ArrowLeft','ArrowUp','ArrowRight','ArrowUp'][(n/16)%4];
            window.dispatchEvent(new KeyboardEvent('keydown',{code}));
            window.dispatchEvent(new KeyboardEvent('keyup',{code}));
          }
          now+=145;window.tick(now);n++;
        }
        return {label:document.getElementById('courses').textContent, results:panel.textContent, steps:n};
      },i);
      console.log(result.label,result.steps,result.results.slice(0,125));
      assert.ok(result.steps<4500);
      assert.ok(result.results.includes((i===11?'New tour':'Next course')));
      if(i!==11)await page.click('#content .primary');
    }
    const db=await page.evaluate(()=>JSON.parse(localStorage.getItem('windward-regatta-v1')));
    assert.equal(db.cup.length,12);assert.equal(db.times.length,12);
    assert.equal(db.trophy,db.cup.reduce((x,y)=>x+y,0));
    assert.deepEqual(errors,[]);
    console.log('Tour complete, points:',db.trophy);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
