(function () {
  'use strict';
  const airport = Object.create(null);
  if (typeof Image === 'function') {
    for (const key of 'windsock tower airfield'.split(' ')) {
      const image = new Image();
      image.onload = () => { dirty = true; };
      image.src = './' + key + '.webp';
      airport[key] = image;
    }
  }
  const biplaneArt = typeof Image === 'function' ? new Image() : null;
  if (biplaneArt) biplaneArt.src = './biplane.webp';
  const E = window.SkyTraffic, I = window.BooplandI18n, $ = id => document.getElementById(id);
  const t = (key, values) => I.t('sky.' + key, values);
  const SAVE_KEY = 'boopland-sky-traffic-v1';
  let state, restored = false, storageNote = '', selected = null, editing = null, modal = '', previousPause = true;
  let preview = [], pointer = null, scale = 1, dirty = true, notice = '', noticeUntil = 0;
  const canvas = $('map'), ctx = canvas.getContext('2d');
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    state = raw ? E.deserialize(raw) : null;
    restored = !!state;
    if (raw && !state) storageNote = 'saveBroken';
  } catch { storageNote = 'saveUnavailable'; }
  if (!state) state = E.newCampaign(Date.now() >>> 0);
  const time = n => Math.floor(Math.max(0, n) / 60).toString().padStart(2, '0') + ':' + Math.floor(Math.max(0, n) % 60).toString().padStart(2, '0');
  const chosen = () => E.aircraft(state, selected);
  function save() {
    try { localStorage.setItem(SAVE_KEY, E.serialize(state)); }
    catch { storageNote = 'saveUnavailable'; }
  }
  function message(key) { notice = key; noticeUntil = performance.now() + 4200; }
  function select(id) { selected = id; editing = null; dirty = true; updateUI(); }
  function commit() { dirty = true; save(); updateUI(); }
  function togglePause() {
    if (modal || state.status !== 'playing') return;
    state.paused = !state.paused; commit();
  }
  function commandRunway(id) {
    const p = chosen(); if (!p) return;
    if (p.phase === 'queued') { if (!E.takeoff(state, p.id)) message('takeoffBlocked'); }
    else if (p.kind === 'arrival') {
      E.assignLanding(state, p.id, id, editing === p.id ? p.route.filter(q => q.role === 'manual') : []);
      editing = null;
    }
    commit();
  }
  $('pause').addEventListener('click', togglePause);
  $('tempo').addEventListener('click', () => { state.rate = state.rate === 1 ? 2 : state.rate === 2 ? 4 : 1; commit(); });
  $('help').addEventListener('click', () => { if (!modal) { previousPause = state.paused; state.paused = true; showDialog('help'); commit(); } });
  $('runway-a').addEventListener('click', () => commandRunway('A'));
  $('runway-b').addEventListener('click', () => commandRunway('B'));
  for (const key of ['hold', 'clear']) $(key).addEventListener('click', () => { if (selected) { E.hold(state, selected); editing = null; commit(); } });
  $('speed').addEventListener('click', () => { const p = chosen(); if (p) { E.setSpeed(state, p.id, (p.speedMode + 1) % 3); commit(); } });
  function statusOf(p) { return p.phase === 'airborne' && p.holding ? 'holding' : p.phase; }
  function updateUI() {
    document.title = t('title') + ' · Boopland';
    $('shift-name').textContent = t('shift' + state.shift);
    $('duty').textContent = t('duty', { n: state.shift + 1 });
    $('progress').textContent = state.handled + ' / ' + E.SHIFTS[state.shift].count;
    $('wave').textContent = t('wave', { n: state.wave });
    $('wind').textContent = t('wind', { arrow: state.wind.x < 0 ? '←' : '→', speed: Math.hypot(state.wind.x, state.wind.y).toFixed(1) });
    $('pause').textContent = state.paused ? '▶' : 'Ⅱ';
    $('pause').setAttribute('aria-label', t(state.paused ? 'resume' : 'pause'));
    $('pause').title = t(state.paused ? 'resume' : 'pause');
    $('pause').disabled = !!modal || state.status !== 'playing';
    $('tempo').textContent = state.rate + '×';
    $('tempo').title = t('tempo');
    $('help').title = t('help');
    $('pause-tag').hidden = !state.paused || state.status !== 'playing';
    const runwayStrip = $('runway-status');
    runwayStrip.replaceChildren(...['A', 'B'].map(id => {
      const r = E.runway(state, id), el = document.createElement('span');
      const label = !r ? t('locked') : r.owner ? r.owner : r.cooldown > 0 ? t('cooldown', { n: Math.ceil(r.cooldown) }) : t('free');
      el.className = 'r-status' + (r && (r.owner || r.cooldown > 0) ? ' busy' : '');
      el.textContent = id + ' · ' + label;
      return el;
    }));
    const flights = $('flights'), ids = new Set(state.planes.map(p => p.id));
    for (const el of [...flights.children]) if (!ids.has(el.dataset.id)) el.remove();
    const dangerIds = new Set(state.warnings.flatMap(w => [w.a, w.b]));
    for (const p of state.planes) {
      let el = [...flights.children].find(el => el.dataset.id === p.id);
      if (!el) {
        el = document.createElement('button'); el.dataset.id = p.id;
        el.append(document.createElement('strong'), document.createElement('span'), document.createElement('small'));
        el.children[1].className = 'fuel';
        el.addEventListener('click', () => select(p.id)); flights.append(el);
      }
      el.className = 'flight' + (p.id === selected ? ' active' : '') + (p.urgent ? ' urgent' : '') + (dangerIds.has(p.id) ? ' danger' : '');
      el.setAttribute('aria-pressed', String(p.id === selected));
      el.children[0].textContent = (p.kind === 'arrival' ? '↘ ' : '↗ ') + p.id + (p.urgent ? ' !' : '');
      el.children[1].textContent = p.phase === 'queued' ? p.runway + ' → ' + p.exit : time(p.fuel);
      el.children[2].textContent = t(statusOf(p));
      el.setAttribute('aria-label', p.id + ' · ' + t(p.kind) + ' · ' + t(statusOf(p)) + ' · ' + (p.urgent ? t('urgent') + ' · ' : '') + t('fuelLabel', { time: time(p.fuel) }));
    }
    if (selected && !ids.has(selected)) { selected = null; editing = null; }
    const p = chosen(), air = p && p.phase === 'airborne', queued = p && p.phase === 'queued';
    $('selected').textContent = p ? p.id + ' · ' + t(p.kind) + (p.kind === 'departure' ? ' → ' + p.exit : '') : t('empty');
    $('detail').textContent = p ? t(p.type === 'swift' ? 'typeSwift' : 'typeHeron') + ' · ' + (queued ? t('queued') : t('fuelLabel', { time: time(p.fuel) })) : '';
    for (const id of ['A', 'B']) {
      const btn = $('runway-' + id.toLowerCase());
      btn.textContent = (queued ? '↗ ' : '↘ ') + id;
      btn.disabled = state.status !== 'playing' || !E.runway(state, id) || !(queued && p.runway === id || air && p.kind === 'arrival');
      btn.title = queued ? t('takeoff') + ' · ' + id : t('land' + id);
      btn.setAttribute('aria-label', btn.title);
    }
    for (const key of ['hold', 'clear', 'speed']) $(key).disabled = !air || state.status !== 'playing';
    $('speed').textContent = t(['slow', 'cruise', 'fast'][p ? p.speedMode : 0]);
    $('speed').title = t('speedLabel');
    $('hold').title = t('hold'); $('clear').title = t('clear');
    let line = p ? t('routeHint') : t('selectHint'), alert = false;
    if (storageNote === 'saveUnavailable') line = t(storageNote);
    if (p && p.note === 'busy') line = t('busyNote');
    if (p && p.note === 'alignment') line = t('alignmentNote');
    if (notice && performance.now() < noticeUntil) line = t(notice);
    if (state.warnings.length) { line = t('warning', state.warnings[0]); alert = true; }
    $('message').textContent = line;
    $('message').classList.toggle('alert', alert);
  }
  function element(tag, text, cls) { const el = document.createElement(tag); if (text) el.textContent = text; if (cls) el.className = cls; return el; }
  function addRules(body) {
    const rules = element('div', '', 'rules');
    for (let i = 1; i <= 5; ++i) {
      const rule = element('div', '', 'rule'), content = element('div');
      rule.append(element('i', String(i))); content.append(element('h3', t('r' + i + 'title')), element('p', t('r' + i + 'body'))); rule.append(content); rules.append(rule);
    }
    body.append(rules);
  }
  function stamps(body) {
    const row = element('div', '', 'stamps');
    for (let i = 0; i < 6; ++i) {
      const stamp = element('span', state.results[i] ? '✓' : String(i + 1), 'stamp' + (state.results[i] ? ' done' : '') + (i === state.shift ? ' active' : ''));
      stamp.title = t('shift' + i); row.append(stamp);
    }
    body.append(row);
  }
  function closeDialog(resume = false) {
    modal = ''; $('overlay').hidden = true;
    if (state.status === 'playing') state.paused = !resume;
    canvas.focus({ preventScroll: true }); commit();
  }
  function beginShift(retry = false) {
    if (retry) E.restart(state);
    selected = null; editing = null; closeDialog(true);
  }
  function showDialog(mode) {
    modal = mode; $('overlay').hidden = false;
    const body = $('dialog-body'); body.replaceChildren(); body.scrollTop = 0;
    const primary = $('primary'), secondary = $('secondary'); secondary.hidden = true;
    primary.onclick = null; secondary.onclick = null;
    $('dialog-eyebrow').textContent = t('duty', { n: state.shift + 1 }) + ' · ' + t('shift' + state.shift);
    if (mode === 'intro' || mode === 'help') {
      $('dialog-title').textContent = t(mode === 'intro' ? 'introTitle' : 'help');
      const cover = element('img', '', 'intro-art'); cover.src = './biplane.webp'; cover.alt = ''; body.append(cover);
      if (mode === 'intro') body.append(element('p', t('introLead')));
      if (storageNote || restored && mode === 'intro') body.append(element('p', t(storageNote || 'saveRestored'), 'save-note'));
      body.append(element('p', t('brief' + state.shift), 'brief')); addRules(body);
      if (mode === 'help') {
        const restart = element('button', t('restart'), 'restart-action'); restart.id = 'restart';
        restart.onclick = () => showDialog('restart'); body.append(restart);
      }
      primary.textContent = t(mode === 'intro' ? restored ? 'continue' : 'start' : 'close');
      primary.onclick = () => {
        if (state.status !== 'playing') { showDialog('result'); return; }
        closeDialog(mode === 'intro' || !previousPause);
      };
    } else if (mode === 'restart') {
      $('dialog-title').textContent = t('restartTitle'); body.append(element('p', t('restartBody')));
      primary.textContent = t('restart'); primary.onclick = () => beginShift(true);
      secondary.hidden = false; secondary.textContent = t('cancel'); secondary.onclick = () => showDialog('help');
    } else {
      const won = state.status === 'won', lost = state.status === 'lost';
      $('dialog-title').textContent = t(lost ? 'lost' : won ? 'won' : 'shiftComplete');
      stamps(body);
      if (lost) {
        const key = { collision: 'lossCollision', zone: 'lossZone', boundary: 'lossBoundary', fuel: 'lossFuel' }[state.incident.reason];
        body.append(element('p', t(key, { ids: state.incident.ids.join(' + ') }), 'brief'));
        body.append(element('p', t('boardNote')));
        primary.textContent = t('retry'); primary.onclick = () => beginShift(true);
        secondary.hidden = false; secondary.textContent = t('help'); secondary.onclick = () => showDialog('help');
      } else {
        const result = state.results[state.shift];
        body.append(element('div', '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars), 'result-number'));
        const count = won ? state.results.reduce((n, r) => n + r.handled, 0) : state.handled;
        const near = won ? state.results.reduce((n, r) => n + r.nearMisses, 0) : state.nearMisses;
        body.append(element('p', t('result', { n: count, near, time: time(won ? state.totalTime : state.time) })));
        if (!won) body.append(element('p', t('brief' + (state.shift + 1)), 'brief'));
        primary.textContent = t(won ? 'newCampaign' : 'next');
        primary.onclick = () => {
          if (won) { state = E.newCampaign(Date.now() >>> 0); restored = false; selected = null; showDialog('intro'); commit(); }
          else { E.advance(state); beginShift(); }
        };
        secondary.hidden = false; secondary.textContent = t('retry'); secondary.onclick = () => beginShift(true);
      }
    }
    primary.focus({ preventScroll: true }); dirty = true; updateUI();
  }
  function resize() {
    const r = $('map-wrap').getBoundingClientRect();
    // Reserve a strip when the chart margin cannot hold the translated key.
    const key = document.querySelector('.map-key');
    const below = (r.width - r.height * E.W / E.H) / 2 < key.offsetWidth + 12;
    const inset = below ? key.offsetHeight + 10 : 0;
    canvas.style.marginBottom = inset + 'px';
    scale = Math.max(.05, Math.min((r.width - 4) / E.W, (r.height - 4 - inset) / E.H));
    const width = E.W * scale, height = E.H * scale, dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(canvas.width / E.W, 0, 0, canvas.height / E.H, 0, 0); dirty = true;
  }
  new ResizeObserver(resize).observe($('map-wrap'));
  function line(points, color, width = 1.5, dash = []) {
    if (points.length < 2) return;
    ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]);
  }
  function label(text, x, y, color = '#50675b', size = 11, align = 'center') {
    ctx.font = `500 ${Math.max(size, size / scale)}px Segoe UI, Microsoft YaHei, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }
  function circle(x, y, r, fill, stroke, width = 1) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }
  function draw() {
    ctx.clearRect(0, 0, E.W, E.H);
    ctx.fillStyle = '#d3e5d9';
    ctx.fillRect(0, 0, E.W, E.H);
    for (let x = 50; x < E.W; x += 50) line([{x,y:0},{x,y:E.H}], '#44766827', .65);
    for (let y = 50; y < E.H; y += 50) line([{x:0,y},{x:E.W,y}], '#44766827', .65);
    for (const y of [240, 460]) {
      ctx.save();
      ctx.translate(594, y);
      if (airport.airfield?.naturalWidth) {
        ctx.beginPath();
        ctx.roundRect(-157, -59, 314, 124, 60);
        ctx.clip();
        ctx.globalAlpha = .78;
        ctx.drawImage(airport.airfield, -157, -64, 314, 133);
      } else {
        ctx.fillStyle = '#c5d594';
        ctx.beginPath(); ctx.roundRect(-140, -58, 280, 116, 50); ctx.fill();
      }
      ctx.restore();
    }
    for (let i = 0; i < E.HOLDS.length; i++) {
      const h = E.HOLDS[i]; ctx.setLineDash([3 / scale, 4 / scale]); circle(h.x, h.y, 55, null, '#567568', Math.max(1.2, .85 / scale)); ctx.setLineDash([]);
      label('0' + (i + 1), h.x, h.y, '#405d50', 10);
    }
    for (const z of state.zones) {
      ctx.save(); ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = '#dec9b377'; ctx.fillRect(z.x - z.r, z.y - z.r, z.r * 2, z.r * 2);
      for (let n = -z.r * 2; n < z.r * 2; n += 11) line([{ x: z.x + n, y: z.y - z.r }, { x: z.x + n + z.r * 2, y: z.y + z.r }], '#a97c6555', 1.2);
      ctx.restore(); ctx.setLineDash([6, 5]); circle(z.x, z.y, z.r, null, '#b55833', 1.8); ctx.setLineDash([]);
      label('×', z.x, z.y, '#9b6956', 22);
    }
    for (const [id, y] of [['A', 240], ['B', 460]]) {
      const r = E.runway(state, id), busy = r && (r.owner || r.cooldown > 0);
      ctx.fillStyle = !r ? '#bcc5b1' : busy ? '#c18d54' : '#54716a'; ctx.strokeStyle = '#4c5846'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(510, y - 14); ctx.lineTo(676, y - 13); ctx.lineTo(677, y + 14); ctx.lineTo(510, y + 13); ctx.closePath(); ctx.fill(); ctx.stroke();
      line([{ x: 531, y }, { x: 654, y }], '#f8f5df', 2.1, [12, 8]);
      for (const x of [516, 523, 663, 670]) line([{ x, y: y - 9 }, { x, y: y + 9 }], '#f6f2dc', 2);
      circle(502, y, 4, !r ? '#a0aa99' : busy ? '#b7845e' : '#6b8b63');
      const dir = E.SHIFTS[state.shift].dir;
      if (r && airport.windsock?.naturalWidth) {
        ctx.save(); ctx.translate(538,y-41); ctx.scale(dir,1);
        ctx.drawImage(airport.windsock,-11,-17,32,37); ctx.restore();
      }
      if (r && airport.tower?.naturalWidth) ctx.drawImage(airport.tower,639,y-59,27,41);
      label(id + (r ? dir === 1 ? ' →' : ' ←' : ' ×'), 594, y - 29, '#4d6755', 11);
      if (r) {
        const app = E.approach(state, id);
        line([{ x: app.fix.x, y }, app.threshold], '#91a58b88', 1.3, [6, 7]);
        circle(app.fix.x, y, 5, '#f5f3df', '#8d9f7d', 1);
      }
    }
    const p = chosen();
    for (const exit of E.EXITS) {
      const active = p && p.kind === 'departure' && p.exit === exit.id;
      const r = active ? 13 : 10;
      ctx.beginPath(); ctx.moveTo(exit.x, exit.y - r); ctx.lineTo(exit.x + r, exit.y); ctx.lineTo(exit.x, exit.y + r); ctx.lineTo(exit.x - r, exit.y); ctx.closePath();
      ctx.fillStyle = active ? '#c4d8bc' : '#eef1e2'; ctx.fill(); ctx.strokeStyle = active ? '#54754b' : '#a1b09c'; ctx.lineWidth = active ? 2.5 : 1; ctx.stroke();
      label(exit.id, exit.x, exit.y + (exit.id === 'N' ? 27 : -28), active ? '#4e7047' : '#556f5c', 10);
    }
    for (const a of state.planes) {
      line(a.trail, '#ad947b99', 1.3, [2, 5]);
      if (a.id === selected) line(a.originalRoute, '#9b9b86bb', Math.max(1.4, 1 / scale), [5, 7]);
      if (a.route.length) {
        const route = [{ x: a.x, y: a.y }, ...a.route];
        line(route, a.id === selected ? '#984427' : '#385e57dd', Math.max(1.6, (a.id === selected ? 1.6 : .9) / scale), a.id === selected ? [5 / scale, 3 / scale] : [2 / scale, 5 / scale]);
        if (a.id === selected) a.route.forEach((q, i) => {
          circle(q.x, q.y, Math.max(4, 3 / scale), '#fffdee', '#5b806d', 1.3);
          if (q.role === 'manual') label(String(i + 1), q.x, q.y - 13 / scale, '#52765f', 9);
        });
      }
    }
    if (preview.length) line(preview, '#aa7c4f', 2 / scale, [5, 3]);
    for (const w of state.warnings) {
      const a = E.aircraft(state, w.a), b = E.aircraft(state, w.b); if (!a || !b) continue;
      line([a, b], '#b56c52', 1.8 / scale, [4, 4]); label('!', (a.x + b.x) / 2, (a.y + b.y) / 2, '#a5513f', 14);
    }
    const dangerous = new Set(state.warnings.flatMap(w => [w.a, w.b]));
    for (const a of state.planes) {
      const isSelected = a.id === selected, size = Math.max(1, 0.65 / scale), r = Math.max(20, 14 / scale);
      if (isSelected) circle(a.x, a.y, r + 6, '#eef4d955', '#64805f', 1.4 / scale);
      if (dangerous.has(a.id)) circle(a.x, a.y, r + 2, null, '#b06751', 1.6 / scale);
      ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.heading + Math.PI / 2); ctx.scale(size, size);
      if (biplaneArt?.naturalWidth && !a.urgent && a.phase !== 'queued' && a.type !== 'heron') {
        ctx.drawImage(biplaneArt, -20, -19, 40, 38);
      } else {
        ctx.beginPath(); ctx.moveTo(0, -18); ctx.bezierCurveTo(4, -16, 3, -8, 4, -4); ctx.lineTo(18, 5); ctx.lineTo(18, 8); ctx.lineTo(3, 4); ctx.lineTo(3, 14); ctx.lineTo(8, 18); ctx.lineTo(0, 15); ctx.lineTo(-8, 18); ctx.lineTo(-3, 14); ctx.lineTo(-3, 4); ctx.lineTo(-18, 8); ctx.lineTo(-18, 5); ctx.lineTo(-4, -4); ctx.bezierCurveTo(-3, -8, -4, -16, 0, -18); ctx.closePath();
        ctx.fillStyle = a.phase === 'queued' ? '#e7d4b4' : a.urgent ? '#ead3b5' : a.type === 'heron' ? '#cddbd8' : '#fffae7'; ctx.fill(); ctx.strokeStyle = '#476366'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0,-17); ctx.lineTo(3,-4); ctx.lineTo(17,7); ctx.lineTo(3,4); ctx.lineTo(2,14);
        ctx.closePath(); ctx.fillStyle = '#8da69b61'; ctx.fill();
        line([{x:0,y:-11},{x:0,y:12}], '#738f88', .6);
        line([{x:-12,y:5},{x:-8,y:2},{x:-5,y:1}], '#94a89a', .8);
        line([{x:-11,y:7},{x:-7,y:4}], '#94a89a', .65);
      }
      ctx.restore();
      const textY = a.y < 65 ? a.y + 23 / scale : a.y - 22 / scale;
      const textX = Math.max(28 / scale, Math.min(E.W - 28 / scale, a.x));
      ctx.font = `${11 / scale}px Segoe UI`; const width = ctx.measureText(a.id).width + 8 / scale;
      ctx.fillStyle = isSelected ? '#fff2ca' : '#f4f3e4cc'; ctx.fillRect(textX - width / 2, textY - 7 / scale, width, 14 / scale);
      label(a.id + (a.urgent ? '!' : ''), textX, textY, dangerous.has(a.id) ? '#a45343' : '#425e59', 11);
    }
    dirty = false;
  }
  function world(event) {
    const r = canvas.getBoundingClientRect(); return { x: (event.clientX - r.left) / r.width * E.W, y: (event.clientY - r.top) / r.height * E.H };
  }
  function hitPlane(point) {
    const radius = Math.max(25, 21 / scale);
    return [...state.planes].sort((a, b) => E.distance(a, point) - E.distance(b, point)).find(p => E.distance(p, point) <= radius);
  }
  function hitRunway(point) { return state.runways.find(r => point.x > 495 && point.x < 695 && Math.abs(point.y - r.y) < Math.max(24, 15 / scale)); }
  canvas.addEventListener('pointerdown', event => {
    if (modal || state.status !== 'playing') return;
    const point = world(event), hit = hitPlane(point); if (hit) select(hit.id);
    pointer = { id: event.pointerId, start: point, hit: hit && hit.id, dragged: false, points: chosen() ? [{ x: chosen().x, y: chosen().y }] : [] };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!pointer || pointer.id !== event.pointerId || !chosen() || chosen().phase !== 'airborne') return;
    const point = world(event);
    if (E.distance(point, pointer.start) * scale > 7) pointer.dragged = true;
    if (pointer.dragged && (!pointer.points.length || E.distance(point, pointer.points.at(-1)) * scale > 10)) {
      pointer.points.push(point); if (pointer.points.length > 72) pointer.points.splice(1, 1); preview = pointer.points; dirty = true;
    }
  });
  function simplify(points, epsilon = 17) {
    if (points.length < 3) return points;
    let max = 0, index = 0;
    for (let i = 1; i < points.length - 1; ++i) { const d = E.segmentDistance(points[0], points.at(-1), points[i]); if (d > max) { max = d; index = i; } }
    if (max < epsilon) return [points[0], points.at(-1)];
    return [...simplify(points.slice(0, index + 1), epsilon).slice(0, -1), ...simplify(points.slice(index), epsilon)];
  }
  canvas.addEventListener('pointerup', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const point = world(event), p = chosen(), r = hitRunway(point);
    if (p && p.phase === 'airborne') {
      if (pointer.dragged) {
        pointer.points.push(point); const points = simplify(pointer.points).slice(1);
        if (r && p.kind === 'arrival') { E.assignLanding(state, p.id, r.id, points.slice(0, -1)); editing = null; }
        else { E.setRoute(state, p.id, points); editing = p.id; }
      } else if (!pointer.hit) {
        if (r && p.kind === 'arrival') commandRunway(r.id);
        else { const old = editing === p.id ? p.route.filter(q => q.role === 'manual') : []; E.setRoute(state, p.id, [...old, point].slice(-70)); editing = p.id; }
      }
    }
    pointer = null; preview = []; commit();
  });
  canvas.addEventListener('pointercancel', () => { pointer = null; preview = []; dirty = true; });
  document.addEventListener('keydown', event => {
    if (modal) {
      if (event.key === 'Tab') {
        const focusables = [...document.querySelectorAll('.dialog button,.dialog a')].filter(el => !el.hidden && !el.disabled && el.getClientRects().length);
        const first = focusables[0], last = focusables.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
      if (event.key === 'Escape' && modal === 'help') $('primary').click();
      return;
    }
    if (event.code === 'Space') { event.preventDefault(); togglePause(); }
    if (['1', '2', '3'].includes(event.key) && selected) { E.setSpeed(state, selected, Number(event.key) - 1); commit(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { state.paused = true; save(); dirty = true; updateUI(); } });
  window.addEventListener('pagehide', () => { state.paused = true; save(); });
  window.addEventListener('boopland:languagechange', () => { I.apply(); resize(); updateUI(); if (modal) showDialog(modal); dirty = true; });
  let last = performance.now(), lastUI = 0, lastSave = 0;
  function frame(now) {
    const dt = Math.min(Math.max((now - last) / 1000, 0), .12); last = now;
    if (!document.hidden && !modal && !state.paused && state.status === 'playing') {
      E.step(state, dt * state.rate); dirty = true;
      if (state.status !== 'playing') { save(); showDialog('result'); }
    }
    if (dirty) draw();
    if (now - lastUI > 150) { updateUI(); lastUI = now; }
    if (now - lastSave > 1500) { save(); lastSave = now; }
    requestAnimationFrame(frame);
  }
  // A read-only snapshot supports diagnostics without a hidden win or level-skip path.
  window.SkyTrafficGame = Object.freeze({ snapshot: () => JSON.parse(E.serialize(state)), saveKey: SAVE_KEY });
  I.apply(); resize(); updateUI();
  showDialog(state.status === 'playing' ? 'intro' : 'result');
  requestAnimationFrame(frame);
})();
