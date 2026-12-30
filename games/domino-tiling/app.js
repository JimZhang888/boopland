(() => {
  'use strict';
  const E = window.DominoEngine, levels = window.DominoLevels, i18n = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => i18n.t(`domino.${key}`, values);
  if (!window.BooplandBook || !window.BooplandProgress) return;
  const storage = window.BooplandBook({
    pages: ['states'], records: { stars: 'max' }
  });
  function week() {
    const now = new Date();
    return Array.from({length:7},(_,i)=>E.daily(levels.daily,new Date(now.getFullYear(),now.getMonth(),now.getDate()-i)));
  }
  const days = week();
  const persistence = DominoStorage.create(storage, levels, days), archive = persistence.load();
  let index = window.BooplandFeed?.pick(levels.length) ?? archive.current, puzzle = days.find(p=>p.id===archive.day) || levels[index];
  let state = E.restore(puzzle, archive.states[puzzle.id]);
  const isDay = () => puzzle.id.startsWith('day-');
  let selected = null, cursor = 0, mode = 'join', hintEdge = [], pointerStart = null;
  let filter = null, clue = null, phase = 0, branchAt = 0, steps = [], lastEdge = '';
  let message = {key:'joinGuide', values:{}, warning:false};
  const time = () => Math.floor(state.seconds/60)+':'+String(state.seconds%60).padStart(2,'0');
  const board = $('board'), cells = $('cells'), dialogs = [...document.querySelectorAll('dialog')];
  function isComplete() { return E.analyze(puzzle, state.joins).complete; }
  function persist() {
    archive.current = index; archive.states[puzzle.id] = state;
    if (isDay()) archive.day = puzzle.id; else delete archive.day;
    persistence.save(archive);
  }
  function journeyDone(journey) { return levels.filter(p => p.journey === journey && archive.stars[p.id]).length; }
  function setMessage(key, values = {}, warning = false) {
    message = { key, values, warning };
    $('status').textContent = t(key, values);
    $('status').classList.toggle('warning', warning);
  }
  function closeAll() { dialogs.forEach(d => { if (d.open) d.close(); }); }
  function openDialog(id) {
    cancelStroke(); closeAll();
    if (id === 'levels-dialog') renderLevels();
    if (id === 'win-dialog') renderWin();
    if (id === 'calendar-dialog') renderDays();
    if (id === 'review-dialog') {
      branchAt = 0; steps = E.walkthrough(puzzle);
      $('step').max = steps.length; $('step').value = 1;
      review();
    }
    $(id).showModal();
    $(id).scrollTop = 0;
    if (id === 'levels-dialog') {
      const grid = $('level-list').querySelector('.current')?.parentNode;
      if (grid && index>=6) $(id).scrollTop = Math.max(0, grid.offsetTop - 115);
    }
  }
  function buildCells() {
    cells.replaceChildren();
    cells.style.gridTemplateColumns = `repeat(${puzzle.cols},1fr)`;
    cells.style.gridTemplateRows = `repeat(${puzzle.rows},1fr)`;
    puzzle.grid.forEach((value, cellIndex) => {
      const button = document.createElement('button');
      button.className = 'cell'; button.type = 'button'; button.textContent = value;
      button.dataset.cell = cellIndex;
      button.style.borderRight = cellIndex % puzzle.cols === puzzle.cols - 1 ? '0' : '';
      button.style.borderBottom = cellIndex >= (puzzle.rows - 1) * puzzle.cols ? '0' : '';
      cells.append(button);
    });
    resize();
  }
  function resize() {
    const bounds = $('stage').getBoundingClientRect();
    const cell = Math.max(12, Math.min((bounds.width - 16) / puzzle.cols, (bounds.height - 16) / puzzle.rows, 144));
    board.style.width = `${cell * puzzle.cols}px`; board.style.height = `${cell * puzzle.rows}px`;
    board.style.setProperty('--number-size', `${Math.max(17, Math.min(54, cell * .44))}px`);
  }
  function draw(parent, edge, style, ink) {
    const [a,b] = edge.slice().sort((x,y)=>x-y), upright = b-a !== 1;
    const el = document.createElement('div');
    el.className = style + (upright ? ' upright' : '');
    if (ink != null) el.dataset.ink = ink;
    el.dataset.edge = E.edgeKey(a,b);
    const x=(a%puzzle.cols)*100/puzzle.cols, y=Math.floor(a/puzzle.cols)*100/puzzle.rows;
    Object.assign(el.style,{ left:x+'%', top:y+'%', width:(upright?1:2)*100/puzzle.cols+'%',height:(upright?2:1)*100/puzzle.rows+'%' });
    parent.append(el); return el;
  }
  function renderMarks(n) {
    const layer=$('tile-layer'), marks=$('suggestions');
    layer.replaceChildren(); $('wall-layer').replaceChildren(); marks.replaceChildren();
    const pairs=E.allPairs(puzzle.max);
    for (const edge of state.joins) {
      const key=E.kind(puzzle,edge);
      const el=draw(layer,edge,'tile',pairs.indexOf(key)%4);
      el.classList.toggle('duplicate',n.duplicates.includes(key));
      el.classList.toggle('fresh',lastEdge===el.dataset.edge);
      if (filter===key) draw(marks,edge,'outline found');
    }
    for (const edge of state.walls) draw($('wall-layer'),edge,'wall-mark');
    const intro = puzzle===levels[0] && !state.moves && mode==='join' && selected===null && !filter && !clue && message.key==='first';
    if (intro) draw(marks,[0,4],'outline sample');
    if (filter) for(const e of n.pairs[filter]) draw(marks,e,'outline option');
    if (clue?.other) draw(marks,clue.other,'cross');
    if (clue?.conflict && clue.edge) draw(marks,clue.edge,'cross');
    if (hintEdge.length) draw(marks,hintEdge,'outline found');
    lastEdge='';
  }
  function guide(){
    if (isComplete()) return setMessage('solved');
    if (mode==='wall') return setMessage('wallGuide');
    if (puzzle===levels[0] && !state.moves) return setMessage('first');
    setMessage('joinGuide');
  }
  function clearFocus(){
    filter=null; clue=null; phase=0; hintEdge=[]; selected=null;
  }
  function explain(note){
    const {cell,pair}=note;
    return {row:Math.floor(cell/puzzle.cols)+1,col:cell%puzzle.cols+1,pair};
  }
  function inspect(pair){
    const again=filter===pair;
    clearFocus();
    if (again) guide();
    else {
      filter=pair;
      const n=E.notebook(puzzle,state);
      const count=n.pairs[pair].length;
      if (n.counts[pair]) setMessage('chipLabel',{pair,count:n.counts[pair]});
      else if (!count) setMessage('contradiction',{},true);
      else setMessage(count===1?'onlyPair':'options',{pair,n:count});
    }
    render();
  }
  function hint(){
    if (isComplete()) return;
    if (!phase) {
      mode='join';
      clearFocus();
      clue=E.deduction(puzzle,state);
      if(clue.reason==='badWall') mode='wall';
      if (!clue.conflict && clue.edge) phase=1;
      setMessage(clue.reason,explain(clue),!phase);
    } else if (phase===1) {
      const result=E.act(puzzle,state,{type:'reveal'});
      if (!result.changed) return;
      phase=2; state=result.state; hintEdge=clue.edge;
      persist();
    } else {
      const [a,b]=clue.edge;
      mode='join'; apply({type:'join',a,b,fromHint:true}); return;
    }
    render();
  }
  function render() {
    const analysis = E.notebook(puzzle,state);
    document.title = t('title');
    $('choose-level').textContent = isDay()? t('last')+' ▾': t('levelButton', { n:index + 1, difficulty:t('difficulty'+puzzle.max) });
    $('journey-progress').textContent = isDay()? puzzle.id.slice(4) : t('journeyProgress', { n:puzzle.journey, done:journeyDone(puzzle.journey) });
    if (!persistence.available) $('journey-progress').textContent+=' !';
    $('journey-progress').title = (window.BooplandFeed?.saveNote ?? t(persistence.available ? 'saved' : 'storageOff'));
    $('elapsed').textContent = time();
    $('daily').setAttribute('aria-pressed',isDay());
    $('trial').setAttribute('aria-pressed',!!state.trial);
    $('trial').disabled=analysis.complete;
    board.classList.toggle('trying',!!state.trial);
    const hintName = t(['hint','locate','place'][phase]) + (phase===1?' +1':'');
    $('hint').querySelector('.tool-label').textContent=hintName;
    $('hint').setAttribute('aria-label',hintName);
    $('hint').title=hintName;
    $('hint').dataset.phase=phase;
    $('hint').firstElementChild.textContent=['✧','②','③'][phase];
    $('pair-count').textContent = Object.values(analysis.counts).filter(n => n === 1).length+'/'+E.allPairs(puzzle.max).length;
    $('mode-join').classList.toggle('active', mode === 'join'); $('mode-wall').classList.toggle('active', mode === 'wall');
    $('mode-join').setAttribute('aria-pressed', mode === 'join'); $('mode-wall').setAttribute('aria-pressed', mode === 'wall');
    $('undo').disabled = !state.history.length;
    $('hint').disabled = analysis.complete;
    renderMarks(analysis);
    const partner = new Map(); state.joins.forEach(([a, b]) => { partner.set(a, b); partner.set(b, a); });
    const boundaries = new Map();
    state.walls.forEach(([a, b]) => {
      boundaries.set(a, [...(boundaries.get(a) || []), b]);
      boundaries.set(b, [...(boundaries.get(b) || []), a]);
    });
    [...cells.children].forEach((cell, k) => {
      cell.classList.toggle('selected', selected === k); cell.classList.toggle('hinted', hintEdge.includes(k));
      cell.tabIndex = cursor === k ? 0 : -1;
      cell.setAttribute('aria-pressed', selected === k ? 'true' : 'false');
      let cellState = t('freeCell');
      if (partner.has(k)) { const b = partner.get(k); cellState = t('pairedCell', { row:Math.floor(b / puzzle.cols) + 1, col:b % puzzle.cols + 1 }); }
      for (const b of boundaries.get(k) || []) cellState += `; ${t('boundaryCell', { row:Math.floor(b / puzzle.cols) + 1, col:b % puzzle.cols + 1 })}`;
      if (selected === k) cellState += `, ${t('selectedCell')}`;
      cell.setAttribute('aria-label', t('cellLabel', { row:Math.floor(k / puzzle.cols) + 1, col:k % puzzle.cols + 1, value:puzzle.grid[k], state:cellState }));
    });
    const focused=document.activeElement?.dataset.pair;
    const keys=E.allPairs(puzzle.max);
    $('inventory').dataset.size=keys.length;
    $('inventory').replaceChildren();
    for (const pair of E.allPairs(puzzle.max)) {
      const count = analysis.counts[pair], chip = document.createElement('button');
      chip.className = `pair-chip${count === 1 ? ' used' : count > 1 ? ' duplicate' : ''}`;
      chip.dataset.ink = $('inventory').childElementCount % 4;
      const choices=analysis.pairs[pair].length;
      chip.dataset.pair=pair;
      chip.classList.toggle('forced',!count && choices===1);
      chip.classList.toggle('blocked',!count && !choices);
      chip.setAttribute('aria-pressed',filter===pair || (phase===1 && clue.reason==='onlyPair' && pair===clue.pair));
      chip.classList.toggle('related', selected!=null && analysis.cells[selected].some(e=>E.kind(puzzle,e)===pair));
      chip.title=count?t('chipLabel',{pair,count}):t(choices===1?'onlyPair':'options',{pair,n:choices});
      chip.setAttribute('aria-label',chip.title);
      chip.onclick=()=>inspect(pair);
      const digits = document.createElement('span'), mark = document.createElement('b');
      digits.textContent = pair.replace('-', '│'); mark.textContent = count === 1 ? '✓' : count > 1 ? `×${count}` : choices===1?'①':choices||'×';
      digits.setAttribute('aria-hidden', 'true'); mark.setAttribute('aria-hidden', 'true');
      chip.append(digits, mark); $('inventory').append(chip);
    }
    if (focused) $('inventory').querySelector('[data-pair="'+focused+'"]')?.focus({preventScroll:true});
    setMessage(message.key, message.values, message.warning);
  }
  function finish() {
    const stars = state.hints === 0 ? 3 : state.hints <= 2 ? 2 : 1;
    delete state.trial;
    archive.stars[puzzle.id] = Math.max(stars, archive.stars[puzzle.id] || 0);
    persist(); setMessage('solved'); render(); openDialog('win-dialog');
  }
  function apply(action) {
    if(action.type==='join'&&!action.fromHint&&E.flipPair(puzzle,state,action.a,action.b))action={...action,type:'flipPair'};
    const result = E.act(puzzle, state, action);
    clearFocus();
    if (result.changed) {
      const erased=result.state.joins.length<state.joins.length || result.state.walls.length<state.walls.length;
      state = result.state;
      if (action.type==='join') lastEdge=E.edgeKey(action.a,action.b);
      if (action.fromHint) hintEdge=[action.a,action.b];
      if (isComplete()) { finish(); return; }
      persist();
      const n = E.notebook(puzzle,state);
      if (action.type==='trial') setMessage('trialStart');
      else if (action.type==='join' && lastEdge && [action.a,action.b].some(k=>[k-1,k+1,k-puzzle.cols,k+puzzle.cols].some(v=>E.flipPair(puzzle,state,k,v)))) setMessage('crossPair');
      else if (n.duplicates.length) setMessage('duplicate',{n:n.duplicates.length},true);
      else if (action.type==='flipPair') setMessage('flipped');
      else if (action.type==='restart') { resetClock(); mode='join'; guide(); }
      else if (action.type==='undo' || action.type==='rollback') setMessage('undoDone');
      else if (action.fromHint) setMessage('hintDone');
      else if (puzzle===levels[0] && state.joins.length===1 && !state.walls.length && lastEdge==='0:4') setMessage('second');
      else if (action.type==='join' && state.joins.some(e=>E.edgeKey(...e)===lastEdge)) setMessage('placed',{pair:E.kind(puzzle,[action.a,action.b])});
      else if (erased) setMessage('erased');
      else guide();
    } else {
      const key = result.reason === 'complete' ? 'solved' : result.reason;
      setMessage(key, {}, !['complete', 'nothing'].includes(result.reason));
    }
    render();
  }
  function pick(k) {
    if(isComplete()) {openDialog('win-dialog');return;}
    if(filter || clue) clearFocus();
    cursor = k; hintEdge = [];
    if (selected === null) { selected = k; setMessage('selectCell', { value:puzzle.grid[k] }); render(); return; }
    if (selected === k) { selected = null; setMessage(mode === 'join' ? 'joinGuide' : 'wallGuide'); render(); return; }
    if (!E.adjacent(puzzle, selected, k)) { selected = k; setMessage('adjacent', {}, true); render(); return; }
    apply({ type:mode, a:selected, b:k });
  }
  function changeMode(next) { cancelStroke(); mode=next; clearFocus(); guide(); render(); }
  function loadLevel(next) {
    resetClock();
    persist();
    if (typeof next==='number') {index=next; puzzle=levels[index];}
    else puzzle=next;
    if (persistence.available) {
      const other=persistence.load(puzzle);
      if (other.states[puzzle.id]) archive.states[puzzle.id]=other.states[puzzle.id];
      if (other.stars[puzzle.id]) archive.stars[puzzle.id]=other.stars[puzzle.id];
    }
    state = E.restore(puzzle, archive.states[puzzle.id]);
    clearFocus(); cursor=0; mode='join'; closeAll();
    if(state.moves && !isComplete()) setMessage('resumed'); else guide();
    buildCells(); persist(); render();
  }
  function renderDays(){
    const current=week();
    // Do not replace an in-progress board at midnight.
    days.splice(0,days.length,...current);
    $('dates').replaceChildren();
    days.forEach((p,i)=>{
      const button=document.createElement('button');
      button.dataset.date=p.id;
      button.className='secondary';
      button.textContent=(i===0?t('daily')+' · ':'')+p.id.slice(4)+'  ·  '+p.rows+'×'+p.cols+'  '+('★'.repeat(archive.stars[p.id]||0) || (archive.states[p.id]?.moves?'✎':''));
      button.onclick=()=>loadLevel(p);
      $('dates').append(button);
    });
  }
  function review(){
    const list=branchAt ? steps[branchAt-1].frames : steps;
    const n=Number($('step').value), step=list[n-1], grid=$('review-grid');
    $('proof').hidden=!branchAt && !step.frames;
    $('proof').textContent=t(branchAt?'returnProof':'proof');
    grid.classList.toggle('counter',!!branchAt);
    grid.replaceChildren();
    grid.style.aspectRatio=puzzle.cols+'/'+puzzle.rows;
    grid.style.setProperty('--ratio',puzzle.cols/puzzle.rows);
    grid.style.gridTemplateColumns='repeat('+puzzle.cols+',1fr)';
    const pairs=E.allPairs(puzzle.max);
    for (const edge of step.joins) draw(grid,edge,'tile',pairs.indexOf(E.kind(puzzle,edge))%4);
    if(step.edge) draw(grid,step.edge,'outline found');
    if(branchAt) draw(grid,list[0].edge,'cross');
    if(step.other) draw(grid,step.other,'cross');
    puzzle.grid.forEach((v,i)=>{
      const cell=document.createElement('span'); cell.textContent=v;
      if(step.cell===i && step.reason==='noCell') cell.className='isolated';
      grid.append(cell);
    });
    $('prev-step').disabled=n===1; $('next-step').disabled=n===list.length;
    $('step-count').textContent=n+'/'+list.length;
    $('explanation').textContent=(step.edge ? E.kind(puzzle,step.edge)+' · ' : '')+t(step.reason,explain(step));
  }
  function renderLevels() {
    $('level-list').replaceChildren();
    for (let journey = 1; journey <= 10; journey++) {
      const heading = document.createElement('h3'); heading.className = 'journey-heading';
      const title = document.createElement('span'), progress = document.createElement('span');
      title.textContent = t('journeyTitle', { n:journey }); if(journey>=5) title.textContent+=' · '+t('chapter'+journey); progress.textContent = t('journeyCount', { done:journeyDone(journey) });
      heading.append(title, progress); $('level-list').append(heading);
      const grid = document.createElement('div'); grid.className = 'level-grid';
      levels.forEach((p, n) => {
        if (p.journey !== journey) return;
        const stars = archive.stars[p.id] || 0, saved = archive.states[p.id];
        const button = document.createElement('button'); button.className = `level-choice${n === index ? ' current' : ''}`;
        button.dataset.level = n;
        button.setAttribute('aria-label', t('levelLabel', { n:n + 1, difficulty:t(`difficulty${p.max}`), stars, saved:saved && saved.moves && !E.analyze(p, saved.joins).complete ? t('savedMark') : '' }));
        const number = document.createElement('span'), dots = document.createElement('span'), star = document.createElement('span');
        number.className = 'level-number'; number.textContent = String(n + 1).padStart(2, '0');
        dots.className = 'level-dots'; dots.textContent = '●'.repeat(p.max - 1) + '○'.repeat(4 - p.max);
        star.className = 'level-stars'; star.textContent = stars ? '★'.repeat(stars) : saved && saved.moves ? '✎' : '—';
        [number, dots, star].forEach(el => el.setAttribute('aria-hidden', 'true'));
        button.append(number, dots, star); button.addEventListener('click', () => loadLevel(n)); grid.append(button);
      });
      $('level-list').append(grid);
    }
    $('save-status').textContent = (window.BooplandFeed?.saveNote ?? t(persistence.available ? 'saved' : 'storageOff'));
  }
  function renderWin() {
    const stars = state.hints === 0 ? 3 : state.hints <= 2 ? 2 : 1;
    $('win-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    const time = `${Math.floor(state.seconds / 60)}:${String(state.seconds % 60).padStart(2, '0')}`;
    $('win-details').textContent = t('winDetails', { stars, hints:state.hints, time });
    if (isDay()) { $('win-journey').textContent=puzzle.id.slice(4); $('next').textContent=t('last'); return; }
    const all = levels.every(p => archive.stars[p.id]), done = journeyDone(puzzle.journey);
    $('win-journey').textContent = t(all ? 'allDone' : done === 6 ? 'journeyDone' : 'continueJourney', { n:puzzle.journey, done });
    $('next').textContent = t(index === levels.length - 1 ? 'last' : 'next');
  }
  // Handle a pointer exactly once, on release. Keep synthetic clicks from
  // keyboard / assistive technology, without a time-based click lockout.
  function cancelStroke() {
    pointerStart=null; $('preview').replaceChildren();
    cells.querySelector('.press')?.classList.remove('press');
  }
  function targetCell(event) {
    const button=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-cell]');
    return button && cells.contains(button) ? Number(button.dataset.cell) : null;
  }
  // Some mobile browsers suppress the compatibility click just after a swipe.
  // Commit a short stationary tap on release. Cancel on scrolling or leaving
  // the button, and ignore only the matching touch-generated click.
  let touchButton=null, handledPointer=null;
  document.addEventListener('pointerdown',e=>{
    if(e.isPrimary)handledPointer=null;
    if(e.pointerType!=='touch' || !e.isPrimary) return;
    const button=e.target.closest('button:not(.cell):enabled');
    touchButton=button ? {button,id:e.pointerId,x:e.clientX,y:e.clientY} : null;
  });
  document.addEventListener('pointercancel',()=>{touchButton=null;});
  document.addEventListener('pointerup',e=>{
    if(e.pointerId!==touchButton?.id) return;
    const {button,x,y}=touchButton; touchButton=null;
    if(Math.hypot(e.clientX-x,e.clientY-y)>12) return;
    if(button.contains(document.elementFromPoint(e.clientX,e.clientY))) {
      handledPointer=e.pointerId;
      button.click();
    }
  });
  document.addEventListener('click',e=>{
    // WebKit sends a mouse click after touch release, even if the button opened a dialog.
    if(e.isTrusted && e.detail && handledPointer!==null && (!e.pointerId || e.pointerId === handledPointer || e.pointerType === 'mouse' || e.sourceCapabilities?.firesTouchEvents)) {
      handledPointer=null;
      e.preventDefault(); e.stopImmediatePropagation();
    }
  },true);
  cells.addEventListener('click', event=>{
    if (event.detail!==0) return;
    const button=event.target.closest('[data-cell]');
    if(button) pick(Number(button.dataset.cell));
  });
  cells.addEventListener('pointerdown', event=>{
    if(!event.isPrimary || event.button!==0 || pointerStart) return;
    const start=targetCell(event);
    if(start===null) return;
    cells.setPointerCapture(event.pointerId);
    pointerStart={start,id:event.pointerId,end:start,moved:false};
    cells.children[start].classList.add('press');
  });
  cells.addEventListener('pointermove',event=>{
    if(pointerStart?.id!==event.pointerId) return;
    const end=targetCell(event), {start}=pointerStart;
    if(end===pointerStart.end) return;
    pointerStart.end=end; pointerStart.moved=true; $('preview').replaceChildren();
    if(!E.adjacent(puzzle,start,end)) return;
    const flip=mode==='join'&&E.flipPair(puzzle,state,start,end);
    if(flip){
      for(const e of flip.joins)draw($('preview'),e,'outline stroke');
      return;
    }
    const erase=(mode==='join'?state.joins:state.walls).some(e=>E.edgeKey(...e)===E.edgeKey(start,end));
    const occupied=mode==='join' && state.joins.some(e=>e.includes(start)||e.includes(end));
    draw($('preview'),[start,end],erase?'cross erase':occupied?'cross':mode==='wall'?'wall-mark':'outline stroke');
  });
  cells.addEventListener('pointerup',event=>{
    if(pointerStart?.id!==event.pointerId) return;
    if(event.pointerType==='touch') handledPointer=event.pointerId;
    const {start,moved}=pointerStart, end=targetCell(event); cancelStroke();
    if(end===null) return;
    if(end===start) { if(!moved) pick(start); return; }
    cursor=end;
    if(E.adjacent(puzzle,start,end)) apply({type:mode,a:start,b:end});
    else { clearFocus(); setMessage('adjacent',{},true); render(); }
  });
  for(const type of ['pointercancel','lostpointercapture']) cells.addEventListener(type,e=>{
    if(pointerStart?.id===e.pointerId) cancelStroke();
  });
  window.addEventListener('blur',cancelStroke);
  window.addEventListener('resize',cancelStroke);
  cells.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const from = Number(event.target.dataset.cell); if (!Number.isInteger(from)) return;
    let next = from;
    if (event.key === 'ArrowLeft' && from % puzzle.cols > 0) next--;
    else if (event.key === 'ArrowRight' && from % puzzle.cols < puzzle.cols - 1) next++;
    else if (event.key === 'ArrowUp' && from >= puzzle.cols) next -= puzzle.cols;
    else if (event.key === 'ArrowDown' && from < puzzle.grid.length - puzzle.cols) next += puzzle.cols;
    else if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); if (!event.repeat) pick(from); return; }
    else if (!event.key.startsWith('Arrow')) return;
    event.preventDefault(); cursor = next; render(); cells.children[next].focus();
  });
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || dialogs.some(d => d.open)) return;
    const key = event.key.toLowerCase();
    if (key === 'p') changeMode('join');
    else if (key === 'w') changeMode('wall');
    else if (key === 'z') apply({ type:'undo' });
    else if (key === 'h') hint();
    else if (key === 'escape') changeMode(mode);
    else return;
    event.preventDefault();
  });
  $('mode-join').addEventListener('click', () => changeMode('join'));
  $('mode-wall').addEventListener('click', () => changeMode('wall'));
  $('undo').addEventListener('click', () => apply({ type:'undo' }));
  $('hint').addEventListener('click',hint);
  $('trial').onclick=()=>state.trial?openDialog('trial-dialog'):apply({type:'trial'});
  for (const type of ['rollback','commit']) $(type).onclick=()=>{closeAll();apply({type});};
  $('pause').onclick=()=>{persist();openDialog('pause-dialog');};
  window.BooplandDay?.onChange(()=>{
    if(!$('calendar-dialog').open)return;
    const i=[...$('dates').children].indexOf(document.activeElement);
    renderDays();
    if(i>=0)$('dates').children[i]?.focus({preventScroll:true});
  });
  $('daily').onclick=()=>openDialog('calendar-dialog');
  $('review').onclick=()=>openDialog('review-dialog');
  $('proof').onclick=()=>{
    const at=branchAt;
    branchAt=at?0:Number($('step').value);
    $('step').max=at?steps.length:steps[branchAt-1].frames.length;
    $('step').value=at||1; review();
  };
  $('step').oninput=review;
  $('prev-step').onclick=()=>{$('step').stepDown();review();};
  $('next-step').onclick=()=>{$('step').stepUp();review();};
  document.querySelectorAll('.rest').forEach(el=>el.append(document.querySelector('.pencil').cloneNode(true)));
  $('check').addEventListener('click', () => {
    clearFocus(); render();
    const analysis = E.analyze(puzzle, state.joins);
    if (analysis.complete) { openDialog('win-dialog'); return; }
    if (analysis.duplicates.length) { setMessage('duplicate', { n:analysis.duplicates.length }, true); return; }
    const result = E.solve(puzzle, { joins:state.joins, walls:state.walls, limit:1 });
    if (!result.solutions.length) setMessage(result.exhausted ? 'limit' : 'contradiction', {}, true);
    else setMessage('checked', { n:analysis.missing.length });
  });
  $('help').addEventListener('click', () => openDialog('help-dialog'));
  $('choose-level').addEventListener('click', () => openDialog('levels-dialog'));
  $('restart').addEventListener('click', () => openDialog('restart-dialog'));
  $('confirm-restart').addEventListener('click', () => { closeAll(); apply({ type:'restart' }); });
  $('replay').addEventListener('click', () => { closeAll(); apply({ type:'restart' }); });
  $('next').addEventListener('click', () => { if (!isDay() && index < levels.length - 1) loadLevel(index + 1); else openDialog('levels-dialog'); });
  document.querySelectorAll('.close-dialog').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  window.addEventListener('boopland:languagechange', () => { render(); if ($('levels-dialog').open) renderLevels(); if ($('win-dialog').open) renderWin(); if ($('calendar-dialog').open) renderDays(); if ($('review-dialog').open) review(); });
  const observer = new ResizeObserver(resize); observer.observe($('stage'));
  window.addEventListener('pagehide', persist);
  document.addEventListener('visibilitychange', () => { tickClock(); if (document.hidden) { cancelStroke(); persist(); } });
  // A timer may fire immediately after a cached page resumes. Count only
  // foreground time, carrying fractions so short pauses do not round up.
  let clockMark = document.hidden ? null : performance.now(), carryMs = 0;
  function resetClock() {
    clockMark = document.hidden ? null : performance.now();
    carryMs = 0;
  }
  function tickClock() {
    const now = performance.now(), delta = clockMark === null ? 0 : Math.max(0, now - clockMark);
    clockMark = document.hidden ? null : now;
    if (!delta || document.readyState === 'loading' || dialogs.some(d => d.open) || isComplete()) return;
    carryMs += delta;
    const seconds = Math.floor(carryMs / 1000);
    if (!seconds) return;
    carryMs -= seconds * 1000;
    state.seconds += seconds;
    $('elapsed').textContent = time();
    if (state.seconds % 10 < seconds) persist();
  }
  document.addEventListener('close', e => {
    if (e.target.tagName === 'DIALOG') clockMark = document.hidden ? null : performance.now();
  }, true);
  setInterval(tickClock, 250);
  buildCells(); persist(); if (state.moves && !isComplete()) setMessage('resumed'); else guide(); render();
})();
