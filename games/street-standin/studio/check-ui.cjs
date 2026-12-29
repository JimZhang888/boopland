/* Optional Chrome regression checks. Install playwright-core outside of
   the game and expose it via NODE_PATH. No server, network or fixtures. */
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href+'?lang=zh-CN';
const storageKey='boopland-street-standin-v1';

(async()=>{
  const chrome=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await chrome.newPage({
      viewport:{width:360,height:640},isMobile:true,hasTouch:true,deviceScaleFactor:2,
      reducedMotion:'reduce'
    });
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(5000);
    const tap=selector=>page.locator(selector).tap();
    const read=selector=>page.locator(selector).innerText();
    const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),storageKey);
    const time=()=>page.evaluate(()=>Number(document.querySelector('#timeline').value));
    const finish=()=>page.locator('#timeline').press('End');
    await page.goto(url);
    assert.equal(await read('.suggest span'),'后巷');
    assert.match(await read('#costA'),/4\.10/);
    assert.match(await read('#costB'),/2\.90/);
    await tap('#go'); await finish();
    assert.match(await read('#note'),/第 2 段/);
    assert.equal(await page.locator('.fault .number').innerText(),'2');
    await tap('#replay');
    assert.equal(await read('#speed'),'0.5×');
    await tap('#behind');await tap('#front');
    await finish();
    // A numbered button scrubs to the exact beginning of a recorded trip.
    await tap('.row:nth-child(2) .role');
    assert.equal(await time(),315);
    await finish();
    await tap('.row:nth-child(2) .route');
    assert.match(await read('#go'),/第 2 段/);
    await tap('#go');
    assert.ok(await time()>=315);
    await finish();
    assert.equal((await saved()).complete[0],true);
    await tap('#go');
    assert.match(await read('#costA'),/0\.85/);
    assert.match(await read('#costB'),/1\.38/);
    await tap('.hat');
    await tap('.row:nth-child(2) .role');
    assert.match(await read('#costA'),/2\.72/);
    await tap('#costB');
    assert.equal(await page.locator('.route.exposed').count(),1);
    await tap('#costA');
    assert.equal(await page.locator('.route.exposed').count(),0);
    await tap('#go');await finish();await tap('#go');
    // The required fix for scene three is on an earlier row. The hint
    // targets its control while the bad row stays marked, and the saved
    // prefix must be discarded as soon as the earlier row changes.
    await tap('#go');await finish();await tap('#hint');
    assert.equal(await read('.row.fault .number'),'2');
    assert.equal(await page.locator('.row:first-child .route.suggest').count(),1);
    await tap('.suggest');await tap('.hat');
    assert.equal(await read('#go'),'开拍');
    await tap('#go');
    assert.ok(await time()<180);
    await finish();
    assert.equal((await saved()).complete.filter(Boolean).length,3);
    await page.reload();
    assert.equal(await read('#go'),'下一场');
    await tap('#scenes');await page.locator('#reels button').last().tap();
    await tap('.route >> nth=0');await tap('.route >> nth=1');
    const normal=await saved();
    assert.equal(await page.locator('.route.exposed').count(),1);
    const card=require('../catalog-entry.json');
    const titles=Object.fromEntries(['zh-CN',...Object.keys(card.locales)].map(code=>[code,
      code==='zh-CN'?card.title:card.locales[code].title]));
    const languages=await page.evaluate(()=>BooplandI18n.languages.map(lang=>lang.code));
    assert.equal(languages.length,14);
    assert.deepEqual(languages,Object.keys(titles));
    const sizes=[[320,568],[360,640],[390,844],[412,915],[568,320],[640,360],[667,375],
      [844,390],[912,412],[768,1024],[1024,768],[900,610],[1280,720],[1440,900],[1920,1080]];
    for(const [width,height] of sizes) {
      await page.setViewportSize({width,height});
      const faults=await page.evaluate(titles=>{
        const problems=[];
        const find=selector=>document.querySelector(selector);
        for(const {code} of BooplandI18n.languages){
          BooplandI18n.setLanguage(code);
          const root=document.documentElement;
          if(document.title!==titles[code]||root.lang!==code||
            new URL(find('.topbar a').href).searchParams.get('lang')!==code)problems.push([code,'language']);
          const check=state=>{
            if(root.scrollWidth>innerWidth||root.scrollHeight>innerHeight)problems.push([code,state,'overflow']);
            for(const el of document.querySelectorAll('main button,.topbar button,.rate,#note,#compare,h1,.labels')){
              if(!el.getClientRects().length)continue;
              const box=el.getBoundingClientRect();
              if(box.right>innerWidth+1||box.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+2||
                el.scrollHeight>el.clientHeight+3||el.textContent.includes('streetStandin.')||el.textContent.includes('{'))
                problems.push([code,state,el.outerHTML.slice(0,120)]);
            }
          };
          find('.role').click();check('route');
          find('.hat').click();check('hat');
          find('.hat').click();find('#hint').click();check('hint');
          find('#go').click();
          const range=find('#timeline');range.value=range.max;range.dispatchEvent(new Event('input'));
          check('blooper');
          find('.hat').click();find('.hat').click();
        }
        return problems;
      },titles);
      assert.deepEqual(faults,[],width+' × '+height+' '+JSON.stringify(faults));
    }
    // The repeated, paired hat edits keep the plan intact. They do add
    // history. Verify exactly what can be undone before entering the feed.
    const edited=await saved();
    const history=normal.history.map(seq=>seq.slice());
    history[29]=Array.from({length:32},(_,i)=>i%2?7:5);
    assert.deepEqual(edited,{...normal,history});
    await tap('#undo');assert.equal((await saved()).plans[29],7);
    await page.reload();await tap('#redo');
    assert.deepEqual(await saved(),edited);
    await tap('#reset');assert.equal((await saved()).plans[29],0);
    await tap('#undo');assert.equal((await saved()).plans[29],5);
    const ordinary=await saved();
    await page.goto(url+'&random=1');
    await tap('.route >> nth=0');await page.reload();await page.goto(url);
    assert.deepEqual(await saved(),ordinary);
    assert.deepEqual(errors,[]);
    console.log('Verified touch, preview, hints, replay, pickup rollback, save and feed.',
      {languages:languages.length,viewports:sizes.length,states:4});
  } finally { await chrome.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
