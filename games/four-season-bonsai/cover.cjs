// Repaint the lobby miniature from the interactive tree with a pair of pruning shears.
const pw=require('playwright-core');
const fs=require('node:fs');
(async()=>{
 const b=await pw.chromium.launch({channel:'chrome',headless:true});
 try{
   const p=await b.newPage();
   await p.addScriptTag({path:'tree.js'});await p.addScriptTag({path:'ink.js'});
   const bytes=await p.evaluate(()=>{
     const cv=document.createElement('canvas');cv.width=1280;cv.height=800;
     const c=cv.getContext('2d');c.fillStyle='#fcf2df';c.fillRect(0,0,1280,800);
     c.translate(524,591);c.scale(2.57,2.57);
     const t=Bonsai.start(0);Bonsai.apply(t,['wire',5,-13]);Bonsai.apply(t,['wire',6,17]);
     const tree=Bonsai.shape(t);Ink.scene(c,t,tree);
     c.lineJoin=c.lineCap='round';
     const edge='#754634';
     const path=(s,f,out=edge,w=1.45)=>{
       const p=new Path2D(s);if(f){c.fillStyle=f;c.fill(p);}if(out){c.strokeStyle=out;c.lineWidth=w;c.stroke(p);}
     };
     for(let [x,y,a] of [[-123,-57,.53],[-82,-20,1.4],[102,-165,-.72],[119,-173,.68],[-140,56,1.13],[-123,60,1.66],[93,-33,.5]]){
       c.save();c.translate(x,y);c.rotate(a);
       path('M0 0 Q-8 -3 -4 -11 L0 -10 Q5 -14 4 -7 Q4 -2 0 0','#f6ada2','#cc796c',.82);c.restore();
     }
     c.translate(111,-49);c.rotate(.51);c.scale(1.16,1.16);
     for(const side of [-1,1]){
       c.save();c.scale(1,side);
       path('M14 -2Q-7 8 -50 18Q-39 4 -6 -4L18 -10Z','#939a98','#564d44');
       path('M-45 16Q-34 8 -12 0L-29 11Z','#fff9dd',null);
       path('M9 -9Q19 -9 24 -18C41 -46 74 -20 56 -5C41 8 30 -8 11 -1ZM31 -14C28 -6 50 -4 53 -14C55 -28 35 -26 31 -14Z','#d66940','#753e25',1.5);
       path('M21 -11Q39 -40 55 -23 M36 -7Q44 -5 51 -10',null,'#ffc18a',1.85);
       path('M20 -8Q25 -10 27 -12M24 -7L28 -9 M16 -6L14 -4',null,'#b64a28',1.1);
       c.restore();
     }
     c.beginPath();c.arc(0,0,5,0,7);c.fillStyle='#f0b559';c.fill();c.lineWidth=1.4;c.strokeStyle='#70462b';c.stroke();
     path('M-1 -2L1 2',null,'#784327',1.3);
     c.rotate(-.51);path('M-53 -26L-59 -37 M-60 -22L-70 -28M-46 -28L-46 -35',null,'#d48832',2);
     Ink.texture(c,1280,800,.55);
     const out=document.createElement('canvas');out.width=640;out.height=400;
     out.getContext('2d').drawImage(cv,0,0,640,400);
     return out.toDataURL('image/webp',.93).split(',')[1];
   });
   fs.writeFileSync('cover.webp',Buffer.from(bytes,'base64'));
 }finally{await b.close();}
})();