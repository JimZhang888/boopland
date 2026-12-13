(() => {
  'use strict';
  const E = window.Klondike;
  const I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t(`klondike.${key}`, values);
  const SAVE_KEY = 'boopland-klondike-v1';
  const symbols = ['♠', '♥', '♣', '♦'];
  const board = $('board');
  let session = E.createSession(newSeed(), 1);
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
  function state() { return session.present; }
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
    const label = t(storageOK ? 'saveOn' : 'saveOff');
    $('save-state').setAttribute('aria-label', label);
    $('save-state').classList.toggle('off', !storageOK);
    $('save-state').title = label;
  }
  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ format: 1, game: session, elapsed, journey }));
      storageOK = true;
    } catch { storageOK = false; }
    storageIndicator();
  }
  function restore() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      if (raw.length > 2100000) throw new Error('Save too large');
      const data = JSON.parse(raw);
      const loaded = data && data.format === 1 && E.restore(data.game);
      if (!loaded || !Number.isFinite(data.elapsed) || data.elapsed < 0 || data.elapsed > 315360000 ||
          !Number.isInteger(data.journey) || data.journey < 0 || data.journey > 2) throw new Error('Invalid save');
      session = loaded;
      elapsed = data.elapsed;
      journey = data.journey;
      message = { key: 'restored', values: {} };
    } catch (error) {
      let accessible = true;
      try { localStorage.getItem(SAVE_KEY); } catch { accessible = false; }
      storageOK = accessible;
      message = { key: accessible ? 'invalidSave' : 'saveOff', values: {} };
    }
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
  function label(text, x, y, width, height, foundation = false) {
    const span = document.createElement('span');
    span.className = foundation ? 'pile-label foundation-label' : 'pile-label';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = text;
    Object.assign(span.style, { left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });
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
    label(t('waste'), wasteX, wasteY - labelHeight, stockWidth, labelHeight);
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
  }

  function render() {
    const s = state();
    $('moves').textContent = String(s.moves);
    $('timer').textContent = clockText();
    $('progress').textContent = `${s.foundations.flat().length} / 52`;
    $('progress').setAttribute('aria-label', t('endStats', { moves: s.moves, time: clockText(), count: s.foundations.flat().length }));
    $('page-label').textContent = t('pageLabel', { page: journey + 1, mode: mode() });
    const filled = journey + Number(s.status === 'won');
    $('stamps').replaceChildren(...Array.from({ length: 3 }, (_, i) => art(i < filled ? 'earned' : 'pending')));
    $('undo').disabled = session.history.length === 0;
    $('hint').disabled = s.status !== 'playing';
    $('collect').disabled = !E.canCollect(s);
    $('message').textContent = t(message.key, message.values);
    storageIndicator();
    renderBoard();
  }
  function commit(action) {
    const s = state();
    const moved = action.type === 'move' ? E.sourceCards(s, action.from) : [];
    const next = E.act(session, action);
    if (!next) { showMessage('invalid'); return false; }
    session = next;
    selected = null;
    suggested = null;
    if (action.type === 'move') showMessage('moved', { card: cardName(moved[0]), place: placeName(action.to) });
    else if (action.type === 'draw') showMessage(s.stock.length ? 'drawn' : 'recycled', { card: state().waste.length ? cardName(state().waste.at(-1)) : '' });
    render();
    if (action.type === 'draw' && s.stock.length) moved.push(state().waste.at(-1));
    moved.forEach(id => board.querySelector(`[data-card="${id}"]`)?.classList.add('landed'));
    const wasOK = storageOK;
    save();
    if (wasOK && !storageOK) showMessage('saveOff');
    if (state().status !== 'playing') showResult();
    return true;
  }
  function select(from) {
    if (!E.sourceCards(state(), from).length || state().status !== 'playing') return;
    selected = from;
    suggested = null;
    showMessage('selection', { card: cardName(E.sourceCards(state(), from)[0]) });
    updateSelection();
  }
  function cancelSelection() { selected = null; suggested = null; showMessage('ready'); updateSelection(); }
  function undo() {
    const previous = E.undo(session);
    if (!previous) return;
    closeDialogs();
    session = previous;
    selected = null;
    suggested = null;
    showMessage('undoDone');
    render();
    save();
  }
  function hint() {
    const action = E.hint(state());
    suggested = action;
    selected = action?.type === 'move' ? action.from : null;
    if (!action) showMessage('noHint');
    else if (action.type === 'draw') showMessage(state().stock.length ? 'hintDraw' : 'hintRecycle');
    else showMessage('hintMove', { card: cardName(E.sourceCards(state(), action.from)[0]), place: placeName(action.to) });
    updateSelection();
  }

  function closeDialogs() { document.querySelectorAll('dialog[open]').forEach(d => d.close()); lastTick = performance.now(); }
  function openDialog(id) { closeDialogs(); $(id).showModal(); lastTick = performance.now(); }
  function populateResult() {
    const won = state().status === 'won';
    const complete = won && journey === 2;
    $('result-title').textContent = t(won ? complete ? 'notebookTitle' : 'wonTitle' : 'lossTitle');
    $('result-dialog').classList.toggle('won', won);
    $('result-body').textContent = t(won ? complete ? 'notebookBody' : 'wonBody' : 'lossBody');
    $('result-stats').textContent = t('endStats', { moves: state().moves, time: clockText(), count: state().foundations.flat().length });
    $('next').textContent = t(won ? complete ? 'newBook' : 'nextPage' : 'newDeal');
    $('result-undo').disabled = session.history.length === 0;
  }
  function showResult() { populateResult(); openDialog('result-dialog'); }
  function deal(seed, draw, advance = false) {
    if (advance && state().status === 'won') journey = (journey + 1) % 3;
    closeDialogs();
    session = E.createSession(seed, draw);
    elapsed = 0;
    lastSavedSecond = 0;
    lastTick = performance.now();
    selected = null;
    suggested = null;
    showMessage('ready');
    render();
    save();
  }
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

  board.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.peek !== undefined) { peekColumn = Number(button.dataset.peek); populatePeek(); openDialog('peek-dialog'); return; }
    if (button.dataset.action === 'draw') { commit({ type: 'draw' }); return; }
    const from = button.dataset.from ? JSON.parse(button.dataset.from) : null;
    const to = button.dataset.to ? JSON.parse(button.dataset.to) : null;
    if (sameRef(selected, from)) { cancelSelection(); return; }
    if (selected && to && E.canMove(state(), selected, to)) { commit({ type: 'move', from: selected, to }); return; }
    if (from) { select(from); return; }
    if (selected) showMessage('invalid');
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
  $('hint').addEventListener('click', hint);
  $('collect').addEventListener('click', () => commit({ type: 'collect' }));
  $('help').addEventListener('click', () => openDialog('help-dialog'));
  $('new-game').addEventListener('click', () => {
    document.querySelector(`input[name="draw"][value="${state().draw}"]`).checked = true;
    $('deal-id').textContent = t('dealId', { seed: state().seed.toString(16).toUpperCase().padStart(8, '0'), mode: mode() });
    $('giveup').disabled = state().status !== 'playing';
    $('retry').disabled = state().status === 'won';
    openDialog('new-dialog');
  });
  $('deal').addEventListener('click', () => deal(newSeed(), Number(document.querySelector('input[name="draw"]:checked').value), true));
  $('retry').addEventListener('click', () => deal(state().seed, state().draw));
  $('giveup').addEventListener('click', () => openDialog('giveup-dialog'));
  $('confirm-giveup').addEventListener('click', () => { closeDialogs(); commit({ type: 'giveup' }); });
  $('next').addEventListener('click', () => {
    const nextPage = state().status === 'won' ? (journey + 1) % 3 : journey;
    deal(newSeed(), state().status === 'won' ? nextPage === 2 ? 3 : 1 : state().draw, true);
  });
  $('result-undo').addEventListener('click', undo);
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => closeDialogs()));
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('close', () => { lastTick = performance.now(); }));
  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey || event.target.matches('input,textarea,select')) return;
    const key = event.key.toLowerCase();
    const shortcuts = { d: () => commit({ type: 'draw' }), u: undo, h: hint, escape: cancelSelection };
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

  window.addEventListener('boopland:languagechange', () => {
    // Values containing translated card/place names are regenerated, not reused.
    if (selected) showMessage(suggested ? 'hintMove' : 'selection', { card: cardName(E.sourceCards(state(), selected)[0]), place: suggested?.to ? placeName(suggested.to) : '' });
    else if (['moved', 'drawn'].includes(message.key)) showMessage('ready');
    render();
    if ($('result-dialog').open) populateResult();
    if ($('peek-dialog').open) populatePeek();
    if ($('new-dialog').open) $('deal-id').textContent = t('dealId', { seed: state().seed.toString(16).toUpperCase().padStart(8, '0'), mode: mode() });
  });
  new ResizeObserver(() => { cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(renderBoard); }).observe(board);
  setInterval(() => {
    const now = performance.now();
    const delta = Math.max(0, Math.min(1, (now - lastTick) / 1000));
    lastTick = now;
    if (!document.hidden && !document.querySelector('dialog[open]') && state().status === 'playing' && state().moves > 0) {
      elapsed += delta;
      $('timer').textContent = clockText();
      if (elapsed - lastSavedSecond >= 15) { save(); lastSavedSecond = elapsed; }
    }
  }, 250);
  document.addEventListener('visibilitychange', () => { lastTick = performance.now(); if (document.hidden) save(); });
  window.addEventListener('pagehide', save);
  restore();
  render();
  save();
  if (!storageOK) showMessage('saveOff');
  if (state().status !== 'playing') showResult();
})();
