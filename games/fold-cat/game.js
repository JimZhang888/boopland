(() => {
  'use strict';
  const P = FoldCatPuzzle, pages = P.pages, cats = FoldCats;
  const $ = id => document.getElementById(id), dialog = $('dialog');
  const tr = (key,args) => BooplandI18n.t('foldCat.' + key,args);
  const letter = id => 'ABCD'[id];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const storage = 'boopland-fold-cat-', records = 'folds-v2', album = 'friends-v3', bookmark = 'bookmark-v3';
  let volatile = false;
  const pendingWrites = new Set();
  function read(key) {
    try { return JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storage+key)); }
    catch (e) { if (!(e instanceof SyntaxError)) volatile = true; return null; }
  }
  function save(key,value) {
    try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(storage+key,JSON.stringify(value)); pendingWrites.delete(key); }
    catch { pendingWrites.add(key); }
    volatile = pendingWrites.size > 0;
  }
  const par = pages.map(p => [false,true].map(goal=>P.solve(p,P.enter(p).at(-1),goal).length));
  function scores(raw,mode) {
    return pages.map((_,n)=>{
      const v = Array.isArray(raw) ? raw[n] : null;
      if (!mode && v===0 && n<10) return 0; // v1 completion, fold count unknown
      return Number.isSafeInteger(v) && v>=par[n][mode] ? v : null;
    });
  }
  const best = scores(read(records),0), found = scores(read(album),1);
  const old = read('pages-v1');
  if (Array.isArray(old)) old.slice(0,10).forEach((n,i)=>{
    if (Number.isSafeInteger(n) && n>0) best[i] ??= 0;
  });
  const min = (a,b) => a && b ? Math.min(a,b) : a || b || a;
  function mergeScores() {
    const home=scores(read(records),0), pals=scores(read(album),1);
    pages.forEach((_,n)=>{
      found[n]=min(found[n],pals[n]);
      best[n]=min(min(best[n],home[n]),found[n]);
    });
  }
  function lastOpen() {
    const n = best.indexOf(null);
    return n<0 ? pages.length-1 : n;
  }
  const map = createFoldCatMap(toggle);
  let index, page, state, phase, modal='', rescue=false, hint=null, note='', returnTo='';
  let buttons=[], history=[], pending=[], timer, deadline, remaining=0;
  function store() {
    const moves = history.map(h=>h.id);
    save(bookmark, phase==='won' || !moves.length && index===lastOpen() && !rescue ?
      null : {index, rescue, moves});
  }
  function controls() {
    return page.folds.map((fold,i)=>{
      const closed = !!(state.mask & (1<<i)), occupied = P.onStrip(fold,state.pos);
      const verb=tr(closed?'unfold':'fold');
      return {closed, occupied, verb, label:verb+' '+letter(i), enabled:phase==='idle'&&!occupied};
    });
  }
  function status(c) {
    if (phase==='won') return tr('won');
    if (phase==='walking' || phase==='folding') return note || tr(phase);
    if (hint===-1) return tr('retrace');
    if (hint!==null) return tr('clue',{verb:c[hint].verb,id:letter(hint)});
    if (note) return note;
    if (page.key && !state.key && !P.solve(page,state)) return tr('missKey');
    const stop=P.ahead(page,state)?.stop;
    if (stop && stop!=='lock') return tr('bridge',{verb:tr(stop.need?'fold':'unfold'),id:stop.letters.toUpperCase()});
    if (rescue && !state.cat) return P.solve(page,state,true) ? tr('nook',{id:page.nook.letters.split('').join(' + ')}) : tr('missCat');
    if (index===0) return tr('first');
    if (index===1 && state.mask) return tr('open');
    if (!history.length && page.key) return tr('key');
    if (index===5 && state.pos==='10') return tr('pair');
    if (index===2 && !history.length) return tr('relay');
    return tr('stuck');
  }
  function paint(fresh=false) {
    const c=controls(), model={...state,phase,hint,controls:c};
    if (fresh) map.start(page,index,model);
    else map.render(model);
    $('pages').textContent=(index+1)+' / '+pages.length+' ▾';
    $('pages').setAttribute('aria-label',tr('pages')+' · '+tr('page',{n:index+1,total:pages.length}));
    $('name').textContent=tr('p'+(index+1));
    $('moves').textContent=tr('moves',{n:history.length});
    for (const [m,id] of ['homeGoal','catGoal'].entries()) {
      const b=$(id), record=m?found[index]:best[index], goal=par[index][m];
      b.textContent=tr(m?'friend':'home')+' '+goal+(m && state.cat?' ✓':record===goal?' ★':'');
      b.setAttribute('aria-pressed',String(!!m===rescue));
      b.title=tr('target',{n:goal,b:record||'–'});
      b.setAttribute('aria-label',b.textContent+' · '+b.title);
    }
    buttons.forEach(({button,label},i)=>{
      button.disabled=phase!=='idle';
      button.setAttribute('aria-pressed',String(c[i].closed));
      button.setAttribute('aria-disabled',String(!c[i].enabled));
      button.setAttribute('aria-label',c[i].label+(c[i].occupied?' · '+tr('safe'):''));
      button.title=c[i].occupied?tr('safe'):c[i].label;
      button.classList.toggle('hinted',i===hint);
      label.textContent=c[i].verb;
    });
    $('undo').disabled=!history.length;
    $('undo').classList.toggle('hinted',hint===-1);
    $('hint').disabled=phase!=='idle';
    const message=status(c);
    if ($('message').textContent!==message) $('message').textContent=message;
  }
  function schedule(ms) {
    clearTimeout(timer);
    remaining=ms;
    timer=null;
    if (modal || document.hidden || phase==='idle' || phase==='won') return;
    deadline=performance.now()+remaining;
    timer=setTimeout(advance,remaining);
  }
  function pause() {
    stopPreview();
    map.freeze(true);
    if (timer!=null) {
      remaining=Math.max(0,deadline-performance.now());
      clearTimeout(timer);
      timer=null;
    }
    $('map').getAnimations({subtree:true}).forEach(a=>a.pause());
  }
  function resume() {
    if (modal || document.hidden) return;
    map.freeze(false);
    $('map').getAnimations({subtree:true}).forEach(a=>{if(a.playState==='paused')a.play();});
    schedule(remaining);
  }
  function advance() {
    timer=null;
    note='';
    if (pending.length) {
      const before=state;
      state=pending.shift();
      phase='walking';
      if (!before.key && state.key) note=tr('gotKey');
      if (!before.cat && state.cat) { note=tr('together',{name:cats.names[index]}); map.pet(); }
      paint();
      schedule(reduce.matches?30:note?470:285);
    } else if (state.pos===page.goal) {
      phase='won';
      mergeScores();
      best[index]=min(best[index],history.length);
      if (state.cat) found[index]=min(found[index],history.length);
      save(records,best);
      save(album,found);
      store();
      paint();
      openDialog('win');
    } else {
      phase='idle';
      if (queued != null) {
        const id=queued;
        queued=null;
        toggle(id);
      } else paint();
    }
  }
  // A long press projects the route on a temporary copy. No journal
  // entries, pickups or scores change until a tap or a two-fold release.
  let hold=null, queued=null;
  function secondFold(id) {
    if (!hold?.shown || id === hold.over) return;
    hold.over=id;
    buttons.forEach(({button})=>button.classList.remove('relay'));
    const pair=P.relay(page,state,hold.id,id);
    hold.next=pair ? id : null;
    const trail=pair ? pair.two : hold.trail;
    map.render({...trail.at(-1),phase:'preview',trail,
      controls:controls().map(c=>({...c,enabled:false})),hint:hold.next ?? hold.id});
    if (pair) {
      buttons[id].button.classList.add('relay');
      $('message').textContent=letter(hold.id)+' → '+letter(id)+' · '+tr('release');
    } else $('message').textContent=id>=0 && id!==hold.id ? tr('singleOnly') : tr('preview',{id:letter(hold.id)});
  }
  const foldAt=e=>buttons.findIndex(({button})=>button.contains(document.elementFromPoint(e.clientX,e.clientY)));
  window.addEventListener('pointermove',e=>{
    if (hold?.shown && hold.pointer===e.pointerId) secondFold(foldAt(e));
  });
  function chain(active) {
    if (active.next==null || modal || phase!=='idle') return;
    toggle(active.id);
    if (phase==='folding') queued=active.next;
  }
  function stopPreview(event) {
    if(!hold || event?.pointerId!=null && event.pointerId!==hold.pointer) return;
    const active=hold;
    clearTimeout(active.timer);
    hold=null;
    if(active.shown) {
      active.button.classList.remove('previewing');
      buttons.forEach(({button})=>button.classList.remove('relay'));
      paint();
      if (active.next!=null && event?.type==='pointerup' && foldAt(event)===active.next) chain(active);
    }
  }
  function bindPreview(button,id) {
    let suppress=false;
    button.oncontextmenu=e=>e.preventDefault();
    const begin=pointer=>{
      if(modal || phase!=='idle')return;
      stopPreview();
      suppress=false;
      if(P.onStrip(page.folds[id],state.pos))return;
      const timer=setTimeout(()=>{
        const frames=P.turn(page,state,id);
        if(!frames || modal || phase!=='idle')return;
        hold.shown=suppress=true;
        hold.trail=frames;
        button.classList.add('previewing');
        map.render({...frames.at(-1), phase:'preview', trail:frames,
          controls:controls().map(c=>({...c,enabled:false})),hint:id});
        $('message').textContent=tr('preview',{id:letter(id)});
      },390);
      hold={timer,button,pointer,id};
    };
    button.onpointerdown=e=>{
      if(e.button===0 && e.isPrimary)begin(e.pointerId);
    };
    // Let focused keys preview the same route as a finger. Holding Enter
    // should never refold a strip when the next animation finishes.
    button.onkeydown=e=>{
      if(e.repeat && (e.key==='Enter' || e.code==='Space'))e.preventDefault();
      if(e.repeat || e.code!=='Space' || e.ctrlKey || e.metaKey || e.altKey || hold)return;
      if(P.onStrip(page.folds[id],state.pos))return;
      e.preventDefault();
      begin('keyboard');
    };
    button.onkeyup=e=>{
      if(e.code!=='Space' || hold?.button!==button || hold.pointer!=='keyboard')return;
      e.preventDefault();
      const active=hold;
      stopPreview();
      if(!active.shown)toggle(id);
      else chain(active);
    };
    button.addEventListener('blur',()=>{
      if(hold?.button===button && hold.pointer==='keyboard')stopPreview();
    });
    button.onclick=e=>{
      if(e.detail && suppress){suppress=false;return;}
      toggle(id);
    };
  }
  for(const event of ['pointerup','pointercancel','blur']) window.addEventListener(event,stopPreview);
  function toggle(id) {
    stopPreview();
    if (modal || phase!=='idle' || !page.folds[id]) return;
    const frames=P.turn(page,state,id);
    if (!frames) {
      hint=null;
      note=tr('safe');
      map.pet();
      paint();
      return;
    }
    history.push({state,id});
    const before=state;
    state=frames.shift();
    pending=frames;
    hint=null;
    note=!before.cat && state.cat?tr('together',{name:cats.names[index]}):'';
    if (note) map.pet();
    phase='folding';
    paint();
    store();
    schedule(reduce.matches?45:315);
  }
  function undo() {
    queued=null;
    stopPreview();
    if (!history.length) return;
    clearTimeout(timer);
    timer=null;
    state=history.pop().state;
    pending=[];
    phase='idle';
    hint=null;
    note='';
    paint();
    store();
  }
  function start(n,moves=[],mode=false) {
    clearTimeout(timer);
    timer=null;
    stopPreview();
    queued=null;
    index=n;
    page=pages[n];
    rescue=mode;
    history=[];
    pending=P.enter(page);
    state=pending.shift();
    hint=null;
    note='';
    if (moves.length) {
      state=pending.at(-1)||state;
      pending=[];
      for (const id of moves) {
        const frames=Number.isInteger(id) && P.turn(page,state,id);
        if (!frames) return start(n);
        history.push({state,id});
        state=frames.at(-1);
      }
    }
    phase=pending.length || state.pos===page.goal?'walking':'idle';
    buttons=page.folds.map((_,i)=>{
      const button=document.createElement('button'), mark=document.createElement('span'), label=document.createElement('span');
      button.className='fold tone-'+i;
      mark.className='mark';
      mark.textContent=letter(i);
      button.append(mark,label);
      bindPreview(button,i);
      const highlight=on=>$('map').querySelector('[data-crease="'+i+'"]')?.classList.toggle('hover',on);
      button.onpointerenter=button.onfocus=()=>highlight(true);
      button.onpointerleave=button.onblur=()=>highlight(false);
      return {button,label};
    });
    $('folds').replaceChildren(...buttons.map(b=>b.button));
    paint(true);
    store();
    schedule(reduce.matches?30:210);
  }
  function turnPage(n,mode=false) {
    closeDialog();
    start(n,[],mode);
    if(!reduce.matches) $('board').animate([
      {transform:'perspective(850px) rotateY(-18deg)',transformOrigin:'left center',opacity:.35},
      {transform:'perspective(850px) rotateY(1deg)',transformOrigin:'left center',opacity:1,offset:.82},
      {transform:'none',transformOrigin:'left center'}
    ],{duration:375,easing:'ease-out'});
  }
  function closeDialog() {
    modal='';
    dialog.close();
    resume();
  }
  function drawDialog() {
    const body=$('modalBody'), actions=$('modalActions');
    body.replaceChildren();
    actions.replaceChildren();
    dialog.dataset.kind=modal;
    const paragraph=(text,cls='')=>{
      const p=document.createElement('p');
      p.className=cls;
      p.textContent=text;
      body.append(p);
      return p;
    };
    const action=(key,fn)=>{
      const b=document.createElement('button');
      b.textContent=tr(key);
      b.onclick=fn;
      actions.append(b);
    };
    if (modal==='help' || modal==='pause') {
      $('modalTitle').textContent=tr(modal);
      if (modal==='help') {
        for (const k of ['guide','hold','relay','targets','find','mechanics','keys']) paragraph(tr(k));
      } else {
        body.innerHTML=cats.stamp(index,true);
        paragraph(tr('p'+(index+1))+' · '+tr('moves',{n:history.length}));
        paragraph(tr('target',{n:par[index][+rescue],b:(rescue?found:best)[index]||'–'}));
      }
      action(modal==='help'?'close':'resume',closeDialog);
    } else if (modal==='pages') {
      $('modalTitle').textContent=tr('pages');
      const total=found.filter(Boolean).length, stars=par.reduce((sum,[a,b],i)=>sum+(best[i]===a)+(found[i]===b),0);
      paragraph(tr('collection',{n:total,s:stars}));
      const grid=document.createElement('div');
      grid.className='page-grid';
      pages.forEach((_,n)=>{
        const b=document.createElement('button');
        b.className='page-pick';
        b.disabled=!window.BooplandFeed && n>lastOpen();
        const linked=best[n]!=null, marks=(best[n]===par[n][0]?'★':'')+(found[n]===par[n][1]?'★':'');
        b.innerHTML=(found[n]?cats.stamp(n):'<span class="unknown">'+(b.disabled?'–':linked?'✓':'?')+'</span>')+'<span>'+(n+1)+marks+'</span>';
        b.title=tr('p'+(n+1))+' · '+tr('home')+' '+(best[n]||'–')+' / '+par[n][0]+' · '+tr('friend')+' '+(found[n]||'–')+' / '+par[n][1]+(found[n]?' · '+cats.names[n]:'');
        b.setAttribute('aria-label',tr('page',{n:n+1,total:pages.length})+' · '+b.title);
        if(n===index)b.setAttribute('aria-current','page');
        b.onclick=()=>turnPage(n,linked && !found[n]);
        grid.append(b);
      });
      body.append(grid);
      action('close',()=>returnTo==='win'?openDialog('win'):closeDialog());
    } else {
      const final=index===pages.length-1;
      $('modalTitle').textContent=tr(final && best.every(n=>n!=null)?'final':'won');
      if(state.cat) {
        body.innerHTML=cats.scene(index);
        paragraph(tr('together',{name:cats.names[index]}),'earned');
      } else paragraph(tr('missed',{id:page.nook.letters.split('').join(' + ')}));
      paragraph(tr('moves',{n:history.length})+' · '+tr('home')+' '+(best[index]||'–')+'/'+par[index][0]+(best[index]===par[index][0]?' ★':'')+' · '+tr('friend')+' '+(found[index]||'–')+'/'+par[index][1]+(found[index]===par[index][1]?' ★':''),'result');
      if(history.length===par[index][+state.cat]) paragraph(tr('perfect'),'earned');
      if(final) paragraph(tr('collection',{n:found.filter(Boolean).length,s:par.reduce((sum,[a,b],n)=>sum+(best[n]===a)+(found[n]===b),0)}));
      action(final?'album':'next',()=>final?openDialog('pages'):turnPage(index+1,rescue));
      action('again',()=>turnPage(index,rescue));
      if(!state.cat) action('seek',()=>turnPage(index,true));
      if(!final) action('pages',()=>openDialog('pages'));
    }
    if(volatile) paragraph(tr('memory'),'offline');
  }
  function openDialog(kind) {
    pause();
    returnTo=modal;
    modal=kind;
    drawDialog();
    if (!dialog.open) dialog.showModal();
    $('modalActions').firstElementChild?.focus({preventScroll:true});
    $('modalBody').scrollTop=0;
    if(kind==='pages' && index>11) $('modalBody').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  }
  dialog.oncancel=e=>{
    e.preventDefault();
    if(modal==='pages' && returnTo==='win') openDialog('win');
    else if(modal!=='win') closeDialog();
  };
  $('help').onclick=()=>openDialog('help');
  $('pause').onclick=()=>openDialog('pause');
  $('pages').onclick=()=>openDialog('pages');
  $('reset').onclick=()=>start(index,[],rescue);
  $('undo').onclick=undo;
  $('actor').onclick=()=>{ if(!modal)map.pet(); };
  $('hint').onclick=()=>{
    if (phase!=='idle') return;
    stopPreview();
    hint=P.solve(page,state,rescue)?.[0]??-1;
    paint();
  };
  ['homeGoal','catGoal'].forEach((id,i)=>$(id).onclick=()=>{
    stopPreview();
    rescue=!!i;
    hint=null;
    note='';
    paint();
    store();
  });
  window.addEventListener('keydown',e=>{
    if(modal || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    if(/^[1234]$/.test(e.key)){
      if(hold?.shown && hold.pointer==='keyboard')secondFold(Number(e.key)-1);
      else toggle(Number(e.key)-1);
    }
    if(e.key.toLowerCase()==='z')undo();
    if(e.key==='Escape'){e.preventDefault();openDialog('pause');}
  });
  window.addEventListener('boopland:languagechange',()=>{stopPreview();note='';paint();if(modal)drawDialog();});
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',resume);
  mergeScores();
  const saved=read(bookmark);
  if(saved && Number.isInteger(saved.index) && saved.index>=0 && saved.index<=lastOpen() &&
    Array.isArray(saved.moves) && saved.moves.length<=4096 && typeof saved.rescue==='boolean') start(saved.index,saved.moves,saved.rescue);
  else start(window.BooplandFeed?.pick(pages.length) ?? lastOpen());
})();
