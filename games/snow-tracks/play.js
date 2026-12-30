(function(){
 'use strict';
 const A=TracksArt,T=SnowTracks,$=id=>document.getElementById(id);
 const dialog=document.querySelector('dialog'),t=(k,v)=>BooplandI18n.t('tracks.'+k,v);
 const key='boopland.snow-tracks.v1',today=()=>{const d=new Date();return 10000*d.getFullYear()+100*(d.getMonth()+1)+d.getDate()};
 const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
   merge(next, other) {
     if (next.day && next.day !== today() && other.day === today() && other.caseNo === 18 + other.day % 54) {
       const active = orderState(other, T.make(other.caseNo, other.day));
       if (active) Object.assign(next, active, {day:other.day, caseNo:other.caseNo});
     }
     if (other.date === next.date && Number.isInteger(other.dailyBest) && other.dailyBest <= 3)
       next.dailyBest = Math.max(next.dailyBest, other.dailyBest);
     next.stars = next.stars.map((n, i) => {
       const v = other.stars?.[i];
       return Number.isInteger(v) && v <= 3 ? Math.max(v, n) : n;
     });
   }
 });
 let caseNo=0,day=0,m,order=[],history=[],stars=Array(72).fill(0),dailyBest=0,completed=false,calendar=today();
 let seat=-1;
 let clue=0,used=0,notice='',assist=null,modal='',movie=false,clock=0;
 const names=()=>t('animals').split(','),name=v=>names()[m.species[v]],portrait=v=>A.svg(m.species[v]);
 const badge=i=>String(i+1).padStart(2,'0'),rank=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 const valid=(a,n)=>Array.isArray(a)&&a.length<=n&&new Set(a.filter(v=>v!==-1)).size===a.filter(v=>v!==-1).length&&a.every(v=>Number.isInteger(v)&&v>=-1&&v<n);
 const full=()=>order.length===m.paths.length&&!order.includes(-1);
 const free=()=>order.includes(-1)?order.indexOf(-1):order.length;
 function orderState(o,puzzle){
   const n=puzzle.paths.length;
   if(!valid(o.order,n))return null;
   return {
     order:o.order,
     history:Array.isArray(o.history)?o.history.filter(h=>valid(h,n)).slice(-32):[],
     used:Number.isSafeInteger(o.used)&&o.used>0?o.used:0,
     completed:!!o.completed&&T.check(puzzle,o.order).ok
   };
 }
 function save(){
   if(calendar!==today()){calendar=today();dailyBest=0}
   try{tabSave.setItem(key,JSON.stringify({caseNo,day,order,used,stars,history,completed,dailyBest,date:today()}))}catch{}
 }
 function load(){
   try{
     const o=JSON.parse(tabSave.getItem(key));
     const validStars=v=>Number.isInteger(v)&&v>=0&&v<=3;
     if(Array.isArray(o?.stars))stars=stars.map((v,i)=>validStars(o.stars[i])?o.stars[i]:v);
     if(o?.date===today()&&validStars(o.dailyBest))dailyBest=o.dailyBest;
     if(o&&Number.isInteger(o.caseNo)&&o.caseNo>=0&&o.caseNo<T.total){
       day=o.day===today()?o.day:0;caseNo=o.caseNo;
       m=T.make(caseNo,day);
       const active=(!o.day||day)&&orderState(o,m);
       if(active)({order,history,used,completed}=active);
     }
   }catch{}
   if(!m){caseNo=window.BooplandFeed?.pick(T.total) ?? 0;m=T.make(caseNo);}
 }
 function openDaily(){
   const d=today();
   if(d===day&&!completed){close();return}
   switchTo(18+d%54,d,d!==day);
 }
 function switchTo(i,d=0,resume=false){
   stop();close();caseNo=i;day=d;m=T.make(i,d);clue=used=0;assist=null;completed=false;
   seat=-1;history=[];order=[];notice='';
   // A second page may already be playing today's case.
   if(resume){
     try{
       const o=JSON.parse(tabSave.getItem(key));
       if(o?.day===d&&o.caseNo===i){
         const active=orderState(o,m);
         if(active&&!active.completed)({order,history,used}=active);
         if(o.date===d&&Number.isInteger(o.dailyBest)&&o.dailyBest>=0&&o.dailyBest<=3){
           calendar=d;dailyBest=o.dailyBest;
         }
       }
     }catch{}
   }
   save();render();
 }
 function text(c){
   if(!m.timed&&c.kind==='clock')return t('slot',{a:name(c.a),n:c.value+1});
   const k=c.kind==='print'?(m.timed?'cross':'before'):c.kind;
   const s=t(k,{a:name(c.a),b:c.b==null?'':name(c.b),n:c.value});
   if(!m.timed||c.cell==null)return s;
   return c.b==null?s+' · '+c.da+' '+t('step'):s+' · '+name(c.a)+' +'+c.da+' < '+name(c.b)+' +'+c.db;
 }
 function overlay(c){
   const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
   el.setAttribute('viewBox','-20 -15 40 30');el.setAttribute('aria-hidden','true');
   el.style.cssText='width:42px;flex:none;align-self:center';
   el.innerHTML='<g transform="translate(-5 0) rotate(-28) scale(1.45)" opacity=".65">'+A.stamp(m.species[c.a])+'</g>'+
    '<g transform="translate(5 2) rotate(25) scale(1.45)" stroke="#fffaf0" stroke-width="1.4" paint-order="stroke">'+A.stamp(m.species[c.b])+'</g>';
   return el;
 }
 function board(){
   const node=$('board');
   let html='<svg viewBox="0 0 490 490" aria-hidden="true">';
   for(let i=0;i<49;i++){
     const [x,y]=A.xy(i);
     html+='<circle cx="'+x+'" cy="'+y+'" r="2.3" fill="#98afbb" opacity=".45"/>';
   }
   const c=m.clues[clue];
   m.paths.forEach((route,i)=>{
     html+='<g opacity="'+(i===c.a||i===c.b?'1':'.52')+'">'+A.trail(route,m.species[i])+'</g>';
   });
   if(c.cell!=null){
     const [x,y]=A.xy(c.cell);
     html+='<circle cx="'+x+'" cy="'+y+'" r="27" stroke="#9e6b35" stroke-width="2" stroke-dasharray="4 4" fill="none"/>';
   }
   node.innerHTML=html+'</svg>';
   function mark(cell,cls,label,fn,body){
     const b=document.createElement('button'),[x,y]=A.xy(cell);
     b.className=cls;b.setAttribute('aria-label',label);b.title=label;b.innerHTML=body;
     b.style.left=x/4.9+'%';b.style.top=y/4.9+'%';b.onclick=fn;node.append(b);
   }
   m.clues.forEach((p,i)=>{
     if(p.kind==='print')mark(p.cell,'cross'+(p.cell===c.cell?' current':''),text(p),()=>select(i),i+1);
   });
   m.paths.forEach((route,i)=>mark(route[0],'animal'+(order.includes(i)?' selected':'')+(i===c.a||i===c.b?' clued':''),name(i),()=>pick(i),portrait(i)));
 }
 function select(i){
   if(movie)stop();
   clue=(i+m.clues.length)%m.clues.length;notice='';assist=null;render();
 }
 function line(){
   const c=m.clues[clue];
   $('tag').textContent=t(c.kind==='print'?'print':'witness')+'  '+(clue+1)+' / '+m.clues.length+'   ·   '+t('book')+' ↗';
   $('statement').textContent=text(c);
   $('note').classList.toggle('bad',notice==='bad');
   let note=notice?t(notice):full()?t('swap'):order.length&&!m.timed?t('more'):m.timed?t('timing'):t('intro');
   if(!notice&&!m.timed&&(order.length===1||order.includes(-1)))note=t('seat');
   if(seat>=0){
     const slot=m.timed?seat+'′':seat+1;
     note=t('setSeat',{n:slot});
     if(m.timed&&c.kind==='print')note+=' · '+name(c.a)+' '+(seat+c.da)+'′ / '+name(c.b)+' '+(seat+c.db)+'′';
   }
   if(assist)note=t('slot',{a:name(assist.animal),n:assist.index+1})+
    (assist.clues.length?' · '+t('see')+' '+assist.clues.map(i=>i+1).join(', '):'');
   if(completed)note=t('good')+'  '+rank(Math.max(1,3-used));
   $('note').textContent=note;
 }
 function row(box,slot){
   const node=$(box);node.replaceChildren();
   for(let j=0;j<m.paths.length;j++){
     const b=document.createElement('button'),i=slot?order[j]:j;
     const label=m.timed?j+'′':j+1;
     if(i==null||i<0){
       b.innerText=label;
       b.className=seat===j?'reserved':seat<0&&j===free()?'emptyNext':'';
       b.setAttribute('aria-pressed',seat===j);b.title=t('seat');
       b.onclick=()=>{
         if(movie||completed)return;
         seat=seat===j?-1:j;notice='';assist=null;render()
       }
     }
     else{
       b.innerHTML=portrait(i)+(slot?'<span class="sup">'+label+'</span>':'');
       b.className=slot?'full':order.includes(i)?'used':assist?.animal===i?'mark':'';
       b.setAttribute('aria-label',(slot?label+' ':'')+name(i));b.title=name(i);
       b.onclick=()=>pick(i);
       if(slot&&!completed)enableSwap(b,j);
     }
     node.append(b);
   }
 }
 function enableSwap(b,j){
   let drag=null,cancelClick=false;
   const target=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('#slots button');
   function clear(){
     drag?.over?.classList.remove('drop');b.classList.remove('moving');drag=null;
   }
   b.onpointerdown=e=>{
     if(movie||!e.isPrimary||e.button!==0)return;
     cancelClick=false;b.setPointerCapture(e.pointerId);
     drag={x:e.clientX,y:e.clientY,id:e.pointerId};
   };
   b.onpointermove=e=>{
     if(!drag||drag.id!==e.pointerId)return;
     if(!cancelClick&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
     cancelClick=true;b.classList.add('moving');
     drag.over?.classList.remove('drop');drag.over=target(e);drag.over?.classList.add('drop');
   };
   b.onpointerup=e=>{
     if(!drag||drag.id!==e.pointerId)return;
     const k=Array.from($('slots').children).indexOf(target(e));
     clear();
     if(k<0||j===k||!cancelClick)return;
     const a=T.schedule(order,m.paths.length,order[j],k);
     // Keep the captured button in the DOM through the matching touchend.
     requestAnimationFrame(()=>{if(b.isConnected)change(a)});
   };
   b.onlostpointercapture=clear;b.onpointercancel=clear;
   b.onclick=e=>{if(!cancelClick||e.detail===0)pick(order[j])};
 }
 function render(){
   $('number').textContent=day?'☀ '+rank(dailyBest):badge(caseNo)+' / 72';
   board();line();row('slots',true);row('roster',false);
   $('undo').disabled=seat<0&&!history.length||completed;
   $('hint').disabled=completed;
   $('check').textContent=completed?t(day||caseNo===71?'cases':'next'):t('check');
   $('check').disabled=!completed&&!full();
 }
 function change(a){
   if(movie||completed)return;
   history.push(order);if(history.length>32)history.shift();
   seat=-1;order=a;notice='';assist=null;save();render();
 }
 function pick(i){
   if(movie||completed||i<0||i>=m.paths.length)return;
   change(T.schedule(order,m.paths.length,i,seat));
 }
 function check(){
   if(movie)return;
   if(completed){if(day||caseNo===71)open('cases');else switchTo(caseNo+1);return}
   const result=T.check(m,order);
   if(!result.full)return;
   assist=null;
   if(!result.ok){clue=result.conflicts[0];used++;notice='bad';save();render();return}
   completed=true;
   const earned=Math.max(1,3-used);
   if(!day)stars[caseNo]=Math.max(stars[caseNo],earned);
   else if(day===today())dailyBest=Math.max(dailyBest,earned);
   save();render();open('good');
 }
 function stop(){
   cancelAnimationFrame(clock);movie=false;
   document.querySelectorAll('.actor').forEach(n=>n.remove());
   $('board').classList.remove('playing');
 }
 function replay(){
   stop();close();movie=true;$('board').classList.add('playing');
   const actors=order.map(v=>{
     const el=document.createElement('div');el.className='actor';el.innerHTML=portrait(v);
     $('board').append(el);return el;
   });
   const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const start=performance.now(),interval=m.timed?510:225;
   function draw(now){
     const step=(now-start)/interval;
     actors.forEach((el,j)=>{
       const p=step-(m.timed?j:j*7),r=m.paths[order[j]];
       const k=Math.max(0,Math.min(6,reduce?Math.floor(p):p));
       const [x,y]=A.xy(r[0]),[tx,ty]=A.xy(r[6]);
       el.style.left=(x+(tx-x)*k/6)/4.9+'%';
       el.style.top=(y+(ty-y)*k/6)/4.9+'%';
       el.style.opacity=p<0?0:p<6.95?1:.35;
     });
     if(step>(m.timed?order.length+6:order.length*7)){stop();open('good');return}
     clock=requestAnimationFrame(draw);
   }
   clock=requestAnimationFrame(draw);
 }
 function close(){modal='';if(dialog.open)dialog.close()}
 const dailyLabel=()=>'☀ '+t('daily')+'   '+rank(calendar===today()?dailyBest:0);
 window.BooplandDay?.onChange(()=>{
   const entry=$('dailyEntry');
   if(entry)entry.textContent=dailyLabel();
 });
 function open(kind){
   stop();modal=kind;const el=$('details');el.replaceChildren();
   $('heading').textContent=t(kind);
   const add=(tag,value,cls='',p=el)=>{const n=document.createElement(tag);n.className=cls;n.textContent=value;p.append(n);return n};
   const button=(v,fn,cls='',p)=>{const b=add('button',v,cls,p);b.onclick=fn;return b};
   const done=$('done');done.textContent=t('close');done.onclick=close;
   if(kind==='help'){
     for(const k of ['intro','more','swap','seat','rule','late','timing','stars'])add('p',t(k));
     button(t('book'),()=>open('book'));
   }else if(kind==='book'){
     add('p',m.timed?t('timing'):t('rule'));
     if(m.timed)add('p',t('late'));
     m.clues.forEach((c,i)=>{
       const reviewed=full()&&(notice==='bad'||completed);
       const conflict=reviewed&&!T.pass(c,order);
       const b=button((reviewed?conflict?'✕ ':'✓ ':'')+(i+1)+'. '+text(c),()=>{close();select(i)},i===clue?'current':'');
       if(c.kind==='print')b.prepend(overlay(c));
       if(conflict)b.classList.add('contradiction');
       if(reviewed&&m.timed&&c.kind==='print'){
         const x=order.indexOf(c.a),y=order.indexOf(c.b);
         const label=b.lastChild,lines=document.createElement('span');
         lines.append(label,document.createElement('br'),x+'+'+c.da+' = '+(x+c.da)+'′   ·   '+y+'+'+c.db+' = '+(y+c.db)+'′');
         b.append(lines);
       }
     });
   }else if(kind==='good'){
     add('div',rank(Math.max(1,3-used)),'ribbon');
     add('p',order.map(name).join(' → '));
     button(t('replay'),replay);
     button(t('reset'),()=>switchTo(caseNo,day));
     done.textContent=t(day||caseNo===71?'cases':'next');done.onclick=check;
   }else{
     add('div','★ '+stars.reduce((a,b)=>a+b,0)+' / 216');
     button(dailyLabel(),openDaily).id='dailyEntry';
     const grid=add('div','','grid');
     stars.forEach((v,i)=>{
       const b=button(badge(i),()=>switchTo(i),i===caseNo&&!day?'current':'',grid);add('small',v?rank(v):'·','',b);
     });
   }
   if(!dialog.open)dialog.showModal();
   el.scrollTop=0;
 }
 $('help').onclick=()=>open('help');$('levels').onclick=()=>open('cases');
 $('evidence').onclick=()=>open('book');
 $('previous').onclick=()=>select(clue-1);$('following').onclick=()=>select(clue+1);
 $('close').onclick=close;dialog.oncancel=e=>{e.preventDefault();close()};
 $('check').onclick=check;$('reset').onclick=()=>switchTo(caseNo,day);
 function undo(){
   if(seat>=0){seat=-1;render();return}
   if(!history.length||completed)return;
   order=history.pop();notice='';assist=null;save();render();
 }
 // Some touch browsers suppress the first synthetic click right after a swipe.
 // Handle the actual release, keeping native click for mouse, voice and keyboard.
 let undoTouch=null;
 $('undo').onpointerdown=e=>{undoTouch=e.pointerType==='touch'&&e.isPrimary?e.pointerId:null};
 $('undo').onpointercancel=()=>{undoTouch=null};
 $('undo').onpointerup=e=>{
   if(e.pointerId!==undoTouch)return;
   undoTouch=null;
   if($('undo').contains(document.elementFromPoint(e.clientX,e.clientY)))undo();
 };
 $('undo').onclick=e=>{
   if(e.pointerType!=='touch'&&!e.sourceCapabilities?.firesTouchEvents)undo();
 };
 $('hint').onclick=()=>{
   if(completed)return;
   seat=-1;const h=T.hint(m,order);
   if(!h){notice='good';line();return}
   if(assist?.index!==h.index)used++;
   assist=h;clue=h.clues[0]??clue;save();render();
 };
 document.addEventListener('keydown',e=>{
   if(dialog.open||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
   if(e.key==='Escape'&&movie){stop();return}
   if(/^[1-6]$/.test(e.key))pick(Number(e.key)-1);
   if(e.key==='ArrowRight')select(clue+1);if(e.key==='ArrowLeft')select(clue-1);
   if(e.key==='Backspace'||e.key==='z')$('undo').click();
   if(e.key==='Enter'&&!e.target.closest('button,a'))check();
 });
 addEventListener('boopland:languagechange',()=>{stop();render();if(modal)open(modal)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 load();render();
})();
