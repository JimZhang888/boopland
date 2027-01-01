(()=>{
'use strict';
if(!window.BooplandProgress)return;
const localProgress=window.BooplandProgress();
const R=Reef,$=sel=>document.querySelector(sel),t=BooplandI18n.t,key='boopland-pocket-aquarium-1';
const dialog=$('dialog'),article=$('article'),nav=$('nav'),canvas=$('canvas');
let s=R.fresh(),panel='',selected=0,place=null,drag=null,notice='',lastSave=0,ready=false,readonly=false;
try{
 const raw=localProgress.getItem(key);
 if(raw!==null){
   try{const a=JSON.parse(raw);if(!R.valid(a))throw Error();s=a}
   catch{notice='corrupt';try{const a=JSON.parse(localProgress.getItem(key+'.copy'));if(R.valid(a)){s=a;notice='backup'}}catch{}}
 }
}catch{notice='storage';readonly=true}
const tank=createTank(canvas,R,()=>s);
const image=(name,cls='')=>'<img class="'+cls+'" src="assets/'+name+'.webp?art=431e80798605" alt="">';
const fish=f=>f>=6?'star'+(f-6):R.kinds[f].name;
const animal=f=>(f>=6?'★ ':'')+t(R.kinds[f%6].name);
const btn=(act,html,cls='')=>'<button data-do="'+act+'" class="'+cls+'">'+html+'</button>';
const row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>';
const box=x=>'<div class="box">'+x+'</div>';
const plus=n=>(n>=0?'+':'')+n;
const money=n=>'◉ '+n;
const day=()=>t('day',{n:s.day})+(s.win?' ∞':' / '+s.limit);
const total=()=>t('visits')+' '+s.visits+(s.win?'':' / '+R.goal);
const event=()=>t('ev'+R.event(s))+' '+(R.quote(s).bonus?'✓ +8':'○ +8');
const label=(k,v)=>'<small>'+t(k)+'</small> '+v;
const habitat=i=>t(R.decor[R.kinds[i].nest]);
const req=i=>R.kinds[i].lo+'–'+R.kinds[i].hi+'°C · '+habitat(i);
const starGoal=()=>t('stars')+' '+R.stars(s)+'/2 '+t('or')+' '+t('types')+' '+R.types(s)+'/6';
const end=()=>['won','loss','report'].includes(s.phase);
const run=()=>s.phase==='run';
const checked=x=>x?'✓ ':'○ ';
function save(){
 // Limit periodic retries while blocked. A new action can still save immediately.
 lastSave=performance.now();
 try{
   const data=JSON.stringify(s);
   localProgress.setItem(key,data);
   const current=localProgress.getItem(key);
   if(current)(window.BooplandStorage??localStorage).setItem(key+'.copy',current);
   readonly=false;
 }catch{if(!readonly)toast(t('storage'));readonly=true}
}
let timer;
function toast(text){
 clearTimeout(timer);const target=dialog.open?$('#note'):$('#hint');
 target.textContent=text;
 timer=setTimeout(()=>{target.textContent=place&&!dialog.open?t('drop'):''},3100)
}
function advice(){
 if(R.danger(s))return t('risk');
 if(s.food<65)return t('tipFeed');
 if(s.water<70)return t('tipClean');
 if(s.warning)return t('tipGo');
 if(s.day===1)return t('tipGo');
 if(s.stage<2){
   const [price,v,d]=R.projects[s.stage+1];
   if(s.day>=d&&s.visits>=v&&s.cash>=price)return t('tipBuild',{name:t(R.stages[s.stage+1])});
 }
 if(s.day===2)return t('tipBreed');
 if(R.quote(s).bad)return t('bad',{n:R.quote(s).bad});
 if(!s.win&&s.stage===2)return starGoal();
 if(s.win)return t('stars')+' '+R.stars(s)+'/6';
 const [price,v,d]=R.projects[s.stage+1];
 return t(R.stages[s.stage+1])+' · '+t('day',{n:d})+' · '+v+' '+t('visits')+' · '+money(price);
}
function paint(){
 wake();
 const q=R.quote(s),fees=R.fees(s);
 $('#day').textContent=day();$('#cash').innerHTML=image('coin')+s.cash;
 $('#label').innerHTML=image(R.stages[s.stage])+t(R.stages[s.stage]);
 $('#count').innerHTML=image('clown')+s.fish.length+'/'+R.cap[s.stage];
 $('#count').hidden=!!place;$('#cancel').hidden=!place;
 $('#aim').innerHTML=image('keeper')+'<span><b>'+total()+' ›</b><small class="'+(R.danger(s)?'warn':'')+'">'+advice()+'</small></span>';
 $('#stats').innerHTML=['food','water','temp'].map((k,j)=>{
   const v=s[k],warning=j===2?q.bad:v<(j?70:65);
   return btn(['feed','clean','temp'][j],image(['feed','clean','heat'][j])+'<span>'+t(k)+(j===2?'':'<meter min="0" max="100" value="'+v+'"></meter>')+'</span><em>'+v+(j===2?'°C ›':'%')+'</em>',warning?'warn':'')
 }).join('');
 $('#forecast').innerHTML=image('ticket')+'<span><b>'+t('price')+' '+money(s.price)+' ›</b><small>'+t('visits')+' '+q.guests+' · '+money(plus(q.net))+'</small></span>';
 $('#tools').innerHTML=['feed','clean','fish','decor','build'].map((k,i)=>btn(k,image(['feed','clean','tang','coral',R.stages[Math.min(2,s.stage+1)]][i])+'<span>'+t(k)+'</span>'+(i<2?'<small class="fee">'+(s.cash<fees[i]&&s[i?'water':'food']<55?t('aidShort'):money(fees[i]))+'</small>':''),(i===0&&s.food<65||i===1&&s.water<70)?'suggest':'')).join('');
 for(const el of document.querySelectorAll('#tools button,#stats button,#forecast'))el.disabled=run()||!!place;
 $('#speed').textContent=s.speed+'×';
 $('#go').textContent=place?t('cancel'):run()?'Ⅱ  '+t('pause'):t('open')+'  ▸';
 $('#line').style.width=run()?s.time/R.duration*100+'%':'0';
}
let selection=0;
function show(name,i=0,keep=false){
 ++selection;
 const pos=keep?article.scrollTop:0;
 panel=name;selected=i;$('#note').textContent='';$('#hint').textContent='';clearTimeout(timer);
 let h='',body='',foot='',q=R.quote(s);
 const close=$('dialog [data-do=close]');
 close.hidden=name==='result';
 switch(name){
 case 'goal':
   body=image('hall','hero')+box(row(day(),s.win?'★':'')+row(t('hall'),checked(s.stage===2))+row(total(),checked(s.visits>=R.goal))+row(starGoal(),checked(R.types(s)===6||R.stars(s)>=2)))+
     '<p>'+t('objective')+'</p>'+box(event())+'<p>'+advice()+'</p>';
   foot=btn('album',t('album'))+btn('build',t('build'),'primary');break;
 case 'ledger':
   body=box(row(t('cash'),money(s.cash))+row(t('sales'),plus(s.sales))+row(t('spent'),'-'+s.spent))+
      row(t('visits'),q.guests)+row(t('gross'),money(q.gross))+row(t('cost'),'-'+q.cost)+
      box(row(t('balance'),money(plus(q.net+s.sales-s.spent))))+
      '<h3>'+t('log')+'</h3>'+s.log.map(r=>row(t('day',{n:r[0]})+' · '+t('visits')+' '+r[1],money(plus(r[2])))).join('');
   break;
 case 'price':{
   body=box(event())+'<p>'+t('trade')+'</p>';
   for(let p of [3,4,6]){
     const z=R.quote({...s,price:p});
     body+=btn('priceSet:'+p,money(p)+'<span>'+t('visits')+' '+z.guests+'</span>'+money(plus(z.net)),p===s.price?'chosen':'');
   }
   body+='<small>'+t('netTip')+'</small>';foot=btn('ledger',t('ledger'));break}
 case 'temp':
   body='<div class="row">'+btn('tempSet:-1','−')+'<span style="text-align:center"><b>'+s.temp+' °C</b></span>'+btn('tempSet:1','+')+'</div>'+box(row(t('cost'),money(q.cost))+t('tempTip'))+
     btn('zones',checked(s.zones)+t('zones')+' · +4 ◉',s.zones?'chosen':'')+
     (s.zones?box(row(t('temp'),[0,.5,1].map(x=>R.zone(s,x)+'°').join('  |  '))+t('zoneTip')):'')+
     R.kinds.map((k,j)=>R.count(s,j)?row(t(k.name)+' · '+k.lo+'–'+k.hi+'°C'+(s.zones?' · '+habitat(j)+' '+R.localTemp(s,j)+'°':''),R.fit(s,j)?'<span class="warn">'+t(R.fit(s,j))+'</span>':'✓'):'').join('');
   break;
 case 'fish':case 'album':
   h=t(name)+' · '+(name==='album'?s.seen.length+'/12':s.fish.length+'/'+R.cap[s.stage]);
   body=box(t('stars')+' · '+animal(s.nest)+' '+s.eggs+'/2 '+(R.breed(s)?' · '+t(R.breed(s)):'✓'))+
     R.kinds.map((k,j)=>btn('entry:'+j,image(k.name)+'<span>'+t(k.name)+' × '+R.count(s,j)+'<small>'+req(j)+'</small></span>'+
       (name==='album'?(s.seen.includes(j+6)?image('star'+j):'★ ?'):k.stage>s.stage?t(R.stages[k.stage]):money(k.cost))+' ›',R.count(s,j)&&R.fit(s,j)?'warn':'')).join('');
   foot=btn('help',t('help'))+btn('temp',t('temp'));break;
 case 'entry':{
   const k=R.kinds[i],a=s.fish.filter(f=>f===i).length,b=R.count(s,i)-a,problem=R.breed(s,i);
   h=t(k.name)+' · '+money(s.cash);
   body='<div class="pair">'+image(k.name,'hero')+(s.seen.includes(i+6)?image('star'+i,'hero'):'<span style="align-self:center;text-align:center">★ ?</span>')+'</div>'+
    box(row(req(i),R.fit(s,i)?t(R.fit(s,i)):'✓')+t('trait'+i))+
    row(t('stars')+' '+(s.nest===i?s.eggs:0)+'/2',problem?t(problem):'✓')+
    '<small>'+t('breedTip')+'</small>'+
    (s.nest===i?box('✓ '+t('nest')):btn('nest:'+i,t('nest')+(s.eggs?' · '+t('resetEgg'):'')))+
    (a?btn('sell:'+i,t('sell')+' · '+animal(i)+' × '+a+' · '+money(plus(R.refund(i)))) :'')+
    (b?btn('sell:'+(i+6),t('sell')+' · '+animal(i+6)+' × '+b+' · '+money(plus(R.refund(i+6)))):'');
   foot=btn('fish',t('fish'))+btn('buy:'+i,k.stage>s.stage?t(R.stages[k.stage]):t('buy')+' '+money(k.cost),'primary');break}
 case 'decor':
   h=t(name)+' · '+s.sites.length+'/'+R.slots[s.stage]+' · '+money(s.cash);
   body='<p>'+t('move')+'</p>'+R.decor.map((d,j)=>btn('place:'+j,image(d)+'<span>'+t(d)+'<small>'+t('perk'+j)+'</small></span>'+money(R.prices[j]))).join('')+
     s.sites.map((a,j)=>row(t(R.decor[a.type])+' '+(j+1),btn('remove:'+j,t('sell')+' '+money(Math.floor(R.prices[a.type]/2))))).join('');break;
 case 'build':
   h=t(name)+' · '+money(s.cash);
   body=R.stages.map((z,j)=>{
     const [cost,v,d]=R.projects[j];
     return '<div class="row box">'+image(z)+'<span><b>'+t(z)+'</b><br><small>'+t('fish')+' '+R.cap[j]+' · '+t('decor')+' '+R.slots[j]+'</small>'+
     (j<=s.stage?' ✓':'<br>'+checked(s.day>=d)+t('day',{n:d})+' · '+checked(s.visits>=v)+t('visits')+' '+v+'<br>'+checked(s.cash>=cost)+money(cost))+'</span></div>'
   }).join('')+'<p>'+t('buildTip')+'</p>';
   if(s.stage<2)foot=btn('expand',t('build')+' · '+money(R.projects[s.stage+1][0]),'primary');
   break;
 case 'help':
   body=box(t('objective'))+['touch','careTip','trade','tempTip','zoneTip','breedTip','move','rules','aid','storageTip'].map(x=>'<p>'+t(x)+'</p>').join('');
   foot=btn('reset',t('new'))+btn('goal',t('goal'),'primary');break;
 case 'reset':
   h=t('new');body='<p>'+t('confirm')+'</p>';foot=btn('close',t('cancel'))+btn('start',t('new'),'primary');break;
 case 'pause':
   body=image(R.stages[s.stage],'hero')+box(row(day(),s.visits+' + '+q.guests));foot=btn('reset',t('new'))+btn('close',t('resume'),'primary');break;
 case 'result':{
   const r=s.report,lost=s.phase==='loss',won=s.phase==='won';
   h=won?t('won'):lost?t('loss'):t('report')+' · '+t('day',{n:s.day});
   body=(won||lost?image(won?'hall':'keeper','hero')+box(t(won?'ending':s.warning>=2?'neglect':'timeout')):'')+
     (r.born>=0?'<div class="row">'+image(fish(r.born))+'<b>'+t('born')+' · '+animal(r.born)+'</b></div>':'')+
     box(row(total(),plus(r.guests))+row(t('balance'),money(plus(r.balance))))+
     (s.warning&&!lost?'<p class="warn">'+t('risk')+'</p>':'')+
     row(t('gross'),plus(r.gross))+row(t('cost'),'-'+r.cost)+row(t('spent'),'-'+s.spent)+row(t('sales'),plus(s.sales))+
     (r.subsidy?row(t('aidShort'),plus(r.subsidy)):'')+'<hr>'+row(t('food')+' '+s.food+'%',t('water')+' '+s.water+'%')+
     '<p>'+starGoal()+'</p>'+(lost?box(t('rescueTip')):'');
   foot=(lost||won?btn('reset',t('new')):'')+btn('next',t(lost?'recover':won?'free':'next'),'primary');break}
 }
 $('#heading').textContent=h||t(name);article.innerHTML=body;nav.innerHTML=foot;
 if(!dialog.open)dialog.showModal();
 if(name==='result')nav.querySelector('[data-do=next]').focus({preventScroll:true});
 article.scrollTop=pos;
}
function hide(){
 ++selection;
 if(end()){show('result');return}
 panel='';dialog.close();last=performance.now();wake();
 if(place)$('#hint').textContent=t('drop');
}
function change(k,i,p){
 const err=R.action(s,k,i,p);
 if(err){toast(t(err));return false}
 save();paint();return true
}
function cancel(){place=null;drag=null;$('#hint').textContent='';paint()}
function care(k,x){
 if(run()||place)return;
 const prev=s.cash;
 if(change(k)){
   if(k==='feed')tank.feed(x);else tank.clean();
   toast((prev===s.cash?t('aidShort'):money(s.cash-prev))+' · '+t(k==='feed'?'food':'water')+' '+(k==='feed'?s.food:s.water)+'%')
 }
}
// Leave the previous state intact if a download fails or the player closes
// the menu, changes their choice, or navigates away before it finishes.
function press(raw){
 const [k,v]=raw.split(':'),i=Number(v);
 if(!ready)return;
 const ticket=++selection;
 function waitForArt(names){
   const missing=names.filter(name=>!tank.has(name));
   if(!missing.length)return false;
   toast('…');
   Promise.all(missing.map(tank.prepare)).then(()=>{
     if(ticket===selection&&dialog.open)press(raw);
   },()=>{if(ticket===selection&&dialog.open)toast(t('artRetry'))});
   return true;
 }
 if(drag&&!dialog.open)drag=null;
 if(k==='close'){hide();return}
 if(k==='start'){s=R.fresh();tank.reset();cancel();hide();save();return}
 if(k==='next'){R.next(s);save();paint();hide();return}
 if(k==='speed'){s.speed=s.speed===4?1:s.speed*2;paint();save();return}
 if(k==='cancel'||(place&&k==='go')){cancel();return}
 if(k==='go'){
   if(end()){show('result');return}
   if(run()){show('pause');return}
   clearTimeout(timer);$('#hint').textContent='';last=performance.now();change('open');return
 }
 if(['help','goal','build','entry','album','fish','ledger','temp','price','decor','reset'].includes(k)){
   if(place)cancel();show(k,Number.isNaN(i)?0:i);return
 }
 if(k==='feed'||k==='clean'){care(k);return}
 if(k==='priceSet'){if(change('price',i))hide();return}
 if(k==='zones'){if(change('zones'))show('temp',0,true);return}
 if(k==='tempSet'){if(change('temp',i))show('temp',0,true);return}
 if(k==='expand'||k==='buy'){
   // Let the model reject unavailable choices without waiting for artwork.
   const check=R.action({...s,fish:[...s.fish],seen:[...s.seen]},k==='buy'?'buy':'build',i);
   if(check)return toast(t(check));
   if(waitForArt(k==='buy'?[R.kinds[i].name]:s.stage?['arch2','moon']:['arch1','hall']))return;
 }
 if(k==='expand'){if(change('build')){hide();tank.clean();toast('✓ '+t(R.stages[s.stage])+(s.stage===2?' · '+t('moon')+' +1':''))}return}
 if(k==='place'){
   if(run())return toast(t('busy'));
   if(s.cash<R.prices[i])return toast(t('poor'));
   if(s.sites.length>=R.slots[s.stage])return toast(t('noSite'));
   if(waitForArt([R.decor[i]]))return;
   place={type:i,x:.5,y:.5};hide();paint();return
 }
 if(k==='remove'){if(change('remove',i))show('decor',0,true);return}
 if(['buy','sell','nest'].includes(k)){
   if(change(k,i)){
     show('entry',i%6,true);
     toast(k==='buy'?animal(i)+' +1':k==='sell'?money(plus(R.refund(i))):'✓ '+t(k))
   }
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled)press(b.dataset.do)});
dialog.addEventListener('cancel',e=>{e.preventDefault();hide()});
document.addEventListener('keydown',e=>{
 if(!dialog.open&&e.key==='Escape'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();if(place)cancel();else show('pause')}
});
function point(e){
 const r=canvas.getBoundingClientRect();
 return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}
}
function pos(p){
 return {x:Math.max(.145,Math.min(.855,p.x)),y:Math.max(0,Math.min(1,(p.y-.48)*2.3))}
}
canvas.onpointerdown=e=>{
 if(!ready||!e.isPrimary||e.button!==0||run()||end())return;
 const p=point(e);canvas.setPointerCapture(e.pointerId);
 drag={...p,...tank.hit(p.x,p.y),moved:false,id:e.pointerId};wake();
 if(place)Object.assign(place,pos(p));
};
canvas.onpointermove=e=>{
 if(place||drag)wake();
 const p=point(e);
 if(place)Object.assign(place,pos(p));
 if(!drag||drag.id!==e.pointerId||place||drag.j<0)return;
 if(Math.hypot(p.x-drag.x,p.y-drag.y)>.022)drag.moved=true;
 if(drag.moved)Object.assign(s.sites[drag.j],pos(p));
};
canvas.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const a=drag,p=point(e);drag=null;
 if(a.moved){save();paint();return}
 if(p.x<0||p.y<0||p.x>1||p.y>1)return;
 tank.tap(p.x,p.y);
 if(place){if(change('place',place.type,pos(p)))cancel();return}
 if(a.fish!==undefined)show('entry',a.fish%6);
 else if(a.j>=0)show('decor');
 else care('feed',p.x)
};
canvas.onpointercancel=()=>{drag=null;save();paint()};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let last=0,raf=0,swimTimer=0;
function wake(){
 clearTimeout(swimTimer);
 if(ready&&!raf&&!document.hidden&&!dialog.open)raf=requestAnimationFrame(tick);
}
function tick(now){
 raf=0;
 const dt=Math.min(.09,Math.max(0,(now-last)/1000));last=now;
 if(ready&&!document.hidden&&!dialog.open){
   if(run()){
     s.time+=dt*s.speed;
     if(s.time>=R.duration){R.close(s);save();paint();show('result')}
     else{
       $('#line').style.width=s.time/R.duration*100+'%';
       if(now-lastSave>900)save()
     }
   }
   tank.frame(dt,place);
   if(dialog.open)return;
   if(run()||drag)wake();
   else swimTimer=setTimeout(wake,reduced.matches?56:26);
 }
}
function suspend(){
 ++selection;
 if(!ready)return;
 if(run()&&!dialog.open)show('pause');
 last=0;save()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else{last=performance.now();wake()}});
window.addEventListener('pagehide',suspend);
window.addEventListener('blur',suspend);
window.addEventListener('boopland:languagechange',()=>{paint();if(dialog.open)show(panel,selected,true);else $('#hint').textContent=place?t('drop'):''});
const loaded=tank.ready.then(()=>{
 ready=true;paint();tank.frame(0,null);
 if(end())show('result');else if(run())show('pause');
 if(notice)toast(t(notice));
});
window.BooplandLoader?.waitFor(loaded)
})();
