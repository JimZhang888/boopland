(() => {
  'use strict';
  // The shared loader handles a failed dependency and offers a retry.
  if(!window.PaperDeals || !window.PaperGuide || !window.BooplandI18n) return;
  const E = window.Klondike;
  const I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t(`klondike.${key}`, values);
  const SAVE_KEY = 'boopland-klondike-v1';
  const storage = window.BooplandProgress({merge:mergeDays});
  let sessionOnly=false;
  const symbols = ['♠', '♥', '♣', '♦'];
  const board = $('board');
  let elapsed = 0;
  let journey = 0;
  let selected = null;
  let suggested = null;
  let message = { key: 'ready', values: {} };
  let storageOK = true;
  let peekColumn = 0;
  let lastTick = performance.now();
  let lastSavedSecond = 0;
  let resizeFrame = 0;

  function newSeed() {
    try { return crypto.getRandomValues(new Uint32Array(1))[0]; }
    catch { return Math.floor(Math.random() * 4294967296); }
  }
  function state() { return preview || session.present; }
  function mode(draw = state().draw) { return t(draw === 1 ? 'draw1' : 'draw3'); }
  function cardName(card) {
    const r = E.rank(card);
    const names = { 1: 'ace', 11: 'jack', 12: 'queen', 13: 'king' };
    return t('cardName', { suit: t(E.SUITS[E.suit(card)]), rank: names[r] ? t(names[r]) : r });
  }
  function rankText(card) { return ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' })[E.rank(card)] || E.rank(card); }
  function placeName(ref) {
    if (ref.zone === 'tableau') return t('columnName', { column: ref.index + 1 });
    if (ref.zone === 'foundation') return `${t('foundation')} ${symbols[ref.index]}`;
    return t('waste');
  }
  function clockText() {
    const seconds = Math.floor(elapsed);
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  }
  function sameRef(a, b) { return !!a && !!b && a.zone === b.zone && a.index === b.index && a.at === b.at; }
  function showMessage(key, values = {}) {
    message = { key, values };
    $('message').textContent = t(key, values);
  }
  function storageIndicator() {
    const label = sessionOnly ? I.t('common.sessionOnly') : t(storageOK ? 'saveOn' : 'saveOff');
    $('save-state').setAttribute('aria-label', label);
    $('save-state').classList.toggle('off', !storageOK || sessionOnly);
    $('save-state').title = label;
  }
  const G = window.PaperGuide, library = window.PaperDeals;
  let session = E.createSession(library[1][0][0], 1);
  let edition = {kind:'book', index:0}, slots = {}, branch=null, attempt=fresh(), stats=blankStats();
  let route, preview=null, tipLevel=0, guide=null, sweep=[], drag=null, suppressClick=false;
  const slotNames=['classic','book','daily'];
  function fresh() { return { hints:0, backs:0, counted:false }; }
  function blankStats() {
    const blank=()=>({wins:0,closed:0,solo:0,fast:0,least:0});
    return {1:blank(),3:blank(),book:{},daily:{}};
  }
  const bounded=n=>Number.isInteger(n)&&n>=0&&n<=1e9;
  function isDate(stamp) {
    return typeof stamp==='string' && /^\d{4}-\d\d-\d\d$/.test(stamp) &&
      Number.isFinite(Date.parse(stamp)) && new Date(stamp).toISOString().slice(0,10)===stamp;
  }
  function readStats(raw) {
    const result=blankStats();
    for (const d of [1,3]) {
      if (Object.keys(result[d]).every(k=>bounded(raw?.[d]?.[k])) && raw[d].solo<=raw[d].wins) {
        for(const k of Object.keys(result[d])) result[d][k]=raw[d][k];
      }
    }
    for (const kind of ['book','daily']) {
      for (const [id,n] of Object.entries(raw?.[kind]||{})) {
        const [d,k]=id.split('/');
        if(id===d+'/'+k && ['1','3'].includes(d) && bounded(n) && n>0 &&
          (kind==='book' ? /^([0-9]|[12][0-9]|3[0-5])$/.test(k) : isDate(k))) result[kind][id]=n;
      }
    }
    return result;
  }
  function snapshot() { return {game:session, elapsed, edition, branch, attempt}; }
  function readGame(data) {
    const game=E.restore(data?.game);
    if(!game || !Number.isFinite(data.elapsed) || data.elapsed<0 || data.elapsed>315360000) return null;
    const {seed,draw}=game.present, e=data.edition||{kind:'classic'};
    if(!slotNames.includes(e.kind)) return null;
    if(e.kind!=='classic' && (!bounded(e.index) || library[draw][e.index]?.[0]!==seed ||
        (e.kind==='daily' ? !isDate(e.day)||e.index!==dailyNumber(e.day) : e.index>=36))) return null;
    const b=E.restore(data.branch);
    const a=data.attempt;
    const clean={kind:e.kind};
    if(e.kind!=='classic') clean.index=e.index;
    if(e.kind==='daily') clean.day=e.day;
    return {game, elapsed:data.elapsed, edition:clean,
      branch:b?.present.seed===seed && b.present.draw===draw ? b : null,
      attempt: a && bounded(a.backs)&&bounded(a.hints)&&typeof a.counted==='boolean' ? {backs:a.backs,hints:a.hints,counted:a.counted} : fresh()};
  }
  function loadGame(data) {
    session=data.game;
    ({elapsed,edition,attempt,branch}=data);
    route = new Map();
    if(edition.kind!=='classic') {
      const [seed,proof]=library[state().draw][edition.index];
      route=G.verify(seed,state().draw,proof);
    }
    lastSavedSecond=elapsed;
    lastTick=performance.now();
    resetTip();
    selected=null;
    preview=null;
  }
  function mergeDays(next,other,before){
    if(other.format!==1)return;
    const day=G.day();
    const peer=other.edition?.kind==='daily' ? other : other.slots?.daily;
    if(peer?.edition?.day!==day || next.edition.kind!=='daily' || next.edition.day===day)return;
    if(!readGame(peer))return;
    // The two dates share one daily slot. Keep the newer game and add any late victory.
    const combined=readStats(other.stats), previous=readStats(before.stats);
    for(const draw of [1,3]){
      const row=combined[draw], local=next.stats[draw];
      for(const key of ['wins','solo','closed'])row[key]+=Math.max(0,local[key]-previous[draw][key]);
      for(const key of ['least','fast'])if(local[key])row[key]=Math.min(row[key]||Infinity,local[key]);
      const id=draw+'/'+next.edition.day;
      if(next.stats.daily[id])combined.daily[id]=Math.min(combined.daily[id]||Infinity,next.stats.daily[id]);
    }
    for(const key of ['game','elapsed','edition','branch','attempt','journey','slots'])next[key]=other[key];
    next.stats=combined;
    sessionOnly=true;
  }
  function save(checkpoint = false) {
    try {
      if (checkpoint && storage.canCheckpoint?.(SAVE_KEY) === false) return;
      sessionOnly=false;
      storage.setItem(SAVE_KEY, JSON.stringify({format:1,...snapshot(),journey,slots,stats}));
      storageOK=true;
    } catch { storageOK=false; }
    storageIndicator();
  }
  function restore() {
    loadGame(snapshot());
    try {
      const raw=storage.getItem(SAVE_KEY);
      if(!raw) { showMessage('intro'); return; }
      if(raw.length>4200000) throw Error();
      const data=JSON.parse(raw);
      if(data?.format!==1) throw Error();
      stats=readStats(data.stats);
      if(bounded(data.journey) && data.journey<=2) journey=data.journey;
      const loaded=readGame(data);
      for(const kind of slotNames) {
        const slot=readGame(data.slots?.[kind]);
        if(slot && slot.edition.kind===kind && kind!==loaded?.edition.kind) slots[kind]=slot;
      }
      // A damaged active board must not erase parked games or lifetime results.
      if(!loaded) {
        const spare=Object.keys(slots)[0];
        if(!spare) throw Error();
        loadGame(slots[spare]);
        delete slots[spare];
      } else loadGame(loaded);
      showMessage('restored');
    } catch {
      try { localStorage.getItem(SAVE_KEY); } catch { storageOK=false; }
      showMessage(storageOK?'invalidSave':'saveOff');
    }
  }
  function recordWin() {
    if(attempt.counted) return;
    attempt.counted=true;
    const s=state(), d=stats[s.draw], seconds=Math.max(1,Math.floor(elapsed));
    d.wins++;
    if(!attempt.hints) d.solo++;
    d.least=Math.min(d.least||Infinity,s.moves);
    d.fast=Math.min(d.fast||Infinity,seconds);
    if(edition.kind!=='classic') {
      const map=stats[edition.kind], id=s.draw+'/'+(edition.day||edition.index);
      map[id]=Math.min(map[id]||Infinity,s.moves);
    }
  }
  function dailyNumber(stamp) { return 36+G.dailyIndex(stamp,365); }
  function titleOf(e=edition) {
    return e.kind==='classic' ? t('classic') : e.kind==='book' ? t('book')+' · '+String(e.index+1).padStart(2,'0') : t('daily')+' · '+e.day.slice(5);
  }
  function leaveFor(kind) {
    if(state().status==='won') journey=(journey+1)%3;
    else if(state().status==='playing' && edition.kind!==kind) slots[edition.kind]=snapshot();
    else if(!attempt.counted && (state().moves || branch)) stats[state().draw].closed++;
    delete slots[kind];
  }
  function start(data,ready='ready') {
    closeDialogs();
    loadGame(data);
    showMessage(ready);
    render();
    save();
    if(state().status!=='playing') showResult();
  }
  function deal(seed,draw,e={kind:'classic'}) {
    const old=slots[e.kind];
    if(old && !old.attempt.counted && (old.game.present.moves || old.branch)) stats[old.game.present.draw].closed++;
    leaveFor(e.kind);
    start({game:E.createSession(seed,draw),elapsed:0,edition:e,attempt:fresh(),branch:null},
      e.kind==='book' && !e.index && draw===1 ? 'intro' : 'ready');
  }
  function retry() { deal(state().seed,state().draw,edition); }
  function pick(e,draw) {
    const parked=slots[e.kind], seed=library[draw][e.index][0];
    if(edition.kind===e.kind && state().seed===seed && edition.day===e.day) {
      closeDialogs();
      if(state().status!=='playing') showResult();
    } else if(parked?.game.present.seed===seed && parked.edition.day===e.day) resume(parked);
    else deal(seed,draw,e);
  }
  function resume(data) {
    leaveFor(data.edition.kind);
    start(data,'restored');
  }

  function makeButton(className, label, x, y, data = {}) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.setAttribute('aria-label', label);
    button.style.left = `${x}px`;
    button.style.top = `${y}px`;
    for (const [key, value] of Object.entries(data)) button.dataset[key] = typeof value === 'object' ? JSON.stringify(value) : String(value);
    board.append(button);
    return button;
  }
  function label(text, x, y, width, height, foundation = false, growRight = false) {
    const span = document.createElement('span');
    span.className = foundation ? 'pile-label foundation-label' : 'pile-label';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = text;
    Object.assign(span.style, { left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });
    // On tall tables the space to the right of the waste is unused.
    // On short tables its label is centred above a separate row.
    if (!foundation) {
      span.style.minWidth = span.style.width;
      span.style.width = 'max-content';
      if (!growRight) {
        span.style.left = (x + width / 2) + 'px';
        span.style.translate = '-50% 0';
      }
    }
    board.append(span);
  }

  function art(name) {
    const image = document.createElement('i');
    image.className = `art ${name}`;
    image.setAttribute('aria-hidden', 'true');
    return image;
  }

  function face(element, card) {
    const suit = E.SUITS[E.suit(card)];
    element.classList.toggle('red', E.red(card));
    const corner = document.createElement('span');
    corner.className = 'corner';
    corner.setAttribute('aria-hidden', 'true');
    corner.textContent = rankText(card);
    corner.append(art(suit));
    const foot = corner.cloneNode(true);
    foot.className = 'foot';
    const portrait = ['jack', 'queen', 'king'][E.rank(card) - 11];
    element.append(corner, art(portrait ? `portrait ${portrait}` : `pip ${suit}`), foot);
  }

  // The two examples show a descending run and a same-suit foundation.
  for (const cards of [[7, 19, 31], [13, 14, 15]]) {
    const run = document.createElement('div');
    for (const card of cards) {
      const sample = document.createElement('span');
      sample.className = 'card';
      face(sample, card);
      run.append(sample);
    }
    document.querySelector('.rules-art').append(run);
  }

  function makeCard(card, ref, x, y, z, options = {}) {
    let element;
    if (options.hidden || options.ghost) {
      element = document.createElement('div');
      element.className = options.hidden ? 'card back-card' : 'card ghost';
      element.style.left = `${x}px`;
      element.style.top = `${y}px`;
      element.setAttribute('aria-hidden', 'true');
      board.append(element);
    } else {
      const to = ref.zone === 'waste' ? {} : { zone: ref.zone, index: ref.index };
      element = makeButton('card', t('cardLabel', { card: cardName(card), place: placeName(ref) }), x, y, { from: ref, to, card });
      element.disabled = state().status !== 'playing';
    }
    element.style.zIndex = String(z);
    if (!options.hidden) face(element, card);
    return element;
  }

  function renderBoard() {
    const active = document.activeElement;
    const focusCard = board.contains(active) ? active.dataset.card : undefined;
    const focusAction = board.contains(active) ? active.dataset.action : undefined;
    const focusPeek = board.contains(active) ? active.dataset.peek : undefined;
    board.replaceChildren();
    const s = state();
    const w = board.clientWidth, h = board.clientHeight;
    if (w < 1 || h < 1) return;

    // Keep the familiar two rows on a full-size table. On short screens, put
    // stock and foundations beside the tableau to leave room for long runs.
    const sideways = w >= 410 && h < 425 && w / h > 1.85;
    const gap = Math.max(3, Math.min(sideways ? 10 : 20, w * (sideways ? .011 : .016)));
    const labelHeight = Math.min(30, Math.max(18, h * .05));
    const header = sideways ? 30 : Math.min(62, Math.max(36, h * .09));
    const separation = sideways ? gap * 1.5 : 0;
    const extra = sideways && s.draw === 3 ? .9 : 0;
    const columns = sideways ? 10 : 7;
    const ratio = w < 520 && !sideways ? 1.6 : 1.4;
    const room = h - (sideways ? 2 * labelHeight + 6 : labelHeight + header) - 4;
    const cw = Math.min((w - (columns - 1) * gap - separation) / (columns + extra),
      room / (2 * ratio + (sideways ? 0 : 1.22)));
    const ch = cw * ratio;
    const step = cw + gap;
    const start = (w - columns * step + gap - separation - extra * cw) / 2;
    const spare = Math.max(0, room - 2 * ch);
    const offset = sideways ? 0 : Math.min(h * .055, Math.max(0, spare - cw * 1.7) * .14);
    const rowGap = sideways ? Math.max(6, Math.min(24, spare * .32)) : 0;
    const small = Math.min(40, cw * .39, Math.max(14, cw * .31));
    board.style.setProperty('--cw', `${cw}px`);
    board.style.setProperty('--ch', `${ch}px`);
    board.style.setProperty('--small', `${small}px`);
    board.classList.toggle('sideways', sideways);

    const firstY = offset + labelHeight;
    const secondY = firstY + ch + rowGap + labelHeight;
    const wasteX = sideways ? start : start + step;
    const wasteY = sideways ? secondY : firstY;
    const stockWidth = cw * (1 + extra);
    label(t('stock'), start, offset, stockWidth, labelHeight);
    label(t('waste'), wasteX, wasteY - labelHeight, stockWidth, labelHeight, false, !sideways);
    const stockLabel = s.stock.length ? t('stockDraw', { count: Math.min(s.draw, s.stock.length), left: s.stock.length }) : s.waste.length ? t('stockRecycle') : t('stockEmpty');
    const stock = makeButton(`pile stock${s.stock.length ? '' : ' empty'}`, stockLabel, start, firstY, { action: 'draw' });
    stock.disabled = s.status !== 'playing' || (!s.stock.length && !s.waste.length);
    if (!s.stock.length) {
      const icon = document.createElement('span');
      icon.className = 'stock-icon';
      icon.textContent = '↻';
      stock.append(icon);
    }
    const count = document.createElement('span');
    count.className = 'stock-count';
    count.textContent = String(s.stock.length);
    stock.append(count);
    const wasteSlot = makeButton('pile waste-slot', t('waste'), wasteX, wasteY);
    wasteSlot.disabled = true;
    const fan = s.waste.slice(-s.draw);
    fan.forEach((card, index) => makeCard(card, { zone: 'waste' }, wasteX + index * cw * .45, wasteY, index + 2, { ghost: index !== fan.length - 1 }));

    const foundationX = start + (sideways ? step + extra * cw : 3 * step);
    const foundationWidth = (sideways ? 2 : 4) * step - gap;
    label(sideways ? t('foundation') : `${t('foundation')}   A → K`, foundationX, offset, foundationWidth, labelHeight, true);
    if (sideways) label('A → K', foundationX, secondY - labelHeight, foundationWidth, labelHeight, true);
    for (let i = 0; i < 4; i++) {
      const x = foundationX + (sideways ? i % 2 : i) * step;
      const y = sideways && i > 1 ? secondY : firstY;
      const ref = { zone: 'foundation', index: i };
      if (s.foundations[i].length) {
        makeCard(s.foundations[i].at(-1), ref, x, y, 3);
      } else {
        const pile = makeButton('pile foundation-slot', t('foundationSlot', { suit: t(E.SUITS[i]), count: 0 }), x, y, { to: ref });
        pile.append(art(E.SUITS[i]));
        pile.disabled = s.status !== 'playing';
      }
    }

    const top = sideways ? header : firstY + ch + header;
    const baseX = sideways ? foundationX + 2 * step + separation : start;
    const available = h - top - ch - 3;
    s.tableau.forEach((pile, index) => {
      const x = baseX + index * step;
      const button = makeButton('column-number', t('columnPeek', { column: index + 1, hidden: pile.faceUp, visible: pile.cards.length - pile.faceUp }), x, top - header, { peek: index });
      button.style.height = `${header}px`;
      button.textContent = String(index + 1);
      if (!pile.cards.length) {
        const slot = makeButton('pile tableau-slot', `${t('columnName', { column: index + 1 })} · K`, x, top, { to: { zone: 'tableau', index } });
        slot.disabled = s.status !== 'playing';
        slot.textContent = 'K';
        return;
      }
      // Compress the backs first. Keep exposed ranks legible until even the
      // face-up cards alone would exceed the available height.
      const n = pile.cards.length - pile.faceUp - 1;
      const idealDown = Math.min(cw * .66, available / 6.8);
      const idealUp = Math.max(24, small * 1.45, idealDown * 1.2);
      const down = Math.min(idealDown, Math.max(4, (available - n * idealUp) / Math.max(1, pile.faceUp)));
      const up = Math.min(idealUp, (available - down * pile.faceUp) / Math.max(1, n));
      let y = top;
      pile.cards.forEach((card, at) => {
        const hidden = at < pile.faceUp;
        const el = makeCard(card, { zone: 'tableau', index, at }, x, y, at + 2, { hidden });
        if (hidden) {
          el.style.setProperty('--band', `${down}px`);
        } else if (at < pile.cards.length - 1) {
          el.style.setProperty('--exposed', `${up}px`);
          el.classList.add('stacked');
        }
        y += hidden ? down : up;
      });
    });
    updateSelection();
    const focus = focusCard !== undefined ? board.querySelector(`[data-card="${focusCard}"]`) : focusAction ? board.querySelector(`[data-action="${focusAction}"]`) : focusPeek !== undefined ? board.querySelector(`[data-peek="${focusPeek}"]`) : null;
    if (focus && !focus.disabled) focus.focus({ preventScroll: true });
  }
  function updateSelection() {
    const s = state();
    board.querySelectorAll('button').forEach(button => {
      const from = button.dataset.from ? JSON.parse(button.dataset.from) : null;
      const to = button.dataset.to ? JSON.parse(button.dataset.to) : null;
      const isSelected = selected && from && (sameRef(from, selected) || selected.zone === 'tableau' && from.zone === 'tableau' && from.index === selected.index && from.at >= selected.at);
      button.classList.toggle('selected', !!isSelected);
      if (from) {
        button.setAttribute('aria-pressed', String(!!isSelected));
        button.setAttribute('aria-label', `${t('cardLabel', { card: cardName(Number(button.dataset.card)), place: placeName(from) })}${isSelected ? ` · ${t('selected')}` : ''}`);
      }
      const destination = to && !button.classList.contains('stacked') && selected && E.canMove(s, selected, to);
      button.classList.toggle('target', !!destination);
      button.classList.toggle('hinted', !!(suggested && (suggested.type === 'draw' && button.dataset.action === 'draw' || suggested.type === 'move' && (sameRef(from, suggested.from) || destination && sameRef(to, suggested.to)))));
    });
    drawArrow();
  }

  function resetTip() {
    tipLevel=0;
    guide=suggested=null;
    $('hint').setAttribute('aria-pressed','false');
    $('message').classList.remove('tip');
  }
  function render() {
    const s=state();
    $('edition').textContent=titleOf();
    $('moves').textContent=String(s.moves);
    $('timer').textContent=clockText();
    $('progress').textContent=s.foundations.flat().length+' / 52';
    $('progress').setAttribute('aria-label',t('endStats',{moves:s.moves,time:clockText(),count:s.foundations.flat().length}));
    $('page-label').textContent=t('pageLabel',{page:journey+1,mode:mode()});
    const filled=journey+Number(s.status==='won');
    $('stamps').replaceChildren(...Array.from({length:3},(_,i)=>art(i<filled?'earned':'pending')));
    $('undo').disabled=!session.history.length;
    $('hint').disabled=s.status!=='playing';
    sweep=G.sweep(s);
    $('collect').disabled=!sweep.length;
    $('collect').title=sweep.length?t('autoHelp'):t('rule4');
    const count=sweep.filter(a=>a.type==='move').length;
    $('collect').querySelector('small').textContent=count || '';
    $('collect').setAttribute('aria-label',t('collect')+(count?' · '+count:''));
    $('message').textContent=t(message.key,message.values);
    storageIndicator();
    renderBoard();
  }
  function celebrate() {
    const friend=$('shelf').querySelector('.art');
    friend.classList.remove('awake');
    requestAnimationFrame(()=>friend.classList.add('awake'));
  }
  function commit(action, dragged=false) {
    if(preview || state().status!=='playing') return false;
    const s=state(), auto=action.type==='auto', coaching=tipLevel===3;
    const moved=action.type==='move'?E.sourceCards(s,action.from):[];
    let next;
    if(auto && sweep.length) {
      let p=s;
      for(const a of sweep) {
        if(a.type==='move') moved.push(E.sourceCards(p,a.from)[0]);
        p=E.apply(p,a);
      }
      p.moves=s.moves+1;
      next={version:1,present:p,history:session.history.concat(s).slice(-E.HISTORY_LIMIT)};
    } else next=E.act(session,action);
    if(!next) { showMessage('invalid'); return false; }
    const starts=new Map(Array.from(board.querySelectorAll('[data-card]'),el=>[Number(el.dataset.card),[el.offsetLeft,el.offsetTop]]));
    const source=board.querySelector('.stock');
    session=next;
    selected=null;
    resetTip();
    if(action.type==='move') showMessage('moved',{card:cardName(moved[0]),place:placeName(action.to)});
    if(auto) showMessage('swept',{n:moved.length});
    if(action.type==='draw') {
      showMessage(s.stock.length?'drawn':'recycled',{card:state().waste.length?cardName(state().waste.at(-1)):''});
      if(s.stock.length) {
        moved.push(state().waste.at(-1));
        starts.set(moved[0],[source.offsetLeft,source.offsetTop]);
      }
    }
    render();
    const p=state();
    if(p.status==='won') recordWin();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for(const id of moved) {
        const el=board.querySelector('[data-card="'+id+'"]');
        if(!el) continue;
        const start=starts.get(id);
        if(dragged) { el.classList.add('landed'); continue; }
        if(start) {
          // Move a non-interactive duplicate so the target stays hit-testable.
          const flying=el.cloneNode(true);
          flying.removeAttribute('data-from');
          flying.removeAttribute('data-to');
          flying.removeAttribute('data-card');
          flying.setAttribute('aria-hidden','true');
          flying.tabIndex=-1;
          flying.style.cssText+=';pointer-events:none;z-index:65';
          board.append(flying);
          const dx=start[0]-el.offsetLeft,dy=start[1]-el.offsetTop;
          flying.animate([{transform:'translate('+dx+'px,'+dy+'px) rotate(-4deg)'},{transform:'none'}],{duration:180,easing:'ease-out'}).onfinish=()=>flying.remove();
        } else el.classList.add('landed');
      }
      p.tableau.forEach((q,i)=>{
        if(q.faceUp<s.tableau[i].faceUp) board.querySelector('[data-card="'+q.cards[q.faceUp]+'"]')?.classList.add('turning');
      });
    }
    if(G.hidden(p)<G.hidden(s) || auto) celebrate();
    if(p.status==='playing') {
      if(coaching) hint(3);
      else if(!sweep.length && (action.type!=='draw' || !s.stock.length || !p.stock.length) && G.inspect(p).stuck) showMessage('stuck');
    }
    const wasOK=storageOK;
    if(!coaching || p.status!=='playing') save();
    if(wasOK&&!storageOK) showMessage('saveOff');
    if(p.status!=='playing') showResult();
    return true;
  }
  function select(from) {
    if(!E.sourceCards(state(),from).length || state().status!=='playing') return;
    resetTip();
    selected=from;
    showMessage('selection',{card:cardName(E.sourceCards(state(),from)[0])});
    updateSelection();
  }
  function cancelSelection() { selected=null; resetTip(); showMessage('ready'); updateSelection(); }
  function undo() {
    if(!session.history.length) return;
    rewind(session.history.length-1,true);
  }
  function rewind(index,single=false) {
    const tail=session.history[index];
    if(!tail) return;
    // Consecutive undos keep the far end of the abandoned line.
    if(!single || !branch || !branch.history.some(s=>s.moves===state().moves && G.key(s)===G.key(state()))) branch=session;
    attempt.backs++;
    closeDialogs();
    exitPreview();
    session={version:1,present:tail,history:session.history.slice(0,index)};
    selected=null;
    resetTip();
    showMessage('undoDone');
    render();
    save();
  }
  function hint(level=tipLevel+1) {
    if(state().status!=='playing') return;
    if(level>3) { cancelSelection(); return; }
    const s=state();
    if(!guide) {
      attempt.hints++;
      const id=G.key(s);
      if(!route.has(id)) {
        const bridge=G.solve(s,450,route,165,true) || G.solve(s,300,route,145);
        if(bridge) for(const [k,a] of bridge) route.set(k,a);
      }
      guide=route.has(id)?{action:route.get(id),verified:true}:G.inspect(s,session.history);
    }
    tipLevel=level;
    $('hint').setAttribute('aria-pressed',String(level===3));
    $('message').classList.add('tip');
    const a=guide.action;
    selected=a?.type==='move' && level>=2 ? a.from : null;
    suggested=a;
    if(!a) showMessage('stuck');
    else {
      const why=guide.loop?'loop':G.reason(s,a);
      const move=a.type==='move' ? rankText(E.sourceCards(s,a.from)[0])+symbols[E.suit(E.sourceCards(s,a.from)[0])]+' → '+placeName(a.to) : t(s.stock.length?'stock':'stockRecycle');
      const text=level===1 ? t(why)+' · '+t('more') : level===2 ? move+' · '+t(why) :
        t(guide.verified?'guided':'explore')+' · '+move;
      showMessage('tip',{level,text});
    }
    updateSelection();
    save();
  }
  function drawArrow() {
    board.querySelector('.guide-line')?.remove();
    if(tipLevel<2 || suggested?.type!=='move' || drag) return;
    const start=board.querySelector('.hinted.selected'), end=board.querySelector('.hinted.target');
    if(!start||!end) return;
    const x=start.offsetLeft+start.offsetWidth/2, y=start.offsetTop+(start.classList.contains('stacked')?parseFloat(start.style.getPropertyValue('--exposed')):start.offsetHeight)/2;
    const dx=end.offsetLeft+end.offsetWidth/2-x, dy=end.offsetTop+end.offsetHeight/2-y;
    const distance=Math.hypot(dx,dy), r=Math.min(distance*.28,start.offsetWidth*.38), bend=Math.min(38,distance*.26);
    const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
    svg.classList.add('guide-line');
    svg.setAttribute('aria-hidden','true');
    const group=document.createElementNS(ns,'g');
    group.setAttribute('transform','translate('+x+' '+y+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')');
    for(const [i,d] of ['M'+r+' 0 Q'+distance/2+' '+(-bend)+' '+(distance-r)+' 0','M'+(distance-r-9)+' 2 l9 -2 -4 -9'].entries()) {
      const path=document.createElementNS(ns,'path');
      path.setAttribute('d',d);
      if(!i) path.setAttribute('stroke-dasharray','5 5');
      path.setAttribute('stroke-width','3');
      group.append(path);
    }
    svg.append(group);
    board.append(svg);
  }

  function closeDialogs() { document.querySelectorAll('dialog[open]').forEach(d => d.close()); lastTick = performance.now(); }
  function openDialog(id) { closeDialogs(); $(id).showModal(); $(id).scrollTop=0; lastTick = performance.now(); }
  function populateResult() {
    const won = state().status === 'won';
    const complete = won && journey === 2;
    $('result-title').textContent = t(won ? complete ? 'notebookTitle' : 'wonTitle' : 'lossTitle');
    $('result-dialog').classList.toggle('won', won);
    $('result-body').textContent = t(won ? complete ? 'notebookBody' : 'wonBody' : 'lossBody');
    $('result-stats').textContent = t('endStats', { moves: state().moves, time: clockText(), count: state().foundations.flat().length });
    $('next').textContent = t(won ? complete ? 'newBook' : 'nextPage' : 'newDeal');
    $('result-detail').textContent=titleOf()+' · '+report();
    const best=stats[edition.kind]?.[state().draw+'/'+(edition.day||edition.index)];
    $('personal').hidden=!best;
    $('personal').textContent=best?'★ '+t('moves')+' · '+best:'';
    $('result-replay').disabled=!session.history.length;
    $('result-undo').disabled = session.history.length === 0;
  }
  function showResult() { populateResult(); openDialog('result-dialog'); }

  function populatePeek() {
    const pile = state().tableau[peekColumn];
    $('peek-title').textContent = t('inspectorTitle', { column: peekColumn + 1 });
    $('peek-note').textContent = t(pile.cards.length ? 'inspectorHidden' : 'inspectorEmpty', { count: pile.faceUp });
    $('peek-cards').replaceChildren();
    pile.cards.slice(pile.faceUp).forEach((card, offset) => {
      const button = document.createElement('button');
      button.className = E.red(card) ? 'red' : '';
      button.textContent = `${rankText(card)} ${symbols[E.suit(card)]}`;
      button.setAttribute('aria-label', `${t('choose')} ${cardName(card)}`);
      const caption = document.createElement('span'); caption.textContent = t('choose'); button.append(caption);
      button.disabled = state().status !== 'playing';
      button.addEventListener('click', () => {
        closeDialogs();
        select({ zone: 'tableau', index: peekColumn, at: pile.faceUp + offset });
        board.querySelector(`[data-card="${card}"]`)?.focus({ preventScroll: true });
      });
      $('peek-cards').append(button);
    });
  }

  function endDrag() {
    if(!drag) return;
    drag.packet?.remove();
    for (const el of board.querySelectorAll('.drop,.dragging')) el.classList.remove('drop','dragging');
    drag=null;
  }
  function dropZone(x,y) {
    const node=document.elementFromPoint(x,y)?.closest('[data-to]');
    if(node && board.contains(node)) {
      const to=JSON.parse(node.dataset.to);
      if(to.zone) return Array.from(board.querySelectorAll('[data-to]:not(.stacked)')).find(el=>sameRef(JSON.parse(el.dataset.to),to));
    }
    // Also accept a drop in the empty part below the last card of a lane.
    return [...board.querySelectorAll('[data-to]:not(.stacked)')].find(el=>{
      const box=el.getBoundingClientRect();
      return x>=box.left-2 && x<=box.right+2 && y>=box.top-2 &&
        y<=(JSON.parse(el.dataset.to).zone==='tableau'?board.getBoundingClientRect().bottom:box.bottom)+2;
    });
  }
  board.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || event.button!==0 || drag) return;
    suppressClick=false;
    const el=event.target.closest('[data-from]');
    if(!el || el.disabled || preview) return;
    drag={id:event.pointerId,from:JSON.parse(el.dataset.from),el,x:event.clientX,y:event.clientY};
  });
  document.addEventListener('pointermove',event=>{
    if(!drag || drag.id!==event.pointerId) return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.packet) {
      if(Math.hypot(dx,dy)<6) return;
      drag.el.setPointerCapture(event.pointerId);
      suppressClick=true;
      if(!sameRef(selected,drag.from)) select(drag.from);
      board.querySelector('.guide-line')?.remove();
      drag.packet=document.createElement('div');
      drag.packet.className='drag-packet';
      drag.packet.inert=true;
      for(const source of board.querySelectorAll('.selected')) {
        const card=source.cloneNode(true);
        card.classList.remove('selected','hinted','landed','turning');
        card.removeAttribute('data-card');
        card.removeAttribute('data-from');
        card.removeAttribute('data-to');
        drag.packet.append(card);
        source.classList.add('dragging');
      }
      board.append(drag.packet);
    }
    drag.packet.style.transform='translate('+dx+'px,'+dy+'px)';
    const target=dropZone(event.clientX,event.clientY);
    board.querySelector('.drop')?.classList.remove('drop');
    if(target?.classList.contains('target')) target.classList.add('drop');
  });
  document.addEventListener('pointerup',event=>{
    if(!drag || event.pointerId!==drag.id) return;
    const {packet,from}=drag;
    endDrag();
    if(!packet) return;
    const target=dropZone(event.clientX,event.clientY);
    const to=target && JSON.parse(target.dataset.to);
    if(E.canMove(state(),from,to)) commit({type:'move',from,to},true);
    else {
      cancelSelection();
      showMessage(to?.zone==='foundation'?'needSuit':target?.classList.contains('tableau-slot')?'needKing':'needColor');
    }
  });
  function abortDrag() {
    if(!drag) return;
    endDrag();
    cancelSelection();
  }
  document.addEventListener('pointercancel',event=>{
    if (drag?.id===event.pointerId) abortDrag();
  });
  document.addEventListener('lostpointercapture',event=>{
    if(drag?.packet && drag.id===event.pointerId && (event.target===drag.el || event.target===document)) abortDrag();
  });
  window.addEventListener('blur',abortDrag);
  window.addEventListener('resize',abortDrag);

  board.addEventListener('click', event => {
    if(suppressClick && event.detail) { suppressClick=false; return; }
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.peek !== undefined) { peekColumn = Number(button.dataset.peek); populatePeek(); openDialog('peek-dialog'); return; }
    if (button.dataset.action === 'draw') { commit({ type: 'draw' }); return; }
    const from = button.dataset.from ? JSON.parse(button.dataset.from) : null;
    const to = button.dataset.to ? JSON.parse(button.dataset.to) : null;
    if (sameRef(selected, from)) { cancelSelection(); return; }
    if (selected && to && E.canMove(state(), selected, to)) { commit({ type: 'move', from: selected, to }); return; }
    if (from) { select(from); return; }
    if (selected) showMessage(to?.zone==='foundation'?'needSuit':'needKing');
  });
  board.addEventListener('dblclick', event => {
    const button = event.target.closest('[data-from]');
    if (!button || button.disabled) return;
    const from = JSON.parse(button.dataset.from);
    const cards = E.sourceCards(state(), from);
    if (cards.length === 1 && from.zone !== 'foundation') {
      const to = { zone: 'foundation', index: E.suit(cards[0]) };
      if (E.canMove(state(), from, to)) commit({ type: 'move', from, to });
    }
  });
  $('undo').addEventListener('click', undo);
  $('hint').addEventListener('click', ()=>hint());
  $('collect').addEventListener('click', () => commit({ type: 'auto' }));
  $('help').addEventListener('click', () => openDialog('help-dialog'));
  const chosen=()=>Number(document.querySelector('input[name="draw"]:checked').value);
  const stamp=n=>String(n).padStart(2,'0');
  function detail() {
    return titleOf()+' · '+t('dealId',{seed:state().seed.toString(16).toUpperCase().padStart(8,'0'),mode:mode()});
  }
  function report() {
    return t('report',{passes:state().passes,backs:attempt.backs,hints:attempt.hints});
  }
  function menu() {
    document.querySelector('input[name="draw"][value="'+state().draw+'"]').checked=true;
    fillMenu();
    openDialog('new-dialog');
  }
  let finishIndex=0, trail=[E.finishDeal(0)];
  function showFinish() {
    const current=trail.at(-1), won=current.ends.every(x=>x===13);
    const face=card=>{
      const span=document.createElement('span');
      span.textContent=rankText(card)+symbols[E.suit(card)];
      if(E.red(card))span.className='red';
      span.title=cardName(card);
      return span;
    };
    const meter=$('finish-page');
    meter.textContent=(finishIndex+1)+' / '+E.finishes.length+(won?' ✓':'');
    $('finish-homes').replaceChildren(...current.ends.map((n,i)=>face(i*13+n-1)));
    $('finish-tray').replaceChildren(current.tray==null?'…':face(current.tray));
    const columns=current.piles.map((a,i)=>{
      const b=document.createElement('button');
      b.dataset.pile=i;
      b.append(...a.map(face));
      b.disabled=!E.finishMove(current,i);
      b.onclick=()=>{trail.push(E.finishMove(current,i));showFinish()};
      return b;
    });
    $('finish-piles').replaceChildren(...columns);
    $('finish-back').disabled=trail.length===1;
    $('finish-back').classList.toggle('primary',!won&&columns.every(b=>b.disabled));
    $('finish-prev').disabled=finishIndex===0;
    $('finish-next').classList.toggle('primary',won);
  }
  function chooseFinish(i) {
    finishIndex=i%E.finishes.length;
    trail=[E.finishDeal(finishIndex)];
    showFinish();
  }
  $('finish-link').onclick=()=>{showFinish();openDialog('finish-dialog')};
  $('finish-back').onclick=()=>{if(trail.length>1)trail.pop();showFinish()};
  $('finish-next').onclick=()=>chooseFinish(finishIndex+1);
  $('finish-prev').onclick=()=>chooseFinish(finishIndex-1);
  function fillMenu() {
    const d=chosen(), day=G.day();
    $('deal-id').textContent=detail();
    $('giveup').disabled=state().status!=='playing';
    const best=stats.daily[d+'/'+day];
    $('today').textContent=day+(best?' ✓ '+best:'');
    $('tally').textContent=Object.keys(stats.book).filter(id=>id.startsWith(d+'/')).length+' / 36';
    $('slots').replaceChildren();
    for(const slot of Object.values(slots)) {
      const button=document.createElement('button');
      button.className='full';
      button.textContent='↪ '+t('returnGame')+' · '+titleOf(slot.edition)+' · '+mode(slot.game.present.draw)+' · '+slot.game.present.moves;
      button.dataset.kind=slot.edition.kind; button.onclick=()=>resume(slot);
      $('slots').append(button);
    }
  }
  function book() {
    const d=chosen();
    $('book-detail').textContent=mode(d)+' · '+t('bookInfo');
    $('chapters').replaceChildren();
    for(let chapter=0;chapter<3;chapter++) {
      const section=document.createElement('section');
      const h=document.createElement('h3');
      h.append(art(['jack','queen','king'][chapter]),t(['lesson1','lesson2','lesson3'][chapter]));
      section.append(h);
      for(let i=chapter*12;i<(chapter+1)*12;i++) {
        const b=document.createElement('button'), best=stats.book[d+'/'+i];
        b.textContent=stamp(i+1);
        b.dataset.index=i;
        if(best) {
          b.className='solved';
          const n=document.createElement('small');
          n.textContent='★ '+best;
          b.append(n);
          b.title=t('moves')+' · '+best;
          b.setAttribute('aria-label',stamp(i+1)+' ✓ '+b.title);
        }
        if(edition.kind==='book' && state().draw===d && edition.index===i) b.classList.add('current');
        b.onclick=()=>pick({kind:'book',index:i},d);
        section.append(b);
      }
      $('chapters').append(section);
    }
  }
  function showStats() {
    $('scores').replaceChildren();
    for(const d of [1,3]) {
      const r=stats[d], section=document.createElement('section'), head=document.createElement('h3');
      head.textContent=mode(d);
      section.append(head);
      const count=kind=>Object.keys(stats[kind]).filter(k=>k.startsWith(d+'/')).length;
      const time=r.fast?stamp(Math.floor(r.fast/60))+':'+stamp(r.fast%60):'—';
      for(const line of [t('results',{wins:r.wins,closed:r.closed,solo:r.solo}), t('best',{moves:r.least||'—',time}),
        t('book')+'  '+count('book')+'/36 · '+t('daily')+'  '+count('daily')]) {
        const p=document.createElement('p');p.textContent=line;section.append(p);
      }
      $('scores').append(section);
    }
  }
  function checkpoint() {
    for(let i=session.history.length-1;i>=0;i--) {
      const s=session.history[i], next=session.history[i+1]||session.present;
      if(route.has(G.key(s)) && !route.has(G.key(next)) && next.status!=='won') return i;
    }
    for(let i=session.history.length-1;i>=0;i--) {
      const s=session.history[i];
      if(G.choices(s).filter(a=>a.type==='move' && a.score>0).length>=2) return i;
    }
    return session.history.length ? 0 : -1;
  }
  function paths() {
    const pivot=checkpoint();
    $('path-detail').textContent=detail()+' · '+report()+' · '+t('reviewHelp');
    $('playback').disabled=pivot<0;
    $('waypoint').hidden=pivot<0;
    $('waypoint').textContent=t('waypoint',{n:session.history[pivot]?.moves||0});
    $('swap').hidden=!branch;
    $('swap').textContent=t('swap',{n:branch?.present.moves||0});
  }
  function exitPreview() {
    preview=null;
    $('timeline').hidden=true;
    document.querySelector('.controls').hidden=false;
    board.inert=false;
    for(const el of document.querySelectorAll('.ribbon button,#help')) el.disabled=false;
  }
  function live() {
    exitPreview();
    showMessage('restored');
    render();
    if(state().status!=='playing') showResult();
  }
  function frame(i) {
    const max=session.history.length;
    i=Math.min(max,Math.max(0,i));
    preview=session.history[i]||session.present;
    $('scrub').value=i;
    $('prev').disabled=i===0;
    $('forward').disabled=$('fork').disabled=i===max;
    const before=session.history[i-1], s=preview;
    let label=titleOf(), highlight;
    if(before) {
      if(s.status==='lost') label=t('giveup');
      else if(s.foundations.flat().length-before.foundations.flat().length>1) label=t('swept',{n:s.foundations.flat().length-before.foundations.flat().length});
      else {
        const a=[...E.legalMoves(before),{type:'draw'}].find(action=>{
          const p=E.apply(before,action);
          return p && G.key(p)===G.key(s);
        });
        if(a?.type==='move') highlight=E.sourceCards(before,a.from)[0];
        if(a?.type==='draw') highlight=s.waste.at(-1);
        if(a) label=(a.type==='move'?cardName(E.sourceCards(before,a.from)[0])+' → '+placeName(a.to)+' · ':'')+t(G.reason(before,a));
      }
    }
    showMessage('tip',{level:preview.moves+'/'+session.present.moves,text:label});
    render();
    if(highlight!=null) board.querySelector('[data-card="'+highlight+'"]')?.classList.add('reviewed');
  }
  function review(i=session.history.length) {
    closeDialogs();
    cancelSelection();
    board.inert=true;
    for(const el of document.querySelectorAll('.ribbon button,#help')) el.disabled=true;
    $('scrub').max=session.history.length;
    document.querySelector('.controls').hidden=true;
    $('timeline').hidden=false;
    frame(i);
    $('scrub').focus();
  }
  $('new-game').onclick=$('shelf').onclick=menu;
  for(const button of document.querySelectorAll('.menu')) button.onclick=menu;
  for(const input of document.querySelectorAll('input[name="draw"]')) input.onchange=fillMenu;
  $('deal').onclick=()=>deal(newSeed(),chosen());
  $('daily').onclick=()=>{ const day=G.day(); pick({kind:'daily',day,index:dailyNumber(day)},chosen()); };
  $('library').onclick=()=>{ book(); openDialog('book-dialog'); };
  $('records').onclick=$('stats').onclick=()=>{showStats();openDialog('stats-dialog');};
  $('review').onclick=()=>{paths();openDialog('paths-dialog');};
  $('pause').onclick=()=>{ $('pause-detail').textContent=detail()+' · '+clockText();openDialog('pause-dialog');save(true); };
  $('result-undo').onclick=undo;
  $('again').onclick=$('retry').onclick=retry;
  $('giveup').onclick=()=>openDialog('giveup-dialog');
  $('confirm-giveup').onclick=()=>{closeDialogs();commit({type:'giveup'});};
  $('result-replay').onclick=$('playback').onclick=()=>review();
  $('waypoint').onclick=()=>review(checkpoint());
  $('swap').onclick=()=>{
    [session,branch]=[branch,session];
    attempt.backs++;
    start(snapshot(),'restored');
  };
  $('scrub').oninput=()=>frame(Number($('scrub').value));
  $('prev').onclick=()=>frame(Number($('scrub').value)-1);
  $('forward').onclick=()=>frame(Number($('scrub').value)+1);
  $('live').onclick=live;
  $('fork').onclick=()=>rewind(Number($('scrub').value));
  $('next').onclick=()=>{
    const nextPage=state().status==='won'?(journey+1)%3:journey;
    const draw=state().status==='won'?nextPage===2?3:1:state().draw;
    if(edition.kind==='book') {
      const index=(edition.index+1)%36;
      pick({kind:'book',index},draw);
    } else if(edition.kind==='daily') {
      const index=Array.from({length:36},(_,i)=>i).find(i=>!stats.book[draw+'/'+i])??0;
      pick({kind:'book',index},draw);
    } else deal(newSeed(),draw);
  };

  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => closeDialogs()));
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('close', () => { lastTick = performance.now(); }));
  document.addEventListener('keydown', event => {
    if(preview) {if(event.key==='Escape') live();return;}
    if(drag) {if(event.key==='Escape') abortDrag();return;}
    if (document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey || event.target.matches('input,textarea,select')) return;
    const key = event.key.toLowerCase();
    const shortcuts = { d: () => commit({ type: 'draw' }), u: undo, h: hint, p: ()=>$('pause').click(), escape: cancelSelection };
    if (shortcuts[key]) { event.preventDefault(); shortcuts[key](); return; }
    if (!board.contains(document.activeElement) || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const rect = document.activeElement.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top;
    const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    const sign = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
    const candidates = [...board.querySelectorAll('button:not(:disabled)')].filter(el => el !== document.activeElement).map(el => {
      const r = el.getBoundingClientRect(); const dx = r.left + r.width / 2 - x, dy = r.top - y;
      return { el, forward: (horizontal ? dx : dy) * sign, side: Math.abs(horizontal ? dy : dx) };
    }).filter(item => item.forward > 1).sort((a, b) => (a.forward + a.side * 4) - (b.forward + b.side * 4));
    candidates[0]?.el.focus({ preventScroll: true });
  });

  window.BooplandDay?.onChange(()=>{if($('new-dialog').open)fillMenu();});
  window.addEventListener('boopland:languagechange', () => {
    if(preview) { frame(Number($('scrub').value)); return; }
    if(tipLevel) hint(tipLevel);
    else if(selected) showMessage('selection',{card:cardName(E.sourceCards(state(),selected)[0])});
    else if(['moved','drawn'].includes(message.key)) showMessage('ready');
    render();
    if($('finish-dialog').open) showFinish();
    if($('result-dialog').open) populateResult();
    if($('peek-dialog').open) populatePeek();
    if($('new-dialog').open) fillMenu();
    if($('book-dialog').open) book();
    if($('stats-dialog').open) showStats();
    if($('paths-dialog').open) paths();
    if($('pause-dialog').open) $('pause-detail').textContent=detail()+' · '+clockText();
  });
  new ResizeObserver(() => { cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(renderBoard); }).observe(board);
  setInterval(() => {
    const now = performance.now();
    const delta = Math.max(0, Math.min(1, (now - lastTick) / 1000));
    lastTick = now;
    if (!preview && !document.hidden && !document.querySelector('dialog[open]') && state().status === 'playing' && state().moves > 0) {
      elapsed += delta;
      $('timer').textContent = clockText();
      if (elapsed - lastSavedSecond >= 15) { save(true); lastSavedSecond = elapsed; }
    }
  }, 250);
  document.addEventListener('visibilitychange', () => { lastTick = performance.now(); if (document.hidden) save(true); });
  window.addEventListener('pagehide', ()=>save(true));
  restore();
  render();
  save();
  if (!storageOK) showMessage('saveOff');
  if (state().status !== 'playing') showResult();
})();
