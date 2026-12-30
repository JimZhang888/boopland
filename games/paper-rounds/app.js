/* A local paper table. The hidden queue stays inside the engine state. */
(()=>{'use strict';
const E=PaperRounds,I=BooplandI18n,$=id=>document.getElementById(id),t=(key,values)=>I.t('paperRounds.'+key,values);
const KEY='boopland-paper-rounds-v1' + PaperTrial.suffix,names=['robin','turtle','fox'];
if(!window.BooplandProgress)return;
const storage=window.BooplandFeed?.storage ?? window.BooplandProgress({merge(next,other){
 if(other.version!==1)return;
 for(const [key,max] of [['cleared',9],['best',99999]])if(Number.isInteger(other[key])&&other[key]<=max)next[key]=Math.max(next[key],other[key]);
}});
let state,progress={cleared:0,best:0},paused=true,timer=null,modalKind='',storageOk=true,recovered=false,hadSave=false;
let raw;
try{raw=storage.getItem(KEY);}catch{storageOk=false;}
if(raw){
 try{
  const saved=JSON.parse(raw);
  if(saved.version!==1||!Number.isInteger(saved.cleared)||saved.cleared<0||saved.cleared>9||
     !Number.isInteger(saved.best)||saved.best<0||saved.best>99999)throw Error('Invalid progress');
  progress={cleared:saved.cleared,best:saved.best};
  state=E.restore(saved.current);
  if(!state)throw Error('Invalid match');
  hadSave=true;
 }catch{recovered=true;}
}
const clearedHere = new Set();
if(!state)state=E.create(1 + (window.BooplandFeed?.pick(9) ?? 0),"campaign",Math.random,PaperTrial.active);
function save(){try{storage.setItem(KEY,JSON.stringify({version:1,...progress,current:state}));storageOk=true;}catch{storageOk=false;}}
function continueMatch(){
 if(!window.BooplandFeed&&storageOk){
  try{
   const current=JSON.parse(storage.getItem(KEY));
   const match=current?.version===1&&E.restore(current.current);
   if(match){
    state=match;
    if(Number.isInteger(current.cleared)&&current.cleared>=0&&current.cleared<=9)progress.cleared=current.cleared;
    if(Number.isInteger(current.best)&&current.best>=0&&current.best<=99999)progress.best=current.best;
   }else if(hadSave){state=E.create(1,'campaign',Math.random,PaperTrial.active);progress={cleared:0,best:0};}
  }catch{storageOk=false;}
 }
 save();if(state.status==='playing')hideModal();else openModal('result');
}
function opponent(){return t(names[E.config(state.level,state.mode).style]);}
function who(actor){return actor===0?t('you'):opponent();}
function eventText(e){const v=e.values;return t(e.key,{...v,who:who(v.actor),target:who(v.target),kind:t(v.round?'confetti':'blank')});}
const wrapSvg=(content,creases)=>'<svg viewBox="0 0 140 155" aria-hidden="true"><ellipse cx="69" cy="142" rx="46" ry="6" fill="#86795927"/><g stroke="#65725f" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+content+'<path d="'+creases+'" fill="none" stroke="#88755c" stroke-width=".85" opacity=".64"/></g></svg>';
const art={
  bunny:wrapSvg('<path fill="#e3e8dd" d="M40 74Q21 23 35 17Q48 9 58 63L73 62Q78 13 92 17Q111 19 94 74L104 115 88 138 44 137 28 111Z"/><path fill="#fffaf0" d="M37 77L68 93 98 76 89 120 49 120Z"/><path fill="none" d="M35 30l17 38m34-36-8 34M31 110l22-17 15 27 18-29 18 23M45 138l21-17 21 17"/><circle fill="#65725f" cx="52" cy="85" r="2"/><circle fill="#65725f" cx="83" cy="85" r="2"/><path fill="#d7a9a0" d="M63 94h10l-5 5Z"/><path fill="none" d="M57 103q11 7 22 0"/><path stroke="#9ca78e" d="M22 144q46 5 88-1"/>','M37 46l10 15m-8-8 5 10m8 40 5 5m30-9-5 6m-31 25 7-2m18 3 8 1'),
  robin:wrapSvg(`<g stroke="#7b5842" stroke-width="1.35">
    <path d="M45 113l2 20-13 5h21m15-23 4 18-12 5h22" fill="none" stroke-width="2.6"/>
    <path fill="#7da7a9" d="M82 93L133 71 120 104 77 110Z"/>
    <path fill="#bad0bd" d="M85 93L133 71 111 93Z"/>
    <path fill="#f7dab2" d="M23 65L37 42 67 38 86 58 110 104 70 125 39 117 19 91Z"/>
    <path fill="#d47a51" d="M23 65L52 64 62 81 50 109 24 98 19 91Z"/>
    <path fill="#eea173" d="M23 65L41 68 21 89Z"/>
    <path fill="#9ab6aa" d="M20 62L36 36 61 30 84 52 92 76 54 57 42 64Z"/>
    <path fill="#d5dfbe" d="M20 62L37 37 61 30 46 50Z"/>
    <path fill="#ffcc76" d="M24 60L7 70 25 73Z"/>
    <path fill="#a5c5ba" d="M56 81L85 64 116 96 67 105Z"/>
    <path fill="#76a5a6" d="M56 81L116 96 67 105Z"/>
    <path fill="none" stroke="#ffefc3" d="M60 82l49 13M40 39l-13 16M54 61l26 13M72 106l34-6"/>
    <path fill="none" d="M34 50l12 1 10-13M63 115l7 9M43 104l-4 12"/>
    <circle cx="37" cy="57" r="3.2" fill="#583a24"/><circle cx="36" cy="56" r="1" fill="white" stroke="none"/>
  </g>`,'M34 78l5-3m-3 6 6-4m27 10 9 5m-2-6 8 7m-28 20 5 4m23-41 7 4m5 27 6-4'),
  turtle:wrapSvg('<path fill="#cbd9c2" d="M28 110Q20 58 70 47Q117 46 112 113L86 129 41 125Z"/><path fill="#e4e8d6" d="M96 82l10-24 21 4 7 22-11 22-19-4Z"/><path fill="#dce5d8" d="M40 117l-7 25 20 1 10-21m22-2 2 21 18-1-9-22"/><path fill="none" d="M29 100l31-37 28 2 22 42M59 64l6 37-26 23m25-24 22-35m-21 36 35 19"/><circle fill="#65725f" cx="122" cy="76" r="2"/><path fill="none" d="M120 90l8-1M24 146q48 3 88-1"/>','M49 80l5-7m-7 11 5-7m18 13 11-17m-8 23 9-8m16 17 6-3'),
  fox:wrapSvg('<path fill="#e3c7a8" d="M28 24L61 44 78 42 112 22 105 83 88 102 96 135 45 137 37 105 29 81Z"/><path fill="#fff8e9" d="M30 69l38 15 37-16-17 33-19 10-28-17Z"/><path fill="#dce5d8" d="M49 110l20 11 20-13 6 27-49 1Z"/><path fill="none" d="M34 33l10 26m57-27-7 26M48 72l10 4m21 0 11-5m-36 52 13 9 16-10M27 144q42 3 80-1"/><path fill="#65725f" d="M62 88h12l-6 7Z"/>','M38 48l4 10m-1-13 5 10m48-5 5-8m-52 54 9 6m30-4 9-10m-18 36 8 3')
};
const puppetImages={robin:'robin-fold',bunny:'rabbit-fold',turtle:'turtle-fold',fox:'fox-fold'};
function renderPuppet(host,kind){
  if(host.dataset.puppet===kind)return;
  host.dataset.puppet=kind;
  const file=puppetImages[kind];
  if(!file){host.innerHTML=art[kind];return;}
  const img=document.createElement('img');
  img.alt='';
  img.addEventListener('error',()=>{
    if(host.dataset.puppet===kind)host.innerHTML=art[kind];
  },{once:true});
  img.src='art/'+file+'.webp';
  host.replaceChildren(img);
}
renderPuppet($('player-art'),'bunny');
function render(){
  document.title=t('title');const v=E.view(state,0),c=E.config(state.level,state.mode),active=!paused&&state.status==='playing',enabled=active&&state.actor===0;
  $('mode-label').textContent=t(state.mode);$('level-label').textContent=t('level',{n:state.level});$('turn-label').textContent=state.status==='playing'?(paused?t('paused'):state.actor===0?t('yourTurn'):t('theirTurn',{name:opponent()})):t(state.status==='won'?'win':'loss');
  $('opponent-name').textContent=opponent();renderPuppet($('opponent-art'),names[c.style]);
  for(const [idx,id] of [[0,'player'],[1,'opponent']]){const el=$(id+'-hp');el.textContent='✿'.repeat(state.hp[idx])+'○'.repeat(c.hp-state.hp[idx]);el.setAttribute('aria-label',t('status',{n:state.hp[idx],max:c.hp}));$(id+'-card').classList.toggle('active',active&&state.actor===idx);}
  $('batch-label').textContent=t('batch',{n:state.batch});$('initial-label').textContent=t('initial',{live:state.initial[0],blank:state.initial[1]});$('live-count').textContent=v.live;$('blank-count').textContent=v.blank;
  $('probability').textContent=Number.isFinite(v.probability)?Math.round(v.probability*100)+'%':'—';
  $('known').replaceChildren(node('span',v.known===null?t('unknown'):t('known',{kind:t(v.known?'confetti':'blank')})));if(v.afterNext!==null)$('known').append(node('span',t('afterNext',{kind:t(v.afterNext?'confetti':'blank')})));$('enemy-known').textContent=t(v.opponentKnows?'enemyKnown':'enemyUnknown');
  // Only reveal the packets visible to this player.
  $('backs').replaceChildren(...Array.from({length:v.live+v.blank},()=>document.createElement('i')));
  [v.known,v.afterNext].forEach((kind,i)=>{
    const packet=$('backs').children[i];
    if(packet && kind!=null) packet.className=kind?'confetti':'empty';
  });
  $('event').textContent=eventText(state.event);$('next').textContent=state.status!=='playing'?t(state.status==='won'?'win':'loss'):state.event.key==='fired'?t(state.event.values.kept?'keep':'switch'):t('choose');
  for(const k of E.TOOLS){$(k+'-count').textContent='×'+v.items[k];$(k).disabled=!enabled||v.used||!v.items[k]||k==='peek'&&v.known!==null||k==='rotate'&&v.live+v.blank<2;}
  $('peek').querySelector('b').textContent=t(v.mayFlip?'flip':'peek');
  $('peek').querySelector('small').textContent=t(v.mayFlip?'flipHint':'peekShort');
  if(v.mayFlip){
    $('peek-count').textContent='⇄';
    $('peek').disabled=!enabled;
    $('peek').classList.add('flip-ready');
  }else $('peek').classList.remove('flip-ready');
  // Derive both choices exclusively from the current player's information.
  const percent = p => Math.round(100 * p) + '%';
  const keep = $('self').querySelector('small'), hit = $('other').querySelector('small');
  keep.textContent = enabled ? percent(1-v.probability)+' · '+t('keepChance') : t('selfHint');
  hit.textContent = enabled ? percent(v.probability)+' · '+t('confetti') : t('otherHint');
  $('self').disabled=$('other').disabled=!enabled;$('tool-note').textContent=state.combo ? '◇ '+(2-state.spent)+'/2' : t(v.used?'toolUsed':'toolReady');
  if(v.mayFlip)$('tool-note').textContent='F · '+t('flipHint')+' ×1';
}
function stopTimer(){clearTimeout(timer);timer=null;}
function schedule(){stopTimer();if(paused||state.status!=='playing'||state.actor!==1)return;timer=setTimeout(()=>{if(!paused&&!document.hidden&&state.actor===1){const decision=E.choose(E.view(state,1));if(E.act(state,1,decision)){afterAction(decision);}}},1050);}
function award(){
  if(state.status!=='won')return;
  if(state.mode!=='campaign')progress.best=Math.max(progress.best,state.level);
  else if(window.BooplandFeed)progress.cleared=clearedHere.add(state.level).size;
  else progress.cleared=Math.max(progress.cleared,state.level);
}
function afterAction(action){award();save();render();if(action.type==='fire'){$('player-card').closest('.table').classList.remove('burst');void $('player-card').offsetWidth;$('player-card').closest('.table').classList.add('burst');}if(state.status!=='playing'){openModal('result');}else schedule();}
function player(action){if(paused||state.actor!==0)return;
if(E.act(state,0,action))afterAction(action);}
function node(tag,text,className){const el=document.createElement(tag);if(text)el.textContent=text;if(className)el.className=className;return el;}
function paragraph(key,values,className){$('modal-body').append(node('p',key==='saveOk' && window.BooplandFeed ? window.BooplandFeed.saveNote : t(key,values),className));}
function action(label,fn,primary=false,id){const b=node('button',t(label),primary?'primary':'');if(id)b.id=id;b.addEventListener('click',fn);$('modal-actions').append(b);return b;}
function start(level,mode){state=E.create(level,mode,Math.random,PaperTrial.active);save();hideModal();}
function hideModal(){if($('modal').open)$('modal').close();modalKind='';paused=false;render();schedule();
}
$('modal').addEventListener('close',()=>{
  if(!$('modal').open&&(document.activeElement===document.body||$('modal').contains(document.activeElement)))$('journey').focus({preventScroll:true});
});
function openModal(kind){stopTimer();paused=true;modalKind=kind;render();drawModal();if(!$('modal').open)$('modal').showModal();$('modal-body').scrollTop=0;}
function drawModal(){
  const kind=modalKind;$('modal-body').replaceChildren();$('modal-actions').replaceChildren();$('close').hidden=kind==='welcome'||kind==='result';
  const titles={welcome:'welcome',help:'rulesTitle',pause:'paused',restart:'restartTitle',menu:'menu',history:'historyTitle',result:state.status==='won'?(state.mode==='campaign'&&state.level===9?'complete':'win'):'loss'};
  $('modal-title').textContent=t(titles[kind]);
  if(kind==='welcome'){$('modal-body').append(node('div','', 'intro-art'));paragraph('intro');paragraph('guide1');paragraph('guide2');if(state.combo)$('modal-body').append(node('p',PaperTrial.t('combo')));paragraph(!storageOk?'saveFail':recovered?'recovered':'saveOk',{},!storageOk||recovered?'notice':'');action(hadSave?'resume':'start',continueMatch,true,'begin');action('menu',()=>openModal('menu'));}
  if(kind==='help'){PaperTrial.mount($('modal-body'),'combo');for(let i=1;i<=7;i++)if(i!==5||!state.combo)paragraph('guide'+i);paragraph('flipGuide');for(let i=0;i<3;i++){$('modal-body').append(node('h2',t(names[i])));paragraph(names[i]+'Desc');}action('resume',hideModal,true,'resume');}
  if(kind==='pause'){paragraph('pauseText');paragraph(!storageOk?'saveFail':'saveOk');action('resume',hideModal,true,'resume');action('menu',()=>openModal('menu'));}
  if(kind==='restart'){paragraph('restartText');action('restart',()=>start(state.level,state.mode),true,'confirm-restart');action('cancel',hideModal);}
  if(kind==='menu'){
    paragraph('progress',{n:progress.cleared});if(state.combo)$('modal-body').append(node('p',PaperTrial.t('combo')));else paragraph('stageHint');const grid=node('div','', 'stage-grid');
    for(let n=1;n<=9;n++){
      const b=node('button',t('level',{n}),n===state.level&&state.mode==='campaign'?'current':'');
      const cleared=window.BooplandFeed ? clearedHere.has(n) : n<=progress.cleared;
      b.disabled=!window.BooplandFeed && n>progress.cleared+1;
      b.dataset.stage=n;
      b.append(node('small',t(cleared?'cleared':b.disabled?'locked':'available')));
      b.onclick=()=>start(n,'campaign');
      grid.append(b);
    }
    $('modal-body').append(grid);
    paragraph('best',{n:progress.best});action('endless',()=>start(1,'endless'),true,'endless');action('resume',()=>state.status==='playing'?hideModal():openModal('result'));
  }
  if(kind==='history'){for(const e of state.log)$('modal-body').append(node('div',eventText(e),'log-row'));action('resume',hideModal,true);}
  if(kind==='result'){
    const done=state.mode==='campaign'&&state.level===9&&state.status==='won';paragraph(done?'completeText':state.status==='won'?'winText':'lossText');paragraph('resultStats',{turn:state.turn-1,batch:state.batch});paragraph(names[E.config(state.level,state.mode).style]+'Desc',{},'opponent-note');
    if(state.mode==='endless'){paragraph('streak',{n:state.level-(state.status==='lost'?1:0)});paragraph('best',{n:progress.best});}else paragraph('progress',{n:progress.cleared});
    if(state.status==='won'&&!done&&state.level<99999)action('nextLevel',()=>start(state.level+1,state.mode),true,'next-match');
    else if(done)action('endless',()=>start(1,'endless'),true,'endless');
    else action('retry',()=>start(state.mode==='endless'?1:state.level,state.mode),true,'retry');
    action('menu',()=>openModal('menu'));if(!storageOk)paragraph('saveFail',{},'notice');
  }
}
for(const type of E.TOOLS)$(type).onclick=()=>player({type:type==='peek'&&E.view(state,0).mayFlip?'flip':type});
$('self').onclick=()=>player({type:'fire',target:0});$('other').onclick=()=>player({type:'fire',target:1});
$('help').onclick=()=>openModal('help');$('pause').onclick=()=>openModal(state.status==='playing'?'pause':'result');$('journey').onclick=()=>openModal('menu');$('restart').onclick=()=>openModal('restart');$('history').onclick=()=>openModal('history');$('close').onclick=()=>state.status==='playing'?hideModal():openModal('result');
$('modal').addEventListener('cancel',e=>{e.preventDefault();if(modalKind!=='welcome'&&modalKind!=='result')state.status==='playing'?hideModal():openModal('result');});
document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(k==='p'){e.preventDefault();if(modalKind==='pause')hideModal();else if(!modalKind)openModal('pause');return;}if(modalKind||['BUTTON','A'].includes(e.target.tagName)&&[' ','enter'].includes(k))return;const actions={'1':{type:'fire',target:0},'2':{type:'fire',target:1},f:{type:'flip'},q:{type:'peek'},w:{type:'rotate'},e:{type:'skip'}};if(actions[k]){e.preventDefault();player(actions[k]);}});
function backgroundPause(){if(!paused&&state.status==='playing')openModal('pause');}
document.addEventListener('visibilitychange',()=>{if(document.hidden)backgroundPause();});window.addEventListener('blur',backgroundPause);
window.addEventListener('boopland:languagechange',()=>{render();if(modalKind)drawModal();});
window.PaperRoundsApp=Object.freeze({snapshot:()=>({view:E.view(state,0),progress:{...progress},status:state.status,level:state.level,mode:state.mode,batch:state.batch,paused,modal:modalKind})});
award();render();openModal('welcome');
})();
