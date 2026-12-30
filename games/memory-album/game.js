(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const $ = id => document.getElementById(id);
  const E = window.AlbumEngine, art = window.AlbumArt;
  const t = (key, values) => BooplandI18n.t('memoryAlbum.' + key, values);
  const tr = key => BooplandI18n.t('trip.' + key);
  const board = $('board'), area = $('play-area'), pockets = $('pockets');
  const modes = [...$('modes').children];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const flights = new Map();
  const dialog = $('rules'), content = $('content'), footer = $('footer');
  const saveKey = 'boopland-memory-album-v2';
  const oldKey = n => 'boopland-memory-album-best-' + n;
  const validScore = (v,min) => Number.isSafeInteger(v) && v >= min && v < 1000000;
  const newFree = n => 'f'+n+'-'+(1+Math.floor(Math.random()*4294967295));
  const page = g => g.key[0]==='p' ? Number(g.key.slice(1)) : -1;
  const recordKey = g => g.key[0]==='f' ? 'f'+g.count : g.key;
  let memoryOnly = false, published;
  const album = { best:{}, stars:{}, found:[], favorite:null };
  function load() {
    let data;
    for (const n of E.sizes) {
      try {
        const v = Number(pageStorage().getItem(oldKey(n)));
        if (validScore(v,n*2) && !(v%2)) album.best['f'+n] = v;
      } catch { memoryOnly = true; }
    }
    try {
      const raw = published = pageStorage().getItem(saveKey);
      if (raw && raw.length < 100000) {
        try { data = JSON.parse(raw); } catch { return; }
      }
    } catch { memoryOnly = true; }
    if (!data || data.version!==2) return;
    if (Array.isArray(data.found)) album.found = E.ids.filter(id=>data.found.includes(id));
    if (album.found.includes(data.favorite)) album.favorite = data.favorite;
    for (const [k,v] of Object.entries(data.best || {})) {
      if (!/^f(6|8|12)$|^p([0-9]|1[01])$/.test(k) && !(k[0]==='d' && E.validDay(k.slice(1)))) continue;
      const g = E.create(k.startsWith('f') ? k+'-1' : k);
      if (!validScore(v,g.deck.length) || (g.size===2 && v%2)) continue;
      album.best[k] = Math.min(album.best[k]||Infinity,v);
      const s = data.stars?.[k];
      album.stars[k] = [1,2,3].includes(s) && (s!==3 || v<=g.par) ? s : 1;
    }
    const saved = E.restore(data.round);
    // Preserve the actual layout of each turn, even if the screen rotated.
    if (saved && Array.isArray(data.round.columns)) saved.turns.forEach((turn,i)=>{
      const n = data.round.columns[i];
      if (Number.isInteger(n) && n>=2 && n<=8 && saved.deck.length%n===0) turn.columns = n;
    });
    return saved;
  }
  function persist() {
    try {
      const days = Object.keys(album.best).filter(k=>k.startsWith('d')).sort().reverse();
      for (const k of days.slice(60)) { delete album.best[k]; delete album.stars[k]; }
      const round = game.log.length<=4096 ? {key:game.key,log:game.log,columns:game.turns.map(turn=>turn.columns)} : null;
      const raw=pageStorage().getItem(saveKey);
      let other;
      if(raw && raw!==published && raw.length<100000){
        try { other=JSON.parse(raw); } catch {}
      }
      const today='d'+E.day();
      const keep=other?.version===2 && other.round?.key===today && game.key[0]==='d' && game.key!==today;
      if(keep){
        if(Array.isArray(other.found))album.found=E.ids.filter(id=>other.found.includes(id)||album.found.includes(id));
        if(album.found.includes(other.favorite))album.favorite=other.favorite;
        const score=other.best?.[today], stars=other.stars?.[today];
        if(score){
          const daily=E.create(today);
          if(validScore(score,daily.deck.length) && (daily.size!==2 || !(score%2))){
            album.best[today]=Math.min(album.best[today]||Infinity,score);
            if([1,2,3].includes(stars))album.stars[today]=Math.max(album.stars[today]||0,stars);
          }
        }
      }
      const result=JSON.stringify({version:2,...album,round:keep?other.round:round});
      if(result!==raw)pageStorage().setItem(saveKey,result);
      if(!keep)published=result;
      if (game.done && game.key[0]==='f') pageStorage().setItem(oldKey(game.count),album.best[recordKey(game)]);
      memoryOnly = false;
    } catch { memoryOnly = true; }
  }
  let game = load() || E.create(window.BooplandFeed ? 'p' + window.BooplandFeed.pick(E.pages.length) : newFree(6));
  let showing = null, preview = false, timer, due, remaining, callback;
  let panel = '', nextKey, selected, step = 0;
  const busy = () => !!showing || preview;
  function after(ms,fn) {
    callback = fn;
    due = performance.now()+ms;
    timer = setTimeout(()=>{callback=null; fn();}, ms);
  }
  function freeze() {
    if (callback) {
      remaining = Math.max(0,due-performance.now());
      clearTimeout(timer);
    }
    document.body.classList.add('covered');
    for (const [animation] of flights) animation.pause();
  }
  function thaw() {
    document.body.classList.remove('covered');
    if (callback) after(remaining,callback);
    for (const [animation] of flights) animation.play();
  }
  function part(tag, className='', text='') {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  }
  function action(text, fn, style='new-game') {
    const b = part('button',style,text);
    b.type='button';
    b.addEventListener('click',fn);
    return b;
  }
  function imageFor(id, ink=false) {
    const frame = part('span', 'image'+(ink?' ink':''));
    frame.style.setProperty('--tone', art.color(id));
    frame.append(art.picture(id));
    return frame;
  }
  function makeCard({id,ink}, index) {
    const card = part('button', 'photo');
    card.type = 'button';
    card.dataset.index = index;
    const turn = part('span', 'turn');
    const back = part('span', 'back');
    back.append(part('span','print'));
    const front = part('span', 'front');
    front.append(imageFor(id,ink));
    turn.append(back, front);
    card.append(turn);
    return card;
  }
  function fitBoard() {
    const total = board.childElementCount;
    if (!total) return;
    const { width, height } = area.getBoundingClientRect();
    if (!width || !height) return;
    const usualGap = Math.max(3, Math.min(13, Math.floor(Math.min(width, height) / 33)));
    let best;
    // Use whole rows and choose the layout with the largest legible prints.
    for (let cols = 2; cols <= Math.min(8, total); cols++) {
      if (total % cols) continue;
      const rows = total / cols;
      const gap = Math.max(3, Math.min(usualGap,
        (width - cols * 44) / (cols - 1),
        rows > 1 ? (height - rows * 44) / (rows - 1) : usualGap));
      const cellW = (width - (cols - 1) * gap) / cols;
      const cellH = (height - (rows - 1) * gap) / rows;
      const w = Math.min(cellW, cellH * 1.13);
      const h = Math.min(cellH, cellW / .77);
      const score = w * h / (1 + .26 * Math.abs(w / h - .87));
      const touchSize = Math.min(w, h) >= 44;
      if (!best || (touchSize && !best.touchSize) || (touchSize === best.touchSize && score > best.score)) {
        best = { cols, rows, w, h, gap, score, touchSize };
      }
    }
    if (!best) return;
    board.style.setProperty('--gap', best.gap + 'px');
    board.style.setProperty('--columns', best.cols);
    board.style.setProperty('--rows', best.rows);
    board.style.setProperty('--board-w', Math.floor(best.cols * best.w + (best.cols - 1) * best.gap) + 'px');
    board.style.setProperty('--board-h', Math.floor(best.rows * best.h + (best.rows - 1) * best.gap) + 'px');
  }

  function flyToPocket(id, source, target) {
    if (reducedMotion.matches || !Element.prototype.animate) return;
    const end = target.getBoundingClientRect();
    const node = part('div', 'flying-photo');
    node.setAttribute('aria-hidden', 'true');
    node.style.cssText = 'left:' + source.left + 'px;top:' + source.top + 'px;width:' + source.width + 'px;height:' + source.height + 'px;';
    node.style.transformOrigin = 'top left';
    node.style.setProperty('--tone', art.color(id));
    node.append(art.picture(id));
    document.body.append(node);
    const scale = Math.min(end.width / source.width, end.height / source.height);
    const dx = end.left - source.left + (end.width - source.width * scale) / 2;
    const dy = end.top - source.top + (end.height - source.height * scale) / 2;
    const animation = node.animate([
      { transform: 'translate(0,0) rotate(-2deg)' },
      { transform: `translate(${dx}px,${dy}px) scale(${scale})` }
    ], { duration: 360, easing: 'cubic-bezier(.3,.05,.25,1)' });
    flights.set(animation, node);
    animation.onfinish = () => { node.remove(); flights.delete(animation); };
  }

  function ruleText(g) {
    const lines = [];
    if (g.size===3) lines.push(tr('threeRule'));
    if (g.shade) lines.push(tr('shadowRule'));
    if (g.drift) lines.push(tr('swapRule'));
    return lines.join(' ') || t('ready');
  }
  const starText = n => '★'.repeat(n)+'☆'.repeat(3-n);
  const chapter = i => tr('chapter'+Math.floor(i/3));
  const finished = () => game.done && !showing;
  const openPage = i => !!window.BooplandFeed || i%3===0 || !!album.best['p'+(i-1)];
  const completePages = () => E.pages.filter((_,i)=>album.best['p'+i]).length;
  function message() {
    if (preview) return tr('expose')+' · 2.2 s · +4';
    if (showing) {
      if (showing.match) return t('match',{item:t(showing.cards[0].id)})+(game.streak>1?' · '+tr('chain')+' ×'+game.streak:'');
      return game.drift ? tr('swapRule') : t('miss');
    }
    if (game.done) return starText(E.stars(game))+'  '+ (page(game)>=0 ? tr('s'+page(game)) : t('win',{n:game.flips}));
    if (game.hint>=0) return tr('point');
    if (game.face.length) {
      return (game.deck[game.face[0]].ink?'？':t(game.deck[game.face[0]].id))+' · '+game.face.length+'/'+game.size+'  '+t('one');
    }
    return ruleText(game);
  }
  function refresh() {
    const done = finished(), free = game.key[0]==='f', p = page(game);
    const have = game.collected.length-Number(!!showing?.match);
    $('destination').textContent = free ? t('destination') : p>=0 ? chapter(p)+' · '+(p+1)+'/12' : tr('daily')+' · '+game.key.slice(1);
    $('board-title').textContent = done ? t('gallery') : free ? t('board') : tr(game.rule);
    $('progress').textContent = have+' / '+game.count;
    $('flips').textContent = game.flips;
    $('best').textContent = album.best[recordKey(game)] || '—';
    $('par').textContent = game.par;
    $('message').textContent = message();
    $('message').className = showing ? showing.match ? 'yes' : 'no' : done ? 'win' : '';
    $('quality-preview').disabled = busy() || !!game.face.length || game.peeked;
    $('hint').disabled = busy() || game.hints>=2 || game.hint>=0;
    $('hint').title = game.face.length ? tr('point') : tr('againHint');
    $('hint').dataset.left = 2-game.hints;
    $('modes').hidden = !free;
    $('free').hidden = free;
    $('new').querySelector('span').textContent = free ? t('newGame') : tr('retry');
    $('next').textContent = free ? tr('retry') : p>=0 && p<11 ? tr('next') : tr('journey');
    document.querySelector('.finish').hidden = !done;
    document.querySelector('.assist').hidden = done;
    $('daily').classList.toggle('stamped',!!album.best['d'+E.day()]);
    $('journey').classList.toggle('stamped',completePages()===12);
    for (const b of modes) {
      const n = +b.dataset.count;
      b.textContent = t('pairs',{n});
      b.setAttribute('aria-pressed',String(free && n===game.count));
    }
    if (done) {
      [...board.children].forEach((figure,i)=> {
        figure.querySelector('figcaption').textContent = t(game.collected[i]);
      });
    } else {
      [...board.children].forEach((b,i)=>{
        const chosen = showing?.slots.includes(i);
        // The engine has already swapped the two slots. Announce the visible
        // faces until their crossing animation actually lands.
        const card = chosen ? showing.cards[showing.slots.indexOf(i)] : game.deck[i];
        const mounted = game.collected.includes(card.id) && !chosen;
        const up = !mounted && (preview || game.face.includes(i) || chosen);
        b.className = 'photo'+(mounted?' mounted':up?' up':'')+(chosen ? showing.match?' match':' miss':'')+(game.hint===i?' marked':'');
        b.disabled = mounted;
        const label = t(mounted?'empty':up?'open':'card',{n:i+1,item:t(card.id)});
        b.setAttribute('aria-label',label+(game.hint===i?' · '+tr('point'):''));
        b.setAttribute('aria-disabled', String(!!(mounted || up || busy())));
      });
    }
  }
  function showAlbum() {
    board.replaceChildren(...game.collected.map(id=>{
      const print = part('figure','album-print');
      print.append(imageFor(id),part('figcaption'));
      return print;
    }));
  }
  function fillPocket(i,id) {
    const slot = pockets.children[i];
    slot.classList.add('filled');
    slot.style.setProperty('--tone',art.color(id));
    slot.replaceChildren(art.picture(id));
  }
  function keepsake() {
    const subject = page(game)>=0 ? game.subject : album.favorite || game.collected.at(-1) || 'teapot';
    $('keepsake').replaceChildren(imageFor(subject));
  }
  function render() {
    pockets.style.setProperty('--count',game.count);
    pockets.replaceChildren(...Array.from({length:game.count},()=>part('span','pocket')));
    game.collected.forEach((id,i)=>fillPocket(i,id));
    if (game.done) showAlbum();
    else board.replaceChildren(...game.deck.map(makeCard));
    keepsake();
    refresh();
    fitBoard();
  }
  function start(key) {
    clearTimeout(timer);
    callback = showing = null;
    preview = false;
    for (const [animation,node] of flights) { animation.cancel(); node.remove(); }
    flights.clear();
    game = E.create(key);
    closePanel();
    persist();
    render();
  }
  function request(key) {
    nextKey = key;
    if (!game.done && game.log.length) openPanel('restart');
    else start(key);
  }
  function resolve() {
    const turn = showing;
    showing = null;
    const buttons = turn.slots.map(i=>board.children[i]);
    if (turn.match) {
      const id = turn.cards[0].id;
      const focus = buttons.includes(document.activeElement) && document.activeElement.matches(':focus-visible');
      const slot = game.collected.length-1;
      fillPocket(slot,id);
      flyToPocket(id,buttons.at(-1).getBoundingClientRect(),pockets.children[slot]);
      keepsake();
      if (game.done) showAlbum();
      refresh();
      fitBoard();
      if (focus) (board.querySelector('button:enabled') || $('review')).focus({preventScroll:true});
    } else {
      if (game.drift) {
        for (const i of turn.slots) {
          const {id,ink} = game.deck[i];
          board.children[i].querySelector('.front').replaceChildren(imageFor(id,ink));
        }
      }
      refresh();
    }
  }
  function moveApart() {
    const [a,b] = showing.slots.map(i=>board.children[i]);
    if (reducedMotion.matches || !a.animate) { resolve(); return; }
    for (const [from,to,dir] of [[a,b,1],[b,a,-1]]) {
      const x = to.offsetLeft-from.offsetLeft, y = to.offsetTop-from.offsetTop;
      const animation = from.animate([
        {transform:'translate(0,0)'},
        {transform:'translate('+(x/2+dir*12)+'px,'+(y/2-dir*18)+'px) rotate('+dir*7+'deg) scale(.91)'},
        {transform:'translate('+x+'px,'+y+'px)'}
      ],{duration:390, easing:'ease-in-out'});
      flights.set(animation,part('span'));
      animation.onfinish = ()=>flights.delete(animation);
    }
    after(390,resolve);
  }
  function act(i) {
    if (busy() || panel || game.done) return;
    if (i===-2 && !game.face.length) {
      $('message').textContent = tr('againHint');
      return;
    }
    const before = game.turns.length;
    if (!E.act(game,i)) return;
    if (i===-1) {
      preview = true;
      after(2200,()=>{preview=false;refresh();});
    } else if (game.turns.length!==before) {
      showing = game.turns.at(-1);
      showing.columns = Number(board.style.getPropertyValue('--columns'));
      if (showing.match) {
        const id = showing.cards[0].id;
        if (!album.found.includes(id)) album.found.push(id);
        if (game.done) {
          const k = recordKey(game);
          album.best[k] = Math.min(album.best[k]||Infinity,game.flips);
          album.stars[k] = Math.max(album.stars[k]||0,E.stars(game));
        }
        if (!reducedMotion.matches) document.querySelector('.portrait').classList.add('snap');
        after(reducedMotion.matches ? 220 : 510,resolve);
      } else after(game.drift ? 720 : 860,game.drift ? moveApart : resolve);
    }
    refresh();
    persist();
  }
  function closePanel() {
    if (!panel) return;
    panel='';
    dialog.close();
    thaw();
  }
  function openPanel(name) {
    if (!panel) freeze();
    if (name==='review') step = Math.max(0,game.turns.findIndex(x=>!x.match));
    if (name==='shelf') selected = album.favorite || album.found.at(-1);
    panel=name;
    paintPanel();
    if (!dialog.open) dialog.showModal();
    content.scrollTop=0;
    $('close').focus({preventScroll:true});
  }
  function strip(id, text) {
    const wrap=part('div','scrap');
    wrap.append(imageFor(id),part('p','',text));
    return wrap;
  }
  function summary(g) {
    const row=part('div','summary');
    const n=page(g);
    row.append(strip(g.subject,(n<0 ? g.key.slice(1) : (n+1)+' · '+t(g.subject))+'\n'+tr(g.rule)+' · '+g.count+' × '+g.size+' · '+tr('par')+' '+g.par));
    row.append(part('p','',ruleText(g)));
    if (album.best[g.key]) {
      row.append(part('b','',starText(album.stars[g.key])+' · '+t('best')+' '+album.best[g.key]));
      if (n>=0) row.append(part('p','entry',tr('s'+n)));
    }
    return row;
  }
  const weaveKey=saveKey+'-weave';
  let weave;
  try{
    const old=JSON.parse(pageStorage().getItem(weaveKey));
    if(old)weave=E.weave(old.key,old.log);
  }catch{}
  function takeFour(){
    weave ||= E.weave(newFree(6));
    const s=weave;
    function move(action){
      if(action==='new')weave=E.weave(newFree(6));
      else if(!E.weaveMove(s,action))return;
      try{
        if(weave.log.length>4096)pageStorage().removeItem(weaveKey);
        else pageStorage().setItem(weaveKey,JSON.stringify({key:weave.key,log:weave.log}));
      }catch{memoryOnly=true;}
      paintPanel();
      const next=content.querySelector('.weave button:enabled')||footer.querySelector('button.primary');
      if(next)next.focus({preventScroll:true});
    }
    const grid=part('div','weave');
    s.deck.forEach((id,i)=>{
      const j=s.picks.indexOf(i);
      const b=action('',()=>move(i),'tile');
      b.dataset.photo=i;
      b.disabled=!id||j>=0||s.picks.length===4;
      b.setAttribute('aria-label',t(!id?'empty':j>=0?'open':'card',{n:i+1,item:id&&j>=0?t(id):''}));
      if(!id)b.textContent='✓';
      else if(j>=0)b.append(imageFor(id),part('b','',j+1+' · '+'ABAB'[j]));
      else b.append(part('span','back-number',String(i+1)));
      grid.append(b);
    });
    const count=part('p','ledger',(6-s.left)+' / 6  ·  '+t('flips')+' '+(s.turns*4+s.picks.length));
    count.setAttribute('role','status');
    content.append(part('p','weave-copy',tr('weaveRule')),grid,count);
    footer.append(action('‹ '+tr('journey'),()=>openPanel('journey')));
    if(!s.left){
      count.prepend('✓  ');
      footer.append(action(tr('retry'),()=>move('new'),'new-game primary'));
    }else if(s.picks.length===4){
      if(s.match)footer.append(action('✓  A B A B',()=>move(-3),'new-game primary'));
      else {
        footer.append(action('1 ← 2',()=>move(-1),'new-game primary'),
          action('1 → 2',()=>move(-2),'new-game primary'));
      }
    }
  }
  function journey() {
    const practice=action('A B A B  ·  '+tr('weave'),()=>openPanel('weave'),'new-game');
    practice.id='weave-start';content.append(practice);
    const n = completePages();
    const stars = E.pages.reduce((total,_,i)=>total+(album.stars['p'+i]||0),0);
    content.append(part('p','ledger',(n===12 ? tr('all')+' · ' : '')+n+'/12   ·   ★ '+stars+'/36'));
    for (let i=0;i<12;i+=3) {
      const row=part('div','route');
      content.append(part('h3','',chapter(i)),row);
      for (let j=i;j<i+3;j++) {
        const g=E.create('p'+j);
        const b=action('',()=>{selected=j;openPanel('page');},'tile');
        b.dataset.page=j;
        const badge = album.stars[g.key] ? starText(album.stars[g.key]) : openPage(j) ? tr(g.rule) : '—';
        b.append(imageFor(g.subject),part('span','',(j+1)+' · '+badge));
        b.disabled = !openPage(j);
        row.append(b);
      }
    }
    content.append(part('p','',tr('unlock')),part('p','',tr('medals')));
  }
  function shelf() {
    content.append(part('p','',album.found.length+'/12 · '+tr('seen')));
    const grid=part('div','vault');
    for (const id of E.ids) {
      const got=album.found.includes(id);
      const b=action('',()=>{selected=id;paintPanel();content.querySelector('[aria-pressed=true]').focus({preventScroll:true});},'tile');
      b.disabled=!got;
      b.setAttribute('aria-pressed',String(selected===id));
      b.append(imageFor(id,!got),part('span','',(album.favorite===id?'★ ':'')+(got?t(id):'…')));
      grid.append(b);
    }
    content.append(grid);
    if (selected) {
      const n=E.pages.findIndex(([,pool])=>E.ids[pool[0]]===selected);
      content.append(strip(selected,album.best['p'+n] ? tr('s'+n) : tr('notes')+' · '+chapter(n)+' '+(n+1)+'/12'));
      const fav=action((album.favorite===selected?'✓ ':'')+tr('favorite'),()=>{
        album.favorite=album.favorite===selected ? null : selected;
        keepsake();persist();paintPanel();
      },'new-game primary');
      footer.append(fav);
    }
  }
  // Replay the information available before this turn, carrying known
  // faces across swaps. Unseen slots stay anonymous in the review.
  function traceBoard(turn) {
    const slots = Array(game.deck.length).fill(null);
    for (let j=0;j<step;j++) {
      const past=game.turns[j];
      past.slots.forEach((i,k)=>{
        slots[i] = past.match ? false : past.cards[game.drift ? 1-k : k];
      });
    }
    turn.slots.forEach((i,k)=>{ slots[i]=turn.cards[k]; });
    const map=part('div','trace');
    map.style.setProperty('--across',turn.columns || (game.deck.length>=18?6:4));
    slots.forEach((card,i)=>{
      const active=turn.slots.includes(i);
      const cell=part('span',active ? (turn.match?'hit':'missed') : '');
      if (card) cell.append(imageFor(card.id,card.ink));
      else cell.textContent=card===false?'✓':'';
      cell.append(part('small','',String(i+1)));
      map.append(cell);
    });
    return map;
  }
  function review() {
    const turn=game.turns[step];
    const box=part('div','recap');
    box.append(part('b','',starText(E.stars(game))+' · '+t('flips')+' '+game.flips+'/'+game.par),
      part('span','',tr('misses')+' '+game.misses+' · '+tr('chain')+' ×'+game.longest),
      part('span','',game.peeked || game.hints ? tr('expose')+' +'+(game.peeked?4:0)+' · '+tr('hint')+' +'+(game.hints*2) : '✓ '+tr('perfect')));
    const cards=part('div','contact');
    turn.slots.forEach((i,j)=>{
      const {id,ink}=turn.cards[j];
      const f=part('figure','tile');
      const where='#'+(i+1)+(!turn.match && game.drift?' → #'+(turn.slots[1-j]+1):'');
      f.append(imageFor(id,ink),part('figcaption','',t(id)+'\n'+where));
      cards.append(f);
    });
    const bar=part('div','timeline');
    game.turns.forEach((x,j)=>{
      const b=action(x.match?'✓':'×',()=>{step=j;paintPanel();},x.match?'hit':'missed');
      b.setAttribute('aria-pressed',String(step===j));
      b.setAttribute('aria-label',(j+1)+' · '+(x.match?'✓':'×'));
      bar.append(b);
    });
    content.append(box,cards,part('p','caption',(step+1)+' / '+game.turns.length+' · '+t('flips')+' '+turn.cost+' · '+(turn.match?'✓':game.drift?tr('swapRule'):t('miss'))),bar);
    content.append(traceBoard(turn));
    if (game.misses) content.append(part('p','',tr('again')));
    content.append(part('p','',tr('medals')));
    const prev=action('‹ '+tr('back'),()=>{step--;paintPanel();});
    const next=action(tr('forward')+' ›',()=>{step++;paintPanel();});
    prev.disabled=step===0;
    next.disabled=step===game.turns.length-1;
    footer.append(prev,next);
    requestAnimationFrame(()=>{bar.scrollLeft=step*48-bar.clientWidth/2+24;});
  }
  function paintPanel() {
    const updating = dialog.open && dialog.dataset.panel===panel;
    const focused = updating ? [...footer.children].indexOf(document.activeElement) : -1;
    const onTurn = updating && document.activeElement?.closest('.timeline');
    const scroll = updating ? content.scrollTop : 0;
    dialog.dataset.panel=panel;
    $('rules-title').textContent = panel==='help' ? t('help') : panel==='page' ? chapter(selected) : tr(panel);
    content.replaceChildren();
    footer.replaceChildren();
    const launch = key => footer.append(action(tr('play'),()=>request(key),'new-game primary'));
    if (panel==='journey') journey();
    if (panel==='weave') takeFour();
    if (panel==='page') {
      const g=E.create('p'+selected);
      content.append(summary(g),part('p','',tr('medals')));
      footer.append(action('‹ '+tr('journey'),()=>openPanel('journey')));
      launch(g.key);
    }
    if (panel==='shelf') shelf();
    if (panel==='daily') {
      const g=E.create('d'+E.day());
      content.append(summary(g),part('p','',tr('today')));
      const days=part('div','days');
      for (let i=6;i>=0;i--) {
        const d=new Date();
        d.setDate(d.getDate()-i);
        const value=album.stars['d'+E.day(d)];
        days.append(part('span',value?'won':'',d.getDate()+'\n'+(value?'★'+value:'·')));
      }
      content.append(days,part('p','',tr('medals')));
      launch(g.key);
    }
    if (panel==='help') {
      content.append(strip(game.subject,tr(game.rule)+'\n'+ruleText(game)));
      if (game.size===2) content.append(part('p','',t('instructions')));
      content.append(part('p','',tr('aids')),part('p','',tr('medals')),part('p','',t('scoring')));
      if (!memoryOnly) content.append(part('p','',window.BooplandFeed?.saveNote ?? t('localRecord')));
    }
    if (panel==='restart') {
      content.append(part('p','',tr('warn')));
      footer.append(action(tr('resume'),closePanel),action(tr('play'),()=>start(nextKey),'new-game primary'));
    }
    if (panel==='pause') {
      content.append(strip(game.subject,tr(game.rule)+' · '+game.collected.length+'/'+game.count+'\n'+t('flips')+' '+game.flips+' · '+tr('par')+' '+game.par));
      const back=part('a','nav-link',BooplandI18n.t('common.back'));
      back.href=BooplandI18n.withLanguage('../../games.html');
      footer.append(back,action(tr('resume'),closePanel,'new-game primary'));
    }
    if (panel==='review') review();
    if (memoryOnly) content.prepend(part('p','no',tr('session')));
    if (!footer.childElementCount) footer.append(action(t('close'),closePanel,'new-game primary'));
    if (onTurn) content.querySelector('.timeline [aria-pressed="true"]')?.focus({preventScroll:true});
    if (focused>=0) {
      const target=footer.children[focused];
      (target?.disabled ? footer.querySelector('button:enabled') : target)?.focus({preventScroll:true});
    }
    if (updating) content.scrollTop=scroll;
  }

  board.addEventListener('click',e=>{
    const b=e.target.closest('button.photo');
    if (b) act(+b.dataset.index);
  });
  board.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const cols=Number(board.style.getPropertyValue('--columns'));
    const steps={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols};
    if (!Object.hasOwn(steps,e.key) || !e.target.matches('button.photo')) return;
    e.preventDefault();
    for (let i=+e.target.dataset.index+steps[e.key];i>=0 && i<board.children.length;i+=steps[e.key]) {
      if (!board.children[i].disabled) { board.children[i].focus({preventScroll:true}); break; }
    }
  });
  for (const b of modes) b.onclick=()=>{if (game.count!==+b.dataset.count) request(newFree(+b.dataset.count));};
  for (const name of ['pause','help','journey','shelf','daily','review']) $(name).onclick=()=>openPanel(name);
  $('new').onclick=()=>request(game.key[0]==='f' ? newFree(game.count) : game.key);
  $('next').onclick=()=>{
    if (game.key[0]==='f') start(game.key);
    else if (page(game)>=0 && page(game)<11) { selected=page(game)+1;openPanel('page'); }
    else openPanel('journey');
  };
  $('free').onclick=()=>request(newFree(6));
  $('quality-preview').onclick=()=>act(-1);
  $('hint').onclick=()=>act(-2);
  $('close').onclick=closePanel;
  dialog.oncancel=e=>{e.preventDefault();closePanel();};
  document.querySelector('.portrait').addEventListener('animationend',()=>document.querySelector('.portrait').classList.remove('snap'));
  window.BooplandDay?.onChange(() => {
    $('daily').classList.toggle('stamped',!!album.best['d'+E.day()]);
    if(panel==='daily')paintPanel();
  });
  window.addEventListener('boopland:languagechange',()=>{refresh();fitBoard();if(panel)paintPanel();});
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && !panel && game.log.length && !finished()) openPanel('pause');
    if (!document.hidden && panel==='daily') paintPanel();
  });
  new ResizeObserver(fitBoard).observe(area);
  render();
  // The loader also decodes the WebP as an HTML image. A failed SVG request
  // must not be hidden by a later successful decode of the same URL.
  const firstPrint = board.querySelector('image');
  if (firstPrint) window.BooplandLoader?.waitFor(new Promise((resolve,reject)=>{
    firstPrint.addEventListener('load',resolve,{once:true});
    firstPrint.addEventListener('error',reject,{once:true});
  }));
})();