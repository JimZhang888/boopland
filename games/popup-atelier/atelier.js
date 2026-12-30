(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const F=PaperFold, A=PaperArt, B=PaperBook, levels=PaperLevels;
 const t=(key,values)=>BooplandI18n.t('popup-atelier.'+key,values);
 const name=p=>t(F.dies[p.id].name);
 const dlg=document.querySelector('dialog'),canvas=$('book'),slider=$('slider');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const paths={
  back:'M20 12H4m7-7-7 7 7 7',
  book:'M2 7Q7 6 12 10Q17 6 22 7V20Q18 18 12 21Q6 18 2 20Z M12 10V21 M7 11V4l2-2 2 2v4M15 12l3-3 2 2v5',
  grid:'M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z M14 14H21V21H14Z',
  album:'M4 3H20V21H5Q3 21 3 19V5Q3 3 5 3 M4 18H20 M8 3V18 M11 3V12L14 9 17 12V3',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9C10 4 17 6 15 10Q15 11 12 13V14 M12 17h.1',
  on:'M2 9h4l6-5v16l-6-5H2Z M16 8q4 4 0 8 M19 5q6 7 0 14',
  off:'M2 9h4l6-5v16l-6-5H2Z M16 9l6 6M16 15l6-6',
  down:'M6 9L12 15L18 9',view:'M2 12Q12-3 22 12Q12 27 2 12Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  cross:'M3 12H21M8 7L3 12L8 17M16 7L21 12L16 17M12 3V7M12 17V21',
  right:'M3 12H21M15 6L21 12L15 18',left:'M21 12H3M9 6L3 12L9 18',
  clip:'M14 2L4 14H11L10 22L20 9H13Z',
  remove:'M3 6H21 M6 6L7 21H17L18 6 M9 6V3H15V6 M10 10V17 M14 10V17',
  undo:'M10 5L4 11L10 17 M4 11H14Q21 11 21 19',
  reset:'M4 4V10H10 M4 10a8.4 8.4 0 1 1 2 8',
  hint:'M9 18H15M10 21H14 M9 15C9 12 5 12 5 8a7 6 0 1 1 14 0C19 12 15 12 15 15Z M11 11L8 8M13 11L16 8',
  pen:'M3 21L5 15L17 3Q18 2 20 4Q22 6 21 7L9 19Z M15 5L19 9M5 15L9 19M13 21H21',
  close:'M5 5L19 19M19 5L5 19',paper:'M2 7L12 2L22 7L12 12Z M2 12L12 17L22 12M2 17L12 22L22 17',
  test:'M3 5L12 9L21 5V18L12 22L3 18Z M12 9V22M9 2L12 5L15 2',
  plus:'M5 12H19M12 5V19',pause:'M8 5V19M16 5V19',
  front:'M12 3V21M5 14L12 21L19 14',rear:'M12 3V21M5 10L12 3L19 10',
  arrow:'M4 12H20M13 5L20 12L13 19'
 };
 const icon=key=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>';
 document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
 function label(node,str){node.title=str;node.setAttribute('aria-label',str);}
 const key='boopland:popup-atelier:v1';
 if(!window.BooplandProgress)return;
 const localProgress=window.BooplandProgress({
   merge(next,other,before){
     const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
     levels.forEach((l,i)=>{
       if(valid(other.draft?.[i],l)&&same(next.draft[i],before.draft?.[i])&&next.steps[i]===before.steps?.[i]){
         next.draft[i]=other.draft[i];
         const count=other.steps?.[i];
         next.steps[i]=Number.isSafeInteger(count)&&count>=0?count:0;
       }
     });
     if(next.theme===before.theme&&same(next.free,before.free)&&valid(other.free)&&[0,1,2,3].includes(other.theme)){
       next.free=other.free;
       next.theme=other.theme;
     }
     if(!Array.isArray(other.works))return;
     const extra=other.works.filter(validWork);
     for(const w of extra){
       const n=other.best?.[w.n];
       if(w.n>=0&&Number.isSafeInteger(n)&&n>0)next.best[w.n]=Math.min(n,next.best[w.n]||Infinity);
     }
     // Keep the newest completed page per level and up to 24 distinct free creations.
     const id=w=>w.n<0?w.theme+'-'+JSON.stringify(w.p):w.n;
     const prior=Array.isArray(before.works)?before.works:[];
     const added=next.works.filter(w=>!prior.some(v=>same(v,w)));
     const seen=new Set();
     let freeCount=0;
     next.works=[...added,...extra,...next.works].filter(w=>{
       const key=id(w);
       if(seen.has(key)||w.n<0&&freeCount>=24)return false;
       if(w.n<0)freeCount++;
       seen.add(key);
       return true;
     });
   }
 });
 let persistent=true,save={};
 try{save=JSON.parse((window.BooplandFeed?.storage??localProgress).getItem(key))||{};}catch{persistent=false;}
 const correct=n=>Number.isInteger(n)&&n>=0&&n<levels.length;
 if(!save||typeof save!=='object'||Array.isArray(save))save={};
 const clone=p=>p.map(item=>({...item}));
 function valid(p,l){
   if(!Array.isArray(p)||p.length>12||(l&&p.length!==l.pieces.length))return false;
   const used=new Set();let count=0;
   for(let i=0;i<p.length;i++){
     const a=p[i],q=l?.pieces[i];
     if(!a||!Number.isInteger(a.id)||!F.dies[a.id]||![1,-1].includes(a.dir)||typeof a.fast!=='boolean'||
       (a.cross!==undefined&&(l||a.cross!==true))||a.lock!==(q?.lock??false)||(q&&q.id!==a.id)||!Number.isInteger(a.slot)||a.slot< -1||a.slot>=12||
       (q?.lock&&(a.slot!==q.slot||a.dir!==q.dir||a.fast))||
       (a.slot>=0&&(used.has(a.slot)||(l&&!(a.slot in l.slots)))))return false;
     used.add(a.slot);if(a.fast)count++;
   }
   return count<=(l?.clip??1);
 }
 const draft=levels.map((l,i)=>valid(save.draft?.[i],l)?save.draft[i]:null);
 const steps=levels.map((_,i)=>draft[i]&&Number.isSafeInteger(save.steps?.[i])&&save.steps[i]>=0?save.steps[i]:0);
  const validWork=v=>v&&(v.n===-1||correct(v.n))&&[0,1,2,3].includes(v.theme)&&
    valid(v.p,v.n>=0?levels[v.n]:null)&&v.p.length&&v.p.every(a=>a.slot>=0);
  const works=(Array.isArray(save.works)?save.works:[]).filter(validWork);
 const freeDraft={theme:[0,1,2,3].includes(save.theme)?save.theme:0,p:valid(save.free)?save.free:[]};
 const best=levels.map((_,i)=>works.some(w=>w.n===i)&&Number.isSafeInteger(save.best?.[i])&&save.best[i]>0?save.best[i]:0);
 const star=i=>best[i]>0&&best[i]<=levels[i].target;
 let n=window.BooplandFeed?.pick(levels.length)??(correct(save.n)?save.n:0);
 let free=!window.BooplandFeed&&save.mode===true,muted=!!save.muted;
 let pieces,slots,theme,selected,history=[],scene,drag,hover=-1;
 let progress=0,hit=null,scan,animation=null,modal=null,tip=null,guide=null;
 let settle=null,yaw=-.17,tilt=.64,spin=.66,raf,lastFrame=0,lastPaint=0,spinUntil=0;
 const done=i=>works.some(w=>w.n===i);
 const active=()=>pieces[selected];
 const placed=()=>pieces.filter(p=>p.slot>=0).length;
 const complete=()=>pieces.length>0&&pieces.every(p=>p.slot>=0&&(slots[p.slot]===-1||slots[p.slot]===p.id));
 const fastMode=()=>free||levels[n].clip;
 function persist(setting){
   if(free){freeDraft.p=clone(pieces);freeDraft.theme=theme;}
   else draft[n]=clone(pieces);
   try{
     (window.BooplandFeed?.storage??localProgress).setItem(key,JSON.stringify({
       n,mode:free,muted,draft,works,steps,best,free:freeDraft.p,theme:freeDraft.theme
     }),setting);persistent=true;
   }catch{persistent=false;}
 }
 let sound;
 function tap(kind=0){
   if(muted||document.hidden||!window.AudioContext)return;
   try{
     sound??=new AudioContext();
     if(sound.state==='suspended')sound.resume().catch(()=>{});
     const len=kind===1?.32:kind===2?.19:.075;
     const size=Math.floor(sound.sampleRate*len),b=sound.createBuffer(1,size,sound.sampleRate),d=b.getChannelData(0);
     for(let i=0;i<size;i++){
       const u=i/size,time=i/sound.sampleRate;
       d[i]=Math.exp(-6*u)*((Math.random()-.5)*.085+Math.sin(time*(kind===2?780:kind===1?6230:2450)*(1-u*.26))*.08);
     }
     const src=sound.createBufferSource();src.buffer=b;src.connect(sound.destination);src.start();
   }catch{}
 }
 function enter(level,isFree=false){
   cancelDrag(); closeModal(); persistIfReady();
   free=isFree;n=level;
   slots=free?Object.fromEntries(Array.from({length:12},(_,i)=>[i,-1])):levels[n].slots;
   theme=free?freeDraft.theme:levels[n].theme;
   pieces=clone(free?freeDraft.p:draft[n]||levels[n].pieces);
   selected=first();
   history=[];yaw=-.17;tilt=.64;resetView();
   spinUntil=performance.now()+2300;
   refresh();
 }
 function persistIfReady(){if(pieces)persist();}
 function first(){
   const index=pieces.findIndex(p=>p.slot===-1);
   return index<0?pieces.findIndex(p=>!p.lock):index;
 }
 function resetView(){
   progress=0;animation=null;settle=null;hit=scan=guide=tip=null;
 }
 function record(){
   history.push({pieces:clone(pieces),theme,selected,count:steps[n]});
   if(history.length>80)history.shift();
   resetView();
 }
 function change(fn){
   record();if(!free)steps[n]++;fn();tap();refresh();
 }
 function select(i){
   if(!pieces[i])return;
   resetView();selected=i;
   if(pieces[i].lock)tip=['fixed'];
   if(pieces[i].id===1)spinUntil=performance.now()+2500;
   tap();refresh();
 }
 function move(i,slot){
   const p=pieces[i],other=pieces.find(q=>q.slot===slot);
   if(!p||p.lock||!(slot in slots)||progress)return;
   if(p===other){select(i);return;}
   if(other?.lock){tip=['fixed'];update();return;}
   if(slots[slot]>=0&&slots[slot]!==p.id){
     tip=['need',{a:name({id:slots[slot]})}];update();return;
   }
   change(()=>{
     if(other)other.slot=p.slot;
     p.slot=slot;
     if(!reduce.matches)settle={piece:p,start:performance.now()};
     selected=pieces.findIndex(q=>q.slot<0);
     if(selected<0)selected=i;
     if(p.id===1)spinUntil=performance.now()+2800;
   });
 }
 function undo(){
   if(!history.length)return;
   resetView();const old=history.pop();
   pieces=old.pieces;theme=old.theme;selected=old.selected;if(!free)steps[n]=old.count;tap();refresh();
 }
 function flip(){if(active()&&!active().lock)change(()=>{active().dir*=-1;});}
 const direction=q=>q?.cross?(q.dir===1?'right':'left'):(q?.dir===-1?'rear':'front');
 function cross(){
   const q=active();
   if(!free||!q||q.lock)return;
   change(()=>{
     if(q.cross)delete q.cross;else q.cross=true;
     tip=[direction(q)];
   });
 }
 function clip(){
   if(!fastMode()||!active()||active().lock)return;
   change(()=>{const a=!active().fast;pieces.forEach(p=>p.fast=false);active().fast=a;});
 }
 function hint(){
   if(free)return;
   resetView();
   const route=levels[n].route.map(p=>({...p}));
   // Keep interchangeable copies in place if the route uses that position.
   for(const [i,p] of pieces.entries()){
     const j=route.findIndex((q,k)=>q.slot===p.slot&&pieces[k].id===p.id);
     if(j>=0)[route[i],route[j]]=[route[j],route[i]];
   }
   for(const key of ['slot','dir','fast']){
     const i=pieces.findIndex((p,j)=>p[key]!==route[j][key]);
     if(i<0)continue;
     selected=i;const a=pieces[i],dest=route[i];
     guide={slot:dest.slot,key};
     tip=[key==='slot'?'move':key==='dir'?'turn':dest.fast?'attach':'detach',{a:name(a)}];
     refresh();return;
   }
   tip=['ready'];refresh();
 }
 function addPiece(id){
   closeModal();
   if(!free||pieces.length===12&&pieces.every(p=>p.slot>=0))return;
   change(()=>{
     const p={id,dir:1,fast:false,lock:false,slot:-1};
     const i=pieces.findIndex(q=>q.slot<0);
     if(i>=0){pieces[i]=p;selected=i;}
     else selected=pieces.push(p)-1;
   });
 }
 function remove(){
   if(!free||!active())return;
   change(()=>{pieces.splice(selected,1);selected=first();});
 }
 function reset(){
   change(()=>{
     if(!free)steps[n]=0;
     pieces=free?[]:clone(levels[n].pieces);
     selected=first();yaw=-.17;tilt=.64;
   });
 }
 function status(){
   if(hit)return ['warn',t(hit.kind,{a:name(hit.a),b:hit.b?name(hit.b):''})];
   if(progress>0||animation)return ['',t(animation?'testing':'paused')];
   if(tip)return ['tip',t(...tip)];
   if(free&&pieces.length===0)return ['',t('begin')];
   if(!free&&n===0&&placed()<pieces.length)return ['',t('intro')];
   if(!free&&n===1&&pieces[0].dir<0)return ['',t('intro2')];
   if(!free&&n===2&&pieces[1].dir<0)return ['',t('intro3')];
   if(!free&&n===3&&pieces[2].slot===6&&pieces[2].dir===pieces[1].dir)return ['',t('intro4')];
   if(!free&&n===4&&pieces[3].slot>=0&&!pieces[3].fast)return ['',t('intro5')];
   if(complete())return ['',t('ready')];
   const pending=active()?.slot===-1?active():pieces.find(p=>p.slot<0);
   if(pending)return ['',t(Object.values(slots).includes(pending.id)?'stamp':'place',{a:name(pending)})];
   return ['warn',t('mismatch')];
 }
 function update(){
   const [kind,msg]=status();
   if($('status').textContent!==msg)$('status').textContent=msg;
   $('status').dataset.kind=kind;
   slider.value=Math.round(progress*1000);
   slider.style.setProperty('--p',progress*100+'%');
   $('angle').textContent=Math.round(180*(1-progress))+'°';
   const mode=animation?'pause':progress>0?'open':'test';
   if($('try').dataset.mode!==mode){
     $('try').dataset.mode=mode;
     $('try').querySelector('i').innerHTML=icon(mode==='open'?'book':mode);
     $('try').querySelector('span').textContent=t(mode);
   }
 }
 const images={};
 function pic(id){
   const img=document.createElement('img');img.alt='';img.draggable=false;
   img.src=images[id]??=A.icon(id).toDataURL();return img;
 }
 function button(text,fn,cls){
   const b=document.createElement('button');b.textContent=text;b.onclick=fn;if(cls)b.className=cls;return b;
 }
 function tray(){
   $('pieces').replaceChildren();
   const display=free?(active()?[selected]:[]):pieces.map((_,i)=>i);
   for(const i of display){
     const p=pieces[i],b=button('',()=>select(i),p.lock?'fixed':'');
     b.setAttribute('aria-pressed',i===selected);b.dataset.piece=i;
     label(b,name(p)+' · '+t(p.lock?'fixed':direction(p)));
     b.append(pic(p.id));
     if(p.slot>=0){const mark=document.createElement('em');mark.textContent=p.lock?'•':p.fast?'ϟ':'✓';b.append(mark);}
     $('pieces').append(b);
   }
   if(free){
     const b=button('',()=>show('palette'));b.id='add';label(b,t('add'));b.innerHTML=icon('plus');
     b.disabled=placed()===12;$('pieces').append(b);
   }
 }
 function refresh(setting){
   const q=active(),locked=!q||q.lock;
   document.documentElement.style.setProperty('--cloth',B.styles[theme][1]);
   $('chapter').querySelector('b').textContent=free?'✧':String(n+1).padStart(2,'0');
   $('chapter').querySelector('span').textContent=t(free?'free':'l'+n);
   $('steps').hidden=free;
   $('steps').textContent=(star(n)?'★ ':'☆ ')+steps[n]+' / '+levels[n].target;
   $('steps').title=t('star');$('steps').classList.toggle('over',steps[n]>levels[n].target);
   $('trayName').textContent=t(free?'add':'tray');
   $('count').textContent=placed()+' / '+(free?12:pieces.length);
   $('undo').disabled=!history.length;
   $('clip').hidden=!fastMode();$('clip').disabled=locked;
   $('clip').setAttribute('aria-pressed',!!q?.fast);
   $('clip').classList.toggle('point',guide?.key==='fast'||!free&&n===4&&q?.id===1&&q?.slot>=0&&!q?.fast);
   $('flip').disabled=locked;
   $('flip').classList.toggle('point',guide?.key==='dir'||!free&&((n===1&&pieces[0].dir<0)||(n===2&&q===pieces[1]&&q.dir<0)));
   $('cross').hidden=!free;$('cross').disabled=locked;
   $('cross').setAttribute('aria-pressed',String(!!q?.cross));
   label($('cross'),t('cross')+' · '+t('crossRule'));
   const d=direction(q);
   $('flip').querySelector('i').innerHTML=icon(d);
   $('flip').querySelector('span').textContent=t('flip');
   label($('flip'),t('flip')+' · '+t(d));
   $('remove').hidden=!free;$('remove').disabled=!q;
   $('paper').hidden=!free;$('hint').hidden=free;
   $('free').querySelector('span').textContent=t(free?'resume':'free');
   label($('free'),t(free?'resume':'free'));
   $('sound').innerHTML=icon(muted?'off':'on');label($('sound'),t(muted?'soundOn':'soundOff'));
   $('sound').setAttribute('aria-pressed',!muted);
   tray();update();draw();persist(setting);
 }
 function draw(){
   if(!canvas.clientWidth||!canvas.clientHeight)return;
   const age=settle?(performance.now()-settle.start)/1000:1;
   if(age>.4||progress||animation||reduce.matches)settle=null;
   const flex=settle?{piece:settle.piece,angle:.52*Math.exp(-10*age)*Math.cos(18*age)}:null;
   scene=B.paint(canvas,{pieces,theme,slots,progress,yaw,tilt,selected,spin,hit,hint:guide,hover,flex});
   request();
 }
 function request(){
   if(!raf&&!document.hidden&&!dlg.open&&(animation||settle||(!reduce.matches&&performance.now()<spinUntil&&pieces.some(p=>p.id===1&&p.slot>=0))))
     raf=requestAnimationFrame(frame);
 }
 function frame(now){
   raf=0;if(document.hidden||dlg.open)return;
   const dt=Math.min(48,Math.max(0,now-lastFrame));lastFrame=now;
   if(animation){
     const a=animation,step=dt/(reduce.matches?160:a.target?1660:880);
     progress=Math.max(0,Math.min(1,progress+(a.target?step:-step)));
     if(a.target&&scan&&progress>=scan.t)jam();
     else if(progress===a.target){
       animation=null;
       if(progress===1)finish();
       else if(a.won)show('won');
     }
     update();draw();
   }else if(settle||now-lastPaint>43){
     spin+=Math.min(70,now-lastPaint)*.00135;lastPaint=now;draw();
   }
   request();
 }
 function jam(){
   progress=scan.t;hit=scan;animation=null;
   const p=hit.a.lock&&hit.b?hit.b:hit.a;
   selected=pieces.indexOf(p);tap(2);refresh();
 }
 function prepare(){
   if(scan===null)scan=F.scan(pieces)||false;
 }
 function play(){
   if(animation){animation=null;update();return;}
   tip=guide=null;
   if(progress>0){hit=null;animation={target:0};}
   else{
     if(!complete()){
       if(!free&&pieces.some(p=>p.slot<0))selected=first();
       tip=[pieces.some(p=>p.slot<0)||!pieces.length?'missing':'mismatch'];refresh();return;
     }
     prepare();animation={target:1};
   }
   lastFrame=performance.now();tap();update();request();
 }
 function scrub(){
   animation=tip=guide=null;
   const value=+slider.value/1000;
   if(value>0)prepare();
   if(scan&&value>=scan.t){
     if(!hit)jam();
   }else{hit=null;progress=value;}
   update();draw();
 }
 function finish(){
   if(!complete()||hit)return;
   const idx=works.findIndex(w=>free?w.n===-1&&w.theme===theme&&JSON.stringify(w.p)===JSON.stringify(pieces):w.n===n);
   const current={n:free?-1:n,theme,p:clone(pieces),count:free?0:steps[n]};
   if(!free&&steps[n]>0)best[n]=Math.min(best[n]||Infinity,steps[n]);
   if(idx!==-1)works.splice(idx,1);
   works.unshift(current);
   if(works.filter(w=>w.n<0).length>24)works.splice(works.findLastIndex(w=>w.n<0),1);
   refresh();tap(1);animation={target:0,won:true};request();
 }
 function closeModal(){
   if(dlg.open)dlg.close();
   modal=null;request();
 }
 function paragraph(s,small=false){
   const p=document.createElement('p');p.textContent=s;if(small)p.className='small';$('content').append(p);
 }
 function box(cls){
   const div=document.createElement('div');div.className=cls;$('content').append(div);return div;
 }
 function preview(work){
   const c=document.createElement('canvas');c.className='preview';c.width=660;c.height=404;
   B.paint(c,{...work,pieces:work.p,slots:{},clean:true,dpi:1});return c;
 }
 function show(type){
   const el=$('content'),same=modal===type;
   const focus=same?[...el.querySelectorAll('button')].indexOf(document.activeElement):-1;
   const scroll=same?el.querySelector('.pages')?.scrollTop||0:0;
   modal=type;
   if(animation){animation=null;update();}
   el.replaceChildren();$('modalTitle').textContent=t(type);
   if(type==='levels'){
     paragraph(t('progress',{x:levels.filter((_,i)=>done(i)).length}),true);
     for(let j=0;j<4;j++){
       const h=document.createElement('h3');h.textContent=t('theme'+j);el.append(h);
       const row=box('row');
       for(let i=j*5;i<j*5+5;i++){
         const b=button(i+1,()=>enter(i),(done(i)?'done ':'')+(n===i&&!free?'here':''));
         if(star(i))b.classList.add('gold');label(b,(i+1)+' · '+t('l'+i));row.append(b);
       }
     }
     box('actions').append(button(t(free?'resume':'free'),()=>enter(n,!free),'primary'));
   }else if(type==='help'){
     for(const k of ['how','how2','how3','how4','crossRule','star','keys'])paragraph(t(k),k==='keys');
     box('actions').append(button(t('hint'),()=>{closeModal();hint();}),button(t(free?'resume':'free'),()=>enter(n,!free),'primary'));
     if(free)el.lastChild.firstChild.remove();
   }else if(type==='palette'){
     const row=box('palette');
     F.dies.forEach((d,id)=>{
       const b=button('',()=>addPiece(id),'tile');
       b.append(pic(id),document.createTextNode(t(d.name)));row.append(b);
     });
   }else if(type==='album'){
     paragraph(t(works.length?'albumInfo':'empty'),true);
     const grid=box('album');
     for(const work of works){
       const b=button('',()=>{
         if(work.n===-1){
           const copy=clone(work.p);enter(n,true);
           change(()=>{pieces=copy;theme=work.theme;selected=first();});
         }else{
           enter(work.n);change(()=>{pieces=clone(work.p);selected=first();steps[n]=Number.isSafeInteger(work.count)&&work.count>0?work.count:levels[n].target+1;});
         }
       });
       b.append(preview(work),document.createTextNode(work.n<0?t('theme'+work.theme):(work.n+1)+' · '+t('l'+work.n)));grid.append(b);
     }
     box('actions').append(button(t('free'),()=>enter(n,true),'primary'));
   }else if(type==='won'){
     el.append(preview({theme,p:pieces}));
     paragraph(t(free?'saved':n===19?'last':'saved'));
     if(!free)paragraph((steps[n]<=levels[n].target?'★ ':'☆ ')+t('record',{x:steps[n],y:levels[n].target,z:best[n]}),true);
     const actions=box('actions');
     actions.append(button(t('album'),()=>show('album')));
     if(!free)actions.append(button(t('again'),()=>{closeModal();reset();}),
       button(t(n===19?'levels':'next'),()=>n===19?show('levels'):enter(n+1),'primary'));
     else actions.append(button(t('edit'),closeModal,'primary'));
   }
   if((window.BooplandFeed||!persistent)&&type!=='palette')paragraph(window.BooplandFeed?.saveNote??t('volatile'),true);
   const actions=el.querySelector('.actions');
   const pages=document.createElement('div');pages.className='pages';
   for(const item of [...el.children])if(item!==actions)pages.append(item);
   el.prepend(pages);
   if(!dlg.open)dlg.showModal();
   dlg.scrollTop=0;pages.scrollTop=scroll;
   const active=focus>=0?el.querySelectorAll('button')[focus]:null;
   active?.focus({preventScroll:true});
   (active||(same?null:pages.querySelector('.here')))?.scrollIntoView({block:'nearest'});
 }
 function pos(e){
   const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];
 }
 function bodyAt(x,y){
   for(const body of [...scene.bodies].reverse()){
     const a=body.poly;
     let inside=false;
     for(let i=0,j=3;i<4;j=i++){
       if((a[i][1]>y)!==(a[j][1]>y)&&x<(a[j][0]-a[i][0])*(y-a[i][1])/(a[j][1]-a[i][1])+a[i][0])inside=!inside;
     }
     if(inside||Math.hypot(x-body.base[0],y-body.base[1]-7)<16)return body.i;
   }
   return -1;
 }
 function spotAt(x,y,loose=false){
   let best=-1,near=Infinity;
   for(const v of scene.spots){
     const dist=Math.hypot(x-v.x,(y-v.y)*(loose?1:1.24));
     if(dist<near&&dist<=Math.max(21,v.radius*(loose?1.45:1.07))){
       near=dist;best=v.i;
     }
   }
   return best;
 }
 function down(e){
   if(drag||e.button!==0||dlg.open||!scene)return;
   const el=e.target.closest('[data-piece]');
   if(!el&&e.target!==canvas)return;
   const [x,y]=pos(e);
   const slot=spotAt(x,y);
   const occupied=pieces.findIndex(p=>slot>=0&&p.slot===slot);
   const i=el?+el.dataset.piece:slot>=0?occupied:bodyAt(x,y);
   const moving=i>=0&&!pieces[i].lock;
   drag={id:e.pointerId,i,x,y,slot,yaw,tilt,el,moving,progress};
   $('app').setPointerCapture(e.pointerId);
   if(!el){canvas.classList.add('pointerFocus');canvas.focus({preventScroll:true});}
   e.preventDefault();
 }
 function motion(e){
   if(!drag||e.pointerId!==drag.id)return;
   const [x,y]=pos(e),dx=x-drag.x,dy=y-drag.y;
   if(!drag.started&&Math.hypot(dx,dy)<7)return;
   drag.started=true;
   if(drag.moving&&!drag.progress){
     if(!drag.img){
       drag.img=pic(pieces[drag.i].id);drag.img.className='floating';document.body.append(drag.img);
     }
     drag.img.style.left=e.clientX+'px';drag.img.style.top=e.clientY+'px';
     const i=spotAt(x,y,true);if(hover!==i){hover=i;draw();}
   }else if(!drag.el){
     yaw=Math.max(-1.16,Math.min(1.16,drag.yaw+dx*.009));
     tilt=Math.max(.19,Math.min(1.35,drag.tilt+dy*.006));draw();
   }
 }
 function cancelDrag(){
   if(!drag)return;
   drag.img?.remove();drag=null;hover=-1;
 }
 function up(e){
   if(!drag||e.pointerId!==drag.id)return;
   const {i,slot,started,moving,el,progress:folded}=drag;
   const dest=spotAt(...pos(e),true);
   cancelDrag();
   if(started){
     if(moving&&dest>=0&&!folded)move(i,dest);
     else draw();
   }else if(el)select(i);
   else if(folded||animation)play();
   else if(i>=0){
     if(active()?.slot<0&&slot>=0&&i!==selected&&!pieces[i].lock)move(selected,slot);
     else if(selected===i&&!pieces[i].lock)flip();
     else select(i);
   }else if(slot>=0){
     if(!active()||active().lock){
       if(free)show('palette');else select(first());
     }else move(selected,slot);
   }
 }
 $('app').addEventListener('pointerdown',down);
 $('app').addEventListener('pointermove',motion);
 $('app').addEventListener('pointerup',up);
 $('app').addEventListener('pointercancel',()=>{cancelDrag();draw();});
 $('app').addEventListener('lostpointercapture',()=>{if(drag){cancelDrag();draw();}});
 function toggleView(){
   yaw=-.17;tilt=tilt>1?.64:1.24;draw();
 }
 function translate(){
   document.querySelectorAll('[data-key]').forEach(b=>label(b,t(b.dataset.key)));
   $('try').dataset.mode='';
   if(pieces)refresh();
   if(modal)show(modal);
 }
 for(const k of ['levels','album','help'])$(k).onclick=()=>show(k);
 $('chapter').onclick=()=>show('levels');
 $('sound').onclick=()=>{muted=!muted;tap();refresh('muted');};
 $('dismiss').onclick=closeModal;
 dlg.oncancel=e=>{e.preventDefault();closeModal();};
 dlg.onclick=e=>{if(e.target===dlg){
   const r=dlg.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();
 }};
 $('free').onclick=()=>enter(n,!free);
 $('hint').onclick=hint;$('undo').onclick=undo;$('reset').onclick=reset;
 $('flip').onclick=flip;$('clip').onclick=clip;$('try').onclick=play;
 $('paper').onclick=()=>change(()=>theme=(theme+1)%4);
 $('cross').onclick=cross;
 $('view').onclick=toggleView;$('remove').onclick=remove;
 slider.oninput=scrub;
 slider.onchange=()=>{if(progress===1&&!animation)finish();};
 document.addEventListener('keydown',e=>{
   if(e.key==='Tab')canvas.classList.remove('pointerFocus');
   if(dlg.open||e.altKey||e.repeat||drag)return;
   if(e.target===slider&&['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
   if(e.key===' '&&e.target.closest('a,button'))return;
   if((e.ctrlKey||e.metaKey)&&(e.shiftKey||e.key.toLowerCase()!=='z'))return;
   const codes={x:cross,f:flip,z:undo,r:reset,h:hint,c:clip,v:toggleView,' ':play};
   const key=e.key.toLowerCase();
   if(codes[key]){e.preventDefault();codes[key]();}
   else if(/^[1-9]$/.test(key))select(+key-1);
   else if(e.key.startsWith('Arrow')&&active()&&!active().lock){
     e.preventDefault();
     const choices=Object.keys(slots).map(Number).filter(s=>(slots[s]===-1||slots[s]===active().id)&&!pieces.some(p=>p.lock&&p.slot===s));
     const delta={ArrowRight:1,ArrowLeft:-1,ArrowUp:-4,ArrowDown:4}[e.key];
     const id=active().slot,start=choices.indexOf(id);
     const dest=id>=0&&choices.includes(id+delta)?id+delta:choices[(start+(delta>0?1:-1)+choices.length)%choices.length];
     if(dest!==undefined)move(selected,dest);
   }
 });
 function visibility(e){
   cancelDrag();lastFrame=performance.now();
   if(document.hidden||e.type==='blur'){
     persist();cancelAnimationFrame(raf);raf=0;
     if(sound?.state==='running')sound.suspend().catch(()=>{});
   }else{draw();request();}
 }
 window.addEventListener('blur',visibility);
 window.addEventListener('focus',visibility);
 document.addEventListener('visibilitychange',visibility);
 window.addEventListener('pagehide',persist);
 window.addEventListener('pageshow',()=>{lastFrame=performance.now();draw();});
 window.addEventListener('boopland:languagechange',translate);
 new ResizeObserver(()=>{cancelDrag();draw();}).observe(canvas);
 translate();enter(n,free);
})();
