(() => {
  'use strict';
  const P = window.PencilPuzzles, E = window.PencilEngine, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('nonogram.' + key, values);
  const storageKey = 'boopland-pencil-nonogram-v1';
  const finite = (value, max) => Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(value))) : 0;
  const fresh = puzzle => ({ board: Array(puzzle.size ** 2).fill(0), seconds: 0, hints: 0 });
  const Studio=window.PencilStudio;
  const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;};
  const dated=p=>p.day!==undefined;
  const dateLabel=p=>new Date(p.day*86400000).toISOString().slice(0,10);
  const pigment=p=>saved.album[p.id]?.paint || p.pigment;
  const validBoard=(values,p)=>Array.isArray(values) && values.length===p.size**2 && values.every(v=>v===0 || v===1 || v===-1);
  const pack=marks=>marks.map(v=>v+1).join('');
  const unpack=str=>Array.from(str,x=>x-1);
  const select=new Map(P.map(p=>[p.id,p]));
  const storage=window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next,other,before){
      if(other.version!==1)return;
      const current='day-'+today();
      // A late brushstroke updates its own puzzle, even while a second tab plays today.
      for(const field of ['pages','album']){
        for(const [id,entry] of Object.entries(other[field]||{})){
          if(!/^day-\d{1,6}$/.test(id))continue;
          if(JSON.stringify(next[field][id])===JSON.stringify(before[field]?.[id]))next[field][id]=entry;
        }
      }
      if(other.current===current && next.current.startsWith('day-') && next.current!==current)next.current=current;
    }
  });
  let canSave=true;
  function readSave(){
    let raw;
    try{raw=JSON.parse(storage.getItem(storageKey));}catch{}
    if(raw?.version!==1)raw={};
    const result={version:1,pages:{},album:{},sketches:{},lastSize:Studio.sizes.includes(raw.lastSize)?raw.lastSize:5};
    for(const n of Studio.sizes){
      if(Studio.valid(raw.sketches?.[n],n))result.sketches[n]=raw.sketches[n];
      const pic=raw.pages?.['draft-'+n]?.pattern;
      if(Studio.valid(pic,n) && /[^.]/.test(pic)){
        const p=Studio.draft(n,pic);
        if(E.deduce(p).complete)select.set(p.id,p);
      }
    }
    // Keep the current and preceding cycles of daily work, with separate date keys.
    for(const id of Object.keys(raw.pages||{})){
      if(!/^day-\d{1,6}$/.test(id))continue;
      const d=Number(id.slice(4));
      if(d>=today()-731 && d<=today()+1)select.set(id,P.daily(d));
    }
    for(const p of select.values()){
      const page=raw.pages?.[p.id], record=raw.album?.[p.id];
      const ready=validBoard(page?.board,p);
      const clean=ready?{board:page.board.slice(),seconds:finite(page.seconds,360000),hints:finite(page.hints,100000)}:fresh(p);
      if(p.draft)clean.pattern=p.pigment;
      for(const key of ['undo','redo']){
        clean[key]=ready && Array.isArray(page[key])?page[key].slice(-40).filter(str=>typeof str==='string' && str.length===p.size**2 && /^[012]+$/.test(str)):[];
      }
      result.pages[p.id]=clean;
      if(p.draft)continue;
      const best=Number.isFinite(record?.hints)&&record.hints>=0&&Number.isFinite(record.seconds)&&record.seconds>=0?record:E.solved(clean.board,p)?clean:null;
      if(best){
        result.album[p.id]={seconds:finite(best.seconds,360000),hints:finite(best.hints,100000)};
        if(Studio.valid(best.paint,p.size) && p.solution.every((v,i)=>v===+(best.paint[i]!=='.')))result.album[p.id].paint=best.paint;
      }
    }
    result.current=select.has(raw.current)?raw.current:P[0].id;
    if(select.has(raw.last) && result.album[raw.last])result.last=raw.last;
    return result;
  }
  const saved=readSave();
  let index, puzzle, page, clueSet, lines, cells=[],rowClues=[],colClues=[];
  let zoomed=false, pending=null;
  const frame=$('board-frame');

  let mode = 1, focusIndex = 0, stroke = null, finished = false, mistakes = new Set(), hintIndex = -1;
  let statusKey = 'untouched', statusValues = {}, activeMs = 0, lastTick = performance.now(), hovering = -1;
  let resultTimer = null;
  const board = $('board'), dialogs = [...document.querySelectorAll('dialog')];
  const countCollected = () => P.filter(p=>saved.album[p.id]).length;
  const formatTime = value => `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
  function persist(checkpoint=false) {
    const wasAvailable = canSave;
    try {
      if (checkpoint && storage.canCheckpoint?.(storageKey)===false) return canSave;
      // Prefer the actual pictures to a large undo cache when storage is tight.
      try { storage.setItem(storageKey, JSON.stringify(saved)); }
      catch (err) {
        if(err.name!=='QuotaExceededError')throw err;
        storage.setItem(storageKey, JSON.stringify(saved,(key,v)=>key==='undo'||key==='redo'?undefined:v));
      }
      canSave=true;
    }
    catch { canSave = false; }
    if (wasAvailable !== canSave) setStatus(statusKey, statusValues);
    return canSave;
  }
  function setStatus(key, values = {}) {
    statusKey = key; statusValues = values;
    $('status').textContent = t(canSave ? key : 'noSave', values);
  }
  function art(p, mystery = false) {
    if (mystery) return '<svg class="mystery-art" viewBox="0 0 100 100" aria-hidden="true"><path d="M23 19 79 20 77 82 21 80Zm6 13h12m-12 7h8m29 29h8M29 62v9h10"/><path d="M41 41c0-14 24-12 21 1-1 5-12 5-11 14m0 8v1"/><path d="m34 15 35 1-1 10-35-1Z" fill="#dbddc9" stroke="none"/></svg>';
    const n = p.size;
    const strokes = p.solution.flatMap((filled, i) => {
      if (!filled) return [];
      const x = i % n * 10, y = Math.floor(i / n) * 10;
      const tilt = (i * 17 % 5 - 2) * 1.35;
      return [`<g transform="translate(${x} ${y}) rotate(${tilt} 5 5)">
        <path d="M1.1 1.2Q4.6.5 9.3 1L9.1 8.7Q5.9 9.5.9 8.8Z" fill="${Studio.colors[pigment(p)[i]]}" stroke="currentColor" stroke-width=".34"/>
        <path d="M1.8 6.6q2-2.9 4.8-4.8M2 8l5.6-5.4M4.6 8.4 8.5 5" fill="none" stroke="#fff8da" stroke-width=".42" opacity=".63"/>
        <path d="M2.1 8.8q3.9.5 6.5-.4M8.7 2l.1 4.6" fill="none" stroke="#4d473a" stroke-width=".35" opacity=".5"/>
      </g>`];
    }).join('');
    return `<svg class="pixel-art" viewBox="0 0 ${n * 10} ${n * 10}" aria-hidden="true">${strokes}</svg>`;
  }
  function renderCollection() {
    const count = countCollected();
    $('album-count').textContent = `${count}/${P.length}`;
    $('album').setAttribute('aria-label', `${t('album')}: ${t('albumTotal', { n: count })}`);
    const last = select.get(saved.last || Object.keys(saved.album).at(-1));
    $('collection-preview').innerHTML = art(last || P[0], !last);
    $('collection-caption').textContent = last ? t(last.name) : t('collectionEmpty');
  }
  function renderCells() {
    const n = puzzle.size;
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i], value = page.board[i];
      if(finished && value===1)cell.style.setProperty('--art-color', Studio.colors[pigment(puzzle)[i]]);
      cell.classList.toggle('is-filled', value === 1);
      cell.classList.toggle('is-crossed', value === -1);
      cell.classList.toggle('is-error', mistakes.has(i));
      cell.classList.toggle('is-hint', hintIndex === i);
      cell.setAttribute('aria-label', t('cellLabel', { r: Math.floor(i / n) + 1, c: i % n + 1, state: t(value === 1 ? 'filled' : value === -1 ? 'crossed' : 'empty') }));
      cell.setAttribute('aria-selected', String(value === 1));
      cell.setAttribute('aria-disabled', String(finished));
      cell.tabIndex = i === focusIndex ? 0 : -1;
    }
    lines.forEach(line=>{
      const node=line.node, complete=E.equal(E.runs(line.indices.map(i=>page.board[i])),line.numbers);
      const key=line.axis==='rows'?'rowLabel':'colLabel';
      const conflict=!complete && !E.compatible(page.board,line).length;
      node.classList.toggle('is-complete',complete);
      node.classList.toggle('conflict',conflict);
      node.title=t(key,{n:line.line+1,clues:line.numbers.join(', ')})+(conflict?' · '+t('conflict'):complete?' · '+t('exclude'):'');
      node.setAttribute('aria-label',node.title);
    });
    $('kitten').classList.toggle('happy',finished);

    board.classList.toggle('is-solved', finished);
    const filled = page.board.filter(v => v === 1).length, total = puzzle.solution.reduce((a, b) => a + b, 0);
    $('progress').textContent = `${filled} / ${total}`;
    $('progress-fill').style.width = Math.min(100, filled / total * 100) + '%';
    $('undo').disabled = finished || !page.undo.length;
    $('redo').disabled = finished || !page.redo.length;
    $('check').disabled = finished;
    $('hint').disabled = finished;
    document.querySelectorAll('[data-mode]').forEach(node => { node.disabled = finished; });
  }
  function renderText() {
    const special=index<0, label=dated(puzzle)?t('daily'):t('studio');
    $('page-number').textContent = special?'✦':String(index+1).padStart(2,'0');
    $('puzzle-title').textContent=finished?t(puzzle.name):special?label:t('puzzleTitle');
    $('puzzle-size').textContent=puzzle.size+' × '+puzzle.size;
    $('chapter-name').textContent=special?label:t('chapter'+puzzle.chapter);
    $('page-label').textContent=dated(puzzle)?dateLabel(puzzle):puzzle.draft?t('trial'):t('pageLabel',{n:index+1});
    $('daily').classList.toggle('done',!!saved.album['day-'+today()]);

    $('time').textContent = formatTime(page.seconds);
    setStatus(statusKey, statusValues);
    renderCollection(); renderCells();
  }
  function buildBoard() {
    const n = puzzle.size;
    clueSet = E.clues(puzzle); lines=E.linesFor(puzzle);
    $('board-frame').style.setProperty('--n', n);

    board.setAttribute('aria-rowcount', n); board.setAttribute('aria-colcount', n);
    board.replaceChildren(); $('row-clues').replaceChildren(); $('column-clues').replaceChildren();
    rowClues = []; colClues = []; cells = [];
    for (let i = 0; i < n; i++) {
      for (const [kind, host, nodes, numbers] of [['row', $('row-clues'), rowClues, clueSet.rows[i]], ['col', $('column-clues'), colClues, clueSet.cols[i]]]) {
        const node = document.createElement('button');
        node.className = `clue ${kind}-clue`; node.id = `${kind}-clue-${i}`; const line=lines[i+(kind==='col'?n:0)];
        line.node=node;
        node.addEventListener('click',()=>exclude(line));
        for (const number of numbers) { const span = document.createElement('span'); span.textContent = number; node.append(span); }
        nodes.push(node); host.append(node);
      }
      const row = document.createElement('div'); row.className = 'board-row'; row.setAttribute('role', 'row');
      for (let c = 0; c < n; c++) {
        const cell = document.createElement('button'), cellIndex = i * n + c;
        cell.type = 'button'; cell.className = 'cell'; cell.dataset.index = cellIndex; cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-rowindex', i + 1); cell.setAttribute('aria-colindex', c + 1);
        cell.setAttribute('aria-describedby', `row-clue-${i} col-clue-${c}`);
        cell.classList.toggle('group-right', (c + 1) % 5 === 0 || c === n - 1);
        cell.classList.toggle('group-bottom', (i + 1) % 5 === 0 || i === n - 1);
        cells.push(cell); row.append(cell);
      }
      board.append(row);
    }
  }
  function resizeBoard(){
    if(!puzzle)return;
    const host=$('board-space'), style=getComputedStyle(host);
    const width=host.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-6;
    const height=host.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-7;
    const n=puzzle.size;
    let size, font, cw, ch;
    for(size=n===5?76:54;size>7;size--){
      font=Math.max(10.5,Math.min(19,size*.49));
      cw=Math.max(37,...clueSet.rows.map(row=>Math.ceil(row.join('').length*font*.63+(row.length-1)*5+12)));
      ch=Math.max(37,...clueSet.cols.map(col=>Math.ceil(col.length*(font*1.12+1)+8)));
      if(size*n+cw<=width && size*n+ch<=height)break;
    }
    if(zoomed){
      font=15;
      cw=Math.max(44,...clueSet.rows.map(r=>r.join('').length*10+(r.length-1)*5+12));
      ch=Math.max(44,...clueSet.cols.map(r=>r.length*18+8));
      size=Math.max(38,Math.ceil(size*1.55));
    }
    frame.classList.toggle('zoomed',zoomed);
    for(const [k,v] of Object.entries({cell:size,'clue-font':font,'clue-w':cw,'clue-h':ch})) frame.style.setProperty('--'+k,v+'px');
    frame.style.width=Math.min(width,cw+n*size+1)+'px';
    frame.style.height=Math.min(height,ch+n*size+1)+'px';
    $('zoom').setAttribute('aria-pressed',String(zoomed));
    if(!zoomed)frame.scrollTo(0,0);
  }
  function reveal(i){
    if(!zoomed)return;
    const rect=cells[i].getBoundingClientRect(), box=frame.getBoundingClientRect();
    const dx=Math.min(0,rect.left-box.left-$('row-clues').offsetWidth)+Math.max(0,rect.right-box.right);
    const dy=Math.min(0,rect.top-box.top-$('column-clues').offsetHeight)+Math.max(0,rect.bottom-box.bottom);
    frame.scrollBy(dx,dy);
  }
  $('zoom').onclick=()=>{
    zoomed=!zoomed; resizeBoard(); reveal(focusIndex); setStatus(zoomed?'pan':'inProgress');
  };
  function loadPuzzle(next){
    finishStroke(); clearTimeout(resultTimer); resultTimer=null;
    puzzle=typeof next==='number'?P[next]:next;
    index=P.indexOf(puzzle); select.set(puzzle.id,puzzle);
    if(!saved.pages[puzzle.id] || puzzle.draft && saved.pages[puzzle.id].pattern!==puzzle.pigment){
      saved.pages[puzzle.id]={...fresh(puzzle),undo:[],redo:[]};
      if(puzzle.draft)saved.pages[puzzle.id].pattern=puzzle.pigment;
    }
    page=saved.pages[puzzle.id]; saved.current=puzzle.id;
    focusIndex=0; hovering=-1; activeMs=0; lastTick=performance.now(); mistakes.clear(); hintIndex=-1; zoomed=false;
    finished=E.solved(page.board,puzzle);
    statusKey=finished?(puzzle.draft?'pageDone':'complete'):page.board.some(Boolean)?'inProgress':index===0?'first':'untouched';
    statusValues={};
    buildBoard();persist();renderText();resizeBoard();
  }
  function markHistory(before){
    page.undo.push(pack(before));
    if(page.undo.length>200)page.undo.shift();
    page.redo=[];
  }
  function exclude(line){
    if(finished||stroke||panGesture)return;
    if(!line.node.classList.contains('is-complete')){
      const choices=E.compatible(page.board,line);
      if(!choices.length){setStatus('conflict');return;}
      // Compare this line in isolation, without giving away any answer cells.
      pending={inspect:true,line,choices};
      explain();openDialog('logic-dialog');return;
    }
    const before=page.board.slice();
    for(const i of line.indices) if(!page.board[i])page.board[i]=-1;
    if(E.equal(before,page.board))return;
    markHistory(before);mistakes.clear();hintIndex=-1;setStatus('cross');afterEdit();
  }

  function nextUnfinished() {
    for (let step = 1; step <= P.length; step++) {
      const next = (index + step) % P.length;
      if (!saved.album[P[next].id]) return next;
    }
    return -1;
  }
  function fillResult() {
    $('collected').textContent=t(puzzle.draft?'studio':dated(puzzle)?'daily':'collected');
    $('paint-result').textContent=t(puzzle.draft?'studio':'paint');
    $('result-album').hidden=nextUnfinished()<0;
    $('result-art').innerHTML = art(puzzle);
    $('result-title').textContent = t(puzzle.draft?'pageDone':puzzle.name);
    $('result-copy').textContent = dated(puzzle)?dateLabel(puzzle):puzzle.draft?t('draftNote'):countCollected() === P.length ? t('allDone') : t('resultCopy', { name: t(puzzle.name) });
    $('result-stats').textContent = t('resultStats', { time: formatTime(page.seconds), hints: page.hints });
    $('next-page').textContent = t(nextUnfinished() < 0 ? 'allCollected' : 'next');
  }
  function complete() {
    if (finished || !E.solved(page.board, puzzle)) return false;
    finished = true; mistakes.clear(); hintIndex = -1;
    const old = saved.album[puzzle.id];
    if(!puzzle.draft)saved.last=puzzle.id;
    if (!puzzle.draft && (!old || page.hints < old.hints || page.hints === old.hints && page.seconds < old.seconds)) saved.album[puzzle.id] = { ...old, seconds: page.seconds, hints: page.hints };
    if(zoomed){zoomed=false;resizeBoard();} persist(); setStatus(puzzle.draft?'pageDone':'complete'); renderText(); fillResult();
    resultTimer = setTimeout(() => { resultTimer = null; if (finished && !dialogs.some(d => d.open)) openDialog('result-dialog'); }, 480);
    return true;
  }
  function afterEdit() {
    if (!complete()) { persist(); renderCells(); }
  }
  function setMode(next) {
    mode = next;
    document.querySelectorAll('[data-mode]').forEach(node => node.setAttribute('aria-pressed', String(Number(node.dataset.mode) === mode)));
  }
  function focusCell(next, focus = true) {
    focusIndex = Math.max(0, Math.min(cells.length - 1, next));
    cells.forEach((cell, i) => { cell.tabIndex = i === focusIndex ? 0 : -1; });
    if (focus){reveal(focusIndex);cells[focusIndex].focus({ preventScroll: true });}
  }
  function highlightCell(i) {
    if (hovering === i) return;
    hovering = i;
    const n=puzzle.size;
    $('gaze').setAttribute('transform',i<0?'':'translate('+((i%n)/(n-1)*5-2.5)+' '+(Math.floor(i/n)/(n-1)*3+1)+')');
    cells.forEach((cell,j)=>{
      cell.classList.toggle('is-hover', j===i);
      cell.classList.toggle('guide',i>=0 && (j%n===i%n || Math.floor(j/n)===Math.floor(i/n)));
    });
    rowClues.forEach((node, r) => node.classList.toggle('is-active', i >= 0 && r === Math.floor(i / puzzle.size)));
    colClues.forEach((node, c) => node.classList.toggle('is-active', i >= 0 && c === i % puzzle.size));
  }
  function editCell(i, value, toggle = true) {
    if (finished) return;
    const before = page.board.slice(), target = toggle && page.board[i] === value ? 0 : value;
    if (page.board[i] === target) return;
    page.board[i] = target; markHistory(before); mistakes.clear(); hintIndex = -1;
    setStatus('inProgress'); afterEdit();
  }
  let panGesture=null, ignoreClick=false;
  function indexAt(x,y,clamp=false){
    const first=cells[0].getBoundingClientRect(),n=puzzle.size;
    let c=Math.floor((x-first.left)/first.width),r=Math.floor((y-first.top)/first.height);
    if(clamp){
      c=Math.max(0,Math.min(n-1,c)); r=Math.max(0,Math.min(n-1,r));
    }
    return c<0||c>=n||r<0||r>=n?-1:r*n+c;
  }
  function preview(next){
    const s=stroke;
    if(!s||next<0||next===s.last)return;
    const n=puzzle.size, dx=next%n-s.start%n, dy=Math.floor(next/n)-Math.floor(s.start/n);
    if(!s.axis && next!==s.start) {
      clearTimeout(s.timer);
      s.axis=Math.abs(dx)>=Math.abs(dy)?1:n;
    }
    const dist=s.axis===n?dy:dx;
    const target=s.before[s.start]===s.tool?0:s.tool;
    const indices=Array.from({length:Math.abs(dist)+1},(_,j)=>s.start+j*Math.sign(dist)*(s.axis||1));
    s.last=next;
    page.board=s.before.slice();
    for(const i of indices){
      // Protect existing exclusions (and existing fills) on sweeps; tap to replace.
      if(dist && s.tool && s.before[i] && s.before[i]!==s.tool)continue;
      page.board[i]=target;
    }
    const end=indices.at(-1);
    highlightCell(end);
    setStatus('position',{r:1+Math.floor(end/n),c:1+end%n,n:indices.length,tool:t(target===1?'fill':target?'cross':'erase')});
    renderCells();
  }
  function finishStroke(event,cancel=false){
    if(!stroke || event && event.pointerId!==stroke.pointerId)return;
    const prev=stroke;
    // The last contact can land in a new cell without an intervening move.
    if(event&&!cancel&&(prev.axis||Math.hypot(event.clientX-prev.x,event.clientY-prev.y)>=5)){
      preview(indexAt(event.clientX,event.clientY,true));
    }
    clearTimeout(prev.timer);cancelAnimationFrame(prev.raf);
    stroke=null;
    $('kitten').classList.remove('busy');
    if(board.hasPointerCapture?.(prev.pointerId)) board.releasePointerCapture(prev.pointerId);
    setStatus('inProgress');
    if(cancel){page.board=prev.before;renderCells();}
    else if(!E.equal(prev.before,page.board)){markHistory(prev.before);afterEdit();}
    highlightCell(-1);
  }
  function sweep(){
    const s=stroke;
    if(!s||!zoomed||!s.axis)return;
    const rect=frame.getBoundingClientRect();
    const edge=s.axis===1?s.x>rect.right-9?1:s.x<rect.left+$('row-clues').offsetWidth+9?-1:0:
      s.y>rect.bottom-9?1:s.y<rect.top+$('column-clues').offsetHeight+9?-1:0;
    if(edge){
      frame.scrollBy(s.axis===1?edge*5:0,s.axis===1?0:edge*5);
      preview(indexAt(s.x,s.y,true));
    }
    s.raf=requestAnimationFrame(sweep);
  }
  frame.addEventListener('pointerdown',event=>{
    ignoreClick=false;
    if(!zoomed||panGesture||event.target.closest('#zoom'))return;
    if(finished || event.target.closest('.clue') || event.button===1 || event.shiftKey || event.isPrimary===false){
      if(stroke)finishStroke(null,true);
      panGesture={id:event.pointerId,x:event.clientX,y:event.clientY,left:frame.scrollLeft,top:frame.scrollTop};
      if(!event.target.closest('.clue'))frame.setPointerCapture(event.pointerId);
    }
  },true);
  frame.addEventListener('pointermove',event=>{
    const p=panGesture;
    if(!p||p.id!==event.pointerId)return;
    if(Math.hypot(p.x-event.clientX,p.y-event.clientY)>5 || ignoreClick){
      ignoreClick=true; frame.setPointerCapture(p.id);
      frame.scrollTo(p.left+p.x-event.clientX,p.top+p.y-event.clientY);
    }
  });
  for(const kind of ['pointerup','pointercancel','lostpointercapture']){
    frame.addEventListener(kind,e=>{if(panGesture?.id===e.pointerId && (kind!=='lostpointercapture'||e.target===frame))panGesture=null;});
  }
  frame.addEventListener('click',e=>{if(ignoreClick&&e.detail){ignoreClick=false;e.stopPropagation();}},true);
  // The board handles pointer strokes directly. Suppress native fling and synthetic clicks after fast touch sweeps.
  board.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();},{passive:false});
  frame.addEventListener('touchmove',e=>{if(panGesture && e.cancelable)e.preventDefault();},{passive:false});
  board.addEventListener('pointerdown',event=>{
    if(finished||stroke||panGesture||![0,2].includes(event.button)||!event.isPrimary)return;
    const i=indexAt(event.clientX,event.clientY);
    if(i<0)return;
    event.preventDefault();focusCell(i,false);
    if(event.pointerType!=='touch')cells[i].focus({preventScroll:true});
    stroke={pointerId:event.pointerId,before:page.board.slice(),tool:event.button===2?-1:mode,start:i,last:-1,x:event.clientX,y:event.clientY};
    mistakes.clear();hintIndex=-1;
    $('kitten').classList.add('busy');
    board.setPointerCapture(event.pointerId);preview(i);
    if(event.button===0 && mode!==0){
      stroke.timer=setTimeout(()=>{
        if(!stroke || stroke.axis)return;
        stroke.tool=-mode;stroke.last=-1;preview(i);
      },420);
    }
  });
  board.addEventListener('pointermove',event=>{
    if(finished||panGesture)return;
    if(stroke?.pointerId===event.pointerId){
      event.preventDefault();
      if(!stroke.axis && Math.hypot(stroke.x-event.clientX,stroke.y-event.clientY)<5)return;
      stroke.x=event.clientX;stroke.y=event.clientY;
      preview(indexAt(stroke.x,stroke.y,true));
      if(!stroke.raf)sweep();
    }else if(!stroke)highlightCell(indexAt(event.clientX,event.clientY));
  });
  board.addEventListener('pointerleave',()=>{if(!stroke)highlightCell(-1);});
  board.addEventListener('pointerup',e=>finishStroke(e));
  board.addEventListener('pointercancel',e=>finishStroke(e,true));
  board.addEventListener('lostpointercapture',e=>finishStroke(e,true));
  board.addEventListener('contextmenu',event=>event.preventDefault());

  board.addEventListener('click', event => {
    // Keyboard and assistive-technology activation has no preceding pointer stroke.
    if (event.detail === 0 && event.target.closest('.cell')) editCell(Number(event.target.closest('.cell').dataset.index), mode);
  });
  board.addEventListener('focusin', event => { const cell = event.target.closest('.cell'); if (cell) { focusCell(Number(cell.dataset.index), false); highlightCell(focusIndex); } });
  board.addEventListener('keydown', event => {
    if(stroke || panGesture || event.altKey || event.ctrlKey || event.metaKey)return;
    const n = puzzle.size, row = Math.floor(focusIndex / n), col = focusIndex % n;
    const movement = { ArrowLeft: row * n + Math.max(0, col - 1), ArrowRight: row * n + Math.min(n - 1, col + 1), ArrowUp: Math.max(0, row - 1) * n + col, ArrowDown: Math.min(n - 1, row + 1) * n + col, Home: row * n, End: row * n + n - 1 };
    if (event.key in movement) { event.preventDefault(); focusCell(movement[event.key]); }
    else if (event.key === ' ' || event.key.toLowerCase() === 'x' || ['Backspace', 'Delete'].includes(event.key)) {
      event.preventDefault(); if (event.repeat) return;
      editCell(focusIndex, event.key === ' ' ? 1 : event.key.toLowerCase() === 'x' ? -1 : 0);
    }
  });
  function step(redo=false){
    if(finished||stroke)return;
    const from=redo?page.redo:page.undo,to=redo?page.undo:page.redo;
    if(!from.length)return;
    to.push(pack(page.board));
    const previous=page.board;
    page.board=unpack(from.pop());mistakes.clear();hintIndex=-1;
    const diff=page.board.findIndex((v,i)=>v!==previous[i]);
    if(diff>=0)reveal(diff);
    setStatus(redo?'redo':'undo');afterEdit();
  }
  $('undo').onclick=()=>step();
  $('redo').onclick=()=>step(true);
  document.addEventListener('keydown',event=>{
    if(dialogs.some(d=>d.open))return;
    if(event.key==='Escape' && stroke){finishStroke(null,true);return;}
    const k=event.key.toLowerCase();
    if((event.ctrlKey||event.metaKey)&&!event.altKey&&(k==='z'||k==='y')){
      event.preventDefault();step(event.shiftKey||k==='y');
    }
  });

  document.querySelectorAll('[data-mode]').forEach(node => node.addEventListener('click', () => setMode(Number(node.dataset.mode))));
  $('check').addEventListener('click', () => {
    mistakes = new Set(E.mistakes(page.board, puzzle)); hintIndex = -1;
    if(mistakes.size)reveal([...mistakes][0]);
    setStatus(mistakes.size ? 'errors' : 'correct', { n: mistakes.size }); renderCells();
  });
  function compareChoice(choice) {
    const {line,choices}=pending;
    const test=E.tryLine(page.board,lines,line,choices[choice]);
    if(!test)return;
    pending.choice=choice;
    const selected=$('samples').children[choice].firstElementChild;
    $('samples').querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false');
    selected.setAttribute('aria-pressed','true');
    Array.from(selected.children).forEach((cell,i)=>cell.classList.toggle('impossible',!test.counts[i]));
    const conflicts=test.counts.flatMap((count,i)=>count?[]:[i+1]);
    $('conclusion').textContent=conflicts.length ?
      t(line.axis==='rows'?'crossColumns':'crossRows',{n:conflicts.join(', ')}) : t('tryLine');
    $('apply').hidden=!!conflicts.length;
    $('apply').textContent=t('writeLine');
  }
  function explain(){
    const {line,choices,value,index:i,pos,correction}=pending;
    const host=$('samples');host.replaceChildren();
    $('logic-title').removeAttribute('data-i18n');
    $('logic-title').textContent=t(pending.inspect?'compare':'hint');
    $('apply').hidden=!!pending.inspect;
    $('apply').textContent=t('apply');
    $('reason').textContent=pending.inspect?t(line.axis==='rows'?'rowLabel':'colLabel',{n:line.line+1,clues:line.numbers.join(' · ')})+'  × '+choices.length:correction?t('hintError'):t(line.axis==='rows'?'rowLabel':'colLabel',{n:line.line+1,clues:line.numbers.join(' · ')})+' · '+t('ways',{n:choices.length});
    if(!correction){
      // Each strip is one legal placement, in reading order. Highlight the common cell.
      for(const [choice,option] of choices.entries()){
        const box=document.createElement('div');
        const strip=pending.inspect?document.createElement('button'):box;
        if(pending.inspect){
          strip.setAttribute('aria-pressed','false');
          strip.setAttribute('aria-label',(choice+1)+' · '+option.map(v=>t(v?'filled':'crossed')).join(', '));
          strip.onclick=()=>compareChoice(choice);
          box.append(strip);
        }
        option.forEach((v,j)=>{
          const cell=document.createElement('i');
          cell.className=(v?'inked':'')+(j===pos?' shared':'');
          cell.textContent=v?'':'×';strip.append(cell);
        });
        host.append(box);
      }
    }
    $('samples').scrollTop=0;
    $('conclusion').textContent=pending.inspect?t('testLine'):t('cellLabel',{r:Math.floor(i/puzzle.size)+1,c:i%puzzle.size+1,state:t(value===1?'fill':'cross')});
    if(pending.inspect && Number.isInteger(pending.choice))compareChoice(pending.choice);
  }
  $('hint').onclick=()=>{
    if(finished||stroke)return;
    pending=E.hint(page.board,puzzle,lines);
    if(!pending)return;
    hintIndex=pending.index;mistakes.clear();
    reveal(hintIndex);renderCells();explain();
    page.hints++;persist();openDialog('logic-dialog');
  };
  $('apply').onclick=()=>{
    if(pending.inspect){
      const {line,choices,choice}=pending;
      const test=E.tryLine(page.board,lines,line,choices[choice]);
      if(!test||test.counts.includes(0)||finished)return;
      $('logic-dialog').close();
      markHistory(page.board);
      page.board=test.preview;mistakes.clear();hintIndex=-1;
      setStatus('inProgress');afterEdit();return;
    }
    $('logic-dialog').close();
    markHistory(page.board.slice());page.board[pending.index]=pending.value;
    focusCell(pending.index,false);
    setStatus(pending.correction?'hintCorrect':pending.value===1?'hintFill':'hintCross');
    afterEdit();
  };

  function renderSaveRule() {
    $('save-rule').textContent = window.BooplandFeed?.saveNote ?? t(canSave ? 'ruleSave' : 'noSave');
  }
  function openDialog(id) {
    finishStroke(); clearTimeout(resultTimer); resultTimer = null;
    dialogs.forEach(dialog => { if (dialog.open) dialog.close(); });
    lastTick = performance.now(); persist(true);
    if (id === 'help-dialog') renderSaveRule();
    $(id).showModal(); $(id).scrollTop=0;
  }
  dialogs.forEach(dialog => {
    dialog.querySelectorAll('[data-close]').forEach(node => node.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('close', () => { lastTick = performance.now(); });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  });
  function renderPages() {
    const host = $('pages-list'); host.replaceChildren();
    $('jump').replaceChildren();
    for (let chapter = 0; chapter < 6; chapter++) {
      const heading = document.createElement('h3'); heading.className = 'chapter-heading'; heading.textContent = t('chapter' + chapter);
      const small = document.createElement('small'), size = [5,8,10,10,12,15][chapter]; small.textContent = `${size} × ${size}`; heading.append(small);
      const jump=document.createElement('button');
      jump.textContent=String(P.findIndex(p=>p.chapter===chapter)+1).padStart(2,'0');
      jump.title=t('chapter'+chapter);
      jump.onclick=()=>heading.scrollIntoView({block:'start'});
      $('jump').append(jump);
      const group = document.createElement('div'); group.className = 'pages-grid';
      P.forEach((p, i) => {
        if (p.chapter !== chapter) return;
        const button = document.createElement('button'), collected = !!saved.album[p.id], started = saved.pages[p.id].board.some(v => v !== 0);
        button.className = 'page-card'; button.setAttribute('aria-current', String(i === index));
        button.innerHTML = `<span class="page-index">${String(i + 1).padStart(2, '0')}</span>${collected ? '<span class="page-check" aria-hidden="true">✓</span>' : ''}<small></small>`;
        button.querySelector('small').textContent = t(collected ? p.name : started ? 'pageProgress' : 'pageEmpty');
        button.setAttribute('aria-label', `${t('pageLabel', { n: i + 1 })} · ${size} × ${size} · ${t(collected ? p.name : started ? 'pageProgress' : 'pageEmpty')}`);
        button.addEventListener('click', () => { $('pages-dialog').close(); loadPuzzle(i); }); group.append(button);
      });
      host.append(heading, group);
    }
  }
  function renderAlbum() {
    $('album-total').textContent = t('albumTotal', { n: countCollected() });
    const host = $('album-grid'); host.replaceChildren();
    P.forEach((p, i) => {
      const record = saved.album[p.id], node = document.createElement('button'); node.className = 'album-card' + (record ? ' is-collected' : '');
      node.innerHTML = `<span class="page-index">${String(i + 1).padStart(2, '0')}</span>${art(p, !record)}<b></b><small></small>`;
      node.querySelector('b').textContent = t(record ? p.name : 'pageEmpty');
      node.querySelector('small').textContent = record ? t('paint')+' · '+formatTime(record.seconds)+' · '+t('hint')+' '+record.hints : `${p.size} × ${p.size}`;
      node.setAttribute('aria-label', `${t('pageLabel', { n: i + 1 })} · ${t(record ? p.name : 'pageEmpty')}`);
      node.addEventListener('click', () => { $('album-dialog').close(); if(record)studio.start(p);else loadPuzzle(i); }); host.append(node);
    });
  }
  const studio=Studio.create({$,t,saved,save:persist,open:openDialog,play:loadPuzzle,redraw:renderText});
  $('paint-result').onclick=()=>studio.start(puzzle.draft?null:puzzle,puzzle.size);
  $('pause').onclick=()=>openDialog('pause-dialog');
  function renderDays(){
    const host=$('days');
    host.replaceChildren();
    const day=today();
    const days=new Set(Array.from({length:7},(_,i)=>day-i));
    for(const p of select.values())if(dated(p))days.add(p.day);
    for(const d of [...days].sort((a,b)=>b-a)){
      const p=P.daily(d),record=saved.album[p.id],started=saved.pages[p.id]?.board.some(Boolean);
      const b=document.createElement('button');
      b.className='day';
      b.innerHTML='<span>'+dateLabel(p)+'</span><strong></strong><span></span>';
      b.children[1].textContent=d===day?t('daily'):t('rosette');
      b.lastElementChild.textContent=record?'✓ '+t('paint'):started?t('pageProgress'):'→';
      b.onclick=()=>{ $('daily-dialog').close(); if(record)studio.start(p);else loadPuzzle(p); };
      host.append(b);
    }
  }
  $('daily').onclick=()=>{renderDays();openDialog('daily-dialog');};
  const showAlbum = () => { renderAlbum(); openDialog('album-dialog'); };
  $('album').addEventListener('click', showAlbum); $('collection-note').addEventListener('click', showAlbum); $('result-album').addEventListener('click', showAlbum);
  $('levels').addEventListener('click', () => { renderPages(); openDialog('pages-dialog'); });
  $('help').addEventListener('click', () => openDialog('help-dialog'));
  $('restart').addEventListener('click', () => openDialog('restart-dialog'));
  $('confirm-restart').addEventListener('click', () => {
    $('restart-dialog').close(); delete saved.pages[puzzle.id]; loadPuzzle(puzzle);
  });
  $('next-page').addEventListener('click', () => {
    const next = nextUnfinished(); $('result-dialog').close();
    if (next < 0) showAlbum(); else loadPuzzle(next);
  });
  function tick() {
    const now = performance.now(), delta = now - lastTick; lastTick = now;
    if (window.BooplandLoader || !page || finished || document.hidden || !document.hasFocus() || dialogs.some(d => d.open) || delta > 2000) return;
    activeMs += delta;
    if (activeMs >= 1000) {
      page.seconds = Math.min(360000, page.seconds + Math.floor(activeMs / 1000)); activeMs %= 1000;
      $('time').textContent = formatTime(page.seconds);
      if (page.seconds % 5 === 0 && !stroke) persist(true);
    }
  }
  setInterval(tick, 500);
  document.addEventListener('visibilitychange', () => { finishStroke(); lastTick = performance.now(); persist(true); });
  window.addEventListener('blur', () => { finishStroke(); lastTick = performance.now(); persist(true); });
  window.addEventListener('focus', () => { lastTick = performance.now(); });
  window.addEventListener('pagehide', () => { finishStroke(); persist(true); });
  window.BooplandDay?.onChange(()=>{
    $('daily').classList.toggle('done',!!saved.album['day-'+today()]);
    if(!$('daily-dialog').open)return;
    const choices=()=>document.querySelectorAll('#daily-dialog .day');
    const focus=[...choices()].indexOf(document.activeElement);
    renderDays();
    if(focus>=0)choices()[focus]?.focus();
  });
  window.addEventListener('boopland:languagechange', () => {
    renderText();
    if($('help-dialog').open)renderSaveRule();
    if($('logic-dialog').open)explain();
    if($('daily-dialog').open)renderDays();
    if($('art-dialog').open)studio.refresh();
    if ($('pages-dialog').open) renderPages(); if ($('album-dialog').open) renderAlbum(); if ($('result-dialog').open) fillResult();
    resizeBoard();
  });
  new ResizeObserver(()=>{if(stroke)finishStroke(null,true);resizeBoard();}).observe($('board-space'));
  loadPuzzle(window.BooplandFeed?.pick(P.length) ?? select.get(saved.current));
})();
