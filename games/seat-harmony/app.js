(() => {
  'use strict';
  const E=window.SeatHarmony, levels=PaperTrial.active
    ? window.SeatHarmonyLevels.map(l=>E.remix(l,PaperTrial.seed(l.id),PaperTrial.random(l.id)))
    : window.SeatHarmonyLevels, art=window.SeatHarmonyArt, I=window.BooplandI18n;
  const $=id=>document.getElementById(id), t=(key,values)=>I.t('seat-harmony.'+key,values), name=i=>t('p'+i);
  const key='boopland-seat-harmony-v1' + PaperTrial.suffix;
  document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',art.icon(el.dataset.icon)));
  if(!window.BooplandProgress)return;
  const storage=window.BooplandFeed?.storage ?? window.BooplandProgress({scores:{stars:'max'}});
  let raw=null, storageAvailable=true;
  try { raw=storage.getItem(key); } catch (_) { storageAvailable=false; }
  const restored=E.restore(raw,levels);
  let progress=restored.progress, selected=0, focused=0, hintTier=0, activeHint=null, dialogMode=null, drag=null, dragPointer=null, toastTimer;
  if (window.BooplandFeed) {
    progress.freeChoice = true;
    E.openLevel(progress, levels, window.BooplandFeed.pick(levels.length));
  }
  let partner=null;
  const level=()=>levels[progress.current], state=()=>progress.state;
  function node(tag, text, className) { const e=document.createElement(tag); if(text!==undefined)e.textContent=text; if(className)e.className=className; return e; }
  function button(text, handler, cls='') { const b=node('button',text,cls); b.addEventListener('click',handler);return b; }
  function persist(){
    try {
      storage.setItem(key,E.save(progress));
      if(!storageAvailable&&$('toast').textContent===t('saveUnavailable'))$('toast').hidden=true;
      storageAvailable=true;
    }
    catch(_){ if(storageAvailable) toast(t('saveUnavailable')); storageAvailable=false; }
  }
  function toast(message){ clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3800); }
  function ruleText(rule){ return t('rule_'+rule.type,{name:rule.target===undefined?'':name(rule.target),table:rule.table}); }
  function hintText(){
    if(!activeHint)return '';
    return t('hint'+activeHint.tier,{name:name(activeHint.person),seat:activeHint.seat+1,rule:ruleText(activeHint.rule)});
  }
  function seatDescription(s,at){
    const features=[];
    if(s.window)features.push(t('window'));
    if(s.aisle)features.push(t('aisle'));
    features.push(t('tableLabel',{table:s.table}));
    const occupant=state().placements.indexOf(at);
    const h=E.hazards(level(),state().placements,at,occupant);
    if(h.noise.length)features.push(t('noise'));
    if(h.scent.length)features.push(t('scent'));
    return t('seatFeatures',{seat:t('seat',{n:at+1}),features:features.join(' · ')});
  }
  function renderBoard(result){
    const l=level(), board=$('board'), scene=String(l.scene);
    if(board.dataset.scene!==scene){
      board.dataset.scene=scene;
      $('scene-icon').innerHTML=art.icon('scene'+scene);
      $('scenery').innerHTML=art.scenery(l.scene);
    }
    $('seats').replaceChildren();
    l.seats.forEach((s,at)=>{
      const b=node('button',undefined,'seat'+(l.scene===2?' ferry':'')+(s.window?' window':'')+(s.aisle?' aisle':''));
      b.dataset.seat=String(at);
      const pos=art.position(l,s);b.style.left=pos.x+'%';b.style.top=pos.y+'%';
      const person=state().placements.indexOf(at), h=E.hazards(l,state().placements,at,person);
      b.dataset.noise=String(h.noise.length>0); b.dataset.scent=String(h.scent.length>0);
      const label=node('span',undefined,'seat-label');
      label.innerHTML=(s.window?art.icon('window'):'')+(s.aisle?art.icon('aisle'):'');
      label.append(node('span',String(at+1)+' '+s.table));
      b.append(label);
      b.append(node('span',(h.noise.length?'♪':'')+(h.scent.length?'≋':''),'seat-markers'));
      if(person>=0){
        const p=l.people[person];
        const portrait=node('span',undefined,'seat-person');
        portrait.innerHTML=art.portrait(person,p.noisy,p.scented,pos.x>50);
        b.append(portrait);
        b.classList.add(result.guests[person].happy?'is-happy':'is-unhappy');
        b.append(node('span',result.guests[person].happy?'✓':'!','status-dot'));
        b.setAttribute('aria-label',name(person)+', '+seatDescription(s,at)+', '+t(result.guests[person].happy?'satisfied':'needsWork'));
      }else{b.setAttribute('aria-label',t('emptySeat',{n:at+1})+', '+seatDescription(s,at));}
      if (partner!==null && partner>=0) {
        b.classList.toggle('partner',person===partner);
        const mate=E.pairDestination(l,state(),selected,partner,at);
        if (mate>=0) {
          b.classList.add('pair-destination');
          b.append(node('span','↝ '+(mate+1),'pair-tag'));
          b.setAttribute('aria-label',b.getAttribute('aria-label')+' + '+name(partner)+' → '+(mate+1));
        }
      }
      if(person===selected)b.classList.add('is-selected');
      if(activeHint && activeHint.tier>=2 && (activeHint.tier===3?activeHint.seat===at:activeHint.candidates.includes(at)))b.classList.add('hint-seat');
      b.title=seatDescription(s,at);b.dataset.occupant=String(person);b.setAttribute('aria-pressed',String(person>=0&&person===selected));
      $('seats').append(b);
    });
  }
  function renderRoster(result){
    $('roster').replaceChildren();
    level().people.forEach((p,i)=>{
      const status=result.guests[i];
      const b=node('button',undefined,'guest-card'+(state().placements[i]!==null?' seated':'')+(selected===i?' selected':'')+(status.happy?' happy':status.seated?' unhappy':''));
      b.dataset.person=String(i); b.innerHTML=art.portrait(i,p.noisy,p.scented);
      b.append(node('span',name(i),'guest-name'));
      b.append(node('span',status.happy?'✓':status.seated?'!':'·','status-dot'));
      b.setAttribute('aria-label',t('guest',{name:name(i),status:t(status.happy?'satisfied':status.seated?'needsWork':'waiting')}));
      b.setAttribute('aria-pressed',String(selected===i));
      $('roster').append(b);
    });
  }
  function renderInspector(result){
    const box=$('inspector');box.replaceChildren();
    if(focused===null || !level().people[focused]){
      const p=node('div',undefined,'inspector-placeholder');p.innerHTML=art.portrait(0);p.append(node('div',t('selectGuest')));box.append(p);return;
    }
    const p=level().people[focused], status=result.guests[focused], head=node('div',undefined,'inspector-head');
    const portrait=node('span',undefined,'portrait-frame');portrait.innerHTML=art.portrait(focused,p.noisy,p.scented);head.append(portrait);
    const label=node('div',undefined,'name');label.append(node('h2',name(focused)));
    const traits=[p.noisy?t('noisy'):'',p.scented?t('scented'):''].filter(Boolean);
    label.append(node('div',traits.join(' · ')||t('wishes'),'traits'));
    head.append(label);
    if(status.seated&&result.seated>=2){
      const pair=button(partner===null?t('pair'):'×',()=>{
        selected=focused;
        partner=partner===null?-1:null;
        activeHint=null;hintTier=0;render();
        $('pair')?.focus({preventScroll:true});
      });
      pair.id='pair';pair.setAttribute('aria-label',t(partner===null?'pair':'close'));head.append(pair);
    }
    const remove=button(t('remove'),()=>performMove(focused,null));remove.disabled=state().placements[focused]===null;remove.id='return-waiting';head.append(remove);box.append(head);
    const scroll=node('div',undefined,'rule-scroll');
    if(partner!==null)scroll.append(node('p',partner===-1?t('pairPick'):t('pairPlace',{name:name(partner)}),'hint-note'));
    if(activeHint){const hint=node('p',hintText(),'hint-note');hint.id='hint-note';scroll.append(hint);}
    const list=node('ul',undefined,'wish-list');
    p.rules.forEach((rule,i)=>{
      const r=status.rules[i], li=node('li');li.dataset.ok=String(r.ok);li.dataset.rule=rule.type;
      li.append(node('span',r.ok===true?'✓':r.ok===false?'×':'·','rule-status'));
      const text=node('div',ruleText(rule));
      if(r.ok!==true && r.reason!=='unseated'){
        const reason=r.reason==='waiting'?t('waitFor',{name:name(r.target)}):r.distance!==undefined?(['together','separate'].includes(rule.type)?t('actualTables',{a:r.tables[0],b:r.tables[1]}):t('actualDistance',{n:r.distance})):r.sources?t('affected',{names:r.sources.map(v=>v==='environment'?t(rule.type==='quiet'?'noiseSource':'scentSource'):name(v)).join(', ')}):t('notMatched');
        text.append(node('small',reason));
      }
      li.append(text);list.append(li);
    });scroll.append(list);
    if(!activeHint&&!status.seated)scroll.append(node('p',t(selected===null?'selectGuest':'selectToMove'),'move-note'));
    box.append(scroll);
  }
  function render(){
    document.title=t('title');I.apply();
    $('scene-name').textContent=t('scene'+level().scene);
    $('level-number').textContent=t('level',{n:progress.current+1});
    const result=E.evaluate(level(),state());
    $('happy-count').textContent=t('happy',{n:result.happy,total:level().people.length});
    $('move-count').textContent=t('moves',{n:state().moves});
    $('undo').disabled=!state().history.length;
    $('hint-label').textContent=result.won?t(progress.current===31?'journey':'next'):activeHint?t('hintStage',{n:activeHint.tier}):t('hint');
    $('hint').classList.toggle('won',result.won);
    $('restart').title=t('starGoal',{n:level().par});
    renderBoard(result);renderRoster(result);renderInspector(result);
  }
  function clearHint(){partner=null;hintTier=0;activeHint=null;}
  function pairWith(person){
    if(person===selected || state().placements[person]==null)return;
    partner=person;render();
    if (!level().seats.some((_,i)=>E.pairDestination(level(),state(),selected,partner,i)>=0)) toast(t('pairBlocked'));
  }
  function select(person){if(partner===-1)return pairWith(person);selected=person;focused=person;clearHint();render();}
  function performMove(person,to){
    const paired=partner!==null && partner>=0 && person===selected && to!==null;
    if(paired && E.pairDestination(level(),state(),selected,partner,to)<0){toast(t('pairBlocked'));return;}
    if(paired?E.shiftPair(level(),state(),person,partner,to):E.move(level(),state(),person,to)){
      focused=person;selected=null;clearHint();
      const won=E.markWin(progress,levels);if(won)PaperTrial.win();persist();render();
      if(to!==null) $('seats').children[to].classList.add('arrived');
      if(won)showWin();
    }
  }
  function updateJourney(entering=false){
    if(window.BooplandFeed||!storageAvailable)return;
    try{
      const current=storage.getItem(key);
      if(!current)return;
      const latest=E.restore(current,levels);
      if(latest.recovered)return;
      if(entering&&current!==raw){progress=latest.progress;render();}
      else progress.stars=latest.progress.stars;
    }catch{storageAvailable=false;}
  }
  function closeDialog(){
    const old=dialogMode;dialogMode=null;$('modal').close();
    if(old==='intro'){updateJourney(true);progress.introSeen=true;persist();if(restored.recovered)toast(t('saveRecovered'));else if(!storageAvailable)toast(t('saveUnavailable'));}
  }
  function dialog(mode,title){
    $('modal').dataset.mode=mode;
    $('modal-body').scrollTop=0;
    dialogMode=mode;$('modal-title').textContent=title;$('modal-body').replaceChildren();$('modal-actions').replaceChildren();
    if(!$('modal').open)$('modal').showModal();
  }
  function showGuide(intro=false){
    dialog(intro?'intro':'help',t(intro?'title':'helpTitle'));
    if(intro){
      const cover=node('div',undefined,'journey-cover');
      $('modal-body').append(cover,node('h3',t('helpTitle')),node('p',t('helpIntro')),node('p',t('helpControls')));
      $('modal-actions').append(button(t('start'),closeDialog,'primary'));
      return;
    }
    PaperTrial.mount($('modal-body'),'seats');
    const diagram=node('div',undefined,'guide-art');
    diagram.dataset.scene=String(level().scene);
    diagram.innerHTML=art.portrait(2)+'<span>→</span><span class="example-seat">'+art.portrait(2)+'<span class="status-dot">✓</span></span>';
    $('modal-body').append(diagram);
    ['helpIntro','helpControls','pairHelp','helpDistance','helpHazards','helpHints','helpStars','helpSave'].forEach((k,i)=>{
      const p=node('p',undefined,'guide-text');if(i>0)p.append(node('span',String(i),'guide-number'));p.append(document.createTextNode(t(k)));$('modal-body').append(p);
    });
    $('modal-actions').append(button(t('continue'),closeDialog,'primary'));
  }
  function showMap(){
    updateJourney();
    dialog('map',t('mapTitle'));
    $('modal-body').append(node('p',t('totalStars',{n:progress.stars.reduce((a,b)=>a+b,0)})));
    for(let scene=0;scene<4;scene++){
      const group=node('section',undefined,'map-scene');
      group.append(node('h3',t('scene'+scene)));
      const grid=node('div',undefined,'map-grid');
      for(let j=0;j<8;j++){
        const id=scene*8+j, b=button(String(id+1),()=>{
          if(id!==progress.current){if(E.openLevel(progress,levels,id)){selected=0;focused=0;clearHint();persist();render();}}
          closeDialog();
        },'map-level'+(id===progress.current?' current':''));
        b.dataset.level=String(id);b.disabled=id>E.unlocked(progress);
        b.title=b.disabled?t('locked'):t('level',{n:id+1});
        b.append(node('small',progress.stars[id]?'★'.repeat(progress.stars[id]):b.disabled?'—':'·'));grid.append(b);
      }
      group.append(grid);$('modal-body').append(group);
    }
    $('modal-actions').append(button(t('continue'),closeDialog,'primary'));
  }
  function advance(){
    if(progress.current===31){showMap();return;}
    if(E.openLevel(progress,levels,progress.current+1)){selected=0;focused=0;clearHint();closeDialog();persist();render();}
  }
  function restart(){progress.state=E.restart(level());selected=0;focused=0;clearHint();closeDialog();persist();render();}
  function showReset(){
    dialog('reset',t('resetTitle'));$('modal-body').append(node('p',t('resetBody')));
    $('modal-actions').append(button(t('cancel'),closeDialog),button(t('confirmReset'),restart,'primary'));
  }
  function showWin(){
    const final=progress.current===31 && progress.stars.every(n=>n>0), score=E.stars(level(),state());
    dialog('win',t(final?'allTitle':'winTitle'));
    const celebration=node('div',undefined,'win-art');
    const guests=level().people.map((_,i)=>i).sort((a,b)=>state().placements[a]-state().placements[b]);
    celebration.innerHTML='<div>'+guests.map(i=>art.portrait(i)).join('')+'</div>';
    $('modal-body').append(celebration);
    $('modal-body').append(node('div','★'.repeat(score)+'☆'.repeat(3-score),'win-stars'));
    const detail=node('div',undefined,'win-detail');detail.append(node('p',t('winBody',{moves:state().moves,hints:state().hints})),node('p',t('totalStars',{n:progress.stars.reduce((a,b)=>a+b,0)})));
    if(final)detail.append(node('p',t('allBody')));$('modal-body').append(detail);
    $('modal-actions').append(button(t('replay'),restart),button(t(progress.current===31?'journey':'next'),advance,'primary'));
  }
  $('roster').addEventListener('click',event=>{
    if (event.detail && dragPointer !== null && (!event.pointerId || event.pointerId === dragPointer || event.pointerType === 'mouse' || event.sourceCapabilities?.firesTouchEvents)) { dragPointer = null; return; }
    const b=event.target.closest('[data-person]');if(b)select(Number(b.dataset.person));
  });
  $('seats').addEventListener('click',event=>{
    if (event.detail && dragPointer !== null && (!event.pointerId || event.pointerId === dragPointer || event.pointerType === 'mouse' || event.sourceCapabilities?.firesTouchEvents)) { dragPointer = null; return; }
    const b=event.target.closest('[data-seat]');if(!b)return;
    const seat=Number(b.dataset.seat), person=state().placements.indexOf(seat);
    if(partner===-1){if(person>=0)pairWith(person);return;}
    if(selected!==null && state().placements[selected]!==seat)performMove(selected,seat);
    else if(person>=0)select(person);
  });
  function previewSeat(target) {
    const result = E.evaluate(level(), state());
    let text = t('happy', { n: result.happy, total: level().people.length });
    if (target && drag) {
      const preview = { placements: state().placements.slice(), history: [], moves: 0 };
      const to=Number(target.dataset.seat);
      const paired=partner!==null&&partner>=0&&drag.person===selected;
      if (paired ? E.shiftPair(level(),preview,drag.person,partner,to) : E.move(level(), preview, drag.person, to)) {
        if (paired) $('seats').children[preview.placements[partner]].classList.add('drop-hover');
        const delta = E.evaluate(level(), preview).happy - result.happy;
        if (delta) text += ' (' + (delta > 0 ? '+' : '') + delta + ')';
      }
    }
    $('happy-count').textContent = text;
  }
  function startPointer(event){
    if(!event.isPrimary||drag)return;
    dragPointer=null;
    if(event.button!==0 || $('modal').open)return;
    let person=-1;
    const card=event.target.closest('[data-person]'),seat=event.target.closest('[data-seat]');
    if(card)person=Number(card.dataset.person);
    else if(seat)person=state().placements.indexOf(Number(seat.dataset.seat));
    if(person<0 || partner!==null && (partner<0||person!==selected))return;
    drag={person,id:event.pointerId,x:event.clientX,y:event.clientY,active:false};
  }
  $('roster').addEventListener('pointerdown',startPointer);$('seats').addEventListener('pointerdown',startPointer);
  document.addEventListener('pointermove',event=>{
    if(!drag || event.pointerId!==drag.id)return;
    if(!drag.active && Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>7){
      drag.active=true;const p=level().people[drag.person];$('drag-ghost').innerHTML=art.portrait(drag.person,p.noisy,p.scented);$('drag-ghost').hidden=false;
    }
    if(drag.active){
      event.preventDefault();$('drag-ghost').style.left=event.clientX+'px';$('drag-ghost').style.top=event.clientY+'px';
      document.querySelectorAll('.drop-hover').forEach(e=>e.classList.remove('drop-hover'));
      const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-seat]');if(target)target.classList.add('drop-hover');
      drag.target = target; previewSeat(target);
    }
  },{passive:false});
  document.addEventListener('pointerup',event=>{
    if(!drag || event.pointerId!==drag.id)return;
    if(drag.active){
      dragPointer=event.pointerId;
      const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-seat]');
      if(target)performMove(drag.person,Number(target.dataset.seat));
      else {const r=$('roster').getBoundingClientRect();if(event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom)performMove(drag.person,null);}
    }
    drag=null;previewSeat(null);$('drag-ghost').hidden=true;document.querySelectorAll('.drop-hover').forEach(e=>e.classList.remove('drop-hover'));
  });
  document.addEventListener('pointercancel',event=>{if(event.pointerId!==drag?.id)return;drag=null;previewSeat(null);$('drag-ghost').hidden=true;document.querySelectorAll('.drop-hover').forEach(e=>e.classList.remove('drop-hover'));});
  $('undo').addEventListener('click',()=>{if(E.undo(state())){selected=null;clearHint();persist();render();}});
  $('hint').addEventListener('click',()=>{
    if(E.evaluate(level(),state()).won){advance();return;}
    partner=null;hintTier=hintTier%3+1;activeHint=E.hint(level(),state(),hintTier,activeHint?.person);
    if(activeHint){selected=activeHint.person;focused=activeHint.person;persist();render();}
  });
  $('restart').addEventListener('click',showReset);$('journey').addEventListener('click',showMap);$('help').addEventListener('click',()=>showGuide(false));$('modal-close').addEventListener('click',closeDialog);
  $('modal').addEventListener('cancel',event=>{event.preventDefault();closeDialog();});
  window.addEventListener('boopland:languagechange',()=>{const mode=dialogMode;render();if(mode==='intro'||mode==='help')showGuide(mode==='intro');else if(mode==='map')showMap();else if(mode==='reset')showReset();else if(mode==='win')showWin();});
  // Read-only diagnostics used by integration tests. All play still goes through UI actions.
  window.SeatHarmonyApp=Object.freeze({snapshot:()=>JSON.parse(E.save(progress))});
  render();
  if(!window.BooplandFeed && !progress.introSeen)showGuide(true);
  else if(E.evaluate(level(),state()).won)showWin();
  else if(restored.recovered)toast(t('saveRecovered'));
})();
