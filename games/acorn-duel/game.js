(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const E = window.AcornDuel, I = window.BooplandI18n, feed = window.BooplandFeed;
  // The shared loader offers a retry if a preceding script was unavailable.
  if (!E || !I || I.t('acorn-duel.title') === 'acorn-duel.title') return;
  const t = (key, values) => I.t('acorn-duel.' + key, values);
  const tr = (element, key) => element.setAttribute('aria-label', element.title = t(key));
  const icon = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
  const pad = x => String(x).padStart(2, '0');
  const plus = x => x > 0 ? '+' + x : String(x).replace('-', '−');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const grid = $('#grid'), sheet = $('#sheet'), contents = $('#contents');
  const levels = ['easy','normal','hard'];
  const key = 'boopland.acorn-duel.v1';
  const today = () => {
    const d = new Date();
    return String(d.getFullYear()) + pad(d.getMonth()+1) + pad(d.getDate());
  };
  const dateLabel = date => date.slice(0,4)+'-'+date.slice(4,6)+'-'+date.slice(6);
  const bookId = index => 'p' + index;
  const inBook = id => /^p\d+$/.test(id) && +id.slice(1) < E.total;
  const mode = id => inBook(id) || id === 'daily' ? 'book' : id.replace(/Shift$/,'');
  const boardAt = (game, moves = game.moves) => E.position(game.piles, game.start, moves, game.shift);

  let unavailable = false;
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next, other, before) {
      const cleared = Array.isArray(other.wins) ? other.wins.filter(i => typeof i === 'string' && inBook(i)) : [];
      next.wins = [...new Set([...cleared, ...next.wins])];
      if (/^\d{8}$/.test(other.dailyWin) && (!next.dailyWin || other.dailyWin > next.dailyWin))
        next.dailyWin = other.dailyWin;
      for (const [k,v] of Object.entries(other.slots || {})) {
        if (k === 'daily' && next.slots.daily && next.slots.daily.date !== v?.date) {
          if (v?.date === today() && Array.isArray(v.moves) && Array.isArray(v.piles)) next.slots.daily = v;
          continue;
        }
        if ((inBook(k) || ['bot','duo','daily','botShift','duoShift'].includes(k)) &&
            JSON.stringify(next.slots[k]) === JSON.stringify(before.slots?.[k])) next.slots[k] = v;
      }
    }
  });
  function load() {
    const data = {slots:{}, wins:[], sound:true, active:'p0'};
    try {
      const file = JSON.parse(tabSave.getItem(key));
      if (!file || typeof file !== 'object') return data;
      data.sound = file.sound !== false;
      if (Array.isArray(file.wins)) data.wins = [...new Set(file.wins.filter(id => typeof id === 'string' && inBook(id)))];
      for (const [id, game] of Object.entries(file.slots || {})) {
        if (!inBook(id) && !['daily','bot','duo','botShift','duoShift'].includes(id)) continue;
        if ((game?.shift ?? false) !== id.endsWith('Shift')) continue;
        if (!game || !Array.isArray(game.moves) || game.moves.length > 25 || !Array.isArray(game.piles)) continue;
        const n = Math.sqrt(game.piles.length);
        if (![3,4,5].includes(n) || !game.piles.every(v => Number.isInteger(v) && v >= 0 && v <= 6)) continue;
        if (!Number.isInteger(game.start) || game.start < 0 || game.start >= n || ![0,1,2].includes(game.skill)) continue;
        if (id === 'daily' && (typeof game.date !== 'string' || !/^\d{8}$/.test(game.date))) continue;
        if (mode(id) === 'book') {
          const ref = id === 'daily' ? E.daily(game.date) : E.puzzle(+id.slice(1));
          if (ref.start !== game.start || ref.piles.join() !== game.piles.join() || game.skill !== 2) continue;
        } else if (game.piles.includes(0)) continue;
        try { boardAt(game); data.slots[id] = game; } catch { /* Skip a broken move list. */ }
      }
      if (typeof file.active === 'string' && Object.hasOwn(data.slots,file.active)) data.active = file.active;
      if (typeof file.dailyWin === 'string') data.dailyWin = file.dailyWin;
    } catch { /* A new save can replace malformed JSON. */ }
    return data;
  }
  const data = load();
  const save = (setting) => {
    try { tabSave.setItem(key, JSON.stringify(data), setting); unavailable = false; }
    catch { unavailable = true; }
  };
  const newGame = (id, n, skill = 2) => {
    const date = today();
    const board = inBook(id) ? E.puzzle(+id.slice(1)) : id === 'daily' ? E.daily(date) : E.match(n, mode(id) === 'duo', id.endsWith('Shift'));
    return {...board, date, skill, moves:[], ...(id.endsWith('Shift') ? {shift:true} : {})};
  };
  let id = bookId(feed?.pick(E.total) ?? 0);
  if (!feed) id = data.active;
  let game = data.slots[id] ?? newGame(id);
  let review = -1, hint = false, focus = -1, timer, joyTimer, busy = false;
  let tab, arrows, panel, skill, size, state, over, thinking, invalid = false;
  let followTurn = false;
  const players = $$('#scores section');
  const isDuo = () => mode(id) === 'duo';
  const name = side => t(isDuo() ? side ? 'p2' : 'p1' : side ? 'them' : 'you');
  const label = () => {
    if (inBook(id)) return t('book') + '  ' + pad(+id.slice(1)+1) + ' / ' + E.total;
    if (id === 'daily') {
      const date = new Date(dateLabel(game.date)+'T12:00:00');
      const short = Number.isNaN(date.valueOf()) ? dateLabel(game.date) :
        date.toLocaleDateString(I.language,{month:'numeric',day:'numeric'});
      return t('daily') + ' · ' + short;
    }
    return (game.shift?'↷ ':'') + (isDuo() ? t('duo') : t('bot') + ' · ' + t(levels[game.skill])) + ' · ' + state.n + '×' + state.n;
  };
  const commit = () => {
    data.active = id;
    data.slots[id] = game;
    const position = boardAt(game);
    if (position.options.length === 0) {
      const [a,b] = position.score;
      if (a > b && inBook(id) && !data.wins.includes(id)) data.wins.push(id);
      if (a > b && id === 'daily') data.dailyWin = game.date;
    }
    save();
  };

  // Brief, user-triggered wooden taps. Sound is optional.
  let audio;
  function enableSound() {
    if (!data.sound || document.hidden) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch { audio = null; }
  }
  function tap(pitch, delay = 0) {
    if (!audio || !data.sound || document.hidden) return;
    const start = audio.currentTime + delay;
    const tone = audio.createOscillator(), gain = audio.createGain();
    tone.type = 'triangle';
    tone.frequency.setValueAtTime(pitch,start);
    tone.frequency.exponentialRampToValueAtTime(pitch*.65,start+.09);
    gain.gain.setValueAtTime(.001,start);
    gain.gain.exponentialRampToValueAtTime(.075,start+.006);
    gain.gain.exponentialRampToValueAtTime(.001,start+.14);
    tone.connect(gain).connect(audio.destination);
    tone.start(start); tone.stop(start+.15);
  }
  document.addEventListener('pointerdown',enableSound,{once:true});
  document.addEventListener('keydown',enableSound,{once:true});

  function setLine(box, line) {
    const {n} = state, step = 90/n;
    const vertical = line >= n, offset = 5 + (line % n) * step;
    Object.assign(box.style, {
      top:(vertical ? 4.7 : offset) + '%', left:(vertical ? offset : 4.7) + '%',
      height:(vertical ? 90.6 : step) + '%', width:(vertical ? step : 90.6) + '%'
    });
    box.hidden = false;
  }
  const coord = i => String.fromCharCode(65+i%state.n) + (Math.floor(i/state.n)+1);
  function preview(i) {
    if (!thinking && !over && review < 0 && state.options.includes(i)) {
      setLine($('#guide'),state.next[i+state.side*game.piles.length]);
    } else $('#guide').hidden = true;
  }
  function paintBoard(moves, analysis, actual) {
    const {piles,n,options,mask,line} = state;
    grid.style.setProperty('--n',n);
    $('#guide').hidden = true;
    const lane = $('#lane');
    if (!over) {
      const changed = lane.hidden || lane.dataset.line !== String(line);
      setLine(lane,line);
      if (changed && !reduced.matches) {
        lane.dataset.line = line;
        lane.classList.remove('reveal');
        void lane.offsetWidth;
        lane.classList.add('reveal');
      }
    } else lane.hidden = true;
    const best = analysis?.choices[0];
    const right = review >= 0 && actual.margin === best.margin;
    const shown = right ? actual.i : best?.i;
    const hadFocus = grid.contains(document.activeElement);
    const recent = moves[moves.length-1];
    if (!options.includes(focus)) focus = options[0];
    const fragment = document.createDocumentFragment();
    piles.forEach((v,i) => {
      const el = document.createElement('button');
      el.dataset.cell = i;
      el.className = 'cell' + (i%n ? '' : ' firstCol') + (i<n ? ' firstRow' : '');
      const legal = options.includes(i) && !thinking && review < 0;
      el.setAttribute('aria-disabled',String(!legal));
      el.tabIndex = legal && i === focus ? 0 : -1;
      let info = t('empty');
      if (mask & 1 << i) {
        if (legal) el.classList.add('legal');
        el.style.setProperty('--tilt', ((i*17 + v*5)%13-6)+'deg');
        el.innerHTML = '<img alt="" draggable="false" class="pile" src="pile'+v+'.webp"><b>'+v+'</b>';
        info = t('pile',{v});
        if (game.shift && E.arrowPile(n,i)) {
          const arrow=state.side?'↓':'→';
          el.innerHTML+='<span class="lane-jump" aria-hidden="true">'+arrow+'</span>';
          const lane=state.next[i+state.side*piles.length]%n+1;
          info+=' · '+t('shift')+' · '+t(state.side?'giveH':'giveV',{n:lane});
        }
        if (legal) info += ' · ' + t('take');
        if (i === shown || i === actual?.i) {
          el.classList.add('marked');
          if (i !== shown) el.classList.add('missed');
          el.innerHTML += '<i class="circle"></i><i class="badge">'+icon(i===shown?'check':'close')+'</i>';
          info += ' · '+t(i===shown ? analysis.exact ? 'best' : 'pick' : 'played');
        }
      } else if (v) {
        const side = moves.indexOf(i) % 2;
        if (i === recent) el.classList.add('last');
        el.innerHTML = '<span class="used '+(side?'theirs':'')+'">'+ icon(side?'paw':'leaf')+'<b>+'+v+'</b></span>';
        info = name(side)+' +'+v;
      } else {
        el.classList.add('empty');
        el.innerHTML = '<span></span>';
      }
      el.setAttribute('aria-label',coord(i)+' · '+info);
      fragment.append(el);
    });
    grid.replaceChildren(fragment);
    if (hadFocus && !thinking && !over) grid.querySelector('[tabindex="0"]')?.focus({preventScroll:true});
  }

  function writeNotes(analysis, actual) {
    const {line,n,side,score,piles} = state;
    const axis = {n:line%n+1}, winner = score[0]>score[1] ? 0 : 1;
    let message, detail;
    const prompt = $('#call');
    prompt.querySelector('svg').style.display = over || review >= 0 || hint ? 'none' : '';
    if (review >= 0) {
      const best = analysis.choices[0], diff = score[side] - score[1-side];
      message = (review+1)+' / '+game.moves.length+'  ·  '+name(side)+'  +'+piles[actual.i];
      const scope = analysis.exact ? 'margin' : 'estimate';
      detail = (best.margin === actual.margin ? t(analysis.exact?'best':'pick') : t('instead',{v:piles[best.i]}))
        +' · '+t(scope)+' '+plus(diff+actual.margin)+(best.margin === actual.margin ? '' : ' → '+plus(diff+best.margin));
    } else if (over) {
      message = score[0] === score[1] ? t('tie') : isDuo() ? t('won',{who:name(winner)}) : t(winner ? 'lost' : 'win');
      detail = t(side ? 'endV':'endH',axis)+' · '+score[0]+' ∶ '+score[1];
      if (inBook(id) && winner === 0 && data.wins.length === E.total) message = t('complete',{total:E.total});
    } else if (hint) {
      const best = analysis.choices[0];
      const diff = score[side]-score[1-side]+best.margin;
      message = t('try',{v:piles[best.i]});
      const after = boardAt(game,[...game.moves,best.i]);
      const transfer = after.options.length ? (side ? 'giveH' : 'giveV') : (side ? 'endH' : 'endV');
      detail = t(analysis.exact ? 'margin' : 'estimate')+' '+plus(diff)+' · '+t(transfer,{n:after.line%n+1});
    } else {
      message = thinking ? t('thinking',axis) : isDuo() ? t(side?'duoV':'duoH',axis) : t('row',axis);
      const last = game.moves.at(-1);
      if (invalid) detail = t('invalid');
      else if (game.shift) detail=t('shiftIntro');
      else if (!game.moves.length) detail = t(isDuo()?'duoIntro':'intro');
      else detail = name(1-side)+'  +'+piles[last]+'   ·   '+t(thinking?'thenH':side?'vertical':'horizontal');
    }
    prompt.querySelector('strong').textContent = message;
    $('#detail').textContent = detail;
  }
  function paint() {
    const reviewing = review >= 0;
    const moves = reviewing ? game.moves.slice(0,review) : game.moves;
    state = boardAt(game,moves);
    const {score,side,options} = state;
    over = options.length === 0;
    thinking = !over && !reviewing && !isDuo() && side === 1;
    const won = score[0] > score[1];
    const analysis = (reviewing || hint) && !over ? E.rank(state) : null;
    const actual = reviewing ? analysis.choices.find(m => m.i === game.moves[review]) : null;
    $('#game').classList.toggle('vertical',over ? score[1]>score[0] : !!side);
    $('#mode').textContent = label();
    $('#modes').title = t('modes');
    $('#modes').setAttribute('aria-label',label()+' · '+t('modes'));
    tr($('#sound'),data.sound?'mute':'unmute');
    $('#sound use').setAttribute('href',data.sound?'#on':'#off');
    players.forEach((player,s) => {
      player.classList.toggle('active',over ? score[s]>score[1-s] : side===s);
      player.querySelector('span').textContent = name(s);
      player.querySelector('b').textContent = score[s];
      const joy = over ? score[s]>score[1-s] : busy && side!==s;
      player.querySelector('img').src = (s?'ginger':'hazel')+(joy?'-joy':'')+'.webp';
    });
    $('#play').hidden = reviewing;
    $('#turns').hidden = !reviewing;
    $('#prev').disabled = review <= 0;
    $('#step').disabled = review === game.moves.length-1;
    $('#branch').disabled = !isDuo() && side === 1;
    $('#takeBack').disabled = !moves.length;
    $('#replay').disabled = !game.moves.length;
    $('#hint').disabled = thinking;
    $('#hint').hidden = over;
    $('#hint').setAttribute('aria-pressed',String(hint));
    $('#next').hidden = !over;
    $('#next').textContent = t(inBook(id) && won ? (+id.slice(1)+1 < E.total ? 'next' : 'book') : mode(id) === 'book' ? 'retry' : 'new');
    paintBoard(moves,analysis,actual);
    writeNotes(analysis,actual);
  }

  function schedule() {
    clearTimeout(timer);
    if (!thinking || sheet.open || document.hidden) return;
    timer = setTimeout(() => {
      if (thinking && !sheet.open && !document.hidden) move(E.rank(state,game.skill).choices[0].i);
    }, reduced.matches ? 530 : 880);
  }
  function stopEffects() {
    clearTimeout(timer);
    clearTimeout(joyTimer);
    busy = false;
    players.forEach(el => el.classList.remove('pop'));
    $$('.flying').forEach(el => el.remove());
  }
  function move(i) {
    if (document.hidden || sheet.open || review >= 0 || !state.options.includes(i)) return;
    stopEffects();
    const {side,piles} = state;
    const start = grid.children[i].getBoundingClientRect();
    const player = players[side], end = player.querySelector('b').getBoundingClientRect();
    const keepKeys = (grid.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) ||
      (followTurn && thinking && document.activeElement === $('#takeBack'));
    tap(side?500:670);
    game.moves.push(i);
    hint = invalid = false;
    busy = true;
    focus = -1;
    commit();
    paint();
    const gain = piles[i];
    if (!reduced.matches && player.animate) {
      player.classList.add('pop');
      const x = start.left + start.width/2, y = start.top + start.height*.4;
      const dx = end.left+end.width/2-x, dy = end.top+end.height/2-y;
      for(let j=0;j<Math.min(gain,3);j++) {
        const piece = document.createElement('img');
        piece.className = 'flying';
        piece.alt = '';
        piece.src = 'acorn.webp';
        const width = Math.min(start.width*.38,52);
        Object.assign(piece.style,{width:width+'px',left:x-width/2+'px',top:y-width/2+'px'});
        document.body.append(piece);
        piece.animate([
          {transform:'rotate(-45deg)'},
          {transform:'translate('+(dx*.5+j*13)+'px,'+(dy*.5-44)+'px) rotate(36deg)'},
          {transform:'translate('+dx+'px,'+dy+'px) scale(.42)',opacity:0}
        ],{duration:420,delay:45*j,easing:'ease-out',fill:'both'}).onfinish = () => piece.remove();
      }
    }
    if (over) { tap(740,.17); tap(state.score[0]>=state.score[1]?970:460,.28); }
    followTurn = keepKeys && thinking;
    if (keepKeys) (over ? $('#next') : thinking ? $('#takeBack') : grid.children[focus]).focus({preventScroll:true});
    joyTimer = setTimeout(() => {
      busy = false;
      player.classList.remove('pop');
      if (!over) player.querySelector('img').src = (side?'ginger':'hazel')+'.webp';
    },740);
    schedule();
  }

  function refresh() {
    stopEffects();
    followTurn = false;
    hint = invalid = false;
    focus = -1;
    paint();
    schedule();
  }
  function update(nextId, value) {
    if (sheet.open) sheet.close();
    id = nextId;
    game = value;
    review = -1;
    commit();
    refresh();
  }
  function openSlot(nextId) {
    const saved = nextId === 'daily' && data.slots.daily?.date !== today()
      ? load().slots.daily : data.slots[nextId];
    const resume = saved && (nextId !== 'daily' || saved.date === today()) && boardAt(saved).options.length;
    update(nextId, resume ? saved : newGame(nextId));
  }
  const rewind = length => update(id,{...game,moves:game.moves.slice(0,length)});
  $('#takeBack').onclick = () => rewind(isDuo() ? game.moves.length-1 : Math.floor((game.moves.length-1)/2)*2);
  $('#hint').onclick = () => { hint = !hint; invalid = false; paint(); };
  $('#next').onclick = () => {
    if (inBook(id) && state.score[0] > state.score[1]) {
      const next = +id.slice(1)+1;
      if (next < E.total) openSlot(bookId(next));
      else showSheet('modes');
    } else if (mode(id) === 'book') rewind(0);
    else update(id,newGame(id,state.n,game.skill));
  };
  $('#replay').onclick = () => { review = 0; refresh(); $('#step:enabled, #exit').focus({preventScroll:true}); };
  $('#prev').onclick = () => { review--; refresh(); };
  $('#step').onclick = () => { review++; refresh(); };
  $('#branch').onclick = () => rewind(review);
  $('#exit').onclick = () => { review = -1; refresh(); $('#replay').focus({preventScroll:true}); };
  $('#sound').onclick = () => {
    data.sound = !data.sound;
    if (data.sound) { enableSound(); tap(670); }
    else audio?.suspend().catch(()=>{});
    save('sound');
    paint();
  };
  grid.addEventListener('click',e => {
    const el = e.target.closest('.cell');
    if (!el || over || thinking || review >= 0) return;
    const i = +el.dataset.cell;
    if (state.options.includes(i)) move(i);
    else {
      tap(160);
      hint = false;
      invalid = true;
      paint();
      if (!reduced.matches) $('#lane').animate?.([{opacity:.4},{opacity:1}],{duration:240});
    }
  });
  grid.addEventListener('pointerover',e => {
    if(e.pointerType === 'mouse') preview(+(e.target.closest('.cell')?.dataset.cell));
  });
  grid.addEventListener('pointerleave',() => preview(-1));
  grid.addEventListener('focusin', e => {
    if(!e.target.matches('.legal:focus-visible')) return;
    focus = +e.target.dataset.cell;
    for(const el of grid.children) el.tabIndex = el === e.target ? 0 : -1;
    preview(focus);
  });
  grid.addEventListener('focusout',() => preview(-1));
  document.addEventListener('keydown',e => {
    if (sheet.open || e.altKey || e.ctrlKey || e.metaKey || document.hidden) return;
    const delta = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
    if (review >= 0) {
      if (delta) { e.preventDefault(); $(delta>0?'#step':'#prev').click(); }
      if (e.key === 'Escape') $('#exit').click();
      return;
    }
    if (e.repeat && !delta) { if(e.key==='Enter'||e.key===' ')e.preventDefault(); return; }
    if (e.key.toLowerCase() === 'z') $('#takeBack').click();
    if (over || thinking) return;
    if (e.key.toLowerCase() === 'h') $('#hint').click();
    const {options,n,side} = state;
    if (delta) {
      e.preventDefault();
      const index = grid.contains(document.activeElement) ? (options.indexOf(focus)+delta+options.length)%options.length : delta > 0 ? 0 : options.length-1;
      grid.children[options[index]].focus({preventScroll:true});
    }
    if (/^[1-5]$/.test(e.key)) {
      const i = options.find(i => (side ? Math.floor(i/n) : i%n) === +e.key-1);
      if(i != null) move(i);
    }
  });

  function button(root, text, className, fn) {
    const el = document.createElement('button');
    el.textContent = text;
    el.className = className;
    el.onclick = fn;
    root.append(el);
    return el;
  }
  function part(tag,style,text) {
    const el = document.createElement(tag);
    el.className = style;
    if (text) el.textContent = text;
    contents.append(el);
    return el;
  }
  function group(groupId, names, value, fn) {
    const tabs = groupId === 'tabs';
    const box = part('div',tabs?'tabs':'group');
    box.id = groupId;
    names.forEach((text,i) => {
      const btn = button(box,text,tabs?'':'choice',() => {
        fn(i);
        fillSheet();
        contents.querySelector('#'+groupId).children[i].focus({preventScroll:true});
      });
      btn.setAttribute('aria-pressed',String(i===value));
    });
  }
  function fillSheet() {
    $('#sheetTitle').textContent = t(panel);
    contents.replaceChildren();
    if (panel === 'help') {
      ['howH','howV','goal'].forEach((key,i) => {
        const line = part('div','rule');
        const image = new Image();
        image.src = ['hazel','ginger','sprout'][i]+'.webp';
        image.alt = '';
        const words = document.createElement('p');
        words.textContent = t(key);
        line.append(image,words);
      });
      part('p','',t('read'));
      if(game.shift) part('p','',t('shiftRule'));
      part('p','small',t('keys'));
      button(contents,t('ok'),'primary',() => sheet.close());
    } else if (panel === 'reset') {
      part('p','',t('confirm'));
      button(contents,t('reset'),'primary',() => rewind(0)).id = 'yes';
      button(contents,t('cancel'),'',() => sheet.close()).style.width='100%';
    } else {
      const modes = ['book','bot','duo'];
      group('tabs',modes.map(k=>t(k)),modes.indexOf(tab),i => {
        tab = modes[i];
        size = Math.sqrt(data.slots[tab+(arrows?'Shift':'')]?.piles.length || 16);
      });
      if (tab === 'book') {
        part('p','',t('cleared',{k:data.wins.length,total:E.total}));
        const list = part('div','');
        list.id = 'levels';
        for (let j=0;j<E.total;j++) {
          const slot = bookId(j), saved = data.slots[slot];
          const done = data.wins.includes(slot);
          const pending = saved?.moves.length && boardAt(saved).options.length;
          const btn = button(list,pad(j+1),'choice',()=> openSlot(slot));
          btn.dataset.level = j;
          btn.classList.toggle('won',done);
          btn.classList.toggle('pending',!!pending);
          btn.classList.toggle('current',slot===id);
          if(done) btn.innerHTML += icon('check');
          btn.setAttribute('aria-label',t('book')+' '+(j+1)+' · '+(3+Math.floor(j/8))+'×'+(3+Math.floor(j/8))+(done?' · '+t('win'):'')+(pending?' · '+t('resume'):''));
        }
        const clock = button(contents,'','',()=>openSlot('daily'));
        clock.id = 'daily';
        dailyEntry(clock);
      } else {
        const target = tab+(arrows?'Shift':'');
        group('variant',[t('classic'),'↷ '+t('shift')],+arrows,i=>arrows=!!i);
        if (arrows) part('p','small',t('shiftRule'));
        part('p','',t('size'));
        group('size',['3 × 3','4 × 4','5 × 5'],size-3,i=>size=i+3);
        if (tab === 'bot') {
          part('p','',t('skill'));
          group('strength',levels.map(k=>t(k)),skill,i=>skill=i);
          part('p','small',t(['easyRule','normalRule','hardRule'][skill]));
        } else part('p','small',t('duoRule'));
        button(contents,t('new'),'primary',()=>update(target,newGame(target,size,tab==='bot'?skill:2))).id='deal';
        const slot = data.slots[target];
        if (slot?.moves.length && boardAt(slot).options.length) {
          const n = Math.sqrt(slot.piles.length);
          button(contents,t('resume')+' · '+n+'×'+n+(tab==='bot'?' · '+t(levels[slot.skill]):''),'',()=>update(target,slot)).id='resume';
        }
      }
      part('p','small',feed?.saveNote || t(unavailable?'noSave':tab==='book'?'saved':'savedMatch'));
    }
  }
  function showSheet(key) {
    clearTimeout(timer);
    panel = key;
    tab = mode(id);
    arrows = !!game.shift;
    skill = data.slots.bot?.skill ?? 1;
    size = state.n;
    fillSheet();
    sheet.showModal();
    contents.scrollTop = 0;
  }
  $('#help').onclick = () => showSheet('help');
  function dailyEntry(clock) {
    if (!clock) return;
    clock.textContent = t('daily')+' · '+dateLabel(today());
    if (data.dailyWin === today()) clock.insertAdjacentHTML('beforeend',icon('check'));
  }
  window.BooplandDay?.onChange(() => dailyEntry($('#daily')));
  $('#modes').onclick = () => showSheet('modes');
  $('#reset').onclick = () => over || !game.moves.length ? rewind(0) : showSheet('reset');
  $('#dismiss').onclick = () => sheet.close();
  sheet.addEventListener('close',schedule);
  sheet.addEventListener('click',e => {
    const r = sheet.getBoundingClientRect();
    if (e.target===sheet && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) sheet.close();
  });
  function pause() {
    stopEffects();
    audio?.suspend().catch(()=>{});
  }
  function resume() {
    if (document.hidden) return;
    if (audio && data.sound) enableSound();
    paint();
    schedule();
  }
  window.addEventListener('boopland:languagechange',() => { paint(); if(sheet.open) fillSheet(); });
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
  window.addEventListener('blur',pause);
  window.addEventListener('focus',resume);
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',e => { if (e.persisted) resume(); });
  commit();
  refresh();
  for (const src of ['ginger-joy','hazel-joy','acorn']) (new Image()).src = src+'.webp';
})();
