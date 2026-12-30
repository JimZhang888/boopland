(function () {
  'use strict';
  const extraText = {
    link: ["反向联动车","Paired cars","逆連動車","반대 연동차","Voitures liées","Gekoppelte Autos","Coches enlazados","Carros ligados","Xe liên kết","Bağlı araçlar","Mobil berpasangan","反向聯動車","Парные машины","Auto abbinate"],
    rule: ["两辆带 ◆ 的车反向同移，任意一辆受阻都会停下。","Cars marked ◆ move the same distance in opposite directions. Block either and both stop.","◆ の車は逆方向に同じだけ進みます。片方が詰まると両方止まります。","◆ 두 차량은 반대 방향으로 같은 거리만큼 움직여요. 한쪽이 막히면 둘 다 멈춰요.","Les ◆ avancent en sens opposés sur la même distance. Si l’une bloque, les deux s’arrêtent.","◆ fahren gleich weit in Gegenrichtung. Steht eine fest, stehen beide.","Los ◆ recorren la misma distancia en sentidos opuestos. Si uno se atasca, ambos paran.","Os ◆ andam o mesmo tanto em sentidos opostos. Se um trava, os dois param.","Hai xe ◆ đi ngược chiều cùng số ô. Một xe bị chặn thì cả hai dừng.","◆ araçlar eşit mesafeyi zıt yönde gider. Biri takılırsa ikisi de durur.","Kedua ◆ bergerak sama jauh ke arah berlawanan. Jika satu terhalang, keduanya berhenti.","兩輛帶 ◆ 的車反向同移，任意一輛受阻都會停下。","Машины ◆ едут на равное число клеток в разные стороны. Препятствие остановит обе.","Le auto ◆ si muovono della stessa distanza in versi opposti. Se una è bloccata, si fermano entrambe."],
    classic: ["返回经典模式","Back to classic","通常モードに戻る","기본 모드로","Mode classique","Klassik spielen","Modo clásico","Modo clássico", "Quay lại cổ điển", "Klasik'e dön", "Kembali ke klasik", "返回經典模式", "Вернуться к классическому", "Torna al classico"],
    workshop: ["维修限行","Repair zone","修理中の車","수리 구역","En réparation","Werkstatt","En reparación","Em manutenção", "Khu vực sửa chữa", "Tamir bölgesi", "Zona perbaikan", "維修限行", "Ремонтная зона", "Zona di riparazione"],
    stuck: ["{id} 车维修中，不能移动","Car {id} is out of service","{id} は修理中で動かせません","{id} 차량 수리 중 · 이동 불가","Voiture {id} immobilisée","Auto {id} ist gesperrt","Vehículo {id} inmovilizado","Carro {id} imobilizado", "Xe {id} đang sửa, không thể di chuyển", "{id} aracı tamirde, hareket edemez", "Mobil {id} sedang diperbaiki dan tak bisa bergerak", "{id} 車維修中，不能移動", "Машина {id} в ремонте и не двигается", "Auto {id} in riparazione, non si muove"],
    note: ["带 × 的车不能动。两种模式独立存档。","Cars marked × stay put. Separate saves.","×の車は動かせません。進行は別々に保存。","× 차량은 고정됩니다. 모드별 저장.","Les voitures × sont fixes. Sauvegardes séparées.","Autos mit × stehen fest. Getrennte Spielstände.","Los coches con × no se mueven. Guardado independiente.","Carros com × não se movem. Progresso separado.", "Xe có dấu × không thể đi. Hai chế độ lưu riêng.", "× işaretli araçlar hareket etmez. İki mod ayrı kaydedilir.", "Mobil bertanda × tak bisa bergerak. Kedua mode disimpan terpisah.", "帶 × 的車不能動。兩種模式獨立存檔。", "Машины со знаком × неподвижны. У каждого режима своё сохранение.", "Le auto contrassegnate con × sono ferme. Le due modalità si salvano separatamente."]
  };
  BooplandI18n.register('pocket-trafficPlus', Object.fromEntries(BooplandI18n.languages.map(({code}, i) =>
    [code, Object.fromEntries(Object.entries(extraText).map(([key, values]) => [key, values[i]]))])));
  const plus = (key, args) => BooplandI18n.t('pocket-trafficPlus.' + key, args);

  const E=window.PocketTraffic, classic=window.PocketTrafficLevels, Save=window.PocketTrafficSave, I=window.BooplandI18n;
  const $=id=>document.getElementById(id), t=(key,values)=>I.t(`pocketTraffic.${key}`,values);
  if (!window.BooplandBook || !window.BooplandProgress) return;
  const storage = window.BooplandBook({
    groups: [['current', 'levelId', 'trail', 'checkpoint']], records: { records: 'min' }
  });
  // Each workshop has a different shortest path and its own replay history.
  const repairs = [[1,"B",8],[1,"F",8],[11,"H",15],[18,"A",15],[18,"K",15],[18,"D",15],[19,"E",18],[39,"E",25],[54,"E",26],[42,"A",27],[50,"A",28],[36,"E",29],[36,"K",29],[62,"E",31],[62,"J",32]].map(([index,fixed,optimal],i) => ({
    vehicles:classic[index].vehicles, chapter:classic[index].chapter, id:'repair-'+i, fixed, optimal
  }));
  const linked=E.paired(classic);
  let levels=classic;
  try {
    const mode=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(Save.KEY+'-mode');
    levels=mode==='linked'?linked:mode==='repair'?repairs:classic;
  } catch {}
  const books=new Map();
  function readBook(refresh=false){
    if(!books.has(levels)){
      const suffix=levels===linked?'-linked':'-repair';
      const book=levels===classic ? storage : {
        getItem:key=>storage.getItem(key+suffix),
        setItem:(key,data)=>storage.setItem(key+suffix,data)
      };
      books.set(levels,{...Save.read(book,levels),book});
    }else if(refresh && !window.BooplandFeed){
      const entry=books.get(levels);
      if(entry.available){
        const latest=Save.read(entry.book,levels);
        if(latest.available)entry.progress=latest.progress;
      }
    }
    return books.get(levels);
  }
  function switchBook(next){
    persist(); closeDialog(); cancelHint(); drag=selected=previewTo=null;
    levels=next;
    try {(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(Save.KEY+'-mode', levels===linked?'linked':levels===classic?'classic':'repair');} catch {}
    progress=readBook(true).progress; levelFilter='all';
    say(progress.session.trail.length?'resumed':'welcome'); buildCars(); persist(); resizeBoard(); render();
  }
  const loaded=readBook();
  let progress=loaded.progress, storageAvailable=loaded.available;
  if (window.BooplandFeed) {
    progress.current = window.BooplandFeed.pick(classic.length);
    progress.session = E.newSession(classic[progress.current]);
  }
  let selected=null, previewTo=null, hintAction=null, searchToken=0, searching=false, drag=null, handledPointer=null;
  let message={key:progress.recovered?'recovered':progress.session.trail.length?'resumed':'welcome',values:{}};
  let dialogView=null;
  let levelFilter='all', routeResult=null;
  const level=()=>levels[progress.current], session=()=>progress.session;
  const carName=id=>id==='X'?t('target'):t('car',{id});
  const direction=a=>a.dx<0?'left':a.dx>0?'right':a.dy<0?'up':'down';
  const count=a=>Math.abs(a.dx||a.dy);
  const actionValues=a=>({name:carName(a.id),direction:t(direction(a)),count:count(a)});
  function say(key,values={}) { message={key,values}; $('status').textContent=t(key,values); }
  function persist() {
    const entry=readBook();
    storageAvailable=entry.available=Save.write(entry.book,progress,levels);
    $('save-status').textContent=window.BooplandFeed?.saveNote ?? t(storageAvailable?'saved':'saveOff');
  }
  function cancelHint() { searchToken++; searching=false; hintAction=null; }
  function selectedIndex() { return level().vehicles.findIndex(v=>v.id===selected); }
  function selectedAction() {
    const i=selectedIndex(); if(i<0||previewTo===null)return null;
    const v=level().vehicles[i], d=previewTo-session().positions[i];
    return d?{id:v.id,dx:v.axis==='h'?d:0,dy:v.axis==='v'?d:0}:null;
  }
  function optionsFor(id) { return E.legalMoves(level(),session().positions).filter(a=>a.id===id); }
  function positionOf(action) { const i=level().vehicles.findIndex(v=>v.id===action.id); return session().positions[i]+action.dx+action.dy; }
  function setGeometry(node,v,position) {
    const x=v.axis==='h'?position:v.lane, y=v.axis==='h'?v.lane:position;
    node.style.left=`calc(${x*100/6}% + 4px)`;
    node.style.top=`calc(${y*100/6}% + 4px)`;
    node.style.width=`calc(${(v.axis==='h'?v.length:1)*100/6}% - 8px)`;
    node.style.height=`calc(${(v.axis==='v'?v.length:1)*100/6}% - 8px)`;
  }
  function buildCars() {
    $('vehicles').replaceChildren();
    const modelCounts = {2:0, 3:0};
    level().vehicles.forEach((v,i)=>{
      const node=document.createElement('button'); node.type='button'; node.id=`car-${v.id}`; node.dataset.car=v.id;
      node.className=`vehicle ${v.axis==='v'?'vertical':'horizontal'}${i===0?' target':''}`;
      node.style.setProperty('--length',v.length);
      const modelNumber = v.id === 'X' ? 0 : modelCounts[v.length]++;
      node.append(window.PocketTrafficArt.drawing(v,modelNumber));
      const label=document.createElement('span'); label.className='car-label'; label.textContent=v.id; label.setAttribute('aria-hidden','true');
      node.append(label);
      const companion=E.mate(level(),v.id);
      if(companion) {
        node.classList.add('tethered');
        node.setAttribute('aria-description',plus('rule'));
      }
      node.addEventListener('focus',()=>{if(selected!==v.id&&!E.won(level(),session().positions))select(v.id);});
      node.addEventListener('click',event=>{
        if (event.detail && handledPointer !== null && (!event.pointerId || event.pointerId === handledPointer || event.pointerType === 'mouse' || event.sourceCapabilities?.firesTouchEvents)) { handledPointer = null; return; }
        select(v.id);
      });
      node.addEventListener('pointerdown',event=>startDrag(event,v.id));
      node.addEventListener('pointermove',dragMove);
      node.addEventListener('pointerup',endDrag);
      node.addEventListener('pointercancel',cancelDrag);
      node.addEventListener('lostpointercapture',()=>{if(drag)cancelDrag();});
      $('vehicles').append(node);
    });
  }
  function renderDestinations() {
    $('destinations').replaceChildren();
    if(!selected||drag||E.won(level(),session().positions))return;
    const i=selectedIndex(), v=level().vehicles[i], current=session().positions[i];
    optionsFor(selected).forEach(a=>{
      const to=positionOf(a); if(to===6)return;
      const endpoint=to<current?to:to+v.length-1;
      const node=document.createElement('button'); node.className='destination';
      node.style.left=`${(v.axis==='h'?endpoint:v.lane)*100/6}%`;
      node.style.top=`${(v.axis==='v'?endpoint:v.lane)*100/6}%`;
      node.setAttribute('aria-label',t('destinationLabel',actionValues(a)));
      const span=document.createElement('span'); span.textContent=count(a); span.setAttribute('aria-hidden','true'); node.append(span);
      node.addEventListener('click',()=>apply(a)); $('destinations').append(node);
    });
  }
  function render() {
    const l=level(), s=session(), done=E.won(l,s.positions), i=selectedIndex(), v=l.vehicles[i];
    $('level-stat').textContent=`${String(progress.current+1).padStart(2,'0')} / ${levels.length}`;
    $('moves').textContent=s.trail.length; $('minimum').textContent=l.optimal; $('best').textContent=progress.records[l.id]??'—';
    $('chapter').textContent=l.pair?'◆ '+l.pair[0]+' ⇄ '+l.pair[1]+' · '+plus('link'):l.fixed?plus('stuck',{id:l.fixed}):t(`chapter${l.chapter}`);
    $('progress-note').textContent=t('progress',{done:Object.keys(progress.records).length,total:levels.length});
    l.vehicles.forEach((car,j)=>{
      const node=$(`car-${car.id}`), p=s.positions[j];
      node.hidden=j===0&&done; node.disabled=done||car.id===l.fixed;
      node.classList.toggle('repair-car',car.id===l.fixed);
      setGeometry(node,car,p);
      node.setAttribute('aria-pressed',String(car.id===selected));
      node.setAttribute('aria-label',car.id===l.fixed?plus('stuck',{id:car.id}):t('vehicleLabel',{name:carName(car.id),axis:t(car.axis==='h'?'horizontal':'vertical'),length:car.length,row:(car.axis==='h'?car.lane:p)+1,col:(car.axis==='v'?car.lane:p)+1}));
      const follower=drag && E.mate(l,drag.id)===car.id;
      const moving=drag?.id===car.id || !!follower;
      node.classList.toggle('dragging',moving);
      const d=moving&&previewTo!==null?(follower?drag.from-previewTo:previewTo-p):0, cell=$('board').clientWidth/6;
      node.style.transform=moving?`translate(${car.axis==='h'?d*cell:0}px,${car.axis==='v'?d*cell:0}px)`:'';
    });
    const a=selectedAction();
    $('selection').textContent=a?(previewTo===6?t('previewExit'):t('preview',actionValues(a))):selected?t('selected',{name:carName(selected)}):t('noSelection');
    $('cancel-preview').hidden=!a;
    $('commit').disabled=!a||done;
    $('commit').hidden=!a||done||!!drag;
    $('commit').textContent=t('slide');
    const opts=selected?optionsFor(selected).map(positionOf):[];
    $('undo').disabled=!s.history.length;
    $('hint').disabled=done||searching;
    $('hint-label').textContent=t(searching?'thinking':hintAction?'hintApply':'hint');
    $('ghost').hidden=!a||previewTo===6||done||!!drag;
    if(a&&previewTo!==6&&v)setGeometry($('ghost'),v,previewTo);
    const twin=$('twin-ghost');
    const partner=a&&E.mate(l,a.id);
    twin.hidden=!partner || done || !!drag;
    if(!twin.hidden){
      const j=l.vehicles.findIndex(v=>v.id===partner);
      setGeometry(twin,l.vehicles[j],s.positions[j]-a.dx-a.dy);
    }
    const canExit=selected==='X'&&opts.includes(6)&&!done;
    $('exit').disabled=!canExit; $('exit').classList.toggle('preview',a&&previewTo===6);
    $('status').textContent=l.pair&&['welcome','resumed','reset','selectHelp','checkpointRestored'].includes(message.key)?plus('rule'):l.fixed&&['welcome','resumed','reset'].includes(message.key)?plus('stuck',{id:l.fixed}):t(message.key,message.values);
    $('save-status').textContent=window.BooplandFeed?.saveNote ?? t(storageAvailable?'saved':'saveOff');
    renderDestinations();
  }
  function select(id,keepHint=false,keepMessage=false) {
    if(E.won(level(),session().positions))return;
    if(!keepHint)cancelHint();
    selected=id; previewTo=null;
    if(!keepMessage)say('selectHelp'); render();
  }
  function nudge(sign) {
    const i=selectedIndex(); if(i<0||E.won(level(),session().positions))return;
    cancelHint();
    const current=session().positions[i], from=previewTo??current;
    const choices=[current,...optionsFor(selected).map(positionOf)].sort((a,b)=>a-b);
    const to=sign>0?choices.find(p=>p>from):choices.filter(p=>p<from).at(-1);
    if(to===undefined){say('blocked');return;}
    previewTo=to===current?null:to; render();
  }
  function apply(action) {
    const next=E.play(level(),session(),action);
    if(!next){say('blocked');return false;}
    cancelHint(); drag=null; previewTo=null; selected=action.id; progress.session=next;
    const didWin=E.won(level(),next.positions);
    if(didWin){
      const old=progress.records[level().id];
      progress.records[level().id]=Math.min(old??Infinity,next.trail.length);
      say('victory');
    }else say('moved',actionValues(action));
    persist(); render();
    if(didWin)openDialog('win');
    else $(`car-${selected}`)?.focus({preventScroll:true});
    return true;
  }
  function undo() {
    if(!session().history.length)return;
    cancelHint(); drag=null; previewTo=null;
    progress.session=E.undo(session());
    say('undone'); persist(); render();
  }
  function restart() {
    cancelHint(); drag=null; selected=null; previewTo=null;
    progress.session=E.newSession(level());
    say('reset'); persist(); render();
  }
  function requestRestart() {
    if(session().trail.length)openDialog('restart');else restart();
  }
  function loadLevel(index) {
    if(index===progress.current){closeDialog();return;}
    closeDialog(); cancelHint(); drag=null; selected=null; previewTo=null;
    progress.current=index; progress.session=E.newSession(level()); progress.checkpoint=null;
    say('welcome'); buildCars(); persist(); resizeBoard(); render();
  }
  function requestHint() {
    if(searching||E.won(level(),session().positions))return;
    if(hintAction){apply(hintAction);return;}
    const token=++searchToken, search=E.createSolver(level(),session().positions);
    searching=true; previewTo=null; render();
    function tick(){
      if(token!==searchToken)return;
      const result=search.step(450);
      if(!result){setTimeout(tick,0);return;}
      searching=false;
      if(!result.solvable||!result.moves.length){say('hintLimit');render();return;}
      hintAction=result.moves[0]; selected=hintAction.id; previewTo=positionOf(hintAction);
      say(previewTo===6?'hintExit':'hintReady',actionValues(hintAction)); render();
    }
    setTimeout(tick,20);
  }
  function startDrag(event,id) {
    handledPointer=null;
    if(E.won(level(),session().positions)||(event.pointerType==='mouse'&&event.button!==0))return;
    if(drag)return;
    select(id,false,true);
    const i=selectedIndex();
    drag={id,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,from:session().positions[i],moved:false};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function dragMove(event) {
    if(!drag||event.pointerId!==drag.pointerId)return;
    const v=level().vehicles[selectedIndex()], cell=$('board').clientWidth/6;
    const distance=v.axis==='h'?event.clientX-drag.startX:event.clientY-drag.startY;
    if(Math.abs(distance)>6)drag.moved=true;
    if(!drag.moved)return;
    let desired=drag.from+Math.round(distance/cell);
    const choices=[drag.from,...optionsFor(drag.id).map(positionOf)];
    if(drag.id==='X'&&desired>=5&&choices.includes(6))desired=6;
    previewTo=choices.reduce((best,p)=>Math.abs(p-desired)<Math.abs(best-desired)?p:best,drag.from);
    if(previewTo===drag.from)previewTo=null;
    render();
  }
  function endDrag(event) {
    if(!drag||event.pointerId!==drag.pointerId)return;
    const moved=drag.moved, action=selectedAction();
    drag=null;
    if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
    handledPointer=event.pointerId;
    if(moved&&action)apply(action);
    else {previewTo=null;say(moved?'blocked':'selectHelp');render();}
  }
  function cancelDrag() { drag=null; previewTo=null;render(); }
  function resizeBoard() {
    const area=$('arena'), style=getComputedStyle(area);
    const width=area.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
    const height=area.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
    const size=Math.floor(Math.min(width,height,560));
    const previousSize=$('board-wrap').getBoundingClientRect().width;
    $('board-wrap').style.setProperty('--board-size',`${Math.max(100,size)}px`);
    $('board-wrap').style.setProperty('--cell',`${Math.max(96,size-4)/6}px`);
    if(drag&&Math.abs(previousSize-Math.max(100,size))>1)cancelDrag();
  }
  function element(tag,text,className) { const node=document.createElement(tag); if(text!==undefined)node.textContent=text; if(className)node.className=className; return node; }
  function button(text,handler,className='') { const node=element('button',text,className);node.type='button';node.addEventListener('click',handler);return node; }
  function totalStars() { return levels.reduce((sum,l)=>sum+(progress.records[l.id]?E.stars(progress.records[l.id],l.optimal):0),0); }
  function analyzeRoute() {
    routeResult=null;
    const token=++searchToken, search=E.createSolver(level(),session().positions);
    function tick(){
      if(token!==searchToken||dialogView!=='route')return;
      const result=search.step(450);
      if(!result){setTimeout(tick,0);return;}
      routeResult=result;
      // Keep the focused checkpoint buttons in place while the analysis finishes.
      renderRouteResult();
    }
    setTimeout(tick,0);
  }
  function renderRouteResult() {
    const node=$('route-result');if(!node)return;
    node.textContent=!routeResult?t('thinking'):!routeResult.solvable?t('hintLimit'):
      t('routeResult',{remaining:routeResult.moves.length,total:session().trail.length+routeResult.moves.length,
        stars:E.stars(session().trail.length+routeResult.moves.length,level().optimal)});
  }
  function fillDialog(view) {
    const content=$('dialog-content');content.replaceChildren();
    if(view==='help'){
      $('dialog-title').textContent=t('helpTitle');
      const body=element('div',undefined,'help-body');
      [['goalTitle','ruleGoal','ruleAxis','ruleMoves'],['controlsTitle','touchHelp','keyboardHelp'],['scoreTitle','scoreHelp'],['saveTitle','saveHelp']].forEach(group=>{
        body.append(element('h3',t(group[0])));group.slice(1).forEach(key=>body.append(element('p',t(key,{ total:levels.length }))));
      });
      if(level().pair)body.prepend(element('p',plus('rule')));
      content.append(body);
    }else if(view==='route'){
      $('dialog-title').textContent=t('routeTitle');
      content.append(element('p',t('routeHelp')));
      const result=element('p',undefined,'route-result');result.id='route-result';result.setAttribute('role','status');content.append(result);
      const cells=E.occupancy(level(),session().positions), target=level().vehicles[0], blockers=new Set();
      for(let x=session().positions[0]+target.length;x<6;x++){
        const index=cells[target.lane*6+x];if(index>0)blockers.add(level().vehicles[index].id);
      }
      content.append(element('p',blockers.size?t('routeBlockers',{cars:[...blockers].join(' · ')}):t('routeClear')));
      content.append(element('p',t('checkpointHelp'),'level-overview'));
      const actions=element('div',undefined,'win-buttons');
      const save=button(t(progress.checkpoint?'replaceCheckpoint':'saveCheckpoint'),()=>{
        progress.checkpoint=E.restoreSession(level(),session().trail);persist();fillDialog('route');$('restore-checkpoint').focus();
      });save.id='save-checkpoint';save.disabled=E.won(level(),session().positions);actions.append(save);
      const restore=button(t('restoreCheckpoint'),()=>{
        const restored=progress.checkpoint&&E.restoreSession(level(),progress.checkpoint.trail);if(!restored)return;
        progress.session=restored;closeDialog();cancelHint();drag=null;selected=null;previewTo=null;say('checkpointRestored');persist();render();
      });restore.id='restore-checkpoint';restore.disabled=!progress.checkpoint;actions.append(restore);content.append(actions);
      content.append(element('p',!storageAvailable?t('saveOff'):progress.checkpoint?t('checkpointAt',{moves:progress.checkpoint.trail.length}):t('noCheckpoint'),'level-overview'));
      renderRouteResult();
    }else if(view==='restart'){
      $('dialog-title').textContent=t('restart');
      content.append(element('p',t('restartAsk')));
      const confirm=button(t('restart'),()=>{closeDialog();restart();},'primary');
      confirm.id='confirm-restart';content.append(confirm);
    }else if(view==='levels'){
      $('dialog-title').textContent=levels===classic?t('levels'):plus(levels===linked?'link':'workshop');
      const mode=button(levels===classic?'⚒ '+plus('workshop')+' · 15':plus('classic'),()=>switchBook(levels===classic?repairs:classic),'primary');
      mode.id='repair-mode';
      const other=button(levels===linked?'⚒ '+plus('workshop')+' · 15':'◆ '+plus('link')+' · 18',()=>switchBook(levels===linked?repairs:linked));
      other.id='paired-mode';
      const tabs=element('div',undefined,'book-modes');tabs.append(mode,other);
      content.append(tabs,element('p',levels===linked?plus('rule'):plus('note'),'repair-note'));
      content.append(element('p',`${t('progress',{done:Object.keys(progress.records).length,total:levels.length})} · ${t('starsTotal',{stars:totalStars(),max:levels.length*3})}`,'level-overview'));
      const filter=document.createElement('select');filter.id='level-filter';filter.setAttribute('aria-label',t('filterLabel'));
      for(const key of ['all','unplayed','improve']){const option=element('option',t('filter'+key));option.value=key;filter.append(option);}
      filter.value=levelFilter;filter.addEventListener('change',()=>{levelFilter=filter.value;fillDialog('levels');$('level-filter').focus();});content.append(filter);
      const visible=levels.filter(l=>levelFilter==='all'||(levelFilter==='unplayed'?!progress.records[l.id]:progress.records[l.id]&&E.stars(progress.records[l.id],l.optimal)<3));
      if(!visible.length)content.append(element('p',t('filterEmpty'),'level-overview'));
      for(const chapter of [...new Set(levels.map(l=>l.chapter))]){
        if(!visible.some(l=>l.chapter===chapter))continue;
        content.append(element('h3',t(`chapter${chapter}`),'chapter-title'));
        const grid=element('div',undefined,'level-grid');
        levels.forEach((l,index)=>{
          if(l.chapter!==chapter||!visible.includes(l))return;
          const best=progress.records[l.id], node=button('',()=>loadLevel(index),`level-button${best?' completed':''}${progress.current===index?' current':''}`);
          node.dataset.level=index;
          node.setAttribute('aria-label',t('levelLabel',{chapter:t(`chapter${chapter}`),level:index+1,optimal:l.optimal,status:best?t('completedBest',{best}):t('notCompleted')}));
          if(progress.current===index)node.setAttribute('aria-current','step');
          node.append(element('b',String(index+1)+(l.fixed?' · '+l.fixed:'')),element('small',best?'★'.repeat(E.stars(best,l.optimal)):'·'));
          grid.append(node);
        });content.append(grid);
      }
      content.append(element('p',t('levelNote'),'level-overview'));
    }else if(view==='win'){
      const allDone=Object.keys(progress.records).length===levels.length, earned=E.stars(session().trail.length,level().optimal);
      $('dialog-title').textContent=t(allDone?'allDone':'victory',{total:levels.length});
      const card=element('div',undefined,'win-card'), stars=element('div',undefined,'win-stars');
      stars.setAttribute('role','img');stars.setAttribute('aria-label',t('starsLabel',{stars:earned}));
      stars.append(element('span','★'.repeat(earned)),element('span','☆'.repeat(3-earned),'empty'));
      [...stars.children].forEach(n=>n.setAttribute('aria-hidden','true'));
      card.append(stars,element('h3',t(`rating${earned}`)),element('p',t('winDetail',{level:progress.current+1,moves:session().trail.length,optimal:level().optimal})));
      if(allDone){
        const stars=totalStars(), max=levels.length*3;
        card.append(element('p',t(stars===max?'starsTotal':'allDoneNote',{stars,max})));
      }
      const actions=element('div',undefined,'win-buttons');
      if(progress.current<levels.length-1)actions.append(button(t('next'),()=>loadLevel(progress.current+1),'primary'));
      else actions.append(button(t('levels'),()=>openDialog('levels'),'primary'));
      actions.append(button(t('replay'),()=>{closeDialog();restart();}));card.append(actions);content.append(card);
    }
  }
  function openDialog(view) {
    cancelHint();previewTo=null;dialogView=view;
    if(view==='route')analyzeRoute();
    render();fillDialog(view);
    if(!$('dialog').open)$('dialog').showModal();if(view==='help')$('dialog-content').scrollTop=0;
    if(view==='levels'&&progress.current>8)requestAnimationFrame(()=>{
      if(dialogView==='levels')$('dialog-content').querySelector('.level-button.current')?.scrollIntoView({block:'nearest'});
    });
  }
  function closeDialog() { if($('dialog').open)$('dialog').close();dialogView=null;cancelHint(); }
  $('route').addEventListener('click',()=>openDialog('route'));
  $('open-levels').addEventListener('click',()=>openDialog('levels'));
  $('open-help').addEventListener('click',()=>openDialog('help'));
  $('close-dialog').addEventListener('click',closeDialog);
  $('dialog-done').addEventListener('click',closeDialog);
  $('dialog').addEventListener('close',()=>{if(!$('dialog').open){dialogView=null;cancelHint();}});
  $('commit').addEventListener('click',()=>{const a=selectedAction();if(a)apply(a);});
  $('cancel-preview').addEventListener('click',()=>{cancelHint();previewTo=null;render();});
  $('exit').addEventListener('click',()=>{const a=optionsFor('X').find(a=>positionOf(a)===6);if(a)apply(a);});
  $('undo').addEventListener('click',undo);
  $('restart').addEventListener('click',requestRestart);
  $('hint').addEventListener('click',requestHint);
  window.addEventListener('keydown',event=>{
    if($('dialog').open||event.ctrlKey||event.metaKey||event.altKey)return;
    const key=event.key.toLowerCase();
    if(['arrowleft','arrowright','arrowup','arrowdown'].includes(key)){
      if(!selected)return;event.preventDefault();
      const v=level().vehicles[selectedIndex()], horizontal=['arrowleft','arrowright'].includes(key);
      if(horizontal!==(v.axis==='h')){say('wrongAxis');return;}
      nudge(['arrowleft','arrowup'].includes(key)?-1:1);
    }else if((key==='enter'||key===' ')&&event.target.classList.contains('vehicle')){
      event.preventDefault();const a=selectedAction();if(a)apply(a);
    }else if(key==='escape'){
      if(previewTo!==null){event.preventDefault();cancelHint();previewTo=null;render();}
    }else if(!event.repeat&&['u','r','h'].includes(key)){
      event.preventDefault();if(key==='u')undo();else if(key==='r')requestRestart();else requestHint();
    }
  });
  window.addEventListener('boopland:languagechange',()=>{
    // Translate values again too: an existing action message must not retain its old language.
    if(['moved','hintReady','hintExit'].includes(message.key))message={key:'selectHelp',values:{}};
    render();if(dialogView)fillDialog(dialogView);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(drag)cancelDrag();persist();}});
  window.addEventListener('pagehide',persist);
  window.addEventListener('resize',resizeBoard);
  const twinGhost=$('ghost').cloneNode(false); twinGhost.id='twin-ghost'; twinGhost.hidden=true;
  $('ghost').after(twinGhost);
  buildCars();new ResizeObserver(resizeBoard).observe($('arena'));resizeBoard();render();persist();
  if(E.won(level(),session().positions))openDialog('win');
})();
