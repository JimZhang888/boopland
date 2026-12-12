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
    $('save-state').textContent = storageOK ? '○' : '⊘';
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
  function label(text, x, y) {
    const span = document.createElement('span');
    span.className = 'pile-label';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = text;
    span.style.left = `${x}px`;
    span.style.top = `${y}px`;
    board.append(span);
  }
  function makeCard(card, ref, x, y, z, options = {}) {
    const playable = !options.hidden && !options.ghost;
    const element = playable ? makeButton(`card${E.red(card) ? ' red' : ''}`, t('cardLabel', { card: cardName(card), place: placeName(ref) }), x, y,
      { from: ref, to: ref.zone === 'tableau' || ref.zone === 'foundation' ? { zone: ref.zone, index: ref.index } : {}, card }) : document.createElement('div');
    if (!playable) {
      element.className = options.hidden ? 'card back-card' : `card${E.red(card) ? ' red' : ''}`;
      element.style.left = `${x}px`;
      element.style.top = `${y}px`;
      element.setAttribute('aria-hidden', 'true');
      board.append(element);
    }
    element.style.zIndex = String(z);
    if (options.width) element.style.width = `${options.width}px`;
    if (options.hidden) return element;
    for (const [cls, content] of [['corner', `${rankText(card)}${symbols[E.suit(card)]}`], ['pip', symbols[E.suit(card)]], ['foot', `${rankText(card)}${symbols[E.suit(card)]}`]]) {
      const span = document.createElement('span');
      span.className = cls;
      if (cls === 'pip') {
        const shapes = [
          'M0 -26C-10 -14 -30 -3 -22 11Q-14 23 -3 11L-8 24H9L3 11Q18 23 23 9C28 -5 9 -15 0 -26Z',
          'M0 23C-8 13 -29 0 -24 -14Q-18 -30 0 -15Q16 -30 24 -14C30 -2 8 15 0 23Z',
          'M-3 11Q-10 22 -21 15C-31 7 -24 -8 -10 -5C-22 -30 23 -30 10 -5C26 -9 31 10 20 16Q9 22 3 11L8 24H-8Z',
          'M0 -26L19 0 0 25 -19 0Z'
        ];
        span.innerHTML = `<svg viewBox="-28 -28 56 56" fill="currentColor"><path d="${shapes[E.suit(card)]}"/><path d="M-11 4l-3 3m8-2-3 4m14 0 5-6" stroke="#fff2d5" opacity=".55"/></svg>`;
      } else span.textContent = content;
      span.setAttribute('aria-hidden', 'true');
      element.append(span);
    }
    if (playable) element.disabled = state().status !== 'playing';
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
    const gap = Math.max(4, Math.min(14, w / 100));
    const sideways = w > 500 && w / h > 2.5;
    const cw = Math.max(22, sideways ? Math.min(98, (w - 9 * gap - 18) / 10, (h - 42) / 2.84) : Math.min(116, (w - 6 * gap) / 7, (h - 44) / 2.9));
    const ch = cw * 1.42;
    board.style.setProperty('--cw', `${cw}px`);
    board.style.setProperty('--ch', `${ch}px`);
    board.style.setProperty('--small', `${Math.min(19, Math.max(12, cw * .26))}px`);
    board.classList.toggle('sideways', sideways);
    const start = (w - ((sideways ? 10 : 7) * cw + (sideways ? 9 : 6) * gap + (sideways ? 18 : 0))) / 2;
    const xy = (col, row = 0) => ({ x: start + col * (cw + gap), y: 17 + row * (ch + 20) });
    const stockAt = xy(0);
    const wasteAt = sideways ? xy(0, 1) : xy(1);
    label(t('stock'), stockAt.x, stockAt.y - 17);
    label(t('waste'), wasteAt.x, wasteAt.y - 17);
    const stockLabel = s.stock.length ? t('stockDraw', { count: Math.min(s.draw, s.stock.length), left: s.stock.length }) : s.waste.length ? t('stockRecycle') : t('stockEmpty');
    const stock = makeButton(`pile stock${s.stock.length ? '' : ' empty'}`, stockLabel, stockAt.x, stockAt.y, { action: 'draw' });
    stock.disabled = s.status !== 'playing' || (!s.stock.length && !s.waste.length);
    const icon = document.createElement('span'); icon.className = 'stock-icon'; icon.textContent = s.stock.length ? '♧' : '↻'; icon.setAttribute('aria-hidden', 'true');
    const count = document.createElement('span'); count.className = 'stock-count'; count.textContent = String(s.stock.length); count.setAttribute('aria-hidden', 'true'); stock.append(icon, count);
    const wasteSlot = makeButton('pile', t('waste'), wasteAt.x, wasteAt.y);
    wasteSlot.disabled = true;
    const fan = s.waste.slice(-s.draw);
    const shift = Math.min(5, cw * .08);
    fan.forEach((card, index) => makeCard(card, { zone: 'waste' }, wasteAt.x + index * shift, wasteAt.y, index + 2, { ghost: index !== fan.length - 1, width: cw - Math.max(0, fan.length - 1) * shift }));
    for (let i = 0; i < 4; i++) {
      const point = sideways ? xy(1 + i % 2, Math.floor(i / 2)) : xy(i + 3);
      label(i === 0 || sideways && i === 2 ? t('foundation') : 'A → K', point.x, point.y - 17);
      const ref = { zone: 'foundation', index: i };
      const pile = makeButton('pile foundation-slot', t('foundationSlot', { suit: t(E.SUITS[i]), count: s.foundations[i].length }), point.x, point.y, { to: ref });
      const mark = document.createElement('span'); mark.className = `foundation-mark${i % 2 ? ' red' : ''}`; mark.textContent = symbols[i]; mark.setAttribute('aria-hidden', 'true'); pile.append(mark);
      pile.disabled = s.status !== 'playing';
      if (s.foundations[i].length) makeCard(s.foundations[i].at(-1), ref, point.x, point.y, 3);
    }
    if (!sideways) {
      const note = document.createElement('div'); note.className = 'desk-note'; note.style.left = `${xy(2).x}px`; note.style.top = `${ch * .28 + 17}px`; note.style.width = `${cw}px`; note.textContent = '✿'; note.setAttribute('aria-hidden', 'true'); board.append(note);
    }
    const top = sideways ? 26 : ch + 51;
    const baseX = sideways ? start + 3 * (cw + gap) + 18 : start;
    s.tableau.forEach((pile, index) => {
      const x = baseX + index * (cw + gap);
      const button = makeButton('column-number', t('columnPeek', { column: index + 1, hidden: pile.faceUp, visible: pile.cards.length - pile.faceUp }), x, top - 26, { peek: index });
      button.textContent = String(index + 1);
      const to = { zone: 'tableau', index };
      const slot = makeButton('pile tableau-slot', `${t('columnName', { column: index + 1 })} · K`, x, top, { to });
      slot.disabled = s.status !== 'playing';
      const mark = document.createElement('span'); mark.className = 'foundation-mark'; mark.textContent = 'K'; mark.setAttribute('aria-hidden', 'true'); slot.append(mark);
      const down = Math.min(14, Math.max(6, cw * .15));
      const up = Math.min(30, Math.max(18, cw * .28));
      const totalGap = pile.faceUp * down + Math.max(0, pile.cards.length - pile.faceUp - 1) * up;
      const scale = Math.min(1, Math.max(0, h - top - ch - 2) / Math.max(1, totalGap));
      let y = top;
      pile.cards.forEach((card, at) => {
        makeCard(card, { zone: 'tableau', index, at }, x, y, at + 2, { hidden: at < pile.faceUp });
        y += (at < pile.faceUp ? down : up) * scale;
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
      button.classList.toggle('target', !!(selected && to && E.canMove(s, selected, to)));
      button.classList.toggle('hinted', !!(suggested && (suggested.type === 'draw' && button.dataset.action === 'draw' || suggested.type === 'move' && (sameRef(from, suggested.from) || to && sameRef(to, suggested.to)))));
    });
  }

  function render() {
    const s = state();
    $('moves').textContent = String(s.moves);
    $('timer').textContent = clockText();
    $('progress').textContent = `${s.foundations.flat().length} / 52`;
    $('progress').setAttribute('aria-label', t('endStats', { moves: s.moves, time: clockText(), count: s.foundations.flat().length }));
    $('page-label').textContent = t('pageLabel', { page: journey + 1, mode: mode() });
    $('stamps').textContent = Array.from({ length: 3 }, (_, i) => i < journey + (s.status === 'won' ? 1 : 0) ? '✿' : '○').join(' ');
    $('undo').disabled = session.history.length === 0;
    $('hint').disabled = s.status !== 'playing';
    $('collect').disabled = !E.canCollect(s);
    $('message').textContent = t(message.key, message.values);
    storageIndicator();
    renderBoard();
  }
  function commit(action) {
    const s = state();
    const card = action.type === 'move' ? E.sourceCards(s, action.from)[0] : null;
    const next = E.act(session, action);
    if (!next) { showMessage('invalid'); return false; }
    session = next;
    selected = null;
    suggested = null;
    if (action.type === 'move') showMessage('moved', { card: cardName(card), place: placeName(action.to) });
    else if (action.type === 'draw') showMessage(s.stock.length ? 'drawn' : 'recycled', { card: state().waste.length ? cardName(state().waste.at(-1)) : '' });
    render();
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
