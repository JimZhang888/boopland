// All artwork in a 600 × 460 pencil sketchbook. "film" draws a separate removable cel.
window.Sketch = (() => {
'use strict';
const ink='#76513f', dark='#563c31', gold='#f5af44', honey='#ffc16b', red='#eb7960', rose='#f5a297', blue='#8fc4cd', teal='#579b98', green='#9aaa63', leaf='#748b52', cream='#fff3d8', white='#fff9e9', sand='#e5b27e', wood='#b97c50', grey='#8c999b', taupe='#af8972';
let c, film, t, pick;
const TAU=2*Math.PI;
function local(x,y,s,fn,a=0,sy=s){c.save();c.translate(x,y);c.rotate(a);c.scale(s,sy);fn();c.restore()}
function fade(a,fn){c.save();c.globalAlpha*=a;fn();c.restore()}
function grad(x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g
}
function paint(p,f,l=ink,w=2.5){
  if(f){
    c.fillStyle=f;c.fill(p);
    if(l && w>=1.7){
      c.save();c.clip(p);c.translate(1,-3);
      c.lineWidth=w*3.7;c.strokeStyle='#94512019';c.stroke(p);
      c.translate(-1,7);c.strokeStyle='#ffffe838';c.stroke(p);c.restore()
    }
  }
  if(l){
    c.strokeStyle=l;c.lineWidth=w;c.stroke(p);
    if(w>=1.6){c.save();c.translate(.75,.68);c.globalAlpha*=.26;c.lineWidth=w*.72;c.stroke(p);c.restore()}
  }
  return p
}
function d(path,...args){return paint(new Path2D(path),...args)}
function line(path,l=ink,w=2.4){return d(path,null,l,w)}
function e(x,y,r,h,...args){const p=new Path2D();p.ellipse(x,y,r,h,0,0,TAU);return paint(p,...args)}
function dot(x,y,r,f=ink){e(x,y,r,r,f,null)}
function b(x,y,w,h,r,...args){const p=new Path2D();p.roundRect(x,y,w,h,r);return paint(p,...args)}
function clip(p,fn){c.save();c.clip(p);fn();c.restore()}
function shadow(x,y,r,h=16){
 local(x,y,r,()=>{let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#814b2852');g.addColorStop(.65,'#8c5a3021');g.addColorStop(1,'#975b2c00');e(0,0,1,1,g,null)},0,h);
 for(let i=0;i<13;i++){const u=(i-6)/7,v=Math.sin(i*45);local(x+u*r,y+v*h*.52,1,()=>line('M-12 1l26 -2','#97582c38',1.4))}
}
function stitch(p,col=cream,w=2){c.save();c.setLineDash([5,5]);line(p,col,w);c.restore()}
function star(x,y,r,f=gold){
 local(x,y,r/20,()=>d('M0 -19 Q4 -4 15 0 Q3 4 0 20 Q-3 4 -15 0 Q-4 -5 0 -19Z',f,'#ab7036',1.5))
}
function heart(x,y,s=1){local(x,y,s,()=>{d('M0 16C-50 -10 -13 -33 0 -15C16 -35 47 -8 0 16Z',red,ink,2.1);line('M-17 -10q1 -6 6 -5',cream,3)},-.16)}
function blush(x,y){
 local(x,y,1,()=>{let g=c.createRadialGradient(0,0,0,0,0,21);g.addColorStop(0,'#f38368ab');g.addColorStop(1,'#f58f7500');e(0,0,21,21,g,null);line('M-7 1l4 -5M0 3l5 -6M7 4l4 -4','#c86d5488',1.5)},0,.68)
}
function face(x,y,s,kind,joy=t>0){
 local(x,y,s,()=>{
   for(const side of [-1,1]){
     local(side*32,0,side,()=>{
       blush(12,13);
       if(joy)line('M-10 2Q-3 -14 10 0',dark,4.6);
       else {e(0,-1,5.6,8,dark,null);dot(-1,-4,1.9,white);line(kind==='cat'?'M-7 -21q5 -4 10 -1':'M-8 -22l11 5',ink,2.4)}
     },0,1)
   }
   if(kind==='duck'){d('M-19 9 Q-14 4 -9 4 Q0 -2 9 4 Q25 9 14 15 Q0 24 -16 15Z',gold,ink,2);line('M-11 11q10 3 23 0',ink,1.5)}
   else{
     if(joy)d('M-11 11Q0 15 11 11C7 34 -6 34 -11 11Z','#d77b6a',dark,2.5);
     d('M-6 5Q0 2 6 5Q0 15 -6 5Z',kind==='bear'?dark:'#ca705e',dark,1.9);
     line('M0 9Q-6 17 -12 10M0 9Q6 17 12 10',dark,2.7)
   }
 })
}
function head(kind,x,y,s=1,a=0,joy=t>0){
 local(x,y,s,()=>{
  const cat=kind==='cat',bear=kind==='bear',duck=kind==='duck',bun=kind==='bun';
  const fur=cat?honey:bear?'#cb9061':duck?'#ffda70':white;
  for(const side of [-1,1]) local(0,0,side,()=>{
    if(cat){
      d('M22 -45Q42 -69 68 -74Q80 -62 68 -7Z',fur);
      d('M36 -44Q49 -58 63 -63L62 -20Z',rose,'#b7714c',1.5)
    }else if(bear){e(55,-42,26,25,fur);e(55,-41,15,15,rose,ink,1.8)}
    else if(bun){
      local(29,-65,1,()=>{e(0,-18,21,57,white);e(1,-22,11,41,'#fbc1ab','#d48d76',1.3)},.22)
    }
  },0,1)
  const p=d('M-68 -16 C-53 -70 42 -76 66 -22Q74 -11 73 0L79 8L74 9Q79 14 80 21L74 19C65 72 -61 74 -74 20L-80 23L-75 11L-80 9L-73 3Z',grad(0,-60,0,53,fur,cat?'#ffce82':fur,cat?'#f6a949':fur));
  clip(p,()=>{
   if(cat){
     d('M-84 12Q-48 49 -19 16Q0 -3 21 16Q45 45 84 12V65H-84Z',cream,null);
     d('M-34 -64Q-24 -8 -18 -65M-9 -66Q0 10 9 -64M18 -69Q26 -12 33 -66M-84 -13Q-26 -14 -84 1M-84 7Q-25 1 -85 20M84 -13Q26 -14 84 1M84 7Q25 1 85 20','#de843f',null)
   }
   if(bear)e(0,17,32,23,'#ffe4bb',null);
   for(let j=0;j<7;j++)local(-47+j*14,-41-10*Math.sin(j/2),1,()=>line('M-3 1l6 -5M2 2l4 -3','#8b57383d',1.5),j*.25)
  });
  if(duck)d('M-22 -50Q-34 -79 -10 -62C-14 -85 8 -76 15 -53','#ffda70');
  if(cat||bun)for(const side of [-1,1])local(0,0,side,()=>line('M58 11l31 -5M60 19l28 7M56 25l21 11',ink,1.7),0,1)
  face(0,3,1,kind,joy)
 },a)
}
function paw(x,y,s=1,a=0){
 local(x,y,s,()=>{d('M-20 3C-22 -21 16 -24 21 -3Q24 12 14 12Q8 18 0 14Q-15 17 -20 3Z',white);line('M-2 14q-5 -6 -3 -12M10 14q-4 -5 -2 -11',ink,1.7)},a)
}
function animal(kind,x,y,s=1,a=0,joy=t>0){
 local(x,y,s,()=>{
  const duck=kind==='duck',fur=duck?'#ffda70':kind==='bear'?'#cd9367':kind==='cat'?honey:white;
  for(let i of [-1,1])e(i*32,94,25,13,duck?gold:fur);
  d('M-40 18C-83 102 -33 104 0 100C48 104 76 88 40 18Z',fur);
  e(0,70,36,28,cream,null);
  if(!duck){d('M-26 43L-61 100L-38 94L-32 102L-9 51Z',teal);e(0,43,59,16,teal);line('M-41 50q28 9 73 -1','#356e68',2)}
  for(let side of [-1,1])local(0,0,side,()=>local(51,57,1,()=>e(0,13,14,27,fur),joy?-2.3:-.62),0,1);
  head(kind,0,0,1,0,joy)
 },a)
}
function tuber(i,x,y,s=1){
 local(x,y,s,()=>{
   for(let j=-1;j<=1;j++) local(0,0,.94,()=>d('M0 0C-2 -29 -39 -50 -15 -53C-27 -92 23 -89 12 -57C38 -51 5 -20 0 0Z',j?green:leaf),j*.65)
   if(i===1){
    d('M-40 20C-42 -22 45 -22 38 22C32 59 5 121 -4 124Q-29 89 -40 20Z','#f99541');
    line('M-37 31l22 4M35 41l-21 5M-24 67l14 2M15 85l-13 3','#b85827',3)
   }else{
    d('M0 89C-86 59 -53 -15 0 -8C61 -16 74 61 8 87L18 104Z',i?white:'#d96765');
    line('M-35 27q2 -13 18 -18','#ffeed490',4)
   }
 })
}
function eraser(ctx,x,y,s=1,a=-.7){
 const prev=c;c=ctx;
 local(x,y,s,()=>{
  d('M0 0L-16 -13V-44L95 -44L111 -29V0Z','#c56859',ink,2);
  b(-16,-52,111,38,6,rose);
  d('M24 0L8 -14V-53H77V-15L93 0Z',teal,ink,2);
  d('M8 -14H77L93 0H24Z','#477e7b',ink,1.8);
  line('M14 -51V-17L28 -3M71 -51V-17L85 -3','#ffd9a5',2);
  line('M-12 -25v-16q0 -6 6 -6h9',cream,3);
  star(43,-33,13,'#ffe5a3');
  line('M-12 -12H8M77 -13H94L106 -1',ink,1.6)
 },a);c=prev
}
function setup(ctx){c=ctx;c.lineJoin='round';c.lineCap='round'}
function cel(fn){const prev=c;setup(film());fn();c=prev}
function scene(ctx,n,progress,choice,make){
 setup(ctx);t=progress;pick=choice;film=make;
 pages[n]()
}
function finish(x,y,s=1){if(t) local(x,y,s*t,()=>heart(0,0))}
function drops(x,y,s=1){if(!t)local(x,y,s,()=>{d('M0 -20Q-21 6 -4 10Q18 13 0 -20Z',blue,ink,2);line('M-5 4l-1 -3',white,2)},.2)}
function tick(x,y,s=1){local(x,y,s,()=>line('M0 0l11 -22M9 8l20 -13M14 18l12 -3','#c98537',4))}

function cloth(x,y,s,f,a){
 local(x,y,s,()=>{
  d('M-44 -32Q-53 -59 -26 -61L47 -54Q59 -52 50 -33L35 58L3 61Q6 43 -17 31L-43 29Z',f);
  stitch('M-40 -45L49 -40');line('M-37 -29L43 -23M23 12l-4 37','#88543255',2.7)
 },a)
}
function apple(x,y,s=1,f=red){
 local(x,y,s,()=>{
  d('M0 -27C-47 -50 -58 16 -19 35Q-9 39 0 35Q9 40 19 35C54 16 51 -46 0 -27Z',f);
  line('M0 -20Q0 -41 -12 -46',ink,4);d('M-1 -33Q4 -57 30 -46Q18 -31 -1 -33Z',green,ink,1.7);
  line('M-28 -6q1 -10 9 -12','#fff5cbad',5)
 })
}
function fish(x,y,s=1){
 local(x,y,s,()=>{
  d('M39 1L68 -26Q60 0 68 26Z',teal);
  d('M-26 -18Q-2 -50 26 -14M-15 21Q4 42 19 18',blue);
  d('M-56 0C-43 -33 4 -39 44 0Q-14 56 -56 0Z',grad(0,-28,0,24,teal,'#a5d1bd',cream));
  line('M-18 -20Q-7 -2 -18 22M0 -9q10 6 0 12M14 -7q10 6 0 12M6 6q10 6 0 12',ink,1.6);
  dot(-33,-4,4,dark);line('M-53 3l9 1')
 })
}
function ground(y=374){shadow(304,y,230,22)}
function sock(x,y,f,pattern){
 local(x,y,1,()=>{
  const p=d('M-59 -101L53 -102L53 35C50 89 -58 131 -92 101Q-132 63 -59 24Z',f);
  clip(p,()=>{e(-105,81,45,52,honey);e(56,55,37,43,honey);if(pattern)pattern()});
  b(-67,-117,130,38,8,honey);stitch('M-60 -91h113',ink,1.6)
 })
}
function balloon(x,y,f,a=0){
 local(x,y,1,()=>{d('M-10 59L9 59L0 43Z',f);d('M0 49C-66 26 -66 -60 1 -60C68 -56 61 23 0 49Z',f);line('M-30 -17q3 -17 17 -24','#fff9e5aa',6);line('M-5 50l10 -1',ink,4)},a)
}
function balance(y,angle,fn){
 ground(y+88);d(`M234 ${y+83}L300 ${y-34}L369 ${y+83}Z`,sand);
 b(211,y+74,178,18,7,wood);
 local(300,y,1,()=>b(-236,-13,472,26,7,'#dfa36a'),angle);
 e(300,y,17,17,gold);dot(300,y,6,ink);
 for(let i of [-1,1]){
  const x=300+i*143,Y=y+i*143*Math.sin(angle);
  local(x,Y,1,()=>{
   d('M-109 -32Q-100 -6 -40 -5H48Q98 -8 109 -32Z',teal);
   b(-116,-42,232,15,7,blue)
  });fn(x,Y-42,i)
 }
}
let variant=0;
// Keep the original variant IDs intact so an old saved stroke always
// erases the same picture. New arithmetic boards have one valid deletion.
const digits=['012345','12','01346','01236','1256','02356','023456','012','0123456','012356'];
const deletions=digits.map(s=>digits.flatMap((t,j)=>
 t.length===s.length-1&&[...t].every(z=>s.includes(z))?[[j,+[...s].find(z=>!t.includes(z))]]:[]));
const sums=[];
for(let a=1;a<=9;a++)for(let b=1;b<=9;b++)for(let c=1;c<=9;c++){
 if(a-b===c)continue;
 const nums=[a,b,c],answers=[];
 for(let i=0;i<3;i++)for(const [replacement,stroke] of deletions[nums[i]]){
  const copy=nums.slice();copy[i]=replacement;
  if(copy[0]-copy[1]===copy[2])answers.push({nums,i,stroke})
 }
 if(answers.length===1)sums.push(answers[0])
}
function equation(id){
 if(id<12)return {nums:[8,3,id%2?6:3],i:0,stroke:id%2?4:1};
 return sums[(id-12)%sums.length]
}
function clockFace(id){
 if(id<12)return [id%2?9:3,6];
 const hour=1+(id-12)%11;
 const spare=[2,3,4,5,6,7,8,9,10].filter(h=>Math.abs(h-hour)>=2);
 return [hour,spare[(id+Math.floor(id/11))%spare.length]]
}
function toppings(id){
 if(id<12)return id%2?[1,3,2,1]:[2,1,1,3];
 const a=id%4,b=(a+1+Math.floor(id/4)%3)%4;
 return [0,1,2,3].map(j=>j===a?3:j===b?2:1)
}
const variations={11:sums.length,15:2,16:33,18:6,19:12};
const pages=[
 // A tuft of striped tail and two ears betray the laundry thief.
 function basket(){
  ground(384);
  d('M107 243Q300 177 493 243L443 326H153Z','#ba7847');
  local(600,0,-1,()=>{const tail=d('M359 251 C397 154 512 168 461 94 C438 64 493 37 516 91 C558 184 441 189 423 264Z',grad(427,90,512,116,'#ffd084',honey,'#f6a143'));
  clip(tail,()=>{line('M454 128l73 -30M442 162l65 21M409 176l36 45','#da813b',14);e(469,72,41,20,cream,null)});if(!t)tick(512,67,.87)},0,1);
  cloth(167,206,1.18,rose,-.58);cloth(410,214,1.17,green,.57);
  e(299,229,76,65,cream);e(298,209,65,16,teal);head('cat',298,194-55*t,1.24,-.12+.2*t);
  d('M112 258L135 359Q151 395 440 372Q460 369 465 344L487 259Z',grad(111,290,489,294,'#cf9058','#ffe0a1','#e7a96a'));
  for(let i=0;i<4;i++)local(300,286+i*23,1,()=>{
   const w=177-i*5;
   line(`M${-w} 0Q0 19 ${w} 0`,'#995727a6',1.9);
   for(let j=-4;j<=4;j++)local(j*37+(i%2?10:-8),8-j*j*.39,1,()=>{line('M-4 -15l-1 14M1 -13v11','#ab67387a',1.5);line('M4 -8q14 -3 25 -1','#fff2cf82',3);line('M5 -4l19 -1','#af682d48',1.4)},-.02*j)
  });
  d('M94 238Q299 256 506 238Q521 239 512 266Q304 290 88 266Q79 241 94 238Z','#f6c67e');
  line('M98 246Q280 266 499 246','#ffedb4',3);
  paw(215,260,1.25,.17);paw(376,261,1.24,-.19);
  finish(414,61);
  cel(()=>{
    d('M183 242Q189 209 199 156Q199 127 229 127Q280 106 335 124Q381 116 394 155L414 242Q351 245 289 248Q237 240 183 242Z',grad(202,120,282,273,'#a6d5ca','#7abcb0','#589993'));
    line('M193 221Q238 219 287 229Q345 223 400 222M218 135Q252 137 264 131M325 128Q351 136 364 132M220 163l-10 47M374 160q14 37 10 55','#397972',2.1);
    stitch('M191 231Q241 229 289 239Q360 233 407 232');
    local(295,188,1,()=>{e(0,7,18,13,cream,null);for(let j=0;j<4;j++)e(j*13-20,-7-8*Math.sin(j*1.05),5,7,cream,null)},-.14)
  })
 },
 function shower(){
  shadow(299,387,206,24);e(300,380,193,22,'#c4e1df','#7cadb0',1.8);
  line('M136 375q50 -14 88 -4M346 391q62 3 111 -12','#fffdf1',4);
  for(let j=0;j<7;j++)for(let i=0;i<3;i++){
   let x=92+j*70+14*Math.sin(i+j),y=54+i*121+(j%2)*38+32*t;
   if(!t&&i>0&&x>123&&x<480)continue;
   local(x,y,1,()=>line('M0 0l-9 23M-15 38l-3 6','#6eabb4',3))
  }
  if(!t)line('M290 52L297 286q0 39 26 29q14 -5 11 -24',ink,8);
  animal('duck',303,252-15*t,1.24,.04-.23*t);
  if(t){tick(410,197);finish(197,172)}
  cel(()=>{
   d('M104 179Q139 57 288 61Q432 52 495 169Q452 149 413 180Q354 150 298 183Q228 153 181 185Q144 159 104 179Z',red);
   d('M181 185Q220 63 288 61L298 183Q228 153 181 185Z',cream);
   d('M413 180Q358 55 288 61Q442 57 495 169Q452 149 413 180Z',cream);
   line('M132 144q21 -37 52 -49','#fff9e5aa',5);dot(289,61,8)
  })
 },
 function harvest(){
  const k=(1+variant)%3, target=variant<6?1:variant%2?2:0;
  const others=[0,1,2].filter(i=>i!==target);
  ground(377);e(309,208,47,48,white);head('bun',305,135,.87,.13-.21*t);
  d('M55 239Q91 215 151 235Q214 212 282 239Q363 207 449 232Q528 208 552 244L536 360Q298 394 62 362Z','#d4a27b');
  for(let i=0;i<3;i++){
   const x=147+i*151;
   e(x,260,65,14,'#956347',null);
   if(i!==k||!t)tuber(i===k?target:variant<6?(i<k?0:2):others[(i-k+3)%3-1],x,231,.97);
   if(i===k&&t)continue;
   const dirt=()=>local(x,264,1,()=>{
    d('M-67 -6Q-17 -29 64 -9Q75 32 64 98Q-13 116 -67 94Z','#d4a27b',null);
    line('M-64 -7Q-15 -30 62 -10M-47 65l11 -3M7 45q8 -13 18 -4M37 17l9 -1M-27 23l4 -2M13 78l7 -3','#935d3c',2);
    e(-31,46,7,4,'#efc292','#966542',1.5)
   });
   if(i===k)cel(dirt);else dirt()
  }
  if(t)tuber(target,147+151*k+(k===1?t*74:0),231-t*32,.97);
  paw(255,231);paw(367,230);finish(406,83)
 },
 function alarm(){
  ground(372);animal('bear',397,235,1.25,.08);drops(503,168);
  local(204,263,1,()=>{
   line('M-62 71l-14 31M62 71l14 31',ink,13);
   e(0,0,111,109,red);e(0,0,96,94,cream);
   for(let i=0;i<12;i++)local(0,0,1,()=>line('M0 -84v10',ink,i%3?2:5),i*TAU/12);
   line('M-41 -29L0 0L48 -51',dark,7);dot(0,0,8,red)
  });
  for(let i of [-1,1]){
   const ringing=variant<6||i===(variant%2?1:-1);
   if(!t&&ringing)local(204+i*141,89,i,()=>tick(0,0,1),.3,1);
   const bell=()=>local(204+i*85,161,1,()=>{
    line('M0 0v21',ink,8);dot(0,-53,8);
    d('M-55 0Q-54 -51 0 -51Q53 -51 55 0Z',gold);b(-61,-8,122,14,5,honey);
    line('M-36 -24q8 -14 20 -15',cream,4)
   },i*.59);
   if(ringing)cel(bell);else bell();
  }
  finish(506,120)
 },
 function egg(){
  ground(383);
  e(302,244,82,94,'#ffda70');
  head('duck',303,213-71*t,1.28,.16-.31*t);
  d('M165 229L211 256L251 217L299 253L346 212L380 249L435 217C476 402 143 450 165 229Z',white);
  for(let i=0;i<6;i++)e(212+i*35,285+17*Math.sin(i*12),7+i,11,'#e6bd89',null);
  for(let i=0;i<5;i++)local(300,316+i*13,1,()=>{
   const w=203-i*13;line(`M${-w} 0Q0 ${50-i*2} ${w} -4`,ink,18);
   line(`M${-w} 0Q0 ${50-i*2} ${w} -4`,i%2?sand:honey,13)
  },Math.sin(i*17)*.08);
  if(!t)tick(434,141);finish(409,96);
  cel(()=>{
   d('M165 229C175 16 389 -20 435 217L380 249L346 212L299 253L251 217L211 256Z',grad(160,120,401,218,'#ffefce',white,'#f2c994'));
   line('M251 217l17 -48l-18 -21l40 -44M346 212l-12 -32l23 -14');
   e(212,180,9,14,'#edc392',null);e(306,145,14,15,'#f6d4a9',null);e(365,127,8,12,'#efbd8a',null)
  })
 },
 function twins(){
  line('M41 65Q300 122 560 62',wood,4);ground(373);
  for(let j=0;j<2;j++){
   let x=185+j*250;
   sock(x,221,blue,()=>face(0,-26,.81,'cat'));
   local(x,91,1,()=>{b(-11,-38,23,77,5,sand);dot(0,0,5,wood);line('M0 12v25')},j?.21:-.18);
   if(j===variant%2)for(let i=0;i<2;i++)cel(()=>local(x,231+i*29,1,()=>{
    d('M-56 -11Q-20 -3 51 -11L50 7Q0 16 -57 8Z',red,ink,1.6)
   }))
  }
  finish(308,193)
 },
 function lunch(){
  ground(368);animal('cat',196,222,1.32,-.13+.24*t);drops(86,191);
  e(408,349,153,35,cream);e(408,344,129,22,'#f7d7a5','#bc8959',2);
  fish(408-126*t,257+8*t,1.53);
  finish(339,131);
  cel(()=>{
   d('M298 177L351 132L525 156L545 322L492 352L296 332Z','#add8e3');
   d('M298 177L485 199L492 352L296 332Z','#90c2d3');
   d('M485 199L525 156L545 322L492 352Z','#6598af');
   fade(.38,()=>fish(408,257,1.53));
   line('M314 237l43 -41M315 266l65 -67M444 336l35 -38M332 164l90 9','#f5ffffce',6);
   line('M420 192l-10 28l12 3l-7 21M517 245l12 8l-21 40','#4f829b',2)
  })
 },
 function fruit(){
  const sign=variant%2?-1:1;
  balance(281,sign*.145*(1-t),(x,y,i)=>{
    for(let j=0;j<2+(i===sign);j++){
     const X=x+(j===2?0:j*83-42),Y=y-(j===2?107:39);
     if(t&&i===sign&&pick===j)continue;
     const draw=()=>apple(t&&i===sign&&j===2?x+pick*83-42:X,t&&j===2?y-42:Y,1.03);
     if(!t&&i===sign)cel(draw);else draw()
    }
  });
  face(300,338,.48,'cat');finish(300,166)
 },
 function float(){
  shadow(301,410,151,17);
  animal('duck',304,259+31*t,.79+.29*t,.12-.14*t);drops(387,236);
  for(let j=0;j<3;j++){
   const X=300+(j-1)*145,Y=j===1?79:113;
   if(t<.99)fade(1-t,()=>balloon(X,Y-t*35,[red,gold,teal][j],(j-1)*.12));
   if(!t)cel(()=>line(`M${X+(1-j)*6} ${Y+49}Q${X} ${204-j*5} ${300+(j-1)*45} 227`,ink,4))
  }
  finish(406,289)
 },
 function midnight(){
  ground(365);
  b(71,116,458,237,38,grad(70,109,73,357,'#547681','#91bcc1'));
  for(let i=0;i<9;i++)star(106+i*48,168+37*Math.sin(i*12),i%2?7:13,cream);
  d('M429 144C339 176 396 295 485 235C423 234 408 190 429 144Z',cream);
  b(44,323,515,46,11,sand);
  animal('cat',242,247,1.02,-.22+.37*t);
  d('M84 285Q173 283 215 308Q332 282 415 285Q497 304 462 381L97 383Z',blue);
  stitch('M103 304Q213 341 313 310Q374 302 405 306');
  for(let j=0;j<5;j++)star(140+j*71,348,12,cream);
  if(t){finish(330,167);return}
  // Bright reading lamp, the moon stays.
  line('M439 112V44',ink,5);
  cel(()=>{
   e(438,199,42,45,'#ffe592');
   d('M331 196L391 91Q437 78 484 90L540 196Z',red);
   b(326,181,218,21,9,'#e7966c');stitch('M391 105Q444 95 483 105');
   for(let i=-1;i<2;i++)line(`M${438+70*i} 245l${i*16} 23`,'#ffd48a',6)
  })
 },
 function thief(){
  const k=(2+variant)%3;
  ground(327);
  for(let j=0;j<3;j++){
   let x=117+j*183;
   e(x,309,89,17,'#f6dfb7');
   if(j===k){
     e(x,272,38,31,honey);head('cat',x,243-t*22,.76,-.13);paw(x-43,298,.74);paw(x+41,298,.74);
     e(x,285,27,28,'#e7a662');
     for(let i=0;i<5;i++)dot(x+15*Math.sin(i*4),284+16*Math.cos(i*4),4)
   }
   const lid=()=>local(x,299,1,()=>{
    e(0,-139,15,15,gold);d('M-80 0Q-86 -137 0 -135Q86 -136 80 0Z',grad(-73,0,95,0,'#85a4ab','#e3ede1','#83a4a9'));
    line('M-63 -49q6 -54 38 -66',white,5);b(-87,-12,174,19,9,teal)
   });
   if(j!==k)lid();else if(!t)cel(lid);else finish(x+57,128)
  }
  for(let i=0;i<3;i++)local(239+(117+k*183-239)*i/2,404-31*i,.69,()=>{
   e(0,4,12,9,wood,null);for(let j=-1;j<=1;j++)e(j*11,-10+4*j*j,4,5,wood,null)
  },k*.72-.72)
 },
 function sum(){
  const formula=equation(variant);
  ground(356);b(42,83,516,263,16,sand);
  b(56,98,488,230,10,'#4e7365');
  for(let j=0;j<4;j++)dot(54+j%2*491,96+(j>>1)*235,4);
  const segment=(x,i,f=white)=>local(x,204,1,()=>line(['M-30 -64h60','M36 -57v50','M36 7v50','M-30 64h60','M-36 7v50','M-36 -57v50','M-30 0h60'][i],f,10));
  formula.nums.forEach((digit,j)=>{
   for(const stroke of digits[digit]){
    const draw=()=>segment([124,295,474][j],+stroke);
    if(j===formula.i&&+stroke===formula.stroke)cel(draw);else draw();
   }
  });
  line('M194 205h31M366 194h42M366 216h42',white,9);
  b(234,315,67,13,3,white);head('bun',122,378-14*t,.66,-.13);paw(170,391,.85);
  finish(256,351)
 },
 function cage(){
  ground(387);
  line('M86 357L80 179Q82 65 301 59Q510 63 517 180L514 357',wood,11);
  e(300,52,26,26,null,ink,6);
  line('M95 175H504M90 320H507',wood,7);
  if(!t)animal('duck',301,246,.86,-.13);
  for(let i=0;i<5;i++){
   const x=162+i*69;
   const rod=()=>{line(`M${x} ${94-14*(2-Math.abs(i-2))}V351`,ink,16);line(`M${x} ${94-14*(2-Math.abs(i-2))}V351`,sand,10)};
   if(!i||i===4)rod();else if(!t)cel(rod);else if((pick===0?2:0)===i-1)rod()
  }
  b(67,340,465,46,12,wood);b(62,333,477,22,8,sand);
  if(t)animal('duck',301+(pick?1:-1)*96*t,246-100*t,.86,-.13+.26*t);finish(301+(pick?1:-1)*188,98)
 },
 function panda(){
  ground(378);e(294,315,146,78,'#69605b');
  for(let i of [-1,1])e(300+i*133,128,54,56,'#635550');
  e(300,235,186,148,white);
  for(let i of [-1,1]){
   const x=300+i*74;
   local(x,211,1,()=>{
    e(0,0,50,64,'#5f554e');if(t)line('M-19 3Q0 -26 18 2',white,6);else {dot(0,0,14,white);dot(0,0,9,dark)}
   },-.48*i);
   blush(x+32*i,271);
   cel(()=>local(x,211,1,()=>{
    d('M-63 19C-95 -4 -77 -42 -48 -44C-40 -94 12 -89 20 -67C63 -82 88 -38 68 -16C99 18 61 54 44 50C39 84 -10 93 -27 65C-59 85 -87 43 -63 19Z','#e7f2ed','#72a1a6');
    e(-11,-31,23,24,'#eef8ee','#80afb3',2);e(31,9,19,17,'#eef8ef','#80afb3',2);
    line('M-25 -34l5 -9M22 6l5 -6',white,5)
   }))
  }
  d('M282 265Q300 253 318 265Q301 294 282 265Z',dark);
  line(t?'M300 278Q281 304 264 283M300 278Q319 304 336 283':'M300 278V292',dark,4);
  e(120,309,17,16,'#dfeeee','#6e9da5',2);e(483,89,14,13,'#f5fffb','#71a5af',2);
  finish(480,85)
 },
 function slope(){
  ground(365);
  d('M245 357L295 253L349 357Z',teal);
  const a=(t-.5)*.84;
  local(295,250,1,()=>{b(-232,-10,464,20,5,sand);line('M-215 0h125M108 1h96','#b68355',2)},a);
  e(295,250,11,11,gold);
  local(295,250,1,()=>local(-128+248*t,-53,1,()=>{
   line('M37 -22l-9 -38M57 -28l18 -29',ink,4);dot(27,-61,7);dot(75,-59,7);
   d('M-94 38Q-20 20 10 5Q47 -66 80 -19Q96 24 61 43L-74 43Z','#c5ce86');
   face(56,0,.45,'cat');e(-26,-6,51,51,red);
   line('M-6 22C-55 45 -75 -37 -28 -39C13 -39 6 13 -21 8Q-41 5 -28 -15',cream,6)
  }),a);
  apple(493,318,.89);
  cel(()=>{
   d('M386 216L446 193L447 356L386 356Z',grad(387,230,444,350,'#dfab79',wood));
   line('M397 243l2 81M431 225v59M408 271l1 71','#965631',1.6);e(417,313,6,16,null,'#965631',1.6)
  });
  finish(433,134)
 },
 function portrait(){
  ground(367);
  for(let i of [-1,1]){
   const x=300+i*131;
   b(x-124,94,248,270,12,sand);b(x-110,108,220,240,6,cream);
   head('cat',x,229,1.13,t*i*.2);
   if(i===(variant>=12&&variant%2?-1:1))cel(()=>local(x-49,157,1,()=>{
     d('M0 0Q-69 -43 -43 24Q-22 35 0 0Q54 51 49 -14Q45 -36 0 0Z',red);e(0,0,11,15,rose)
   },-.26));
   else cel(()=>local(x,260,1,()=>d('M0 -5C-31 -37 -44 16 -68 -6Q-60 30 0 8Q60 30 68 -6C44 16 31 -37 0 -5Z','#624a3d')))
  }
  finish(302,66)
 },
 function time(){
  ground(393);
  const [hour,extra]=clockFace(variant);
  e(291,223,175,176,teal);e(291,223,156,158,white);
  for(let j=0;j<12;j++){
   local(291,223,1,()=>{
    const l=j*TAU/12;
    local(0,-131,1,()=>{c.font='bold 27px Georgia';c.fillStyle=dark;c.textAlign='center';c.fillText(j||'12',0,9)},-l)
   },j*TAU/12)
  }
  const arm=(j,length)=>local(291,223,1,()=>{d(`M-6 0L-5 -${length-12}H-13L0 -${length}L13 -${length-12}H5L6 0Z`,gold)},j*TAU/12);
  arm(0,114);arm(hour,85);cel(()=>arm(extra,89));
  e(291,223,12,12,red);
  head('duck',469,318-t*31,.8,.25-.33*t);finish(509,219)
 },
 function water(){
  ground(370);
  animal('cat',444,246,.96,.09-.22*t);drops(540,212);
  d('M85 94H211L189 165H107Z',blue);e(147,95,65,15,teal);
  const pipe='M149 154V249H282V173H379V226';
  line(pipe,ink,48);line(pipe,'#cee1d8',43);line(pipe,t?blue:'#fff2d9',28);
  line('M148 143v56',blue,27);
  for(let [x,y,a] of [[149,209,0],[282,211,Math.PI]])cel(()=>local(x,y,1,()=>{
   d('M-34 -27L33 -27L25 26L-26 26Z',wood);
   b(-38,-29,76,14,5,sand);line('M-18 4l6 -2M6 13l4 -4M2 -6l4 1')
  },a));
  if(t){line('M379 220v106',blue,24);line('M370 316l-23 -17M390 315l14 -18',teal,4)}
  d('M266 324H463Q449 368 414 367H304Z',red);e(365,323,99,10,t?blue:'#b97048');
  finish(514,163)
 },
 function spots(){
  ground(386);
  for(let j=0;j<6;j++)local(298,254,1,()=>line('M100 0l53 -4l20 16',dark,8),j*TAU/6);
  line('M270 102l-31 -51M326 102l31 -51',ink,6);dot(238,49,9);dot(358,49,9);
  e(299,147,83,71,dark);e(299,120,61,38,cream);face(298,113,.87,'cat');
  for(let i of [-1,1])local(299,166,i,()=>{
   d('M0 0C134 -89 202 194 8 218Z',red);
   line('M34 2q45 -9 66 43','#ffd496',5)
  },-i*.21*t,1);
  for(let i=0;i<6;i++){
   const s=i<3?1:-1,h=i%3,x=299+s*(h===1?83:51),y=207+h*65;
   const spot=()=>local(299,166,1,()=>e(x-299,y-166,21,22,dark),-s*t*.21);
   const side=variant>=12&&variant%2?-1:1;
   if(h===variant%3&&s===side)cel(spot);else if(h!==variant%3)spot()
  }
  finish(445,103)
 },
 function pizza(){
  ground(390);e(288,221,186,185,cream);e(288,221,168,168,'#df9852');e(288,221,150,151,'#ffdb81');
  for(let i=0;i<4;i++)local(288,221,1,()=>{
   line('M0 0L166 0',ink,3);
   d('M97 90q-32 -3 -22 -31Q99 60 97 90Z',green);
   for(let j of [30,66,108])dot(j,45+8*Math.sin(j),4,'#df9141')
  },i*TAU/4);
  const counts=toppings(variant);
  let index=0;
  counts.forEach((count,i)=>{
   for(let j=0;j<count;j++){
    const draw=()=>local(288,221,1,()=>{
     const [x,y]=count===1?[61,65]:[[38,97],[101,37],[39,36]][j];
     e(x,y,24,24,red);e(x-6,y-8,4,4,rose,null);dot(x+5,y+6,3,rose)
    },i*TAU/4);
    if(count===1)draw();else if(!t)cel(draw);else if(!pick.includes(index))draw();
    if(count>1)index++
   }
  });
  head('bear',475,336,.7,.14-.21*t);finish(534,278)
 },
 function strings(){
  const k=variant<6?(variant%2?0:2):[2,0,1][variant%3];
  ground(375);
  const cords=['M130 289C63 194 487 239 470 124','M300 289C426 238 176 185 301 124','M471 289C545 210 129 204 130 124'];
  for(let j=0;j<3;j++){
   line(cords[j],cream,14);line(cords[j],j===1?teal:wood,6);
   const x=130+j*170;
   if(j===k)head('cat',x,87,.66);else head(j?'duck':'bear',x,88,.63);
   paw(x,129,.57);
   b(x-62,286,124,88,9,[green,blue,honey][j]);b(x-68,281,136,27,5,[green,blue,honey][j]);
   const label=()=>local(x,331,1,()=>{b(-26,-25,52,50,8,white);line('M-13 -4q12 -23 21 -6q5 11 -8 13v4',ink,4);dot(0,16,3)});
   if(j===2-k){fish(x,332,.4);cel(label);if(t)finish(x+65,269)}
   else label()
  }
 },
 function squares(){
  ground(359);
  const sticks=[];
  for(let j=0;j<3;j++)for(let i of [0,1])sticks.push([150+j*149,151+i*149,0]);
  for(let i=0;i<4;i++)sticks.push([76+i*149,225,Math.PI/2]);
  sticks.forEach(([x,y,a],i)=>{
   const draw=()=>local(x,y,1,()=>{
    b(-71,-10,142,20,8,sand);line('M-49 -4h84','#ffe9ae',2);dot(-60,0,5,wood);dot(59,0,5,wood)
   },a);
   if(i===7||i===8)draw();else if(!t)cel(draw);else if(pick!==i-(i>6?2:0))draw()
  });
  head('duck',295,91,.69,-.15);paw(244,142,.71);paw(344,142,.71);finish(402,61)
 },
 function market(){
  const s=variant%2?-1:1;
  balance(306,s*.124*(1-t),(x,y,i)=>{
   if(i!==s){apple(x-40,y-40);apple(x+40,y-40);return}
   const items=[[-42,-102],[-72,-30],[0,-30],[72,-30],[39,-85]];
   items.forEach(([dx,dy],j)=>{
    const draw=()=>j===0?apple(x-42,y-100):orange(x+dx,y+dy);
    if(!t)cel(draw);
    else if(!pick.includes(j)){if(pick.includes(0))draw();else if(!j)apple(x,y-107);else orange(x+([1,2,3,4].filter(v=>!pick.includes(v)).indexOf(j)?34:-34),y-30)}
   })
  });
  function orange(x,y){e(x,y,29,29,gold);line(`M${x-9} ${y-21}l18 3`,leaf,4)}
  b(179,23,242,101,13,cream);apple(222,80,.77);
  line('M273 67h33M273 81h33',ink,4);orange(344,77);orange(390,77);face(298,360,.52,'bear');finish(498,123)
 },
 function missing(){
  ground(369);
  local(300,0,1,()=>{
   d('M-161 142L162 142L201 337L-201 337Z','#dfba8c');
   b(-225,328,450,45,9,sand);b(-183,370,35,42,3,wood);b(155,370,35,42,3,wood)
  });
  e(301,196,63,62,cream);e(306,185,68,14,teal);head('cat',304,144-25*t,1.25,.13-.29*t);
  d('M95 249Q134 196 303 212Q457 172 502 253Z',cream);
  b(77,235,448,117,16,teal);
  b(91,245,418,92,14,'#45716c');
  local(134,267,1,()=>{
   d('M0 0L138 8L169 19L138 27L-2 20Z',gold);d('M138 8L169 19L138 27Z',cream);line('M157 15l10 4',ink,4)
  });
  for(let j=0;j<7;j++)local(182+19*j,314+6*Math.sin(j*2),1,()=>line('M0 0l5 -3',rose,5));
  eraser(c,349,317-t*90,1.16,-.03-.2*t);
  paw(170,232,1.4,.18);
  if(!t)cel(()=>local(408,264,1,()=>{
    d('M-86 -49Q-33 -127 42 -61Q94 -28 79 38Q43 92 -78 58Z',honey);
    line('M-50 -30l35 10M-49 -4l28 5','#df853c',10);paw(4,34,2.62,.02)
  }));
  finish(442,88)
 }
];
return {scene,eraser,variations,clockFace,equation,toppings,setVariant(n){variant=n}};
})();




