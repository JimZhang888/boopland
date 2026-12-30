(function () {
  'use strict';
  const E = window.TentCampEngine, levels = window.TentCampLevels, I = window.BooplandI18n;
  if(!E || !levels || !window.TentCampBank || !I || !window.TentCampMessages)return; // A failed script is handled by the shared loader.
  const $ = id => document.getElementById(id), t = (key, values) => key === 'saved' && window.BooplandFeed ? window.BooplandFeed.saveNote : I.t('camp.' + key, values);
  if (!window.BooplandBook || !window.BooplandProgress) return;
  const saves = window.BooplandBook({
    pages: ['sessions'],
    merge(next,other) {
      if(next.current?.startsWith('day-') && other.current===E.daily(window.TentCampBank,new Date()).id)next.current=other.current;
    },
    records: {
      completed(a, b) {
        if (!b || ![b.hints, b.moves, b.elapsed].every(n => Number.isInteger(n) && n >= 0)) return a;
        return !a || b.hints < a.hints || b.hints === a.hints && b.moves < a.moves ? b : a;
      }
    }
  });
  const SAVE_KEY = 'boopland-tent-camp-v1';
  let storageWorks = true, rawSave = null;
  try { rawSave = saves.getItem(SAVE_KEY); } catch { storageWorks = false; }
  let today = E.daily(window.TentCampBank,new Date());
  let campaign = E.restoreCampaign([...levels,today], rawSave);
  let lastLevel=0;
  try {
    const old=JSON.parse(rawSave);
    lastLevel=Math.max(0,levels.findIndex(p=>p.id===old?.lastLevel));
    if (typeof old?.current==='string' && old.current.startsWith('day-') && old.current!==today.id) campaign.current=levels[lastLevel].id;
  } catch { /* Invalid JSON is already handled by restoreCampaign. */ }
  if (window.BooplandFeed) campaign.current = levels[window.BooplandFeed.pick(levels.length)].id;
  let levelIndex = levels.findIndex(p => p.id === campaign.current);
  let puzzle = levels[levelIndex] || today, state = campaign.sessions[puzzle.id] || E.createState(puzzle);
  let mode = E.TENT, focused = 0, hinted = -1, messageKey = state.moves ? 'resumed' : 'start', messageValues = {}, messageTone = '', dialogKind = '', builtId = '';
  const dialog = $('notebook-dialog'), board = $('board');
  let returnFocus = null, selection = null, clue = null, variant = 0, film = null, playback = 0;
  const completedCount=()=>levels.filter(p=>campaign.completed[p.id]).length;
  const last=()=>levelIndex===levels.length-1;
  const nextLabel=()=>levelIndex<0?'resume':last()?'levels':'next';
  const advance=()=>last()?openDialog('levels'):changeLevel(levelIndex<0?lastLevel:levelIndex+1);
  function resetStudy(){ selection=null; clue=null; hinted=-1; variant=0; }
  function displayCells(){return film?Array.from(film.frames[film.at].slice(1),Number):state.cells;}
  function reason(index) {
    const {blocked,options}=E.inspect(puzzle,state.cells);
    if (blocked[index]) return blocked[index]==='grass'?'excluded':blocked[index];
    if (selection?.tree!==undefined&&!options[selection.tree].includes(index))return 'matching';
    return state.cells[index]===E.TENT?'cellTent':'possible';
  }
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 48 48"><use href="#icon-' + name + '"/></svg>';
  function setMessage(key, values = {}, tone = '') { messageKey = key; messageValues = values; messageTone = tone; renderMessage(); }
  function renderMessage() { $('message').textContent = t(messageKey, {...messageValues,item:t(clue?.value===E.GRASS?'grass':'tent')}); $('message').className = 'message' + (messageTone ? ' ' + messageTone : ''); }
  function formatTime(seconds) { return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0'); }
  function persist() {
    campaign = E.record(puzzle, campaign, state);
    if(levelIndex>=0)lastLevel=levelIndex;
    campaign.lastLevel=levels[lastLevel].id;
    try { saves.setItem(SAVE_KEY, JSON.stringify(campaign)); storageWorks = true; } catch { storageWorks = false; }
    $('save-note').textContent = t(storageWorks ? 'saved' : 'memory');
  }
  function fitBoard() {
    const area = $('board-space'), bounds = area.getBoundingClientRect();
    const edge = Math.max(140, Math.floor(Math.min(bounds.width - 10, bounds.height - 10, 690)));
    $('board-wrap').style.setProperty('--edge', edge + 'px');
  }
  function buildBoard() {
    builtId = puzzle.id;
    board.replaceChildren(); $('row-quotas').replaceChildren(); $('column-quotas').replaceChildren();
    $('board-wrap').style.setProperty('--n', puzzle.size);
    board.setAttribute('aria-rowcount', puzzle.size); board.setAttribute('aria-colcount', puzzle.size);
    const treeSet = new Set(puzzle.trees);
    focused = Array.from({ length: puzzle.size ** 2 }, (_, i) => i).find(i => !treeSet.has(i));
    for (let r = 0; r < puzzle.size; r++) {
      const line = document.createElement('div'); line.className = 'cell-row'; line.setAttribute('role', 'row');
      for (let c = 0; c < puzzle.size; c++) {
        const index = r * puzzle.size + c, cell = document.createElement('button');
        cell.type = 'button'; cell.className = 'cell'; cell.dataset.index = index;
        cell.setAttribute('role', 'gridcell'); cell.setAttribute('aria-rowindex', r + 1); cell.setAttribute('aria-colindex', c + 1);
        cell.tabIndex = index === focused ? 0 : -1;
        if (c === puzzle.size - 1) cell.classList.add('last-col');
        if (r === puzzle.size - 1) cell.classList.add('last-row');
        line.appendChild(cell);
      }
      board.appendChild(line);
      const rowQuota = document.createElement('button'); rowQuota.onclick=()=>studyLine('rows',r); rowQuota.className = 'quota'; $('row-quotas').appendChild(rowQuota);
      const colQuota = document.createElement('button'); colQuota.onclick=()=>studyLine('cols',r); colQuota.className = 'quota'; $('column-quotas').appendChild(colQuota);
    }
    $('pair-links').setAttribute('viewBox', '0 0 ' + puzzle.size + ' ' + puzzle.size);
    fitBoard();
  }
  function renderQuotas(container, values, targets, key) {
    Array.from(container.children).forEach((node, i) => {
      const exact = values[i] === targets[i], over = values[i] > targets[i];
      node.className = 'quota' + (exact ? ' exact' : over ? ' over' : '');
      node.disabled=state.won||!!film;
      node.classList.toggle('examined',selection?.line?.axis===(key==='rowQuota'?'rows':'cols')&&selection.line.k===i);
      node.innerHTML = '<span>' + values[i] + '<small>/' + targets[i] + '</small></span><span class="quota-mark" aria-hidden="true">' + (exact ? '✓' : over ? '!' : '') + '</span>';
      node.setAttribute('aria-label', t(key, { n: i + 1, have: values[i], need: targets[i] }));
    });
  }
  function link(pair) {
    const n=puzzle.size,x=pair.tree%n+.5,y=Math.floor(pair.tree/n)+.5;
    const dx=pair.tent%n+.5-x,dy=Math.floor(pair.tent/n)+.5-y;
    const point=k=>(x+dx*k)+' '+(y+dy*k);
    return '<path class="'+(pair.loose?'loose':'fixed')+'" d="M'+point(.28)+'Q'+(x+dx*.5+dy*.05)+' '+(y+dy*.5-dx*.05)+' '+point(.72)+'"/>';
  }
  function render() {
    if (builtId !== puzzle.id) buildBoard();
    const cells=displayCells(), result=E.evaluate(puzzle,cells), info=E.inspect(puzzle,cells,result);
    const bad = new Set(result.errors.flatMap(e => e.cells));
    const region=selection?.region || clue?.region || [];
    const earlier=film?.frames[film.at-1];
    board.querySelectorAll('.cell').forEach(cell => {
      const i = Number(cell.dataset.index), tree = puzzle.trees.includes(i);
      const name = tree ? 'tree' : cells[i]===E.TENT?'tent':cells[i]===E.GRASS?'grass':'empty';
      if (cell.dataset.state !== name) { cell.innerHTML = name==='empty'?'':icon(name); cell.dataset.state=name; }
      const surveyed=selection&&!tree&&region.includes(i);
      const viable=surveyed && (selection.line?!info.blocked[i]:info.options[selection.tree].includes(i));
      const candidate=clue?.stage===2&&region.includes(i)&&!tree&&!cells[i]&&
        (clue.line?.candidates.includes(i)||info.options[clue.tree]?.includes(i));
      cell.classList.toggle('conflict',bad.has(i));
      cell.classList.toggle('hinted',i===hinted||!!earlier&&Number(earlier[i+1])!==cells[i]);
      cell.classList.toggle('studying',region.includes(i));
      cell.classList.toggle('option',!!viable||!!candidate);
      cell.classList.toggle('excluded',!!surveyed&&!viable);
      cell.setAttribute('aria-label', t('cellLabel', { r: Math.floor(i / puzzle.size) + 1, c: i % puzzle.size + 1, state: t(tree ? 'tree' : name === 'tent' ? 'cellTent' : name === 'grass' ? 'cellGrass' : 'empty'), error: bad.has(i) ? t('cellError') : '' })+(surveyed?' · '+t(reason(i)):''));
      cell.setAttribute('aria-readonly', String(tree || state.won || !!film));
    });
    renderQuotas($('row-quotas'),result.rows,puzzle.rows,'rowQuota');
    renderQuotas($('column-quotas'),result.cols,puzzle.cols,'colQuota');
    const pairs=result.complete?E.pairings(puzzle,cells):[];
    const links=result.errors.length?[]:pairs[variant%pairs.length]||info.edges;
    $('pair-links').innerHTML=links.map(link).join('');
    $('proof-button').hidden=!(clue?.proof&&clue.stage===2);
    $('pair-button').hidden=pairs.length<2||!!film;
    $('pair-button').textContent=t('switchPair',{n:variant+1,k:pairs.length});
    $('chapter-name').textContent = levelIndex<0?t('daily'):t('chapter' + puzzle.chapter);
    $('level-number').textContent = levelIndex<0?puzzle.id.slice(4):t('level',{n:levelIndex+1});
    $('daily-button').textContent=t(levelIndex<0?'resume':'daily')+(levelIndex>=0&&campaign.completed[today.id]&&today.id===E.daily(window.TentCampBank,new Date()).id?' ✓':'');
    const completed=completedCount();
    $('progress-text').textContent = t('progress', { n: completed }); $('footer-progress').textContent = t('progress', { n: completed });
    $('progress-fill').style.width = (completed / levels.length * 100) + '%';
    $('size-label').textContent = puzzle.size + ' × ' + puzzle.size;
    $('time').textContent = formatTime(state.elapsed); $('moves').textContent = state.moves; $('hints').textContent = state.hints;
    $('undo-button').disabled = !state.history.length;
    $('hint-button').hidden = state.won; $('check-button').hidden = state.won;
    $('hint-label').textContent=t(!clue?'hint':clue.stage===1?'why':'apply');
    $('hint-button').classList.toggle('primary',!!clue);
    $('next-button').hidden = !state.won; $('next-button').textContent=t(nextLabel());
    document.querySelectorAll('[data-mode]').forEach(button => {
      const selected=Number(button.dataset.mode)===mode;
      button.classList.toggle('selected', selected); button.setAttribute('aria-pressed', selected);
      button.disabled=state.won||!!film;
    });
    $('film').hidden=!film;
    document.querySelector('.actions').hidden=!!film;
    $('review-button').textContent=t(film?'close':'review');
    $('review-button').disabled=E.trail(state).length<=1;
    $('review-button').classList.toggle('primary',!!film);
    if(film)renderFrame(cells);
    $('save-note').textContent=t(storageWorks?'saved':'memory');
    document.body.classList.toggle('offline',!storageWorks);
    renderMessage(); requestAnimationFrame(fitBoard);
  }
  function afterChange(next, detail) {
    if (next === state) return;
    const wasWon=state.won;
    resetStudy(); state=next; persist();
    const result=E.evaluate(puzzle,state.cells);
    if(state.won) victoryNote();
    else if(result.errors.length) explainError(result.errors[0]);
    else if(detail) {
      hinted=detail.index??-1;
      setMessage(detail.key,detail.values,detail.tone||'');
    } else setMessage(E.inspect(puzzle,state.cells,result).ambiguous?'loose':'working');
    render();
    if(!wasWon&&state.won)openDialog('win');
  }
  function victoryNote(){
    const n=E.pairings(puzzle,state.cells).length;
    setMessage(n>1?'many':'unique',{n},'success');
  }
  function explainError(error){
    setMessage(error.code,{n:error.line+1},'error');
  }
  function draw(index, chosenMode=mode, direct=false) {
    if(film||state.won)return;
    if(puzzle.trees.includes(index)){
      const dismiss=selection?.tree===index;
      resetStudy();
      if(dismiss)setMessage('working');
      else {
        selection={tree:index,region:[index,...E.neighbors(index,puzzle.size)]};
        const n=E.inspect(puzzle,state.cells).options[index].length;
        setMessage(n?'treeOptions':'stuck',{n},n?'':'error');
      }
      render();return;
    }
    if(!direct&&selection?.region.includes(index)&&hinted!==index){
      hinted=index;
      const key=reason(index);
      setMessage(key,{},['possible','cellTent'].includes(key)?'success':'error');
      render();return;
    }
    const value=state.cells[index]===chosenMode?E.EMPTY:chosenMode;
    const next=E.mark(puzzle,state,index,value);
    if(next===state){resetStudy();setMessage('working');render();}
    else afterChange(next);
  }
  function studyLine(axis,k){
    if(film||state.won)return;
    const same=selection?.line?.axis===axis&&selection.line.k===k;
    resetStudy();
    const line=E.inspect(puzzle,state.cells).lines[k+(axis==='cols'?puzzle.size:0)];
    if(same) {
      const next=line.need===0?E.meadow(puzzle,state,line.indices):state;
      if(next!==state){afterChange(next);return;}
      setMessage('working');
    } else {
      selection={line,region:line.indices};
      if(line.need<0)explainError({code:axis==='cols'?'colOver':'rowOver',line:k});
      else if(!line.need)setMessage('full');
      else if(!E.lineFit(line).count)setMessage('stuck',{},'error');
      else setMessage('strip',{n:line.need,k:line.candidates.length});
    }
    render();
  }
  function selectMode(value) {
    if(film||state.won)return;
    if(selection||clue)setMessage('working');
    resetStudy();mode=value;render();
  }
  function focusCell(index) {
    focused = Math.max(0, Math.min(state.cells.length - 1, index));
    board.querySelectorAll('.cell').forEach(c => { c.tabIndex = Number(c.dataset.index) === focused ? 0 : -1; });
    board.querySelector('[data-index="' + focused + '"]').focus({ preventScroll: true });
  }
  function changeLevel(index) {
    finishBrush();
    endReview();
    persist();
    levelIndex=Math.max(-1,Math.min(levels.length-1,index));
    if(levelIndex<0){
      const fresh=E.daily(window.TentCampBank,new Date());
      if(fresh.id!==today.id){
        delete campaign.sessions[today.id];delete campaign.completed[today.id];
        today=fresh;
      }
    }
    const next=levels[levelIndex]||today;
    if(storageWorks && next.id!==puzzle.id){
      try {
        const other=E.restoreCampaign([next],saves.getItem(SAVE_KEY));
        if(other.sessions[next.id])campaign.sessions[next.id]=other.sessions[next.id];
        if(other.completed[next.id])campaign.completed[next.id]=other.completed[next.id];
      } catch { /* The local campsite remains playable. */ }
    }
    resetClock();puzzle=next;
    state=campaign.sessions[puzzle.id]||E.createState(puzzle);
    resetStudy();mode=E.TENT;
    if(state.won)victoryNote();
    else setMessage(state.moves?'resumed':'start');
    persist(); if(dialog.open)closeDialog();render();
  }
  function restartLevel() {resetClock();state=E.createState(puzzle);resetStudy();mode=E.TENT;persist();setMessage('restarted');closeDialog();render();}
  function undoMove(){if(!film)afterChange(E.undo(puzzle,state),{key:'undone'});}
  function useHint(){
    if(state.won||film)return;
    if(!clue){
      resetStudy();clue=E.advice(puzzle,state);
      if(!clue)return;
      clue.stage=1;
      state={...state,hints:state.hints+1};persist();
      setMessage(clue.reason==='repair'?'lookRepair':'look');
    }else if(clue.stage===1){
      clue.stage=2;hinted=clue.index;
      setMessage(clue.reason,{n:clue.line?.need});
    }else{
      const {index,value,reason}=clue;
      const next=E.mark(puzzle,state,index,value);
      afterChange(next,{index,key:reason==='repair'?'hintRepair':'hintTent',values:{r:Math.floor(index/puzzle.size)+1,c:index%puzzle.size+1}});
      return;
    }
    render();
  }
  function check(){
    resetStudy();
    const result=E.evaluate(puzzle,state.cells);
    if(result.errors.length)explainError(result.errors[0]);
    else if(!E.solve(puzzle,{cells:state.cells,limit:1}).solutions.length){
      const info=E.inspect(puzzle,state.cells);
      const tree=puzzle.trees.find(i=>!info.options[i].length);
      const line=info.lines.find(l=>!E.lineFit(l).count);
      if(tree!==undefined) selection={tree,region:[tree,...E.neighbors(tree,puzzle.size)]};
      else if(line)selection={line,region:line.indices};
      setMessage('noPath',{},'error');
    }else setMessage('checked',{},'success');
    render();
  }
  function stopPlayback(){clearInterval(playback);playback=0;}
  function endReview(){stopPlayback();film=null;}
  function review(){
    resetStudy();
    if(film){
      endReview();
      if(state.won)victoryNote();else setMessage('resumed');
    }else film={at:0,frames:E.trail(state)};
    render();
  }
  function seek(step){
    if(!film)return;
    film.at=Math.min(film.frames.length-1,Math.max(0,step));
    if(film.at===film.frames.length-1)stopPlayback();
    render();
  }
  function renderFrame(cells){
    const {at,frames}=film;
    $('frame-number').textContent=at+' / '+(frames.length-1);
    $('seek').max=frames.length-1;$('seek').value=at;
    $('play').textContent=t(playback?'pause':'play');
    $('prev').disabled=!at;$('forward').disabled=at===frames.length-1;
    $('restore').disabled=cells.every((v,i)=>state.cells[i]===v);
    const change=cells.findIndex((v,i)=>v!==Number(frames[at-1]?.[i+1]));
    const label=({u:'undo',g:'grass',h:'hint',r:'restore'})[frames[at][0]]||['erase','tent','grass'][cells[change]]||'review';
    setMessage(at?label:'review');
  }
  $('seek').oninput=e=>{stopPlayback();seek(Number(e.target.value));};
  $('prev').onclick=()=>{stopPlayback();seek(film.at-1);};
  $('forward').onclick=()=>{stopPlayback();seek(film.at+1);};
  $('play').onclick=()=>{
    if(playback)stopPlayback();
    else {
      if(film.at===film.frames.length-1)film.at=0;
      playback=setInterval(()=>{if(!document.hidden&&!dialog.open)seek(film.at+1);},680);
    }
    render();
  };
  $('restore').onclick=()=>{
    const next=E.revisit(puzzle,state,film.frames[film.at]);
    endReview();afterChange(next,{key:'resumed'});
  };
  function addText(parent, tag, key, className) { const node = document.createElement(tag); node.textContent = t(key); if (className) node.className = className; parent.appendChild(node); return node; }
  function addButton(parent, key, action, primary = false) { const button = document.createElement('button'); button.type = 'button'; button.textContent = t(key); if (primary) button.className = 'primary'; button.addEventListener('click', action); parent.appendChild(button); return button; }
  function renderDialog() {
    const content = $('dialog-content'); content.replaceChildren();
    const actions = () => { const div = document.createElement('div'); div.className = 'dialog-actions'; content.appendChild(div); return div; };
    if(dialogKind==='proof'){
      $('dialog-title').textContent=t('proof');
      const {proof,index}=clue;
      const coord=i=>'('+[Math.floor(i/puzzle.size)+1,i%puzzle.size+1].join(', ')+')';
      const describe=step=>{
        if(!step.line)return t('tree')+' '+coord(step.tree);
        const {axis,k,need}=step.line;
        return t(axis==='rows'?'rowQuota':'colQuota',{n:k+1,have:puzzle[axis][k]-need,need:puzzle[axis][k]});
      };
      const title=addText(content,'p','proof');
      title.textContent=t('assume',{pos:coord(index)});
      const ol=document.createElement('ol');content.appendChild(ol);
      for(const step of proof.steps){
        const li=document.createElement('li');
        const heading=document.createElement('b');
        heading.textContent=describe(step)+' → '+t('tent')+' '+coord(step.index);
        li.append(heading);
        const why=addText(li,'div','single','fine');
        if(step.line)why.textContent=t(step.line.need===step.line.candidates.length?'fit':'space',{n:step.line.need});
        why.textContent=why.textContent.replace(/^②\s*/,'');
        ol.appendChild(li);
      }
      const end=addText(content,'p','stuck','contradiction');
      end.textContent=describe(proof)+' × '+t('stuck');
      const conclusion=addText(content,'p','tent');
      conclusion.textContent='✓ '+t('tent')+' '+coord(index);
      addButton(actions(),'stay',closeDialog,true);
    }else if(dialogKind==='pause'){
      $('dialog-title').textContent=t('pause');
      const art=document.createElement('div');art.className='win-art';art.innerHTML=icon('guide')+icon('tent');content.append(art);
      addText(content,'p','pauseNote');
      addText(content,'p',storageWorks?'saved':'memory','fine');
      addButton(actions(),'cancel',closeDialog,true);
    }else if (dialogKind === 'rules' || dialogKind === 'welcome') {
      $('dialog-title').textContent = t(dialogKind === 'welcome' ? 'title' : 'rulesTitle');
      if (dialogKind === 'welcome') { const art = document.createElement('div'); art.className = 'welcome-art'; art.innerHTML = icon('guide') + icon('tree') + '<i></i>' + icon('tent'); content.appendChild(art); addText(content, 'p', 'welcomeText'); }
      const ol = document.createElement('ol'); content.appendChild(ol); ['rule1', 'rule2', 'rule3', 'rule4'].forEach(k => addText(ol, 'li', k));
      addText(content,'p','pitch');
      if(dialogKind==='rules'){
        addText(content,'p','guide'); addText(content,'p','brush');addText(content, 'p', 'controls'); addText(content, 'p', 'keys', 'fine'); addText(content, 'p', 'hintHelp', 'fine'); addText(content, 'p', 'pauseNote', 'fine');
      }
      addButton(actions(), dialogKind === 'welcome' ? 'begin' : 'close', closeDialog, true);
    } else if (dialogKind === 'levels') {
      $('dialog-title').textContent = t('pickerTitle'); addText(content, 'p', 'pickerText', 'fine');
      for (let chapter = 0; chapter < levels.length / 6; chapter++) {
        const group = document.createElement('section'); group.className = 'level-group'; content.appendChild(group); addText(group, 'h3', 'chapter' + chapter);
        const grid = document.createElement('div'); grid.className = 'level-grid'; group.appendChild(grid);
        levels.forEach((p, i) => { if (p.chapter !== chapter) return;
          const done = !!campaign.completed[p.id], active = !!campaign.sessions[p.id]?.moves;
          const button = document.createElement('button'); button.className = 'level-choice' + (done ? ' done' : active ? ' active' : '') + (i === levelIndex ? ' current' : '');
          button.dataset.level = i; button.textContent = String(i + 1).padStart(2, '0');
          button.setAttribute('aria-label', t('levelLabel', { n: i + 1, size: p.size, status: t(done ? 'doneStatus' : active ? 'activeStatus' : 'newStatus') }));
          if (i === levelIndex) button.setAttribute('aria-current', 'true');
          if (done) { const mark = document.createElement('small'); mark.textContent = campaign.completed[p.id].hints?'✓':'☆'; mark.setAttribute('aria-hidden', 'true'); button.appendChild(mark); }
          button.addEventListener('click', () => changeLevel(i)); grid.appendChild(button);
        });
      }
    } else if (dialogKind === 'restart') {
      $('dialog-title').textContent = t('resetTitle'); addText(content, 'p', 'resetText'); const buttons = actions(); addButton(buttons, 'cancel', closeDialog); addButton(buttons, 'resetYes', restartLevel, true);
    } else if (dialogKind === 'win') {
      const allDone = levelIndex>=0 && completedCount()===levels.length;
      $('dialog-title').textContent = t(allDone ? 'allTitle' : 'winTitle');
      const art = document.createElement('div'); art.className = 'win-art'; art.innerHTML = icon('tree') + '<i></i>' + icon('tent') + icon('guide'); content.appendChild(art);
      addText(content, 'p', allDone ? 'allText' : 'winText');
      const count=E.pairings(puzzle,state.cells).length;
      const detail=document.createElement('p');detail.className='fine';detail.textContent=t(count>1?'many':'unique',{n:count});content.append(detail);
      const summary = document.createElement('div'); summary.className = 'win-summary';
      for (const [label, value] of [['time', formatTime(state.elapsed)], ['moves', state.moves], ['hints', state.hints]]) { const item = document.createElement('span'); item.textContent = t(label) + ' · ' + value; summary.appendChild(item); }
      content.appendChild(summary); const buttons = actions(); addButton(buttons, 'stay', closeDialog); addButton(buttons,nextLabel(),advance,true);
    }
    // Instructions can scroll without moving the begin/cancel/next actions.
    const scroll = document.createElement('div'); scroll.className = 'dialog-scroll';
    for (const node of [...content.children]) if (!node.classList.contains('dialog-actions')) scroll.appendChild(node);
    content.prepend(scroll);
  }
  function openDialog(kind) {
    finishBrush();
    if(film){stopPlayback();render();}
    if (!dialog.open) returnFocus = document.activeElement;
    dialogKind = kind; renderDialog();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0; $('dialog-close').focus({ preventScroll: true });
  }
  function closeDialog() { dialog.close(); dialogKind = ''; if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true }); requestAnimationFrame(fitBoard); }
  // Preview a grass stroke. One release commits the whole stroke, cancel commits nothing.
  let brush=null, consumeClick=false;
  board.addEventListener('touchmove',e=>{if(brush&&e.cancelable)e.preventDefault();},{passive:false});
  board.addEventListener('pointerdown',e=>{
    consumeClick=false;
    const cell=e.target.closest('.cell');
    if(cell && e.isPrimary && !e.button && mode===E.TENT && !state.won && !film) {
      const tree=Number(cell.dataset.index);
      if(puzzle.trees.includes(tree)){
        brush={id:e.pointerId,tree,cell,options:E.inspect(puzzle,state.cells).options[tree]};
        cell.setPointerCapture(e.pointerId);
        return;
      }
    }
    if(!cell||!e.isPrimary||e.button!==0||mode!==E.GRASS||state.won||film||selection||clue)return;
    const i=Number(cell.dataset.index);
    if(state.cells[i]||puzzle.trees.includes(i))return;
    brush={id:e.pointerId,indices:new Set([i]),cell,last:i};
    cell.setPointerCapture(e.pointerId);
  });
  board.addEventListener('pointermove',e=>{
    if(brush?.id!==e.pointerId)return;
    const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell');
    if(brush.tree!==undefined){
      const i=Number(cell?.dataset.index);
      board.querySelectorAll('.ink,.pitch').forEach(c=>c.classList.remove('ink','pitch'));
      if(brush.options.includes(i) && !state.cells[i]){
        cell.classList.add('pitch');
        board.querySelectorAll('[data-state="empty"]').forEach(c=>{
          if(E.touching(i,Number(c.dataset.index),puzzle.size))c.classList.add('ink');
        });
      }
      return;
    }
    if(!cell)return;
    const i=Number(cell.dataset.index);
    if(!state.cells[i]&&!puzzle.trees.includes(i)){
      const a=brush.last,n=puzzle.size;
      const step=(Math.floor(a/n)===Math.floor(i/n)?1:a%n===i%n?n:0)*Math.sign(i-a);
      if(step)for(let j=a+step;j!==i;j+=step){
        if(!state.cells[j]&&!puzzle.trees.includes(j)){
          brush.indices.add(j);board.querySelector('[data-index="'+j+'"]').classList.add('ink');
        }
      }
      brush.indices.add(i);brush.last=i;
      if(brush.indices.size>1){cell.classList.add('ink');brush.cell.classList.add('ink');}
    }
  });
  function finishBrush(e){
    if(!brush||e&&brush.id!==e.pointerId)return;
    if(brush.tree!==undefined){
      const tree=brush.tree;
      brush=null;
      board.querySelectorAll('.ink,.pitch').forEach(c=>c.classList.remove('ink','pitch'));
      if(e?.type==='pointerup'){
        const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell');
        const i=Number(cell?.dataset.index);
        if(i!==tree){
          consumeClick=true;
          if(mode===E.TENT && !state.won && !film && !dialog.open)
            afterChange(E.pitch(puzzle,state,tree,i));
        }
      }
      return;
    }
    const indices=[...brush.indices];brush=null;
    board.querySelectorAll('.ink').forEach(c=>c.classList.remove('ink'));
    if(e?.type==='pointerup'&&indices.length>1){
      consumeClick=true;afterChange(E.meadow(puzzle,state,indices));
    }
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(type,finishBrush);
  board.addEventListener('click', event => {
    if(consumeClick&&event.detail){consumeClick=false;return;} const cell = event.target.closest('.cell'); if (cell) { focused = Number(cell.dataset.index); focusCell(focused); draw(focused); } });
  board.addEventListener('contextmenu', event => { const cell = event.target.closest('.cell'); if (cell) { event.preventDefault(); focusCell(Number(cell.dataset.index)); draw(Number(cell.dataset.index), E.GRASS,true); } });
  board.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const delta = { ArrowUp: -puzzle.size, ArrowDown: puzzle.size, ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (delta !== undefined && event.shiftKey && mode===E.TENT && !film && !dialog.open && puzzle.trees.includes(focused)){
      event.preventDefault();
      afterChange(E.pitch(puzzle,state,focused,focused+delta));
      return;
    }
    if (delta !== undefined) { event.preventDefault(); if((event.key==='ArrowLeft'&&focused%puzzle.size===0)||(event.key==='ArrowRight'&&focused%puzzle.size===puzzle.size-1))return;
      if(focused+delta>=0&&focused+delta<state.cells.length)focusCell(focused+delta); }
  });
  document.addEventListener('keydown', event => {
    if (dialog.open || event.altKey || event.metaKey || event.ctrlKey) return;
    const key = event.key.toLowerCase();
    if(key==='escape'&&film){review();return;}
    if(key==='escape'){resetStudy();if(state.won)victoryNote();else setMessage('working');render();return;}
    if(key==='p'){openDialog('pause');return;}
    if (key === 't') selectMode(E.TENT); else if (key === 'g') selectMode(E.GRASS); else if (key === 'x') selectMode(E.EMPTY); else if (key === 'z') { event.preventDefault(); undoMove(); }
  });
  document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => selectMode(Number(button.dataset.mode))));
  $('undo-button').addEventListener('click', undoMove); $('hint-button').addEventListener('click', useHint); $('check-button').addEventListener('click', check);
  $('restart-button').addEventListener('click', () => openDialog('restart')); $('levels-button').addEventListener('click', () => openDialog('levels')); $('rules-button').addEventListener('click', () => openDialog('rules'));
  $('next-button').onclick=advance;
  window.BooplandDay?.onChange(()=>{
    if(levelIndex>=0)$('daily-button').textContent=t('daily');
  });
  $('daily-button').onclick=()=>changeLevel(levelIndex<0?lastLevel:-1);
  $('pause-button').onclick=()=>openDialog('pause');
  $('review-button').onclick=review;
  $('proof-button').onclick=()=>openDialog('proof');
  $('pair-button').onclick=()=>{variant=(variant+1)%E.pairings(puzzle,state.cells).length;render();};
  $('dialog-close').addEventListener('click', closeDialog);
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(); });
  window.addEventListener('resize', fitBoard); if ('ResizeObserver' in window) new ResizeObserver(fitBoard).observe($('board-space'));
  window.addEventListener('boopland:languagechange', () => { render(); if (dialog.open) renderDialog(); });
  window.addEventListener('pagehide', persist); document.addEventListener('visibilitychange', () => { tickClock(); if (document.hidden) {finishBrush();persist();} });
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
    if (!delta || window.BooplandLoader || dialog.open || film || state.won) return;
    carryMs += delta;
    const seconds = Math.floor(carryMs / 1000);
    if (!seconds) return;
    carryMs -= seconds * 1000;
    state = { ...state, elapsed: Math.min(31536000, state.elapsed + seconds) };
    $('time').textContent = formatTime(state.elapsed);
    if (state.elapsed % 5 < seconds) persist();
  }
  document.addEventListener('close', e => {
    if (e.target.tagName === 'DIALOG') clockMark = document.hidden ? null : performance.now();
  }, true);
  setInterval(tickClock, 250);
  if(state.won)victoryNote();
  persist(); render();
  if (!window.BooplandFeed && (!rawSave || !Object.keys(campaign.sessions).some(id => campaign.sessions[id].moves || campaign.completed[id]))) {
    const welcome=()=>{
      if(document.getElementById('boopland-loader')&&!document.getElementById('boopland-loader').inert)return;
      if(!window.BooplandLoader)openDialog('welcome');
      else requestAnimationFrame(welcome);
    };
    // The loader may already own the modal layer while image decoding finishes.
    window.addEventListener('load',()=>{
      if(!window.BooplandLoader)openDialog('welcome');
      else {
        const observer=new MutationObserver(()=>{
          if(window.BooplandLoader)return;
          observer.disconnect();welcome();
        });
        observer.observe(document.head,{childList:true});
      }
    },{once:true});
  }
})();
