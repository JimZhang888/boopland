// Small paper portraits and repair tools, all in the same 600 × 440 bench space.
(function(){
'use strict';
const E=RenewalEngine;
const inks=['#ba6045','#438884','#b88739'],marks=['★','♥','❧'],codes=['●','▲','◆'];
const fragments=[
 'M-36-20L-7-33L33-18L25-1L36 26L4 34L-28 21Z',
 'M-36 0Q-22-35 9-33L36-12L24 22L-3 34L-26 24Z',
 'M-34-25L9-32L35 0L17 32L-16 25L-28 6L-17-9Z'
].map(d=>new Path2D(d));
const icons=[
 'M0-20L6-6L21-5L10 5L13 20L0 12L-13 20L-10 5L-21-5L-6-6Z',
 'M0 18Q-28-2-16-14Q-7-21 0-10Q9-21 17-14Q28-3 0 18Z',
 'M-16 15Q-22-12 17-17Q21 19-16 15ZM-19 20L7-6'
].map(d=>new Path2D(d));
function portrait(id,happy){
 const fur=['#e3ae6f','#ffefd9','#c28b63'][id];
 const ears=[
 '<path d="M14 41L12 13Q14 7 35 26M48 24Q64 7 68 12L65 39" fill="#e3ae6f"/><path d="M18 27l-1-10 11 8M56 25l8-9-2 13" fill="#dd8c74"/>',
 '<ellipse cx="26" cy="24" rx="10" ry="22"/><ellipse cx="52" cy="24" rx="10" ry="22"/><path d="M26 12v12m26-12v12" stroke="#e7a18c" stroke-width="6"/>',
 '<circle cx="18" cy="26" r="13"/><circle cx="62" cy="26" r="13"/><circle cx="18" cy="26" r="7" fill="#db9071"/><circle cx="62" cy="26" r="7" fill="#db9071"/>'
 ][id];
 return `<svg viewBox="0 0 80 80" aria-hidden="true"><g stroke="#654b39" stroke-width="1.7" stroke-linecap="round" fill="${fur}">${ears}
 <path d="M16 80q23-40 48 0" fill="${inks[id]}"/><path d="M11 43C13 14 66 15 69 43Q77 70 40 69Q3 69 11 43Z"/>
 <path d="M13 44Q6 62 31 65M23 32Q31 26 44 27" fill="none" stroke="#fff3ca"/>
 ${id===0?'<path d="M32 25l3 8m5-9v7m8-6-2 7M17 49l-12-3m13 7L6 55m57-6 12-3m-13 7 12 2" fill="none"/>':''}
 <ellipse cx="40" cy="54" rx="15" ry="10" fill="#fff3ce" stroke="none"/>
 <path d="M18 51l7 1m30 0 7-1" stroke="#e89b82" stroke-width="5"/>
 <g class="blink" fill="#513c30">${happy?'<path d="M23 46q4-8 9 0m16 0q5-8 10 0" fill="none" stroke-width="3"/>':'<ellipse cx="28" cy="44" rx="2.6" ry="3.6"/><ellipse cx="52" cy="44" rx="2.6" ry="3.6"/>'}</g>
 <path d="M37 49h6l-3 3Z" fill="#684330"/><path d="M40 52q-3 7-7 2m7-2q3 7 7 2" fill="none"/>
 <path d="M23 68l17 8 17-8" fill="none" stroke="#f2c678" stroke-width="3"/></g></svg>`;
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const dock=i=>({x:532,y:98+110*i});
function nearest(arr,p,max){
 let best=-1;
 arr.forEach((site,i)=>{const d=distance(p,site);if(d<max){best=i;max=d;}});
 return best;
}
function ring(c,x,y,r,color,dash=false){
 c.save();c.strokeStyle=color;c.lineWidth=3;if(dash)c.setLineDash([6,5]);
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.restore();
}
function disc(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function text(c,value,x,y,color,size=23){
 c.fillStyle=color;c.font='bold '+size+'px "Segoe UI Symbol",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(value,x,y);
}
function stamp(c,i,x,y,r){
 c.save();c.translate(x,y);c.scale(r/32,r/32);c.rotate(-.14);
 ring(c,0,0,30,inks[i]);ring(c,0,0,26,inks[i],true);
 c.fillStyle=inks[i];c.strokeStyle=inks[i];c.lineWidth=2;c.fill(icons[i]);c.stroke(icons[i]);c.restore();
}
function fragment(c,img,site,i,target,hole,highlight){
 c.save();c.translate(target.x,target.y);c.lineJoin='round';
 if(hole){
  c.fillStyle='#725039';c.fill(fragments[i]);c.translate(0,4);c.fillStyle='#edd8ae';c.fill(fragments[i]);c.setLineDash([6,5]);
 }else{
  c.shadowColor='#72563466';c.shadowOffsetY=4;c.shadowBlur=4;c.fillStyle='#fff6df';c.fill(fragments[i]);
  c.shadowColor='transparent';c.save();c.clip(fragments[i]);c.drawImage(img,-site.x,-site.y,600,440);c.restore();
 }
 c.strokeStyle=highlight?'#247867':'#65493b';c.lineWidth=highlight?4:2;c.stroke(fragments[i]);c.restore();
}
function swatch(c,i,area){
 if(area==='S'){stamp(c,i,38,38,32);return;}
 disc(c,38,38,31,inks[i]);ring(c,38,38,33,'#93734a');ring(c,38,38,27,'#f6e6b9',true);text(c,codes[i],38,38,'#fff6d9',29);
}
const seal={x:423,y:265};
function tag(c,s,printed){
 c.save();c.translate(seal.x,seal.y);c.rotate(-.17);
 c.lineWidth=3;c.strokeStyle='#8c643b';c.beginPath();c.moveTo(-60,-71);c.quadraticCurveTo(-4,-96,0,-49);c.stroke();
 const card=new Path2D('M-49-33L-23-60H20L50-32V52H-49Z');
 c.shadowColor='#55341744';c.shadowBlur=4;c.shadowOffsetY=4;c.fillStyle='#ffe9b8';c.fill(card);
 c.shadowColor='transparent';c.stroke(card);disc(c,0,-47,6,'#97623c');disc(c,0,-47,3,'#efd4a4');
 if(printed)stamp(c,E.mark(s),0,0,37);
 else{disc(c,0,0,38,'#fff9e4');ring(c,0,0,38,'#885021',true);text(c,'+',0,0,'#945727',35);}
 c.restore();
}
function drawRepair(c,s,img,choice,drag,guide,pressure){
 const p=E.phase(s),sites=E.sites(s.id);
 c.save();c.lineCap='round';c.lineJoin='round';
 if(p==='S'){
  tag(c,s,false);
  const [low,high]=E.pressWindow(s);
  c.fillStyle='#fff5db';c.strokeStyle='#89623f';c.lineWidth=2;c.fillRect(157,353,286,24);c.strokeRect(157,353,286,24);
  c.fillStyle='#8dbc8c';c.fillRect(157+low*150,353,(high-low)*150,24);c.strokeRect(157+low*150,353,(high-low)*150,24);
  text(c,'✓',157+(low+high)*75,366,'#244f42',18);
  const x=157+Math.min(1.9,pressure)*150;
  c.fillStyle='#994932';c.fillRect(x-3,345,6,38);disc(c,x,345,7,'#994932');
  if(pressure>0){c.globalAlpha=.78;stamp(c,choice,seal.x,seal.y,Math.max(26,43-pressure*13));}
  if(guide)ring(c,seal.x,seal.y,47,'#2b7664');
 }else if(p==='P'||p==='J'){
  sites.forEach((site,index)=>{
   const i=E.match(s,index),{x,y}=site;
   if(s.work[index]===1)return;
   const lit=i===choice&&(guide||drag&&distance(drag,site)<57);
   if(p==='J'){
    fragment(c,img,site,i,site,true,lit);
    if(!drag||choice!==i){
     fragment(c,img,site,i,dock(i),false,choice===i);
     text(c,i+1,dock(i).x+38,dock(i).y+30,'#795739',19);
    }
   }else{
    c.save();c.translate(x,y);c.globalAlpha=1-s.work[index]*.85;
    c.clip(fragments[i]);c.fillStyle='#f7eacd';c.fillRect(-45,-45,90,90);
    c.strokeStyle='#a5755359';c.lineWidth=2;
    for(let a=-68;a<70;a+=8){c.beginPath();c.moveTo(a,-40);c.lineTo(a-36,40);c.stroke();}
    c.restore();
    disc(c,x,y,23,'#fff6df');ring(c,x,y,24,inks[i],true);text(c,codes[i],x,y,inks[i],25);
    c.strokeStyle=inks[i];c.lineWidth=7;c.beginPath();c.arc(x,y,31,-Math.PI/2,-Math.PI/2+2*Math.PI*s.work[index]);c.stroke();
   }
   if(lit)ring(c,x,y,44,'#217162',true);
  });
  if(p==='J'&&drag){
   const site=sites.find((_,i)=>E.match(s,i)===choice);
   fragment(c,img,site,choice,{x:drag.x,y:drag.y-12},false,true);
  }
 }
 c.restore();
}
function brush(c,point,i,pressed){
 c.save();c.translate(point.x,point.y);c.rotate(pressed?.98:.79);
 c.strokeStyle='#714d31';c.lineWidth=1.8;
 const paint=(d,fill)=>{const path=new Path2D(d);c.fillStyle=fill;c.fill(path);c.stroke(path);};
 paint('M-5-27Q-8-87 0-92Q7-87 5-27Z','#d39d55');
 paint('M-7-21Q-14-7 0 3Q12-4 7-21Z',inks[i]);
 paint('M-6-40L6-40L8-19L-8-19Z','#f2ce85');
 c.strokeStyle='#fff1b9';c.beginPath();c.moveTo(-2,-81);c.lineTo(-2,-48);c.moveTo(-4,-17);c.lineTo(-3,-8);c.stroke();
 c.restore();
}
window.RenewalStudio={brush,portrait,marks,codes,swatch,seal,tag,drawRepair,nearest,dock,fragment,ring,text,disc};
})();
