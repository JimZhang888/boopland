(function () {
  'use strict';
  const E = window.CardShop, A = window.ShopArt, I = window.BooplandI18n;
  const KEY = 'boopland-card-shop-notebook-v1';
  const $ = id => document.getElementById(id);
  const t = (key, vars) => I.t('cardShop.' + key, vars);
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const text = (key, vars) => escape(t(key, vars));
  const series = id => t('set' + id);
  const cardName = id => t('card' + id);
  let oldSave = null, storageAvailable = true, badSave = false;
  try { const raw = localStorage.getItem(KEY); oldSave = raw ? E.load(raw) : null; badSave = !!raw && !oldSave; } catch { storageAvailable = false; }
  let state = oldSave || E.create((Date.now() ^ 0xace17) >>> 0);
  let selected = E.trend(state), tab = 'shop', albumSet = 0, draftGoal = state.goal;
  let modalKind = '', modalData = null, previousFocus = null, toastTimer;
  const canManage = () => ['prep', 'trade', 'closing'].includes(state.phase);
  const disabled = yes => yes ? ' disabled' : '';
  const btn = (label, action, attrs = '', dis = false, cls = '') => '<button class="' + cls + '" data-action="' + action + '" ' + attrs + disabled(dis) + '>' + label + '</button>';
  function persist() {
    try { localStorage.setItem(KEY, E.save(state)); storageAvailable = true; }
    catch { storageAvailable = false; toast(t('cannotSave')); }
  }
  function toast(message) {
    clearTimeout(toastTimer); $('toast').textContent = message; $('toast').classList.add('visible');
    const note = $('actionbar').querySelector('.phase-label small');
    if (note) { note.textContent = message; note.title = message; note.classList.add('status-feedback'); }
    toastTimer = setTimeout(() => { $('toast').classList.remove('visible'); const label = $('actionbar').querySelector('.phase-label small'); if (label) { label.textContent = t(storageAvailable ? 'saved' : 'cannotSave'); label.title = ''; label.classList.remove('status-feedback'); } }, 3300);
  }
  function stats() {
    $('stats').innerHTML = '<div class="stat daystat"><strong>' + text('day', { n: state.day }) + '</strong><span>' + text('event' + E.market(state)) + '</span></div>'
      + [['cash', state.cash], ['collection', E.unique(state) + '/48'], ['worth', E.netWorth(state)]].map(([label, value]) => '<div class="stat"><span>' + text(label) + '</span><strong>' + value + '</strong></div>').join('');
  }
  function scene() {
    const g = E.currentGuest(state);
    $('scene').innerHTML = '<div class="scene-illustration">' + A.scene(state) + '</div><div class="scene-note"><div class="trend-note"><span>' + text('trend') + '</span><strong>' + escape(series(E.trend(state))) + '</strong></div></div>'
      + '<div class="guest-note">' + (g ? '<strong>' + text('kind' + g.kind) + '</strong><div>' + text('likes', { set: series(g.set) }) + '</div><div class="budget">' + text('budget', { n: g.budget, q: g.quantity }) + '</div>' : '<strong>' + text(state.phase === 'ended' ? state.outcome === 'win' ? 'win' : state.outcome === 'bankrupt' ? 'bankrupt' : 'loss' : state.phase === 'closing' || state.phase === 'summary' ? 'closeDay' : 'prep') + '</strong><div class="budget">' + (state.day < 14 ? text('tomorrow', { set: series(E.trend(state, state.day + 1)) }) : text('reserve', { n: E.fee(state) })) + '</div>') + '</div>'
      + '<div class="shelf-choices">' + E.SETS.map(set => '<button class="shelf-choice ' + (selected === set.id ? 'selected ' : '') + (!E.unlocked(state, set.id) ? 'locked' : '') + '" data-action="select" data-set="' + set.id + '" aria-label="' + escape(series(set.id) + ' · ' + t('shelf') + ' ' + state.shelf[set.id] + ' · ' + t('stock') + ' ' + state.stock[set.id]) + '" aria-pressed="' + (selected === set.id) + '"><i class="set-icon" style="background:' + set.color + '"></i><span class="set-name">' + escape(series(set.id)) + '</span><span class="count">' + (E.unlocked(state, set.id) ? state.shelf[set.id] + ' / ' + state.stock[set.id] : '⌑ ' + set.unlock) + '</span></button>').join('') + '</div>';
  }
  function tabs() {
    $('tabs').innerHTML = ['shop', 'album', 'upgrades', 'ledger'].map(k => btn(text('tab' + k[0].toUpperCase() + k.slice(1)), 'tab', 'data-tab="' + k + '" aria-pressed="' + (tab === k) + '"', false, tab === k ? 'selected' : '')).join('');
  }
  function shopPanel() {
    const isOpen = E.unlocked(state, selected), manageable = canManage() && isOpen, p = state.prices[selected];
    const chances = E.currentGuest(state) ? Math.round(E.demand(state, selected) * 100) : null;
    return '<div class="product"><div class="product-heading"><div class="product-art">' + A.card(selected * 12) + '</div><div><h3>' + escape(series(selected)) + '</h3><p>' + (isOpen ? text('wholesale', { n: E.cost(state, selected) }) : text('locked', { n: E.SETS[selected].unlock })) + '</p></div></div>'
      + '<div class="inventory-row"><span>' + text('stock') + ' <b>' + state.stock[selected] + '</b></span><span>' + text('shelf') + ' <b>' + state.shelf[selected] + '/' + E.capacity(state) + '</b></span></div>'
      + '<div class="price-row">' + btn('−', 'price', 'data-delta="-1" aria-label="' + text('decrease') + '"', !manageable || p <= 1)
      + '<div class="price-value"><span>' + text('price') + '</span><strong>' + p + '</strong></div>' + btn('+', 'price', 'data-delta="1" aria-label="' + text('increase') + '"', !manageable || p >= E.SETS[selected].price * 4) + '</div>'
      + (chances !== null ? '<div class="chance"><span>' + text('demand', { n: chances }) + '</span><span class="chance-bar"><i style="width:' + chances + '%"></i></span></div>' : '<div class="chance"><span>' + text('fee') + ': ' + E.fee(state) + '</span></div>')
      + '<div class="product-actions">' + btn(text('buy'), 'buy', '', !manageable || state.cash < E.cost(state, selected) * 6 || E.totalStock(state) > 194) + btn(text('fill'), 'fill', '', !manageable || state.shelf[selected] >= Math.min(state.stock[selected], E.capacity(state))) + btn(text('open'), 'open', '', !manageable || !state.stock[selected]) + '</div>'
      + '<div class="secondary-row"><p>' + text('reserve', { n: E.fee(state) }) + '</p>' + btn(text('return', { n: Math.floor(E.SETS[selected].cost / 2) }), 'return', '', !manageable || !state.stock[selected]) + '</div>'
      + (E.canRescue(state) ? '<div class="secondary-row">' + btn(text('rescue'), 'rescue') + '</div>' : '') + '</div>';
  }
  function albumPanel() {
    return '<div class="album-tools"><strong>' + text('ink') + ' ' + state.ink + '</strong>' + btn(text('sellDup'), 'duplicates', 'data-mode="sell"', !canManage() || !E.duplicateValue(state)) + btn(text('recycleDup'), 'duplicates', 'data-mode="recycle"', !canManage() || !E.duplicateValue(state)) + '</div><p class="album-note">' + text('duplicateHelp', { n: E.duplicateValue(state) }) + '</p>'
      + '<div class="filter-row">' + E.SETS.map(s => btn('<span style="color:' + ['#566d45','#477482','#8c6f33','#7d638e'][s.id] + '">✦</span> ' + E.setUnique(state, s.id) + '/12', 'filter', 'data-set="' + s.id + '" aria-label="' + escape(series(s.id)) + '" aria-pressed="' + (albumSet === s.id) + '"', false, albumSet === s.id ? 'selected' : '')).join('') + '</div>'
      + '<h3>' + escape(series(albumSet)) + '</h3><p class="album-note">' + text('noCard') + '</p><div class="album-grid">'
      + E.CARDS.filter(c => c.set === albumSet).map(c => '<button class="album-card ' + (state.cards[c.id] ? 'owned' : 'unowned') + (state.showcase === c.id ? ' displayed' : '') + '" data-action="card" data-card="' + c.id + '" aria-label="' + escape(cardName(c.id) + ' · ' + t('rarity' + c.rarity) + ' · ' + t('qty', { n: state.cards[c.id] })) + '">' + A.card(c.id, !state.cards[c.id]) + '<span class="number">' + String(c.id + 1).padStart(2, '0') + (state.cards[c.id] ? ' ✓' : '') + '</span><span>' + escape(cardName(c.id)) + '</span></button>').join('') + '</div>';
  }
  function upgradePanel() {
    return '<p class="album-note">' + text('prepOnly') + '</p>' + ['shelves','table','display'].map((key, i) => {
      const price = E.upgradeCost(state, key);
      return '<div class="upgrade-card"><div class="upgrade-icon" aria-hidden="true">' + ['▥','♧','◇'][i] + '</div><div><h3>' + text(key) + '</h3><small>' + text('level', { n: state.upgrades[key] }) + '</small><p>' + text(key + 'Desc') + '</p></div>' + btn(price === null ? text('max') : text('upgrade', { n: price }), 'upgrade', 'data-key="' + key + '"', state.phase !== 'prep' || price === null || state.cash < price) + '</div>';
    }).join('') + '<div class="ledger-block"><div class="progress-line"><span>' + text('reputation') + '</span><strong>' + state.reputation + '/100</strong></div><div class="progress-line"><span>' + text('debt') + '</span><strong>' + state.debt + '</strong></div><p class="album-note">' + text('rescueHelp') + '</p><div class="album-tools">' + btn(text('rescue'), 'rescue', '', !E.canRescue(state)) + btn(text('repay'), 'repay', '', !canManage() || !state.debt || !state.cash) + '</div></div>';
  }
  function goals() {
    const o = E.objectives(state);
    const prog = (label, n, total) => '<div class="progress-line"><span>' + text(label) + '</span><strong>' + n + '/' + total + '</strong></div><progress value="' + Math.max(0, n) + '" max="' + total + '" aria-label="' + text(label) + '"></progress>';
    return '<section class="ledger-block"><h3>' + text('goalShop') + ' <span class="badge">' + text(o.business ? 'achieved' : 'pending') + '</span></h3><p>' + text('targetShop') + '</p>' + prog('worth', o.wealth, 850) + prog('sold', o.sold, 160) + '</section>'
      + '<section class="ledger-block"><h3>' + text('goalAlbum') + ' <span class="badge">' + text(o.collection ? 'achieved' : 'pending') + '</span></h3><p>' + text('targetAlbum') + '</p>' + prog('collection', o.unique, 36) + E.SETS.map(set => '<div class="progress-line"><span>' + escape(series(set.id)) + '</span><strong>' + E.setUnique(state, set.id) + '/7</strong></div>').join('') + prog('worth', o.wealth, 180) + '</section>';
  }
  function ledgerPanel() {
    return '<p class="album-note">' + text(state.goal === 'shop' ? 'goalShop' : 'goalAlbum') + ' · ' + text('fee') + ' ' + E.fee(state) + '</p>' + goals() + '<div class="ledger-block"><div class="progress-line"><span>' + text('reputation') + '</span><strong>' + state.reputation + '/100</strong></div><div class="progress-line"><span>' + text('debt') + '</span><strong>' + state.debt + '</strong></div><div class="progress-line"><span>' + text('ink') + '</span><strong>' + state.ink + '</strong></div></div>'
      + (state.history.length ? state.history.slice().reverse().map(r => '<div class="ledger-block">' + btn(text('report', { n: r.day }), 'history', 'data-day="' + r.day + '"') + '<div class="progress-line"><span>' + text('revenue') + '</span><strong>' + r.revenue + '</strong></div></div>').join('') : '<p class="album-note">' + text('emptyHistory') + '</p>');
  }
  function actionbar() {
    const g = E.currentGuest(state);
    let action, label;
    if (state.phase === 'prep') { action = 'start'; label = t('startWave', { n: state.shift + 1 }); }
    else if (state.phase === 'trade') { action = 'serve'; label = t('offer'); }
    else if (state.phase === 'closing') { action = 'close'; label = t('closeDay'); }
    else if (state.phase === 'summary') { action = 'next'; label = t('nextDay'); }
    else { action = 'endView'; label = t('endView'); }
    $('actionbar').innerHTML = '<div class="phase-label"><strong>' + (g ? text('guest', { n: state.guest + 1, total: state.queue.length }) : state.phase === 'ended' ? text(state.outcome === 'win' ? 'achieved' : 'pending') : text('wave', { n: Math.min(3, state.shift + 1) })) + '</strong><small>' + (storageAvailable ? text('saved') : text('cannotSave')) + '</small></div>'
      + (g ? btn(text('skip'), 'skip', '', false, 'skip') : '') + btn(escape(label), action, '', g && (!state.shelf[selected] || !E.unlocked(state, selected)), 'primary main-action');
  }
  function render() {
    document.title = t('title');
    const scroll = $('panel').scrollTop;
    stats(); scene(); tabs();
    $('panel').innerHTML = tab === 'shop' ? shopPanel() : tab === 'album' ? albumPanel() : tab === 'upgrades' ? upgradePanel() : ledgerPanel();
    $('panel').scrollTop = scroll;
    actionbar(); I.apply();
  }
  function goalChoices() {
    return '<p>' + text('chooseGoal') + '</p><div class="goal-options">' + ['shop','album'].map(goal => '<button class="goal-option ' + (draftGoal === goal ? 'selected' : '') + '" data-action="goal" data-goal="' + goal + '" aria-pressed="' + (draftGoal === goal) + '"><strong>' + text(goal === 'shop' ? 'goalShop' : 'goalAlbum') + '</strong><span>' + text(goal === 'shop' ? 'targetShop' : 'targetAlbum') + '</span></button>').join('') + '</div>';
  }
  function rules() { return [1,2,3,4,5,6].map(i => '<p class="rule">' + text('how' + i) + '</p>').join(''); }
  function showModal(kind, data = null) {
    if ($('modal-wrap').hidden) previousFocus = document.activeElement;
    modalKind = kind; modalData = data;
    $('game-shell').inert = true; $('modal-wrap').hidden = false;
    drawModal();
    requestAnimationFrame(() => $('modal-footer').querySelector('button.primary,button,a')?.focus());
  }
  function drawModal() {
    let title = '', body = '', footer = '';
    if (modalKind === 'welcome' || modalKind === 'help') {
      title = t(modalKind === 'welcome' ? 'welcome' : 'help');
      body = '<img class="welcome-banner" src="cover-art-v2.webp" alt=""><p>' + text('intro') + '</p>' + (badSave && modalKind === 'welcome' ? '<p class="save-warning">' + text('badSave') + '</p>' : '') + (!storageAvailable ? '<p class="save-warning">' + text('cannotSave') + '</p>' : '')
        + (modalKind === 'welcome' && !oldSave ? goalChoices() : '<p class="badge">' + text(state.goal === 'shop' ? 'goalShop' : 'goalAlbum') + '</p>') + rules();
      footer = (oldSave || modalKind === 'help' ? btn(text('restart'), 'restartAsk') : '') + btn(text(modalKind === 'help' ? 'close' : oldSave ? 'continue' : 'start'), modalKind === 'help' ? 'dismiss' : 'begin', '', false, 'primary');
    } else if (modalKind === 'restart') {
      title = t('restart'); body = '<p>' + text('restartAsk') + '</p>' + goalChoices();
      footer = btn(text('cancel'), 'dismiss') + btn(text('restart'), 'restartConfirm', '', false, 'primary');
    } else if (modalKind === 'pack') {
      title = t('open');
      body = '<div class="pack-cards">' + dataCards().map((id, index) => '<div>' + A.card(id) + '<h3>' + escape(cardName(id)) + '</h3><p>' + text('rarity' + E.CARDS[id].rarity) + '</p><span class="new-label">' + text(modalData.fresh[index] ? 'fresh' : 'duplicate') + '</span><p>' + text('qty', { n: state.cards[id] }) + '</p></div>').join('') + '</div>';
      footer = btn(text('close'), 'dismiss', '', false, 'primary');
    } else if (modalKind === 'card') {
      const id = modalData, card = E.CARDS[id], owned = state.cards[id] > 0;
      title = cardName(id);
      body = '<div class="card-detail">' + A.card(id, !owned) + '<div><p>' + escape(series(card.set)) + '</p><p>' + text('rarity' + card.rarity) + '</p><p>' + text('qty', { n: state.cards[id] }) + '</p><p>' + text('ink') + ' ' + state.ink + '</p>' + (!E.unlocked(state, card.set) ? '<p>' + text('locked', { n: E.SETS[card.set].unlock }) + '</p>' : '') + '</div></div>';
      footer = btn(text('close'), 'dismiss') + (owned ? btn(text(state.showcase === id ? 'displayed' : 'show'), 'showcase', 'data-card="' + id + '"', !canManage() || state.showcase === id, 'primary') : btn(text('craft', { n: E.craftCost(state, id) }), 'craft', 'data-card="' + id + '"', !canManage() || !E.unlocked(state, card.set) || state.ink < E.craftCost(state, id), 'primary'));
    } else if (modalKind === 'report') {
      const r = modalData;
      title = t('report', { n: r.day });
      body = '<div class="summary-grid">' + [['revenue',r.revenue],['sold',r.sold],['fee',r.fee],['opened',r.opened],['missed',r.missed],['cash',r.cash]].map(([k,v]) => '<div class="summary-item"><span>' + text(k) + '</span><strong>' + v + '</strong></div>').join('') + '</div>' + (r.aid ? '<p class="save-warning">' + text('aid', { n: r.aid }) + '</p>' : '') + '<p>' + text('tomorrow', { set: series(E.trend(state, Math.min(14, r.day + 1))) }) + '</p>';
      footer = btn(text('close'), 'dismiss') + (state.phase === 'summary' && r.day === state.day ? btn(text('nextDay'), 'next', '', false, 'primary') : '');
    } else if (modalKind === 'ending') {
      title = t(state.outcome === 'win' ? 'win' : state.outcome === 'bankrupt' ? 'bankrupt' : 'loss');
      const o = E.objectives(state);
      body = '<p>' + text(state.outcome === 'bankrupt' ? 'bankruptText' : 'finishText') + '</p>' + (o.business && o.collection ? '<p class="badge">' + text('both') + '</p>' : '') + goals();
      footer = btn(text('close'), 'dismiss') + btn(text('restart'), 'restartAsk', '', false, 'primary');
    }
    $('modal-title').textContent = title; $('modal-body').innerHTML = body;
    $('modal-footer').innerHTML = '<a href="../../games.html" data-i18n="common.back"></a>' + footer; I.apply($('modal'));
  }
  function dataCards() { return modalData.cards; }
  function hideModal() { $('modal-wrap').hidden = true; $('game-shell').inert = false; modalKind = ''; modalData = null; if (previousFocus?.isConnected) previousFocus.focus(); else $('actionbar').querySelector('.main-action')?.focus(); }
  function execute(action, args = {}) {
    const result = E.act(state, action, args);
    if (!result.ok) { toast(t('err' + result.error)); return; }
    persist(); render();
    if (action === 'open') showModal('pack', result);
    else if (action === 'close') showModal(state.phase === 'ended' ? 'ending' : 'report', result.report);
    else if (action === 'next') { hideModal(); selected = E.trend(state); render(); }
    else if (action === 'start') { const g = E.currentGuest(state); selected = g.set; render(); }
    else if (action === 'craft') { drawModal(); toast(t('fresh')); }
    else if (action === 'showcase') { hideModal(); toast(t('displayed')); }
    else if (action === 'serve' || action === 'skip') toast(result.sold ? t('soldToast', { n: result.sold, amount: result.amount }) : t('noSale'));
    else if (action === 'buy') toast(t('bought', { n: result.count, amount: result.amount }));
    else if (action === 'fill') toast(t('filled'));
    else if (action !== 'price') toast(t('changed'));
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    const action = button.dataset.action;
    if (action === 'select') { selected = Number(button.dataset.set); tab = 'shop'; render(); $('panel').scrollTop = 0; }
    else if (action === 'tab') { tab = button.dataset.tab; render(); $('panel').scrollTop = 0; }
    else if (action === 'filter') { albumSet = Number(button.dataset.set); render(); }
    else if (action === 'help') showModal('help');
    else if (action === 'dismiss') hideModal();
    else if (action === 'begin') { if (!oldSave) state = E.create(state.seed, draftGoal); oldSave = state; persist(); hideModal(); render(); if (state.phase === 'ended') showModal('ending'); }
    else if (action === 'goal') { draftGoal = button.dataset.goal; const scroll = $('modal-body').scrollTop; drawModal(); $('modal-body').scrollTop = scroll; }
    else if (action === 'restartAsk') { draftGoal = state.goal; showModal('restart'); }
    else if (action === 'restartConfirm') { state = E.create(state.seed, draftGoal); oldSave = state; badSave = false; selected = E.trend(state); tab = 'shop'; albumSet = 0; persist(); hideModal(); render(); }
    else if (action === 'card') showModal('card', Number(button.dataset.card));
    else if (action === 'history') showModal('report', state.history.find(r => r.day === Number(button.dataset.day)));
    else if (action === 'endView') showModal('ending');
    else if (action === 'price') { const delta = Number(button.dataset.delta); execute('price', { set: selected, price: state.prices[selected] + delta }); $('panel').querySelector('[data-action="price"][data-delta="' + delta + '"]')?.focus({ preventScroll: true }); }
    else if (['buy','fill','open','return','serve'].includes(action)) execute(action, { set: selected, count: action === 'buy' ? 6 : 1 });
    else if (action === 'duplicates') execute(action, { mode: button.dataset.mode });
    else if (action === 'upgrade') execute(action, { key: button.dataset.key });
    else if (action === 'craft' || action === 'showcase') execute(action, { card: Number(button.dataset.card) });
    else execute(action);
  });
  document.addEventListener('keydown', event => {
    if ($('modal-wrap').hidden) return;
    if (event.key === 'Escape' && modalKind !== 'welcome') { event.preventDefault(); hideModal(); }
    if (event.key === 'Tab') {
      const focusable = [...$('modal').querySelectorAll('button:not([disabled]), a[href]')];
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !focusable.includes(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('boopland:languagechange', () => { render(); if (!$('modal-wrap').hidden) drawModal(); });
  window.CardShopApp = Object.freeze({ getState: () => JSON.parse(JSON.stringify(state)), saveKey: KEY });
  render(); showModal('welcome');
})();
