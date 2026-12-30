(() => {
'use strict';
const $=s=>document.querySelector(s), dialog=$('dialog'), I=Inn;
const t=(key,values)=>BooplandI18n.t('cat-onsen.'+key,values);
if(!window.BooplandProgress)return;
const localProgress=window.BooplandProgress({scores:{album:'max'}});
const key='boopland:cat-onsen:1', duration=5600;
const paths={
  coin:'<circle fill="#ffdb82" cx="12" cy="12" r="9.6"/><path d="M6 11Q6 7 11 6M10 10h4v4h-4Z"/>',
  love:'<path fill="#ed9985" d="M12 21Q-2 12 4 5Q8 1 12 7Q17 1 21 6Q25 13 12 21Z"/>',
  star:'<path fill="#ffce67" d="m12 2 3.2 6.5 7 1-5 5 .9 7-6-3.3-6.5 3.3 1.5-7L2 9.5l7-1Z"/>',
  book:'<path fill="#e6ba80" d="M2 4q6-2 10 2 4-4 10-2v16q-6-2-10 1-4-3-10-1Zm10 2v15M5 9l4 1m6 0 4-1M5 13l4 1"/>',
  pause:'<path fill="#94b696" d="M5 4h5v16H5ZM15 4h5v16h-5Z"/>',
  help:'<circle cx="12" cy="12" r="10"/><path d="M8 9c0-7 11-5 7 0l-3 3v2m0 3v.4"/>',
  close:'<path d="M5 5 19 19M5 19 19 5"/>',
  reset:'<path d="M3 6v6h6m-6 0Q6 2 14 5C25 8 21 23 8 19"/>',
  ok:'<path stroke-width="3" d="m3 12 6 6L21 5"/>',
  build:'<path fill="#d7a26c" d="m3 19 12-12 3 3L6 22Z"/><path fill="#e0c598" d="M6 7q6-8 12-2l4 4-5 5-5-6Q10 6 6 7Z"/>',
  chef:'<path fill="#fff9e8" d="M6 16C-2 16 0 5 7 7 8 1 16 1 17 7c7-2 9 9 1 9v5H6Zm0 1h12m-8-5v5m4-5v5"/>',
  gift:'<path fill="#efbd90" d="M4 12v9h16v-9M2 8h20v5H2Zm10 0v13M12 8C0 7 7-5 12 8c5-13 12-1 0 0Z"/>',
  sun:'<circle cx="12" cy="12" r="5.6" fill="#f5be68"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  moon:'<path fill="#eed494" d="M14 2C-2 3-1 23 13 22q8 0 9-8C13 19 6 8 14 2Z"/>',
  plus:'<path d="M3 12h18M12 3v18"/>',
  go:'<path d="m9 5 7 7-7 7"/>'
};
const icon=k=>'<svg class="'+k+'" aria-hidden="true" viewBox="0 0 24 24">'+paths[k]+'</svg>';
const money=n=>icon('coin')+n, heart=n=>icon('love')+n;
const files=[...Array.from({length:9},(_,i)=>i),...Array.from({length:16},(_,i)=>'g'+i)];
const src=k=>'assets/'+k+'.webp';
const pic=(k,c='')=>'<img draggable="false" class="'+c+'" alt="" src="'+src(k)+'">';
const face=(id,happy=false)=>'g'+(id*2+Number(happy));
const guest=id=>t('g'+id), col=i=>'ABC'[i];
const button=(act,html,label='',cls='',attrs='')=>'<button data-act="'+act+'" class="'+cls+'" '+(label?'title="'+label+'" aria-label="'+label+'" ':'')+attrs+'>'+html+'</button>';
const name=k=>t('i'+k);
const plus=v=>v>0?'+'+v:v;
const tag=(a,txt)=>'<span class="'+a+'">'+txt+'</span>';
const trio=[0,1,2], dish=id=>I.wishes[id][2];
let s,p,selected,album=Array(8).fill(0),phase='plan',time=0,speed=1;
let modal='',wing=0,old='',picked=false,focusFrom=null,storage=true,repaired=false,last=0,raf=0,prevStage='';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function save(){
  try{ localProgress.setItem(key,JSON.stringify({v:1,s,p,selected,album,phase,time,speed}));storage=true }
  catch{storage=false}
}
function start(state=I.fresh()){
  picked=false;s=state;p=I.plan(s);phase='plan';time=0;selected=I.guests(s)[0];
}
function recover(){
  start();
  try{
    const raw=localProgress.getItem(key);if(!raw)return;
    const v=JSON.parse(raw);
    if(v?.v!==1)throw Error();
    if(Array.isArray(v.album))album=album.map((_,i)=>[0,1,2].includes(v.album[i])?v.album[i]:0);
    // Keep the last settled shift when a draft or the selected guest is missing.
    if(!v.s||!I.valid(v.s,I.plan(v.s)))throw Error();
    start(v.s);
    if([1,2,4].includes(v.speed))speed=v.speed;
    if(!I.valid(s,v.p))return;
    p=v.p;
    if(I.guests(s).includes(v.selected))selected=v.selected;
    if(!['run','report'].includes(v.phase)||!Number.isFinite(v.time)||v.time<0||v.time>duration||!I.quote(s,p).ok)return;
    phase=v.phase;time=v.time;
    if(phase==='run')modal='pause';
    if(phase==='report')modal='report';
  }catch{repaired=true}
}
function wishPics(id,hits){
 const w=I.wishes[id];
 return '<div class="wishes">'+[w[0],w[1]+3,w[2]+6].map((k,j)=>
  tag('wish '+(hits?(hits[j]?'yes':'no'):''),pic(k)+(w[3]===j?icon('star'):'')+(hits?.[j]?icon('ok'):''))).join('')+'</div>';
}
function wishesLabel(id){
 const [r,b,m,f]=I.wishes[id];
 return [r,b+3,m+6].map((k,j)=>name(k)+(j===f?' ('+t('fav')+')':'')).join(', ');
}
function line(q){
 if(!storage)return t('offline');
 if(repaired)return t('repair');
 if(phase==='run')return t(prevStage||'walk');
 if(picked&&s.turn>0&&q.after>=0)return guest(selected)+' · '+t('t'+selected);
 if(!q.ok)return t('first',{g:guest(selected)});
 if(q.after<0)return t('danger');
 if(p.slots.includes(-1)&&p.slots.indexOf(-1)<(p.rooms[2]<0?2:3))return t('first',{g:guest(selected)});
 if(s.turn===0)return p.chef<0?t('chefTip'):t('ready');
 if(!p.slots.includes(selected))return t('swap',{g:guest(selected)});
 return [t('edit'),t('chefTip'),t('giftTip'),t('bookTip')][s.turn%4];
}
function render(){
 const active=document.activeElement?.dataset.act,q=I.quote(s,p),busy=phase!=='plan';
 $('#nav').innerHTML=button('album',icon('book')+tag('count',album.filter(Boolean).length+'/8'),t('album'))+
 button('help',icon('help'),t('help'))+button('pause',icon('pause'),t('pause'));
 $('#stats').innerHTML=button('detail',tag('date',icon(s.turn%2?'moon':'sun')+(s.turn>=16?'∞ ':'')+t('day',{n:I.day(s)+(s.turn<16?'/8':'')})+' · '+t(s.turn%2?'pm':'am'))+
 tag('sum',money(s.cash)+(s.turn<16?tag('target','/'+I.reserve):'')+tag(q.after<0?'bad':'delta',q.ok?' '+plus(q.net):''))+
 tag('sum',heart(s.hearts)+(s.turn<16?tag('target','/'+I.target):'')+tag('delta',q.ok?' +'+q.love:''))+icon('go'),t('detail'));
 $('#house').className=busy?'busy':'';
 $('#house').innerHTML='<div class="wings">'+trio.map(i=>{
  const empty=p.rooms[i]<0,id=p.slots[i],vis=q.visits[i],w=I.wishes[selected];
  const desc=empty?t('expand'):col(i)+' · '+name(p.rooms[i])+' · '+name(p.baths[i]+3)+(vis?' · '+guest(id):'');
  const label=tag('letter',col(i))+(empty?tag('cost',money(44)):'');
  let art=empty?'<div class="empty">'+pic(2,'base')+tag('add',icon('plus'))+'</div>':
   '<div class="room">'+pic(p.rooms[i])+'</div><div class="spring">'+pic(p.baths[i]+3)+tag('vapor','')+'</div>';
  if(vis)art+='<div class="actor" id="actor'+i+'">'+pic(face(id),'walker')+pic(face(id,true),'relax')+pic(vis.meal+6,'snack')+
   tag('bubble',heart(vis.hearts)+(vis.score===4?icon('star'):''))+'</div>';
  const fits=!empty&&!busy&&p.rooms[i]===w[0]&&p.baths[i]===w[1];
  return '<div class="wing '+(fits?'match ':'')+(id===selected?'chosen':'')+'">'+button('place'+i,label+art,desc,'place',busy?'disabled':'')+
   (empty||busy?'':button('build'+i,icon('build'),t('build')+' '+col(i),'tool'))+'</div>';
 }).join('')+'</div><div class="kitchen">'+button('detail',pic(5),t('detail'),'cat')+
 trio.map(i=>button('meal'+i,pic(i+6)+tag('cost',money(I.costs(s)[i])),name(i+6)+' · '+I.costs(s)[i],'plate '+(i===p.meal?'on':''),'aria-pressed="'+(i===p.meal)+'" '+(busy?'disabled':''))).join('')+'</div>';
 $('#event').innerHTML=tag('notice',t('e'+I.season(s)))+tag('bill',money('−'+q.rent))+icon('go');
 $('#event').title=t('rent');
 $('#tickets').innerHTML=q.ids.map(id=>{
   const i=p.slots.indexOf(id),v=q.visits[i];
   return button('select'+id,(i>=0?tag('seat',col(i)):'')+(id===p.chef?icon('chef'):'')+
    pic(face(id,busy&&v?.score===4),'guest')+wishPics(id,v?.hits)+
    tag('pay',v?heart(v.hearts)+' '+money(v.money-v.fee):guest(id)),
    guest(id)+' · '+t('t'+id)+' · '+wishesLabel(id)+(v?' · '+col(i)+' · '+v.hearts+' '+t('love'):''),
    'ticket '+(!busy&&selected===id?'on ':'')+(v?'assigned':''),'aria-pressed="'+(!busy&&selected===id)+'" '+(busy?'disabled':''));
 }).join('');
 $('#hint').textContent=line(q);
 $('footer').innerHTML=busy?'<div id="meter"><i></i></div>':
   button('undo',icon('reset'),t('undo'))+
   button('chef',icon('chef')+tag('count',Math.min(1,I.credit(s)-s.favors)-Number(p.chef>=0)),t('chef'),'small '+(p.chef>=0?'on':''))+
   button('gift',icon('gift'),t('gift'),'small '+(p.gift?'on':''),'aria-pressed="'+p.gift+'"');
 $('footer').innerHTML+=button('speed',speed+'×',t('speed'))+
   (busy?button('pause',icon('pause'),t('pause'),'primary'):button('serve',t('serve'),'','primary '+(q.after<0?'risk':''),q.ok?'':'disabled'));
 if(busy)animate();
 if(modal)show();
 else if(dialog.open){
  dialog.close();
  const trigger=focusFrom?.isConnected?focusFrom:document.querySelector('[data-act="'+focusFrom?.dataset.act+'"]');
  trigger?.focus({preventScroll:true});focusFrom=null;
 }
 if(!modal&&active)document.querySelector('[data-act="'+active+'"]')?.focus({preventScroll:true});
 save();
 schedule();
}
function animate(){
 let stage='';
 for(let i=0;i<3;i++){
   const a=$('#actor'+i);if(!a)continue;
   const u=Math.max(0,Math.min(1,(time-i*135)/5100)),step=reduce.matches?0:Math.sin(u*96);
   const eat=u<.24,bath=u>=.34&&u<.63,rest=u>=.8;
   const progress=Math.min(1,Math.max(0,(u-.24)/.1)),toBed=Math.min(1,Math.max(0,(u-.63)/.17));
   let x=50+(reduce.matches?0:(1-Math.min(1,u/.13))*-26+Math.sin(toBed*Math.PI)*23);
   let y=90-16*progress-44*toBed;
   if(reduce.matches)y=eat?90:rest?30:bath?74:u<.34?82:54;
   a.style.left=x+'%';a.style.top=y+'%';
   a.style.transform='translate(-50%,-65%) translateY('+(bath?step*1.3:rest?0:-Math.abs(step)*3)+'px)';
   let state=eat?'eat':bath?'bath':rest?'rest':'walk';
   if(a.dataset.state!==state)a.dataset.state=state;
   if(!stage)stage=state;
 }
 $('#meter i').style.width=(100*time/duration)+'%';
 if(prevStage!==stage){prevStage=stage;$('#hint').textContent=t(stage)}
}
function frame(now){
 raf=0;if(modal||phase!=='run'||document.hidden)return;
 time=Math.min(duration,time+Math.max(0,Math.min(100,now-last))*speed);last=now;
 animate();
 if(time>=duration){phase='report';modal='report';render()}
 else raf=requestAnimationFrame(frame);
}
function schedule(){
 if(raf)cancelAnimationFrame(raf);raf=0;
 if(!modal&&phase==='run'&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}
}
function open(which){
 if(!dialog.open)focusFrom=document.activeElement;
 modal=which;render();
}
function row(k,v){return '<div class="row"><span>'+k+'</span><strong>'+v+'</strong></div>'}
function score(q){
 return '<div class="account">'+row(t('income'),money(q.income))+row(t('food')+' · '+t('build')+' · '+t('rent'),money('−'+q.food+' −'+q.build+' −'+q.rent))+
 row(t('total'),money(s.cash)+' → '+tag(q.after<0?'bad':'',q.after)+'　'+heart(s.hearts)+' → '+(s.hearts+q.love))+'</div>';
}
const goal=()=>'<p class="goal">'+t('goal')+' '+heart(I.target)+'　'+money(I.reserve)+'</p>';
function show(){
 let q=I.quote(s,p),content='',title=t(modal),actions='',canClose=true;
 const nextState=q.ok?I.finish(s,p):null;
 const act=(a,key=a,cls='plain')=>button(a,t(key),'',cls);
 const close=()=>act('close','resume','primary');
 switch(modal){
 case 'pause':
  content=pic(5,'portrait')+'<p>'+t(storage?'saved':'offline')+'</p>';
  actions=act('restart')+act('save')+close();break;
 case 'restart':
  content='<p>'+t('keep')+'</p>';actions=act('close','cancel')+act('new','restart','primary');break;
 case 'help':
  content=goal()+'<div class="help">'+['how','rules','fees','quiet','chefTip','giftTip','edit','unlock','end'].map((k,i)=>
    '<div>'+(i===0?pic(face(0)):icon(['','star','coin','love','chef','gift','build','book','moon'][i]))+'<p>'+t(k)+'</p></div>').join('')+'</div>';
  actions=close();break;
 case 'detail':
  content=(s.turn<16?goal():'')+'<p>'+t('e'+I.season(s))+'</p>'+score(q)+
   '<p>'+t(p.rooms[2]===-1?'quiet':'wide')+'</p>';
  if(nextState&&nextState.cash>=0){
   content+='<h3>'+t('next')+' · '+t('e'+I.season(nextState))+'</h3><div class="peek">'+I.guests(nextState).map(id=>pic(face(id))).join('')+'</div>';
  }
  actions=(nextState&&nextState.cash>=0&&phase==='plan'?act('booking'):'')+close();break;
 case 'booking':{
   const draft=I.reserved(nextState,p),future=I.quote(nextState,draft);
   content='<p>'+t('bookAhead')+'</p><div class="reservations">'+future.ids.map(id=>
     '<div>'+pic(face(id))+wishPics(id)+trio.map(i=>{
       if(nextState.rooms[i]<0)return '';
       const on=draft.slots[i]===id;
       return button('seat'+id+i,col(i),guest(id)+' · '+col(i),on?'on':'','aria-pressed="'+on+'"');
     }).join('')+'</div>').join('')+'</div><div class="options">'+
     trio.map(i=>button('order'+i,pic(6+i),name(6+i),i===draft.meal?'on':'','aria-pressed="'+(i===draft.meal)+'"')).join('')+
     '</div><div class="row"><strong>'+t('next')+'</strong>'+money(plus(future.net))+' '+heart(future.love)+'</div>';
   actions=act('close','done','primary');break;
 }
 case 'album':
  content='<div class="collection">'+album.map((n,i)=>'<div class="entry '+(!n?'missing':'')+'">'+pic(face(i,n===2))+
    '<div><b>'+guest(i)+'</b> '+(n===2?icon('star'):n?icon('ok'):'')+wishPics(i)+'</div><small>'+t('t'+i)+'</small></div>').join('')+'</div>'+
    '<p>'+icon('star')+' '+s.stars+' · '+t('unlock')+'</p>';actions=close();break;
 case 'build':{
  const i=wing;
  title=t(p.rooms[i]<0?'expand':'build')+' · '+col(i);
  content='<p>'+t('balance')+' '+money(s.cash-q.build)+'　'+t('build')+' '+money(q.build)+'</p>';
  if(p.rooms[i]<0){
   content+=pic(2,'portrait')+'<p>'+t('wide')+'</p>';
   if(s.cash-q.build<44)content+='<p class="bad">'+t('poor')+'</p>';
   actions=act('close','cancel')+button('expand',t('expand')+' '+money(44),'','primary',s.cash-q.build<44?'disabled':'');
  }else{
   content+=['rooms','baths'].map((k,j)=>'<div class="options">'+[0,1].map(n=>{
    const id=n+3*j,price=s[k][i]===-1||n===s[k][i]?0:I.season(s)===3?2:5-j;
    return button('pick'+j+n,pic(id)+name(id)+' '+money(price),'',p[k][i]===n?'on':'');
   }).join('')+'</div>').join('')+'<p id="note">'+t('edit')+'</p>';
   actions=(i===2&&s.rooms[i]<0?act('remove','cancel'):'')+act('close','done','primary');
  }break}
 case 'chef':
  content='<p>'+t('chefTip')+'</p><div class="options">'+p.slots.map(id=>id===-1?'':button('treat'+id,pic(face(id))+pic(6+dish(id))+guest(id),'',p.chef===id?'on':'')).join('')+'</div>';
  if(!q.ok||s.favors>=I.credit(s))content='<p>'+t(s.favors>=I.credit(s)?'used':'seatFirst')+'</p>';
  actions=act('close','cancel');break;
 case 'gift':
  content='<p>'+t('giftTip')+'</p>'+score(I.quote(s,{...p,gift:!p.gift}));
  actions=act('close','cancel')+act('toggle',p.gift?'removeGift':'gift','primary');break;
 case 'danger':
  content=score(q);actions=act('close','cancel')+act('go','serve','primary risk');break;
 case 'report':{
  canClose=false;
  const n=nextState,lost=n.cash<0,final=n.turn===16&&!lost,won=n.hearts>=I.target&&n.cash>=I.reserve;
  title=t(lost?'broke':final?won?'win':'miss':'report');
  content='<div class="results">'+q.visits.map(v=>v?'<div>'+pic(face(v.id,v.score===4))+tag('pay',heart(v.hearts)+' '+money(v.money-v.fee))+
    (v.score===4?icon('star'):'')+'</div>':'').join('')+'</div>'+score(q);
  if(final)content+=goal()+'<p>'+t(won?(p.rooms[2]<0?'ending1':'ending2'):'end')+'</p>';
  else if(lost)content+='<p>'+t('recover')+'</p>';
  else content+='<p>'+t('next')+' · '+t('e'+I.season(n))+'</p><div class="peek">'+I.guests(n).map(id=>pic(face(id))).join('')+'</div>';
  actions=act('retry')+(!lost&&!final?act('booking'):'')+(lost?act('startOver','restart'):act('nextShift',final?'free':'next','primary'));
  break}
 }
 $('#close').hidden=!canClose;
 $('#close').innerHTML=icon('close');$('#close').setAttribute('aria-label',t('close'));
 const before=document.activeElement?.dataset.act;
 $('#page').innerHTML='<h2 id="heading">'+title+'</h2><div id="body">'+content+'</div><div id="actions">'+actions+'</div>';
 if(!dialog.open){old='';dialog.showModal()}
 if(old!==modal){$('#body').scrollTop=0;old=modal;$('#heading').tabIndex=-1;$('#heading').focus({preventScroll:true})}
 else if(before)dialog.querySelector('[data-act="'+before+'"]')?.focus({preventScroll:true});
}
function handle(a){
 repaired=false;
 picked=a.startsWith('select');
 if(['pause','album','help','detail','chef','gift','restart'].includes(a))return open(a);
 if(a==='booking'&&(phase==='plan'||phase==='report')&&I.quote(s,p).ok)return open(a);
 if(modal==='booking'&&(a.startsWith('seat')||a.startsWith('order'))){
   const draft=I.reserved(I.finish(s,p),p);
   if(a.startsWith('seat'))I.reserveGuest(draft,Number(a[4]),Number(a[5]));
   else draft.meal=Number(a[5]);
   p.booking={slots:draft.slots,meal:draft.meal};
   render();return;
 }
 if(a==='close'){modal=phase==='report'?'report':''}
 else if(a==='save'){save();$('#body p').innerHTML=(storage?icon('ok'):'')+t(storage?'saved':'offline');return}
 else if(a==='startOver'){modal='restart'}
 else if(a==='new'){start();modal=''}
 else if(a==='nextShift'&&phase==='report'){
   const n=I.finish(s,p);if(n.cash<0)return;
   I.quote(s,p).visits.forEach(v=>{if(v)album[v.id]=Math.max(album[v.id],v.score===4?2:1)});
   const incoming=I.reserved(n,p);
   start(n);p=incoming;
   if(p.slots.includes(selected))selected=I.guests(n).find(id=>!p.slots.includes(id))??selected;modal='';
 }
 else if(a==='retry'&&phase==='report'){time=0;phase='plan';modal=''}
 else if(a==='speed'){speed=speed===4?1:speed*2}
 else if(phase!=='plan')return;
 else if(a.startsWith('select'))selected=+a.slice(-1);
 else if(a.startsWith('build')||a.startsWith('place')){
   const i=+a.slice(-1);
   if(a.startsWith('build')||p.rooms[i]===-1){wing=i;return open('build')}
   const j=p.slots.indexOf(selected);
   if(i===j)p.slots[i]=-1;
   else{
    if(j>=0)p.slots[j]=p.slots[i];
    p.slots[i]=selected;
    if(p.slots.some((k,index)=>k===-1&&p.rooms[index]>=0))selected=I.guests(s).find(id=>!p.slots.includes(id))??selected;
   }
   if(!p.slots.includes(p.chef))p.chef=-1;
 }
 else if(a==='expand'){
   if(I.quote(s,p).build+44>s.cash)return;
   p.rooms[2]=I.wishes[selected][0];p.baths[2]=I.wishes[selected][1];
 }
 else if(a==='remove'){
   p.rooms[2]=p.baths[2]=p.slots[2]=-1;if(!p.slots.includes(p.chef))p.chef=-1;modal='';
 }
 else if(a.startsWith('pick')){
   const k=a[4]==='0'?'rooms':'baths',prior=p[k][wing];
   p[k][wing]=+a[5];
   if(I.quote(s,p).build>s.cash){p[k][wing]=prior;$('#note').textContent=t('poor');return}
 }
 else if(a.startsWith('meal'))p.meal=+a.slice(-1);
 else if(a.startsWith('treat')){p.chef=p.chef===+a.slice(-1)?-1:+a.slice(-1);modal=''}
 else if(a==='toggle'){p.gift=!p.gift;modal=''}
 else if(a==='undo')start(s);
 else if(a==='serve'||a==='go'){
   const q=I.quote(s,p);if(!q.ok)return;
   if(a==='serve'&&q.after<0)return open('danger');
   phase='run';time=0;modal='';prevStage='';
 }
 render();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||b.disabled||dialog.open!==dialog.contains(b))return;
 handle(b.dataset.act);
});
dialog.addEventListener('cancel',e=>{e.preventDefault();handle('close')});
document.addEventListener('keydown',e=>{if(!dialog.open&&e.key==='Escape'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();open('pause')}});
function hidden(){if(phase==='run'&&!modal)open('pause');save()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hidden();else schedule()});
window.addEventListener('blur',()=>{if(phase==='run'&&!modal)hidden()});
window.addEventListener('pagehide',hidden);
window.addEventListener('boopland:languagechange',render);
recover();
render();
const loaded=Promise.all(files.map(k=>{let im=new Image();im.src=src(k);return im.decode()}));
window.BooplandLoader?.waitFor(loaded);
})();
