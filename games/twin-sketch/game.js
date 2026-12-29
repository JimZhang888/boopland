(() => {
'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const t=(key,n)=>BooplandI18n.t('twin.'+key,{n});
const sheets=all('.sheet'), panes=all('.view'), inks=all('.ink');
const album=$('dialog'),pair=$('#pair'), size=Sketch.count;
const key='boopland.twin-sketch.v1';
const clamp=(v,a,b)=>Math.min(Math.max(v,a),b);
const complete=r=>r && r.hits.length===r.targets.length;
const goal=i=>i<2?3:i<6?4:i<12?5:6;
const zoomScale=1.9;
let state={index:0,rounds:{}}, round, spots, zoom=false, center, pointer, cursor, feedback='', timer;
let paperWidth=480, paperHeight=360;
if(!window.BooplandProgress||!window.BooplandBook)return;
let unsaved=false;
const book=window.BooplandBook({pages:['rounds'],merge(next,other){
 for(let i=0;i<size;i++){
  const r=next.rounds[i],n=other.rounds?.[i]?.best;
  if(r&&(n===1||n===2))r.best=Math.max(r.best||0,n);
 }
}});
function read(initial=false){
 if(unsaved)return;
 try{
  const data=JSON.parse(book.getItem(key));
  if(!Number.isInteger(data?.index)||data.index<0||data.index>=size)return;
  if(initial)state.index=data.index;
  for(let i=0;i<size;i++){
   const r=data.rounds[i],count=Sketch.make(i).spots.length;
   const valid=(a,n)=>Array.isArray(a)&&a.length===new Set(a).size&&a.every(x=>Number.isInteger(x)&&x>=0&&x<n);
   if(!r||!valid(r.targets,count)||r.targets.length!==goal(i)||!valid(r.hits,count)||
    !r.hits.every(x=>r.targets.includes(x))||!valid(r.swap,count)||!r.swap.every(x=>r.targets.includes(x)))continue;
   if(!r.targets.includes(r.hint)||r.hits.includes(r.hint))r.hint=null;
   if(!valid(r.shared,count)||r.shared.some(id=>r.targets.includes(id)))r.shared=[];
   if (!valid(r.recent,count)) r.recent=r.targets.slice();
   if(!Number.isInteger(r.misses)||r.misses<0||r.misses>3)r.misses=0;
   if(r.misses!==3||!r.targets.includes(r.pending?.id)||r.hits.includes(r.pending.id)||![0,1].includes(r.pending.side))r.pending=null;
   state.rounds[i]=r;
  }
 }catch{unsaved=true}
}
function save(){
 state.rounds[state.index]=round;
 try{book.setItem(key,JSON.stringify(state));unsaved=false}catch{unsaved=true}
}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function startRound(i,old){
 const first=[[1,5,7],[0,4,7],[0,1,3,6],[1,3,5,7],[0,2,3,4],[1,2,4,5]];
 const ids=spots.map((_,j)=>j);
 // Each picture has a bounded history. Use unseen differences before
 // returning to the least recent ones.
 const history=old?.recent||old?.targets||[];
 const targets=old?[...shuffle(ids.filter(id=>!history.includes(id))),...history].slice(0,goal(i)):
  first[i]||shuffle(ids).slice(0,goal(i));
 const recent=[...history.filter(id=>!targets.includes(id)),...shuffle(targets.slice())];
 const swap=!old&&i===0?[]:targets.filter(id=>old?.targets.includes(id)?!old.swap.includes(id):Math.random()<.5);
 // A variant seen before can now be identical on both sheets. Keeping
 // the same shared ink across reloads is essential for an honest comparison.
 const spare=ids.filter(id=>!targets.includes(id));
 const shared=old?shuffle(spare).slice(0,Math.ceil(spare.length/2)):[];
 return {targets,recent,hits:[],swap,shared,hint:null,misses:0,pending:null,clean:true,best:old?.best||0};
}
const src=body=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(Sketch.svg(body));
function load(i,remix=false){
 read();
 const previous=state.rounds[i];
 spots=Sketch.make(i).spots;
 state.index=i;
 round=state.rounds[i]=(!previous||remix)?startRound(i,previous):previous;
 feedback='';zoom=false;cursor=pointer=null;center={x:240,y:180};
 const sides=[round.swap,round.targets.filter(id=>!round.swap.includes(id))];
 sheets.forEach((s,k)=>{
  s.querySelector('img').src=src(Sketch.make(i,[...round.shared,...sides[k]]).body);
  inks[k].replaceChildren();
 });
 save();update();redraw();resize();
}
function update(){
 const {index:i}=state,n=round.targets.length,left=n-round.hits.length;
 $('#num').textContent=String(i+1).padStart(2,'0');
 $('#progress').classList.toggle('perfect',!left&&round.clean);
 $('#name').textContent=t('s'+i);
 $('#progress').innerHTML=Array.from({length:n},(_,j)=>'<i class="'+(j<round.hits.length?'got':'')+'"></i>').join('')+'<span>'+round.hits.length+' / '+n+'</span>';
 $('#tools').hidden=!left;$('#done').hidden=!!left;
 $('#zoom').setAttribute('aria-pressed',zoom);
 $('#hint').classList.toggle('active',round.hint!=null);
 const allDone=Object.values(state.rounds).filter(r=>r.best).length===size;
 $('#next span').textContent=t(allDone?'album':'next');
 const status=!left?(allDone?'all':round.clean?'perfect':'win'):round.pending?'pair':feedback||
  (round.misses===3&&round.hint==null?'compare':round.hint!=null?(round.precise?'closer':'look'):zoom?'pan':round.hits.length?'found':'start');
 $('#message').textContent=t(status,left);
 if(album.open)fillBook();
}
function resize(){
 const area=$('#stage'),w=area.clientWidth,h=area.clientHeight;
 const gap=parseFloat(getComputedStyle(pair).gap),p=parseFloat(getComputedStyle(sheets[0]).padding)*2;
 const across=Math.min((w-gap)/2-p,(h-p)*4/3),stack=Math.min(w-p,((h-gap)/2-p)*4/3);
 pair.classList.toggle('vertical',stack>across);
 paperWidth=Math.max(80,Math.floor(Math.max(across,stack)));
 paperHeight=paperWidth*.75;
 for(const s of sheets){s.style.width=paperWidth+p+'px';s.style.height=paperHeight+p+'px'}
 $('main').style.setProperty('--pair-size',(stack>across?paperWidth+p:2*(paperWidth+p)+gap)+'px');
 position();
}
function position(){
 pair.classList.toggle('large',zoom);
 const z=zoom?zoomScale:1;
 const x=clamp(center.x,240/z,480-240/z),y=clamp(center.y,180/z,360-180/z);
 if(zoom)center={x,y};
 for(const pane of panes)pane.style.transform=`translate(${50-x*z/4.8}%,${50-y*z/3.6}%) scale(${z})`;
}
const outline='M-7 -19C16 -28 32 -1 15 15S-27 17 -21 -6Q-19 -19 -2 -21';
const mark=({x,y,rx,ry})=>`<g class="mark" transform="translate(${x} ${y}) scale(${(rx+4)/21} ${(ry+4)/21})"><path pathLength="1" d="${outline}" stroke="#fffbe8" stroke-width="5" fill="none" vector-effect="non-scaling-stroke"/><path pathLength="1" d="${outline}" stroke="#25725c" stroke-width="2.6" fill="none" vector-effect="non-scaling-stroke"/></g>`;
function drawHint(s){
 const r=round.precise?Math.max(s.rx,s.ry)+9:Math.max(69,s.rx+28);
 const x=round.precise?s.x:clamp(s.x+(s.x>240?-21:21),r,480-r);
 const y=round.precise?s.y:clamp(s.y+(s.y>180?-15:15),r,360-r);
 return `<g class="pulse" fill="#ffdc641a" stroke="#fff7d8"><circle cx="${x}" cy="${y}" r="${r}" stroke-width="8"/><circle cx="${x}" cy="${y}" r="${r}" stroke="#985112" stroke-width="4" stroke-dasharray="10 9"/></g>`;
}
function redraw(){
 for(const ink of inks){
  ink.querySelector('.pulse')?.remove();
  ink.querySelector('.compare')?.remove();
  if(round.pending&&ink===inks[round.pending.side]){
   const s=spots[round.pending.id];
   ink.insertAdjacentHTML('beforeend','<circle class="compare" cx="'+s.x+'" cy="'+s.y+'" r="'+(Math.max(s.rx,s.ry)+7)+'" fill="none" stroke="#A35918" stroke-width="4" stroke-dasharray="6 4"/>');
  }
  const plotted=ink.querySelectorAll('.mark').length;
  for(const id of round.hits.slice(plotted))ink.insertAdjacentHTML('beforeend',mark(spots[id]));
  if(round.hint!=null)ink.insertAdjacentHTML('beforeend',drawHint(spots[round.hint]));
 }
}
function flash(x,y,good){
 for(const ink of inks){
  ink.insertAdjacentHTML('beforeend',`<g transform="translate(${x} ${y})"><g class="flash" fill="none" stroke="#fff9e0" stroke-width="8"><path d="${good?'M-14 0l10 11 21 -24':'M-10 -10l20 20M-10 10l20 -20'}"/><path stroke="${good?'#206846':'#b5442c'}" stroke-width="5" d="${good?'M-14 0l10 11 21 -24':'M-10 -10l20 20M-10 10l20 -20'}"/></g></g>`);
  const node=ink.lastElementChild;
  setTimeout(()=>node.remove(),550);
 }
}
function find(x,y,touch,sheet){
 if(complete(round))return;
 const scale=paperWidth*(zoom?zoomScale:1)/480;
 const margin=touch?7:3,min=touch?21:12;
 let nearest,dist=Infinity;
 for(const id of round.targets){
  const s=spots[id];
  const radius=r=>Math.max(min/scale,r*1.12+margin/scale);
  let d=Math.hypot((x-s.x)/radius(s.rx),(y-s.y)/radius(s.ry));
  if(d<=1&&d<dist){dist=d;nearest=id}
 }
 clearTimeout(timer);feedback='';
 if(nearest!=null){
  const s=spots[nearest];
  if(round.hits.includes(nearest)){flash(s.x,s.y,true);update();return}
  if(round.misses===3){
   const side=sheets.indexOf(sheet);
   if(round.pending?.id!==nearest||round.pending.side===side){
    round.pending={id:nearest,side};redraw();save();update();return;
   }
  }
  round.misses=0;round.pending=null;
  flash(s.x,s.y,true);
  round.hits.push(nearest);
  if(round.hint===nearest)round.hint=null;
  if(complete(round)){
   round.best=Math.max(round.best,round.clean?2:1);
   zoom=false;position();showCursor();
  }
 }else{
  round.clean=false;round.pending=null;
  round.misses=Math.min(3,round.misses+1);
  flash(x,y,false);feedback=round.misses===3?'':'miss';
  timer=setTimeout(()=>{feedback='';update()},1050);
 }
 redraw();save();update();
}
function showCursor(pt){
 for(const ink of inks){
  ink.querySelector('.cursor')?.remove();
  if(pt)ink.insertAdjacentHTML('beforeend',`<g class="cursor" transform="translate(${pt.x} ${pt.y})" fill="none"><circle r="11" stroke="#fffcde" stroke-width="5"/><circle r="11" stroke="#4e5a43" stroke-width="2"/></g>`);
 }
}
function point(e){
 const box=e.currentTarget.querySelector('.view').getBoundingClientRect();
 return {x:(e.clientX-box.x)*480/box.width,y:(e.clientY-box.y)*360/box.height};
}
for(const sheet of sheets){
 sheet.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button||complete(round))return;
  cursor=null;showCursor();sheet.setPointerCapture(e.pointerId);
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,center,drag:false};
 });
 sheet.addEventListener('pointermove',e=>{
  if(!pointer){
   if(e.pointerType==='mouse'&&!complete(round))showCursor(point(e));
   return;
  }
  if(pointer.id!==e.pointerId)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
  if(Math.hypot(dx,dy)>8)pointer.drag=true;
  if(pointer.drag&&zoom){
   const factor=480/paperWidth/zoomScale;
   center={x:pointer.center.x-dx*factor,y:pointer.center.y-dy*factor};
   position();
  }
 });
 sheet.addEventListener('pointerup',e=>{
  if(pointer?.id!==e.pointerId)return;
  const pt=point(e);
  if(!pointer.drag&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<12)find(pt.x,pt.y,e.pointerType!=='mouse',sheet);
  pointer=null;
 });
 sheet.addEventListener('lostpointercapture',()=>{pointer=null});
 sheet.addEventListener('pointerleave',()=>showCursor(cursor));
 sheet.addEventListener('blur',()=>{cursor=null;showCursor()});
 sheet.addEventListener('keydown',e=>{
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if(complete(round)||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return;
  e.preventDefault();
  if(!cursor){cursor={...center};showCursor(cursor);if(e.key==='Enter'||e.key===' ')return}
  if(e.key==='Enter'||e.key===' '){if(!e.repeat)find(cursor.x,cursor.y,false,sheet);return}
  const d=e.shiftKey?5:16;
  cursor.x=clamp(cursor.x+d*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),4,476);
  cursor.y=clamp(cursor.y+d*((e.key==='ArrowDown')-(e.key==='ArrowUp')),4,356);
  if(zoom){center={...cursor};position()}
  showCursor(cursor);
 });
}
$('#zoom').onclick=()=>{
 zoom=!zoom;feedback='';
 if(zoom)center=spots[round.hint]||{x:240,y:180};
 position();update();
};
$('#hint').onclick=()=>{
 feedback='';round.clean=false;
 if(round.pending)round.hint=round.pending.id;
 if(round.hint==null){
  round.hint=round.targets.find(x=>!round.hits.includes(x));round.precise=false;
 }else round.precise=true;
 center=spots[round.hint];position();redraw();save();update();
};
$('#again').onclick=()=>load(state.index,true);
$('#next').onclick=()=>{
 for(let k=1;k<=size;k++){
  const i=(state.index+k)%size;
  if(!state.rounds[i]?.best){load(i);return}
 }
 openBook();
};
function fillBook(){
 const rounds=Object.values(state.rounds);
 $('#total').textContent=rounds.filter(r=>r.best).length+' / '+size+'   ★ '+rounds.filter(r=>r.best===2).length;
 all('#pages button').forEach((b,i)=>{
  const r=state.rounds[i];
  b.querySelector('span').textContent=String(i+1).padStart(2,'0')+' '+t('s'+i);
  b.querySelector('b').textContent=r?.best===2?'★':r?.best?'✓':r?.hits.length?r.hits.length+'/'+r.targets.length:'';
  b.querySelector('b').hidden=!b.querySelector('b').textContent;
  b.querySelector('b').classList.toggle('gold',r?.best===2);
  if(state.index===i)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
 });
}
function openBook(){
 read();
 if(!$('#pages').children.length){
  for(let i=0;i<size;i++){
   const b=document.createElement('button');
   b.innerHTML='<img alt=""><b></b><span></span>';
   b.querySelector('img').src=src(Sketch.make(i).body);
   b.onclick=()=>{
    album.close();
    if(i!==state.index||complete(round))load(i,complete(state.rounds[i]));
   };
   $('#pages').append(b);
  }
 }
 fillBook();album.showModal();
 $('#pages [aria-current]').scrollIntoView({block:'nearest'});
}
$('#book').onclick=openBook;
$('#close').onclick=()=>album.close();
album.addEventListener('click',e=>{
 if(e.target!==album)return;
 const b=album.getBoundingClientRect();
 if(e.clientX<b.x||e.clientX>b.right||e.clientY<b.y||e.clientY>b.bottom)album.close();
});
window.addEventListener('boopland:languagechange',update);
window.addEventListener('resize',resize);
new ResizeObserver(resize).observe($('#stage'));

