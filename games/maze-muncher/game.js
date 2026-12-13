(() => {
  'use strict';
  const E = window.MazeMuncher, I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('mazeMuncher.' + key, values);
  const canvas = $('board'), ctx = canvas.getContext('2d');
  const KEY = 'boopland-maze-muncher-v1';
  let state = E.createGame(Date.now() >>> 0), storageOkay = true, savedOnce = false, badSave = false;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const restored = E.restore(raw);
      if (restored) { state = restored; savedOnce = true; }
      else badSave = true;
    }
  } catch { storageOkay = false; }
  let routeShown = false, routeCells = [], routeStamp = '', currentDialog = '', previousDialog = '';
  let raf = 0, lastFrame = null, lastSave = 0, lastHud = 0, boardSize = 1, dpr = 1;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['#ee9172', '#81b9c8', '#bd97cb', '#86b798'];
  function save() {
    try { localStorage.setItem(KEY, E.serialize(state)); savedOnce = true; storageOkay = true; }
    catch { storageOkay = false; }
    updateHud();
  }
  function announce(text) { $('announcement').textContent = text; }
  function modeText() {
    if (state.phase === 'ready') return t('readyHint');
    if (routeShown) return t('routeActive');
    if (state.powerMs > 0) return t('powerText', { seconds: Math.ceil(state.powerMs / 1000) });
    return t(state.levelMs % 26000 < 5500 ? 'scatter' : 'hunt');
  }
  function updateHud() {
    $('level').textContent = String(state.level).padStart(2, '0') + ' / 12';
    $('beans').textContent = state.remaining;
    $('lives').textContent = '♡ ' + state.lives;
    $('score').textContent = state.score.toLocaleString(I.language);
    $('chapter').textContent = t('act' + Math.ceil(state.level / 4));
    $('caption').textContent = modeText();
    $('save-state').textContent = !storageOkay ? t('sessionOnly') : savedOnce ? t('saved') : '';
    $('power-strip').hidden = state.powerMs <= 0 || state.phase !== 'playing';
    $('power-text').textContent = t('powerText', { seconds: Math.ceil(state.powerMs / 1000) });
    $('power-meter').value = state.powerMs;
    $('pause').disabled = !['playing', 'paused'].includes(state.phase);
    $('pause').setAttribute('aria-label', t(state.phase === 'paused' ? 'resume' : 'pause'));
    $('pause').title = t(state.phase === 'paused' ? 'resume' : 'pause');
    $('pause').firstElementChild.textContent = state.phase === 'paused' ? '▷' : 'Ⅱ';
    $('help').textContent = currentDialog === 'help' ? '×' : '?';
    $('help').setAttribute('aria-label', t(currentDialog === 'help' ? 'close' : 'help'));
    $('help').title = t(currentDialog === 'help' ? 'close' : 'help');
    $('route').disabled = state.phase !== 'playing';
    document.querySelectorAll('[data-dir]').forEach(b => { b.disabled = state.phase !== 'playing'; });
    canvas.setAttribute('aria-label', t('canvasState', { level: state.level, beans: state.remaining,
      lives: state.lives, score: state.score, mode: modeText() }));
  }
  function results() {
    const root = document.createElement('div'); root.className = 'result-row';
    [['score', state.score.toLocaleString(I.language)], ['time', t('minutes', { value: (state.totalMs / 60000).toFixed(1) })],
      ['captures', state.captures], ['lives', state.lives]].forEach(([label, value]) => {
      const item = document.createElement('div'), name = document.createElement('span'), number = document.createElement('strong');
      name.textContent = t(label); number.textContent = value; item.append(name, number); root.append(item);
    });
    return root;
  }
  function primary(key, action) { const b = $('primary'); b.textContent = t(key); b.onclick = action; }
  function extra(id, key, action) { const b = $(id); b.hidden = !key; b.textContent = key ? t(key) : ''; b.onclick = action || null; }
  function showDialog(kind, focus = true) {
    if (currentDialog !== kind) document.querySelector('.paper-card').scrollTop = 0;
    currentDialog = kind;
    $('overlay').hidden = false;
    $('dialog-kicker').textContent = t('kicker');
    $('dialog-detail').replaceChildren();
    extra('secondary'); extra('tertiary');
    const title = $('dialog-title'), body = $('dialog-body'), detail = $('dialog-detail');
    if (kind === 'ready') {
      title.textContent = t('introTitle'); body.textContent = badSave ? t('corrupted') : t('introBody');
      const example = document.createElement('img');
      example.className = 'route-example';
      example.src = './cover-play.webp';
      example.alt = '';
      detail.append(example);
      const note = document.createElement('div'); note.className = 'start-note'; note.textContent = t('startNote'); detail.append(note);
      primary('start', resume); extra('secondary', 'help', openHelp);
    } else if (kind === 'pause') {
      title.textContent = t('pauseTitle'); body.textContent = t('pauseBody'); detail.append(results());
      primary(savedOnce ? 'continue' : 'resume', resume); extra('secondary', 'restart', confirmRestart); extra('tertiary', 'help', openHelp);
    } else if (kind === 'clear') {
      title.textContent = t('clearTitle'); body.textContent = t('clearBody', { level: state.level, bonus: state.level % 2 === 0 ? t('bonus') : '' });
      detail.append(results()); primary('next', () => { if (E.nextLevel(state)) { routeStamp = ''; resume(); } }); extra('secondary', 'help', openHelp);
    } else if (kind === 'won' || kind === 'lost') {
      title.textContent = t(kind === 'won' ? 'winTitle' : 'lostTitle'); body.textContent = t(kind === 'won' ? 'winBody' : 'lostBody');
      detail.append(results()); primary('restart', newRun); extra('secondary', 'help', openHelp);
    } else if (kind === 'confirm') {
      title.textContent = t('confirmTitle'); body.textContent = t('confirmBody');
      primary('confirmRestart', newRun); extra('secondary', 'cancel', () => showDialog('pause'));
    } else if (kind === 'help') {
      title.textContent = t('helpTitle'); body.textContent = t('helpBody');
      const instructions = document.createElement('div'); instructions.className = 'instructions';
      ['goal', 'move', 'power', 'rivals', 'save', 'score'].forEach(key => {
        const section = document.createElement('section'), h = document.createElement('h3'), p = document.createElement('p');
        h.textContent = t(key + 'Title'); p.textContent = t(key + 'Body'); section.append(h, p); instructions.append(section);
      });
      detail.append(instructions); primary('close', () => showDialog(previousDialog || phaseDialog()));
    }
    updateHud();
    if (focus) $('primary').focus({ preventScroll: true });
  }
  function phaseDialog() { return state.phase === 'paused' ? 'pause' : state.phase; }
  function resume() {
    E.start(state);
    if (state.phase !== 'playing') return;
    currentDialog = ''; $('overlay').hidden = true;
    badSave = false; lastFrame = null; updateHud(); save();
    announce(t('levelAnnounce', { level: state.level }));
    canvas.focus({ preventScroll: true });
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function pause() {
    if (state.phase !== 'playing') return;
    E.pause(state);
    if (raf) cancelAnimationFrame(raf); raf = 0; lastFrame = null;
    save(); showDialog('pause'); draw(); announce(t('pauseAnnounce'));
  }
  function togglePause() {
    if (state.phase === 'playing') pause();
    else if (state.phase === 'paused' && currentDialog === 'pause') resume();
  }
  function openHelp() {
    if (currentDialog === 'help') { showDialog(previousDialog || phaseDialog()); return; }
    if (state.phase === 'playing') pause();
    previousDialog = currentDialog || phaseDialog(); showDialog('help');
  }
  function confirmRestart() { showDialog('confirm'); }
  function newRun() { state = E.restart(state); routeStamp = ''; routeShown = false; $('route').setAttribute('aria-pressed', 'false'); resume(); }
  function routeToggle() {
    if (state.phase !== 'playing') return;
    routeShown = !routeShown; routeStamp = '';
    $('route').setAttribute('aria-pressed', String(routeShown)); updateHud(); draw();
  }
  function resize() {
    $('overlay').style.top = Math.ceil(document.querySelector('.topbar').getBoundingClientRect().bottom + 6) + 'px';
    const stage = $('stage'), style = getComputedStyle(stage);
    const width = stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    boardSize = Math.max(1, Math.min(width, height)); dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = boardSize + 'px'; canvas.style.height = boardSize + 'px';
    canvas.width = Math.max(1, Math.round(boardSize * dpr)); canvas.height = Math.max(1, Math.round(boardSize * dpr));
    draw();
  }
  function line(points, color, width = .055, dash = []) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.beginPath();
    points.forEach((p, i) => { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }); ctx.stroke(); ctx.setLineDash([]);
  }
  function star(x, y, radius, color) {
    ctx.fillStyle = color; ctx.strokeStyle = '#897844'; ctx.lineWidth = .05; ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? radius * .49 : radius;
      const px = x + Math.cos(angle) * r, py = y + Math.sin(angle) * r;
      if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    } ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // Paint a continuous wall along neighbouring cell centres. The same layer
  // serves every frame until the map or raster resolution changes.
  const paper = document.createElement('canvas');
  let paintedGrid;
  function paintWalls(grid) {
    if (paintedGrid === grid && paper.width === canvas.width) return;
    paintedGrid = grid;
    paper.width = paper.height = canvas.width;
    const brush = paper.getContext('2d');
    brush.scale(paper.width / 23, paper.height / 23);
    brush.fillStyle = '#fff5df';
    brush.fillRect(0, 0, 23, 23);
    const walls = new Path2D(), hatch = new Path2D();
    grid.forEach((row, y) => {
      for (let x = 0; x < row.length; ++x) {
        if (row[x] !== '#') continue;
        const cx = x + .5, cy = y + .5;
        walls.moveTo(cx, cy);
        walls.lineTo(row[x+1] === '#' ? cx + 1 : cx + .001, cy);
        if (grid[y+1]?.[x] === '#') {
          walls.moveTo(cx, cy);
          walls.lineTo(cx, cy + 1);
        }
        if ((3*x + y) % 5 < 2) {
          for (let j = -1; j <= 1; j++) {
            hatch.moveTo(cx + j*.14 - .14, cy + .24);
            hatch.lineTo(cx + j*.14 + .04, cy - .03 - j*.036);
          }
        }
      }
    });
    brush.lineCap = 'round';
    function wash(color, width, offset) {
      brush.save();
      brush.translate(0, offset);
      brush.lineWidth = width;
      brush.strokeStyle = color;
      brush.stroke(walls);
      brush.restore();
    }
    wash('#806c4436', .97, .06);
    wash('#7e8358', .96, 0);
    wash('#afba80', .86, 0);
    wash('#ebebbb', .78, -.045);
    wash('#ced79c', .72, .01);
    wash('#d7dda7', .56, -.03);
    brush.strokeStyle = '#838d574f';
    brush.lineWidth = .033;
    brush.stroke(hatch);
  }
  function drawMaze() {
    paintWalls(state.map.grid);
    ctx.drawImage(paper, 0, 0, 23, 23);
    for (let y = 0; y < 23; y++) for (let x = 0; x < 23; x++) {
      const pellet = state.pellets[E.index(x, y)];
      const cx = x + .5, cy = y + .5;
      if (pellet === 1) {
        ctx.fillStyle = '#d58d3a'; ctx.strokeStyle = '#995725'; ctx.lineWidth = .043;
        ctx.beginPath(); ctx.ellipse(cx, cy, .148, .101, -.6, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        line([[cx-.06,cy],[cx+.01,cy-.055]], '#ffe9a7', .046);
      } else if (pellet === 2) {
        const r = reducedMotion.matches ? .36 : .35 + Math.sin(state.totalMs / 230) * .025;
        ctx.strokeStyle = '#c4a45b9c'; ctx.lineWidth = .034;
        ctx.beginPath(); ctx.arc(cx, cy, .43, 0, Math.PI*2); ctx.stroke();
        star(cx, cy, r, '#ffca52');
      }
    }
    for (const x of [.2, 22.8]) {
      const sign = x < 1 ? -1 : 1;
      line([[x-sign*.12,11.27],[x+sign*.08,11.5],[x-sign*.12,11.73]],'#7b98a0',.065);
    }
    if (routeShown) {
      const stamp = [state.level,state.player.x,state.player.y,state.remaining].join(':');
      if (stamp !== routeStamp) { routeCells = E.escapePath(state); routeStamp = stamp; }
      for (let i = 1; i < routeCells.length; i++) {
        const a = routeCells[i-1], b = routeCells[i];
        if (Math.abs(a.x-b.x) > 1) continue;
        line([[a.x+.5,a.y+.5],[b.x+.5,b.y+.5]],'#6f8d9e99',.095,[.10,.16]);
      }
    }
  }
  function bean(x, y) {
    ctx.save(); ctx.translate(x+.5,y+.5);
    const angle = { right:0, down:Math.PI/2, left:Math.PI, up:-Math.PI/2 }[state.player.dir] || 0;
    ctx.rotate(angle);
    // Keep the face upright when running left.
    if (state.player.dir === 'left') ctx.scale(1, -1);
    if (state.invincibleMs > 0) {
      ctx.strokeStyle = '#7c9560'; ctx.lineWidth = .035; ctx.setLineDash([.10,.08]);ctx.beginPath();ctx.arc(0,0,.47,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
    }
    ctx.scale(1.1, 1.1);
    ctx.beginPath();
    ctx.moveTo(-.29,-.28);
    ctx.bezierCurveTo(-.05,-.54,.4,-.34,.4,.03);
    ctx.bezierCurveTo(.4,.41,-.08,.49,-.31,.28);
    ctx.bezierCurveTo(-.44,.13,-.12,.06,-.29,-.28);
    ctx.closePath();
    ctx.fillStyle = state.powerMs > 0 ? '#ffdf5b' : '#ffbd43';
    ctx.strokeStyle = '#70401f'; ctx.lineWidth = .064;
    ctx.fill(); ctx.stroke();
    line([[-.25,.24],[-.12,.29],[.03,.3],[.17,.25]],'#db7839',.07);
    line([[-.18,-.26],[-.06,-.31],[.05,-.29]],'#fff3b0',.067);
    ctx.fillStyle = '#54331d';
    ctx.beginPath(); ctx.ellipse(.17,-.106,.052,.07,0,0,Math.PI*2); ctx.fill();
    line([[.13,.055],[.20,.107],[.28,.067]],'#633b20',.05);
    line([[-.024,.054],[.03,.045]],'#ef8252',.08);
    ctx.restore();
  }
  function enemyShape(enemy, x, y) {
    ctx.save();ctx.translate(x+.5,y+.5);
    if (enemy.releaseMs > 0) ctx.globalAlpha = .65;
    if (enemy.mode === 'return') {
      ctx.strokeStyle='#8b957d';ctx.lineWidth=.045;ctx.beginPath();ctx.ellipse(0,0,.20,.13,.2,0,Math.PI*2);ctx.stroke();
      line([[-.13,-.05],[.12,.04]],'#8b957d',.03);ctx.restore();return;
    }
    ctx.scale(1.1, 1.1);
    const frightened = state.powerMs > 0;
    const warning = frightened && state.powerMs < 1800;
    ctx.fillStyle = frightened ? '#badef0' : colors[enemy.id];
    ctx.strokeStyle = frightened ? '#567482' : '#624f3d'; ctx.lineWidth=.06;
    ctx.beginPath();ctx.moveTo(-.35,-.27);ctx.lineTo(.05,-.39);ctx.lineTo(.35,-.23);ctx.lineTo(.31,.12);ctx.lineTo(.35,.32);ctx.lineTo(.10,.28);ctx.lineTo(-.10,.36);ctx.lineTo(-.36,.23);ctx.closePath();ctx.fill();ctx.stroke();
    line([[-.30,-.20],[-.21,-.27],[-.12,-.29]],'#fffef788',.04);
    line([[-.3,.17],[-.09,.29],[.09,.22],[.28,.25]],'#523b413d',.074);
    ctx.fillStyle='#354532';ctx.beginPath();ctx.arc(-.12,-.02,.047,0,Math.PI*2);ctx.moveTo(.167,-.02);ctx.arc(.12,-.02,.047,0,Math.PI*2);ctx.fill();
    if (frightened) {
      line([[-.16,.17],[-.07,.11],[.02,.18],[.12,.12]],'#486575',.045);
      if (warning) line([[-.05,-.25],[-.05,-.14]],'#486575',.08);
    } else if (enemy.id === 0) line([[-.11,.22],[0,.10],[.11,.22],[-.11,.22]],'#59614f',.038);
    else if (enemy.id === 1) line([[0,.10],[.10,.18],[0,.27],[-.10,.18],[0,.10]],'#536872',.038);
    else if (enemy.id === 2) {line([[-.12,.13],[.12,.17]],'#685e78',.04);line([[-.12,.22],[.12,.26]],'#685e78',.04);}
    else {ctx.strokeStyle='#536c49';ctx.lineWidth=.035;ctx.beginPath();ctx.arc(0,.18,.08,0,Math.PI*2);ctx.stroke();}
    ctx.restore();
  }
  function draw() {
    ctx.setTransform(canvas.width / 23,0,0,canvas.height / 23,0,0);ctx.lineCap='round';ctx.lineJoin='round';
    drawMaze();
    for (const enemy of state.enemies) {
      const p = E.position(enemy); enemyShape(enemy,p.x,p.y);
      if (p.y === E.TUNNEL_Y && p.x > 22) enemyShape(enemy,p.x-23,p.y);
    }
    const p = E.position(state.player); bean(p.x,p.y);
    if (p.y === E.TUNNEL_Y && p.x > 22) bean(p.x-23,p.y);
  }
  function frame(timestamp) {
    raf = 0;
    if (state.phase !== 'playing') return;
    const elapsed = lastFrame === null ? 0 : Math.min(100, timestamp-lastFrame); lastFrame=timestamp;
    const events = E.advance(state,elapsed);
    if (events.includes('hit')) announce(t('hit',{lives:state.lives}));
    else if (events.includes('power')) announce(t('powered'));
    else if (events.includes('capture')) announce(t('capture'));
    if (events.length || timestamp-lastHud > 180) { updateHud();lastHud=timestamp; }
    draw();
    if (state.phase !== 'playing') { save();showDialog(phaseDialog());announce($('dialog-title').textContent);return; }
    if (events.length || timestamp-lastSave > 1800) { save();lastSave=timestamp; }
    raf = requestAnimationFrame(frame);
  }
  function turn(dir) { E.queueTurn(state,dir); }
  $('pause').addEventListener('click',togglePause);
  $('help').addEventListener('click',openHelp);
  $('route').addEventListener('click',routeToggle);
  document.querySelectorAll('[data-dir]').forEach(button => {
    button.addEventListener('pointerdown',event => { if (state.phase==='playing') {event.preventDefault();turn(button.dataset.dir);} });
    button.addEventListener('click',event => {if(event.detail===0)turn(button.dataset.dir);});
  });
  const keyDirections={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down'};
  window.addEventListener('keydown',event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if(keyDirections[event.key] && state.phase==='playing') {event.preventDefault();turn(keyDirections[event.key]);}
    else if(event.key==='p'||event.key==='P'||event.key==='Escape') {
      event.preventDefault();
      if(currentDialog==='help')showDialog(previousDialog||phaseDialog());
      else if(currentDialog==='confirm')showDialog('pause');
      else togglePause();
    } else if(event.key==='h'||event.key==='H')routeToggle();
  });
  let pointer=null;
  canvas.addEventListener('pointerdown',event => {
    if(state.phase!=='playing')return;
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY};canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event => {
    if(!pointer||pointer.id!==event.pointerId)return;
    const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<12)return;
    turn(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
    pointer.x=event.clientX;pointer.y=event.clientY;
  });
  const release=()=>{pointer=null;};canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  window.addEventListener('pagehide',()=>{if(state.phase==='playing')pause();else save();});
  window.addEventListener('pageshow',()=>{if(state.phase==='paused'&&!currentDialog)showDialog('pause');});
  window.addEventListener('resize',resize);
  new ResizeObserver(resize).observe($('stage'));
  window.addEventListener('boopland:languagechange',()=>{updateHud();if(currentDialog)showDialog(currentDialog,false);resize();});
  showDialog(phaseDialog(),false);resize();
})();
