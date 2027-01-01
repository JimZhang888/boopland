(function () {
  'use strict';
  const E = window.CaravanEngine, I = window.BooplandI18n, KEY = 'boopland-caravan-trader-v1';
  const A = window.CaravanArt, P = window.CaravanPlanner;
  // The shared loader owns the retry UI if a required entry script failed.
  if (!E || !A || !P || !I || !window.CaravanLocales) return;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('caravan.' + key, values);
  let formatter = new Intl.NumberFormat(I.language);
  const number = value => formatter.format(value);
  const city = n => t(E.CITIES[n]);
  const good = n => t(E.GOODS[n]);
  let state, started = false, view = 'market', service = 'orders', selectedGood = 2, qty = 5, destination = 1, style = 'normal';
  let selectedMode = 'charter', modal = null, saveKey = 'saved', messageKey = 'newTip', messageValues = {}, messageLiteral = '';
  const dialog = $('dialog');
  let sceneCity = -1, routeSceneCity = -1;
  function node(tag, className, content) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content !== undefined) el.textContent = content;
    return el;
  }
  function button(label, action, className = '') { const b = node('button', className, label); b.type = 'button'; b.addEventListener('click', action); return b; }
  function randomSeed() { try { return crypto.getRandomValues(new Uint32Array(1))[0] || 1; } catch { return (Date.now() >>> 0) || 1; } }
  function icon(n) {
    const image = node('img', 'ware');
    image.alt = '';
    image.src = './assets/' + E.GOODS[n] + '.webp?art=3cd9ab8b1aec';
    return image;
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
    return ['packed','freight','missed'].includes(entry.key) ? t(entry.key, data) : t('l_' + entry.key, data);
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
    try { (window.BooplandStorage ?? localStorage).setItem(KEY, E.serialize(state)); saveKey = 'saved'; }
    catch { saveKey = 'storageOff'; }
    renderMessage();
  }
  function progressText() { const g = E.goals(state); return t('goalProgress', { wealth: number(g.wealth), money: number(g.target.wealth), orders: number(g.orders), targetOrders: number(g.target.orders), visits: number(g.visits) }); }
  function isFinished() { return ['won', 'lost'].includes(state.status); }
  function renderStats() {
    $('coins').textContent = number(state.cash); $('cargo').textContent = E.load(state) + ' / ' + E.capacity(state);
    $('turn').textContent = number(state.turn) + (state.mode === 'free' ? ' / ∞' : ' / 40');
    const g = E.goals(state);
    $('goal-label').textContent = t(state.status === 'lastMarket' || g.met ? 'settle' : state.mode === 'free' ? 'free' : 'wealth');
    const progress = state.mode === 'free' ? 100 : Math.min(100, (Math.min(1, g.wealth / g.target.wealth) + Math.min(1, g.orders / g.target.orders) + g.visits / 6) / 3 * 100);
    $('goal-value').replaceChildren(node('span', 'goal-total', state.mode === 'free' ? number(g.wealth) : number(g.wealth) + ' / ' + number(g.target.wealth)), node('span', 'goal-percent', state.mode === 'free' ? new Intl.NumberFormat(I.language, { notation: 'compact', maximumFractionDigits: 1 }).format(g.wealth) : Math.floor(progress) + '%'));
    $('goal').setAttribute('aria-label', state.mode === 'free' ? t('totalWealth', { money: number(g.wealth) }) : progressText());
    $('goal').title = $('goal').getAttribute('aria-label');
    $('goal').classList.toggle('settle', state.status === 'lastMarket' || g.met);
    $('progress').style.width = progress + '%';
    $('cargo-meter').style.width = E.load(state) / E.capacity(state) * 100 + '%';
    $('cargo').parentElement.classList.toggle('full', E.load(state) === E.capacity(state));
  }
  let side = 'buy', pinned = false, preparedOrder = null, quickAction = null;

  let packing=[];
  function priorityOrder() {
    const order=P.localOrder(state);
    // Another local order can ask for the same cargo. Keep its explicit
    // delivery button, but don't offer the next stop's freight as a shortcut.
    return !state.manifest || state.manifest.ids[0]===order?.id ? order : null;
  }
  function suggest() {
    const pick = P.pick(state, style);
    selectedGood = pick.good;
    side = pick.side;
    qty = pick.qty;
    destination = pick.to;
    pinned = false;
    preparedOrder = null;
    const next=state.orders.find(o=>o.id===state.manifest?.ids[0]);
    if (next && state.status==='active' && !priorityOrder()) {
      if (next.city!==state.city) { destination=next.city; pinned=true; }
      selectedGood=next.good;
      side='buy';
      const need=next.qty-state.cargo[next.good];
      if (need>0) preparedOrder=next;
      qty=need>0 ? need : 1;
    }
  }

  function chooseGood(g, nextSide = state.cargo[g] ? 'sell' : 'buy') {
    selectedGood = g;
    preparedOrder = null;
    side = nextSide;
    if (side === 'sell') {
      qty = E.maxTrade(state, g, side) || 1;
    } else {
      const fixed = pinned || E.load(state) ? destination : null;
      const offer = P.purchase(state, g, style, fixed);
      if (offer) destination = offer.to;
      qty = offer?.qty ?? (Math.min(5, E.maxTrade(state, g, side)) || 1);
    }
    render();
  }

  function chooseDestination(to) {
    if (to === state.city) return;
    pinned = true;
    destination = to;
    if (preparedOrder?.city !== to) preparedOrder = null;
    render();
  }

  function prepare(order) {
    selectedGood = order.good;
    qty = order.qty - state.cargo[order.good];
    side = 'buy';
    preparedOrder = order;
    if (order.city !== state.city) {
      destination = order.city;
      pinned = true;
    }
    showView('market');
  }

  function renderMarket() {
    if (sceneCity !== state.city) {
      sceneCity = state.city;
      $('town-mark').replaceChildren(A.symbol(E.CITIES[sceneCity]));
    }
    $('city-name').textContent = city(state.city);
    $('season').textContent = t(['spring', 'summer', 'autumn', 'winter'][E.season(state)]) + ' · ' + t('day', { n: number(state.day) });
    $('goods').replaceChildren(...E.GOODS.map((_, g) => {
      const b = button('', () => chooseGood(g), 'good');
      b.dataset.good = g;
      b.setAttribute('aria-pressed', String(g === selectedGood));
      const prices = node('span', 'good-prices');
      const buy = E.quote(state, g, 1), sell = E.quote(state, g, 1, 'sell');
      for (const [key, value] of [['Buy', buy], ['Sell', sell]]) {
        const item = node('span', 'price-' + key.toLowerCase());
        item.append(node('small', '', t('short' + key)), node('strong', '', value ?? '—'));
        prices.append(item);
      }
      const stock = t('stock', { stock: state.markets[state.city].stock[g], held: state.cargo[g] });
      const local = E.FACTORS[state.city][g] < .9;
      const name = node('span', 'good-name', good(g));
      if (state.cargo[g]) name.append(node('span', 'held', '×' + state.cargo[g]));
      if (local) b.append(node('span', 'specialty-badge', t('local')));
      b.append(icon(g), name, prices);
      b.title = stock;
      b.setAttribute('aria-label', [good(g), local ? t('specialty') : '', t('prices', { buy: buy ?? '—', sell: sell ?? '—' }), stock].filter(Boolean).join(' · '));
      return b;
    }));
    renderTrade();
  }

  function profitLabel(net) {
    return t('tripCash', { n: (net > 0 ? '+' : '') + number(net) });
  }

  function renderTrade() {
    const g = selectedGood, held = state.cargo[g], stock = state.markets[state.city].stock[g];
    const buying = side === 'buy', maximum = E.maxTrade(state, g, side);
    const total = E.quote(state, g, qty, side);
    const active = state.status === 'active';
    const proposal = active && buying ? P.preview(state, g, qty, destination, style) : null;
    const ready = isFinished() ? null : priorityOrder();
    const order = preparedOrder && state.orders.find(o => o.id === preparedOrder.id);
    const afterPurchase = state.log[0]?.key === 'buy' && state.log[0].data.good === g;
    const planned = state.orders.find(o=>o.id===state.manifest?.ids[0]);
    const packed = planned && planned.city===destination && planned.good===g && held>=planned.qty;
    const inTransit = buying && active && !ready && (afterPurchase || packed || state.relay?.accepted) &&
      !(order && held < order.qty);
    const net = !buying ? P.tripProfit(state, g, qty) : null;
    $('selected-good').textContent = good(g);
    $('selected-held').textContent = t('stock', { stock, held });
    document.querySelectorAll('[data-side]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.side === side));
      b.disabled = b.dataset.side === 'sell' && !held;
    });
    $('quantity').textContent = number(qty);
    $('quantity').setAttribute('aria-label', t('quantity') + ' ' + number(qty));
    $('less').disabled = qty <= 1;
    $('more').disabled = qty >= (buying ? E.capacity(state) : held);
    for (const key of ['buy', 'sell']) {
      $(key).hidden = $('max-' + key).hidden = side !== key;
      if (side !== key) continue;
      $('max-' + key).disabled = !maximum || isFinished();
      const label = t('deal', { action: t(key), good: good(g), qty });
      $(key).replaceChildren(node('span', '', label), node('strong', '', total === null ? '—' : (buying ? '−' : '+') + number(total)));
      $(key).disabled = isFinished() || qty > maximum;
      $(key).classList.toggle('primary', !ready && (!inTransit || !active));
    }
    let hint = '', warn = false;
    if (isFinished()) hint = t('error_finished');
    else if (ready) hint = t('orderTip');
    else if (inTransit) {
      const fare = E.route(state, destination, style).fee;
      warn = fare > state.cash;
      hint = t(warn ? 'error_money' : 'goTip');
    }
    else if (qty > maximum) {
      warn = true;
      hint = !buying ? t(stock + qty > 120 ? 'error_stock' : 'error_marketMoney') :
        maximum ? t('buyBlocked', { n: maximum }) : t(!stock ? 'error_stock' :
          E.capacity(state) === E.load(state) ? 'error_capacity' : 'error_money');
    } else if (proposal && !proposal.canLeave && order?.city !== state.city) {
      warn = true;
      hint = t('reserve');
    } else if (order) {
      hint = t('orderPay', { city: city(order.city), qty: order.qty, n: number(order.reward) });
    } else if (proposal && proposal.profit !== null) {
      warn = proposal.profit < 0;
      hint = t(warn ? 'loss' : 'preview', { city: city(destination), n: number(Math.abs(proposal.profit)) });
    } else if (net !== null) {
      hint = profitLabel(net);
      warn = net < 0;
    } else hint = t(buying ? 'error_stock' : 'sellTip');
    if (state.status === 'lastMarket' && !ready) hint = t('lastMarket');
    $('trade-hint').textContent = hint;
    $('trade-hint').classList.toggle('trade-warning', warn);
    renderNext(ready, inTransit, proposal);
  }

  function renderNext(ready, inTransit, proposal) {
    const r = E.route(state, destination, style);
    const go = $('quick-go');
    const active = state.status === 'active';
    const canAfford = r.fee <= state.cash;
    const bid = E.quote(state, selectedGood, 1, 'sell', destination);
    const mark = active && !ready ? destination : state.city;
    if (routeSceneCity !== mark) {
      routeSceneCity = mark;
      $('next-town').replaceChildren(A.symbol(E.CITIES[mark]));
    }
    $('plan-route').disabled = !active;
    $('change-route').hidden = !active;
    const title = $('next-title');
    if (active) title.replaceChildren(node('span', 'from', city(state.city) + ' → '), city(destination));
    else title.textContent = t('settle');
    $('next-info').textContent = active ? t('fare', { fee: number(r.fee), days: r.days, risk: r.risk }) : t(state.mode);
    if (proposal && !E.load(state) && active && canAfford) {
      $('next-info').textContent = t('bid', { good: good(selectedGood), price: bid ?? '—' }) + ' · ' +
        t('fare', { fee: number(proposal.fee), days: r.days, risk: r.risk });
    }
    if (ready) {
      title.textContent = t('orderNeed', { city: city(ready.city), good: good(ready.good), qty: ready.qty });
      $('next-info').textContent = t('orderDue', { money: number(ready.reward), turns: ready.due - state.turn });
    }
    go.classList.toggle('primary', !!ready || inTransit || !active || !canAfford);
    if (isFinished()) {
      go.textContent = t(state.status);
      quickAction = () => showModal('result');
    } else if (ready) {
      go.textContent = t('deliver') + ' · ' + good(ready.good) + ' × ' + ready.qty + '   +' + number(ready.reward);
      quickAction = () => dispatch({ type: 'deliver', id: ready.id });
    } else if (!active) {
      go.textContent = t('settle');
      quickAction = () => showModal('goal');
    } else if (!canAfford) {
      go.textContent = t('fareHelp');
      quickAction = () => showView('caravan');
    } else {
      go.textContent = t('depart', { city: city(destination) }) + '  →';
      quickAction = travel;
    }
    // Keep the arrival focused on selling. The map remains accessible through the route drawing.
    go.hidden = active && !ready && (side === 'sell' || (!E.load(state) && canAfford));
  }
  function renderMap() {
    if (destination === state.city) destination = (state.city + 1) % 6;
    $('map-cities').replaceChildren(...E.CITIES.map((_, c) => {
      const b = button('', () => { chooseDestination(c); });
      b.className = 'map-city' + (state.city === c ? ' current' : '') + (destination === c ? ' selected' : '');
      const [x, y] = A.towns[E.CITIES[c]];
      b.dataset.city = c; b.style.left = x + '%'; b.style.top = y + '%';
      b.setAttribute('aria-label', city(c) + ' · ' + t(c === state.city ? 'current' : state.visited[c] ? 'visited' : 'unvisited'));
      b.setAttribute('aria-pressed', String(destination === c));
      if (c === state.city) { b.setAttribute('aria-current', 'location'); b.disabled = true; }
      b.append(A.symbol(E.CITIES[c]), node('span', 'town-label', city(c)));
      return b;
    }));
    $('map-caption').textContent = t('current') + ' · ' + city(state.city);
    $('destination').textContent = city(destination);
    A.drawRoute(E.CITIES[state.city], E.CITIES[destination]);
    $('route-cargo').textContent = t('cargoNote', { n: E.load(state), free: E.capacity(state) - E.load(state) });
    const net = E.estimate(state, destination, style);
    const label = t('estimate') + ' ' + (net > 0 ? '+' : '') + number(net);
    $('route-cargo').title = t('estimateRule');
    $('route-visited').textContent = t(state.visited[destination] ? 'visited' : 'unvisited');
    $('route-styles').replaceChildren(...E.STYLES.map(key => {
      const b = button(t(key), () => { style = key; render(); }); b.dataset.style = key;
      b.setAttribute('aria-pressed', String(key === style)); return b;
    }));
    const r = E.route(state, destination, style);
    $('route-info').replaceChildren(t('routeInfo', { fee: number(r.fee), days: r.days }),
      node('strong','net-value',' '+label));
    $('route-info').title = t('estimateRule');
    $('risk').textContent = t('risk', { risk: r.risk });
    const o = state.orders.find(o => o.city === destination && o.due > state.turn && state.status === 'active');
    if (o) $('route-cargo').textContent = t('orderNeed', { city: city(o.city), good: good(o.good), qty: o.qty }) +
      ' · ' + t('orderCargo', { held: state.cargo[o.good], qty: o.qty });
    if (state.cash < r.fee) $('route-cargo').textContent = t('error_money');
    if (state.status === 'lastMarket') $('route-cargo').textContent = t('lastMarket');
    $('travel').disabled = isFinished() || state.status === 'lastMarket' || state.cash < r.fee;
    $('travel').replaceChildren(node('span', 'travel-full', t('depart', { city: city(destination) }) + ' →'), node('span', 'travel-short', t('travel') + ' →'));
    $('travel').setAttribute('aria-label', t('travel') + ' · ' + city(destination) + ' · ' + t('routeInfo', { fee: number(r.fee), days: r.days }));
  }
  function renderCaravan() {
    $('caravan').dataset.serviceView = service;
    document.querySelectorAll('[data-service]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.service === service)));
    $('orders-list').hidden = service !== 'orders'; $('upgrades-list').hidden = service !== 'upgrades';
    $('bundle').hidden=service!=='orders'||state.status!=='active';
    $('orders-list').replaceChildren(...state.orders.map(o => {
      const card = node('article', 'service-card'), copy = node('div', 'card-copy');
      copy.append(node('h3', '', t('orderNeed', { city: city(o.city), good: good(o.good), qty: o.qty })), node('p', '', t('orderDue', { money: number(o.reward), turns: o.due - state.turn })));
      const index=state.manifest?.ids.indexOf(o.id) ?? -1;
      if (index>=0) copy.firstElementChild.prepend('①②③'[index]+' ');
      const b = button(t('deliver'), () => dispatch({ type: 'deliver', id: o.id }), 'primary'); b.dataset.order = o.id;
      b.disabled = isFinished() || state.city !== o.city || state.cargo[o.good] < o.qty;
      b.setAttribute('aria-label', t('deliver') + ' · ' + t('orderNeed', { city: city(o.city), good: good(o.good), qty: o.qty }));
      const progress = node('div', 'order-progress'); progress.setAttribute('aria-hidden', 'true');
      const bar = node('i'); bar.style.width = Math.min(1, state.cargo[o.good] / o.qty) * 100 + '%'; progress.append(bar);
      copy.append(node('span', 'order-cargo', t('orderCargo', { held: state.cargo[o.good], qty: o.qty })), progress);
      const actions = node('div', 'order-actions');
      const shortage = o.qty - state.cargo[o.good];
      if (shortage > 0 && !isFinished() && (state.city === o.city || (state.status === 'active' && o.due > state.turn))) {
        const prep = button(t('prep'), () => prepare(o), 'order-prep');
        prep.dataset.prepare = o.id;
        prep.setAttribute('aria-label', t('prep') + ' · ' + good(o.good) + ' × ' + shortage);
        actions.append(prep);
      } else if (state.city === o.city) actions.append(b);
      if (state.city !== o.city && !isFinished() && state.status !== 'lastMarket' && o.due > state.turn) {
        const routeButton = button(t('orderRoute') + ' ↗', () => { pinned = true; destination = o.city; showView('map'); }, shortage > 0 ? 'order-route' : 'order-route primary');
        routeButton.dataset.orderRoute = o.id; routeButton.setAttribute('aria-label', t('orderRoute') + ' · ' + city(o.city)); actions.append(routeButton);
      }
      card.append(icon(o.good), copy, actions); return card;
    }));
    $('upgrades-list').replaceChildren(...Object.keys(E.UPGRADES).map(key => {
      const level = state.upgrades[key], cost = E.UPGRADES[key][level], card = node('article', 'service-card'), copy = node('div', 'card-copy');
      copy.append(node('span', 'level', t('level', { n: level, max: E.UPGRADES[key].length })), node('h3', '', t(key)), node('p', '', t(key + 'Effect')));
      const b = button(cost ? t('upgrade') + ' · ' + number(cost) : t('maxed'), () => dispatch({ type: 'upgrade', upgrade: key }), 'primary');
      b.dataset.upgrade = key; b.disabled = isFinished() || !cost || state.cash < cost;
      b.setAttribute('aria-label', t(key) + ' · ' + (cost ? t('upgrade') + ' ' + number(cost) : t('maxed')));
      card.append(A.symbol(key === 'wagon' ? 'caravan' : key), copy, b); return card;
    }));
    $('relay').hidden = !state.relay || isFinished();
    if (state.relay) $('relay').textContent = city(state.relay.city) + ' · ' + (state.relay.due - state.turn);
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
    const focusKey = ['good', 'city', 'style', 'upgrade'].find(key => focused?.dataset?.[key] !== undefined);
    renderStats();
    ({ market: renderMarket, map: renderMap, caravan: renderCaravan, ledger: renderLedger })[view]();
    renderMessage();
    document.querySelector('[data-view="caravan"]').classList.toggle('pending', !!P.localOrder(state) || !!state.relay);
    for (const id of ['market', 'map', 'caravan', 'ledger']) $(id).hidden = id !== view;
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    if (focusKey && !dialog.open) document.querySelector('[data-' + focusKey + '="' + focused.dataset[focusKey] + '"]')?.focus({ preventScroll: true });
  }
  function showView(next) { view = next; render(); }
  function travel() { dispatch({ type: 'travel', to: destination, style }); }
  function adjust(value) {
    const max = side === 'sell' ? state.cargo[selectedGood] : E.capacity(state);
    qty = Math.max(1, Math.min(max, value));
    renderTrade();
  }
  function dispatch(action) {
    if (!started) return;
    const profit = action.type === 'sell' ? P.tripProfit(state, action.good, action.qty) : null;
    const result = E.act(state, action);
    if (!result.ok) { say(result.code === 'lastMarket' ? 'lastMarket' : 'error_' + result.code); return; }
    const previous = state.relay;
    state = result.state;
    if (state.manifest) {
      const ids=state.manifest.ids.filter(id=>state.orders.some(o=>o.id===id));
      if (!ids.length || isFinished()) delete state.manifest;
      else state.manifest={ids,style};
    }
    if (action.type === 'travel') {
      view = 'market'; suggest();
      const event = result.detail.event;
      messageLiteral = logText(state.log[0]) + ' ' + logText({ key: 'event_' + event.key, data: event });
    } else {
      messageLiteral = logText(state.log[0]);
    }
    if (previous?.accepted && !state.relay?.accepted && ['travel','work'].includes(action.type) &&
        ['missed','freight'].includes(state.log[1]?.key)) messageLiteral += ' · ' + logText(state.log[1]);
    if (state.status === 'lastMarket') { messageKey = 'lastMarket'; messageValues = {}; messageLiteral = ''; }
    if (action.type === 'buy') {
      if (priorityOrder()) {
        selectedGood = priorityOrder().good;
        side = 'sell';
        qty = E.maxTrade(state, selectedGood, side) || 1;
      } else if (preparedOrder && state.cargo[preparedOrder.good] < preparedOrder.qty) {
        qty = preparedOrder.qty - state.cargo[preparedOrder.good];
      } else {
        if (!pinned && E.load(state) > action.qty) destination = P.routeForLoad(state, style);
        qty = Math.max(1, Math.min(qty, E.maxTrade(state, selectedGood, 'buy')));
      }
    }
    if (['deliver', 'work', 'continue'].includes(action.type)) suggest();
    if (action.type === 'sell') {
      if (!state.cargo[selectedGood]) suggest();
      else qty = E.maxTrade(state, selectedGood, side) || 1;
    }
    if (profit !== null && state.status === 'active') messageLiteral += '  ' + profitLabel(profit);
    if (action.type === 'decline') say('orderTip');
    save(); render();
    if (isFinished()) showModal('result');
    else if (action.type === 'continue') closeModal();
    else if (state.relay && !state.relay.accepted && (!previous || previous.accepted)) showModal('relay');
  }
  function closeModal() { if (!started) return; modal = null; dialog.close(); }
  function showModal(kind) { modal = kind; renderModal(); if (!dialog.open) dialog.showModal(); if (kind === 'help') $('dialog-body').scrollTop = 0; }
  function start(mode, seed) {
    state = E.create({ mode, seed }); started = true; view = 'market'; service = 'orders'; selectedGood = 2; qty = 5; destination = 1; style = 'normal';
    suggest();
    say('newTip'); save(); closeModal(); render();
  }
  function addParagraph(target, key, values) { target.append(node('p', '', t(key, values))); }
  function bundleDialog(body) {
    $('dialog-title').textContent=t('bundle')+' · '+t('orders');
    addParagraph(body,'bundleTip');
    const options=node('div','bundle-options');
    for (const o of state.orders) {
      const k=packing.indexOf(o.id);
      const row=button('',()=>{
        packing=k<0 ? packing.concat(o.id) : packing.filter(id=>id!==o.id);
        const top=body.scrollTop;
        renderModal();
        body.scrollTop=top;
        body.querySelector('[data-pack="'+o.id+'"]').focus({preventScroll:true});
      });
      row.dataset.pack=o.id;
      row.setAttribute('aria-pressed',String(k>=0));
      const detail=node('span');
      detail.append(node('strong','',t('orderNeed',{city:city(o.city),good:good(o.good),qty:o.qty})),
        node('small','',t('orderDue',{money:number(o.reward),turns:o.due-state.turn})));
      row.append(node('b','',k<0?'+':String(k+1)),icon(o.good),detail);
      options.append(row);
    }
    body.append(options);
    if (!packing.length) {
      if (state.manifest) body.append(button(t('clearRoute'),()=>{
        delete state.manifest; suggest(); save(); closeModal(); render();
      }));
      return;
    }
    const plan=P.bundle(state,packing,style);
    const summary=node('div','bundle-summary');
    summary.setAttribute('role','status');
    body.append(summary);
    if (!plan.ok) {
      addParagraph(summary,['reserve','bundleLate'].includes(plan.code)?plan.code:'error_'+plan.code);
      return;
    }
    for (const purchase of plan.purchases) addParagraph(summary,'l_buy',{...purchase,good:good(purchase.good),money:number(purchase.money)});
    summary.append(node('strong','',t('cargoNote',{n:E.load(plan.state),free:E.capacity(plan.state)-E.load(plan.state)})+' · '+t(style)));
    for (const {stop,leg} of plan.legs) {
      summary.append(node('p','',city(stop.city)+' · '+(leg?t('fare',leg):t('current'))+' → +'+number(stop.reward)));
    }
    summary.append(node('strong','',t('coins')+' ≈ '+number(plan.cash)));
    const load=button(t('bundle')+' · '+(plan.cost?t('buy')+' −'+number(plan.cost):t('prep')),()=>{
      state=plan.state;
      suggest();
      messageLiteral=plan.legs.map(({stop})=>city(stop.city)).join(' → ');
      save();closeModal();showView('market');
    },'primary');
    load.id='load-bundle';
    body.append(load);
  }
  function renderModal() {
    const body = $('dialog-body'); body.replaceChildren(); body.scrollTop = 0;
    dialog.dataset.kind = modal;
    $('dialog-close').hidden = !started; $('dialog-back').hidden = !started;
    if (modal === 'setup') {
      $('dialog-title').textContent = t('choose');
      const plate = node('figure', 'setup-scene');
      const cover = node('img'); cover.src = './cover-featured.webp?art=3cd9ab8b1aec'; cover.alt = '';
      plate.append(cover);
      const choices = node('div', 'setup-choices');
      body.append(plate, choices);
      if (!started && messageKey === 'corruptStart') addParagraph(choices, 'corruptStart');
      const options = node('div', 'mode-options');
      for (const mode of Object.keys(E.MODES)) {
        const target = E.MODES[mode], b = button('', () => { selectedMode = mode; renderModal(); document.querySelector('[data-mode="' + mode + '"]')?.focus(); }); b.className = 'mode-card'; b.dataset.mode = mode;
        b.setAttribute('aria-pressed', String(mode === selectedMode));
        b.append(node('strong', '', t(mode)), node('span', '', mode === 'free' ? t('freeDesc') : t('modeGoal', { money: number(target.wealth), orders: target.orders }))); options.append(b);
      }
      choices.append(options);
      if (started) addParagraph(choices, 'replaceNotice');
      const actions = node('div', 'modal-buttons'); actions.append(button(t('begin'), () => start(selectedMode, randomSeed()), 'primary'));
      if (started) actions.append(button(t('replay'), () => start(selectedMode, state.seed)));
      body.append(actions);
    } else if (modal === 'bundle') {
      bundleDialog(body);
    } else if (modal === 'help') {
      $('dialog-title').textContent = t('help');
      const wagon = A.symbol('caravan'); wagon.classList.add('modal-art'); body.append(wagon);
      addParagraph(body, 'quickTip');
      addParagraph(body, 'onboarding');
      for (const [heading, key] of [['market', 'ruleTrade'], ['map', 'ruleRoute'], ['caravan', 'ruleOrders'], ['wealth', 'goalRule'], ['save', 'ruleSave']]) { body.append(node('h3', '', t(heading))); addParagraph(body, key); if (key === 'ruleTrade') addParagraph(body, 'warehouseRule'); if (key === 'ruleOrders') addParagraph(body, 'orderHint'); }
      addParagraph(body, 'bundleTip'); addParagraph(body, 'rule'); addParagraph(body, 'controls');
    } else if (modal === 'relay') {
      const r = state.relay;
      $('dialog-title').textContent = t('relayTitle') + ' · ' + r.leg + '/2';
      const left = E.capacity(state) - E.load(state);
      const actions = node('div', 'modal-buttons');
      const go = button(r.accepted ? t('orderRoute') : t('accept'), () => {
        if (!r.accepted) dispatch({type:'relay'});
        pinned = true;
        destination = r.city; closeModal(); showView('map');
      }, 'primary');
      go.disabled = !r.accepted && left < r.qty;
      actions.append(go);
      if (!r.accepted) actions.append(button(t('skip'), () => { closeModal(); dispatch({type:'decline'}); }));
      body.append(node('p','',t('packed',{city:city(r.city),qty:r.qty,due:r.due}) + ' · +' + number(r.reward)),
        node('p','',t('cargoNote',{n:E.load(state),free:left})),node('p','',t('rule')), actions);
      if (go.disabled) addParagraph(body,'error_capacity');
    } else if (modal === 'risk') {
      body.append(node('p','', $('route-info').textContent),node('p','', $('route-cargo').textContent));
      addParagraph(body, 'estimateRule');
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
        E.GOODS.forEach((_, g) => tr.append(node('td', E.FACTORS[c][g] < .9 ? 'cheap' : '')));
        tbody.append(tr);
      });
      // Compare executable one-unit quotes, excluding empty/full markets.
      E.GOODS.forEach((_, g) => {
        const buys = E.CITIES.map((_, c) => E.quote(state, g, 1, 'buy', c));
        const sales = E.CITIES.map((_, c) => E.quote(state, g, 1, 'sell', c));
        const low = Math.min(...buys.filter(Number.isFinite));
        const high = Math.max(...sales.filter(Number.isFinite));
        for (let c = 0; c < E.CITIES.length; c++) {
          const cell = tbody.rows[c].cells[g + 1];
          const buy = node('span', buys[c] === low ? 'best-buy' : '', buys[c] ?? '—');
          const sell = node('span', sales[c] === high ? 'best-sell' : '', sales[c] ?? '—');
          cell.append(buy, ' / ', sell);
          cell.setAttribute('aria-label', city(c)+' · '+good(g)+' · '+t('prices',{buy:buy.textContent,sell:sell.textContent}));
        }
      });
      table.append(tbody); wrap.append(table); body.append(wrap); addParagraph(body, 'atlasLegend'); addParagraph(body, 'ruleTrade');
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
  $('bundle').onclick=()=>{
    packing=state.manifest?.ids.slice() || [];
    showModal('bundle');
  };
  $('relay').onclick = () => showModal('relay');
  $('plan-route').addEventListener('click', () => showView('map'));
  $('quick-go').addEventListener('click', () => quickAction?.());
  $('route-return').addEventListener('click', () => { pinned = true; showView('market'); });
  for (const b of document.querySelectorAll('[data-side]')) {
    b.addEventListener('click', () => { if (side !== b.dataset.side) chooseGood(selectedGood, b.dataset.side); });
  }
  $('less').addEventListener('click', () => adjust(qty - 1));
  $('more').addEventListener('click', () => adjust(qty + 1));
  for (const key of ['buy', 'sell']) {
    $('max-' + key).addEventListener('click', () => adjust(E.maxTrade(state, selectedGood, key)));
  }
  $('buy').addEventListener('click', () => dispatch({ type: 'buy', good: selectedGood, qty })); $('sell').addEventListener('click', () => dispatch({ type: 'sell', good: selectedGood, qty }));
  $('travel').addEventListener('click', travel); $('work').addEventListener('click', () => dispatch({ type: 'work' }));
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
      state = imported; started = true; style = state.manifest?.style || 'normal'; suggest();
      say('resumed'); save(); render(); if (isFinished()) showModal('result');
    } catch { say('invalidSave'); }
    event.target.value = '';
  });
  window.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || dialog.open || !started || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    const key = event.key.toLowerCase(), views = { m: 'market', r: 'map', c: 'caravan', l: 'ledger' };
    if (views[key]) { event.preventDefault(); showView(views[key]); }
    else if (/^[1-6]$/.test(key)) {
      if (view === 'market') { chooseGood(Number(key) - 1); }
      if (view === 'map' && Number(key) - 1 !== state.city) { chooseDestination(Number(key) - 1); }
    } else if (view === 'market' && ['+', '=', '-'].includes(key)) { event.preventDefault(); adjust(qty + (key === '-' ? -1 : 1)); }
  });
  window.addEventListener('boopland:languagechange', () => {
    formatter = new Intl.NumberFormat(I.language);
    // Recreate localized event prose from its data, preserving all game state.
    if (messageLiteral && state.log.length) {
      messageLiteral = logText(state.log[0]);
      if (state.log[0].key === 'travel' && state.lastEvent) {
        messageLiteral += ' ' + logText({ key: 'event_' + state.lastEvent.key, data: state.lastEvent });
      }
    }
    render(); if (dialog.open) renderModal();
  });
  document.addEventListener('visibilitychange', () => document.body.classList.toggle('page-hidden', document.hidden));
  try {
    const raw = (window.BooplandStorage ?? localStorage).getItem(KEY);
    if (raw) { state = E.deserialize(raw); if (state) { started = true; messageKey = 'resumed'; } else messageKey = 'corruptStart'; }
  } catch { saveKey = 'storageOff'; }
  if (!state) {
    state = E.create({ seed: randomSeed() });
    // A damaged save must be acknowledged before a replacement is written.
    if (messageKey !== 'corruptStart') { started = true; save(); }
  }
  style=state.manifest?.style || style;
  suggest();
  document.querySelectorAll('[data-view]').forEach(b => {
    const label = node('span', '', t(b.dataset.view)); label.dataset.i18n = 'caravan.' + b.dataset.view;
    b.removeAttribute('data-i18n'); b.replaceChildren(A.symbol(b.dataset.view), label);
  });
  const cargoMeter = node('div', 'cargo-meter'); cargoMeter.setAttribute('aria-hidden', 'true');
  const cargoFill = node('i'); cargoFill.id = 'cargo-meter'; cargoMeter.append(cargoFill); $('cargo').parentElement.append(cargoMeter);
  render();
  if (!started) showModal('setup');
  else if (isFinished()) showModal('result');
})();
