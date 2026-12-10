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
  const A = window.CaravanArt;
  let sceneCity = -1, routeSceneCity = -1, feedbackTimer;
  function node(tag, className, content) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content !== undefined) el.textContent = content;
    return el;
  }
  function button(label, action, className = '') { const b = node('button', className, label); b.type = 'button'; b.addEventListener('click', action); return b; }
  function randomSeed() { try { return crypto.getRandomValues(new Uint32Array(1))[0] || 1; } catch { return (Date.now() >>> 0) || 1; } }
  function artNode(markup) { const template = document.createElement('template'); template.innerHTML = markup; return template.content.firstElementChild; }
  function icon(n) { return artNode(A.good(n)); }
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
    $('cargo-meter').style.width = E.load(state) / E.capacity(state) * 100 + '%';
    $('cargo').parentElement.classList.toggle('full', E.load(state) === E.capacity(state));
  }
  function renderMarket() {
    if (sceneCity !== state.city) { $('city-scene').innerHTML = A.scenery(state.city); sceneCity = state.city; }
    $('city-name').textContent = city(state.city);
    $('city-story').textContent = t('story_' + E.CITIES[state.city]);
    $('city-specialty').textContent = t('specialties', { goods: E.GOODS.map((_, g) => E.FACTORS[state.city][g] < .9 ? good(g) : null).filter(Boolean).join(' · ') });
    $('season').textContent = t(['spring', 'summer', 'autumn', 'winter'][E.season(state)]) + ' · ' + t('day', { n: number(state.day) });
    $('goods').replaceChildren(...E.GOODS.map((_, g) => {
      const p = E.price(state, state.city, g);
      p.sell = E.price(state, state.city, g, state.markets[state.city].stock[g] + 1).sell;
      const b = button('', () => { selectedGood = g; render(); }); b.className = 'good'; b.dataset.good = g; b.setAttribute('aria-pressed', String(g === selectedGood));
      const prices = node('span', 'good-prices');
      for (const side of ['buy', 'sell']) { const item = node('span', 'price-' + side); item.append(node('small', '', t(side)), node('strong', '', number(p[side]))); prices.append(item); }
      b.append(icon(g), node('span', 'good-name', good(g)), prices, node('span', 'good-stock', t('stock', { stock: state.markets[state.city].stock[g], held: state.cargo[g] })));
      b.classList.toggle('has-cargo', state.cargo[g] > 0);
      if (E.FACTORS[state.city][g] < .9) { const badge = node('span', 'specialty-badge', t('specialty')); b.append(badge); }
      b.setAttribute('aria-label', good(g) + ' · ' + (E.FACTORS[state.city][g] < .9 ? t('specialty') + ' · ' : '') + t('prices', { buy: number(p.buy), sell: number(p.sell) }) + ' · ' + t('stock', { stock: state.markets[state.city].stock[g], held: state.cargo[g] }));
      return b;
    }));
    $('selected-good').textContent = good(selectedGood);
    $('trade-art').replaceChildren(icon(selectedGood), node('span', '', t('unitQuote')));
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
    if (!isFinished() && qty > buyMax) {
      $('trade-hint').textContent = buyMax ? t('buyBlocked', { n: buyMax }) : t('noBuy');
    }
    $('trade-hint').classList.toggle('trade-warning', !isFinished() && qty > buyMax);
    $('plan-route').hidden = isFinished() || state.status === 'lastMarket';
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
    if (routeSceneCity !== destination) { $('destination-scene').innerHTML = A.scenery(destination); routeSceneCity = destination; }
    const [sx, sy] = E.POINTS[state.city].map((n, i) => n * (i ? 3.5 : 6));
    const [dx, dy] = E.POINTS[destination].map((n, i) => n * (i ? 3.5 : 6));
    $('route-line').setAttribute('d', `M${sx} ${sy}Q${(sx + dx) / 2 + 18} ${(sy + dy) / 2 - 30} ${dx} ${dy}`);
    for (const [id, x, y] of [['route-origin', sx, sy], ['route-end', dx, dy]]) { $(id).setAttribute('cx', x); $(id).setAttribute('cy', y); }
    $('route-cargo').textContent = t('cargoNote', { n: E.load(state), free: E.capacity(state) - E.load(state) });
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
      const progress = node('div', 'order-progress'); progress.setAttribute('aria-hidden', 'true');
      const bar = node('i'); bar.style.width = Math.min(1, state.cargo[o.good] / o.qty) * 100 + '%'; progress.append(bar);
      copy.append(node('span', 'order-cargo', t('orderCargo', { held: state.cargo[o.good], qty: o.qty })), progress);
      const actions = node('div', 'order-actions'); actions.append(b);
      if (state.city !== o.city && !isFinished() && state.status !== 'lastMarket') {
        const routeButton = button(t('orderRoute') + ' ↗', () => { destination = o.city; showView('map'); }, 'order-route');
        routeButton.setAttribute('aria-label', t('orderRoute') + ' · ' + city(o.city)); actions.append(routeButton);
      }
      card.append(icon(o.good), copy, actions); return card;
    }));
    $('upgrades-list').replaceChildren(...Object.keys(E.UPGRADES).map(key => {
      const level = state.upgrades[key], cost = E.UPGRADES[key][level], card = node('article', 'service-card'), copy = node('div', 'card-copy');
      copy.append(node('span', 'level', t('level', { n: level, max: E.UPGRADES[key].length })), node('h3', '', t(key)), node('p', '', t(key + 'Effect')));
      const b = button(cost ? t('upgrade') + ' · ' + number(cost) : t('maxed'), () => dispatch({ type: 'upgrade', upgrade: key }), 'primary');
      b.dataset.upgrade = key; b.disabled = isFinished() || !cost || state.cash < cost;
      b.setAttribute('aria-label', t(key) + ' · ' + (cost ? t('upgrade') + ' ' + number(cost) : t('maxed')));
      card.append(artNode(A.symbol(key === 'wagon' ? 'caravan' : key)), copy, b); return card;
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
  function feedback(title, detail, arrival = false) {
    clearTimeout(feedbackTimer);
    const notice = $('journey-feedback'); notice.replaceChildren();
    if (arrival) notice.append(artNode(A.symbol('map')));
    const copy = node('div'); copy.append(node('strong', '', title), node('span', '', detail)); notice.append(copy);
    notice.hidden = false;
    feedbackTimer = setTimeout(() => { notice.hidden = true; }, arrival ? 4400 : 2400);
  }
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
    if (action.type === 'travel') feedback(t('arrived', { city: city(state.city) }), messageLiteral, true);
    else if (['buy', 'sell', 'deliver', 'upgrade'].includes(action.type)) {
      const entry = state.log.find(entry => entry.key === (action.type === 'deliver' ? 'delivered' : action.type)) || state.log[0];
      feedback(logText(entry), '');
    }
    if (isFinished()) showModal('result');
    else if (action.type === 'continue') closeModal();
  }
  function closeModal() { if (!started) return; modal = null; dialog.close(); }
  function showModal(kind) { modal = kind; renderModal(); if (!dialog.open) dialog.showModal(); }
  function start(mode, seed) {
    state = E.create({ mode, seed }); started = true; view = 'market'; service = 'orders'; selectedGood = 2; qty = 5; destination = 1; style = 'normal';
    $('journey-feedback').hidden = true;
    say('onboarding'); save(); closeModal(); render();
  }
  function addParagraph(target, key, values) { target.append(node('p', '', t(key, values))); }
  function renderModal() {
    const body = $('dialog-body'); body.replaceChildren();
    dialog.dataset.kind = modal;
    $('dialog-close').hidden = !started; $('dialog-back').hidden = !started;
    if (modal === 'setup') {
      $('dialog-title').textContent = t('choose');
      const illustration = node('div', 'setup-scene'); illustration.innerHTML = A.scenery(0); illustration.setAttribute('aria-hidden', 'true'); body.append(illustration); addParagraph(body, 'intro');
      if (!started && messageKey === 'corruptStart') addParagraph(body, 'corruptStart');
      const options = node('div', 'mode-options');
      for (const mode of Object.keys(E.MODES)) {
        const target = E.MODES[mode], b = button('', () => { selectedMode = mode; renderModal(); document.querySelector('[data-mode="' + mode + '"]')?.focus(); }); b.className = 'mode-card'; b.dataset.mode = mode;
        b.setAttribute('aria-pressed', String(mode === selectedMode));
        b.append(node('strong', '', t(mode)), node('span', '', mode === 'free' ? t('freeDesc') : t('modeGoal', { money: number(target.wealth), orders: target.orders }))); options.append(b);
      }
      body.append(options);
      addParagraph(body, 'onboarding');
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
      else {
        const goals = E.goals(state), board = node('div', 'goal-board');
        for (const [label, value, target] of [['wealth', goals.wealth, goals.target.wealth], ['orders', goals.orders, goals.target.orders], ['visited', goals.visits, 6]]) {
          const row = node('div', 'goal-row'), meter = node('div', 'order-progress'), fill = node('i');
          fill.style.width = Math.min(100, value / target * 100) + '%'; meter.append(fill);
          row.append(node('span', '', t(label)), node('strong', '', number(value) + ' / ' + number(target)), meter); board.append(row);
        }
        body.append(board); addParagraph(body, 'goalRule'); addParagraph(body, 'warehouseRule');
      }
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
  $('plan-route').addEventListener('click', () => showView('map'));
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
    $('journey-feedback').hidden = true;
    render(); if (dialog.open) renderModal();
  });
  document.addEventListener('visibilitychange', () => document.body.classList.toggle('page-hidden', document.hidden));
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { state = E.deserialize(raw); if (state) { started = true; messageKey = 'resumed'; } else messageKey = 'corruptStart'; }
  } catch { saveKey = 'storageOff'; }
  if (!state) state = E.create({ seed: randomSeed() });
  document.querySelectorAll('[data-view]').forEach(b => {
    const label = node('span', '', t(b.dataset.view)); label.dataset.i18n = 'caravan.' + b.dataset.view;
    b.removeAttribute('data-i18n'); b.replaceChildren(artNode(A.symbol(b.dataset.view)), label);
  });
  const cargoMeter = node('div', 'cargo-meter'); cargoMeter.setAttribute('aria-hidden', 'true');
  const cargoFill = node('i'); cargoFill.id = 'cargo-meter'; cargoMeter.append(cargoFill); $('cargo').parentElement.append(cargoMeter);
  document.querySelector('.map-art').insertAdjacentHTML('beforeend', A.mapDetails());
  render();
  if (!started) showModal('setup');
  else if (isFinished()) showModal('result');
})();
