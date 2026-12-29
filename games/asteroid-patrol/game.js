(() => {
  'use strict';
  const localStore = () => window.BooplandStorage ?? localStorage;
  // A failed dependency is handled by the shared loader's retry panel.
  if (!window.AsteroidPatrol || !window.BooplandI18n) return;
  const art = {};
  if (typeof Image === 'function') {
    for (const name of ['glider','meteor','rock','fragment','saucer']) {
      const image = art[name] = new Image();
      image.src = './' + name + '.webp';
    }
  }
  window.BooplandLoader?.waitFor(Promise.all(Object.values(art).map(img => img.decode?.().catch(() => {}))));
  const rocks = [null, art.fragment, art.rock, art.meteor];
  const E = window.AsteroidPatrol, I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('asteroidPatrol.' + key, values);
  const canvas = $('game'), ctx = canvas.getContext('2d'), stage = $('stage');
  const SAVE_KEY = 'boopland-asteroid-patrol-v1', BEST_KEY = 'boopland-asteroid-patrol-best';
  const keys = new Set(), pointers = new Map();
  const controls = [...document.querySelectorAll('[data-control]')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const DAILY_KEY = SAVE_KEY + '-daily';
  const today = () => {
    const d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  };
  function dateLabel(seed) {
    return String(seed).replace(/(....)(..)(..)/, '$1·$2·$3');
  }
  const DAY_SAVE = DAILY_KEY + "-run";
  let daySave = null, daily = {}, stick = null, selected = '', reviewReturn, trail = [], floaters = [];
  const taps = new Set();
  if (!window.BooplandProgress || !window.BooplandBook) return;
  const sessions = window.BooplandBook();
  let storageWorks = true, saved = null, best = 0;
  try {
    saved = E.restore(sessions.getItem(SAVE_KEY));
  } catch { storageWorks = false; }
  try {
    daySave = E.restore(sessions.getItem(DAY_SAVE));
    if (daySave && (daySave.mode !== 'daily' || daySave.seed !== today() || daySave.phase === 'won')) daySave = null;
  } catch { storageWorks = false; }
  try {
    const n = Number(localStore().getItem(BEST_KEY));
    best = Number.isSafeInteger(n) && n >= 0 && n <= 1e12 ? n : 0;
    // Probe native write access without leaving a failed test slot in the save status.
    localStorage.setItem(SAVE_KEY + '-probe', '1'); localStorage.removeItem(SAVE_KEY + '-probe');
  } catch { storageWorks = false; }
  function dailyRecord() {
    try {
      const d = JSON.parse(localStore().getItem(DAILY_KEY));
      if (d && Number.isInteger(d.seed) && Number.isInteger(d.score) && d.score >= 0 && d.score < 1e8) return d;
    } catch { /* Ignore a damaged score without discarding the current run. */ }
    return {};
  }
  daily = dailyRecord();
  let state = null, preview = E.createGame({ seed: 22 }), panel = 'menu', helpReturn = 'menu';
  let confirmAction = null, confirmReturn = 'pause';
  let particles = [], toast = null, view = { w: 960, h: 640, dpr: 1 }, last = 0, accumulated = 0;
  let lastHud = '', lastAria = '', saveAt = 0;

  function timeText(seconds) {
    const n = Math.floor(seconds);
    return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  }
  function targetCount(s) {
    return s.rootsLeft * 7 + s.rocks.reduce((n, a) => n + 2 ** a.size - 1, 0) + s.saucersLeft + s.saucers.length;
  }
  function clearInput() {
    keys.clear(); pointers.clear(); stick = null; taps.clear();
    controls.forEach(button => button.classList.remove('held'));
  }
  function isFlying() { return state && state.phase === 'playing' && !state.paused && !panel; }
  function input() {
    const held = new Set(pointers.values());
    const on = (name, ...codes) => held.has(name) || taps.has(name) || codes.some(k => keys.has(k));
    return {
      assist: !!stick, ax: stick?.ax || 0, ay: stick?.ay || 0,
      turn: Number(on('right', 'ArrowRight', 'KeyD')) - Number(on('left', 'ArrowLeft', 'KeyA')),
      thrust: on('thrust', 'ArrowUp', 'KeyW'), brake: on('brake', 'ArrowDown', 'KeyS'),
      fire: on('fire', 'Space', 'KeyJ'), shield: on('shield', 'ShiftLeft', 'ShiftRight', 'KeyX')
    };
  }
  let bestPending = false, scorePending = false, dayPending = 0;
  function syncDaily() {
    const date = today();
    if (daySave?.seed !== date) daySave = null;
    if (dayPending !== date) dayPending = 0;
    if (!dayPending) {
      try {
        const run = E.restore(sessions.getItem(DAY_SAVE));
        daySave = run?.mode === 'daily' && run.seed === date && run.phase !== 'won' ? run : null;
      } catch { storageWorks = false; }
    }
    const other = dailyRecord();
    if (other.seed && (!daily.seed || other.seed > daily.seed || other.seed === daily.seed && other.score >= daily.score)) {
      daily = other;
      scorePending = false;
    }
  }
  function saveProgress() {
    if (!state) return;
    const previousBest = best, previousDay = daily;
    best = Math.max(best, state.score);
    if (state.mode === 'daily' && state.phase === 'won' && (!daily.seed || daily.seed < state.seed ||
        daily.seed === state.seed && daily.score < state.score)) daily = {seed:state.seed, score:state.score};
    const isDay = state.mode === 'daily', key = isDay ? DAY_SAVE : SAVE_KEY;
    const snapshot = state.phase === 'lost' || (isDay && state.phase === 'won') ? null : E.restore(E.serialize(state));
    if (best > previousBest) bestPending = true;
    if (daily !== previousDay) scorePending = true;
    if (bestPending) {
      try {
        const current = Number(localStore().getItem(BEST_KEY));
        if (Number.isSafeInteger(current) && current >= best && current <= 1e12) best = current;
        else localStore().setItem(BEST_KEY, String(best));
        bestPending = false;
      } catch { /* Retry the score without blocking the run. */ }
    }
    if (scorePending) {
      try {
        const current = dailyRecord();
        if (current.seed > daily.seed || (current.seed === daily.seed && current.score >= daily.score)) daily = current;
        else localStore().setItem(DAILY_KEY, JSON.stringify(daily));
        scorePending = false;
      } catch { /* Keep the score visible until the next save. */ }
    }
    // Yesterday's flight can still finish, but it no longer owns today's resume slot.
    if (isDay && state.seed !== today()) return;
    if (isDay) daySave = snapshot; else saved = snapshot;
    try {
      if (snapshot) sessions.setItem(key, E.serialize(state));
      else sessions.removeItem(key);
      if (isDay) dayPending = 0;
      storageWorks = !bestPending && !scorePending && !dayPending;
    } catch { storageWorks = false; if (isDay) dayPending = state.seed; }
  }
  function announce(text) { $('announcer').textContent = text; }
  function toastMessage(key, values, duration = 2.5) {
    toast = { key, values, until: (state?.elapsed || 0) + duration };
    $('toast').textContent = t(key, values); $('toast').hidden = false;
    announce(t(key, values));
  }
  function dimensions() {
    const r = stage.getBoundingClientRect();
    view.w = Math.max(1, r.width); view.h = Math.max(1, r.height);
    view.dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(view.w * view.dpr); canvas.height = Math.round(view.h * view.dpr);
    const ratio = view.w / view.h;
    const aspect = Math.min(3.2, Math.max(.36, ratio));
    const h = Math.sqrt(835000 / aspect), w = h * aspect;
    E.resize(preview, w, h);
    if (state && (Math.abs(state.width-w) > .001 || Math.abs(state.height-h) > .001)) {
      if ((state.width > state.height) !== (w > h)) clearInput();
      E.resize(state, w, h); trail = []; floaters = []; particles = [];
    }
    draw();
  }
  function start(mode, seedOverride) {
    clearInput(); particles = []; toast = null;
    const seed = seedOverride ?? (mode === 'daily' ? today() : ((Date.now() >>> 0) ^ Math.floor(performance.now() * 1024)) >>> 0);
    state = E.createGame({ seed, mode, width: preview.width, height: preview.height });
    saveAt = 0; accumulated = 0; last = performance.now();
    showPanel(null); saveProgress(); toastMessage('tip', {}, 3.3);
    canvas.focus({ preventScroll: true });
  }
  function resumeSaved(run) {
    if (!run) return;
    state = E.restore(E.serialize(run));
    if (!state) { saved = null; showPanel('menu'); return; }
    E.resize(state, preview.width, preview.height);
    particles = []; toast = null; saveAt = state.elapsed; accumulated = 0; last = performance.now();
    if (state.phase === 'playing') { E.setPaused(state, false); showPanel(null); canvas.focus({ preventScroll: true }); }
    else showPanel(state.phase);
  }
  function pause() {
    if (!state || state.phase !== 'playing') return;
    clearInput(); E.setPaused(state, true); saveProgress(); showPanel('pause');
  }
  function resume() {
    if (!state || state.phase !== 'playing') return;
    clearInput(); E.setPaused(state, false); accumulated = 0; last = performance.now();
    showPanel(null); canvas.focus({ preventScroll: true });
  }
  function newRun(mode) {
    if (!saved || saved.phase === 'won' || saved.phase === 'lost') return start(mode);
    confirmReturn = 'menu'; confirmAction = () => start(mode);
    showPanel('confirm');
  }
  function requestRestart() {
    confirmReturn = panel;
    confirmAction = () => start(state.mode, state.mode === 'daily' ? state.seed : undefined);
    showPanel('confirm');
  }
  function button(key, callback, css = '', values) {
    const b = document.createElement('button'); b.textContent = t(key, values); b.className = css;
    b.dataset.action = key; b.addEventListener('click', callback); $('panel-actions').append(b); return b;
  }
  function stats() {
    $('panel-stats').hidden = false;
    for (const [key, value] of [['resultScore', state.score.toLocaleString(I.language)], ['resultTime', timeText(state.elapsed)], ['resultWaves', state.wave], ['ore',state.ore], ['combo','×'+state.record], ['routes',state.routes]]) {
      const cell = document.createElement('div'), label = document.createElement('span'), strong = document.createElement('strong');
      label.textContent = t(key); strong.textContent = value; cell.append(label, strong); $('panel-stats').append(cell);
    }
  }
  function cause() {
    return t(({rock:'causeRock',saucer:'causeSaucer',enemyBullet:'causeLight'})[state.cause] || 'lostBody');
  }
  function logButton() {
    button('review', () => { reviewReturn = panel; showPanel('review'); });
  }
  // Draw the actual last twelve sectors, oldest to newest. The rows below
  // carry the same values as text for small displays and screen readers.
  function plotLog(list, logs) {
    if (logs.length < 2) return;
    const chart = document.createElement('canvas');
    chart.width = 720; chart.height = 164;
    chart.setAttribute('aria-hidden','true'); chart.className = 'log-chart';
    const pen = chart.getContext('2d');
    pen.scale(2,2);
    pen.lineJoin = pen.lineCap = 'round';
    const step = 312 / (logs.length-1);
    const peak = Math.max(1,...logs.map(r=>r.ore));
    pen.lineWidth = 1; pen.strokeStyle = '#9f936744';
    for (let y=10;y<=60;y+=25) {
      pen.beginPath(); pen.moveTo(8,y); pen.lineTo(352,y); pen.stroke();
    }
    const x = i=>24+step*i;
    pen.textAlign = 'center'; pen.font = '12px Segoe UI';
    logs.forEach((r,i)=>{
      const h = 48*r.ore/peak, cx = x(i);
      if (r.ore) {
        pen.beginPath(); pen.moveTo(cx-7,60); pen.lineTo(cx-6,61-h);
        pen.lineTo(cx,56-h); pen.lineTo(cx+7,61-h); pen.lineTo(cx+7,60);
        pen.closePath(); pen.fillStyle='#b6dcd8';pen.fill();
        pen.strokeStyle='#4c878e'; pen.stroke();
        pen.beginPath();pen.moveTo(cx-6,61-h);pen.lineTo(cx,64-h);pen.lineTo(cx+7,61-h);
        pen.moveTo(cx,64-h);pen.lineTo(cx-2,60);pen.stroke();
      }
      pen.fillStyle='#695b44';pen.fillText(r.wave,cx,75);
    });
    pen.strokeStyle='#ab563a';pen.lineWidth=1.6;pen.beginPath();
    logs.forEach((r,i)=>pen.lineTo(x(i),60-10*r.hull));
    pen.stroke();
    logs.forEach((r,i)=>{
      pen.fillStyle='#ffe2b5';pen.beginPath();pen.arc(x(i),60-10*r.hull,3,0,Math.PI*2);
      pen.fill();pen.stroke();
    });
    const legend=document.createElement('p');
    legend.textContent='◆ '+t('ore')+' · '+peak+'   /   ♥ '+t('hulls')+' · 5';
    list.append(legend, chart);
  }
  function drawLog() {
    $('panel-title').textContent = t('review');
    $('panel-body').textContent = t('upgradeStatus', { c:state.upgrades.cannon, e:state.upgrades.engine, s:state.upgrades.shield }) +
      (state.module ? ' · '+t(state.module) : '') + (state.cause ? '\n'+cause() : '');
    const list = $('module-list'); list.hidden = false;
    const logs = [...state.log];
    if (state.phase === 'playing' || !logs.length) logs.push(E.entry(state));
    plotLog(list, logs);
    for (const r of logs.reverse()) {
      const line = document.createElement('div');
      line.className = 'route-row';
      const total = {calm:0, gates:3, rescue:2, bloom:1, relay:3}[r.kind];
      const title = document.createElement('strong'), body = document.createElement('span');
      title.textContent = '#' + r.wave + ' · ' + timeText(r.time) + ' · ' + t('score') + ' ' + r.score;
      body.textContent = t(r.kind) + (total ? ' '+r.step+'/'+total : '') + '\n' +
        t('ore') + ' +' + r.ore + ' · ' + t('hulls') + ' ' + r.hull + (r.losses ? ' (−'+r.losses+')' : '') +
        (r.module ? ' · ' + t(r.module) : '');
      line.append(title,body); list.append(line);
    }
    button('backGame', () => showPanel(reviewReturn),'primary');
  }
  function modules() {
    const list = $('module-list');
    list.replaceChildren(); list.hidden = false;
    const note = document.createElement('p');
    note.textContent = t('ore')+' ◆ '+state.wallet+'  ·  '+t('mod')+'  '+(state.module ? t(state.module) : '—');
    list.append(note);
    const fee = E.relayFee(state);
    for (const key of [...E.MODULES, 'patch', ...(fee ? ['relay'] : [])]) {
      const el = document.createElement('button'), cost = key === 'relay' ? fee : key === 'patch' ? 6 : 3;
      const current = key === state.module;
      el.textContent = (current ? '✓ ' : '') + t(key) + (current ? '' : ' ◆'+cost);
      el.dataset.module = key;
      el.disabled = current || state.wallet < cost || (key === 'patch' && state.lives === 5);
      el.setAttribute('aria-pressed',String(key === selected));
      el.title = t(key === 'patch' ? key : key + 'Desc');
      el.setAttribute('aria-label', el.textContent+' · '+el.title);
      el.onclick = () => {
        selected = selected === key ? '' : key;
        modules(); list.querySelector('[data-module="'+key+'"]').focus({preventScroll:true});
      };
      list.append(el);
    }
    $('panel-body').textContent = t('waveBody', { next: state.wave + 1 }) + (state.wave % 3 === 0 ? '\n' + t('repairBonus') : '') +
      '\n↗ '+t(selected==='relay'?'relay':E.mission(state,state.wave+1));
    const desc = document.createElement('small');
    desc.textContent = selected ? t(selected === 'patch' ? selected : selected+'Desc') : t('modHint');
    list.append(desc);
  }
  function upgradeButton(key) {
    const full = key === 'repair' && state.lives >= 5;
    const b = button(key === 'shield' ? 'shieldUpgrade' : key, () => {
      if (E.chooseUpgrade(state, key, selected)) {
        clearInput(); particles = []; toast = null; showPanel(null); saveProgress();
        toastMessage('toastWave', { wave: state.wave }); canvas.focus({ preventScroll: true });
      }
    }, 'upgrade');
    b.replaceChildren();
    const name = document.createElement('strong'); name.textContent = t(full ? 'repairFull' : key === 'shield' ? 'shieldUpgrade' : key);
    const rank = document.createElement('em'); rank.textContent = key === 'repair' ? '+1' : t('rank', { level: state.upgrades[key] + 1 });
    const desc = document.createElement('small'); desc.textContent = t(key === 'shield' ? 'shieldDesc' : key + 'Desc');
    b.append(name, rank, desc);
  }
  function renderPanel(focus = false) {
    $('overlay').hidden = !panel;
    if (panel) document.querySelector('.shell').dataset.panel = panel;
    else delete document.querySelector('.shell').dataset.panel;
    canvas.tabIndex = panel ? -1 : 0;
    $('card').dataset.panel = panel || 'flight';
    controls.forEach(b => { b.disabled = !isFlying(); });
    $('pause').disabled = !state || state.phase !== 'playing' || (panel !== null && panel !== 'pause');
    $('pause').textContent = state?.paused ? '▷' : 'Ⅱ';
    $('pause').setAttribute('aria-label', t(state?.paused ? 'resume' : 'pause'));
    $('pause').title = t(state?.paused ? 'resume' : 'pause');
    $('module-list').hidden = true; $('module-list').replaceChildren();
    if (!panel) { updateHud(true); draw(); return; }
    $('panel-actions').replaceChildren(); $('panel-stats').replaceChildren(); $('panel-stats').hidden = true;
    $('intro-art').style.display = panel === 'menu' ? '' : 'none';
    $('panel-kicker').textContent = panel !== 'menu' && state?.mode === 'daily' ?
      t('daily') + ' · ' + dateLabel(state.seed) : t('kicker');
    $('panel-body').textContent = ''; $('panel-foot').textContent = '';
    if (panel === 'menu') {
      $('panel-title').textContent = t('name'); $('panel-body').textContent = t('intro');
      if (saved) {
        const b = button('continueSave', () => resumeSaved(saved), 'primary');
        b.textContent += ' · ' + (saved.mode === 'daily' ? dateLabel(saved.seed) : saved.mode === 'endless' ? '∞' : '12') + ' / #' + saved.wave;
      }
      button('campaign', () => newRun('campaign'), saved ? '' : 'primary');
      button('endless', () => newRun('endless'), 'secondary');
      syncDaily();
      const flight = button('daily', () => {
        syncDaily();
        if (daySave) resumeSaved(daySave); else start('daily');
      }, 'daily');
      flight.textContent += (daySave?.seed === today() ? ' ▷ #'+daySave.wave : '')+'   ·   ' + dateLabel(today()) + (daily.seed === today() ? '  ★ ' + daily.score : '');
      $('panel-foot').textContent = (storageWorks ? '' : t('noSaveFoot') + '\n') + t('best', { score: best.toLocaleString(I.language) });
    } else if (panel === 'review') {
      drawLog();
    } else if (panel === 'help') {
      $('panel-title').textContent = t('helpTitle'); $('panel-body').textContent = [t('intro'),t('guide'),...E.MODULES.map(k=>t(k)+' · '+t(k+'Desc')),t('helpText')].join('\n\n');
      button('backGame', closeHelp, 'primary'); $('panel-foot').textContent = t('helpFoot');
    } else if (panel === 'pause') {
      $('panel-title').textContent = t('pauseTitle'); $('panel-body').textContent = t('pauseBody');
      button('resume', resume, 'primary'); button('restart', requestRestart); logButton();
      button('menu', () => { saveProgress(); showPanel('menu'); });
      $('panel-foot').textContent = pauseNote();
    } else if (panel === 'confirm') {
      $('panel-title').textContent = t('confirmTitle'); $('panel-body').textContent = t('confirmBody');
      button('cancel', () => showPanel(confirmReturn), 'primary'); button('startOver', () => confirmAction());
    } else if (panel === 'intermission') {
      $('panel-title').textContent = t('waveTitle', { wave: state.wave });
      $('panel-kicker').textContent = (state.mode === 'daily' ? dateLabel(state.seed) + ' · ' : '') +
        t('hulls')+' '+state.lives+' · '+t('ore')+' +'+state.route.ore+' · '+timeText(state.waveElapsed);
      modules();
      const choices = E.availableUpgrades(state);
      (choices.length ? choices : ['repair']).forEach(upgradeButton);

    } else if (panel === 'won' || panel === 'lost') {
      $('panel-title').textContent = t(panel + 'Title'); $('panel-body').textContent = t(panel + 'Body'); stats();
      if (panel === 'lost') $('panel-body').textContent = cause();
      if (panel === 'won' && state.mode === 'daily') {
        $('panel-title').textContent = t('dailyWon');
        $('panel-body').textContent = daily.seed === state.seed ? '★ ' + t('best', {score:daily.score}) : I.t('common.sessionOnly');
      }
      if (panel === 'won' && state.mode === 'campaign') button('continueEndless', () => {
        E.continueEndless(state); showPanel('intermission'); saveProgress();
      }, 'primary');
      logButton();
      button('playAgain', () => start(state.mode, state.mode === 'daily' ? state.seed : undefined), panel === 'lost' ? 'primary' : '');
      button('menu', () => showPanel('menu'));
      if (state.mode !== 'daily') $('panel-foot').textContent = t('best', { score: best.toLocaleString(I.language) });
    }
    draw();
    if (focus) { $('card').scrollTop = 0; $('card').focus({ preventScroll: true }); }
    updateHud(true);
  }
  function showPanel(next) {
    trail = []; floaters = [];
    if (next !== 'help' && next !== 'intermission') selected = '';
    panel = next; clearInput(); renderPanel(true);
    if (isFlying()) { last = performance.now(); accumulated = 0; schedule(); }
  }
  function showHelp() {
    if (panel === 'help') { closeHelp(); return; }
    helpReturn = panel;
    if (isFlying()) { E.setPaused(state, true); saveProgress(); }
    showPanel('help');
  }
  function closeHelp() { if (helpReturn === null) resume(); else showPanel(helpReturn); }
  function updateHud(force = false) {
    const s = state || preview, n = targetCount(s);
    const idle = stick && s.route.idle >= 2.5;
    const out = stick && !E.guidance(s).near;
    const cool = Math.ceil(s.ship.shieldCooldown), active = s.ship.invulnerable > 0 && s.ship.respawn <= 0;
    const protection = active ? Math.ceil(s.ship.invulnerable) : 0;
    const signature = [s.wave, s.score, s.lives, n, Math.floor(s.elapsed), panel, I.language, s.wallet, s.chain, s.route.step, s.route.relay && Math.floor(s.waveElapsed), Math.ceil(s.route.slow), !!stick, out, idle, cool, protection, ...Object.values(s.upgrades)].join('|');
    if (signature !== lastHud || force) {
      lastHud = signature;
      $('wave').textContent = String(s.wave).padStart(2, '0') + (s.mode === 'campaign' ? ' / 12' : s.mode === 'daily' ? ' / 3' : ' / ∞');
      $('score').textContent = String(s.score).padStart(6, '0'); $('lives').textContent = s.lives;
      $('targets').textContent = n; $('time').textContent = timeText(s.elapsed);
      const mark = E.beacon(s), kind = E.mission(s);
      $('ore').textContent = s.wallet;
      $('objective').textContent = mark ? t(kind)+' '+s.route.step+'/'+mark.total + (mark.left ? ' · '+Math.ceil(mark.left)+'s' : '') :
        kind === 'relay' && s.route.step<3 ? '× '+t('relay')+' '+s.route.step+'/3' : kind === 'calm' ? t('calm') : '✓ '+t('complete') + (s.route.slow ? ' · '+Math.ceil(s.route.slow) : '');
      $('upgrade-status').textContent = idle ? t('motion') : out ? t('closer') : s.chain ? '◆ ×'+s.chain : s.module ? t(s.module) : '↔ ↕';
      $('shield-status').hidden = !state || !active || !!panel;
      if (active) {
        $('shield-status').textContent = '◌ ' + protection;
        $('shield-status').title = t('invulnerable', {seconds:protection});
      }
      $('shield-clock').textContent = cool ? cool : '◇';
      const shieldButton = document.querySelector('[data-control="shield"]');
      shieldButton.title = t(cool ? 'shieldCooling' : 'shieldReady', { seconds: cool });
      shieldButton.setAttribute('aria-label', t('shieldLabel') + '. ' + shieldButton.title);
      const aria = t('canvasState', { name: t('name'), wave: s.wave, score: s.score, lives: s.lives, count: n });
      if (aria !== lastAria) { canvas.setAttribute('aria-label', aria); lastAria = aria; }
    }
    if (toast && s.elapsed < toast.until && !panel) {
      if ($('toast').hidden) $('toast').hidden = false;
      if (force) $('toast').textContent = t(toast.key, toast.values);
    }
    else if (!$('toast').hidden) $('toast').hidden = true;
  }
  function eventEffects() {
    for (const event of state.events) {
      if (event.type === 'rock' || event.type === 'damage' || event.type === 'hit') {
        if (!reducedMotion.matches) for (let i = 0; i < (event.type === 'damage' ? 20 : 8); i++) {
          const angle = i * 2.39996 + state.elapsed, speed = 20 + (i % 4) * 18;
          particles.push({ x: event.x, y: event.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
            born: state.elapsed, life: 0.5 + (i % 3) * 0.18, color: event.type === 'damage' ? '#986d60' : '#7b876a' });
        }
      }
      if (event.type === 'collect') floaters.push({...event,born:state.elapsed});
      if (event.type === 'beacon' && event.done) toastMessage('complete',{},1.4);
      if (event.type === 'saucer') toastMessage('toastSaucer');
      if (event.type === 'respawn') toastMessage('toastRespawn');
      if (event.type === 'damage') announce(t('canvasState', { name: t('name'), wave: state.wave, score: state.score, lives: state.lives, count: targetCount(state) }));
    }
    if (state.phase !== 'playing') {
      saveProgress(); showPanel(state.phase);
      announce($('panel-title').textContent);
    }
  }

  function pencilPath(points, close = false) {
    ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); if (close) ctx.closePath();
  }
  function drawRock(a) {
    ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.angle);
    const rockArt = rocks[a.size];
    if (rockArt?.naturalWidth) {
      const r = a.radius;
      ctx.drawImage(rockArt, -r, -r, r * 2, r * 2);
      if (a.size === 1) {
        pencilPath([[0,-6],[6,-9],[9,-2],[4,2]],true);
        ctx.fillStyle='#81d1d7';ctx.fill();ctx.lineWidth=1.3;ctx.strokeStyle='#2a637b';ctx.stroke();
      } else {
        pencilPath([[-r*.9,r*.1],[-r*.58,0],[-r*.45,r*.2],[-r*.1,r*.04]]);
        ctx.strokeStyle='#72421e9e';ctx.lineWidth=2;ctx.stroke();
        ctx.translate(0,1.6);ctx.strokeStyle='#fff4ba99';ctx.lineWidth=1;ctx.stroke();
      }
      ctx.restore();
      return;
    }
    const points = a.shape.map((r, i) => [Math.cos(i / 11 * Math.PI * 2) * a.radius * r, Math.sin(i / 11 * Math.PI * 2) * a.radius * r]);
    pencilPath(points, true); ctx.fillStyle = ['','#dce6e7','#dce5d8','#e9e1cd'][a.size]; ctx.fill();
    ctx.strokeStyle = '#64715b'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = '#99a28b'; ctx.lineWidth = 0.75;
    for (let i = -3; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-a.radius, i * 7); ctx.lineTo(a.radius * 0.2, i * 7 - a.radius * 0.6); ctx.stroke(); }
    const r = a.radius;
    pencilPath([[-r*.28,-r*.57],[r*.1,-r*.23],[r*.3,-r*.29],[r*.52,-r*.03]]);
    ctx.strokeStyle = '#68705a82'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r*.19, r*.28, r*.2, r*.11, -.4, 0, Math.PI * 2);
    ctx.fillStyle = '#78826c45'; ctx.fill(); ctx.stroke();
    ctx.restore(); ctx.scale(0.92, 0.95); ctx.translate(0.7, -0.6);
    pencilPath(points, true); ctx.lineWidth = 0.65; ctx.strokeStyle = '#7d88726b'; ctx.stroke(); ctx.restore();
  }
  function drawSaucer(a) {
    ctx.save(); ctx.translate(a.x, a.y); const r = a.radius;
    if (art.saucer?.naturalWidth) {
      ctx.drawImage(art.saucer, -r, -r*.76, r*2, r*1.4);
    } else {
      ctx.strokeStyle = '#7b4740'; ctx.lineWidth = 1.8; ctx.fillStyle = '#df8566';
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * .35, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -r * .16, r * .47, r * .48, 0, Math.PI, 0);
      ctx.fillStyle = '#97d0cf'; ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = '#744732';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < a.hp; i++) { ctx.beginPath(); ctx.arc((i - (a.hp - 1) / 2) * 7, r * .83, 2, 0, Math.PI * 2); ctx.fillStyle = '#fff4bf'; ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  function drawShip(p, s, scale) {
    if (p.respawn > 0) return;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle + Math.PI / 2);
    // Keep the paper silhouette visible at small CSS sizes, independent of world physics.
    const span = Math.min(64, Math.max(42, 27 / scale));
    const ring = Math.max(25, span * .72);
    if (p.invulnerable > 0) {
      ctx.strokeStyle = '#457c8e'; ctx.lineWidth = Math.max(1.6, 1.2 / scale); ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.arc(0, 0, ring, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
    if (isFlying() && (input().thrust || stick?.ax || stick?.ay)) {
      const extra = reducedMotion.matches ? 8 : 6 + Math.sin(s.elapsed * 35) * 4;
      const tail = span * .42;
      pencilPath([[-6,tail-5],[0,tail+extra+5],[6,tail-5]],true);
      ctx.fillStyle='#ffd27a';ctx.fill();ctx.strokeStyle='#b1662a';ctx.lineWidth=1.6;ctx.stroke();
    }
    if (art.glider?.naturalWidth) {
      ctx.scale(span / 32, span / 32);
      ctx.drawImage(art.glider, -15, -17, 30, 32);
      ctx.restore();
      return;
    }
    pencilPath([[0,-17],[12,14],[0,8],[-12,14]],true); ctx.fillStyle = '#e6dfba'; ctx.fill(); ctx.strokeStyle = '#475f43'; ctx.lineWidth = 2; ctx.stroke();
    pencilPath([[0,-15],[10,12],[0,8]],true); ctx.fillStyle = '#a7bc9d'; ctx.fill();
    pencilPath([[0,-11],[0,8],[8,11]]); ctx.lineWidth = 0.8; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0,-.8,2.6,3.8,0,0,Math.PI*2); ctx.fillStyle='#809fa4'; ctx.fill(); ctx.stroke();
    pencilPath([[-7,9],[-5,6],[-3,7]]); ctx.strokeStyle='#a99662'; ctx.stroke();
    ctx.restore();
  }
  function wrapped(a, s, paint) {
    const margin = a.radius + 36;
    const xs = [0], ys = [0];
    if (a.x < margin) xs.push(s.width); else if (a.x > s.width - margin) xs.push(-s.width);
    if (a.y < margin) ys.push(s.height); else if (a.y > s.height - margin) ys.push(-s.height);
    for (const x of xs) for (const y of ys) { ctx.save(); ctx.translate(x, y); paint(a); ctx.restore(); }
  }
  function circle(x,y,r,ink,fill,weight = 2) {
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
    if (fill) { ctx.fillStyle=fill; ctx.fill(); }
    if (ink) { ctx.strokeStyle=ink; ctx.lineWidth=weight; ctx.stroke(); }
  }
  function crystal(g, scale) {
    ctx.save(); ctx.translate(g.x, g.y);
    const k = Math.max(1, .58 / scale);
    ctx.scale(k,k);
    if (g.age > 7) ctx.globalAlpha = Math.max(.28,(9-g.age)/2);
    ctx.rotate(.25 + (reducedMotion.matches ? 0 : Math.sin(g.age * 3)*.28));
    ctx.lineJoin = 'round';
    circle(0,1,15,null,'#81c8cf35');
    pencilPath([[-9,-2],[-3,-12],[5,-9],[9,1],[0,13]],true);
    ctx.fillStyle='#73b5bd'; ctx.fill(); ctx.strokeStyle='#345d73'; ctx.lineWidth=1.9; ctx.stroke();
    pencilPath([[-3,-11],[2,-3],[-8,-2]],true); ctx.fillStyle='#fffbe7';ctx.fill();
    pencilPath([[2,-3],[5,-8],[8,1],[1,11]],true);ctx.fillStyle='#418398';ctx.fill();
    pencilPath([[-8,-2],[2,-3],[0,10]],true);ctx.fillStyle='#bce9de';ctx.fill();
    ctx.restore();
  }
  function pod(x,y,k) {
    ctx.save(); ctx.translate(x,y); ctx.scale(k,k);ctx.rotate(.15);
    ctx.lineJoin='round';
    pencilPath([[-8,-6],[-19,9],[-6,8],[6,8],[19,9],[8,-6]],true);
    ctx.fillStyle='#d67856';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#875138';ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,0,11,15,0,0,Math.PI*2);ctx.fillStyle='#fff0bb';ctx.fill();ctx.stroke();
    circle(0,-3,8,'#77583c','#91cfd1'); circle(-3,-5,2,null,'white');
    pencilPath([[-6,9],[0,10],[6,9]]);ctx.strokeStyle='#b88c48';ctx.stroke();
    ctx.restore();
  }
  function drawBeacon(s, mark) {
    if (!mark) return;
    ctx.save(); ctx.translate(mark.x,mark.y);
    const r = mark.radius, ink = '#597d63', t = reducedMotion.matches ? 0 : s.elapsed;
    circle(0,0,r,ink,'#9bd1aa24',2.7);
    ctx.save();ctx.rotate(t*.46);ctx.setLineDash([12,11]);circle(0,0,r-7,'#769454',null,2);ctx.restore();
    if (mark.kind === 'relay') {
      ctx.save();ctx.rotate(mark.heading);
      ctx.lineWidth=4;ctx.strokeStyle='#b36534';
      pencilPath([[r-7,-10],[r+6,0],[r-7,10]]);ctx.stroke();
      ctx.setLineDash([5,6]);pencilPath([[-r-34,0],[-r+5,0]]);ctx.stroke();ctx.restore();
    }
    if (mark.kind === 'bloom') {
      ctx.save();ctx.rotate(-t*.19);
      for(let i=0;i<7;i++){
        ctx.rotate(Math.PI*2/7);
        ctx.beginPath();ctx.ellipse(2,-38,11,26,.12,0,Math.PI*2);
        ctx.fillStyle='#c4dcc388';ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle='#729278';ctx.stroke();
        pencilPath([[0,-17],[2,-45],[7,-51]]);ctx.stroke();
      }
      ctx.restore();circle(0,0,14,'#935b36','#e7b957');
      ctx.beginPath();ctx.arc(0,0,r,-Math.PI/2,Math.PI*2*s.route.charge/.45-Math.PI/2);
      ctx.strokeStyle='#b87c34';ctx.lineWidth=8;ctx.stroke();
    } else if (mark.kind === 'rescue' && !s.route.step) pod(0,0,1.55);
    else {
      for (let i=0;i<4;i++) {
        ctx.rotate(Math.PI/2);
        pencilPath([[0,-r-10],[7,-r],[0,-r+10],[-7,-r]],true);
        ctx.fillStyle='#f6cc74';ctx.strokeStyle='#936030';ctx.fill();ctx.stroke();
      }
      ctx.font='bold 34px Georgia';ctx.fillStyle='#436653';ctx.textAlign='center';
      ctx.fillText(mark.kind === 'rescue' ? '⚓' : s.route.step+1,0,11);
    }
    ctx.restore();
    if (mark.kind === 'rescue' && s.route.step && !s.ship.respawn) {
      const p=s.ship, a=Math.hypot(p.vx,p.vy)>10 ? Math.atan2(p.vy,p.vx) : p.angle;
      const x=p.x-48*Math.cos(a),y=p.y-48*Math.sin(a);
      pencilPath([[p.x,p.y],[x,y]]);ctx.lineWidth=2;ctx.strokeStyle='#976b36';ctx.stroke();pod(x,y,.8);
    }
  }
  function instruments(s,scale) {
    const p = s.ship;
    if (p.respawn>0) return;
    if (stick) {
      const {target:goal,near,range} = E.guidance(s);
      if (!near) {
        ctx.save();ctx.setLineDash([6,12]);circle(p.x,p.y,range,'#326e884f',null,2.5);ctx.restore();
      }
      if (goal) {
        ctx.save();ctx.translate(goal.x,goal.y);ctx.lineWidth=2.5/Math.sqrt(scale);ctx.strokeStyle=near && s.route.idle < 2.5 ? '#aa5025' : '#367485';
        for(let i=0;i<4;i++){
          const r=goal.radius+7;
          ctx.rotate(Math.PI/2);
          pencilPath([[-8,-r-4],[0,-r],[8,-r-4]]);ctx.stroke();
        }
        ctx.restore();
      }
    }
    for (const dot of trail) circle(dot.x,dot.y,2.6*(1-(s.elapsed-dot.born)/.56),null,'#aa844786');
    const speed = Math.hypot(p.vx,p.vy);
    if (speed > 30) {
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx));
      ctx.strokeStyle='#40747f';ctx.lineWidth=2.2;
      const d=36+speed*.14;
      pencilPath([[26,0],[d,0],[d-7,-5],[d,0],[d-7,5]]);ctx.stroke();ctx.restore();
    }
    if (s.module === 'magnet' && (input().brake || stick && !stick.ax && !stick.ay)) {
      ctx.save();ctx.setLineDash([3,14]);circle(p.x,p.y,310,'#41889867');ctx.restore();
    }
  }
  function feedback(s,scale) {
    floaters = floaters.filter(f=>s.elapsed-f.born<.8);
    ctx.save();ctx.font='bold '+Math.max(16,13/scale)+'px Segoe UI';ctx.textAlign='center';
    floaters.slice(-3).forEach((f,i) => {
      const age=(s.elapsed-f.born)/.8;
      ctx.globalAlpha=1-age*age;
      const y=Math.max(17/scale,f.y-28-(reducedMotion.matches?0:age*36)-i*15);
      const x=Math.max(35/scale, Math.min(s.width-35/scale,f.x));
      ctx.strokeStyle='#fff7e2';ctx.lineWidth=4;ctx.strokeText('+'+f.points,x,y);
      ctx.fillStyle='#286276';ctx.fillText('+'+f.points,x,y);
    });
    ctx.restore();
    if (stick) {
      const box=canvas.getBoundingClientRect(), x=stick.x-box.left, y=stick.y-box.top;
      ctx.save();ctx.setTransform(view.dpr,0,0,view.dpr,0,0);
      circle(x,y,39,'#385e6a95','#faf9e259',1.4);
      const dx=stick.ax*37,dy=stick.ay*37;
      pencilPath([[x,y],[x+dx,y+dy]]);ctx.strokeStyle='#385e6ab0';ctx.lineWidth=3;ctx.stroke();
      circle(x+dx,y+dy,11,'#375e63','#b4d5d7cd',1.4);ctx.restore();
    }
  }
  function draw() {
    const s = state || preview;
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0); ctx.clearRect(0, 0, view.w, view.h);
    const scale = Math.min(view.w / s.width, view.h / s.height);
    const ox = (view.w - s.width * scale) / 2, oy = (view.h - s.height * scale) / 2;
    ctx.translate(ox, oy); ctx.scale(scale, scale);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, s.width, s.height); ctx.clip();
    ctx.fillStyle = s.route.slow ? '#edf2df' : '#fdf1dc';
    ctx.fillRect(0, 0, s.width, s.height);
    for (let i = 0; i < 46; i++) {
      const x = ((i * 0.61803398 + 0.07) % 1) * s.width, y = ((i * 0.41421356 + 0.23) % 1) * s.height;
      ctx.strokeStyle = i % 7 === 0 ? '#91683b' : '#a6a47c'; ctx.lineWidth = 0.8;
      const size = i % 7 === 0 ? 4.6 : 1.1;
      if (i % 11 === 0) {
        pencilPath([[x,y-8],[x+2,y-2],[x+6,y],[x+2,y+2],[x,y+8],[x-2,y+2],[x-6,y],[x-2,y-2]],true);
        ctx.fillStyle='#f6cf7a';ctx.fill();ctx.strokeStyle='#d69a45';ctx.stroke();
        continue;
      }
      pencilPath([[x-size,y],[x+size,y]]); ctx.stroke(); pencilPath([[x,y-size],[x,y+size]]); ctx.stroke();
    }
    ctx.strokeStyle = '#b7956557'; ctx.lineWidth = 1; ctx.setLineDash([3, 10]);
    ctx.beginPath(); ctx.ellipse(s.width / 2, s.height / 2, s.width * 0.32, s.height * 0.34, -0.15, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    trail=trail.filter(d=>s.elapsed-d.born < .56);
    drawBeacon(s,E.beacon(s));
    for (const a of s.gems) wrapped(a,s,g=>crystal(g,scale));
    instruments(s,scale);
    for (const a of s.rocks) wrapped(a, s, drawRock);
    for (const a of s.saucers) wrapped(a, s, drawSaucer);
    for (const b of [...s.bullets, ...s.enemyBullets]) wrapped(b, s, a => {
      ctx.beginPath(); ctx.arc(a.x, a.y, a.type === "bullet" ? Math.max(3,2.2/scale) : Math.max(6,3/scale), 0, Math.PI * 2); ctx.lineWidth = 1.8;
      if (a.type === 'bullet') { ctx.fillStyle = '#eda438'; ctx.fill(); ctx.strokeStyle='#975723';ctx.stroke(); }
      else { ctx.lineWidth = 3; ctx.strokeStyle = '#b54332'; ctx.stroke(); circle(a.x,a.y,2,null,'#b54332'); }
    });
    wrapped(s.ship, s, p => drawShip(p, s, scale));
    if (state) {
      particles = particles.filter(p => s.elapsed - p.born < p.life);
      for (const p of particles) {
        const age = s.elapsed - p.born; ctx.globalAlpha = 1 - age / p.life;
        ctx.strokeStyle = p.color; ctx.lineWidth = 1.5;
        pencilPath([[p.x + p.vx * age, p.y + p.vy * age],[p.x + p.vx * (age + .045), p.y + p.vy * (age + .045)]]); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (state) feedback(s,scale);
    ctx.restore();
  }
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(frame);
  }
  function frame(now) {
    scheduled = false;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0; last = now;
    if (isFlying()) {
      accumulated += dt;
      while (accumulated >= 1 / 60 && isFlying()) {
        E.advance(state, input(), 1 / 60); taps.clear();
        if (!reducedMotion.matches && state.ship.respawn <= 0 && Math.hypot(state.ship.vx,state.ship.vy)>25)
          trail.push({x:state.ship.x,y:state.ship.y,born:state.elapsed}); accumulated -= 1 / 60; eventEffects();
      }
      if (state.elapsed - saveAt >= 5) { saveProgress(); saveAt = state.elapsed; }
    } else accumulated = 0;
    if (isFlying()) { updateHud(); draw(); }
    if (isFlying()) schedule();
  }
  canvas.addEventListener('pointerdown', e => {
    if (!isFlying() || stick || e.button !== 0) return;
    e.preventDefault(); canvas.setPointerCapture(e.pointerId);
    stick = {id:e.pointerId,x:e.clientX,y:e.clientY,ax:0,ay:0};
    toast = null;
  });
  canvas.addEventListener('pointermove', e => {
    if (stick?.id !== e.pointerId) return;
    const x = e.clientX - stick.x, y = e.clientY - stick.y, d = Math.hypot(x,y);
    const strength = Math.min(1, Math.max(0, (d-5)/42)) / (d || 1);
    stick.ax = x * strength; stick.ay = y * strength;
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(type, e => { if (stick?.id === e.pointerId) stick = null; });
  }
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  for (const b of controls) {
    b.addEventListener('pointerdown', event => {
      if (!isFlying()) return; event.preventDefault();
      b.setPointerCapture(event.pointerId); pointers.set(event.pointerId, b.dataset.control); taps.add(b.dataset.control); b.classList.add('held');
    });
    const release = event => {
      pointers.delete(event.pointerId);
      if (![...pointers.values()].includes(b.dataset.control)) b.classList.remove('held');
    };
    b.addEventListener('pointerup', release); b.addEventListener('pointercancel', release); b.addEventListener('lostpointercapture', release);
    b.addEventListener('contextmenu', event => event.preventDefault());
    b.addEventListener('keydown', event => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      if (isFlying() && ['Space', 'Enter'].includes(event.code)) {
        event.preventDefault(); event.stopPropagation(); pointers.set('key-' + b.dataset.control, b.dataset.control); b.classList.add('held');
      }
    });
    b.addEventListener('keyup', event => {
      if (['Space', 'Enter'].includes(event.code)) { pointers.delete('key-' + b.dataset.control); b.classList.remove('held'); }
    });
    b.addEventListener('blur', () => { pointers.delete('key-' + b.dataset.control); b.classList.remove('held'); });
  }
  const flightKeys = ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','Space','KeyJ','ShiftLeft','ShiftRight','KeyX'];
  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.code === 'Escape' && panel === 'review') { showPanel(reviewReturn); return; }
    if (event.code === 'Escape' || event.code === 'KeyP') {
      if (event.repeat) return;
      if (panel === 'help') closeHelp(); else if (panel === 'pause') resume(); else if (isFlying()) pause();
      return;
    }
    if (isFlying() && flightKeys.includes(event.code) && !(event.code === 'Space' && event.target.closest?.('button,a,input,select,textarea'))) {
      event.preventDefault(); keys.add(event.code);
      if (!event.repeat && ['KeyX','ShiftLeft','ShiftRight','Space','KeyJ'].includes(event.code))
        taps.add(['Space','KeyJ'].includes(event.code) ? 'fire' : 'shield');
    }
  });
  window.addEventListener('keyup', event => keys.delete(event.code));
  $('pause').addEventListener('click', () => state?.paused ? resume() : pause());
  $('help').addEventListener('click', showHelp);
  function backgroundPause() { clearInput(); if (isFlying()) pause(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) backgroundPause(); });
  window.addEventListener('blur', backgroundPause);
  window.addEventListener('pagehide', () => { backgroundPause(); saveProgress(); });
  window.addEventListener('boopland:languagechange', () => { lastHud = ''; lastAria = ''; renderPanel(false); updateHud(true); });
  function pauseNote() {
    if (state.mode === 'daily' && state.seed !== today()) return I.t('common.sessionOnly');
    return t(storageWorks ? 'resumeFoot' : 'noSaveFoot');
  }
  function refreshDailyMenu() {
    if (panel === 'pause') $('panel-foot').textContent = pauseNote();
    if (panel !== 'menu') return;
    const focused = document.activeElement?.dataset.action;
    renderPanel(false);
    if (focused) $('panel-actions').querySelector('[data-action="' + focused + '"]')?.focus({ preventScroll: true });
  }
  window.BooplandDay?.onChange(refreshDailyMenu);
  window.addEventListener('storage', e => {
    if (e.key === DAY_SAVE || e.key === DAILY_KEY || e.key === null) refreshDailyMenu();
  });
  new ResizeObserver(dimensions).observe(stage);
  dimensions(); renderPanel(false);
})();
