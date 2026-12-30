(() => {
  'use strict';

  const engine = RabbitMerge, art = RabbitArt, i18n = BooplandI18n;
  const t = (key, values) => i18n.t(`rabbitMerge.${key}`, values);
  const get = id => document.getElementById(id);
  const routes = RabbitRoutes, journal = RabbitJournal;
  const game = engine.createGame();
  const content = get('content');
  let history = [], selection = game.route, from = '', cursor = 0, species = 0, memory = false;
  function readJSON(key) {
    try { return JSON.parse(read(key)); } catch { return null; }
  }
  if (!window.BooplandProgress) return;
  const runKey = 'boopland-rabbit-merge-run';
  const runStore = window.BooplandProgress();
  const albumStore = window.BooplandProgress({merge(next, other, before) {
    const latest = journal.profile(other), prior = journal.profile(before);
    // Count only the new drops and merges from this tab.
    next.counts = next.counts.map((n, i) => Math.min(999999999, latest.counts[i] + Math.max(0, n - prior.counts[i])));
    for (const field of ['best', 'daily']) {
      for (const [id, score] of Object.entries(latest[field])) next[field][id] = Math.max(next[field][id] || 0, score);
    }
    for (const [id, drops] of Object.entries(latest.clears)) next.clears[id] = Math.min(next.clears[id] || Infinity, drops);
    next.daily = journal.profile(next).daily;
  }});
  function storageFor(key) {
    return window.BooplandFeed?.storage ?? (key === 'run' ? runStore : key === 'journal' ? albumStore : window.BooplandStorage ?? localStorage);
  }
  const stats = journal.profile(readJSON('journal'), Number(read('best')));
  const recovered = journal.restore(readJSON('run'));
  const pastDaily = () => game.route.id === 'daily' && game.route.day !== routes.dateKey();
  function checkpoint(passive = false) {
    if (passive && (!game.drops || game.mode === 'over')) return;
    try { if ((passive || pastDaily()) && !window.BooplandFeed && !runStore.canCheckpoint(runKey)) return; }
    catch { memory = true; return; }
    if (!game.drops || game.mode === 'over') save('run', 'null');
    else save('run', JSON.stringify({ ...journal.snapshot(game, history), aim }));
  }
  function personalBest(route) {
    return (route.id === 'daily' ? stats.daily[route.day] : stats.best[route.id]) || 0;
  }
  function record() {
    const { id, day } = game.route;
    if (game.score > personalBest(game.route)) {
      if (id === 'daily') stats.daily[day] = game.score;
      else stats.best[id] = game.score;
      if (id === 'free0' && Number(read('best')) < game.score) save('best', game.score);
    }
    if (game.end === 'won') stats.clears[id] = Math.min(game.drops, stats.clears[id] || Infinity);
    save('journal', JSON.stringify(stats));
  }
  const field = get('field'), ctx = field.getContext('2d');
  const stage = get('stage'), score = get('score'), bestScore = get('best');
  const dropButton = get('drop'), soundButton = get('sound'), next = get('next-rabbit');
  const recipe = get('recipe'), status = get('status');
  const panel = get('panel'), action = get('panel-action'), restart = get('restart');
  const growth = Array.from({ length: engine.RADII.length }, (_, level) => {
    const item = document.createElement('li');
    const icon = document.createElement('canvas');
    icon.width = icon.height = 56;
    icon.setAttribute('aria-hidden', 'true');
    icon.dataset.rabbit = level;
    const number = document.createElement('span');
    number.textContent = level + 1;
    item.append(icon, number);
    get('growth-list').append(item);
    return item;
  });
  const icons = document.querySelectorAll('[data-rabbit]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let numberFormat = new Intl.NumberFormat(i18n.language);
  let anchor=null;
  let aim = engine.WIDTH / 2, pointerId = null, lastFrame = 0, pendingFrame = 0;
  let view = '', message = null, sparks = [], audio;

  function read(key) {
    try { return storageFor(key).getItem(`boopland-rabbit-merge-${key}`); } catch { memory = true; return null; }
  }

  const pendingWrites = new Set();
  function save(key, value) {
    try {
      storageFor(key).setItem('boopland-rabbit-merge-' + key, String(value));
      pendingWrites.delete(key);
    } catch { pendingWrites.add(key); }
    memory = pendingWrites.size > 0;
  }


  let sound = read('sound') === 'on';
  soundButton.setAttribute('aria-pressed', String(sound));

  function unlockSound() {
    if (!sound || !window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  }

  function tone(type, level = 0) {
    if (!sound || !audio || audio.state !== 'running' || document.hidden) return;
    const oscillator = audio.createOscillator(), gain = audio.createGain(), time = audio.currentTime;
    const frequency = type === 'merge' ? 340 + level * 39 : 190;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, time);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * (type === 'merge' ? 1.33 : .74), time + .11);
    gain.gain.setValueAtTime(.001, time);
    gain.gain.exponentialRampToValueAtTime(.065, time + .016);
    gain.gain.exponentialRampToValueAtTime(.001, time + .17);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(time);
    oscillator.stop(time + .18);
  }

  function goalText(goal) {
    if (!goal) return '';
    return t(({ L:'L', R:'R', any:'make', C:'chain', S:'streak' })[goal.type], { n:goal.value });
  }
  const shortDate = day => String(day).slice(4,6) + '/' + String(day).slice(6);
  function modeName(route) {
    if (route.id === 'daily') return t('daily') + ' · ' + shortDate(route.day);
    return route.orders.length ? t('quests') + ' ' + (route.index+1) : t('b'+route.basket);
  }
  function refreshScore() {
    const { route } = game;
    get('mode-name').textContent = (route.id === 'daily' ? t('daily') : modeName(route)) + (route.deck.length ? ' · ' +
      t('remaining',{ n:route.deck.length-game.drops }) : '');
    const goal = route.orders[game.done];
    get('modes').style.setProperty('--progress', (route.orders.length ? game.done/route.orders.length : route.deck.length ? game.drops/route.deck.length : 0)*100 + '%');
    get('goal').textContent = goal ? (game.done+1)+'/'+route.orders.length+' · '+goalText(goal)+
      (goal.type === 'S' ? ' ('+(game.streak)+'/'+goal.value+')' : '') :
      route.id === 'daily' ? shortDate(route.day) + ' · ' + t('b'+route.basket) : route.orders.length ? '✓' : t('choose');
    get('seen').textContent = stats.counts.filter(Boolean).length + '/10';
    score.textContent = numberFormat.format(game.score);
    bestScore.textContent = numberFormat.format(personalBest(route));
    growth.forEach((item, level) => {
      const seen = stats.counts[level] > 0;
      item.toggleAttribute('data-seen', seen);
      if (game.drops > 0 && level === game.highest) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
      item.title = t(seen ? 'level' : 'unseen', { level: level + 1 });
    });
  }

  function refreshPreview() {
    next.hidden = game.route.deck.length > 0 && game.drops + 1 >= game.route.deck.length;
    if (!next.hidden) art.preview(next, game.next);
    get('next-level').textContent = next.hidden ? '—' : t('level', { level: game.next + 1 });
  }

  function draw() {
    ctx.setTransform(field.width / engine.WIDTH, 0, 0, field.height / engine.HEIGHT, 0, 0);
    ctx.clearRect(0, 0, engine.WIDTH, engine.HEIGHT);
    art.paint(ctx, game, engine.aimX(game, aim), sparks, reducedMotion.matches);
  }

  function resize([{ contentRect: bounds }]) {
    const scale = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(bounds.width * scale));
    const height = Math.max(1, Math.round(bounds.height * scale));
    if (field.width !== width || field.height !== height) {
      field.width = width;
      field.height = height;
    }
    draw();
  }

  function refreshStatus() {
    const warning = game.mode === 'playing' && game.danger > 0;
    const text = warning ? t('warning', { seconds: Math.max(1, Math.ceil(engine.DANGER_TIME - game.danger)) }) :
      message && message.until > game.time ? t(message.key) : game.finalAt && game.mode === 'playing' ?
        t('wait') + ' ' + Math.ceil(game.finalAt - game.time) : '';
    const chain = get('chain');
    const left = 1 - (game.time-game.lastMerge)/1.65;
    chain.toggleAttribute('hidden', left <= 0 || game.mode !== 'playing');
    if (!chain.hidden) {
      chain.style.setProperty('--time', left * 100 + '%');
      const multiplier = '×' + Math.min(5,game.combo);
      if (chain.textContent !== multiplier) chain.textContent = multiplier;
    }
    stage.toggleAttribute('data-danger', warning);
    dropButton.toggleAttribute('data-cooldown', game.cooldown > 0 || !!game.finalAt);
    const disabled = String(game.cooldown > 0 || !!game.finalAt);
    if (dropButton.getAttribute('aria-disabled') !== disabled) dropButton.setAttribute('aria-disabled',disabled);
    if (status.textContent !== text) status.textContent = text;
    status.toggleAttribute('hidden', !text);
  }

  function events() {
    const batch = engine.drainEvents(game);
    for (const event of batch) {
      switch (event.type) {
        case 'drop':
          tone('drop');
          recipe.hidden = true;
          stats.counts[event.level]++;
          refreshPreview();
          break;
        case 'merge':
          tone('merge', event.level);
          sparks.push({ ...event, time: game.time });
          if (event.royal) message = { key: 'moon', until: game.time + 2 };
          if (!event.royal) stats.counts[event.level]++;
          history.at(-1).results.push([event.level,event.points,event.cascade,event.order || 0]);
          if (event.order) message = { key:'newGoal', until:game.time + .85 };
          break;
        case 'blocked':
          message = { key: 'blocked', until: game.time + 1.6 };
          break;
        case 'over':
          openPanel('over');
          break;
      }
    }
    if (batch.length) {
      record(); checkpoint();
      refreshScore();
    }
  }

  function frame(timestamp) {
    pendingFrame = 0;
    if (lastFrame) engine.advance(game, (timestamp - lastFrame) / 1000);
    lastFrame = timestamp;
    events();
    sparks = sparks.filter(spark => game.time - spark.time < .8);
    refreshStatus();
    draw();
    schedule();
  }

  // Only a flat row at absolute rest can sleep. Stacks, timed merges and the final countdown keep ticking.
  function settled() {
    return !game.cooldown && !game.finalAt && !game.danger && !sparks.length &&
      !(message && message.until > game.time) && game.time - game.lastMerge > 1.65 &&
      game.rabbits.every(r => r.age > 1.65 && Math.abs(r.vx) < 1e-6 && !r.vy &&
        !r.loadImpulse && r.load < 1e-6 && Math.abs(r.y + r.ry - engine.FLOOR) < 1e-6);
  }

  function schedule() {
    if (!pendingFrame && game.mode === 'playing' && game.drops && !document.hidden) {
      if (settled()) { lastFrame = 0; return; }
      pendingFrame = requestAnimationFrame(frame);
    }
  }

  function drop() {
    if (panel.open || game.mode !== 'playing' || game.finalAt || game.cooldown > 0) return;
    unlockSound();
    const rabbit = engine.drop(game, aim, game.velocity);
    game.velocity=0;
    if (rabbit) journal.logDrop(game,history,rabbit);
    aim = engine.aimX(game, aim);
    events();
    refreshStatus();
    draw();
    schedule();
  }

  function aimAt(event) {
    const bounds = field.getBoundingClientRect();
    const x=(event.clientX-bounds.left)*engine.WIDTH/bounds.width;
    const launch=anchor&&(anchor.y-event.clientY)*engine.HEIGHT/bounds.height>55;
    game.velocity=launch?engine.tilt((x-anchor.x)*2.4):0;
    aim=engine.aimX(game,launch?anchor.x:x);
    recipe.hidden=!!(game.drops||game.route.deck.length||game.velocity);
    draw();
  }

  function clearPointer() {
    if (pointerId !== null && field.hasPointerCapture(pointerId)) field.releasePointerCapture(pointerId);
    anchor=null;game.velocity=0;
    recipe.hidden=!!(game.drops||game.route.deck.length);
    pointerId = null;
  }

  function element(tag, text, parent = content) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }
  function portrait(level, parent, size = 112) {
    const tile = element('canvas', undefined, parent);
    tile.width = tile.height = size;
    tile.setAttribute('aria-hidden','true');
    art.preview(tile,level);
  }
  function drawMenu() {
    if (game.drops && game.mode !== 'over') element('p',t('replace')).className = 'replace';
    const tabs = element('div');
    tabs.className = 'tabs';
    const category = selection.id === 'daily' ? 'daily' : selection.orders.length ? 'quests' : 'free';
    function choose(id, focusId) {
      selection = routes.route(id);
      refreshPanel();
      get(focusId).focus({ preventScroll:true });
    }
    for (const [type,id] of [['free','free0'],['quests','q0'],['daily','daily']]) {
      const tab = element('button',t(type),tabs);
      tab.id = 'tab-' + type;
      tab.setAttribute('aria-pressed',String(type===category));
      tab.onclick = () => choose(id,tab.id);
    }
    const options = element('div');
    options.className = 'options ' + category;
    if (category !== 'daily') {
      for (let i=0; i<(category==='free'?4:routes.count); i++) {
        const id = (category==='free'?'free':'q') + i;
        const button = element('button',category==='free'?t('b'+i):String(i+1)+(stats.clears[id]?' ✓':''),options);
        button.id = id;
        button.setAttribute('aria-pressed',String(id===selection.id));
        button.onclick = () => choose(id,id);
      }
    }
    const card = element('div');
    card.className = 'sample';
    const tiny = element('canvas',undefined,card);
    tiny.width = 220; tiny.height = 290;
    const c = tiny.getContext('2d');
    c.scale(.5,.5);
    art.paint(c,{route:selection,rabbits:[]},220,[],true);
    const info = element('div',undefined,card);
    element('b', t('b'+selection.basket) + ' · '+ t('best') + ' ' + numberFormat.format(personalBest(selection)),info);
    if (category === 'daily') element('p',modeName(selection)+' · '+t('dailyHelp'),info);
    if (category === 'quests') {
      const steps = element('ol',undefined,info);
      selection.orders.forEach(order => element('li',goalText(order),steps));
      element('b',t('remaining',{n:selection.deck.length}) + (stats.clears[selection.id] ?
        ' · '+t('prize',{n:stats.clears[selection.id]}) : ''),info);
    }
    if (category === 'free') element('p',t('helpLimit'),info);
    if (selection.deck.length) {
      const strip = element('div');
      strip.className = 'queue';
      selection.deck.forEach(n => element('span',String(n+1),strip));
    }
    if (category === 'quests') {
      element('p',t('rules'));
      element('p',t('detail'));
    }
  }
  function drawAlbum() {
    const details = element('div');
    details.className = 'species';
    const list = element('div');
    list.className = 'album-grid';
    const names = t('names').split(' ');
    function inspect(level) {
      species = level;
      details.replaceChildren();
      Array.from(list.children).forEach((el,i) => el.setAttribute('aria-pressed',String(i === level)));
      const title = element('b',names[level]+' · '+t('level',{level:level+1}),details);
      const recipe = element('div',undefined,details);
      const source = Math.max(0,level-1);
      portrait(source,recipe);
      element('span','+',recipe);
      portrait(source,recipe);
      element('span','→',recipe);
      portrait(source+1,recipe);
      element('span','+'+10*2**(source+1),recipe);
      title.title = t('counts',{n:stats.counts[level]});
    }
    stats.counts.forEach((n,level) => {
      const item = element('button',undefined,list);
      item.onclick = () => inspect(level);
      item.className = n ? 'found' : 'unknown';
      portrait(level,item,144);
      element('b',(level+1)+' · '+names[level],item);
      element('small',t('counts',{n:numberFormat.format(n)}),item);
    });
    inspect(species);
    element('p',t('helpMerge'));
  }
  function drawReview() {
    const wrap = element('div');
    wrap.className = 'review-view';
    const canvas = element('canvas',undefined,wrap);
    canvas.width = 440; canvas.height = 580;
    const info = element('div',undefined,wrap);
    const stepName = element('b','',info);
    const result = element('div','',info);
    const controls = element('div');
    controls.className = 'scrub';
    const prev = element('button','‹',controls);
    const slider = element('input',undefined,controls);
    const after = element('button','›',controls);
    slider.type = 'range'; slider.min = '0'; slider.max = history.length - 1;
    slider.setAttribute('aria-label',t('review'));
    prev.setAttribute('aria-label',t('left')); after.setAttribute('aria-label',t('right'));
    function seek(i) {
      cursor = Math.max(0,Math.min(history.length-1,i));
      prev.disabled = cursor === 0;
      after.disabled = cursor === history.length-1;
      slider.value = cursor;
      const step = history[cursor];
      const context = canvas.getContext('2d');
      context.clearRect(0,0,440,580);
      art.paint(context,journal.scene(game.route,step),step.x,[],true);
      stepName.textContent = t('step',{n:step.n})+' / '+game.drops;
      result.replaceChildren();
      element('p',t('score')+' '+numberFormat.format(step.score),result);
      for (const [level,points,cascade,order] of step.results) {
        const row = element('div',undefined,result);
        portrait(level,row);
        element('span','+'+points+(cascade>1 ? ' ↗'+cascade : '')+(order?' ✓':''),row);
      }
      if (!step.results.length) element('p','+0',result);
    }
    prev.onclick = () => seek(cursor-1);
    after.onclick = () => seek(cursor+1);
    slider.oninput = () => seek(Number(slider.value));
    seek(cursor);
    element('p',t('reviewHelp'));
  }
  function refreshPanel() {
    if (!view) return;
    const over = view === 'over', help = view === 'help', pause = view === 'pause';
    panel.dataset.view = view;
    const heading = over && game.end === 'finished' && pastDaily() ? 'scoreboard' : game.end;
    get('panel-title').textContent = t(over ? heading : ({pause:'paused',album:'growth'})[view] || view);
    get('help-copy').hidden = !help;
    get('panel-summary').hidden = !over;
    get('memory').hidden = !memory;
    get('dismiss').hidden = over;
    get('advance').hidden = !(over && game.end==='won' && game.route.index < routes.count-1);
    get('review').hidden = !(over || pause) || !history.length;
    get('switch').hidden = !over && !pause;
    content.replaceChildren();
    if (over || pause) {
      const banner = element('div');
      banner.className = 'result-card';
      portrait(game.highest,banner,224);
      const text = element('div',undefined,banner);
      element('b',modeName(game.route),text);
      element('p',t('step',{n:game.drops})+' · '+t('score')+' '+numberFormat.format(game.score),text);
      if (game.route.orders.length) {
        for (const [i,goal] of game.route.orders.entries()) element('div',(i<game.done?'✓ ':'○ ')+goalText(goal),text);
      }
      if (over) {
        get('panel-summary').textContent = t('result', {
          score:numberFormat.format(game.score), level:game.highest+1, chain:game.bestCombo
        });
      }
    } else if (view === 'modes') drawMenu();
    else if (view === 'album') drawAlbum();
    else if (view === 'review') drawReview();
    action.textContent = t(over ? 'again' : view === 'modes' ? 'start' : pause || (!from && game.drops) ? 'resume' : 'close');
    restart.hidden = !pause || !game.drops;
  }

  function openPanel(kind) {
    clearPointer();
    engine.pause(game);
    cancelAnimationFrame(pendingFrame);
    lastFrame = pendingFrame = 0;
    message = null;
    from = panel.open ? view : '';
    view = kind;
    if (view === 'modes') selection = routes.route(game.route.id);
    if (view === 'review') cursor = history.length-1;
    refreshPanel();
    if (!panel.open) panel.showModal();
    panel.querySelector('.pages').scrollTop = 0;
    (view === 'modes' ? get('dismiss') : action).focus({preventScroll:true});
    refreshStatus();
    draw();
    checkpoint(true);
  }
  function back() {
    if (from) {
      view = from; from = '';
      refreshPanel();
      action.focus();
    } else if (view !== 'over') closePanel();
  }
  function closePanel(route) {
    panel.close();
    view = from = '';
    if (route) newGame(route);
    else {
      // A different tab may have continued or finished this basket while paused.
      try {
        // Keep a previous day's paused basket playable without replacing today's run.
        if (!pastDaily() && !memory && !window.BooplandFeed && !runStore.canCheckpoint(runKey)) {
          const recent = journal.restore(JSON.parse(runStore.getItem(runKey)));
          if (recent) {
            Object.assign(game, recent.game);
            history = recent.history;
            aim = recent.aim;
            sparks = [];
            recipe.hidden = true;
            refreshScore(); refreshPreview();
            checkpoint();
          } else newGame(game.route, false);
        }
      } catch { memory = true; }
      engine.resume(game);
    }
    lastFrame = 0;
    refreshStatus();
    draw();
    field.focus({preventScroll:true});
    schedule();
  }
  function newGame(route, store = true) {
    engine.start(game, route);
    game.velocity=0;
    aim = engine.WIDTH / 2;
    message = null;
    sparks = []; history = [];
    recipe.hidden = !!route.deck.length;
    refreshScore();
    refreshPreview();
    if (store) checkpoint();
  }

  field.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || panel.open || pointerId !== null) return;
    pointerId = event.pointerId;
    field.setPointerCapture(pointerId);
    aimAt(event);
    const b=field.getBoundingClientRect();
    anchor={x:(event.clientX-b.left)*engine.WIDTH/b.width,y:event.clientY};
  });
  field.addEventListener('pointermove', event => {
    if (!panel.open && (event.pointerId === pointerId || (pointerId === null && event.pointerType === 'mouse'))) aimAt(event);
  });
  field.addEventListener('pointerup', event => {
    if (event.pointerId !== pointerId) return;
    const b = field.getBoundingClientRect();
    if (event.clientX >= b.left && event.clientX <= b.right && event.clientY >= b.top && event.clientY <= b.bottom) {
      aimAt(event); drop();
    }
    clearPointer();draw();
  });
  for (const type of ['pointercancel', 'lostpointercapture']) field.addEventListener(type, event => {
    if (event.pointerId === pointerId) {clearPointer();draw();}
  });
  dropButton.addEventListener('click', drop);
  get('help').addEventListener('click', () => openPanel('help'));
  get('pause').addEventListener('click', () => openPanel('pause'));
  action.addEventListener('click', () => {
    if (view === 'modes') closePanel(selection);
    else if (view === 'over') closePanel(game.route);
    else back();
  });
  restart.addEventListener('click', () => closePanel(game.route));
  get('advance').onclick = () => closePanel(routes.route('q'+(game.route.index+1)));
  get('dismiss').onclick = back;
  get('album').onclick = () => { species = game.highest; openPanel('album'); };
  growth.forEach((item,level) => item.onclick = () => { species = level; openPanel('album'); });
  get('modes').onclick = get('switch').onclick = () => openPanel('modes');
  get('review').onclick = () => openPanel('review');
  for (const dir of [-1,1]) get(dir < 0 ? 'left' : 'right').onclick = () => {
    aim = engine.aimX(game, aim + 9 * dir);
    draw();
  };
  panel.addEventListener('cancel', event => {
    event.preventDefault();
    back();
  });
  soundButton.addEventListener('click', () => {
    sound = !sound;
    soundButton.setAttribute('aria-pressed', String(sound));
    save('sound', sound ? 'on' : 'off');
    unlockSound();
    if (sound) tone('drop');
    else if (audio) audio.suspend().catch(() => {});
  });

  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (event.repeat || view === 'over') return;
      if (panel.open) back(); else openPanel('pause');
      return;
    }
    if (/^p$/i.test(event.key) && !event.repeat && view !== 'over') {
      if (panel.open) back(); else openPanel('pause');
      return;
    }
    if (panel.open) return;
    if (/^[qe]$/i.test(event.key)&&pointerId===null) {
      event.preventDefault();
      game.velocity=engine.tilt((game.velocity||0)+(event.key.toLowerCase()==='q'?-85:85));
      recipe.hidden=!!(game.drops||game.route.deck.length||game.velocity);
      draw();
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      aim = engine.aimX(game, aim + (event.key === 'ArrowLeft' ? -17 : 17));
      draw();
    }
    if (event.code === 'Space' && !event.target.closest?.('a, button')) {
      event.preventDefault();
      if (!event.repeat) drop();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.mode === 'playing') {
      clearPointer();
      if (game.drops) openPanel('pause');
    }
  });
  window.BooplandDay?.onChange(() => {
    if (!panel.open || view !== 'modes' || selection.id !== 'daily') return;
    selection = routes.route('daily');
    refreshPanel();
  });
  window.addEventListener('boopland:languagechange', () => {
    numberFormat = new Intl.NumberFormat(i18n.language);
    refreshScore(); refreshPreview(); refreshStatus(); refreshPanel();
  });

  function redrawArt() {
    icons.forEach(icon => art.preview(icon, Number(icon.dataset.rabbit)));
    refreshPreview();
    if (panel.open) refreshPanel();
    draw();
  }

  window.addEventListener('pagehide', () => checkpoint(true));
  if (recovered) {
    Object.assign(game, recovered.game);
    history = recovered.history;
    aim = engine.aimX(game, recovered.aim);
    recipe.hidden = true;
    refreshScore();
    openPanel('pause');
  } else newGame(window.BooplandFeed ? routes.route('q' + window.BooplandFeed.pick(routes.count)) : game.route, false);
  if (art.atlas.decode) window.BooplandLoader?.waitFor(art.atlas.decode().catch(() => {}));
  if (!CSS.supports('width', '1cqh')) {
    new ResizeObserver(([entry]) => {
      stage.style.setProperty('--arena-height', entry.contentRect.height + 'px');
    }).observe(stage.parentElement);
  }
  new ResizeObserver(resize).observe(stage);
  art.atlas.addEventListener('load', redrawArt);
  reducedMotion.addEventListener('change', draw);
  redrawArt();
})();
