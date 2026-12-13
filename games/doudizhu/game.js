(() => {
  'use strict';
  const E = window.Doudizhu, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t(`ddz.${key}`, values);
  const storageKey = 'boopland-doudizhu-v1';
  const splitHand = matchMedia('(max-width: 639px) and (min-height: 531px), (max-width: 499px), (min-height: 850px) and (max-aspect-ratio: 9/10)');
  const suits = ['♠', '♥', '♣', '♦'], suitKeys = ['spades', 'hearts', 'clubs', 'diamonds'];
  let state = null, total = 0, credited = false, selected = new Set(), timer = null, dialogKind = null;
  let notice = null, hintIndex = 0, hintKey = '', hintMoves = [];

  const pipContours = {
    '♧': ['M23 11c-5-7-16-3-17 5-1 5 2 9 6 10-5 6-3 15 4 16 5 1 8-4 9-8 3 8 12 9 16 2 3-5 0-10-5-13 5-3 6-10 0-14-5-4-10-2-13 2ZM24 30l-3 14','M11 17q3-5 7-4m11 1 4-1m-1 21 5-5'],
    '♦': ['M23 5c7 9 13 15 20 20-7 5-14 12-19 20-5-8-13-15-19-20 7-6 13-13 18-20Z','m12 25 11-13m3 28 11-13m-13 9 11-12m-13 10 7-8'],
    '♥': ['M24 43C20 37 4 27 5 17 6 7 16 6 23 14c6-9 18-9 20 1 3 11-12 22-19 28Z','M9 18q0-6 6-7m16 22 7-8m-10 6 8-9m-12 10 8-9'],
  };

  function pipDrawing(symbol) {
    const [shape, marks] = pipContours[symbol];
    return `<svg class="ink-pip" viewBox="0 0 48 48" aria-hidden="true"><path d="${shape}" fill="currentColor" fill-opacity=".81" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/><path d="${marks}" fill="none" stroke="#fffbef" stroke-opacity=".70" stroke-width="1.1" stroke-linecap="round"/></svg>`;
  }

  const playerName = index => t(index === 0 ? 'you' : `player${index}`);
  const rankText = id => ({ 11:'J',12:'Q',13:'K',14:'A',15:'2',16:'JOKER',17:'JOKER' })[E.rank(id)] || String(E.rank(id));
  const cardLabel = id => id >= 52 ? t(id === 52 ? 'smallJoker' : 'bigJoker') : t('cardLabel', { rank:rankText(id), suit:t(suitKeys[id % 4]) });
  const myTurn = () => state?.phase === 'playing' && state.turn === 0;
  const multiplier = () => state ? 2 ** (state.bombs + Number(state.spring)) : 1;
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({ total, credited, game:state ? { version:1, seed:state.seed, first:state.first, history:state.history } : null })); } catch { /* A blocked store does not prevent play. */ }
  }
  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey));
      if (!raw) return;
      state = E.restore(raw.game);
      total = Number.isSafeInteger(raw.total) && Math.abs(raw.total) < 1e12 ? raw.total : 0;
      credited = raw.credited === true;
    } catch { state = null; }
  }
  function card(id, interactive = false) {
    const el = document.createElement(interactive ? 'button' : 'span');
    el.className = `card${id >= 52 ? ' joker' : ''}${id === 53 || (id < 52 && [1,3].includes(id % 4)) ? ' red' : ''}`;
    el.setAttribute('aria-label', cardLabel(id));
    for (const [className, text] of [['card-rank',rankText(id)],['card-suit',suits[id % 4]],['card-center',id >= 52 ? '♧' : suits[id % 4]],['card-corner',id >= 52 ? '✧' : rankText(id)]]) {
      const span = document.createElement('span');
      span.className = className;
      if (className === 'card-center') {
        const botanical = text === '♣' ? 'club' : text === '♠' ? 'spade' : null;
        span.innerHTML = botanical ? `<img class="ink-pip" src="./${botanical}.webp" alt="">` : pipDrawing(text);
      }
      else span.textContent = text;
      span.setAttribute('aria-hidden','true');
      el.append(span);
    }
    if (interactive) {
      el.type = 'button'; el.dataset.card = id;
      el.disabled = !myTurn();
      el.classList.toggle('selected', selected.has(id));
      el.setAttribute('aria-pressed', String(selected.has(id)));
      el.addEventListener('click', () => { if (!myTurn()) return; selected.has(id) ? selected.delete(id) : selected.add(id); notice = null; renderSelection(); });
    } else el.setAttribute('role','img');
    return el;
  }
  function fillRow(row, ids, interactive = false) {
    row.style.setProperty('--gaps', Math.max(1, ids.length - 1));
    row.replaceChildren(...ids.map((id, index) => {
      const el = card(id, interactive);
      if (interactive) {
        const offset = (index - (ids.length - 1) / 2) / 10;
        el.style.setProperty('--tilt', offset);
        el.style.setProperty('--bend', offset * offset);
      }
      return el;
    }));
  }
  function handRows(cards) {
    if (!splitHand.matches || cards.length <= 10) return [cards];
    // Keep equal ranks together where possible, with at most ten cards per row.
    const middle = cards.length / 2;
    let split = Math.ceil(middle), distance = Infinity;
    for (let i = 10; i >= cards.length - 10; i--) {
      if (Math.abs(i - middle) >= distance || E.rank(cards[i - 1]) === E.rank(cards[i])) continue;
      split = i;
      distance = Math.abs(i - middle);
    }
    return [cards.slice(0, split), cards.slice(split)];
  }
  function renderHand() {
    const activeId = document.activeElement?.dataset.card;
    const hand = $('hand'); hand.replaceChildren();
    if (!state) return;
    for (const cards of handRows(state.hands[0])) {
      const row = document.createElement('div'); row.className = 'hand-row';
      fillRow(row, cards, true);
      hand.append(row);
    }
    if (activeId != null) hand.querySelector(`[data-card="${activeId}"]`)?.focus({ preventScroll:true });
  }
  function statusText() {
    if (notice) return t(notice);
    if (!state) return '';
    if (state.phase === 'redeal') return t('redeal');
    if (state.phase === 'finished') return t(state.scores[0] > 0 ? 'won' : 'lost');
    if (state.phase === 'bidding') return state.turn === 0 ? t('bidTurn') : t('bidThinking', {name:playerName(state.turn)});
    return state.turn === 0 ? t(state.trick ? 'playTurn' : 'leadTurn') : t('thinking', {name:playerName(state.turn)});
  }
  function renderSelection() {
    const shape = E.classify([...selected]);
    const canPlay = myTurn() && E.beats(shape, state.trick);
    $('selection-label').textContent = selected.size ? t(shape ? 'selected' : 'invalidSelection', {n:selected.size, type:shape ? t(shape.type) : ''}) : myTurn() ? t('handNote') : '';
    $('selection-label').classList.toggle('error', !!selected.size && !canPlay);
    $('hand').querySelectorAll('[data-card]').forEach(el => {
      const on = selected.has(Number(el.dataset.card)); el.classList.toggle('selected',on); el.setAttribute('aria-pressed',String(on));
    });
    $('play').disabled = !canPlay;
    $('clear').disabled = !selected.size;
    const tooSmall = myTurn() && shape && !canPlay;
    $('status').textContent = tooSmall ? t('tooSmall') : statusText();
    $('status').classList.toggle('error', Boolean(notice || tooSmall));
  }
  function render() {
    $('shell').dataset.phase = state?.phase || 'ready';
    $('welcome').hidden = Boolean(state);
    $('round').hidden = !state;
    $('restart').hidden = !state;
    $('total').textContent = total;
    if (!state) {
      $('fan').replaceChildren(...[0, 1, 2, 7, 4].map(id => card(id)));
      return;
    }
    $('base').textContent = state.highBid || '—'; $('multiplier').textContent = `×${multiplier()}`;
    for (let i = 0; i < 3; i++) {
      const role = state.landlord == null ? 'waiting' : state.landlord === i ? 'landlord' : 'farmer';
      $(`role-${i}`).textContent = t(role); $(`role-${i}`).className = `role ${role}`;
      $(`count-${i}`).textContent = t('cards', {n:state.hands[i].length});
      const active = ['playing','bidding'].includes(state.phase) && state.turn === i;
      $(`player-${i}`).classList.toggle('active', active);
      if (i) {
        const last = active || state.trick?.player === i ? null : state.last[i];
        $(`action-${i}`).textContent = !last ? '' : last.bid != null ? (last.bid ? t('bidAction',{n:last.bid}) : t('noBid')) : last.pass ? t('pass') : t(last.type);
      }
    }
    $('bottom-cards').replaceChildren();
    for (let i = 0; i < 3; i++) {
      if (state.landlord != null) $('bottom-cards').append(card(state.bottom[i]));
      else { const back = document.createElement('span'); back.className = 'card back-card'; back.setAttribute('role','img'); back.setAttribute('aria-label',t('backCard')); $('bottom-cards').append(back); }
    }
    $('turn-mark').toggleAttribute('hidden', Boolean(state.trick));
    $('trick-label').hidden = !state.trick;
    $('trick-cards').hidden = !state.trick;
    $('trick-label').textContent = state.trick ? t('lastPlay', {name:playerName(state.trick.player),type:t(state.trick.type)}) : '';
    fillRow($('trick-cards'), state.trick?.cards || []);
    $('bid-actions').hidden = state.phase !== 'bidding'; $('play-actions').hidden = state.phase !== 'playing'; $('next').hidden = !['finished','redeal'].includes(state.phase);
    document.querySelectorAll('[data-bid]').forEach(el => { const value = Number(el.dataset.bid); el.disabled = state?.phase !== 'bidding' || state.turn !== 0 || (value > 0 && value <= state.highBid); });
    $('pass').disabled = !myTurn() || !state.trick;
    $('hint').disabled = !myTurn();
    renderHand(); renderSelection(); schedule();
  }
  function schedule() {
    clearTimeout(timer); timer = null;
    if (!state || state.turn === 0 || !['playing','bidding'].includes(state.phase) || document.hidden || $('dialog').open) return;
    timer = setTimeout(() => {
      timer = null;
      if (document.hidden || $('dialog').open) return;
      if (state.phase === 'bidding') E.bid(state, state.turn, E.suggestBid(state.hands[state.turn], state.highBid));
      else E.play(state, state.turn, E.chooseMove(state));
      advance();
    }, 1050);
  }
  function advance() {
    notice = null; hintKey = ''; hintIndex = 0;
    if (state.phase === 'finished' && !credited) { total += state.scores[0]; credited = true; }
    save(); render();
    if (state.phase === 'finished') openDialog('result');
  }
  function newRound() {
    clearTimeout(timer);
    const first = state ? (state.first + 1) % 3 : 0;
    let seed = Date.now() >>> 0;
    if (globalThis.crypto?.getRandomValues) seed = crypto.getRandomValues(new Uint32Array(1))[0];
    state = E.newGame(seed, first); credited = false; selected.clear(); notice = null; hintKey = ''; hintIndex = 0;
    if ($('dialog').open) $('dialog').close();
    dialogKind = null; save(); render();
  }
  function showNotice(key) { notice = key; renderSelection(); }
  function humanPlay() {
    if (!myTurn()) return;
    if (!selected.size) return showNotice('selectFirst');
    const cards = [...selected], shape = E.classify(cards);
    if (!shape) return showNotice('invalid');
    if (!E.beats(shape, state.trick)) return showNotice('tooSmall');
    if (E.play(state, 0, cards)) { selected.clear(); advance(); }
  }
  function hint() {
    if (!myTurn()) return;
    const key = `${state.seed}:${state.history.length}`;
    if (hintKey !== key) { hintKey = key; hintMoves = E.orderedMoves(state.hands[0], state.trick); hintIndex = 0; }
    if (!hintMoves.length) { selected.clear(); return showNotice('noResponse'); }
    selected = new Set(hintMoves[hintIndex++ % hintMoves.length].cards); notice = null; renderSelection();
  }
  function paragraph(text, tag = 'p') { const el = document.createElement(tag); el.textContent = text; return el; }
  function dialogButton(key, callback, primary = false) { const el = document.createElement('button'); el.textContent = t(key); if (primary) el.className = 'primary'; el.addEventListener('click',callback); $('dialog-actions').append(el); }
  function fillDialog() {
    const copy = $('dialog-copy'); copy.replaceChildren(); $('dialog-actions').replaceChildren();
    if (dialogKind === 'help') {
      $('dialog-title').textContent = t('help');
      for (const section of ['Goal','Bid','Types','Details','Score','Controls']) copy.append(paragraph(t(`help${section}`),'h3'),paragraph(t(`help${section}Text`)));
      dialogButton('close', () => $('dialog').close(), true);
    } else if (dialogKind === 'restart') {
      $('dialog-title').textContent = t('restartTitle'); copy.append(paragraph(t('restartCopy')));
      dialogButton('cancel', () => $('dialog').close()); dialogButton('confirm',newRound,true);
    } else if (dialogKind === 'result' && state?.phase === 'finished') {
      $('dialog-title').textContent = t(state.scores[0] > 0 ? 'won' : 'lost');
      const number = paragraph(`${state.scores[0] > 0 ? '+' : ''}${state.scores[0]}`,'strong'); number.className = 'result-number'; copy.append(number);
      copy.append(paragraph(t(state.winner === state.landlord ? 'landlordWon' : 'farmersWon')));
      if (state.spring) copy.append(paragraph(t(state.winner === state.landlord ? 'spring' : 'antiSpring')));
      copy.append(paragraph(t('settlement',{base:state.highBid,multi:multiplier()})));
      for (let i = 0; i < 3; i++) { const row = paragraph('','div'); row.className = 'result-row'; row.append(paragraph(`${playerName(i)} · ${t(i === state.landlord ? 'landlord' : 'farmer')}`,'span'),paragraph(`${state.scores[i] > 0 ? '+' : ''}${state.scores[i]}`,'b')); copy.append(row); }
      for (let i = 1; i < 3; i++) if (state.hands[i].length) copy.append(paragraph(t('remaining',{name:playerName(i)}),'h3'), paragraph(state.hands[i].map(cardLabel).join(' · ')));
      dialogButton('review',() => $('dialog').close()); dialogButton('next',newRound,true);
    }
  }
  function openDialog(kind) { dialogKind = kind; clearTimeout(timer); fillDialog(); if (!$('dialog').open) $('dialog').showModal(); }
  $('start').addEventListener('click',newRound); $('next').addEventListener('click',newRound);
  $('restart').addEventListener('click',() => { if (state && ['playing','bidding'].includes(state.phase)) openDialog('restart'); else newRound(); });
  $('help').addEventListener('click',() => openDialog('help'));
  $('close-dialog').addEventListener('click',() => $('dialog').close());
  $('dialog').addEventListener('close',() => { dialogKind = null; schedule(); });
  document.querySelectorAll('[data-bid]').forEach(el => el.addEventListener('click',() => { if (state && E.bid(state,0,Number(el.dataset.bid))) advance(); }));
  $('play').addEventListener('click',humanPlay); $('hint').addEventListener('click',hint);
  $('clear').addEventListener('click',() => { selected.clear(); notice = null; renderSelection(); });
  $('pass').addEventListener('click',() => { if (myTurn() && E.play(state,0,[])) { selected.clear(); advance(); } });
  document.addEventListener('keydown',event => {
    if ($('dialog').open || event.altKey || event.ctrlKey || event.metaKey) return;
    const cardId = event.target.dataset?.card;
    if (cardId != null && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) {
      const buttons = [...$('hand').querySelectorAll('button')], index = buttons.indexOf(event.target);
      const firstRow = $('hand').firstElementChild.children.length;
      const target = {
        Home: 0, End: buttons.length - 1,
        ArrowLeft: index - 1, ArrowRight: index + 1,
        ArrowUp: index >= firstRow ? Math.min(firstRow - 1, index - firstRow) : index,
        ArrowDown: index < firstRow && buttons.length > firstRow ? index + firstRow : index
      }[event.key];
      buttons[Math.max(0, Math.min(buttons.length - 1, target))].focus({preventScroll:true});
      event.preventDefault();
      return;
    }
    if (event.key.toLowerCase() === 'h') { event.preventDefault(); hint(); }
    if (event.key === 'Escape') { selected.clear(); notice = null; renderSelection(); }
    if (event.key === 'Enter' && !event.target.closest('button,a')) { event.preventDefault(); humanPlay(); }
  });
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pagehide',() => { clearTimeout(timer); save(); });
  window.addEventListener('pageshow',schedule);
  splitHand.addEventListener('change', renderHand);
  window.addEventListener('boopland:languagechange',() => { render(); if ($('dialog').open) fillDialog(); });
  load();
  if (state?.phase === 'finished' && !credited) { total += state.scores[0]; credited = true; save(); }
  render();
})();
