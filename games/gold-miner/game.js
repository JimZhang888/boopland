(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  if (!window.GoldMiner || !window.MinerJournal || !window.MinerScene || !window.BooplandI18n) return;
  const $ = id => document.getElementById(id), i18n = BooplandI18n;
  const t = (key, values) => i18n.t(`miner.${key}`, values);
  const scene = new MinerScene($('canvas'));
  const { Game, ROUTE, ORES } = GoldMiner;
  const { key, snapshot, restore, journal } = MinerJournal;
  const number = value => value.toLocaleString(i18n.language);
  const pad = n => String(n).padStart(2,'0');
  let game = new Game(Date.now(), 'route'), profile = journal(), storage = true;
  let best = 0, sound = false, audio = null, raf = 0, lastTime = 0, lastHud = 0;
  let overlayKey = '', recent, recentUntil, wasPaused, page, selected = 0, confirmReset = false;
  try {
    const record = Number(pageStorage().getItem('boopland-gold-miner-best'));
    if (Number.isSafeInteger(record) && record >= 0 && record <= 100000000) best = record;
  } catch { storage = false; }
  try { sound = pageStorage().getItem('boopland-gold-miner-sound') === 'on'; }
  catch { storage = false; }
  try {
    profile = journal(pageStorage().getItem(key));
  } catch { storage = false; }
  function save() {
    if (game.phase !== 'ready' && ['classic','route'].includes(game.mode)) {
      profile[game.mode] = game.phase === 'won' ? null : snapshot(game);
    }
    try {
      pageStorage().setItem(key, JSON.stringify(profile));
      if (game.classic && best) pageStorage().setItem('boopland-gold-miner-best', String(best));
      storage = true;
    } catch { storage = false; }
  }
  function soundReady() {
    if (!sound) return;
    try { if (!audio) { const Audio = window.AudioContext || window.webkitAudioContext; if (Audio) audio = new Audio(); } if (audio?.state === 'suspended') audio.resume().catch(() => {}); } catch { /* Sound support is optional. */ }
  }
  function tone(kind) {
    if (!sound || !audio || audio.state !== 'running') return;
    const notes = { fire: [210], grab: [330], collect: [520, 660], blast: [95, 65], win: [440, 550, 660], lose: [240, 180] }[kind];
    if (!notes) return;
    try {
      notes.forEach((frequency, index) => {
        const oscillator = audio.createOscillator(), gain = audio.createGain(), at = audio.currentTime + index * .085;
        oscillator.type = kind === 'blast' ? 'triangle' : 'sine'; oscillator.frequency.setValueAtTime(frequency, at);
        gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(.045, at + .015); gain.gain.exponentialRampToValueAtTime(.001, at + .14);
        oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(at); oscillator.stop(at + .16);
        oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      });
    } catch { /* A closed audio device must not affect play. */ }
  }
  const layer = index => t('layers').split(',')[ROUTE[index].layer];
  const mine = () => game.classic ? t('level' + (game.level + 1)) : pad(game.level + 1) + ' / ' + layer(game.level);
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  const record = () => game.classic ? best : profile.best;
  const albumCount = () => Object.keys(profile.album).length + ' / ' + Object.keys(ORES).length;
  const task = () => t(game.config.task) + ' ' + Math.min(game.taskProgress,game.config.count) + '/' + game.config.count;
  const logTitle = () => t('hits') + '  ' + game.hits.length + '/' + game.shots.length;
  const slot = mode => t(mode) + '  ·  ' + (profile[mode] ? '↪ ' + pad(profile[mode].level + 1) : mode === 'classic' ? '06' : '24');
  const logPage = () => $('help-dialog').open || $('pages').open;
  function events() {
    for (const event of game.drainEvents()) {
      scene.effect(event); tone(event.type);
      if (event.type === 'collect' || event.type === 'blast') {
        recent = event; recentUntil = performance.now() + 1350;
      }
      if (event.type === 'collect' && !game.practice) {
        profile.album[event.kind] = Math.min(999999, (profile.album[event.kind] || 0) + 1);
        if (game.classic) best = Math.max(game.total, best);
        if (game.mode === 'route') profile.best = Math.max(game.total, profile.best);
      }
      if (event.type === 'win' && game.stars) profile.stars[game.level] = Math.max(profile.stars[game.level], game.stars);
      if (['collect','win','lose','blast'].includes(event.type)) save();
      lastHud = -Infinity;
    }
  }
  function setText(id, value) { const node = $(id); if (node.textContent !== String(value)) node.textContent = value; }
  function status() {
    const h = game.hook;
    if (!storage && game.phase !== 'playing') return t('noSave');
    if (game.paused) return t('pausedNote');
    if (game.phase === 'ready') return t('guide') + '  ·  ' + albumCount();
    if (game.phase !== 'playing') return logTitle();
    if (h.cargo) {
      const value = number(h.cargo.value + (game.paired ? 300 : 0));
      if (game.classic) return t('hauling',{ ore:t(h.cargo.kind), value });
      return t(h.cargo.kind) + ' +' + value + '  ·  ' + t(game.last.slip ? 'slip' : h.boost ? (h.boost > 0 ? 'lift' : 'offbeat') : 'zone');
    }
    if (h.mode === 'extend') return t(game.last.slip ? 'slip' : 'extending');
    if (recent && performance.now() < recentUntil) {
      if (recent.type === 'blast') return t('blasted');
      return t('collected',{ ore:t(recent.kind), value:number(recent.value) }) +
        (recent.kind === 'amber' && !game.practice ? '  +4s' : recent.bonus ? '  ◆ +300' : '');
    }
    if (h.mode === 'retract') return t('returning');
    if (!game.classic && (game.shots.length < 2 || game.practice)) return t('hint' + game.config.layer);
    return t('aim');
  }
  const offers = ['bomb','power','time','lens'];
  function workshop() {
    setText('wallet', t('wallet', { value:number(game.wallet) }));
    $('buy-lens').hidden = game.classic;
    setText('power-note', t(game.classic ? 'powerNote' : 'lease'));
    setText('choice', game.classic ? t('power') + ' ' + game.power + '/3' :
      (game.tool ? '✓ ' + t(game.tool + 'Name') : t('gear')));
    for (const kind of offers) {
      const capped = kind === 'bomb' ? game.bombs >= 9 : game.classic && kind === 'power' && game.power >= 3;
      const bought = game.classic ? kind === 'time' && game.extraTime : kind === game.tool;
      const price = capped ? t('max') : bought ? '✓' : number(game.price(kind));
      const button = $('buy-' + kind);
      setText(kind + '-price', price);
      button.disabled = !game.canBuy(kind);
      button.classList.toggle('chosen', bought);
      button.setAttribute('aria-label', (capped || bought ? t(kind + 'Name') + ' · ' + t(capped ? 'max' : 'bought') :
        t('buy',{ item:t(kind + 'Name'), price })) + ' · ' + button.querySelector('small').textContent);
    }
  }
  function updateOverlay(force) {
    const phase = game.paused && game.phase === 'playing' ? 'paused' : game.phase;
    const id = [phase,game.mode,game.level,game.wallet,i18n.language,confirmReset].join(':');
    if (id === overlayKey && !force) return;
    const wasHidden = $('overlay').hidden; overlayKey = id;
    $('overlay').hidden = phase === 'playing';
    if (phase === 'playing') return;
    const ready = phase === 'ready', shop = phase === 'shop', won = phase === 'won', lost = phase === 'lost';
    const standalone = game.practice || game.mode === 'challenge';
    $('overlay').className = 'overlay is-' + phase;
    $('overlay-stamp').classList.toggle('claw-mark',ready);
    $('shop').hidden = !shop; $('restart').hidden = ready || won || standalone;
    $('result-values').hidden = !won || standalone;
    $('classic').hidden = !ready; $('practice').hidden = !(ready || standalone || lost);
    $('home').hidden = ready;
    $('review').hidden = ready;
    setText('review', t('review') + '   ·   ' + logTitle() + '  ›');
    setText('classic',slot('classic'));
    setText('restart', (confirmReset ? '✓ ' : '') + t('restart') + (confirmReset ? ' ?' : ''));
    let eyebrow, title, note, action;
    if (ready) {
      eyebrow = t('readyEyebrow'); title = t('readyTitle'); note = t('readyNote'); action = slot('route') + '  →';
    } else if (phase === 'paused') {
      eyebrow = t(game.mode) + ' · ' + mine(); title = t('pausedTitle');
      note = game.classic ? t('pausedNote') : t('hint' + game.config.layer);
      action = t('resume');
    } else if (shop) {
      eyebrow = t('wonEyebrow', { level:game.level+1 }) + '  ·  +' + number(game.score);
      title = game.classic ? t('roundTitle') : stars(game.stars);
      note = game.classic ? t('roundNote',{ score:number(game.score) }) : t('nextLayer') + ' · ' +
        layer(game.level + 1) + '   ' + number(ROUTE[game.level+1].target) + ' / ' + ROUTE[game.level+1].seconds + 's';
      action = t('next',{ level:game.level+2 }); workshop();
    } else if (lost) {
      eyebrow = mine() + ' · ' + t('short') + ' ' + number(game.target-game.score);
      title = t('lostTitle'); note = t(game.reason === 'empty' ? 'lostEmpty' : 'lostTime',{ score:number(game.score), target:number(game.target) });
      action = t('retry');
    } else {
      eyebrow = game.classic ? t('completeEyebrow') : t(game.mode) + '  ·  ' + mine();
      title = standalone ? (game.practice ? t('roundTitle') : stars(game.stars)) : t('completeTitle');
      note = game.classic ? t('completeNote',{ total:number(game.total) }) :
        (standalone ? '+' + number(game.score) : '★ ' + profile.stars.reduce((a,b)=>a+b,0) + ' / 72  ·  ' + albumCount());
      action = standalone ? t('retry') : t('again');
      $('result-values').replaceChildren(...['total','best'].map(label => {
        const item = el('div',number(label === 'total' ? game.total : record()));
        item.append(el('small',t(label))); return item;
      }));
    }
    setText('overlay-eyebrow',eyebrow); setText('overlay-title',title); setText('overlay-note',note); setText('primary',action);
    setText('overlay-stamp',won ? '✳' : lost ? '↻' : ready ? '' : 'Ⅱ');
    if (wasHidden && !document.hidden && !logPage()) $('primary').focus({preventScroll:true});
  }
  let trayKey = '';
  function tray() {
    const id = [game.mode,game.level,game.hits.length,game.phase,i18n.language].join(':');
    if (id === trayKey) return;
    trayKey = id;
    const panel = $('tray'); panel.replaceChildren(); panel.hidden = game.phase !== 'playing';
    if (panel.hidden) return;
    for (const kind of new Set(game.items.map(i => i.kind))) {
      const specimens = game.hits.filter(s => game.items[s.id].kind === kind);
      const n = specimens.length, tile = el('div');
      tile.append(entry(kind),document.createTextNode('×'+n));
      if (!n) tile.className = 'missing';
      panel.append(tile);
    }
  }
  function update(force = false) {
    tray();
    setText('level',pad(game.level+1)); setText('length',pad(game.levels.length));
    setText('score',number(game.score)); setText('target',number(game.target));
    setText('time',game.practice ? '∞' : number(game.clockSeconds)); setText('total',number(game.total));
    setText('best',number(game.phase === 'ready' ? Math.max(best,profile.best) : record()));
    setText('bomb-count',game.practice ? '∞' : game.bombs);
    setText('power-level',game.classic ? [0,1,2].map(n=>n<game.power?'●':'○').join(' ') :
      game.tool ? t(game.tool+'Name') : '—');
    setText('album-btn',t('guide') + ' · ' + albumCount());
    setText('mine-name',mine());
    $('objective').hidden = game.classic || game.phase !== 'playing' || game.paused;
    if (!$('objective').hidden) setText('objective',game.practice ? t('practice')+' · '+t('slow')+' ×0.65' :
      '☆ ' + task() + '   ·   ◷ ≥ ' + game.starTime + 's');
    $('progress-fill').style.width = Math.min(100,game.score/game.target*100)+'%';
    $('progress').setAttribute('aria-valuenow',Math.min(game.score,game.target)); $('progress').setAttribute('aria-valuemax',game.target);
    $('time').parentElement.parentElement.classList.toggle('urgent',!game.practice && game.remaining <= 10);
    $('fire').disabled = game.phase !== 'playing' || game.paused || (game.hook.mode !== 'swing' && !game.canBoost && !game.canSlip);
    $('bomb').disabled = !game.canBomb;
    $('meter').hidden = !game.canBoost;
    setText('fire-text',t(game.canSlip || game.hook.mode!=='swing' && game.last?.slip ? 'slip' : game.canBoost ? 'boost' : game.hook.cargo && game.hook.boost ? (game.hook.boost === 1 ? 'lift' : 'offbeat') : 'fire'));
    $('pause').disabled = game.phase !== 'playing'; $('pause').setAttribute('aria-pressed', String(game.paused)); $('pause').setAttribute('aria-label', t(game.paused ? 'resume' : 'pause'));
    $('pause-mark').setAttribute('d', game.paused ? 'm8 5 10 7-10 7Z' : 'M8 5v14M16 5v14');
    $('sound').setAttribute('aria-pressed', String(sound)); $('sound').setAttribute('aria-label', t(sound ? 'soundOff' : 'soundOn'));
    $('sound-mark').setAttribute('d', sound ? 'M16 8q4 4 0 8m3-11q7 7 0 14' : 'm16 9 5 6m0-6-5 6');
    setText('status',status()); updateOverlay(force);
  }
  function el(tag,text,cls) {
    const node = document.createElement(tag); if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls; return node;
  }
  function entry(kind) {
    const c = el('canvas'); c.width = c.height = 112; c.setAttribute('aria-hidden','true');
    scene.icon(c,kind); return c;
  }
  let reviewIndex;
  function reviewChart(body, log) {
    if (!game.shots.length) return;
    const chart = el('canvas',undefined,'shot-map');
    chart.width = 900; chart.height = 585;
    const panel = el('div',undefined,'replay');
    const prev = el('button','‹'), next = el('button','›'), counter = el('b');
    const draw = index => {
      reviewIndex = index;
      scene.diagram(chart,game,index);
      const current = game.shots[index], kind = game.items[current.id]?.kind;
      const caption = pad(index+1)+' / '+pad(game.shots.length)+'  ·  '+
        (kind ? t(kind) : t('miss'))+'   '+Math.round(current.angle*180/Math.PI)+'°';
      counter.textContent = caption; chart.setAttribute('aria-label',caption);
      for (const [i,row] of [...log.children].entries()) {
        row.setAttribute('aria-pressed',String(i===index));
        row.onclick = () => { draw(i); panel.scrollIntoView({block:'nearest'}); };
      }
      prev.disabled = index===0; next.disabled = index===game.shots.length-1;
      prev.setAttribute('aria-label',t('review')+' '+pad(Math.max(1,index)));
      next.setAttribute('aria-label',t('review')+' '+pad(Math.min(game.shots.length,index+2)));
      prev.onclick = () => draw(index-1);
      next.onclick = () => draw(index+1);
    };
    panel.append(chart,prev,counter,next); body.append(panel);
    draw(reviewIndex ?? game.shots.length-1);
  }

  function showPage() {
    const body = $('page-body'); body.replaceChildren();
    setText('page-title',t(page));
    if (page === 'guide') {
      body.append(el('p',albumCount() + '   ·   ★ ' + profile.stars.reduce((a,b)=>a+b,0) + ' / 72'));
      const grid = el('div',undefined,'samples');
      for (const [kind,item] of Object.entries(ORES)) {
        const n = profile.album[kind], card = el('div',undefined,n ? 'found' : 'missing');
        const info = el('div',t(kind));
        const detail = kind === 'bag' ? '100–350' : item.value + (kind === 'amber' ? '  +4s' : kind === 'violet' ? '  +300' : '');
        info.append(el('small',detail + (n ? '   ✓ ×' + n : '   —')));
        card.append(entry(kind),info); grid.append(card);
      }
      body.append(grid,el('p',t('hint1') + ' ' + t('hint3')));
      body.append(el('p',t('classic')+' · '+t('best')+' '+number(best)+'   /   '+t('route')+' '+number(profile.best)));
    } else if (page === 'practice') {
      body.append(el('p',t('mapHint')));
      for (let i=0;i<24;i+=6) {
        const group = el('div',undefined,'stages');
        for(let j=i;j<i+6;j++) {
          const button = el('button',pad(j+1));
          button.dataset.level = j; button.append(el('small',stars(profile.stars[j])));
          button.setAttribute('aria-pressed',String(j === selected));
          button.onclick = () => { selected = j; showPage(); body.querySelector('[data-level="'+j+'"]').focus({preventScroll:true}); };
          group.append(button);
        }
        body.append(el('b',layer(i)),group);
      }
      const cfg = ROUTE[selected];
      body.append(el('p',pad(selected+1)+' · '+number(cfg.target)+' / '+cfg.seconds+'s  ·  ☆ '+t(cfg.task)+' ×'+cfg.count+'\n'+t('hint'+cfg.layer)));
      const actions = el('div',undefined,'alternatives');
      for(const mode of ['practice','challenge']) {
        const button = el('button',t(mode)); button.id = 'play-'+mode;
        button.disabled = mode === 'challenge' && !profile.stars[selected];
        button.onclick = () => { $('pages').close(); launch(mode,selected); };
        actions.append(button);
      }
      body.append(actions);
    } else {
      body.append(el('h3',mine()+'   ·   '+number(game.score)+' / '+number(game.target)));
      body.append(el('p',logTitle()+'   ·   '+game.elapsed.toFixed(1)+'s'));
      if (!game.classic && !game.practice) body.append(el('p',stars(game.stars)+'   '+task()+'   ·   ◷ '+number(game.clockSeconds)+' / '+game.starTime+'s'));
      if (game.phase === 'lost') body.append(el('p',t(!game.classic && game.hook.cargo ? 'returnTip' : 'retryTip')));
      const log = el('div',undefined,'ledger');
      for (const [i,s] of game.shots.entries()) {
        const kind = game.items[s.id]?.kind;
        const row = el('button'); row.append(el('small',pad(i+1)),kind ? entry(kind) : el('span','—'));
        const info = el('div',kind ? t(kind) : t('miss'));
        info.append(el('small',Math.round(s.angle*180/Math.PI)+'°  ·  '+ (s.duration ?? game.elapsed-s.at).toFixed(1)+'s' +
          (s.slip ? ' · '+t('slip') : '') + (s.drop ? ' · '+t('bomb') : s.boost ? ' · '+t(s.boost>0?'lift':'offbeat') : '')));
        row.append(info,el('b','+'+s.value+(s.bonus?' ◆':kind==='amber'&&s.value&&!game.practice?'  +4s':'')));
        log.append(row);
      }
      reviewChart(body,log); body.append(log);
    }
  }
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; lastTime = 0; }
  function startLoop() { if (!raf && !document.hidden && game.phase === 'playing' && !game.paused) { lastTime = 0; raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; const dt = lastTime ? Math.min(.1,(now-lastTime)/1000)*(game.practice ? .65 : 1) : 0; lastTime = now;
    game.update(dt); events(); scene.draw(game,dt);
    setText('angle',(game.hook.angle < 0 ? '← ' : '→ ') + Math.round(Math.abs(game.hook.angle)*180/Math.PI)+'°');
    if (game.canBoost) $('meter').style.setProperty('--pos',game.progress*100+'%');
    $('fire').classList.toggle('green-zone',game.canBoost && game.inZone);
    if (now - lastHud > 65 || game.phase !== 'playing' || (game.hook.mode === 'swing' && $('fire').disabled)) {
      update(); lastHud = now;
    }
    if (!document.hidden && game.phase === 'playing' && !game.paused) raf = requestAnimationFrame(frame);
  }
  function pause(value) {
    if (game.phase !== 'playing') return;
    game.paused = value; stopLoop(); confirmReset = false;
    if (value) { save(); if (audio?.state === 'running') audio.suspend().catch(() => {}); }
    else { soundReady(); startLoop(); }
    update(); scene.draw(game);
  }
  function fire() {
    if (logPage()) return;
    soundReady();
    if (game.canBoost) game.boost(); else if (game.canSlip) game.slip(); else if (!game.fire()) return;
    events(); update(); scene.draw(game);
  }
  function blast() { if (logPage()) return; soundReady(); if (game.bomb()) { events(); update(); scene.draw(game); } }
  function refresh() {
    stopLoop(); scene.clearEffects(); recent = null; confirmReset = false;
    $('fire').classList.remove('green-zone'); setText('angle','');
    save(); update(true); scene.draw(game); startLoop();
    (game.phase === 'playing' && !game.paused ? $('fire') : $('primary')).focus({preventScroll:true});
  }
  function launch(mode,level=0) {
    soundReady();
    game = restore(profile[mode],mode) || new Game(Date.now(),mode,level);
    if (game.phase === 'ready') game.start();
    game.paused = false;
    refresh();
  }
  function home() { game = new Game(Date.now(),'route'); refresh(); }
  function primary() {
    soundReady();
    if (game.paused) { pause(false); $('fire').focus({preventScroll:true}); return; }
    if (game.phase === 'ready') return launch('route');
    if (game.phase === 'shop') game.next();
    else if (game.phase === 'lost') game.retry();
    else if (game.phase === 'won') return launch(game.mode,game.practice || game.mode === 'challenge' ? game.level : 0);
    refresh();
  }
  $('primary').onclick = primary; $('classic').onclick = () => launch('classic');
  $('home').onclick = home; $('fire').onclick = fire; $('canvas').onclick = fire; $('bomb').onclick = blast;
  $('pause').onclick = () => pause(!game.paused);
  $('restart').onclick = () => {
    if (!confirmReset) { confirmReset = true; update(); return; }
    profile[game.mode] = null; home();
  };
  for (const kind of offers) $('buy-'+kind).onclick = () => {
    soundReady();
    if (game.buy(kind)) {
      confirmReset = false; tone('collect'); save(); update();
      if ($('buy-'+kind).disabled) $('primary').focus({preventScroll:true});
    }
  };
  $('sound').addEventListener('click', () => {
    sound = !sound; if (sound) { soundReady(); tone('grab'); } else if (audio) audio.suspend().catch(() => {});
    try { pageStorage().setItem('boopland-gold-miner-sound', sound ? 'on' : 'off'); } catch { /* Optional setting. */ } update();
  });
  function openPage(name) {
    const dialog = name === 'help' ? $('help-dialog') : $('pages');
    wasPaused = game.paused;
    if (game.phase === 'playing') pause(true);
    page = name;
    reviewIndex = undefined;
    if (name === 'practice') selected = game.phase === 'ready' ? (profile.route?.level || 0) : game.level;
    if (name !== 'help') showPage();
    dialog.showModal(); dialog.scrollTop = 0;
  }
  for (const [id,name] of Object.entries({ help:'help',book:'guide','album-btn':'guide',review:'review',practice:'practice' })) $(id).onclick = () => openPage(name);
  $('close-help').onclick = () => $('help-dialog').close();
  $('close-pages').onclick = () => $('pages').close();
  for (const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('close', () => {
    if (game.phase === 'playing' && game.paused && !logPage()) pause(wasPaused || document.hidden);
  });
  document.addEventListener('keydown', event => {
    if (logPage() || event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
    if (event.code === 'Space' && event.target.closest('button,a') && event.target !== $('fire')) return;
    if (['Space','ArrowDown','ArrowUp','KeyB','KeyP','Escape'].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'ArrowDown') { if (game.phase === 'ready') primary(); else if (game.phase === 'playing' && !game.paused) fire(); }
    if (event.code === 'ArrowUp' || event.code === 'KeyB') blast();
    if (event.code === 'KeyP' || event.code === 'Escape') pause(!game.paused);
  });
  function leave() {
    if (logPage()) wasPaused = true;
    if (game.phase === 'playing') pause(true);
    stopLoop(); if (audio?.state === 'running') audio.suspend().catch(() => {});
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
  window.addEventListener('blur',leave); window.addEventListener('pagehide',leave);
  window.addEventListener('pageshow', () => { scene.resize(); scene.draw(game); update(); });
  window.addEventListener('boopland:languagechange', () => { update(true); if ($('pages').open) showPage(); });
  new ResizeObserver(() => { scene.resize(); scene.draw(game); }).observe($('mine'));
  scene.resize(); update(); scene.draw(game);
})();
