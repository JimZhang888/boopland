const BakeryArt = (() => {
 const {breads,flavors,tools,path}=Bakery;
 // Only canvas sprites need to stay resident. The page supplies the current guest and instruction.
 const pictures={}, files=[...breads,...flavors,...tools,'whisk','flour','butter','pin'];
 const ready=Promise.all(files.map(name=>{
   const el=pictures[name]=new Image();
   el.src='assets/'+name+'.webp';
   const decoded=el.decode();
   window.BooplandLoader?.waitFor(decoded);
   return decoded;
 }));
 const tau=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let scale=1,dpr=1,W,H,bg,flour,layer,cache='';
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   dpr=Math.min(2,window.devicePixelRatio||1);
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   scale=Math.min(w/480,h/320)||1;
   W=w/scale; H=h/scale; cache='';
 }
 function point(e){
   const box=canvas.getBoundingClientRect();
   return [(e.clientX-box.left-box.width/2)/scale+240,(e.clientY-box.top-box.height/2)/scale+160];
 }
 function setup(c){c.setTransform(dpr*scale,0,0,dpr*scale,canvas.width/2-240*scale*dpr,canvas.height/2-160*scale*dpr);c.lineCap=c.lineJoin='round'}
 function fill(c,color,outline,width=2){
   if(color){c.fillStyle=color;c.fill()}
   if(outline){c.lineWidth=width;c.strokeStyle=outline;c.stroke()}
 }
 function oval(c,x,y,w,h,color,outline,width){
   c.beginPath();c.ellipse(x,y,w,h,0,0,tau);fill(c,color,outline,width)
 }
 function rect(c,x,y,w,h,r,color,outline,width){
   c.beginPath();c.roundRect(x,y,w,h,r);fill(c,color,outline,width)
 }
 function line(c,x,y,x2,y2,color,width=2){
   c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);fill(c,null,color,width)
 }
 function sprite(c,name,x,y,size,angle=0) {
   const pic=pictures[name],k=size/Math.max(pic.width,pic.height);
   c.save();c.translate(x,y);c.rotate(angle);
   c.drawImage(pic,-pic.width*k/2,-pic.height*k/2,pic.width*k,pic.height*k);c.restore()
 }
 function gradient(c,x,y,r,stops){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   stops.forEach(([p,t])=>g.addColorStop(p,t));return g
 }
 function worktop(step,bought){
   const mode=step<4?0:step, sig=mode+':'+bought.join();
   if(cache===sig)return;
   cache=sig;
   bg=document.createElement('canvas');bg.width=canvas.width; bg.height=canvas.height;
   const c=bg.getContext('2d');setup(c);
   const x=240-W/2,y=160-H/2;
   let seed=698;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   rect(c,x,y,W,H,0,mode===5?'#82a38f':mode===4?'#f9edcf':'#f2d4a9');
   if(mode===4||mode===6){
     for(let i=x;i<x+W;i+=42)rect(c,i,y,20,H,0,'#c55e4631');
     for(let i=y;i<y+H;i+=42)rect(c,x,i,W,20,0,'#c55e4631');
   }else if(mode===0){
     for(let i=0;i<95;i++){
       const l=x+rand()*W,j=y+rand()*H;
       c.beginPath(); c.moveTo(l,j);c.bezierCurveTo(l+42,j+5,l+66,j-4,l+40+rand()*144,j+rand()*4);
       fill(c,null,i%3?'#bd805329':'#fff8da66',.6+rand()*1.7);
     }
     rect(c,x+9,y+9,W-18,H-18,20,null,'#be834963',2.3);
     rect(c,x+10,y+11,W-20,H-20,20,null,'#fff9dc87',2);
     oval(c,240,160,212,155,gradient(c,240,160,171,[[0,'#fffce6'],[.74,'#fffbe3ab'],[1,'#fffde800']]));
     for(let i=0;i<930;i++){
       const a=rand()*tau,r=rand()*.72+.46;
       oval(c,240+Math.cos(a)*163*r,160+Math.sin(a)*108*r,rand()*2.6+.3,rand()*2+.4,'#fffef3b0');
     }
     sprite(c,'flour',x+67,y+66,96,-.2);
     sprite(c,'butter',x+W-66,y+57,87,.22);
     sprite(c,'whisk',x+W-60,y+H-70,95,-.32);
   }
   for(let i=0;i<6000;i++)oval(c,x+rand()*W,y+rand()*H,rand()*1.3,.7,i%2?'#7041280a':'#fffbea21');
   if(mode===4){
     oval(c,240,165,166,144,'#fdf8df','#b68e62',3);
     for(let i=0;i<4;i++) oval(c,240,165,160-i*6,138-i*6,null,i%2?'#d9ac6a':'#efcd94',4);
   }
   if(mode===5){
     rect(c,x+17,y+16,W-34,H-32,26,'#b9c9ab','#556957',3);
     rect(c,x+30,y+30,W-121,H-60,26,'#684c40','#62705e',5);
     rect(c,x+41,y+41,W-143,H-82,22,'#44332b','#382920',3);
     const k=x+W-54;
     for(let j of [87,164]){
       oval(c,k,j,25,25,'#8b826b','#726451');
       oval(c,k,j-2,23,23,'#fdf1cf','#886f53');
       line(c,k,j-2,k+(j<100?9:-9),j-16,'#ac5235',5);
     }
     rect(c,x+48,245,W-156,12,5,'#d3a67d','#5c4337',3);
     line(c,x+57,248,x+W-119,248,'#ffe2ae',2);
   }
   if(mode===6){
     oval(c,240,164,161,149,'#97634041');
     oval(c,240,159,160,147,'#fffeee','#7a9583',3);
     oval(c,240,159,150,137,null,'#96aa8a',4);
     oval(c,240,159,131,120,'#fff7df','#e4d3b3',1.6);
   }
   tools.forEach((name,i)=>{
     if(bought[i]<0)return;
     const pos=mode===5?[[x+38,y+H-36],[x+W-48,y+H-43],[x+W-48,y+38]]:
       [[x+48,y+H-44],[x+56,y+H-125],[x+W-48,y+H-149]];
     sprite(c,name,...pos[i],i===1?79:63,i===1?-.34:0);
   });
 }
 function dough(c,m) {
   const {w,o,t,ratio}=m, s=w.step, knead=s===0, roll=s===1;
   const soft=1-t, stretch=knead?ratio*28:0;
   const rx=105+stretch+(knead?0:roll?24*t:31),ry=86-stretch*.42+(knead?0:roll?19*t:21);
   c.save();c.translate(240+(knead?(w.count%2?-1:1)*stretch*.6:0),160);
   oval(c,0,12,rx+9,ry,'#9f62293b');
   c.beginPath();
   for(let i=0;i<=90;i++){
     const a=tau*i/90,f=1+(.012+.043*soft)*Math.sin(5*a+ratio*1.8)+.016*Math.cos(3*a+.5);
     let x=rx*Math.cos(a)*f,y=ry*Math.sin(a)*f;
     if(o.r===2&&!knead)x*=1+(roll?t:1)*.46*Math.sin(a);
     if(o.r===1&&!knead){const k=1+(roll?t:1)*.19*Math.sin(a*2)**2;x*=k;y*=k}
     if(roll)y+=10*ratio*Math.cos(a*2);
     if(!i)c.moveTo(x,y);else c.lineTo(x,y);
   }
   c.closePath();
   c.save();c.scale(rx,ry);
   const g=gradient(c,-.16,-.26,1.29,[[0,'#fffef1'],[.6,'#fff3c9'],[.8,'#f5d796'],[1,'#dba467']]);
   fill(c,g);c.restore();fill(c,null,'#b37c48',2.4);c.clip();
   if(!flour){
     flour=document.createElement('canvas');flour.width=340;flour.height=240;
     const f=flour.getContext('2d');
     for(let j=0;j<3250;j++)oval(f,Math.random()*340,Math.random()*240,Math.random()*1.6,.7,j%2?'#c980271c':'#fff8e559');
   }
   c.drawImage(flour,-170,-120);
   if(knead){
     for(let i=0;i<4;i++){
       c.save();c.rotate(1.57*i+.2+ratio*.25);
       c.beginPath();c.moveTo(-69,4);c.quadraticCurveTo(-74,-57,-17,-60);
       fill(c,null,'rgba(187,121,57,'+(.08+.21*soft)+')',3.5);
       c.translate(4,5);c.beginPath();c.moveTo(-69,4);c.quadraticCurveTo(-74,-57,-17,-60);
       fill(c,null,'#fffdf1b2',5);c.restore()
     }
     if(m.pointer){
       const [px,py]=m.pointer;
       oval(c,px-240,py-160,51,43,gradient(c,px-240,py-160,45,[[0,'#b5734277'],[1,'#ad612900']]));
     }
   }
   if(s===2&&w.fill>=0){
     const hue=['#c44044','#753b26','#e49222'][w.fill];
     oval(c,0,0,69,49,hue,'#9c5839',2);
     for(let j=0;j<9;j++)oval(c,57*Math.sin(j*.7),38*Math.cos(j*.7),10,9,hue);
     sprite(c,flavors[w.fill],0,0,74,-.2);
     c.beginPath();
     if(o.r===1){c.moveTo(-150,120);c.quadraticCurveTo(-168+ratio*448,0,-150,-120)}
     else{c.moveTo(-160,114);c.quadraticCurveTo(0,114-ratio*420,160,114)}
     c.lineTo(-160,114);fill(c,'#ffeec0','#d2995f',3);
   }
   if(s===3&&w.weave){
     c.setLineDash([5,6]);
     for(const [x,y,u,v] of Bakery.motifs[o.r])line(c,x-240,y-160,u-240,v-160,'#9c5c368c',3);
     c.setLineDash([]);
   }
   if(s===3)for(let j=0;j<=w.count;j++){
     let [x,y,u,v]=path(o,{step:3,count:j,weave:w.weave}),p=j<w.count?1:ratio;
     if(!p)continue;
     for(const [dy,color,thick] of [[2,'#fffbe2',14],[0,'#b27541',10],[0,'#e1ac69',6]])
       line(c,x-240,y-160+dy,x-240+(u-x)*p,y-160+(v-y)*p+dy,color,thick);
   }
   c.restore();
   if(roll)sprite(c,'pin',240,w.count%2?90+ratio*140:230-ratio*140,315,0);
 }
 function guide(c,m,time){
   if(m.w.step===2&&m.w.fill<0)return;
   let [x,y,u,v]=path(m.o,m.w);
   c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));
   let d=Math.hypot(u-x,v-y),pos=d*m.ratio;
   const color=m.w.step===3?'#a54728':'#476844';
   c.setLineDash([8,10]);line(c,7,0,d-10,0,'#fff9e9',9);line(c,7,0,d-10,0,color,4);c.setLineDash([]);
   for(let [ink,size] of [['#fffae9',11],[color,5]]){
     line(c,d-16,-14,d,0,ink,size);line(c,d-16,14,d,0,ink,size)
   }
   const pulse=reduced.matches?0:Math.sin(time/280)*4;
   oval(c,pos,0,21+pulse,21+pulse,'#ffffff62',color,1.6);
   oval(c,pos,0,13,13,color,'#fffdf2',4);
   c.restore()
 }
 // Colour follows actual oven time. Composite on an isolated alpha layer.
 function bread(c,o,w,amount){
   const s=w.step;
   if(!layer){layer=document.createElement('canvas');layer.width=layer.height=416}
   const k=layer.getContext('2d');k.clearRect(0,0,416,416);
   sprite(k,breads[o.r],208,208,400);
   k.globalCompositeOperation='source-atop';
   k.globalAlpha=clamp(.67-amount*.0108,0,.7);k.fillStyle='#fff3ce';k.fillRect(0,0,416,416);
   k.globalAlpha=clamp((amount-64)*.019,0,.75);k.fillStyle='#4c1d08';k.fillRect(0,0,416,416);
   k.globalAlpha=.93;
   if(w.weave)for(const [a,b,u,v] of Bakery.motifs[o.r]){
     const sy=o.r===2?.73:1.06;
     for(const [dy,color,width]of [[5,'#fff0bd',16],[0,'#8d471d',13],[-1,'#e5a657',6]]){
       line(k,208+(a-240)*1.14,208+(b-160)*sy+dy,208+(u-240)*1.14,208+(v-160)*sy+dy,color,width)
     }
   }
   k.globalCompositeOperation='source-over';k.globalAlpha=1;
   let size=s===4?144+w.rise*1.05:s===5?179+w.heat*.16:238;
   let x=s===5?205:240;
   if(s===5){
     c.save();rect(c,240-W/2+41,160-H/2+41,W-143,H-82,22);c.clip();
     oval(c,x,174,231,193,gradient(c,x,174,199,[[0,'#ffcd60'],[.5,'rgba(255,140,38,'+(.35+.006*w.heat)+')'],[1,'#952b1400']]));
     c.restore();
     oval(c,240+W/2-54,219,10,10,amount>0?'#e46034':'#766c54','#7d5837');
   }
   oval(c,x,169+size*.32,size*.44,size*.095,'#79452833');
   c.drawImage(layer,x-size/2,160-size/2,size,size);
   if(s===6){
     sprite(c,flavors[w.fill],344,239,67,.2);
     for(let [a,b,r] of [[96,92,10],[132,245,8],[360,72,12],[383,106,6]]){
       c.beginPath();c.moveTo(a-r,b);c.lineTo(a-2,b-2);c.lineTo(a,b-r*1.5);c.lineTo(a+2,b-2);c.lineTo(a+r,b);c.lineTo(a+2,b+2);c.lineTo(a,b+r*1.5);c.lineTo(a-2,b+2);c.closePath();fill(c,'#ffc45c','#aa632f',1.3)
     }
   }
 }
 function draw(m,time=performance.now()){
   if(!W||!H)return;
   worktop(m.w.step,m.bought);
   const c=ctx;c.resetTransform();c.drawImage(bg,0,0);setup(c);
   if(m.w.step<4){dough(c,m);guide(c,m,time)}
   else bread(c,m.o,m.w,m.w.step===4?0:m.w.heat);
 }
 return {ready,point,resize,draw,reduced};
})();
