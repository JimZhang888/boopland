'use strict';
const Kitchen = (() => {
 const $=q=>document.querySelector(q),game=$('#game'),dialog=$('dialog'),card=$('#card');
 const {create,step,aim,drop,bowls,hz,top,stars,clamp}=Noodle;
 const T=(k,v)=>BooplandI18n.t('noodle.'+k,v);
 if(!window.BooplandProgress)return;
 const localProgress=window.BooplandProgress({
   merge(next,other){
     next.records.forEach((own,i)=>{
       const v=other.records?.[i];
       if(integer(v?.stars,1,3)&&integer(v.time,400,1e10)){
         own.stars=Math.max(own.stars,v.stars);
         own.time=Math.min(own.time||v.time,v.time);
       }
     });
   }
 });
 const storage='boopland:one-noodle:1';
 const validLevel=n=>Number.isInteger(n)&&!!bowls[n];
 const inRange=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
 const integer=(x,a,b)=>Number.isSafeInteger(x)&&inRange(x,a,b);
 const records=bowls.map(()=>({stars:0,time:0}));
 let s=create(window.BooplandFeed?.pick(bowls.length) ?? 0), available=true, view='', pending, last=0, debt=0, endTime=0;
 let pointer=null, keys=new Set(),loaded=false;
 const time=n=>(Math.ceil(n*10/hz)/10).toLocaleString(BooplandI18n.language,{minimumFractionDigits:1})+' s';
 const count=n=>T('bowl',{n:n+1});
 const stat=n=>records[n].time?time(records[n].time):'—';
 function load(){
   let data;
   try{data=(window.BooplandFeed?.storage ?? localProgress).getItem(storage)}catch{available=false;return}
   try{
     const v=JSON.parse(data);
     if(!v||typeof v!=='object')return;
     records.forEach((r,i)=>{
       const val=v.records?.[i];
       if(integer(val?.stars,1,3)&&integer(val.time,400,1e10))Object.assign(r,{time:val.time,stars:val.stars})
     });
     if(!validLevel(v.level))return;
     s=create(v.level,v.practice===true);
     const a=v.active,b=bowls[s.level];
     if(!a||!integer(a.ticks,1,1e10)||!inRange(a.draw,0,top-.00001)||!inRange(a.x,-148,148)||
       !integer(a.knot,0,b.knots.length)||!integer(a.snags,0,a.ticks)||!integer(a.lock,0,2)||
       !Array.isArray(a.items)||a.items.length!==s.items.length||typeof a.clean!=='boolean'||
       !inRange(a.h,Math.max(0,a.draw-20),a.draw+.01)||a.draw>a.ticks*94/hz+.01)return;
     if((a.lock===2&&!(b.knots[a.knot]-a.draw>=0&&b.knots[a.knot]-a.draw<1))||
       (a.lock===1&&!s.items.some(o=>o.kind===6&&Math.abs(o.h-o.r-a.draw)<1)))return;
     if((a.knot&&b.knots[a.knot-1]>a.draw+6)||b.knots[a.knot]<a.draw-.01)return;
     for(const [i,o] of s.items.entries()){
       const p=a.items[i];
       if(!inRange(p?.cx,o.x-o.drift-.01,o.x+o.drift+.01)||![-1,0,1].includes(p.pass)||
         Boolean(p.pass)!==(a.draw>=o.h)||p.pass===o.side)return;
     }
     for(const [i,o] of s.items.entries())Object.assign(o,{cx:a.items[i].cx,pass:a.items[i].pass});
     for(const k of ['x','h','draw','lock','snags','knot','clean','ticks'])s[k]=a[k];
     s.status='play';drop(s);
     s.nodes.forEach((p,i)=>p.x=s.x*Math.min(1,i*6/Math.max(1,s.h)));
   }catch{/* Ignore malformed JSON without disabling future writes. */}
 }
 function save(){
   const {level,practice,x,h,draw,ticks,knot,snags,clean,items,lock}=s;
   const active=s.status==='play'?{x,h,draw,ticks,knot,snags,clean,lock,items:items.map(({cx,pass})=>({cx,pass}))}:null;
   try{(window.BooplandFeed?.storage ?? localProgress).setItem(storage,JSON.stringify({level,practice,records,active}));available=true;}catch{available=false}
 }
 function release(){pointer=null;keys.clear();drop(s)}
 function hint(){
   if(s.status==='lost'||s.status==='won')return s.status;
   const near=Noodle.guide(s);
   if(s.status==='ready')return s.practice?'free':near?(near.side?'cross':'steer'):'start';
   if(s.lock)return 'snag';
   if(!s.held)return 'again';
   if(s.speed<0)return 'returning';
   if(s.hit>=0&&s.tension<.84)return 'steer';
   if(s.tension>.84)return s.practice?'safe':'slow';
   
   if(bowls[s.level].knots[s.knot]-s.draw<47)return 'loop';

   if(near)return near.side?'cross':'steer';
   return 'up'
 }
 function put(el,v){if(el.textContent!==v)el.textContent=v}
 function attribute(el,key,value){
   if(el.getAttribute(key)!==String(value))el.setAttribute(key,value);
 }
 function caption(el,value){
   if(el.title!==value)el.title=value;
   attribute(el,'aria-label',value);
 }
 function hud(){
   put($('#level'),count(s.level));
   put($('#record span'),stat(s.level));
   caption($('#record'),T('best')+' · '+$('#record span').textContent);
   const key=!s.ticks?'target':'time',value=s.ticks?time(s.ticks):time(hz*bowls[s.level].par);
   put($('#time span'),s.practice&&!s.ticks?'—':value);
   caption($('#time'),T(key)+' · '+$('#time span').textContent);
   for(const id of ['challenge','practice']){
     const on=s.practice===(id==='practice');
     $('#'+id).classList.toggle('primary',on);attribute($('#'+id),'aria-pressed',on);
   }
   const force=Math.min(100,s.tension*90),percent=Math.floor(100*s.draw/top);
   $('#force i').style.left=force+'%';attribute($('#force'),'aria-valuenow',Math.round(force));
   put($('#percent'),percent+'%');attribute($('#percent'),'aria-valuenow',percent);
   put($('#hint'),T(hint()));$('#hint').classList.toggle('warn',!!s.lock||s.tension>.84);
 }
 function build(level=s.level,practice=s.practice){
   release();s=create(level,practice);endTime=0;save();close();hud();
 }
 function close(){
   view='';last=debt=0;if(dialog.open)dialog.close();
   if(loaded)Painter.draw(s,performance.now());hud();wake()
 }
 function element(tag,text,cls='',parent=card){
   const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;
   parent.append(el);return el;
 }
 function button(parent,key,fn,primary=false){
   const b=element('button',T(key),primary?'primary':'',parent);b.onclick=fn;return b;
 }
 function badges(n,where){
   const tag=element('span','★'.repeat(n)+'☆'.repeat(3-n),'stars',where);
   tag.setAttribute('aria-label',T('stars',{n}));
 }
 function change(level,practice){
   if(s.status==='play'&&s.draw>0){pending={level,practice,prev:view};show('switch')}
   else build(level,practice)
 }
 function show(name){
   release();save();view=name;
   card.replaceChildren();
   const end=name==='lost'||name==='won';
   if(end||name==='pause'){
     const icon=element('canvas');icon.setAttribute('aria-hidden','true');
     Painter.portrait(icon,name==='lost'?7:name==='won'?8:6)
   }
   element('h2',T(name)).id='heading';
   if(name==='help'){
     const tips=element('div','','tips');
     ['↑','↔','∞','★','↓'].forEach((icon,i)=>{
       const p=element('p','','',tips);element('b',icon,'',p).setAttribute('aria-hidden','true');
       element('span',T('tip'+(i+1)),'',p);
     });
     button(card,'resume',close,true);
   }else if(name==='choose'){
     const grid=element('div','','grid');
     records.forEach((r,i)=>{
       const b=element('button',String(i+1),'',grid);
       b.setAttribute('aria-current',i===s.level);
       b.title=count(i)+' · '+T('stars',{n:r.stars})+' · '+T('best')+' '+stat(i);
       b.setAttribute('aria-label',b.title);badges(r.stars,b);
       b.onclick=()=>change(i,s.practice);
     });
     element('p','★ '+records.reduce((a,b)=>a+b.stars,0)+' / '+records.length*3,'note');
     button(card,'cancel',back);
   }else if(name==='switch'){
     const row=element('div','','actions');
     button(row,'cancel',back);button(row,'reset',()=>build(pending.level,pending.practice),true);
   }else{
     if(name==='won'&&!s.practice){
       badges(stars(s),card);
       const pace=s.ticks<=hz*bowls[s.level].par;
       element('p',(pace?'✓ ':'× ')+T('target')+' '+time(hz*bowls[s.level].par)+'　'+(s.clean?'✓ ':'× ')+T('clean'),'note')
     }
     if(name==='lost')element('p',T(s.lock?'stuck':s.hit>=0?'steer':'snapped'));
     element('p',count(s.level)+' · '+(s.practice?T('practice'):T('best')+' '+stat(s.level)),'note');
     element('p',Math.floor(s.draw*100/top)+'%　'+T('time')+' '+time(s.ticks));
     const row=element('div','','actions');
     if(name==='pause'){
       button(row,'reset',()=>change(s.level,s.practice));
       button(row,'resume',close,true);
     }else{
       button(row,'retry',()=>build(),name==='lost');
       if(name==='won'&&s.level<bowls.length-1)button(row,'next',()=>build(s.level+1),true);
       else if(name==='lost'&&!s.practice)button(row,'practice',()=>build(s.level,true));
       button(row,'choose',()=>show('choose'),name==='won'&&s.level===bowls.length-1)
     }
   }
   if(!available)element('p',T('unsaved'),'note');
   const a=element('a',BooplandI18n.t('common.back'));a.href=BooplandI18n.withLanguage('../../games.html');
   if(!dialog.open)dialog.showModal();
   (card.querySelector('.primary,[aria-current="true"]')||card.querySelector('button')).focus({preventScroll:true});
   dialog.scrollTop=0
 }
 function back(){
   if(view==='switch'&&pending.prev)show(pending.prev);
   else if(view==='lost'||view==='won')build();
   else if(s.status==='lost'||s.status==='won')show(s.status);
   else close();
 }
 dialog.oncancel=e=>{e.preventDefault();back()};
 $('#picker').onclick=()=>show('choose');
 $('#help').onclick=()=>show('help');
 $('#pause').onclick=()=>show('pause');
 $('#reset').onclick=()=>change(s.level,s.practice);
 $('#practice').onclick=()=>{if(!s.practice)change(s.level,true)};
 $('#challenge').onclick=()=>{if(s.practice)change(s.level,false)};
 const playable=()=>loaded&&!view&&['ready','play'].includes(s.status);
 game.onpointerdown=e=>{
   if(!playable()||pointer||!e.isPrimary||e.button!==0)return;
   keys.clear();game.setPointerCapture(e.pointerId);
   const box=game.getBoundingClientRect();
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY,l:s.x,v:s.h,scale:480/box.width};
   if(s.status==='ready')last=performance.now();
   aim(s,s.x,s.h);wake()
 };
 game.onpointermove=e=>{
   if(!pointer||e.pointerId!==pointer.id)return;
   aim(s,pointer.l+(e.clientX-pointer.x)*pointer.scale,pointer.v+(pointer.y-e.clientY)*pointer.scale*1.12)
 };
 game.onpointerup=game.onpointercancel=game.onlostpointercapture=e=>{
   if(e.pointerId===pointer?.id)release()
 };
 game.oncontextmenu=e=>e.preventDefault();
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==='Escape'&&!view&&playable()){e.preventDefault();show('pause');return}
   if(!playable()||pointer||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
   e.preventDefault();keys.add(e.key);
   if(s.status==='ready'){last=performance.now();aim(s,s.x,s.h);wake()}
 });
 window.addEventListener('keyup',e=>{if(keys.delete(e.key)&&!keys.size)drop(s)});
 function tick(){
   if(keys.size){
     const dx=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
     const dy=Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown'));
     aim(s,s.x+dx*8,s.draw+dy*23)
   }
   step(s);
   if(s.status==='won'||s.status==='lost'){
     if(s.status==='won'&&!s.practice){
       const r=records[s.level];
       r.time=r.time?Math.min(r.time,s.ticks):s.ticks;r.stars=Math.max(r.stars,stars(s));
     }
     release();save();endTime=performance.now();
   }else if(s.ticks%360===0)save()
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let raf=0,idle=0;
 function wake(){
   clearTimeout(idle);
   if(loaded&&!raf&&!view&&!document.hidden)raf=requestAnimationFrame(frame)
 }
 reduced.addEventListener('change',wake);
 function frame(ts){
   raf=0;
   if(!loaded||view||document.hidden)return;
   const dt=last?Math.min(.12,(ts-last)/1000):0;
   if(last&&dt<1/65&&s.status!=='ready'){wake();return}
   last=ts;
   if(s.status==='play'){
     debt+=dt;
     while(debt>=1/hz&&s.status==='play'){tick();debt-=1/hz}
     hud();
   }
   Painter.draw(s,ts,endTime?(ts-endTime)/1000:0);
   if(endTime&&ts-endTime>840)show(s.status);
   else if(s.status!=='ready')wake();
   else if(!reduced.matches)idle=setTimeout(wake,32)
 }
 function resize(){
   const box=game.getBoundingClientRect(),dpr=clamp(devicePixelRatio,1.5,3);
   const w=Math.round(box.width*dpr),h=Math.round(box.height*dpr);
   if(w===game.width&&h===game.height)return;
   release();game.width=w;game.height=h;
   if(loaded)Painter.draw(s,performance.now())
 }
 function interrupt(){
   if(!loaded)return;
   if(!view&&s.status==='play')show('pause');
   else {release();save()}
 }
 window.addEventListener('blur',interrupt);
 window.addEventListener('pagehide',interrupt);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt();else wake();last=0});
 window.addEventListener('boopland:languagechange',()=>{hud();if(view)show(view)});
 new ResizeObserver(resize).observe(game);
 load();hud();
 const init=Promise.all([$('#bowl').decode(),$('#food').decode()]).then(()=>{
   Painter.prepare();resize();loaded=true;Painter.draw(s,performance.now());
   if(s.status==='play')show('pause');
   wake()
 });
 window.BooplandLoader?.waitFor(init);
 return {get state(){return s},get panel(){return view}};
})();




