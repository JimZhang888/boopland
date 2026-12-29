(function(){
  'use strict';
  const E=StackVillage,B=BooplandI18n,$=id=>document.getElementById(id),T=(key,v)=>B.t('stack-village.'+key,v),C=type=>T('card_'+type),R=id=>T('recipe_'+id);
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const STORAGE='boopland-stack-village-v1';
  if(!window.BooplandProgress)return;
  const storage=window.BooplandProgress({settings:{speed:[1,2,4]}});
  let state=E.create(Date.now()>>>0),loaded=false,broken=false,started=false,selected=null,page=0,capacity=6,cols=3,rows=2,signature='',drag=null,dragPointer=null,toastTimer=0,modalType='',wasPaused=true,lastNightSeen=0,lastStatus='playing',lastFrame=0,renderAt=0,saveAt=0;
  try {const raw=storage.getItem(STORAGE);if(raw){const result=E.restore(raw,state.seed);state=result.state;loaded=result.ok;broken=!result.ok;}}catch{}
  lastNightSeen=state.lastNight?.day||0;lastStatus=state.status;
  const typesForDescription={person:'typePerson',place:'typePlace',food:'typeFood',resource:'typeResource',tool:'typeTool',building:'typeBuilding',enemy:'typeEnemy'};
  function save(manual=false,setting){
    try{
      const text=E.snapshot(state);
      if(manual&&storage.getItem(STORAGE)===text){
        // An explicit save must check write access even if autosave is up to date.
        const store=window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
        if(store.replaceItem)store.replaceItem(STORAGE,text,text);
        else store.setItem(STORAGE,text);
      }else storage.setItem(STORAGE,text,setting);
      if(!manual)return true;
      const saved=JSON.parse(storage.getItem(STORAGE));
      // A different tab may have changed the playback speed alone.
      return !!saved&&JSON.stringify({...saved,speed:state.speed})===text;
    }catch{return false;}
  }
  function checkpoint(){
    try{if(storage.canCheckpoint(STORAGE))save();}catch{/* Storage may be unavailable. */}
  }
  function toast(text){$('toast').textContent=text;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3800);}
  function selectedStack(){return selected===null?null:E.locate(state,selected);}
  function selectedCard(){return selectedStack()?.cards.find(c=>c.id===selected);}
  function topCard(st){return st.cards.find(c=>c.id===selected)||st.cards[st.cards.length-1];}
  function resourceList(obj){return Object.entries(obj).map(([k,v])=>`${C(k)} ×${v}`).join(' · ')||T('nothing');}
  // Keep opening hands legible. Allow an extra row/column once the village grows.
  let gridSize, stackCount;
  function layout(){
    const grid=$('card-grid'), {width,height}=gridSize;
    const style=getComputedStyle(grid), gap=parseFloat(style.columnGap), rowGap=parseFloat(style.rowGap);
    const maxCols=Math.min(6,Math.max(2,Math.floor((width+gap)/(88+gap))));
    const maxRows=Math.min(3,Math.max(1,Math.floor((height+rowGap)/(100+rowGap))));
    stackCount=state.stacks.length;
    cols=maxCols;
    rows=maxRows;
    if(maxCols>=3 && maxRows===3 && width<height*1.25 && stackCount<=9){
      cols=3;
    }else if(maxCols>=5 && maxRows>=2 && stackCount<=maxCols*2){
      cols=stackCount<=10?5:6;rows=2;
    }
    capacity=cols*rows;
    const cardWidth=Math.min((width-gap*(cols-1))/cols,Math.max(88,(height-rowGap*(rows-1))/rows*.8),210);
    grid.style.gridTemplateColumns=`repeat(${cols},minmax(0,${cardWidth}px))`;
    grid.style.gridTemplateRows=`repeat(${rows},minmax(0,${Math.min(cardWidth*1.46,(height-rowGap*(rows-1))/rows)}px))`;
    grid.classList.toggle('compact',cardWidth<120 || height/rows<145);
  }
  function measure(){
    gridSize=$('card-grid').getBoundingClientRect();
    layout();render();
  }
  function render(){
    if(started&&!state.paused&&state.status==='playing'&&!$('modal').open)schedule();
    if(stackCount!==state.stacks.length)layout();
    document.title=T('title');
    $('day').textContent=T(state.mode==='free'?'freeDay':'day',{n:state.day});
    const threats=E.enemies(state);
    $('help').textContent=threats.length?'⚔'+threats.length:'?';
    $('help').title=threats.length?T('incoming',{count:threats.length}):T('help');
    $('help').setAttribute('aria-label',$('help').title);$('help').classList.toggle('threat',!!threats.length);
    $('population').textContent=T('pop',{n:E.people(state).length,cap:E.capacity(state)});
    const meal=E.meal(state);
    $('food').textContent=T('food',{n:meal.available,need:meal.demand});
    $('food').classList.toggle('warning',meal.missing>0);
    $('rations').classList.toggle('planned',!!state.ration);
    $('rations').setAttribute('aria-label',T('rations')+' · '+$('food').textContent);
    const sec=Math.max(0,Math.ceil(E.DAY-state.time));$('clock').textContent=`${state.paused?'Ⅱ ':''}${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;
    $('clock').title=[5,9].includes(state.day)?T('weather'):T('duration',{n:E.DAY});
    $('day-fill').style.width=`${state.time/E.DAY*100}%`;
    $('chapter').textContent=state.mode==='story'?`${String(state.day).padStart(2,'0')} · ${T('chapter_'+state.day)}`:T('freeMode');
    $('quest').textContent=state.mode==='story'?`${E.quest(state)?'✓ ':''}${T('today',{name:T('quest_'+state.day)})}`:T('freeText');
    $('mission').title=T('mainGoal');
    $('pause-label').textContent=T(state.paused?'resume':'pause');$('pause-symbol').classList.toggle('play',state.paused);$('pause').disabled=state.status!=='playing';
    $('speed').textContent=state.speed+'×';$('speed').setAttribute('aria-label',state.speed+'×');
    const pages=Math.max(1,Math.ceil(state.stacks.length/capacity));page=Math.min(page,pages-1);
    $('page-label').textContent=`${page+1} / ${pages}`;
    $('page-label').title=T('page',{n:page+1,total:pages});
    $('page-label').setAttribute('aria-label',$('page-label').title);$('prev').disabled=page===0;$('next').disabled=page>=pages-1;
    const st=selectedStack(),card=selectedCard();if(!card)selected=null;
    $('selection').closest('.selection-bar').classList.toggle('has-selection',!!card);
    $('selection').textContent=card?T('selection',{name:C(card.type)}):T('choose');
    $('selection').title=card?T('selectedHint'):T('introTip');
    $('inspect').disabled=!card;$('split').disabled=!card||!!st.job;$('cancel').disabled=!st?.job||st.job.recipe==='combat';
    $('repeat').disabled=!st?.job||!E.RECIPE[st.job.recipe]?.repeat;
    $('repeat').classList.toggle('active',!!st?.job?.repeat);$('repeat').title=T(st?.job?.repeat?'loopOn':'loopOff');
    for(const id of ['split','cancel','inspect'])$(id).title=T(id);
    const visible=state.stacks.slice(page*capacity,(page+1)*capacity);
    const nextSignature=JSON.stringify([B.language,page,capacity,selected,visible.map(st=>[st.id,st.cards.map(c=>[c.id,c.hp,Math.ceil(c.raid)]),st.job&&[st.job.recipe,Math.ceil(st.job.remaining),st.job.repeat]])]);
    if(signature!==nextSignature&&!drag?.moved){
      signature=nextSignature;
      const slot=visible.length<capacity?`<button class="stack empty" data-empty="true" aria-label="${escape(T('empty'))}">＋</button>`:'';
      $('card-grid').innerHTML=visible.map(stackHTML).join('')+slot;
    }
  }
  function stackHTML(st){
    const c=topCard(st),enemy=st.cards.find(x=>E.TYPES[x.type].group==='enemy'),base=st.cards.find(x=>['place','building'].includes(E.TYPES[x.type].group)),job=st.job,group=E.TYPES[c.type].group;
    let meta='',progress=0;
    if(job){meta=job.recipe==='combat'?T('combat'):T('workProgress',{name:R(job.recipe),n:Math.ceil(job.remaining)});progress=1-job.remaining/job.total;}
    else if(enemy)meta=T('raidIn',{n:Math.ceil(enemy.raid)});
    else if(c.hp)meta=`♡ ${c.hp}/${E.TYPES[c.type].hp} · ⚔ ${E.TYPES[c.type].attack}`;
    else if(E.TYPES[c.type].food)meta=T('foodValue',{n:E.TYPES[c.type].food});
    else if(st.cards.length>1&&!st.cards.every(x=>x.type===c.type))meta=st.cards.filter(x=>x.id!==c.id).map(x=>C(x.type)).join(' + ');
    const companion=base&&base.id!==c.id?base:st.cards.find(x=>x.type!==c.type);
    const summary=st.cards.map(x=>C(x.type)).join(', ');
    const scene=companion?CardArt(companion.type)+CardArt(c.type):CardArt(c.type);
    // Let a long recipe name shorten before the remaining time.
    const caption=job && job.recipe!=='combat'
      ? `<span>${escape(R(job.recipe))}</span>${escape(T('workProgress',{name:'',n:Math.ceil(job.remaining)}))}`
      : escape(meta);
    const available=selected!==null && E.previewMove(state,selected,st.id).ok;
    return `<button class="stack ${available?'can-stack':''} ${st.cards.length===1?'single':''} ${st.cards.some(c=>c.id===selected)?'selected':''} ${enemy?'enemy':''} ${job?'working':''}" data-stack="${st.id}" data-card="${c.id}" data-type="${c.type}" data-group="${group}" aria-label="${escape(summary+'; '+meta)}" aria-pressed="${st.cards.some(c=>c.id===selected)}">
      ${st.cards.length>1?`<span class="stack-quantity">×${st.cards.length}</span>`:''}
      <span class="card-scene ${companion?'has-base':''}">${scene}</span>
      <span class="card-name">${escape(C(c.type))}</span>
      ${meta?`<span class="stack-meta" title="${escape(meta)}">${caption}</span>`:''}
      ${job?`<span class="job-track"><span style="width:${Math.round(progress*100)}%"></span></span>`:''}
    </button>`;
  }
  function moveCard(id,target){
    const result=E.move(state,id,target);
    if(result.ok){selected=null;save();signature='';}
    else toast(T(result.error));
    render();return result.ok;
  }
  $('card-grid').addEventListener('click',event=>{
    if (event.detail && dragPointer !== null && (!event.pointerId || event.pointerId === dragPointer || event.pointerType === 'mouse' || event.sourceCapabilities?.firesTouchEvents)) { dragPointer = null; return; }
    const button=event.target.closest('.stack');if(!button)return;
    const stackId=button.hasAttribute('data-stack')?Number(button.dataset.stack):null;
    if(selected!==null){if(selectedStack()?.id===stackId)selected=null;else moveCard(selected,stackId);}
    else if(stackId!==null)selected=Number(button.dataset.card);
    render();
  });
  $('card-grid').addEventListener('pointerdown',event=>{
    if(!event.isPrimary||drag)return;
    dragPointer=null;
    const button=event.target.closest('[data-card]');if(!button||event.button>0)return;
    drag={pointer:event.pointerId,id:Number(button.dataset.card),source:Number(button.dataset.stack),x:event.clientX,y:event.clientY,moved:false};
  });
  window.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.pointer)return;
    if(!drag.moved&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>8){
      drag.moved=true;const st=E.locate(state,drag.id),card=st?.cards.find(c=>c.id===drag.id);if(!card){drag=null;return;}
      drag.ghost=document.createElement('div');drag.ghost.className='drag-ghost';drag.ghost.innerHTML=CardArt(card.type);document.body.appendChild(drag.ghost);
    }
    if(drag.moved){event.preventDefault();drag.ghost.style.left=event.clientX-40+'px';drag.ghost.style.top=event.clientY-50+'px';document.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));document.elementFromPoint(event.clientX,event.clientY)?.closest('.stack')?.classList.add('drop-target');}
  },{passive:false});
  window.addEventListener('pointerup',event=>{
    if(!drag||event.pointerId!==drag.pointer)return;const current=drag;drag=null;
    if(current.moved){current.ghost?.remove();dragPointer=event.pointerId;const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('.stack');if(target){const id=target.hasAttribute('data-stack')?Number(target.dataset.stack):null;if(id!==current.source)moveCard(current.id,id);}document.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));signature='';render();}
  });
  window.addEventListener('pointercancel',event=>{if(event.pointerId!==drag?.pointer)return;drag.ghost?.remove();drag=null;document.querySelectorAll('.drop-target').forEach(x=>x.classList.remove('drop-target'));signature='';render();});
  $('prev').onclick=()=>{page--;render();};$('next').onclick=()=>{page++;render();};
  $('pause').onclick=()=>{E.pause(state);render();save();};
  $('speed').onclick=()=>{E.speed(state,{1:2,2:4,4:1}[state.speed]);render();save(false,'speed');};
  $('split').onclick=()=>{if(selected!==null&&moveCard(selected,null)){page=Math.floor((state.stacks.length-1)/capacity);render();}};
  $('cancel').onclick=()=>{if(E.cancel(state,selectedStack()?.id)){toast(T('repeatHint'));save();render();}};
  $('repeat').onclick=()=>{if(E.repeat(state,selectedStack()?.id)){save();render();}};
  $('help').onclick=()=>{const foe=E.enemies(state)[0];if(foe){page=Math.floor(state.stacks.indexOf(E.locate(state,foe.id))/capacity);render();}else openModal('help');};
  let mealDraft;
  $('rations').onclick=()=>{
    mealDraft={first:state.ration?.first||'',keep:{...state.ration?.keep}};
    openModal('rations');
  };
  $('book').onclick=()=>openModal('book');$('menu').onclick=()=>openModal('menu');$('mission').onclick=()=>openModal('goal');$('inspect').onclick=()=>openModal('inspect');
  function tutorialHTML(){
    const demo=(type,count='')=>`<span class="sample" data-sample="${type}">${CardArt(type)}<b>${escape(C(type))}</b>${count?`<strong class="stack-quantity">${count}</strong>`:''}</span>`;
    return `<div class="lesson">
      ${demo('forest')}${demo('villager')}${ValleyMark('arrow')}${demo('wood','×'+E.RECIPE.logging.out.wood)}
    </div>
    ${broken?`<p class="tip">${escape(T('storageBroken'))}</p>`:''}
    <p class="intro">${escape(T('intro1'))}</p>
    <p class="tip objective">${CardArt('beacon')}${escape(T('mainGoal'))}</p>
    <details ${started?'open':''}><summary>${escape(T('help'))}</summary>
      ${['intro2','intro3','intro4','introTip','controls'].map((key,i)=>`<p class="guide">${CardArt(['workbench','bread','guard','map','villager'][i])}${escape(T(key))}</p>`).join('')}
    </details>`;
  }
  function recipeHTML(r){const note={explore:'exploreNote',expedition:'expeditionNote',heal:'healNote',recruit:'recruitNote'}[r.id];return `<article class="recipe-row" id="recipe-${r.id}"><h3>${escape(R(r.id))}<small>${escape(T('duration',{n:r.time}))}</small></h3><div class="recipe-parts">${Object.entries(r.need).map(([type,n])=>`<span class="recipe-part ${r.consume[type]?'consumed':''}" title="${escape(T(r.consume[type]?'spent':'kept'))}">${CardArt(type==='person'?'villager':type)}${escape(type==='person'?T('person'):C(type))} ×${n}</span>`).join('')}</div><div class="recipe-output">${escape(T('outputs'))}: ${escape(r.effect==='heal'?R('heal'):resourceList(r.out))}</div>${note?`<p class="meta-note">${escape(T(note))}</p>`:''}</article>`;}
  function goalHTML(){return `<p class="tip">${escape(T('mainGoal'))}</p><ol class="chapter-list">${Array.from({length:12},(_,i)=>`<li class="${state.day===i+1?'current':''}"><span class="number">${String(i+1).padStart(2,'0')}</span><div class="chapter-name">${escape(T('chapter_'+(i+1)))}<div class="chapter-task">${escape(T('quest_'+(i+1)))}</div></div></li>`).join('')}</ol>`;}
  function inspectorHTML(){
    const st=selectedStack(),c=selectedCard();if(!c)return '';
    const used=E.RECIPES.filter(r=>r.need[c.type]||E.TYPES[c.type].group==='person'&&r.need.person).map(r=>R(r.id)).join(' · ');
    return `<div class="card-inspector">${CardArt(c.type)}<div><p>${escape(T(typesForDescription[E.TYPES[c.type].group]))}</p>${c.hp?`<p>${escape(T('power',{hp:c.hp,max:E.TYPES[c.type].hp,atk:E.TYPES[c.type].attack}))}</p>`:''}${E.TYPES[c.type].food?`<p>${escape(T('foodValue',{n:E.TYPES[c.type].food}))}</p>`:''}</div></div><p class="tip">${escape(st.job?.recipe==='combat'?T('battleHint'):T('selectedHint'))}</p><p>${escape(T('stockCount',{n:st.cards.length}))}</p><div class="inspect-grid">${st.cards.map(c=>`<button data-pick="${c.id}">${CardArt(c.type)}${escape(C(c.type))}${c.hp?' ♡'+c.hp:''}</button>`).join('')}</div><p class="meta-note">${escape(T('usedIn',{names:used||T('nothing')}))}</p>`;
  }
  function mealHTML(){
    const m=E.meal(state,mealDraft);
    const hp=Math.ceil(m.missing/Math.max(1,E.people(state).length));
    const row=type=>{
      const n=mealDraft.keep[type]||0,label=escape(C(type));
      return `<div class="meal-row">
        <button class="meal-first" data-meal="${type}" aria-pressed="${mealDraft.first===type}" aria-label="${escape(T('first'))} · ${label}">${CardArt(type)}<span>${label} ×${m.stock[type]}<small>${escape(T('foodValue',{n:E.TYPES[type].food}))}</small></span></button>
        <strong>×${m.used[type]}</strong>
        <div class="meal-step"><button data-minus="${type}" aria-label="${escape(T('keep'))} · ${label} −1" ${n?'':'disabled'}>−</button><output>${n}</output><button data-plus="${type}" aria-label="${escape(T('keep'))} · ${label} +1" ${n>=Math.max(9,m.stock[type])?'disabled':''}>+</button></div>
      </div>`;
    };
    return `<p class="meal-note">${escape(T('mealHint'))}</p>
      <div class="meal-row headings"><span>${escape(T('first'))}</span><span>${escape(T('eat'))}</span><span>${escape(T('keep'))}</span></div>
      ${E.FOODS.map(row).join('')}
      <p id="meal-preview" role="status" class="${m.missing?'short':''}">${escape(T('food',{n:m.available,need:m.demand}))} · ${m.missing?'−'+hp:'+'+1} ♥</p>`;
  }
  function nightHTML(){
    const n=state.lastNight;if(!n)return '';
    const peopleAtNight=Math.max(1,Math.round(n.demand/([5,9].includes(n.day)?3:2)));
    return `<div class="night-art">${CardArt(n.missing?'berry':'stew')}</div><p>${escape(n.missing?T('nightHungry',{n:n.missing,damage:Math.ceil(n.missing/peopleAtNight)}):T('nightFed',{eaten:n.eaten,need:n.demand}))}</p>${state.mode==='story'?`<p>${escape(T(n.quest?'nightQuest':'nightNoQuest'))}</p>`:''}${Object.keys(n.reward).length?`<p class="tip">${escape(T('reward',{items:resourceList(n.reward)}))}</p>`:''}${E.enemies(state).length?`<p class="tip">${escape(T('battleHint'))}</p>`:''}`;
  }
  function journalHTML(){return `<ul class="journal">${[...state.log].reverse().map(item=>{const v={...item.values};if(v.recipe)v.recipe=R(v.recipe);if(v.type)v.type=C(v.type);return `<li>${escape(T('day',{n:item.day}))} · ${escape(T(item.key,v))}</li>`;}).join('')}</ul>`;}
  let action=()=>{};
  function openModal(type,carryPause=false){
    if(!carryPause)wasPaused=state.paused;
    E.pause(state,true);modalType=type;
    $('modal-close').hidden=!started||type==='night'||type==='result';
    let title='',html='',button=T('close');action=closeModal;
    if(type==='help'){
      title=T('introTitle');html=tutorialHTML();
      if(!started){
        button=T(loaded?'continue':'start');action=begin;
      }
    }
    if(type==='rations'){
      title=T('rations');html=mealHTML();button=T('serve');
      action=()=>{if(E.setRation(state,mealDraft))closeModal();};
    }
    if(type==='book'){title=T('book');html=`<p>${escape(T('recipeIntro'))}</p><div class="recipe-legend"><span>${escape(T('kept'))}</span><span>${escape(T('spent'))}</span></div><div class="recipe-list">${E.RECIPES.map(recipeHTML).join('')}</div>`;}
    if(type==='goal'){title=T('goal');html=goalHTML();}
    if(type==='inspect'){title=selectedCard()?C(selectedCard().type):T('inspect');html=inspectorHTML();}
    if(type==='menu'){title=T('menu');html=`<div class="menu-list"><button data-menu="save">${escape(T('save'))}</button><span id="save-status" role="status"></span><button data-menu="help">${escape(T('help'))}</button><button data-menu="log">${escape(T('log'))}</button><button data-menu="restart">${escape(T('restart'))}</button><p class="meta-note">${escape(T('seed',{n:state.seed}))}</p></div>`;}
    if(type==='log'){title=T('log');html=journalHTML();}
    if(type==='restart'){title=T('restart');html=`<p>${escape(T('restartText'))}</p>`;button=T('restartGo');action=()=>{state=E.create(state.seed);selected=null;page=0;loaded=false;broken=false;lastNightSeen=0;lastStatus='playing';begin();save();};}
    if(type==='night'){title=T('nightTitle',{n:state.lastNight.day});html=nightHTML();button=T('continueDay');action=()=>{wasPaused=false;closeModal();};}
    if(type==='result'){
      const won=state.status==='won';title=T(won?'winTitle':'loseTitle');const lose={people:'losePeople',beacon:'loseBeacon',population:'losePopulation',enemies:'loseEnemies'};
      html=`<div class="night-art">${CardArt(won?'beacon':'villager')}</div><p class="outcome-title">${escape(T(won?'winText':lose[state.reason]||'losePeople'))}</p>${won?`<p>${escape(T('freeText'))}</p><button data-menu="restart">${escape(T('restart'))}</button>`:''}`;
      button=T(won?'freeMode':'restartGo');action=()=>{if(won){E.free(state);lastStatus='playing';lastNightSeen=0;begin();}else{state=E.create(state.seed);page=0;selected=null;lastNightSeen=0;lastStatus='playing';begin();}save();};
    }
    $('modal').dataset.view=type;
    $('modal-title').innerHTML=ValleyMark('sprig')+escape(title);$('modal-content').innerHTML=html;$('modal-content').scrollTop=0;$('modal-action').textContent=button;
    if(!$('modal').open)$('modal').showModal();
    render();
  }
  function closeModal(){
    $('modal').close();modalType='';if(started&&state.status==='playing')E.pause(state,wasPaused);render();checkpoint();
    if(started&&state.status!=='playing')openModal('result');
  }
  function begin(){
    if(!started){
      try{
        const current=storage.getItem(STORAGE);
        if(current){const next=E.restore(current,state.seed);if(next.ok)state=next.state;}
        else if(loaded)state=E.create(state.seed);
      }catch{/* Keep the in-memory village when storage is unavailable. */}
      lastNightSeen=state.lastNight?.day||0;lastStatus=state.status;
    }
    started=true;wasPaused=false;$('modal').close();modalType='';E.pause(state,false);save();signature='';render();
    if(state.status!=='playing')openModal('result');
  }
  $('modal-action').onclick=()=>action();$('modal-close').onclick=closeModal;
  $('modal').addEventListener('cancel',event=>{event.preventDefault();if(started&&modalType!=='night'&&modalType!=='result')closeModal();});
  $('modal-content').addEventListener('click',event=>{
    const mealControl=event.target.closest('[data-meal],[data-minus],[data-plus]');
    if(mealControl&&modalType==='rations'){
      const {meal,plus,minus}=mealControl.dataset,type=meal||plus||minus;
      if(meal)mealDraft.first=mealDraft.first===type?'':type;
      else mealDraft.keep[type]=Math.max(0,(mealDraft.keep[type]||0)+(plus?1:-1));
      const body=$('modal-content'),top=body.scrollTop;
      body.innerHTML=mealHTML();body.scrollTop=top;
      body.querySelector('[data-'+(meal?'meal':plus?'plus':'minus')+'="'+type+'"]')?.focus({preventScroll:true});
      return;
    }
    const menu=event.target.closest('[data-menu]');
    if(menu){if(menu.dataset.menu==='save')$('save-status').textContent=T(save(true)?'saveOk':'saveFail');else openModal(menu.dataset.menu,true);}
    const pick=event.target.closest('[data-pick]');if(pick){selected=Number(pick.dataset.pick);closeModal();}
  });
  window.addEventListener('boopland:languagechange',()=>{signature='';render();if(modalType)openModal(modalType,true);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){E.pause(state,true);wasPaused=true;checkpoint();render();lastFrame=0;}});
  window.addEventListener('pagehide',()=>{E.pause(state,true);checkpoint();});
  window.addEventListener('keydown',event=>{if(event.code==='Space'&&!event.ctrlKey&&!event.altKey&&!event.metaKey&&!event.repeat&&!$('modal').open&&!['BUTTON','A'].includes(document.activeElement?.tagName)){event.preventDefault();$('pause').click();}});
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(frame);
  }
  function frame(now){
    scheduled = false;
    const running=started&&!state.paused&&state.status==='playing'&&!document.hidden&&!$('modal').open;
    if(lastFrame&&running)E.tick(state,Math.min(.25,(now-lastFrame)/1000));
    lastFrame=running?now:0;
    if(started&&state.status!==lastStatus){lastStatus=state.status;if(state.status!=='playing'){lastNightSeen=state.lastNight?.day||0;checkpoint();openModal('result');}}
    else if(started&&state.status==='playing'&&state.lastNight&&state.lastNight.day!==lastNightSeen){lastNightSeen=state.lastNight.day;checkpoint();openModal('night');}
    if(running&&now-renderAt>160){render();renderAt=now;}
    if(running&&now-saveAt>5000){checkpoint();saveAt=now;}
    if (running) schedule();
  }
  window.CardValley=Object.freeze({get state(){return state;},get selected(){return selected;},get page(){return page;},render});
  new ResizeObserver(measure).observe($('table'));
  B.apply();measure();openModal('help');
})();
