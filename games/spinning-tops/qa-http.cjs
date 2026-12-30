// Ephemeral loopback server, serving only this game and its shared scripts.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright-core');
const {createServer}=require('node:http'),path=require('node:path'),fs=require('node:fs');
const assert=require('node:assert/strict');
const host='127.0.0.1';
const server=createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost/').pathname;
 const file=path.basename(pathname);
 const shared=['/assets/game-progress.js','/analytics.js','/i18n.js','/game-loader.js'];
 const local=['index.html','arena.js','words.js','paint.js','play.js','style.css','cover.webp'];
 const src=shared.includes(pathname)?path.resolve(__dirname,'../../',pathname.slice(1)):
    local.includes(file)&&pathname==='/games/spinning-tops/'+file?path.resolve(__dirname,file):null;
 if(!src){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':({js:'text/javascript',html:'text/html',css:'text/css',webp:'image/webp'})[file.split('.').pop()]+';charset=utf-8'});
 fs.createReadStream(src).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,host,r));
 const url='http://'+host+':'+server.address().port+'/games/spinning-tops/index.html?lang=fr';
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
   const p=await browser.newPage({viewport:{width:320,height:568}});
   p.setDefaultTimeout(4000);
   await p.goto(url);
   await p.click('#action');await p.waitForTimeout(450);
   await p.goto('about:blank');
   await p.goBack();
   await p.locator('#resume').waitFor();
   await p.click('#resume');await p.click('#pause');await p.click('#restart');
   await p.evaluate(()=>localStorage.setItem('boopland:spinning-tops:1','broken'));
   await p.reload();
   assert.equal(await p.innerText('#action'),'Lancer à fond');
   const colors=await p.evaluate(async()=>{
     const img=new Image();img.src='cover.webp';await img.decode();
     const c=document.createElement('canvas');c.width=640;c.height=426;
     const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
     const data=Array.from(ctx.getImageData(0,414,640,12).data);
     return [0,1,2].map(i=>data.filter((_,j)=>j%4===i).sort((a,b)=>a-b)[3840]);
   });
   console.log('http, pagehide → paused return, corrupted save, cover bottom median',colors);
   for(const [w,h] of [[320,568],[568,320],[768,1024],[1280,720]]){
     await p.setViewportSize({width:w,height:h});
     const issues=await p.evaluate(()=>{
       const issues=[];
       for(const {code} of BooplandI18n.languages){
         BooplandI18n.setLanguage(code);
         for(const id of ['guide','album','select']){
           document.getElementById(id).click();
           if(id==='select')document.getElementById('train').click();
           const d=document.querySelector('dialog');
           if(d.scrollWidth>d.clientWidth+1||d.getBoundingClientRect().bottom>innerHeight+1)issues.push([code,id]);
           document.getElementById('close').click();
         }
       }
       return issues;
     });
     assert.deepEqual(issues,[]);
   }
   console.log('96 dialog states OK');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
