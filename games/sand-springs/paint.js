'use strict';
const ink='#63503f', paper='#fcf2df', tau=Math.PI*2;
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
function sheet(scale=2){
  const tile=document.createElement('canvas');
  tile.width=WIDTH*scale; tile.height=HEIGHT*scale;
  const c=tile.getContext('2d');
  c.scale(scale,scale);
  c.lineCap=c.lineJoin='round';
  return c;
}
function path(c,d,fill,line=ink,w=1.3){
  const p=typeof d==='string'?new Path2D(d):d;
  if(fill){ c.fillStyle=fill; c.fill(p); }
  if(line){ c.lineWidth=w; c.strokeStyle=line; c.stroke(p); }
}
function oval(c,x,y,a,b,color,line=null,w=1.1,angle=0){
  const p=new Path2D();
  p.ellipse(x,y,a,b,angle,0,tau);
  path(c,p,color,line,w);
}
function line(c,x,y,u,v,color,w=1){
  c.strokeStyle=color; c.lineWidth=w;
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}
function at(c,x,y,s,draw,rotation=0){
  c.save();c.translate(x,y);c.rotate(rotation);c.scale(s,s);draw();c.restore();
}
function randomSeries(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function grain(){
  const g=sheet(),r=randomSeries(555);
  const pix=g.createImageData(840,1080);
  for(let i=0;i<pix.data.length;i+=4){
    const n=r();
    pix.data[i]=pix.data[i+1]=pix.data[i+2]=n>.54?255:32;
    pix.data[i+3]=r()*12;
  }
  g.putImageData(pix,0,0);
  return g.canvas;
}
const texture=grain();

function cactus(c,x,y,scale,flip=1){
  at(c,x,y,scale,()=>{
    c.scale(flip,1);
    path(c,'M-8 1 Q-8 -5 -9 -21 Q-31 -22 -29 -43 C-28 -52 -19 -51 -19 -44 Q-19 -31 -9 -33 L-10 -59 C-11 -74 9 -75 10 -60 L10 -41 Q20 -40 19 -56 C20 -64 28 -63 29 -57 Q31 -31 10 -31 L9 0Z','#90a875','#575e46',1.6);
    path(c,'M2 -66 C9 -52 2 -19 7 -2 L0 -2 Q4 -50 -3 -67 M-27 -43 Q-23 -27 -10 -28 Q-29 -27 -27 -43','#718f60',null);
    path(c,'M-4 -58 Q-3 -34 -4 -7 M-24 -43 Q-24 -33 -18 -32 M24 -53 Q24 -46 20 -42',null,'#ced39a',2);
    for(let j=0;j<5;j++)for(const i of [-6,3])path(c,'M'+i+' '+(-13-j*10)+' l-1 -3 m1 3 l2 -2',null,'#51634b',.9);
    path(c,'M-3 -67 C-18 -72 -13 -78 -7 -76 Q-5 -85 -1 -76 C6 -81 8 -72 -3 -67Z','#e88462');
    oval(c,-5,-71,3,2,'#ffd27d');
    path(c,'M-9 -54 l-4 -4 M10 -21 l4 -3 M-10 -11 l-3 -1 M29 -48 l3 -2',null,'#575e46');
  });
}
function desert(c,level){
  const x=level.taps[0]<185 && level.taps.length===1 ? 337:74;
  oval(c,x<200?363:54,35,21,20,'#f4c679');
  path(c,'M13 90 Q69 49 108 61 Q160 80 256 53 Q315 38 405 74 L406 94Z','#f6dfb6',null);
  path(c,'M9 82 Q58 62 106 70 Q192 92 265 68 Q334 56 410 80 L409 103 L11 97Z','#ecc693',null);
  for(const [xx,y,s] of [[26,64,.54],[244,61,.72],[374,54,.4]])at(c,xx,y,s,()=>{
    path(c,'M-19 0 Q-15 -5 -9 -5 Q0 -17 10 -6 Q24 -7 28 0Z','#fff9eb','#d1bb93');
  });
  at(c,x<200?118:286,26,1,()=>path(c,'M0 0 Q5 -2 8 3 Q10 -3 16 -3 M23 7 Q26 6 28 9 Q31 4 35 5',null,'#a08869',1.1));
  const spot = [x,214,360,48].find(a=>level.taps.every(b=>Math.abs(b-a)>82));
  cactus(c,spot,92,.87);
  cactus(c,spot+32,94,.48,-1);
}
const edge='M9 100 Q11 86 24 85 C89 80 110 92 165 86 Q231 78 262 85 C302 91 352 81 398 86 Q413 88 411 108 L413 242 Q411 318 413 391 L410 510 Q411 530 393 530 L295 528 Q202 533 34 530 Q9 532 10 512 L8 401 Q11 321 8 250Z';
function strata(c,id){
  const r=randomSeries(831+id*71);
  path(c,edge,'#edc38a','#a5784f',1.5);
  c.save();c.clip(new Path2D(edge));
  path(c,'M0 75 H420 L420 151 C285 129 184 203 0 172Z','#f6d8a1',null);
  path(c,'M-6 93 Q110 103 220 94 T424 96',null,'#fbe4b6',10);
  path(c,'M0 234 C130 278 221 157 435 221 L426 258 C264 212 128 297 0 254Z','#e9b981',null);
  path(c,'M0 360 Q67 333 195 371 T420 366 L420 540 L0 540Z','#e5ae76',null);
  path(c,'M0 372 Q75 345 196 381 T432 370 M0 395 Q77 370 202 401 T420 388',null,'#efc18a',3);
  path(c,'M0 465 C85 480 266 394 422 469 L422 520 Q332 500 226 515 T0 520Z','#eab880',null);
  for(let i=0;i<1550;i++){
    const x=r()*420,y=r()*540;
    oval(c,x,y,.35+r()*1.2,.35+r()*.75,r()<.54?'#b377444a':'#fff2be9c',null,1,r()-.5);
  }
  for(let i=0;i<44;i++){
    at(c,r()*420,84+r()*448,.5+r()*.7,()=>{
      path(c,'M-4 0 Q-1 -6 2 -4 L5 -1 Q4 2 -4 0Z','#e3ae71','#bd8755',.8);
      line(c,-2,-2,1,-3,'#ffe1ab',1.2);
      oval(c,9,1,1.8,1.2,'#b1795288');
    },r()-.5);
  }
  for(const [x,y,a] of [[44,178,-.3],[385,391,.72],[158,490,.32],[288,310,-.15]]){
    at(c,x+(r()-.5)*47,y+(r()-.5)*71,.8+r()*.4,()=>{
      path(c,'M-3 11 Q-22 -1 -14 -6 Q-14 -12 -7 -10 Q-3 -16 3 -11 Q13 -13 13 -7 Q20 -2 3 11Z','#f4d49d77','#c88e59',.95);
      path(c,'M0 10 L-11 -5 M0 8 L-4 -8 M2 8 L4 -8 M3 8 L11 -5',null,'#cf995f',1);
    },a);
  }
  c.restore();
}
function grass(c,x,y,s){
  at(c,x,y,s,()=>{
    path(c,'M-17 1 L-4 0 Q-15 -9 -13 -14 L-2 -4 Q-5 -18 1 -22 L2 -6 Q7 -16 15 -14 L6 -2 L15 -4 L11 1','#a5a95f','#797441',1.2);
    path(c,'M-25 1 Q-20 -6 -14 1 M-10 2 Q-6 -4 1 2','#e2ad76','#946944');
  });
}
function faucet(c,x){
  at(c,x,62,1,()=>{
    if(x<160)c.scale(-1,1);
    path(c,'M-66 25 L-66 -11 Q-66 -31 -47 -31 L-9 -31 Q8 -31 8 -12 L8 -5 H-9 V-10 Q-9 -16 -16 -16 L-43 -16 Q-49 -16 -49 -9 L-49 25Z','#82aaa1',ink,1.8);
    path(c,'M-62 25 V-11 Q-62 -27 -47 -27 L-7 -27 Q3 -26 4 -13',null,'#d7e4bb',3.4);
    path(c,'M-52 21 V-12 Q-52 -19 -43 -19 L-16 -19 Q-6 -20 -6 -10',null,'#55796e',2);
    path(c,'M-70 25 L-70 13 Q-56 11 -46 13 L-45 25Z M-68 6 V-1 L-47 -1 L-47 6Z M-12 -9 Q-1 -11 11 -9 L12 -1 Q-1 1 -12 0Z','#d8ab66',ink,1.6);
    path(c,'M-67 16 L-58 15 M-66 2 L-60 2 M-9 -6 L2 -6',null,'#ffe2a4',2);
    path(c,'M-35 -28 V-43 H-28 V-29 M-42 -33 L-22 -34 L-23 -14 Q-33 -12 -42 -14Z','#e6b76e');
    path(c,'M-40 -39 C-54 -34 -51 -49 -42 -46 Q-32 -43 -21 -46 C-13 -48 -12 -36 -21 -38 Q-30 -40 -40 -39Z','#d46a4d',ink,1.5);
    line(c,-45,-43,-38,-42,'#ffa681',1.5);
    oval(c,-32,-24,6,6,'#fff1ca',ink);
    path(c,'M-32 -28 Q-39 -21 -32 -20 Q-26 -21 -32 -28','#459db2',null);
    grass(c,-77,25,.68);
    path(c,'M-80 27 Q-78 18 -69 21 Q-65 12 -57 17 L-52 22 Q-44 18 -39 27Z','#cb905e','#926642');
    line(c,-65,19,-61,18,'#f6cd91',1.6);
  });
}

function boulder(c,[x,y,u,v,r],i){
  const len=Math.hypot(u-x,v-y),rot=Math.atan2(v-y,u-x);
  at(c,(x+u)/2,(y+v)/2,1,()=>{
    const l=len/2, a=l+r;
    const d=new Path2D();
    d.moveTo(-l,-r); d.quadraticCurveTo(l*.32,-r-1,l+2,-r);
    d.bezierCurveTo(a+2,-r*.9,a+1,r*.65,a-r*.45,r*.85);
    d.quadraticCurveTo(l-1,r+1,-l,r);
    d.bezierCurveTo(-a-2,r,-a-1,-r*.94,-l,-r);d.closePath();
    c.save(); c.translate(1,3);path(c,d,'#76533347',null);c.restore();
    path(c,d,['#a49d8d','#b2aa99','#a89f92'][i%3],'#645c51',1.65);
    c.save(); c.clip(d);
    path(c,`M${-a} 0 L${-l-r*.45} ${.53*r} L${l*.5} ${.48*r} L${a-.23*r} ${.13*r} L${a} ${-r} V${r} H${-a}Z`,'#817d74',null);
    path(c,`M${-a+3} -1 Q${-a+5} ${-r+3} ${-l} ${-r+3} L${l+3} ${-r+3} L${l-3} ${-r+6} L${-l} ${-r*.35}Z`,'#d9cbb5',null);
    path(c,`M${-l+7} ${r} l-3 -8 l6 -4 m-6 4 l-5 -3 M${l} -4 l-4 -5 l2 -6`,null,'#736859',.85);
    for(let j=-l;j<l+5;j+=16)line(c,j,4,j+3,2,'#786d6080',1);
    c.restore();
  },rot>Math.PI/2||rot<-Math.PI/2?rot+Math.PI:rot);
}
function shell(c,x,y,exit,second){
  at(c,x,y,1,()=>{
    const base=second?'#d49bce':'#77b8b4';
    const dark=second?'#824e72':'#326762';
    oval(c,0,0,21,20,base,ink,1.6);
    if(second)for(const dx of [-4,4])oval(c,dx,-15,2,2,'#fff6e0',dark,.75);
    path(c,'M-14 14 C-37 -20 23 -30 14 0 C11 14 -11 10 -7 -3 C-5 -10 6 -7 4 0',null,'#ffedd5',4);
    path(c,'M-13 16 C-35 -17 22 -29 12 -1 C9 9 -8 9 -6 -2 Q-4 -8 1 -4',null,dark,2);
    oval(c,0,3,10,10,dark);
    path(c,'M0 -3 V8 M-5 4 L0 9 L5 4',null,'#fff9d9',2.4);
    at(c,0,exit?25:-26,1,()=>path(c,'M-7 -3 L0 3 L7 -3',null,dark,3));
  });
}
