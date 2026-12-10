(() => {
  'use strict';
  const E = window.BirdMerge, A = window.BirdMergeArt;
  const $ = id => document.getElementById(id), canvas = $('game'), ctx = canvas.getContext('2d');
  const t = (key, values) => BooplandI18n.t('birdMerge.' + key, values);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const game = E.createGame(), keys = new Set(), growth = [];
  let best = readBest(), startBest = best, sound = read('boopland-bird-merge-sound') === 'on';
  let audio = null, aim = E.WIDTH / 2, pointer = null, raf = 0, last = 0, clock = 0;
  let particles = [], rings = [], labels = [], feedback = null, feedbackTime = 0;
  let uiSignature = '', scale = 1, pixelRatio = 1;

  function read(key) { try { return localStorage.getItem(key); } catch { return null; } }
  function write(key, value) { try { localStorage.setItem(key, String(value)); } catch { /* Play works without storage. */ } }
  function readBest() { const n = Number(read('boopland-bird-merge-best')); return Number.isSafeInteger(n) && n >= 0 ? n : 0; }
  function setText(id, value) { const text = String(value); if ($(id).textContent !== text) $(id).textContent = text; }

  function unlockAudio() {
    if (!sound) return;
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch { audio = null; }
  }
  function tone(type, level = 0) {
    if (!sound || !audio || audio.state !== 'running') return;
    const notes = type === 'merge' ? [1, 1.25, 1.5] : type === 'over' ? [1, .8, .65] : [1];
    const base = type === 'drop' ? 220 : type === 'over' ? 300 : 330 * 2 ** (Math.min(level, 8) / 12);
    notes.forEach((ratio, index) => {
      const oscillator = audio.createOscillator(), gain = audio.createGain(), at = audio.currentTime + index * .055;
      oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(base * ratio, at);
      oscillator.frequency.exponentialRampToValueAtTime(base * ratio * .85, at + .17);
      gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(.035, at + .012);
      gain.gain.exponentialRampToValueAtTime(.001, at + .2);
      oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(at); oscillator.stop(at + .22);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    });
  }

  function icon(target, level, size = 29) {
    const context = target.getContext('2d');
    target.width = size * 2; target.height = size * 2;
    context.setTransform(2, 0, 0, 2, 0, 0);
    A.bird(context, size / 2, size / 2, size * .43, level, 0, 1, 1, false);
  }
  for (let level = 0; level < E.RADII.length; level++) {
    const item = document.createElement('canvas');
    item.setAttribute('role', 'img'); icon(item, level);
    $('growth-birds').appendChild(item); growth.push(item);
  }
  function illustrations() {
    growth.forEach((item, level) => icon(item, level));
    icon($('portrait-bird'), 0, 240);
    icon($('welcome-bird'), 0, 120);
    const recipe = $('recipe').getContext('2d');
    recipe.setTransform(1, 0, 0, 1, 0, 0); recipe.clearRect(0, 0, 440, 180);
    recipe.setTransform(2, 0, 0, 2, 0, 0);
    A.bird(recipe, 28, 49, 22, 0, -.08, 1, 1, false);
    A.bird(recipe, 91, 49, 22, 0, .08, 1, 1, false);
    A.bird(recipe, 183, 48, 32, 1, 0, 1, 1, false);
    recipe.fillStyle = '#8b927a'; recipe.font = '18px Georgia'; recipe.textAlign = 'center';
    recipe.fillText('+', 60, 55); recipe.fillText('→', 132, 55);
  }
  illustrations();

  function updateUI(force = false) {
    const mode = game.mode, cooling = game.cooldown > 0;
    const warning = game.danger > .08 ? Math.max(1, Math.ceil(E.DANGER_TIME - game.danger)) : 0;
    const signature = [mode, game.score, best, game.highest, game.current, game.next, cooling, warning, game.swapped, game.charge, game.swayTime > 0, game.birds.length > 0, sound, BooplandI18n.language].join('|');
    if (!force && signature === uiSignature) return;
    uiSignature = signature;
    $('swap').disabled = !E.canSwap(game);
    $('sway').disabled = !E.canSway(game);
    $('sway').classList.toggle('charged', game.charge === E.SWAY_COST);
    $('sway').style.setProperty('--charge', (game.charge / E.SWAY_COST * 100) + '%');
    setText('charge', game.charge + '/' + E.SWAY_COST);
    $('sway').setAttribute('aria-label', t('swayStatus', { count: game.charge }));
    setText('score', game.score); setText('best', best);
    $('highest').firstChild.nodeValue = String(game.highest + 1).padStart(2, '0');
    icon($('next-bird'), game.next, 44);
    growth.forEach((item, level) => {
      item.classList.toggle('unlocked', level <= game.highest);
      item.classList.toggle('current', level === game.highest);
      const label = t('levelLabel', { level: level + 1 });
      item.setAttribute('aria-label', label); item.title = label;
    });
    $('overlay').hidden = mode === 'playing';
    $('pause').disabled = !['playing', 'paused'].includes(mode);
    $('pause').setAttribute('aria-label', t(mode === 'paused' ? 'resume' : 'pause'));
    $('pause-mark').setAttribute('d', mode === 'paused' ? 'm8 5 11 7-11 7Z' : 'M8 5v14M16 5v14');
    $('sound').setAttribute('aria-label', t(sound ? 'soundOff' : 'soundOn'));
    $('sound').setAttribute('aria-pressed', String(sound));
    $('sound-wave').setAttribute('d', sound ? 'M16 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14' : 'm16 9 6 6m0-6-6 6');
    setText('drop-label', t({ ready: 'start', playing: 'drop', paused: 'resume', over: 'again' }[mode]));
    $('drop').disabled = mode === 'playing' && cooling;
    const hint = mode === 'playing' ? warning ? 'danger' : cooling ? 'cooldown' : 'playingHint' : { ready: 'readyHint', paused: 'pausedHint', over: 'overHint' }[mode];
    setText('status', t(hint, { seconds: warning }));
    $('stage').classList.toggle('is-danger', warning > 0);
    setText('overlay-title', t({ ready: 'name', paused: 'paused', over: 'over', playing: 'name' }[mode]));
    setText('overlay-copy', t(mode === 'ready' ? 'intro' : mode === 'paused' ? 'pauseCopy' : game.score > startBest ? 'newBest' : 'overCopy'));
    setText('overlay-action-label', t(mode === 'paused' ? 'resume' : mode === 'over' ? 'again' : 'start'));
    $('overlay-kicker').hidden = mode !== 'ready';
    $('welcome-bird').hidden = mode !== 'ready';
    $('restart').hidden = mode !== 'paused';
    $('result').hidden = mode !== 'over';
    if (mode === 'over') {
      setText('result-score', game.score);
      setText('result-note', t('resultNote', { merges: game.merges, combo: game.bestCombo }));
    }
    refreshFeedback();
  }

  function refreshFeedback() {
    if (game.danger > .08 && game.mode === 'playing') {
      $('feedback').hidden = false; $('feedback').classList.add('danger');
      setText('feedback', t('danger', { seconds: Math.max(1, Math.ceil(E.DANGER_TIME - game.danger)) }));
    } else {
      $('feedback').classList.remove('danger');
      $('feedback').hidden = !feedback || game.mode !== 'playing';
      if (feedback) setText('feedback', t(feedback.key, feedback.values));
    }
  }
  function flash(key, values = {}) { feedback = { key, values }; feedbackTime = 1.5; refreshFeedback(); }

  function start() {
    unlockAudio(); best = Math.max(best, readBest()); startBest = best; E.start(game);
    aim = E.WIDTH / 2; pointer = null; keys.clear(); particles = []; rings = []; labels = [];
    feedback = null; feedbackTime = 0; updateUI(true); canvas.focus({ preventScroll: true }); wake();
  }
  function pause() {
    keys.clear(); pointer = null;
    if (!E.pause(game)) return;
    audio?.suspend().catch(() => {}); updateUI(true); render();
  }
  function resume() {
    if ($('help-dialog').open || !E.resume(game)) return;
    unlockAudio(); updateUI(true); canvas.focus({ preventScroll: true }); wake();
  }
  function place() {
    if ($('help-dialog').open) return;
    unlockAudio(); E.drop(game, aim); aim = E.aimX(game, aim); handleEvents(); updateUI(); wake();
  }
  function act() {
    if ($('help-dialog').open) return;
    if (game.mode === 'ready' || game.mode === 'over') start();
    else if (game.mode === 'paused') resume();
    else place();
  }

  function handleEvents() {
    for (const event of E.drainEvents(game)) {
      if (event.type === 'swap') { tone('drop', 2); flash('swapped'); }
      if (event.type === 'sway') { tone('merge', 3); flash('swayed'); }
      if (event.type === 'charged') flash('chargeReady');
      if (event.type === 'drop') tone('drop');
      if (event.type === 'blocked') flash('blocked');
      if (event.type === 'merge') {
        tone('merge', event.level);
        if (event.royal) flash('royal', { points: event.points });
        else if (event.combo > 1) flash('combo', { count: event.combo, multiplier: Math.min(event.combo, 5) });
        labels.push({ x: event.x, y: event.y, text: '+' + event.points, age: 0 });
        if (!reduced) {
          rings.push({ x: event.x, y: event.y, radius: E.RADII[event.level], age: 0 });
          for (let i = 0; i < 10; i++) {
            const angle = Math.PI * 2 * i / 10, speed = 70 + Math.random() * 65;
            particles.push({ x: event.x, y: event.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40, age: 0, color: A.colors[event.level] });
          }
        }
        if (game.score > best) { best = game.score; write('boopland-bird-merge-best', best); }
      }
      if (event.type === 'over') {
        keys.clear(); pointer = null; tone('over'); updateUI(true); $('overlay-action').focus({ preventScroll: true });
      }
    }
    particles = particles.slice(-150); labels = labels.slice(-12); rings = rings.slice(-12);
  }

  function resize() {
    const rect = $('stage').getBoundingClientRect();
    scale = Math.max(.01, Math.min(rect.width / E.WIDTH, rect.height / E.HEIGHT));
    pixelRatio = Math.min(devicePixelRatio || 1, 2);
    const width = E.WIDTH * scale, height = E.HEIGHT * scale;
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    canvas.width = Math.round(width * pixelRatio); canvas.height = Math.round(height * pixelRatio);
    render();
  }

  function pencil(points, color = '#9ca48b', width = 1, dash = []) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.beginPath();
    points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); ctx.setLineDash([]);
  }
  function backdrop() {
    ctx.fillStyle = '#e8eddf38'; ctx.fillRect(E.LEFT, E.DANGER + 6, E.RIGHT - E.LEFT, E.FLOOR - E.DANGER - 6);
    // Woven twigs echo the collision walls; the nest floor stays clearly visible.
    ctx.fillStyle = '#e2d9bf';
    ctx.beginPath(); ctx.moveTo(17, 524); ctx.quadraticCurveTo(220, 546, 422, 524);
    ctx.lineTo(423, 550); ctx.quadraticCurveTo(220, 583, 17, 550); ctx.closePath(); ctx.fill();
    for (let i=0;i<7;i++) {
      ctx.strokeStyle = i%2 ? '#b3a185aa' : '#c4b394aa'; ctx.lineWidth=1.3; ctx.beginPath();
      ctx.moveTo(16,529+i*4); ctx.quadraticCurveTo(220,552+i*4,424,527+i*4); ctx.stroke();
    }
    for(let x=26;x<417;x+=16) pencil([[x,535],[x+8,556]],'#9d907d80',.9);
    pencil([[21,124],[19,320],[22,548],[156,550],[418,548],[421,321],[419,124]],'#a59e85',2);
    pencil([[25,132],[26,324],[27,540]],'#bbb89a99',.8);
    pencil([[414,133],[415,339],[412,538]],'#bbb89a99',.8);
    for(const [x,y,s] of [[20,310,-1],[419,383,1],[21,463,-1],[418,215,1]]){
      ctx.fillStyle='#c7d0ad'; ctx.strokeStyle='#939e7a';ctx.lineWidth=.8;
      ctx.beginPath();ctx.ellipse(x+s*7,y,4,11,s*.6,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
    const danger = game.danger > .08;
    pencil([[17,E.DANGER],[424,E.DANGER]],danger?'#b67456':'#aeb89b',danger?2:1,[5,7]);
    for(const x of [12,428]){ctx.fillStyle=danger?'#ad7155':'#aeb89b';ctx.beginPath();ctx.arc(x,E.DANGER,2.5,0,Math.PI*2);ctx.fill();}
    if(danger) pencil([[22,E.DANGER-7],[22+396*game.danger/E.DANGER_TIME,E.DANGER-7]],'#bd8968',3);
    // A quiet feather watermark. It is decorative and does not cover the birds.
    ctx.save();ctx.globalAlpha=.16;ctx.translate(220,480);ctx.rotate(-.4);
    ctx.fillStyle='#91a179';ctx.beginPath();ctx.ellipse(0,0,9,22,0,0,Math.PI*2);ctx.fill();
    pencil([[0,-21],[0,30]],'#778b62',1.3);ctx.restore();
    if(game.swayTime>0){
      ctx.save();ctx.globalAlpha=.4;
      const offset=reduced?0:Math.sin(game.swayTime*18)*4;
      pencil([[170+offset,567],[154+offset,567],[161+offset,561]],'#7d9864',1.8);
      pencil([[270-offset,567],[286-offset,567],[279-offset,573]],'#7d9864',1.8);
      ctx.restore();
    }
  }

  function drawAim() {
    const radius = E.RADII[game.current], x = E.aimX(game, aim);
    let landing = E.FLOOR - radius;
    for (const bird of game.birds) {
      const dx = bird.x - x, distance = radius + bird.r;
      if (Math.abs(dx) < distance) landing = Math.min(landing, bird.y - Math.sqrt(distance * distance - dx * dx));
    }
    landing = Math.max(E.SPAWN_Y, landing);
    ctx.globalAlpha = game.cooldown > 0 ? .28 : .65;
    pencil([[x,E.SPAWN_Y+radius+5],[x,landing]], '#a8b197', 1, [3,7]);
    ctx.globalAlpha = .22; ctx.strokeStyle = '#81916f'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x,landing+radius-2,radius*.75,3,0,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha = 1;
    const bob = game.mode === 'ready' && !reduced ? Math.sin(clock * 2) * 2 : 0;
    A.bird(ctx,x,E.SPAWN_Y+bob,radius,game.current,0,game.cooldown>0?.4:1);
    pencil([[x-7,9],[x,15],[x+7,9]], '#8a987a', 1.2);
  }

  function render() {
    ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(canvas.width / E.WIDTH,0,0,canvas.height / E.HEIGHT,0,0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    backdrop();
    if (game.mode === 'ready') {
      [[4,219,499,.1],[2,91,516,-.12],[1,350,524,.15],[0,145,526,0],[3,302,471,-.2],[0,191,436,-.2],[1,118,464,.25]].forEach(([level,x,y,angle])=>A.bird(ctx,x,y,E.RADII[level],level,angle));
    } else {
      for (const bird of game.birds) {
        const pop = reduced || bird.age > .3 ? 1 : 1 + Math.sin(bird.age / .3 * Math.PI) * .065;
        A.bird(ctx,bird.x,bird.y,bird.r,bird.level,bird.angle,1,pop);
      }
    }
    if (game.mode === 'playing' || game.mode === 'ready') drawAim();
    for (const ring of rings) {
      ctx.globalAlpha = Math.max(0,1-ring.age/.5)*.5; ctx.strokeStyle = '#b2c19b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ring.x,ring.y,ring.radius*(.6+ring.age*1.8),0,Math.PI*2); ctx.stroke();
    }
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0,1-p.age/.7); ctx.fillStyle = p.color; ctx.strokeStyle = '#818b73'; ctx.lineWidth = .6;
      ctx.beginPath(); ctx.ellipse(p.x,p.y,2.5,4,p.age*4,0,Math.PI*2); ctx.fill(); ctx.stroke();
    }
    for (const label of labels) {
      ctx.globalAlpha = Math.max(0,1-label.age/1.1); ctx.font = '600 20px "Segoe UI", sans-serif';
      ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#fffef7'; ctx.fillStyle = '#5b7352';
      const y = label.y - 18 - (reduced ? 0 : label.age*33);
      ctx.strokeText(label.text,label.x,y); ctx.fillText(label.text,label.x,y);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(.05, Math.max(0,(now-last)/1000)); last = now;
    if (game.mode === 'playing' || game.mode === 'ready') {
      clock += dt;
      if (game.mode === 'playing') {
        aim = E.aimX(game, aim + ((keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)) * dt * 270);
        E.advance(game,dt); handleEvents();
        for (const p of particles) { p.age += dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vy += dt*150; }
        particles = particles.filter(p=>p.age<.7);
        rings.forEach(r=>r.age+=dt); rings = rings.filter(r=>r.age<.5);
        labels.forEach(l=>l.age+=dt); labels = labels.filter(l=>l.age<1.1);
        if (feedbackTime > 0) { feedbackTime-=dt; if(feedbackTime<=0){feedback=null;refreshFeedback();} }
      }
      updateUI();
    }
    render();
    if (!document.hidden && (game.mode === 'playing' || (game.mode === 'ready' && !reduced))) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    aim = E.aimX(game,(event.clientX-rect.left) / Math.max(1,rect.width) * E.WIDTH);
  }
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || game.mode !== 'playing') return;
    event.preventDefault(); pointer = event.pointerId; point(event);
    canvas.setPointerCapture(event.pointerId); canvas.focus({ preventScroll:true });
  });
  canvas.addEventListener('pointermove', event => {
    if (game.mode === 'playing' && event.isPrimary && (event.pointerType === 'mouse' || pointer === event.pointerId)) point(event);
  });
  canvas.addEventListener('pointerup', event => {
    if (pointer !== event.pointerId) return;
    point(event); pointer = null;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    place();
  });
  canvas.addEventListener('pointercancel', () => { pointer = null; });
  canvas.addEventListener('lostpointercapture', () => { pointer = null; });
  function useTool(action) {
    if ($('help-dialog').open) return;
    unlockAudio(); action(game); aim = E.aimX(game, aim); handleEvents(); updateUI(true); render(); wake();
  }
  $('swap').addEventListener('click', () => useTool(E.swap));
  $('sway').addEventListener('click', () => useTool(E.sway));
  $('drop').addEventListener('click',act); $('overlay-action').addEventListener('click',act); $('restart').addEventListener('click',start);
  $('pause').addEventListener('click',()=>game.mode==='paused'?resume():pause());
  $('sound').addEventListener('click',()=>{
    sound=!sound; write('boopland-bird-merge-sound',sound?'on':'off');
    if(sound){unlockAudio();tone('merge',1);}else audio?.suspend().catch(()=>{});
    updateUI(true);
  });
  $('help').addEventListener('click',()=>{pause();$('help-dialog').showModal();});
  $('help-dialog').addEventListener('close',()=>$('help').focus({preventScroll:true}));
  document.addEventListener('keydown',event=>{
    if($('help-dialog').open||event.ctrlKey||event.altKey||event.metaKey||event.target.closest('input,select,textarea'))return;
    if(event.code==='ArrowLeft'||event.code==='ArrowRight'){
      if(game.mode==='playing'&&!event.target.closest('button,a')){event.preventDefault();keys.add(event.code);}return;
    }
    if(event.repeat)return;
    if(event.code==='KeyX'){event.preventDefault();useTool(E.swap);return;}
    if(event.code==='KeyS'){event.preventDefault();useTool(E.sway);return;}
    if(event.code==='Space'||event.code==='Enter'){
      if(event.target.closest('button,a'))return;event.preventDefault();act();
    }else if(event.code==='KeyP'||event.code==='Escape'){
      event.preventDefault();game.mode==='paused'?resume():pause();
    }
  });
  document.addEventListener('keyup',event=>keys.delete(event.code));
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pause();audio?.suspend().catch(()=>{});cancelAnimationFrame(raf);raf=0;}
    else wake();
  });
  window.addEventListener('pagehide',()=>{pause();cancelAnimationFrame(raf);raf=0;audio?.suspend().catch(()=>{});});
  window.addEventListener('pageshow',wake);
  window.addEventListener('storage',event=>{if(event.key==='boopland-bird-merge-best'||event.key===null){best=Math.max(best,readBest());updateUI(true);}});
  window.addEventListener('boopland:languagechange',()=>{updateUI(true);render();});
  new ResizeObserver(resize).observe($('stage'));
  A.ready.then(() => { illustrations(); updateUI(true); render(); });
  updateUI(true);resize();wake();
})();

