(() => {
  'use strict';
  const E = window.Tractor, I = window.BooplandI18n, $ = id => document.getElementById(id), t = (key, values) => I.t('tractor.' + key, values);
  const symbols = { s: '♠', h: '♥', c: '♣', d: '♦', j: '✦' }, suitNames = { s: 'spades', h: 'hearts', c: 'clubs', d: 'diamonds' };
  const storageKey = 'boopland-tractor-v1';
  let state = null, selected = new Set(), timer = null, paused = false, restored = false, message = null, saved = true, dialogKind = null;
  const rankName = r => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A', 15: 'A+' }[r] || String(r));
  const name = player => t(['you', 'left', 'partner', 'right'][player]);
  const team = n => t(n === 0 ? 'ourTeam' : 'theirTeam');
  const trumpText = () => state?.trump ? symbols[state.trump] : t('noTrump');
  const contractText = () => t(state.trump ? 'contract' : 'contractNoTrump', { level: rankName(state.level), suit: trumpText() });
  const ctx = () => state || { level: 2, trump: null };
  const ownTurn = () => state && state.turn === 0 && ['play', 'bury'].includes(state.phase) && !restored && !paused && practice?.grade==null;
  const L = window.TractorLessons, medalsKey = storageKey+'-school';
  let practice = null, medals = [], reviewAt = 0, byPair = false, rule = null, drag = null, preview = null;
  const picked = () => state?.hands[0].filter(c=>selected.has(c.id)) || [];
  const led = () => state?.trick[0]?.cards;
  const suitText = s => s==='t' ? t('trump') : symbols[s];
  const shortName = p => name(p).split(' · ')[0];
  const planName = p => t(p||'steady');
  const storage = window.BooplandProgress({settings:{quick:[false,true], plan:['steady','draw','reserve']}});
  let quick = false;
  try {
    state = E.restore(JSON.parse(storage.getItem(storageKey)));
    restored = !!state;
    quick = !!state?.quick;
  } catch { /* Fresh table. */ }
  try {
    const data = JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(medalsKey));
    if (Array.isArray(data)) medals = L.names.map((_,i)=>data[i]===true);
  } catch { /* Lessons remain available. */ }
  function save(setting) {
    if (practice || !state) return;
    state.quick = quick;
    try { storage.setItem(storageKey, JSON.stringify(state), setting); saved = true; } catch { saved = false; }
  }
  function beginPractice(index, copy=null) {
    const home = practice?.home || {state,restored,selected,message,paused};
    practice = {index,home,copy,grade:null};
    state = copy ? structuredClone(copy) : L.load(index);
    selected = new Set(); restored = paused = false; message = null;
    closeDialog(); render(); schedule();
  }
  function leavePractice() {
    ({state,restored,selected,message,paused} = practice.home);
    practice = null; closeDialog(); render(); schedule();
  }
  function afterAction() {
    if (practice && !practice.copy) {
      practice.grade = L.grade(practice.index,state);
      if (practice.grade===true) {
        medals[practice.index] = true;
        try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(medalsKey,JSON.stringify(medals)); } catch { saved = false; }
      }
    }
    if (practice?.grade!=null || state.phase==='result') openDialog(practice?'report':'result');
    else schedule();
  }
  function cancelTimer() { if (timer !== null) clearTimeout(timer); timer = null; }
  function act(fn) {
    const error = fn();
    if (error) { message = { key: error, error: true }; renderStatus(); return; }
    selected.clear(); message = null; save(); render(); afterAction();
  }
  function schedule() {
    cancelTimer();
    if (practice?.grade!=null || !state || restored || paused || document.hidden || $('dialog').open || state.phase === 'result') return;
    if (state.phase !== 'collect' && state.turn === 0) return;
    timer = setTimeout(() => {
      timer = null;
      if (paused || restored || document.hidden || $('dialog').open) return;
      if (state.phase === 'collect') act(() => E.collect(state));
      else {
        const v = E.view(state, state.turn);
        if (state.phase === 'bid') act(() => E.bid(state, state.turn, E.aiBid(v)));
        else if (state.phase === 'bury') act(() => E.bury(state, state.turn, E.aiBury(v)));
        else if (state.phase === 'play') act(() => E.play(state, state.turn, E.aiPlay(v)));
      }
    }, quick ? (state.phase==='collect'?270:135) : state.phase==='collect' ? 1000 : state.phase==='bury' ? 950 : 450);
  }
  function avatar(player) {
    const portrait = ['', 'maple', 'clover', 'reed'][player];
    return `<img src="./${portrait}.webp" alt="">`;
  }
  function cardLabel(c) {
    if (c.s === 'j') return t(c.r === 15 ? 'smallJoker' : 'bigJoker');
    return t('cardLabel', { suit: t(suitNames[c.s]), rank: rankName(c.r), trump: E.suit(c, ctx()) === 't' && state?.phase !== 'bid' ? ' · ' + t('trump') : '' });
  }

  const suits = { '♣':'club', '♥':'heart', '♠':'spade', '♦':'diamond' };
  function pipDrawing(symbol) {
    if (symbol === '✦') return '<svg class="ink-pip" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4q3 17 20 20-17 3-20 20Q21 27 4 24 21 21 24 4" fill="currentColor"/><path d="M24 14v20m-9-10h18" stroke="#fff5db" fill="none"/></svg>';
    return `<img class="ink-pip" src="./${suits[symbol]}.webp" alt="">`;
  }

  function card(c, interactive = false, large = false) {
    const el = document.createElement(interactive ? 'button' : 'span');
    const isTrump = state?.phase !== 'bid' && E.suit(c, ctx()) === 't';
    el.className = 'card' + (c.s === 'h' || c.s === 'd' || c.r === 16 ? ' red' : '') + (isTrump ? ' trump' : '') + (c.s === 'j' ? ' joker' : '');
    el.setAttribute('aria-label', cardLabel(c));
    el.innerHTML = `<span class="corner" aria-hidden="true"><span>${c.s === 'j' ? (c.r === 16 ? '★' : '☆') : rankName(c.r)}</span><span>${symbols[c.s]}</span></span><span class="pip" aria-hidden="true">${pipDrawing(symbols[c.s])}</span>${isTrump ? '<span class="trump-mark" aria-hidden="true">◆</span>' : ''}${E.points([c]) ? '<i class="point-dot" aria-hidden="true"></i>' : ''}`;
    if (interactive) {
      el.dataset.card = c.id;
      el.setAttribute('aria-pressed', String(selected.has(c.id)));
      el.classList.toggle('selected', selected.has(c.id));
      el.disabled = !ownTurn();
      if (!large) bindSweep(el,c);
      el.addEventListener('click',e=>{if(large || !e.detail) toggle(c);});
      el.classList.toggle('paired',state.hands[0].some(d=>d.id!==c.id && E.face(d)===E.face(c)));
      if (state.phase==='bury' && state.dealer===0 && state.hands[0].slice(-8).includes(c)) el.classList.add('drawn');
      if (state.phase==='bid' && (c.r===state.level || c.s==='j')) el.classList.add('bidder');
    }
    return el;
  }
  function blocked(c) {
    if (selected.has(c.id)) return null;
    if (state.phase==='bury') return selected.size>=8 ? 'buryEight' : null;
    if (state.phase!=='play') return null;
    const cards = picked();
    if (!rule) return cards.length && E.suit(cards[0],state)!==E.suit(c,state) ? 'leadShape' : null;
    if (cards.length>=rule.lp.n) return 'followCount';
    if (!E.fits(rule,[...cards,c])) {
      const off = E.suit(c,state)!==rule.lp.suit;
      return off ? 'followSuit' : 'followShape';
    }
    return null;
  }
  function toggle(c,on=!selected.has(c.id)) {
    if (!ownTurn()) return;
    const error = on && blocked(c);
    if (!error) {
      if (on) selected.add(c.id); else selected.delete(c.id);
    }
    message = error ? {key:error,error:true} : null;
    updateSelection(); renderStatus();
  }
  // Sweep across the visible card strips, committing on release. A cancelled
  // pointer restores the exact selection from before the gesture.
  function bindSweep(el,c) {
    el.addEventListener('pointerdown',e=>{
      if (e.button!==0 || !e.isPrimary || drag || !ownTurn()) return;
      el.setPointerCapture(e.pointerId);
      drag = {id:e.pointerId,before:new Set(selected),on:!selected.has(c.id),last:c.id};
      toggle(c,drag.on);
    });
    function sweepTo(e) {
      if (drag?.id!==e.pointerId) return;
      drag.moved = true;
      const hit = document.elementFromPoint(e.clientX,e.clientY)?.closest('#hand [data-card]');
      if (!hit || hit.dataset.card===drag.last) return;
      const row = [...hit.parentElement.children];
      const a = row.findIndex(b=>b.dataset.card===drag.last), b = row.indexOf(hit);
      const step = a<b?1:-1;
      for (let i=a<0?b:a+step;i!==b+step;i+=step) {
        const id = row[i].dataset.card;
        if (selected.has(id)!==drag.on) toggle(state.hands[0].find(x=>x.id===id),drag.on);
      }
      drag.last = hit.dataset.card;
    }
    el.addEventListener('pointermove',sweepTo);
    el.addEventListener('pointerup',e=>{
      if (drag?.id!==e.pointerId) return;
      // Read the final strip if touchmove events were coalesced.
      if (drag.moved) sweepTo(e);
      drag=null;
    });
    el.addEventListener('pointercancel',e=>{
      if (drag?.id!==e.pointerId) return;
      selected = drag.before; drag = null; message=null; updateSelection(); renderStatus();
    });
    el.addEventListener('lostpointercapture',()=>{drag=null;});
  }
  function updateSelection() {
    document.querySelectorAll('[data-card]').forEach(el=>{
      const id = el.dataset.card, on = selected.has(id);
      const c = state?.hands[0].find(h=>h.id===id);
      const error = ownTurn() && c ? blocked(c) : null;
      el.classList.toggle('selected',on);
      el.classList.toggle('unavailable',!!error);
      el.setAttribute('aria-pressed',String(on));
      el.title = error ? t(error) : el.getAttribute('aria-label');
    });
    const cards = picked(), bury = state?.phase==='bury' && state.dealer===0;
    const count = bury ? 8 : rule?.lp.n;
    const tally = count ? selected.size+' / '+count : selected.size ? t('selected',{n:selected.size}) : '';
    $('selection').textContent = tally;
    $('clear').disabled = !selected.size;
    $('expand').disabled = !state?.hands[0].length;
    $('sort').textContent = t(byPair?'suits':'groups');
    $('sort').setAttribute('aria-pressed',String(byPair));
    if (preview) {
      preview.replaceChildren();
      if (bury) {
        const left = state.hands[0].filter(c=>!selected.has(c.id));
        const voids = E.SUITS.filter(s=>s!==state.trump && !left.some(c=>E.suit(c,state)===s));
        preview.textContent = t('risk',{n:E.points(cards),pairs:E.pairs(left,state).length}) + (voids.length?' · '+voids.map(s=>symbols[s]+'∅').join(' '):'');
        if (cards.length) preview.append(miniHand(cards));
      }
    }
    renderPrimary();
  }
  function renderHand() {
    const container = $('hand'); container.replaceChildren();
    drag = null;
    const cards = state ? E.sort(state.hands[0], state) : [];
    if (state && byPair) {
      const ids = new Set(E.pairs(cards,state).flat().map(c=>c.id));
      cards.sort((a,b)=>Number(ids.has(b.id))-Number(ids.has(a.id)));
    }
    const width = container.clientWidth;
    const rows = innerHeight<=480 ? 1 : width<460 ? Math.ceil(cards.length/(width<360?13:15)) : width<800 ? Math.ceil(cards.length/21) : 1;
    const perRow = Math.ceil(cards.length/rows);
    container.dataset.rows = rows;
    if (!cards.length) { updateSelection(); return; }
    for (let offset = 0; offset < cards.length; offset += perRow) {
      const row = document.createElement('div'); row.className = 'hand-row';
      const slice = cards.slice(offset, offset + perRow);
      row.style.setProperty('--steps', Math.max(1, slice.length - 1));
      row.style.gridTemplateColumns = (slice.length > 1 ? `repeat(${slice.length - 1}, minmax(0, 1fr)) ` : '') + 'var(--card-w)';
      row.style.maxWidth = `calc(${slice.length} * var(--card-w))`;
      slice.forEach(c => row.append(card(c, !!state))); container.append(row);
    }
    updateSelection();
  }
  function renderSeats() {
    for (let p = 1; p < 4; p++) {
      const el = $('seat-' + p), active = state && state.turn === p && !['result', 'collect'].includes(state.phase);
      el.classList.toggle('active', !!active);
      el.classList.toggle('won',state?.phase==='collect'&&state.turn===p);
      el.innerHTML = `<div class="avatar">${avatar(p)}<svg viewBox="0 0 60 35" aria-hidden="true"><g fill="#f6edcf" stroke="#705935" stroke-width="1"><rect x="6" y="4" width="19" height="26" rx="3" transform="rotate(-18 21 26)"/><rect x="20" y="2" width="19" height="27" rx="3"/><rect x="33" y="3" width="19" height="26" rx="3" transform="rotate(17 35 26)"/></g><path d="M23 5h13v20H23zM39 7l13 4-5 18-13-4zM5 12l12-5 6 18-12 4z" fill="#789174"/><path d="M29 8l4 7-4 7-4-7zM43 11l2 6-5 6-1-7z" fill="#eee3bd"/></svg></div><div class="seat-info"><strong></strong><small></small></div>`;
      el.querySelector('strong').textContent = name(p);
      el.querySelector('small').textContent = t('cards', { n: state ? state.hands[p].length : 25 });
      if (state && state.phase !== 'bid') {
        const role = document.createElement('span'); role.className = 'role';
        role.textContent = t(p === (state.result?.previousDealer ?? state.dealer) ? 'dealer' : p % 2 === (state.result?.previousDealer ?? state.dealer) % 2 ? 'defend' : 'attack');
        el.querySelector('small').append(role);
      }
    }
    const dealer = state?.result?.previousDealer ?? state?.dealer;
    $('you').textContent = name(0) + (state ? ' · ' + t('cards', { n: state.hands[0].length }) : '') + (state && state.phase !== 'bid' ? ' · ' + t(dealer === 0 ? 'dealer' : dealer % 2 === 0 ? 'defend' : 'attack') : '');
  }
  function renderTable() {
    $('plays').replaceChildren();
    preview = null;
    $('table').dataset.phase = state?.phase || 'welcome';
    const trick = state?.trick || [], won = state?.phase === 'collect' ? E.winner(trick, state) : null;
    const leading = trick.length ? E.winner(trick,state) : null;
    $('pot').hidden = !trick.length;
    $('pot').textContent = trick.length ? '✦ '+E.points(trick.flatMap(p=>p.cards))+' · '+shortName(leading)+' ↑' : '';
    $('plays').classList.toggle('long',trick[0]?.cards.length>4);
    trick.forEach(p => {
      const el = document.createElement('div'); el.className = 'play play-' + ['bottom', 'left', 'top', 'right'][p.player] + (p.player === won ? ' winner' : '');
      const row = document.createElement('div'); row.className = 'play-cards';
      if (p.cards.length>4) {
        const tokens=E.sort(p.cards,state).map(c=>c.s==='j'?(c.r===16?'★':'☆'):symbols[c.s]+rankName(c.r));
        row.classList.add('bundle');
        row.textContent=tokens.map((token,i)=>token===tokens[i-1]?'':token+(token===tokens[i+1]?'×2':'')).filter(Boolean).join(' ');
      } else p.cards.forEach(c => row.append(card(c)));
      el.append(row);
      if (p.player===leading) el.classList.add('ahead');
      const label = document.createElement('span'); label.className = 'play-label';
      label.textContent = (p.player===leading?'↑ ':'')+shortName(p.player)+(p.reduced?' ↘ '+p.reduced+'→'+p.cards.length:''); el.append(label); $('plays').append(el);
    });
    const note = $('center-note'); note.replaceChildren(); note.hidden = !!trick.length;
    if (!trick.length) {
      const art = document.createElement('span'); art.className = 'doodle'; art.innerHTML = state?.phase === 'bury' ? '▱' : state?.phase === 'result' ? '✧' : pipDrawing(state?.trump ? symbols[state.trump] : '♣');
      const title = document.createElement('h2'), detail = document.createElement('p'), small = document.createElement('small');
      title.textContent = !state ? t('welcome') : state.phase === 'bid' ? t('bid') : state.phase === 'bury' ? t('bury') : state.phase === 'result' ? t('result') : trumpText();
      detail.textContent = !state ? t('intro') : state.phase === 'bid' ? (state.bid ? bidStatus() : t('declaring', { level: rankName(state.level) })) : state.phase === 'bury' ? t('cards', { n: 8 }) : state.phase === 'result' ? resultTitle() : contractText();
      small.textContent = !state ? t('welcomeDetail') : state.phase === 'play' ? name(state.turn) : '';
      if (!state) {
        const fan = miniHand([9,9,10,10].map((r,i)=>({s:'c',r,id:'demo-'+i})));
        fan.classList.add('fan');
        fan.insertAdjacentHTML('beforeend','<svg viewBox="0 0 240 20" aria-hidden="true"><path d="M6 3q-1 7 1 9l104-1 1-8M127 3v9l104 1q2-3 1-10" stroke="#738051" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="58" cy="11" r="4" fill="#879562"/><circle cx="179" cy="12" r="4" fill="#879562"/></svg>');
        note.append(fan,title,detail,small);
      } else if (state.phase==='bury' && state.dealer===0) {
        preview = document.createElement('div'); preview.className='preview';
        title.textContent = t('yourBury');
        note.append(title,preview);
      } else {
        if (state.phase==='play' && state.lastTrick) {
          detail.textContent = t('trickWon',{name:shortName(state.lastTrick.winner),n:state.lastTrick.points});
          small.textContent = contractText();
        }
        note.append(art,title,detail,small);
      }
    }
    $('bottom-note').textContent = t('bottom');
  }
  function renderPrimary() {
    let key = 'start', disabled = false;
    if (state) {
      if (practice && (practice.grade!=null || state.result)) key = 'report';
      else if (restored) key = 'resume';
      else if (state.phase === 'result') key = 'result';
      else if (state.phase === 'bid') { key = 'bid'; disabled = state.turn !== 0; }
      else if (state.phase === 'bury') { key = 'bury'; disabled = state.turn !== 0 || selected.size !== 8; }
      else {
        key = 'play';
        disabled = !ownTurn() || !selected.size || (rule && selected.size!==rule.lp.n);
      }
    }
    $('primary').textContent = t(key); $('primary').disabled = disabled || paused;
    $('hint').disabled = !ownTurn();
    $('last').disabled = !state?.lastTrick&&!state?.auction.length&&!state?.trick.length;
    $('pause').disabled = !state || restored;
    $('restart').textContent = t(practice?'exit':'restart');
    $('league').hidden = !!practice;
    $('school').textContent = t(practice?'retry':'school');
  }
  function guidance() {
    if (state.phase==='bury') return t('buryTip');
    if (!rule) {
      const shape = E.shape(picked(),state);
      if (shape) return shape.type==='throw' ? t('throwWarn') : t(shape.type)+' · '+suitText(shape.suit)+' · '+t('pointCards')+' '+E.points(picked());
      return practice && !practice.copy ? t('task'+practice.index) : t('leadTip');
    }
    const {lp,same,profile} = rule;
    const need = lp.n;
    const head = t(lp.type)+' · '+suitText(lp.suit)+' × '+Math.min(need,same.length);
    if (same.length<need) return head+' + '+t('fill',{n:need-same.length});
    const structure = profile.map(n=>n>1?t('tractor')+' × '+n:t('pair')).join(' + ');
    return head+(structure?' → '+structure:'');
  }
  function renderStatus() {
    let value;
    if (message) value = t(message.key, message.values)+(message.total>1?' · '+(message.cycle+1)+' / '+message.total:'');
    else if (restored) value = t('resumed');
    else if (!state) value = t('ready');
    else if (paused) value = t('pausedText');
    else if (practice?.grade!=null) value = t(practice.grade?'passed':'miss');
    else if (state.phase==='result') value = resultTitle();
    else if (state.phase==='collect') value = t('trickWon',{name:shortName(state.turn),n:E.points(state.trick.flatMap(p=>p.cards))});
    else if (state.turn!==0) value = t(state.phase==='bury'?'aiBury':'aiTurn',{name:shortName(state.turn)});
    else if (state.phase==='bid') value = E.bids(E.view(state,0)).length?t('yourBid'):t('noChoice');
    else value = guidance();
    if (state?.trick[0]?.reduced && !message?.error) value = t('reduced')+' · '+value;
    if (practice && !practice.copy && ownTurn() && !message && rule) value = t('task'+practice.index)+' · '+value;
    $('status').textContent = value;
    $('status').parentElement.classList.toggle('error',!!message?.error);
    if ($('pick-status')) $('pick-status').textContent = value+($('selection').textContent?' · '+$('selection').textContent:'');
    if ($('pick-confirm')) $('pick-confirm').disabled = $('primary').disabled;
  }
  function render() {
    document.body.dataset.mode = practice?'study':state?'match':'welcome';
    rule = state?.phase==='play' && state.turn===0 && led() ? E.follows(state.hands[0],led(),state) : null;
    $('our-level').textContent = rankName(state?.levels[0] || 2); $('their-level').textContent = rankName(state?.levels[1] || 2);
    $('round').textContent = t('round', { n: state?.round || 1 });
    $('contract').textContent = !state || state.phase === 'bid' ? t('declaring', { level: rankName(state?.level || 2) }) : contractText();
    $('score-label').textContent = t('attack') + (state && state.phase !== 'bid' ? ' · ' + team(1 - (state.result?.previousDealer ?? state.dealer) % 2) : '');
    $('score').textContent = state?.score || 0; $('score-fill').style.width = Math.min(100, (state?.score || 0) / 80 * 100) + '%';
    $('save-note').textContent = state ? t(saved ? 'saved' : 'saveFailed') : '';
    $('pause').title = t('pause'); $('help').title = t('help');
    if (practice) {
      $('round').textContent = practice.copy?t('branch'):t('school')+' '+(practice.index+1);
      $('score-label').textContent = practice.copy?t('attack'):t(L.names[practice.index]);
    }
    renderSeats(); renderTable(); renderHand(); renderStatus();
  }
  function paragraph(text, cls) { const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls; return p; }
  function button(label, fn, primary = false) { const b = document.createElement('button'); b.textContent = label; if (primary) b.className = 'primary'; b.onclick = fn; return b; }
  function openDialog(kind) {
    cancelTimer(); dialogKind = kind; renderDialog(); if (!$('dialog').open) {
      $('dialog').showModal();
      $('dialog-body').scrollTop = 0;
    }
  }
  function closeDialog() { $('dialog').close(); }
  function bidLabel(b) { return b.strength > 2 ? t(b.strength === 3 ? 'smallJoker' : 'bigJoker') + ' × 2' : t('bidChoice', { suit: symbols[b.suit], n: b.strength }); }
  function bidStatus() { return state.bid ? t('currentBid', { name: name(state.bid.player), bid: bidLabel(state.bid) }) : t('noBid'); }
  function resultTitle() { const r = state.result; return r.champion !== null ? t('champion', { team: team(r.champion) }) : t(r.held ? 'held' : 'switched', { team: team(r.team) }); }
  function miniHand(cards) { const row = document.createElement('div'); row.className = 'mini-hand'; cards.forEach(c => row.append(card(c))); return row; }
  function heading(text) { const el = document.createElement('h3'); el.textContent=text; return el; }
  function line(text,value) {
    const el = document.createElement('div'); el.className='result-detail';
    const a = document.createElement('span'), b = document.createElement('strong');
    a.textContent = text; b.textContent = value; el.append(a,b); return el;
  }
  function showTrick(body,last) {
    const p = E.shape(last.plays[0].cards,state);
    const cut = p.suit!=='t' && last.plays.find(a=>a.player===last.winner).cards.every(c=>E.suit(c,state)==='t');
    body.append(paragraph(t('trickWon',{name:shortName(last.winner),n:last.points})+' · '+t(p.type)+(cut?' · '+t('cut'):''),'rule-lead'));
    if (last.plays[0].reduced) body.append(paragraph(t('reduced')+' '+last.plays[0].reduced+' → '+p.n));
    for (const play of last.plays) {
      const row = document.createElement('div'); row.className='last-row';
      const label = document.createElement('strong'); label.textContent=shortName(play.player)+(play.player===last.winner?' ✓':'');
      row.append(label,miniHand(E.sort(play.cards,state))); body.append(row);
    }
    const fed = E.points(last.plays.find(p=>p.player===(last.winner+2)%4).cards);
    if (fed && last.winner%2===0) body.append(paragraph(t('support')+' +'+fed));
  }
  function review(body,actions) {
    const history = state.history;
    const last = history[reviewAt];
    if (last) {
      const prev = button('←',()=>{reviewAt--;renderDialog();}), next = button('→',()=>{reviewAt++;renderDialog();});
      prev.disabled = reviewAt===0; next.disabled = reviewAt===history.length-1;
      const strip = document.createElement('div'); strip.className='pager';
      strip.append(prev,paragraph((reviewAt+1)+' / '+history.length+' · '+t('attack')+' '+last.score),next);
      body.append(strip); showTrick(body,last);
      if (state.result&&!practice) actions.append(button(t('branch'),()=>beginPractice(-1,E.branch(state,reviewAt)),true));
    }
    if (state.trick.length) {
      body.append(heading(t('play')+' · '+t(E.shape(led(),state).type)));
      for (const play of state.trick) body.append(paragraph(shortName(play.player)),miniHand(play.cards));
    }
    if (state.auction.length) {
      body.append(heading(t('bid')));
      body.append(paragraph(state.auction.map(b=>shortName(b.player)+' '+(b.pass?t('pass'):bidLabel(b))).join(' → ')));
      if (state.revealed) body.append(miniHand([state.revealed]));
    }
    const voids = E.knownVoids(state);
    if (voids.some(a=>a.length)) {
      body.append(heading(t('voids')));
      voids.forEach((ss,p)=>{if(ss.length)body.append(line(shortName(p),ss.map(suitText).join(' ')));});
    }
    actions.append(button(t('result'),()=>openDialog('result')));
    if (!state.result || practice) actions.lastChild.remove();
    actions.append(button(t('close'),closeDialog));
  }
  function league(body,actions) {
    const levels = state?.levels || [2,2];
    for (let i=0;i<2;i++) {
      const progress = document.createElement('div'); progress.className='levels';
      for (let r=2;r<=15;r++) {
        const step = document.createElement('span'); step.textContent=rankName(r);
        step.className = r<levels[i]?'past':r===levels[i]?'now':'';
        progress.append(step);
      }
      body.append(heading(team(i)),progress);
    }
    body.append(paragraph(t('rulesScore')));
    if (state && state.champion===null) {
      body.append(heading(t('plans')),paragraph(t('planTip')));
      const row = document.createElement('div'); row.className='plans';
      for (const p of ['steady','draw','reserve']) {
        const b = button(planName(p),()=>{state.plan=p;save('plan');renderDialog();},state.plan===p);
        b.setAttribute('aria-pressed',String(state.plan===p)); row.append(b);
      }
      body.append(row);
    }
    const rounds = state?.league || [];
    if (rounds.length) {
      body.append(heading(t('support')+' · '+rounds.reduce((sum,r)=>sum+r.support,0)));
      for (const l of [...rounds].reverse()) {
        body.append(line(t('round',{n:l.round})+' · '+rankName(l.level)+(symbols[l.trump]||'☆')+' · '+shortName(l.dealer)+' · '+planName(l.plan),
          l.score+' → '+team(l.team)+' +'+l.gain+' · '+l.levels.map(rankName).join(' / ')));
      }
    }
    actions.append(button(t('close'),closeDialog,true));
  }
  function school(body,actions) {
    body.append(paragraph(t('schoolTip')+' · '+medals.filter(Boolean).length+' / '+L.names.length,'rule-lead'));
    for (const [i,key] of L.names.entries()) {
      const b = button('',()=>beginPractice(i)); b.className='drill';
      b.append(heading((medals[i]?'✓ ':'')+(i+1)+' · '+t(key)),paragraph(t('task'+i)));
      body.append(b);
    }
    actions.append(button(t('close'),closeDialog));
  }
  function report(body,actions) {
    const {index,copy,grade} = practice;
    $('dialog-title').textContent = copy?t('branch'):t(grade?'passed':'miss');
    if (copy) body.append(line(t('attack'),practice.home.state.score+' → '+state.score));
    else body.append(paragraph(t('task'+index)),paragraph(t('why'+index),'auction-log'));
    if (state.result) body.append(line(t('bottomBonus',{points:state.result.bottomPoints,multiplier:state.result.bottomMultiplier}),state.result.bonus));
    showTrick(body,state.lastTrick);
    actions.append(button(t('exit'),leavePractice),button(t('retry'),()=>beginPractice(index,copy),!grade));
    if (!copy) actions.append(button(t('school'),()=>openDialog('school')));
    if (grade && index+1<L.names.length) actions.append(button(t('nextDrill'),()=>beginPractice(index+1),true));
  }
  function picker(body,actions) {
    const hand = E.sort(state.hands[0],state);
    const shortcuts = E.leadOptions(hand,state).filter(g=>g.length>=2 &&
      (!rule || E.fits(rule,g))).sort((a,b)=>b.length-a.length);
    if (ownTurn() && shortcuts.length) {
      const row = document.createElement('div'); row.className='shortcuts';
      for (const g of shortcuts) {
        const label = g.filter((_,i)=>!(i%2)).map(c=>c.s==='j'?(c.r===16?'★':'☆'):symbols[c.s]+rankName(c.r)).join('–')+' ×2';
        row.append(button(label,()=>{
          const merged = [...new Set([...picked(),...g])];
          const combine = state.phase==='bury' ? merged.length<=8 : rule ? E.fits(rule,merged) : !!E.shape(merged,state);
          selected = new Set((combine?merged:g).map(c=>c.id));
          message = null; updateSelection(); renderStatus();
        }));
      }
      body.append(row);
    }
    for (const s of ['t',...E.SUITS]) {
      const cards = hand.filter(c=>E.suit(c,state)===s);
      if (!cards.length) continue;
      const row = document.createElement('div'); row.className='big-hand';
      cards.forEach(c=>row.append(card(c,true,true)));
      body.append(heading(suitText(s)+' · '+cards.length),row);
    }
    if (ownTurn()) {
      const status = paragraph(''); status.id='pick-status';
      const play = button(t(state.phase==='bury'?'bury':'play'),()=>{closeDialog();primary();},true); play.id='pick-confirm';
      actions.append(status,button(t('clear'),clearCards),button(t('hint'),hint),play);
      updateSelection(); renderStatus();
    } else actions.append(button(t('close'),closeDialog,true));
  }
  function pace() {
    return button(t(quick?'fast':'normal'),()=>{quick=!quick;save('quick');renderDialog();});
  }
  function renderDialog() {
    const body = $('dialog-body'), actions = $('dialog-actions'); body.replaceChildren(); actions.replaceChildren();
    $('dialog').dataset.kind = dialogKind; body.scrollTop = 0;
    $('dialog-title').textContent = t(dialogKind);
    if (dialogKind==='league') return league(body,actions);
    if (dialogKind==='school') return school(body,actions);
    if (dialogKind==='report') return report(body,actions);
    if (dialogKind==='expand') return picker(body,actions);
    if (dialogKind==='review') return review(body,actions);
    if (dialogKind==='help') {
      body.append(paragraph(t('rulesTeam'),'rule-lead'),paragraph(t('touchTip')));
      for (const [key,copy] of [['bid','bidDescription'],['trump','rulesTrump'],['play','rulesPlay'],['throw','rulesThrow'],['scores','rulesScore'],['bottom','rulesBottom']]) {
        body.append(heading(t(key)),paragraph(t(copy)));
        if (key==='play') body.append(miniHand([9,9,10,10].map((r,i)=>({id:'example'+i,s:'c',r}))));
      }
      body.append(paragraph(t('rulesVariant')),paragraph(t('keyboard')));
      actions.append(button(t('school'),()=>openDialog('school')),button(t('close'),closeDialog,true));
    } else if (dialogKind==='pause') {
      body.append(paragraph(t('pausedText')));
      actions.append(pace(),button(t('resume'),closeDialog,true));
    } else if (dialogKind==='restart') {
      body.append(paragraph(t('restartText')));
      actions.append(button(t('cancel'),closeDialog),button(t('start'),()=>{closeDialog();start();},true));
    } else if (dialogKind==='bid') {
      const v=E.view(state,0), suggest=E.aiBid(v);
      body.append(paragraph(bidStatus(),'auction-log'));
      const grid = document.createElement('div'); grid.className = 'bid-grid';
      for (const b of E.bids(v)) {
        const stats=E.bidStats(v,b), best=suggest&&b.suit===suggest.suit&&b.strength===suggest.strength;
        const choice=button((best?'✧ ':'')+bidLabel(b),()=>{closeDialog();act(()=>E.bid(state,0,b));});
        choice.append(paragraph(t('bidStats',{n:stats.n,pairs:stats.pairs})));
        grid.append(choice);
      }
      body.append(grid,paragraph(grid.childElementCount?t('bidDescription'):t('noChoice')));
      actions.append(button((!suggest?'✧ ':'')+t('pass'),()=>{closeDialog();act(()=>E.bid(state,0,null));},true));
    } else if (dialogKind==='result') {
      const r = state.result; $('dialog-title').textContent = resultTitle();
      const score = document.createElement('div'); score.className = 'result-score'; score.textContent = r.score;
      const portrait = document.createElement('div'); portrait.className='portrait'; portrait.innerHTML=avatar(r.team===0?2:1);
      score.prepend(portrait);
      body.append(score,line(t('basePoints'),r.base),line(t('bottomBonus',{points:r.bottomPoints,multiplier:r.bottomMultiplier}),r.bonus));
      body.append(paragraph(t('promoted',{team:team(r.team),n:r.gain,level:rankName(state.levels[r.team])})),miniHand(E.sort(state.bottom,state)));
      if (r.champion===null) body.append(paragraph(t('nextDealer',{name:name(state.dealer)})));
      actions.append(button(t('review'),openReview),button(t('league'),()=>openDialog('league')),button(t(r.champion===null?'next':'restart'),()=>{
        closeDialog();
        if (r.champion!==null) start();
        else {state=E.deal(state);clearCards();save();render();schedule();}
      },true));
    }
  }
  function openReview() {reviewAt=Math.max(0,state.history.length-1);openDialog('review');}
  function clearCards() {selected.clear();message=null;updateSelection();renderStatus();}
  function start() { cancelTimer(); state = E.create(); selected.clear(); paused = false; restored = false; message = null; save(); render(); schedule(); }
  function primary() {
    if (practice && (practice.grade!=null || state.result)) {openDialog('report');return;}
    if (!state) { start(); return; }
    if (restored) { restored = false; render(); schedule(); return; }
    if (state.phase === 'result') { openDialog('result'); return; }
    if (state.turn !== 0 || paused) return;
    if (state.phase === 'bid') openDialog('bid');
    else if (state.phase === 'bury') act(() => E.bury(state, 0, [...selected]));
    else if (state.phase === 'play') act(() => E.play(state, 0, [...selected]));
  }
  function hint() {
    if (!ownTurn()) return;
    const v = E.view(state,0), bury=state.phase==='bury';
    const lesson = practice && !practice.copy && L.hint(practice.index,state);
    const options = bury || lesson ? [] : E.rankedPlays(v);
    const cycle = options.length ? ((message?.cycle??-1)+1)%Math.min(options.length,3) : 0;
    const best = options[cycle];
    selected = new Set(bury?E.aiBury(v):lesson||best.ids);
    message = {key:bury?'buryTip':lesson?'why'+practice.index:best.reason,cycle,total:Math.min(options.length,3)};
    updateSelection();renderStatus();
  }
  $('primary').onclick = primary; $('hint').onclick = hint;
  $('clear').onclick = clearCards;
  $('sort').onclick = ()=>{byPair=!byPair;renderHand();};
  $('expand').onclick = ()=>openDialog('expand');
  $('school').onclick = ()=>practice?beginPractice(practice.index,practice.copy):openDialog('school');
  $('learn').onclick = ()=>openDialog('school');
  $('league').onclick = ()=>openDialog('league');
  $('help').onclick = ()=>openDialog('help');
  $('restart').onclick = ()=>practice?leavePractice():state?openDialog('restart'):start();
  $('last').onclick = openReview;
  $('plays').addEventListener('click',e=>{if(e.target.closest('.play-cards'))openReview();});
  $('pause').onclick = ()=>{paused=true;render();openDialog('pause');};
  $('close').onclick = closeDialog;
  $('dialog').addEventListener('close', () => { if ($('dialog').open) return; paused = false; dialogKind = null; render(); schedule(); });
  document.addEventListener('keydown', e => {
    if ($('dialog').open || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,select,textarea')) return;
    if (e.key.toLowerCase() === 'h') { e.preventDefault(); hint(); }
    else if (e.key === 'Enter' && !e.target.closest('button,a') && !$('primary').disabled) { e.preventDefault(); primary(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelTimer(); else schedule(); });
  window.addEventListener('boopland:languagechange', () => { render(); if ($('dialog').open) renderDialog(); });
  document.addEventListener('freeze',cancelTimer);
  document.addEventListener('resume',schedule);
  window.addEventListener('pagehide',cancelTimer);
  window.addEventListener('pageshow',schedule);
  new ResizeObserver(() => renderHand()).observe($('hand'));
  window.addEventListener('resize', renderHand);
  render(); schedule();
})();
