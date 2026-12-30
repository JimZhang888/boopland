(() => {
  'use strict';
  const E = window.Futoshiki, puzzles = window.FutoshikiPuzzles, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => key === 'stored' && window.BooplandFeed ? window.BooplandFeed.saveNote : I.t(`futoshiki.${key}`, values);
  const SAVE_KEY = 'boopland-pencil-futoshiki-v1';
  const bank = Object.create(null), cleared = Object.create(null);
  const mistakes = Object.create(null);
  const ordinal = () => { const d=new Date(); return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000; };
  const dates = () => Array.from({length:7},(_,i)=>E.daily(puzzles.dailyDeck,ordinal()-i));
  const dateLabel = day => new Date(day*86400000).toISOString().slice(0,10);
  const log = () => mistakes[p.id] ||= [];
  const total = () => puzzles.filter(q=>cleared[q.id]).length;
  let hintStep, detail=false, reviewAt=0, quiz=0, phase=0;
  if (!window.BooplandBook || !window.BooplandProgress) return;
  const saves = window.BooplandBook({
    pages: ['states', 'mistakes'], groups: [['pencil']],
    records: {
      cleared(a, b) {
        if (!Number.isInteger(b?.hints) || b.hints < 0 || !Number.isFinite(b.elapsedMs) || b.elapsedMs < 0) return a;
        return !a || b.hints < a.hints || b.hints === a.hints && b.elapsedMs < a.elapsedMs ? b : a;
      }
    }
  });
  let storageAvailable = true, saved = null, pencil = false, dialogKind = '', message = { key: 'ready', values: {} };
  try { const raw = saves.getItem(SAVE_KEY); if (raw) saved = JSON.parse(raw); } catch { saved = null; }
  if (saved && saved.version === 1 && saved.states && typeof saved.states === 'object') {
    for (const puzzle of puzzles.concat(dates())) restorePage(puzzle, saved);
    pencil = saved.pencil === true;
  }
  function restorePage(puzzle, saved) {
    const restored = E.restore(puzzle, saved.states[puzzle.id]);
    if (restored) {
      bank[puzzle.id] = restored;
      const entries = saved.mistakes?.[puzzle.id];
      if (Array.isArray(entries)) mistakes[puzzle.id] = entries.slice(-12).flatMap(entry=>{
        if (!entry || !Number.isInteger(entry.index) || puzzle.givens[entry.index] !== 0 ||
            !Number.isInteger(entry.value) || entry.value<1 || entry.value>puzzle.size) return [];
        const frame = E.restore(puzzle,{...restored,history:[],values:entry.values,notes:entry.notes});
        return frame ? [{index:entry.index,value:entry.value,values:frame.values,notes:frame.notes}] : [];
      });
    }
    const mark = saved.cleared?.[puzzle.id];
    if (mark && Number.isInteger(mark.hints) && mark.hints >= 0 && mark.hints <= 1000000 && Number.isFinite(mark.elapsedMs) && mark.elapsedMs >= 0 && mark.elapsedMs <= 31536000000) cleared[puzzle.id] = { hints: mark.hints, elapsedMs: mark.elapsedMs };
  }
  let current = puzzles.findIndex(p => p.id === saved?.current && bank[p.id]);
  if (window.BooplandFeed) current = window.BooplandFeed.pick(puzzles.length);
  let p = puzzles[current] || dates().find(q=>q.id===saved?.current && bank[q.id]) || puzzles[0];
  current=puzzles.indexOf(p);
  let state = bank[p.id] || E.createState(p);
  let selected = state.values.indexOf(0);
  if (selected < 0) selected = 0;
  const resumed = !!bank[p.id];
  if (resumed) message.key = 'resumed';
  let lastTick = performance.now(), sinceSave = 0;

  function save() {
    bank[p.id] = state;
    try {
      saves.setItem(SAVE_KEY, JSON.stringify({ version: 1, current: p.id, states: bank, cleared, pencil, mistakes }));
      storageAvailable = true;
    } catch { storageAvailable = false; }
    refreshStorage();
  }
  function refreshStorage() {
    $('save-status').classList.toggle('blocked',!storageAvailable);
    $('save-status').textContent = t(storageAvailable ? 'stored' : 'sessionOnly');
  }
  const completed = () => E.isComplete(p, state.values);
  function timeText(ms) { const total = Math.floor(ms / 1000); return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`; }
  function updateTimer() { const time = timeText(state.elapsedMs); $('timer').textContent = time; $('timer').setAttribute('aria-label', t('timeLabel', { time })); }
  function tick() {
    const now = performance.now(), delta = Math.max(0, Math.min(1500, now - lastTick));
    lastTick = now;
    if (!document.hidden && !$('modal').open && !completed()) { state = { ...state, elapsedMs: Math.min(31536000000, state.elapsedMs + delta) }; sinceSave += delta; }
    if (sinceSave > 15000) { sinceSave = 0; save(); }
    updateTimer();
  }
  function notify(key, values = {}) { message = { key, values }; }
  function fitBoard() {
    const rect = $('board-zone').getBoundingClientRect();
    const pad = parseFloat(getComputedStyle($('board-zone')).paddingLeft) * 2;
    const size = Math.max(120, Math.floor(Math.min(rect.width - pad, rect.height - pad, 602)));
    const cell = (size - 12) / (p.size + (p.size - 1) * .29);
    $('board-zone').style.setProperty('--board-px', `${size}px`);
    $('board-zone').style.setProperty('--number-px', `${Math.max(16, Math.min(36, cell * .57))}px`);
    $('board-zone').style.setProperty('--note-px', `${Math.max(9, Math.min(14, cell * .25))}px`);
  }
  function buildBoard() {
    const board = $('board'); board.replaceChildren();
    const template = Array.from({ length: p.size * 2 - 1 }, (_, i) => i % 2 ? '.29fr' : '1fr').join(' ');
    board.style.gridTemplateColumns = template; board.style.gridTemplateRows = template;
    for (let row = 0; row < p.size; row++) {
      const wrapper = document.createElement('div'); wrapper.className = 'grid-row'; wrapper.setAttribute('role', 'row'); wrapper.setAttribute('aria-rowindex', row + 1);
      for (let col = 0; col < p.size; col++) {
        const cell = document.createElement('button'), index = row * p.size + col;
        cell.type = 'button'; cell.className = 'cell'; cell.dataset.index = index;
        cell.style.gridRow = row * 2 + 1; cell.style.gridColumn = col * 2 + 1;
        cell.setAttribute('role', 'gridcell'); cell.setAttribute('aria-colindex', col + 1);
        cell.addEventListener('click', () => { select(index); });
        wrapper.append(cell);
      }
      board.append(wrapper);
    }
    for (const edge of p.inequalities) {
      const sign = document.createElement('div'), vertical = edge.b - edge.a === p.size;
      sign.className = `sign${vertical ? ' vertical' : ''}`; sign.setAttribute('aria-hidden', 'true');
      sign.style.gridRow = Math.floor(edge.a / p.size) * 2 + (vertical ? 2 : 1);
      sign.style.gridColumn = edge.a % p.size * 2 + (vertical ? 1 : 2);
      sign.innerHTML = `<svg viewBox="0 0 24 24"><path d="${edge.op === '<' ? 'M18 2 Q12 7 6 12 L18 22' : 'M6 2 Q12 7 18 12 L6 22'}"/></svg>`;
      board.append(sign);
    }
    $('numberpad').replaceChildren(); $('numberpad').style.gridTemplateColumns = `repeat(${p.size},minmax(0,1fr))`;
    for (let value = 1; value <= p.size; value++) {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = value; button.dataset.number = value;
      button.addEventListener('click', () => input(value)); $('numberpad').append(button);
    }
    fitBoard();
  }
  function select(index) {
    selected=index;
    if (p.givens[index]) notify('locked');
    else if (completed()) notify('winStatus');
    else if(E.conflicts(p,state.values).length) notify('checkConflict');
    else notify('fresh',{count:state.values.filter(x=>!x).length});
    render();
  }
  function cellRules(index) {
    return p.inequalities.filter(e => e.a === index || e.b === index).map(e => {
      const other = e.a === index ? e.b : e.a;
      const smaller = e.a === index ? e.op === '<' : e.op === '>';
      return t(smaller ? 'relationLess' : 'relationGreater', { row: Math.floor(other / p.size) + 1, col: other % p.size + 1 });
    }).join('');
  }
  function render() {
    const finished = completed(), bad = new Set(E.conflicts(p, state.values).flatMap(issue => issue.cells));
    $('book-label').textContent = current<0 ? dateLabel(p.day) : t('bookPage',{book:p.book,page:p.page});
    $('choose').setAttribute('aria-label',t('choosePages')+' · '+$('book-label').textContent);
    $('daily').classList.toggle('active',current<0);
    $('fork').disabled=finished;
    $('fork').textContent=state.alternate ? state.alternate.side==='A'?'B ⇄':'A ⇄' : 'A/B';
    $('fork').title=t('fork');
    $('fork').classList.toggle('testing',!!state.alternate);
    $('demo').disabled=finished || !!p.givens[selected] || !!state.values[selected];
    $('friend').dataset.mood=finished?'happy':bad.size?'oops':pencil?'write':'quiet';
    $('review').classList.toggle('attention',['checkDeadend','checkConflict'].includes(message.key));
    $('size-label').textContent = `${p.size} × ${p.size}`;
    $('board').setAttribute('aria-label', t('boardLabel', { size: p.size }));
    $('board').setAttribute('aria-rowcount', p.size); $('board').setAttribute('aria-colcount', p.size);
    for (const cell of $('board').querySelectorAll('.cell')) {
      const i = Number(cell.dataset.index), value = state.values[i], notes = E.numbers(state.notes[i], p.size);
      cell.className = ['cell', p.givens[i] ? 'given' : '', i === selected ? 'selected' : '', bad.has(i) ? 'conflict' : '', finished ? 'complete' : '', i !== selected && !p.givens[i] && (Math.floor(i / p.size) === Math.floor(selected / p.size) || i % p.size === selected % p.size) ? 'peer' : ''].filter(Boolean).join(' ');
      cell.classList.toggle('difference',!!state.alternate &&
        (value!==state.alternate.values[i]||state.notes[i]!==state.alternate.notes[i]));
      cell.tabIndex = i === selected ? 0 : -1;
      cell.setAttribute('aria-selected', String(i === selected)); cell.setAttribute('aria-readonly', String(!!p.givens[i] || finished));
      cell.setAttribute('aria-label', t('cellLabel', { row: Math.floor(i / p.size) + 1, col: i % p.size + 1, value: value || t('empty'), kind: t(p.givens[i] ? 'given' : 'entry'), notes: notes.length ? t('cellNotes', { values: notes.join(', ') }) : '', issue: bad.has(i) ? t('cellConflict') : '', rules: cellRules(i) }));
      cell.replaceChildren();
      if (value) cell.append(document.createTextNode(value));
      else if (notes.length) {
        const mini = document.createElement('span'); mini.className = 'pencil-notes'; mini.setAttribute('aria-hidden', 'true');
        for (let v = 1; v <= 6; v++) { const span = document.createElement('span'); span.textContent = notes.includes(v) ? v : ''; mini.append(span); }
        cell.append(mini);
      }
      if (bad.has(i)) { const mark = document.createElement('span'); mark.className = 'error-mark'; mark.textContent = '!'; mark.setAttribute('aria-hidden', 'true'); cell.append(mark); }
    }
    $('selection').textContent = t('selected', { row: Math.floor(selected / p.size) + 1, col: selected % p.size + 1, mode: t(pencil ? 'noteMode' : 'inkMode') });
    $('notes').setAttribute('aria-pressed', String(pencil));
    $('notes').disabled = finished; $('hint').disabled = finished; $('auto-notes').disabled = finished;
    $('undo').disabled = !state.history.length; $('erase').disabled = finished || !!p.givens[selected] || (!state.values[selected] && !state.notes[selected]);
    for (const b of $('numberpad').children) { b.disabled = finished || !!p.givens[selected]; b.setAttribute('aria-label', t('numberKey', { value: b.dataset.number })); }
    $('stamps').replaceChildren();
    for (const q of puzzles.filter(q => q.book === p.book)) { const dot = document.createElement('span'); dot.className = `stamp${cleared[q.id] ? ' done' : ''}`; $('stamps').append(dot); }
    $('progress').textContent = t('progress', { done: total() });
    $('status').textContent = t(message.key, message.values);
    $('status').classList.toggle('error', ['checkConflict', 'checkDeadend'].includes(message.key));
    refreshStorage();
    updateTimer(); fitBoard();
  }
  function afterChange(next, key = 'ready', values = {}) {
    if (next === state) return;
    tick();
    state = {...next,elapsedMs:state.elapsedMs}; notify(key, values);
    if (key === 'ready' && E.conflicts(p, state.values).length) notify('checkConflict');
    const won = completed();
    if (won) {
      delete state.alternate;
      const best=cleared[p.id];
      if(!best || state.hints<best.hints || state.hints===best.hints && state.elapsedMs<best.elapsedMs)
        cleared[p.id]={hints:state.hints,elapsedMs:state.elapsedMs};
      notify('winStatus');
    }
    save(); render();
    if (won) openDialog('win');
  }
  function input(value) {
    if (completed()) return;
    if (p.givens[selected]) { notify('locked'); render(); return; }
    if (pencil && value && state.values[selected]) { notify('noteFilled'); render(); return; }
    const next=E.enter(p,state,selected,value,pencil && value !== 0);
    if (next!==state && value && !pencil && value!==solution()[selected]) {
      log().push({index:selected,value,values:state.values,notes:state.notes});
      if(log().length>12) log().shift();
    }
    afterChange(next);
    if(next.values[selected] && !pencil) {
      const tile=$('board').querySelector('.selected');
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches) tile.animate([{transform:'scale(.9)'},{transform:'scale(1.04)'},{transform:'none'}],{duration:190});
    }
  }
  const answers=new WeakMap();
  function solution() {
    if(!answers.has(p)) answers.set(p,E.solve(p,p.givens,1)[0]);
    return answers.get(p);
  }
  function useHint() {
    if(completed())return;
    hintStep=E.suggest(p,state,selected);
    selected=hintStep.index; detail=false; render(); openDialog('hint');
  }
  function fillHint() {
    closeDialog();
    const r=E.hint(p,state,selected);
    selected=r.index;
    afterChange(r.state,r.kind==='repair'?'hintRepair':r.kind==='single'?'hintSingle':'hintReveal',
      {row:Math.floor(selected/p.size)+1,col:selected%p.size+1,value:r.value});
  }
  function switchPage(index,daily) {
    tick(); save(); closeDialog(); current=index;
    const target=daily || puzzles[current];
    if (storageAvailable && target.id!==p.id) {
      try {
        const latest=JSON.parse(saves.getItem(SAVE_KEY));
        if (latest?.version===1 && latest.states?.[target.id]) restorePage(target,latest);
      } catch { /* Retain this tab's page if storage was blocked. */ }
    }
    p=target; state=bank[p.id] || E.createState(p);
    selected = state.values.indexOf(0); if (selected < 0) selected = 0;
    notify(completed() ? 'winStatus' : bank[p.id] ? 'resumed' : 'ready');
    buildBoard(); save(); render();
  }
  function closeDialog() { $('modal').close(); dialogKind = ''; lastTick = performance.now(); }
  function action(label, callback, primary = false) {
    const button = document.createElement('button'); button.textContent = t(label); button.className = primary ? 'primary' : ''; button.dataset.action = label; button.addEventListener('click', callback); $('dialog-actions').append(button);
  }
  function paragraph(key, className = '') { const text = document.createElement('p'); text.textContent = t(key); text.className = className; $('dialog-body').append(text); return text; }
  function el(parent,tag,cls,text) {
    const node=document.createElement(tag);
    if (cls) node.className=cls;
    if (text!=null) node.textContent=text;
    parent.append(node);
    return node;
  }
  function control(parent,key,fn,label=t(key)) {
    const btn=el(parent,'button','aux',label);
    btn.dataset.action=key;
    if(['previous','forward'].includes(key))btn.setAttribute('aria-label',t(key));
    btn.onclick=fn;
    return btn;
  }
  function bird(mood) {
    const node=$('bird').content.firstElementChild.cloneNode(true);
    node.dataset.mood=mood;
    return node;
  }
  function ruleArt(body,interactive) {
    const art=el(body,'div','rule-art');
    art.setAttribute('aria-hidden','true');
    art.append(bird(interactive && quiz===2?'happy':'write'));
    const list=interactive ? (quiz===2?[1,2,3,4]:['□','?','□','□']):[1,2,4];
    list.forEach((x,i)=>{
      if(i)el(art,'i','','<');
      el(art,'b',i===1?'gold':'',x);
    });
  }
  const coord = i => String.fromCharCode(65+i%p.size)+(Math.floor(i/p.size)+1);
  function miniature(parent,b,index,focus=[],error=false) {
    const panel=el(parent,'div','mini-board');
    panel.style.setProperty('--n',p.size);
    const pos=(node,i,dx=0,dy=0)=>{
      node.style.gridColumn=1+i%p.size*2+dx;
      node.style.gridRow=1+Math.floor(i/p.size)*2+dy;
    };
    const tracks=Array.from({length:p.size*2-1},(_,i)=>i%2?'.4fr':'1fr').join(' ');
    panel.style.gridTemplateColumns=panel.style.gridTemplateRows=tracks;
    b.forEach((v,i)=>{
      const cell=el(panel,'b',index===i?(error?'wrong':'gold'):focus.includes(i)?'in-line':v?'clue':'',v|| (index===i?'?':''));
      if(i<p.size)cell.dataset.col=coord(i)[0];
      if(i%p.size===0)cell.dataset.row=Math.floor(i/p.size)+1;
      cell.setAttribute('aria-label',coord(i)+' '+(v||t('empty'))); pos(cell,i);
    });
    for(const {a,b,op} of p.inequalities) {
      const vertical=b-a===p.size;
      pos(el(panel,'i',focus.includes(a)&&focus.includes(b)?'hot':'',vertical?(op==='<'?'∧':'∨'):op),a,vertical?0:1,vertical?1:0);
    }
  }
  function trace(parent,x,stage=3) {
    const box=el(parent,'div','trace');
    const steps=[['row',x.row],['column',x.col],['inequality',x.near],['chain',x.left]];
    for(const [i,[key,list]] of steps.entries()){
      if(i>stage)break;
      const row=el(box,'div','elim');
      el(row,'span','',t(key));
      for(const v of x.all)el(row,list.includes(v)?'b':'del','',v);
    }
    if(stage===3 && x.chain.length>1) {
      el(box,'div','formula',x.chain.map(coord).join(' < '));
      if(x.left.length)el(box,'p','',x.min===x.max?t('fixedBound',{value:x.min}):t('range',x));
    }
    if(stage===3 && !x.left.length)el(box,'p','error',t('noneLeft'));
  }
  function showTrial(parent,values,index,value) {
    const trial=E.refute(p,values,index,value);
    if(!trial)return;
    const trail=el(parent,'details','trial');
    el(trail,'summary','',t('tryValue',{cell:coord(index),value}));
    const chain=trial.path.map(([i,x])=>coord(i)+' = '+x);
    el(trail,'p','',chain.join(' → '));
    const text=trial.options.length ? t('exhausted',{cell:coord(trial.index),values:trial.options.join(', ')}) :
      coord(trial.index)+' · '+t('noneLeft');
    el(trail,'p','error',text);
  }
  function startReview() { reviewAt=Math.max(0,log().length-1); openDialog('review'); }
  function panels(body) {
    const title=$('dialog-title');
    title.textContent=t(dialogKind);
    if(dialogKind==='fork'){
      const alt=state.alternate;
      paragraph('forkHelp');
      if (alt) {
        title.textContent+=' · '+alt.side;
        const changed=alt.values.map((v,i)=>v!==state.values[i]||alt.notes[i]!==state.notes[i]?i:-1).filter(i=>i>=0);
        miniature(body,alt.values,-1,changed);
        const list=el(body,'div','only');
        changed.forEach(i=>el(list,'span','',coord(i)+' · '+(alt.values[i]||E.numbers(alt.notes[i],p.size).join('')||'—')));
        action('keepBranch',()=>{closeDialog();afterChange(E.fork(p,state,'keep'));});
        action('swapBranch',()=>{closeDialog();afterChange(E.fork(p,state,'swap'),'forkHelp');},true);
      } else action('fork',()=>{closeDialog();afterChange(E.fork(p,state),'forkHelp');},true);
    }else if(dialogKind==='calendar'){
      const grid=el(body,'div','days');
      for(const [j,q] of dates().entries()) {
        const btn=control(grid,'daily',()=>switchPage(-1,q),'');
        el(btn,'strong','',j?dateLabel(q.day):t('today')+' · '+dateLabel(q.day));
        el(btn,'span','',q.size+'×'+q.size);
        el(btn,'span','',cleared[q.id]?'✓':bank[q.id]?'✎':'');
        if(q.id===p.id)btn.setAttribute('aria-current','date');
      }
      action('choosePages',()=>openDialog('choose'),true);
    }else if(dialogKind==='pause'){
      const rest=el(body,'div','rest'); rest.append(bird('sleep'));
      el(body,'p','win-stats',$('book-label').textContent+' · '+timeText(state.elapsedMs));
      paragraph(storageAvailable?'stored':'sessionOnly');
      action('resume',closeDialog,true);
    }else if(dialogKind==='lesson'){
      ruleArt(body,true);
      paragraph('quiz');
      const keys=el(body,'div','practice');
      for(let v=1;v<=4;v++) {
        const btn=control(keys,'try',()=>{quiz=v;renderDialog();$('dialog-body').querySelector('.picked').focus();},String(v));
        if(quiz===v)btn.classList.add('picked');
      }
      const response=el(body,'p',quiz && quiz!==2?'error':'','');
      response.setAttribute('role','status');
      if(quiz)response.textContent=t(quiz===2?'quizOK':quiz===1?'tooLow':'tooHigh');
      action('start',closeDialog,true);
    }else if(dialogKind==='review'){
      if(!log().length){paragraph('noErrors');action('close',closeDialog);return;}
      const entry=log()[reviewAt], {index,value}=entry;
      const b=entry.values.slice(); b[index]=value;
      const issue=E.conflicts(p,b).find(x=>x.cells.includes(index));
      const nav=el(body,'div','review-nav');
      control(nav,'previous',()=>{reviewAt--;renderDialog();},'‹').disabled=!reviewAt;
      el(nav,'strong','',(reviewAt+1)+' / '+log().length+'   ·   '+coord(index)+' = '+value);
      control(nav,'forward',()=>{reviewAt++;renderDialog();},'›').disabled=reviewAt===log().length-1;
      el(body,'p','error',t(issue?'bad'+issue.type:'deadend'));
      miniature(body,b,index,issue?.cells,true);
      const x=E.explain(p,b,index);
      if(!issue)showTrial(body,b,index,value);
      trace(body,x);
      if(!completed()){
        paragraph('rewindInfo');
        action('rewind',()=>{
          closeDialog(); selected=index;
          const next=E.rewind(p,state,entry);
          if(next===state)select(index);else afterChange(next,'undone');
        },true);
      }else action('stay',closeDialog,true);
    }else if(dialogKind==='demo'){
      const x=E.explain(p,state.values,selected);
      title.textContent+=' · '+coord(selected);
      const focus=phase===0?state.values.map((_,i)=>i).filter(i=>Math.floor(i/p.size)===Math.floor(selected/p.size)):
        phase===1?state.values.map((_,i)=>i).filter(i=>i%p.size===selected%p.size):
        phase===2?p.inequalities.filter(e=>e.a===selected||e.b===selected).flatMap(e=>[e.a,e.b]):x.chain;
      miniature(body,state.values,selected,focus);
      trace(body,x,phase);
      if(phase<3) action('why',()=>{phase++;renderDialog();$('dialog-body').scrollTop=$('dialog-body').scrollHeight;},true);
      else if(x.left.length) action('mark',()=>{
        closeDialog();
        afterChange(E.writeNotes(p,state,selected,x.left));
      },true);
      else action('close',closeDialog);
    }else if(dialogKind==='hint'){
      const x=hintStep;
      title.textContent+=' · '+coord(x.index)+' · '+(detail?'2':'1')+'/3';
      miniature(body,state.values,x.index,x.focus);
      if(!detail) {
        paragraph('focus');
        action('why',()=>{detail=true;renderDialog();$('dialog-body').scrollTop=$('dialog-body').scrollHeight;},true);
      }else{
        if(x.kind==='repair') {
          paragraph(x.cause==='deadend'?x.cause:'bad'+x.cause,'error');
        }else{
          trace(body,x);
          if(x.kind.startsWith('only')){
            const line=el(body,'div','only');
            for(const j of x.focus) {
              const val=state.values[j];
              const choices=val || E.explain(p,state.values,j).left.join('·');
              el(line,'span',j===x.index?'picked':'',coord(j)+' ('+choices+')');
            }
            el(body,'p','',t(x.kind,{value:x.value}));
          }else if(x.kind==='branch'){
            const rejected=x.left.filter(v=>v!==x.value);
            el(body,'p','',t('branch',{values:rejected.join(', ')}));
            for(const value of rejected)showTrial(body,state.values,x.index,value);
          }else paragraph('single');
        }
        el(body,'p','formula',coord(x.index)+' = '+x.value);
        action('applyHint',fillHint,true);
      }
    }
  }

  function renderDialog() {
    $('dialog-body').replaceChildren(); $('dialog-actions').replaceChildren();
    const body=$('dialog-body');
    body.scrollTop=0;
    $('modal').dataset.kind=dialogKind;
    if (['pause','calendar','lesson','hint','review','demo','fork'].includes(dialogKind)) return panels(body);
    if (dialogKind === 'help') {
      $('dialog-title').textContent = t('helpTitle');
      ruleArt(body,false);
      control(body,'lesson',()=>{quiz=0;openDialog('lesson')});
      const list = document.createElement('ol');
      for (const key of ['rule1','rule2','rule3','rule4']) { const item = document.createElement('li'); item.textContent = t(key); list.append(item); }
      $('dialog-body').append(list); paragraph('keyboard'); paragraph('goal'); action('start', closeDialog, true);
    } else if (dialogKind === 'choose') {
      $('dialog-title').textContent = t('chooseTitle'); paragraph('chooseText');
      const books = document.createElement('div'); books.className = 'books';
      for (let book = 1; book <= 12; book++) {
        const section = document.createElement('section'), heading = document.createElement('h3'), grid = document.createElement('div');
        const group = puzzles.filter(q => q.book === book); heading.className = 'book-heading'; heading.textContent = t('bookTitle', { book, done: group.filter(q => cleared[q.id]).length });
        heading.textContent+=' · '+ t(book<5?'classic':book===5?'chain':[6,7,9].includes(book)?'advanced':'expert');
        grid.className = 'page-choices';
        for (const q of group) {
          const index = puzzles.indexOf(q), btn = document.createElement('button'), strong = document.createElement('strong'), small = document.createElement('span');
          btn.className = `page-choice${cleared[q.id] ? ' done' : ''}${index === current ? ' current' : ''}`; btn.dataset.puzzle = q.id;
          btn.setAttribute('aria-label', t('pageChoice', { index: index + 1, size: q.size, status: t(cleared[q.id] ? 'completed' : bank[q.id] ? 'inProgress' : 'untouched') }));
          if (index === current) btn.setAttribute('aria-current', 'page');
          if(bank[q.id] && !cleared[q.id])btn.classList.add('started');
          strong.textContent = `${String(index + 1).padStart(2, '0')}${cleared[q.id] ? ' ✓' : ''}`; small.textContent = `${q.size}×${q.size}`; btn.append(strong, small);
          btn.addEventListener('click', () => switchPage(index)); grid.append(btn);
        }
        section.append(heading, grid); books.append(section);
      }
      $('dialog-body').append(books); action('close', closeDialog);
    } else if (dialogKind === 'restart') {
      $('dialog-title').textContent = t('restartTitle'); paragraph('restartText'); action('cancel', closeDialog);
      action('reset', () => { closeDialog(); state = E.createState(p); selected = state.values.indexOf(0); mistakes[p.id]=[]; pencil = false; notify('ready'); save(); render(); }, true);
    } else if (dialogKind === 'win') {
      const all = current>=0 && total() === puzzles.length, bookDone = current>=0 && puzzles.filter(q => q.book === p.book).every(q => cleared[q.id]);
      $('dialog-title').textContent = t(all ? 'allWinTitle' : bookDone ? 'bookWinTitle' : 'winTitle');
      const art=el(body,'div','win-art');
      art.append(bird('happy')); el(art,'span','seal','✓');
      paragraph(all ? 'allWinText' : bookDone ? 'bookWinText' : 'winText');
      const stats = document.createElement('p'); stats.className = 'win-stats'; stats.textContent = t('winStats', { time: timeText(state.elapsedMs), hints: state.hints }); $('dialog-body').append(stats);
      el(body,'p','win-stats',t('best')+' · '+cleared[p.id].hints+' / '+timeText(cleared[p.id].elapsedMs));
      if(log().length)control(body,'review',startReview);
      action('stay',closeDialog);
      if(current<0){ action('calendar',()=>openDialog('calendar'),true);return; }
      if (all) action('choosePages', () => openDialog('choose'), true);
      else action('next', () => {
        for (let step = 1; step <= puzzles.length; step++) { const i = (current + step) % puzzles.length; if (!cleared[puzzles[i].id]) { switchPage(i); break; } }
      }, true);
    }
  }
  function openDialog(kind) { tick(); dialogKind = kind; renderDialog(); if (!$('modal').open) $('modal').showModal();
    if(kind==='choose')$('dialog-body').querySelector('.current')?.scrollIntoView({block:'nearest'});
    $('dialog-close').focus({preventScroll:true}); }

  // On a dense touch grid let taps in the narrow gutters reach the nearest tile.
  $('board').addEventListener('click',event=>{
    if(event.target!==$('board'))return;
    const first=$('board').querySelector('.cell').getBoundingClientRect();
    if(first.width>=44)return;
    const pitch=($('board').getBoundingClientRect().width-first.width)/(p.size-1);
    const col=Math.round((event.clientX-first.left-first.width/2)/pitch);
    const row=Math.round((event.clientY-first.top-first.height/2)/pitch);
    if(col>=0 && col<p.size && row>=0 && row<p.size)select(row*p.size+col);
  });
  $('friend').append(bird('quiet'));
  $('daily').onclick=()=>openDialog('calendar');
  $('pause').onclick=()=>openDialog('pause');
  $('fork').onclick=()=>openDialog('fork');
  $('review').onclick=startReview;
  $('demo').onclick=()=>{phase=0;openDialog('demo');};
  $('notes').addEventListener('click', () => { pencil = !pencil; save(); render(); });
  $('undo').addEventListener('click', () => afterChange(E.undo(p, state), 'undone'));
  $('hint').addEventListener('click', useHint);
  $('erase').addEventListener('click', () => input(0));
  $('auto-notes').addEventListener('click', () => { const next = E.fillNotes(p, state); if (next === state) { notify('notesAdded'); render(); } else afterChange(next, 'notesAdded'); });
  $('check').addEventListener('click', () => {
    const result = E.check(p, state);
    if (result.status === 'complete') { notify('winStatus'); render(); openDialog('win'); }
    else { notify({ conflict: 'checkConflict', deadend: 'checkDeadend', incomplete: 'checkGood' }[result.status], { count: state.values.filter(v => !v).length }); render(); }
  });
  $('help').addEventListener('click', () => openDialog('help')); $('choose').addEventListener('click', () => openDialog('choose')); $('restart').addEventListener('click', () => openDialog('restart'));
  $('dialog-close').addEventListener('click', closeDialog);
  $('modal').addEventListener('close', () => { if(!$('modal').open) dialogKind = ''; lastTick = performance.now(); });
  document.addEventListener('keydown', event => {
    if ($('modal').open || event.altKey) return;
    const key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && key === 'z' && !event.shiftKey) { event.preventDefault(); $('undo').click(); return; }
    if (event.ctrlKey || event.metaKey) return;
    if (/^[1-6]$/.test(key)) { event.preventDefault(); if (+key <= p.size) input(+key); }
    else if (['backspace','delete','0'].includes(key)) { event.preventDefault(); input(0); }
    else if (key === 'b') { event.preventDefault(); $('fork').click(); }
    else if (key === 'n') { event.preventDefault(); $('notes').click(); }
    else if (key === 'h') { event.preventDefault(); useHint(); }
    else if (event.target.classList.contains('cell') && ['arrowup','arrowdown','arrowleft','arrowright'].includes(key)) {
      event.preventDefault(); let row = Math.floor(selected / p.size), col = selected % p.size;
      if (key === 'arrowup') row = Math.max(0, row - 1); if (key === 'arrowdown') row = Math.min(p.size - 1, row + 1);
      if (key === 'arrowleft') col = Math.max(0, col - 1); if (key === 'arrowright') col = Math.min(p.size - 1, col + 1);
      select(row*p.size+col); $('board').querySelector(`[data-index="${selected}"]`).focus();
    }
  });
  document.addEventListener('visibilitychange', () => { lastTick = performance.now(); save(); });
  window.addEventListener('pagehide', () => { tick(); save(); });
  window.BooplandDay?.onChange(() => {
    if (!$('modal').open || dialogKind!=='calendar') return;
    const i=[...$('dialog-body').querySelectorAll('.days button')].indexOf(document.activeElement);
    renderDialog();
    if(i>=0)$('dialog-body').querySelectorAll('.days button')[i]?.focus({preventScroll:true});
  });
  window.addEventListener('boopland:languagechange', () => { I.apply(); render(); if ($('modal').open) renderDialog(); });
  window.addEventListener('resize', fitBoard);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fitBoard).observe($('board-zone'));
  buildBoard(); save(); render();
  if (!window.BooplandFeed && !resumed) openDialog('help');
  else if (completed()) { notify('winStatus'); render(); }
  setInterval(tick, 250);
})();
