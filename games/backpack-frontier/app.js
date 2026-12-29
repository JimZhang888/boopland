(() => {
  'use strict';
  const localStore = () => window.BooplandStorage ?? localStorage;
  const E=window.Frontier,A=window.FrontierArt,I=window.BooplandI18n,KEY='boopland-backpack-frontier-v1';
  I.register('backpack-frontier',window.FrontierTexts);
  const $=id=>document.getElementById(id),t=(key,values)=>I.t('backpack-frontier.'+key,values),name=type=>t('item_'+type);
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=n=>Number(n.toFixed(2)).toString();
  let raw=null,storageOK=true;
  try {raw=localStore().getItem(KEY);}catch{storageOK=false;}
  const requestedSeed=new URL(location.href).searchParams.get('seed');
  const loaded=E.restore(raw,requestedSeed||Date.now());
  let state=loaded.state,selected=null,rotation=0,noticeKey=loaded.recovered?'recovered':storageOK?'saved':'saveUnavailable',noticeValues={},noticeError=loaded.recovered;
  let modalKind=null,modalData=null,lastFocus=null,replay=null,frameRequest=0,lastFrame=0,pointerCell=null;
  const colors={weapon:'#f4d5b8',armor:'#dbe6c5',food:'#f7e5ad',tool:'#cfe1db'};
  const mutateSave=()=>{try{localStore().setItem(KEY,E.serialize(state));}catch{storageOK=false;noticeKey='saveUnavailable';noticeError=true;}};
  function notify(key,values={},error=false){noticeKey=key;noticeValues=values;noticeError=error;renderNotice();}
  function renderNotice(){$('notice').textContent=t(noticeKey,noticeValues);$('notice').classList.toggle('error',noticeError);$('notice').title=t(noticeKey,noticeValues);}
  function effectText(effect,amount){return t('effect_'+effect,{n:fmt(effect==='haste'||effect==='crit'?amount*100:amount)});}
  function statLines(d){
    const s=d.stats||d,parts=[];
    for(const key of ['damage','cooldown','cost','hp','shield','regen','capacity','poison','reflect'])if(s[key])parts.push(t(key,{n:fmt(s[key])}));
    if(s.heal)parts.push(t('healing',{n:fmt(s.heal),p:s.period}));
    if(s.cleanse)parts.push(t('cleanse'));
    for(const key of ['crit','pierce'])if(s[key])parts.push(t(key,{n:fmt(s[key]*100)}));
    return parts;
  }
  function itemDescription(type){const d=E.ITEMS[type],parts=statLines(d);if(d.effect)parts.push(t('starRule',{target:t(d.target),effect:effectText(d.effect,d.amount)}));return parts.join(' · ');}
  function footprintSize(type){return t('footprintSize',{n:E.ITEMS[type].shape.length});}
  function shapePreview(type,rot=0,showStars=false){
    const {cells,stars}=E.geometry(type,rot),visibleStars=showStars?stars:[];
    const xs=[...cells,...visibleStars].map(([x])=>x),ys=[...cells,...visibleStars].map(([,y])=>y);
    const width=Math.max(...xs)-Math.min(...xs)+1,height=Math.max(...ys)-Math.min(...ys)+1;
    const size=Math.max(3,width,height)*20+2;
    const viewBox=[(Math.min(...xs)+width/2)*20-size/2,(Math.min(...ys)+height/2)*20-size/2,size,size];
    return '<svg class="shape-preview" viewBox="'+viewBox.join(' ')+'" aria-hidden="true">'+cells.map(([x,y])=>'<rect x="'+x*20+'" y="'+y*20+'" width="18" height="18" rx="2" fill="'+colors[E.ITEMS[type].tag]+'" stroke="#657658"/>').join('')+visibleStars.map(([x,y])=>'<text x="'+(x*20+9)+'" y="'+(y*20+15)+'" text-anchor="middle" font-size="16" fill="#926d2d">★</text>').join('')+'</svg>';
  }
  function boardMarkup(items,highlight=null,interactive=false){
    const id=interactive?'pack':'rival';
    let html=A.satchel(id);
    for(let y=0;y<E.H;y++)for(let x=0;x<E.W;x++){
      const attrs=interactive?`data-x="${x}" data-y="${y}" role="button" tabindex="0" aria-label="${cellName(x,y)}"`:'';
      html+=`<rect class="cell" ${attrs} x="${12+x*48}" y="${12+y*48}" width="48" height="48" rx="6"/>`;
    }
    for(const item of items.filter(i=>i.x!==null)){
      const cells=E.cells(item),active=highlight===item.uid;
      const attrs=interactive?`role="button" tabindex="0" aria-pressed="${active}" aria-label="${esc(name(item.type))}"`:'';
      html+=`<g class="board-piece${active?' selected':''}" data-uid="${item.uid}" ${attrs}>`;
      html+=A.piece(item,cells,colors[E.ITEMS[item.type].tag],id);
      if(active)html+=`<circle class="piece-pin" cx="${20+cells[0][0]*48}" cy="${20+cells[0][1]*48}" r="4"/>`;
      html+='</g>';
    }
    return html;
  }
  const inBoard=(x,y)=>x>=0&&x<E.W&&y>=0&&y<E.H;
  const cellName=(x,y)=>String.fromCharCode(65+x)+(y+1);
  function isSelectionCell(item,x,y){
    return rotation===item.rot&&E.cells(item).some(([cx,cy])=>cx===x&&cy===y);
  }
  function renderPlacementAnchors(item){
    if(!item||state.phase!=='shop')return;
    let marks='';
    for(const cell of $('board').querySelectorAll('.cell')){
      const x=Number(cell.dataset.x),y=Number(cell.dataset.y);
      if(isSelectionCell(item,x,y))continue;
      const fits=E.canPlace(state.items,item.type,x,y,rotation,item.uid);
      cell.setAttribute('aria-label',cellName(x,y)+' · '+t(fits?'placementFits':'blocked'));
      if(fits)marks+='<circle class="placement-dot" cx="'+(36+x*48)+'" cy="'+(36+y*48)+'" r="4"/>';
    }
    $('placementAnchors').innerHTML=marks;
  }
  function renderPlacementPreview(){
    const item=state.items.find(i=>i.uid===selected),layer=$('placementPreview');
    if(!item){layer.replaceChildren();return;}
    const focused=$('board').querySelector('.cell:focus-visible');
    const anchor=state.phase==='shop'?(pointerCell||(focused?[Number(focused.dataset.x),Number(focused.dataset.y)]:null)):null;
    const hasNewAnchor=anchor&&!isSelectionCell(item,...anchor);
    const preview=hasNewAnchor||(item.x!==null&&rotation!==item.rot);
    const [x,y]=hasNewAnchor?anchor:[item.x,item.y];
    if(x===null){layer.replaceChildren();return;}
    const fits=!preview||E.canPlace(state.items,item.type,x,y,rotation,item.uid);
    const {cells,stars}=E.geometry(item.type,rotation);
    let markup='';
    if(preview){
      for(const [dx,dy] of cells){
        if(!inBoard(x+dx,y+dy))continue;
        markup+='<rect class="drop-target'+(fits?'':' drop-invalid')+'" x="'+(13+(x+dx)*48)+'" y="'+(13+(y+dy)*48)+'" width="46" height="46" rx="4"/>';
      }
      const px=36+x*48,py=36+y*48;
      markup+='<circle class="placement-anchor'+(fits?'':' invalid')+'" cx="'+px+'" cy="'+py+'" r="9"/><text class="placement-symbol" x="'+px+'" y="'+(py+5)+'" text-anchor="middle">'+(fits?'✓':'×')+'</text>';
    }
    if(fits){
      for(const [dx,dy] of stars){
        const sx=x+dx,sy=y+dy;
        if(!inBoard(sx,sy))continue;
        const target=E.at(state.items,sx,sy,item.uid),live=target&&E.ITEMS[target.type].tag===E.ITEMS[item.type].target;
        markup+='<g class="placement-star'+(live?' live':'')+'"><rect x="'+(13+sx*48)+'" y="'+(13+sy*48)+'" width="46" height="46" rx="6"/><text x="'+(36+sx*48)+'" y="'+(44+sy*48)+'" text-anchor="middle">★</text></g>';
      }
    }
    layer.innerHTML=markup;
  }
  function render(){
    const active=document.activeElement;
    const focusSelector=$('board').contains(active)?active.hasAttribute('data-uid')?`#board [data-uid="${CSS.escape(active.dataset.uid)}"]`:active.hasAttribute('data-x')?`#board [data-x="${active.dataset.x}"][data-y="${active.dataset.y}"]`:null:$('stash').contains(active)&&active.dataset.stash?`#stash [data-stash="${CSS.escape(active.dataset.stash)}"]`:null;
    document.title=t('title')+' · Boopland';I.apply();
    const stage=Math.floor((state.round-1)/4);
    $('route').innerHTML=Array.from({length:E.ROUNDS},(_,i)=>{
      const result=state.history[i]?.winner;
      return '<i class="'+(result||(i+1===state.round?'current':''))+'">'+(result==='win'?'✓':result==='loss'?'×':result==='draw'?'≈':'')+'</i>';
    }).join('');
    $('round').textContent=t('round',{n:state.round});$('region').textContent=t('stage'+stage);$('coins').textContent=t('coins',{n:state.gold});$('score').textContent=t('score',{n:state.wins});
    $('offers').innerHTML=state.shop.map((o,i)=>o?'<button class="offer '+(o.locked?'locked':'')+'" data-offer="'+i+'" aria-label="'+esc(name(o.type)+' · '+footprintSize(o.type)+' · '+t('buy',{n:E.ITEMS[o.type].price})+(o.locked?' · '+t('locked'):''))+'"><span class="offer-art">'+A.icon(o.type)+shapePreview(o.type)+'</span><span class="offer-name">'+esc(name(o.type))+'</span><span class="offer-price">'+E.ITEMS[o.type].price+'</span>'+(o.locked?'<span class="lock-tag" aria-hidden="true"></span>':'')+'</button>':'<button class="offer empty-offer" disabled><span>—</span><span class="offer-name">'+esc(t('soldOut'))+'</span></button>').join('');
    $('refresh').disabled=state.phase!=='shop'||state.gold<2;
    $('board').innerHTML=boardMarkup(state.items,selected,true)+'<g class="placement-layer" id="placementAnchors" aria-hidden="true"></g><g class="placement-layer" id="placementPreview" aria-hidden="true"></g>';
    const reserve=state.items.filter(i=>i.x===null);
    $('stash').innerHTML=reserve.map(i=>'<button class="stash-item '+(selected===i.uid?'active':'')+'" data-stash="'+i.uid+'" aria-label="'+esc(name(i.type)+' · '+footprintSize(i.type))+'">'+A.icon(i.type)+'</button>').join('')+'<span class="stash-empty" aria-hidden="true"></span>'.repeat(8-reserve.length);
    $('stash').setAttribute('aria-label',reserve.length?t('stash'):t('emptyStash'));
    const p=E.profile(state.items,state.round);$('packStats').textContent=t('stats',{hp:p.hp,shield:p.shield,links:p.links.length});$('budget').textContent=(p.reserve?'◆ ':'')+t('budget',{s:fmt(p.regen),d:fmt(p.demand)});$('budget').classList.toggle('over',p.demand>p.regen);$('budget').title=t('reserve')+' · '+t(p.demand>p.regen?'overload':'balanced');
    $('budget').setAttribute('aria-label',t('reserve')+' · '+$('budget').textContent);
    const item=state.items.find(i=>i.uid===selected);if(!item)selected=null;
    $('selectedIcon').classList.toggle('idle',!item);
    $('selectedIcon').innerHTML=item?'<div class="selection-art">'+A.icon(item.type)+'<div class="selected-footprint">'+shapePreview(item.type,rotation)+'<span>'+esc(footprintSize(item.type))+'</span></div></div>':'<div class="trail-study"><img class="traveller" src="assets/traveller.webp" alt=""></div>'+A.icon('map');
    $('selectedName').textContent=item?name(item.type):t('stage'+stage);$('selectedDesc').textContent=item?itemDescription(item.type):t('selectPrompt');$('selectedDesc').title=$('selectedDesc').textContent;
    $('rotate').disabled=!item||state.phase!=='shop';$('stow').disabled=!item||item.x===null||state.phase!=='shop';$('sell').disabled=!item||state.phase!=='shop';$('sell').textContent=item?t('sell',{n:Math.max(1,Math.floor(E.ITEMS[item.type].price/2))}):t('sell',{n:'—'});
    $('fight').textContent=t(state.phase==='shop'?'fight':state.phase==='report'?'report':'finish');renderNotice();
    renderPlacementAnchors(item);
    if(focusSelector)document.querySelector(focusSelector)?.focus({preventScroll:true});
    renderPlacementPreview();
  }
  function select(uid){const item=state.items.find(i=>i.uid===uid);if(!item)return;selected=selected===uid?null:uid;rotation=item.rot;notify(selected?'placePrompt':'selectPrompt');render();}
  function place(x,y){if(!selected){const item=E.at(state.items,x,y);if(item)select(item.uid);return;}const item=state.items.find(i=>i.uid===selected);if(item&&isSelectionCell(item,x,y)){select(item.uid);return;}const result=E.move(state,selected,x,y,rotation);if(!result.ok){notify(result.error,{},true);return;}selected=null;mutateSave();notify('placed');render();}
  function openModal(kind,title,body,actions=[],data=null){
    lastFocus=document.activeElement;modalKind=kind;modalData=data;$('modal').dataset.kind=kind;$('modalTitle').textContent=title;$('modalBody').innerHTML=body;$('modalActions').replaceChildren();
    for(const action of actions){const button=document.createElement('button');button.textContent=action.text;button.className=action.primary?'primary':'';button.disabled=!!action.disabled;if(action.id)button.id=action.id;if(action.id==='startButton')button.autofocus=true;button.addEventListener('click',action.run);$('modalActions').appendChild(button);}
    $('modalClose').classList.toggle('hidden',kind==='battle');if(!$('modal').open)$('modal').showModal();$('modalBody').scrollTop=0;
  }
  function stopReplay(){if(frameRequest)cancelAnimationFrame(frameRequest);frameRequest=0;replay=null;}
  function closeModal(){stopReplay();$('modal').close();modalKind=null;lastFocus?.focus?.();}
  function showGuide(initial=false){
    const chapters=[1,2,3,4].map(n=>
      '<details name="chapter"'+(!initial&&n===1?' open':'')+'><summary>'+esc(t('guide'+n))+'</summary>'+
      (n===2?'<img class="pack-guide" src="study.webp" alt="">':'')+
      '<p>'+esc(t('guide'+n+'text'))+'</p></details>'
    ).join('');
    const body='<div class="journal"><div class="frontispiece"><img src="trail-pack.webp" alt="">'+
      '<h3>'+esc(t('subtitle'))+'</h3><p>'+esc(t('goal'))+'</p></div>'+
      '<section class="instructions"><p class="lead">'+esc(t('quickStart'))+'</p>'+chapters+
      '<p class="fine">'+esc(t('designTime'))+'</p></section></div>'+
      '<p class="route-note fine">'+esc(t('seed',{n:state.seed}))+' · '+esc(t(storageOK?'saved':'saveUnavailable'))+'</p>';
    openModal('guide',t('title'),body,[{text:t(initial?(raw&&!loaded.recovered?'resume':'start'):'close'),primary:true,id:'startButton',run:()=>{
      closeModal();
      if(initial){
        try{
          const latest=localStore().getItem(KEY);
          if(latest!==raw){state=E.restore(latest,requestedSeed||Date.now()).state;render();}
          if(!latest||loaded.recovered)mutateSave();
        }catch{storageOK=false;}
      }
      if(state.phase==='report')showResult();else if(state.phase==='finished')showFinal();
    }}],{initial});
  }
  function showItem(type,options={}){
    const d=E.ITEMS[type],item=options.uid?state.items.find(i=>i.uid===options.uid):null,p=E.profile(state.items,state.round),effective=item?p.weapons.find(w=>w.uid===item.uid):null;
    let body='<div class="item-modal-top">'+A.icon(type)+'<div class="item-modal-copy"><p>'+esc(t(d.tag))+' · '+esc(t('coins',{n:d.price}))+'</p><p>'+esc(footprintSize(type))+'</p></div>'+shapePreview(type,item?rotation:0,true)+'</div><div class="stat-lines">'+statLines(d).map(text=>'<span class="stat-chip">'+esc(text)+'</span>').join('')+'</div>';
    if(d.effect)body+='<p class="star-description">'+esc(t('starRule',{target:t(d.target),effect:effectText(d.effect,d.amount)}))+'</p><p class="fine">'+esc(t('starHint'))+'</p>';
    const connected=item?p.links.filter(l=>l.source===item.uid||l.target===item.uid):[];
    if(connected.length){body+='<h3>'+esc(t('layoutImpact'))+'</h3>'+linksHtml(connected);if(effective)body+='<div class="stat-lines">'+statLines(effective).map(text=>'<span class="stat-chip">'+esc(text)+'</span>').join('')+'</div>';}
    const actions=[];
    if(options.offer!==undefined){const i=options.offer,o=state.shop[i];if(!o)return;
      actions.push({text:t('buy',{n:d.price}),primary:true,id:'buyButton',disabled:state.phase!=='shop'||state.gold<d.price,run:()=>{const result=E.buy(state,i);if(!result.ok){notify(result.error,{},true);return;}selected=result.uid;rotation=0;mutateSave();closeModal();notify('bought');render();}});
      actions.push({text:t(o.locked?'unlock':'lock'),id:'lockButton',disabled:state.phase!=='shop',run:()=>{E.lock(state,i);mutateSave();render();showItem(type,{offer:i});}});
    }else actions.push({text:t('close'),primary:true,run:closeModal});
    openModal('item',name(type),body,actions,{type,options});
    if(effective)showReserve(p);
  }
  function linksHtml(links){return '<ul class="result-links">'+(links.length?links.map(l=>'<li>'+esc(t('linkLine',{source:name(l.sourceType),target:name(l.targetType),effect:effectText(l.effect,l.amount)}))+'</li>').join(''):'<li>'+esc(t('noLinks'))+'</li>')+'</ul>';}
  function showReserve(p) {
    if(state.phase!=='shop'||!p.weapons.length)return;
    const host=document.createElement('section');
    host.className='reserve-panel';
    const summary=$('modalBody').querySelector('.result-links');
    if(summary&&modalKind==='stats')summary.before(host);else $('modalBody').append(host);
    function refresh(){
      const plan=E.profile(state.items,state.round);
      const normal=E.drill(plan,null),now=E.drill(plan);
      host.innerHTML='<h3>'+esc(t('reserve'))+'</h3><p class="fine">'+esc(t('reserveInfo'))+'</p>'+
        plan.weapons.map(w=>{
          const item=state.items.find(i=>i.uid===w.uid),active=plan.reserve===w.uid;
          return '<button data-reserve="'+w.uid+'" aria-pressed="'+active+'"><span>'+
            (active?'◆ ':'◇ ')+esc(name(w.type))+' · '+(item.x+1)+','+(item.y+1)+
            '</span><b>'+normal[w.uid]+' → '+now[w.uid]+'</b></button>';
        }).join('');
    }
    host.addEventListener('click',ev=>{
      const b=ev.target.closest('[data-reserve]');
      if(!b||!E.setReserve(state,+b.dataset.reserve))return;
      mutateSave();render();refresh();
      host.querySelector('[data-reserve="'+b.dataset.reserve+'"]').focus({preventScroll:true});
    });
    refresh();
  }
  function showStats(){const p=E.profile(state.items,state.round);openModal('stats',t('backpack'),'<p>'+esc(t('stats',{hp:p.hp,shield:p.shield,links:p.links.length}))+'</p><p>'+esc(t('budget',{s:fmt(p.regen),d:fmt(p.demand)}))+'</p><p>'+esc(t(p.demand>p.regen?'overload':'balanced'))+'</p>'+linksHtml(p.links),[{text:t('close'),run:closeModal}]);showReserve(p);}
  function showRecipes(){
    const body='<p class="craft-hint">'+esc(t('craftHint'))+'</p>'+E.RECIPES.map((r,i)=>'<div class="recipe-entry"><div class="recipe-row"><div class="recipe-parts">'+r.map((type,j)=>'<div class="recipe-part">'+A.icon(type)+'<span>'+esc(name(type))+'</span></div>'+(j===0?'<span>+</span>':j===1?'<span>→</span>':'')).join('')+'</div><button data-craft="'+i+'" '+(!E.craftable(state,i)||state.phase!=='shop'?'disabled':'')+'>'+esc(t('craft'))+'</button></div><p class="fine">'+esc(itemDescription(r[2]))+'</p></div>').join('');
    openModal('recipes',t('recipes'),body,[{text:t('close'),run:closeModal}]);
    $('modalBody').querySelectorAll('[data-craft]').forEach(btn=>btn.addEventListener('click',()=>{const result=E.craft(state,Number(btn.dataset.craft));if(!result.ok){notify(result.error,{},true);return;}selected=result.uid;rotation=state.items.find(i=>i.uid===result.uid).rot;mutateSave();notify('crafted',{item:name(result.type)});render();showRecipes();}));
  }
  function showEnemy(){const enemy=state.enemy,p=E.profile(enemy.items,state.round);openModal('enemy',t('rival'+enemy.kind),'<p>'+esc(t('enemyNote'))+'</p><svg class="enemy-board" viewBox="0 -18 312 282" role="img" aria-label="'+esc(t('opponent'))+'">'+boardMarkup(enemy.items)+'</svg><p>'+esc(t('stats',{hp:p.hp,shield:p.shield,links:p.links.length}))+'</p><p>'+esc(t('budget',{s:fmt(p.regen),d:fmt(p.demand)}))+'</p><div class="enemy-items">'+enemy.items.map(i=>'<div class="enemy-item">'+A.icon(i.type)+'<span>'+esc(name(i.type))+'<br>'+esc(itemDescription(i.type))+'</span></div>').join('')+'</div>'+linksHtml(p.links),[{text:t('close'),run:closeModal}]);}
  function eventText(e){return t('log_'+e.type,{side:t(e.side===0?'player':'opponent'),item:e.item?name(e.item):'',n:fmt(e.amount)});}
  function showBattle(){
    stopReplay();const r=state.report;replay={time:0,running:true};
    let body='<div class="battle-scene"><img class="traveller left" src="assets/traveller.webp" alt=""><img class="traveller right" src="assets/rival.webp" alt=""><span class="battle-clock" id="battleClock">0.0s</span></div><div class="combatants">';
    for(let i=0;i<2;i++)body+='<div><div class="fighter-name"><strong>'+esc(i===0?t('player'):t('rival'+state.enemy.kind))+'</strong><span id="hpText'+i+'"></span></div><div class="bar"><i id="hpBar'+i+'"></i></div><div class="bar shield"><i id="shieldBar'+i+'"></i></div><div class="bar stamina"><i id="staminaBar'+i+'"></i></div><div class="battle-mini" id="combatMini'+i+'"></div></div>';
    body+='</div><div class="replay-log" id="replayLog"></div>';
    openModal('battle',t('round',{n:state.round})+' · '+t('report'),body,[{text:t('pause'),id:'pauseButton',run:()=>{if(!replay)return;replay.running=!replay.running;$('pauseButton').textContent=t(replay.running?'pause':'play');lastFrame=0;}},{text:t('skip'),primary:true,id:'skipButton',run:showResult}]);
    function draw(){if(!replay)return;const time=replay.time,frame=r.frames.filter(f=>f.t<=time).at(-1)||r.frames[0];$('battleClock').textContent=time.toFixed(1)+'s';for(let i=0;i<2;i++){const a=frame.actors[i],p=r.profiles[i];$('hpText'+i).textContent=Math.ceil(a.hp)+'/'+p.hp;$('hpBar'+i).style.width=Math.max(0,a.hp/p.hp*100)+'%';$('shieldBar'+i).style.width=Math.min(100,a.shield/Math.max(1,p.shield)*100)+'%';$('staminaBar'+i).style.width=a.stamina/p.capacity*100+'%';$('combatMini'+i).textContent=t('battleResources',{shield:fmt(a.shield),stamina:fmt(a.stamina),capacity:fmt(p.capacity)});}
      const recent=r.events.filter(e=>e.t<=time).slice(-3);$('replayLog').innerHTML=recent.map(e=>'<div>'+esc(e.t.toFixed(1)+'s · '+eventText(e))+'</div>').join('');for(let side=0;side<2;side++)$('modalBody').querySelector(side?'.traveller.right':'.traveller.left').classList.toggle('strike',recent.some(e=>e.side===side&&(e.type==='hit'||e.type==='critical')&&time-e.t<.45));}
    function step(now){if(!replay)return;if(lastFrame&&replay.running&&!document.hidden)replay.time+=Math.min(.08,(now-lastFrame)/1000)*4;lastFrame=now;draw();if(replay.time>=r.duration){showResult();return;}frameRequest=requestAnimationFrame(step);}
    lastFrame=0;draw();frameRequest=requestAnimationFrame(step);
  }
  function showResult(){
    stopReplay();const r=state.report;if(!r)return;const a=r.stats[0],p=r.profiles[0];
    let body='<div class="result-banner '+r.winner+'">'+esc(t(r.winner))+'</div><p>'+esc(t('battleStats',{d:fmt(a.damage),h:fmt(a.healing),s:fmt(a.starved)}))+'</p><h3>'+esc(t('layoutImpact'))+'</h3>'+linksHtml(p.links);
    if(r.baseline)body+='<p class="star-description">'+esc(t('comparison',{result:t(r.baseline.winner),d:fmt(r.baseline.damage)}))+'</p>';
    body+='<p class="fine">'+esc(t('budget',{s:fmt(p.regen),d:fmt(p.demand)}))+' · '+esc(t(p.demand>p.regen?'overload':'balanced'))+'</p><div class="enemy-items">'+p.weapons.map(w=>'<div class="enemy-item">'+A.icon(w.type)+'<span>'+esc(name(w.type))+'<br>'+esc(statLines(w).join(' · '))+'</span></div>').join('')+'</div><h3>'+esc(t('report'))+' · '+r.duration.toFixed(1)+'s</h3><div class="timeline">'+r.events.map(e=>'<div>'+esc(e.t.toFixed(1)+'s · '+eventText(e))+'</div>').join('')+'</div>';
    openModal('result',t('round',{n:state.round})+' · '+t('report'),body,[{text:t(state.round===16?'finish':'next'),primary:true,id:'nextButton',run:()=>{E.nextRound(state);selected=null;mutateSave();closeModal();render();if(state.phase==='finished')showFinal();}}]);
  }
  function passport(){return '<div class="passport">'+state.history.map(h=>'<div class="stamp '+h.winner+'" title="'+esc(t(h.winner))+'"><span>'+h.round+'</span><b>'+(h.winner==='win'?'✓':h.winner==='draw'?'≈':'·')+'</b></div>').join('')+'</div>';}
  function showFinal(){openModal('final',t(state.wins>=E.TARGET?'victory':'defeat'),'<div class="arrival"><img class="traveller left" src="assets/traveller.webp" alt=""></div><p>'+esc(t('finalScore',{w:state.wins,d:state.draws,l:16-state.wins-state.draws}))+'</p>'+passport()+'<p class="fine">'+esc(t('seed',{n:state.seed}))+'</p>',[{text:t('sameSeed'),run:()=>restart(true)},{text:t('newSeed'),primary:true,run:()=>restart(false)}]);}
  function restart(same){stopReplay();state=E.newGame(same?state.seed:Date.now());selected=null;rotation=0;mutateSave();closeModal();notify('selectPrompt');render();}
  function confirmRestart(){openModal('restart',t('restart'),'<p>'+esc(t('restartText'))+'</p><p class="fine">'+esc(t('seed',{n:state.seed}))+'</p>',[{text:t('cancel'),run:closeModal},{text:t('sameSeed'),run:()=>restart(true)},{text:t('newSeed'),primary:true,run:()=>restart(false)}]);}
  $('offers').addEventListener('click',e=>{const b=e.target.closest('[data-offer]');if(b){const index=Number(b.dataset.offer);showItem(state.shop[index].type,{offer:index});}});
  $('stash').addEventListener('click',e=>{const b=e.target.closest('[data-stash]');if(b)select(Number(b.dataset.stash));});
  function boardCellAt(e){
    const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform($('board').getScreenCTM().inverse());
    const x=Math.floor((pt.x-12)/48),y=Math.floor((pt.y-12)/48);
    return inBoard(x,y)?[x,y]:null;
  }
  function trackPlacement(e){
    const cell=boardCellAt(e);
    if(cell?.[0]===pointerCell?.[0]&&cell?.[1]===pointerCell?.[1])return;
    pointerCell=cell;
    renderPlacementPreview();
  }
  function clearPointerPreview(){pointerCell=null;renderPlacementPreview();}
  $('board').addEventListener('click',e=>{const cell=boardCellAt(e);if(cell)place(...cell);});
  $('board').addEventListener('pointermove',trackPlacement);
  $('board').addEventListener('pointerdown',trackPlacement);
  $('board').addEventListener('pointerleave',clearPointerPreview);
  $('board').addEventListener('pointercancel',clearPointerPreview);
  $('board').addEventListener('focusin',renderPlacementPreview);
  $('board').addEventListener('focusout',()=>queueMicrotask(renderPlacementPreview));
  $('board').addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||$('modal').open)return;
    const c=e.target.closest('[data-x]'),i=e.target.closest('[data-uid]');
    if(e.key==='Enter'||e.key===' '){e.preventDefault();if(e.repeat)return;if(c)place(Number(c.dataset.x),Number(c.dataset.y));else if(i)select(Number(i.dataset.uid));return;}
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!delta)return;e.preventDefault();
    pointerCell=null;
    const item=i&&state.items.find(item=>item.uid===Number(i.dataset.uid));
    const x=Math.max(0,Math.min(E.W-1,(c?Number(c.dataset.x):item?.x??0)+delta[0]));
    const y=Math.max(0,Math.min(E.H-1,(c?Number(c.dataset.y):item?.y??0)+delta[1]));
    $('board').querySelector(`[data-x="${x}"][data-y="${y}"]`)?.focus({preventScroll:true});
    renderPlacementPreview();
  });
  $('rotate').onclick=()=>{if(!selected)return;rotation=(rotation+1)%4;const item=state.items.find(i=>i.uid===selected);if(item.x!==null&&E.canPlace(state.items,item.type,item.x,item.y,rotation,item.uid)){E.move(state,selected,item.x,item.y,rotation);mutateSave();}else if(item.x===null){E.move(state,selected,null,null,rotation);mutateSave();}notify('placePrompt');render();};
  $('stow').onclick=()=>{if(!selected)return;const r=E.move(state,selected,null,null,rotation);if(!r.ok)return notify(r.error,{},true);mutateSave();notify('placed');render();};
  $('sell').onclick=()=>{if(!selected)return;const r=E.sell(state,selected);if(!r.ok)return notify(r.error,{},true);selected=null;mutateSave();notify('sold',{n:r.price});render();};
  $('refresh').onclick=()=>{const r=E.refresh(state);if(!r.ok)return notify(r.error,{},true);mutateSave();notify('refreshed');render();};
  $('fight').onclick=()=>{if(state.phase==='finished')return showFinal();if(state.phase==='report')return showResult();const r=E.runRound(state);if(!r.ok)return notify(r.error,{},true);selected=null;mutateSave();render();showBattle();};
  $('budget').onclick=showStats;
  $('budget').addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();showStats();}});
  $('details').onclick=()=>{const item=state.items.find(i=>i.uid===selected);if(item)showItem(item.type,{uid:item.uid});else showStats();};
  $('guideButton').onclick=()=>showGuide();$('restartButton').onclick=confirmRestart;$('recipes').onclick=showRecipes;$('scout').onclick=showEnemy;$('modalClose').onclick=closeModal;
  $('modal').addEventListener('cancel',e=>{if(modalKind==='battle'){e.preventDefault();showResult();}else{stopReplay();modalKind=null;}});
  document.addEventListener('keydown',e=>{if($('modal').open||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;if(e.key.toLowerCase()==='r'&&!$('rotate').disabled)$('rotate').click();if(e.key==='Escape'){selected=null;render();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&replay){replay.running=false;lastFrame=0;if($('pauseButton'))$('pauseButton').textContent=t('play');}});
  window.addEventListener('boopland:languagechange',()=>{render();if(!$('modal').open)return;const data=modalData;switch(modalKind){case'guide':showGuide(data?.initial);break;case'item':showItem(data.type,data.options);break;case'recipes':showRecipes();break;case'enemy':showEnemy();break;case'result':showResult();break;case'final':showFinal();break;case'restart':confirmRestart();break;case'stats':showStats();break;case'battle':showResult();break;}});
  window.FrontierApp=Object.freeze({snapshot:()=>JSON.parse(JSON.stringify(state)),storageKey:KEY});
  render();showGuide(true);
})();
