// Painted in local paper coordinates. The river and the three tables are solid terrain.
(function(){
 'use strict';
 const line='#78573e', timber='#e3b174', shade='#bd8156', paper='#fff6d9', blue='#598d98';
 function draw(c,d,fill,stroke=line,width=1.8){
  const p=new Path2D(d);
  if(fill){
   // Layer a transparent pencil wash inside each silhouette.
   c.fillStyle=fill;c.fill(p);
   if(typeof fill==='string'&&fill.length===7){
    c.save();c.clip(p);c.globalAlpha*=.15;
    const shine=c.createLinearGradient(-35,-37,20,42);
    shine.addColorStop(0,'#fff7d2');shine.addColorStop(.45,'#ffefb4');shine.addColorStop(1,'#885737');
    c.fillStyle=shine;c.fill(p);c.restore();
   }
  }
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
 }
 function oval(c,x,y,w,h,fill,stroke){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=1.6;c.stroke()}
 }
 function local(c,x,y,fn){
  c.save();c.translate(x,y);fn();c.restore();
 }
 function plank(c,x,y,w,h){
  local(c,x,y,()=>{
   const l=-w/2,r=w/2,b=h/2;
   oval(c,2,b+8,w*.51,9,'#7e543e25');
   for(const u of [-1,1])oval(c,u*w*.39,b+6,7,7,shade,line);
   draw(c,`M${l} 1v${b+7}q${w/2} 3 ${w} -1V0`,shade);
   draw(c,`M${l+6} ${-b}Q0 ${-b-2} ${r-6} ${-b}L${r} ${b}Q0 ${b+3} ${l} ${b}Z`,timber);
   for(let n=0;n<22;n++){
    const x=l+8+(n*79)%(w-29),y=-b+3+(n*29)%(h-7);
    draw(c,`M${x} ${y}q8 -1 14 0`,null,n%3?'#fff1c499':'#995d364c',1.15);
   }
   for(let j=-b+15;j<b;j+=15){
    draw(c,`M${l+5} ${j}q${w*.36} 2 ${w-10} 0m-18 -6l-17 1m${48-w} 0l18 1`,null,'#95643b98',1.2);
    oval(c,r-11,j-7,2,2,'#976a49');oval(c,l+11,j-7,2,2,'#976a49');
   }
  });
 }
 function paintBase(c,z){
  if(z===3){
   draw(c,'M137 147Q290 140 436 147T761 144Q798 194 766 267Q620 276 447 267T138 268Q103 205 137 147Z','#a3cecb','#819078',3);
   draw(c,'M133 155Q293 147 446 155T760 153M132 249Q280 264 451 257T768 255',null,'#ecf5df',3);
   for(let i=0;i<15;i++){
    const x=141+42*i;
    oval(c,x,145+4*Math.cos(i*.38),13+i%7,5+i%3,i%2?'#c7bd9b':'#dacaa6','#928467');
    oval(c,x-3,142+4*Math.cos(i*.38),6,1,'#fff1cfb8');
   }
   for(let k=0;k<52;k++){
    const x=132+(k*131)%609,y=162+(k*67)%87;
    draw(c,`M${x} ${y}q7 -3 18 0`,null,k%2?'#fcf6da9a':'#528e9a52',1.7);
   }
   for(const x of [185,715]){
    plank(c,x,267,121,68);
    for(const dx of [-48,48]){
     local(c,x+dx,256,()=>{
      draw(c,'M-7 0V-36H7V0Q0 6 -7 0Z',shade);
      oval(c,0,-35,8,4,timber,line);
      draw(c,'M-7 -14q7 5 15 0M-7 -9q8 5 15 0',null,paper,3);
     });
    }
   }
   plank(c,445,393,118,49);
   draw(c,'M422 383l16 -65h14l15 65Z','#8d795d');
  }
  if(z===4){
   plank(c,190,160,171,75);
   local(c,190,130,()=>{
    draw(c,'M-49 39v-83h97v83l-13 1v-67h-69v67Z',shade);
    draw(c,'M-58 -51h116l-3 17H-56Z',timber);
    draw(c,'M-6 -70H6V6H-6Z','#939f8c');
    for(let i=0;i<7;i++)draw(c,'M-7 '+(-26+i*5)+'l14 -4',null,line,1.3);
    draw(c,'M-27 -65l55 -6',null,line,5);oval(c,-29,-65,6,6,'#c8704d',line);
    draw(c,'M-33 32l59 -1 13 21 -81 2Z',paper);
   });
   plank(c,710,163,173,68);
   draw(c,'M705 171l-5 -54h19l-4 54Z','#7a998a');
   oval(c,710,172,29,6,'#779b88',line);
   plank(c,445,383,215,73);
   draw(c,'M349 383l7 -114 181 -3 5 117Z',shade);
   draw(c,'M357 374l6 -96 166 -3 5 99Z','#f3dfb8');
   draw(c,'M367 288q70 24 158 1',null,line,1.6);
   for(const x of [402,484])local(c,x,295,()=>{
    draw(c,'M-26 5l45 -2 4 55 -52 1Z',paper,'#b99467');
    draw(c,'M-6 -4h8l1 13h-7Z',timber);
   });
  }
 }
 const pigment=i=>['#c7b487','#cd6760','#5087ad','#906199'][i||0];
 function paw(c,x,y,r,color){
  local(c,x,y,()=>{c.scale(r,r);oval(c,0,3,6,4,color);
   for(let j=-1;j<=1;j++)oval(c,j*5,j*j*2-4,2,3,color);
  });
 }
 function prop(c,i){
  const color=pigment(i.ink);
  if(i.id==='indigo'){
   draw(c,'M-8 -16H8L9 -8Q22 -6 18 14Q16 22 -16 16Q-21 -6 -9 -8Z','#5688a4');
   draw(c,'M-10 -21h20l1 8h-21Z',timber);
   draw(c,'M-16 -2Q0 2 17 -1l-1 12q-13 4 -32 -1Z',paper);
   oval(c,0,6,5,4,'#427aaa');
   draw(c,'M-13 -5l4 -2',null,'#fff8e2',2.8);
  }else if(i.id==='boat'){
   draw(c,'M-27 -7L-4 -3 7 -21 19 -5 29 -8 15 14 -14 15Z',paper);
   draw(c,'M-27 -7L15 14H-14Z',color);
   draw(c,'M29 -8L15 14 -8 2Z',i.ink?color:'#f1cf99');
   draw(c,'M7 -20L2 -1 17 -6Z','#e8b375');
   draw(c,'M-14 10L11 10',null,paper,1.5);
  }else{
   draw(c,'M-23 -16l45 -2 2 33 -46 3Z',paper);
   draw(c,'M-20 -12l38 -2 1 25 -37 2Z',null,color,1.3);
   if(i.ink)paw(c,0,0,1.2,color);
   else draw(c,'M-17 -10L0 2 17 -12',null,'#b49364');
   if(i.ink&&!i.dry)oval(c,19,14,4,5,color,line);
  }
 }
 function animation(c,art,time,reduced){
  const w=art.world;
  const s=w.s,f=s.flags,t=reduced?0:time;
  if(s.zone===3){
   local(c,445,356,()=>{
    c.rotate(f.flow?t*1.7:0);
    for(let k=0;k<8;k++){
     c.rotate(Math.PI/4);
     draw(c,'M-4 -44L-3 0H3L5 -44Z',shade);
     draw(c,'M-14 -49l27 -1 1 10h-27Z',timber);
    }
    oval(c,0,0,13,13,'#bb7447',line);
    oval(c,0,0,6,6,f.flow?'#a4d5ca':paper,line);
   });
   if(f.flow)for(let i=0;i<10;i++){
    const x=243+(46*i+t*107)%411,y=175+(i*17)%64;
    draw(c,'M'+x+' '+y+'q12 3 22 0l-6 -3',null,'#f9fff3',2);
   }
   if(s.voyage){
    const v=s.voyage,u=v.elapsed/4,x=185+530*u,y=227-Math.sin(u*Math.PI)*41;
    const cargo=v.cargo.slice(1);
    if(cargo.includes('soap'))for(let i=0;i<21;i++){
     const d=(i/21+t*.6)%1;
     oval(c,x-d*105,y-d*42+Math.sin(i*7)*22,3+d*7,3+d*7,'#fffaf0b3',blue);
    }
    oval(c,x,y+29,43,6,'#4d877f55');
    for(let j=0;j<3;j++)draw(c,`M${x-42-j*16} ${y+27+j*5}q10 3 23 0`,null,'#f8f9d9',2);
    local(c,x,y,()=>{c.scale(1.85,1.85);c.rotate(.055*Math.sin(t*8));prop(c,w.item('boat'));
     draw(c,'M-19 -2l8 11m-4 -8l6 8m-3 -6l6 6m-2 -4l5 4',null,'#8561457d',.65);
     draw(c,'M6 2l14 -5',null,'#ffedcd',.9);
    });
    cargo.forEach((id,k)=>art.item(w.item(id),x+(k-(cargo.length-1)/2)*28-12,y-23-(k%2)*10,.78));
   }
  }
  if(s.zone===4){
   const d=time-f.printedAt;
   local(c,190,134+(!reduced&&d>=0&&d<1?Math.sin(d*Math.PI)*28:0),()=>{
    draw(c,'M-38 -2h76v13h-76Z',timber);
    draw(c,'M-33 11h66',null,pigment(+!!f.red+2*!!f.blue),5);
    draw(c,'M-33 1H28m-55 4h15',null,'#fff5c7',1.4);
    for(const x of [-31,31])oval(c,x,5,2,2,'#78573e');
   });
   for(const [x,id] of [[128,'red'],[252,'blue']]){
    oval(c,x,166,14,9,line);oval(c,x,163,13,8,f[id]?pigment(id==='red'?1:2):paper,line);
   }
   local(c,710,111,()=>{
    oval(c,0,0,51,51,'#eee5c8',line);
    c.rotate(time-f.fanAt<3?t*11:0);
    for(let i=0;i<4;i++){
     c.rotate(Math.PI/2);
     draw(c,'M0 0Q-6 -49 17 -42Q51 -22 0 0Z','#87b7ac');
    }
    for(let i=0;i<12;i++){
     c.rotate(Math.PI/6);draw(c,'M0 -49L0 -10',null,'#7d623c8c',1);
    }
    oval(c,0,0,10,10,'#efc57f',line);
    oval(c,-2,-3,4,2,'#fff2cd');
   });
   if(w.inSpot('boat','gallery'))local(c,397,326,()=>{c.scale(.72,.72);prop(c,w.item('boat'))});
   if(w.inSpot('card','gallery'))paw(c,480,327,1.8,pigment(w.item('card').ink));
  }
 }
 window.RaccoonWorkshop={paintBase,prop,animation};
})();
