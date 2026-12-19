'use strict';
// Run with Node, playwright-core and Chrome. No browser dependencies at play time.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict'),{join}=require('node:path');
const {pathToFileURL}=require('node:url'),{levels,chapterSize}=require('./engine');
const entry=pathToFileURL(join(__dirname,'index.html')).href;
const viewports=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const errors=[],bad=[];
function layout(){
  const problems=[],{clientWidth:w,clientHeight:h}=document.documentElement;
  if(document.documentElement.scrollHeight>h+1||document.documentElement.scrollWidth>w+1)problems.push('page');
  const $=s=>document.querySelector(s);
  for(const el of document.querySelectorAll('main button,#back,#message,#tape,#keys,#goal,h1,h2,#loop,#player,#boards')){
    const b=el.getBoundingClientRect();
    if(!b.width||!b.height)continue;
    if(b.left<-.1||b.top<-.1||b.bottom>h+1||b.right>w+1)problems.push('bounds '+(el.id||el.outerHTML.slice(0,40)));
    if(el.scrollHeight>el.clientHeight+3||el.scrollWidth>el.clientWidth+3)problems.push('overflow '+(el.id||el.outerHTML.slice(0,40)));
  }
  const box=s=>$(s).getBoundingClientRect();
  if(box('#goal').right>box('#undo').left||box('#erase').right>box('#clear').left)problems.push('edit controls overlap');
  if(box('#less').right>box('#loopBefore').left||box('#loopAfter').right>box('#more').left)problems.push('count overlaps');
  for(const id of ['undo','erase','clear']){
    if(!box('#'+id+' span').width)problems.push('missing label '+id);
  }
  if(box('#boards').bottom>box('#message').top+1)problems.push('board collision');
  if(box('#tape').bottom>box('#crank').top+1)problems.push('strip collision');
  if(box('#keys').bottom>box('#player').top+1)problems.push('keys collision');
  if(box('#tape').top<box('#desk .line').bottom-1)problems.push('strip top');
  if(box('.sheet').height<38||box('#tape button').height<23)problems.push('tiny '+box('.sheet').height+' '+box('#tape button').height);
  if($('#modal').open&&$('#modal').scrollWidth>$('#modal').clientWidth+2)problems.push('dialog overflow');
  return problems;
}
async function main(){
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
    p.setDefaultTimeout(6500);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    const shot=async key=>{if(process.env.SHOTS)await p.screenshot({path:join(process.env.SHOTS,key+'.png')});};
    await p.goto(entry+'?lang=zh-CN');
    const tap=async(...ids)=>{for(const s of ids)await p.tap(s);};
    const go=async i=>tap('#album','[data-world="'+Math.floor(i/chapterSize)+'"]','[data-page="'+i+'"]');
    const key=k=>'[data-key="'+k+'"]';
    const strip=async (code,n)=>{
      if(await p.isEnabled('#clear'))await tap('#clear');
      for(const c of code)await tap(key(c));
      const now=Number(await p.innerText('#count'));
      for(let j=0;j<Math.abs(now-n);j++)await tap(now>n?'#less':'#more');
    };
    const win=async()=>{
      await tap('#play');await p.waitForSelector('#message.win');
    };
    await shot('opening');
    assert.match(await p.innerText('#loop'),/整条循环\s*4\s*次/);
    assert.equal(await p.innerText('#undo'),'后退');
    assert.equal(await p.innerText('#erase'),'删除');
    await tap('#more');
    assert.equal(await p.innerText('#count'),'5');
    assert.equal(await p.innerText('#speed'),'1 倍速');
    await tap('#undo');
    assert.equal(await p.innerText('#count'),'4');
    assert.equal(await p.getAttribute('#keys .coach','data-key'),'R');
    await tap(key('R'));
    assert.equal(await p.locator('#play.coach').count(),1);
    await win();
    await tap('#play');
    assert.equal(await p.innerText('#number'),'02');
    await go(0);
    await tap('#tape button:first-child',key('L'),'#erase');
    assert.equal(await p.getAttribute('#tape button:nth-child(2)','aria-label'),'第 2 格 · 右转');
    await tap('#undo');
    assert.equal(await p.getAttribute('#tape button:first-child','aria-label'),'第 1 格 · 左转');
    await tap('#undo');
    assert.equal(await p.getAttribute('#tape button:first-child','aria-label'),'第 1 格 · 前进');
    await tap('#clear',key('L'),'#less','#hint','[data-do=restart]');
    assert.equal(await p.innerText('#count'),'4');
    assert.equal(await p.locator('#tape .ico').count(),2);
    await tap('#sound','#help','#close','#hint','[data-do=reveal]','#close','#step');
    assert.match(await p.innerText('#message'),/1 \/ 4/);
    assert.match(await p.textContent('#loop'),/第 1 \/\s*4\s*轮/);
    await tap('#reset',key('L'),'#play','#play');
    assert.match(await p.innerText('#play'),/运行/);
    await tap('#reset','#speed','#speed','#play');await p.waitForSelector('#message.bad');await shot('error');
    assert.match(await p.innerText('#message'),/第 3 格/);
    assert.equal(await p.locator('#tape button.fault').getAttribute('aria-label'),'第 3 格 · 左转');
    // A wrong saved turn used to leave the player stuck with "strip full".
    await p.reload();
    assert.equal(await p.getAttribute('#keys .coach','data-key'),'R');
    await tap(key('R'),'#less');
    assert.equal(await p.locator('#more.coach').count(),1);
    await tap('#more','#erase','#undo');
    assert.equal(await p.getAttribute('#tape button:nth-child(3)','aria-label'),'第 3 格 · 右转');
    await win();await shot('stamp');
    await tap('#play');await p.keyboard.press('ArrowUp');
    await p.reload();
    assert.equal(await p.locator('#tape .ico').count(),1);
    for(let i=1;i<12;i++){
      const l=levels[i];
      if(i>1)await tap('#play');
      if(i===5){
        await tap('#boards button:nth-child(2)');
        assert.equal(await p.getAttribute('#boards button:nth-child(2)','aria-pressed'),'true');
        await tap('#zoom');
        assert.equal(await p.getAttribute('[data-detail="1"]','aria-pressed'),'true');
        await tap('[data-detail="2"]','[data-do="tick"]');
        assert.match(await p.innerText('.detail-status'),/1 \/ 7/);
        await tap('[data-do="rewind"]','#close');
        await tap('#boards button:nth-child(2)','#play');
        await p.waitForSelector('#message.bad');await p.waitForSelector('#play[aria-label="运行"]');
        assert.match(await p.innerText('#message'),/第 2 格/);
        await tap('#tape button:nth-child(2)',key('r'));
      }else await strip(l.solution,l.repeats);
      await win();await shot('win-'+(i+1));
    }
    // Restore a save from the original 12-page book, including its last draft.
    await p.evaluate(()=>{
      const key='boopland-clockwork-book-v1',save=JSON.parse(localStorage.getItem(key));
      save.sheets.length=12;localStorage.setItem(key,JSON.stringify(save));
    });
    await p.reload();
    assert.equal(await p.getAttribute('#album','aria-label'),'画册 12 / 120');
    assert.equal(await p.locator('#tape .ico').count(),levels[11].solution.length);
    await go(12);
    for(let i=12;i<levels.length;i++){
      const {solution,repeats}=levels[i];
      const milestone=(i+1)%chapterSize===0;
      if(milestone||i%chapterSize===0)await shot('page-'+(i+1));
      if([15,30,45,60,90].includes(i)){
        if(i===90)await p.keyboard.press('s');
        for(let j=0;j<({30:2,90:3}[i]||1);j++)await tap('#step');
        const expect={15:/换色 ▲/,30:/180°/,45:/滑行 3 格/,60:/2\/21/,90:/换笔 B/};
        assert.match(await p.innerText('#message'),expect[i]);
        await tap('#reset');
      }
      // Drive the same UI buttons without waiting for every animation frame.
      const result=await p.evaluate(({solution,repeats,milestone})=>{
        const el=id=>document.getElementById(id);
        el('clear').click();
        for(const k of solution)document.querySelector('[data-key="'+k+'"]').click();
        const delta=repeats-Number(el('count').textContent);
        for(let j=0;j<Math.abs(delta);j++)el(delta>0?'more':'less').click();
        if(!milestone){
          for(let j=0;j<solution.length*repeats;j++)el('step').click();
        }
        return {id:Number(el('number').textContent),ok:el('message').classList.contains('win')};
      },{solution,repeats,milestone});
      assert.equal(result.id,i+1);
      if(milestone){
        await win();await shot('win-'+(i+1));
        if(i+1<levels.length)assert.match(await p.innerText('#message'),/15\/15/);
      }
      else assert(result.ok,'step through '+(i+1));
      if(i+1<levels.length)await p.evaluate(()=>document.getElementById('play').click());
    }
    assert.match(await p.innerText('#message'),/整本画册/);
    await tap('#play');await shot('complete');
    assert.equal(await p.locator('.worlds small').count(),8);
    await p.reload();
    assert.equal(await p.getAttribute('#album','aria-label'),'画册 120 / 120');
    assert.equal(await p.evaluate(()=>localStorage.getItem('boopland-clockwork-painter-v1')),null);
    await go(9);await strip('FFRFFFRF',4);await win();
    assert.match(await p.innerText('#message'),/✓/);
    await tap('#album');assert.equal(await p.locator('.pages i').allTextContents().then(a=>a.filter(v=>v==='★').length),chapterSize);
    await tap('#close');await go(11);await tap('#clear');
    console.log(browser.version(),levels.length,'wins, alternative, history, mobile controls OK');
    if(process.argv.includes('--layout')){
      for(const [w,h] of viewports){
        await p.setViewportSize({width:w,height:h});
        for(const lang of langs){
          await p.evaluate(l=>BooplandI18n.setLanguage(l),lang);
          for(const i of [11,59,74,110,119]){
            await p.evaluate(i=>{
              document.getElementById('album').click();
              document.querySelector('[data-world="'+Math.floor(i/ClockworkBook.chapterSize)+'"]').click();
              document.querySelector('[data-page="'+i+'"]').click();
            },i);
            const issues=await p.evaluate(layout);
            if(issues.length)bad.push([w,h,lang,i+1,issues]);
          }
          assert((await p.getAttribute('#back','href')).includes('lang='+lang));
          for(const dialog of ['album','help','hint','zoom']){
            const issues=await p.evaluate(({dialog})=>{
              document.getElementById(dialog).click();
              const m=document.getElementById('modal');
              const issues=Math.max(m.scrollWidth-m.clientWidth,dialog==='zoom'?m.scrollHeight-m.clientHeight:0);
              document.getElementById('close').click();
              return issues;
            },{dialog});
            if(issues>1)bad.push([w,h,lang,dialog,issues]);
          }
        }
      }
      console.log('layout cases',langs.length*viewports.length*5,'issues',bad.length,JSON.stringify(bad.slice(0,25)));
    }
    console.log('page errors',errors);
    assert.deepEqual(errors,[]);assert.equal(bad.length,0);
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
