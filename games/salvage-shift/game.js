(() => {
  'use strict';
  const E = window.SalvageEngine, I = window.BooplandI18n, $ = id => document.getElementById(id), t = (key, values) => I.t('salvage.' + key, values);
  const canvas = $('world'), ctx = canvas.getContext('2d'), KEY = 'boopland-salvage-shift-v1';
  const cart = new Image();
  cart.src = './cart-boop.webp';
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
        cover.src = './cover-boop.webp';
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
    $('item-card').textContent = item ? t('itemInfo', { name: t(E.TYPES[item.type].key), weight: item.weight, value: E.worth(item), condition: Math.floor(item.condition) }) : load.length ? t('cargoInfo', { count: load.length, value: load.reduce((n, i) => n + E.worth(i), 0) }) : t('emptyCargo');
    if (state.delivered >= state.quota && !quotaAnnounced && active) { notice('quotaReady'); quotaAnnounced = true; }
    if (state.delivered < state.quota) quotaAnnounced = false;
  }
  // The scene uses only original canvas linework, without remote assets.
  function rect(x, y, w, h, fill, stroke = '#6d7968', line = 1) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1); } }
  function line(points, color = '#63715f', lineWidth = 1.2) { ctx.strokeStyle = color; ctx.lineWidth = lineWidth; ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); }
  function ellipse(x, y, rx, ry, fill, stroke) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } }
  function object(type, x, y, small = false, condition = 100) {
    ctx.save(); ctx.translate(x, y); if (small) ctx.scale(.62, .62);
    ellipse(2, 11, 15, 5, '#65755a25');
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (type === 0) {
      ctx.beginPath(); ctx.moveTo(-6,-14); ctx.lineTo(6,-14); ctx.bezierCurveTo(2,-4,16,-1,12,11); ctx.quadraticCurveTo(0,18,-12,10); ctx.bezierCurveTo(-15,-2,-3,-3,-6,-14); ctx.fillStyle='#b8cdd0'; ctx.fill(); ctx.strokeStyle='#526b70';ctx.lineWidth=1.7;ctx.stroke();
      ellipse(0,-14,6,2,'#d3e0dd','#627677');line([[-8,4],[0,7],[8,3]],'#6c9798');line([[-4,-10],[-4,-5]],'#f8f6e5');
    } else if(type === 1) {
      rect(-16,-10,32,23,'#ba9b7e','#706351',1.7);rect(-12,-6,16,15,'#d7c5a6','#8e7b60');for(let i=-10;i<=2;i+=3)line([[i,-4],[i,7]],'#9c896d',.7);ellipse(10,3,3,3,'#e5debd','#726e55');line([[-9,-10],[-9,-17],[9,-17],[9,-10]]);line([[9,-12],[17,-26]],'#70756a');
    } else if(type === 2) {
      rect(-12,12,24,4,'#b89e79');line([[0,11],[0,-4]],'#766b55',3);ellipse(0,-3,14,14,'#abc6be','#627d73');ctx.beginPath();ctx.ellipse(0,-3,7,14,.25,0,Math.PI*2);ctx.strokeStyle='#77968a';ctx.lineWidth=1;ctx.stroke();line([[-12,-7],[0,-4],[12,-1]],'#728d83');line([[-7,-20],[18,-2],[7,15]],'#998364',2);
    } else if(type === 3) {
      ellipse(0,12,13,4,'#9cae99','#68755f');line([[0,11],[0,-3],[7,-9]],'#7a8270',3);ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(14,-20);ctx.lineTo(21,-5);ctx.lineTo(-7,-5);ctx.closePath();ctx.fillStyle='#dfc58a';ctx.fill();ctx.strokeStyle='#938367';ctx.stroke();line([[2,-17],[0,-8]],'#f5e7bd');
    } else if(type === 4) {
      rect(-14,0,28,13,'#b98d7d','#7b655a',1.5);rect(-12,-3,24,9,'#f0e2bd','#8e846a');rect(-16,-9,27,7,'#9aaa8c','#6d7a63');line([[-11,9],[11,9]],'#dfcba9',1);line([[-12,-6],[7,-6]],'#c9d4b6',1);
    } else {
      ctx.beginPath();ctx.moveTo(-14,14);ctx.lineTo(-13,-7);ctx.quadraticCurveTo(0,-26,13,-7);ctx.lineTo(14,14);ctx.closePath();ctx.fillStyle='#c4a58b';ctx.fill();ctx.strokeStyle='#796c5e';ctx.lineWidth=1.8;ctx.stroke();ellipse(0,-2,9,9,'#f1ebd7','#7d7a65');line([[0,-8],[0,-2],[5,0]],'#606d5d',1.5);rect(-17,13,34,4,'#a68d74','#776e5a');
    }
    if (condition < 90) line([[-5,-7],[1,-1],[-3,2],[4,8]],'#936754',1.6);
    ctx.restore();
  }
  function draw() {
    const dpr = Math.min(2, window.devicePixelRatio || 1), bounds = canvas.getBoundingClientRect();
    if (bounds.width !== width || bounds.height !== height) { width = bounds.width; height = bounds.height; canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); }
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,width,height);
    rect(0,0,width,height,'#e6e9dd',null);
    const ww = E.COLS*E.TILE, wh=E.ROWS*E.TILE;
    const scale = mapMode ? Math.min(width/ww,height/wh) * .96 : Math.max(.6, Math.min(1.16, width/820, height/590));
    camera.scale=scale;
    camera.x=mapMode ? -(width/scale-ww)/2 : Math.min(Math.max(0,state.player.x-width/scale/2),Math.max(0,ww-width/scale));
    camera.y=mapMode ? -(height/scale-wh)/2 : Math.min(Math.max(0,state.player.y-height/scale/2),Math.max(0,wh-height/scale));
    if(!mapMode && width/scale>ww)camera.x=-(width/scale-ww)/2;
    ctx.save();ctx.scale(scale,scale);ctx.translate(-camera.x,-camera.y);
    const roomColors = [['#edead8','#e5ebdc','#e9e1d2'],['#e5e9de','#e7e3db','#e0e9e2'],['#ece2d5','#e5e5da','#e3e9d9'],['#e4e7e8','#e9e6d8','#e2e6df'],['#e5e9df','#e8e0d5','#dfe7e4']][state.night];
    for(let y=0;y<E.ROWS;y++)for(let x=0;x<E.COLS;x++){
      const v=state.grid[y][x],px=x*48,py=y*48, room=Math.min(2,Math.floor(y/6));
      if(v===1){
        rect(px,py,48,48,'#b8c1ad','#89947f',1.3);rect(px+4,py+4,40,37,'#cad1bc','#a0ab92',.8);
        line([[px+5,py+31],[px+38,py+6]],'#b3bda5',.8);line([[px+11,py+40],[px+42,py+14]],'#b3bda5',.8);line([[px+3,py+44],[px+45,py+44]],'#7f8e74',1.4);
        if(x>1&&x<23&&y>1&&y<17&&!state.partitions.xs.includes(x)&&!state.partitions.ys.includes(y)){rect(px+8,py+9,31,18,'#b79c7d','#8f7a63');line([[px+9,py+16],[px+38,py+17]],'#dec9a5');rect(px+17,py+11,9,7,'#e4d8b7','#a48f72');}
      }else{
        rect(px,py,48,48,roomColors[(room+Math.floor(x/8))%3],'#727b6b19',.7);
        const grain = (x * 11 + y * 7) % 16;
        line([[px+10+grain,py+8],[px+17+grain,py+7]],'#92917b31',.65);
        if ((x + y) % 3 === 0) line([[px+7,py+42],[px+27,py+40],[px+34,py+41]],'#a99c823c',.75);
        if((x+y)%4===0)line([[px+8,py+35],[px+18,py+34]],'#7c866a24',.8);
        if(v===2){ellipse(px+24,py+27,19,12,'#acc6cd7a');line([[px+10,py+24],[px+23,py+22],[px+35,py+25]],'#799fa4',1);line([[px+19,py+31],[px+31,py+30]],'#f4f7e7',1);}
        if(v===3){rect(px+7,py+8,34,32,'#c5c3ae','#a0a28d',1);for(let k=11;k<38;k+=6)line([[px+k,py+11],[px+k,py+37]],'#929b87',1.3);}
      }
    }
    // Door pencil marks and the unloading platform.
    const d=state.dock;rect(d.x-58,d.y-51,116,106,'#d3dfbc','#71855e',2);
    ctx.save();ctx.beginPath();ctx.rect(d.x-55,d.y-48,110,100);ctx.clip();for(let n=-130;n<130;n+=18)line([[d.x+n,d.y-51],[d.x+n+105,d.y+55]],'#8fa57c55',5);ctx.restore();
    rect(d.x-26,d.y-17,52,35,'#e6ebd6','#637b57',1.7);line([[d.x-11,d.y],[d.x-1,d.y+9],[d.x+16,d.y-10]],'#66885e',4);
    if(state.route.length){ctx.save();ctx.setLineDash([5,7]);line([[state.player.x,state.player.y],...state.route.map(p=>[p.x,p.y])],'#819371',2);ctx.restore();const end=state.route.at(-1);ellipse(end.x,end.y,9,9,'#eef0d377','#6d8868');}
    for(const i of state.items)if(i.status==='loose'){
      if(mapMode){ellipse(i.x,i.y,9,9,'#c39868','#7c6954');}
      else{if(E.distance(i,state.player)<76){ellipse(i.x,i.y,23,23,'#fff9cf80','#b3a777');}object(i.type,i.x,i.y,false,i.condition);}
    }
    for(const g of state.guards){
      if(g.alert>0&&!g.stunned){ellipse(g.x,g.y,47,47,'#bf8e6b19','#b78a6b55');}
      ellipse(g.x+2,g.y+17,18,6,'#6a775e2b');rect(g.x-17,g.y-7,5,23,'#6e7f6f',null);rect(g.x+12,g.y-7,5,23,'#6e7f6f',null);
      ctx.save();ctx.translate(g.x,g.y);ctx.rotate(Math.sin(state.elapsed*3+g.id)*.035);rect(-13,-16,26,31,g.stunned?'#c2d3d3':g.alert>0?'#c8aa83':'#a2b5a6','#536a5e',1.7);rect(-9,-10,18,10,'#e2e8ce','#718676');ellipse(-4,-5,1.5,2,'#526655');ellipse(4,-5,1.5,2,'#526655');line([[-5,4],[0,6],[5,4]],'#55745d');line([[0,-17],[0,-23]],'#637860');ellipse(0,-24,3,3,g.stunned?'#9bc1c7':g.alert>0?'#b66f53':'#d5c082','#75816a');ctx.restore();
      if(g.stunned){ctx.fillStyle='#567c83';ctx.font='15px Georgia';ctx.fillText('z',g.x+13,g.y-18);}
    }
    const p=state.player,c=state.cart;
    line([[p.x,p.y],[c.x,c.y]],'#8a775c',3);
    const angle=Math.atan2(c.vy,c.vx);ctx.save();ctx.translate(c.x,c.y);ctx.rotate(Math.hypot(c.vx,c.vy)>3?angle:0);
    ellipse(2,8,23,12,'#7c80632a');
    if (cart.complete && cart.naturalWidth) {
      const h=42,w=h*cart.naturalWidth/cart.naturalHeight;
      ctx.drawImage(cart,-w*.58,-h/2,w,h);
    } else {
      rect(-17,-19,30,7,'#64735e','#495d4d');rect(-17,12,30,7,'#64735e','#495d4d');rect(-19,-14,38,28,'#c6ad83','#71694f',2);rect(-14,-10,28,20,'#e3d8b2','#9b8a6a');
      for (const y of [-5, 2, 8]) line([[-12,y],[2,y-.8],[13,y+.2]],'#9e875f77',.7);
      for (const x of [-16, 16]) { ellipse(x,-11,1.2,1.2,'#776c52');ellipse(x,11,1.2,1.2,'#776c52'); }
      line([[-18,-16],[-26,-16],[-26,16],[-18,16]],'#75806a',2);
    }
    ctx.restore();
    E.cargo(state).slice(0,4).forEach((i,n)=>object(i.type,c.x+(n%2)*14-7,c.y+Math.floor(n/2)*10-4,true,i.condition));
    ellipse(p.x+1,p.y+12,11,4,'#6a76572c');ellipse(p.x-6,p.y+8,4,7,'#586b64','#4f6055');ellipse(p.x+6,p.y+8,4,7,'#586b64','#4f6055');
    ellipse(p.x,p.y,12,14,'#b48972','#716754');line([[p.x-10,p.y+2],[p.x+10,p.y+2]],'#ead9ab',2);ellipse(p.x,p.y-11,9,8,'#e1c7a3','#887359');ellipse(p.x,p.y-16,13,5,'#839a7a','#586e52');ellipse(p.x,p.y-18,9,6,'#9bac87','#657958');
    line([[p.x-8,p.y+6],[p.x-5,p.y+10],[p.x-1,p.y+11]],'#8d715b',.8);
    line([[p.x-4,p.y-17],[p.x-2,p.y-20],[p.x+4,p.y-21]],'#c8d1a8',.9);
    if(state.effect>0){ellipse(p.x,p.y,(1.1-state.effect)*240,(1.1-state.effect)*240,null,'#759aa3');}
    if(mapMode){ellipse(p.x,p.y,22,22,'#fff3c4','#5f7758');ellipse(p.x,p.y,9,9,'#617a59');}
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
