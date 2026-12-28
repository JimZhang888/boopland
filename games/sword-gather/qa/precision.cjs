// Small-screen correction, timing and compatibility cases.
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const root=pathToFileURL(resolve(__dirname,'../index.html')).href+'?lang=zh-CN';
const key='boopland:sword-gather:v1';
async function drag(p,path) {
  const box=await p.locator('#board').boundingBox();
  const client=await p.context().newCDPSession(p);
  for(const [i,[x,y]] of path.entries()) {
    const pt={x:box.x+x*box.width/480,y:box.y+y*box.height/432};
    await client.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[pt]});
  }
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await client.detach();
}
async function run() {
  const b=await chromium.launch({channel:'chrome',headless:true});
  const p=await b.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(6000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const button=name=>p.locator('#'+name);
  const click=name=>button(name).click();
  const text=name=>button(name).innerText();
  const wait=label=>p.waitForFunction(label=>document.getElementById('action').innerText===label,label);
  const record=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)).records[0],key);
  try {
    await p.addInitScript(key=>{
      const scenario=sessionStorage.getItem('edge');
      if(scenario==='tie')localStorage.setItem(key,JSON.stringify({records:{0:{d:525}}}));
      if(scenario==='long')localStorage.removeItem(key);
      sessionStorage.removeItem('edge');
    },key);
    await p.goto(root);
    const route=await p.evaluate(()=>GatherLevels[0].route);
    await drag(p,[...route,[435,184]]);
    await wait('再来');
    await button('seek').waitFor();
    assert.match(await text('message'),/绿段/);
    const box=await button('seek').boundingBox();
    await p.touchscreen.tap(box.x+10+(box.width-20)*.9,box.y+box.height/2);
    assert.equal(await text('action'),'收剑');
    assert.equal(await text('hits'),'2 / 2');
    const start=Number(await button('seek').inputValue());
    await button('seek').focus();await p.keyboard.press('ArrowLeft');
    assert.equal(Number(await button('seek').inputValue()),start-1);
    await click('action');await wait('下一关');
    const first=await record();
    assert.equal(first.d,start-1);
    await click('mode');await click('guide');
    await click('mode');assert.equal(await text('mode'),'0.5×');
    await click('mode');assert.equal(await text('mode'),'2×');
    await click('mode');assert.equal(await text('mode'),'1×');
    await button('seek').focus();await p.keyboard.press('Home');
    assert.equal(await button('seek').inputValue(),'0');
    await p.keyboard.press('End');
    await click('guide');
    await p.waitForFunction(()=>document.getElementById('mode').innerText==='回放');
    assert.deepEqual(await record(),first);
    await click('action');
    await p.evaluate(()=>sessionStorage.setItem('edge','tie'));
    await p.reload();await drag(p,route);await wait('下一关');
    assert.ok((await record()).path?.length>1,'score-only v1 entry was not repaired on a tie');
    await p.evaluate(()=>sessionStorage.setItem('edge','long'));
    await p.reload();
    // A real held pointer plus high-rate samples, fed in one batch to keep
    // this regression test independent of Chromium animation scheduling.
    const bb=await button('board').boundingBox();
    await p.mouse.move(bb.x+57*bb.width/480,bb.y+310*bb.height/432);
    await p.mouse.down();
    await p.evaluate(()=>{
      const node=document.getElementById('board'),b=node.getBoundingClientRect();
      const send=(x,y,name='pointermove')=>node.dispatchEvent(new PointerEvent(name,{
        pointerId:1,pointerType:'mouse',clientX:b.x+x*b.width/480,clientY:b.y+y*b.height/432
      }));
      for(let i=0;i<22;i++) {
        for(let j=1;j<=60;j++)send(57,310-j*146/60);
        for(let j=1;j<=60;j++)send(57,164+j*146/60);
      }
      for(const [x,y] of GatherLevels[0].route.slice(1))send(x,y);
      send(411,152,'pointerup');
    });
    await p.mouse.up();
    await wait('下一关');
    const long=await record();
    assert.equal(long.clock,1);
    assert.ok(long.path.length<=640);
    await p.reload();
    await click('pick');
    await p.locator('#list button').first().click();
    await p.waitForFunction(()=>document.getElementById('mode').innerText==='回放',null,{timeout:9500});
    assert.match(await text('message'),/换你/);
    assert.deepEqual(await record(),long);
    console.log('Phone rewind, step-exact edit, three replay speeds, v1 score repair and compact replay verified.',long.d,long.path.length);
    assert.deepEqual(errors,[]);
  } finally {await b.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
