'use strict';
(()=>{
const A=AirMail,art=PostArt,$=q=>document.querySelector(q),t=BooplandI18n.t;
const icons={
 back:'M20 12Q12 11.6 4 12M11 5 4 12 11 19',
 grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 help:'M21.5 12A9.5 9.5 0 1 1 2.5 12A9.5 9.5 0 1 1 21.5 12M9 9C9 5.3 15.6 5.3 15.1 9.3C15 11.4 12 11.1 12 14M12 17V17.3',
 pause:'M7 5V19H9V5ZM15 5V19H17V5Z',
 close:'M5 5L19 19M5 19L19 5',
 reset:'M4 11A8 8 0 1 1 6 18M4 5V11L10 10',
 mail:'M2 5Q10 4 22 5L21.7 19H2ZM3 6L12 13L21 6',
 lock:'M6 11H18V21H6ZM8 11V8C8 1 16 1 16 8V11'
};
const svg=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
for(const el of document.querySelectorAll('[data-icon]'))el.insertAdjacentHTML('afterbegin',svg(el.dataset.icon));
const key='boopland:balloon-parcel:1',dialog=$('dialog'), content=$('#content');
let records=[],volatile=false;
function read(){
  try{
    const data=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key)||'[]');
    if(!Array.isArray(data))return [];
    const arr=[];
    for(const [i,r] of data.slice(0,24).entries()){
      if(!r||![1,2,3].includes(r.stars)||typeof r.letter!=='boolean')continue;
      arr[i]={stars:r.stars,letter:r.letter};
    }
    return arr;
  }catch(e){volatile=e.name!=='SyntaxError';return []}
}
function merge(arr){
  arr.forEach((r,i)=>{
    records[i]={stars:Math.max(records[i]?.stars||0,r.stars),letter:r.letter||!!records[i]?.letter};
  });
}
merge(read());
function save(){
  merge(read());
  const copy=records.slice();
  copy[s.l.index]={stars:s.stars,letter:s.letter};
  merge(copy);
  try{(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,JSON.stringify(records));volatile=false;}catch{volatile=true;}
}
let s,live=false,ready=false,mode='',prevMode='',timer=0,clock=0,acc=0,last=0,raf=0;
function stats(){
  $('#orders b').textContent=(s.l.index+1)+' / 24';
  $('#orders').ariaLabel=t('orders')+' '+$('#orders b').textContent;
  $('#stars b').textContent=records.reduce((n,r)=>n+r.stars,0)+' / 72';
  $('#letters b').textContent=records.filter(r=>r.letter).length+' / 24';
  $('#letters').style.color=s.letter?'#28774d':'';
  $('#letters svg').style.fill=s.letter?'#f7c773':'';
}
function tip(){
  const l=s.l,i=l.index;
  if(!live){
    if(i===0)return 'start';
    if(i===2)return 'breeze';
    if(i===5)return 'delicate';
    if(i===6||i===8)return 'reverse';
    if(i>=12&&i<15)return 'warm';
    return 'air';
  }
  if(s.boost>0)return 'gust';
  if(s.time>3600)return 'time';
  if(s.x>l.x-l.w*.9 && l.goal-s.y<65 && s.vy>l.cargo.soft)return 'brake';
  if(s.n<4&&s.vy> -20&&l.roofs.some(([x,y,w])=>s.x<x+w/2 && x-s.x<w/2+90 && s.y+Math.max(0,s.vy*.65)>y-6))return 'raise';
  if(A.wind(l,s.y)<0)return 'reverse';
  if(A.heat(l,s.x)>6)return 'warm';
  if(s.x>l.x-100 && s.n>=2 && s.y+22<l.goal)return 'lower';
  if(s.n===0&&s.vy>l.cargo.soft && (s.y>405||s.x>l.x-95))return 'brake';
  if(s.n>1 && s.y<l.goal && i<6 && (l.x-s.x)/Math.max(15,s.vx)<(l.goal-s.y)/l.cargo.lift+.45)return 'lower';
  if(l.cargo.name==='glass' && s.x>320)return 'delicate';
  return 'balance';
}
function status(){
  const text=t(tip(),{v:Math.ceil(40-s.time*A.dt)});
  if($('#hint').textContent!==text)$('#hint').textContent=text;
  for(const id of ['#east','#west']){
    const b=$(id),dots='●'.repeat(s.jets)+'○'.repeat(2-s.jets);
    if(b.dataset.pips!==dots)b.dataset.pips=dots;
    b.disabled=!live||!s.jets||s.boost>0||!!s.result;
  }
  const v=Math.ceil(Math.abs(s.vy)-1e-7);
  const warning=s.vy>s.l.cargo.soft;
  $('#speed').classList.toggle('warn',warning);
  const str=(warning?'! ':'')+(s.vy>1?'↓ ':s.vy< -1?'↑ ':'↔ ')+(Math.abs(s.vy)>1?v:0);
  if($('#speed').textContent!==str)$('#speed').textContent=str;
}
function count(){
  $('#minus').disabled=s.n===0;$('#plus').disabled=s.n===4;
  document.querySelectorAll('#count img').forEach((el,i)=>el.classList.toggle('off',i>=s.n));
  $('#count b').textContent=s.n+' / 4';
}
function labels(){
  $('#cargo h2').textContent=t(s.l.cargo.name);
  $('#cargo span').textContent=t('safe',{v:s.l.cargo.soft});
  stats();status();count();
}
function choose(i){
  if(dialog.open)dialog.close();
  clearTimeout(timer);
  s=A.create(A.routes[i]);art.reset();
  live=false;mode=prevMode='';acc=clock=0;last=performance.now();
  $('#cargo img').src='assets/'+s.l.cargo.name+'.webp';
  labels();draw();animate();
}
function fly(d){
  if(!ready||mode||s.result||!A.change(s,d))return;
  if(!live){live=true;acc=0;last=performance.now();}
  art.change(s,d);count();status();draw();animate();
}
function node(parent,tag,text,cls){
  const n=document.createElement(tag);
  if(text)n.textContent=text;if(cls)n.className=cls;
  parent.append(n);return n;
}
function pic(parent,name,cls){
  const n=node(parent,'img','',cls);n.src='assets/'+name+'.webp';n.alt='';return n;
}
function action(label,fn,primary=false){
  const b=node($('#actions'),'button',t(label),primary?'primary':'');
  b.onclick=fn;b.dataset.action=label;
}
function reset(){choose(s.l.index);}
function close(){
  if(prevMode){const old=prevMode;prevMode='';panel(old);return;}
  if(s.result){reset();return;}
  mode='';dialog.close();last=performance.now();animate();
}
function orders(){
  if(mode)prevMode=mode;
  panel('orders');
}
function panel(name){
  mode=name;
  const l=s.l;
  $('#head').textContent=t(name==='win'&&l.index===23?'done':name);
  content.replaceChildren();$('#actions').replaceChildren();
  $('#close').hidden=!!s.result&&name!=='orders';
  $('#close').style.visibility=$('#close').hidden?'hidden':'';
  if(name==='orders'){
    const grid=node(content,'div');grid.id='grid';
    A.routes.forEach((route,i)=>{
      const b=node(grid,'button','',i===l.index?'current':'');
      const r=records[i];
      const title=node(b,'b',String(i+1));
      if(r?.letter)title.insertAdjacentHTML('beforeend',svg('mail'));
      if(!window.BooplandFeed && i>records.length){b.disabled=true;b.insertAdjacentHTML('beforeend',svg('lock'));}
      else{
        node(b,'small','★'.repeat(r?.stars||0)+'☆'.repeat(3-(r?.stars||0)));
        b.onclick=()=>choose(i);
        b.ariaLabel=(i+1)+' '+t(route.cargo.name)+' '+(r?.stars||0)+' ★ '+(r?.letter?t('picked'):'');
      }
    });
    if(volatile)node(content,'p',t('limit'));
  }else if(name==='help'){
    for(const [i,img] of ['red','↑','✓ !','pad',svg('mail')].entries()){
      const row=node(content,'div','','rule');
      if(i===0||i===3)pic(row,img);else node(row,'b').innerHTML=img;
      node(row,'span',t('rule'+(i+1),{v:l.cargo.hard}));
    }
    node(content,'p',t('keys'));node(content,'p',t('gust'));
    action('play',close,true);
  }else{
    pic(content,l.cargo.name,'hero');
    if(name==='pause'){
      node(content,'p',(l.index+1)+' / 24 · '+ t(l.cargo.name)+' · '+t('time',{v:Math.ceil(40-s.time*A.dt)}));
      node(content,'p',t('goal'));action('orders',orders);action('reset',reset);action('play',close,true);
    }else if(name==='win'){
      const row=node(content,'div','','awards');
      for(let i=0;i<3;i++)pic(row,'star',i<s.stars?'':'empty');
      node(content,'p',(s.soft?'✓ ':'× ')+t('soft')+'  ·  '+(s.center?'✓ ':'× ')+t('center'));
      const recap=node(content,'p',t('best')+' '+records[l.index].stars+' ★'+(s.letter?' · '+t('picked'):''),'tally');
      if(s.letter)recap.insertAdjacentHTML('beforeend',svg('mail'));
      if(volatile)node(content,'p',t('limit'));
      action('again',reset);
      if(l.index!==23)action('next',()=>choose(l.index+1),true);else action('orders',orders,true);
    }else{
      node(content,'p',name==='hard'?'↓ '+Math.ceil(s.vy)+' · '+t('safe',{v:l.cargo.soft}):t('goal'));
      node(content,'p',t(name==='hard'?'brake':name==='drift'?'reverse':'balance'));
      action('orders',orders);action('reset',reset,true);
    }
  }
  if(!dialog.open)dialog.showModal();
  content.scrollTop=0;
  (dialog.querySelector('.primary')||dialog.querySelector('.current')||$('#close')).focus({preventScroll:true});
}
function finish(){
  live=false;
  if(s.stars)save();
  stats();
  art.burst(s.x,s.y-18,s.stars?'star':'dust',18);
  timer=setTimeout(()=>panel(s.result),560);
}
function draw(){if(ready)art.render(s,clock,live)}
function animate(){
  if(!raf&&ready&&!mode&&!document.hidden)raf=requestAnimationFrame(frame);
}
function frame(now){
  raf=0;if(mode||document.hidden)return;
  const dt=A.clamp((now-last)/1000,0,.1);last=now;
  acc+=dt;
  while(acc>=A.dt){
    acc-=A.dt;clock+=A.dt;
    if(s.result){art.effects(A.dt);continue;}
    if(live){
      const letter=s.letter;
      A.step(s);
      if(!letter&&s.letter){art.burst(...s.l.letter,'star');stats();}
    }
    art.tick(s,A.dt,clock,!live);
    if(s.result)finish();
  }
  status();draw();
  if(live||!motion.matches||s.result)animate();
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
motion.addEventListener('change',animate);
function pause(){if(!mode&&ready&&!s.result)panel('pause');}
$('#pause').onclick=pause;
$('#help').onclick=()=>{if(!s.result)panel('help')};
$('#orders').onclick=()=>{if(!s.result)orders()};
function jet(d){
  if(live&&!mode&&A.puff(s,d)){status();draw()}
}
$('#west').onclick=()=>jet(-1);
$('#east').onclick=()=>jet(1);
$('#reset').onclick=reset;
$('#close').onclick=close;
dialog.oncancel=e=>{e.preventDefault();if(!s.result||prevMode)close()};
for(const [id,d] of [['#minus',-1],['#plus',1]]){
  const b=$(id);
  b.onclick=()=>fly(d);
}
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||mode||!ready)return;
  const d=['ArrowUp','w','W','+','='].includes(e.key)?1:['ArrowDown','s','S','-'].includes(e.key)?-1:0;
  if(d){e.preventDefault();if(!e.repeat)fly(d);}
  else if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat)jet(e.key==='ArrowLeft'?-1:1)}
  else if(e.key==='Escape'){e.preventDefault();pause();}
  else if(e.key.toLowerCase()==='r'&&!e.repeat)reset();
});
window.addEventListener('boopland:languagechange',()=>{labels();if(mode)panel(mode)});
window.addEventListener('storage',e=>{if(e.key===key){merge(read());stats();if(mode==='orders')panel(mode)}});
function sleep(){if(live)pause();}
document.addEventListener('visibilitychange',()=>{if(document.hidden)sleep();else{last=performance.now();animate();}});
document.addEventListener('freeze',sleep);
window.addEventListener('pagehide',sleep);
window.addEventListener('blur',sleep);
matchMedia('(orientation: portrait)').addEventListener('change',sleep);
new ResizeObserver(()=>{art.size();draw()}).observe($('#zone'));
choose(window.BooplandFeed?.pick(A.routes.length) ?? Math.min(records.length,23));
const started=art.ready.then(()=>{ready=true;art.size();draw();animate()});
window.BooplandLoader?.waitFor(started);
})();
