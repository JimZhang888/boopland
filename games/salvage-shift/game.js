(() => {
  'use strict';
  const E = window.SalvageEngine, I = window.BooplandI18n, $ = id => document.getElementById(id), t = (key, values) => I.t('salvage.' + key, values);
  const canvas = $('world'), ctx = canvas.getContext('2d'), KEY = 'boopland-salvage-shift-v1';
let state, storageFailed = false, corrupted = false, saved;
  try { saved = localStorage.getItem(KEY); } catch { storageFailed = true; }
  if (saved) { state = E.restore(saved); corrupted = !state; }
  if (!state) state = E.create((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0);
  let mapMode = false, modalMode = '', noticeUntil = 0, lastEvent = state.eventId, lastStatus = state.status, lastSave = 0;
  let pressed = new Set(), pad = { x: 0, y: 0 }, width = 0, height = 0, camera = { x: 0, y: 0, scale: 1 }, previousTime = 0;
  const formatTime = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`;
  function save() {
    try { localStorage.setItem(KEY, E.serialize(state)); }
    catch { if (!storageFailed) notice('storageOff'); storageFailed = true; }
  }
  function notice(key) { $('notice').textContent = t(key); noticeUntil = performance.now() + 3600; $('notice').classList.add('visible'); }
  function clearInput() { pressed.clear(); pad = { x: 0, y: 0 }; }
  function el(tag, text, className) { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (className) n.className = className; return n; }
  function button(key, action, primary = false) {
    const b = el('button', t(key), primary ? 'primary' : ''); b.addEventListener('click', action); return b;
  }
  function closeModal() { $('modal-layer').hidden = true; modalMode = ''; clearInput(); canvas.focus({ preventScroll: true }); }
  function resume() { E.start(state); closeModal(); save(); updateHUD(); }
  function showModal(mode) {
    modalMode = mode; clearInput(); $('modal-layer').hidden = false;
    const body = $('modal-content'), actions = $('modal-actions'); body.replaceChildren(); actions.replaceChildren();
    $('modal-eyebrow').textContent = t('night', { n: state.night + 1 }) + ' · ' + t('night' + state.night);
    const paragraph = (key, cls) => body.append(el('p', t(key), cls));
    if (mode === 'welcome' || mode === 'help') {
      $('modal-title').textContent = t('welcome');
      if (mode === 'welcome') {
        const cover = el('img', undefined, 'salvage-cover');
        cover.src = './cover-art-v2.webp';
        cover.alt = '';
        body.append(cover);
      }
      const list = el('div', undefined, 'guide-list');
      ['⌖', '♧', '▤', '◉', '☾'].forEach((icon, i) => { list.append(el('span', icon), el('p', t('guide' + (i + 1)))); }); body.append(list);
      body.append(el('hr')); paragraph('keyHint', 'small'); paragraph('saveInfo', 'small');
      if (corrupted) paragraph('corrupt', 'small'); if (storageFailed) paragraph('storageOff', 'small');
      if (['intermission', 'complete'].includes(state.status)) actions.append(button('close', () => showModal(state.status), true));
      else actions.append(button(state.status === 'ready' ? 'start' : 'resume', resume, true));
    } else if (mode === 'paused') {
      $('modal-title').textContent = t('paused'); paragraph('pausedBody'); paragraph('keyHint', 'small');
      actions.append(button('retry', () => showModal('restart')), button('resume', resume, true));
    } else if (mode === 'restart') {
      $('modal-title').textContent = t('confirmRestart'); paragraph('restartBody');
      actions.append(button('cancel', () => showModal('paused')), button('retry', () => { state = E.restart(state); E.start(state); closeModal(); save(); }, true));
    } else if (mode === 'lost') {
      $('modal-title').textContent = t('lost'); paragraph(state.reason); body.append(el('p', t('nightSummary', { value: state.delivered, quota: state.quota, time: formatTime(state.elapsed), warnings: state.warnings })));
      actions.append(button('help', () => showModal('helpLost')), button('retry', () => { state = E.restart(state); E.start(state); closeModal(); save(); }, true));
    } else if (mode === 'helpLost') {
      $('modal-title').textContent = t('help'); paragraph('guide2'); paragraph('guide3'); paragraph('guide4'); actions.append(button('close', () => showModal('lost'), true));
    } else if (mode === 'intermission' || mode === 'complete') {
      $('modal-title').textContent = t(mode === 'complete' ? 'complete' : 'intermission');
      if (mode === 'complete') paragraph('completeBody');
      body.append(el('p', t('nightSummary', { value: state.delivered, quota: state.quota, time: formatTime(state.elapsed), warnings: state.warnings })));
      const ledger = el('div', undefined, 'ledger');
      for (const [label, value] of [['quota', state.quota], ['earned', state.lastPayout], ['bank', state.bank]]) {
        const d = el('div'); d.append(el('strong', value), el('small', label === 'earned' ? t('earned', { value: '' }).trim() : t(label))); ledger.append(d);
      } body.append(ledger);
      if (mode === 'intermission') {
        for (const key of ['rack', 'padding', 'tool']) {
          const row = el('div', undefined, 'upgrade-row'), cost = E.cost(state, key), b = el('button', cost === null ? t('maxed') : t('buy', { cost }));
          b.disabled = cost === null || state.bank < cost;
          b.addEventListener('click', () => { if (E.buy(state, key)) { save(); showModal('intermission'); updateHUD(); } });
          row.append(el('strong', t(key) + ' ' + '●'.repeat(state.upgrades[key]) + '○'.repeat(2 - state.upgrades[key])), el('p', t(key + 'Desc')), b); body.append(row);
        }
        actions.append(button('next', () => { state = E.next(state); E.start(state); mapMode = false; closeModal(); save(); }, true));
      } else actions.append(button('new', () => { state = E.create((Date.now() ^ state.seed) >>> 0); showModal('welcome'); save(); }, true));
    }
    body.scrollTop = 0;
    requestAnimationFrame(() => actions.querySelector('button')?.focus({ preventScroll: true }));
  }
  function act(action) { action(state); save(); updateHUD(); synchronize(); }
  function pauseGame() {
    if (state.status === 'active') { E.pause(state); showModal('paused'); save(); }
    else if (state.status === 'paused') resume();
  }
  $('pause').addEventListener('click', pauseGame);
  $('help').addEventListener('click', () => {
    if (state.status === 'active') E.pause(state);
    showModal(state.status === 'lost' ? 'helpLost' : 'help'); save();
  });
  $('interact').addEventListener('click', () => act(E.interact));
  $('drop').addEventListener('click', () => act(E.drop));
  $('extract').addEventListener('click', () => act(E.extract));
  $('pulse').addEventListener('click', () => act(E.pulse));
  $('brake').addEventListener('click', () => { if (state.status === 'active') { state.cautious = !state.cautious; save(); updateHUD(); } });
  $('map').addEventListener('click', () => { mapMode = !mapMode; updateHUD(); });
  document.querySelectorAll('[data-move]').forEach(b => {
    b.addEventListener('pointerdown', e => { if (state.status !== 'active') return; e.preventDefault(); b.setPointerCapture(e.pointerId); const [x, y] = b.dataset.move.split(',').map(Number); pad = { x, y }; });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(name, () => { pad = { x: 0, y: 0 }; });
  });
  canvas.addEventListener('pointerdown', e => {
    if (state.status !== 'active') return;
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / camera.scale + camera.x, y = (e.clientY - r.top) / camera.scale + camera.y;
    if (E.setTarget(state, x, y) && mapMode) { mapMode = false; updateHUD(); }
    canvas.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', e => {
    if (e.code === 'Tab' && !$('modal-layer').hidden) {
      const nodes = [$('modal-actions').querySelector('button'), ...$('modal-content').querySelectorAll('button:not(:disabled)'), ...$('modal-actions').querySelectorAll('button'), document.querySelector('.back')].filter(Boolean);
      const unique = [...new Set(nodes)], index = unique.indexOf(document.activeElement);
      e.preventDefault(); unique[(index + (e.shiftKey ? -1 : 1) + unique.length) % unique.length].focus(); return;
    }
    if (e.code === 'Escape') { e.preventDefault(); if (!['complete', 'intermission', 'lost', 'ready'].includes(state.status)) pauseGame(); return; }
    if (state.status !== 'active' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'].includes(e.code)) { e.preventDefault(); pressed.add(e.code); }
    if (!e.repeat) {
      if (e.code === 'KeyE') act(E.interact);
      if (e.code === 'KeyQ') act(E.pulse);
      if (e.code === 'KeyX') act(E.extract);
      if (e.code === 'KeyM') { mapMode = !mapMode; updateHUD(); }
    }
  });
  document.addEventListener('keyup', e => pressed.delete(e.code));
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', () => { if (document.hidden && state.status === 'active') { E.pause(state); showModal('paused'); save(); } });
  window.addEventListener('pagehide', () => { E.pause(state); save(); });
  function synchronize() {
    if (state.eventId !== lastEvent) { if (state.event) notice(state.event); lastEvent = state.eventId; }
    if (state.status !== lastStatus) {
      lastStatus = state.status;
      if (['lost', 'intermission', 'complete'].includes(state.status)) { showModal(state.status); save(); }
    }
  }
  let quotaAnnounced = false;
  function updateHUD() {
    document.title = t('title') + ' · Boopland';
    $('night-name').textContent = t('night', { n: state.night + 1 }) + ' · ' + t('night' + state.night);
    $('quota-value').textContent = `${state.delivered} / ${state.quota}`;
    $('quota-fill').style.width = Math.min(100, state.delivered / state.quota * 100) + '%';
    $('cargo-value').textContent = `${E.weight(state)}/${E.capacity(state)} kg`;
    $('noise-value').textContent = Math.round(state.noise) + '%';
    $('noise-value').style.color = state.noise > 35 ? '#a55e49' : '';
    $('safety-value').textContent = state.warnings + '/5';
    $('time-value').textContent = formatTime(Math.max(0, state.limit - state.elapsed));
    $('location-label').textContent = E.atDock(state) ? t('atDockLabel') : t('outDockLabel');
    $('map').textContent = t(mapMode ? 'nearMap' : 'map');
    const load = E.cargo(state), item = E.nearby(state);
    $('interact').textContent = t(E.atDock(state) && load.length ? 'unload' : 'load');
    $('brake').textContent = t(state.cautious ? 'brakeOn' : 'brakeOff'); $('brake').classList.toggle('selected', state.cautious); $('brake').setAttribute('aria-pressed', String(state.cautious));
    $('pulse').textContent = t('pulse') + ' ' + (state.pulseCooldown > 0 ? Math.ceil(state.pulseCooldown) + 's' : state.pulse);
    const active = state.status === 'active';
    $('pulse').disabled = !active || !state.pulse || state.pulseCooldown > 0;
    $('drop').disabled = !active || !load.length; $('brake').disabled = !active; $('interact').disabled = !active;
    $('extract').disabled = !active || !E.atDock(state) || state.delivered + load.reduce((n, i) => n + E.worth(i), 0) < state.quota;
    $('pause').textContent = t(state.status === 'paused' ? 'resume' : 'pause');
    $('pause').disabled = !['active', 'paused'].includes(state.status);
    const preview = item || load.at(-1);
    $('item-card').classList.toggle('has-collectible', Boolean(preview));
    $('item-card').style.setProperty('--keepsake',preview ? 'url("salvage-' + collectibles[preview.type] + '.webp")' : 'none');
    $('item-card').textContent = item ? t('itemInfo', { name: t(E.TYPES[item.type].key), weight: item.weight, value: E.worth(item), condition: Math.floor(item.condition) }) : load.length ? t('cargoInfo', { count: load.length, value: load.reduce((n, i) => n + E.worth(i), 0) }) : t('emptyCargo');
    if (state.delivered >= state.quota && !quotaAnnounced && active) { notice('quotaReady'); quotaAnnounced = true; }
    if (state.delivered < state.quota) quotaAnnounced = false;
  }
  // Local illustrations sit above the cached floor and below the interaction cues.
  function rect(x, y, w, h, fill, stroke = '#6d7968', line = 1) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1); } }
  function line(points, color = '#63715f', lineWidth = 1.2) { ctx.strokeStyle = color; ctx.lineWidth = lineWidth; ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); }
  function ellipse(x, y, rx, ry, fill, stroke) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } }
  const stock = Object.create(null);
  const collectibles = ['vase', 'radio', 'globe', 'lamp', 'books', 'clock'];
  const floor = document.createElement('canvas');
  let floorGrid, facing = 'idle', left = false;
  for (const key of [...collectibles, 'floor', 'rover', 'crate', 'idle', 'walk', 'north', 'south', 'wagon', 'drawer', 'trunk', 'grate']) {
    const image = new Image();
    stock[key] = image;
    image.onload = () => { floorGrid = null; };
    image.src = key === 'floor' ? './floor.webp' : './salvage-' + key + '.webp';
  }

  function stamp(context, key, x, y, size, flip = false) {
    const image = stock[key];
    if (!image?.naturalWidth) return false;
    const scale = size / Math.max(image.naturalWidth, image.naturalHeight);
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
    context.save();
    context.translate(x, y);
    if (flip) context.scale(-1, 1);
    context.drawImage(image, -w / 2, -h / 2, w, h);
    context.restore();
    return true;
  }

  // Paint the fixed scenery once per floor. Moving objects stay at engine coordinates.
  function paintFloor() {
    floorGrid = state.grid;
    floor.width = E.COLS * E.TILE * 2;
    floor.height = E.ROWS * E.TILE * 2;
    const c = floor.getContext('2d');
    c.scale(2, 2);
    c.lineCap = c.lineJoin = 'round';
    const fill = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
    const stroke = (x, y, u, v, color, w = 1) => {
      c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.strokeStyle = color; c.lineWidth = w; c.stroke();
    };
    const width = E.COLS * E.TILE, height = E.ROWS * E.TILE;
    if (stock.floor.naturalWidth) {
      c.drawImage(stock.floor, 0, 0, width, height);
    }
    const timbers = ['#f3dbae', '#f9e6c2', '#efd4aa', '#f8e1ba', '#f3d8aa'];
    const panel = ['#607e79', '#617787', '#928058', '#57787b', '#82695c'][state.night];
    const walls = (x, y) => state.grid[y]?.[x] === 1;
    for (let y = 0; y < E.ROWS; y++) for (let x = 0; x < E.COLS; x++) {
      c.save();
      c.translate(x * E.TILE, y * E.TILE);
      const v = state.grid[y][x], seed = x * 53 + y * 17 + state.night * 29;
      const post = x === 0 || x === E.COLS - 1 || y === 0 || y === E.ROWS - 1 ||
        state.partitions.xs.includes(x) || state.partitions.ys.includes(y);
      if (v === 1 && post) {
        // A continuous painted wall with a wooden sill. Openings remain clear.
        fill(0, 0, 48, 48, '#524b39');
        fill(0, 2, 48, 43, '#7c6144');
        fill(0, 1, 48, 37, panel);
        fill(0, 37, 48, 2, '#3f473a');
        fill(0, 39, 48, 1, '#e0bc7a');
        for (let i = 0; i < 48; i += 16) {
          stroke(i, 1, i, 36, '#41442f8c');
          stroke(i + 1, 2, i + 1, 34, '#fcf5c96b');
          stroke(i + 8, 8 + seed % 15, i + 7, 31, '#37442d29');
        }
        for (const edge of [0, 44]) if (!walls(x + (edge ? 1 : -1), y)) {
          fill(edge, 0, 4, 48, '#504938'); fill(edge + 1, 0, 2, 45, '#ceab73');
        }
        if (!walls(x, y - 1)) { fill(0, 0, 48, 2, '#564a38'); fill(1, 2, 46, 2, '#ffedbb'); }
        if (seed % 3 === 0) {
          fill(8, 14, 32, 11, '#4b5037ad'); fill(9, 13, 30, 9, '#ba965b');
          fill(12, 16, 3, 3, '#634f37'); fill(33, 16, 3, 3, '#634f37');
        }
      } else {
        if (stock.floor.naturalWidth) {
          fill(0,0,48,48,'#fff0d55c');
        } else {
          for (let i = 0; i < 2; i++) {
            const j = i * 24, seam = (x + y + i) % 3 === 0;
            fill(0, j, 48, 24, timbers[(Math.floor((x+y+i)/3)+y+i*2)%5]);
            fill(0, j, 48, 1, '#9d633e44'); fill(0, j+1, 48, 1, '#fff3d78a');
            if (seam) { fill(0, j, 1, 24, '#99552c40'); fill(4, j+5, 2, 2, '#966a4b63'); }
            const k = (seed * (i+1)) % 14;
            stroke(6+k,j+7,20+k,j+6,'#a3704238',.8);
            stroke(12+k,j+16,36+k,j+17,'#a3704235',.7);
            if ((seed+i)%4 === 0) stroke(9,j+20,25,j+19,'#fff4d1',1.4);
          }
        }
        if (walls(x, y-1)) fill(0,0,48,6,'#75452422');
        if (walls(x-1, y)) fill(0,0,4,48,'#75452418');
        if (v === 1) {
          fill(1,4,46,44,'#936e47'); stamp(c,['drawer','crate','trunk'][seed%3],24,23,48);
        } else if (v === 2) {
          c.beginPath(); c.moveTo(4,23); c.bezierCurveTo(2,11,21,5,30,13);
          c.bezierCurveTo(57,18,40,40,22,37); c.quadraticCurveTo(1,36,4,23);
          c.fillStyle = '#8dcad3c9'; c.fill(); c.strokeStyle = '#488791'; c.stroke();
          stroke(10,23,18,20,'#fffce7',2); stroke(24,31,33,30,'#f6ffff',1.5);
        } else if (v === 3) {
          fill(5,6,38,38,'#644931'); stamp(c,'grate',24,24,41);
        }
      }
      c.restore();
    }
    // Paint the warehouse lights once in world coordinates, behind movable objects.
    const {x,y} = state.dock;
    const dusk = c.createRadialGradient(x, y, 68, x, y, width*.72);
    dusk.addColorStop(0, '#ffdb7f19');
    dusk.addColorStop(.42, '#52577836');
    dusk.addColorStop(1, '#29345568');
    fill(0,0,width,height,dusk);
    for (const row of state.partitions.ys) {
      for (let col=3;col<E.COLS-2;col+=7) {
        if (!walls(col,row) || walls(col,row+1)) continue;
        const u=col*E.TILE+24, v=row*E.TILE+32;
        const pool=c.createRadialGradient(u,v,4,u,v,126);
        pool.addColorStop(0,'#ffdf88b5');
        pool.addColorStop(1,'#ffd27300');
        fill(u-126,v-126,252,252,pool);
        fill(u-12,v-10,24,8,'#56412b');
        fill(u-9,v-8,18,5,'#fff2b6');
      }
    }
    c.translate(x,y);
    c.beginPath(); c.roundRect(-61,-56,122,112,9); c.fillStyle='#b6ce93'; c.fill();
    c.strokeStyle='#49663c'; c.lineWidth=2.5; c.stroke();
    c.beginPath(); c.roundRect(-55,-50,110,100,5); c.setLineDash([6,4]);
    c.strokeStyle='#fff8cf'; c.lineWidth=2; c.stroke(); c.setLineDash([]);
    for (const k of [-1,0,1]) {
      stroke(k*22-6,29,k*22,35,'#54713d',4); stroke(k*22,35,k*22+6,29,'#54713d',4);
    }
    stroke(-37,41,37,41,'#54713d',3);
  }

  function object(item, x, y, size) {
    ellipse(x+1,y+size*.36,size*.39,size*.12,'#7547233b');
    if (!stamp(ctx,collectibles[item.type],x,y,size)) ellipse(x,y,9,9,'#cf803d','#60482e');
    if (item.condition < 90) line([[x-6,y-8],[x+1,y-1],[x-3,y+2],[x+4,y+8]],'#80382b',2);
  }

  function draw() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), bounds = canvas.getBoundingClientRect();
    if (bounds.width !== width || bounds.height !== height) { width = bounds.width; height = bounds.height; canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); }
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,width,height);
    rect(0,0,width,height,'#526563',null);
    const ww = E.COLS*E.TILE, wh=E.ROWS*E.TILE;
    const scale = mapMode ? Math.min(width/ww,height/wh) * .96 : Math.max(.78, Math.min(1.62, width/460, height/350));
    camera.scale=scale;
    camera.x=mapMode ? -(width/scale-ww)/2 : Math.min(Math.max(0,state.player.x-width/scale/2),Math.max(0,ww-width/scale));
    camera.y=mapMode ? -(height/scale-wh)/2 : Math.min(Math.max(0,state.player.y-height/scale/2),Math.max(0,wh-height/scale));
    if(!mapMode && width/scale>ww)camera.x=-(width/scale-ww)/2;
    ctx.save();ctx.scale(scale,scale);ctx.translate(-camera.x,-camera.y);
    if (floorGrid !== state.grid) paintFloor();
    ctx.drawImage(floor,0,0,ww,wh);
    const p = state.player, c = state.cart;
    if (state.route.length) {
      ctx.save(); ctx.setLineDash([6,6]);
      line([[p.x,p.y],...state.route.map(pt=>[pt.x,pt.y])],'#456350',3); ctx.restore();
      const end = state.route.at(-1); ellipse(end.x,end.y,9,9,'#ffed96aa','#6d6338');
    }
    const nearby = E.nearby(state);
    for (const i of state.items) if (i.status === 'loose') {
      const highlight = nearby === i;
      if (highlight || mapMode) {
        ellipse(i.x,i.y,23,23,'#fff7bf','#ab692e');
        if (highlight) {
          ctx.save(); ctx.setLineDash([4,4]);
          ellipse(i.x,i.y,26,26,null,'#924826'); ctx.restore();
        }
      }
      object(i, i.x, i.y, mapMode ? 40 : 36);
    }
    for (const g of state.guards) {
      const alert = g.alert > 0 && !g.stunned;
      if (alert) ellipse(g.x,g.y,47,47,'#c8422230','#b3482e99');
      ellipse(g.x+2,g.y+17,18,6,'#6a472e44');
      ctx.save();
      if (g.stunned) ctx.globalAlpha = .62;
      if (!stamp(ctx,'rover',g.x,g.y-4,43)) rect(g.x-16,g.y-17,32,34,'#507570');
      ctx.restore();
      if (g.stunned || alert) {
        ellipse(g.x+16,g.y-25,10,10,g.stunned?'#37667a':'#b43923','#fff9dc');
        ctx.fillStyle='#fff9dc';ctx.textAlign='center';ctx.font='bold 15px Georgia';
        ctx.fillText(g.stunned?'z':'!',g.x+16,g.y-20);
      }
    }
    const moving = Math.hypot(p.vx,p.vy)>5;
    if (moving) {
      left = p.vx < 0;
      facing = Math.abs(p.vx) > Math.abs(p.vy) ? 'walk' : p.vy < 0 ? 'north' : 'south';
    }
    const loads = E.cargo(state);
    const dx = c.x-p.x, dy = c.y-p.y;
    // When the cart coasts under the porter, lift the illustration, never the hitbox.
    const lift = Math.max(0, 1 - Math.hypot(dx,dy)/41) * 22;
    line([[p.x,p.y],[c.x,c.y]],'#734c32',4);
    line([[p.x,p.y-1],[c.x,c.y-1]],'#f3bb67',1.5);
    ellipse(c.x,c.y+12,21,10,'#613f2d42');
    if (!stamp(ctx,'wagon',c.x,c.y,43)) rect(c.x-18,c.y-16,36,32,'#b88a52');
    loads.slice(0,4).forEach((i,n) => {
      const col = loads.length===1 ? 0 : (n%2)*16-8;
      const row = loads.length<=2 ? 0 : Math.floor(n/2)*14-7;
      object(i,c.x+col,c.y+row-3,loads.length===1?28:18);
    });
    ellipse(p.x,p.y+10-lift,14,5,'#73421d47');
    const stride = moving ? Math.abs(Math.sin(state.elapsed*10))*3 : 0;
    const pose = facing==='walk' && (!moving || Math.sin(state.elapsed*14)<0) ? 'idle' : facing;
    if (!stamp(ctx,pose,p.x,p.y-15-lift-stride,53,left && (pose==='walk'||pose==='idle'))) ellipse(p.x,p.y,11,12,'#bf6a2d');
    if (state.effect > 0) ellipse(p.x,p.y,(1.1-state.effect)*240,(1.1-state.effect)*240,null,'#397988');
    if (mapMode) ellipse(p.x,p.y,29,29,null,'#a33720');
    else line([[p.x-6,p.y-49-lift],[p.x,p.y-45-lift],[p.x+6,p.y-49-lift]],'#a54221',3);
    ctx.restore();

    // A quiet grain overlay, deterministic and stable while the camera moves.
    ctx.fillStyle='#596b4910';for(let y=7;y<height;y+=13)for(let x=(y%19);x<width;x+=21)ctx.fillRect(x,y,1,1);
  }
  let hudTime=0;
  function frame(now){
    const dt=previousTime?Math.min((now-previousTime)/1000,.05):0;previousTime=now;
    const x=pad.x+Number(pressed.has('KeyD')||pressed.has('ArrowRight'))-Number(pressed.has('KeyA')||pressed.has('ArrowLeft'));
    const y=pad.y+Number(pressed.has('KeyS')||pressed.has('ArrowDown'))-Number(pressed.has('KeyW')||pressed.has('ArrowUp'));
    E.tick(state,{x,y,brake:pressed.has('Space')},dt);synchronize();
    if(now-hudTime>100){updateHUD();hudTime=now;}
    if(now-lastSave>3000&&state.status==='active'){save();lastSave=now;}
    if(now>noticeUntil)$('notice').classList.remove('visible');
    draw();requestAnimationFrame(frame);
  }
  window.addEventListener('boopland:languagechange',()=>{I.apply();updateHUD();if(modalMode)showModal(modalMode);document.querySelector('.move-pad').setAttribute('aria-label',t('move'));});
  document.querySelector('.move-pad').setAttribute('aria-label',t('move'));
  updateHUD();showModal(state.status==='ready'?'welcome':state.status==='paused'?'paused':state.status);requestAnimationFrame(frame);
  // Read-only diagnostic snapshots allow tests to verify the UI without changing rules.
  window.SalvageGame=Object.freeze({ snapshot:()=>JSON.parse(E.serialize(state)), worldToScreen:(x,y)=>({x:(x-camera.x)*camera.scale,y:(y-camera.y)*camera.scale}), storageKey:KEY });
})();
