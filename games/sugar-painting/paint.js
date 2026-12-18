// The guide, order cards and keepsakes share the same paths as the working stone.
const Glaze = (() => {
 const tones=[
   ['#9d480c','#cd6817','#eda021','#ffd662','#fff2aa'],
   ['#913a35','#bd5440','#e77d64','#ffa882','#ffe8c4'],
   ['#476640','#668247','#9bb450','#cfe074','#fffab8']
 ];
 function shape(c,d,fill,edge,width=1) {
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p);}
   if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p);}
 }
 function oval(c,x,y,w,h,color){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
 }
 function wash(c,x,y,u,v,...colors){
   const g=c.createLinearGradient(x,y,u,v);
   colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
   return g;
 }
 function slate(){
   const tex=document.createElement('canvas');
   tex.width=tex.height=800;
   const c=tex.getContext('2d'); c.scale(2,2);
   c.fillStyle=wash(c,0,0,285,400,'#e1e7d6','#f2efe1','#e1e6d9');
   c.fillRect(0,0,400,400);
   let seed=88;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let i=0;i<25000;i++){
     const x=400*rnd(),y=400*rnd();
     c.fillStyle=rnd()<.45?'#67624b0c':'#ffffff54';
     c.fillRect(x,y,1.8*rnd(),rnd());
   }
   for(let i=0;i<180;i++){
     const x=400*rnd(),y=400*rnd();
     oval(c,x,y,4*rnd(),2*rnd(),rnd()<.5?'#9996710d':'#fffffe32');
   }
   c.strokeStyle='#b9bca8';c.lineWidth=1.3;
   c.beginPath();c.roundRect(2,2,396,396,21);c.stroke();
   c.strokeStyle='#fffdf3';c.lineWidth=2.7;
   c.beginPath();c.roundRect(5,5,390,390,19);c.stroke();
   c.strokeStyle='#a6a99395';c.lineWidth=1;
   c.beginPath();c.roundRect(12,12,376,376,15);c.stroke();
   c.translate(200,200);
   for(let i=0;i<4;i++){
     c.rotate(Math.PI/2);
     c.save();c.translate(-188,-188);
     shape(c,'M0 39h8V20h12V8H39M0 26h26V0',null,'#909878',1.1);
     oval(c,14,14,2.4,2.4,'#b59a5f');c.restore();
   }
   return tex;
 }
 function spoon(c,x,y,size=1,tone=0,right=true){
   const t=tones[tone];
   c.save();c.translate(x,y);c.scale(right?size:-size,size);
   c.lineJoin='round';c.lineCap='round';
   shape(c,'M0 0 Q3 -15 -1 -32 L6 -36 Q1 -16 2 0Z',t[2],t[0],.8);
   shape(c,'M1 -6 Q3 -20 1 -30',null,t[4],1);
   oval(c,2,-9,2,3,t[3]);
   shape(c,'M33 -59 L102 -113 Q109 -115 112 -106 L39 -49Z',wash(c,63,-91,76,-77,'#965337','#deb073','#d09a5e','#ac673a'),'#72452c',1.15);
   shape(c,'M50 -70L100 -108M60 -71L103 -105',null,'#f3ce90',1.3);
   shape(c,'M68 -86L76 -78 87 -87 79 -95Z','#679181','#485e52');
   shape(c,'M70 -87L78 -80 M74 -90L81 -83 M78 -93L85 -86',null,'#aec2a3',1);
   shape(c,'M-4 -40 Q-2 -10 35 -25 Q57 -34 50 -61Z',wash(c,1,-28,49,-46,'#944723','#d27837','#fac67a','#a6613b'),'#714932',1.3);
   shape(c,'M-9 -52 C-4 -69 36 -79 49 -64 Q59 -45 5 -33 L-1 -28Z',wash(c,10,-68,19,-33,'#fae0b1','#c87938','#efa563','#ffe3a6'),'#774d38',1.5);
   shape(c,'M-5 -49 Q-2 -58 13 -62 Q35 -72 46 -60 Q51 -50 5 -37 L1 -27Z',wash(c,5,-61,12,-32,t[1],t[3],t[2]),t[0],1);
   shape(c,'M4 -50 Q11 -57 26 -58 M33 -58L38 -57',null,'#ffedb4',2.5);
   shape(c,'M5 -26 Q21 -29 31 -35 M14 -24 L24 -27',null,'#f7c685',1.4);
   shape(c,'M39 -37L42 -32 M41 -39L44 -34 M43 -41L46 -37',null,'#9c5c30',.9);
   c.restore();
 }
 function bamboo(c,p){
   c.save();c.translate(p[0],p[1]);c.rotate(-.22);
   const len=Math.min(140,395-p[1]);
   shape(c,`M-5 ${len}V1L0 -10 5 1V${len}Q0 ${len+4} -5 ${len}Z`,wash(c,-5,0,5,0,'#bd8749','#fae5a4','#e5be6b','#bb8744'),'#806138',1);
   shape(c,`M-2 2L-3 ${len-7} M2 13 L1 ${len-10}`,null,'#fff7c881',1);
   if(len>27){c.translate(0,len-17);shape(c,'M-7 0L6 -3 7 5-6 8Z','#ae5036','#7f4732');shape(c,'M-4 2L3 0M-4 6L4 3',null,'#e9a881',1);}
   c.restore();
 }
 // Adjacent segments share rounded caps. Grouping by width avoids per-point gradients.
 function thread(c,line,tone=0,hot=false){
   const t=tones[tone];
   c.save();c.lineJoin='round';c.lineCap='round';
   const groups=new Map();
   line.forEach((p,i)=>{
     const a=line[Math.max(0,i-1)],w=Math.round((a[2]+p[2])/2);
     if(!groups.has(w))groups.set(w,new Path2D());
     const path=groups.get(w);path.moveTo(a[0],a[1]);path.lineTo(p[0]+.01,p[1]);
   });
   function layer(offset,scale,width,color){
     c.strokeStyle=color;
     c.save();c.translate(0,offset);
     for(const [w,path] of groups){c.lineWidth=w*scale+width;c.stroke(path);}
     c.restore();
   }
   layer(2,1,1.6,'#6e48152e'); layer(.45,1,.5,t[0]); layer(0,.93,0,t[1]);
   layer(-.6,.78,0,t[2]);layer(-1,.45,0,hot?t[4]:t[3]);
   layer(-1.6,.12,0,hot?'#fffbee':t[4]);
   line.forEach(([x,y,w],i)=>{
     if(i%31===0){oval(c,x,y-.16*w,.19*w,.13*w,'#fff8d5');}
   });
   c.restore();
 }
 function trace(c,id,master){
   if(id<0)return;
   c.save(); c.lineCap=c.lineJoin='round';
   for(const d of sugarPaths[id]){
     const p=new Path2D(d);
     c.lineWidth=master?5:11; c.strokeStyle=master?'#bfb99225':'#fdf9e3cb';
     c.stroke(p);
     c.setLineDash(master?[1,8]:[4,6]); c.lineWidth=master?1.3:2;
     c.strokeStyle=master?'#8b7047':'#966c39';c.stroke(p); c.setLineDash([]);
   }
   c.restore();
 }
 function portrait(canvas,lines,tone,stick=null){
   const c=canvas.getContext('2d');
   c.save(); c.scale(canvas.width/400,canvas.height/400); c.clearRect(0,0,400,400);
   if(lines){
     if(stick)bamboo(c,stick);
     for(const l of lines)thread(c,l,tone);
   } else spoon(c,85,325,2.3,tone);
   c.restore();
 }
 return {tones,slate,thread,spoon,trace,bamboo,portrait,oval};
})();