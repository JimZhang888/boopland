(() => {
'use strict';
  const localProgress = window.BooplandProgress({
    settings:{speed:[1,2,4]},
    merge(next, other, before) {
      const prior=validate(other);
      const medals=[...new Set([...prior.medals,...next.medals])];
      const runs=Math.max(prior.runs,next.runs);
      if (!resetting) {
        // A reward changes the available deck. Keep its whole route, without
        // transplanting spells from a different branch.
        if (prior.runs>next.runs || (prior.runs===next.runs &&
            (prior.cleared>next.cleared || (prior.cleared===next.cleared && prior.picks.filter(Boolean).length>next.picks.filter(Boolean).length)))) {
          Object.assign(next,prior,{speed:next.speed});
        } else if (prior.runs===next.runs && JSON.stringify(prior.picks)===JSON.stringify(next.picks)) {
          for (const [id,draft] of Object.entries(prior.drafts)) {
            if (+id!==next.level && JSON.stringify(next.drafts[id])===JSON.stringify(before.drafts?.[id])) next.drafts[id]=draft;
          }
        }
      }
      Object.assign(next,{runs,medals});
    }
  });
/* One optional, medal-eligible illustration per route. Hex pairs encode
   left/right indices. The live combat engine never consults these examples. */
const Patterns = { codes:["block","hit","first","gain","last","even","odd","any","pin","mend","maul","focus","kick","twins","fan"], banned:[null,null,"maul","hit","block","pin","focus","maul","pin","pin","maul","hit","gain","even","maul"], solutions:[["0819"],["081a"],["08196b","081b2d"],["08296a","082d3a"],["1a2b68","1a2b48"],["094c6a7b","0e293a6b","0c2a3b7d","0d3c4e59"],["084c5a79","08193e6a","08195a7d","081e2d3a"],["0b5c6879","0e384b69","083c5d7b","3e4b085d"],["095a6c7b","092a3e6c","0c2a3d79","0a3e4c5d"],["3a6b094c","095a6c7b","093b5e6a","092a3e6c","092a3c7d","0c2a3d79","092d3c5e","0c293e5d"],["1c6b0879","0b5c6879","093b5e68","0b195e68","2d083b79","2d083b79","192d083b","192d083b"],["082b6a79","082a697b","09385e6a","0b385e69","08293d7b","082d3a7b","08293b5d","093c5d4e"],["08196a7b","081b6c79","08192e6a","081b296a","081b2a7d","081b2c7d","081b2a5d","081b2c5d"],["08194c7b","09386c7b","093e6a4c","091e386c","08194c7b","09283c7d","08193b4c","091e2d3c"],["6b084c79","08192c7b","093b5e68","0b195e68","2d083b79","08192c7b","192d083b","08192c3b"]] };

const $=id=>document.getElementById(id), L=window.BooplandI18n;
const t=(k,v)=>L.t('stitch.'+k,v), ico=Ink.icon, total=Dojo.trials.length;
const key='boopland:stitch-hero:1', thresholds=Object.keys(Dojo.rewards).map(Number);
const unlocked=i=>thresholds.filter(x=>x<=i);
const fresh=()=>({v:1,level:0,cleared:0,picks:[],medals:[],drafts:{},speed:1,runs:0,won:false});
const num=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
let canSave=true, savedSnapshot='', resetting=false;
function load(){
  try{
    const raw=(window.BooplandFeed?.storage??localProgress).getItem(key);
    if(!raw)return fresh();
    return validate(JSON.parse(raw));
  }catch{canSave=false;return fresh()}
}
function validate(a){
  try{
    if(a?.v!==1)return fresh();
    // Run totals and seals belong to the player, not a single deck.
    const b=fresh();
    if(num(a.runs,0,1e6))b.runs=a.runs;
    if([1,2,4].includes(a.speed))b.speed=a.speed;
    if(Array.isArray(a.medals))b.medals=[...new Set(a.medals.filter(i=>num(i,2,total-1)))];
    if(!num(a.cleared,0,total))return b;
    b.cleared=a.cleared;
    const gates=unlocked(b.cleared);
    // Missing rewards must be chosen by the player. A win can legitimately
    // leave a reward pending until the player advances to the next fight.
    const raw=Array.isArray(a.picks)?a.picks:[];
    b.picks=gates.map((n,j)=>Dojo.rewards[n].includes(raw[j])?raw[j]:null);
    while(b.picks.length && !b.picks.at(-1))b.picks.pop();
    b.level=num(a.level,0,Math.min(b.cleared,total-1))?a.level:0;
    const missing=gates.find((n,j)=>!b.picks[j]);
    if(missing!=null)b.level=Math.min(b.level,missing-1);
    for(let i=0;i<total;i++){
      // Hold later drafts until the player replaces a missing reward.
      // Those fights cannot start before jump() resolves every choice.
      const available=unlocked(i).flatMap((n,j)=>b.picks[j]?[b.picks[j]]:Dojo.rewards[n]);
      const d=a.drafts?.[i], deck=Dojo.deck(i,available);
      if(Array.isArray(d)&&d.length===deck.size&&d.every(c=>Array.isArray(c)&&c.length===2&&
        (deck.when.includes(c[0])||c[0]==='')&&(deck.what.includes(c[1])||c[1]===''))&&
        [0,1].every(side=>{let halves=d.map(c=>c[side]).filter(Boolean);return new Set(halves).size===halves.length}))b.drafts[i]=d;
    }
    if(a.won && a.level===b.level && b.cleared>b.level && b.drafts[b.level])
      b.won=Dojo.battle(Dojo.foe(b.level),b.picks.slice(0,unlocked(b.level).length),b.drafts[b.level],false).win;
    return b;
  }catch{return fresh()}
}
let state=load(), i, foe, deck, picks, cards, undo=[], view='edit', dialog=null, tape=[], frame=0, timer, focusBack;
let hintDepth=0, selected=0;
function save(setting){
  state.level=i;
  state.drafts[i]=cards;
  state.won=view==='win';
  const json=JSON.stringify(state);
  if(json===savedSnapshot)return;
  try{(window.BooplandFeed?.storage??localProgress).setItem(key,json,setting);savedSnapshot=json;canSave=true}
  catch{canSave=false}
}
const firstDraft=()=>[['block',''],['hit','mend']];
const missing=()=>cards.some(c=>!c[0]||!c[1]);
function enter(level,restore=false){
  clearTimeout(timer);
  const carry=cards;
  i=level;
  foe=Dojo.foe(i);
  picks=state.picks.slice(0,unlocked(i).length);
  deck=Dojo.deck(i,picks);
  cards=state.drafts[i]||(!i?firstDraft():Array.from({length:deck.size},(_,n)=>{
    if(carry?.[n]&&deck.when.includes(carry[n][0])&&deck.what.includes(carry[n][1]))return [...carry[n]];
    return ['', ''];
  }));
  undo=[];hintDepth=0;frame=0;tape=[];view='edit';
  if(restore&&state.won){
    tape=Dojo.battle(foe,picks,cards).events;
    frame=tape.length-1;view='win';
  }
  $('puppet').innerHTML=Ink.figure(foe.kind);
  render();save();
}
const btn=(doit,name,icon,cls='sub',attrs='')=>'<button class="'+cls+'" data-do="'+doit+'" '+attrs+'>'+(icon?ico(icon):'')+(name?t(name):'')+'</button>';
const tag=(code)=>'<span class="datum">'+ico(code)+t(code)+'</span>';
const caption=k=>'<p>'+k+'</p>';

const beatName=j=>t('beat',{n:j+1});
const banName=beat=>({h:'maul',k:'kick',n:'pin'})[beat.ban];
function forecast(b,j,preview=false){
  const forbid=banName(b);
  const title=beatName(j)+' · '+t('cost')+' '+b.cost+' · '+t('cap')+' '+b.cap+(forbid?' · '+t('repel')+' '+t(forbid):'');
  const start=preview?'<div class="beat" role="img"':'<button class="beat" data-do="beat" data-id="'+j+'"';
  return start+' aria-label="'+title+'" title="'+title+'"><span class="index">'+(j+1)+'</span>'+ 
    '<span class="datum">'+ico('mend')+b.cost+'</span><span class="datum target">'+ico('goal')+b.cap+'</span>'+
    (forbid?'<span class="ban">'+ico(forbid)+'</span>':'')+(preview?'</div>':'</button>');
}
function half(c,side,id){
  const code=c[side], name=code?t(code):t(side?'what':'when');
  const short=code&&side?t('s_'+code,{n:picks.includes('forge')?2:1}):'';
  return '<button class="half '+(code?'':'empty')+'" data-do="change" data-id="'+(2*id+side)+'" aria-label="'+
    (id+1)+' · '+name+(short?' · '+short:'')+'">'+ico(code||'plus')+'<span><strong>'+name+'</strong>'+
    (short?'<small>'+short+'</small>':'')+'</span></button>';
}
function heading(){
  $('map').innerHTML=ico('book')+'<span>'+(i+1)+' / '+total+'</span>';
  $('map').title=t('map');$('map').setAttribute('aria-label',t('map')+' '+(i+1)+' / '+total);
  $('speed').textContent=state.speed+'×';
  $('speed').title=t('speed');
  document.documentElement.style.setProperty('--pace',1/state.speed);
  $('undo').innerHTML=ico('undo');$('undo').title=t('undo');
  $('heading').textContent=t('moves');
  $('mission').hidden=i<2;
  $('mission').innerHTML=i<2?'':ico(state.medals.includes(i)?'medal':'star')+t('bonus');
  $('foe').textContent=t(foe.kind);
  $('legend').innerHTML=ico('mend')+t('cost')+ico('goal')+t('cap');
}
function render(){
  heading();
  document.querySelector('main').dataset.size=deck.size;
  $('cards').innerHTML=cards.map((c,id)=>'<div class="pair">'+half(c,0,id)+half(c,1,id)+'</div>').join('');
  $('beats').innerHTML=foe.beats.map((b,j)=>forecast(b,j)).join('');
  controls();show();
}
function controls(){
  const busy=view==='play'||view==='pause';
  $('undo').disabled=!undo.length||busy;
  $('cards').classList.toggle('busy',busy);
  $('cards').inert=busy;
  const hint=btn('hint','hint','hint','sub');
  const fight=btn('fight','fight','play','cta');
  const edit=btn('edit','edit','undo','sub');
  const replay=btn('fight','replay','restart','sub');
  let out;
  if(busy){
    out=edit+btn('step','step','step','sub')+
       (view==='pause'?btn('resume','resume','play','cta pass'):btn('pause','pause','pause','cta'));
  }else if(view==='win'){
    out=replay+btn('next',i===total-1?'finish':needsGift(i+1)?'reward':'next','next','cta pass');
  }else if(view==='lose')out=hint+replay+btn('edit','edit','undo','cta');
  else out=hint+fight;
  $('actions').innerHTML=out;
}
function guidance(){
  if(i===0&&cards[0][0]!=='block')return t('try');
  if(i===0)return t(!cards[0][1]?'intro':cards[0][1]==='pin'&&cards[1][1]==='mend'?'intro2':'try');
  if(i===1)return t(cards.some(([a,b])=>a==='hit'&&b==='maul')?'try':'iron');
  if(i===2)return t('lesson');
  if(i===3)return t('lesson2');
  if(i===4)return t('lesson3');
  if(i===5)return t('lesson4');
  if(missing())return t('fill');
  const banned=foe.beats.map((b,j)=>banName(b)?'#'+(j+1)+' '+t(banName(b)):'').filter(Boolean);
  return banned.length?t('immune')+' · '+banned.join('  ·  '):t('try');
}
function explain(e){
  const n=e.turn+1, v=e.value, type=e.type;
  if(type==='win')return t('win')+(earned()?'  ·  '+t('medal'):'');
  if(type==='pierced')return t('pierced',{n,v});
  if(type==='survive')return t('survive',{v});
  if(type==='block')return beatName(e.turn)+'  ·  '+t('blocked',{v});
  const [a,b]=cards[e.id];
  const effect=['spent','repel','empty','capped','wait'].includes(type)?t(type):
    type==='focus'?'+2':(type==='mend'||type==='twins'?'+':'−')+v;
  return t(a)+'  →  '+t(b)+'  ·  '+effect;
}
function show(){
  const e=tape[frame]||{type:'ready',hp:foe.hp,shield:foe.start+Number(picks.includes('shell')),turn:-1};
  const busy=view==='play'||view==='pause';
  $('shield').innerHTML=ico('mend')+e.shield+(e.charge?'<b>'+ico('focus')+'+'+e.charge+'</b>':'');
  $('shield').setAttribute('aria-label',t('mend')+' '+e.shield+(e.charge?' '+t('focus')+' +2':''));
  $('hp').innerHTML=ico('heart')+e.hp+'<small>/ '+foe.hp+'</small>';
  $('hp').setAttribute('aria-label',t('hp')+' '+e.hp);
  [...$('beats').children].forEach((node,id)=>{
    node.classList.toggle('current',id===e.turn&&view!=='win');
    node.classList.toggle('done',id<e.turn||view==='win'&&id===e.turn);
  });
  [...$('cards').children].forEach((el,id)=>{
    const active=busy&&e.id===id;
    el.classList.toggle('live',active);
    const code=cards[id][1];
    const exhausted=busy&&!active&&((code==='maul'&&e.hammers===0)||(code==='twins'&&e.double===false));
    el.classList.toggle('spent',exhausted);
    if(code==='maul'||code==='twins'){
      const limit=code==='maul'&&picks.includes('forge')?2:1;
      const left=busy&&!active&&code==='maul'?e.hammers:limit;
      el.querySelector('small').textContent=exhausted?t('spent'):t('s_'+code,{n:left});
    }
  });
  $('status').textContent=view==='edit'?guidance():explain(e);
  $('status').classList.toggle('bad',view==='lose'||['spent','repel','empty','capped','wait'].includes(e.type));
  animate(e);
}
function animate(e){
  const stage=$('action'), a=$('cat'), b=$('puppet');
  stage.innerHTML='';a.className='';b.className='';
  if(e.type==='ready')return;
  void stage.offsetWidth;
  let f=e.type, obj=f, css='glow', number='',good=false;
  if(view==='win'){a.className='cheer';b.className='loss';obj='medal'}
  else if(view==='lose'){obj=f==='pierced'?'punch':'heart';a.className='loss'}
  else if(f==='block'){obj='mend';a.className='hurt';b.className='swing';number='−'+e.value}
  else if(['pin','maul','kick','fan'].includes(f)){
    a.className='cast';b.className='hurt';css=f==='pin'?'fly':'fall';number='−'+e.value;
  }else if(['mend','twins','focus'].includes(f)){
    a.className='cheer';number='+'+e.value;good=true;
  }else{obj='close';number='0'}
  stage.innerHTML=ico(obj,css)+(number?'<b class="'+(good?'good':'')+'">'+number+'</b>':'')+
    Array.from({length:7},(_,n)=>'<i style="--angle:'+(51*n+7)+'deg"></i>').join('');
}
function earned(){return !!Patterns.banned[i]&&!cards.flat().includes(Patterns.banned[i])}
function schedule(){
  clearTimeout(timer);
  if(view==='play'&&!dialog&&!document.hidden)
    timer=setTimeout(advance,(tape[frame]?.type==='block'?770:660)/state.speed);
}
function advance(){
  if((view!=='play'&&view!=='pause')||dialog||frame>=tape.length-1)return;
  const e=tape[++frame];
  if(frame===tape.length-1){
    view=e.type==='win'?'win':'lose';
    if(view==='win'){
      if(earned()&&!state.medals.includes(i))state.medals.push(i);
      if(i===total-1&&state.cleared<total)state.runs++;
      state.cleared=Math.max(state.cleared,i+1);
    }
    controls();save();
  }
  show();schedule();
}
function fight(){
  if(missing()){
    const k=cards.flat().findIndex(c=>!c);
    open('change',k);return;
  }
  view='play';frame=0;
  tape=Dojo.battle(foe,picks,cards).events;
  controls();advance();
}
function edit(){
  clearTimeout(timer);view='edit';frame=0;tape=[];render();save();
}
function stitch(code){
  const row=selected>>1, side=selected%2, old=cards[row][side];
  if(old===code)return;
  undo.push(cards.map(c=>[...c]));if(undo.length>32)undo.shift();
  const other=cards.findIndex(c=>c[side]===code);
  if(code&&other>=0)cards[other][side]=old;
  cards[row][side]=code;
  edit();
  $('cards').children[row].children[side].focus({preventScroll:true});
}
let destination;
function needsGift(n){return !!Dojo.rewards[n]&&!state.picks[thresholds.indexOf(n)]}
function jump(n){
  const pending=unlocked(n).find(needsGift);
  if(pending!=null){destination=n;open('gift',pending);return}
  enter(n);
}
function example(){
  const index=picks.reduce((acc,code,j)=>acc*2+Dojo.rewards[thresholds[j]].indexOf(code),0);
  return Patterns.solutions[i][index].match(/../g).map(s=>[...s].map(k=>Patterns.codes[parseInt(k,16)]));
}

function info(code){return t('d_'+code,{n:picks.includes('forge')?2:1})}
function open(kind,id=0){
  if(!dialog)focusBack=document.activeElement;
  if(view==='play'){view='pause';clearTimeout(timer);controls()}
  dialog=kind;selected=id;
  const sheet=$('sheet');
  sheet.className='';
  let title='', body='';
  if(kind==='change'){
    const row=id>>1,side=id%2;
    title=(row+1)+' · '+t(side?'what':'when');
    sheet.className='options';
    const opts=side?deck.what:deck.when;
    body='<div class="optGrid">'+opts.map(code=>{
      const from=cards.findIndex(c=>c[side]===code);
      const used=from>=0&&from!==row;
      const badge=used?t('swap',{n:from+1}):from===row?'✓':'';
      return '<button class="choice '+(from===row?'on':'')+'" data-do="pick" data-value="'+code+'">'+ico(code)+
        '<span><b>'+t(code)+'</b><small>'+info(code)+'</small></span><em>'+badge+'</em></button>';
    }).join('')+'</div>';
    if(i>=2&&cards[row][side])body+='<div class="row">'+btn('detach','detach','close','light')+'</div>';
  }else if(kind==='beat'){
    const b=foe.beats[id], ban=banName(b);
    title=beatName(id);
    body=caption(t('forecast',{s:b.cost,c:b.cap}))+(ban?'<div class="badge red">'+tag(ban)+' · '+t('repel')+'</div>':'')+
      caption(t('goal'));
    const log=tape.slice(0,frame+1).filter(e=>e.turn===id&&e.type!=='win'&&e.type!=='survive');
    if(log.length)body+='<div class="review">'+log.map(e=>'<div class="between">'+
      (e.id>=0?ico(cards[e.id][1]):ico('punch'))+'<b>'+explain(e)+'</b>'+
      '<span class="datum">'+ico('mend')+e.shield+' '+ico('heart')+e.hp+'</span></div>').join('')+'</div>';
  }else if(kind==='map'){
    body='<div class="stops">'+Dojo.trials.map(([kind],n)=>
      '<button data-do="go" data-id="'+n+'" class="stop '+(n===i?'now':'')+'" '+(n>state.cleared?'disabled':'')+
      ' aria-label="'+(n+1)+' · '+t(kind)+'">'+Ink.figure(kind)+(n+1)+(state.medals.includes(n)?ico('medal'):n<state.cleared?ico('check'):'')+'</button>').join('')+'</div>'+
      caption(t('record',{n:state.cleared,m:state.medals.length,r:state.runs}))+state.picks.filter(Boolean).map(c=>'<span class="badge">'+tag(c)+'</span>').join('')+
      '<div class="row">'+btn('reset','reset','restart','sub')+'</div>'+caption(canSave?t('saved'):t('unsaved'));
  }else if(kind==='mission'){
    title=t('bonus');
    body='<div class="result">'+ico('medal')+t('medal')+'</div>'+
      caption(t('challenge',{name:t(Patterns.banned[i])}))+caption(t('optional'))+
      (picks.length?'<b>'+t('reward')+'</b>'+picks.map(c=>'<p>'+tag(c)+' · '+info(c)+'</p>').join(''):'');
  }else if(kind==='gift'){
    title=t('reward');
    const next=Dojo.foe(id);
    body='<div class="between"><b>'+t('next')+' · '+t(next.kind)+'</b><span class="datum">'+ico('heart')+next.hp+'</span></div>'+
      '<div class="preview">'+next.beats.map((beat,j)=>forecast(beat,j,true)).join('')+'</div>'+
      caption(t('pickOne'))+Dojo.rewards[id].map(c=>'<button data-do="reward" data-value="'+c+'" class="choice">'+ico(c)+
       '<span><b>'+t(c)+'</b><small>'+info(c)+'</small></span></button>').join('');
  }else if(kind==='reset'){
    body=caption(t('confirm'))+'<div class="row">'+btn('close','cancel','','sub')+btn('new','reset','restart','cta')+'</div>';
  }else if(kind==='finish'){
    body='<div class="result">'+Ink.figure('cat')+ico('medal')+' 15 / 15</div>'+
       caption(t('record',{n:state.cleared,m:state.medals.length,r:state.runs}))+
       '<div class="row">'+btn('map','map','book')+btn('reset','reset','restart','cta')+'</div>';
  }else if(kind==='hint'){
    const solution=example();
    hintDepth=Math.min(hintDepth+1,solution.length);
    body=caption(t(['intro2','iron','lesson','lesson2','lesson3','lesson4'][i]||'order'))+
      solution.slice(0,hintDepth).map(([a,b],j)=>'<div class="hintrow"><b>'+(j+1)+'</b>'+tag(a)+ico('next')+tag(b)+'</div>').join('')+
      '<div class="row">'+(hintDepth<deck.size?btn('more','more','hint'):'')+btn('close','ok','check','cta pass')+'</div>';
  }else if(kind==='help'){
    body=['goal','how','order','limits','swapHelp','controls'].map((key,j)=>'<p><span class="datum">'+ico(['goal','block','hit','focus','book','step'][j])+' '+t(key)+'</span></p>').join('');
    for(const code of ['bare','deflect'])if(deck.when.includes(code))body+=caption(tag(code)+' · '+info(code));
  }
  sheet.innerHTML='<div class="dialogTop"><h2 id="dialogTitle">'+(title||t(kind))+'</h2>'+btn('close','','close','dismiss','aria-label="'+t('ok')+'"')+'</div>'+body;
  $('veil').hidden=false;
  document.querySelector('main').inert=true;
  document.querySelector('header').inert=true;
  sheet.scrollTop=0;
  sheet.querySelector('button').focus({preventScroll:true});
}
function close(){
  dialog=null;
  $('veil').hidden=true;$('sheet').replaceChildren();
  document.querySelector('main').inert=false;
  document.querySelector('header').inert=false;
  if(focusBack?.isConnected)focusBack.focus({preventScroll:true});
}
function act(cmd,id,value){
  const was=dialog, k=selected;
  if(was){
    if(cmd==='more'&&was==='hint')return open('hint');
    close();
    if(cmd==='pick'&&was==='change')stitch(value);
    if(cmd==='detach'&&was==='change')stitch('');
    if(cmd==='go'&&was==='map'&&num(id,0,Math.min(total-1,state.cleared)))jump(id);
    if(cmd==='reward'&&was==='gift'&&needsGift(k)&&Dojo.rewards[k].includes(value)){
      state.picks[thresholds.indexOf(k)]=value;
      state.drafts=validate(state).drafts;
      jump(destination??k);
    }
    if(cmd==='new'&&was==='reset'){
      state={...fresh(),runs:state.runs,speed:state.speed,medals:state.medals};
      resetting=true;
      try{enter(0)}finally{resetting=false}
    }
    if(cmd==='reset'||cmd==='map')open(cmd);
    return;
  }
  if(['help','map','beat','mission','hint','change'].includes(cmd))return open(cmd,id);
  if(cmd==='speed'){
    state.speed=state.speed===1?2:state.speed===2?4:1;
    heading();save('speed');schedule();
  }
  if(cmd==='edit')edit();
  if(cmd==='undo'&&undo.length){cards=undo.pop();edit()}
  if(cmd==='fight'&&view!=='play'&&view!=='pause')fight();
  if(cmd==='pause'||cmd==='step'){
    clearTimeout(timer);view='pause';controls();
    if(cmd==='step')advance();
  }
  if(cmd==='resume'&&view==='pause'){view='play';controls();schedule()}
  if(cmd==='next'&&view==='win'){
    if(i===total-1)open('finish');else jump(i+1);
  }
}
document.addEventListener('click',ev=>{
  const el=ev.target.closest('button[data-do]');
  if(dialog&&ev.target===$('veil')){close();return}
  if(!el||el.disabled||el.closest('[inert]')||el.closest('[hidden]'))return;
  act(el.dataset.do,Number(el.dataset.id||0),el.dataset.value);
});
window.addEventListener('keydown',ev=>{
  if(ev.altKey||ev.ctrlKey||ev.metaKey||ev.repeat)return;
  if(dialog){
    if(ev.key==='Escape'){ev.preventDefault();close()}
    if(ev.key==='Tab'){
      const buttons=$('sheet').querySelectorAll('button:not(:disabled)');
      const head=buttons[0], tail=buttons[buttons.length-1];
      if(ev.shiftKey&&ev.target===head){ev.preventDefault();tail.focus()}
      if(!ev.shiftKey&&ev.target===tail){ev.preventDefault();head.focus()}
    }
    return;
  }
  if(ev.key==='Escape'&&view!=='edit'){edit();return}
  if(ev.key==='ArrowRight'&&(view==='play'||view==='pause')){ev.preventDefault();act('step');return}
  if(ev.code==='Space'&&ev.target===document.body){
    ev.preventDefault();
    act(view==='play'?'pause':view==='pause'?'resume':view==='win'?'next':'fight');
  }
});
function pauseOnLeave(){if(view==='play')act('pause')}
window.addEventListener('blur',pauseOnLeave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOnLeave()});
window.addEventListener('pagehide',save);
window.addEventListener('boopland:languagechange',()=>{
  render();
  if(dialog){
    if(dialog==='hint')hintDepth--;
    open(dialog,selected);
  }
});
document.body.insertAdjacentHTML('afterbegin',Ink.defs());
$('backIcon').innerHTML=ico('back');
$('cat').innerHTML=Ink.figure('cat');
enter(state.level,true);
})();
