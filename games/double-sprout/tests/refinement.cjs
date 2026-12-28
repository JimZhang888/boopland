'use strict';
// Run with NODE_PATH pointing to playwright-core. Replays dead ends, checks
// pen/touch/keyboard previews without saving, and exercises v1 migrations.
const {chromium}=require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path');
const S=require('../engine.js'), book=require('../levels.js');
const locales=['zh-CN',...Object.keys(require('../catalog-entry.json').locales)];
assert.equal(locales.length,14);
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href+'?lang=zh-CN';
const levels=book.campaign.map(S.parse);
for(const [record,...edit] of book.pairs){
  const a=S.parse(record);levels.push(a,S.modified(a,...edit));
}
let dead=0,partial=0;
for(const level of levels){
  const goal=S.solve(level).best;
  function walk(state){
    if(!state.seed)return;
    if(state.stuck){
      dead++;
      for(const target of [0,goal]){
        const plan=S.branch(level,state,target);
        assert(plan.rewind>0);
        assert.equal(state.path.slice(0,-plan.rewind),plan.prefix);
        const guide=S.replay(level,plan.prefix+(plan.plot+1));
        assert(guide);
        assert.equal(S.solve(level,guide).best,plan.best);
        assert(plan.best>=target);
        for(let n=0;n<plan.rewind;n++){
          const later=S.replay(level,state.path.slice(0,state.path.length-n));
          assert(S.solve(level,later).best<target);
        }
        if(!target&&plan.best<goal)partial++;
      }
      return;
    }
    state.moves.forEach((move,j)=>{if(!move.blocked)walk(S.replay(level,state.path+(j+1)));});
  }
  walk(S.replay(level));
}
assert.equal(dead,270);assert.equal(partial,241);
console.log('All',dead,'dead ends recovered at the nearest solvable fork. In',partial,'a perfect route needs an earlier fork.');

