'use strict';
const Paint=(()=>{
 const {W,H,clamp}=Pasture;
 const pad=22,width=W+pad*2,height=H+pad*2;
 const img=new Image();img.src='flock.webp';
 const crops=[
  [4,25,360,320],[378,41,411,271],[797,31,346,311],[1149,12,289,333],
  [11,371,345,304],[369,388,397,269],[802,381,338,294],[1170,367,277,316],
  [6,717,364,337],[371,734,400,292],[790,730,349,312],[1162,721,286,336]
 ];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let c,seed;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function path(d,fill,stroke,w=1.6){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
 }
 function line(x,y,u,v,color,w=1.5){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=color;c.stroke();
 }
 function oval(x,y,a,b,color,outline,stroke=1.4){
   c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fillStyle=color;c.fill();
   if(outline){c.lineWidth=stroke;c.strokeStyle=outline;c.stroke()}
 }
 function sprite(i,x,y,w,dir=1,angle=0){
  const rect=crops[i],h=w*rect[3]/rect[2];
  c.save();c.translate(x,y);c.scale(dir,1);c.rotate(angle);
  c.drawImage(img,...rect,-w/2,-h/2,w,h);
  c.restore();
 }
 function portrait(canvas,i){
   c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);
   const rect=crops[i],w=Math.min(canvas.width,canvas.height*rect[2]/rect[3]);
   sprite(i,canvas.width/2,canvas.height/2,w);
 }
 function plank(x,y,w,h,shade=0){
  const light=['#f0c38a','#efc992','#f8d6a2','#e2af76'][shade];
  c.save();c.translate(x,y);
  path(`M0 1 Q${w*.45} -1 ${w-1} 0 L${w} ${h} Q${w*.3} ${h-1} 1 ${h}Z`,light,'#95663e',1.65);
  line(2,2,w-2,2,'#fff5c7bc',1.6);line(3,h-2,w-1,h-1,'#9e5f354f',2.7);
  for(let j=0;j<w/8;j++){
   const a=rnd()*w*.9,b=rnd()*(h-5)+2;
   line(a,b,Math.min(w-2,a+4+rnd()*27),b+rnd()*2-1,'#a25b2b42',.6+rnd());
  }
  if(w>45)oval(w*.64,h*.47,5,1.7,'#b7805140','#a06c425c',1);
  c.restore();
 }
 function fence(b){
   let {x,y,w,h}=b;
   const vertical=h>w;
   c.save();
   c.translate(x+w/2,y+h/2);
   if(vertical)c.rotate(-Math.PI/2);
   const l=Math.max(w,h);
   c.translate(-l/2,0);
   const n=Math.max(1,Math.round(l/65));
   for(let j=0;j<n;j++){
     let a=j*l/n;
     c.fillStyle='#6b55232b';c.fillRect(a,-5,l/n,20);
     plank(a,-9,l/n,15,j%2);
   }
   for(let j=0;j<=n;j++){
     const a=j*l/n;
     oval(a,3,11,13,'#77442242');
     c.save();c.translate(a,0);c.rotate(.13*rnd()-.065);
     path('M-9 -7L9 -7L10 10Q2 15 -9 11Z','#ba7446','#875635');
     plank(-10,-13,20,20,2);
     oval(0,-3,3.6,3.7,'#aa815e','#805933');
     line(-2,-5,1,-5,'#ffebcc',1.2);
     c.restore();
   }
   c.restore();
 }
 function stream(walls){
   const y=walls[0].y;
   c.save();c.translate(0,y);
   const ripple=(v,fill,stroke)=>{
     let d='M-30 '+v;
     for(let x=-30;x<W+40;x+=42)d+=' q21 '+(rnd()*10-5)+' 42 0';
     path(d+'v100 H-30Z',fill,stroke,2);
   };
   c.save();c.beginPath();c.rect(-20,-7,W+40,82);c.clip();
   ripple(-2,'#eed5a5','#ad9560');ripple(4,'#91c4ca','#b59763');
   ripple(11,'#b3dfd9','#72b2ba');
   ripple(58,'#8dc4c7','#e2f4de');ripple(64,'#f3ddaf','#b49b67');
   ripple(70,'#dae3af','#9fa46c');
   for(let j=0;j<70;j++){
     const x=rnd()*W,y=14+rnd()*38;
     path(`M${x} ${y} q8 3 19 0`,null,j%3?'#f4ffff8a':'#599fbd66',rnd()*2+1);
   }
   for(let j=0;j<37;j++){
     const x=rnd()*W,y=j%2?3:64;
     oval(x,y+1,4+rnd()*6,3+rnd()*2,'#ada78b','#8b896b');
     line(x-2,y-1,x+2,y-1,'#f7eccf',2);
   }
   c.restore();
   walls.slice(1).forEach((b,j)=>{
     const a=walls[j].x+walls[j].w,w=b.x-a;
     for(let i=0;i<6;i++){
       const x=a+rnd()*3-1;
       plank(x,-11+i*15,w,15,i%3);
       for(const u of [x+10,x+w-10])oval(u,-4+i*15,2.6,2.4,'#885935');
     }
     for(const x of [a,b.x])fence({x:x-4,y:-12,w:8,h:90});
   });
   c.restore();
 }
 function meadow(field){
   seed=21029+field.level.id;
   c.fillStyle='#e1e9be';c.fillRect(-pad,-pad,width,height);
   for(let i=0;i<500;i++){
    const x=rnd()*W,y=rnd()*H;
    oval(x,y,19+rnd()*42,14+rnd()*25,i%2?'#bbce851b':'#fff5c31f');
   }
   for(let j=0;j<135;j++){
     const x=rnd()*W,y=rnd()*H;
     path(`M${x} ${y} l-3 -5 m5 5 l2 -7 m1 8 l4 -3`,null,'#91a36554',1.6);
   }
   const water=field.level.walls.filter(b=>b.type==='water');
   if(water.length)stream(water);
   for(const p of field.level.pens){
     c.save();c.translate(p.x,p.bottom?H:0);if(p.bottom)c.scale(1,-1);
     const a=p.width/2;
     path(`M${-a} -15H${a} V86Q0 108 ${-a} 86Z`,'#f5df9b','#b59b55',2);
     for(let i=0;i<89;i++){
       const x=(rnd()-.5)*(p.width-30),y=rnd()*86;
       line(x,y,x+rnd()*13-6,y+rnd()*7,i%2?'#be863955':'#ffface',2.1);
     }
     c.setLineDash([7,7]);line(15-a,87,a-15,87,'#ad733d',3);c.setLineDash([]);
     fence({x:-a,y:-9,w:p.width,h:14});
     c.restore();
   }
   field.level.walls.filter(b=>b.type==='rail').forEach(fence);
   for(const p of field.level.pens){
     c.save();c.translate(p.x,p.bottom?H-22:22);
     plank(-49,-29,98,57,2);
     for(const x of [-40,40])oval(x,-4,2.6,2.6,'#805933');
     c.restore();
   }
   const data=c.getImageData(0,0,c.canvas.width,c.canvas.height),v=data.data;
   for(let i=0;i<v.length;i+=4){
     const n=(rnd()+rnd()-1)*13;
     v[i]+=n;v[i+1]+=n;v[i+2]+=n;
   }
   c.putImageData(data,0,0);
 }
 function goals(f,t){
   for(const p of f.level.pens){
     const sheep=f.flock.filter(s=>p.color<0||p.color===s.black);
     const count=sheep.filter(s=>s.home).length;
     const y=p.bottom?H-22:22;
     c.save();c.translate(p.x,y);
     if(p.color===-1&&sheep.some(s=>s.black)){
       sprite(11,-25,-7,31);sprite(7,-15,8,31);
     }else sprite(p.color===1?11:7,-21,0,39);
     c.font='bold 23px Georgia';c.textAlign='center';c.fillStyle='#634731';
     c.fillText(count+'/'+sheep.length,18,10);c.restore();
     const slots=Math.floor((p.width-18)/32);
     sheep.filter(s=>s.home).forEach((s,j)=>{
       const slot=(j%2?-1:1)*(Math.floor(j/2)+.5);
       const x=p.x+slot*Math.min(36,(p.width-15)/Math.max(slots,count+count%2));
       sprite(s.black?11:7,x,y-p.dir*(count>slots?42:41),31);
     });
     c.save();c.translate(p.x,p.y-p.dir*(46+(reduced.matches?0:Math.sin(t*4)*4)));
     c.scale(1,-p.dir);
     if(count<sheep.length){
       path('M-19 0L-1 -18Q1 -19 4 -16L19 -1L12 6L6 1L6 15L-6 15L-6 1L-13 6Z','#578065','#fff9d8',3);
     }else path('M-16 -3L-6 10L17 -14',null,'#598057',8);
     c.restore();
   }
 }
 function drawAnimal(s,dog,time){
   const speed=Math.hypot(s.vx,s.vy),moving=speed>24;
   const gait=Math.sin(s.phase),frame=moving?(gait>0?1:2):0;
   const h=dog?87:63;
   const y=s.y-(moving?Math.abs(gait)*5:reduced.matches?0:Math.sin(time*2+s.id)*1.1)-5;
   oval(s.x,s.y+h*.29,h*.41,h*.112,'#66704337');
   oval(s.x,s.y+h*.28,h*.29,h*.068,'#76552329');
   sprite((dog?0:s.black?8:4)+frame,s.x,y,h*[1,1.16,.97][frame],s.face,moving?.15*s.vy/speed:0);
   if(s.fear>0){
     c.save();c.translate(s.x+s.face*16,y-32);
     line(-4,-3,-6,-16,'#bd4d2c',4);line(4,-2,11,-13,'#cb5e31',4);c.restore();
   }
 }
 class Scene{
   constructor(canvas){
     this.canvas=canvas;this.map=document.createElement('canvas');
     this.effects=[];this.tracks=[];this.step=0;
   }
   size(f){
     const box=this.canvas.parentElement.getBoundingClientRect();
     this.scale=Math.min(box.width/width,box.height/height,1.38);
     const scale=Math.min(2.25,this.scale*devicePixelRatio*1.15);
     this.canvas.style.width=width*this.scale+'px';this.canvas.style.height=height*this.scale+'px';
     for(const cv of [this.canvas,this.map]){
       cv.width=Math.round(width*scale);cv.height=Math.round(height*scale);
       c=cv.getContext('2d');c.scale(cv.width/width,cv.height/height);
       c.translate(pad,pad);c.lineJoin=c.lineCap='round';c.imageSmoothingQuality='high';
     }
     meadow(f);
   }
   point(x,y){
     const b=this.canvas.getBoundingClientRect();
     return [(x-b.left)*width/b.width-pad,(y-b.top)*height/b.height-pad];
   }
   render(f,time,ready){
     c=this.canvas.getContext('2d');
     c.drawImage(this.map,-pad,-pad,width,height);goals(f,time);
     const d=f.dog,goal=f.path.at(-1);
     if(ready && f.level.id===0){
       c.setLineDash([6,10]);line(310,544,310,460,'#956d35',4);c.setLineDash([]);
       path('M293 477Q304 464 310 455L327 477',null,'#956d35',5);
     }
     if(goal){
       c.beginPath();c.moveTo(d.x,d.y);
       for(const p of f.path)c.lineTo(p.x,p.y);
       c.setLineDash([5,9]);c.strokeStyle='#926141b0';c.lineWidth=3;c.stroke();c.setLineDash([]);
       oval(goal.x,goal.y,17,17,'#fff5d486','#a46a40',2.5);
       oval(goal.x,goal.y,6,6,'#975337');
     }
     if((f.frames||f.crouched)&&!f.result){
       const r=f.crouched?94:125;
       c.beginPath();c.arc(d.x,d.y,r,0,7);
       c.setLineDash([5,12]);c.lineWidth=f.crouched?3:2.2;c.strokeStyle=f.crouched?'#396348c7':'#b36b385e';c.stroke();c.setLineDash([]);
     }
     if(!reduced.matches && f.frames-this.step>=5 && goal){
       this.tracks.push({x:d.x,y:d.y,t:time});this.step=f.frames;
     }
     this.tracks=this.tracks.filter(p=>time-p.t<.46);
     this.tracks.forEach((p,i)=>{
       c.globalAlpha=(.46-time+p.t)*.6;
       oval(p.x+(i%2?6:-6),p.y,6,4,'#976d4f');
     });c.globalAlpha=1;
     [...f.flock.filter(s=>!s.home),d].sort((a,b)=>a.y-b.y).forEach(s=>{
       if(s!==d||!f.crouched)return drawAnimal(s,s===d,time);
       c.save();c.translate(0,d.y*.27+6);c.scale(1,.73);drawAnimal(d,true,time);c.restore();
     });
     for(const e of f.events.splice(0))if(e.kind==='entry')this.effects.push({...e,t:time});
     this.effects=this.effects.filter(e=>time-e.t<.83);
     for(const e of this.effects){
       const a=(time-e.t)/.83;
       c.globalAlpha=1-a;
       c.save();c.translate(e.x,e.y);
       if(!reduced.matches)for(let j=0;j<9;j++){
         c.rotate(Math.PI*2/9);oval(38+48*a,0,7,3,j%2?'#fae284':'#fffcde','#bc9045',1);
       }
       c.font='bold 31px Georgia';c.textAlign='center';
       const y=(e.y>350?-1:1)*(15+36*a);
       c.lineWidth=6;c.strokeStyle='#fff8df';c.strokeText('+1',0,y);
       c.fillStyle='#477450';c.fillText('+1',0,y);c.restore();c.globalAlpha=1;
     }
   }
 }
 return {Scene,portrait,loaded:img.decode()};
})();
