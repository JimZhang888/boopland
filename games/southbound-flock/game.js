(() => {
'use strict';
const F=Flight, {icon,goose}=Sketch, t=BooplandI18n.t;
const $=id=>document.getElementById(id), dialog=document.querySelector('dialog[aria-labelledby=heading]');
const key='boopland.southbound.1', today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const random=()=>Math.floor(Math.random()*4294967296);
const tabSave = window.BooplandProgress({
  merge(next, other, before) {
    // Keep today's journey resumable while an older flight finishes in another tab.
    if (next.s.daily && next.s.seed !== today() && other.s?.daily && other.s.seed === today() && F.valid(other.s))
      { next.s = other.s; next.relay = other.relay; }
    const a = next.stats, b = other.stats;
    if (!b || !Object.keys(a).every(k => Number.isSafeInteger(b[k]) && b[k] >= 0)) return;
    for (const k of ['wins','miles']) a[k] = b[k] + Math.max(0, a[k] - (before.stats?.[k] || 0));
    a.record = Math.max(a.record, b.record);
    if (b.daily > a.daily || (b.daily === a.daily && b.best > a.best)) {
      a.daily = b.daily;
      a.best = b.best;
    }
  }
});
let stats={miles:0,record:0,wins:0,daily:0,best:0};
let s, selected=-1, feeding=false, note='', modal='', pending='', lock=0, noSave=false;
let drag=null, ignoreClick=false;
let relay={},live=null,initial='';
const instructions=()=>({order:s.order.slice(),meal:s.meal,soar:s.soar});
try{
  const old=JSON.parse(tabSave.getItem(key));
  for(const k of Object.keys(stats)){
    const v=old?.stats?.[k];
    if(Number.isSafeInteger(v)&&v>=0)stats[k]=v;
  }
  if(F.valid(old?.s)){
    s=old.s;
    if(s.phase==='plan')for(let n=s.leg+1;n<3*s.roads.length;n++){
      const choice=old.relay?.[n];
      if(F.validRelay(choice))relay[n]={order:choice.order.slice(),meal:choice.meal,soar:choice.soar};
    }
  }
}catch{}
s??=F.fresh(random());
function save(){
  if(live&&JSON.stringify(instructions())!==initial){
    relay[s.leg]=instructions();
    initial=JSON.stringify(instructions());
  }
  const data={s:live||s,stats};
  if(Object.keys(relay).length)data.relay=relay;
  try {tabSave.setItem(key,JSON.stringify(data));noSave=false}
  catch{noSave=true}
}
function clear(){selected=-1;feeding=false;note=''}
function names(ids){return ids.map(i=>t('bird'+i)).join(' · ')}
const weather=w=>`${icon(w.sky)}${w.side===1?'←':w.side===2?'→':''}`;
$('colors').innerHTML=Sketch.defs;
for(const [id,k] of [['home','back'],['log','log'],['guide','guide'],['close','close']])$(id).innerHTML=icon(k);
const birds=F.max.map((_,i)=>{
  const b=document.createElement('button');
  b.dataset.id=i;
  b.innerHTML=goose(i)+'<span class="pill"></span>';
  b.addEventListener('click',e=>{
    if(ignoreClick&&e.detail)return;
    if(s.phase!=='plan')return;
    note='';
    if(feeding){if(F.feed(s,i))clear();else note='full'}
    else if(selected===-1)selected=i;
    else{F.swap(s,selected,i);clear()}
    render();
  });
  b.onpointerdown=e=>{
    if(e.button!==0||drag||s.phase!=='plan')return;
    // A fresh press ends the previous drag, including a press to feed a bird.
    ignoreClick=false;
    if(feeding)return;
    const box=b.getBoundingClientRect();
    drag={id:i,p:e.pointerId,x:e.clientX,y:e.clientY,box,active:false,over:-1};
    b.setPointerCapture(e.pointerId);
  };
  $('formation').append(b);
  return b;
});
window.addEventListener('pointermove',e=>{
  if(!drag||drag.p!==e.pointerId)return;
  const {x,y,box,id}=drag;
  const dx=e.clientX-x,dy=e.clientY-y;
  if(!drag.active && Math.hypot(dx,dy)<8)return;
  drag.active=true;
  const b=birds[id],field=$('formation').getBoundingClientRect();
  b.classList.add('dragging');
  b.style.left=Math.max(0,Math.min(field.width,box.x+box.width/2+dx-field.x))+'px';
  b.style.top=Math.max(0,Math.min(field.height,box.y+box.height/2+dy-field.y))+'px';
  let best=Infinity;
  drag.over=-1;
  birds.forEach((o,i)=>{
    if(i===id)return;
    const r=o.getBoundingClientRect();
    const d=Math.hypot((e.clientX-r.x)/r.width-.5,(e.clientY-r.y)/r.height-.5);
    if(d<.68&&d<best){drag.over=i;best=d}
  });
  birds.forEach((o,i)=>o.classList.toggle('hovered',i===drag.over));
});
function end(e){
  if(!drag||(e.pointerId!=null&&e.pointerId!==drag.p))return;
  const {id,active,over}=drag;
  drag=null;
  if(active){
    ignoreClick=true;
    birds[id].style.left=birds[id].style.top='';
    if(e.type==='pointerup'&&over>=0)F.swap(s,id,over);
    clear();render();
  }
}
for(const ev of ['pointerup','pointercancel','blur','resize'])window.addEventListener(ev,end);
function returnToFlight(){
  if(!live)return;
  s=live;live=null;initial='';clear();
}
function inspect(n){
  if(drag||dialog.open||s.phase!=='plan'||n===s.leg)return;
  returnToFlight();
  if(n!==s.leg){
    const projection=F.project(s,relay,n);
    if(!projection){note='blockedRelay';render();return}
    live=s;s=projection.trial;
    initial=JSON.stringify(instructions());clear();
    if(projection.skipped)note='readjust';
  }
  render();
}
$('skies').onclick=e=>{
  const button=e.target.closest('[data-leg]');
  if(button&&!button.disabled)inspect(Number(button.dataset.leg));
};
function wind(w){
  const signature=w.sky+w.side+'-'+s.leg;
  if($('breeze').dataset.sky===signature)return;
  $('breeze').dataset.sky=signature;
  const flow=(flip,strong)=>`<g transform="${flip?'translate(360 0) scale(-1 1)':''}" opacity="${strong?.76:.35}" stroke="${strong?'#b37e53':'#789c99'}">
    <path class="stream" d="M68 -14 Q-20 40 68 66T53 142 M52 -21Q-28 40 47 67 M86 203Q27 194 22 162T2 150 M52 308Q80 271 66 233 M118 281C169 236 161 177 115 179"/>
    <path d="M27 34Q20 50 33 66M18 51l4 8 M54 42C79 54 85 33 72 30Q61 26 64 35 M85 126l-21 18 4-11 M117 222q19-18 9-31 M108 225l4-7"/>
    ${strong?'<path stroke-width="2.6" d="M42 99H4L15 91 M4 99L16 108 M37 104h-8"/>':''}
  </g>`;
  const rainy=['rain','storm'].includes(w.sky);
  $('breeze').innerHTML=`<svg viewBox="0 0 360 300" preserveAspectRatio="none" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.45" aria-hidden="true">
  <path stroke="#bbaf91" stroke-width="2" stroke-dasharray="3 7" d="M57 238Q89 136 180 40Q271 137 303 238"/>
  ${flow(false,w.side===1)}${flow(true,w.side===2)}
  ${rainy?`<g class="rain" stroke="#7e9aaa" opacity=".46">${Array.from({length:w.sky==='rain'?14:20},(_,i)=>`<path d="M${i*27} -30l-60 387" style="animation-delay:-${i*.1}s;stroke-dasharray:7 ${44+i%3*7};stroke-dashoffset:${i*6}"/>`).join('')}</g>`:''}
  </svg>`;
}
function render(){
  save();
  const current=live||s;
  const plan=s.phase==='plan',p=F.preview(s),w=p.weather;
  $('status').innerHTML=`<b>${t('road'+s.roads.at(-1))}</b><span>${s.daily?'☼ ':''}${current.leg}/12</span><b>${current.km} km</b>`;
  $('track').innerHTML=Array.from({length:12},(_,i)=>`<i class="${i<current.leg?'done':i===current.leg?'now':''}"></i>`).join('');
  $('skies').innerHTML=F.sky(s).map((v,i)=>{
    const n=i+(s.roads.length-1)*3;
    const past=n<current.leg;
    const status=past?'finished':n===s.leg?'active':'';
    const label=n===current.leg?t('present'):t('arrange',{n:n+1});
    return `<button class="sky ${status}" data-leg="${n}" ${past||!plan?'disabled':''} aria-pressed="${n===s.leg}" title="${label} · ${t(v.sky)} ${v.side?t(v.side===1?'left':'right'):''}">
      ${past?'✓ ':relay[n]?'✎ ':''}${weather(v)}<span>${t(v.sky)}</span></button>`;
  }).join('');
  wind(w);
  s.order.forEach((id,slot)=>{
    const b=birds[id], before=s.energy[id], after=plan?p.energy[id]:before;
    const [x,y]=[[50,17],[28,49],[72,49],[17.5,82],[82.5,82]][slot];
    b.style.setProperty('--x',x+'%');b.style.setProperty('--y',y+'%');
    b.style.setProperty('--amount',Math.max(0,100*after/F.max[id])+'%');
    b.style.setProperty('--bar',after<3?'#c35d32':'#789666');
    b.className=`bird wing-${slot} ${after<=0?'warn':''} ${selected===id||feeding&&before<F.max[id]?'selected':''}`;
    b.disabled=!plan;
    b.setAttribute('aria-pressed',id===selected);
    const v=plan?`${before}→${after}`:`${before}`;
    b.title=t('bird'+id)+' · '+t('perk'+id);
    b.setAttribute('aria-label',b.title+' · '+v);
    b.lastElementChild.innerHTML=`${!slot?icon('mark'):''}${s.meal===id?icon('seed'):''}${t('bird'+id)} <b class="${after<before?'down':''}">${v}</b>${after<=0?'<span class="tag">!</span>':''}`;
  });
  const issue=p.failed.length&&plan;
  const exposed=w.side?t(w.side===1?'left':'right')+' · ':'';
  let top=exposed+t(w.sky),bottom=t('tap');
  if(!s.leg)top=t('first');
  else if(s.leg===1)bottom=t('teach');
  else if(s.soar||s.lift>=2&&s.leg===2)bottom=t('useLift');
  else if(s.leg>2)bottom=t('bird'+s.order[0])+' · '+t('perk'+s.order[0]);
  if(live){top=t('arrange',{n:s.leg+1})+' · '+top;bottom=t('draft')}
  if(noSave&&s.leg===0)bottom=t('nosave');
  if(issue){top=t('danger',{names:names(p.failed)});bottom=t('save')}
  if(selected>=0){top=t('bird'+selected)+' · '+t('perk'+selected);bottom=t('choose')}
  if(feeding){top=t('meal');bottom=t('cancel')+' · '+t('feed')}
  if(note)bottom=t(note);
  if(!plan){top=t(s.phase);bottom=names(s.failed)}
  $('hints').classList.toggle('red',!!issue);
  $('hints').innerHTML=`<strong>${top}</strong><span>${bottom}</span>`;
  for(const [id,type,label,value,enabled,pressed] of [
    ['meal','seed',feeding||s.meal>=0?'cancel':'feed',s.supply+(s.meal>=0?'→'+(s.supply-1):''),s.supply,feeding||s.meal>=0],
    ['up','lift','glide',s.lift+(s.lift!==p.nextLift?'→'+p.nextLift:''),s.lift>=2,s.soar],
    live?['aid','back','unplan','',!!relay[s.leg],false]:['aid','aid','rescue',s.kit,s.kit,false]
  ]){
    const b=$(id);
    b.innerHTML=`<b>${icon(type)}${value}</b><span>${t(label)}${id==='up'?' · 2':''}</span>`;
    b.disabled=!plan||!enabled;
    b.setAttribute('aria-pressed',pressed);
  }
  $('go').classList.toggle('risk',!!issue);
  $('go').innerHTML=live&&!feeding?t('present'):feeding?t('cancel'):plan?`${icon('send')} ${t('fly')} · ${p.km} km`:t(s.phase);
  if(dialog.open)show(modal);
}
function btn(id,label,primary=false){
  return `<button data-act="${id}" class="${primary?'primary':''}">${t(label)}</button>`;
}
function badges(){
  return '<div class="badges">'+F.badges(s).map((yes,i)=>`<span class="${yes?'earned':''}">${yes?'✓':'○'} ${t('b'+i)}</span>`).join('')+'</div>';
}
function records(){
  return `<p class="distances"><span>${t('miles')} · ${stats.miles} km</span><span>${t('record')} · ${stats.record} km</span><span>${t('wins')} · ${stats.wins}</span><span>${t('daily')} · <span id="dailyScore">${stats.daily===today()?stats.best:0}</span> km</span></p>${noSave?'<b>'+t('nosave')+'</b>':''}`;
}
function show(type){
  const scroll=modal===type&&dialog.open?dialog.scrollTop:0;
  modal=type;
  let title=t(type),html='';
  if(type==='guide'){
    html=`<p><b>${t('first')}</b></p><p>${t('tap')}</p><p>${t('relay')}</p><p>${t('rules')}</p><p>${t('how')}</p><p>${t('useLift')}</p><p>${icon('aid')} ${t('rest')}</p>
    <h3>${t('book')}</h3>
    ${F.max.map((max,id)=>`<div class="row">${goose(id,false)}<div><b>${t('bird'+id)}</b> · ${s.energy[id]}/${max}<small>${t('kind'+id)}</small>${t('perk'+id)}</div></div>`).join('')}
    <h3>${t('base')}</h3>
    ${Object.entries(F.costs).map(([name,c])=>`<div class="row">${icon(name)}<div>${t(name)}</div>${c.join(' / ')}</div>`).join('')}`;
  }else if(type==='fork'){
    html=`<div class="options">${F.choices(s).map(i=>{
      const r=F.stop(s,i),next=F.forecast(s.seed,s.leg/3,i);
      return `<button data-act="road${i}" aria-pressed="${pending==='road'+i}">
      ${Sketch.haven(i)}
      <strong>${t('road'+i)}</strong><span>+${r.km*3} km</span>
      <span>${t('all')} +${r.rest} ${r.lift?icon("lift")+"+"+r.lift:""}</span><span>${icon('seed')} ${s.supply} → ${s.supply+r.food}</span>
      ${next.map(v=>`<small class="we">${weather(v)} ${t(v.sky)}</small>`).join('')}</button>`;
    }).join('')}</div>${btn('camp','stop',true)}`;
  }else if(type==='rescue'){
    html=`<p>${t('rest')}</p>${btn('recover','rescue',true)}${btn('close','cancel')}`;
  }else if(type==='danger'){
    const p=F.preview(s);
    title=t('danger',{names:names(p.failed)});
    html=`<div class="hero">${goose(p.failed[0],false)}</div><p>${t('risk')}</p><p>${t('save')}</p>${btn('close','edit',true)}${btn('force','giveup')}`;
  }else if(type==='reset'){
    title=t(pending);
    html=`<p>${t('reset')}</p>${btn('close','cancel',true)}${btn('start',pending)}`;
  }else{
    const end=type==='won'||type==='lost';
    if(end)html=`<div class="hero">${goose(type==='won'?4:s.failed[0])}</div>`;
    if(type==='lost')html+=`<p>${t('cause',{names:names(s.failed)})} ${t('teach')}</p>`;
    html=`<div class="flight-report">${html}<div class="summary">${s.daily?t('daily')+' ':''}#${s.seed} · ${s.leg}/12 · ${s.km} km<br>${s.roads.map(i=>t('road'+i)).join(' → ')}</div>
    ${type==='lost'?'':badges()}${records()}</div><div class="flight-options">${btn('retry','retry',end)}${btn('daily','daily',!end)}${btn('random','random')}</div>`;
  }
  $('heading').textContent=title;
  $('page').innerHTML=html;
  if(type==='fork')$('page').querySelector('[data-act=camp]').disabled=!pending.startsWith('road');
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=scroll;
}
function close(){dialog.close();modal='';pending=''}
function finish(force=false){
  if(live||!F.fly(s,force))return;
  clear();
  if(s.phase!=='plan')relay={};
  else if(relay[s.leg]){
    if(!F.handoff(s,relay[s.leg]))note='readjust';
    delete relay[s.leg];
  }
  lock=performance.now()+350;
  if(s.phase!=='lost'){
    stats.miles+=F.roads[s.roads.at(-1)].km;
    if(s.phase==='won'){
      stats.record=Math.max(stats.record,s.km);
      stats.wins++;
      if(s.daily&&s.seed===today()){
        stats.best=Math.max(stats.daily===s.seed?stats.best:0,s.km);
        stats.daily=s.seed;
      }
    }
  }
  render();
  $('formation').classList.remove('relay');
  void $('formation').offsetHeight;
  $('formation').classList.add('relay');
  if(s.phase!=='plan')show(s.phase);
}
function start(which){
  lock=0;relay={};live=null;initial='';
  s=which==='retry'?F.fresh(s.seed,s.daily):which==='daily'?F.fresh(today(),true):F.fresh(random());
  close();clear();render();
}
$('page').onclick=e=>{
  const b=e.target.closest('[data-act]');
  if(!b||b.disabled)return;
  const a=b.dataset.act;
  if(a.startsWith('road')){
    pending=a;
    $('page').querySelectorAll('.options button').forEach(n=>n.setAttribute('aria-pressed',n===b));
    $('page').querySelector('[data-act=camp]').disabled=false;
  }else if(a==='camp'){
    if(F.camp(s,Number(pending.slice(-1)))){close();clear();render()}
  }else if(a==='recover'){
    F.recover(s);close();clear();render();
  }else if(a==='force'){close();finish(true)}
  else if(a==='close')close();
  else if(['retry','daily','random'].includes(a)){
    if(['won','lost'].includes(s.phase)||(!s.leg&&s.kit===1&&s.order.join()==='0,1,2,3,4'&&s.meal<0))start(a);
    else{pending=a;show('reset')}
  }else if(a==='start')start(pending);
};
$('meal').onclick=()=>{
  note='';
  if(s.meal>=0)F.feed(s,s.meal);
  else if(selected>=0){
    if(!F.feed(s,selected)){note='full';feeding=true}
  }else feeding=!feeding;
  selected=-1;
  render();
};
$('up').onclick=()=>{clear();F.lift(s);render()};
$('aid').onclick=()=>{
  if(!live)return show('rescue');
  const n=s.leg;delete relay[n];returnToFlight();inspect(n);
};
$('guide').onclick=()=>show('guide');
window.BooplandDay?.onChange(()=>{
  const number=$('dailyScore');
  if(number)number.textContent=stats.daily===today()?stats.best:0;
});
$('log').onclick=()=>{if(live){returnToFlight();render()}show('log')};
$('close').onclick=close;
dialog.oncancel=e=>{e.preventDefault();close()};
$('go').onclick=()=>{
  if(s.phase!=='plan')return show(s.phase);
  if(performance.now()<lock)return;
  if(feeding){clear();render();return}
  if(live){returnToFlight();render();return}
  if(F.preview(s).failed.length)return show('danger');
  finish();
};
window.addEventListener('boopland:languagechange',render);
document.addEventListener('visibilitychange',()=>{
  document.body.classList.toggle('still',document.hidden);
  if(document.hidden){end({});save()}
});
window.addEventListener('pagehide',save);
render();
if(s.phase!=='plan')show(s.phase);
})();