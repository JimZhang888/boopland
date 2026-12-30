'use strict';
(() => {
  // If a startup script failed, the shared loader owns retry and return.
  if (!window.BooplandI18n || typeof PencilFences==='undefined' ||
      typeof fieldDrawing==='undefined' || typeof fieldJournal==='undefined' ||
      typeof FenceMaps==='undefined') return;
  const {inspect, hint, mistake} = PencilFences;
  const $ = id=>document.getElementById(id);
  const t = (k,v)=>BooplandI18n.t('pencil-fences.'+k,v);
  const pad = n=>String(n).padStart(2,'0');
  const duration = ms=>ms>0&&ms<1000?'<00:01':pad(Math.floor(ms/60000))+':'+pad(Math.floor(ms/1000)%60);
  const book=fieldJournal(), get=()=>book.get();
  const dialog=$('dialog'), status=document.querySelector('.status');
  const dateLabel = day=>new Date(day*86400000).toISOString().slice(0,10);
  const maps=FenceMaps.length;
  const chapter=i=>Math.floor(i/6)+1;
  let current=window.BooplandFeed?.pick(maps) ?? book.current, panel='', tool=1, suggestion=null, clearCheck=false, solved=false;
  let since=null, newBest=false, trace=null, position=0;
  const drawing=fieldDrawing($('board'),{
    t,get,write,tap,start,tool:()=>tool,locked:()=>solved || dialog.open || trace,
    blocked(){ $('status-text').textContent=t('protected'); },
    preview(){
      const state=inspect(get().grid,get().marks);
      drawing.paint(state,suggestion);
      showProgress(state);
    }
  });

  function time() {
    return get().elapsed+(since===null?0:Math.round(performance.now()-since));
  }
  function updateClock() {
    const text=duration(!solved && time()<1000?0:time());
    if ($('timer').textContent!==text) $('timer').textContent=text;
  }
  function stop() {
    get().elapsed=time();
    since=null;
  }
  function start() {
    if (!solved && !dialog.open && !document.hidden && since===null) since=performance.now();
  }
  function save() {
    const running=since!==null;
    stop();
    book.save();
    if (running) start();
  }
  function countDone() {
    return FenceMaps.filter((_,id)=>book.get(id).done).length;
  }
  function result(f) {
    const record=f.aids?'practice':'best';
    return (f.legacy?t('legacy'):duration(f.elapsed)+' · '+(f.aids?t('aids',{n:f.aids}):t('solo')))+
      (f[record]?' · '+(newBest?t('newBest'):t('best'))+' '+duration(f[record]):'');
  }
  function reason(move) {
    const rule=move.rule, index=rule?.cell;
    const c=get().grid.cells[index];
    const where=c?String.fromCharCode(65+c.col)+(c.row+1):'';
    return t(move.reason,{at:where,n:rule?.clue,free:move.free,nodes:move.nodes,
      mark:t(move.value===1?'cross':'fence'),steps:move.steps,
      why:move.fail?t(['tooMany','tooFew'].includes(move.fail)?'badNum':
        ['deadEnd','branch'].includes(move.fail)?'badPost':'badLoop'):''});
  }
  function showProgress(state) {
    $('fraction').textContent=state.matched+' / '+state.clues;
    $('meter-fill').style.width=100*state.matched/state.clues+'%';
  }
  function draw(refresh=false) {
    const f=get(), {grid,marks,trial}=f, state=inspect(grid,marks);
    solved=state.solved;
    const issue=['branch','separate','tooMany','tooFew','deadEnd','early'].find(k=>state.issues.has(k));
    const daily=current>=maps, editing=!!trial || !!suggestion;
    const dim=grid.width+' × '+grid.height;
    $('sheet-no').textContent=(daily?dateLabel(current):pad(current+1)+' / '+maps)+'  ·  '+dim;
    $('map-name').textContent=daily?t('daily'):t('map'+chapter(current));
    showProgress(state);
    $('daily').setAttribute('aria-pressed',String(current===fieldDay()));
    let step;
    if (trace) {
      const paper={grid,marks:marks.slice(),trial:{base:book.pack(marks)}};
      for (let i=0;i<=position;i++) {
        step=trace[i];
        if(step.id!=null) paper.marks[step.id]=step.value;
      }
      const preview=inspect(grid,paper.marks);
      drawing.paint(preview,step,refresh,paper);
      showProgress(preview);
    } else drawing.paint(state,suggestion,refresh);
    const h=trial || f;
    $('undo').disabled=!h.undo.length;
    $('redo').disabled=!h.redo.length;
    $('restart').disabled=!(marks.some(Boolean)||f.aids||trial||f.legacy||f.elapsed);
    document.querySelectorAll('[data-tool]').forEach(b=>{
      b.setAttribute('aria-pressed',String(+b.dataset.tool===tool));
      b.disabled=solved;
    });
    const mood=solved?'success':issue||suggestion?.reason==='mistake'?'warn':suggestion||trial?'thinking':'';
    status.className='status '+mood;
    $('stage').classList.toggle('trial',!!trial);
    let title=t('goal'), note=t(!marks.some(Boolean)?'start':state.matched===state.clues?'connect':'playing');
    if (solved) {
      title=t(!daily && countDone()===maps?'all':'win');
      note=result(f);
    } else if (suggestion) {
      title=t(['erase','fence','cross'][suggestion.value])+' · '+t(suggestion.reason==='mistake'?'check':'hint');
      note=reason(suggestion);
    } else if (clearCheck) {
      title=t('check'); note=t('correct');
    } else if (issue) {
      title=t('conflict'); note=t(issue);
    } else if (trial) {
      title=t('trial'); note=t('testing');
    } else if (current===0 && marks.some(Boolean) && !grid.cells[4].edges.every(id=>marks[id]===2)) {
      note=t('first');
    }
    if (tool===3 && !solved && !suggestion && !clearCheck) {
      title=t('flip')+(trial?' · '+t('trial'):'');
      note=t('perimeter');
    }
    if (trace) {
      title=t('proof')+' · '+(position+1)+' / '+trace.length;
      note=position===0?t('suppose',{mark:t(step.value===1?'fence':'cross')}):
        position===trace.length-1?t(step.reason):reason(step);
    }
    $('headline').textContent=title;
    $('status-text').textContent=note;
    for (const id of ['quality-hint','check','trial']) $(id).hidden=solved || editing;
    $('proof').hidden=!!trace || suggestion?.reason!=='assume';
    $('prevStep').hidden=$('nextStep').hidden=!trace;
    $('prevStep').disabled=position===0;
    $('nextStep').disabled=position===trace?.length-1;
    document.querySelector('.actions').classList.toggle('thirds',!!trace || !$('proof').hidden);
    document.querySelector('.tools').inert=!!trace;
    $('accept').hidden=!editing || !!trace;
    $('cancel').hidden=!editing;
    $('accept').textContent=suggestion?t(['erase','fence','cross'][suggestion.value]):t('keep');
    $('cancel').textContent=t(trace?'close':trial?'discard':'cancel');
    $('next').hidden=$('retry').hidden=!solved;
    $('next').firstElementChild.textContent=t(current>=maps-1?'maps':'next');
    updateClock();
  }
  function settle() {
    const f=get();
    trace=null;suggestion=null; clearCheck=false; newBest=false;
    if (inspect(f.grid,f.marks).solved) {
      if (f.trial) book.finishTrial(f,true);
      stop();
      f.done=true;
      const key=f.aids?'practice':'best';
      if (!f.legacy && f.elapsed>0 && (!f[key] || f.elapsed<f[key])) {
        f[key]=f.elapsed;
        newBest=true;
      }
    } else {
      solved=false;
      start();
    }
    save();
    draw();
  }
  function write(before) {
    if (book.change(get(),book.pack(before))) settle();
    else draw();
  }
  function tap(id, value=tool) {
    const f=get(), before=f.marks.slice();
    if (value===3) {
      const next=PencilFences.flipPlots(f.grid,before,[drawing.plot(id)]);
      if (!next) { $('status-text').textContent=t('protected'); return; }
      f.marks=next;
    } else f.marks[id]=before[id]===value?0:value;
    write(before);
  }
  function history(dir) {
    if (trace) return;
    if (drawing.dragging) return;
    const f=get();
    if (!(f.trial||f)[dir].length) return;
    book.rewind(f,dir);
    settle();
  }
  function switchMap(id) {
    drawing.cancel();
    stop();
    current=id; book.select(id);
    if (document.querySelector('.shell.focus')) $('focus').click();
    trace=null;suggestion=null;clearCheck=false;newBest=false;
    drawing.buildMap(get());
    draw();
    if (get().elapsed || get().marks.some(Boolean)) {
      if (document.hidden && !solved) { open('rest');wasRunning=true; }
      else start();
    }
    book.save();
  }
  function reset() {
    drawing.cancel();
    stop();
    const f=get();
    if (f.trial) book.finishTrial(f,false);
    // A clear during play stays undoable. A new timed attempt starts
    // with a fresh history to prevent restoring a win into a zero clock.
    if (!solved && f.marks.some(Boolean)) {
      const before=book.pack(f.marks);
      f.marks.fill(0);
      book.change(f,before);
      settle();
    } else {
      f.marks.fill(0);
      Object.assign(f,{undo:[],redo:[],elapsed:0,aids:0,legacy:false});
      switchMap(current);
    }
    selectTool(1);
  }
  function assist(checkOnly) {
    if (drawing.dragging || solved) return;
    const f=get();
    start();
    f.aids++;
    suggestion=mistake(f.grid,f.marks) || (!checkOnly && hint(f.grid,f.marks));
    clearCheck=!suggestion;
    if (suggestion) drawing.select(suggestion.id);
    save(); draw();
  }
  function selectTool(value) {
    if (drawing.dragging || solved || trace) return;
    tool=value; draw();
  }
  $('focus').onclick=()=>{
    drawing.cancel();
    const active=document.querySelector('.shell').classList.toggle('focus');
    $('focus').setAttribute('aria-pressed',String(active));
  };
  $('trial').onclick=()=>{
    if (drawing.dragging) return;
    get().trial={base:book.pack(get().marks),undo:[],redo:[]};
    clearCheck=false; start(); save(); draw();
  };
  $('accept').onclick=()=>{
    if (drawing.dragging) return;
    if (suggestion) tap(suggestion.id,suggestion.value);
    else if (get().trial) { book.finishTrial(get(),true);settle(); }
  };
  $('proof').onclick=()=>{
    if (drawing.dragging) return;
    trace=PencilFences.explain(get().grid,get().marks,suggestion);
    position=0;draw();
  };
  $('prevStep').onclick=()=>{position--;draw();};
  $('nextStep').onclick=()=>{position++;draw();};
  $('cancel').onclick=()=>{
    if (trace) {trace=null;draw();return;}
    drawing.cancel();
    if (get().trial) { book.finishTrial(get(),false);settle(); }
    else { suggestion=null;draw(); }
  };
  $('quality-hint').onclick=()=>assist(false);
  $('check').onclick=()=>assist(true);
  $('undo').onclick=()=>history('undo');
  $('redo').onclick=()=>history('redo');
  $('retry').onclick=reset;
  $('next').onclick=()=>current>=maps-1?open('maps'):switchMap(current+1);
  $('daily').onclick=()=>switchMap(fieldDay());
  for (const b of document.querySelectorAll('[data-tool]')) b.onclick=()=>selectTool(+b.dataset.tool);
  function create(tag,parent,text) {
    const el=document.createElement(tag);
    if (text) el.textContent=text;
    parent.append(el);
    return el;
  }
  function choice(parent,id,label) {
    const f=book.get(id), button=create('button',parent);
    button.dataset.map=id;
    if (id===current) button.setAttribute('aria-current','true');
    const stamp=f.done?'✓ ':f.marks.some(Boolean)?'• ':'';
    create('b',button,stamp+label);
    create('small',button,f.best?duration(f.best):f.practice?'✧ '+duration(f.practice):f.done?'✓':'—');
    button.setAttribute('aria-label',label+' '+(f.done?t('win'):'')+' '+
      (f.best?t('solo')+' '+duration(f.best):'')+' '+(f.practice?t('practice')+' '+duration(f.practice):''));
    button.onclick=()=>{close();switchMap(id);};
  }
  function atlas() {
    const list=$('map-list');
    list.replaceChildren();
    create('p',list,(book.available?'':t('offline')+' ')+t('legend'));
    const days=create('section',list);
    create('h3',days,t('daily')+' · '+dateLabel(fieldDay()));
    const recent=create('div',days);
    for (let i=0;i<7;i++) {
      const day=fieldDay()-i;
      choice(recent,day,i===0?t('today'):dateLabel(day).slice(5).replace('-','/'));
    }
    for (let i=0;i<maps;i+=6) {
      const row=create('section',list), grid=book.get(i).grid;
      const heading=create('h3',row);
      const img=create('img',heading);
      img.src='./'+book.get(i).theme+'.webp';img.alt='';
      create('span',heading,t('map'+chapter(i)));
      create('small',heading,grid.width+' × '+grid.height);
      const line=create('div',row);
      for (let j=0;j<6;j++) choice(line,i+j,pad(i+j+1));
    }
  }
  function renderPanel() {
    $('dialog-title').textContent=t(panel==='confirm'?'reset':panel==='rest'?'pause':panel==='guide'?'help':'maps')+
      (panel==='maps'?' · '+countDone()+'/'+maps:'');
    for (const id of ['guide','rest','confirm','map-list']) $(id).hidden=id!==(panel==='maps'?'map-list':panel);
    if (panel==='maps') atlas();
    $('question').textContent=t('question');
    dialog.className=panel;
  }
  let wasRunning=false;
  function open(which) {
    if (dialog.open) return;
    drawing.cancel();
    wasRunning=since!==null;
    stop(); book.save(true);
    panel=which;renderPanel();dialog.showModal();
    dialog.scrollTop=0;
    if (which==='maps' && current>=12 && current<maps) {
      dialog.querySelector('[aria-current]')?.scrollIntoView({block:'center'});
    }
  }
  function close() {
    if (!dialog.open) return;
    panel='';dialog.close();
    if (wasRunning) start();
  }
  dialog.oncancel=e=>{e.preventDefault();close();};
  dialog.onclick=e=>{
    if (e.target!==dialog) return;
    const b=dialog.getBoundingClientRect();
    if (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) close();
  };
  // Chrome can suppress the compatibility click immediately after a fast
  // swipe. Commit a stationary toolbar tap on touchend; retain native
  // clicks for keyboard, pointer, and assistive input.
  const toolbar=document.querySelector('aside');
  let tapStart;
  toolbar.addEventListener('touchstart',e=>{
    const button=e.target.closest('button');
    tapStart=button && e.touches.length===1 && !drawing.dragging ?
      {button,x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
  },{passive:true});
  toolbar.addEventListener('touchcancel',()=>{tapStart=null;});
  toolbar.addEventListener('touchend',e=>{
    const start=tapStart;
    tapStart=null;
    if (!start || !e.cancelable || e.touches.length) return;
    e.preventDefault();
    const {clientX:x,clientY:y}=e.changedTouches[0];
    if (Math.hypot(x-start.x,y-start.y)<12 && start.button.contains(document.elementFromPoint(x,y))) {
      start.button.click();
    }
  },{passive:false});
  $('help').onclick=()=>open('guide');
  $('pause').onclick=()=>open('rest');
  $('maps').onclick=()=>open('maps');
  $('restart').onclick=()=>open('confirm');
  $('reset').onclick=()=>{close();reset();};
  $('resume').onclick=$('close').onclick=close;
  document.addEventListener('keydown',e=>{
    if (dialog.open || e.altKey || e.repeat) return;
    const k=e.key.toLowerCase();
    if (k==='z'||k==='y') {e.preventDefault();history(k==='y'||e.shiftKey?'redo':'undo');return;}
    if (e.ctrlKey || e.metaKey) return;
    if (['1','2','3','4'].includes(k)) selectTool([1,2,0,3][+k-1]);
    if (k==='p') open('rest');
    if (k==='escape') {
      if (drawing.dragging) drawing.cancel();
      else if (suggestion || get().trial) $('cancel').click();
    }
  });
  document.addEventListener('freeze',()=>{
    if (since!==null) open('rest');
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && since!==null) open('rest');
    else if (document.hidden) drawing.cancel();
  });
  window.addEventListener('pagehide',()=>{drawing.cancel();stop();book.save(true);});
  window.addEventListener('pageshow',e=>{
    if (e.persisted && !dialog.open && get().elapsed && !solved) { start();open('rest'); }
  });
  window.addEventListener('boopland:languagechange',()=>{draw(true);if(dialog.open)renderPanel();});
  switchMap(current);
  setInterval(()=>{if(since!==null)updateClock();},250);
})();
