'use strict';
const ink=['#aa402e','#236882','#875722','#50683a'];
const paint=['#da5941','#519ab2','#ebb242','#88a55c'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const TAU=Math.PI*2;
const images={};
let cooked;
const ready=Promise.all(['pot','friends','bites'].map(name=>{
  const img=images[name]=new Image();
  img.src=name+'.webp';
  const decoded=img.decode();
  window.BooplandLoader?.waitFor(decoded);
  return decoded;
}));
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
let width,height,R,vertical,cache;
function layout(){
  width=canvas.clientWidth;height=canvas.clientHeight;
  vertical=width<height*1.04;
  R=vertical?Math.min(width*.366,height*.254):Math.min(width*.24,height*.405);
  const dp=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(width*dp);
  canvas.height=Math.round(height*dp);
  ctx.setTransform(dp,0,0,dp,width*dp/2,height*dp/2);
  cache=null;
}
function origin(i){
  return {x:(i%2?1:-1)*(vertical?.816:1.625),y:(i<2?1:-1)*(vertical?1.52:.61)};
}
function disk(x,y,r,fill,stroke,l=1){
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke()}
}
function label(str,x,y,color,size,max=R,outline=false){
  ctx.font='700 '+size+'px "Segoe UI", "Microsoft YaHei", sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(outline){ctx.strokeStyle='#fff9e7';ctx.lineWidth=4;ctx.strokeText(str,x,y,max)}
  ctx.fillStyle=color;ctx.fillText(str,x,y,max);
}
function stroke(x,y,X,Y,color,w){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
}
function bite(type,x,y,w){
  ctx.drawImage(images.bites,type*160,0,160,160,x-w/2,y-w/2,w,w);
}
function broth(time){
  const r=R;
  if(!cache){
    const scale=canvas.width/width;
    cache=document.createElement('canvas');
    cache.width=Math.ceil(r*2.72*scale);cache.height=Math.ceil(r*2.48*scale);
    const c=cache.getContext('2d');
    c.shadowColor='#72431344';c.shadowBlur=r*.041*scale;c.shadowOffsetY=r*.035*scale;
    c.drawImage(images.pot,0,0,cache.width,cache.width/1.108);
  }
  ctx.drawImage(cache,-1.36*r,-1.22*r,r*2.72,r*2.48);
  const t=reduced.matches?0:time;
  for(let i=0;i<55;i++){
    const a=i*2.4+Math.sin(i+t*.67)*.15,p=(t*(.5+i%4*.11)+i*.611)%1;
    const d=(.15+.81*Math.sqrt((i*.381)%1))*r,x=Math.sin(a)*d,y=Math.cos(a)*d-p*r*.04;
    const b=(.012+.009*(i%4))*r*Math.sin(Math.PI*p);
    disk(x,y,b,'#fff5a82a','#fff7ca83',Math.max(.7,.006*r));
    disk(x-b*.35,y-b*.38,b*.27,'#fffde2bd');
    if(p>.89)disk(x,y,(p-.89)*r*.7,null,'#ffe8a45e',1);
  }
}
function steam(t){
  if(reduced.matches)return;
  for(let i=0;i<7;i++){
    const p=(t*.48+i*.718)%1,x=Math.sin(i*6.6+4)*R*.87,y=R*(Math.cos(i*2.4)*.59-p*.58);
    ctx.globalAlpha=.18*Math.sin(Math.PI*p);
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.bezierCurveTo(x-R*.13,y-R*.13,x+R*.16,y-R*.17,x+Math.sin(t*3+i)*R*.1,y-R*.37);
    ctx.lineWidth=.043*R;ctx.strokeStyle='#fff9e2';ctx.stroke();
  }
  ctx.globalAlpha=1;
}
function mark(x,y,size,state){
  const ok=state==='ready';
  disk(x,y,size,ok?'#4a733e':'#623a2f','#fff6d6',Math.max(1,R*.009));
  if(ok){
    stroke(x-size*.48,y,x-size*.12,y+size*.36,'white',size*.23);
    stroke(x-size*.12,y+size*.36,x+size*.5,y-size*.42,'white',size*.23);
  }else{
    for(let i of [-1,1])stroke(x-size*.38,y-size*.38*i,x+size*.38,y+size*.38*i,'#fff6df',size*.23);
  }
}
// Reuse the painted texture as a mask for the warmer, cooked beef.
function plate(f,state,r){
  if(f.type!==0||state==='raw'){bite(f.type,0,0,r*(f.type===1?1.58:1.92));return}
  if(!cooked){
    cooked=document.createElement('canvas');cooked.width=cooked.height=160;
    const c=cooked.getContext('2d');
    c.drawImage(images.bites,0,0,160,160,0,0,160,160);
    c.globalCompositeOperation='source-atop';c.fillStyle='#efa9715c';c.fillRect(0,0,160,160);
  }
  ctx.drawImage(cooked,-.96*r,-.96*r,r*1.92,r*1.92);
}
function ripple(x,y,age){
  if(age<0||age>.42||reduced.matches)return;
  const u=age/.42;
  ctx.save();ctx.translate(x*R,y*R);ctx.globalAlpha=(1-u)*.85;
  disk(0,0,(.097+.167*u)*R,null,'#ffecbe',R*.011);
  for(let i=0;i<5;i++){
    const a=i*TAU/5,d=(.08+.18*u)*R;
    disk(Math.cos(a)*d,Math.sin(a)*d-.085*R*Math.sin(u*Math.PI),R*(.02+.007*Math.cos(i)), '#ffeaaa','#fff2cf');
  }
  ctx.restore();
}
function ingredient(f,time){
  const state=texture(f),t=reduced.matches?0:time,phase=f.spin+t*3.8;
  const x=f.x*R,y=f.y*R,r=R*.205;
  const scale=reduced.matches?1:limit((time-f.birth)*7,.1,1);
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ctx.save();ctx.rotate(.43*Math.sin(f.spin+t*1.4));
  const roll=reduced.matches?0:Math.pow(Math.max(0,Math.sin(f.spin+t*1.77)),8);
  ctx.scale(1+.025*Math.sin(phase),.97+.048*Math.cos(phase)-.19*roll);
  ctx.translate(0,.018*R*Math.sin(phase));
  ctx.beginPath();ctx.ellipse(0,r*.26,r*.93,r*.68,0,0,TAU);
  ctx.fillStyle='#84381726';if(f.type!==3)ctx.fill();
  if(state==='raw')ctx.globalAlpha=.77;
  if(state==='burnt')ctx.globalAlpha=.55;
  plate(f,state,r);
  ctx.restore();
  if(state==='hot'){
    label('!',r*.63,-r*.55,'#9a2c20',Math.max(15,r*.91),r,true);
  }else if(state==='burnt'){
    disk(0,0,r*.92,'#4b2a2399');
    mark(r*.61,-r*.62,Math.max(7,r*.37),state);
  }else{
    const ok=state==='ready',p=ok?(f.end-f.age)/(f.end-f.cook):f.age/f.cook;
    if(ok)disk(0,0,r,null,'#fffbdc',Math.max(2,r*.108));
    ctx.beginPath();ctx.arc(0,0,r,-Math.PI/2,TAU*p-Math.PI/2);
    ctx.strokeStyle=ok?'#79a548':'#ffe3ab';ctx.lineWidth=Math.max(1.3,r*(ok?.085:.065));ctx.stroke();
    if(f.dipping){
      for(let i=0;i<3;i++){
        const q=reduced.matches?.5:(time*2+i*.34)%1;
        disk((-1.05+.22*i)*r,(-.45-.57*q)*r,r*(.09+.07*q),'#fff4c1','#ac5733',1.3);
      }
    }
    if(ok)mark(r*.66,-r*.68,Math.max(7,r*.4),state);
  }
  ctx.restore();
}
function sticks(i,from,p,grip,opacity){
  const dx=p.x-from.x,dy=p.y-from.y,d=Math.hypot(dx,dy);
  if(d<.08)return;
  ctx.save();ctx.translate(p.x*R,p.y*R);ctx.rotate(Math.atan2(dy,dx));
  ctx.globalAlpha=opacity;
  const len=Math.min(d*R,1.59*R),w=Math.max(2.7,R*.032);
  ctx.translate(0,w*.33);
  for(const sign of [-1,1]){
    const a=sign*w*1.36,b=sign*w*(grip?1.25:2.45);
    stroke(-len,a,0,b,'#683f28',w*1.18);
    stroke(-len,a,0,b,'#f2bf7b',w*.69);
    stroke(-len,a,-len*.63,a+(b-a)*.37,paint[i],w*.92);
    for(let n of [.72,.78])stroke(-len*n,a+(b-a)*(1-n),-len*(n-.018),a+(b-a)*(1-n),'#ffe4a7',w);
  }
  ctx.restore();
}
function guest(g,k,preview,clock){
  const {i,flight,notice}=g,o=origin(i),x=o.x*R,y=o.y*R;
  const ago=flight?k.time-flight.at:10,s=Math.min(.705*R,180);
  const face=!preview&&ago>.23&&ago<.91?(flight.good?1:2):0;
  const bounce=reduced.matches?0:(face?Math.sin((ago-.23)*10)*s*.049:Math.sin(clock*2+i)*s*.015);
  const cy=y-s*.079-bounce;
  ctx.drawImage(images.friends,i*224,face*224,224,224,x-s/2,cy-s/2,s,s);
  const human=i<k.humans;
  const tag=human?'P'+(i+1):t('a'+i);
  const txt=Math.max(12,Math.min(23,R*.126));
  const a=Math.max(19,R*.177),w=Math.max(78,R*.84),b=y+s*.388;
  ctx.fillStyle=human?ink[i]:'#fff9e8';ctx.strokeStyle=human?ink[i]:'#b7a17a';ctx.lineWidth=1.3;
  ctx.beginPath();ctx.roundRect(x-w/2,b-a/2,w,a,a*.46);ctx.fill();ctx.stroke();
  const color=human?'white':'#614931';
  if(preview)label(tag,x,b,color,txt,w*.92);
  else{
    label(tag,x-w*.233,b,color,txt*.92,w*.48);
    label(g.score,x+w*.232,b,color,txt*1.1,w*.41);
  }
  const side=i%2?1:-1;
  const fx=x+side*s*.41,fy=cy-s*.277,fr=Math.max(11,s*.168);
  disk(fx,fy,fr,'#fffbed','#cba471',1.3);
  bite(g.fav,fx,fy,fr*1.49);
  label('♥',fx-side*fr*.79,fy+fr*.59,'#bd4533',fr,fr,true);
  if(!preview){
    if(human&&g.cool>0){
      const lx=x-w*.37,rx=x+w*.37,yp=b+a*.39;
      stroke(lx,yp,rx,yp,'#00000042',2.8);
      stroke(lx,yp,lx+(rx-lx)*(1-g.cool/.54),yp,'#ffffab',2.8);
    }
    for(let n=0;n<3;n++)disk(x+(n-1)*txt*.76,b+a*.74,txt*.188,n<g.streak%3?'#c98227':'#e2d4b8');
    if(notice&&k.time-notice.at<.86){
      const p=(k.time-notice.at)/.86;
      const num=notice.value;
      const str=(num>0?(notice.like?'♥ ':'')+(notice.key==='combo'?'★ ':'')+'+'+num:t(notice.key)+(num?' '+num:''));
      ctx.globalAlpha=Math.min(1,(1-p)*5);
      label(str,x,cy+s*(.25-p*.13),num>0?'#305e34':'#a13929',txt*1.3,w*1.19,true);
      ctx.globalAlpha=1;
    }
  }
}
function draw(k,preview,clock){
  ctx.clearRect(-width/2,-height/2,width,height);
  ctx.lineCap='round';ctx.lineJoin='round';
  broth(clock);
  if(!preview){
    for(const {flight:f} of k.guests)if(f)ripple(f.x,f.y,k.time-f.at);
    for(const f of k.food)ripple(f.x,f.y,k.time-f.birth);
  }
  for(const f of k.food)ingredient(f,preview?clock:k.time);
  steam(clock);
  for(const g of k.guests){
    const {i,flight,aim}=g,from=origin(i),ago=flight?k.time-flight.at:1;
    if(!preview&&ago<.36&&!(i<k.humans&&aim)){
      const u=Math.sin(ago/.36*Math.PI/2),p={x:flight.x+(from.x-flight.x)*u,y:flight.y+(from.y-flight.y)*u-.22*Math.sin(Math.PI*u)};
      sticks(i,from,p,true,1);
      bite(flight.type,p.x*R,p.y*R,R*(.35-u*.14));
    }else if(aim||preview&&i<2){
      const p=preview?k.food[i?2:4]:aim;
      const hit=k.nearest(p);
      if(!preview&&i<k.humans){
        const x=p.x*R,y=p.y*R;
        disk(x,y,.224*R,null,'#fff9df',4);
        disk(x,y,.224*R,null,ink[i],2.6);
        disk(x,y,3,ink[i],'white');
        if(hit)disk(hit.x*R,hit.y*R,.203*R,'#fff5cf27');
      }
      sticks(i,from,p,!!hit,preview||i<k.humans?1:.72);
    }
  }
  for(const g of k.guests)guest(g,k,preview,clock);
}
