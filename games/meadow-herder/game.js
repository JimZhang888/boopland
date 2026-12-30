'use strict';
const herder=(()=>{
 const {Field,levels,W,H,D,R,inside,dt}=Pasture;
 const $=sel=>document.querySelector(sel);
 const t=BooplandI18n.t, scene=new Paint.Scene($('#field')),dialog=$('dialog');
 if(!window.BooplandProgress)return;
 const localProgress=window.BooplandProgress({scores:{best:'min'}});
 const key='boopland:meadow-herder:1';
 let field,active=false,pointer=null,view='',last=0,lag=0,best=[],stored=true,newBest=false;
 let hint='',alertUntil=0,finishAt=0,raf=0,keys=new Set();
 const number=i=>String(i+1).padStart(2,'0');
 const fmt=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
 const exact=frames=>{const tenths=Math.ceil(frames/6);return fmt(tenths/10)+'.'+tenths%10};
 const stars=(n,total=n)=>'<span class="stars">'+Array.from({length:total},(_,i)=>'<svg class="star '+(i<n?'on':'')+'"><use href="#star"/></svg>').join('')+'</span>';
 const grade=(i,v)=>!v?0:v<=levels[i].gold*60?3:v<=levels[i].silver*60?2:1;
 function valid(id){return Number.isInteger(id)&&!!levels[id]}
 function save(){
   const {flock,dog,level,frames,practice,result}=field;
   const run=active&&!result?{frames,crouched:field.crouched,animals:[dog,...flock].map(({x,y,vx,vy,face,phase,home,fear})=>
    ({x,y,vx,vy,face,phase,home,fear}))}:null;
   try{(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify({best,practice,id:level.id,run}));stored=true;}
   catch{stored=false}
   $('#warning').hidden=stored;
 }
 function restore(){
   let data;
   try{data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key))}catch{}
   best=levels.map((l,i)=>{
     const v=data?.best?.[i];return Number.isInteger(v)&&v>0&&v<=l.limit*60?v:0;
   });
   const f=new Field(window.BooplandFeed?.pick(levels.length) ?? (valid(data?.id)?data.id:0),data?.practice===true);
   field=f;
   const r=data?.run;
   if(!Number.isSafeInteger(r?.frames)||r.frames<1||r.frames>1e9||(!f.practice&&r.frames>=f.level.limit*60)||
     !Array.isArray(r.animals)||r.animals.length!==f.flock.length+1)return;
   const bodies=[f.dog,...f.flock];
   for(let i=0;i<r.animals.length;i++){
     const a=r.animals[i],rad=i?R:D;
     if(!a||![a.x,a.y,a.vx,a.vy,a.face,a.phase,a.fear].every(Number.isFinite)||
       a.x<rad||a.x>W-rad||a.y<rad||a.y>H-rad||(i?f.rocks:f.banks).some(b=>inside(a,b))||
       Math.abs(a.face)!==1||Math.abs(a.phase)>1e10||a.fear<0||a.fear>1||
       Math.hypot(a.vx,a.vy)>(i?230:394)||typeof a.home!=='boolean'||(!i&&a.home))return;
     if(!Pasture.route({x:f.level.dog[0],y:f.level.dog[1]},a,f.banks).length)return;
     if(a.home && !f.level.pens.some(p=>(p.color<0||p.color===bodies[i].black)&&Math.abs(a.x-p.x)<p.width/2-20&&(a.y-p.y)*p.dir>=0))return;
   }
   if(r.animals.slice(1).every(a=>a.home))return;
   r.animals.forEach(({x,y,vx,vy,face,phase,home,fear},i)=>{
     Object.assign(bodies[i],{x,y,vx,vy,face,phase,home,fear});
     if(home)f.saved++;
   });
   f.frames=r.frames;f.crouched=r.crouched===true;active=true;
 }
 function label(){
   const l=field.level;
   $('#name').textContent=t('place'+l.id);
   $('#select b').textContent=number(l.id);
   $('#select').ariaLabel=t('fields')+' · '+number(l.id)+' '+t('place'+l.id);
   $('#timed').ariaPressed=String(!field.practice);
   $('#practice').ariaPressed=String(field.practice);
   $('#creep').setAttribute('aria-pressed',String(field.crouched));
   $('#timer use').setAttribute('href',field.practice?'#leaf':'#clock');
   $('#goal').innerHTML=field.practice?t('practice')+' · ∞':thresholds(l);
   hint='';hud();
 }
 function thresholds(l){
   return stars(3)+' '+fmt(l.gold)+' '+stars(2)+' '+fmt(l.silver)+' '+stars(1)+' '+fmt(l.limit);
 }
 function hud(){
   const l=field.level;
   const counter=field.saved+'/'+field.flock.length;
   if($('#count b').textContent!==counter){
     $('#count b').textContent=counter;
     $('#count').ariaLabel=t('saved')+' '+counter;
   }
   const remaining=Math.ceil(l.limit-field.time);
   let time=field.practice?fmt(field.time):fmt(remaining);
   if($('#timer b').textContent!==time)$('#timer b').textContent=time;
   $('#timer').classList.toggle('low',!field.practice&&remaining<=10);
   const kind=field.time<alertUntil?'fear':field.crouched?'stalkTip':l.pens.length>1?'split':
    l.walls.some(b=>b.type==='water')?'crossing':l.start.some(s=>s[2])?'black':active?'keep':'lead';
   if(hint!==kind){hint=kind;$('#hint').textContent=t(hint)}
 }
 function stopInput(){
   if(pointer!==null&&scene.canvas.hasPointerCapture(pointer))scene.canvas.releasePointerCapture(pointer);
   pointer=null;keys.clear();field.path=[];
 }
 function reset(id,practice=field.practice){
   stopInput();active=false;lag=0;alertUntil=finishAt=0;newBest=false;
   field=new Field(id,practice);scene.effects=[];scene.tracks=[];scene.step=0;
   save();label();scene.size(field);dismiss();
 }
 function dismiss(){
   if(dialog.open)dialog.close();
   view='';last=performance.now();request();
 }
 const action=(id,text,fn,main=false)=>{
   const b=document.createElement('button');b.id=id;b.textContent=text;b.onclick=fn;
   if(main)b.className='primary';
   $('#buttons').append(b);
 };
 function pictures(){
   for(const e of document.querySelectorAll('[data-pic]'))Paint.portrait(e,+e.dataset.pic);
 }
 const pic=i=>'<canvas width="180" height="172" data-pic="'+i+'"></canvas>';
 function show(name){
   // Let a tap during the final entry animation reveal the result immediately.
   if(field.result && name!=='fields')name=field.result;
   stopInput();view=name;save();
   const l=field.level,id=l.id,end=!!field.result;
   $('#heading').textContent=t(name==='won'&&id===11?'over':name);
   $('#close').style.visibility=end?'hidden':'visible';
   $('#buttons').replaceChildren();
   const box=$('#content');
   if(name==='fields'){
     box.innerHTML='<div>'+t(field.practice?'practice':'timed')+' · '+stars(1)+' '+best.reduce((sum,x,i)=>sum+grade(i,x),0)+'/36</div><div id="levels"></div>';
     for(const a of levels){
       const n=a.id,v=best[n],b=document.createElement('button');
       b.innerHTML='<b>'+number(n)+'</b><span>'+t('place'+n)+'</span>'+stars(grade(n,v),3)+'<small>'+(v?exact(v):'—')+'</small>';
       if(n===id)b.setAttribute('aria-current','true');
       b.onclick=()=>reset(n);
       $('#levels').append(b);
     }
     if(end)$('#close').style.visibility='visible';
   }else if(name==='help'){
     const item=(i,text)=>'<div class="guide">'+pic(i)+'<p>'+text+'</p></div>';
     box.innerHTML=item(0,t('lead')+' '+t('keep')+' '+t('stalkTip')+' (C)')+item(11,t('black')+' '+t('split'))+item(5,t('crossing'))+
       '<p>'+t('speed')+'</p><div class="times">'+thresholds(l)+'</div><p>'+t('free')+' '+t('change')+'</p>';
     action('ok',t('resume'),dismiss,true);
   }else{
     const won=name==='won';
     const summary=won&&!field.practice?stars(field.stars,3):t('saved')+' '+field.saved+'/'+field.flock.length;
     box.innerHTML='<div class="summary">'+pic(won?3:name==='lost'?7:0)+'<div>'+summary+'<br><strong>'+exact(field.frames)+'</strong></div></div>'+
       '<p>'+number(id)+' · '+t('place'+id)+' · '+t(field.practice?'practice':'timed')+'</p>'+
       (field.practice?'<p>'+t('free')+'</p>':'<div class="times">'+thresholds(l)+'</div><p>'+t('best')+' '+(best[id]?exact(best[id]):'—')+(newBest?' ↑':'')+'</p>');
     if(name==='lost')box.innerHTML+='<p>'+t(l.pens.length>1?'split':'keep')+'</p>';
     if(name==='change')box.innerHTML='<p>'+t('change')+'</p>';
     if(name==='change'){
       $('#heading').textContent=t(field.practice?'timed':'practice');
       action('cancel',t('resume'),dismiss);action('confirm',t('retry'),()=>reset(id,!field.practice),true);
     }else{
       action('choose',t('fields'),()=>show('fields'));
       if(name==='lost')action('relax',t('practice'),()=>reset(id,true));
       action('again',t('retry'),()=>reset(id),name==='lost'||won&&id===11);
       if(won&&id<11)action('next',t('next'),()=>reset(id+1),true);
       if(!end)action('continue',t('resume'),dismiss,true);
     }
   }
   pictures();
   if(!dialog.open)dialog.showModal();
   (name==='help'?$('#close'):dialog.querySelector('.primary')||dialog.querySelector('[aria-current]'))?.focus({preventScroll:true});
   dialog.scrollTop=0;
 }
 function back(){
   if(!field.result)dismiss();
   else if(view==='fields')show(field.result);
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let idle=0;
 function request(){
   clearTimeout(idle);
   if(!raf&&!view&&!document.hidden)raf=requestAnimationFrame(loop);
 }
 function loop(now){
   raf=0;
   if(view||document.hidden)return;
   if(active&&now-last<12){request();return}
   if(active&&!field.result){
     lag+=Math.min(.2,Math.max(0,(now-last)/1000));
     while(lag>=dt&&!field.result){
       if(keys.size){
         const dx=keys.has('ArrowRight')-keys.has('ArrowLeft'),dy=keys.has('ArrowDown')-keys.has('ArrowUp');
         field.aim(field.dog.x+dx*5,field.dog.y+dy*5);
       }
       field.tick();lag-=dt;
       if(field.frames%180===0)save();
     }
     if(field.events.some(e=>e.kind==='shock'))alertUntil=field.time+1.25;
     if(field.result){
       const i=field.level.id;
       if(field.stars&&(!best[i]||field.frames<best[i])){
         best[i]=field.frames;newBest=true;
       }
       stopInput();save();finishAt=now+(field.result==='lost'?80:620);
     }
     hud();
   }
   last=now;
   scene.render(field,now/1000,!active);
   if(field.result&&now>=finishAt)show(field.result);
   else if(active)request();
   else if(!reduced.matches)idle=setTimeout(request,29);
 }
 function init(){
   restore();label();Paint.portrait($('#count canvas'),4);
   const resize=()=>{scene.size(field);scene.render(field,performance.now()/1000,!active)};
   resize();new ResizeObserver(resize).observe($('#board'));
   if(active)show('pause');else request();
   const aim=e=>field.aim(...scene.point(e.clientX,e.clientY));
   reduced.addEventListener('change',request);
   const begin=()=>{if(!active)last=performance.now();active=true;request()};
   const cv=scene.canvas;
   const crouch=()=>{
     if(view||field.result)return;
     field.crouched=!field.crouched;
     $('#creep').setAttribute('aria-pressed',String(field.crouched));
     cv.focus({preventScroll:true});hud();request();if(active&&field.frames)save();
   };
   $('#creep').onclick=crouch;
   cv.onpointerdown=e=>{
     if(view||field.result||pointer!==null||!e.isPrimary||e.button!==0)return;
     e.preventDefault();stopInput();cv.classList.remove('keyboard');cv.focus({preventScroll:true});
     pointer=e.pointerId;cv.setPointerCapture(pointer);begin();aim(e);
   };
   cv.onpointermove=e=>{if(e.pointerId===pointer)aim(e)};
   cv.onpointerup=e=>{if(e.pointerId===pointer)pointer=null};
   cv.onpointercancel=cv.onlostpointercapture=e=>{if(e.pointerId===pointer)stopInput()};
   cv.oncontextmenu=e=>e.preventDefault();
   window.addEventListener('keydown',()=>cv.classList.add('keyboard'));
   cv.onkeydown=e=>{
     if(!view&&!field.result&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.key.startsWith('Arrow')){
       e.preventDefault();keys.add(e.key);begin();
     }
   };
   cv.onblur=()=>keys.clear();
   window.addEventListener('keyup',e=>keys.delete(e.key));
   window.addEventListener('keydown',e=>{
     if(e.code==='KeyC'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey)crouch();
     if(!view&&!field.result&&e.key==='Escape'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();show('pause')}
   });
   $('#select').onclick=()=>show('fields');
   $('#pause').onclick=()=>show('pause');
   $('#help').onclick=()=>show('help');
   $('#close').onclick=back;
   dialog.oncancel=e=>{e.preventDefault();back()};
   $('#retry').onclick=()=>reset(field.level.id);
   for(const practice of [true,false]){
     $(practice?'#practice':'#timed').onclick=()=>{
       if(field.practice!==practice)active?show('change'):reset(field.level.id,practice);
     };
   }
   const pause=()=>{
     if(active&&!view)show(field.result||'pause');
     else save();
   };
   window.addEventListener('blur',()=>{if(active&&!view)pause()});
   window.addEventListener('pagehide',pause);
   window.addEventListener('pageshow',()=>{last=performance.now();request()});
   document.addEventListener('visibilitychange',()=>{
     if(document.hidden){pause();cancelAnimationFrame(raf);raf=0}
     else{last=performance.now();request()}
   });
   window.addEventListener('boopland:languagechange',()=>{
     label();$('#count').ariaLabel=t('saved')+' '+$('#count b').textContent;
     if(view)show(view);
   });
 }
 BooplandLoader.waitFor(Paint.loaded.then(init));
 return {get field(){return field},scene};
})();
