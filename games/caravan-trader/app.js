(function () {
  'use strict';
  const E = window.CaravanEngine, I = window.BooplandI18n, KEY = 'boopland-caravan-trader-v1';
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('caravan.' + key, values);
  const number = value => new Intl.NumberFormat(I.language).format(value);
  const city = n => t(E.CITIES[n]);
  const good = n => t(E.GOODS[n]);
  let state, started = false, view = 'market', service = 'orders', selectedGood = 2, qty = 5, destination = 1, style = 'normal';
  let selectedMode = 'charter', modal = null, saveKey = 'saved', messageKey = 'travelReady', messageValues = {}, messageLiteral = '';
  const dialog = $('dialog');
  function node(tag, className, content) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content !== undefined) el.textContent = content;
    return el;
  }
  function button(label, action, className = '') { const b = node('button', className, label); b.type = 'button'; b.addEventListener('click', action); return b; }
  function randomSeed() { try { return crypto.getRandomValues(new Uint32Array(1))[0] || 1; } catch { return (Date.now() >>> 0) || 1; } }
  const ICONS = [
    '<path d="M29 40V8m0 12c-11 0-13-7-13-10 9 0 13 6 13 10Zm0 9c-10 0-14-6-14-10 10 0 14 6 14 10Zm0-13c9 0 13-7 13-10-9 0-13 6-13 10Zm0 10c10 0 14-6 14-10-10 0-14 6-14 10ZM17 41h25"/>',
    '<path d="m13 21 25-10 10 11-25 12Z"/><path d="m13 21 1 12 10 9 24-10V22M24 33v9m-6-17 5 3m7-9 11-4m-8 18 10-4"/><ellipse cx="20" cy="33" rx="3" ry="4"/>',
    '<path d="m13 39 7-23 12-8 10 12 6 19Zm9-4 5-17 8-6m-8 6 8 16m-17 0 9-7 14 8"/>',
    '<path d="M17 15h24l-3 23H20Zm24 4c14-2 12 15-2 12M13 41h33M24 11c-5-4 5-5 0-9m10 9c-4-4 5-5 0-9"/>',
    '<path d="M14 12q12-8 25-3l5 8-5 23q-11-6-25 1l3-22Zm3 7q12-8 27-2M18 33q11-4 21-1M24 12l-2 23m10-24-2 23"/>',
    '<path d="M16 16q12-8 26 0l-2 24H18Zm0 0 3-6h20l3 6M19 10V7h20v3M23 24l6-5 7 5-7 9Zm-4 16q10 3 21 0"/>'
  ];
  function icon(n) { const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); el.setAttribute('viewBox', '0 0 60 48'); el.setAttribute('aria-hidden', 'true'); el.innerHTML = ICONS[n]; return el; }
  function wagonArt() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 200 80'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'modal-art');
    svg.innerHTML = '<path fill="#e1e8d7" d="M49 48V22q36-26 66 0v26Z"/><path d="M49 48V22q36-26 66 0v26M55 47l5-26q20-15 45 0l3 27M46 48h73l-5 14H52Zm17-28 2 27m33-27-2 28m23 5 30 3M31 73q60-7 133 0m-128-7 5 6m99-4 6 5"/><circle cx="65" cy="64" r="10" fill="#fffef7"/><circle cx="104" cy="64" r="10" fill="#fffef7"/><path d="m59 58 12 12m-12 0 12-12m27 0 12 12m-12 0 12-12M139 56l-4-17 9-9 7 4 2 16-5 7m-9-17 13 1m-9 15-4 16m10-16 3 16m-9-39 2-9 4 11m-15 8-6 7"/>';
    return svg;
  }
  function say(key, values = {}) { messageKey = key; messageValues = values; messageLiteral = ''; renderMessage(); }
  function logText(entry) {
    const data = { ...entry.data };
    for (const k of Object.keys(data)) {
      if (k === 'city') data[k] = city(data[k]);
      else if (k === 'good') data[k] = good(data[k]);
      else if (k === 'mode' || k === 'upgrade') data[k] = t(data[k]);
      else if (typeof data[k] === 'number') data[k] = number(data[k]);
    }
    return t('l_' + entry.key, data);
  }
  function renderMessage() {
    const text = messageLiteral || t(messageKey, messageValues);
    $('message').textContent = text;
    $('message').title = text;
    $('save-label').textContent = t(saveKey);
    $('save').setAttribute('aria-label', t('save') + ' · ' + t(saveKey));
    $('save').parentElement.classList.toggle('warning', saveKey === 'storageOff');
  }
  function save() {
    if (!started) return;
    try { localStorage.setItem(KEY, E.serialize(state)); saveKey = 'saved'; }
    catch { saveKey = 'storageOff'; }
    renderMessage();
  }
  function progressText() { const g = E.goals(state); return t('goalProgress', { wealth: number(g.wealth), money: number(g.target.wealth), orders: number(g.orders), targetOrders: number(g.target.orders), visits: number(g.visits) }); }
  function isFinished() { return ['won', 'lost'].includes(state.status); }
  function renderStats() {
    $('coins').textContent = number(state.cash); $('cargo').textContent = E.load(state) + ' / ' + E.capacity(state);
    $('turn').textContent = number(state.turn) + (state.mode === 'free' ? ' / ∞' : ' / 40');
    const g = E.goals(state);
    $('goal').querySelector('span').textContent = t(state.status === 'lastMarket' || g.met ? 'settle' : 'wealth');
    const progress = state.mode === 'free' ? 100 : Math.min(100, (Math.min(1, g.wealth / g.target.wealth) + Math.min(1, g.orders / g.target.orders) + g.visits / 6) / 3 * 100);
    $('goal-value').replaceChildren(node('span', 'goal-total', state.mode === 'free' ? number(g.wealth) : number(g.wealth) + ' / ' + number(g.target.wealth)), node('span', 'goal-percent', state.mode === 'free' ? new Intl.NumberFormat(I.language, { notation: 'compact', maximumFractionDigits: 1 }).format(g.wealth) : Math.floor(progress) + '% ↗'));
    $('goal').setAttribute('aria-label', state.mode === 'free' ? t('totalWealth', { money: number(g.wealth) }) : progressText());
    $('progress').style.width = progress + '%';
  }
  function renderMarket() {
    $('city-name').textContent = city(state.city);
    $('season').textContent = t(['spring', 'summer', 'autumn', 'winter'][E.season(state)]) + ' · ' + t('day', { n: number(state.day) });
    $('goods').replaceChildren(...E.GOODS.map((_, g) => {
      const p = E.price(state, state.city, g);
      p.sell = E.price(state, state.city, g, state.markets[state.city].stock[g] + 1).sell;
      const b = button('', () => { selectedGood = g; render(); }); b.className = 'good'; b.dataset.good = g; b.setAttribute('aria-pressed', String(g === selectedGood));
      b.append(icon(g), node('span', 'good-name', good(g)), node('span', 'good-price', t('prices', { buy: number(p.buy), sell: number(p.sell) })), node('span', 'good-stock', t('stock', { stock: state.markets[state.city].stock[g], held: state.cargo[g] })));
      return b;
    }));
    $('selected-good').textContent = good(selectedGood);
    $('trade-city').textContent = city(state.city);
    $('selected-held').textContent = t('stock', { stock: state.markets[state.city].stock[selectedGood], held: state.cargo[selectedGood] });
    $('quantity').textContent = number(qty); $('quantity').setAttribute('aria-label', t('quantity') + ': ' + number(qty));
    $('less').disabled = qty <= 1; $('more').disabled = qty >= E.capacity(state);
    const buyMax = E.maxTrade(state, selectedGood, 'buy'), sellMax = E.maxTrade(state, selectedGood, 'sell');
    for (const side of ['buy', 'sell']) {
      const total = E.quote(state, selectedGood, qty, side);
      $(side).replaceChildren(node('strong', '', t(side)), node('span', '', (side === 'buy' ? '−' : '+') + (total === null ? '—' : number(total))));
      $(side).disabled = isFinished() || qty > (side === 'buy' ? buyMax : sellMax);
      $(side).setAttribute('aria-label', t(side) + ' · ' + good(selectedGood) + ' × ' + number(qty) + ' · ' + (total === null ? '—' : number(total)));
    }
    $('max-buy').disabled = buyMax === 0 || isFinished(); $('max-sell').disabled = sellMax === 0 || isFinished();
    $('trade-hint').replaceChildren(node('span', 'trade-hint-full', t('tradeLimit', { buy: buyMax, sell: sellMax })), node('span', 'trade-hint-short', t('limitShort', { buy: buyMax, sell: sellMax })));
  }
  function renderMap() {
    if (destination === state.city) destination = (state.city + 1) % 6;
    $('map-cities').replaceChildren(...E.CITIES.map((_, c) => {
      const b = button(city(c), () => { if (c !== state.city) { destination = c; render(); } });
      b.className = 'map-city' + (state.city === c ? ' current' : '') + (destination === c ? ' selected' : '');
      b.dataset.city = c; b.style.left = E.POINTS[c][0] + '%'; b.style.top = E.POINTS[c][1] + '%';
      b.setAttribute('aria-label', city(c) + ' · ' + t(c === state.city ? 'current' : state.visited[c] ? 'visited' : 'unvisited'));
      b.setAttribute('aria-pressed', String(destination === c));
      if (c === state.city) b.setAttribute('aria-current', 'location');
      b.prepend(node('span', 'city-dot')); return b;
    }));
    $('map-caption').textContent = t('current') + ' · ' + city(state.city);
    $('destination').textContent = city(destination);
    $('route-visited').textContent = t(state.visited[destination] ? 'visited' : 'unvisited');
    $('route-styles').replaceChildren(...E.STYLES.map(key => {
      const b = button(t(key), () => { style = key; render(); }); b.dataset.style = key;
      b.setAttribute('aria-pressed', String(key === style)); return b;
    }));
    const r = E.route(state, destination, style);
    $('route-info').textContent = t('routeInfo', { fee: number(r.fee), days: r.days });
    $('risk').textContent = t('risk', { risk: r.risk });
    $('travel').disabled = isFinished() || state.status === 'lastMarket' || state.cash < r.fee;
    $('travel').textContent = t('travel') + ' · ' + number(r.fee);
    $('travel').setAttribute('aria-label', t('travel') + ' · ' + city(destination) + ' · ' + t('routeInfo', { fee: number(r.fee), days: r.days }));
  }
  function renderCaravan() {
    $('caravan').dataset.serviceView = service;
    document.querySelectorAll('[data-service]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.service === service)));
    $('orders-list').hidden = service !== 'orders'; $('upgrades-list').hidden = service !== 'upgrades';
    $('orders-list').replaceChildren(...state.orders.map(o => {
      const card = node('article', 'service-card'), copy = node('div', 'card-copy');
      copy.append(node('h3', '', t('orderNeed', { city: city(o.city), good: good(o.good), qty: o.qty })), node('p', '', t('orderDue', { money: number(o.reward), turns: o.due - state.turn })));
      const b = button(t('deliver'), () => dispatch({ type: 'deliver', id: o.id }), 'primary'); b.dataset.order = o.id;
      b.disabled = isFinished() || state.city !== o.city || state.cargo[o.good] < o.qty;
      b.setAttribute('aria-label', t('deliver') + ' · ' + t('orderNeed', { city: city(o.city), good: good(o.good), qty: o.qty }));
      card.append(copy, b); return card;
    }));
    $('upgrades-list').replaceChildren(...Object.keys(E.UPGRADES).map(key => {
      const level = state.upgrades[key], cost = E.UPGRADES[key][level], card = node('article', 'service-card'), copy = node('div', 'card-copy');
      copy.append(node('span', 'level', t('level', { n: level, max: E.UPGRADES[key].length })), node('h3', '', t(key)), node('p', '', t(key + 'Effect')));
      const b = button(cost ? t('upgrade') + ' · ' + number(cost) : t('maxed'), () => dispatch({ type: 'upgrade', upgrade: key }), 'primary');
      b.dataset.upgrade = key; b.disabled = isFinished() || !cost || state.cash < cost;
      b.setAttribute('aria-label', t(key) + ' · ' + (cost ? t('upgrade') + ' ' + number(cost) : t('maxed')));
      card.append(copy, b); return card;
    }));
    $('service-hint').textContent = t(service === 'orders' ? 'orderTip' : 'upgradeHint');
    $('work').disabled = isFinished() || state.status === 'lastMarket';
  }
  function renderLedger() {
    $('seed').textContent = t('seed', { seed: state.seed });
    $('ledger-summary').textContent = state.mode === 'free' ? t('totalWealth', { money: number(E.wealth(state)) }) + ' · ' + t('day', { n: number(state.day) }) : progressText();
    $('log').replaceChildren(...state.log.map(entry => {
      const item = node('li'); item.append(node('span', '', t('day', { n: number(entry.day) })), node('span', '', logText(entry))); return item;
    }));
  }
  function render() {
    document.title = t('title');
    const focused = document.activeElement;
    const focusKey = focused?.dataset?.good !== undefined ? ['good', focused.dataset.good] : focused?.dataset?.city !== undefined ? ['city', focused.dataset.city] : focused?.dataset?.style ? ['style', focused.dataset.style] : focused?.dataset?.upgrade ? ['upgrade', focused.dataset.upgrade] : null;
    renderStats(); renderMarket(); renderMap(); renderCaravan(); renderLedger(); renderMessage();
    for (const id of ['market', 'map', 'caravan', 'ledger']) $(id).hidden = id !== view;
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    if (focusKey && !dialog.open) document.querySelector('[data-' + focusKey[0] + '="' + focusKey[1] + '"]')?.focus({ preventScroll: true });
  }
  function showView(next) { view = next; render(); }
  function dispatch(action) {
    if (!started) return;
    const oldCity = state.city, result = E.act(state, action);
    if (!result.ok) { say(result.code === 'lastMarket' ? 'lastMarket' : 'error_' + result.code); return; }
    state = result.state;
    if (action.type === 'travel') {
      destination = oldCity; view = 'market';
      const event = result.detail.event;
      messageLiteral = logText(state.log[0]) + ' ' + logText({ key: 'event_' + event.key, data: event });
    } else {
      messageLiteral = logText(state.log[0]);
    }
    if (state.status === 'lastMarket') { messageKey = 'lastMarket'; messageValues = {}; messageLiteral = ''; }
    save(); render();
    if (isFinished()) showModal('result');
    else if (action.type === 'continue') closeModal();
  }
  function closeModal() { if (!started) return; modal = null; dialog.close(); }
  function showModal(kind) { modal = kind; renderModal(); if (!dialog.open) dialog.showModal(); }
  function start(mode, seed) {
    state = E.create({ mode, seed }); started = true; view = 'market'; service = 'orders'; selectedGood = 2; qty = 5; destination = 1; style = 'normal';
    say('travelReady'); save(); closeModal(); render();
  }
  function addParagraph(target, key, values) { target.append(node('p', '', t(key, values))); }
  function renderModal() {
    const body = $('dialog-body'); body.replaceChildren();
    $('dialog-close').hidden = !started; $('dialog-back').hidden = !started;
    if (modal === 'setup') {
      $('dialog-title').textContent = t('choose'); body.append(wagonArt()); addParagraph(body, 'intro');
      if (!started && messageKey === 'corruptStart') addParagraph(body, 'corruptStart');
      const options = node('div', 'mode-options');
      for (const mode of Object.keys(E.MODES)) {
        const target = E.MODES[mode], b = button('', () => { selectedMode = mode; renderModal(); document.querySelector('[data-mode="' + mode + '"]')?.focus(); }); b.className = 'mode-card'; b.dataset.mode = mode;
        b.setAttribute('aria-pressed', String(mode === selectedMode));
        b.append(node('strong', '', t(mode)), node('span', '', mode === 'free' ? t('freeDesc') : t('modeGoal', { money: number(target.wealth), orders: target.orders }))); options.append(b);
      }
      body.append(options);
      if (started) addParagraph(body, 'replaceNotice');
      const actions = node('div', 'modal-buttons'); actions.append(button(t('begin'), () => start(selectedMode, randomSeed()), 'primary'));
      if (started) actions.append(button(t('replay'), () => start(selectedMode, state.seed)));
      body.append(actions);
    } else if (modal === 'help') {
      $('dialog-title').textContent = t('help'); body.append(wagonArt());
      for (const [heading, key] of [['market', 'ruleTrade'], ['map', 'ruleRoute'], ['caravan', 'ruleOrders'], ['wealth', 'goalRule'], ['save', 'ruleSave']]) { body.append(node('h3', '', t(heading))); addParagraph(body, key); if (key === 'ruleTrade') addParagraph(body, 'warehouseRule'); if (key === 'ruleOrders') addParagraph(body, 'orderHint'); }
      addParagraph(body, 'controls');
    } else if (modal === 'risk') {
      const r = E.route(state, destination, style); $('dialog-title').textContent = city(destination) + ' · ' + t('risk', { risk: r.risk }); addParagraph(body, 'riskRule');
      for (const [key, translation, values] of [['bandits', 'riskBandits', { qty: r.theft, money: number(r.emptyTheft) }], ['storm', 'riskStorm', {}], ['toll', 'riskToll', { money: number(r.toll) }], ['find', 'riskFind', {}], ['gift', 'riskGift', {}], ['calm', 'riskCalm', {}]]) {
        const row = node('div', 'risk-row'); row.append(node('strong', '', r.probabilities[key] + '%'), node('p', '', t(translation, values))); body.append(row);
      }
    } else if (modal === 'atlas') {
      $('dialog-title').textContent = t('atlas'); addParagraph(body, 'forecast');
      const wrap = node('div', 'atlas-wrap'), table = node('table', 'atlas-table'), head = node('thead'), hr = node('tr');
      hr.append(node('th', '', t('market'))); E.GOODS.forEach((_, g) => { const th = node('th', '', good(g)); th.scope = 'col'; hr.append(th); }); head.append(hr); table.append(head);
      const tbody = node('tbody');
      E.CITIES.forEach((_, c) => {
        const tr = node('tr', c === state.city ? 'here' : ''), th = node('th', '', city(c)); th.scope = 'row'; tr.append(th);
        E.GOODS.forEach((_, g) => { const p = E.price(state, c, g); p.sell = E.price(state, c, g, state.markets[c].stock[g] + 1).sell; const td = node('td', E.FACTORS[c][g] < .9 ? 'cheap' : '', p.buy + ' / ' + p.sell); td.setAttribute('aria-label', city(c) + ' · ' + good(g) + ' · ' + t('prices', p)); tr.append(td); }); tbody.append(tr);
      }); table.append(tbody); wrap.append(table); body.append(wrap); addParagraph(body, 'atlasLegend'); addParagraph(body, 'ruleTrade');
    } else if (modal === 'goal') {
      $('dialog-title').textContent = t(state.mode);
      if (state.mode === 'free') { addParagraph(body, 'freeDesc'); addParagraph(body, 'totalWealth', { money: number(E.wealth(state)) }); }
      else { body.append(node('p', 'ledger-summary', progressText())); addParagraph(body, 'goalRule'); addParagraph(body, 'warehouseRule'); }
      body.append(node('p', '', E.CITIES.map((_, c) => (state.visited[c] ? '✓ ' : '○ ') + city(c)).join(' · ')));
      if (state.status === 'lastMarket') addParagraph(body, 'lastMarket');
      if (isFinished()) body.append(button(t(state.status), () => showModal('result'), 'primary'));
      else if (state.mode !== 'free') {
        const b = button(t('settle'), () => dispatch({ type: 'settle' }), 'primary'); b.disabled = state.status !== 'lastMarket' && !E.goals(state).met; body.append(b);
      }
    } else if (modal === 'result') {
      $('dialog-title').textContent = t(state.status);
      body.append(node('div', 'result-stamp', state.status === 'won' ? '✓' : '≈')); addParagraph(body, state.status + 'Text'); body.append(node('p', 'ledger-summary', progressText()));
      const actions = node('div', 'modal-buttons'); actions.append(button(t('continue'), () => dispatch({ type: 'continue' }), 'primary'), button(t('replay'), () => start(state.mode, state.seed)), button(t('newGame'), () => { selectedMode = state.mode; showModal('setup'); })); body.append(actions);
    }
    I.apply(dialog);
  }
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));
  document.querySelectorAll('[data-service]').forEach(b => b.addEventListener('click', () => { service = b.dataset.service; render(); }));
  $('help').addEventListener('click', () => showModal('help')); $('new').addEventListener('click', () => { selectedMode = state.mode; showModal('setup'); });
  $('goal').addEventListener('click', () => showModal('goal')); $('atlas').addEventListener('click', () => showModal('atlas')); $('risk').addEventListener('click', () => showModal('risk'));
  $('map-atlas').addEventListener('click', () => showModal('atlas'));
  $('less').addEventListener('click', () => { qty = Math.max(1, qty - 1); render(); }); $('more').addEventListener('click', () => { qty = Math.min(E.capacity(state), qty + 1); render(); });
  $('max-buy').addEventListener('click', () => { qty = Math.max(1, E.maxTrade(state, selectedGood, 'buy')); render(); }); $('max-sell').addEventListener('click', () => { qty = Math.max(1, E.maxTrade(state, selectedGood, 'sell')); render(); });
  $('buy').addEventListener('click', () => dispatch({ type: 'buy', good: selectedGood, qty })); $('sell').addEventListener('click', () => dispatch({ type: 'sell', good: selectedGood, qty }));
  $('travel').addEventListener('click', () => dispatch({ type: 'travel', to: destination, style })); $('work').addEventListener('click', () => dispatch({ type: 'work' }));
  $('save').addEventListener('click', save); $('dialog-close').addEventListener('click', closeModal); $('dialog-back').addEventListener('click', closeModal);
  dialog.addEventListener('cancel', event => { if (!started) event.preventDefault(); else modal = null; });
  $('export').addEventListener('click', () => {
    const blob = new Blob([E.serialize(state)], { type: 'application/json' }), url = URL.createObjectURL(blob), link = node('a');
    link.href = url; link.download = 'caravan-' + state.seed + '-' + state.turn + '.json'; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('import').addEventListener('click', () => $('import-file').click());
  $('import-file').addEventListener('change', async event => {
    const file = event.target.files[0]; if (!file) return;
    try {
      if (file.size > 100000) throw new Error('large');
      const imported = E.deserialize(await file.text()); if (!imported) throw new Error('invalid');
      state = imported; started = true; destination = (state.city + 1) % 6; qty = Math.min(qty, E.capacity(state));
      say('resumed'); save(); render(); if (isFinished()) showModal('result');
    } catch { say('invalidSave'); }
    event.target.value = '';
  });
  window.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || dialog.open || !started || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    const key = event.key.toLowerCase(), views = { m: 'market', r: 'map', c: 'caravan', l: 'ledger' };
    if (views[key]) { event.preventDefault(); showView(views[key]); }
    else if (/^[1-6]$/.test(key)) {
      if (view === 'market') { selectedGood = Number(key) - 1; render(); }
      if (view === 'map' && Number(key) - 1 !== state.city) { destination = Number(key) - 1; render(); }
    } else if (view === 'market' && ['+', '=', '-'].includes(key)) { event.preventDefault(); qty = Math.max(1, Math.min(E.capacity(state), qty + (key === '-' ? -1 : 1))); render(); }
  });
  window.addEventListener('boopland:languagechange', () => {
    // Recreate localized event prose from its data, preserving all game state.
    if (messageLiteral && state.log.length) messageLiteral = logText(state.log[0]);
    render(); if (dialog.open) renderModal();
  });
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { state = E.deserialize(raw); if (state) { started = true; messageKey = 'resumed'; } else messageKey = 'corruptStart'; }
  } catch { saveKey = 'storageOff'; }
  if (!state) state = E.create({ seed: randomSeed() });
  render();
  if (!started) showModal('setup');
  else if (isFinished()) showModal('result');
})();
