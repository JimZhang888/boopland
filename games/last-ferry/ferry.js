(() => {
  'use strict';

  const { levels, items, newGame, weight, dock, sail, undo, shortest } = FerryPuzzles;
  const t = (key, values) => BooplandI18n.t('last-ferry.' + key, values);
  const byId = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const svgNS = 'http://www.w3.org/2000/svg';
  const dialog = byId('dialog');
  const vessel = byId('vessel');
  const text = (id, value) => { byId(id).textContent = value; };
  const joinNames = ids => ids.map(id => t(id)).join(' · ');

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function icon(id, className = 'icon') {
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', className);
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(svgNS, 'use');
    use.setAttribute('href', '#glyph-' + id);
    svg.append(use);
    return svg;
  }

  const illustration = id => 'art/' + (id === 'boat' ? 'boat' : 'ink-' + id) + '.webp';

  function portrait(id) {
    const image = element('img', 'portrait');
    image.src = illustration(id);
    image.alt = '';
    return image;
  }

  function renderBanks() {
    const focused = document.activeElement?.dataset.bit;
    const lists = [byId('west-list'), byId('east-list')];
    lists.forEach((list, i) => {
      list.replaceChildren();
      list.closest('.bank').classList.toggle('current', !moving && Number(!state.eastbound) === i);
    });
    level().pieces.forEach((id, i) => {
      const bit = 1 << i;
      const source = moving ? state.history.at(-1) : state;
      const onEast = Boolean(source.east & bit);
      const pilot = Boolean(P.pilots(level(),source) & bit);
      const ticket = element('button', 'ticket');
      if (moving & bit) ticket.classList.add('in-boat');
      ticket.type = 'button';
      ticket.dataset.bit = bit;
      ticket.disabled = Boolean(moving) || !path || complete() || !(dock(level(), state) & bit);
      ticket.setAttribute('aria-pressed', Boolean(state.selected & bit));
      ticket.setAttribute('aria-label', t('ticket', { who: t(id), w: items[id].weight, bank: t(onEast ? 'east' : 'west') }) + (pilot ? ' · ' + t('pilotTag') : ''));
      ticket.append(portrait(id), element('span', 'person-name', t(id)),
        element('span', 'person-weight', items[id].weight + ' kg'), icon('check', 'tick'));
      if (pilot) ticket.append(icon('oar', 'row-icon'));
      lists[Number(onEast)].append(ticket);
    });
    // Leave room for larger portraits when the banks need fewer rows.
    const rows = lists.reduce((n, list) => n + Math.ceil(list.childElementCount / 3), 0);
    document.querySelector('.banks').dataset.rows = rows;
    for (const list of lists) {
      if (!list.childElementCount) list.append(element('div', 'empty', t('vacant')));
    }
    if (focused) document.querySelector('.ticket[data-bit="' + focused + '"]:not(:disabled)')?.focus({ preventScroll: true });
  }

  // The puzzle state already points to the next departure during a crossing.
  const facingWest = () => moving ? state.eastbound : !state.eastbound;

  function drawBoat() {
    vessel.classList.toggle('east', !state.eastbound);
    byId('orientation').classList.toggle('facing-west', facingWest());
    byId('west-sign').classList.toggle('active', !moving && state.eastbound);
    byId('east-sign').classList.toggle('active', !moving && !state.eastbound);
    const manifest = moving || state.selected;
    const passengers = level().pieces.filter((id, i) => manifest & (1 << i));
    const group = byId('aboard');
    group.replaceChildren();
    const course = byId('course');
    course.classList.toggle('return', !state.eastbound);
    course.classList.toggle('hidden', Boolean(moving) || complete());

    if (!passengers.length) return;
    // The first available pilot sits by the oar. Even an overweight
    // preview must fit between the lantern and the rope at the bow.
    const pilot = passengers.findIndex(id => P.pilots(level(),moving ? state.history.at(-1) : state) & (1<<level().pieces.indexOf(id)));
    if (pilot > 0) passengers.unshift(...passengers.splice(pilot, 1));
    const seat = Math.min(112, 236 / passengers.length);
    passengers.forEach((id, i) => {
      const size = items[id].cargo ? seat * .72 : seat;
      const center = (i - (passengers.length - 1) / 2) * seat;
      const image = document.createElementNS(svgNS, 'image');
      image.dataset.id=id;
      image.setAttribute('href', illustration(id));
      image.setAttribute('x', center - size / 2);
      image.setAttribute('y', -8 - size);
      image.setAttribute('width', size);
      image.setAttribute('height', size);
      image.setAttribute('preserveAspectRatio', 'xMidYMax meet');
      group.append(image);
    });
  }

  // Keep the ferry and both jetties visible when a wide phone leaves little room for sky.
  const map = document.querySelector('.map');
  function frameMap() {
    const { width, height } = map.getBoundingClientRect();
    if (!width || !height) return;
    const viewHeight = Math.max(196, Math.min(472, 840 * height / width));
    const top = Math.min(472 - viewHeight, Math.max(0, 289 - viewHeight / 2));
    map.setAttribute('viewBox', '0 ' + top + ' 840 ' + viewHeight);
    // Keep both labels anchored above the piers as the sky is cropped.
    const scale = Math.min(width / 840, height / viewHeight);
    const signY = Math.max(23, (height - viewHeight * scale) / 2 + (228 - top) * scale);
    map.parentElement.style.setProperty('--sign-y', signY + 'px');
  }
  new ResizeObserver(frameMap).observe(map);

  const P=FerryPuzzles, book=FerryJournal;
  let page=book.page(window.BooplandFeed?.pick(levels.length) ?? book.current), state=page.s;
  let moving=0, timer=0, due=0, remaining=0, panel='', alert='', clue=false;
  let path, recovery=0, paused=[];
  let draft=[], queue=[];
  const level=()=>page.l;
  const complete=()=>state.east===level().all;
  const daily=()=>typeof page.id==='string';
  const title=p=>typeof p.id==='string' ? t('daily') : t('l'+(p.id+1));
  const gold=p=>p.best===p.par && p.oil===p.minimum;
  const label=(el,str)=>{ el.title=str; el.setAttribute('aria-label',str); };
  const span=(cls,txt)=>element('span',cls,txt);
  const members=mask=>level().pieces.filter((_,i)=>mask & (1<<i));
  const words=(ids,bank)=>({a:t(ids[0]),b:t(ids[1]),c:ids[2]?t(ids[2]):'',bank:t(bank || 'west')});
  const motion=matchMedia('(prefers-reduced-motion: reduce)');

  function plan() {
    path=shortest(level(),state);
    recovery=0;
    if (!path) {
      for (let i=state.turn-1; i>=0; i--) {
        if (shortest(level(),state.history[i])) { recovery=state.turn-i; break; }
      }
    }
  }

  function diagram(r) {
    const line=span('diagram');
    const [a,b,c]=r.ids;
    const face=id=>{
      const img=portrait(id);
      img.alt=t(id);
      img.title=t(id);
      return img;
    };
    line.append(face(a));
    if (r.kind==='alone') line.append(span('cross','×'),face(b));
    if (r.kind==='watch') line.append('→',face(b),'/',face(c));
    if (r.kind==='guard') line.append('+',face(b),'→',face(c));
    label(line,t(r.kind+'Rule',words(r.ids)));
    return line;
  }

  function notice(s,problem) {
    const l=level(), limits=byId('limits'), pilots=byId('pilots'), pairs=byId('pairs');
    const caption=(id,key)=>{
      const node=span('caption',t(key));
      node.prepend(icon(id));
      return node;
    };
    limits.replaceChildren(caption('weight',l.tides.length>1?'tide':'capacity'));
    if (l.tides.length===1) limits.append(span('value',l.capacity+' kg'));
    else {
      const line=span('tide');
      for(let i=0; i<l.tides.length; i++) {
        const cap=l.tides[(i+s.turn)%l.tides.length];
        const mark=span('',cap);
        mark.style.setProperty('--high', (cap-60)/100*75+'%');
        line.append(mark);
      }
      limits.append(line);
    }
    pilots.replaceChildren(caption('oar','pilots'));
    const crew=(ids,dir)=>{
      const line=span('crew'+(!dir || dir===(s.eastbound?'→':'←')?' active':''));
      if (dir) line.append(dir);
      if (!dir && l.pilots===l.people) line.append(t('anyone'));
      else for(const id of ids) {
        const face=portrait(id);
        face.alt=t(id);
        face.title=t(id);
        line.append(face);
      }
      pilots.append(line);
    };
    if (l.pilots===l.returnPilots) crew(l.rowers,'');
    else {crew(l.rowers,'→');crew(l.returns,'←');}
    pairs.replaceChildren(caption('pair',l.rules.some(r=>r.kind!=='alone')?'shore':'pairs'));
    if (!l.rules.length) pairs.append(span('value',t('none')));
    for (const r of l.rules) {
      const line=diagram(r);
      if(problem?.pair===r.ids) line.classList.add('danger');
      pairs.append(line);
    }
    const describe=l.rules.map(r=>t(r.kind+'Rule',words(r.ids))).join(' ');
    label(byId('rules'),[t('help'),t('capacity'),P.limit(l,s)+' kg',t('pilots'),joinNames(members(P.pilots(l,s))),describe].join(' · '));
  }

  function status(problem) {
    if (moving) return t('rowing');
    if (complete()) return t('arrived');
    if (!path) return t('blocked',{n:recovery});
    if (alert) return t(alert);
    if (problem) return t(problem.error,problem.pair?words(problem.pair,problem.bank):problem);
    if (clue) return t('clue',{n:path.length});
    if (state.selected) return t('selected',{n:members(state.selected).length});
    if (!state.eastbound) return t('selectEast');
    if (!state.turn && page.id===0) return t('first');
    if (!state.turn && level().rules.length) {
      const r=level().rules[0];
      return t(r.kind+'Rule',words(r.ids));
    }
    if (level().tides.length>1) return t('forecast',{n:level().tides[(state.turn+1)%level().tides.length]});
    return t('selectWest');
  }

  function render() {
    const l=level(), s=moving?state.history.at(-1):state;
    const manifest=moving || state.selected;
    const check=manifest && !moving && path && P.inspect(l,state,manifest);
    const problem=check?.error ? check : null;
    const preview=!!check && !problem && check.east!==l.all;
    byId('plan').hidden=!preview;
    byId('arrival').hidden=preview;
    text('chart-number',daily()?'☼':pad(page.id+1));
    text('stage-label',daily()?page.id:t('stage',{n:page.id+1}));
    text('place',title(page));
    text('trips',pad(state.turn));
    text('par',pad(page.par));
    byId('log').classList.toggle('used',!!state.assisted);
    byId('daily').classList.toggle('today',daily());
    byId('arrival').querySelector('span').textContent=members(s.east).length+' / '+l.pieces.length;
    notice(s,problem);
    renderBanks();
    drawBoat();
    vessel.classList.toggle('underway',!!moving);
    const mass=weight(l,manifest), cap=P.limit(l,s);
    text('load',mass);
    text('max-load',cap);
    const fuel=byId('fuel');
    fuel.replaceChildren();
    if(l.oil) {
      fuel.append(icon('oil'),String(l.oil-s.spent),span('fee',manifest?' −'+P.cost(l,s,manifest):' / '+l.oil));
      label(fuel,t('oil')+' · '+(l.oil-s.spent)+' / '+l.oil);
    }
    document.querySelector('.dispatch').classList.toggle('overload',mass>cap);
    document.querySelector('.gauge i').style.width=Math.min(100,100*mass/cap)+'%';
    document.querySelector('.feedback').classList.toggle('error',!!(problem || alert || !path));
    text('message',status(problem));
    const hint=byId('quality-hint');
    hint.disabled=!!moving || complete();
    hint.classList.toggle('rescue',!path);
    hint.querySelector('span').textContent=t(!path?'rescue':'hint');
    label(hint,t(!path?'rescue':'hintHelp'));
    hint.querySelector('use').setAttribute('href',!path?'#glyph-undo':'#glyph-hint');
    byId('undo').disabled=!state.turn;
    const show=!moving && complete();
    text('sail-text',t(show?'view':facingWest()?'back':'out'));
    byId('sail').disabled=!!moving || !path;
    byId('sail').classList.toggle('stranded',!path);
    byId('sail').classList.toggle('returning',!show && facingWest());
    byId('sail').classList.toggle('caution',!!problem);
    document.querySelector('.folio').classList.toggle('assisted',!!state.assisted);
  }

  function save() { book.save(page.id); }
  function stopMotion() {
    clearTimeout(timer);
    paused.forEach(a=>a.play());
    paused=[];
    timer=moving=remaining=0;
  }
  function land() {
    stopMotion();
    render();
    if(queue.length&&path&&!complete()){
      state.selected=queue.shift();
      embark();
      return;
    }
    queue=[];
    if (complete()) {
      openPanel('win');
    } else if (!motion.matches) {
      document.querySelectorAll('.current .ticket').forEach(card=>{
        if (Number(card.dataset.bit) & state.history.at(-1).selected)
          card.animate([{transform:'translateY(-6px)',backgroundColor:'#f7d69b'},{}],{duration:520});
      });
    }
  }
  function resume() {
    paused.forEach(a=>a.play());
    paused=[];
    if (moving && !timer && !document.hidden && !dialog.open) {
      due=performance.now()+remaining;
      timer=setTimeout(land,remaining);
    }
  }
  function freeze() {
    if (timer) {
      clearTimeout(timer);
      remaining=Math.max(0,due-performance.now());
      timer=0;
    }
    if (!paused.length) {
      paused=byId('vessel').closest('.map').getAnimations({subtree:true});
      paused.forEach(a=>a.pause());
    }
  }
  function embark(nextSelection=0) {
    if (moving || dialog.open || !path) return;
    if (complete()) return openPanel('routes');
    const group=state.selected;
    const result=sail(level(),state);
    if (result.error) {
      if (!group) alert='empty';
      render();
      if (!motion.matches) byId('message').animate([{transform:'translateX(5px)'},{transform:'translateX(-4px)'},{}],{duration:220});
      return;
    }
    alert=''; clue=false; moving=group;
    state.selected=nextSelection;
    if (complete()) book.finish(page);
    save();
    plan();
    render();
    remaining=motion.matches?0:610;
    resume();
  }

  function changed() {
    queue=[];
    stopMotion();
    clue=false; alert='';
    plan(); save(); render();
    if (dialog.open) dialog.close();
  }
  function rewind(n=1) {
    if (!state.turn) return;
    while(n-->0 && state.turn) undo(state);
    changed();
  }
  function go(id,reset=false) {
    page=book.page(id);
    if(reset || page.s.east===page.l.all) page.s=newGame();
    state=page.s;
    changed();
  }
  function suggest() {
    if (moving || complete() || dialog.open) return;
    if (!path) return rewind(recovery);
    state.selected=path[0];
    state.assisted=clue=true;
    alert='';
    save(); render();
  }

  const body=byId('dialog-body');
  function action(key,fn,primary=false) {
    const btn=element('button','dialog-action '+(primary?'primary':'secondary'),t(key));
    btn.dataset.action=key;
    btn.onclick=fn;
    body.append(btn);
    return btn;
  }
  function note(str) { body.append(element('p','',str)); }
  const retry=()=>go(page.id,true);
  function ruleHelp() {
    const l=level();
    note(t('helpGoal'));
    note(t('helpBoat'));
    const entry=(graphic,copy)=>{
      const row=element('div','example');
      row.append(graphic,span('',copy));
      body.append(row);
    };
    entry(icon('oar'),['→ '+joinNames(l.rowers),'← '+joinNames(l.returns)].join('     '));
    if(l.tides.length>1) entry(span('sample',l.tides.join(' › ')),t('helpTide'));
    if(l.oil) entry(icon('oil'),t('helpOil'));
    if(l.rules.length) {
      note(t('both'));
      for(const r of l.rules) entry(diagram(r),t(r.kind+'Rule',words(r.ids)));
    }
    note(t('hintHelp'));
    action('restart',retry);
  }
  function routeButton(p) {
    const btn=element('button');
    const day=typeof p.id==='string';
    btn.dataset.level=day?'daily':p.id;
    const meta=element('div');
    let extra=t('par')+' '+p.par;
    if (p.best) extra+=' · '+t('best')+' '+p.best;
    else if (p.helped) extra+=' · '+t('assisted');
    if (p.s.turn && p.s.east!==p.l.all) extra+=' · ⟳ '+p.s.turn;
    meta.append(span('',title(p)),element('small','',extra));
    btn.append(day?icon('day'):element('b','',pad(p.id+1)),meta);
    if (p.id===page.id) btn.setAttribute('aria-current','step');
    if (gold(p)) btn.append(span('seal','★'));
    else if (p.best) btn.append(icon('check'));
    btn.onclick=()=>go(p.id);
    return btn;
  }
  function routes() {
    const total=book.main.filter(p=>p.best).length;
    const stars=book.main.filter(gold).length;
    const summary=element('div','summary');
    summary.append(span('',t('stamp')+'  '+total+'/30'),span('','★ '+stars+'/30'));
    body.append(summary);
    note(t('medal'));
    const day=book.page(book.today());
    const top=element('div','route-list today-row');
    top.append(routeButton(day),span('date',day.id));
    body.append(top);
    for(let i=0; i<5; i++) {
      const group=book.main.slice(6*i,6*i+6);
      const chapter=element('h3','chapter',t('ch'+i)+'   ·   '+group.filter(gold).length+' / 6');
      const list=element('div','route-list');
      group.forEach(p=>list.append(routeButton(p)));
      body.append(chapter,list);
    }
  }
  function historyRows(s,editable,schedule=false) {
    const list=element('div','ledger');
    const l=level();
    for(const h of s.history) {
      const line=element(editable || schedule?'button':'div','leg');
      const crew=span('crew');
      const names=members(h.selected);
      const stats=weight(l,h.selected)+' / '+P.limit(l,h)+' kg';
      for(const id of names) crew.append(portrait(id));
      line.append(span('',pad(h.turn+1)+(h.eastbound?' →':' ←')),crew,span('',stats));
      if (l.oil) line.append(span('','−'+P.cost(l,h,h.selected)));
      if (editable) {
        line.append(icon('undo'));
        line.onclick=()=>rewind(state.turn-h.turn);
      } else if (schedule) {
        line.append(icon('arrow'));
        line.onclick=()=>{
          if(panel==='draft'){
            draft.push(h.selected);
            openPanel('draft');
            return;
          }
          dialog.close();
          embark(h.selected);
        };
      }
      label(line,(h.turn+1)+' · '+t(h.eastbound?'out':'back')+' · '+joinNames(names)+' · '+stats+(l.oil?' · '+t('oil')+' −'+P.cost(l,h,h.selected):'')+(editable?' · '+t('undo'):''));
      list.append(line);
    }
    body.append(list);
  }
  function preview() {
    const l=level(), batching=panel==='draft';
    const next=batching?P.draft(l,state,draft):P.inspect(l,state,state.selected);
    if(!next)return;
    const choices=[];
    const bank=dock(l,next);
    for(let m=bank;m;m=(m-1)&bank) {
      if (!P.inspect(l,next,m).error) choices.push({...next,selected:m});
    }
    choices.sort((a,b)=>weight(l,a.selected)-weight(l,b.selected));
    if(batching){
      historyRows(next,false);
      if(l.oil)note(t('oil')+' '+(l.oil-state.spent)+' → '+(l.oil-next.spent));
      const done=next.east===l.all;
      if(done)note('✓ '+t('arrived'));
      const launch=action('dispatch',()=>{
        if(!P.draft(l,state,draft))return;
        queue=draft.slice(1);
        dialog.close();
        embark();
      },true);
      launch.textContent+=' · '+draft.length;
      action('undo',()=>{
        if(draft.length===1){openPanel('plan');return;}
        draft.pop();
        openPanel('draft');
      });
      if(!done&&draft.length<5){
        note(choices.length?'+ '+t(next.eastbound?'out':'back')+' · '+P.limit(l,next)+' kg':t('stranded'));
        if(choices.length)historyRows({history:choices},false,true);
      }
      return;
    }
    note(t('now')+' · '+joinNames(members(state.selected))+' · '+weight(l,state.selected)+' kg');
    if (l.oil) note(t('oil')+' '+(l.oil-state.spent)+' → '+(l.oil-next.spent));
    if(choices.length)action('draft',()=>{draft=[state.selected];openPanel('draft')});
    note(t(choices.length?'options':'stranded'));
    if(choices.length) historyRows({history:choices},false,true);
    action('backPlan',()=>dialog.close());
  }
  function result() {
    const prize=!state.assisted && state.turn===page.par && state.spent===page.minimum;
    if(prize) body.append(icon('seal','achievement'));
    note(t(state.assisted?'assisted':prize?'perfect':'arrived'));
    const data=element('dl','result');
    for(const [key,n] of [['yourTrips',state.turn],['bestRoute',page.par],['best',page.best || '—']]) {
      const col=element('div');
      col.append(element('dt','',t(key)),element('dd','',n));
      data.append(col);
    }
    body.append(data);
    if(level().oil) note(t('oil')+' '+state.spent+' / '+level().oil+' · ★ '+page.minimum);
    if (!daily() && page.id<levels.length-1) action('next',()=>go(page.id+1),true);
    else action('view',()=>openPanel('routes'),true);
    action('practice',retry);
    action('log',()=>openPanel('log'));
  }
  function panelContent() {
    dialog.dataset.panel=panel;
    body.replaceChildren();
    const mark=dialog.querySelector('.dialog-mark');
    mark.replaceChildren();
    if(panel==='win') {
      for(const id of level().pieces) mark.append(portrait(id));
      text('dialog-title',t(!daily() && book.main.every(p=>p.best)?'finish':'done'));
      result();
    } else if (panel==='plan'||panel==='draft') {
      text('dialog-title',t(panel==='draft'?'draft':'look'));
      preview();
    } else if (panel==='help') {
      mark.append(portrait(level().rowers[0]),icon('arrow'),portrait('boat'),icon('arrow'),icon('east'));
      text('dialog-title',t('help'));
      ruleHelp();
    } else if (panel==='routes') {
      text('dialog-title',t('routes'));
      routes();
    } else if(panel==='pause') {
      mark.append(portrait('boat'));
      text('dialog-title',t('pause'));
      note(title(page)+' · '+t('trips')+' '+state.turn+(state.assisted?' · '+t('assisted'):''));
      action('resume',()=>dialog.close(),true);
      action('restart',retry);
      action('routes',()=>openPanel('routes'));
    } else {
      text('dialog-title',t('log')+' · '+title(page));
      note(t('par')+' '+page.par+(level().oil?'  ·  ★ '+t('oil')+' '+page.minimum:''));
      if (state.assisted) note(t('assisted'));
      if (state.turn) {
        note(t('rewind'));
        historyRows(state,true);
      }
      if (page.moves && !complete()) {
        const details=element('details');
        details.append(element('summary','',t('best')+' · '+page.best));
        historyRows(P.replay(level(),page.moves),false);
        details.append(body.lastChild);
        body.append(details);
      }
      action('restart',retry);
    }
    if (!book.available) note(t('offline'));
  }
  function openPanel(name) {
    freeze();
    panel=name;
    panelContent();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
    if(name==='routes' && page.id>=6) {
      body.querySelector('[aria-current]')?.scrollIntoView({block:'center'});
    }
  }

  document.querySelector('.banks').onclick=event=>{
    const card=event.target.closest('.ticket');
    if (!card || card.disabled || moving || complete() || dialog.open) return;
    const bit=Number(card.dataset.bit);
    state.selected^=bit;
    alert=''; clue=false;
    save(); render();
    if (!motion.matches && state.selected&bit) {
      const passenger=byId('aboard').querySelector('[data-id="'+members(bit)[0]+'"]');
      passenger?.animate([{transform:'translateY(-16px)',opacity:.5},{transform:'translateY(3px)'},{}],{duration:300});
    }
  };
  byId('sail').onclick=()=>embark();
  byId('plan').onclick=()=>openPanel('plan');
  byId('undo').onclick=()=>rewind();
  byId('quality-hint').onclick=suggest;
  byId('daily').onclick=()=>go(book.today());
  byId('atlas').onclick=()=>openPanel('routes');
  byId('pause').onclick=()=>openPanel('pause');
  byId('log').onclick=()=>openPanel('log');
  byId('rules').onclick=byId('help').onclick=()=>openPanel('help');
  byId('close').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    if (dialog.open) return;
    panel='';
    resume();
  };
  window.addEventListener('boopland:languagechange',()=>{
    render();
    if (dialog.open) panelContent();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) freeze();
    else if (!dialog.open) resume();
  });
  // Every move and ticket change is already persisted. A pagehide write
  // from an idle tab could roll back newer progress in another tab.
  window.addEventListener('keydown',e=>{
    if (dialog.open || e.altKey || e.metaKey || e.ctrlKey || e.repeat || window.BooplandLoader) return;
    if (e.key==='Escape') {
      e.preventDefault();
      openPanel('pause');
    }
    if (e.key.toLowerCase()==='z') rewind();
    if (/^[1-6]$/.test(e.key)) document.querySelectorAll('.current .ticket')[Number(e.key)-1]?.click();
  });
  plan();
  render();
})();
