/* Optional regression suite for the two paper puzzles. Run with Chrome and playwright-core. */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const path=require('node:path'), repo=path.resolve(__dirname,'..');
const assert=require('node:assert/strict');
const direct=file=>require('node:url').pathToFileURL(path.join(repo,file)).href;
const waitPaint=page=>page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});

async function curves(b,errors){
    const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true});
    p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(2800);
    await p.goto(direct('games/river-ribbon/index.html')+'?lang=zh-CN');
    const field=p.locator('#board');
    const xy=async(x,y)=>{const g=await field.boundingBox();return [g.x+g.width*x/600,g.y+g.height*y/600]};
    await p.mouse.move(...await xy(300,300));await p.mouse.down();
    await p.mouse.move(...await xy(143,300),{steps:5});await p.mouse.move(...await xy(143,656));await p.mouse.up();
    assert.equal(await p.locator('#undo').isDisabled(),true);
    await field.focus();for(let k of ['ArrowLeft','ArrowLeft'])await p.keyboard.press(k);
    assert.match(await p.locator('#moves').innerText(),/1 步/);
    await p.keyboard.press('Enter');await p.waitForFunction(()=>!document.querySelector('#start').disabled);
    await p.click('#restart');await p.reload();await p.click('#undo');
    assert.ok(await p.locator('#watch').isVisible());
    // Check both directions. Reversing first mirrors the drag axis.
    const res=await p.evaluate(async()=>{
      const key='boopland:river-ribbon:v1',$=id=>document.getElementById(id);
      const read=()=>{const d=JSON.parse(localStorage[key]);return d.pages[d.i]};
      const tap=(type,x,y,target)=>{
        const pt=new DOMPoint(x,y).matrixTransform($('map').getScreenCTM()),el=type==='pointerdown'?(target||document.elementFromPoint(pt.x,pt.y)):$('board');
        el.dispatchEvent(new PointerEvent(type,{clientX:pt.x,clientY:pt.y,bubbles:true,pointerId:1}));
      };
      const press=key=>$('board').dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
      const open=i=>{$('sheets').click();document.querySelector('[data-level="'+i+'"]').click();$('restart').click()};
      let correct=0;
      for(const mode of ['pins','keys','rail']){
        for(let i=0;i<48;i++){
          open(i);let l=riverLevels[i];const rows=RiverRules.rows[l.start.length-1];
          if(l.answer.at(-1)&&mode==='pins')press('r');
          for(let k=0;k<rows.length;k++){
            const dx=l.answer[k]-l.start[k],z=RibbonArt.pos;
            if(mode==='keys'&&k>0)press('ArrowDown');
            if(!dx)continue;
            if(mode==='pins'){
              const flipped=l.answer.at(-1);
              const [x,y]=z(flipped?[6-rows[k],l.start[k]]:[rows[k],6-l.start[k]]);
              const endY=y+dx*(flipped?1:-1)*78.666;
              tap('pointerdown',x,y);tap('pointermove',x,endY);tap('pointerup',x,endY);
            }else if(mode==='keys'){
              for(let j=0;j<Math.abs(dx);j++)press(dx>0?'ArrowRight':'ArrowLeft');
            }else{
              let [x,y]=z([l.answer[k],rows[k]]);
              tap('pointerdown',x,y);tap('pointerup',x,y);
            }
            const state=read().history.at(-1);
            if(state.state[k]!==l.answer[k])throw Error([mode,i+1,k,JSON.stringify(state),l.answer]);
          }
          if(l.answer.at(-1)&&mode!=='pins')press('r');
          const {state,n}=read().history.at(-1);
          if(n!==l.par||!RiverRules.check(l,state).ok)throw Error([mode,i+1,n,l.par,JSON.stringify(state)]);
          correct++;
          if(i%5===0)await new Promise(requestAnimationFrame)
        }
      }
      return correct
    });
    console.log('River × keys, bridge, water',res);assert.equal(res,144);await p.close();

}
async function town(b,errors){
    const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true});
    p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3800);
    await p.goto(direct('games/sunlit-neighbors/index.html')+'?lang=zh-CN');await waitPaint(p);
    const tap=async(id)=>p.locator('#'+id).tap();
    const open=async i=>{await tap('sheets');await p.locator('[data-level="'+i+'"]').tap();await tap('restart')};
    const turn=async()=>{await tap('start');await p.waitForFunction(()=>!document.querySelector('#start').disabled)};
    const day=async i=>p.locator('button[data-day="'+i+'"]').tap();
    const xy=async(x,y)=>{const g=await p.locator('#board').boundingBox();return [g.x+g.width*x/770,g.y+g.height*y/700]};
    const press=async(x,y)=>p.touchscreen.tap(...await xy(x,y));
    const heights=()=>p.locator('#board').getAttribute('data-heights');
    const state=()=>p.evaluate(()=>{
      const d=JSON.parse(localStorage['boopland:sunlit-neighbors:v1']);
      return d.pages[d.i].history.at(-1)
    });
    await p.locator('[data-tap="1"]').tap();
    assert.equal(await p.locator('[data-shades="1"]').count(),1);
    assert.match(await p.locator('#message').innerText(),/花苗/);
    await open(12);
    await p.mouse.move(...await xy(163,362));await p.mouse.down();await p.mouse.move(...await xy(385,380),{steps:12});
    assert.equal(await heights(),'1,1,2');assert.equal((await state()).n,0);
    await p.mouse.move(...await xy(410,586));await p.mouse.up();
    assert.equal(await heights(),'2,0,2');assert.equal((await state()).n,0);
    await press(163,362);await press(385,427);assert.equal(await heights(),'1,1,2');
    await tap('restart');assert.equal(await heights(),'2,0,2');await p.reload();await tap('undo');
    assert.equal(await heights(),'1,1,2');await turn();
    await press(385,417);await press(607,408);
    assert.equal(await heights(),'1,0,3');await day(0);assert.equal(await heights(),'1,1,2');await turn();
    assert.equal(await heights(),'1,0,3');await turn();
    await day(0);assert.equal(await heights(),'1,1,2');
    await day(1);assert.equal(await heights(),'1,0,3');await tap('undo');await tap('redo');
    assert.ok(await p.locator('#watch').isVisible());await tap('watch');await p.waitForFunction(()=>!document.querySelector('#start').disabled);
    assert.equal(await heights(),'1,0,3');
    await open(39);
    const hints=await p.evaluate(async()=>{
      const get=id=>document.getElementById(id),key='boopland:sunlit-neighbors:v1';
      const read=()=>{const d=JSON.parse(localStorage[key]);return d.pages[d.i]};
      const start=async()=>{get('start').click();while(get('start').disabled)await new Promise(requestAnimationFrame)};
      function tap(j,n){
        const cx=52+(2*j+1)*333/n;
        const point=new DOMPoint(cx,434).matrixTransform(get('board').firstElementChild.getScreenCTM());
        const opts={bubbles:true,clientX:point.x,clientY:point.y,pointerId:1};
        document.elementFromPoint(point.x,point.y).dispatchEvent(new PointerEvent('pointerdown',opts));
        get('board').dispatchEvent(new PointerEvent('pointerup',opts));
      }
      let completed=0,days=0,backs=0,restored=0;
      for(let i=0;i<48;i++){
        get('sheets').click();document.querySelector('[data-level="'+i+'"]').click();get('restart').click();
        let l=streetLevels[i],n=l.start.length,step=0;
        const paths=StreetRules.futures(l),waitForGoals=[];
        // Deliberately pick a wrong first day, when possible.
        const wrong=StreetRules.splits(n,l.max,StreetRules.total(l.start)).find(h=>StreetRules.possible(h,l.days[0])&&!paths[0].some(v=>StreetRules.steps(h,v)===0));
        const move=(from,to)=>{tap(from,n);tap(to,n)};
        if(wrong){
          for(let k=0;k<10;k++){
            const h=read().history.at(-1).state.h;
            if(!StreetRules.steps(h,wrong))break;
            move(h.findIndex((x,j)=>x>wrong[j]),h.findIndex((x,j)=>x<wrong[j]));
          }
          await start();get('hint').click();
          if(get('start').innerText!=='回昨天重新安排')throw Error([i,'expected yesterday',get('start').innerText]);
          await start();backs++;
        }
        for(let d=0;d<l.days.length;d++){
          let h=read().history.at(-1).state.h;
          const goal=paths[d].filter(v=>!d||StreetRules.steps(h,v)===1).sort((x,y)=>StreetRules.steps(h,x)-StreetRules.steps(h,y))[0];
          if(!goal)throw Error([i,d,h]);
          while(StreetRules.steps(h,goal)){
            if(++step>8)throw Error([i,d,h,goal]);
            const a=h.findIndex((x,j)=>x>goal[j]),b=h.findIndex((x,j)=>x<goal[j]);
            move(a,b);h=read().history.at(-1).state.h;
          }
          waitForGoals.push(h);
          await start();days++;
        }
        if(!read().done)throw Error('not complete '+i);
        if(l.days.length>1)for(let j=0;j<l.days.length;j++){
          document.querySelector('button[data-day="'+j+'"]').click();
          if(get('board').dataset.heights!==String(waitForGoals[j]))throw Error('history '+i+' day '+j);
          restored++;
        }
        completed++;
      }
      return {completed,days,backs,restored}
    });
    assert.deepEqual(hints,{completed:48,days:96,backs:36,restored:84});
    console.log('street history',hints);await p.close();

}
(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'}),errors=[];
 try{await curves(b,errors);await town(b,errors);assert.deepEqual(errors,[])}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});