/* Optional browser suite. Set PLAYWRIGHT_CORE for a custom install.
   Test pages use a fresh Chrome profile and the loopback server below. */
'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const path=require('node:path'), fs=require('node:fs'), repo=path.resolve(__dirname,'..');
const assert=require('node:assert/strict'),http=require('node:http');
const direct=file=>require('node:url').pathToFileURL(path.join(repo,file)).href;
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
const screens=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
const waitPaint=page=>page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
function serve(){
 const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'};
 const server=http.createServer((req,res)=>{
   const file=path.resolve(repo,'.'+decodeURIComponent(new URL(req.url,'http://localhost/').pathname));
   if(!file.startsWith(repo+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);res.end();return}
   res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
   fs.createReadStream(file).on('error',()=>res.end()).pipe(res);
 });
 return new Promise(resolve=>server.listen(0,'127.0.0.1',()=>resolve({server,origin:'http://127.0.0.1:'+server.address().port})));
}

async function book(name,r,b,origin,errors){
 const file='games/'+name+'/index.html',url=origin+'/'+file,key='boopland:'+name+':v1';
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true});p.setDefaultTimeout(2800);
 p.on('pageerror',err=>errors.push(err.stack));
 p.on('requestfailed',req=>{if(!req.failure().errorText.includes('ABORTED'))errors.push(req.url()+' '+req.failure().errorText)});
 const read=()=>p.evaluate(key=>{const data=JSON.parse((window.BooplandFeed?.storage??localStorage).getItem(key));const pg=data.today?data.day:data.pages[data.i];return {i:data.i,...pg.history.at(-1),today:data.today,stars:pg.stars,done:pg.done,best:data.best}},key);
 const click=sel=>p.locator('#'+sel).click(),pick=async i=>{await click('sheets');await p.locator('[data-level="'+i+'"]').click()};
 const wait=async()=>p.waitForFunction(()=>!document.querySelector('#start').disabled);
 const xy=async(x,y)=>{const box=await p.locator('#board').boundingBox();return [box.x+x*box.width/(r?600:770),box.y+y*box.height/(r?600:700)]};
 async function touch(x,y,X,Y){
   const f=await xy(x,y);
   if(X===undefined){await p.touchscreen.tap(...f);return}
   const t=await xy(X,Y);
   const cdp=await p.context().newCDPSession(p);
   for(let j=0;j<6;j++)await cdp.send('Input.dispatchTouchEvent',{type:j===0?'touchStart':j===5?'touchEnd':'touchMove',touchPoints:j===5?[]:[{x:f[0]+(t[0]-f[0])*j/4,y:f[1]+(t[1]-f[1])*j/4}]});
   await cdp.detach();
 }
 await p.goto(url+'?lang=zh-CN');await waitPaint(p);
 await click('help');await click('close');await click('sound');await click('sound');
 await click('start');await wait();assert.ok(!(await read()).done);
 if(r)await touch(300,300,143,300);else await touch(385,362,607,343);
 assert.equal((await read()).n,1);
 await click('undo');assert.equal((await read()).n,0);await click('redo');
 await p.reload();await waitPaint(p);assert.equal((await read()).n,1);
 await click('start');await wait();assert.equal((await read()).stars,3);
 await click('watch');await wait();await click('daily');assert.ok((await read()).today);await click('hint');await click('daily');assert.equal((await read()).stars,3);
 await click('start');assert.equal((await read()).i,1);await click('restart');
 await click('hint');
 if(r)await touch(457,300);else {await touch(163,405);await touch(385,452)}
 await click('start');await wait();assert.equal((await read()).stars,1);
 await pick(0);await click('restart');await p.locator('#board').focus();
 if(r){await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowLeft')}
 else for(let k of ['ArrowRight','ArrowRight','Space','ArrowRight','Space'])await p.keyboard.press(k);
 await p.keyboard.press('Enter');await wait();assert.equal((await read()).done,true);
 await pick(12);
 if(!r){
   // A perfectly good first day that cannot reach the second one.
   await touch(607,406);await touch(385,440);await click('start');await wait();assert.equal((await read()).state.day,1);
   await touch(164,389);await touch(607,410);assert.deepEqual((await read()).state.h,[1,1,2]);
   await click('start');assert.deepEqual((await read()).state.h,[2,1,1]);
   await click('hint');assert.equal(await p.locator('#start').innerText(),'回昨天重新安排');
   await click('start');assert.equal((await read()).state.day,0);await click('restart');
   await p.locator('[data-day="1"]').click();await click('start');await p.locator('[data-time="1"]').click();
   await touch(164,389);await touch(385,439);await click('start');await wait();
   assert.equal((await read()).state.day,1);
   await touch(385,405);await touch(608,386);await click('start');await wait();assert.equal((await read()).stars,3);
   await click('undo');await click('undo');assert.equal((await read()).state.day,0);
 }else{
   await touch(141,222);await touch(380,379);
   await click('start');await wait();assert.equal((await read()).stars,3);
 }
 const before=await read();
 await p.goto(url+'?lang=zh-CN&random=1');await waitPaint(p);assert.ok((await read()).i<24);
 await pick(42);await click('hint');await p.goto(url+'?lang=zh-CN');await waitPaint(p);
 assert.deepEqual(await read(),before);
 const layoutIssues=[];
 for(const lang of languages){
   await p.goto(url+'?lang='+lang);await pick(46);await click('restart');
   for(const [width,height] of screens){
     await p.setViewportSize({width,height});await waitPaint(p);
     const view=await p.evaluate(()=>{
       const $=id=>document.getElementById(id),box=$('board').getBoundingClientRect(),root=document.documentElement;
       const bad=['tools','strip','ribbon','moves','row','binding','chapter','message'].filter(id=>$(id).scrollWidth-$(id).clientWidth>2);
       const bottom=$('tools').getBoundingClientRect().bottom;
       const invalid=Array.from(document.querySelectorAll('button:not([hidden]),h1')).filter(el=>el.offsetWidth>0&&el.scrollWidth>el.clientWidth+3).map(el=>el.id||el.textContent);
       if(root.scrollWidth>innerWidth+1||root.scrollHeight>innerHeight+1||bottom>innerHeight+1||bad.length||invalid.length||box.width<190||box.height<175)return [root.scrollWidth,root.scrollHeight,Math.round(box.width),Math.round(box.height),bad,invalid];
     });
     if(view)layoutIssues.push([lang,width,...view]);
   }
 }
 assert.deepEqual(layoutIssues,[],name+' fit');
 await p.goto(direct(file)+'?lang=zh-CN');await waitPaint(p);await p.setViewportSize({width:1280,height:720});
 const check=await p.evaluate(async(r)=>{
  const $=id=>document.getElementById(id);
  const press=(id)=>$(id).click(),settle=async()=>{while($('start').disabled)await new Promise(f=>requestAnimationFrame(f))};
  const levels=r?riverLevels:streetLevels;
  let stars=0,count=0;
  const save=()=>JSON.parse(localStorage.getItem('boopland:'+document.documentElement.dataset.i18nScope+':v1'));
  function tap(x,y){
    const svg=$('board').firstElementChild;
    const p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());
    const target=document.elementFromPoint(p.x,p.y);
    for(const type of ['pointerdown','pointerup'])(type==='pointerup'?$('board'):target).dispatchEvent(new PointerEvent(type,{clientX:p.x,clientY:p.y,bubbles:true,pointerId:1}));
  }
  for(let i=0;i<48;i++){
    press('sheets');document.querySelector('[data-level="'+i+'"]').click();press('restart');
    let l=levels[i],pg=()=>save().pages[i],goal;
    if(r){
      for(let k=0;k<l.answer.length;k++){
        if(l.start[k]===l.answer[k])continue;
        if(k===l.answer.length-1){press('turn');continue}
        tap(...RibbonArt.pos([l.answer[k],RiverRules.rows[l.start.length-1][k]]))
      }
      press('start');await settle();
    }else{
      const plan=StreetRules.futures(l);
      for(let j=0;j<l.days.length;j++){
        const state=()=>pg().history.at(-1).state.h;
        const current=state();
        const dest=plan[j].sort((x,y)=>StreetRules.steps(x,current)-StreetRules.steps(y,current))[0];
        let guard=0;
        while(StreetRules.steps(state(),dest)>0){
          const h=state(),source=h.findIndex((v,id)=>dest[id]<v),end=h.findIndex((v,id)=>dest[id]>v);
          for(let z of [source,end])tap(52+(z*2+1)*333/h.length,444);
          if(++guard>5)throw Error([i,j,h,dest,document.querySelector('#message').textContent])
        }
        press('start');await settle();
      }
    }
    if(pg().stars!==3||!pg().done)throw Error([i,JSON.stringify(pg()),$('message').textContent]);
    count++;stars+=pg().stars;
  }
  return {count,stars};
 },r);
 console.log(name,'all campaign solutions via rendered board',check);
 await p.close();
}
(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'}),{server,origin}=await serve(),errors=[];
 try{const results=await Promise.allSettled(['river-ribbon','sunlit-neighbors'].map((s,i)=>book(s,i===0,b,origin,errors)));for(const result of results) if(result.status==='rejected')throw result.reason;assert.deepEqual(errors,[])}
 finally{await b.close();server.close()}
})()
