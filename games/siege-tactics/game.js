/* UI only. All commands and AI decisions are validated by the shared pure engine. */
(()=>{
  'use strict';
  const E=window.SiegeEngine,I=window.BooplandI18n,$=id=>document.getElementById(id),t=(k,v)=>I.t('siege.'+k,v),sideName=side=>t(side==='p'?'player':side==='a'?'enemy':'neutral');
  let backend;try{backend=localStorage;}catch{backend={getItem(){throw Error('unavailable');},setItem(){throw Error('unavailable');}};}
  const save=SiegeStorage.create(backend);let progress=save.read(),state=progress.state||E.create(0),selected=null,inspected=null,focusCell=27,aiTimer=null,fast=false,dialogKind=null,pendingAttack=null,finishedKey=null;
  const terrainNames={'.':'grass',f:'forest',h:'hill','~':'water','=':'bridge','#':'rock'};
  const art={
    i:'<circle cx="24" cy="13" r="5"/><path d="M17 12q7-7 14 0M19 20l-5 15h20l-5-15zM19 35l-3 7m13-7 3 7M14 25l-5 7m24-7 6 6M20 24h8"/>',
    t:'<path d="M9 29l4-9h23l4 9zM18 20v-8h13v8M30 14h13M10 30h28q6 5 0 10H10q-6-5 0-10z"/><circle cx="14" cy="35" r="2"/><circle cx="24" cy="35" r="2"/><circle cx="34" cy="35" r="2"/><path d="M15 25h18"/>',
    a:'<path d="M14 30l5-7 19-14 4 5-20 15-4 4M23 30l11 10M17 32 9 40M33 11l5 6"/><circle cx="19" cy="34" r="7"/><path d="M19 28v12m-6-6h12"/>'
  };
  const terrainArt={
    '.':'<path d="m8 37 2-5 2 5m24-25 2-4 1 5"/>',
    f:'<path d="m12 6-9 17h6l-7 10h20l-7-10h6zM12 33v9m23-32-8 17h6l-7 9h18l-7-9h6zM35 36v7M12 11l-.8 18m-4-8 3-2m3 8 3 2m15 1 3-4 3 4"/>',
    h:'<path d="m2 36 14-22 16 22M21 35 32 19l15 17M11 23l5 2 4-4M10 40h26"/>',
    '~':'<path d="M2 12q6-5 12 0t12 0 12 0 12 0M2 24q6-5 12 0t12 0 12 0 12 0M2 36q6-5 12 0t12 0 12 0 12 0"/>',
    '=':'<path d="M6 8h36v32H6zM6 14h36M6 20h36M6 26h36M6 32h36M10 5v38M38 5v38m-20-33 5 2m-5 5 8 1m-12 11 7 1m7 5 5 1"/>',
    '#':'<path d="m3 34 5-19 12-8 16 4 9 21-9 10H14zM8 15l16 8 12-12M24 23l-3 16M27 29l14 4"/>'
  };
  function svg(body,cls=''){return '<svg class="'+cls+'" viewBox="0 0 48 48" aria-hidden="true">'+body+'</svg>';}
  function make(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
  function btn(key,fn,cls){const b=make('button',t(key),cls);b.addEventListener('click',fn);return b;}
  function missionText(){const l=E.LEVELS[state.levelId];return t(l.mission,{max:l.limit,need:l.need,hold:l.hold});}
  function persist(){progress.state=state;save.write(progress);}
  function show(kind,title){pauseAI();dialogKind=kind;$('dialogTitle').textContent=title;$('dialogContent').replaceChildren();if(!$('dialog').open)$('dialog').showModal();return $('dialogContent');}
  function close(){if($('dialog').open)$('dialog').close();dialogKind=null;pendingAttack=null;scheduleAI();}
  function actionBar(parent,buttons){const row=make('div',undefined,'dialog-actions');buttons.forEach(b=>row.append(b));parent.append(row);}
  function start(levelId,difficulty){pauseAI();state=E.create(levelId,difficulty,(levelId+1)*9127);selected=null;inspected=null;finishedKey=null;fast=false;close();persist();render();}
  function campaigns(){
    const content=show('campaigns',t('selectCampaign'));
    const sketch=make('div');sketch.innerHTML='<svg class="cover-doodle" viewBox="0 0 540 80" aria-hidden="true"><path d="M15 64q70-26 135 0t135 0 135 0 105-8" fill="none" stroke-dasharray="4 4"/><path d="M42 57V12l31 7-31 10M465 58V11l31 8-31 10M207 53l18-29 21 29M272 53l19-32 21 32"/><path d="M115 50h38v16h-38zM125 50V39h18v11M141 42h22M369 50h38v16h-38zM379 50V39h18v11M395 42h22"/></svg>';content.append(sketch);
    const summary=make('div',undefined,'campaign-summary');summary.append(make('span',t('campaignProgress',{n:progress.unlocked,stars:progress.medals.reduce((a,b)=>a+b,0)})));
    const label=make('label',t('difficulty'),'difficulty'),select=make('select');select.id='difficultySelect';select.setAttribute('aria-label',t('difficulty'));E.DIFFICULTIES.forEach(d=>{const op=make('option',t(d));op.value=d;select.append(op);});select.value=state.difficulty;label.append(select);summary.append(label);content.append(summary);
    if(progress.state)actionBar(content,[btn('continue',()=>{close();render();},'primary')]);
    const grid=make('div',undefined,'campaign-grid');E.LEVELS.forEach((l,n)=>{
      const b=make('button',undefined,'campaign-card'+(n===state.levelId?' current':''));b.dataset.level=n;b.disabled=n>=progress.unlocked;
      b.append(make('span',t('campaignNumber',{n:n+1})),make('strong',t('level'+n)),make('span',b.disabled?t('locked'):'★'.repeat(progress.medals[n])+'☆'.repeat(3-progress.medals[n]),'stars'));
      b.addEventListener('click',()=>brief(n,select.value));grid.append(b);
    });content.append(grid);if(!save.available)content.append(make('p',t('noStorage'),'note'));
  }
  function brief(n,difficulty){const content=show('brief',t('campaignNumber',{n:n+1})+' · '+t('level'+n)),l=E.LEVELS[n];content.append(make('p',t(l.mission,{max:l.limit,need:l.need,hold:l.hold})),make('p',t('tip'+n),'tip'),make('p',t('selectHint')));actionBar(content,[btn('campaigns',campaigns),btn('start',()=>start(n,difficulty),'primary')]);}
  function help(){
    const content=show('help',t('rulesTitle')),wrap=make('div',undefined,'rules');for(let i=1;i<=8;i++)wrap.append(make('p',t('rules'+i)));content.append(wrap);
    const table=make('table',undefined,'help-table'),head=make('tr');['',t('move'),t('range'),t('ammo'),t('attackPower')].forEach(s=>head.append(make('th',s)));table.append(head);
    Object.entries(E.TYPES).forEach(([k,v])=>{const tr=make('tr');[t(k),v.move,v.min+'–'+v.max,v.ammo,v.attack.i+' / '+v.attack.t+' / '+v.attack.a].forEach(s=>tr.append(make('td',s)));table.append(tr);});content.append(table);actionBar(content,[btn('close',close,'primary')]);
  }
  function objective(){const content=show('objective',t('mission'));content.append(make('p',missionText()),make('p',t('tip'+state.levelId),'tip'));actionBar(content,[btn('close',close,'primary')]);}
  function restart(){const content=show('restart',t('restartTitle'));content.append(make('p',t('restartText')));actionBar(content,[btn('cancel',close),btn('restart',()=>start(state.levelId,state.difficulty),'primary')]);}
  function attackConfirm(id,target){const preview=E.preview(state,id,target);if(!preview)return;const content=show('attack',t('attackTitle'));pendingAttack={id,target};content.append(make('p',t(E.unit(state,id).type)+' → '+t(E.unit(state,target).type)),make('p',t('preview',preview),'tip'));actionBar(content,[btn('cancel',close),btn('attack',()=>{const a=pendingAttack;close();commit({type:'attack',id:a.id,target:a.target});},'primary')]);}
  function result(){
    const won=state.status==='won',content=show('result',t(won?'win':'lose'));
    content.append(make('div',won?'★'.repeat(E.medal(state))+'☆'.repeat(3-E.medal(state)):'↺','result-stamp'));
    content.append(make('p',t('reason_'+state.reason),'result-heading'));
    if(won)content.append(make('p',t('medal',{stars:E.medal(state)}),'result-heading'));
    if(won&&state.levelId===11)content.append(make('p',t('finished'),'tip'));
    const buttons=[btn('campaigns',campaigns),btn('restart',()=>start(state.levelId,state.difficulty))];
    if(won&&state.levelId<11)buttons.push(btn('next',()=>brief(state.levelId+1,state.difficulty),'primary'));actionBar(content,buttons);
  }
  function resize(){const box=document.querySelector('.board-space').getBoundingClientRect();const cell=Math.max(18,Math.floor(Math.min((box.width-2)/9,(box.height-10)/7,86)));$('board').style.setProperty('--cell',cell+'px');}
  function selectedHint(u){if(!u)return t(inspected?'inspectHint':'selectHint');if(u.side==='a')return t('enemyHint');if(u.acted)return t('spentHint');if(u.type==='a'&&u.moved)return t('artilleryHint');return t('moveHint');}
  function render(){
    document.title=t('title');const l=E.LEVELS[state.levelId],u=E.unit(state,selected),legal=E.actions(state),moves=u?E.reachable(state,u.id):[];
    $('battleName').textContent=String(state.levelId+1).padStart(2,'0')+' / '+t('level'+state.levelId);
    $('round').textContent=t('round',{n:state.round,max:l.limit});$('turn').textContent=t(state.status==='active'?(state.turn==='p'?'yourTurn':'enemyTurn'):(state.status==='won'?'win':'lose'));
    $('ready').textContent=t('ready',{n:state.units.filter(v=>v.side===state.turn&&!v.acted).length});
    $('objectiveShort').textContent=l.mission==='control'?t('holdProgress',{n:state.sites.filter(p=>!p.hq&&p.owner==='p').length,need:l.need,held:state.held,hold:l.hold}):t(l.mission+'Short',{max:l.limit})+' ↗';$('objectiveButton').setAttribute('aria-label',t('mission')+': '+missionText());
    const focusInside=$('board').contains(document.activeElement);$('board').replaceChildren();
    for(let y=0;y<7;y++)for(let x=0;x<9;x++){
      const index=y*9+x,tile=make('button'),code=E.terrain(state,x,y),occupant=E.at(state,x,y),site=E.siteAt(state,x,y),movable=moves.some(m=>m.x===x&&m.y===y),target=u&&occupant&&E.canFire(state,u,occupant);
      tile.className='tile '+terrainNames[code]+(occupant&&occupant.id===selected?' selected':'')+(movable?' reachable':'')+(target?' target':'');tile.dataset.x=x;tile.dataset.y=y;tile.tabIndex=index===focusCell?0:-1;
      let labelUnit=occupant?t('unitLabel',{side:sideName(occupant.side),type:t(occupant.type),hp:occupant.hp,ammo:occupant.ammo,ready:occupant.acted?t('wait'):t('ready',{n:1})}):t('empty');
      tile.setAttribute('aria-label',t('tileLabel',{col:x+1,row:y+1,terrain:t(terrainNames[code]),site:site?sideName(site.owner)+' '+t(site.hq?'hq':'site'):'',unit:labelUnit}));
      tile.innerHTML=svg(terrainArt[code],'terrain-art');
      if(site){const flag=make('span',site.hq?'⚑':'⚐','site-marker '+(site.owner||''));flag.setAttribute('aria-hidden','true');tile.append(flag);}
      if(occupant){const token=make('span',undefined,'unit '+occupant.side+(occupant.acted?' spent':''));token.innerHTML=svg(art[occupant.type]);tile.append(token);const hp=make('span',undefined,'health'+(occupant.side==='a'?' enemy':''));hp.innerHTML='<i></i>';hp.style.setProperty('--hp',occupant.hp*10+'%');hp.setAttribute('aria-hidden','true');tile.append(hp);const number=make('span',occupant.hp,'hp-number');number.setAttribute('aria-hidden','true');tile.append(number);}
      tile.addEventListener('focus',()=>{focusCell=index;});tile.addEventListener('click',()=>choose(x,y));$('board').append(tile);
    }
    if(focusInside)$('board').children[focusCell]?.focus({preventScroll:true});
    if(u){$('selectionName').textContent=sideName(u.side)+' · '+t(u.type);$('selectionStats').textContent=t('hp')+' '+u.hp+'/10 · '+t('ammo')+' '+u.ammo+'/'+E.TYPES[u.type].ammo+' · '+t('range')+' '+E.TYPES[u.type].min+'–'+E.TYPES[u.type].max;}
    else if(inspected){$('selectionName').textContent=t(terrainNames[E.terrain(state,inspected.x,inspected.y)]);const site=E.siteAt(state,inspected.x,inspected.y);$('selectionStats').textContent=site?sideName(site.owner)+' · '+t(site.hq?'hq':'site'):'';}
    else{$('selectionName').textContent=t('mission');$('selectionStats').textContent=t(state.difficulty);}
    $('hint').textContent=selectedHint(u);
    ['capture','supply','wait'].forEach(k=>{$(k+'Button').disabled=state.turn!=='p'||!legal.some(a=>a.type===k&&a.id===selected);});
    $('undoButton').disabled=state.turn!=='p'||!state.undo||state.status!=='active';$('endButton').disabled=state.status!=='active';$('endButton').textContent=t(state.turn==='a'?'skip':'end');
    $('saveStatus').textContent=save.available?t('saved'):'!';$('saveStatus').title=save.available?t('saved'):t('noStorage');
    const event=state.last||{key:'begin'};$('eventLog').textContent=t(event.key,{...event,side:sideName(event.side)});resize();
  }
  function choose(x,y){
    focusCell=y*9+x;const occupant=E.at(state,x,y),current=E.unit(state,selected);
    if(state.turn==='p'&&state.status==='active'&&current&&occupant&&E.canFire(state,current,occupant))return attackConfirm(current.id,occupant.id);
    if(state.turn==='p'&&state.status==='active'&&current&&!occupant&&E.reachable(state,current.id).some(p=>p.x===x&&p.y===y))return commit({type:'move',id:current.id,x,y});
    selected=occupant?.id||null;inspected={x,y};render();
  }
  function commit(action){
    const result=E.apply(state,action);if(!result.ok)return false;state=result.state;
    if(state.status==='won'){progress.unlocked=Math.max(progress.unlocked,Math.min(12,state.levelId+2));progress.medals[state.levelId]=Math.max(progress.medals[state.levelId],E.medal(state));}
    persist();render();
    if(state.status!=='active'){pauseAI();const key=state.levelId+state.status;if(finishedKey!==key){finishedKey=key;resultDialogSoon();}}else scheduleAI();return true;
  }
  function resultDialogSoon(){result();}
  function pauseAI(){if(aiTimer!==null)clearTimeout(aiTimer);aiTimer=null;}
  function scheduleAI(){pauseAI();if(state.status!=='active'||state.turn!=='a'||$('dialog').open||document.hidden)return;aiTimer=setTimeout(()=>{aiTimer=null;const action=E.chooseAI(state);commit(action);},fast?0:180);}
  $('board').addEventListener('keydown',event=>{const offsets={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1};if(Object.hasOwn(offsets,event.key)){event.preventDefault();focusCell=Math.max(0,Math.min(62,focusCell+offsets[event.key]));Array.from($('board').children).forEach((c,i)=>c.tabIndex=i===focusCell?0:-1);$('board').children[focusCell].focus();}});
  document.addEventListener('keydown',event=>{if($('dialog').open||['SELECT','INPUT'].includes(event.target.tagName)||event.ctrlKey||event.altKey||event.metaKey)return;if(event.key.toLowerCase()==='u'){event.preventDefault();$('undoButton').click();}if(event.key.toLowerCase()==='e'){event.preventDefault();$('endButton').click();}});
  $('campaignButton').addEventListener('click',campaigns);$('helpButton').addEventListener('click',help);$('objectiveButton').addEventListener('click',objective);$('restartButton').addEventListener('click',restart);$('closeDialog').addEventListener('click',close);
  $('dialog').addEventListener('cancel',()=>{dialogKind=null;pendingAttack=null;setTimeout(scheduleAI,0);});$('dialog').addEventListener('close',()=>scheduleAI());
  $('undoButton').addEventListener('click',()=>commit({type:'undo'}));['capture','supply','wait'].forEach(k=>$(k+'Button').addEventListener('click',()=>commit({type:k,id:selected})));
  $('endButton').addEventListener('click',()=>{if(state.turn==='a'){fast=true;scheduleAI();}else{selected=null;fast=false;commit({type:'end'});}});
  window.addEventListener('resize',resize);new ResizeObserver(resize).observe(document.querySelector('.board-space'));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseAI();persist();}else scheduleAI();});
  window.addEventListener('boopland:languagechange',()=>{render();if(dialogKind==='help')help();else if(dialogKind==='campaigns')campaigns();else if(dialogKind==='objective')objective();else if(dialogKind==='restart')restart();else if(dialogKind==='attack'&&pendingAttack)attackConfirm(pendingAttack.id,pendingAttack.target);else if(dialogKind==='result')result();else if(dialogKind==='brief')campaigns();});
  render();campaigns();
})();
