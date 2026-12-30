(()=>{
 'use strict';
 const R=Relay,A=Brush,$=id=>document.getElementById(id),T=BooplandI18n.t;
 const canvas=$('board'),c=canvas.getContext('2d'),sheet=$('sheet'),content=$('content');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 if(!window.BooplandProgress)return;
 const localProgress=window.BooplandProgress({
   merge(next,other,before,slots){
     slots(next.slots,other.slots,before.slots||[null,null,null]);
     const strongest=(current,old)=>{
       const b=record(old);
       return b.stars>current.stars||b.stars===current.stars&&b.shot&&(!current.shot||b.depth>current.depth)?b:current;
     };
     next.cards=next.cards.map((r,i)=>strongest(r,other.cards?.[i]));
     if(other.day?.date===next.day.date)Object.assign(next.day,strongest(next.day,other.day));
     else if(other.day?.date===today())next.day={date:other.day.date,...record(other.day)};
     if(JSON.stringify(next.draft)===JSON.stringify(before.draft||{seeds:[],shot:null}))
       next.draft=draft(other.draft)||next.draft;
   }
 });
 const key='boopland.firework-relay.1';
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
 const validPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=R.W&&p.y>=0&&p.y<=R.H;
 const shot=p=>validPoint(p)&&Number.isFinite(p.t)&&p.t>=0&&p.t<=10?{x:p.x,y:p.y,t:p.t,edition:[2,3].includes(p.edition)?p.edition:1,guided:p.guided===true,...(Number.isFinite(p.angle)?{angle:p.angle}:{})}:null;
 const record=p=>({stars:Number.isInteger(p?.stars)?clamp(p.stars,0,3):0,depth:Number.isInteger(p?.depth)?clamp(p.depth,0,32):0,shot:shot(p?.shot)});
 const draft=p=>Array.isArray(p?.seeds)&&p.seeds.length<=32?{
   seeds:p.seeds.filter(q=>validPoint(q)&&R.kinds.includes(q.kind)&&Number.isFinite(q.dir)).map(q=>({kind:q.kind,x:q.x,y:q.y,dir:q.dir,ax:0,ay:0,phase:0})),shot:shot(p.shot)
 }:null;
 let raw={},storage=true;
 try{raw=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key))||{};}catch{raw={};}
 const dailyCard=(card,date=today())=>({date,...record(card?.date===date?card:null)});
 const data={
   cards:Array.from({length:36},(_,i)=>record(raw.cards?.[i])),
   day:dailyCard(raw.day),
   index:0,slots:Array.from({length:3},(_,i)=>draft(raw.slots?.[i])),
   draft:draft(raw.draft)||{seeds:[],shot:null}
 };
 const unlocked=()=>{if(window.BooplandFeed) return data.cards.length-1;const n=data.cards.findIndex(r=>!r.stars);return n<0?35:n;};
 data.index=Number.isInteger(raw.index)?clamp(raw.index,0,unlocked()):0;
 function save(){
   try{(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify(data));storage=true;}
   catch{storage=false;}
 }
 const front=document.createElement('canvas');
 let mode='stage',phase='ready',page,run,tick=0,elapsed=0,tail=0,tool='ring',undo=[],last=null,modal='',finger=null;
 let sector=false,angle=-Math.PI/2;
 let hint=0,cursor=null,replay=false,speed=1,stars=0,replace=-1,notice='';
 const current=()=>mode==='day'?data.day:data.cards[data.index];
 const show=()=>mode==='studio';
 const sparks=()=>show()?data.draft.seeds:page.seeds;
 const starText=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 const shapes={
  cone:'M12 21L2 7Q12 -2 22 7ZM12 21L8 4M12 21L16 4',
  hint:'M9 17Q9 15 7 13A7 7 0 1 1 17 13Q15 15 15 17Z M10 20H14 M11 22H13',
  again:'M6 10H2V6M2 10A9 9 0 1 1 4 18',
  undo:'M10 5 3 11 10 17 M3 11H14Q21 11 21 19',
  replay:'M6 4L20 12 6 20Z',
  edit:'M4 16L16 4 20 8 8 20 3 21Z M14 6L18 10',
  book:'M12 6Q7 2 2 5V20Q7 17 12 21Q17 17 22 20V5Q17 2 12 6V21',
  clear:'M3 6H21 M6 6L7 21H17L18 6 M9 6V3H15V6 M10 10V17 M14 10V17'
 };
 function glyph(key){
   const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
   icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
   const line=document.createElementNS(icon.namespaceURI,'path');
   line.setAttribute('d',shapes[key]);icon.append(line);return icon;
 }
 function make(parent,tag,name,text){
   const el=document.createElement(tag);if(name)el.className=name;
   if(text!=null)el.textContent=text;
   parent.append(el);return el;
 }
 function btn(parent,name,fn,cls='',disabled=false,icon=''){
   const el=make(parent,'button',cls);
   el.disabled=disabled;el.dataset.action=name;el.title=T(name);el.setAttribute('aria-label',T(name));
   if(icon)el.append(glyph(icon));else el.textContent=T(name);
   el.onclick=fn;return el;
 }
 function metrics(){
   const n=run?.count||0,seeds=sparks();
   $('level').textContent=show()?T('stage'):mode==='day'?T('daily'):(data.index+1)+'/36';
   $('levels').title=$('levels').ariaLabel=T(show()?'stage':'levels');
   $('record').textContent=show()?seeds.length+'/32':starText(phase==='done'?stars:current().stars);
   $('counter').textContent=show()&&!run?T(tool):T('goal',{n,m:show()||n>page.goal?seeds.length:page.goal});
   const pips=$('pips');
   if(pips.childElementCount!==seeds.length){
     pips.replaceChildren();seeds.forEach(()=>make(pips,'i'));
   }
   [...pips.children].forEach((el,i)=>{
     el.className=(i<n?'lit ':'')+(!show()&&i+1===page.goal?'mark':'');
   });
   $('instruction').textContent=message();
 }
 function message(){
   if(notice)return notice;
   if(run){
     if(phase==='done'&&!show()&&!stars)return T('miss',{n:page.goal-run.count});
     const complete=phase==='done'&&run.count===sparks().length;
     if(complete&&!show()&&page?.minDepth&&run.depth<page.minDepth)return '★★★ '+T('chain',{n:page.count,d:run.depth+'/'+page.minDepth});
     return (complete?T('all')+' ':'')+T('chain',{n:run.count,d:run.depth});
   }
   if(phase==='ready'&&sector)return T('cast');
   if(show())return phase==='edit'?T(data.draft.seeds.length>=32?'remove':'paint'):T('ready');
   if(hint)return T(hint===2?'here':'area');
   if(page.minDepth&&!finger&&!cursor)return '★★★ '+T('chain',{n:page.count,d:'≥'+page.minDepth});
   if(finger||cursor)return T('focus');
   return data.index<9&&mode==='stage'?T('aim'):T(R.kinds[mode==='day'?3:Math.floor(data.index/9)]+'Tip');
 }
 function render(){
   metrics();wake();
   const bar=$('buttons'),tools=$('tools');
   bar.replaceChildren();tools.replaceChildren();tools.hidden=phase!=='edit';
   const act=(name,fn,cls='',disabled=false,icon='')=>btn(bar,name,fn,cls,disabled,icon);
   const again=()=>restart();
   if(phase==='ready'&&hint!==2){
     const toggle=act('sector',()=>{
       sector=!sector;finger=null;render();draw();canvas.focus({preventScroll:true});
     },sector?'icon primary':'icon',false,'cone');
     toggle.setAttribute('aria-pressed',String(sector));
   }
   if(phase==='edit'){
     for(const k of R.kinds){
       const el=btn(tools,k,()=>{tool=k;render();},k===tool?'selected':'');
       el.setAttribute('aria-pressed',k===tool);el.replaceChildren(A.icon(k));
     }
     btn(tools,'undo',()=>{data.draft=undo.pop();save();render();draw();},'',!undo.length,'undo');
     act('book',()=>open('book'),'icon',false,'book');
     act('clear',()=>change([]),'icon',!sparks().length,'clear');
     act('replay',()=>fire(data.draft.shot,true),'icon',!data.draft.shot,'replay');
     act('launch',()=>{phase='ready';cursor=null;notice='';render();draw();},'primary',!sparks().length);
   }else if(phase==='running'){
     act('again',again,'icon',false,'again');
     const el=act('slow',()=>{speed=speed===1 ? .45 : 1;render();},speed===1?'':'gold');
     el.setAttribute('aria-pressed',speed!==1);
     act('pause',()=>open('pause'));
   }else if(phase==='done'){
     if(show()||stars)act('again',again,'icon',false,'again');
     act('replay',()=>fire(last,true),'icon',false,'replay');
     if(show()){
       act('edit',()=>restart(true));act('save',()=>open('book'),'primary');
     }else{
       act('hint',suggest,'icon',false,'hint');
       if(!stars)act('again',again,'primary');
       else if(mode==='day'||data.index===35)act('levels',()=>open('levels'),'primary');
       else act('next',()=>load(data.index+1),'primary');
     }
   }else if(show()){
     act('edit',()=>restart(true));act('book',()=>open('book'));
   }else{
     act('studio',studio,'gold');act('hint',suggest,hint?'primary':'');
     act('again',again,'icon',false,'again');
   }
 }
 function restart(edit=false){
   sector=false;angle=-Math.PI/2;
   run=null;last=null;cursor=null;finger=null;hint=0;tick=tail=elapsed=0;notice='';
   phase=show()&&edit?'edit':'ready';speed=1;replay=false;stars=0;
   if(!show())page=mode==='day'?R.make(27+data.day.date%9,data.day.date):R.make(data.index);
   render();draw();
 }
 function load(index){
   close();
   if(index===-1){
     mode='day';
     if(data.day.date!==today()){
       // A running sky keeps its seed. Only this explicit choice starts a new sky.
       let saved;
       try{saved=JSON.parse((window.BooplandFeed?.storage??localProgress).getItem(key))}catch{}
       data.day=dailyCard(saved?.day);
     }
   }
   else {mode='stage';data.index=clamp(index,0,unlocked());save();}
   restart();
 }
 function studio(){
   close();mode='studio';restart(true);
 }
 function change(seeds){
   if(undo.length>=42)undo.shift();
   undo.push(data.draft);data.draft={seeds,shot:null};save();render();draw();
 }
 function suggest(){
   const next=(hint+1)%3;
   restart();hint=next;
   if(hint===2)tick=page.hint.t;
   render();draw();
 }
 function fire(p,isReplay=false){
   if(!p||!sparks().length)return;
   const guided=isReplay?p.guided:hint===2,edition=isReplay?p.edition:3;
   if(isReplay&&mode==='stage')page=R.replayBoard(data.index,edition);
   close();cursor=null;finger=null;hint=0;notice='';phase='running';
   last={x:p.x,y:p.y,t:p.t,edition,guided};
   if(Number.isFinite(p.angle))last.angle=p.angle;
   run=R.newRun(sparks(),p.x,p.y,p.t,last.angle);
   replay=isReplay;speed=1;tick=p.t;elapsed=tail=0;
   if(show()){data.draft.shot=last;save();}
   render();draw();
 }
 function finish(){
   phase='done';
   if(!show()){
     stars=Math.min(last.guided?1:3,R.stars(page,run.count,run.depth));
     const old=current();
     if(!replay&&stars&&(stars>old.stars||stars===old.stars&&(!old.shot||run.depth>old.depth))){
       old.stars=stars;old.shot=last;old.depth=run.depth;
       save();
     }
   }
   render();draw();
 }
 function close(){
   if(sheet.open)sheet.close();
   modal='';finger=null;cursor=null;notice='';previous=performance.now();metrics();wake();
 }
 function open(type,slot=-1){
   finger=null;cursor=null;modal=type;replace=slot;notice='';
   $('caption').textContent=T(type);
   content.replaceChildren();
   const add=(k,f,cls='',disabled=false)=>btn(content,k,f,cls,disabled);
   const text=k=>make(content,'p','',T(k));
   if(type==='help'){
     text('focus');text('cast');text('rule');text('guide');
     for(const k of R.kinds){
       const row=make(content,'div','row'),ico=A.icon(k);
       ico.className='sample';row.append(ico);make(row,'p','',T(k+'Tip'));
     }
     text('paint');text('remove');
     add('resume',close,'primary');
   }else if(type==='levels'){
     const total=data.cards.reduce((a,b)=>a+b.stars,0);
     make(content,'strong','', (data.cards.every(r=>r.stars)?T('finished')+' ':'')+'★ '+total+' / 108');
     const grid=make(content,'div','grid');
     data.cards.forEach((card,i)=>{
       const cell=make(grid,'button',i===data.index&&mode==='stage'?'chosen':'',i+1);
       cell.disabled=i>unlocked();cell.onclick=()=>load(i);
       make(cell,'small','',card.stars?starText(card.stars):cell.disabled?'—':'···');
     });
     const row=make(content,'div','row');
     btn(row,'day',()=>load(-1),'gold').append(' '+starText(dailyCard(data.day).stars));
     btn(row,'studio',studio);
     if(current().shot)add('best',()=>fire(current().shot,true));
   }else if(type==='book'){
     for(let i=0;i<3;i++){
       const item=data.slots[i],row=make(content,'div','row');
       make(row,'b','',(i+1)+' · '+(item?item.seeds.length:T('empty')));
       btn(row,'load',()=>{undo.push(data.draft);data.draft=structuredClone(item);save();studio();},'narrow',!item,'edit');
       btn(row,'replay',()=>{undo.push(data.draft);data.draft=structuredClone(item);save();fire(data.draft.shot,true);},'narrow',!item?.shot,'replay');
       btn(row,'save',()=>item?open('replace',i):put(i),'slot',!sparks().length);
     }
     text('remove');
     if(!storage)text('off');
   }else if(type==='replace'){
     add('save',()=>put(slot),'primary');add('book',()=>open('book'));
   }else{
     add('resume',close,'primary');
     if(!show()&&current().shot)add('best',()=>fire(current().shot,true));
     if(last)add('last',()=>fire(last,true));
     if(!storage)text('off');
   }
   if(!sheet.open)sheet.showModal();
   sheet.scrollTop=0;
 }
 function put(i){
   data.slots[i]=structuredClone(data.draft);save();close();
   notice=T(storage?'saved':'off');metrics();
 }
 $('close').onclick=close;
 sheet.addEventListener('cancel',e=>{e.preventDefault();close();});
 $('levels').onclick=()=>show()?load(data.index):open('levels');
 $('pause').onclick=()=>open('pause');$('help').onclick=()=>open('help');
 window.BooplandDay?.onChange(()=>{
   if(modal!=='levels')return;
   const entry=content.querySelector('button.gold');
   if(entry)entry.textContent=T('day')+' '+starText(dailyCard(data.day).stars);
 });
 window.addEventListener('boopland:languagechange',()=>{notice='';render();if(modal)open(modal,replace);});
 function suspend(){if(!sheet.open&&phase==='running')open('pause')}
 window.addEventListener('blur',suspend);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else{previous=performance.now();wake()}});
 function point(e){
   const box=canvas.getBoundingClientRect();
   return {x:(e.clientX-box.left)*360/box.width,y:(e.clientY-box.top)*420/box.height};
 }
 function direction(start,p){
   return dist(start,p)>5?Math.atan2(p.y-start.y,p.x-start.x):angle;
 }
 function press(p,start=p){
   if(!validPoint(p))return;
   if(phase==='edit'){
     const pick=sparks().findIndex(seed=>dist(start,seed)<18);
     if(pick>=0){change(sparks().filter((_,i)=>i!==pick));return;}
     if(sparks().length>=32)return;
     const dir=dist(p,start)>5?Math.atan2(p.y-start.y,p.x-start.x):-Math.PI/2;
     change([...sparks(),{x:clamp(start.x,18,342),y:clamp(start.y,20,400),kind:tool,dir,phase:0,ax:0,ay:0}]);
   }else if(phase==='ready'){
     if(sector){fire({...start,t:tick,angle:direction(start,p)});return}
     const target=hint===2&&dist(p,page.hint)<18?page.hint:p;
     fire({...target,t:tick});
   }
 }
 canvas.onpointerdown=e=>{
   if(sheet.open||!['ready','edit'].includes(phase)||finger||e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);
   const p=point(e);cursor=null;notice='';finger={id:e.pointerId,start:p,p};metrics();draw();wake();
 };
 canvas.onpointermove=e=>{if(finger?.id===e.pointerId){finger.p=point(e);wake();}};
 canvas.onpointerup=e=>{
   if(finger?.id!==e.pointerId)return;
   const start=finger.start;finger=null;press(point(e),start);metrics();draw();
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{
   if(finger?.id===e.pointerId){finger=null;metrics();draw();}
 };
 canvas.onkeydown=e=>{
   if(!['ready','edit'].includes(phase)||sheet.open||e.altKey||e.ctrlKey||e.metaKey||(e.repeat&&(e.key==='Enter'||e.key===' ')))return;
   const p=cursor||{x:180,y:210};
   const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
   if(sector&&phase==='ready'&&['KeyQ','KeyE'].includes(e.code)){
     angle+=(e.code==='KeyQ'?-1:1)*Math.PI/12;cursor=p;
   }else if(arrows[e.key]){
     const [dx,dy]=arrows[e.key],n=e.shiftKey?2:10;
     cursor={x:clamp(p.x+dx*n,0,360),y:clamp(p.y+dy*n,0,420)};
   }else if(e.key==='Enter'||e.key===' '){press(cursor||(hint===2?page.hint:p));}
   else if(e.key==='Escape')cursor=null;
   else return;
   e.preventDefault();metrics();draw();
 };
 function rebuild(){
   const quality=Math.min(3,Math.max(1.5,Math.ceil(canvas.clientWidth*devicePixelRatio/360)));
   front.width=canvas.width=360*quality;front.height=canvas.height=420*quality;
   const f=front.getContext('2d');f.scale(quality,quality);A.sky(f);c.scale(quality,quality);draw();
 }
 function mark(p,scale=1){
   c.save();c.translate(p.x,p.y);c.scale(scale,scale);
   c.lineWidth=1.3;c.strokeStyle='#fff0b9';c.setLineDash([5,5]);c.beginPath();c.arc(0,0,R.radius.match,0,2*Math.PI);c.stroke();
   A.dot(c,0,0,12,'#3d3a38dd','#ffd46b',1.2);
   A.twinkle(c,0,0,10,'#ffdf6b');c.restore();
 }
 function draw(){
   c.drawImage(front,0,0,360,420);
   const seeds=sparks();
   if(run){
     const time=run.t+tail;
     for(const b of run.bursts){
       const age=time-b.t;
       if(age<0)continue;
       if(b.kind==='seek'&&b.target>=0&&age<.65){
         const end=run.marked[b.target]||R.position(seeds[b.target],time);
         const t=Math.min(1,age*125/(.46*dist(b,end)||1));
         const x=b.x+(end.x-b.x)*t,y=b.y+(end.y-b.y)*t;
         A.ray(c,b.x,b.y,x,y,'#e0b7ff',2.2);A.twinkle(c,x,y,9,'#fff0c8');
       }
       if(phase==='done'){
         if(b.from!==undefined){
           const src=b.from===-1?last:run.marked[b.from];
           A.ray(c,b.x,b.y,src.x,src.y,'#ffe7ae79',1.2);
         }
         A.twinkle(c,b.x,b.y,b.kind==='match'?13:8,A.palette[b.kind][0]);
       }else A.bloom(c,b,age,reduced.matches);
     }
   }
   seeds.forEach((seed,i)=>{
     const trigger=run?.marked[i];
     if(trigger&&trigger.t<=run.t)return;
     const p=trigger||R.position(seed,tick);
     A.token(c,seed.kind,p.x,p.y,seed.dir,1,reduced.matches?0:tick);
     if(trigger){
       c.strokeStyle='#ffeda0';c.lineWidth=2.5;c.beginPath();
       c.arc(p.x,p.y,18,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp((tick-trigger.hit)/(trigger.t-trigger.hit),0,1));c.stroke();
     }
   });
   if(phase==='ready'){
     if(hint===2)mark(page.hint);
     if(hint===1){
       const {x,y}=page.hint;
       c.save();c.setLineDash([6,5]);c.strokeStyle='#ffde86';c.lineWidth=2;
       c.beginPath();c.arc(30+60*Math.floor(x/60),30+60*Math.floor(y/60),51,0,Math.PI*2);
       c.stroke();c.restore();
     }
     if(sector&&(finger||cursor)){
       const p=finger?.start||cursor,a=direction(p,finger?.p||p);
       c.save();c.translate(p.x,p.y);c.rotate(a);
       c.beginPath();c.moveTo(0,0);c.arc(0,0,R.radius.fan,-Math.PI/3,Math.PI/3);c.closePath();
       c.fillStyle='#a6ecc92b';c.fill();c.setLineDash([4,4]);c.lineWidth=2;
       c.strokeStyle='#aee5c7';c.stroke();c.restore();
       A.twinkle(c,p.x,p.y,9,'#fff1a8');
     }else if(cursor||finger)mark(cursor||finger.p);
     else if(!hint&&mode==='stage'&&!data.cards[0].stars&&data.index===0){
       const p=R.position(seeds[1],tick);
       c.save();c.globalAlpha=.72;c.setLineDash([3,5]);c.strokeStyle='#ffde86';c.lineWidth=1.7;
       c.beginPath();c.arc(p.x,p.y,reduced.matches?23:24+Math.sin(tick*3)*3,0,Math.PI*2);c.stroke();c.restore();
     }
   }
   if(phase==='edit'&&(cursor||finger)){
     const start=cursor||finger.start,p=cursor||finger.p;
     const dir=dist(p,start)>5?Math.atan2(p.y-start.y,p.x-start.x):-Math.PI/2;
     A.token(c,tool,start.x,start.y,dir);
     c.save();c.setLineDash([3,5]);c.strokeStyle=A.palette[tool][0];
     c.beginPath();if(tool==='fan')c.moveTo(start.x,start.y);
     c.arc(start.x,start.y,R.radius[tool],tool==='fan'?dir-Math.PI/3:0,tool==='fan'?dir+Math.PI/3:Math.PI*2);
     c.closePath();c.stroke();c.restore();
   }
 }
 let previous=0,raf=0,timer=0;
 function wake(){
   clearTimeout(timer);
   if(!raf&&!sheet.open&&!document.hidden)raf=requestAnimationFrame(loop);
 }
 reduced.addEventListener('change',wake);
 function loop(now){
   const dt=Math.min(.08,Math.max(0,(now-previous)/1000));previous=now;
   if(!sheet.open&&!document.hidden){
     if(phase==='ready'&&hint!==2&&!show())tick=(tick+dt*(finger ? .15 : 1))%R.period;
     if(phase==='running'){
       const count=run.count;
       elapsed+=dt*speed;
       while(elapsed>=R.step&&!run.done){R.advance(run);elapsed-=R.step;}
       tick=run.t;
       if(count!==run.count)metrics();
       if(run.done){tail+=dt*speed;if(tail>.49)finish();}
     }
     if(phase!=='done')draw();
   }
   raf=0;
   if(sheet.open||document.hidden)return;
   if(phase==='running')wake();
   // Seed positions are part of the launch, even with reduced motion.
   else if(phase==='ready'&&hint!==2&&!show()){
     if(finger)wake();
     else timer=setTimeout(wake,reduced.matches?37:23);
   }
 }
 mode='stage';
  if (window.BooplandFeed) data.index = window.BooplandFeed.pick(data.cards.length);
  restart();rebuild();
 new ResizeObserver(rebuild).observe(canvas);
})();
