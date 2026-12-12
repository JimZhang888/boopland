(function () {
  'use strict';
  const E = window.PaperBridge, I = window.BooplandI18n, $ = id => document.getElementById(id);
  const t = (key, values) => I.t(`paperBridge.${key}`, values);
  const canvas = $('game'), scene = window.PaperBridgeScene.create(canvas, t), dialog = $('dialog');
  const storageKey = 'boopland-paper-bridge-v1';
  const histories = { free: E.LEVELS.map(() => []), challenge: E.LEVELS.map(() => []) };
  let saveData = { level: 0, designs: {}, freeDesigns: {}, stars: {}, best: {}, cleared: {}, mode: 'free' }, storageAvailable = true;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && typeof saved === 'object') {
      saveData.level = Number.isInteger(saved.level) && E.LEVELS[saved.level] ? saved.level : 0;
      saveData.mode = saved.mode === 'challenge' ? 'challenge' : 'free';
      E.LEVELS.forEach((level, i) => {
        saveData.designs[i] = E.sanitizeDesign(level, saved.designs?.[i]);
        saveData.freeDesigns[i] = E.sanitizeDesign(E.freeLevel(level), saved.freeDesigns?.[i]);
        for (const mode of ['free', 'challenge']) {
          const rules = mode === 'free' ? E.freeLevel(level) : level;
          const history = saved.history?.[mode]?.[i];
          if (Array.isArray(history)) {
            histories[mode][i] = history.slice(-20).flatMap(snapshot => {
              const valid = E.sanitizeDesign(rules, snapshot);
              return Array.isArray(snapshot) && snapshot.length === valid.length ? [valid] : [];
            });
          } else {
            const existing = mode === 'free' ? saveData.freeDesigns[i] : saveData.designs[i];
            if (existing.length) histories[mode][i] = [existing.slice(0, -1)];
          }
        }
        saveData.stars[i] = Number.isInteger(saved.stars?.[i]) ? Math.max(0, Math.min(3, saved.stars[i])) : 0;
        saveData.cleared[i] = saved.cleared?.[i] === true;
        if (Number.isFinite(saved.best?.[i]) && saved.best[i] >= 0) saveData.best[i] = saved.best[i];
      });
    }
  } catch { storageAvailable = false; }
  const clone = value => JSON.parse(JSON.stringify(value));
  let buildMode = saveData.mode;
  const designStore = () => buildMode === 'free' ? saveData.freeDesigns : saveData.designs;
  const activeLevel = index => buildMode === 'free' ? E.freeLevel(E.LEVELS[index]) : E.LEVELS[index];
  let levelIndex = saveData.level, level = activeLevel(levelIndex), design = clone(designStore()[levelIndex] || []);
  let tool = 'road', selected = null, cursor = null, hoverEdge = -1, movePreview = null;
  let simulation = null, speed = 1, press = null, toastTimer = null, toastMessage = null, dialogMode = null;
  let lastTime = 0, animation = 0, resultShown = false, uiTime = 0, keyboard = false;
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motionQuery.matches;
  motionQuery.addEventListener?.('change', e => { reduced = e.matches; });

  function persist() {
    saveData.level = levelIndex; designStore()[levelIndex] = clone(design); saveData.mode = buildMode; saveData.history = histories;
    try { localStorage.setItem(storageKey, JSON.stringify(saveData)); }
    catch { storageAvailable = false; }
  }
  function remember() {
    histories[buildMode][levelIndex].push(clone(design));
    if (histories[buildMode][levelIndex].length > 20) histories[buildMode][levelIndex].shift();
  }
  function toast(key, values) {
    clearTimeout(toastTimer); toastMessage = { key, values };
    $('toast').textContent = t(key, values); $('toast').hidden = false;
    toastTimer = setTimeout(() => { $('toast').hidden = true; toastMessage = null; }, 2600);
  }
  function setInstruction() {
    $('instruction').textContent = t(simulation ? 'testHint' : tool === 'move' ? selected ? 'moveEnd' : 'moveHint' : tool === 'erase' ? 'eraseHint' : selected ? 'drawEnd' : 'drawStart');
    $('undo').disabled = !selected && !histories[buildMode][levelIndex].length;
    $('clear').disabled = !design.length && !selected && !simulation;
  }
  function sync() {
    const used = E.usage(design), testing = !!simulation;
    document.title = t('pageTitle');
    $('level-number').textContent = String(levelIndex + 1).padStart(2, '0');
    $('chapter').textContent = t('chapter', { n: levelIndex + 1, total: E.LEVELS.length });
    $('level-name').textContent = t(`level${levelIndex}`);
    $('load-label').textContent = t('load', { value: E.testLoads(level).join(' → ') });
    $('mission').textContent = mission(level);
    $('mode').textContent = t(testing ? simulation.status === 'running' ? 'testing' : 'finished' : level.sandbox ? 'freeBuild' : 'challenge');
    $('spent').textContent = used.spent.toLocaleString(I.language);
    $('budget-total').textContent = level.sandbox ? '' : ` / ${level.budget.toLocaleString(I.language)}`;
    $('build-mode').textContent = `${t(level.sandbox ? 'freeBuild' : 'challenge')} ⇄`;
    $('build-mode').setAttribute('aria-label', t(level.sandbox ? 'toChallenge' : 'toFree'));
    $('build-mode').disabled = testing;
    document.querySelector('.budget-track').hidden = !!level.sandbox;
    $('budget-fill').style.width = `${used.spent / level.budget * 100}%`;
    $('budget-fill').style.background = used.spent > level.budget * .85 ? '#b39b67' : '#8c9b76';
    $('budget-note').textContent = level.sandbox ? t('freeBudget') : t('budgetNote', { value: (level.budget - used.spent).toLocaleString(I.language) });
    document.querySelectorAll('[data-tool]').forEach(button => {
      const material = button.dataset.tool, remaining = level.limits[material] - used.counts[material];
      button.classList.toggle('selected', tool === material); button.setAttribute('aria-pressed', String(tool === material));
      button.disabled = testing; button.setAttribute('aria-label', t(level.sandbox ? 'unlimitedMaterial' : 'remaining', { material: t(material), count: remaining }));
      $(`stock-${material}`).textContent = level.sandbox ? '∞' : remaining;
      button.classList.toggle('empty', remaining === 0);
    });
    $('material-info').textContent = t(tool === 'move' ? 'moveHint' : tool === 'erase' ? 'eraseHint' : `${tool}Info`);
    $('level-tip').textContent = t(levelIndex < 6 ? `tip${levelIndex}` : level.style === 'cable' ? 'tipWind' : level.style === 'hybrid' ? 'tipHeavy' : 'tipRepeat');
    $('erase').disabled = testing;
    $('erase').setAttribute('aria-pressed', String(tool === 'erase'));
    $('move').disabled = testing; $('move').setAttribute('aria-pressed', String(tool === 'move'));
    $('test').querySelector('span').textContent = t(testing ? 'edit' : 'test');
    $('test').querySelector('use').setAttribute('href', testing ? '#i-pencil' : '#i-play');
    $('running-controls').hidden = !testing || simulation.status !== 'running';
    $('test-hud').hidden = !testing;
    $('paused-banner').hidden = !testing || !simulation.paused || simulation.status !== 'running';
    $('pause').setAttribute('aria-label', t(testing && simulation.paused ? 'resume' : 'pause'));
    $('pause').querySelector('use').setAttribute('href', testing && simulation.paused ? '#i-play' : '#i-pause');
    $('speed').textContent = `${speed}×`; $('speed').setAttribute('aria-pressed', String(speed > 1));
    setInstruction(); updateTestHud();
  }
  function updateTestHud() {
    if (!simulation) return;
    $('test-caption').textContent = simulation.paused ? t('paused') : simulation.status === 'running' ? t('testRound', { n: simulation.wave + 1, total: simulation.loads.length, mass: simulation.loads[simulation.wave] }) : t('finished');
    $('car-progress').style.width = `${simulation.progress * 100}%`;
    $('stress-value').textContent = t('stress', { value: Math.round(simulation.maxStress * 100) });
    $('stress-value').style.color = simulation.maxStress > .85 ? '#a36751' : '';
  }
  function mission(rules) {
    return t('mission', { span: (rules.right - rules.left) / E.GRID, rounds: E.testLoads(rules).length, mass: Math.max(...E.testLoads(rules)), wind: t(!rules.wind ? 'windCalm' : rules.wind < 30 ? 'windBreeze' : 'windGust') });
  }
  function chooseTool(next) {
    if (simulation) return;
    if (next === 'rope' && level.limits.rope === 0) { toast('unavailable'); return; }
    cancelPointer(); tool = next; selected = null; movePreview = null; hoverEdge = -1; sync();
  }
  function allowedPoint(p) { return E.allowedPoint(level, p); }
  function pointAt(event) {
    const world = scene.toWorld(event.clientX, event.clientY);
    const point = E.snap(world);
    const candidates = E.anchors(level).concat(design.flatMap(e => [e.a, e.b]));
    let nearest = null, best = Math.min(18, 10 / scene.scale);
    for (const candidate of candidates) {
      const distance = E.distance(world, candidate);
      if (distance < best) { best = distance; nearest = candidate; }
    }
    return nearest ? { x: nearest.x, y: nearest.y } : point;
  }
  function distanceToEdge(p, e) {
    const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y;
    const u = Math.max(0, Math.min(1, ((p.x - e.a.x) * dx + (p.y - e.a.y) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(p.x - e.a.x - u * dx, p.y - e.a.y - u * dy);
  }
  function edgeAt(world) {
    let nearest = -1, best = Math.min(24, Math.max(10, 9 / scene.scale));
    design.forEach((e, i) => { const distance = distanceToEdge(world, e); if (distance < best) { best = distance; nearest = i; } });
    return nearest;
  }
  function removeAt(world) {
    const index = edgeAt(world);
    if (index < 0) return;
    remember(); const refund = E.cost(design[index]); design.splice(index, 1);
    hoverEdge = -1; persist(); sync(); toast('memberRemoved', { cost: refund });
  }
  function reportError(error) { toast(error === 'budget' ? 'overBudget' : error === 'invalid' ? 'bounds' : error); }
  function movablePoint(p) {
    if (E.anchors(level).some(a => E.distance(a, p) < 1)) { toast('fixed'); return null; }
    return design.flatMap(e => [e.a, e.b]).find(a => E.distance(a, p) < 1) || null;
  }
  function previewMove() {
    movePreview = tool === 'move' && selected && cursor ? E.moveNode(level, design, selected, cursor) : null;
  }
  function finishMove(p) {
    if (E.distance(selected, p) < 1) { selected = null; movePreview = null; setInstruction(); return; }
    const moved = E.moveNode(level, design, selected, p);
    if (moved.error) { reportError(moved.error); return; }
    remember(); design = moved.design; selected = null; movePreview = null; persist(); sync();
  }
  function join(a, b) {
    if (E.distance(a, b) < 1) { selected = null; setInstruction(); return; }
    const edge = { type: tool, a: { ...a }, b: { ...b } };
    const planned = E.planConnection(level, design, edge);
    if (planned.error) { reportError(planned.error); return; }
    remember(); design.push(...planned.pieces); selected = null; persist(); sync();
    $('instruction').textContent = t(planned.pieces.length > 1 ? 'membersAdded' : 'memberAdded', { material: t(tool), count: planned.pieces.length, cost: E.usage(planned.pieces).spent });
  }
  function selectPoint(p) {
    if (tool === 'erase') { removeAt(p); return; }
    if (tool === 'move') {
      if (selected) finishMove(p);
      else { selected = movablePoint(p); setInstruction(); }
      return;
    }
    if (!allowedPoint(p)) { toast('bounds'); return; }
    if (selected) join(selected, p);
    else { selected = p; setInstruction(); }
  }
  function undo() {
    if (selected || press) { cancelPointer(); selected = null; movePreview = null; sync(); return; }
    if (!histories[buildMode][levelIndex].length) return;
    if (simulation) returnToBuild();
    design = histories[buildMode][levelIndex].pop(); cursor = null; hoverEdge = -1; persist(); sync();
    toast('undone');
  }
  function restart() {
    cancelPointer();
    if (design.length) remember();
    simulation = null; resultShown = false; selected = null; cursor = null; movePreview = null; hoverEdge = -1; speed = 1; tool = 'road';
    design = []; closeDialog(); persist(); sync(); toast('restarted');
  }
  function startTest() {
    if (simulation) { returnToBuild(); return; }
    if (!E.connected(level, design)) { toast('checkRoad'); return; }
    selected = null; movePreview = null; cursor = null; hoverEdge = -1; press = null; speed = 1; resultShown = false;
    persist(); simulation = E.createSimulation(level, design); lastTime = 0; sync();
  }
  function returnToBuild() {
    simulation = null; resultShown = false; selected = null; cursor = null; speed = 1;
    closeDialog(); sync();
  }
  function pause(force) {
    if (!simulation || simulation.status !== 'running') return;
    simulation.paused = force === undefined ? !simulation.paused : force;
    lastTime = 0; sync();
  }
  function loadLevel(index) {
    persist(); levelIndex = index; level = activeLevel(index); design = clone(designStore()[index] || []);
    simulation = null; resultShown = false; selected = null; movePreview = null; cursor = null; hoverEdge = -1; tool = 'road'; press = null;
    closeDialog(); $('toast').hidden = true; toastMessage = null; persist(); sync();
  }
  function switchBuildMode() {
    if (simulation) return;
    persist(); buildMode = buildMode === 'free' ? 'challenge' : 'free';
    level = activeLevel(levelIndex); design = clone(designStore()[levelIndex] || []);
    cancelPointer(); selected = null; movePreview = null; cursor = null; hoverEdge = -1; tool = 'road';
    persist(); sync(); toast(level.sandbox ? 'freeModeNote' : 'challengeModeNote');
  }
  function create(tag, className, content) {
    const element = document.createElement(tag); if (className) element.className = className;
    if (content !== undefined) element.textContent = content;
    return element;
  }
  function action(label, callback, primary = false) {
    const button = create('button', primary ? 'primary' : 'secondary', label); button.type = 'button';
    if (callback === restart) bindRecovery(button, callback); else button.addEventListener('click', callback);
    return button;
  }
  function bindRecovery(button, callback) {
    let gesture = null, handledTouch = -Infinity;
    button.addEventListener('pointerdown', event => {
      if (!button.disabled && event.isPrimary && event.pointerType !== 'mouse') gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    });
    button.addEventListener('pointermove', event => {
      if (gesture?.id === event.pointerId && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 10) gesture.moved = true;
    });
    button.addEventListener('pointercancel', () => { gesture = null; });
    button.addEventListener('pointerup', event => {
      if (gesture?.id !== event.pointerId) return;
      const tap = gesture, r = button.getBoundingClientRect(); gesture = null; handledTouch = performance.now();
      if (button.disabled || tap.moved || event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) return;
      // Touch browsers can omit the synthesized click after a canvas drag.
      // Handle a deliberate tap once, while retaining native keyboard clicks.
      event.preventDefault(); callback();
    });
    button.addEventListener('click', event => {
      if (event.detail && event.pointerType !== 'mouse' && performance.now() - handledTouch < 700) return;
      callback();
    });
  }
  function title(content, className) { const h = create('h2', className, content); h.id = 'dialog-title'; return h; }
  function openDialog(mode) {
    dialogMode = mode;
    if (simulation?.status === 'running') pause(true);
    renderDialog(); if (!dialog.open) dialog.showModal();
  }
  function closeDialog() { if (dialog.open) dialog.close(); dialogMode = null; }
  function renderDialog() {
    const content = $('dialog-content'); content.replaceChildren();
    if (dialogMode === 'help') {
      content.append(title(t('helpTitle')));
      const illustration = create('img', 'handbook-cover');
      illustration.src = 'cover-play.webp';
      illustration.alt = '';
      content.append(illustration);
      const steps = create('div', 'help-steps');
      ['Build','Support','Test'].forEach((name,i) => {
        const row = create('div','help-step'), copy = create('p');
        copy.append(create('b','',t(`help${name}`)),document.createTextNode(t(`help${name}Text`)));
        row.append(create('span','',`0${i+1}`),copy);steps.append(row);
      });
      content.append(steps,create('p','',t('campaignHelp',{total:E.LEVELS.length,chapters:Math.ceil(E.LEVELS.length/6),stars:E.LEVELS.length*3})),create('p','help-foot',t('helpKeys')),create('p','star-rules',t(level.sandbox?'freeModeNote':'starRules')));
      const actions=create('div','dialog-actions');actions.append(action(t('gotIt'),closeDialog,true));content.append(actions);
    } else if (dialogMode === 'levels') {
      const cleared = E.LEVELS.filter((_, i) => level.sandbox ? saveData.cleared[i] : saveData.stars[i] > 0).length;
      content.append(title(t('levels')),create('p','campaign-summary',t('campaignProgress',{value:cleared,total:E.LEVELS.length})),create('p','',level.sandbox?t('freeModeNote'):t('totalStars',{value:Object.values(saveData.stars).reduce((a,b)=>a+b,0),total:E.LEVELS.length*3})));
      let grid;
      E.LEVELS.forEach((rules,i)=>{
        if(i%6===0) {
          content.append(create('h3','chapter-heading',t(`chapterGroup${Math.floor(i/6)}`)));
          grid=create('div','level-grid');content.append(grid);
        }
        const button=create('button',`level-card${i===levelIndex?' current':''}`);
        button.type='button';button.setAttribute('aria-current',String(i===levelIndex));
        button.append(create('span','',String(i+1).padStart(2,'0')),create('strong','',t(`level${i}`)),create('small','level-mission',mission(rules)),create('small','',level.sandbox?t(saveData.cleared[i]?'cleared':'untried'):'★'.repeat(saveData.stars[i]||0)+'☆'.repeat(3-(saveData.stars[i]||0))));
        if(!level.sandbox&&saveData.best[i]!==undefined)button.append(create('small','',t('bestCost',{value:saveData.best[i]})));
        button.addEventListener('click',()=>loadLevel(i));grid.append(button);
      });
      content.append(create('p','help-foot',t(storageAvailable?'saveNote':'noStorage')));
    } else if (dialogMode === 'result' && simulation) {
      const won=simulation.status==='won', stars=E.stars(level,design,simulation);
      content.append(create('div',`result-art${won?'':' result-fail'}`,won?level.sandbox?'✓':'★'.repeat(stars)+'☆'.repeat(3-stars):'⌁'),title(t(won?'won':'lost'),'result-title'));
      const allCleared=E.LEVELS.every((_,i)=>level.sandbox?saveData.cleared[i]:saveData.stars[i]>0);
      content.append(create('p','result-message',t(won?allCleared?'allDone':level.sandbox?'freeWon':'wonText':simulation.reason,{total:E.LEVELS.length})));
      content.append(create('p','result-message',t('roundsComplete',{value:simulation.completed,total:simulation.loads.length})));
      const stats=create('div','result-stat');
      for(const [label,value] of [['spent',E.usage(design).spent],['breakCount',simulation.broken]]) {
        const stat=create('span');stat.append(document.createTextNode(`${t(label)}  `),create('b','',String(value)));stats.append(stat);
      }
      content.append(stats,create('p','star-rules',t(level.sandbox?'freeModeNote':'starRules')));
      const actions=create('div','dialog-actions');
      actions.append(action(t(won?'improve':'edit'),returnToBuild,!won));
      actions.append(action(t('restart'),restart));
      if(won) actions.append(action(t(levelIndex<E.LEVELS.length-1?'next':'levels'),()=>levelIndex<E.LEVELS.length-1?loadLevel(levelIndex+1):openDialog('levels'),true));
      content.append(actions);
    }
  }
  function complete() {
    if(resultShown||!simulation)return;resultShown=true;
    if(simulation.status==='won') {
      if(level.sandbox)saveData.cleared[levelIndex]=true;
      else {
        saveData.stars[levelIndex]=Math.max(saveData.stars[levelIndex]||0,E.stars(level,design,simulation));
        saveData.best[levelIndex]=Math.min(saveData.best[levelIndex]??Infinity,E.usage(design).spent);
      }
      persist();
    }
    sync();openDialog('result');
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0||simulation||press)return;
    event.preventDefault();canvas.focus({preventScroll:true});keyboard=false;
    cursor=pointAt(event);press={id:event.pointerId,p:{...cursor},x:event.clientX,y:event.clientY,dragged:false,hadSelection:!!selected};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(simulation)return;
    cursor=pointAt(event);keyboard=false;
    if(tool==='erase')hoverEdge=edgeAt(scene.toWorld(event.clientX,event.clientY));
    if(press&&press.id===event.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>7){
      press.dragged=true;
      if(!press.hadSelection&&tool!=='erase'&&allowedPoint(press.p)) {
        if(tool==='move') { if(!press.checked){press.node=movablePoint(press.p);press.checked=true;} selected=press.node; }
        else selected=press.p;
      }
    }
    previewMove();
    setInstruction();
  });
  canvas.addEventListener('pointerup',event=>{
    if(!press||press.id!==event.pointerId)return;
    const gesture=press;press=null;
    if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
    if(simulation)return;
    cursor=pointAt(event);
    if(tool==='erase')removeAt(scene.toWorld(event.clientX,event.clientY));
    else if(tool==='move') { if(gesture.dragged&&!gesture.hadSelection){if(selected)finishMove(cursor);}else selectPoint(cursor); }
    else if(gesture.dragged&&!gesture.hadSelection){if(allowedPoint(gesture.p))join(gesture.p,cursor);else toast('bounds');}
    else selectPoint(cursor);
  });
  function cancelPointer(){if(press){const id=press.id;press=null;selected=null;movePreview=null;if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);setInstruction();}}
  canvas.addEventListener('pointercancel',cancelPointer);
  canvas.addEventListener('lostpointercapture',cancelPointer);
  canvas.addEventListener('pointerleave',()=>{if(!press){cursor=null;movePreview=null;hoverEdge=-1;}});
  canvas.addEventListener('contextmenu',event=>{event.preventDefault();cancelPointer();selected=null;movePreview=null;setInstruction();});
  document.querySelectorAll('[data-tool]').forEach(button=>button.addEventListener('click',()=>chooseTool(button.dataset.tool)));
  $('erase').addEventListener('click',()=>chooseTool(tool==='erase'?'road':'erase'));
  $('move').addEventListener('click',()=>chooseTool(tool==='move'?'road':'move'));
  bindRecovery($('undo'),undo);
  bindRecovery($('clear'),restart);
  $('build-mode').addEventListener('click',switchBuildMode);
  $('test').addEventListener('click',startTest);
  $('pause').addEventListener('click',()=>pause());$('resume').addEventListener('click',()=>pause(false));
  $('speed').addEventListener('click',()=>{speed=speed===1?2:1;sync();});
  $('levels').addEventListener('click',()=>openDialog('levels'));
  $('help').addEventListener('click',()=>openDialog('help'));
  $('close-dialog').addEventListener('click',closeDialog);
  dialog.addEventListener('close',()=>{dialogMode=null;});
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDialog();}});
  window.addEventListener('keydown',event=>{
    if(dialog.open||event.altKey||event.repeat)return;
    const interactive=event.target.closest('button,a,input,select,textarea');
    if(event.key==='Escape') {event.preventDefault();if(selected||press){cancelPointer();selected=null;movePreview=null;setInstruction();}else if(simulation)pause();return;}
    if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){event.preventDefault();undo();return;}
    if(event.ctrlKey||event.metaKey)return;
    if(event.code==='Space'&&!interactive){event.preventDefault();if(simulation?.status==='running')pause();else if(simulation)returnToBuild();else startTest();return;}
    if(simulation)return;
    const key=event.key.toLowerCase();
    if(['1','2','3'].includes(key)){event.preventDefault();chooseTool(['road','wood','rope'][Number(key)-1]);return;}
    if(key==='x'){event.preventDefault();chooseTool(tool==='erase'?'road':'erase');return;}
    if(key==='m'){event.preventDefault();chooseTool(tool==='move'?'road':'move');return;}
    if(!interactive&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Backspace','Delete'].includes(event.key)){
      event.preventDefault();keyboard=true;if(!cursor)cursor={x:level.left,y:E.DECK};
      if(event.key==='Enter')selectPoint(cursor);
      else if(event.key==='Backspace'||event.key==='Delete')removeAt(cursor);
      else {
        const step=E.GRID;
        cursor=E.snap(cursor);
        cursor={x:Math.max(level.left,Math.min(level.right,cursor.x+(event.key==='ArrowLeft'?-step:event.key==='ArrowRight'?step:0))),y:Math.max(80,Math.min(440,cursor.y+(event.key==='ArrowUp'?-step:event.key==='ArrowDown'?step:0)))};
        previewMove(); setInstruction();
      }
    }
  });
  window.addEventListener('blur',()=>{cancelPointer();pause(true);});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelPointer();pause(true);cancelAnimationFrame(animation);animation=0;persist();}
    else {lastTime=0;if(!animation)animation=requestAnimationFrame(frame);}
  });
  window.addEventListener('pagehide',()=>{persist();cancelAnimationFrame(animation);animation=0;});
  window.addEventListener('pageshow',()=>{lastTime=0;if(!animation&&!document.hidden)animation=requestAnimationFrame(frame);});
  window.addEventListener('boopland:languagechange',()=>{sync();if(dialogMode)renderDialog();if(toastMessage)$('toast').textContent=t(toastMessage.key,toastMessage.values);});
  function frame(now){
    const dt=lastTime?Math.min((now-lastTime)/1000,.05):0;lastTime=now;
    if(simulation?.status==='running'&&!simulation.paused){
      E.advance(simulation,dt*speed);uiTime+=dt;
      if(uiTime>.08){updateTestHud();uiTime=0;}
      if(simulation.status!=='running')complete();
    }
    scene.draw({level,design:movePreview?.design||design,simulation,selected,cursor,tool,hoverEdge,moveError:movePreview?.error,time:now/1000,reduced,keyboard});
    animation=document.hidden?0:requestAnimationFrame(frame);
  }
  sync();animation=requestAnimationFrame(frame);
})();
