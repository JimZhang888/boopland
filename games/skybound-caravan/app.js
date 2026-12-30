(function(){
'use strict';
const localStore = () => window.BooplandStorage ?? localStorage;
if (typeof BooplandI18n !== "undefined") BooplandI18n.register("cargoFit", {
  "zh-CN": {"find": "试摆", "links": "联动模块"},
  "en": {"find": "Try fit", "links": "Linked modules"},
  "ja": {"find": "仮置き", "links": "連携部品"},
  "ko": {"find": "미리 놓기", "links": "연결 모듈"},
  "fr": {"find": "Essayer", "links": "Modules liés"},
  "de": {"find": "Vorschau", "links": "Verbundmodule"},
  "es": {"find": "Probar", "links": "Módulos enlazados"},
  "pt-BR": {"find": "Testar", "links": "Módulos ligados"},
  "vi": {"find": "Thử vị trí", "links": "Mô-đun liên kết"},
  "tr": {"find": "Yerleşimi dene", "links": "Bağlantılı modüller"},
  "id": {"find": "Coba posisi", "links": "Modul terkait"},
  "zh-TW": {"find": "試擺", "links": "聯動模組"},
  "ru": {"find": "Примерка", "links": "Связанные модули"},
  "it": {"find": "Prova posizione", "links": "Moduli collegati"}
});
const E=SkyEngine,D=SkyData,A=SkyArt,I=BooplandI18n,KEY='skybound-caravan-v1',root=document.getElementById('app'),modalRoot=document.getElementById('modal-root');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=(k,v={})=>I.t('skybound.'+k,v), txt=(k,v)=>esc(t(k,v));
let state=null,selected=-1,modal=null,cargoUid=null,rotation=0,placement=null,shipChoice='swift',startSeed='PAPER-'+new Date().getDate(),startDifficulty='standard',showWelcome=false,audioContext=null,settings={sound:false,motion:matchMedia('(prefers-reduced-motion: reduce)').matches},saveOK=true,elapsed=0,timerAt=document.hidden?null:performance.now(),toastTimer,focusBefore=null;
function savedTime(raw){try{const n=JSON.parse(raw)?.activeMs;return Number.isFinite(n)?Math.max(0,Math.min(1e12,n)):0;}catch{return 0;}}
let recovery='',published=null,unseenRun=false;
try{published=localStore().getItem(KEY);}catch{saveOK=false;unseenRun=true;}
let restored=published;
state=E.decode(restored);
if(restored&&!state){
  try{restored=localStore().getItem(KEY+'.backup');state=E.decode(restored);recovery=state?'recovered':'badSave';}
  catch{saveOK=false;}
}
try{settings={...settings,...JSON.parse(localStore().getItem(KEY+'.settings')||'{}')};}catch{saveOK=false;}
try{elapsed=savedTime(restored)||Number(localStore().getItem(KEY+'.time'))||0;}catch{saveOK=false;}
function encodedSave(){const box=JSON.parse(E.encode(state));box.activeMs=Math.round(elapsed);return JSON.stringify(box);}
function save(checkpoint=false){
  try{
    const raw=localStore().getItem(KEY);
    // Do not rotate the backup before an unseen primary save has been protected.
    if(unseenRun&&raw!==null)return;
    unseenRun=false;
    if(checkpoint&&raw!==published)return;
    const text=encodedSave();
    if(raw!==text){
      if(E.decode(raw))localStore().setItem(KEY+'.backup',raw);
      localStore().setItem(KEY,text);published=text;
    }
    localStore().setItem(KEY+'.time',String(Math.round(elapsed)));saveOK=true;
  }catch{saveOK=false;}
}
function clock(){
  const now=performance.now();
  // The sample on hide closes the visible interval. On return establish
  // a new baseline, including when the browser restored a cached page.
  if(timerAt!==null&&state&&!showWelcome&&modal?.type!=='pause'&&!['won','lost'].includes(state.phase)){
    elapsed+=Math.max(0,Math.min(now-timerAt,15000));
  }
  timerAt=document.hidden?null:now;
}
function sound(kind='play'){if(!settings.sound)return;try{audioContext??=new (window.AudioContext||window.webkitAudioContext)();audioContext.resume();const at=audioContext.currentTime,o=audioContext.createOscillator(),g=audioContext.createGain();o.type='sine';o.frequency.setValueAtTime(kind==='win'?660:kind==='end'?220:440,at);o.frequency.exponentialRampToValueAtTime(kind==='win'?880:330,at+.12);g.gain.setValueAtTime(.035,at);g.gain.exponentialRampToValueAtTime(.001,at+.18);o.connect(g).connect(audioContext.destination);o.start();o.stop(at+.2);}catch{}}
function toast(msg){clearTimeout(toastTimer);const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');toastTimer=setTimeout(()=>el.classList.remove('show'),2600);}
function button(label,a,attrs='',classes=''){return `<button class="${classes}" data-a="${a}" ${attrs}>${label}</button>`;}
const btn=(key,a,attrs='',classes='')=>button(txt(key),a,attrs,classes);
function resource(kind,n,low=false){return `<span class="resource ${low?'low':''}" title="${txt(kind+'Stat')}">${A.icon(kind==='hull'?'shipHull':kind)}<span>${n}</span></span>`;}
function header(){return `<header class="topbar"><a class="back" href="${esc(I.withLanguage('../../games.html'))}" data-i18n="common.back">${esc(I.t('common.back'))}</a><span class="wordmark">SKYBOUND</span><span class="top-title small">${state&&!showWelcome?txt('act',{n:state.act+1})+' · '+txt('region'+state.act):'CARAVAN'}</span>${state&&!showWelcome?`<div class="resources">${resource('hull',state.hp+'/'+state.maxHp,state.hp<20)}${resource('fuel',state.fuel,state.fuel<2)}${resource('gold',state.gold)}</div>`:''}</header>`;}
function footer(){return `<nav class="bottomnav" aria-label="${txt('help')}"><div class="navbuttons">${btn('map','atlas',!state||showWelcome?'disabled':'')}${btn('cargo','cargo',!state||showWelcome?'disabled':'')}${btn('journal','journal',!state||showWelcome?'disabled':'')}${btn('help',state?.phase==='battle'&&!showWelcome?'enemyHelp':'help')}${btn('pause','pause',!state||showWelcome?'disabled':'')}</div><span class="save-label small">${state?txt(saveOK?'saved':'saveFailed'):''}</span></nav>`;}
function welcome(){return `<section class="screen welcome"><div class="welcome-art">${A.landscape(0)}${A.voyage(shipChoice)}<div class="cover-note serif">${txt('tagline')}</div></div><div class="welcome-copy"><h1>${txt('title')}</h1><p class="intro">${txt('intro')}</p><div class="ship-picker">${Object.keys(D.ships).map(id=>button(A.ship(id)+txt(id),'ship',`data-id="${id}" aria-pressed="${id===shipChoice}"`,'ship-choice '+(id===shipChoice?'selected':''))).join('')}</div><p class="ship-desc">${txt(shipChoice+'Desc')}</p><div class="config-row"><label>${txt('seed')}<input id="seed" maxlength="32" value="${esc(startSeed)}" autocomplete="off"></label><label>${txt('difficulty')}<select id="difficulty"><option value="standard" ${startDifficulty==='standard'?'selected':''}>${txt('standard')}</option><option value="casual" ${startDifficulty==='casual'?'selected':''}>${txt('casual')}</option></select></label></div><p class="difficulty-hint small">${txt('difficultyHint')}</p><div class="start-row">${btn('start','start','','primary')}${state?btn('resume','resume'):''}</div></div></section>`;}
function islandNode(node,x,y,future=false,can=true){return `<button class="island-node ${future?'future':can?'next':'unreachable'}" style="left:${x}%;top:${y}%" data-a="enter" data-lane="${node.lane}" ${future||!can?'disabled':''} aria-label="${txt(node.kind)} · ${node.row+1}">${A.landmark(node.kind)}<span class="node-label"><span class="node-icon">${A.icon(node.kind)}</span>${txt(node.kind)}</span>${node.kind==='battle'?`<span class="node-foe">${txt('e_'+node.foe)}</span>`:''}</button>`;}
function map(){const s=state,row=s.row+1,ys=[15,50,85],curY=ys[s.lane],nodes=s.routes[s.act][row];let lines='';nodes.forEach(n=>{if(Math.abs(n.lane-s.lane)<=1)lines+=`<path class="active" d="M13 ${curY} C25 ${curY},28 ${ys[n.lane]},43 ${ys[n.lane]}"/>`;if(row<8)for(let l=0;l<3;l++)if(Math.abs(n.lane-l)<=1)lines+=`<path d="M44 ${ys[n.lane]} C59 ${ys[n.lane]},62 ${ys[l]},79 ${ys[l]}"/>`;});
return `<section class="screen map-screen ${s.fuel===0?'needs-fuel':''}">${A.landscape(s.act)}<div class="map-head"><div><div class="eyebrow">${txt('act',{n:s.act+1})} · ${txt('leg',{n:s.stats.nodes+1})}</div><h2>${txt('region'+s.act)}</h2><div class="progress" aria-hidden="true">${Array.from({length:27},(_,i)=>`<i class="${i<s.stats.nodes?'done':i===s.stats.nodes?'current':''}"></i>`).join('')}</div></div><p class="small">${txt('rule'+s.act)}</p></div><div class="chart"><svg class="chart-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg><div class="your-ship float" style="left:13%;top:${curY}%">${A.ship(s.ship)}</div>${nodes.map(n=>islandNode(n,44,ys[n.lane],false,Math.abs(n.lane-s.lane)<=1)).join('')}${row<8?s.routes[s.act][row+1].map(n=>islandNode(n,79,ys[n.lane],true)).join(''):''}</div><div class="map-foot">${s.fuel===0?btn('rescue','rescue'):txt('chooseRoute')+'<div class="small">'+txt('travelCost')+'</div>'}</div></section>`;}
function effectText(p,full=true){let out=[];if(p.attack)out.push(t('attack',{n:p.attack})+(p.hits?' × '+p.hits:''));if(p.ram&&!p.attack)out.push(t('ram'));if(p.block)out.push(t('block',{n:p.block}));for(const key of ['draw','evade','reflect','heal','burn','expose','weak','hurt'])if(p[key])out.push(t(key,{n:p[key]}));if(p.energy)out.push(t('gainEnergy',{n:p.energy}));if(p.retain)out.push(t('retain'));if(p.cleanse)out.push(t('cleanse'));if(p.pierce)out.push(t('pierce'));if(full)for(const key of ['chain','momentum','scaleEvade','scaleEnergy'])if(p[key])out.push(t(key,{n:p[key]}));if(p.exhaust)out.push(t('exhaust'));return out.join(' · ');}
function cardFamily(c){return D.cards[c.id].module?D.modules[D.cards[c.id].module].family:c.id==='brace'?'guard':c.id==='shot'?'fire':'wind';}
function displayEffect(card){const temp=E.copy(state);if(!temp.battle)temp.battle={energy:3,attacks:0,wind:0,guard:0,weak:0,expose:0,evade:0,block:0,playedAttacks:0};return E.effects(temp,card);}
function hpBar(n,max){return `<div class="hp-line"><div class="hp-track"><i class="hp-fill" style="width:${100*n/max}%"></i></div><span>${n} / ${max}</span></div>`;}
function intentText(index){const s=state,f=E.foe(s,index),i=E.intent(s,index),key={attack:'intentAttack',breach:'intentBreach',block:'intentBlock',charge:'intentCharge',weak:'intentWeak'}[i.type];return txt(key,{n:['attack','breach'].includes(i.type)?Math.max(0,i.value-f.enemyWeak-(s.difficulty==='casual'?2:0)):i.value,hits:i.hits});}
function afterTurn(index){
 const next=E.copy(state);
 if(!E.dispatch(next,{type:'play',index}).ok)return null;
 return next.hp-E.incoming(next);
}
function linkPreview(){
 const b=state.battle,from=b.hand[selected];
 const options=E.linkedCards(state,selected);
 const choices=options.map(c=>{
   const p=E.effects(state,c),id=D.cards[c.id].module;
   return button(A.moduleArt(id)+'<span><strong>'+txt('c_'+c.id)+' · '+p.cost+'</strong><small>'+txt('m_'+id)+' · '+txt('level',{n:c.level})+'</small>'+esc(effectText(p))+'</span>',
     'chooseLink','data-card="'+c.uid+'" aria-pressed="'+(c.uid===modal.card)+'"');
 }).join('');
 return '<p>'+txt('linkRule')+'</p><p><b>'+txt('exhaust')+' · '+txt('c_'+from.id)+'</b> ('+txt('m_'+D.cards[from.id].module)+')</p><div class="link-cards">'+choices+'</div>';
}
function battle(){
 const s=state,b=s.battle,f=E.foe(s),card=b.hand[selected],p=E.preview(s,selected),inc=E.incoming(s);
 const after=card?afterTurn(selected):null;
 const link=E.linkedCards(s,selected).length?btn('link','link','aria-keyshortcuts="L"','link-open'):'';
 const targets=b.escort?`<div class="enemy-targets">${E.foes(s).map((n,i)=>button(`<span>${txt('e_'+n.enemy)} · ${n.hp}</span><small>${n.hp?intentText(i):txt('defeated')}</small>`,'target',`data-index="${i}" ${!n.hp?'disabled':''} aria-pressed="${b.target===i}"`,b.target===i?'selected':'')).join('')}</div>`:`<div class="intent">${intentText(0)}</div>`;
 const chips=(keys,obj)=>keys.filter(k=>obj[k]).map(k=>`<span class="status-chip">${txt(k==='armor'?'armor':k==='enemyBlock'?'block':k,{n:obj[k]})}</span>`).join('');
 return `<section class="screen battle-screen"><div class="battlefield ${b.escort?'has-fleet':''}">${A.landscape(s.act)}<span class="battle-meta">${txt('turn',{n:b.turn})}</span><div class="combatant player"><div class="combat-head"><div class="combat-name">${txt(s.ship)}</div>${hpBar(s.hp,s.maxHp)}</div>${A.ship(s.ship)}<div class="player-effects"><span class="status-chip">${txt('block',{n:b.block})}</span>${chips(['evade','reflect'],b)}</div></div><div class="combatant enemy"><div class="combat-head"><div class="combat-name">${txt('e_'+f.enemy)}</div>${hpBar(f.hp,f.maxHp)}${targets}</div>${A.ship(f.enemy)}<div class="enemy-effects">${chips(['armor','enemyBlock','burn','expose'],f)}</div></div></div><div class="hand-zone"><div class="hand-heading"><span class="energy-dots">${Array.from({length:Math.min(5,b.energy)},()=>'<i class="energy-dot"></i>').join('')} ${b.energy} ${txt('energy')}</span>${link}<span>${txt('turn',{n:b.turn})} · ${b.draw.length} / ${E.deck(s).length}</span></div><div class="cards">${b.hand.map((c,idx)=>{const v=E.preview(s,idx);return button(`<span class="cost">${v.cost}</span><span class="card-title">${E.linkedCards(s,idx).length?'⇄ ':''}${txt('c_'+c.id)}</span><span class="card-art">${A.cardEmblem(c.id)}</span><span class="card-text">${esc(effectText(v,false).split(' · ').slice(0,2).join(' · '))}</span>`,'select',`data-index="${idx}" aria-pressed="${selected===idx}" aria-label="${txt('c_'+c.id)}: ${esc(effectText(v))}"`,'card '+cardFamily(c)+(selected===idx?' selected':''));}).join('')}</div></div><div class="action-bar"><div class="action-preview"><div class="forecast-line">${after==null?txt('incoming',{n:inc}):txt('endTurn')+' · ♥ '+Math.max(0,s.hp-inc)+' → '+Math.max(0,after)}</div>${card?`<strong>${txt('c_'+card.id)}${p.damage?` · <span class="damage-preview">${txt('hitPreview',{n:p.damage})}</span>`:''}</strong> ${esc(effectText(p))}`:txt('selectCard')}${b.last.length?` · <span class="feedback-line">${b.last.map(([k,n])=>txt(k,{n})).join(' · ')}</span>`:''}</div>${btn('play','play',!card||p.cost>b.energy?'disabled':'','primary')}${btn('endTurn','end')}</div></section>`;
}
function moduleOffer(id,index,port=false){const m=D.modules[id],sold=port&&state.port.offers[index].sold;return `<article class="module-offer">${A.moduleArt(id)}<h3>${button(txt('m_'+id),'inspect',`data-id="${id}"`,'quiet module-name')}</h3><span class="small">${txt(m.family)} · ${m.shape.length} ◇</span><div class="offer-cards">${m.cards.map(c=>txt('c_'+c)).join(' · ')}</div>${button(port?(sold?txt('sold'):txt('buy',{n:m.price})):txt('take'),port?'buy':'reward',`data-index="${index}" ${sold||port&&state.gold<m.price?'disabled':''}`,'primary')}</article>`;}
function reward(){const r=state.reward;return `<section class="screen outcome-screen"><div class="outcome-head"><div class="outcome-title">${A.icon('port')}<h2>${txt('reward')}</h2></div><p class="outcome-subtitle small">${txt('rewardHint')}</p></div><div class="outcome-body"><div class="module-offers">${r.modules.map((id,i)=>moduleOffer(id,i)).join('')}</div><div class="reward-supplies">${btn('skipReward','reward','data-index="-1"')}${r.relic?`<span>${txt('r_'+r.relic)} · ${txt('r_'+r.relic+'_desc')}</span>`:''}</div></div></section>`;}
function port(){const s=state;return `<section class="screen port-screen"><div class="outcome-head"><div class="outcome-title">${A.icon('port')}<h2>${txt('port')} · ${txt('region'+s.act)}</h2></div><span class="small">${txt('leg',{n:s.stats.nodes})}</span></div><div class="port-layout"><div class="port-modules">${s.port.offers.map((o,i)=>moduleOffer(o.id,i,true)).join('')}</div><div class="port-market"><p class="small trade-hint">${txt('tradeHint')}</p>${D.goods.map((id,i)=>{const n=s.goods.filter(g=>g.id===id).length,price=D.prices[s.act][i];return `<div class="goods-row"><span class="goods-label">${A.icon(id)}${txt(id)} ×${n}</span>${button(txt('buy',{n:price}),'trade',`data-index="${i}" ${!s.port.stock[i]||s.gold<price||E.occupied(s).length>=24?'disabled':''}`)}${button(txt('sell',{n:price-3+(s.relics.includes('coin')?1:0)}),'trade',`data-index="${i}" data-sell="1" ${!n?'disabled':''}`)}</div>`;}).join('')}<div class="services">${btn('refuel','service',`data-kind="fuel" ${s.gold<14||!s.port.fuel||s.fuel>=12?'disabled':''}`)}${btn('repairService','service',`data-kind="repair" ${s.gold<14||!s.port.repair||s.hp>=s.maxHp?'disabled':''}`)}</div></div></div><div class="port-footer">${btn('cargo','cargo')}${btn('leave','leave','','primary')}</div></section>`;}
function outcome(o){const a=[];for(const k of ['gold','fuel','hp'])if(o[k])a.push(`${t(k==='hp'?'hullStat':k+'Stat')} ${o[k]>0?'+':''}${o[k]}`);if(o.module)a.push(t('m_'+o.module));if(o.relic)a.push(t('r_'+o.relic));return a.join(' · ');}
function eventScreen(rest=false){const s=state;return `<section class="screen outcome-screen"><div class="outcome-head"><div class="outcome-title">${A.icon(rest?'rest':'event')}<h2>${txt(rest?'rest':'event'+s.event)}</h2></div></div><div class="outcome-body"><div class="event-illustration">${A.landmark(rest?'rest':'event')}</div>${rest?'':`<p class="small" style="text-align:center">${txt('story'+s.event)}</p>`}<div class="choice-buttons">${rest?btn('restHull','rest','data-index="0"','choice-button')+btn('restFuel','rest','data-index="1"','choice-button'):D.events[s.event].map((o,i)=>button(`<strong>${txt('choice'+i)}</strong><span>${esc(outcome(o))}</span>`,'event',`data-index="${i}" ${s.gold+(o.gold||0)<0||s.fuel+(o.fuel||0)<0?'disabled':''}`,'choice-button')).join('')}</div>${rest?`<div class="reward-supplies">${btn('restUpgrade','restUpgrade')}</div>`:''}</div></section>`;}
function ending(){const won=state.phase==='won';return `<section class="screen end-screen">${A.landscape(state.act)}<div class="end-copy">${A.voyage(state.ship,won?'won':'lost')}<div class="eyebrow">${esc(state.seed)} · ${txt(state.difficulty)}</div><h1>${txt(won?'won':'lostTitle')}</h1><p>${txt(won?'wonText':state.cause==='fuel'?'causeFuel':state.cause==='battle'?'causeBattle':'causeOther')}</p><p class="small">${txt('stats',state.stats)}<br>${txt('timePlayed',{n:(elapsed/60000).toFixed(1)})}</p>${won?'':`<p class="small">${txt('retryHint')}</p>`}<div class="end-actions">${won?'':btn('retry','retry','','primary')}${btn('new','new', '',won?'primary':'')}${btn('journal','journal')}</div></div></section>`;}
function render(){document.title=t('title');document.body.classList.toggle('reduced',!!settings.motion);let body;if(!state||showWelcome)body=welcome();else body=state.phase==='map'?map():state.phase==='battle'?battle():state.phase==='reward'?reward():state.phase==='port'?port():state.phase==='event'?eventScreen():state.phase==='rest'?eventScreen(true):ending();root.innerHTML=`<div class="shell">${header()}${body}${footer()}</div>`;if(modal)renderModal();I.apply(root);}
function act(a){clock();const before=state.phase,result=E.dispatch(state,a);if(!result.ok){toast(t(result.error==='space'?'noSpace':'cannot'));return false;}if(a.type!=='target'&&a.type!=='link')selected=-1;save();sound(state.phase==='reward'||state.phase==='won'?'win':a.type==='end'?'end':'play');render();if(a.type==='play'){root.querySelector('.combatant.enemy')?.classList.add('bump');root.querySelector('.cards')?.scrollTo(0,0);}if(before==='battle'&&state.phase==='reward')toast(t('reward'));return true;}
function openModal(type,data={}){clock();if(!modal)focusBefore=document.activeElement;root.inert=true;modal={type,...data};renderModal();modalRoot.querySelector('.modal-header button')?.focus();}
function closeModal(){clock();modal=null;modalRoot.innerHTML='';root.inert=false;if(focusBefore?.isConnected)focusBefore.focus();else root.querySelector('[data-a="cargo"]')?.focus();}
function moduleDetails(m){return `<h3>${txt('m_'+m.id)} · ${txt('level',{n:m.level})}</h3><div>${D.modules[m.id].cards.map(id=>`<b>${txt('c_'+id)}</b> (${D.cards[id].cost}) · ${esc(effectText(displayEffect({id,level:m.level,module:m.uid})))}`).join('<br>')}</div>`;}
function fitOptions(m){
 const slots=[];
 for(let y=0;y<4;y++)for(let x=0;x<6;x++){
   if(!E.legal(state,m.uid,x,y,rotation))continue;
   const next=E.copy(state);
   const part=next.modules.find(n=>n.uid===m.uid);
   Object.assign(part,{x,y,rot:rotation,placed:true});
   const links=next.modules.filter(n=>n.placed).reduce((score,n)=>{
     const a=D.modules[n.id].family;
     const required={guard:'guard',fire:'wind',wind:'fire'}[a];
     return score+Number(!!required&&E.neighbors(next,n).some(o=>D.modules[o.id].family===required));
   },0);
   slots.push({x,y,links,deck:E.deck(next).length});
 }
 return slots.sort((a,b)=>b.links-a.links);
}
function cargoContent(){const s=state,locked=s.phase==='battle'||['won','lost'].includes(s.phase);let m=s.modules.find(m=>m.uid===cargoUid);if(!m){m=s.modules[0];cargoUid=m?.uid;rotation=m?.rot||0;}
const slots=m&&!locked?fitOptions(m):[];
const preview=slots.find(({x,y})=>x===placement?.x&&y===placement?.y);
const grid=Array.from({length:24},(_,i)=>{const x=i%6,y=Math.floor(i/6),owner=s.modules.find(m=>m.placed&&E.cells(m).some(c=>c[0]===x&&c[1]===y)),good=s.goods.find(g=>g.x===x&&g.y===y);return button(owner?A.icon(owner.id):good?A.icon(good.id):'','cell',`data-x="${x}" data-y="${y}" aria-label="${x+1}, ${y+1}${owner?' · '+txt('m_'+owner.id):good?' · '+txt(good.id):''}"`,'cargo-cell '+(owner?D.modules[owner.id].family+(owner.uid===cargoUid?' selected-cell':''):good?'good':''));}).join('');
return `<div class="cargo-layout"><div class="cargo-board-wrap"><div class="cargo-grid">${grid}</div>${locked?'':`<div class="cargo-fit">${button(I.t('cargoFit.find')+' ×'+slots.length,'fit',slots.length?'':'disabled')}
${preview?`<span>${I.t('cargoFit.links')} ×${preview.links} · ${txt('deck',{n:preview.deck})}</span>`:''}</div>`}<div class="cargo-controls">${btn('rotate','rotate',locked||!m?'disabled':'')}${btn('place','place',locked||!placement||!m||!E.legal(s,m.uid,placement.x,placement.y,rotation)?'disabled':'','primary')}${btn('stash','stash',locked||!m||!m.placed?'disabled':'')}${s.phase==='port'?btn('upgrade','upgrade',!m||m.level>=2||s.gold<24?'disabled':'')+button(txt('sell',{n:m?Math.floor(D.modules[m.id].price*.45):0}),'sellModule',!m?'disabled':''):''}</div><p class="small">${txt(locked?'lockedCargo':'cargoHint')}</p>${m?`<div class="cargo-details">${moduleDetails(m)}</div>`:''}</div><div><div class="inventory">${s.modules.map(n=>button(`${A.moduleArt(n.id)}<span>${txt('m_'+n.id)}<br><small class="small">${txt('level',{n:n.level})}</small></span><span class="small">${txt(n.placed?'installed':'stored')}</span>`,'module',`data-uid="${n.uid}" aria-pressed="${n.uid===cargoUid}"`,n.uid===cargoUid?'selected':'')).join('')}</div><p class="cargo-help">${txt('links')}</p><p class="cargo-help">${txt('upgradeHint')}</p><p class="cargo-help">${txt('linkRule')}</p>${button(txt('deck',{n:E.deck(s).length}),'deck')}</div></div>`;}
function allCards(){return `<p class="small">${txt('deck',{n:E.deck(state).length})}</p><div class="deck-list">${E.deck(state).map(c=>`<div class="deck-item"><strong>${txt('c_'+c.id)} · ${D.cards[c.id].cost}</strong>${esc(effectText(displayEffect(c)))}</div>`).join('')}</div>`;}
function journalContent(){const s=state;return `<div class="eyebrow">${esc(s.seed)} · ${txt(s.difficulty)} · ${txt('act',{n:s.act+1})}</div><p>${txt('stats',s.stats)} · ${txt('rescues',{n:s.stats.rescues||0})}<br>${txt('timePlayed',{n:(elapsed/60000).toFixed(1)})}</p><div class="relic-list">${s.relics.map(id=>`<div class="relic-item"><b>${txt('r_'+id)}</b>${txt('r_'+id+'_desc')}</div>`).join('')}</div><div class="journal-list">${s.visited.map(([a,r,l])=>`<div class="small">${txt('act',{n:a+1})} · ${r+1} · ${txt(s.routes[a][r][l].kind)}</div>`).join('')||txt('emptyJournal')}</div>`;}
function renderModal(){if(!modal)return;root.inert=true;const active=modalRoot.contains(document.activeElement)?document.activeElement.closest('[data-a]'):null;const focusSelector=active?[...active.attributes].filter(a=>a.name.startsWith('data-')).map(a=>'['+a.name+'="'+CSS.escape(a.value)+'"]').join(''):null;const scroll=modalRoot.querySelector('.modal-body')?.scrollTop||0;let title=modal.type,body='',foot='',compact=true;
if(modal.type==='link'){
 title='link';body=linkPreview();
 foot=btn('close','close')+btn('link','confirmLink',modal.card?'':'disabled','primary');
}
if(modal.type==='cargo'){title='cargo';compact=false;body=cargoContent();}
if(modal.type==='deck'){title='cargo';compact=false;body=allCards();}
if(modal.type==='help'||modal.type==='tutorial'){title='help';body=`${A.routeExample(showWelcome?shipChoice:state?.ship||shipChoice)}<p>${txt('tutorial')}</p>${modal.type==='help'?`<p>${txt('helpRules')}</p><p>${txt('linkRule')}</p><p>${txt('fleetHelp')}</p><p>${txt('breachHelp')}</p><p>${txt('links')}</p><p>${txt('saveHelp')}</p><p>${txt('keys')}</p>`:''}`;if(modal.type==='tutorial')foot=btn('skipTutorial','close')+btn('understood','close','','primary');}
if(modal.type==='enemyHelp'){title='help';const id=state.battle.enemy;body=`<h3>${txt('e_'+id)}</h3><p>${txt(D.enemies[id].boss?'bossHint'+state.act:id==='storm'?'stormHint':'rule'+state.act)}</p><p>${txt('rule'+state.act)}</p><p>${txt('fleetHelp')}</p><p>${txt('breachHelp')}</p><p>${txt('helpRules')}</p><p>${txt('linkRule')}</p>`;}
if(modal.type==='pause'){title='pause';body=`<p class="small">${txt(saveOK?'saved':'saveFailed')} · ${txt('timePlayed',{n:(elapsed/60000).toFixed(1)})}</p><div class="settings">${button(txt('sound')+' · '+txt(settings.sound?'on':'off'),'sound')}${button(txt('motion')+' · '+txt(settings.motion?'on':'off'),'motion')}${btn('export','export')}${btn('import','import')}${btn('new','new')}</div><p class="small" style="margin-top:12px">${txt('saveHelp')}</p>`;}
if(modal.type==='journal'){title='journal';body=journalContent();}
if(modal.type==='atlas'){title='atlas';compact=false;body=`<p class="route-tip">${txt('atlasHint')}</p><div class="route-atlas">${state.routes.map((rows,a)=>`<div class="atlas-act"><h3>${txt('region'+a)}</h3>${rows.map((ns,r)=>`<div class="atlas-row ${state.act===a&&state.row+1===r?'current':''}">${ns.map(n=>`<div class="atlas-cell ${state.visited.some(v=>v[0]===a&&v[1]===r&&v[2]===n.lane)?'visited':''}">${A.icon(n.kind)}${txt(n.kind)}</div>`).join('')}</div>`).join('')}</div>`).join('')}</div>`;}
if(modal.type==='inspect'){title='cargo';const id=modal.id;body=`<div class="module-offer">${A.moduleArt(id)}<h3>${txt('m_'+id)}</h3></div><p style="margin-top:12px">${D.modules[id].cards.map(c=>`<b>${txt('c_'+c)} · ${D.cards[c].cost}</b><br>${esc(effectText(D.cards[c]))}`).join('<br><br>')}</p><p class="small">${txt('links')}</p>`;}
if(modal.type==='new'){title='new';body=`<p>${txt('replaceConfirm')}</p>`;foot=btn('close','close')+btn('confirmNew','confirmNew','','primary');}
if(modal.type==='restUpgrade'){title='rest';body=`<div class="inventory">${state.modules.map(m=>button(`${A.moduleArt(m.id)}<span>${txt('m_'+m.id)}</span><span>${txt('level',{n:m.level})}</span>`,'rest',`data-index="2" data-uid="${m.uid}" ${m.level>=2?'disabled':''}`)).join('')}</div>`;}
modalRoot.innerHTML=`<div class="modal-overlay"><section class="modal ${compact?'compact':''}" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header class="modal-header"><h2 id="modal-title">${txt(title)}</h2>${button('×','close',`aria-label="${txt('close')}"`,'quiet')}</header><div class="modal-body">${body}</div><footer class="modal-footer">${foot||btn('close','close','','primary')}</footer></section></div>`;if(modal.type==='cargo'&&placement)highlight(placement.x,placement.y);I.apply(modalRoot);if(focusSelector){(modalRoot.querySelector(focusSelector+':not(:disabled)')||modalRoot.querySelector('.modal-header button'))?.focus({preventScroll:true});modalRoot.querySelector('.modal-body').scrollTop=scroll;}}
function highlight(x,y){modalRoot.querySelectorAll('.cargo-cell').forEach(el=>el.classList.remove('preview-valid','preview-invalid'));const m=state.modules.find(n=>n.uid===cargoUid);if(!m||state.phase==='battle')return;const legal=E.legal(state,m.uid,x,y,rotation);E.cells({...m,x,y,rot:rotation}).forEach(([cx,cy])=>modalRoot.querySelector(`[data-a="cell"][data-x="${cx}"][data-y="${cy}"]`)?.classList.add(legal?'preview-valid':'preview-invalid'));}
function rememberStart(){const input=document.getElementById('seed'),diff=document.getElementById('difficulty');if(input)startSeed=input.value;if(diff)startDifficulty=diff.value;}
function handle(event){const el=event.target.closest('[data-a]');if(!el||el.disabled)return;const a=el.dataset.a,index=Number(el.dataset.index),uid=Number(el.dataset.uid);
if(a==='ship'){rememberStart();shipChoice=el.dataset.id;render();return;}
if(a==='start'){rememberStart();clock();state=E.create(startSeed,shipChoice,startDifficulty);elapsed=0;showWelcome=false;save();render();openModal('tutorial');return;}
if(a==='resume'){clock();showWelcome=false;render();return;}
if(a==='close'){closeModal();return;}
if(['help','pause','journal','cargo','enemyHelp','deck','new','restUpgrade','atlas'].includes(a)){if(a==='cargo'){cargoUid=state.modules.find(m=>m.placed)?.uid;const m=state.modules.find(m=>m.uid===cargoUid);rotation=m?.rot||0;placement=null;}openModal(a);return;}
if(a==='inspect'){openModal('inspect',{id:el.dataset.id});return;}
if(a==='confirmNew'){closeModal();showWelcome=true;startSeed='PAPER-'+Math.floor(Math.random()*100000);render();return;}
if(a==='link'&&E.linkedCards(state,selected).length){openModal('link');return;}
if(a==='chooseLink'&&modal?.type==='link'){modal.card=el.dataset.card;renderModal();return;}
if(a==='confirmLink'&&modal?.type==='link'){
 const uid=modal.card;
 closeModal();
 if(act({type:'link',index:selected,uid})){
   const chosen=root.querySelector('.card.selected');
   chosen?.scrollIntoView({block:'nearest',inline:'nearest'});
   chosen?.focus({preventScroll:true});
 }
 return;
}
if(a==='select'){selected=index;const scroll=root.querySelector('.cards').scrollLeft;render();root.querySelector('.cards').scrollLeft=scroll;root.querySelector(`[data-a="select"][data-index="${index}"]`)?.focus({preventScroll:true});return;}
if(a==='module'){cargoUid=uid;const m=state.modules.find(n=>n.uid===uid);rotation=m.rot;placement=null;renderModal();return;}
if(a==='cell'){if(state.phase==='battle')return;placement={x:Number(el.dataset.x),y:Number(el.dataset.y)};renderModal();return;}
if(a==='fit'){
 const m=state.modules.find(n=>n.uid===cargoUid);
 if(!m||state.phase==='battle')return;
 const slots=fitOptions(m);
 if(!slots.length)return;
 const i=slots.findIndex(o=>o.x===placement?.x&&o.y===placement?.y);
 const {x,y}=slots[(i+1)%slots.length];
 placement={x,y};renderModal();return;
}
if(a==='rotate'){rotation=(rotation+1)%4;renderModal();return;}
if(a==='place'){if(placement)act({type:'place',uid:cargoUid,...placement,rot:rotation});return;}
if(['stash','upgrade','sellModule'].includes(a)){act({type:a,uid:cargoUid});placement=null;renderModal();return;}
if(a==='sound'||a==='motion'){settings[a]=!settings[a];try{const other=a==='sound'?'motion':'sound',latest=JSON.parse(localStore().getItem(KEY+'.settings')||'{}');if(typeof latest?.[other]==='boolean')settings[other]=latest[other];localStore().setItem(KEY+'.settings',JSON.stringify(settings));}catch{}if(a==='sound')sound();render();return;}
if(a==='export'){clock();const blob=new Blob([encodedSave()],{type:'application/json'}),link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='skybound-'+state.seed.replace(/[^a-z0-9_-]/gi,'_')+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);return;}
if(a==='import'){document.getElementById('import-file').click();return;}
const action=a==='enter'?{type:'enter',lane:Number(el.dataset.lane)}:a==='play'?{type:'play',index:selected}:a==='end'?{type:'end'}:a==='service'?{type:'service',kind:el.dataset.kind}:a==='trade'?{type:'trade',index,sell:!!el.dataset.sell}:a==='rest'?{type:'rest',index,uid}:['buy','reward','event','target'].includes(a)?{type:a,index}:{type:a};
if(a==='rest'&&modal)closeModal();act(action);
}
document.addEventListener('click',handle);
modalRoot.addEventListener('pointerover',e=>{if(e.pointerType==='touch'||modal?.type!=='cargo'||placement)return;const el=e.target.closest('[data-a="cell"]');if(el)highlight(Number(el.dataset.x),Number(el.dataset.y));});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.matches('input,select,textarea'))return;if(e.key==='Escape'){e.preventDefault();modal?closeModal():state&&openModal('pause');return;}if(modal){if(e.key.toLowerCase()==='r'&&modal.type==='cargo'&&state.phase!=='battle'){e.preventDefault();rotation=(rotation+1)%4;renderModal();}if(e.key==='Tab'){const focusables=[...modalRoot.querySelectorAll('button:not(:disabled),a,input,select')],first=focusables[0],last=focusables.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}return;}if(state?.phase==='battle'&&!showWelcome){if(e.key.toLowerCase()==='l'){e.preventDefault();root.querySelector('.link-open')?.click();return;}if(/^[1-8]$/.test(e.key)){const idx=Number(e.key)-1;if(state.battle.hand[idx]){selected=idx;render();root.querySelector(`[data-index="${idx}"]`)?.scrollIntoView({block:'nearest',inline:'nearest'});}}if(e.key==='Enter'&&selected>=0&&e.target===document.body){e.preventDefault();act({type:'play',index:selected});}if(e.key.toLowerCase()==='e'&&e.target===document.body){e.preventDefault();act({type:'end'});}}});
document.getElementById('import-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;if(file.size>1000000){toast(t('badSave'));e.target.value='';return;}const raw=await file.text(),next=E.decode(raw);e.target.value='';if(!next){toast(t('badSave'));return;}clock();state=next;selected=-1;showWelcome=false;elapsed=savedTime(raw);save();closeModal();render();toast(t('saved'));});
window.addEventListener('boopland:languagechange',()=>{rememberStart();render();});document.addEventListener('visibilitychange',()=>{clock();if(document.hidden){if(state)save(true);audioContext?.suspend();}});window.addEventListener('pagehide',()=>{clock();if(state)save(true);});setInterval(()=>{clock();if(state&&!document.hidden)try{if(localStore().getItem(KEY)===published)localStore().setItem(KEY+'.time',String(Math.round(elapsed)));}catch{}},10000);
window.SkyApp=Object.freeze({snapshot:()=>state?E.copy(state):null,storageKey:KEY,elapsed:()=>elapsed});render();if(recovery)toast(t(recovery));
})();
