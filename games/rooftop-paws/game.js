(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const t = (key, values) => BooplandI18n.t('rooftop.'+key,values);
  const R = Roof, storeKey = 'boopland.rooftop-paws.1';
  const board = $('board'), sheet = $('sheet'), panel = $('panel');
  const levels = ['easy','normal','hard'];
  const modes = ['ai','duo','puzzle'];
  const skins = ['ginger','blue'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pictures = [
    ...skins.flatMap(name => ['', 'head', 'happy', 'jump'].map(p => name+p)),
    'tile0','tile1','tile2','tile3','tile4','paper'
  ].map(name => {
    const img = new Image();
    img.src = name+'.webp';
    return img.decode ? img.decode() : new Promise((ok,fail)=>{img.onload=ok;img.onerror=fail});
  });
  window.BooplandLoader?.waitFor(Promise.all(pictures));

  const shapes = {
    eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
    left:'M11 5 4 12l7 7M4 12h16',
    right:'M13 5l7 7-7 7M20 12H4',
    down:'M5 9l7 7 7-7',
    close:'M5 5l14 14M19 5 5 19',
    pause:'M8 5v14M16 5v14',
    help:'M21.4 12c0 12.7-18.9 12.5-18.9-.2S21.4-.8 21.4 12ZM9 9a3 3 0 0 1 6 .2c0 2-3 2-3 4.2M12 17v.15',
    bot:'M12 2v4M10.5 2h3M4 11Q3 6 10 6h6q4 0 4 5v5q0 4-5 4H8q-4 0-4-4zM8 11v2m8-2v2m-6 3q2 1 4 0M1.5 12v3m21-3v3',
    duo:'M12 8a4 4 0 1 0-8 0 4 4 0 0 0 8 0ZM2 20q0-6 6-6t6 6zM15 5q5 0 5 4t-5 4M17 15q5 0 5 5h-5',
    book:'M12 6Q7 3 2 5v14q6-2 10 1 4-3 10-1V5q-5-2-10 1v14M5 9l4 .3M15 10l4-.7M5 13l3 .2',
    undo:'M9 5 3 11l6 5M4 11h10q7 0 7 5.5T14 21',
    reset:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',
    bulb:'M8 16C8 13 4 13 5 8 6 0 18 0 19 8c.6 5-4 6-3 8zM9 19h6m-5 3h4M12 16v-5l-2-2m2 2 2-2',
    film:'M3 6q0-2 2-2h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2zM7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4M10.5 9l4 3-4 3z',
    shine:'M7 2l1.6 5L13 9l-4.4 1.6L7 16l-1.4-5L1 9l4.5-2ZM18 12l1.3 3.6L22 17l-2.8 1-1.2 4-1-4-3-1 3-1.3z'
  };
  const icon = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(key==='pause'?3.3:1.9)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+shapes[key]+'"/></svg>';
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
  const paw = '<svg class="paw" aria-hidden="true" viewBox="0 0 36 34" fill="currentColor"><path d="M18 31C13 31 12 34 6 32-1 29 1 23 6 20 10 17 12 12 18 12S25 17 30 20C37 25 35 32 29 33 24 34 23 31 18 31"/><ellipse cx="5" cy="13" rx="4" ry="5.4" transform="rotate(-22 5 13)"/><ellipse cx="13" cy="6" rx="4" ry="5.6"/><ellipse cx="23" cy="6" rx="4" ry="5.6"/><ellipse cx="31" cy="13" rx="4" ry="5.4" transform="rotate(22 31 13)"/></svg>';
  const cracks = '<svg class="fracture" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke-linejoin="round"><path d="M25 0 41 34 29 41 62 63 49 70 64 97M100 31 74 48 66 39 48 54M3 77 20 64 28 71 42 50" stroke="#fff7de" stroke-width="8"/><path d="M25 0 41 34 29 41 62 63 49 70 64 97M100 31 74 48 66 39 48 54M3 77 20 64 28 71 42 50" stroke="#854631" stroke-width="4"/></svg>';

  let saved = true;
  function blank(mode, index=0) {
    return {mode,index,n:8,level:0,human:0,history:[]};
  }
  const puzzles = Endgames.concat(DoubleTiles);
  let showDouble = false;
  const initial = match => match.mode==='puzzle' ? R.make(...puzzles[match.index]) : R.opening(match.n);
  function buildHistory(match) {
    const positions = [initial(match)];
    for (const to of match.history) {
      const p = positions.at(-1);
      if (!R.moves(p).includes(to)) throw Error('invalid history');
      positions.push(R.play(p,to));
    }
    return positions;
  }
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next, other, before) {
      const won = Array.isArray(other.solved) ? other.solved.filter(i => Number.isInteger(i) && puzzles[i]) : [];
      next.solved = [...new Set([...won,...next.solved])];
      for (const m of modes) {
        const incoming = other.slots?.[m];
        if (incoming?.mode === m && JSON.stringify(next.slots[m]) === JSON.stringify(before.slots?.[m] ?? blank(m,0)))
          next.slots[m] = incoming;
      }
    }
  });
  function load() {
    const feedIndex = window.BooplandFeed?.pick(puzzles.length);
    const data = {mode:feedIndex == null ? 'ai' : 'puzzle', solved:[], slots:{}};
    for (const m of modes) data.slots[m] = blank(m,feedIndex ?? 0);
    try {
      const raw = JSON.parse(tabSave.getItem(storeKey));
      if (!raw) return data;
      if (modes.includes(raw.mode)) data.mode = raw.mode;
      if (Array.isArray(raw.solved)) data.solved = [...new Set(raw.solved.filter(i=>Number.isInteger(i) && puzzles[i]))];
      for (const m of modes) {
        const s = raw.slots?.[m];
        if (s?.mode !== m || ![7,8,9].includes(s.n) || !Number.isInteger(s.index) || !puzzles[s.index] ||
            ![0,1,2].includes(s.level) || ![0,1].includes(s.human) || (m==='puzzle' && s.human!==0) ||
            !Array.isArray(s.history) || s.history.length > 80) continue;
        try {buildHistory(s);data.slots[m]=s} catch { /* Discard an invalid slot only. */ }
      }
    } catch { /* Storage may be unavailable. */ }
    return data;
  }
  const data = load();
  let match = data.slots[data.mode], positions = buildHistory(match);
  let reviewing = false, cursor = match.history.length;
  let selected = null, suggested = false, press = null, error = false;
  let aiming = false, forecast = null, mistake = null;
  const arrows=['↑','→','↓','←'];
  const rayIndex=(p,to)=>p.rays[p.cats[p.turn]].findIndex(ray=>ray.includes(to));
  const notation=(p,to)=>arrows[rayIndex(p,to)]+R.path(p,to).length;
  const symbol=k=>k?'◆':'●';
  const distanceButtons=[...$('aim').querySelectorAll('[data-distance]')];
  let timeout, warning, moving = false, currentSheet = '', draft, padActive = false;
  const state = () => positions[cursor];
  const over = () => !R.moves(state()).length;
  const human = turn => match.mode==='duo' || match.human===turn;
  const canPlay = () => !sheet.open && (!reviewing || aiming) && !moving && !over() && human(state().turn);
  const portrait = i => t(skins[i]);
  function save() {
    try {
      tabSave.setItem(storeKey,JSON.stringify(data));
      saved = true;
    } catch {saved=false}
  }
  function fit() {
    const box = $('stage').getBoundingClientRect();
    const px = Math.floor(Math.min(box.width-12,box.height-22,736));
    board.style.width = board.style.height = Math.max(80,px)+'px';
  }
  new ResizeObserver(fit).observe($('stage'));
  function place(el,i,n) {
    el.style.left=(i%n*100/n)+'%';
    el.style.top=(Math.floor(i/n)*100/n)+'%';
  }
  function clearHover() {
    selected = press = forecast = null;
    suggested = error = false;
    clearTimeout(warning);
  }
  function showRoutes() {
    const p=state(), read=forecast && (reviewing || human(p.turn)) && !moving;
    board.classList.toggle('reading',!!read);
    board.querySelectorAll('.routes').forEach(el=>el.remove());
    const spoken=[];
    for (const k of [0,1]) {
      const side=$('side'+k).querySelector('small');
      side.classList.toggle('count',!!read);
      if (!read) {
        side.textContent=match.mode==='duo' ? t(k?'two':'one') : t(human(k)?'you':'bot');
        continue;
      }
      const {before,after,lost}=forecast.sides[k];
      side.textContent=symbol(k)+' '+before.length+'→'+after.length;
      spoken.push(t('counts',{name:portrait(k),a:before.length,b:after.length}));
      for (const i of [...after,...lost]) {
        const removed=lost.includes(i);
        if (removed && k===p.turn && i===selected) continue; // Landing paw already occupies this tile.
        const cell=board.children[i];
        let marks=cell.querySelector('.routes');
        if (!marks) {
          marks=document.createElement('span');
          marks.className='routes';
          marks.setAttribute('aria-hidden','true');
          cell.append(marks);
        }
        const mark=document.createElement('i');
        mark.className='route '+skins[k]+(removed?' lost':'');
        marks.append(mark);
      }
    }
    $('spoken').textContent=spoken.join(' · ');
    const ray=selected===null ? [] : p.rays[p.cats[p.turn]][rayIndex(p,selected)];
    if (aiming) {
      const choices=R.moves(p);
      distanceButtons.forEach((button,i)=>{
        button.disabled=!choices.includes(ray[i]);
        button.setAttribute('aria-pressed',String(ray[i]===selected));
        button.setAttribute('aria-label',button.disabled ? t('length',{n:i+1}) : destination(ray[i]));
      });
      $('commit').disabled=selected===null;
    }
  }
  function preview(to, isHint=false) {
    selected = to; suggested = isHint; error = false;
    forecast=to===null?null:R.forecast(state(),to);
    board.querySelectorAll('.preview,.target,.peeling').forEach(c=>c.classList.remove('preview','target','peeling'));
    board.querySelectorAll('.fracture').forEach(c=>c.remove());
    if (to !== null) {
      for (const i of R.path(state(),to)) {
        const el=board.children[i];
        if (state().tiles[i]===2) {
          el.classList.add('peeling');
          continue;
        }
        el.classList.add('preview');
        el.insertAdjacentHTML('beforeend',cracks);
      }
      board.children[to].classList.add('target');
    }
    showRoutes();
    message();
  }
  function invalid() {
    if (!canPlay()) return;
    preview(null);
    error=true;
    message();
    clearTimeout(warning);
    warning=setTimeout(()=>{error=false;message()},1800);
  }
  function boardView() {
    const p=state(), choices=R.moves(p), ended=!choices.length;
    board.className=p.turn?'blue':'';
    board.style.setProperty('--n',p.n);
    const options=human(p.turn) && !reviewing;
    const items=document.createDocumentFragment();
    p.tiles.forEach((tile,i) => {
      const c=document.createElement('div');
      c.className='cell';
      c.dataset.i=i;
      if (!tile) c.classList.add('gap');
      else {
        c.style.setProperty('--tile','url(tile'+((i*5+Math.floor(i/p.n)*7+Math.floor(i/3))%3)+'.webp)');
        if (choices.includes(i) && (options||reviewing)) {
          c.classList.add('move');
          c.innerHTML=paw;
          if(options) {
            c.setAttribute('role','button');
            c.setAttribute('aria-label',destination(i));
          }
        }
        if (tile===2) {
          c.classList.add('doubled');
          c.insertAdjacentHTML('beforeend','<b class="layer" aria-hidden="true"></b>');
          c.setAttribute('aria-label',(c.getAttribute('aria-label')||'')+' '+t('double'));
        }
        if (i===p.cats[p.turn] && !ended) c.classList.add('home');
      }
      items.append(c);
    });
    p.cats.forEach((i,k) => {
      const cat=document.createElement('div');
      cat.className='cat '+(k?'b':'a')+(p.turn===k&&!ended?' turn':'');
      const img=document.createElement('img');
      img.src=skins[k]+(ended && p.turn!==k ? 'happy' : '')+'.webp';
      img.alt=portrait(k);
      img.draggable=false;
      cat.append(img);
      place(cat,i,p.n);
      items.append(cat);
    });
    board.replaceChildren(items);
    if (reviewing && !aiming && cursor<match.history.length) preview(match.history[cursor]);
    else if (selected!==null) preview(selected,suggested);
    else showRoutes();
  }
  function destination(to) {
    const p=state();
    return t('direction',{way:t(['up','right','down','left'][p.rays[p.cats[p.turn]].findIndex(ray=>ray.includes(to))]),n:R.path(p,to).length});
  }
  function reviewNote(p) {
    if (!forecast) return t('last');
    const k=p.turn, own=forecast.sides[k], other=forecast.sides[1-k];
    if (!other.after.length) return t('shut',{name:portrait(1-k),n:other.before.length});
    if (!own.after.length) return t('stranded',{name:portrait(k),n:other.after.length});
    const reply=match.history[cursor+1];
    if (reply!==undefined) {
      const q=positions[cursor+2], choices=R.moves(q);
      const move=portrait(1-k)+' '+notation(forecast.next,reply);
      if (!choices.length) return t('punished',{move,n:own.after.length});
      if (cursor===mistake?.index && mistake.kind==='risk')
        return t('forcedTrap',{name:portrait(1-k),n:1});
      const dirs=[...new Set(choices.map(to=>arrows[rayIndex(q,to)]))].join('');
      if (dirs.length===1) return t('oneWay',{move,name:portrait(k),dir:dirs});
      if (cursor===mistake?.index && mistake.replies) return t('forcedTrap',{name:portrait(1-k),n:mistake.replies});
      return t('reply',{move,name:portrait(k),n:choices.length});
    }
    return t('legend');
  }
  function message() {
    const p=state(), ended=over();
    let a,b;
    if (reviewing && !aiming) {
      a=t(cursor===mistake?.index?mistake.kind:'review')+'  '+cursor+' / '+match.history.length;
      if (selected!==null) a+='  ·  '+notation(p,selected);
      b=reviewNote(p);
    } else if (ended) {
      a=t('winner',{name:portrait(1-p.turn)});
      b=t('trapped',{name:portrait(p.turn)});
    } else if (error) {
      a=t('invalid'); b=t('block');
    } else if (!human(p.turn)) {
      a=t('thinking',{name:portrait(p.turn)}); b=t('goal');
    } else if (selected!==null) {
      const q=forecast.next;
      a=(suggested ? t('hint')+' · ' : '')+destination(selected);
      if (aiming && reviewing) a+='  ·  '+t('original')+' '+notation(p,match.history[cursor]);
      b=!R.moves(q).length ? t('cut') : !R.moves(q,p.turn).length ? t('danger') : t('legend');
      if (R.path(p,selected).some(i=>p.tiles[i]===2)) b=t('durable');
      if (suggested && match.mode==='puzzle' && R.moves(q).length) b=t(R.solve(p)[0].score>0?'forced':'behind');
    } else if (aiming) {
      a=t('choose');
      b=t('adjust');
    } else {
      a=t('tap');
      b=p.tiles.includes(2)?t('durable'):match.mode==='puzzle' && !match.index && !cursor ? t('riddle') : cursor ? t('inspect') : t('ground');
    }
    $('plan').hidden=ended || !human(p.turn) || (reviewing && cursor>=match.history.length) || (aiming&&!reviewing);
    $('plan').querySelector('span').textContent=t(aiming?'original':'plan');
    $('status').classList.toggle('scouting',aiming || reviewing || selected!==null);
    $('status').classList.toggle('cool',!!(ended?1-p.turn:p.turn));
    $('headline').textContent=a;
    $('note').textContent=b;
  }
  function lastHuman() {
    let i=match.history.length-1;
    while (i>=0 && !human(positions[i].turn)) i--;
    return i;
  }
  function update() {
    const p=state(), ended=over();
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(data.mode===b.dataset.mode)));
    for (const k of [0,1]) {
      const el=$('side'+k);
      el.classList.toggle('active',k===(ended?1-p.turn:p.turn));
      el.querySelector('strong').textContent=portrait(k);
    }
    $('step').textContent=t('step',{n:cursor+(ended?0:1)});
    const label=match.mode==='puzzle' ? t('number',{n:match.index+1}) : (match.mode==='ai'?t(levels[match.level])+' · ':'')+p.n+'×'+p.n;
    $('setup').querySelector('span').textContent=label;
    $('setup').setAttribute('aria-label',label+' · '+t(match.mode==='puzzle'?'puzzle':'settings'));
    $('actions').hidden=reviewing || aiming;
    $('film').hidden=!reviewing || aiming;
    $('aim').hidden=!aiming;
    $('aim').classList.toggle('cool',!!p.turn);
    $('undo').disabled=lastHuman()<0;
    $('hint').disabled=ended || !human(p.turn);
    $('review').disabled=!match.history.length;
    $('prev').disabled=!cursor;
    $('next').disabled=cursor>=match.history.length;
    $('branch').disabled=branchIndex()>=match.history.length;
    $('reset').querySelector('span').textContent=t(ended?'result':'reset');
    message();
  }
  function render() {
    boardView();
    update();
    fit();
  }
  function stop() {
    clearTimeout(timeout);
    moving=aiming=false;
    clearHover();
  }
  function start(m,s) {
    stop();
    close(false);
    if (s) data.slots[m]=s;
    data.mode=m;
    match=data.slots[m];
    positions=buildHistory(match);
    mistake=null;
    reviewing=false;
    cursor=match.history.length;
    save();
    render();
    resume();
  }
  function restart() {start(match.mode,{...match,history:[]})}
  function goPuzzle(index) {start('puzzle',blank('puzzle',index))}
  function resume() {
    if (sheet.open || reviewing || moving || document.hidden) return;
    clearTimeout(timeout);
    if (over()) return open('result');
    if (!human(state().turn)) {
      timeout=setTimeout(()=>{
        if (sheet.open || reviewing || document.hidden) return;
        const to=R.choose(state(),match.mode==='puzzle'?3:match.level);
        preview(to);
        timeout=setTimeout(()=>play(to),reduced.matches?40:290);
      },reduced.matches?90:320);
    }
  }
  function animate(p,to) {
    if (reduced.matches || !board.animate) return 0;
    const route=R.path(p,to);
    const duration=225+route.length*53;
    const walker=board.querySelector('.cat.turn');
    const unit=board.getBoundingClientRect().width/p.n;
    const dx=(to%p.n-route[0]%p.n)*unit, dy=(Math.floor(to/p.n)-Math.floor(route[0]/p.n))*unit;
    walker.classList.add('jump',dx<0?'mirror':dx>0?'forward':'fly');
    walker.firstChild.src=skins[p.turn]+'jump.webp';
    walker.animate([
      {transform:'translate(0,0) scale(1.05,.91)'},
      {transform:'translate('+dx*.5+'px,'+(dy*.5-unit*.29)+'px) scale(1.02)'},
      {transform:'translate('+dx+'px,'+dy+'px) scale(1.06,.94)'}
    ],{duration,fill:'forwards',easing:'ease-in-out'});
    route.forEach((i,k)=>{
      const c=board.children[i];
      if (p.tiles[i]===2) {
        c.animate([{transform:'scale(1)'},{transform:'scale(.87)'},{transform:'scale(1)'}],{duration});
        return;
      }
      c.animate([{opacity:1,transform:'translateY(0)'},{opacity:.82,transform:'translateY(14%) rotate(7deg) scale(.86)'},{opacity:0,transform:'translateY(55%) rotate(15deg) scale(.42)'}],{duration:duration*.58,delay:duration*(.08+.45*k/route.length),fill:'forwards'});
    });
    return duration;
  }
  function play(to) {
    const p=state();
    if (sheet.open || moving || reviewing || !R.moves(p).includes(to)) return;
    clearTimeout(timeout);
    preview(to);
    const duration=animate(p,to);
    clearHover();
    moving=true;
    aiming=false;
    showRoutes();
    positions.push(R.play(p,to));
    match.history.push(to);
    cursor++;
    if (over() && match.mode==='puzzle' && state().turn===1 && !data.solved.includes(match.index)) data.solved.push(match.index);
    save();
    timeout=setTimeout(()=>{
      moving=false;
      render();
      if (over()) timeout=setTimeout(()=>open('result'),reduced.matches?0:360);
      else resume();
    },duration);
  }
  function hint() {
    if (!canPlay()) return;
    if (suggested) return preview(null);
    preview(R.choose(state(),match.mode==='puzzle'?3:2),true);
  }
  function plan(to=selected) {
    if (moving || sheet.open || over() || !human(state().turn) ||
        (reviewing && cursor>=match.history.length)) return;
    clearHover();
    aiming=true;
    preview(to);
    update();
    board.focus({preventScroll:true});
  }
  function cancelPlan() {
    aiming=false;
    clearHover();
    render();
    board.focus({preventScroll:true});
  }
  function commit() {
    if (!aiming || selected===null || !R.moves(state()).includes(selected)) return;
    const to=selected;
    if (reviewing) {
      // Only confirmation replaces the old line. A preview never changes the save.
      rewind(cursor);
    }
    play(to);
    board.focus({preventScroll:true});
  }
  function distance(n) {
    if (!aiming || selected===null) return;
    const p=state(), to=p.rays[p.cats[p.turn]][rayIndex(p,selected)][n-1];
    if (R.moves(p).includes(to)) preview(to);
  }
  function rewind(i) {
    if (i<0 || i>=match.history.length || !human(positions[i].turn)) return;
    start(match.mode,{...match,history:match.history.slice(0,i)});
  }
  function film(i) {
    stop();
    close(false);
    reviewing=true;
    findMistake();
    cursor=Math.max(0,Math.min(match.history.length,i));
    render();
  }
  function findMistake() {
    const final=positions.at(-1);
    if (mistake || R.moves(final).length || !human(final.turn)) return;
    mistake=R.turningPoint(positions,match.history,final.turn,match.mode==='puzzle');
    if (mistake) {
      mistake.kind=match.mode==='puzzle'||positions[mistake.index].count<=13?'missed':'risk';
      return;
    }
    // No proven turning point. Revisit the last actual choice without judging it.
    for (let i=positions.length-3;i>=0;i-=2) {
      if (R.moves(positions[i]).length>1) {
        mistake={index:i,kind:'practice'};
        break;
      }
    }
  }
  function branchIndex() {
    // If the last two plies start with the CPU, keep its recorded response.
    return cursor + (human(state().turn)?0:1);
  }
  function review() {
    if (!match.history.length) return;
    film(match.history.length-2);
  }
  function leave() {
    reviewing=false;
    cursor=match.history.length;
    clearHover();
    render();
    resume();
  }

  function close(continueGame=true) {
    currentSheet='';
    if (sheet.open) sheet.close();
    if (continueGame) {
      board.focus({preventScroll:true});
      if (!over()) resume();
    }
  }
  function showSheet() {
    const kind=currentSheet;
    sheet.dataset.view=kind;
    panel.replaceChildren();
    function add(tag,cls='',text='',parent=panel) {
      const el=document.createElement(tag);
      if (cls) el.className=cls;
      if (text) el.textContent=text;
      parent.append(el);
      return el;
    }
    function button(key,fn,cls='paper',parent=panel,label=t(key)) {
      const b=add('button',cls,label,parent);
      b.dataset.action=key;
      b.onclick=fn;
      return b;
    }
    function lobby() {
      const el=add('a','lobby',BooplandI18n.t('common.back'));
      el.href=BooplandI18n.withLanguage('../../games.html');
    }
    function choices(key,items,labels,wrapper) {
      const row=add('div',wrapper);
      items.forEach((v,i)=>{
        const b=button(key+i,()=>{
          draft[key]=v;
          [...row.children].forEach((c,j)=>c.setAttribute('aria-pressed',String(j===i)));
        },'paper',row,labels[i]);
        b.setAttribute('aria-pressed',String(draft[key]===v));
      });
    }
    let primary;
    const x=button('close',()=>close(),'icon close');
    x.innerHTML=icon('close');
    x.setAttribute('aria-label',t('close'));
    const heading=add('h2','',t(kind));
    heading.id='heading';
    if (kind==='help') {
      const fig=add('div','rules-fig');
      fig.innerHTML='<div><img alt="" src="ginger.webp"></div><div>'+cracks+'</div><div>'+paw+'</div>';
      const body=add('div','helpText');
      for (const k of ['rule','block','drop','durable','press','planning','marks','objective']) add('p','',t(k),body);
      add('p','hint',t('keys'));
      add('p','hint',t('pad'));
      primary=button('continue',()=>close(),'primary');
    } else if (kind==='settings') {
      if (match.mode==='ai') {
        add('p','hint',t('difficulty'));
        choices('level',[0,1,2],levels.map(k=>t(k)),'choices');
        choices('human',[0,1],[t('first'),t('second')],'choices pair');
      }
      add('p','hint',t('roof'));
      choices('n',[7,8,9],['7 × 7','8 × 8','9 × 9'],'choices');
      if (match.history.length) add('p','hint',t('replace'));
      primary=button('new',()=>start(match.mode,{...draft,history:[]}),'primary');
    } else if (kind==='puzzle') {
      add('p','hint',t('solved',{n:data.solved.length,m:puzzles.length}));
      const toggle=button('double',()=>{showDouble=!showDouble;showSheet()},'paper thickness',panel,
        showDouble ? t('puzzle')+' · 1–'+Endgames.length : t('double')+' · '+(Endgames.length+1)+'–'+puzzles.length);
      toggle.dataset.book='toggle';
      const grid=add('div','levels');
      puzzles.forEach((_,i)=>{
        if (showDouble !== (i>=Endgames.length)) return;
        const b=button('level',()=>goPuzzle(i),'paper',grid,String(i+1));
        b.dataset.puzzle=i;
        if (!primary) primary=b;
        b.setAttribute('aria-label',t('number',{n:i+1})+(data.solved.includes(i)?' · '+t('complete'):''));
        if (data.solved.includes(i)) b.classList.add('done');
        if (match.index===i) {b.setAttribute('aria-current','true');primary=b}
      });
      add('p','hint',t(showDouble?'durable':'puzzleRule'));
    } else if (kind==='pause') {
      add('p','hint',!saved?t('noSave'):(window.BooplandFeed?.saveNote ?? t('saved')));
      primary=button('continue',()=>close(),'primary');
      const row=add('div','pair');
      button('reset',()=>open('reset'),'paper',row);
      button(match.mode==='puzzle'?'puzzle':'settings',setup,'paper',row);
      const tabs=add('div','choices');
      modes.forEach(m=>button(m,()=>switchMode(m),'paper',tabs));
      button('help',()=>open('help'));
      lobby();
    } else if (kind==='reset') {
      add('p','',t('replace'));
      const row=add('div','pair');
      button('close',()=>close(),'paper',row);
      primary=button('reset',restart,'primary',row);
    } else if (kind==='result') {
      const p=state(), winner=1-p.turn, won=human(winner), puzzle=match.mode==='puzzle';
      heading.textContent=match.mode==='duo'?t('winner',{name:portrait(winner)}):t(won?(puzzle?'complete':'won'):'lost');
      const img=add('div','finale');
      img.innerHTML=icon('shine')+'<img alt="" src="'+skins[winner]+'happy.webp">'+icon('shine');
      const last=positions[cursor-1], count=R.moves(last,p.turn).length;
      const finish=add('div','finish');
      add('b',skins[winner],portrait(winner)+' '+notation(last,match.history.at(-1)),finish);
      add('strong',skins[p.turn],symbol(p.turn)+' '+portrait(p.turn)+' '+count+'→0',finish);
      add('p','',count?t('shut',{name:portrait(p.turn),n:count}):t('selfTrap',{name:portrait(p.turn)}));
      const lost=positions[0].count-p.count;
      add('p','hint',t('summary',{n:cursor,m:lost})+(puzzle?' · '+t('solved',{n:data.solved.length,m:puzzles.length}):''));
      if (puzzle && !match.index) add('p','hint',t(won?'explain':'clue'));
      if (puzzle && won) {
        const more=match.index<puzzles.length-1;
        primary=button(more?'advance':'puzzle',()=>more?goPuzzle(match.index+1):open('puzzle'),'primary');
      } else primary=button(won?'again':'retry',restart,'primary');
      const row=add('div','pair');
      button('rewatch',review,'paper',row);
      if (puzzle && won) button('retry',restart,'paper',row);
      else button(puzzle?'puzzle':'settings',setup,'paper',row);
      findMistake();
      if (mistake) {
        const label=mistake.kind==='practice'?'practice':'critical';
        button('critical',()=>film(mistake.index),'paper critical',panel,t(label)+' · '+t('step',{n:mistake.index+1}));
      }
      lobby();
      const recap=add('div','recap');
      const options=add('div','options');
      const content=[...panel.children];
      for (const el of content.slice(1,content.indexOf(primary))) recap.append(el);
      for (const el of content.slice(content.indexOf(primary),-2)) options.append(el);
    }
    if (!sheet.open) sheet.showModal();
    (kind==='help'?x:primary||x).focus({preventScroll:true});
    panel.parentNode.scrollTop=0;
  }
  function open(kind) {
    if (kind==='puzzle') showDouble=match.index>=Endgames.length;
    stop();
    render();
    currentSheet=kind;
    if (kind==='settings') draft={...match};
    showSheet();
  }
  function setup() {open(match.mode==='puzzle'?'puzzle':'settings')}
  function switchMode(m) {
    if (match.mode===m) setup();
    else start(m);
  }
  sheet.addEventListener('cancel',e=>{e.preventDefault();close()});
  sheet.addEventListener('click',e=>{if(e.target===sheet)close()});
  $('help').onclick=()=>open('help');
  $('pause').onclick=()=>open('pause');
  $('setup').onclick=setup;
  $('undo').onclick=()=>rewind(lastHuman());
  $('hint').onclick=hint;
  $('reset').onclick=()=>open(over()?'result':'reset');
  $('review').onclick=review;
  $('prev').onclick=()=>film(cursor-1);
  $('next').onclick=()=>film(cursor+1);
  $('branch').onclick=()=>rewind(branchIndex());
  $('leave').onclick=leave;
  $('plan').onclick=()=>plan(aiming?match.history[cursor]:selected);
  $('cancelAim').onclick=cancelPlan;
  $('commit').onclick=commit;
  distanceButtons.forEach(b=>b.onclick=()=>{distance(Number(b.dataset.distance));board.focus({preventScroll:true})});
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));

  function square(e) {
    const box=board.getBoundingClientRect(),p=state();
    const x=Math.floor((e.clientX-box.left)*p.n/box.width),y=Math.floor((e.clientY-box.top)*p.n/box.height);
    if (x<0 || y<0 || x>=p.n || y>=p.n) return null;
    const i=y*p.n+x;
    if (!R.moves(p).includes(i)) return null;
    // A small amount of finger drift across a shared edge should not add a step.
    if (press!==null && e.type!=='pointerdown' && e.pointerType!=='mouse' && selected!==null && selected!==i) {
      const dx=Math.abs((e.clientX-box.left)*p.n/box.width-selected%p.n-.5);
      const dy=Math.abs((e.clientY-box.top)*p.n/box.height-Math.floor(selected/p.n)-.5);
      if (dx<.65 && dy<.65) return selected;
    }
    return i;
  }
  board.addEventListener('contextmenu',e=>e.preventDefault());
  board.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0 || moving) return;
    if (reviewing && !aiming) {
      const to=square(e);
      if (to===null) return;
      plan(to);
    }
    if (over()) return open('result');
    if (!canPlay()) return;
    e.preventDefault();
    board.focus({preventScroll:true});
    press=e.pointerId;
    board.setPointerCapture(press);
    preview(square(e));
  });
  board.addEventListener('pointermove',e=>{
    if (!canPlay() || !e.isPrimary || (press===null && (e.pointerType!=='mouse'||suggested||aiming))) return;
    const to=square(e);
    if (to!==selected) preview(to);
  });
  board.addEventListener('pointerup',e=>{
    if (e.pointerId!==press || !canPlay()) return;
    const to=square(e);
    press=null;
    if (to===null) invalid();
    else if (aiming) preview(to);
    else play(to);
  });
  board.addEventListener('lostpointercapture',e=>{
    if (e.pointerId===press) {press=null;preview(null)}
  });
  board.addEventListener('pointerleave',()=>{
    if (canPlay() && press===null && !suggested && !aiming) preview(null);
  });
  board.addEventListener('click',e=>{
    if (!e.detail && canPlay() && e.target.classList.contains('move')) {
      const to=Number(e.target.dataset.i);
      if (aiming) preview(to);
      else play(to);
    }
  });
  function selectDirection(d) {
    if (!canPlay()) return;
    const p=state(), rays=p.rays[p.cats[p.turn]], choices=R.moves(p);
    const ray=rays[d].filter(i=>choices.includes(i));
    const opposite=rays[(d+2)%4];
    if (opposite.includes(selected)) return preview(opposite[opposite.indexOf(selected)-1]??null);
    if (ray.length) preview(ray[Math.min(ray.indexOf(selected)+1,ray.length-1)]);
    else invalid();
  }
  function moveFocus(d) {
    if (currentSheet==='help' && (d===0 || d===2) && sheet.scrollHeight>sheet.clientHeight) {
      const delta=d===0?-1:1;
      const before=sheet.scrollTop;
      sheet.scrollTop+=delta*sheet.clientHeight*.72;
      if (Math.abs(sheet.scrollTop-before)>1) return;
    }
    const list=[...panel.querySelectorAll('button:not(:disabled),a')];
    const el=document.activeElement, i=list.indexOf(el);
    if(i<0) return list[0]?.focus();
    const box=el.getBoundingClientRect();
    const center=r=>[r.left+r.width/2,r.top+r.height/2];
    const [x,y]=center(box);
    let best,score=Infinity;
    for (const b of list) {
      const [u,v]=center(b.getBoundingClientRect());
      const a=[y-v,u-x,v-y,x-u][d];
      const lateral=Math.abs(d%2?v-y:u-x);
      if (a>6 && (d%2 ? lateral<18 : lateral<a*2.5) && a+lateral*.45<score) {score=a+lateral*.45;best=b}
    }
    (best || list[(i+(d===1||d===2?1:-1)+list.length)%list.length]).focus();
  }
  function control(key) {
    const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(key);
    if (sheet.open) {
      if (d>=0) moveFocus(d);
      else if (key==='Enter') document.activeElement?.click();
      else if (key==='Escape'||key==='p') close();
      else if (key==='r' && currentSheet==='reset') restart();
      return;
    }
    if (key==='c') return aiming?cancelPlan():plan();
    if (aiming && key!=='p') {
      if (d>=0) selectDirection(d);
      if (key==='Enter') commit();
      if (key==='Escape') cancelPlan();
      if (['1','2','3'].includes(key)) distance(Number(key));
      if (reviewing && key==='h') plan(match.history[cursor]);
      return;
    }
    if (key==='Escape' || key==='p') {
      if (reviewing) leave();
      else if (selected!==null && human(state().turn) && key==='Escape') preview(null);
      else open('pause');
    } else if (key==='r') open('reset');
    else if (key==='m') setup();
    else if (key==='?') open('help');
    else if (reviewing) {
      if (d===0 || d===3) film(cursor-1);
      if (d===1 || d===2) film(cursor+1);
      if (key==='Enter' && !$('branch').disabled) rewind(branchIndex());
      if (key==='v') leave();
    } else if (key==='z') rewind(lastHuman());
    else if (key==='v') review();
    else if (key==='h') hint();
    else if (d>=0) {
      board.focus({preventScroll:true});
      selectDirection(d);
    } else if (key==='Enter') {
      if (over() && !moving) open('result');
      else if (canPlay()) {
        if (selected===null) preview(R.moves(state())[0]);
        else play(selected);
      }
    }
  }
  document.addEventListener('pointerdown',()=>panel.querySelector('.pad')?.classList.remove('pad'));
  document.addEventListener('keydown',e=>{
    panel.querySelector('.pad')?.classList.remove('pad');
    if (e.ctrlKey||e.altKey||e.metaKey) return;
    const key=e.key===' '? 'Enter' : e.key.length===1 ? e.key.toLowerCase() : e.key;
    if (!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter','Escape','p','m','?','v','h','z','r','c','1','2','3'].includes(key)) return;
    if (key==='Enter' && e.target.closest('button,a') && !sheet.open) {
      if (e.repeat) e.preventDefault();
      return;
    }
    e.preventDefault();
    if (!e.repeat) control(key);
  });
  const padKeys={0:'Enter',1:'Escape',2:'z',3:'h',4:'v',5:'r',6:'c',8:'m',9:'p',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'};
  let held=new Set();
  function poll() {
    padActive=false;
    if (document.hidden) return;
    let pad;
    try {pad=Array.from(navigator.getGamepads?.()??[]).find(p=>p?.connected && p.mapping==='standard')} catch {return}
    if (!pad) {held.clear();return}
    const keys=new Set();
    for (const k in padKeys) if (pad.buttons[k]?.pressed) keys.add(padKeys[k]);
    for (const [axis,a,b] of [[0,'ArrowLeft','ArrowRight'],[1,'ArrowUp','ArrowDown']]) {
      const v=pad.axes[axis]||0;
      if (v < -(held.has(a) ? .36 : .62)) keys.add(a);
      if (v > (held.has(b) ? .36 : .62)) keys.add(b);
    }
    for (const key of keys) if (!held.has(key)) {
      control(key);
      panel.querySelector('.pad')?.classList.remove('pad');
      if (sheet.open) document.activeElement?.classList.add('pad');
      break;
    }
    held=keys;
    startPad();
  }
  function startPad() {
    if (!padActive && !document.hidden) {padActive=true;requestAnimationFrame(poll)}
  }
  window.addEventListener('gamepadconnected',startPad);
  window.addEventListener('boopland:languagechange',()=>{
    update();
    boardView();
    if (currentSheet) showSheet();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {
      save();
      if (!sheet.open && !reviewing && !over() && (match.history.length || !human(state().turn))) open('pause');
    } else {startPad();resume()}
  });
  window.addEventListener('pagehide',save);
  window.addEventListener('pageshow',startPad);
  render();
  save();
  resume();
  startPad();
})();



