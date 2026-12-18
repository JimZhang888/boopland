// Run with Playwright installed or PW_PATH pointing to playwright-core.
const {chromium}=require(process.env.PW_PATH||'playwright');
const assert=require('node:assert/strict'),T=require('./tracks.js');
const url=require('node:url').pathToFileURL(require('node:path').join(__dirname,'index.html')).href;
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'});
 try {
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(5500);
 await p.goto(url+'?lang=zh-CN');
 const at=i=>'#roster button:nth-child('+(i+1)+')';
 const stars=()=>p.innerText('.ribbon');
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('boopland.snow-tracks.v1')));
 await p.tap('#board .cross:nth-of-type(2)');
 await p.tap('#evidence');
 assert.equal(await p.locator('#details button svg').count(),2);
 await p.tap('#done');
 for(const a of [0,1,2])await p.tap(at(a));
 await p.tap('#check');
 assert(await p.isVisible('#note.bad'));
 await p.tap('#evidence');assert(await p.locator('#details .contradiction').count());await p.tap('#done');
 await p.tap('#undo');await p.reload();
 assert.deepEqual((await read()).order,[0,1]);
 const a1=p.locator('#slots .full').first(),a2=p.locator('#slots .full').last();
 await a1.dragTo(a2);await p.waitForTimeout(120);assert.deepEqual((await read()).order,[1,0]);
 const touch=await p.context().newCDPSession(p);
 const startBox=await a1.boundingBox(),endBox=await a2.boundingBox();
 for(let i=0;i<=10;i++)await touch.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',
   touchPoints:[{id:1,x:startBox.x+startBox.width/2+(endBox.x-startBox.x)*i/10,y:startBox.y+startBox.height/2}]});
 await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await touch.detach();
 await p.waitForTimeout(120);
 assert.deepEqual((await read()).order,[0,1]);
 await p.tap('#undo');assert.deepEqual((await read()).order,[1,0]);
 await a1.tap();assert.deepEqual((await read()).order,[0]);
 await p.tap('#reset');await p.tap('#hint');
 const first=T.solve(T.make(0))[0];
 for(const a of first)await p.tap(at(a));
 await p.tap('#check');assert.equal(await stars(),'★★☆');
 await p.tap('#details button:first-of-type');
 await p.waitForSelector('.actor');
 await p.waitForSelector('dialog[open]',{timeout:9500});
 await p.click('#details button:last-of-type');
 const start=Date.now();let inputs=0;
 for(let i=0;i<72;i++){
   const m=T.make(i),a=T.solve(m)[0];
   if(i===0)await p.setViewportSize({width:1280,height:720});
   if(i===18)await p.setViewportSize({width:568,height:320});
   if(i===38)await p.setViewportSize({width:320,height:568});
   if(i===60)await p.setViewportSize({width:390,height:844});
   if([0,17,18,38,60,71].includes(i)){
     for(const v of a){
       if(i===0||i===17)await p.click(at(v));
       else if(i===18)await p.keyboard.press(''+(v+1));
       else await p.tap(at(v));
     }
     await p.tap('#check');
   }else await p.evaluate(list=>{
     for(const s of list)document.querySelector(s).click();
     document.getElementById('check').click();
   },a.map(at));
   inputs+=a.length;
   assert.equal(await stars(),'★★★');
   assert.equal((await read()).caseNo,i);
   await p.locator('#done').evaluate(n=>n.click());
 }
 assert.match(await p.innerText('#details'),/216 \/ 216/);
 const elapsed=Date.now()-start;
 await p.tap('#details > button');
 const d=await read();assert(d.day>0);
 for(const v of T.solve(T.make(d.caseNo,d.day))[0])await p.tap(at(v));
 await p.tap('#check');assert.equal((await read()).dailyBest,3);
 await p.reload();assert.equal((await read()).completed,true);
 await p.tap('#levels');await p.locator('.grid button').last().tap();
 let issues=[];
 for(const [width,height] of [[320,568],[568,320],[360,640],[844,390]]){
   await p.setViewportSize({width,height});
   issues.push(...await p.evaluate(async()=>{
     const issues=[];
     for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
       BooplandI18n.setLanguage(lang,false);
       await document.fonts.ready;
       const count=SnowTracks.make(71).clues.length;
       for(let i=0;i<count;i++){
         for(const id of ['paper','board','bar','evidence','hint','slots','note']){
           let n=document.getElementById(id);
           const r=n.getBoundingClientRect();
           if(r.x<-.1||r.y<-.1||r.right>innerWidth+.1||r.bottom>innerHeight+.1||n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1)
             issues.push([innerWidth,lang,i,id,r.y,r.bottom,n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight]);
         }
         document.getElementById('following').click();
       }
     }
     return issues;
   }));
 }
 console.log(b.version(),inputs,'placements, 72 cases including transitions in',elapsed,'ms, issues',issues.length,issues.slice(0,4),errors);
 assert.equal(issues.length,0);assert.deepEqual(errors,[]);
 } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
