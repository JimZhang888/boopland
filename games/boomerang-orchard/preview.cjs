const fs=require('node:fs');
const {chromium}=require(process.env.PW_PATH||'playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME});
try{
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
p.on('pageerror',e=>console.error(e.message));
await p.goto(pathToFileURL(__dirname+'/index.html').href+'?lang=zh-CN');
await p.waitForTimeout(350);
await p.screenshot({path:'initial.png'});
const cover=await p.evaluate(()=>{
 const c=document.createElement('canvas');c.width=640;c.height=428;
 const x=c.getContext('2d'),a=brush(x);
 x.fillStyle='#fcf2df';x.fillRect(0,0,640,428);
 x.lineJoin=x.lineCap='round';
 x.setLineDash([9,11]);a.path('M274 258Q288 62 431 95 Q560 126 482 264 Q430 339 309 298',null,'#b68c51',3.5);x.setLineDash([]);
 a.fox(210,244,1.57,-.14);
 a.fruit(472,256,0,2.06,.18);
 a.fruit(347,122,1,1.62,-.32);
 a.wing(475,115,.61,2.23,0);
 a.path('M425 60q34 -13 65 4 M467 47q25 1 42 13 M530 158q10 -20 7 -39 M425 203l-12 -8 M404 222l-13 -1 M420 215l-6 -2',null,'#c38e4d',2.8);
 a.leaf(397,271,.9,2.3);a.leaf(521,189,.9,.34);
 let pixels=x.getImageData(0,0,640,428),s=41;
 for(let i=0;i<pixels.data.length;i+=4){
   s=(Math.imul(1664525,s)+1013904223)>>>0;
   let noise=(s/4294967296-.5)*(pixels.data[i+1]<229?17:7);
   for(let j=0;j<3;j++)pixels.data[i+j]+=noise;
 }
 x.putImageData(pixels,0,0);return c.toDataURL('image/webp',.94).split(',')[1];
});
fs.writeFileSync('cover-play.webp',Buffer.from(cover,'base64'));
await p.setViewportSize({width:568,height:320});
await p.waitForTimeout(200);
await p.screenshot({path:'landscape.png'});
await p.setViewportSize({width:1280,height:720});
await p.waitForTimeout(200);
await p.screenshot({path:'desktop.png'});
}finally{await browser.close()}
})();
