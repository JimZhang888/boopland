(() => {
 'use strict';
  const localProgress = window.BooplandProgress({
    merge(next, other, before) {
      for (let i=0; i<3*N; i++) {
        const path=other.paths?.[i], best=other.best?.[i];
        if (path!=null && next.paths[i]===before.paths?.[i] && replay(make(i),path)) next.paths[i]=path;
        if (best && (!next.best[i] || best.length<next.best[i].length) && replay(make(i),best)?.at(-1)?.won) next.best[i]=best;
      }
    }
  });
 const E=window.Cottage, A=window.CottageArt, I=window.BooplandI18n, t=I.t;
 const $=id=>document.getElementById(id), sheet=$('sheet'), N=E.levels.length;
 const icon=(name,d=1)=>'<i>'+A.svg(A.turn(d,A.icons[name]))+'</i>';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 $('palette').innerHTML=A.defs;
 document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=A.svg(A.icons[el.dataset.icon]));
 const storeKey='boopland.walking-cottage.v1';
 let save={cur:0,paths:{},best:{}}, storage;
 function replay(l,path) {
   if(typeof path!=='string' || path.length>50000) return null;
   const states=[l.start];
   for(const c of path){
     const d=E.arrows.indexOf(c);
     if(d<0)return null;
     const s=l.move(states.at(-1),d);
     if(s.error) return null;
     states.push(s);
   }
   return states;
 }
 const sets=['base','picnic','skid'],marks=['house','cheese','pond'];
 const make=n=>E.level(E.levels[n%N],n>=N&&n<2*N,n>=2*N);
 const current=()=>Math.floor(save.cur/N);
 try {
   storage=window.BooplandFeed?.storage ?? localProgress;
   const raw=JSON.parse(storage.getItem(storeKey));
   if(raw){
     if(Number.isInteger(raw.cur)&&raw.cur>=0&&raw.cur<3*N) save.cur=raw.cur;
     for(let n=0;n<3*N;n++){
       const l=make(n);
       for(const field of ['paths','best']){
         const v=raw[field]?.[n], p=replay(l,v);
         if(p && (field==='paths' || p.at(-1).won)) save[field][n]=v;
       }
     }
   }
 }catch{}
 function persist(){
   try{storage?.setItem(storeKey,JSON.stringify(save));}catch{}
 }
 window.addEventListener('pagehide',persist);
 let L,S,trail,path,s,backup,face,mode,tab,cue,winTimer,infoTimer,swipe,plan=[];
 const boards=[$('inside'),$('outside')], stage=$('stage');
 const chapters=['walls','keys','wheels','latch','ice','journey'];
 const parCache={};
 const level=()=>save.cur%N;
 const chapter=()=>t(chapters[Math.floor(level()/4)]);
 const dead=()=>!Number.isFinite(S.left(s));
 const number=i=>String(i%N+1).padStart(2,'0');
 const moves=n=>t('moves',{n});
 const past=()=>save.best[save.cur]?.length;
 const frame=grid=>[-24,-24,grid.w*100+48,grid.h*100+52].join(' ');
 // Maximise both boards together. On a tall screen they use different
 // cell sizes, allowing a 6-wide garden to fit below a 3-wide room.
 function layout(){
   const w=stage.clientWidth,h=stage.clientHeight;
   const ratios=boards.map(b=>b.viewBox.baseVal.width/b.viewBox.baseVal.height);
   const stack=w<h*1.04 || (innerWidth<=innerHeight&&w<h*1.4);
   stage.classList.toggle('stack',stack);
   const gap=parseFloat(getComputedStyle(stage).gap)||0;
   const side=stack&&h<416;
   stage.classList.toggle('side',side);
   const captions=boards.map(b=>side?0:b.previousElementSibling.getBoundingClientRect().height);
   const free=h-(stack?captions[0]+captions[1]+gap:Math.max(...captions));
   const hh=stack?Math.min(free/2,w/ratios[0]):Math.min(free,(w-gap)/(ratios[0]+ratios[1]));
   let heights=[hh,hh];
   if(stack){
     heights[1]=Math.min((w-(side?62:0))/ratios[1],free-hh);
     heights[0]=Math.min((w-(side?62:0))/ratios[0],free-heights[1],free*.56);
   }
   boards.forEach((b,i)=>{
     const ht=Math.max(24,heights[i]-.6);
     b.style.height=ht+'px';b.style.width=ht*ratios[i]+'px';
     b.parentNode.style.width=ht*ratios[i]+'px';
   });
 }
 new ResizeObserver(layout).observe(stage);
 function begin(n,fresh=false){
   clearTimeout(winTimer);clearTimeout(infoTimer);swipe=null;backup=null;plan=[];
   save.cur=n; L=make(n); S=E.analyze(L); parCache[n]=S.par;
   path=fresh?'':(save.paths[n]||'');
   trail=replay(L,path);s=trail.at(-1);
   face=path?E.arrows.indexOf(path.at(-1)):1;cue=-1;
   const base=A.base(L);
   boards.forEach((b,i)=>{
     b.setAttribute('viewBox',frame(i?L.outside:L.inside));
     b.firstElementChild.innerHTML=base[i];
   });
   save.paths[n]=path;persist();render();layout();
   if(s.won) show('won');
 }
 function say(key,style='',values={},duration=0){
   clearTimeout(infoTimer);
   $('notice').className=style;
   $('message').textContent=t(key,values);
   if(duration) infoTimer=setTimeout(message,duration);
 }
 function suggest(){
   if(cue>=0) return cue;
   if(level()!==0||L.picnic||L.skid||past()||s.won) return -1;
   return S.hint(s);
 }
 function message(){
   if(s.won) return say('won','good');
   if(dead())return say('dead','warn');
   if(cue>=0){
     const next=L.move(s,cue);
     const key=next.won?'out':next.h!==s.h?'push':next.b!==s.b?'roll':'walk';
     return say(key,'good',{d:'↑→↓←'[cue],n:S.left(s)});
   }
   if(!path && backup) return say('reset','',{},3000);
   if(L.skid&&!path)return say('skidTip');
   if(L.ready(s))return say(s.m===L.aligned(s).m?'cross':'aligned','good',{d:'↑→↓←'[L.aligned(s).d]});
   if(L.aligned(s))return say(L.missing(s).some(i=>i.c==='K')?'needKey':'needCheese');
   if(L.picnic&&L.missing(s).some(i=>i.c==='C')&&!path)return say('picnicTip');
   if(!level()&&!past()&&!L.picnic&&!L.skid){
     if(!path)return say('first');
     if(s.m===8&&s.h===L.start.h)return say('again');
     if(s.h===L.start.h+1&&s.m===8)return say('pushed','good');
   }
   if(level()===2&&!path)return say('turn');
   if(L.latch&&!(s.k&L.latch))return say('matTip');
   if(!path&&level()>=16&&level()<20)return say('iceTip');
   if(!path&&level()>=8&&level()<12)return say('cartTip');
   if(L.missing(s).some(i=>i.c==='K'))return say('keyTip');
   if(L.missing(s).length)return say('picnicTip');
   if(L.doors.length>1)return say('two');
   return say('goal');
 }
 function render(push=false){
   $('num').textContent=number(save.cur)+' / '+N;
   $('levels').firstElementChild.innerHTML=A.svg(L.skid?A.icons.pond:L.picnic?A.icons.cheese:A.icons.grid);
   $('chapter').textContent=chapter();
   $('levels').setAttribute('aria-label',t('levels')+' '+(current()?t(sets[current()])+' ':'')+number(save.cur)+' · '+chapter());
   $('count').textContent=moves(path.length);
   $('par').textContent=t('par',{n:S.par});
   $('best').textContent=past()?t('best',{n:past()}):'';
   $('undo').disabled=!path&&!backup;
   $('hint').classList.toggle('rescue',dead()||!!s.won);
   $('hint').lastElementChild.textContent=t(s.won?'result':dead()?'recover':cue>=0?'hide':'hint');
   $('items').innerHTML=L.items.map(i=>'<span class="'+(s.k&i.bit?'got':'')+'">'+icon(i.c==='K'?'key':'cheese')+(s.k&i.bit?'✓':'')+'</span>').join('');
   $('items').setAttribute('aria-label',t('items',{n:L.items.length-L.missing(s).length,m:L.items.length}));
   const marked=suggest();
   const parts=A.pieces(L,s,face,push,marked,plan);
   boards.forEach((b,i)=>b.lastElementChild.innerHTML=parts[i]);
   const gate=document.querySelector('.gate');
   if(gate)gate.style.display=s.k&L.latch?'none':'';
   message();
 }
 function animate(el,frames,ms=170){
   if(el && !motion.matches && el.animate) return el.animate(frames,{duration:ms,easing:'ease-out'});
 }
 function slide(name,grid,before,after){
   if(before===after)return;
   const x=before%grid.w-after%grid.w,y=Math.floor(before/grid.w)-Math.floor(after/grid.w);
   animate($(name),[{transform:'translate('+x*100+'px,'+y*100+'px)'},{transform:'translate(0,0)'}],(name==='house'?196:107)+Math.max(0,Math.abs(x+y)-1)*54);
 }
 function bump(el,d,amp=6){
   if(!el)return;
   animate(el,[{translate:'0px 0px'},{translate:E.dx[d]*amp+'px '+E.dy[d]*amp+'px'},{translate:'0px 0px'}],190);
 }
 function update(old,d){
   clearTimeout(winTimer);s=trail.at(-1);
   if(plan[0]===d&&d!=null)plan.shift();else plan=[];
   cue=plan[0]??-1;
   save.paths[save.cur]=path;
   if(s.won&&(!past()||past()>path.length))save.best[save.cur]=path;
   persist();render(d!=null&&old.h!==s.h);
   slide('mouse',L.inside,old.m,s.m);
   slide('house',L.outside,old.h,s.h);
   slide('cart',L.inside,old.b,s.b);
   if(s.won){
     if(d!=null)animate($('mouse'),[
       {transform:'translate('+(-E.dx[d]*72)+'px,'+(-E.dy[d]*72)+'px)',opacity:0},
       {transform:'translate(0,-18px)',opacity:1},
       {transform:'translate(0,0)'}
     ],340);
     winTimer=setTimeout(()=>{if(!sheet.open&&s.won) show('won')},motion.matches?20:420);
   }else if(d!=null){
     if(s.h!==old.h){
       bump($('inside'),d,4);
       if(s.m===old.m)bump($('mouse'),d,8);
       const pushed=s;
       setTimeout(()=>{
         if($('mouse')&&s===pushed&&$('inside').querySelector('.pop')){
           $('inside').lastElementChild.innerHTML=A.pieces(L,s,face,false,suggest())[0];
         }
       },motion.matches?125:215);
     }
     if(s.k!==old.k&&!dead()){
       const got=L.items.find(i=>i.bit&(s.k^old.k));
       say(!got?'opened':got.c==='K'?'gotKey':'gotCheese','good',{},1050);
       animate($('items'),[{transform:'scale(1.2)'},{transform:'none'}],380);
     }
   }
 }
 function step(d){
   if(sheet.open||s.won||document.hidden)return;
   face=d;
   const next=L.move(s,d);
   if(next.error){
     render();
     const err=next.error;
     const tile=document.querySelector('[data-'+(['closet','stuck'].includes(err)?'in':'out')+'="'+next.at+'"]');
     bump($('mouse'),d,9);bump(err==='stuck'?$('cart'):tile||$('house'),d);
     if(!dead())say(err,'warn',{},1800);
     return;
   }
   const old=s;
   trail.push(next);path+=E.arrows[d];backup=null;
   update(old,d);
 }
 function undo(toSafe=false){
   if(sheet.open)return;
   swipe=null;
   if(!path){
     if(backup){path=backup;backup=null;trail=replay(L,path);s=trail.at(-1);update(s);}
     return;
   }
   const old=s;
   do{path=path.slice(0,-1);trail.pop();}while(toSafe&&path&&!Number.isFinite(S.left(trail.at(-1))));
   face=path?E.arrows.indexOf(path.at(-1)):1;
   update(old);
 }
 function restart(){
   swipe=null;
   if(sheet.open)sheet.close();
   const old=s;
   if(path&&!s.won) backup=path;
   trail=[L.start];path='';face=1;update(old);
 }
 function hint(){
   if(sheet.open)return;
   if(s.won)return show('won');
   if(dead())return undo(true);
   if(cue>=0)plan=[];
   else{
     let u=s;
     while(!u.won){
       const d=S.hint(u);
       if(d<0)break;
       const v=L.move(u,d);
       plan.push(d);
       if(v.b!==u.b||v.h!==u.h||v.won)break;
       u=v;
     }
   }
   cue=plan[0]??-1;
   render();
 }
 function buttons(list){
   const wrap=document.createElement('div');wrap.className='options';
   list.forEach(([name,fn,cls='',art=''])=>{
     const b=document.createElement('button');b.type='button';b.className=cls;
     if(mode==='won'&&cls==='primary')b.autofocus=true;
     if(art)b.innerHTML=icon(art);
     b.append(t(name));b.onclick=fn;wrap.append(b);
   });
   $('content').append(wrap);
 }
 const total=page=>Array.from({length:N},(_,i)=>save.best[i+page*N]).filter(Boolean).length;
 function switchTo(n,again=false){
   sheet.close();
   begin(n,again||!!replay(make(n),save.paths[n])?.at(-1).won);
 }
 function show(type){
   swipe=null;
   mode=type;
   const c=$('content');c.replaceChildren();
   $('heading').textContent=t(type);
   if(type==='levels'){
     const set=i=>()=>{tab=i;show('levels');};
     buttons(sets.map((key,i)=>[key,set(i),tab===i?'picked':'',marks[i]]));
     c.insertAdjacentHTML('beforeend','<small>'+t(['goal','picnicTip','skidTip'][tab])+'</small>');
     const box=document.createElement('div');box.className='tiles';
     for(let i=0;i<N;i++){
       const n=tab*N+i,b=document.createElement('button'),best=save.best[n]?.length;
       if(best&&!parCache[n])parCache[n]=E.analyze(make(n)).par;
       b.className=n===save.cur?'active':save.paths[n]&&!best?'started':'';
       b.textContent=number(i);
       if(best)b.innerHTML+=icon(best===parCache[n]?'star':'check');
       b.title=t(chapters[Math.floor(i/4)])+' '+number(i)+(best?' · '+t('best',{n:best}):'');
       b.setAttribute('aria-label',b.title);
       b.onclick=()=>switchTo(n);box.append(b);
     }
     c.append(box);
     c.insertAdjacentHTML('beforeend','<p>'+t('cleared',{n:total(tab),m:N})+'</p><small>'+icon('star')+t('starHelp')+'</small>');
     const notice=(window.BooplandFeed??window.BooplandStorage)?.saveNote;
    if(notice)c.insertAdjacentHTML('beforeend','<small>'+notice+'</small>');
   }else if(type==='help'){
     const lines=[['mouse','control'],['house','rule'],['flag','exit'],['star','starHelp']];
     if(L.items.some(i=>i.c==='K'))lines.push(['key','keyTip']);
     if(L.skid)lines.unshift(['pond','skidTip']);
     if(L.picnic)lines.push(['cheese','picnicTip']);
     if(s.b>=0)lines.push(['cart','cartTip']);
     if(L.latch)lines.push(['mat','matTip']);
     if(L.outside.cells.includes('~'))lines.push(['pond','iceTip']);
     for(const [k,v] of lines)c.insertAdjacentHTML('beforeend','<div class="line">'+icon(k)+'<span>'+t(v)+'</span></div>');
     c.insertAdjacentHTML('beforeend','<p class="keys">WASD / ↑↓←→　Z · '+t('undo')+'　H · '+t('hint')+'　R · '+t('restart')+'</p>');
     buttons([['play',()=>sheet.close(),'primary']]);
   }else{
     const page=current(),other=(page+1)%sets.length,done=total(page),all=done===N;
     $('heading').textContent=t(all?'all':path.length===S.par?'perfect':'won');
     c.innerHTML='<div class="finish">'+A.finish(L.picnic)+'</div><p class="result">'+icon(path.length===S.par?'star':'check')+moves(path.length)+'　·　'+t('par',{n:S.par})+'</p><small>'+t('best',{n:past()})+'　·　'+t('cleared',{n:done,m:N})+'</small>';
     let next=save.cur+1;
     if(level()===N-1||all){
       const first=Array.from({length:N},(_,i)=>page*N+i).find(n=>!save.best[n]);
       next=first??other*N;
     }
     buttons([['retry',restart],[all?sets[other]:'next',()=>switchTo(next),'primary']]);
     buttons([...(all?[]:[[sets[other],()=>switchTo(level()+other*N),'',marks[other]]]),['levels',openLevels,'','grid']]);
   }
   if(!sheet.open)sheet.showModal();
   sheet.querySelector('#content').scrollTop=0;
 }
 function openLevels(){tab=current();show('levels');}
 $('close').onclick=()=>sheet.close();
 $('levels').onclick=openLevels;
 $('help').onclick=()=>show('help');
 $('undo').onclick=()=>undo();$('hint').onclick=hint;$('restart').onclick=restart;
 sheet.addEventListener('click',e=>{
   if(e.target!==sheet)return;
   const r=sheet.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close();
 });
 let keyTime=0;
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
   const k=e.key.toLowerCase();
   if(sheet.open){
     if(mode==='won'&&!e.repeat&&k==='r')restart();
     return;
   }
   const d=['arrowup','arrowright','arrowdown','arrowleft','w','d','s','a'].indexOf(k);
   if(d<0&&!['z','r','h','?'].includes(k))return;
   e.preventDefault();
   if(e.repeat&&(performance.now()-keyTime<115||d<0&&k!=='z'))return;
   keyTime=performance.now();
   if(d>=0)step(d%4);
   else if(k==='r')restart();
   else if(k==='h')hint();
   else if(k==='z')undo();
   else show('help');
 });
 stage.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||sheet.open||s.won)return;
   swipe={id:e.pointerId,x:e.clientX,y:e.clientY};stage.setPointerCapture(e.pointerId);
 });
 function cancelSwipe(e){if(swipe?.id===e.pointerId)swipe=null}
 stage.addEventListener('pointercancel',cancelSwipe);
 stage.addEventListener('lostpointercapture',cancelSwipe);
 window.addEventListener('blur',()=>swipe=null);
 stage.addEventListener('pointerup',e=>{
   if(!swipe||swipe.id!==e.pointerId)return;
   let x=e.clientX-swipe.x,y=e.clientY-swipe.y;swipe=null;
   const direction=()=>Math.abs(x)>Math.abs(y)?x>0?1:3:y>0?2:0;
   if(Math.hypot(x,y)>16)return step(direction());
   for(let i=0;i<2;i++){
     const b=boards[i],rect=b.getBoundingClientRect();
     if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)continue;
     const grid=i?L.outside:L.inside,pt=i?s.h:s.m;
     const u=(e.clientX-rect.left)*b.viewBox.baseVal.width/rect.width-24,v=(e.clientY-rect.top)*b.viewBox.baseVal.height/rect.height-24;
     x=u-(pt%grid.w*100+50);y=v-(Math.floor(pt/grid.w)*100+50);
     if(Math.max(Math.abs(x),Math.abs(y))>21)step(direction());
     else say('control','',{},2000);
     break;
   }
 });
 document.addEventListener('visibilitychange',()=>{swipe=null;if(document.hidden)persist();});
 window.addEventListener('boopland:languagechange',()=>{render();layout();if(sheet.open)show(mode);});
 begin(window.BooplandFeed?.pick(N)??save.cur);
})();
