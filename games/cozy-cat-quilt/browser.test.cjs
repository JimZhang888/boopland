// Optional browser regression. With Chrome and playwright-core on NODE_PATH:
// node --test browser.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const Q = require('./quilt.js'), W = require('./watch.js');
let chromium;
try { ({chromium}=require('playwright-core')); } catch (error) {
  if(error.code!=='MODULE_NOT_FOUND')throw error;
}
const key='boopland:cozy-cat-quilt:v1';
const url=pathToFileURL(require.resolve('./index.html')).href+'?lang=zh-CN';

test('Drag through dawn, pause and restore, protect favorites and replay in Relax mode',
  {skip:!chromium&&'Requires playwright-core and Chrome'},async t=>{
    const browser=await chromium.launch({channel:'chrome'});
    t.after(()=>browser.close());
    const p=await browser.newPage({viewport:{width:1280,height:720}});
    p.setDefaultTimeout(4000);
    const errors=[];
    p.on('pageerror',e=>errors.push(String(e)));
    const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const click=selector=>p.locator(selector).click();
    // Drive the browser's animation clock, without a game test mode.
    await p.clock.install({time:100000});
    await p.clock.pauseAt(103000);
    async function advance(ms){
      while(ms>0){
        const step=Math.min(ms,150);
        await p.clock.fastForward(step);ms-=step;
      }
    }
    async function drag(x,y,u,v){
      const r=await p.locator('#bed').boundingBox();
      const move=(a,b)=>p.mouse.move(r.x+a*r.width/640,r.y+b*r.height/740);
      await move(x,y);await p.mouse.down();await move(u,v);await p.mouse.up();
      await advance(60);
    }
    async function repair(){
      const {current}=await read(),l=Q.level(current.id);
      for(const e of W.plan(l).events)if(e.stop<=current.watch.time)l.cats=e.to;
      const s=Array.from({length:Q.count},(_,i)=>({x:current.grid[i*2],y:current.grid[i*2+1]}));
      const rim=Q.outline(s),stats=l.cats.map(c=>Q.coverage(c,rim));
      const pins=Q.grips(l,s,stats),h=Q.suggest(l,s,stats,pins,36);
      assert.ok(h);
      await drag(s[h.k].x,s[h.k].y,h.to.x,h.to.y);
      assert.match(await p.innerText('#count'),/2 \/ 2/);
    }
    await p.goto(url);
    await drag(551,510,526,305);
    assert.ok(await p.isVisible('#pause'));
    await advance(2160);
    assert.match(await p.innerText('#hint'),/翻身/);
    await advance(1750);
    await click('#pause');
    const mid=(await read()).current;
    assert.ok(mid.from);
    await advance(8000);
    assert.deepEqual((await read()).current,mid);
    await p.reload();
    assert.ok(await p.isVisible('#modal'));
    assert.deepEqual((await read()).current,mid);
    await click('#close');await advance(2200);
    assert.match(await p.innerText('#count'),/1 \/ 2/);
    await repair();
    await advance(9400);await repair();
    await advance(9500);await repair();
    await advance(9000);
    const win=(await read()).photos[0];
    assert.deepEqual(win.score,{stars:3,warmth:100,wakes:0});
    assert.ok(win.pulls>1);
    await click('#album');await click('#photos button');await click('.heart');
    assert.equal((await read()).photos[0].starred,true);
    await click('#actions button:last-child');
    await p.emulateMedia({reducedMotion:'reduce'});
    await drag(551,510,526,305);await advance(6100);
    assert.match(await p.innerText('#hint'),/补盖/);
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
    assert.ok(await p.isVisible('#modal'));
    const paused=(await read()).current;
    await advance(10000);
    assert.deepEqual((await read()).current,paused);
    await click('#close');await advance(28000);
    assert.equal(await p.innerText('#stars'),'★☆☆');
    const ignored=await read();
    assert.equal(ignored.current.watch.wakes,1);
    assert.deepEqual(ignored.photos[0].grid,win.grid);
    assert.deepEqual(ignored.photos[0].score,win.score);
    assert.equal(ignored.photos[0].best,1);
    await click('#next');
    assert.match(await p.innerText('#night'),/2/);
    // v1 save from before the watch was introduced, including an unfinished
    // night and a protected photo without a pose or star rating.
    const {score,pose,...old}=ignored.photos[0];
    const fixture={v:1,current:{id:0,pulls:2,grid:Q.level(0).rest.flatMap(p=>[p.x,p.y]),won:false},
      frontier:7,photos:[old]};
    await p.evaluate(([k,data])=>localStorage.setItem(k,JSON.stringify(data)),[key,fixture]);
    await p.reload();
    assert.equal((await read()).current.pulls,2);
    await click('#easy');await drag(551,510,526,305);
    assert.ok(await p.isVisible('#next'));
    assert.ok(!await p.isVisible('#watch'));
    const relaxed=await read();
    assert.equal(relaxed.frontier,7);
    assert.deepEqual(relaxed.photos,[old]);
    await p.reload();assert.ok(await p.isVisible('#next'));
    await click('#album');await click('#photos button');
    assert.ok(await p.isVisible('#picture'));
    assert.equal(await p.getAttribute('.heart','aria-pressed'),'true');
    assert.deepEqual(errors,[]);
  });
