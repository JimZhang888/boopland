/* UI only. All commands and AI decisions are validated by the shared pure engine. */
(()=>{
  'use strict';
  const E=window.SiegeEngine,I=window.BooplandI18n,$=id=>document.getElementById(id),t=(k,v)=>I.t('siege.'+k,v),sideName=side=>t(side==='p'?'player':side==='a'?'enemy':'neutral');
  if (!window.BooplandProgress) return;
  const backend=window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next,other){
      const record=SiegeStorage.parse(JSON.stringify(other));
      next.unlocked=Math.max(next.unlocked,record.unlocked);
      next.medals=next.medals.map((value,i)=>Math.max(value,record.medals[i]));
    }
  });
  if (PaperTrial.active) {
    // Preserve the road network, starts and capture sites.
    for (const map of E.LEVELS) {
      const roll = PaperTrial.random(map.id);
      map.rows = map.rows.map((row, y) => [...row].map((tile, x) => {
        if (!'.hf'.includes(tile) || x < 2 || x > 6 ||
            map.sites.some(p => p.x === x && p.y === y)) return tile;
        const r = roll();
        return r < .16 ? 'f' : r < .30 ? 'h' : '.';
      }).join(''));
    }
  }
  const save=SiegeStorage.create(backend, PaperTrial.suffix);let progress=save.read(),state=progress.state||E.create(window.BooplandFeed?.pick(E.LEVELS.length) ?? 0),selected=null,inspected=null,focusCell=27,aiTimer=null,fast=false,dialogKind=null,pendingAttack=null,finishedKey=null;
  const terrainNames={'.':'grass',f:'forest',h:'hill','~':'water','=':'bridge','#':'rock'};

  const A=window.SiegeArt, dialog=$('dialog'), board=$('board');
  const number=n=>String(n+1).padStart(2,'0');
  let briefing, chosenDifficulty=state.difficulty;
  document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',A.icon(el.dataset.icon)));
  document.querySelector('#endButton').insertAdjacentHTML('beforeend',A.icon('next'));

  function make(tag,text,cls){
    const el=document.createElement(tag);
    if(text!==undefined)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  }
  function illustration(html,cls='illustration'){
    const el=make('span',undefined,cls);
    el.setAttribute('aria-hidden','true');
    el.innerHTML=html;
    return el;
  }
  function btn(key,fn,cls){
    const b=make('button',t(key),cls);
    b.addEventListener('click',fn);
    return b;
  }
  function missionText(n=state.levelId){
    const l=E.LEVELS[n];
    return t(l.mission,{max:l.limit,need:l.need,hold:l.hold});
  }
  function persist(){progress.state=state;save.write(progress);}
  function show(kind,title){
    pauseAI();
    dialogKind=dialog.dataset.kind=kind;
    $('dialogTitle').textContent=title;
    $('dialogContent').replaceChildren();
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    return $('dialogContent');
  }
  function close(){
    if(dialog.open)dialog.close();
    dialogKind=null;
    pendingAttack=null;
    scheduleAI();
  }
  function actionBar(parent,buttons){
    const row=make('div',undefined,'dialog-actions');
    row.append(...buttons);
    parent.append(row);
  }
  function start(levelId,difficulty){
    pauseAI();
    state=E.create(levelId,difficulty,(levelId+1)*9127);
    selected=inspected=finishedKey=null;
    chosenDifficulty=difficulty;
    fast=false;
    close();persist();render();
  }
  function campaigns(){
    const opening=!dialog.open||dialogKind!=='campaigns';
    const content=show('campaigns',t('selectCampaign'));
    const hero=make('div',undefined,'hero'), title=make('div',undefined,'masthead');
    title.append(make('strong',t('title')),make('small',t('subtitle')));
    hero.append(illustration(A.piece({type:'i',side:'p'}),'march'),title,illustration(A.piece({type:'i',side:'a'}),'march rival'));
    const summary=make('div',undefined,'campaign-summary');
    const heading=make('h3',t('selectCampaign'));
    heading.prepend(illustration('<img alt="" src="flag.webp">'));
    const score=make('span',t('campaignProgress',{n:progress.unlocked,stars:progress.medals.reduce((a,b)=>a+b,0)}),'score');
    const label=make('label',t('difficulty'),'difficulty'),select=make('select');
    select.id='difficultySelect';
    E.DIFFICULTIES.forEach(d=>{const op=make('option',t(d));op.value=d;select.append(op);});
    select.value=chosenDifficulty;
    select.addEventListener('change',()=>chosenDifficulty=select.value);
    label.append(select);
    summary.append(heading,score,label);
    const grid=make('div',undefined,'campaign-grid');
    E.LEVELS.forEach((l,n)=>{
      const b=make('button',undefined,'campaign-card'+(n===state.levelId?' current':''));
      b.dataset.level=n;
      b.disabled=!window.BooplandFeed && n>=progress.unlocked;
      const stars='★'.repeat(progress.medals[n])+'☆'.repeat(3-progress.medals[n]);
      const status=b.disabled?t('locked'):t('medal',{stars:progress.medals[n]});
      b.setAttribute('aria-label',[t('campaignNumber',{n:n+1}),t('level'+n),status].join(' · '));
      b.append(illustration(A.sprite(n)),make('span',number(n),'chapter'),make('strong',t('level'+n)));
      if(b.disabled)b.append(illustration(A.icon('lock'),'seal'));
      else b.append(make('span',stars,'stars'),illustration(A.icon('next'),'seal'));
      b.addEventListener('click',()=>brief(n,select.value));
      grid.append(b);
    });
    content.append(hero,summary,grid);
    if(opening){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    if(progress.state){
      const resume=btn('continue',()=>{close();render();},'primary');
      resume.append(make('span',number(state.levelId)+' · '+t('level'+state.levelId)),illustration(A.icon('next'),'arrow'));
      actionBar(content,[resume]);
    }
    if(!save.available)content.append(make('p',t('noStorage'),'note'));
  }
  function brief(n,difficulty){
    briefing={n,difficulty};
    const content=show('brief',t('campaignNumber',{n:n+1})+' · '+t('level'+n));
    const intro=make('div',undefined,'intro');
    intro.append(illustration(A.sprite(n)),make('strong',t('difficulty')+' · '+t(difficulty)),make('p',missionText(n)));
    content.append(intro,make('p',t('tip'+n),'tip'),make('p',t('selectHint')));
    actionBar(content,[btn('campaigns',campaigns),btn('start',()=>start(n,difficulty),'primary')]);
  }
  function help(){
    const content=show('help',t('rulesTitle')),wrap=make('div',undefined,'rules');
    PaperTrial.mount(content,'terrain');
    const table=make('table',undefined,'help-table'),head=make('tr');
    ['',t('move'),t('range'),t('ammo'),t('attackPower')].forEach(s=>head.append(make('th',s)));
    table.append(head);
    Object.entries(E.TYPES).forEach(([k,v])=>{
      const tr=make('tr');
      [t(k),v.move,v.min+'–'+v.max,v.ammo,v.attack.i+' / '+v.attack.t+' / '+v.attack.a].forEach(s=>tr.append(make('td',s)));
      tr.firstChild.prepend(illustration(A.piece({type:k,side:'p'})));
      table.append(tr);
    });
    for(let i=1;i<=8;i++){
      if(i===3)wrap.append(table);
      wrap.append(make('p',t('rules'+i)));
    }
    wrap.append(make('p',t('guardRule')));
    content.append(wrap);
    actionBar(content,[btn('close',close,'primary')]);
  }
  function objective(){
    const content=show('objective',t('mission'));
    content.append(illustration(A.sprite(state.levelId)),make('p',missionText()),make('p',t('tip'+state.levelId),'tip'));
    actionBar(content,[btn('close',close,'primary')]);
  }
  function restart(){
    const content=show('restart',t('restartTitle'));
    content.append(make('p',t('restartText')));
    actionBar(content,[btn('cancel',close),btn('restart',()=>start(state.levelId,state.difficulty),'primary')]);
  }
  function guardConfirm(){
    const u=E.unit(state,selected);
    if(!u||!E.actions(state).some(a=>a.id===selected&&a.type==='guard'))return;
    const content=show('guard',t('guard'));
    content.append(make('p',t('guardRule')));
    actionBar(content,[btn('close',close),btn('guard',()=>{close();commit({type:'guard',id:u.id});},'primary')]);
  }
  $('guardButton').onclick=guardConfirm;
  function attackConfirm(id,target){
    const preview=E.preview(state,id,target);
    if(!preview)return;
    const content=show('attack',t('attackTitle'));
    pendingAttack={id,target};
    const duel=make('div',undefined,'duel');
    for(const key of [id,target]){
      const u=E.unit(state,key),unit=make('div',sideName(u.side)+' · '+t(u.type));
      unit.prepend(illustration(A.piece(u)));
      duel.append(unit);
      if(key===id)duel.append(illustration(A.icon('next'),'arrow'));
    }
    content.append(duel,make('p',t('preview',preview),'tip'));
    actionBar(content,[btn('cancel',close),btn('attack',()=>{close();commit({type:'attack',id,target});},'primary')]);
  }
  function result(){
    const won=state.status==='won',content=show('result',t(won?'win':'lose'));
    content.append(illustration(won?A.sprite(11):A.sprite(0)));
    if(won)content.append(make('div','★'.repeat(E.medal(state))+'☆'.repeat(3-E.medal(state)),'result-stamp'));
    content.append(make('p',t('reason_'+state.reason),'result-heading'));
    if(won)content.append(make('p',t('medal',{stars:E.medal(state)}),'result-heading'));
    if(won&&state.levelId===11)content.append(make('p',t('finished'),'tip'));
    const buttons=[btn('campaigns',campaigns),btn('restart',()=>start(state.levelId,state.difficulty))];
    if(won&&state.levelId<11)buttons.push(btn('next',()=>brief(state.levelId+1,state.difficulty),'primary'));
    actionBar(content,buttons);
  }
  function drawBoard(u){
    const playable=state.turn==='p'&&state.status==='active';
    const moves=playable&&u?E.reachable(state,u.id):[];
    const focusInside=board.contains(document.activeElement);
    const tiles=document.createDocumentFragment();
    for(let y=0;y<7;y++)for(let x=0;x<9;x++){
      const index=y*9+x,tile=make('button'),code=E.terrain(state,x,y);
      const occupant=E.at(state,x,y),site=E.siteAt(state,x,y);
      const movable=moves.some(m=>m.x===x&&m.y===y);
      const target=playable&&u&&occupant&&E.canFire(state,u,occupant);
      // Preview the inspected enemy's firing lanes without changing turns.
      const threatened=playable && u?.side==='a' && occupant?.side!=='a' &&
        E.canFire({...state,turn:'a'}, {...u,acted:false,moved:false}, {x,y,side:'p'});
      tile.title=threatened?t('rangePreview'):'';
      const active=occupant?occupant.id===selected:!u&&inspected?.x===x&&inspected.y===y;
      tile.className='tile '+terrainNames[code]+(active?' selected':'')+(movable?' reachable':'')+(target?' target':'');
      tile.classList.toggle('in-range',!!threatened);
      tile.classList.toggle('watch',!!(u?.guard&&!occupant&&E.canFire(state,{...u,reacted:false},{x,y,side:'a'},true)));
      tile.dataset.x=x;tile.dataset.y=y;
      tile.tabIndex=index===focusCell?0:-1;
      const unit=occupant?t('unitLabel',{side:sideName(occupant.side),type:t(occupant.type),hp:occupant.hp,ammo:occupant.ammo,ready:occupant.acted?t('wait'):t('ready',{n:1})}):t('empty');
      const label=t('tileLabel',{col:x+1,row:y+1,terrain:t(terrainNames[code]),site:site?sideName(site.owner)+' '+t(site.hq?'hq':'site'):'',unit});
      tile.setAttribute('aria-label',label+(threatened?' · '+t('rangePreview'):'')+(movable?' · '+t('move'):target?' · '+t('attack'):''));
      tile.setAttribute('aria-pressed',String(!!active));
      const terrain=A.terrain(code,x,y);
      if(terrain)tile.append(illustration(terrain,'terrain-art'));
      if(site)tile.append(illustration(A.site(site),'site-marker '+(site.owner||'neutral')+(site.hq?' hq':'')));
      if(occupant){
        const token=illustration(A.piece(occupant),'unit '+occupant.side+(occupant.acted?' spent':''));
        const hp=illustration('<i></i><b>'+occupant.hp+'</b>','health '+occupant.side);
        hp.style.setProperty('--hp',occupant.hp*10+'%');
        if(occupant.guard)token.append(make('b','◎','sentry'));
        else if(occupant.acted)token.append(illustration(A.icon('check'),'done'));
        tile.append(token,hp);
      }
      tile.addEventListener('focus',()=>{focusCell=index;});
      tile.addEventListener('click',()=>choose(x,y));
      tiles.append(tile);
    }
    board.replaceChildren(tiles);
    if(focusInside)board.children[focusCell]?.focus({preventScroll:true});
  }
  function drawSelection(u,ready,legal){
    const stats=$('selectionStats'),portrait=document.querySelector('.portrait');
    stats.replaceChildren();
    let title,art,hint;
    if(u){
      const type=E.TYPES[u.type];
      title=sideName(u.side)+' · '+t(u.type);
      art=A.piece(u);
      for(const [key,icon,value] of [['hp','heart',u.hp+'/10'],['ammo','ammo',u.ammo+'/'+type.ammo],['range','range',type.min+'–'+type.max]]){
        const stat=make('span',value);
        stat.title=t(key);
        stat.prepend(illustration(A.icon(icon),'metric'),make('span',t(key),'metric-name'));
        stats.append(stat);
      }
      hint=u.side==='a'&&u.ammo>0?'rangePreview':u.side==='a'?'enemyHint':u.acted?'spentHint':u.moved?(u.type==='a'?'artilleryHint':'afterMove'):'moveHint';
    }else if(inspected){
      const {x,y}=inspected,code=E.terrain(state,x,y),site=E.siteAt(state,x,y);
      title=site?sideName(site.owner)+' · '+t(site.hq?'hq':'site'):t(terrainNames[code]);
      art=site?A.site(site):A.terrain(code);
      if(site)stats.textContent=t(terrainNames[code]);
      hint='inspectHint';
    }else{
      title=t('selectUnit');
      art=A.piece({type:'i',side:state.turn});
      hint=state.round>1?'chooseReady':'selectHint';
    }
    if(state.status!=='active'){
      title=t(state.status==='won'?'win':'lose');
      art=A.sprite(state.status==='won'?11:0);
      stats.replaceChildren();
      hint='reason_'+state.reason;
    }else if(!u&&!inspected&&(state.turn==='a'||!ready)){
      title=t(state.turn==='a'?'enemyTurn':'end');
      hint=null;
    }
    portrait.innerHTML=art;
    portrait.disabled=!u||!legal.some(a=>a.id===selected&&a.type==='guard');
    portrait.title=portrait.disabled?'':t('guardRule');
    if(!portrait.disabled){
      portrait.append(make('b','◎','sentry'));
      if(!u.moved||u.type==='i')hint='guardHint';
    }else if(u?.guard)hint='guardStatus';
    $('selectionName').textContent=title;
    $('hint').textContent=hint?t(hint):$('eventLog').textContent;
  }
  function render(){
    document.title=t('title');
    const l=E.LEVELS[state.levelId],u=E.unit(state,selected),legal=E.actions(state);
    const ready=state.units.filter(v=>v.side===state.turn&&!v.acted).length;
    $('levelNumber').textContent=number(state.levelId);
    $('battleName').textContent=t('level'+state.levelId);
    $('difficulty').textContent=t(state.difficulty);
    $('round').textContent=t('round',{n:state.round,max:l.limit});
    $('turn').textContent=t(state.status==='active'?(state.turn==='p'?'yourTurn':'enemyTurn'):(state.status==='won'?'win':'lose'));
    $('turn').dataset.side=state.turn;
    $('ready').textContent=state.status==='active'?t('ready',{n:ready}):'';
    $('objectiveShort').textContent=l.mission==='control'?t('holdProgress',{n:state.sites.filter(p=>!p.hq&&p.owner==='p').length,need:l.need,held:state.held,hold:l.hold}):t(l.mission+'Short',{max:l.limit});
    $('objectiveButton').setAttribute('aria-label',t('mission')+': '+missionText());
    const event=state.last||{key:'begin'};
    $('eventLog').textContent=t(event.key,{...event,side:sideName(event.side)});
    drawBoard(u);
    drawSelection(u,ready,legal);
    ['capture','supply','wait'].forEach(k=>{$(k+'Button').disabled=state.turn!=='p'||!legal.some(a=>a.type===k&&a.id===selected);});
    $('undoButton').disabled=state.turn!=='p'||!state.undo||state.status!=='active';
    $('endButton').disabled=state.status!=='active';
    $('endButton').firstElementChild.textContent=t(state.turn==='a'?'skip':'end');
    $('saveStatus').classList.toggle('unavailable',!save.available);
    $('saveStatus').textContent=save.available?(window.BooplandFeed?.saveNote ?? t('saved')):'!';
    $('saveStatus').title=save.available?(window.BooplandFeed?.saveNote ?? t('saved')):t('noStorage');
  }

  function choose(x,y){
    focusCell=y*9+x;const occupant=E.at(state,x,y),current=E.unit(state,selected);
    if(state.turn==='p'&&state.status==='active'&&current&&occupant&&E.canFire(state,current,occupant))return attackConfirm(current.id,occupant.id);
    if(state.turn==='p'&&state.status==='active'&&current&&!occupant&&E.reachable(state,current.id).some(p=>p.x===x&&p.y===y))return commit({type:'move',id:current.id,x,y});
    selected=occupant?.id||null;inspected={x,y};render();
  }
  function commit(action){
    const result=E.apply(state,action);if(!result.ok)return false;state=result.state;
    if(state.status==='won'){PaperTrial.win();progress.unlocked=Math.max(progress.unlocked,Math.min(12,state.levelId+2));progress.medals[state.levelId]=Math.max(progress.medals[state.levelId],E.medal(state));}
    persist();render();
    if(state.status!=='active'){pauseAI();const key=state.levelId+state.status;if(finishedKey!==key){finishedKey=key;resultDialogSoon();}}else scheduleAI();return true;
  }
  function resultDialogSoon(){result();}
  function pauseAI(){if(aiTimer!==null)clearTimeout(aiTimer);aiTimer=null;}
  function scheduleAI(){pauseAI();if(state.status!=='active'||state.turn!=='a'||$('dialog').open||document.hidden)return;aiTimer=setTimeout(()=>{aiTimer=null;const action=E.chooseAI(state);commit(action);},fast?0:180);}
  $('board').addEventListener('keydown',event=>{if(event.ctrlKey||event.metaKey||event.altKey)return;const offsets={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1};if(Object.hasOwn(offsets,event.key)){event.preventDefault();focusCell=Math.max(0,Math.min(62,focusCell+offsets[event.key]));Array.from($('board').children).forEach((c,i)=>c.tabIndex=i===focusCell?0:-1);$('board').children[focusCell].focus();}});
  document.addEventListener('keydown',event=>{if($('dialog').open||event.repeat||['SELECT','INPUT'].includes(event.target.tagName)||event.ctrlKey||event.altKey||event.metaKey)return;if(event.key.toLowerCase()==='g'){event.preventDefault();$('guardButton').click();}if(event.key.toLowerCase()==='u'){event.preventDefault();$('undoButton').click();}if(event.key.toLowerCase()==='e'){event.preventDefault();$('endButton').click();}});
  $('campaignButton').addEventListener('click',campaigns);$('helpButton').addEventListener('click',help);$('objectiveButton').addEventListener('click',objective);$('restartButton').addEventListener('click',restart);$('closeDialog').addEventListener('click',close);
  $('dialog').addEventListener('cancel',()=>{dialogKind=null;pendingAttack=null;setTimeout(scheduleAI,0);});$('dialog').addEventListener('close',()=>scheduleAI());
  $('undoButton').addEventListener('click',()=>commit({type:'undo'}));['capture','supply','wait'].forEach(k=>$(k+'Button').addEventListener('click',()=>commit({type:k,id:selected})));
  $('endButton').addEventListener('click',()=>{if(state.turn==='a'){fast=true;scheduleAI();}else{selected=inspected=null;fast=false;commit({type:'end'});}});

  document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseAI();persist();}else scheduleAI();});
  window.addEventListener('boopland:languagechange',()=>{render();if(dialogKind==='help')help();else if(dialogKind==='campaigns')campaigns();else if(dialogKind==='objective')objective();else if(dialogKind==='restart')restart();else if(dialogKind==='guard')guardConfirm();else if(dialogKind==='attack'&&pendingAttack)attackConfirm(pendingAttack.id,pendingAttack.target);else if(dialogKind==='result')result();else if(dialogKind==='brief')brief(briefing.n,briefing.difficulty);});
  render();
  if (window.BooplandFeed) brief(state.levelId,chosenDifficulty);
  else campaigns();
})();
