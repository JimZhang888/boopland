(() => {
 'use strict';
 const B=window.Breakfast, I=BooplandI18n, $=id=>document.getElementById(id);
 const t=(key,values)=>I.t('echoes.'+key,values);
 const colors=['#ad502d','#497861','#496c96','#896194','#925e0e'];
 const tools=[4,5,6,7,11,3], food=[8,9,10,7,11,3];
 const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
 const art=n=>'<i aria-hidden="true" class="art" style="--x:'+n%4*100/3+'%;--y:'+Math.floor(n/4)*50+'%"></i>';
 const seconds=tick=>(tick/B.HZ).toFixed(2)+' s';
 const key='boopland.breakfast-echoes.v1';
 const blank=()=>({tracks:[],edit:0,draft:[],tick:0});
 const validLevel=n=>Number.isInteger(n)&&n>=-1&&n<B.menu.length;
 function valid(x) {
   return x && B.validTracks(x.tracks) && x.tracks.every(a=>a.length) && Number.isInteger(x.edit) &&
     x.edit>=0 && x.edit<B.MAX && x.edit<=x.tracks.length && B.validTracks([x.draft]) &&
     Number.isInteger(x.tick) && x.tick>=0 && x.tick<=B.END && x.draft.every(([k])=>k<=x.tick);
 }
 const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
   merge(next, other, before) {
     if (other.version !== 1) return;
     if (Number.isInteger(other.record) && other.record < 100)
       next.record = Math.max(next.record, other.record);
     for (let i=-1; i<B.menu.length; i++) {
       const b=other.best?.[i], a=next.best[i];
       if (Number.isInteger(b?.time) && b.time>0 && b.time<=B.END &&
           Number.isInteger(b.count) && b.count>0 && b.count<=B.MAX) {
         next.best[i] = {count:Math.min(a?.count ?? Infinity,b.count), time:Math.min(a?.time ?? Infinity,b.time)};
       }
       if (valid(other.saves?.[i]) && JSON.stringify(next.saves[i] || blank()) === JSON.stringify(before.saves?.[i] || blank()))
         next.saves[i] = other.saves[i];
     }
   }
 });
 function read() {
   const data={version:1,level:0,free:{items:'012',layout:0},speed:1,saves:{},best:{},record:0};
   try {
     const d=JSON.parse(tabSave.getItem(key));
     if(d?.version===1) {
       if(validLevel(d.level)) data.level=d.level;
       if([.5,1,2].includes(d.speed)) data.speed=d.speed;
       if(Number.isInteger(d.free?.layout)&&B.plans[d.free.layout] &&
         ['0','1','2','01','02','12','012'].includes(d.free.items)) data.free=d.free;
       for(let i=-1;i<B.menu.length;i++) {
         if(valid(d.saves?.[i])) data.saves[i]=d.saves[i];
         const r=d.best?.[i];
         if(r && Number.isInteger(r.time) && r.time>0 && r.time<=B.END &&
           Number.isInteger(r.count) && r.count>0 && r.count<=B.MAX) data.best[i]=r;
       }
       if(Number.isInteger(d.record)&&d.record>0&&d.record<100) data.record=d.record;
     }
   } catch { /* Storage is optional, including on file URLs. */ }
   return data;
 }
 const data=read();
 let s,recipe,w,future,playing=false,watching=false,fast=false,choice=null,drag=null;
 let last=0,acc=0,flash=null,previousGuide='',plan,prevTick=-1;
 const tracks=()=>{const list=s.tracks.slice();list[s.edit]=s.draft;return list};
 const ended=()=>w.done>0||w.tick===B.END;
 const crew=()=>tracks().filter(x=>x.length).length;
 function save() {
   if(watching) return;
   s.tick=w.done?Math.max(w.tick,s.draft.at(-1)?.[0]??0):w.tick;
   data.saves[data.level]=s;
   try {tabSave.setItem(key,JSON.stringify(data))} catch {}
 }
 let raf=0;
 function play(run) {
   playing=run;
   if(run&&!raf)raf=requestAnimationFrame(frame);
   last=performance.now();
   if(!run) {fast=false;save()}
   draw();
 }
 function openOrder(level,reset=false) {
   data.level=level;
   s=reset?blank():data.saves[level]||blank();
   recipe=B.order(level,data.free);
   loadShift();
 }
 function loadShift() {
   playing=watching=fast=false;
   acc=0;flash=null;clearDrag();prevTick=-1;
   $('pops').replaceChildren();
   w=B.simulate(recipe,tracks(),s.tick);
   build();
   predict();
   draw();
   save();
 }
 function predict() {
   future=B.simulate(recipe,tracks());
   const commands=tracks().flat().map(a=>a[1]);
   const count=i=>commands.filter(j=>j===i).length;
   const needed=recipe.goal===Infinity ? future.served+1 : recipe.goal;
   const missing=recipe.need.map((n,i)=>Math.max(0,n*needed-count(i)));
   const first=s.draft.at(-1)?.[1];
   // Suggest a short route. A cook can stack identical jobs before the relay.
   let next=missing.findIndex(Boolean);
   if(first<3 && missing[first]) next=first;
   if(first===4) next=5;
   else if(next<0) next=count(4)>count(5)?5:4;
   const twoDone=s.draft.filter(a=>a[1]===first).length>=2;
   const relay=s.draft.length && (first===5 ? count(5)>=needed || missing.some(Boolean)
     : first<3 && (next<3 && (first!==next || twoDone) || count(4)>=needed ||
       next===4 && (needed>1 || twoDone && recipe.par>1)));
   plan={next,relay,missing};
   renderTracks();
   previousGuide='';
 }
 function conflict(e) {
   return t(e.key,{n:e.id,who:e.by,item:t(B.names[e.item])});
 }
 const errors=['busy','taken','empty','full','missing','extra','unused'];
 function guidance() {
   const me=w.team[s.edit], n=s.edit+1;
   if(watching) return [t(playing?'watching':'paused')];
   if(w.done) return [t('great')];
   if(w.tick===B.END) {
     if(!crew()) return [t('try')];
     const e=[...w.events].reverse().find(e=>errors.includes(e.key)&&e.key!=='busy'&&e.key!=='missing');
     if(e) return [conflict(e),-1,true];
     if(data.level<0) return [t('result',{n:w.served})];
     return [t(plan.missing.some(Boolean)?'notReady':'late')];
   }
   if(!playing&&w.tick) return [t('paused')];
   if(flash && w.tick<flash.until) return [flash.text,-1,true];
   if(future.done) return [t('onWay')];
   if(!s.draft.length && !s.tracks.length && !w.tick && data.level===0) return [t('first'),0];
   if(s.draft.length && crew()===B.MAX && plan.relay) return [t('limit')];
   if(plan.relay || me.state==='wait' && me.target===4 && plan.missing.some(Boolean)) return [t('relayHint')];
   if(plan.next===5) return [t('ring'),5];
   if(plan.next===4) return [t('bag'),4];
   if(s.draft.length && plan.next===s.draft.at(-1)[1]) return [t('againItem',{item:t(B.names[plan.next])}),plan.next];
   return [t(!s.draft.length&&n>1?'nextItem':'pick',{item:t(B.names[plan.next])}),plan.next];
 }
 function command(i) {
   if(watching || choice || ended() || (!playing&&w.tick)) return;
   if(i===3) {
     // A tap on the tray requests the next ingredient, or packing if ready.
     i=plan.next===5?4:plan.next;
   }
   if(s.draft.length>=24) { flash={text:t('limit'),until:w.tick+75};draw();return; }
   s.draft.push([w.tick,i]);
   // The current world shares this command array; no action before this tick changes.
   flash=null;
   const pressed=$('stations').children[i];
   if(pressed.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
     pressed.animate([{transform:'scale(.93)'},{transform:'scale(1.03)'},{transform:'none'}],{duration:220});
   predict();
   if(!playing) play(true);
   else draw();
   save();
 }
 function takeOver(id,commands=[]) {
   // A full crew has no empty slot. Keep the saved take read-only at the end,
   // so a new input cannot be appended ahead of one of its later timestamps.
   s.edit=id;s.draft=commands;s.tick=commands.length?B.END:0;
   loadShift();
 }
 function relay() {
   if(watching) return loadShift();
   if(w.done || (ended() && data.level<0)) return show('result');
   if(!playing && w.tick && !ended()) return play(true);
   if(future.done) {fast=true;play(true);return}
   if(!s.draft.length) {
     if(ended()) return takeOver(s.edit);
     command(plan.next);return;
   }
   s.tracks[s.edit]=s.draft;
   if(s.tracks.length===B.MAX) {
     takeOver(s.edit,s.tracks[s.edit].slice());
     show('track',s.edit);
   } else takeOver(s.tracks.length);
 }
 function watch() {
   save();
   watching=true;fast=false;prevTick=-1;acc=0;
   $('pops').replaceChildren();
   w=B.open(recipe,tracks());
   play(true);
 }
 function finish() {
   playing=fast=false;
   if(w.done) {
     const old=data.best[data.level];
     data.best[data.level]={count:Math.min(crew(),old?.count??Infinity),time:Math.min(w.done,old?.time??Infinity)};
   }
   if(data.level<0) data.record=Math.max(data.record,w.served);
   save(); draw();
   if(w.done||data.level<0) show('result');
 }
 function frame(now) {
   if(playing) {
     acc+=Math.max(0,Math.min(125,now-last))*B.HZ/1000*(fast?3:data.speed);
     last=now;
     const before=w.events.length;
     while(acc>=1 && !ended()) {B.step(w);acc--}
     for(const e of w.events.slice(before)) effect(e);
     if(ended()) {
       if(watching) {
         if(acc>=B.HZ*.85) {w=B.open(recipe,tracks());prevTick=-1;acc=0}
       } else finish();
     }
     if(playing&&prevTick!==w.tick) {
       draw();
       if(w.tick%25===0) save();
     }
   }
   raf=playing?requestAnimationFrame(frame):0;
 }
 function effect(e) {
   if(errors.includes(e.key)) {
     if(!watching && !(future.done && e.key==='missing') && (!flash || flash.until<=w.tick || e.key!=='busy')) {
       flash={text:conflict(e),until:e.tick+(e.key==='busy'?44:78)};
     }
     return;
   }
   if(!['plated','packed','served'].includes(e.key)) return;
   const i=e.key==='plated'?3:e.key==='packed'?4:5;
   const [x,y]=recipe.places[i];
   const el=document.createElement('span');
   el.className='pop'; el.textContent=(i===3?'+ '+t(B.names[e.item]):i===4?t('packed'):'+1');
   el.style.left=(19+x*31)+'%';el.style.top=(y?73:22)+'%';
   $('pops').append(el);
   setTimeout(()=>el.remove(),1180);
 }
 function build() {
   $('stations').innerHTML=B.names.map((name,i)=>{
     const [x,y]=recipe.places[i];
     return '<button class="station" data-id="'+i+'" style="left:'+(5.25+x*31)+'%;top:'+(y?60.8:10.6)+'%">'+
       art(tools[i])+(i<3?'<i class="steam"></i>':'')+(i===3?'<span class="stock" id="stock"></span>':'')+'<span class="label">'+t(name)+'</span></button>';
   }).join('');
   $('team').innerHTML=w.team.map((c,i)=>'<div id="chef'+i+'" class="chef" style="--color:'+colors[i]+'">'+
     '<div class="body">'+art(0)+'<span class="carry"></span></div><span class="badge">'+c.id+'</span><span class="sign"></span><div class="meter"><i></i></div></div>').join('');
   $('number').textContent=data.level<0?t('free'):t('level',{n:data.level+1});
   $('steps').innerHTML=[...recipe.items,4,5].map(i=>(i>=4?icon('next'):'')+'<span title="'+t(B.names[i])+'">'+art(food[i])+'</span>').join('');
   $('steps').setAttribute('aria-label',[...recipe.items,4,5].map(i=>t(B.names[i])).join(' → '));
   $('who').style.setProperty('--color',colors[s.edit]);
   $('who').textContent=s.edit+1;
   $('board').removeAttribute('data-stock');
   renderTracks();
 }
 function renderTracks() {
   const a=tracks();
   $('tracks').innerHTML=colors.map((color,i)=>{
     const row=a[i], label=t('chef',{n:i+1});
     if(!row) return '<span class="track empty" aria-hidden="true">'+(i+1)+'</span>';
     const list=row.map(e=>e[1]);
     return '<button class="track '+(i===s.edit?'current':'filled')+'" style="--color:'+color+'" data-chef="'+i+
       '" aria-label="'+label+' · '+t('edit')+'"><b>'+(i+1)+'</b>'+icon('edit')+'<div>'+
       (!list.length?art(0):list.slice(-2).map(k=>art(food[k])).join(''))+'</div></button>';
   }).join('');
 }
 function drawCook(c,i,reserved) {
   // Allow several chefs to approach a shared counter without hiding a badge.
   let x=19+31*c.x, y=52.75+10.5*c.y;
   if(c.state==='idle' && !c.queue.length && c.hand===-1) {
     x=50+((i-(w.team.length-1)/2)*17);
     y=58;
   }
   let offset=0;
   for(const d of [0,16,-16,32,-32,48,-48,64,-64]) {
     if(x+d<11||x+d>89) continue;
     if(reserved.every(p=>Math.abs(p.x-x-d)>=14||Math.abs(p.y-y)>=10)) {offset=d;break}
   }
   x+=offset;
   reserved.push({x,y});
   const node=$('chef'+i), happy=w.done||ended()&&w.served;
   node.style.left=x+'%';node.style.top=y+'%';
   node.style.setProperty('--face',c.face);
   const state=happy?'yes':c.state;
   const cls='chef '+state+(i===s.edit&&!watching?' active':'');
   if(node.className!==cls) node.className=cls;
   const sign=c.state==='wait'?(c.behind?'… '+c.behind:art(food[c.notice?.item]??7)+'?'):
     c.notice&&w.tick-c.notice.tick<50?'!':'';
   const appearance=[state,c.hand,sign].join(':');
   if(node.dataset.look!==appearance) {
     node.dataset.look=appearance;
     node.querySelector('.body').innerHTML=art(happy?2:c.state==='walk'||c.hand>=0?1:0)+
       (c.hand<0?'':art(food[c.hand]).replace('art','art hand'));
     node.querySelector('.sign').innerHTML=sign;
   }
   const meter=node.querySelector('.meter');
   meter.hidden=c.state!=='work';
   if(!meter.hidden) meter.firstElementChild.style.width=(w.tick-c.since)/(c.until-c.since)*100+'%';
   if(c.state!=='walk') return '';
   return '<path stroke="'+colors[i]+'" d="M'+(x*6.2)+' '+(y*5.88)+'L'+((19+31*c.dx)*6.2)+' '+((52.75+10.5*c.dy)*5.88)+'"/>';
 }
 function button(id,label,content) {
   const node=$(id);
   if(node.dataset.ui===content && node.title===label) return;
   node.dataset.ui=content;node.innerHTML=content;node.setAttribute('aria-label',label);
   node.title=label;
 }
 function draw() {
   prevTick=w.tick;
   const occupied=[];
   $('routes').innerHTML=w.team.map((c,i)=>drawCook(c,i,occupied)).join('');
   const [hint,target,alert]=guidance();
   if(hint!==previousGuide) {
     $('hint').textContent=hint;
     $('note').classList.toggle('alert',!!alert);
     previousGuide=hint;
   }
   for(const [i,node] of [...$('stations').children].entries()) {
     node.classList.toggle('busy',!!w.locks[i] && playing);
     node.classList.toggle('hot',i<3 && !!w.locks[i] && playing);
     node.classList.toggle('target',target===i);
   }
   const stock=w.stock.join(',');
   if($('board').dataset.stock!==stock) {
     $('board').dataset.stock=stock;
     $('stock').innerHTML=w.stock.map((n,i)=>n?art(food[i])+(n>1?'<b>'+n+'</b>':''):'').join('');
   }
   $('goal').textContent=data.level<0?t('result',{n:w.served}):w.served+' / '+recipe.goal;
   const counts=w.stock.slice();
   const packed=w.boxes.length>w.served;
   [...$('steps').querySelectorAll('span')].forEach((el,j)=>{
     el.classList.toggle('ok',!!w.done|| (j<recipe.items.length ? packed||--counts[recipe.items[j]]>=0 : j===recipe.items.length && packed));
   });
   $('digits').textContent=((B.END-w.tick)/B.HZ).toFixed(1)+'s';
   $('progress').firstElementChild.style.width=(1-w.tick/B.END)*100+'%';
   $('progress').style.setProperty('--color',w.tick>400?'#be6138':'#729467');
   $('speed').textContent=(fast?3:data.speed)+'×';
   $('board').classList.toggle('freeze',!playing);
   $('board').classList.toggle('group',w.team.length>2);
   button('toggle',t(playing?'pause':'play'),icon(playing?'pause':'play'));
   let action=watching?'exitWatch':w.done||ended()&&data.level<0?'resultTitle':!playing&&w.tick&&!ended()?'resume':
     future.done?'rush':!s.draft.length?(ended()?'again':B.names[plan.next]):crew()===B.MAX?'edit':'relay';
   const actionText=t(action);
   button('relay',actionText,actionText+icon(action==='relay'?'repeat':'next'));
   $('relay').classList.toggle('ready',action==='relay'&&!!plan.relay);
 }

 const btn=(action,label,cls='')=>'<button class="'+cls+'" data-act="'+action+'">'+label+'</button>';
 const row=html=>'<div class="row">'+html+'</div>';
 const paragraph=key=>'<p>'+t(key)+'</p>';
 function show(type,id) {
   const resume=choice?.resume??playing;
   play(false);
   choice={type,id,resume};
   panel();
   if(!$('sheet').open) $('sheet').showModal();
   $('sheet').scrollTop=0;
 }
 function close(resume=true) {
   const go=choice?.resume;
   choice=null;
   $('sheet').close();
   if(resume&&go) play(true);
 }
 function panel() {
   const {type,id}=choice;
   let title='', html='';
   if(type==='help') {
     html=row(art(0)+icon('next')+art(4)+icon('next')+art(7))+paragraph('tip1')+
       row(art(1)+art(1)+icon('next')+art(11)+icon('next')+art(3))+
       paragraph('tip2')+paragraph('tip3')+paragraph('tip4')+paragraph('tuneRule')+btn('close',t('ok'),'primary');
   }
   if(type==='menu') {
     html='<div class="grid">'+B.menu.map(([items,n,,par],i)=>{
       const best=data.best[i];
       return btn('level'+i,'<span>'+(i+1)+'</span><div>'+[...items].map(k=>art(food[k])).join('')+'</div><small>× '+n+'</small>'+
         (best?'<b>'+(best.count<=par?'★':'✓')+'</b>':''),data.level===i?'selected':'');
     }).join('')+'</div>'+btn('free',t('free')+' · '+t('best',{n:data.record}),'primary');
   }
   if(type==='free') {
     title=t('free');
     const f=choice.free||(choice.free={...data.free});
     html=paragraph('sandbox')+row([0,1,2].map(i=>btn('food'+i,art(food[i])+t(B.names[i]),f.items.includes(i)?'selected':'')).join(''))+
       paragraph('layout')+row(B.plans.map((_,i)=>btn('map'+i,i+1,f.layout===i?'selected':'')).join(''))+
       btn('open',t('play'),'primary');
   }
   if(type==='reset') {
     html=paragraph('confirm')+btn('retake',t('one',{n:s.edit+1}),'primary')+
       btn('restart',t('all'))+btn('close',t('cancel'));
   }
   if(type==='track') {
     title=t('chef',{n:id+1});
     const list=choice.preview||tracks()[id],trial=tracks();trial[id]=list;
     const result=choice.preview?B.simulate(recipe,trial):future;
     const tweak=(i,op,label,description=label+' 0.2 s')=>{
       const attr=B.tune(list,i,op)?'':'disabled';
       return '<button data-act="tune:'+op+':'+i+'" aria-label="'+(i+1)+' · '+description+'" '+attr+'>'+label+'</button>';
     };
     const issues=result.events.filter(e=>e.id===id+1 && errors.includes(e.key) && e.key!=='missing');
     const me=result.team[id];
     if(me.state==='wait' && me.notice?.key==='missing') issues.push(me.notice);
     html=(list.length?paragraph('tuneRule'):'')+
       '<div class="log">'+list.map(([tick,i],j)=>'<div><time>'+seconds(tick)+'</time>'+art(food[i])+'<span>'+t(B.names[i])+'</span>'+
         tweak(j,'swap','↑',t('tuneSwap'))+tweak(j,'earlier','−')+tweak(j,'later','+')+'</div>').join('')+'</div>'+
       (list.length?'<strong class="center" role="status">'+t('forecast')+' · '+t('result',{n:result.served})+' · '+seconds(result.done||B.END)+'</strong>':'')+
       (choice.preview?row(btn('commit',t('tuneApply'),'primary')+btn('discard',t('cancel'))):'')+
       (issues.length?'<p>'+issues.map(conflict).join(' · ')+'</p>':'')+
       (me.queue.length||me.state==='work'||me.state==='walk'?paragraph('late'):'')+
       paragraph('keep')+
       btn('retake',t('one',{n:id+1}),'primary')+
       (s.edit<s.tracks.length && id===s.edit?btn('restore',t('restore')):'')+
       (crew()?btn('watch',icon('repeat')+t('watch')):'');
   }
   if(type==='result') {
     title=w.done?t('great'):t('resultTitle');
     const next=data.level===B.menu.length-1?'menu':'next';
     const best=data.best[data.level];
     html=art(w.served?2:0).replace('art','art hero')+
       '<p class="center">'+t('result',{n:w.served})+' · '+seconds(w.done||B.END)+'</p>'+
       '<p class="center">'+(w.done?(crew()<=recipe.par?'★ ':'')+t('target',{n:crew(),goal:recipe.par})+
       '<br>'+t('fastest',{time:seconds(best.time)}):t('best',{n:data.record}))+'</p>'+
       (w.done?btn(next,t(next)+icon('next'),'primary'):btn('add',t(crew()>=B.MAX?'edit':'relay'),'primary'))+
       row(btn('watch',icon('repeat')+t('watch'))+btn('restart',t('again')));
   }
   $('heading').textContent=title||t(type);
   $('content').innerHTML=html;
 }
 $('content').addEventListener('click',e=>{
   const a=e.target.closest('button')?.dataset.act;
   if(!a) return;
   const {id,free}=choice;
   if(a==='menu'||a==='free') return show(a);
   if(a.startsWith('tune:')){
     const [,op,j]=a.split(':');
     const next=B.tune(choice.preview||tracks()[id],Number(j),op);
     if(next){
       choice.preview=next;panel();
       $('content').querySelector('[data-act="'+a+'"]')?.focus({preventScroll:true});
     }
     return;
   }
   if(a==='discard'){choice.preview=null;panel();return}
   if(a==='commit'&&choice.preview){
     const revised=choice.preview;
     close(false);
     if(id===s.edit)s.draft=revised;else s.tracks[id]=revised;
     s.tick=s.draft.at(-1)?.[0]||0;
     loadShift();
     if(ended())finish();else play(true);
     return;
   }
   if(a.startsWith('food')) {
     const item=a.at(-1);
     free.items=(free.items.includes(item)?free.items.replace(item,'')||item:[...free.items,item].sort().join(''));
     panel();return;
   }
   if(a.startsWith('map')) {free.layout=+a.at(-1);panel();return}
   close(a==='close');
   if(a==='watch') watch();
   if(a==='next') openOrder(data.level+1);
   if(a==='restart') openOrder(data.level,true);
   if(a==='open') {
     const different=data.free.items!==free.items||data.free.layout!==free.layout;
     data.free=free;
     openOrder(-1,different);
   }
   if(a.startsWith('level')) openOrder(Number(a.slice(5)));
   if(a==='retake') {
     const next=id??s.edit;
     // Keep work on another chef before editing the selected slot.
     if(next!==s.edit && s.draft.length) s.tracks[s.edit]=s.draft;
     takeOver(next);
   }
   if(a==='restore') {
     if(s.tracks.length<B.MAX) takeOver(s.tracks.length);
     else takeOver(s.edit,s.tracks[s.edit].slice());
   }
   if(a==='add') {
     if(s.draft.length) s.tracks[s.edit]=s.draft;
     if(s.tracks.length<B.MAX) takeOver(s.tracks.length);
     else show('track',s.edit);
   }
 });
 $('closeSheet').onclick=()=>close();
 $('sheet').oncancel=e=>{e.preventDefault();close()};
 $('choose').onclick=()=>show('menu');
 $('help').onclick=()=>show('help');
 $('reset').onclick=()=>{if(watching) loadShift();show('reset')};
 $('relay').onclick=relay;
 $('tracks').onclick=e=>{
   const id=e.target.closest('button')?.dataset.chef;
   if(id!==undefined) show('track',+id);
 };
 $('toggle').onclick=()=>{
   if(!watching&&ended()) { if(crew()) watch();else takeOver(s.edit);return }
   play(!playing);
 };
 $('speed').onclick=()=>{
   fast=false;
   data.speed=data.speed===1?2:data.speed===2?.5:1;
   draw();save();
 };
 const stationAt=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.station');
 $('board').addEventListener('pointerdown',e=>{
   const b=e.target.closest('.station');
   if(!e.isPrimary || e.button!==0 || !b) return;
   drag={pointer:e.pointerId,from:+b.dataset.id,x:e.clientX,y:e.clientY};
   $('board').setPointerCapture(e.pointerId);
 });
 function clearDrag() {
   $('dragIcon')?.remove();
   drag=null;
 }
 $('board').addEventListener('pointermove',e=>{
   if(!drag || drag.pointer!==e.pointerId || ![0,1,2,4].includes(drag.from)) return;
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5) return;
   if(!$('dragIcon')) {
     const node=document.createElement('div');
     node.id='dragIcon';
     node.innerHTML=art(food[drag.from]);
     $('board').append(node);
   }
   const rect=$('board').getBoundingClientRect();
   $('dragIcon').style.left=e.clientX-rect.left+'px';
   $('dragIcon').style.top=e.clientY-rect.top+'px';
 });
 $('board').addEventListener('pointerup',e=>{
   if(!drag || drag.pointer!==e.pointerId) return;
   const b=stationAt(e);
   const from=drag.from;
   clearDrag();
   if(!b) return;
   command(from);
   if(from===4 && b.dataset.id==='5') command(5);
 });
 $('board').onpointercancel=clearDrag;
 $('stations').addEventListener('click',e=>{
   const b=e.target.closest('.station');
   if(b && e.detail===0) command(+b.dataset.id);
 });
 document.addEventListener('keydown',e=>{
   if(e.code==='Space' && !choice && !e.repeat && !e.altKey && !e.ctrlKey && !e.metaKey && !e.target.closest('a,button')) {
     e.preventDefault();$('toggle').click();
   }
 });
 window.addEventListener('boopland:languagechange',()=>{
   flash=null;build();previousGuide='';draw();if(choice) panel();
 });
 function suspend() {
   if(choice) choice.resume=false;
   clearDrag();
   if(playing) play(false);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden) suspend()});
 window.addEventListener('blur',()=>{if(playing||drag)suspend()});
 window.addEventListener('pagehide',suspend);
 openOrder(window.BooplandFeed?.pick(B.menu.length) ?? data.level);
})();

