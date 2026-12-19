const {chromium}=require(process.env.PW_PATH||'playwright');
const {pathToFileURL}=require('url'),assert=require('node:assert/strict');
const url=process.env.RELAY_URL||pathToFileURL(__dirname+'/index.html').href+'?lang=zh-CN';
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage({hasTouch:true,viewport:{width:390,height:844}});
 p.setDefaultTimeout(4200);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 if(process.argv.includes('--campaign')){
  // Fast-forward only the game's rendering loop, preserving fixed-step scoring.
  await p.addInitScript(()=>{
   let frame,t=0;
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>fn.name==='loop'?(frame=fn,0):raf(fn);
   window.advanceTime=()=>frame(t+=80);
  });
  await p.goto(url);
  await p.waitForSelector('[data-action=hint]');
  const wins=await p.evaluate(()=>{
    const board=document.getElementById('board');
    const act=k=>document.querySelector('#buttons [data-action="'+k+'"]').click();
    const cleared=[];
    for(let i=0;i<36;i++){
     act('hint');
     if(!document.querySelector('#instruction').textContent.includes('圈内'))break;
     act('hint');
     board.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
     for(let n=0;n<350&&document.querySelector('#buttons [data-action=slow]');n++)advanceTime();
     if(document.querySelector('#record').textContent!=='★☆☆')break;
     cleared.push(document.querySelector('#level').textContent);
     if(i!==35)act('next');
    }
    return cleared;
  });
  console.log('cleared',wins.length);
  assert.equal(wins.length,36);await p.reload();await p.waitForSelector('#levels');
  assert.equal(await p.textContent('#level'),'36/36');
  await p.locator('#levels').tap();
  assert((await p.textContent('#content strong')).includes('36 / 108'));
  assert.deepEqual(errors,[]);return;
 }
 await p.goto(url);await p.waitForTimeout(250);
 const shot=async name=>{if(process.argv.includes('--shots'))await p.screenshot({path:__dirname+'/'+name+'.png'})};
 await shot('first');
 const tap=async e=>p.locator(e).first().tap();
 const pos=async(x,y)=>{let box=await p.locator('#board').boundingBox();return [box.x+x*box.width/360,box.y+y*box.height/420]};
 const point=async(x,y)=>p.touchscreen.tap(...await pos(x,y));
 await point(180,210);await p.waitForTimeout(700);await shot('sky');await p.waitForTimeout(2600);await shot('done');
 console.log('after ignition',await p.locator('body').innerText(),errors);
 if(process.argv.includes('--preview'))return;
 await tap('#buttons [data-action="again"]');await tap('#buttons [data-action="studio"]');
 await point(100,130);await tap('#tools [data-action="delay"]');await point(149,130);await tap('#tools [data-action="fan"]');
 await p.mouse.move(...await pos(192,122));await p.mouse.down();await p.mouse.move(...await pos(246,161));await p.mouse.up();
 await tap('#tools [data-action="seek"]');await point(240,155);
 await point(258,208);await tap('#tools [data-action="undo"]');
 assert.equal(await p.textContent('#record'),'4/32');
 await shot('edit');await tap('#buttons [data-action="launch"]');await point(80,131);
 await p.waitForTimeout(180);await tap('#pause');await tap('[data-action="resume"]');
 await p.waitForSelector('#buttons [data-action=save]',{timeout:7500});
 console.log('show',await p.textContent('#instruction'));
 await tap('#buttons [data-action="save"]');await tap('#content [data-action=save]');await p.reload();await p.waitForTimeout(200);
 await tap('#buttons [data-action=studio]');await tap('#buttons [data-action=clear]');await tap('#buttons [data-action=book]');await tap('#content [data-action=replay]');
 await p.waitForSelector('#buttons [data-action=save]',{timeout:7500});
 console.log('replay',await p.textContent('#instruction'));
 assert((await p.textContent('#instruction')).includes('4'));
 await tap('#levels');await point(20,24);await p.waitForTimeout(1900);
 assert((await p.textContent('#instruction')).includes('还差'));
 await tap('#buttons [data-action=hint]');
 assert((await p.textContent('#instruction')).includes('圈内'));
 await tap('#buttons [data-action=hint]');await p.locator('#board').focus();await p.keyboard.press('Enter');
 await p.waitForSelector('[data-action=next]');assert.equal(await p.textContent('#record'),'★☆☆');
 await tap('#buttons [data-action=next]');await tap('#levels');await tap('#content [data-action=day]');
 assert.equal(await p.textContent('#level'),'今日');
 await tap('#help');await shot('guide');await tap('#close');
 await tap('#buttons [data-action=studio]');
 for(let context of ['studio','play']){
  for(let [width,height] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]){
   await p.setViewportSize({width,height});
   const report=await p.evaluate(async()=>{
    const bad=[];
    for(let {code} of BooplandI18n.languages){
      BooplandI18n.setLanguage(code,false);
      await new Promise(requestAnimationFrame);
      if(document.documentElement.scrollHeight>innerHeight+1||document.documentElement.scrollWidth>innerWidth+1)bad.push([code,'page']);
      for(const node of document.querySelectorAll('#page button,#page a,#board,#instruction,#level,#record')){
        const r=node.getBoundingClientRect();
        if(r.width>1&&(r.left<-.6||r.right>innerWidth+.6||r.bottom>innerHeight+.6||r.top<-.6||node.scrollWidth>node.clientWidth+2))bad.push([code,node.id||node.dataset.action,r.width,node.scrollWidth]);
      }
      if(!document.querySelector('a').href.includes('lang='+code))bad.push([code,'lang']);
    }
    BooplandI18n.setLanguage('zh-CN',false);
    return bad;
   });
   if(report.length)errors.push([context,width,report]);
   if([320,568,1280].includes(width))await shot(context+width);
  }
  if(context==='studio')await tap('#levels');
 }
 console.log('checks completed',errors);
 assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
