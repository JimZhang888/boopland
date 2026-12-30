(() => {
  'use strict';
  // A missing dependency is handled by the shared loader's retry screen.
  if (typeof NightSigns==='undefined' || typeof LightsOutPuzzle==='undefined' || !window.BooplandI18n) return;
  const S = NightSigns;
  const {count, generate} = LightsOutPuzzle;
  const $ = id => document.getElementById(id);
  const text = (id, value) => { $(id).textContent = value; };
  const t = (key, data) => BooplandI18n.t('lightsOut.'+key, data);
  const panel = $('panel'), board = $('board'), content = $('content');
  const KEY = 'boopland:lights-out:v1';
  const slots = new Map();
  let published;
  let stage = 0, difficulty = 3;
  let puzzle, game, grid, lamps, cursor, hint, shuffling;
  let dialog, chapter, review, preview = -1;
  let wire = null, ignoreTap = false;
  const cells = new Map();
  const mode = () => puzzle.id[0];
  const path = () => game.moves;
  const drafting = () => Array.isArray(game.plan);
  const coords = i => ({row:Math.floor(i/grid.size)+1, col:i%grid.size+1});
  const dateLabel = n => new Date(n*86400000).toLocaleDateString(BooplandI18n.language,{month:'short',day:'numeric',timeZone:'UTC'});
  const label = n => Math.floor(n/8)+1+'–'+(n%8+1);
  const ruleName = g => t(g.rule);
  const mark = (g,i) => g.kinds[i]==='cross' ? '+' : '×';
  const entry = p => ({original:p.original, moves:[], redo:[], plan:null, assisted:false, best:null, medal:false});
  const record = p => slots.get(p.id);
  const award = save => save?.medal ? '★' : save?.best ? '✓' : save?.moves.length ? '…' : '';

  // Persist switch indices, not a second potentially inconsistent copy of the board.
  function store() {
    try {
      const data = {current:puzzle.id,stage,difficulty,slots:Object.fromEntries(slots)};
      const storage=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage);
      const current=storage.getItem(KEY), today='D'+S.today();
      let other;
      if(current && current!==published){
        try { other=JSON.parse(current); } catch {}
      }
      const keep=other?.current===today && other.slots?.[today] && mode()==='D' && puzzle.id!==today;
      if(keep){
        data.current=today;
        data.slots={...other.slots,[puzzle.id]:record(puzzle)};
      }
      const result=JSON.stringify(data);
      if(result!==current)storage.setItem(KEY,result);
      if(!keep)published=result;
      $('volatile').hidden = true;
    } catch { $('volatile').hidden = false; }
  }
  function load(only) {
    try {
      const text=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(KEY);
      if(!only)published=text;
      const raw=JSON.parse(text);
      if (!raw?.slots || typeof raw.slots !== 'object') return;
      const day = S.today();
      for (const [key, saved] of Object.entries(raw.slots)) {
        if(only && only!==key)continue;
        const n = +key.slice(1);
        if (!saved || !Number.isInteger(saved.original)) continue;
        let p;
        if (/^L([0-9]|[123][0-9])$/.test(key)) p = S.level(n);
        if (/^C[345]$/.test(key)) p = S.classic(n,saved.original);
        if (/^D\d{5}$/.test(key) && n <= day && n > day-7) p = S.daily(n);
        if (!p || saved.original !== p.original) continue;
        const slot = entry(p);
        function valid(list, start, mustEnd=false) {
          if (!Array.isArray(list) || list.length>100000) return false;
          let board = start;
          for (const index of list) {
            if (!board || !Number.isInteger(index) || !p.grid.links[index]) return false;
            board ^= p.grid.links[index];
          }
          return !mustEnd || board===0;
        }
        if (valid(saved.best,p.original,true)) {
          slot.best = saved.best;
          slot.medal = saved.medal===true && slot.best.length===p.par;
        }
        if (valid(saved.moves,p.original)) {
          slot.moves = saved.moves;
          slot.assisted = saved.assisted===true;
          const current = p.grid.apply(p.original,slot.moves);
          if (Array.isArray(saved.redo) && valid([...saved.redo].reverse(),current)) slot.redo = saved.redo;
          if (current && Array.isArray(saved.plan) && saved.plan.length<=p.grid.cells.length &&
              new Set(saved.plan).size===saved.plan.length &&
              saved.plan.every(i=>Number.isInteger(i)&&p.grid.links[i])) slot.plan=saved.plan;
          if (!current && !slot.best) slot.best = slot.moves.slice();
        }
        slots.set(key,slot);
      }
      if(only)return;
      if (Number.isInteger(raw.stage) && raw.stage>=0 && raw.stage<40) stage = raw.stage;
      if ([3,4,5].includes(raw.difficulty)) difficulty=raw.difficulty;
      if (typeof raw.current==='string') {
        if (slots.has(raw.current)) {
          const n = +raw.current.slice(1);
          if (raw.current[0]==='C') return S.classic(n,slots.get(raw.current).original);
          if (raw.current[0]==='L') return S.level(n);
          return S.daily(n);
        }
        if (/^D\d{5}$/.test(raw.current)) return S.daily(day);
      }
    } catch { /* The baseline only kept the current sign in memory. */ }
  }
  function classic(size, fresh=false) {
    const previous = slots.get('C'+size)?.original;
    openSign(S.classic(size, fresh ? generate(size,previous) : previous),fresh);
  }
  function openSign(p, fresh=false) {
    if (panel.open) panel.close();
    wire=null;
    puzzle = p;
    grid = p.grid;
    if (mode()==='L') stage = +p.id.slice(1);
    if (mode()==='C') difficulty = grid.size;
    if (mode()==='D' && !record(p) && !fresh)load(p.id);
    if (!record(p) || fresh) slots.set(p.id,entry(p));
    game=record(p);
    lamps = grid.apply(p.original,path());
    cursor = path().at(-1) ?? grid.cells[0];
    hint = null;
    preview = -1;
    cells.clear();
    board.replaceChildren();
    board.style.setProperty('--size', grid.size);
    board.dataset.rule=grid.rule;
    for (let i=0; i<grid.size**2; i++) {
      if (!grid.links[i]) {
        const blank = document.createElement('span');
        blank.className = 'gap';
        board.append(blank);
        continue;
      }
      const cell = document.createElement('button');
      cell.className = 'lamp';
      cell.dataset.index = i;
      cell.innerHTML = '<span class="face"></span><i></i><b></b>';
      if (grid.rule==='mixed') cell.querySelector('i').textContent = mark(grid,i);
      cells.set(i,cell);
      board.append(cell);
    }
    render('started');
    store();
  }
  function currentLabel() {
    if (mode()==='L') return label(stage)+' · '+ruleName(grid);
    if (mode()==='D') return dateLabel(+puzzle.id.slice(1))+' · '+ruleName(grid);
    return ruleName(grid)+' · '+grid.size+'×'+grid.size;
  }
  function render(notice='') {
    const won = !lamps, plan = drafting();
    const draft = plan && S.circuit(grid,lamps,game.plan,wire?.steps);
    const display = plan ? draft.display : lamps;
    const moves = path().length, lit=count(display);
    for (const [i,cell] of cells) {
      const on = !!(display & 1<<i), marked = hint?.index===i;
      const order = plan ? draft.moves.indexOf(i)+1 : 0;
      const held = plan && !!(draft.unchanged & 1<<i);
      cell.classList.toggle('unchanged',held);
      cell.classList.toggle('wire',!!wire?.steps.includes(i));
      cell.classList.toggle('lit',on);
      cell.classList.toggle('hinted',marked);
      cell.classList.toggle('marked',!!order);
      cell.classList.toggle('last',!plan && !hint && path().at(-1)===i);
      cell.querySelector('b').textContent=order || '';
      const info=[t('cell',{...coords(i),state:t(on?'on':'off')})];
      if (grid.rule==='mixed') info.push(t(grid.kinds[i]));
      if (marked) info.push(t('marked'));
      if (held) info.push('=');
      if (order) info.push(t('plan')+' '+order);
      cell.setAttribute('aria-label',info.join(' · '));
      cell.setAttribute('aria-pressed',on);
      cell.disabled=won;
      cell.tabIndex=i===cursor && !won ? 0 : -1;
    }
    highlight();
    for (const [id,m] of [['story','L'],['daily','D'],['classic','C']]) $(id).setAttribute('aria-pressed',m===mode());
    $('sizes').hidden=mode()!=='C';
    $('choose').hidden=mode()==='C';
    document.querySelectorAll('[data-size]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.size)===difficulty));
    $('choose').querySelector('strong').textContent=currentLabel();
    $('choose').querySelector('small').textContent=mode()==='D' ? t('week') : t('choose');
    text('lit',lit);
    text('total',grid.cells.length);
    text('moves',moves);
    text('best',game.best?.length ?? '–');
    text('par',puzzle.par);
    $('undo').disabled=plan ? !game.plan.length : !moves;
    $('redo').disabled=plan || !game.redo.length;
    $('hint').disabled=won || (plan&&!game.plan.length);
    $('plan').disabled=won;
    $('new').disabled=plan;
    $('reset').disabled=plan;
    $('hint').querySelector('span').textContent=t(plan?'apply':'hint');
    $('plan').querySelector('span').textContent=t(plan?'cancel':'plan');
    for (const id of ['hint','plan']) {
      const title=$(id).querySelector('span').textContent;
      $(id).title=title; $(id).setAttribute('aria-label',title);
    }
    $('hint').querySelector('svg').style.display=plan?'none':'';
    $('hint').classList.toggle('applying',plan);
    $('win').hidden=!won;
    $('friend').classList.toggle('rest',won);
    $('friend').classList.toggle('thinking',!!hint || plan);
    document.querySelector('main').classList.toggle('draft',plan);
    let title=t('goal'), detail=t(grid.rule+'Rule');
    if (hint) {
      title=t(hint.required?'required':'possible')+' · '+t('par')+' '+hint.distance+' → '+(hint.distance-1);
      detail=t('effect',{...hint,...coords(hint.index)});
    } else if (plan) {
      title=t('plan')+' · '+draft.moves.length+' → '+t('lit')+' '+lit;
      detail=t('wireHelp');
    } else if (won) {
      const perfect=moves===puzzle.par;
      title=t('win');
      detail=t('winDetail',{moves});
      text('win-title',perfect ? (game.assisted?'':'★ ')+t('perfect') : t('win'));
      text('win-detail',t('moves')+' '+moves+' / '+t('par')+' '+puzzle.par+' · '+t(game.assisted?'used':'solo'));
      text('next',mode()==='D'?t('week'):mode()==='L' && stage===39?t('story'):t('next'));
    }
    text('goal',title);
    text('instruction',detail);
    text('announcement',[notice && t(notice,{size:grid.size}),title,detail,t('progress',{lit,moves})].filter(Boolean).join(' '));
  }

  function highlight() {
    const origin=wire?.steps.at(-1) ?? hint?.index ?? preview;
    for (const [i,cell] of cells) {
      cell.classList.toggle('linked', !!(grid.links[origin] & 1<<i));
      cell.classList.toggle('origin',i===origin);
    }
    const eyes=document.querySelector('#owl .eyes');
    if (origin>=0) {
      const {row,col}=coords(origin);
      eyes.setAttribute('transform','translate('+((col-1)/(grid.size-1)*4-2)+' '+((row-1)/(grid.size-1)*4-2)+')');
    } else eyes.removeAttribute('transform');
  }
  function pulse(changed) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const [i,cell] of cells) if (changed & 1<<i) {
      const face=cell.firstChild;
      face.getAnimations().forEach(a=>a.cancel());
      face.animate([{transform:'scale(.87)',filter:'brightness(1.36)'},{transform:'scale(1)'}],
          {duration:200, delay:i===cursor?0:32, easing:'ease-out',fill:'backwards'});
    }
    $('friend').animate([{transform:'rotate(-6deg) translateY(-4px)'},{transform:'none'}],{duration:285});
  }
  function refresh(index, old, notice='') {
    cursor=index;
    hint=null;
    if (!lamps) {
      if (!game.best || path().length < game.best.length) game.best=path().slice();
      if (path().length===puzzle.par && !game.assisted) game.medal=true;
    }
    render(notice);
    store();
    pulse(old ^ lamps);
    if (!lamps) $('next').focus({preventScroll:true});
  }
  function commit(moves, redo=false) {
    if (!lamps || !moves.length || wire) return;
    const old = lamps;
    game.plan=null;
    if (!redo) game.redo=[];
    for (const i of moves) {
      lamps ^= grid.links[i];
      path().push(i);
      if (!lamps) break;
    }
    refresh(path().at(-1),old);
  }
  function pick(i) {
    if (!lamps) return;
    if (!drafting()) return commit([i]);
    const at=game.plan.indexOf(i);
    if (at<0) game.plan.push(i);
    else game.plan.splice(at,1);
    cursor=i;
    render();
    pulse(grid.links[i]);
    store();
  }
  function undo() {
    if (wire) return finishWire(false);
    if (drafting()) {
      if (game.plan.length) pick(game.plan.at(-1));
      return;
    }
    if (!path().length) return;
    const i=path().pop(),old=lamps;
    game.redo.push(i);
    lamps ^= grid.links[i];
    refresh(i,old,'undone');
    if ($('undo').disabled || !old) focusCell();
  }
  function reset() {
    const old=lamps;
    game.moves=[]; game.redo=[]; game.plan=null; game.assisted=false;
    lamps=puzzle.original;
    refresh(grid.cells[0],old,'restarted');
  }
  function focusCell() { cells.get(cursor).focus({preventScroll:true}); }
  function finishWire(keep) {
    if (!wire) return;
    const {steps} = wire;
    wire=null;
    if (!drafting()) return;
    if (keep) {
      const draft=S.circuit(grid,lamps,game.plan,steps);
      const before=grid.apply(lamps,game.plan);
      game.plan=draft.moves;
      cursor=steps.at(-1);
      store();
      pulse(before ^ draft.display);
    }
    render();
  }
  function extendWire(index) {
    const next=S.extend(grid,wire.steps,index);
    if (next===wire.steps) return;
    wire.steps=next;
    render();
  }
  board.onclick=e=>{
    const el=e.target.closest('.lamp');
    if (el && !wire && !(ignoreTap && e.detail)) pick(+el.dataset.index);
  };
  board.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return;
    ignoreTap=false;
    const el=e.target.closest('.lamp');
    if (!el || !drafting() || wire) return;
    el.setPointerCapture(e.pointerId);
    ignoreTap=true;
    wire={id:e.pointerId,steps:[+el.dataset.index],x:e.clientX,y:e.clientY};
    render();
  });
  board.onpointermove=board.onpointerup=e=>{
    if (wire?.id!==e.pointerId) return;
    const dx=e.clientX-wire.x,dy=e.clientY-wire.y;
    const spacing=Math.max(8,board.clientWidth/grid.size/3);
    const n=Math.min(32,Math.ceil(Math.hypot(dx,dy)/spacing));
    for (let k=1;k<n;k++) {
      const over=document.elementFromPoint(wire.x+dx*k/n,wire.y+dy*k/n)?.closest('.lamp');
      if (over && board.contains(over)) extendWire(+over.dataset.index);
    }
    wire.x=e.clientX; wire.y=e.clientY;
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.lamp');
    const inside=target && board.contains(target);
    if (inside) extendWire(+target.dataset.index);
    if (e.type==='pointerup') {
      preview=inside ? +target.dataset.index : -1;
      finishWire(inside);
    }
  };
  board.oncontextmenu=e=>{if(drafting()) e.preventDefault();};
  board.addEventListener('lostpointercapture',e=>{
    if (wire?.id===e.pointerId) finishWire(false);
  });
  window.addEventListener('blur',()=>finishWire(false));
  window.addEventListener('keyup',e=>{
    if (e.key==='Shift' && wire?.keyboard) finishWire(true);
  });
  function point(e) {
    const target=e.target.closest('.lamp');
    preview=target ? +target.dataset.index : -1;
    highlight();
  }
  board.onpointerover=board.onpointerdown=board.onfocusin=point;
  board.onpointerleave=board.onfocusout=board.onpointercancel=()=>{preview=-1;highlight();};
  board.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const dirs = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
    if (!Object.hasOwn(dirs,e.key)) {
      if (e.repeat && ['Enter',' '].includes(e.key)) e.preventDefault();
      return;
    }
    e.preventDefault();
    const [dx,dy]=dirs[e.key];
    let {row,col}=coords(cursor);
    while (true) {
      row+=dy; col+=dx;
      if (row<1||row>grid.size||col<1||col>grid.size) break;
      const next=(row-1)*grid.size+col-1;
      if (!cells.has(next)) continue;
      if (drafting() && e.shiftKey && !wire) wire={keyboard:true,steps:[cursor]};
      if (wire?.keyboard) extendWire(next);
      cells.get(cursor).tabIndex=-1;
      cursor=next;
      cells.get(cursor).tabIndex=0;
      focusCell();
      break;
    }
  };
  $('hint').onclick=()=>{
    if (drafting()) return commit(game.plan);
    if (hint) { hint=null; render(); return; }
    hint=S.guide(grid,lamps);
    game.assisted=true;
    cursor=hint.index;
    render(); store(); focusCell();
  };
  $('plan').onclick=()=>{
    wire=null;
    hint=null;
    game.plan=drafting()?null:[];
    render(); store();
  };
  $('undo').onclick=undo;
  $('redo').onclick=()=>{ if (game.redo.length) commit([game.redo.pop()],true); };
  $('reset').onclick=reset;
  $('new').onclick=()=>{
    shuffling=grid.size;
    const prior=slots.get('C'+shuffling);
    if (prior?.moves.length && S.classic(shuffling,prior.original).grid.apply(prior.original,prior.moves)) return show('confirm');
    classic(shuffling,true);
  };
  $('next').onclick=()=>{
    if (mode()==='D') return week();
    if (mode()==='L' && stage===39) return book();
    if (mode()==='L') openSign(S.level(stage+1));
    else classic(difficulty,true);
    if (lamps) focusCell();
  };
  $('story').onclick=()=>mode()==='L'?book():openSign(S.level(stage));
  $('daily').onclick=()=>mode()==='D'?week():openSign(S.daily(S.today()));
  $('classic').onclick=()=>{if (mode()!=='C') classic(difficulty);};
  $('choose').onclick=()=>mode()==='D'?week():book();
  document.querySelectorAll('[data-size]').forEach(el=>el.onclick=()=>classic(+el.dataset.size));

  function el(tag,value,parent=content,className='') {
    const node=document.createElement(tag);
    if (value!==null) node.textContent=value;
    node.className=className;
    parent.append(node);
    return node;
  }
  function button(label, action, parent=content, className='') {
    const node=el('button',label,parent,className);
    node.onclick=action;
    return node;
  }
  // Miniatures always use the real mask. A hole can block a beam or a wrap.
  function diagram(g,value,origin,parent,full=false) {
    const mini=el('span',null,parent,'mini'+(full?' large':''));
    mini.setAttribute('aria-hidden','true');
    mini.style.setProperty('--n',g.size);
    for (let i=0; i<g.size*g.size; i++) {
      const dot=el('i',null,mini);
      if (!g.links[i]) continue;
      dot.className=(value&1<<i?'lit':'dim')+(origin===i?' center':g.links[origin]&1<<i?' near':'');
      if (full && g.rule==='mixed') dot.textContent=mark(g,i);
    }
    return mini;
  }
  function book() { chapter=Math.floor(stage/8); show('story'); }
  function week() { show('week'); }
  function drawBook() {
    const levels=Array.from({length:40},(_,i)=>S.level(i));
    const completed=levels.filter(p=>record(p)?.best).length;
    const medals=levels.filter(p=>record(p)?.medal).length;
    const row=el('div',null,content,'chapter');
    const turn=delta=>{chapter+=delta; paintDialog(); $('chapter'+(chapter===0?'1':chapter===4?'-1':delta)).focus();};
    const prev=button('‹',()=>turn(-1),row);
    prev.disabled=!chapter; prev.id='chapter-1'; prev.setAttribute('aria-label',t('prev'));
    el('strong',(chapter+1)+' / 5 · '+t(S.rules[chapter]),row);
    const next=button('›',()=>turn(1),row);
    next.id='chapter1'; next.disabled=chapter===4; next.setAttribute('aria-label',t('forward'));
    el('p',t(S.rules[chapter]+'Rule'));
    const shelf=el('div',null,content,'shelf');
    for (let n=chapter*8;n<chapter*8+8;n++) {
      const p=levels[n], saved=record(p);
      const card=button(null,()=>openSign(p),shelf);
      card.dataset.level=n;
      card.setAttribute('aria-pressed',p.id===puzzle.id);
      card.setAttribute('aria-label',label(n)+' · '+t('par')+' '+p.par+' · '+t('best')+' '+(saved?.best?.length??'–')+' '+award(saved));
      diagram(p.grid,p.original,-1,card);
      el('b',label(n)+' '+award(saved),card);
      el('small',(saved?.best?.length??'–')+' / '+p.par,card);
    }
    el('p',t('best')+' / '+t('par')+'     ·     ✓ '+completed+'/40     ·     ★ '+medals+'/40',content,'summary');
    el('p',t('medals'));
  }
  function drawWeek() {
    const now=S.today();
    for (let n=now;n>now-7;n--) {
      const p=S.daily(n),saved=record(p);
      const line=button(null,()=>openSign(p),content,'day');
      line.setAttribute('aria-pressed',p.id===puzzle.id);
      diagram(p.grid,p.original,-1,line);
      el('b',n===now?t('daily'):dateLabel(n),line);
      el('span',ruleName(p.grid),line);
      el('small',award(saved)+' '+(saved?.best?.length??'–')+' / '+p.par,line);
    }
    el('p',t('best')+' / '+t('par')+' · '+t('localDay'));
  }
  function drawReview() {
    const paths=grid.shortest(puzzle.original);
    const route=review.variant<0 ? path() : paths[review.variant];
    const tabs=el('div',null,content,'pair');
    const select=v=>{ review={variant:v,pos:0}; paintDialog(); $('route').focus(); };
    const own=button(t('myRoute')+' · '+path().length,()=>select(-1),tabs);
    own.setAttribute('aria-pressed',review.variant<0);
    const best=button(t('par')+' · '+puzzle.par,()=>select(0),tabs);
    best.setAttribute('aria-pressed',review.variant>=0);
    if (review.variant>=0 && paths.length>1) {
      button(t('variant')+' '+(review.variant+1)+' / '+paths.length+'  ↻',()=>select((review.variant+1)%paths.length),content,'variant');
    }
    const current=grid.apply(puzzle.original,route.slice(0,review.pos));
    diagram(grid,current,route[review.pos],content,true);
    const row=el('div',null,content,'chapter');
    const step=delta=>{review.pos+=delta; paintDialog(); $('route').focus({preventScroll:true});};
    button('−',()=>step(-1),row).disabled=!review.pos;
    const status=el('strong',review.pos+' / '+route.length,row);
    status.tabIndex=-1; status.id='route';
    button('+',()=>step(1),row).disabled=review.pos===route.length;
    el('p',current?t('hintAt',coords(route[review.pos])):t('win'));
    el('p',t('parity'));
  }
  function drawHelp() {
    el('p',t('goal')+' '+t(grid.rule+'Rule'));
    const example=el('div',null,content,'example');
    const origins=grid.rule==='mixed'?[grid.cells[0],grid.cells.find(i=>grid.kinds[i]!==grid.kinds[grid.cells[0]])]:
      [grid.rule==='wrap'?grid.cells[0]:grid.cells.reduce((a,b)=>count(grid.links[b])>count(grid.links[a])?b:a)];
    for (const origin of origins) diagram(grid,grid.links[origin],origin,example,true);
    el('p',t(grid.rule+'Tip'));
    el('p',t('helpHint'));
    el('p',t('wireHelp')+' '+t('draftHelp')+' '+t('parity'));
    el('p',t('medals'));
    el('p',t('keys'));
  }
  function paintDialog() {
    content.replaceChildren();
    text('panel-title',t(dialog));
    if (dialog==='story') drawBook();
    if (dialog==='week') drawWeek();
    if (dialog==='review') drawReview();
    if (dialog==='help') drawHelp();
    if (dialog==='pause') {
      el('p',currentLabel()+' · '+t('progress',{lit:count(lamps),moves:path().length}));
      button(t('resume'),()=>panel.close(),content,'primary wide');
    }
    if (dialog==='confirm') {
      el('p',t('replace'));
      const pair=el('div',null,content,'pair');
      button(t('cancel'),()=>panel.close(),pair);
      button(t('new'),()=>classic(shuffling,true),pair,'primary');
    }
  }
  function show(name) {
    finishWire(false);
    dialog=name;
    paintDialog();
    panel.showModal();
    panel.scrollTop=0;
  }
  $('review').onclick=()=>{review={variant:0,pos:0}; show('review');};
  $('pause').onclick=()=>show('pause');
  document.querySelector('.help-open').onclick=()=>show('help');
  $('close').onclick=()=>panel.close();
  panel.onclick=e=>{
    const r=panel.getBoundingClientRect();
    if (e.target===panel && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) panel.close();
  };
  window.addEventListener('keydown',e=>{
    if (panel.open || e.repeat || e.altKey || (e.key==='Escape' && (e.ctrlKey||e.metaKey))) return;
    if (e.key==='Escape') e.preventDefault();
    if (e.key==='Escape' && wire) return finishWire(false);
    if (e.key==='Escape' && (drafting()||hint)) {
      game.plan=null; hint=null; render(); store();
    } else if (e.key==='Escape') show('pause');
    else if ((e.ctrlKey||e.metaKey) && ['z','y'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      if (e.shiftKey||e.key.toLowerCase()==='y') $('redo').click(); else undo();
    }
  });
  window.BooplandDay?.onChange(()=>{
    if(dialog!=='week')return;
    const choices=()=>document.querySelectorAll('button.day');
    const focus=[...choices()].indexOf(document.activeElement);
    paintDialog();
    if(focus>=0)choices()[focus]?.focus();
  });
  window.addEventListener('boopland:languagechange',()=>{
    render();
    if (panel.open) paintDialog();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {
      if (!panel.open && lamps && (path().length || drafting())) show('pause');
    }
  });
  openSign(load() || S.level(window.BooplandFeed?.pick(40) ?? 0));
})();