// One fixed grain tile keeps the two impressions identical at every zoom level.
const tile=document.createElement('canvas');
tile.width=tile.height=192;
const ctx=tile.getContext('2d'),data=ctx.createImageData(192,192);
let seed=173;
for(let i=0;i<data.data.length;i+=4){
 seed=seed*16807%2147483647;
 const value=seed%2?255:56;
 data.data.set([value,value*.89,value*.74,seed%14],i);
}
ctx.putImageData(data,0,0);
document.documentElement.style.setProperty('--grain','url('+tile.toDataURL()+')');
// Soft pigment pooling, independent of the page grain.
tile.width=960;tile.height=720;
for(const scale of [48,16,4,1]){
 const noise=document.createElement('canvas');
 noise.width=Math.ceil(tile.width/scale);noise.height=Math.ceil(tile.height/scale);
 const surface=noise.getContext('2d'),layer=surface.createImageData(noise.width,noise.height);
 for(let j=0;j<layer.data.length;j+=4){
  seed=seed*16807%2147483647;
  const value=seed%2?255:55;
  layer.data.set([value,value*.93,value*.78,seed%(scale===1?50:23)],j);
 }
 surface.putImageData(layer,0,0);
 ctx.drawImage(noise,0,0,tile.width,tile.height);
}
tile.toBlob(blob=>{if(blob)document.documentElement.style.setProperty('--wash','url('+URL.createObjectURL(blob)+')')});
read(true);load(window.BooplandFeed?.pick(size) ?? state.index);
})();




