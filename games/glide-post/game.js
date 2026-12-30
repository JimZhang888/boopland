(function(){
'use strict';
  const extraText = {
    classic: ["返回经典模式","Back to classic","通常モードに戻る","기본 모드로","Mode classique","Klassik spielen","Modo clásico","Modo clássico", "Về chế độ cổ điển", "Klasik moda dön", "Ke mode klasik", "返回經典模式", "В классический режим", "Torna alla modalità classica"],
    relay: ["接力邮路","Mail relay","リレー便","릴레이 우편","Relais postal","Poststaffel","Relevo postal","Revezamento","Tiếp sức","Posta yarışı","Estafet pos","接力郵路","Эстафета","Staffetta"],
    relayRule: ["只有背包的邮差能滑。A 先走，滑到同伴面前就把包交给它。","Only the bag carrier slides. Start with A. Slide into a friend to pass the bag.","かばんを持つ子だけ動けます。A から始め、仲間にぶつかると交代。","가방을 든 친구만 움직여요. A부터 출발해 동료와 부딪치면 넘겨줘요.","Seul le porteur glisse. A commence. Heurtez un ami pour lui passer le sac.","Nur wer die Tasche trägt, rutscht. A beginnt. Beim Anstoßen wird die Tasche übergeben.","Solo se mueve quien lleva la bolsa. Empieza A. Choca con un amigo para pasársela.","Só quem leva a bolsa desliza. A começa. Esbarre num amigo para passar a bolsa.","Chỉ bạn đeo túi được trượt. A đi trước. Trượt chạm bạn để chuyền túi.","Yalnız çantayı taşıyan kayar. A başlar. Arkadaşına çarpınca çantayı devredersin.","Hanya pembawa tas yang meluncur. A mulai dulu. Tabrak teman untuk mengoper tas.","只有背包的郵差能滑。A 先走，滑到同伴面前就把包交給它。","Скользит только курьер с сумкой. Начинает A. Столкнитесь с другом, чтобы передать сумку.","Scivola solo chi ha la borsa. Inizia A. Urta un amico per passargliela."],
    stamp: ["集邮路","Stamp run","スタンプ便","우표 배달","Timbres","Stempeltour","Sellos","Selos", "Sưu tầm dấu", "Damga rotası", "Jalur cap pos", "集郵路", "Путь со штемпелем", "Percorso dei timbri"],
    rule: ["先让 A 停在邮戳上，再全员到站。","Stop A on the stamp, then park everyone.","A をスタンプで止めてから全員を届けよう。","A를 도장에 멈춘 후 모두 도착하세요.","Arrêtez A sur le timbre, puis livrez tout.","Erst A auf dem Stempel anhalten, dann alle ans Ziel.","Para A en el sello y luego lleva a todos a su destino.","Pare A no selo e depois leve todos ao destino.", "Cho A dừng ở dấu bưu điện trước rồi đưa tất cả đến hòm thư.", "Önce A’yı posta damgasında durdur, sonra herkesi kutusuna ulaştır.", "Hentikan A di cap pos dulu, lalu antar semua ke kotaknya.", "先讓 A 停在郵戳上，再全員到站。", "Сначала остановите A на штемпеле, затем доставьте всех к ящикам.", "Ferma A sul timbro postale, poi porta tutti alla loro cassetta."]
  };
  BooplandI18n.register('glide-postPlus', Object.fromEntries(BooplandI18n.languages.map(({code}, i) =>
    [code, Object.fromEntries(Object.entries(extraText).map(([key, values]) => [key, values[i]]))])));
  const plus = (key, args) => BooplandI18n.t('glide-postPlus.' + key, args);

const E=GlidePost,A=GlidePostArt,L=GlidePostLevels,I=BooplandI18n,$=id=>document.getElementById(id),t=(key,values)=>I.t('glide.'+key,values),KEY='boopland-glide-post-v1';
const arrows=['↑','→','↓','←'],directions=['up','right','down','left'],cache=new Map();
let state,level,records={},seen=false,hintMove=null,busy=false,revision=0,dialogKind='',returnFocus=null,notice='',noticeArgs={},storageMessage='',pointer=null,swipeId=null;
const stamps=[[6,3,3,10],[7,3,1,9],[9,1,1,11],[10,1,2,11],[14,4,1,11],[18,1,4,13],[21,1,4,16],[25,1,1,12],[30,3,1,16],[36,1,2,17],[39,3,3,19],[46,1,2,20],[47,1,3,20]];
// Reuse street layouts, but each relay has new mailboxes and its own shortest path.
const relays=[[3,[10,0],4],[14,[29,1],4],[5,[19,4],6],[6,[4,7],8],[7,[0,23],9],[13,[30,15],10],[10,[7,1],12],[11,[17,21],13],[42,[8,10,34],6],[24,[18,27,10],10],[26,[22,15,8],11],[29,[21,17,3],13],[35,[31,16,2],14],[33,[3,10,27],15],[36,[25,5,6],17],[38,[0,18,12],18],[39,[17,16,27],19],[47,[45,34,22],23]];
let suspended=null;
function delivered(){return E.solved(level,state.positions)&&E.stamped(level,state);}
function getLevel(id){
 if(/^p:\d{1,2}$/.test(id)){
   const [i,goals,par]=relays[Number(id.slice(2))];
   return {...L[i],goals,par,relay:true};
 }
 if(/^s:\d{1,2}$/.test(id)){
   const [i,r,c,par]=stamps[Number(id.slice(2))];
   return {...L[i],stamp:r*L[i].n+c,par};
 }
 if(/^c:\d+$/.test(id)){const i=Number(id.slice(2));if(i>=L.length)throw Error('Level');return L[i];}
 if(!/^[dr]:\d{1,10}$/.test(id))throw Error('ID');
 const seed=Number(id.slice(2));if(!Number.isSafeInteger(seed)||seed<0||seed>4294967295)throw Error('Seed');
 if(!cache.has(id))cache.set(id,id[0]==='d'?E.generate(seed,6,2,9,12):E.generate(seed,6,3,11,16));
 return cache.get(id);
}
if(!window.BooplandBook||!window.BooplandProgress)return;
function limitRecords(book){
 const extra=Object.keys(book).filter(k=>k[0]==='d'||k[0]==='r');
 while(extra.length>90)delete book[extra.shift()];
}
const storage=window.BooplandBook({
 records:{records:(a,b)=>{
  if(!b||!Number.isInteger(b.stars)||b.stars<1||b.stars>3||!Number.isInteger(b.best)||b.best<1||b.best>100000)return a;
  return a?{stars:Math.max(a.stars,b.stars),best:Math.min(a.best,b.best)}:b;
 }},
 merge(next,other){
   const date='d:'+today();
   if(next.state.id.startsWith('d:')&&next.state.id!==date&&other.state?.id===date&&E.validateState(other.state,getLevel(date))){
     next.state=other.state;
     next.suspended=other.suspended;
   }
   limitRecords(next.records);
 }
});
function save(){
 try{
      storage.setItem(KEY,JSON.stringify({version:1,state,records,seen,suspended}));
      if(storageMessage==='unavailable'){storageMessage='';$('storage-note').textContent='';}
    }
 catch{storageMessage='unavailable';$('storage-note').textContent=t(storageMessage);}
}
function restore(){
 const first = window.BooplandFeed?.pick(L.length) ?? 0;
  level=L[first];state=E.fresh('c:'+first,level);
 try{
  const raw=storage.getItem(KEY);if(!raw)return;
  const d=JSON.parse(raw);if(d.version!==1||typeof d.seen!=='boolean'||!d.state||typeof d.state.id!=='string'||!d.records||typeof d.records!=='object'||Array.isArray(d.records)||Object.keys(d.records).length>250)throw Error('Save');
  const saved=getLevel(d.state.id);if(!E.validateState(d.state,saved))throw Error('State');
  for(const [key,r] of Object.entries(d.records)){
   if(key.startsWith('p:')&&Number(key.slice(2))>=relays.length||key.startsWith('s:')&&Number(key.slice(2))>=stamps.length||!/^([csp]:\d{1,2}|[dr]:\d{1,10})$/.test(key)||key[0]==='c'&&Number(key.slice(2))>=L.length||!r||!Number.isInteger(r.stars)||r.stars<1||r.stars>3||!Number.isInteger(r.best)||r.best<1||r.best>100000)throw Error('Record');
  }
  if(d.suspended && /^[cdr]:\d+$/.test(d.suspended.id) && E.validateState(d.suspended,getLevel(d.suspended.id)))suspended=d.suspended;
  state=d.state;level=saved;records=d.records;seen=d.seen;
 }catch(error){storageMessage=error.name==='SecurityError'?'unavailable':'corrupted';}
}
function title(){if(level.relay)return plus('relay')+' '+(1+Number(state.id.slice(2)));if(level.stamp!=null)return plus('stamp')+' '+(1+Number(state.id.slice(2)))+(E.stamped(level,state)?' ✓':'');return state.id[0]==='c'?t('level',{n:Number(state.id.slice(2))+1}):t(state.id[0]==='d'?'daily':'random');}
function chapter(){return state.id[0]==='c'?Math.floor(Number(state.id.slice(2))/12):state.id[0]==='d'?1:2;}
function say(key,args={}){notice=key;noticeArgs=args;$('status').textContent=t(key,args);}
function position(node,p){node.style.transform=`translate(${p%level.n*100}%, ${Math.floor(p/level.n)*100}%)`;}
function buildBoard(){
 document.body.dataset.chapter=chapter();
 $('board').style.setProperty('--n',level.n);
 $('map').setAttribute('viewBox',`0 0 ${level.n*80} ${level.n*80}`);
 $('map').innerHTML=A.map(level);
 if(level.stamp!=null){
   const x=(level.stamp%level.n)*80+40,y=Math.floor(level.stamp/level.n)*80+40;
   $('map').insertAdjacentHTML('beforeend','<g id="stamp-pad" transform="translate('+x+' '+y+') rotate(-12)"><circle r="30" stroke="#a34f36" fill="#fff4ce" stroke-width="4" stroke-dasharray="6 3"/><text text-anchor="middle" y="11" font-size="34" font-weight="bold" fill="#963f27">A</text></g>');
 }
 $('couriers').innerHTML=level.start.map((_,i)=>`<button class="courier" data-courier="${i}">${A.courier(i)}</button>`).join('');
 $('selectors').innerHTML=level.start.map((_,i)=>`<button data-select="${i}">${A.courier(i,false)}<span></span></button>`).join('');
}
function render(){
 document.title=t('title')+' · Boopland';$('level-title').textContent=title();$('chapter').textContent=t('chapter'+chapter());
 $('moves').textContent=state.moves;$('par').textContent=level.par;$('delivered').textContent=state.positions.filter((p,i)=>p===level.goals[i]).length+'/'+state.positions.length;
 $('collection').textContent=t('progress',{n:Object.keys(records).filter(k=>k[0]==='c').length});
 $('tip').textContent=t('tip'+chapter());$('mode-label').textContent=state.id[0]==='c'?t('campaign'):state.id[0]==='d'?t('dailyLabel',{date:state.id.slice(2)}):t('randomLabel',{seed:state.id.slice(2)});
 if(level.stamp!=null){
    const done=E.stamped(level,state);
    $('stamp-pad').style.opacity=done ? .35 : 1;
    $('collection').textContent=Object.keys(records).filter(k=>k.startsWith('s:')).length+'/'+stamps.length;
    $('stamp-pad').querySelector('text').textContent=done?'✓':'A';
    $('tip').textContent=plus('rule');$('mode-label').textContent=plus('stamp');
 }
 if(level.relay){
    $('collection').textContent=Object.keys(records).filter(k=>k.startsWith('p:')).length+'/'+relays.length;
    const carrier=state.positions[state.selected];
    $('tip').textContent='✉ '+t('courier',{name:A.marks[state.selected],row:Math.floor(carrier/level.n)+1,col:carrier%level.n+1});
    $('mode-label').textContent=plus('relay');
    $('chapter').textContent=plus('relay');
 }
 $('undo').disabled=!state.history.length;$('hint').disabled=busy||delivered();
 $('storage-note').textContent=storageMessage?t(storageMessage):'';
 for(const button of $('couriers').children){
  const i=Number(button.dataset.courier),p=state.positions[i];position(button,p);
  button.classList.toggle('selected',i===state.selected);
  button.classList.toggle('carrier',!!level.relay&&i===state.selected);
  button.setAttribute('aria-disabled',String(!!level.relay&&i!==state.selected));
  button.classList.toggle('arrived',p===level.goals[i]);
  button.classList.toggle('on-mailbox',level.goals.includes(p));
  button.setAttribute('aria-pressed',String(i===state.selected));button.setAttribute('aria-label',t('courier',{name:A.marks[i],row:Math.floor(p/level.n)+1,col:p%level.n+1}));
 }
 for(const button of $('selectors').children){const i=Number(button.dataset.select),home=state.positions[i]===level.goals[i];button.disabled=!!level.relay&&i!==state.selected;button.setAttribute('aria-pressed',String(i===state.selected));button.querySelector('span').textContent=A.marks[i]+(home?' ✓':'');button.setAttribute('aria-label',A.marks[i]+' · '+t(home?'atHome':'onWay'));}
 for(const box of $('map').querySelectorAll('[data-mailbox]')){
  const goal=level.goals[Number(box.dataset.mailbox)];
  box.classList.toggle('occupied',state.positions.includes(goal));
 }
 const b=E.prepare(level),p=state.positions[state.selected],x=p%level.n*80+40,y=Math.floor(p/level.n)*80+40;let paths='',landings='';
 for(let d=0;d<4;d++){
  const end=E.slide(b,state.positions,state.selected,d);if(end===p||delivered())continue;
  const ex=end%level.n*80+40,ey=Math.floor(end/level.n)*80+40,highlight=hintMove&&hintMove.who===state.selected&&hintMove.dir===d;
  const partner=level.relay?E.recipient(b,state.positions,state.selected,d,end):state.selected;
  const pass=partner===state.selected?'':' → '+A.marks[partner];
  const line=`M${x} ${y}L${ex} ${ey}`;
  paths+=`<g class="trail${highlight?' hinted':''}"><path class="wash" d="${line}"/><path class="dashes" d="${line}"/></g>`;
  landings+=`<button class="landing${highlight?' hinted':''}${level.goals.includes(end)?' on-mailbox':''}" data-land="${d}" style="left:${end%level.n/level.n*100}%;top:${Math.floor(end/level.n)/level.n*100}%;" aria-label="${t('landing',{name:A.marks[state.selected],direction:t(directions[d]),row:Math.floor(end/level.n)+1,col:end%level.n+1})+pass}">${pass?`<b class="pass">${pass}</b>`:''}<span><svg class="icon" aria-hidden="true"><use href="#arrow-ink"/></svg></span></button>`;
 }
 $('route').innerHTML=paths;$('landings').innerHTML=landings;
 if(level.relay&&notice==='ready')$('status').textContent=plus('relayRule');
 else if(level.relay&&notice==='moved')$('status').textContent=t(notice,noticeArgs)+'  ·  ✉ '+A.marks[state.selected];
 else if(notice)$('status').textContent=level.stamp!=null&&!E.stamped(level,state)&&['ready','moved'].includes(notice)?plus('rule'):t(notice,noticeArgs);
}
function select(i){if(level.relay||i>=state.positions.length)return;state.selected=i;hintMove=null;render();save();}
function move(dir){
 if($('dialog').open||delivered())return;
 const next=E.move(level,state.positions,state.selected,dir);if(E.equal(next,state.positions)){say('noMove');return;}
 const who=state.selected;
 if(level.relay)state.selected=E.recipient(E.prepare(level),state.positions,who,dir,next[who]);
 state.history.push(state.positions.slice());
 if(state.history.length>400){
   const old=state.history.shift();
   if(old[0]===level.stamp)state.stampBefore=true;
   if(level.relay)state.carrierBefore=state.history[0].findIndex((v,i)=>v!==state.history[1][i]);
 }
 state.positions=next;state.moves++;hintMove=null;revision++;
 say('moved',{name:A.marks[who],arrow:arrows[dir],n:state.moves});
 if(delivered()){
  const stars=E.stars(state.moves,state.hints,level.par),old=records[state.id];records[state.id]={stars:Math.max(stars,old?.stars||0),best:Math.min(state.moves,old?.best||Infinity)};
  limitRecords(records);
  const r=revision;setTimeout(()=>{if(r===revision&&delivered())openDialog('win');},240);
 }
 render();save();
 const courier=$('couriers').children[who];
 courier.classList.remove('gliding');void courier.offsetWidth;courier.classList.add('gliding');
}
function undo(){if($('dialog').open||!state.history.length)return;if(level.relay)state.selected=state.history.at(-1).findIndex((v,i)=>v!==state.positions[i]);state.positions=state.history.pop();state.moves--;hintMove=null;revision++;say('ready');render();save();}
function hint(){
 if(busy||$('dialog').open||delivered())return;
 busy=true;say('thinking');render();const r=revision;
 setTimeout(()=>{
  if(r!==revision){busy=false;render();return;}
  const route=E.search(level,state.positions,level.goals,E.stamped(level,state),state.selected).route;busy=false;
  if(!route?.length){say('hintDead');render();return;}
  state.hints++;hintMove=route[0];state.selected=hintMove.who;
  say('hintStep',{name:A.marks[hintMove.who],direction:t(directions[hintMove.dir])});render();save();
 },30);
}
function load(id){
 if(/^[sp]:/.test(id)&&level.stamp==null&&!level.relay)suspended=state;
 closeDialog();level=getLevel(id);state=suspended?.id===id?suspended:E.fresh(id,level);
 if(level.stamp==null&&!level.relay)suspended=null;revision++;hintMove=null;busy=false;
 say(id==='c:0'?'readyFirst':'ready');buildBoard();render();save();
}
function today(){const d=new Date();return `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;}
function randomId(){const b=new Uint32Array(1);if(window.crypto?.getRandomValues)crypto.getRandomValues(b);else b[0]=(Date.now()^Math.floor(Math.random()*4294967296))>>>0;return 'r:'+b[0];}
function closeDialog(){if($('dialog').open)$('dialog').close();dialogKind='';if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});}
function openDialog(kind){
 if(!$('dialog').open){returnFocus=document.activeElement;dialogKind=kind;$('dialog').showModal();}else dialogKind=kind;
 fillDialog();$('close').focus({preventScroll:true});
}
function action(id,key,primary=false){return `<button id="${id}"${primary?' class="primary"':''}>${t(key)}</button>`;}
function fillDialog(){
 let html='';
 $('dialog').dataset.kind=dialogKind;
 if(dialogKind==='help'){
  $('dialog-title').textContent=t('helpTitle');
  const lines=t('helpText').split('\n');
  const steps=lines.slice(0,3).map(line=>`<li>${line.replace(/^[①②③]\s*/, '')}</li>`).join('');
  html=`<div class="help-layout"><div class="welcome-picture"><img class="welcome-art" src="./cover-play.webp" alt=""></div>
   <ol class="help-steps">${steps}</ol></div>
   <p class="keyboard-note">${lines.slice(3).join(' ')}</p>
   <p class="tiny">${t('starsRule')}</p><div class="dialog-actions">${action('begin','start',true)}</div>`;
 }else if(dialogKind==='journey'){
  $('dialog-title').textContent=t('journey');html=`<p class="tiny">${t('switchNote')}</p><div class="mode-buttons">${action('daily','daily')}${action('random','random')}</div>`;

  if(suspended)html+='<button id="post-return">'+plus('classic')+'</button>';
  html+='<h3 class="chapter-heading">'+plus('relay')+'</h3><p class="tiny">'+plus('relayRule')+'</p>';
  html+='<div class="level-grid">'+relays.map((_,i)=>'<button data-relay="'+i+'" class="'+(state.id==='p:'+i?'current':'')+'">'+(i+1)+'<small>'+'★'.repeat(records['p:'+i]?.stars||0)+'</small></button>').join('')+'</div>';
  html+='<h3 class="chapter-heading">'+plus('stamp')+'</h3><p class="tiny">'+plus('rule')+'</p>';
  html+='<div class="level-grid">'+stamps.map((_,i)=>'<button data-stamp="'+i+'" class="'+(state.id==='s:'+i?'current':'')+'">'+(i+1)+'<small>'+'★'.repeat(records['s:'+i]?.stars||0)+'</small></button>').join('')+'</div>';
  for(let ch=0;ch<4;ch++){html+=`<h3 class="chapter-heading">${t('chapter'+ch)}</h3><div class="level-grid">`;for(let i=ch*12;i<ch*12+12;i++)html+=`<button data-level="${i}" class="${state.id==='c:'+i?'current':''}" aria-label="${t('level',{n:i+1})}${records['c:'+i]?' · '+records['c:'+i].stars+' ★':''}">${String(i+1).padStart(2,'0')}<small>${records['c:'+i]?'★'.repeat(records['c:'+i].stars)+'☆'.repeat(3-records['c:'+i].stars):'· · ·'}</small></button>`;html+='</div>';}
 }else if(dialogKind==='restart'){
  $('dialog-title').textContent=t('restart');html=`<p class="dialog-copy">${t('restartText')}</p><div class="dialog-actions">${action('cancel','cancel')}${action('confirm','confirm',true)}</div>`;
 }else if(dialogKind==='win'){
  const stars=E.stars(state.moves,state.hints,level.par),all=Object.keys(records).filter(k=>k[0]==='c').length===48;
  $('dialog-title').textContent=t(all&&state.id[0]==='c'?'allDone':'win');
  html=`<div class="result-stamp" aria-label="${stars} / 3">${'★'.repeat(stars)+'☆'.repeat(3-stars)}</div><p class="result-copy">${stars===3?t('winPerfect'):title()}<br><strong>${state.moves}</strong> / ${level.par}<br>${t('winText',{moves:state.moves,par:level.par,hints:state.hints})}</p><p class="tiny">${t('starsRule')}</p><div class="dialog-actions">${action('retry','retry')}${action('next',level.relay||level.stamp!=null?'next':state.id[0]==='c'&&state.id!=='c:47'?'next':state.id[0]==='r'?'newPuzzle':'daily',true)}</div><p class="tiny">${records[state.id]?t('best',{n:records[state.id].best}):''}</p><button id="view-board">${t('viewBoard')}</button>`;
 }
 if(dialogKind==='win')html=`<div class="delivered-portrait" aria-hidden="true">${state.positions.map((_,i)=>A.courier(i,false)).join('')}</div>`+html;
 $('dialog-body').innerHTML=html;I.apply($('dialog'));
}
$('dialog-body').addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.id==='post-return'&&suspended){load(suspended.id);return;}
 if(b.dataset.relay!==undefined){load('p:'+b.dataset.relay);return;}
 if(b.dataset.stamp!==undefined){load('s:'+b.dataset.stamp);return;}
 if(b.dataset.level!==undefined){const id='c:'+Number(b.dataset.level);if(id===state.id)closeDialog();else load(id);return;}
 switch(b.id){
 case 'begin':acceptHelp();closeDialog();break;
 case 'cancel':case 'view-board':closeDialog();break;
 case 'confirm':case 'retry':load(state.id);break;
 case 'daily':load('d:'+today());break;
 case 'random':load(randomId());break;
 case 'next':load(level.relay?'p:'+((Number(state.id.slice(2))+1)%relays.length):level.stamp!=null?'s:'+((Number(state.id.slice(2))+1)%stamps.length):state.id[0]==='c'&&state.id!=='c:47'?'c:'+(Number(state.id.slice(2))+1):state.id[0]==='r'?randomId():'d:'+today());break;
 }
});
function acceptHelp(){
 if(seen)return;
 if(!window.BooplandFeed){restore();buildBoard();render();}
 if(!seen){seen=true;save();}
}
$('close').onclick=()=>{if(dialogKind==='help')acceptHelp();closeDialog();};
$('dialog').addEventListener('cancel',()=>{if(dialogKind==='help')acceptHelp();dialogKind='';});
$('help').onclick=()=>openDialog('help');$('journey').onclick=()=>openDialog('journey');$('restart').onclick=()=>openDialog('restart');$('undo').onclick=undo;$('hint').onclick=hint;
$('selectors').onclick=event=>{const b=event.target.closest('[data-select]');if(b)select(Number(b.dataset.select));};
$('board').addEventListener('click',event=>{
 if (event.detail && swipeId !== null && (!event.pointerId || event.pointerId === swipeId || event.pointerType === 'mouse' || event.sourceCapabilities?.firesTouchEvents)) { swipeId = null; return; }
 const c=event.target.closest('[data-courier]'),l=event.target.closest('[data-land]');if(c)select(Number(c.dataset.courier));else if(l)move(Number(l.dataset.land));
});
$('board').addEventListener('pointerdown',event=>{
    if(!event.isPrimary||pointer)return;
    swipeId=null;
 if(event.button!==0||$('dialog').open)return;
 const c=event.target.closest('[data-courier]');if(c)select(Number(c.dataset.courier));
 pointer={x:event.clientX,y:event.clientY,id:event.pointerId};
});
window.addEventListener('pointerup',event=>{
 if(!pointer||pointer.id!==event.pointerId)return;const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;pointer=null;
 if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;
 swipeId=event.pointerId;move(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0);
});
window.addEventListener('pointercancel',event=>{if(pointer?.id===event.pointerId)pointer=null;});
document.addEventListener('keydown',event=>{
 if($('dialog').open||event.altKey||event.ctrlKey||event.metaKey||/INPUT|SELECT|TEXTAREA/.test(event.target.tagName))return;
 const key=event.key.toLowerCase(),dir=['arrowup','arrowright','arrowdown','arrowleft'].indexOf(key),wasd={w:0,d:1,s:2,a:3};
 if(dir>=0||wasd[key]!==undefined){event.preventDefault();move(dir>=0?dir:wasd[key]);}
 else if(['1','2','3'].includes(key)){event.preventDefault();select(Number(key)-1);}
 else if(key==='z'){event.preventDefault();undo();}else if(key==='h'){event.preventDefault();hint();}
});
// Activate taps on release. Some mobile browsers suppress the compatibility
// click immediately after a board swipe. Ignore that later click if it arrives,
// while leaving mouse/keyboard activation and scrolling the level menu intact.
let controlTouch=null,lastTouchButton=null;
  document.addEventListener('pointerdown',()=>{lastTouchButton=null;},true);
document.addEventListener('touchstart',event=>{
 const button=event.target.closest('button');
 controlTouch=button&&!button.closest('#board')&&!button.disabled&&event.touches.length===1?{button,x:event.touches[0].clientX,y:event.touches[0].clientY}:null;
},{passive:true});
document.addEventListener('touchmove',event=>{
 if(controlTouch&&(!event.touches[0]||Math.abs(event.touches[0].clientX-controlTouch.x)>10||Math.abs(event.touches[0].clientY-controlTouch.y)>10))controlTouch=null;
},{passive:true});
document.addEventListener('touchcancel',()=>{controlTouch=null;},{passive:true});
document.addEventListener('touchend',event=>{
 const tap=controlTouch;controlTouch=null;
 if(!tap||tap.button.disabled||!tap.button.isConnected)return;
 event.preventDefault();lastTouchButton=tap.button;tap.button.click();
},{passive:false});
document.addEventListener('click',event=>{
 if(lastTouchButton&&event.isTrusted&&event.detail>0&&event.target.closest('button')===lastTouchButton){lastTouchButton=null;event.preventDefault();event.stopImmediatePropagation();}
},true);
window.addEventListener('boopland:languagechange',()=>{
 if(notice==='hintStep'&&hintMove)noticeArgs.direction=t(directions[hintMove.dir]);render();if($('dialog').open)fillDialog();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pointer=null;});
const resize=()=>{const r=$('board').parentElement.getBoundingClientRect(),styles=getComputedStyle($('board').parentElement),w=r.width-parseFloat(styles.paddingLeft)-parseFloat(styles.paddingRight),h=r.height-parseFloat(styles.paddingTop)-parseFloat(styles.paddingBottom),size=Math.max(100,Math.floor(Math.min(w,h,610)));$('board').style.width=size+'px';$('board').style.height=size+'px';};
new ResizeObserver(resize).observe($('board').parentElement);
restore();buildBoard();say(state.id==='c:0'&&state.moves===0?'readyFirst':'ready');render();resize();if(!window.BooplandFeed && !seen)openDialog('help');
})();
