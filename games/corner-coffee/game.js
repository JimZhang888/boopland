(() => {
  'use strict';
  const E = window.CornerCoffee, art = window.CoffeeArt, $ = id => document.getElementById(id);
  const t = (key, values) => BooplandI18n.t('coffee.' + key, values);
  const money = n => '¥' + (n / 10).toFixed(n % 10 ? 1 : 0);
  const write = (el, value) => { const text = String(value); if (el.textContent !== text) el.textContent = text; };
  const storageKey = 'boopland-corner-coffee-v1';
  const storage = window.BooplandProgress();
  const shell = document.querySelector('.game-shell');
  const callLabel = $('call-guest').querySelector('span');
  const compact = window.matchMedia('(max-width: 900px), (max-height: 600px)');
  let game = new E.Game(), storageOK = true, savedAt = 0, message = { key: 'welcome', values: {} };
  let artSignature = '', overlaySignature = '', recipeSignature = '', renderedLanguage = '', lastFrame = 0, lastRender = 0;
  try { game = E.Game.restore(JSON.parse(storage.getItem(storageKey))); } catch { storageOK = false; }
  const studio = window.CoffeePour.connect({ $, t, getGame: () => game,
    finish: (design, score) => perform(() => game.pour(design, score)) });
  function save(checkpoint = false) {
    try {
      if (checkpoint && storage.canCheckpoint?.(storageKey) === false) return;
      storage.setItem(storageKey, JSON.stringify(game.snapshot()));
      storageOK = true;
    } catch { storageOK = false; }
  }
  function notify(key, values = {}, warning = false) { message = { key, values, warning }; }
  const routeOptions = E.ROUTES.map(route => {
    const button = document.createElement('button'), name = document.createElement('strong'), marks = document.createElement('small');
    button.className = 'route-option'; button.id = 'route-' + route; button.append(name, marks);
    button.addEventListener('click', () => { if (game.chooseRoute(route)) { save(); render(); } });
    $('route-options').append(button);
    return { route, button, name, marks };
  });
  const menuOptions = E.SPECIALS.map(recipe => {
    const button = document.createElement('button'), name = document.createElement('strong'), detail = document.createElement('small');
    button.className = 'menu-option';
    button.innerHTML = art.icon(recipe.id);
    button.append(name, detail);
    button.addEventListener('click', () => { if (game.chooseSpecial(recipe.id)) { save(); render(); } });
    $('special-options').append(button);
    return { recipe, button, name, detail };
  });
  function renderMenu(ready) {
    const { special, stamps } = game.profile;
    write($('special-heading'), t(ready ? 'menuToday' : 'menuTomorrow'));
    write($('stamps'), t('stampCount', { n: stamps.length }));
    for (const { recipe, button, name, detail } of menuOptions) {
      button.setAttribute('aria-pressed', String(special === recipe.id));
      write(name, (stamps.includes(recipe.id) ? '★ ' : '') + t(recipe.id));
      const tasting = game.profile.route === 'gold' && game.profile.book.gold > 0;
      write(detail, (tasting ? t('perTicket') : recipe.band.join('–') + '%') + ' · +' + money(recipe.bonus + (tasting ? 20 : 0)));
    }
    write($('special-detail'), t('menuHint'));
    const { book, route } = game.profile;
    write($('route-heading'), t('routeBook'));
    write($('levels'), Object.values(book).reduce((a,b) => a+b, 0) + '/9');
    for (const option of routeOptions) {
      const level = book[option.route], label = t('route_' + option.route);
      write(option.name, label); write(option.marks, '●'.repeat(level) + '○'.repeat(3-level));
      option.button.setAttribute('aria-pressed', String(route === option.route));
      option.button.setAttribute('aria-label', label + ' ' + level + '/3');
    }
    const goal = game.routeGoal(route);
    write($('route-detail'), t('goal_' + route, { n: goal }) + ' ' + t('grant') + ' ' + money(goal * 80) + '\n' + t('perk_' + route));
  }
  const orderViews = Array.from({ length: 3 }, (_, index) => {
    const button = document.createElement('button'); button.className = 'order';
    button.innerHTML = '<span class="order-avatar"></span><strong class="order-title"></strong><span class="order-clock"></span><small class="order-label"></small><span class="patience" aria-hidden="true"><i></i></span><kbd aria-hidden="true">' + 'QWE'[index] + '</kbd>';
    button.addEventListener('click', () => perform(() => game.accept(game.shift?.orders[index]?.id)));
    $('orders').append(button);
    return { button, avatar: button.querySelector('.order-avatar'), title: button.querySelector('.order-title'), clock: button.querySelector('.order-clock'), label: button.querySelector('.order-label'), fill: button.querySelector('.patience i'), id: null };
  });
  const ingredientViews = Object.keys(E.ITEMS).map((item, index) => {
    const button = document.createElement('button'); button.className = 'ingredient' + (item === 'espresso' ? ' extract-button' : ''); button.id = 'add-' + item;
    button.innerHTML = '<kbd aria-hidden="true">' + (index + 1) + '</kbd>' + art.icon(item) + '<span class="ingredient-copy"><span></span><small></small></span>';
    button.addEventListener('click', () => perform(() => item === 'espresso' && (game.machineOrder || game.shift?.cup?.extracting) ? game.stopExtraction() : game.add(item)));
    $('ingredients').append(button); return { item, button, label: button.querySelector('.ingredient-copy>span'), stock: button.querySelector('small') };
  });
  const pump=$('add-espresso');
  const meterParts = { dial:null, fill:null };
  let valve=null, blockTap=false;
  const flow=()=>game.active && game.machineOrder && valve?.order===game.machineOrder ? valve.rate : 1;
  pump.dataset.dragInput='click';
  pump.addEventListener('click',e=>{
    if(blockTap&&e.detail){e.preventDefault();e.stopImmediatePropagation();}
    blockTap=false;
  },true);
  pump.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    blockTap=false;
    if(!game.active||!game.machineOrder)return;
    valve={id:e.pointerId,x:e.clientX,order:game.machineOrder,rate:1};
    pump.setPointerCapture(e.pointerId);
  };
  pump.onpointermove=e=>{
    if(valve?.id!==e.pointerId)return;
    const dx=e.clientX-valve.x;
    if(Math.abs(dx)<9&&!blockTap)return;
    blockTap=true;
    valve.rate=Math.max(.5,Math.min(1.5,Math.round(10+dx/11)/10));
  };
  pump.onpointerup=e=>{
    if(valve?.id!==e.pointerId)return;
    const stop=blockTap&&valve.order===game.machineOrder;
    valve=null;
    if(stop)perform(()=>game.stopExtraction());
  };
  pump.onpointercancel=pump.onlostpointercapture=e=>{if(valve?.id===e.pointerId)valve=null;};
  window.addEventListener('keyup',e=>{if(valve?.key===e.code)valve=null;});
  function perform(action) {
    if (!game.active || $('studio').open || $('help-dialog').open || $('confirm-dialog').open) return;
    const result = action();
    if (result.earned) {
      const receipt = $('earnings');
      write(receipt, '+' + money(result.earned));
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        receipt.getAnimations().forEach(a => a.cancel());
        receipt.animate([{ opacity:1, transform:'translateY(5px)' }, { opacity:1, offset:.65 },
          { opacity:0, transform:'translateY(-22px)' }], {duration:1100,easing:'ease-out'});
      }
      // Keep the second sealed cup under the same serve button for the 6s pairing.
      if (game.shift.pair) game.accept(game.shift.pair.id);
    }
    if (result.event !== 'inactive') notify('msg_' + result.event, result, !result.ok || ['weak', 'bitter'].includes(result.event));
    save(); render();
  }
  $('counter-art').addEventListener('click', event => {
    const ticket = event.target.closest('[data-ticket]')?.dataset.ticket;
    if (ticket) perform(() => game.accept(Number(ticket)));
    else if (event.target.closest('[data-empty]') && game.shift?.orders.length) {
      if (!game.selected) perform(() => game.accept(game.shift.orders[0].id));
      else $('add-cup').click();
    }
  });
  function attribute(node, key, value) {
    if (node.getAttribute(key) !== String(value)) node.setAttribute(key, value);
  }
  function disable(node, value) {
    if (node.disabled !== !!value) node.disabled = !!value;
  }
  function hide(node, value) {
    if (node.hidden !== !!value) node.hidden = !!value;
  }
  function renderOrders() {
    const s = game.shift;
    orderViews.forEach((view, index) => {
      const order = s?.orders[index];
      disable(view.button, !game.active || !order);
      view.button.classList.toggle('empty-order', !order);
      view.button.classList.toggle('selected', !!order && order.id === s.selected);
      view.button.classList.toggle('first-order', !!order && !s.selected && index === 0);
      view.button.classList.toggle('urgent', !!order && order.patience / order.total < .25);
      for (const el of [view.avatar, view.clock, view.label, view.fill.parentElement]) hide(el, !order);
      if (!order) {
        view.button.classList.remove('on-machine', 'pair-clock', 'remake');
        write(view.title, index === s?.orders.length ? t(s.arrived >= s.target ? 'noMore' : 'waiting') : '');
        view.button.removeAttribute('aria-pressed'); view.button.removeAttribute('aria-label'); return;
      }
      if (view.id !== order.id) {
        const portrait = (order.id - 1) % 6;
        view.avatar.style.backgroundPosition = (portrait % 3) * 50 + '% ' + Math.floor(portrait / 3) * 100 + '%';
        view.id = order.id;
      }
      const seconds = Math.ceil(order.patience / 1000), name = t(E.RECIPES[order.recipe].id);
      write(view.title, (E.RECIPES[order.recipe].band ? '★ ' : '') + name); write(view.clock, seconds + 's');
      const held = game.cupFor(order);
      let label = t(order.id === s.selected ? 'acceptedOrder' : 'acceptOrder', { n: order.id });
      const bad = !!game.problem(order);
      if (held) label = '#' + order.id + ' ' + t(bad ? 'discard' : held.extracting ? 'cup_extracting' : held.parts.includes('lid') ? 'cup_ready' : 'cup_making');
      if (s.pair?.id === order.id) label = t('pairClock', { n: Math.ceil((s.pair.until - s.elapsed) / 1000) });
      write(view.label, (order.express ? '⚡ ' : '') + (held?.foam ? '✿ ' : '') + label);
      view.button.classList.toggle('remake', bad);
      view.button.classList.toggle('on-machine', !!held?.extracting);
      view.button.classList.toggle('pair-clock', s.pair?.id === order.id);
      view.fill.style.transform = 'scaleX(' + (order.patience / order.total) + ')';
      attribute(view.button, 'aria-pressed', String(order.id === s.selected));
      attribute(view.button, 'aria-label', (order.express ? t('express') + ' · ' : '') + t('orderLabel', { n: order.id, drink: name, seconds }) + ' · ' + label);
    });
  }
  function renderOverlay(changedLanguage) {
    const state = game.paused ? 'paused' : game.state;
    $('overlay').hidden = state === 'playing'; $('play-area').inert = state !== 'playing';
    const signature = state + ':' + JSON.stringify(game.profile);
    if (signature === overlaySignature && !changedLanguage) return;
    const stateChanged = signature.split(':')[0] !== overlaySignature.split(':')[0]; overlaySignature = signature;
    shell.dataset.screen = state;
    if (stateChanged) {
      document.querySelectorAll('.overlay-scroll, .choices, .front').forEach(el => el.scrollTop = 0);
    }
    if (state === 'playing') return;
    const ready = state === 'ready', closed = state === 'closed';
    hide($('practice'), !ready && !closed);
    write($('album-count'), '★ ' + game.profile.album.reduce((n, score) => n + E.stars(score), 0) + '/18');
    $('day-card').dataset.state = state;
    $('route-panel').hidden = $('special-panel').hidden = !ready && !closed;
    const shift = game.shift;
    hide($('foam-receipt'), !shift?.artCups);
    if (shift?.artCups) write($('foam-receipt'), t('foamReceipt', { n:shift.artCups, tip:money(shift.artTips) }));
    $('route-receipt').hidden = !shift?.route;
    if (shift?.route) write($('route-receipt'), t('route_' + shift.route) + ' · ' + shift.progress + '/' + shift.goal + (closed ? ' · ' + t('grant') + ' ' + money(shift.grant) : ' · ' + t('goal_' + shift.route, { n: shift.goal })));
    if (ready || closed) renderMenu(ready);
    $('intro-cover').hidden = !ready; $('results').hidden = !closed; $('upgrade-panel').hidden = !closed;
    $('close-day').hidden = state !== 'paused'; $('new-shop').hidden = ready && game.profile.day === 1 && game.profile.cash === E.CONFIG.startingCash;
    write($('ticket-day'), t('day', { n: game.profile.day }));
    $('overlay-eyebrow').hidden = !closed;
    write($('overlay-eyebrow'), t('closedKicker'));
    write($('overlay-title'), t(closed ? 'closedTitle' : ready ? 'name' : 'pausedTitle'));
    write($('overlay-description'), t(closed ? 'closedDescription' : ready ? 'firstCup' : 'pausedDescription', { n: game.shift?.served || 0, missed: game.shift?.missed || 0 }));
    write($('start'), t(closed ? 'nextDay' : ready ? 'startDay' : 'resume', { n: closed ? game.profile.day + 1 : game.profile.day }));
    if (closed) {
      const s = game.shift;
      const stats = [['sales', money(s.revenue)], ['tips', money(s.tips)], ['cost', money(s.cost + s.delivery)], ['profit', money(s.revenue + s.tips + s.grant - s.cost - s.delivery)], ['mistakes', s.mistakes], ['waste', s.waste]];
      $('results').replaceChildren(...stats.map(([key, value]) => { const div = document.createElement('div'), strong = document.createElement('strong'), label = document.createElement('span'); div.className = key; strong.textContent = value; label.textContent = t(key); div.append(strong, label); return div; }));
      write($('upgrade-wallet'), money(game.profile.cash));
      $('upgrades').replaceChildren(...Object.entries(E.UPGRADES).map(([key, price]) => {
        const button = document.createElement('button'), name = document.createElement('strong'), description = document.createElement('small'), cost = document.createElement('span');
        button.className = 'upgrade'; button.id = 'upgrade-' + key; name.textContent = t(key); description.textContent = t(key + 'Description'); cost.textContent = game.profile.upgrades[key] ? t('owned') : money(price);
        button.disabled = game.profile.upgrades[key] || game.profile.cash < price;
        button.append(name, description, cost); button.addEventListener('click', () => { if (game.buy(key)) { save(); render(); } }); return button;
      }));
    }
    if (stateChanged) $('start').focus({ preventScroll: true });
  }
  function render() {
    const languageChanged = renderedLanguage !== BooplandI18n.language; renderedLanguage = BooplandI18n.language;
    if (languageChanged) studio.labels();
    studio.clock();
    const s = game.shift, cup = s?.cup, selected = game.selected;
    const recipe = selected ? E.RECIPES[selected.recipe] : null;
    const machine = game.machineOrder;
    write($('bench-menu'), recipe ? t('houseSpecial', { drink: t(game.profile.special) }) : t('benchNote'));
    write($('day'), t('day', { n: game.profile.day })); write($('day-progress'), t('progress', { n: s?.served || 0, total: s?.target || game.target }));
    write($('revenue'), money((s?.revenue || 0) + (s?.tips || 0))); write($('cost'), money((s?.cost || 0) + (s?.delivery || 0))); write($('wallet'), money(game.profile.cash));
    write($('queue-note'), t('queue', { n: s?.orders.length || 0, total: (s?.target || game.target) - (s?.arrived || 0) }));
    disable($('pause'), game.state !== 'playing'); attribute($('pause'), 'aria-label', t(game.paused ? 'resume' : 'pause'));
    attribute($('pause'), 'title', $('pause').getAttribute('aria-label'));
    write($('pause'), 'Ⅱ');
    renderOrders();
    const parked = (s?.orders || []).filter(order => order.parked);
    const signature = JSON.stringify([selected?.id, cup?.parts, cup?.foam, machine?.id, parked.map(o => [o.id, o.parked.parts, o.parked.foam]), game.profile.book]);
    if (signature !== artSignature) {
      $('counter-art').innerHTML = art.counter(cup, selected?.id, parked, !!machine);
      meterParts.dial = $('dial-hand');
      meterParts.fill = $('counter-art').querySelector('.filling');
      $('keepsakes').innerHTML = art.keepsakes(game.profile.book);
      artSignature = signature;
    }
    const cupStage = !cup ? 'empty' : cup.rejected ? 'rejected' : cup.parts.includes('lid') ? 'ready' : cup.extracting ? 'extracting' : 'making';
    const problem = game.problem(selected), bad = !!problem, canPour = game.canPour;
    hide($('pour'), !canPour);
    hide($('cup-state'), canPour);
    const stage = !cup && !selected ? t('chooseOrder') : t(compact.matches ? 'cup_' + cupStage : cupStage + 'Cup');
    write($('cup-state'), bad ? '△ ' + t('discard') : (cup?.foam ? '✿ ' + cup.foam.score + '% · ' : '') + stage);
    $('cup-state').classList.toggle('warning', !!bad);
    $('discard').classList.toggle('remake', !!bad);
    write($('cup-parts'), cup ? cup.parts.map(item => t(item)).join(' · ') : '');
    renderMeter(machine, true);
    const nextItem = !bad && recipe?.parts.find(item => !cup?.parts.includes(item));
    const rs = [recipe?.id, game.profile.special, cup?.parts.join(','), cup?.extracting, cup?.quality].join(':');
    if (recipeSignature !== rs || languageChanged) {
      recipeSignature = rs;
      write($('recipe-name'), recipe ? t(recipe.id) : t('houseSpecial', { drink: t(game.profile.special) }));
      $('recipe-steps').classList.toggle('preview', !recipe);
      if (!recipe) $('recipe-steps').innerHTML = art.icon(game.profile.special);
      else $('recipe-steps').replaceChildren(...recipe.parts.map(item => {
        const step = document.createElement('span');
        const brewing = item === 'espresso' && cup?.extracting;
        const failed = problem?.item === item;
        step.className = brewing ? 'brewing' : failed ? 'failed' : cup?.parts.includes(item) ? 'done' : item === nextItem ? 'next' : '';
        step.textContent = t(item);
        return step;
      }));
    }
    write($('recipe-price'), recipe ? money(recipe.price) : '');
    write($('job'), s?.route ? t('route_' + s.route) + ' ' + s.progress + '/' + s.goal : '');
    for (const view of ingredientViews) {
      const running = view.item === 'espresso' && (machine || cup?.extracting);
      disable(view.button, !game.active || (!running && (!selected || (view.item === 'cup' ? !!cup || game.cupsInUse >= 2 : !cup || cup.extracting || cup.parts.includes('lid') || cup.parts.includes(view.item)) || !s.stock[view.item])));
      view.button.classList.toggle('running', !!running); view.button.classList.toggle('taken', !!cup?.parts.includes(view.item));
      view.button.classList.toggle('wrong-part', problem?.kind === 'extra' && problem.item === view.item);
      view.button.classList.toggle('next-item', !view.button.disabled && !running && view.item === nextItem);
      const action = t(running ? 'stopExtraction' : view.item === 'espresso' ? 'startExtraction' : 'action_' + view.item) + (running && machine ? ' #' + machine.id : '');
      const stock = running ? t('stopHint') : t('stock', { n: s?.stock[view.item] || 0 });
      write(view.label, compact.matches && view.item !== 'espresso' ? t(view.item) : action);
      write(view.stock, compact.matches && !running ? '×' + (s?.stock[view.item] || 0) : stock);
      attribute(view.button, 'aria-label', action + ' · ' + stock);
    }
    disable($('serve'), !game.active || !selected || !cup?.parts.includes('lid') || cup.rejected);
    disable($('discard'), !game.active || !cup); disable($('restock'), !game.active || Object.values(s?.stock || {}).every(n => n >= 4));
    disable($('call-guest'), !game.canCall);
    write(callLabel, t('callGuest', { seconds: E.EXPRESS.patience / 1000 + (game.profile.upgrades.seats ? 25 : 0), bonus: money(E.EXPRESS.tip) }));
    const values = { ...message.values }; if (values.item) values.item = t(values.item); if (values.earned !== undefined) values.earned = money(values.earned); if (values.tip !== undefined) values.tip = money(values.tip);
    const full = selected && !cup && parked.length === 2;
    let hint = t(message.key, values);
    if (full) hint = t('msg_benchFull');
    else if (machine && message.key === 'msg_extracting') hint = t('steer');
    else if (canPour && !message.warning) hint = t('pourHint');
    else if (bad && !cup.rejected && !machine) hint = t('msg_' + problem.kind, problem.item ? {item:t(problem.item)} : {});
    write($('message'), hint);
    $('message').classList.toggle('warning', !!(full || bad || message.warning));
    write($('save-status'), t(storageOK ? 'saved' : 'memoryOnly')); write($('overlay-save'), t(storageOK ? 'saved' : 'memoryOnly'));
    $('overlay-save').classList.toggle('warning', !storageOK);
    renderOverlay(languageChanged);
    wake();
  }
  function renderMeter(machine, refresh) {
    const order = machine || game.selected, cup = game.cupFor(order) || game.shift?.cup;
    const value = cup?.extraction || 0, [low,high] = game.zone, band = game.shotBand(order);
    const green = value >= low && value <= high, gold = !!band && value >= band[0] && value <= band[1];
    // Paint the pump and pointer from the very same simulation sample as Stop.
    $('needle').style.left = value + '%';
    if (meterParts.dial) meterParts.dial.setAttribute('transform', 'rotate(' + (value*2.7-135) + ' 68.6 68.7)');
    if (meterParts.fill) meterParts.fill.setAttribute('transform', 'translate(0 ' + 23*Math.max(0,1-value/low) + ')');
    attribute($('meter'), 'aria-valuenow', Math.round(value));
    const rate = flow();
    write($('extraction-label'), (rate === 1 ? t('extraction') : '×' + rate.toFixed(1)) + (machine ? ' · #' + machine.id : ''));
    write($('extraction-value'), (gold ? '★ ' : green ? '✓ ' : '') + value.toFixed(1) + '%');
    pump.classList.toggle('in-zone', !!machine && green);
    pump.classList.toggle('in-gold', !!machine && gold);
    if (!refresh) return;
    $('safe-zone').style.left = low + '%'; $('safe-zone').style.width = high-low + '%';
    hide($('bonus-zone'), !band);
    let tip = t('extractionHint', { low, high });
    if (band) {
      $('bonus-zone').style.left = band[0] + '%';
      $('bonus-zone').style.width = (band[1]-band[0]) + '%';
      tip = t('bonusHint', { band:band.join('–'), bonus:money(game.shotBonus(E.RECIPES[order.recipe])) });
    }
    if (cup?.quality) tip = gold && cup.quality === 'good' ? t('signatureShot') : t('quality_' + cup.quality);
    write($('extraction-tip'), tip);
    $('extraction-tip').classList.toggle('warning', !!cup?.quality && !green);
  }
  function pause(value = true) {
    if (value && game.state === 'playing') studio.suspend();
    valve=null; game.pause(value); lastFrame = 0; save(true); render();
    if (game.active) studio.resume();
  }
  $('start').addEventListener('click', () => {
    if (game.state === 'closed') game.nextDay();
    else if (game.state === 'ready') game.start();
    else game.pause(false);
    const cup = game.shift.cup;
    if (game.machineOrder) notify('msg_extracting');
    else if (cup?.rejected) notify('msg_remake', {}, true);
    else if (cup?.parts.includes('lid')) notify('msg_lidded');
    else notify(game.selected ? 'msg_accepted' : 'welcome');
    lastFrame = 0;
    save();
    render();
    studio.resume();
  });
  $('pause').addEventListener('click', () => pause(!game.paused));
  $('call-guest').addEventListener('click', () => perform(() => game.callGuest()));
  $('discard').addEventListener('click', () => perform(() => game.discard())); $('serve').addEventListener('click', () => perform(() => game.serve())); $('restock').addEventListener('click', () => perform(() => game.restock()));
  $('help').addEventListener('click', () => { pause(); $('help-dialog').showModal(); });
  for (const id of ['help-close', 'help-done']) $(id).addEventListener('click', () => $('help-dialog').close());
  let pending = null;
  function confirm(kind, action) { pending = action; write($('confirm-title'), t(kind)); write($('confirm-description'), t(kind + 'Confirm')); $('confirm-dialog').showModal(); }
  $('new-shop').addEventListener('click', () => confirm('newShop', () => { game = new E.Game(); notify('welcome'); }));
  $('close-day').addEventListener('click', () => confirm('closeDay', () => { game.close(); }));
  $('confirm-cancel').addEventListener('click', () => $('confirm-dialog').close());
  $('confirm-ok').addEventListener('click', () => { pending?.(); pending = null; $('confirm-dialog').close(); save(); render(); });
  $('confirm-dialog').addEventListener('close', () => { pending = null; });
  window.addEventListener('keydown', event => {
    if ($('studio').open || $('help-dialog').open || $('confirm-dialog').open || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key === 'p' || key === 'escape') { event.preventDefault(); pause(!game.paused); return; }
    if (!game.active) return;
    if((key==='z'||key==='c')&&game.machineOrder&&valve?.id==null){
      event.preventDefault();valve={order:game.machineOrder,key:event.code,rate:key==='z' ? .5 : 1.5};
    } else if (/^[1-7]$/.test(key)) { event.preventDefault(); ingredientViews[Number(key) - 1].button.click(); }
    else if (['q', 'w', 'e'].includes(key)) { event.preventDefault(); orderViews[['q', 'w', 'e'].indexOf(key)].button.click(); }
    else if (key === 's') { event.preventDefault(); $('serve').click(); }
    else if (key === 'f' && game.canPour) { event.preventDefault(); $('pour').click(); }
    else if (key === 'x') { event.preventDefault(); $('discard').click(); }
    else if (key === 'enter' && event.target === document.body) { event.preventDefault(); $('serve').click(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('blur', () => pause()); window.addEventListener('pagehide', () => pause());
  window.addEventListener('boopland:languagechange', render);
  compact.addEventListener('change', render);
  let framePending = false;
  function wake() {
    if (game.active && !framePending) { framePending = true; requestAnimationFrame(frame); }
  }
  function frame(now) {
    const playing = game.active;
    if (lastFrame && playing) {
      const pair = game.shift.pair;
      const events = game.tick(Math.min(250, now - lastFrame),flow());
      if(valve&&valve.order!==game.machineOrder)valve=null;
      // Arrival messages never replace a useful recipe/error message.
      for (const event of events) if (event.event !== 'arrived') notify('msg_' + event.event, event, !event.ok || event.event === 'bitter');
      if (game.state === 'closed' || now - savedAt > 1500) { save(true); savedAt = now; }
      if (events.length || pair !== game.shift.pair || !game.active) render();
      else {
        const machine = game.machineOrder;
        if (machine) renderMeter(machine, false);
        if (now - lastRender >= 100) { renderOrders(); studio.clock(); lastRender = now; }
      }
    }
    lastFrame = now;
    framePending = false;
    wake();
  }
  render();
})();
