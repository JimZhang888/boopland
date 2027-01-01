(function(){
  'use strict';
  const E=PaperSpire,A=PaperArt,I=BooplandI18n,KEY='boopland-paper-spire-v1';
  const t=(key,values)=>I.t('paper-spire.'+key,values);
  const h=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $=id=>document.getElementById(id);
  let state=null,broken=false,storageOK=true,selected=null,target=0,rewardChoice=null,modalKind=null,modalChoice=null,toastTimer=null,lastFocus=null;
  try {const raw=(window.BooplandStorage ?? localStorage).getItem(KEY);if(raw){state=E.restore(raw);broken=!state;}}catch{storageOK=false;}
  const hadSave=!!state;
  if(!state)state=E.createGame('PAPER-'+(Date.now()%1000000));
  function name(c){return t('card_'+c.id)+(c.up?' +':'');}
  function effects(c,live=false){const d=E.getCard(c.id),values=live?E.previewCard(state,c,target):d.effects.map(e=>[e[0],E.cardValue(c,e)]);return values.map(e=>t('effect_'+e[0],{n:e[1]})).concat(d.target==='all'?[t('effect_all')]:[]).concat(d.exhaust?[t('effect_exhaust')]:[]).join(' ');}
  function save(){try{(window.BooplandStorage ?? localStorage).setItem(KEY,E.serialize(state));storageOK=true;}catch{storageOK=false;}$('save-status').textContent=t(storageOK?'saved':'noSave');}
  function toast(text){clearTimeout(toastTimer);$('toast').textContent=text;$('save-status').textContent=text;$('save-status').classList.add('feedback');toastTimer=setTimeout(()=>{$('save-status').textContent=t(storageOK?'saved':'noSave');$('save-status').classList.remove('feedback');},2400);}
  function act(action){
    const prev=state.phase,card=action.type==='play'?state.deck.find(c=>c.uid===action.uid):null;
    const previousHP=state.battle?.enemies.map(e=>e.hp);
    const result=E.dispatch(state,action);
    if(!result.ok){toast(t(result.error==='energy'?'notEnough':'choose'));return false;}
    selected=state.phase==='battle'&&action.type==='endTurn'?(action.keep??null):null;rewardChoice=null;
    if(state.phase==='battle'&&!state.battle.enemies[target]?.hp)target=state.battle.enemies.findIndex(e=>e.hp>0);
    if(prev!==state.phase)target=0;
    save();render();
    if(prev==='battle'&&state.phase==='battle'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const respond=(el,x)=>el?.animate([
        {transform:'translateX(0)'},{transform:`translateX(${x}px) rotate(${x/4}deg)`},{transform:'translateX(0)'}
      ],{duration:240,easing:'ease-out'});
      if(card||action.type==='endTurn')respond(document.querySelector('.player .fighter-art'),card?7:-5);
      state.battle.enemies.forEach((e,i)=>{
        if(e.hp<previousHP[i])respond(document.querySelector(`.enemy[data-value="${i}"] .fighter-art`),8);
      });
    }
    if(card&&state.phase==='battle')toast(t('played',{card:name(card)}));
    if(state.phase==='reward'&&prev!=='reward')toast(t('victory'));
    return true;
  }
  function cardHTML(c,options={}){
    const d=E.getCard(c.id),sel=options.selected,tag=options.action?'button':'article';
    const unaffordable=options.hand&&state.player.energy<d.cost;
    return `<${tag} class="card ${d.type}${sel?' selected':''}${unaffordable?' unaffordable':''}${c.up?' upgraded':''}" ${options.action?`data-action="${options.action}" data-value="${options.value??c.uid}" aria-pressed="${!!sel}"`:''} aria-label="${h(name(c)+'. '+t('energy')+' '+d.cost+'. '+effects(c,options.hand))}">
      <div class="card-heading"><span class="cost" title="${h(t('energy'))}">${d.cost}</span><strong>${h(name(c))}</strong></div>
      <div class="card-art">${A.card(c.id,d.type)}<span>${h(t(d.type))}</span></div>
      <p>${h(effects(c,options.hand))}</p>${options.caption?`<small>${h(options.caption)}</small>`:''}</${tag}>`;
  }
  function statuses(entity){return E.STATUS.filter(k=>entity.status[k]).map(k=>`<span class="status-chip ${k}">${h(t(k))} ${entity.status[k]}</span>`).join('');}
  function renderHeader(){
    document.title=t('title');$('chapter').textContent=t('act',{n:state.act+1})+' · '+t('act_'+state.act);
    const p=state.player;
    $('statusbar').innerHTML=`<span class="health-stat" title="${h(t('health'))}">${A.icon('heal')} <strong>${p.hp}/${p.maxHp}</strong><span class="mini-health"><i style="width:${p.hp/p.maxHp*100}%"></i></span></span><span title="${h(t('gold'))}">${A.icon('gold')} ${p.gold}</span><span title="${h(t('energy'))}">${A.icon('lantern')} ${state.phase==='battle'?p.energy:'—'}</span><span class="floor-label">${h(t('floor',{n:state.row+1}))}</span>`;
    $('save-status').textContent=t(storageOK?'saved':'noSave');
  }
  function routeSVG(vertical,legal){
    const x=r=>6.25+r*12.5,y=l=>20+l*30;
    const point=n=>vertical?[y(n.lane),x(n.row)]:[x(n.row),y(n.lane)];
    let paths='', highlights='';
    for(let r=0;r<7;r++)for(const n of state.maps[state.act][r])for(const next of state.maps[state.act][r+1]){
      if(next.type!=='boss'&&Math.abs(next.lane-n.lane)>1)continue;
      const [ax,ay]=point(n),[bx,by]=point(next);
      const done=state.history.some(v=>v.act===state.act&&v.row===r&&v.lane===n.lane)&&state.history.some(v=>v.act===state.act&&v.row===r+1&&v.lane===next.lane);
      const reachable=r===state.row&&n.lane===state.lane&&legal.includes(next);
      const mid=vertical?(ay+by)/2:(ax+bx)/2;
      const controls=vertical?`${ax} ${mid} ${bx} ${mid}`:`${mid} ${ay} ${mid} ${by}`;
      const line=`<path d="M${ax} ${ay} C${controls} ${bx} ${by}" class="${done?'walked':reachable?'reachable':''}"/>`;
      if(done||reachable)highlights+=line;
      else paths+=line;
    }
    return `<svg class="route-lines ${vertical?'vertical':'horizontal'}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${paths}${highlights}</svg>`;
  }
  function renderMap(){
    const legal=E.legalNodes(state);
    $('stage').innerHTML=`<section class="map-page act-${state.act}"><div class="stage-heading"><div><span class="eyebrow">${h(t('act_'+state.act))}</span><h1>${h(t('choosePath'))}</h1></div><span class="chapter-seal">${A.icon('compass')}${state.act+1}<small>/ 3</small></span></div><p class="route-hint">${h(t('routeHint'))}</p><div class="route-map">${routeSVG(false,legal)}${routeSVG(true,legal)}${state.maps[state.act].flat().map(n=>{
      const available=legal.some(v=>v.row===n.row&&v.lane===n.lane),done=state.history.some(v=>v.act===state.act&&v.row===n.row&&v.lane===n.lane);
      return `<button class="map-node ${n.type}${available?' available':''}${done?' visited':''}" style="--rx:${6.25+n.row*12.5}%;--ly:${20+n.lane*30}%" data-action="enter" data-value="${n.lane}" ${available?'':'disabled'} aria-label="${h(t('floor',{n:n.row+1})+' · '+t(n.type))}" title="${h(t(n.type))}">${A.icon(n.type==='combat'?'attack':n.type)}<span class="node-number">${done?'✓':n.row+1}</span></button>`;
    }).join('')}</div><div class="map-legend">${['combat','elite','camp','shop','event','boss'].map(k=>`<span>${A.icon(k==='combat'?'attack':k)}${h(t(k))}</span>`).join('')}</div></section>`;
  }
  function intent(e){const parts=[];if(e.intent.hits)parts.push(t('intent_attack',{n:E.intentDamage(state,e),h:e.intent.hits}));for(const k of ['block','weak','poison','strength'])if(e.intent[k])parts.push(t('intent_'+k,{n:e.intent[k]}));return parts.join(' · ');}
  function foldButton(energy){
    return `<button class="fold-turn" data-action="fold" aria-keyshortcuts="B" title="${h(t('foldRule'))}" ${energy<1?'disabled':''}>${h(t('foldKeep'))} · 1 ${A.icon('lantern')}</button>`;
  }
  function foldChoice(){
    const chosen=state.deck.find(c=>c.uid===selected);
    if(!chosen||state.player.energy<1||!state.battle.hand.includes(selected))return;
    openModal(t('foldKeep'),
      `<div class="fold-choice">${cardHTML(chosen)}<p>${h(t('foldRule'))}</p></div>`,
      `<button data-modal="close">${h(t('cancel'))}</button><button class="primary" data-modal="keep-end">${h(t('endTurn'))}</button>`,'fold');
  }
  function renderBattle(){
    const focus=$('stage').contains(document.activeElement)?document.activeElement.closest('[data-action]'):null;
    const focusSelector=focus?`[data-action="${CSS.escape(focus.dataset.action)}"]${focus.hasAttribute('data-value')?`[data-value="${CSS.escape(focus.dataset.value)}"]`:''}`:null;
    const scroll=$('hand')?.scrollLeft||0,b=state.battle,p=state.player;
    const chosen=state.deck.find(c=>c.uid===selected),can=selected!==null&&!E.canPlay(state,selected,target);
    $('stage').innerHTML=`<section class="battle-page"><div class="battle-top"><span>${h(t('turn',{n:b.turn}))}</span><div class="pile-counts">${['draw','discard','exhaust'].map(k=>`<button data-action="pile" data-value="${k}" title="${h(t(k))}">${h(t(k))} <b>${b[k].length}</b></button>`).join('')}</div></div><div class="arena act-${state.act}"><div class="fighter player"><div class="fighter-art">${A.actor('player')}</div><div class="block-value">${A.icon('skill')} ${p.block}</div><div class="status-list">${statuses(p)}</div></div><div class="opponents">${b.enemies.map((e,i)=>`<button class="fighter enemy ${i===target?'targeted':''}${e.hp<=0?' defeated':''}" data-action="target" data-value="${i}" ${e.hp<=0?'disabled':''} aria-label="${h(t('enemy_'+e.key)+', '+t('health')+' '+e.hp+', '+intent(e))}" aria-pressed="${i===target}"><div class="intent ${e.intent.hits?'danger':''}">${e.hp>0?h(intent(e)):'✓'}</div><div class="fighter-art">${A.actor(e.key)}</div><span class="enemy-name">${h(t('enemy_'+e.key))}</span><div class="enemy-meter"><i style="width:${e.hp/e.maxHp*100}%"></i><span>${e.hp}/${e.maxHp}${e.block?' · ◇ '+e.block:''}</span></div><div class="status-list">${statuses(e)}</div></button>`).join('')}</div></div><div class="hand-area"><div class="hand-caption"><span>${h(chosen?(E.getCard(chosen.id).target==='enemy'?t('selectTarget'):name(chosen)):t('selectCard'))}</span>${chosen?foldButton(p.energy):''}<strong class="energy-orb">${A.icon('lantern')} ${p.energy}</strong></div><div id="hand" class="hand">${b.hand.map(uid=>cardHTML(state.deck.find(c=>c.uid===uid),{action:'select',hand:true,selected:uid===selected})).join('')}</div></div><div class="battle-controls"><div class="player-resources"><span title="${h(t('health'))}">${A.icon('heal')} ${p.hp}</span><span title="${h(t('block'))}">${A.icon('skill')} ${p.block}</span></div><button class="primary" data-action="play" ${can?'':'disabled'}>${h(chosen&&p.energy<E.getCard(chosen.id).cost?t('notEnough'):t('play'))}</button><button data-action="endTurn">${h(t('endTurn'))}</button></div></section>`;
    $('hand').scrollLeft=scroll;
    if(focusSelector)$('stage').querySelector(focusSelector+':not(:disabled)')?.focus({preventScroll:true});
  }
  function renderReward(){const r=state.reward,previous=document.querySelector('.reward-cards');
    const scroll={left:previous?.scrollLeft||0,top:previous?.scrollTop||0};
    $('stage').innerHTML=`<section class="reward-page"><div class="stage-heading"><div><span class="eyebrow">${h(t('victory'))}</span><h1>${h(t('reward'))}</h1></div><div class="heading-icon">${r.relic?A.relic(r.relic):A.icon('gold')}</div></div><p>${h(t('rewardText',{gold:r.gold}))}</p>${r.relic?`<div class="relic-found"><strong>${h(t('obtained',{name:t('relic_'+r.relic)}))}</strong><span>${h(t('relicText_'+r.relic))}</span></div>`:''}<div class="reward-cards">${r.cards.map((id,index)=>cardHTML({id,up:false},{action:'rewardSelect',value:index,selected:rewardChoice===index})).join('')}</div><div class="page-actions"><button data-action="skipReward">${h(t('skip'))}</button><button class="primary" data-action="takeReward" ${rewardChoice===null?'disabled':''}>${h(t('chooseCard'))}</button></div></section>`;
    document.querySelector('.reward-cards').scrollTo(scroll);
  }
  function renderPlace(){const phase=state.phase;
    const eventLabel=(id,i)=>t(id===2&&i===0&&state.relics.length===E.RELICS.length?'fullRelicTrade':'eventChoice_'+id+'_'+i);
    if(phase==='shop'){
      const sh=state.shop;
      $('stage').innerHTML=`<section class="place-page shop-page"><div class="place-intro"><div class="place-art">${A.scene('shop')}</div><div><h1>${h(t('shop'))}</h1><p>${h(t('shopText'))}</p></div></div><div class="shop-stock">${sh.cards.map((item,i)=>`<div class="shop-item">${cardHTML({id:item.id,up:false})}<button class="buy-card" data-action="buyCard" data-value="${i}" ${item.sold||state.player.gold<item.cost?'disabled':''}>${h(t(item.sold?'sold':'buy',{n:item.cost}))}</button></div>`).join('')}<div class="shop-relic"><div>${A.relic(sh.relic)}<strong>${h(sh.relic?t('relic_'+sh.relic):t('empty'))}</strong></div><p>${h(sh.relic?t('relicText_'+sh.relic):'')}</p><button data-action="buyRelic" ${sh.relicSold||!sh.relic||state.player.gold<85?'disabled':''}>${h(t(sh.relicSold?'sold':'buy',{n:85}))}</button></div></div><div class="page-actions"><button data-action="remove" ${sh.removed||state.player.gold<50||state.deck.length<=5?'disabled':''}>${h(t('remove'))}</button><button class="primary" data-action="leave">${h(t('leave'))}</button></div></section>`;
    }else{
      const isCamp=phase==='camp',id=state.event?.id;
      $('stage').innerHTML=`<section class="place-page quiet-page"><div class="quiet-scene">${A.scene(isCamp?'camp':'event')}</div><div class="place-copy"><span class="eyebrow">${h(t('act_'+state.act))}</span><h1>${h(t(isCamp?'camp':'event'))}</h1><p>${h(t(isCamp?'campText':'event_'+id))}</p></div><div class="choice-buttons">${isCamp?`<button class="primary" data-action="rest">${h(t('rest',{n:Math.ceil(state.player.maxHp*.32)}))}</button><button data-action="upgrade" ${state.deck.every(c=>c.up)?'disabled':''}>${h(t('upgrade'))}</button>`:[0,1].map(i=>`<button data-action="eventChoice" data-value="${i}" class="${i===0?'primary':''}" ${id===2&&i===0&&state.player.hp<=10||id===3&&i===1&&state.player.hp<=8||id===1&&i===0&&state.deck.length<=5?'disabled':''}>${h(eventLabel(id,i))}</button>`).join('')}</div></section>`;
    }
  }
  function renderEnd(){const won=state.phase==='won';$('stage').innerHTML=`<section class="end-page"><img src="illustrations/${won?'won':'lost'}.webp?art=96313a39fa96" alt=""/><div class="end-copy"><div class="chapter-lights" aria-hidden="true">${A.icon('lantern').repeat(state.stats.bosses)}</div><span class="eyebrow">${h(t('defeats',{n:state.stats.bosses}))}</span><h1>${h(t(won?'won':'lost'))}</h1><p>${h(t(won?'wonText':'lostText'))}</p><p class="run-stats">${h(t('stats',{b:state.stats.battles,t:state.stats.turns,p:state.stats.played}))}</p><small>${h(t('seedShow',{seed:state.seed}))}</small></div><div class="page-actions"><button class="primary" data-action="restart">${h(t('restart'))}</button></div></section>`;}
  function render(){renderHeader();if(state.phase==='map')renderMap();else if(state.phase==='battle')renderBattle();else if(state.phase==='reward')renderReward();else if(['won','lost'].includes(state.phase))renderEnd();else renderPlace();I.apply();}
  function openModal(title,body,footer,kind){
    if($('modal').hidden)lastFocus=document.activeElement;
    modalKind=kind;$('modal').hidden=false;
    $('modal').innerHTML=`<section class="modal-sheet" data-kind="${kind}" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header class="modal-header"><h2 id="modal-title">${h(title)}</h2>${kind==='welcome'?'':`<button class="icon-button" data-modal="close" aria-label="${h(t('close'))}">×</button>`}</header><div class="modal-body">${body}</div><footer class="modal-footer">${footer}</footer></section>`;
    $('stage').inert=true;$('deck-button').disabled=true;$('help-button').disabled=true;$('new-button').disabled=true;
    requestAnimationFrame(()=>($('modal').querySelector('.modal-footer .primary')||$('modal').querySelector('button'))?.focus());
  }
  function closeModal(){modalKind=null;modalChoice=null;$('modal').hidden=true;$('modal').innerHTML='';$('stage').inert=false;$('deck-button').disabled=false;$('help-button').disabled=false;$('new-button').disabled=false;if(lastFocus?.isConnected)lastFocus.focus();}
  function guide(first=false){
    const rules = numbers => numbers.map(n => `<li>${h(t('guide'+n))}</li>`).join('');
    const instructions = first
      ? `<p>${h(t('guide1'))}</p><details class="guide-details"><summary>${h(t('rules'))}</summary><ol class="guide-list" start="2">${rules([2,3,4,5,6])}</ol><p>${h(t('foldRule'))}</p></details>`
      : `<ol class="guide-list">${rules([1,2,3,4,5,6])}</ol><p>${h(t('foldRule'))}</p>`;
    const seedField = first ? `<label class="seed-field">${h(t('seed'))}<input id="seed-input" type="text" maxlength="40" value="${h(state.seed)}"/><small>${h(t('seedLabel'))}</small></label>` : '';
    const body = `<div class="guide-spread"><figure class="guide-plate"><img class="guide-cover" src="cover-play.webp?art=96313a39fa96" alt=""/><figcaption>${h(t('subtitle'))}</figcaption></figure><div class="guide-copy"><p class="guide-lead">${h(t('guideLead'))}</p>${instructions}${seedField}</div></div>`;
    openModal(t(first?'title':'rules'),body,`<button class="primary" data-modal="${first?'start':'close'}">${h(t(first?'start':'close'))}</button>`,first?'welcome':'guide');
  }
  function newJourney(){openModal(t('newRun'),`<p>${h(t('newConfirm'))}</p><label class="seed-field">${h(t('seed'))}<input id="seed-input" type="text" maxlength="40" value="${h(state.seed)}"/><small>${h(t('seedLabel'))}</small></label>`,`<button data-modal="close">${h(t('cancel'))}</button><button class="primary" data-modal="start">${h(t('start'))}</button>`,'new');}
  function deckModal(kind='deck'){
    modalChoice=null;
    const chooser=['upgrade','remove','freeRemove'].includes(kind),cards=kind==='collection'?E.CARDS.map(c=>({id:c.id,up:false})):state.deck;
    let body='';
    if(kind==='relics')body=`<div class="relic-list">${state.relics.map(id=>`<article>${A.relic(id)}<div><strong>${h(t('relic_'+id))}</strong><p>${h(t('relicText_'+id))}</p></div></article>`).join('')}</div>`;
    else body=`${chooser?`<p>${h(t(kind==='upgrade'?'upgradeText':'removeText'))}</p>`:''}<div class="deck-grid">${cards.filter(c=>kind!=='upgrade'||!c.up).map(c=>cardHTML(c,chooser?{action:'modalCard',value:c.uid,caption:kind==='upgrade'?t('upgradeHint')+': '+effects({...c,up:true}):''}:{})).join('')}</div>`;
    if(!chooser)body=`<nav class="modal-tabs">${['deck','relics','collection'].map(k=>`<button data-modal="tab" data-value="${k}" class="${k===kind?'active':''}">${h(t(k))}${k==='deck'?' '+state.deck.length:k==='relics'?' '+state.relics.length:''}</button>`).join('')}</nav>`+body;
    const footer=chooser?`<button data-modal="close">${h(t('cancel'))}</button><button id="confirm-card" class="primary" data-modal="confirmCard" disabled>${h(t('confirm'))}</button>`:`<span class="seed-caption">${h(t('seedShow',{seed:state.seed}))}</span><button class="primary" data-modal="close">${h(t('close'))}</button>`;
    openModal(t(kind==='freeRemove'?'remove':kind),body,footer,kind);
  }
  function pileModal(kind){const cards=state.battle[kind].map(uid=>state.deck.find(c=>c.uid===uid)).sort((a,b)=>a.id.localeCompare(b.id));openModal(t(kind),cards.length?`<div class="deck-grid">${cards.map(c=>cardHTML(c)).join('')}</div>`:`<p>${h(t('empty'))}</p>`,`<button class="primary" data-modal="close">${h(t('close'))}</button>`,'pile');}
  $('stage').addEventListener('click',event=>{
    const button=event.target.closest('[data-action]');if(!button||button.disabled)return;
    const action=button.dataset.action,value=Number(button.dataset.value);
    if(action==='enter')act({type:'enter',lane:value});
    if(action==='select'){selected=value;renderBattle();}
    if(action==='target'){target=value;renderBattle();}
    if(action==='play'&&selected!==null)act({type:'play',uid:selected,target});
    if(action==='fold')foldChoice();
    if(action==='endTurn')act({type:'endTurn'});
    if(action==='rewardSelect'){rewardChoice=value;renderReward();}
    if(action==='takeReward'&&rewardChoice!==null)act({type:'reward',index:rewardChoice});
    if(action==='skipReward')act({type:'reward',index:-1});
    if(action==='rest')act({type:'rest'});
    if(action==='upgrade')deckModal('upgrade');
    if(action==='remove')deckModal('remove');
    if(action==='eventChoice'){if(state.event.id===1&&value===0)deckModal('freeRemove');else act({type:'event',choice:value});}
    if(action==='buyCard')act({type:'buy',index:value,kind:'card'});
    if(action==='buyRelic')act({type:'buy',kind:'relic'});
    if(action==='leave')act({type:'leave'});
    if(action==='pile')pileModal(button.dataset.value);
    if(action==='restart')newJourney();
  });
  $('modal').addEventListener('click',event=>{
    const card=event.target.closest('[data-action="modalCard"]');
    if(card){modalChoice=Number(card.dataset.value);$('modal').querySelectorAll('[data-action="modalCard"]').forEach(n=>{n.classList.toggle('selected',n===card);n.setAttribute('aria-pressed',String(n===card));});$('confirm-card').disabled=false;return;}
    const b=event.target.closest('[data-modal]');if(!b||b.disabled)return;
    if(b.dataset.modal==='keep-end'&&modalKind==='fold'){closeModal();act({type:'endTurn',keep:selected});}
    if(b.dataset.modal==='close')closeModal();
    if(b.dataset.modal==='tab')deckModal(b.dataset.value);
    if(b.dataset.modal==='start'){
      const seed=$('seed-input')?.value.trim()||'PAPER-'+(Date.now()%1000000);
      state=E.createGame(seed);selected=null;target=0;closeModal();save();render();if(broken){toast(t('corrupt'));broken=false;}
    }
    if(b.dataset.modal==='confirmCard'&&modalChoice!==null){const kind=modalKind,uid=modalChoice;closeModal();act(kind==='upgrade'?{type:'upgrade',uid}:kind==='remove'?{type:'remove',uid}:{type:'event',choice:0,uid});}
  });
  $('deck-button').addEventListener('click',()=>deckModal());$('help-button').addEventListener('click',()=>guide());$('new-button').addEventListener('click',newJourney);
  document.addEventListener('keydown',event=>{
    if(!$('modal').hidden){
      if(event.key==='Escape'&&modalKind!=='welcome'){closeModal();return;}
      if(event.key==='Tab'){
        const focusable=[...document.querySelectorAll('#modal button:not([disabled]),#modal summary,#modal input,.back')].filter(n=>n.getClientRects().length);
        const i=focusable.indexOf(document.activeElement);if(event.shiftKey&&i<=0){focusable.at(-1)?.focus();event.preventDefault();}else if(!event.shiftKey&&i===focusable.length-1){focusable[0]?.focus();event.preventDefault();}
      }return;
    }
    if(state.phase!=='battle'||event.repeat||event.ctrlKey||event.altKey||event.metaKey||/INPUT|TEXTAREA|SELECT/.test(event.target.tagName))return;
    if(event.key.toLowerCase()==='b'){event.preventDefault();foldChoice();}
    if(/^[1-9]$/.test(event.key)){event.preventDefault();selected=state.battle.hand[Number(event.key)-1]??null;document.activeElement?.blur?.();renderBattle();}
    if(event.key==='Enter'&&event.target===document.body&&selected!==null&&!E.canPlay(state,selected,target)){event.preventDefault();act({type:'play',uid:selected,target});}
  });
  window.addEventListener('boopland:languagechange',()=>{const kind=modalKind;render();if(kind==='welcome')guide(true);else if(kind==='guide')guide();else if(kind==='new')newJourney();else if(kind==='fold')foldChoice();else if(kind&&kind!=='pile')deckModal(kind);else if(kind)closeModal();});
  window.PaperSpireApp=Object.freeze({snapshot:()=>E.clone(state),storageKey:KEY});
  render();if(!hadSave)guide(true);
})();
