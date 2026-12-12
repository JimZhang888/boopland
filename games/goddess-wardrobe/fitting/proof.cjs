// Run from the game directory. Argument is the output folder for review sheets.
const folder=process.argv[2];
if(!folder)throw Error('Output folder required');
const fs=require('fs'),{chromium}=require('playwright');
fs.mkdirSync(folder,{recursive:true});
(async()=>{const b=await chromium.launch({channel:'chrome'})
try{const p=await b.newPage({locale:'zh-CN'});await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);p.on('pageerror',console.log)
for(const type of process.argv.length>3?process.argv.slice(3):['sunhat','beret','terrace','terraceFull','salon','denim','eyes','hair','outfit','fringe','cover','waist']){
const r=await p.evaluate(async type=>{
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),D=Studio;
 const shot=(x,y,w,h)=>ctx.drawImage(model,x,y,w,h);
 let model;
 if(type==='terrace'||type==='terraceFull'){
   const near=type==='terrace';
   canvas.width=near?720:960;canvas.height=near?800:1400;
   await D.picture(canvas,D.looks[2],near?2:0);
 }else if(type==='sunhat'||type==='beret'){
   // All ten styles with identical pose, light and clothes. Preserve the top
   // of the frame so hats that protrude beyond the canvas are visible in QA.
   const w=288,h=260;
   canvas.width=w*5;canvas.height=h*2;
   ctx.fillStyle='#dbe6f0';ctx.fillRect(0,0,canvas.width,canvas.height);
   for(let hair=0;hair<D.counts.hair;hair++){
     const s={...D.looks[2],hair,hat:type==='sunhat'?4:5};
     model=await D.figure(s);
     ctx.drawImage(model,376,0,528,476,(hair%5)*w,Math.floor(hair/5)*h,w,h);
   }
 }else if(type==='salon'||type==='denim'){
   // Isolate style changes by holding face, clothes, makeup and camera fixed.
   const near=type==='salon',w=near?320:544,h=near?406:1080;
   canvas.width=w*(near?5:2);canvas.height=h*(near?2:1);
   const ids=near?Array.from({length:D.counts.hair},(_,i)=>i):[1,5];
   for(const [i,hair] of ids.entries()){
     const s={...D.base,hair,top:7,pants:0,dress:-1,detail:1,lips:1};
     const part=document.createElement('canvas');
     part.width=near?w*2:1376;part.height=h*2;
     await D.picture(part,s,near?2:0);
     ctx.drawImage(part,(part.width-2*w)/2,0,w*2,h*2,(i%5)*w,Math.floor(i/5)*h,w,h);
   }
 }else if(type==='cover'){
   canvas.width=1320;canvas.height=800;ctx.scale(2,2);ctx.fillStyle='#fcf2df';ctx.fillRect(0,0,660,400);
   model=await D.figure(D.base);shot(-125,-15,680,1062.5);
   ctx.save();ctx.translate(460,40);ctx.strokeStyle='#8e624d';ctx.lineWidth=2.6;ctx.stroke(new Path2D('M-14 17Q-13 1 1 6Q15 12 0 28V35L-43 64H43L0 35'));ctx.restore();
   ctx.globalCompositeOperation='multiply';ctx.drawImage(await D.loadImage(D.dressCards[2]),331,78,262,262);
   ctx.fillStyle='#c9955a';for(const [x,y,r] of [[361,133,18],[376,110,9],[94,79,11]]){ctx.save();ctx.translate(x,y);ctx.scale(r,r);ctx.fill(new Path2D('M0 -1Q.09 -.11 .7 0Q.09 .11 0 1Q-.09 .11 -.7 0Q-.09 -.11 0 -1'));ctx.restore();}
 }else{
 const [n,rows,w,h]=({eyes:[6,6,196,168],hair:[10,6,157,182],outfit:[4,2,380,512],fringe:[8,5,153,171],waist:[6,4,164,177]})[type];
 canvas.width=w*n;canvas.height=h*rows;ctx.fillStyle='#d2c1b2';ctx.fillRect(0,0,canvas.width,canvas.height);
 for(let i=0;i<n*rows;i++){
   const a=i%n,b=Math.floor(i/n),x=w*a,y=h*b;
   const s=type==='eyes'?{...D.base,face:b,eyes:a,brow:(a+b)%5,iris:a,dye:b*2,hat:-1}:type==='hair'?{...D.base,hair:a,face:b,dye:(a+b)%12,eyes:b,hat:-1}:type==='fringe'?{...D.base,hair:i%10,hat:a,fringe:b,face:i%6,skin:i%4}:type==='waist'?{...D.base,dress:-1,top:i%8,skirt:i<16?i%8:-1,pants:i>=16?i%4:-1}:D.looks[i];
   if(type==='outfit'){
    const part=document.createElement('canvas');part.width=w*2;part.height=h*2;
    await D.picture(part,s);ctx.drawImage(part,x,y,w,h);continue;
   }
   model=await D.figure(s);
   if(type==='eyes')ctx.drawImage(model,530,147,220,188,x,y,w,h);
   else if(type==='waist')ctx.drawImage(model,410,444,460,496,x,y,w,h);
   else ctx.drawImage(model,425,0,430,500,x,y,w,h);
 }
 }
 return canvas.toDataURL()
},type)
fs.writeFileSync(folder+'/show'+type+'.png',Buffer.from(r.split(',')[1],'base64'))
}
if(process.argv.length===3||process.argv.slice(3).includes('cover'))await require('sharp')(folder+'/showcover.png').resize(660).webp({quality:95}).toFile('cover-play.webp');
}finally{await b.close()}})()
