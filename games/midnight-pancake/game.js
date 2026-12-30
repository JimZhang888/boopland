(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const E = window.MidnightPancake, art = window.PancakeArt;
  const $ = id => document.getElementById(id);
  const t = (key, values) => BooplandI18n.t('pancake.' + key, values);
  const N = window.PancakeNights;
  if (!E || !N || !art || !window.BooplandI18n) return; // the shared loader handles retry
  const nightKey = 'boopland-midnight-pancake-nights-v1';
  let game = new E.Game(), screen = '', profile = N.fresh(), history = [], current = null;
  let plan, pendingTime = 0, savedAt = 0;
  const campaign = () => game instanceof N.Shift;
  const stateOf = () => screen || (game.paused ? 'paused' : game.state);
  const night = p => t('night', {n:p.night+1});
  const goal = config => t('goal', {q:config.quota, p:config.target});
  function store() {
    const data = {v:1, turns:current ? history.concat(current.snapshot()) : history};
    try { pageStorage().setItem(nightKey, JSON.stringify(data)); storageOK = true; }
    catch { storageOK = false; }
  }
  const shell = $('shell'), overlay = $('overlay'), help = $('help-dialog');
  const storageKey = 'boopland-midnight-pancake-best-v1';
  let best = 0, storageOK = true, newBest = false;
  let frame = 0, lastTime = 0, sound = false, audio = null;
  let message = { key: 'pourTip', values: {}, kind: '', until: Infinity };
  let overlayState = '', renderedLanguage = '', orderSignatures = ['', '', ''];
  const write = (node, value) => { const next = String(value); if (node.textContent !== next) node.textContent = next; };
  try {
    const score = pageStorage().getItem(storageKey);
    if (score) try { best = E.cleanBest(JSON.parse(score)); } catch { best = 0; }
  } catch { storageOK = false; }
  try {
    const ledger = pageStorage().getItem(nightKey);
    if (ledger) try { ({profile,history,current} = N.restore(JSON.parse(ledger))); }
    catch { profile = N.fresh(); history = []; current = null; }
  } catch { storageOK = false; }

  const pans = Array.from({ length: 2 }, (_, index) => {
    const button = document.createElement('button');
    button.className = 'pan'; button.dataset.stage = 'empty';
    button.innerHTML = '<span class="pan-number"><b>' + (index + 1).toString().padStart(2, '0') + '</b><span class="pan-name"></span><i class="selected-dot"></i></span>' + art.pan() + '<span class="pan-status"></span><span class="heat-track" aria-hidden="true"><i class="heat-safe"></i><i class="heat-fill"></i><i class="heat-pin"></i></span>';
    button.addEventListener('click', () => selectPan(index));
    $('pans').append(button);
    return { button, name: button.querySelector('.pan-name'), status: button.querySelector('.pan-status'), fill: button.querySelector('.heat-fill'), pin: button.querySelector('.heat-pin'), toppings: [...button.querySelectorAll('.topping')] };
  });
  const orders = Array.from({ length: 3 }, (_, index) => {
    const button = document.createElement('button'); button.className = 'order waiting';
    button.addEventListener('click', () => perform(() => input('serve', index)));
    $('orders').append(button); return { button };
  });
  const ingredients = E.INGREDIENTS.map((name, index) => {
    const button = document.createElement('button'); button.className = 'ingredient';
    button.innerHTML = '<kbd aria-hidden="true">' + 'QWERT'[index] + '</kbd>' + art.ingredient(index) + '<span class="ingredient-name"></span><span class="check" aria-hidden="true">✓</span>';
    button.addEventListener('click', () => perform(() => input('ingredient', index)));
    $('ingredients').append(button); return { button, label: button.querySelector('.ingredient-name'), name };
  });

  function beep(event) {
    if (!sound || document.hidden || game.paused || help.open) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const notes = { pour: [240, 300], flip: [410], perfectFlip: [440, 660], ingredient: [520], wrap: [330, 440], serve: [520, 660, 780], burn: [150, 110], wrongOrder: [220, 180], leave: [200], ready: [580], finish: [440, 550, 660], start: [330, 440, 550], toggle: [500] }[event];
      if (!notes) return;
      notes.forEach((frequency, i) => {
        const oscillator = audio.createOscillator(), gain = audio.createGain(), at = audio.currentTime + i * .075;
        oscillator.type = 'sine'; oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(.045, at + .012); gain.gain.exponentialRampToValueAtTime(.001, at + .14);
        oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(at); oscillator.stop(at + .16);
        oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      });
    } catch { sound = false; }
  }
  function stopSound() { if (audio?.state === 'running') audio.suspend().catch(() => {}); }
  function notify(key, values = {}, kind = '', duration = 4200) {
    message = { key, values, kind, until: game.elapsed + duration };
    $('message').className = kind;
    // Restart the small feedback motion without replacing the live region.
    $('message').classList.remove('pop');
    if (typeof $('message').animate === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('message').animate([{ opacity: .4, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 220 });
    }
  }
  function input(name, arg) {
    return campaign() ? game.input(name, arg) : game[name](arg);
  }
  function selectPan(index) { if (input('select',index) === true) render(); }
  function flourish(result) {
    const guest = orders[result.slot]?.button;
    const pan = pans[game.selected].button;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (guest && result.event === 'serve') {
      const bubble = document.createElement('span');
      bubble.className = 'reward';
      bubble.textContent = (result.seal ? '★ ' : '✓ ') + '+¥' + result.earned;
      guest.append(bubble);
      bubble.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,offset:.2},
        {opacity:1,offset:.75},{opacity:0,transform:'translateY(-15px)'}],{duration:1250}).onfinish = () => bubble.remove();
    } else if (!result.ok) {
      pan.animate([{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'translateX(0)'}],{duration:210});
    }
  }
  function perform(command) {
    if (!game.active || help.open) return;
    const result = command();
    const key = {
      splitHeat: 'heatHint', pour: 'msgPour', perfectFlip: 'msgPerfectFlip', flip: 'msgFlip', wrap: 'msgWrap', serve: 'msgServe',
      wrongOrder: 'msgWrongOrder', needEgg: 'msgNeedEgg', discard: 'msgDiscard', tooEarly: 'msgTooEarly',
      needPair:'needPair', wrapFirst: 'msgWrapFirst', chooseGuest: 'wrappedTip', flipFirst: 'frontTip'
    }[result.event];
    if (game.sharing && result.event === 'pour' && !result.refill) notify('heatHint');
    else if (key) notify(key, result, result.ok ? 'positive' : 'warning');
    if (result.refill) notify('refill', {}, 'warning');
    if (result.ok || result.event === 'wrongOrder') beep(result.event);
    if (campaign() && game.state === 'finished') return settle();
    render();
    flourish(result);
  }
  function status(pan) {
    if (pan.stage === 'front') return pan.heat >= E.FRONT_BURN - 1800 ? 'danger' : pan.heat > E.FRONT_PERFECT ? 'lateFlip' : pan.heat >= E.FRONT_READY ? 'frontReady' : 'frontCooking';
    if (pan.stage === 'back') return pan.heat >= E.BACK_BURN - 3000 ? 'danger' : pan.heat >= E.BACK_READY ? 'backReady' : 'backCooking';
    return pan.stage;
  }
  function tip() { return { empty: 'pourTip', front: 'frontTip', back: 'backTip', wrapped: 'wrappedTip', burnt: 'burntTip' }[game.pan.stage]; }
  function attribute(node, key, value) {
    if (node.getAttribute(key) !== String(value)) node.setAttribute(key, value);
  }
  function disable(node, value) {
    if (node.disabled !== !!value) node.disabled = !!value;
  }
  function renderOrders(languageChanged) {
    orders.forEach((view, slot) => {
      const order = game.orders[slot];
      const signature = order ? order.id + ':' + order.mask + ':' + order.type + ':' + order.second : 'empty';
      if (signature !== orderSignatures[slot] || languageChanged) {
        orderSignatures[slot] = signature;
        if (!order) {
          view.button.innerHTML = '<span class="waiting-note"><svg viewBox="0 0 60 40" aria-hidden="true"><path d="M9 32h43M17 32V21h27v11M21 21V10h18v11M24 10V6h12v4m-9 27h8"/><path d="m7 11 3-3m40 4 3 3"/></svg><span></span></span>';
          write(view.button.querySelector('.waiting-note span'), t('arriving'));
          attribute(view.button, 'aria-label', t('arriving'));
        } else {
          view.button.innerHTML = '<span class="guest-row"><span class="guest-avatar">' + art.guest(order.face) + '</span><span class="guest-info"><b></b><small></small></span><span class="wait-time"></span></span><span class="recipe"></span><span class="patience" aria-hidden="true"><i></i></span>';
          view.guest = view.button.querySelector('.guest-info b'); view.ticket = view.button.querySelector('.guest-info small');
          view.wait = view.button.querySelector('.wait-time'); view.patience = view.button.querySelector('.patience i');
          const recipe = view.button.querySelector('.recipe');
          view.button.dataset.type = order.type || '';
          for (const mask of [order.mask, order.second].filter(Boolean)) {
            const group = document.createElement('span');
            group.className = 'portion';
            group.dataset.mask = mask;
            E.INGREDIENTS.forEach((name, index) => {
              if (!(mask & (1 << index))) return;
              const item = document.createElement('span'); item.className = 'recipe-item';
              item.dataset.bit = 1 << index;
              item.innerHTML = art.ingredient(index) + '<span></span>'; write(item.lastElementChild, t(name));
              item.title = t(name); group.append(item);
            });
            recipe.append(group);
          }
          view.groups = Array.from(recipe.children); view.progress = null;
          write(view.guest, t('guest' + order.face));
        }
      }
      disable(view.button, !game.active || !order);
      view.button.classList.toggle('waiting', !order);
      const matches = Boolean(order && (order.second ? game.pairReady(order) :
        game.pan.stage === 'wrapped' && order.mask === game.pan.ingredients));
      view.button.classList.toggle('can-serve', matches && game.active);
      view.button.classList.toggle('urgent', Boolean(order && order.patience / order.total < .25));
      if (!order) {
        const exhausted = campaign() && game.nextId > game.config.tickets.length;
        const label = t(exhausted ? 'noMore' : 'arriving');
        write(view.button.querySelector('.waiting-note span'),label);
        attribute(view.button, 'aria-label', label);
        return;
      }
      const seconds = Math.max(0, Math.ceil(order.patience / 1000));
      const progress = game.pans.map(p => p.stage + p.ingredients).join('/') + game.selected;
      if (progress !== view.progress || languageChanged) {
        for (const group of view.groups) {
          const mask = Number(group.dataset.mask);
          const done = order.second && game.pans.some(p => p.stage==='wrapped' && p.ingredients===mask);
          group.classList.toggle('packed', Boolean(done));
          for (const item of group.children) item.classList.toggle('marked', Boolean(done ||
            (['back','wrapped'].includes(game.pan.stage) && (mask & game.pan.ingredients) === game.pan.ingredients &&
             (Number(item.dataset.bit) & game.pan.ingredients))));
        }
        view.progress = progress;
      }
      write(view.ticket, matches ? t('serveHere') : order.type ? t(order.type) : t('order', { n: order.id.toString().padStart(2, '0') }));
      write(view.wait, seconds + 's');
      view.patience.style.transform = 'scaleX(' + Math.max(0, order.patience / order.total) + ')';
      const label = t('orderLabel', { guest: t('guest' + order.face) + (order.type ? ' ' + t(order.type) : ''), items: [order.mask,order.second].filter(Boolean).map(mask => E.INGREDIENTS.filter((_, i) => mask & (1 << i)).map(name => t(name)).join(' · ')).join(' + '), seconds });
      attribute(view.button, 'aria-label', label);
    });
  }
  const toolButtons = Object.keys(N.gear).map(name => {
    const button = document.createElement('button');
    button.dataset.tool = name;
    button.innerHTML = art.tool(name) + '<span></span>';
    button.addEventListener('click', () => {
      plan.tool = plan.tool === name ? '' : name;
      renderPlan();
    });
    $('equipment').append(button);
    return button;
  });
  function renderPlan() {
    const config = N.nights[profile.night];
    if (!$('plan-face').childElementCount || $('plan-face').dataset.night !== String(profile.night)) {
      $('plan-face').innerHTML = art.guest([0,2,3,5,4][profile.night]);
      $('plan-face').dataset.night = String(profile.night);
    }
    const left = profile.bank - N.cost(plan) - N.toolCost(plan);
    write($('stock-label'), t('kits'));
    write($('quantity'), plan.quantity + ' / ' + config.portions);
    $('less').disabled = plan.quantity <= 0;
    $('more').disabled = plan.quantity >= config.portions + 3;
    for (const key of ['less','more']) $(key).setAttribute('aria-label', t('kits') + (key === 'less' ? ' −1' : ' +1'));
    for (const name of ['plain','rich']) {
      write($(name),t(name));
      $(name).setAttribute('aria-pressed',String(plan.rich === (name === 'rich')));
    }
    write($('supply'), t('supply'));
    for (const button of toolButtons) {
      const name = button.dataset.tool, owned = profile.tools.includes(name);
      write(button.lastElementChild, t(name) + (owned ? ' ✓' : ' · ¥' + N.gear[name]));
      button.setAttribute('aria-pressed', String(plan.tool === name || owned));
      button.disabled = owned || N.gear[name] > profile.bank;
    }
    write($('balance'),t('wallet',{b:profile.bank,c:N.cost(plan),u:N.toolCost(plan),r:left}));
    $('balance').classList.toggle('short',left < 0);
    $('start').disabled = !N.validPlan(profile,plan);
  }
  function stats(rows) {
    $('result-stats').hidden = false;
    $('result-stats').replaceChildren(...rows.map(([key, value]) => {
      const item = document.createElement('div'), number = document.createElement('strong'), label = document.createElement('span');
      number.textContent = value; label.textContent = t(key); item.append(number, label); return item;
    }));
  }
  function renderOverlay(languageChanged) {
    const state = stateOf();
    overlay.hidden = state === 'playing';
    $('play-area').inert = state !== 'playing';
    if (state === 'playing' || (state === overlayState && !languageChanged)) return;
    overlayState = state;
    const ready = state === 'ready', paused = state === 'paused', planning = state === 'plan';
    $('quick-guide').hidden = !ready;
    $('plan').hidden = !planning;
    $('result-stats').hidden = $('receipt').hidden = true;
    $('restart').hidden = !paused;
    $('start').disabled = false;
    const done = profile.night === N.nights.length;
    let kicker = t('introKicker'), title = t('name'), desc = t('introDescription');
    let primary, secondary = t('home'), foot = '';
    if (ready) {
      primary = done ? t('readEnd') : current ? t(current.paused ? 'resume' : 'againNight') + ' · ' + night(profile) :
        profile.night ? t('journey') + ' · ' + night(profile) : t('journey');
      secondary = t('classic');
      foot = t('best',{value:best});
    } else if (planning) {
      const n = profile.night + 1, config = N.nights[profile.night];
      kicker = night(profile) + ' / 5  ·  ' + config.seconds + 's  ·  ' + goal(config);
      title = t('night'+n);
      desc = t('brief'+n);
      primary = t('start');
      renderPlan();
    } else if (paused) {
      title = t('pausedTitle'); primary = t('resume');
      desc = campaign() ? t('brief'+(profile.night+1)) + ' ' + goal(game.config) : t('pausedDescription');
      write($('restart'),t(campaign() ? 'againNight' : 'restart'));
      kicker = campaign() ? night(profile) + ' · ' + t('stock',{n:game.stock}) : kicker;
    } else if (state === 'ending') {
      const end = N.ending(profile);
      kicker = t('journey') + ' · 5 / 5';
      title = t(end); desc = t(end+'End'); primary = t('reset');
      stats([['book','¥'+profile.bank],['served',profile.served],['stamps',profile.stamps+'/5']]);
      foot = t('ruleBooks');
    } else {
      const results = [['earnings', '¥' + game.coins], ['served', game.served], ['bestCombo', '×' + game.bestCombo], ['perfects', game.perfects], ['missed', game.missed], ['waste', game.waste]];
      if (campaign()) {
        kicker = night(game.profile) + ' · ' + goal(game.config);
        title = t(game.passed ? 'sold' : 'short');
        desc = t('net') + ' ¥' + game.profit + '  ·  ' + t('served') + ' ' + game.served +
          '  ·  ' + (game.stamped ? '★ ' : '') + t('stamps') + ' ' + profile.stamps + '/5';
        $('receipt').hidden = false;
        write($('receipt'),t('books',{c:N.cost(game.plan),e:game.refills*11,r:game.refunds*5,s:game.stock}) +
          (game.passed ? '\n' + t('total',{b:game.profile.bank,p:game.profit,u:N.toolCost(game.plan),r:profile.bank}) : ''));
        primary = t(done ? 'readEnd' : game.passed ? 'next' : 'againNight');
      } else {
        kicker = t('endKicker'); title = t('endTitle'); desc = t('endDescription',{count:game.served});
        primary = t('again'); foot = t(newBest ? 'newBest':'saved');
      }
      stats(results);
    }
    write($('overlay-kicker'), kicker);
    write($('overlay-title'), title);
    write($('overlay-description'), desc);
    write($('start'), primary); write($('other'), secondary);
    write($('overlay-foot'), storageOK ? foot : t('memoryOnly'));
    const card = overlay.querySelector('.overlay-card');
    if (!languageChanged) card.scrollTop = 0;
  }
  function render() {
    const language = BooplandI18n.language, languageChanged = language !== renderedLanguage;
    renderedLanguage = language;
    const state = stateOf();
    if (shell.dataset.state !== state) shell.dataset.state = state;
    write($('coins'), campaign() ? game.profit : game.coins);
    write($('money-label'),t(campaign()?'net':'earnings'));
    write($('served'), campaign() ? game.served + '/' + game.config.quota : game.served);
    write($('status-line'),campaign() ? night(game.profile) + ' · ' + t('stock',{n:game.stock}) + ' · ' + t('net') + ' ≥¥' + game.config.target : t('stallNote')); write($('combo'), '×' + game.combo);
    write($('phase'), t('phase' + game.phase)); write($('best'), campaign() ? '¥' + game.coins + ' − ¥' + game.expenses : t('best', { value: best }));
    const seconds = Math.ceil(game.remaining / 1000);
    write($('timer'), Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'));
    document.querySelector('.timer-stat').classList.toggle('urgent', seconds <= 15);
    $('combo-fill').style.width = (game.combo ? Math.max(0, 1 - (game.elapsed - game.lastServe) / E.COMBO_WINDOW) * 100 : 0) + '%';
    const heat = $('split-heat');
    heat.hidden = !game.sharing;
    disable(heat, !game.active);
    attribute(heat, 'aria-pressed', game.flame === game.selected);
    attribute(heat, 'title', t('heatGuide'));
    write(heat.lastElementChild, ['↔','←','→'][game.flame + 1]);
    pans.forEach((view, index) => {
      attribute(view.button, 'data-rate', game.heatRate(index));
      const pan = game.pans[index], statusKey = status(pan), isReady = ['frontReady', 'lateFlip', 'backReady', 'danger'].includes(statusKey);
      const ideal = (pan.stage === 'front' && pan.heat >= E.FRONT_READY && pan.heat <= E.FRONT_PERFECT) ||
        (pan.stage === 'back' && pan.perfect && pan.heat <= E.BACK_PERFECT) || (pan.stage === 'wrapped' && pan.perfect);
      attribute(view.button, 'data-ideal', String(ideal));
      attribute(view.button, 'data-stage', pan.stage); attribute(view.button, 'data-ready', String(isReady));
      attribute(view.button, 'data-danger', String(statusKey === 'danger'));
      view.button.classList.toggle('selected', index === game.selected);
      attribute(view.button, 'aria-pressed', String(index === game.selected));
      disable(view.button, !game.active);
      write(view.name, t('panNumber', { n: index + 1 })); write(view.status, (ideal && isReady ? '★ ' : '')+t(statusKey));
      attribute(view.button, 'aria-label', t('panLabel', { n: index + 1, status: t(statusKey) }) + (game.flame < 0 ? '' : ' ×' + game.heatRate(index)));
      const percent = pan.stage === 'burnt' ? 100 : Math.min(100, pan.heat / (pan.stage === 'front' ? E.FRONT_BURN : E.BACK_BURN) * 100);
      view.fill.style.width = percent + '%'; view.pin.style.left = 'calc(' + percent + '% - 1px)';
      view.toppings.forEach(node => {
        const ingredientIndex = Number([...node.classList].find(c => /^topping-\d$/.test(c)).slice(-1));
        node.classList.toggle('is-added', Boolean(pan.ingredients & (1 << ingredientIndex)));
      });
    });
    renderOrders(languageChanged);
    ingredients.forEach((view, index) => {
      write(view.label, t(view.name)); disable(view.button, !game.active || game.pan.stage !== 'back');
      const added = Boolean(game.pan.ingredients & (1 << index));
      view.button.classList.toggle('added', added); attribute(view.button, 'aria-pressed', String(added));
      attribute(view.button, 'aria-label', t(view.name));
    });
    const pan = game.pan;
    const actionKey = { empty: 'pour', front: 'flip', back: 'wrap', wrapped: 'chooseGuest', burnt: 'clear' }[pan.stage];
    write($('action-label'), t(actionKey));
    disable($('action'), !game.active || pan.stage === 'wrapped' || (pan.stage === 'front' && pan.heat < E.FRONT_READY) || (pan.stage === 'back' && pan.heat < E.BACK_READY));
    disable($('discard'), !game.active || pan.stage === 'empty');
    write($('prep-tip'), t(tip())); write($('selected-pan'), t('panNumber', { n: game.selected + 1 }));
    if (game.elapsed >= message.until) message = { key: tip(), values: {}, kind: '', until: game.elapsed + 2500 };
    write($('message'), t(message.key, message.values)); if ($('message').className !== message.kind) $('message').className = message.kind;
    disable($('pause'), game.state !== 'playing'); attribute($('pause'), 'aria-label', t(game.paused ? 'resume' : 'pause'));
    attribute($('pause-mark'), 'd', game.paused ? 'm8 5 11 7-11 7Z' : 'M8 5v14M16 5v14');
    attribute($('sound'), 'aria-pressed', String(sound)); attribute($('sound'), 'aria-label', t(sound ? 'soundOff' : 'soundOn'));
    attribute($('sound-mark'), 'd', sound ? 'M17 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14' : 'm17 9 5 6m0-6-5 6');
    renderOverlay(languageChanged);
  }
  function saveResult() {
    newBest = game.coins > best;
    if (newBest) {
      best = game.coins;
      try { pageStorage().setItem(storageKey, JSON.stringify(best)); storageOK = true; } catch { storageOK = false; }
    }
  }
  function settle() {
    stopLoop();
    if (game.passed) {
      profile = game.next;
      history.push(game.snapshot());
      current = null;
    }
    store();
    beep('finish');
    render();
    $('start').focus({preventScroll:true});
  }
  function tick(now) {
    frame = 0;
    if (!game.active || document.hidden || help.open) return;
    const dt = lastTime ? Math.min(160, Math.max(0, now - lastTime)) : 0;
    lastTime = now;
    const events = [];
    if (campaign()) {
      pendingTime += dt;
      while (pendingTime >= 50 && game.active) {
        events.push(...game.step());
        pendingTime -= 50;
      }
      if (!game.active) return settle();
      if (game.elapsed >= savedAt + 2000) { store(); savedAt = game.elapsed; }
    } else events.push(...game.tick(dt));
    for (const event of events) {
      if (event.event === 'burn') notify('msgBurn', { n: event.pan + 1 }, 'warning');
      if (event.event === 'leave') notify('msgLeave', {}, 'warning');
      if (event.event === 'rush' && !campaign()) notify('msgRush', {}, 'positive', 5000);
      if (event.event === 'finish') saveResult();
      beep(event.event);
    }
    if (!campaign() || events.length || pendingTime < dt) render();
    if (game.active) frame = requestAnimationFrame(tick);
    else { lastTime = 0; $('start').focus({ preventScroll: true }); }
  }
  function stopLoop() { cancelAnimationFrame(frame); frame = 0; lastTime = 0; }
  function run() { if (!frame && game.active && !document.hidden && !help.open) { lastTime = 0; frame = requestAnimationFrame(tick); } }
  function resetDisplay() {
    stopLoop(); newBest = false; overlayState = ''; orderSignatures = ['', '', ''];
    savedAt = pendingTime = 0;
  }
  function show(mode) {
    resetDisplay(); screen = mode; game = new E.Game();
    if (mode === 'plan') plan = N.suggest(profile);
    render();
    overlay.querySelector('.overlay-card').focus({preventScroll:true});
  }
  function start(classic) {
    resetDisplay(); screen = '';
    if (classic) { game = new E.Game(); game.start(); }
    else { current = game = new N.Shift(profile,plan); store(); }
    notify('pourTip', {}, '', 6000); beep('start'); render(); run(); $('action').focus({ preventScroll: true });
  }
  function replan() {
    current = null; store(); show('plan');
  }
  function proceed() {
    switch (stateOf()) {
      case 'ready':
        if (profile.night === N.nights.length) return show('ending');
        if (!current || !current.paused) return replan();
        resetDisplay(); game = current; screen = '';
        notify(tip()); return pause(false);
      case 'paused': return pause(false);
      case 'plan': if (N.validPlan(profile,plan)) start(false); return;
      case 'ending': history = []; profile = N.fresh(); return replan();
      case 'finished':
        if (!campaign()) return start(true);
        if (profile.night === N.nights.length) return show('ending');
        return replan();
    }
  }
  function pause(value, focus = true) {
    if (game.state !== 'playing') return;
    game.pause(value); stopLoop(); if (value) { stopSound(); if (campaign()) store(); }
    overlayState = ''; render();
    if (value && focus && !help.open) $('start').focus({ preventScroll: true });
    if (!value) { run(); $('action').focus({ preventScroll: true }); }
  }
  $('split-heat').addEventListener('click', () => perform(() => input('shiftHeat')));
  $('action').addEventListener('click', () => perform(() => input('action')));
  $('discard').addEventListener('click', () => perform(() => input('discard')));
  $('start').addEventListener('click', proceed);
  $('other').addEventListener('click', () => stateOf() === 'ready' ? start(true) : show(''));
  $('restart').addEventListener('click', () => campaign() ? replan() : start(true));
  for (const key of ['less','more','plain','rich']) $(key).addEventListener('click', () => {
    if (key === 'less' || key === 'more') plan.quantity += key === 'more' ? 1 : -1;
    else plan.rich = key === 'rich';
    renderPlan();
  });
  $('pause').addEventListener('click', () => pause(!game.paused));
  $('sound').addEventListener('click', () => { sound = !sound; if (sound) beep('toggle'); else stopSound(); render(); });
  $('help').addEventListener('click', () => { pause(true, false); stopSound(); help.showModal(); help.scrollTop = 0; });
  $('close-help').addEventListener('click', () => help.close());
  $('help-done').addEventListener('click', () => help.close());
  help.addEventListener('close', () => { render(); if (game.paused) $('start').focus({ preventScroll: true }); });
  document.addEventListener('keydown', event => {
    if (help.open || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input,textarea,select')) return;
    if (event.code === 'KeyP' || event.code === 'Escape') { if (game.state === 'playing') { event.preventDefault(); pause(!game.paused); } return; }
    if (!game.active) return;
    if (event.code === 'Space') {
      if (event.target.closest('button,a') && !event.target.closest('#play-area')) return;
      event.preventDefault(); perform(() => input('action'));
    }
    if (event.code === 'Digit1' || event.code === 'Digit2') { event.preventDefault(); selectPan(Number(event.code.slice(-1)) - 1); }
    const ingredient = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT'].indexOf(event.code);
    if (ingredient >= 0) { event.preventDefault(); perform(() => input('ingredient', ingredient)); }
    const customer = ['Digit7', 'Digit8', 'Digit9'].indexOf(event.code);
    if (customer >= 0) { event.preventDefault(); perform(() => input('serve', customer)); }
    if (event.code === 'KeyF') { event.preventDefault(); perform(() => input('shiftHeat')); }
    if (event.code === 'KeyX') { event.preventDefault(); perform(() => input('discard')); }
  });
  window.addEventListener('blur', () => { if (game.active) pause(true, false); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(true, false); stopLoop(); stopSound(); } });
  window.addEventListener('pagehide', () => { pause(true, false); stopLoop(); stopSound(); });
  window.addEventListener('pageshow', () => { render(); run(); });
  window.addEventListener('boopland:languagechange', () => { document.title = t('pageTitle'); render(); });
  document.title = t('pageTitle'); render();
})();
