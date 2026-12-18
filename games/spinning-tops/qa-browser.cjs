// Local QA only. Set PLAYWRIGHT_PATH to playwright-core or install it externally.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright-core');
const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const url=process.env.TOP_URL||pathToFileURL(path.join(__dirname,'index.html')).href;
const sizes=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
const errors=[],key='boopland:spinning-tops:1';
const info=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
async function run(browser){
  console.log('Chrome',browser.version(),process.platform,require('node:os').release());
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,locale:'zh-CN'});
  const p=await ctx.newPage(),click=id=>p.locator('#'+id).click(),tap=id=>p.locator('#'+id).tap();
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',e=>errors.push(e.url()));
  const begin=Date.now();await p.goto(url+'?lang=zh-CN');
  const save=async name=>{if(process.env.SNAPS)await p.screenshot({path:name+'.png'})};
  const layoutIssues=[];
  const layout=async stage=>{
    for(const [width,height] of sizes){
      await p.setViewportSize({width,height});
      const l=await p.evaluate(stage=>{
        const errs=[];
        for(const {code} of BooplandI18n.languages){
          BooplandI18n.setLanguage(code);
          if(!document.querySelector('a').href.endsWith('lang='+code))errs.push([code,'link']);
          const root=document.documentElement;
          if(root.scrollWidth>innerWidth||root.scrollHeight>innerHeight)errs.push([code,'page',root.scrollWidth,root.scrollHeight]);
          for(const el of document.querySelectorAll('main button,main h1,a,#board,#prompt,#summary,#event,#result,#stats,#advice,#meters')){
            const r=el.getBoundingClientRect();
            if(r.width&&r.height&&(r.left<-.6||r.top<-.6||r.right>innerWidth+.6||r.bottom>innerHeight+.6||el.scrollWidth>el.clientWidth+1))
              errs.push([code,el.id||el.tagName,r.x,r.y,r.width,r.height,el.scrollWidth]);
          }
          if(document.body.innerText.includes('undefined')||document.body.innerText.includes('tops.'))errs.push([code,'text']);
        }
        BooplandI18n.setLanguage('zh-CN');return errs;
      },stage);
      if(l.length)layoutIssues.push([stage,width,height,l]);
    }
    await p.setViewportSize({width:390,height:844});
    console.log(stage,72,'states',JSON.stringify(layoutIssues.slice(0,3)));
  };
  const round=async (strategy='rush')=>{
    const start=Date.now();
    while(await p.locator('#outcome').isHidden()){
      if(Date.now()-start>40000)throw Error('round timeout');
      if(strategy==='rush')await p.evaluate(()=>{if(!document.getElementById('battle').hidden)document.getElementById('action').click()});
      await p.waitForTimeout(120);
    }
    const d=await info(p);
    console.log('game',d.plays,strategy,await p.innerText('#result'),JSON.stringify(d.run.cfg),d.run.dashes.length,'dashes, seconds',d.run.tick/120);
  };
  await layout('setup');await save('start');
  const c=await ctx.newCDPSession(p),box=await p.locator('#board').boundingBox();
  const touch=(type,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:box.x+box.width/2,y:box.y+y*box.height}]:[]});
  await touch('touchStart',.73);await touch('touchMove',.32);await touch('touchEnd');
  await p.locator('#battle').waitFor();await p.touchscreen.tap(195,260);await p.waitForTimeout(230);await save('launch');
  await tap('pause');const paused=await info(p);
  assert.equal(paused.run.dashes.length,1);
  await layout('pause');await p.reload();await p.locator('#resume').waitFor();
  assert.deepEqual((await info(p)).run,paused.run);
  await tap('resume');await layout('battle');await round();await save('result');await layout('result');
  const a=await info(p);
  await tap('slow');await p.locator('#result').waitFor({timeout:9000});await tap('replay');await p.waitForTimeout(300);await tap('action');
  assert.deepEqual(await info(p),a);
  await p.reload();await p.locator('#result').waitFor();assert.deepEqual(await info(p),a);
  await tap('action');await tap('select');await tap('train');await tap('rival7');await tap('bowl3');await tap('done');
  await p.setViewportSize({width:1280,height:720});await click('model2');await click('balance');await click('dir');
  await click('action');await p.keyboard.press('p');await click('restart');
  assert.equal((await info(p)).plays,1);
  const b=await p.locator('#board').boundingBox();
  await p.mouse.move(b.x+b.width*.5,b.y+b.height*.67);await p.mouse.down();
  await p.mouse.move(b.x+b.width*.55,b.y+b.height*.75,{steps:4});await p.mouse.up();
  await round('idle');await save('defeat');assert((await p.innerText('#result')).includes('惜败'));
  await click('action');await click('model1');await click('balance');
  await p.locator('#board').focus();await p.keyboard.press('Space');await p.waitForTimeout(250);
  await p.mouse.click(b.x+b.width*.5,b.y+b.height*.49);
  await p.evaluate(()=>BooplandI18n.setLanguage('de'));await p.setViewportSize({width:568,height:320});
  await save('short');await round();await save('short-end');
  await click('action');await click('select');await click('cup');await click('done');
  assert.deepEqual((await info(p)).score,a.score);
  await click('album');await click('close');await click('guide');await click('close');
  await click('action');await round();await click('action');
  await p.click('a');await p.waitForURL(/games\.html\?lang=de/);
  await p.goBack();await p.locator('#action').waitFor();
  console.log('End',JSON.stringify(errors),((Date.now()-begin)/1000).toFixed(2),'s consecutive,',layoutIssues.length,'layout problem groups');
  assert.deepEqual(errors,[]);assert.deepEqual(layoutIssues,[]);
}
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});
try{await run(browser)}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