(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const p=await b.newPage({hasTouch:true,isMobile:true,deviceScaleFactor:2,viewport:{width:390,height:844}});
    const errors=[];
    p.on('pageerror',e=>errors.push(String(e)));
    p.setDefaultTimeout(3200);
    const session=await p.context().newCDPSession(p);
    const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('boopland.doubleSprout.v1')));
    const label=id=>p.locator('#'+id).innerText();
    const keys=async route=>{for(const k of route)await p.keyboard.press(k);};
    const choose=async (mode,j)=>{
      await p.locator('#menu').click();
      await p.locator('.tabs button').nth(mode).click();
      await p.locator(mode===2?'#contents .primary':'.level-grid button').nth(j||0).click();
    };
    async function touch(type,plot){
      const r=await p.locator('#spots').boundingBox();
      const touchPoints=plot===undefined?[]:[{x:plot?r.x+r.width*(plot-.5)/4:2,y:r.y+r.height*.4,id:3}];
      await session.send('Input.dispatchTouchEvent',{type,touchPoints});
    }
    await p.goto(url);
    await p.evaluate(()=>document.fonts.ready);
    const initial=await saved();
    const preview=p.locator('#lookahead'), forecast=p.locator('#forecast');
    await touch('touchStart',2);await preview.waitFor();
    assert.match(await forecast.getAttribute('aria-label'),/橘子.*胡萝卜/);
    assert.deepEqual(await saved(),initial);
    await touch('touchMove',3);
    assert.match(await forecast.getAttribute('aria-label'),/樱桃.*小红萝卜/);
    await touch('touchMove',0);await touch('touchEnd');
    await preview.waitFor({state:'hidden'});assert.deepEqual(await saved(),initial);
    await touch('touchStart',2);await preview.waitFor();
    await touch('touchCancel');await preview.waitFor({state:'hidden'});assert.deepEqual(await saved(),initial);
    await touch('touchStart',1);await preview.waitFor();
    await touch('touchMove',2);await touch('touchEnd');
    assert.equal((await saved()).paths['0-0'],'2');
    assert.equal(await label('points'),'2');
    await p.reload();
    assert.deepEqual((await saved()).recent,[1]);
    await p.locator('#journal').click();
    assert.equal(await p.locator('.freshMark').count(),1);
    await p.evaluate(()=>BooplandI18n.setLanguage('en',false));
    assert.equal(await p.locator('.freshMark').innerText(),'New');
    await p.locator('#dismiss').click();await p.reload();
    assert.equal(await p.locator('html').getAttribute('lang'),'en');
    await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN',false));
    assert.deepEqual((await saved()).recent,[]);
    await p.locator('#journal').click();assert.equal(await p.locator('.freshMark').count(),0);
    await p.locator('#dismiss').click();
    console.log('Held touch projection, slide, cancel, touch release and first-time stamps passed.');

    await choose(1,0);
    assert.match(await p.locator('#variety').getAttribute('aria-label'),/A 胡萝卜.*B 小红萝卜/);
    const untouched=await saved();
    await touch('touchStart',1);await preview.waitFor();
    assert.match(await forecast.getAttribute('aria-label'),/西瓜.*小红萝卜/);
    await touch('touchMove',2);assert.match(await label('lookText'),/地下.*1.*3.*4/);
    await touch('touchEnd');assert.deepEqual(await saved(),untouched);
    await keys('124');
    assert.match(await label('hint'),/3/);await p.reload();
    assert.match(await label('hint'),/3/);
    await p.locator('#undo').click();assert.match(await label('hint'),/2/);
    await p.reload();assert.match(await label('hint'),/2/);
    await p.locator('#hint').click();
    assert.equal((await saved()).paths['1-0'],'');assert.match(await label('message'),/3 号/);
    await keys('3214');
    assert.equal((await saved()).bestTwins['1-0'],'3214');
    await p.evaluate(()=>{
      const k='boopland.doubleSprout.v1',d=JSON.parse(localStorage.getItem(k));
      delete d.bestTwins;delete d.recent;delete d.guides;localStorage.setItem(k,JSON.stringify(d));
    });
    await p.reload();await keys('z');
    await p.locator('#twin').click();await keys('1214');await p.reload();
    assert.match(await p.locator('.routes').innerText(),/3·2·1·4.*1·2·1·4/);
    assert.equal((await saved()).paths['1-0'],'321');assert.equal((await saved()).records['1-0'],3);
    await p.locator('#twin').click();assert.equal(await label('order'),'4 / 4');
    await choose(0,16);await keys('322');await p.locator('#hint').click();
    assert.equal((await saved()).paths['0-16'],'32');assert.match(await label('message'),/4 号/);
    await p.locator('#hint').click();
    assert((await label('hint')).includes('退'));
    await choose(2);
    const daily=await saved(),route=S.solve(S.daily(daily.day)).route;
    await keys(route);await keys('z');await choose(0,0);await p.reload();await choose(2);
    const restored=await saved();
    assert.equal(restored.id,0);assert.equal(restored.paths['2-0'],route.slice(0,-1));assert.equal(restored.round,1);
    await keys(route.at(-1));await p.locator('#next').click();
    assert.equal((await saved()).id,1);
    console.log('No-op overflow, trapped triple, guided backtracking, twin record migration and daily resume passed.');

    await choose(1,0);await keys('r');
    const problems=[];
    for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[1280,720]]){
      await p.setViewportSize({width,height});
      for(const lang of locales){
        await p.evaluate(l=>BooplandI18n.setLanguage(l,false),lang);
        await p.keyboard.press('ArrowLeft');
        await preview.waitFor();
        const measure=()=>p.evaluate(()=>{
          const box=id=>document.querySelector(id).getBoundingClientRect();
          const top=box('.tray').bottom,bot=box('.tools').top,text=box('#lookText');
          const low=box('.field').height;
          if(text.top<top-.5||text.bottom>bot+.5||text.left<0||text.right>innerWidth||low<230)return [top,bot,text.top,text.bottom,low];
          return null;
        });
        const check=await measure();
        if(check)problems.push([width,height,lang,check]);
        await p.keyboard.press('Escape');assert(await preview.isHidden());
        await touch('touchStart',3);await preview.waitFor();
        const look=await measure();
        if(look)problems.push([width,height,lang,'hold',look]);
        await touch('touchCancel');await preview.waitFor({state:'hidden'});
        await keys('124');
        const back=await p.locator('#hint').evaluate(b=>[b.scrollWidth,b.clientWidth,b.offsetHeight,document.documentElement.scrollHeight]);
        if(back[0]>back[1]+1||back[3]>height+1)problems.push([width,height,lang,'recovery',back]);
        await keys('r');
      }
    }
    assert.deepEqual(problems,[]);
    assert.deepEqual(errors,[]);
    console.log('Keyboard and touch previews plus fork buttons passed in fourteen languages at five phone and desktop sizes.');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
