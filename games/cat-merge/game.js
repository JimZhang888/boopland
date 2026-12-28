(() => {
  'use strict';
  const extraText = {
    classic: ["返回经典模式","Back to classic","通常モードに戻る","기본 모드로","Mode classique","Klassik spielen","Modo clásico","Modo clássico", "Quay lại cổ điển", "Klasik'e dön", "Kembali ke klasik", "返回經典模式", "Вернуться к классическому", "Torna al classico"],
    paw: ["猫爪挑战","Paw challenge","肉球チャレンジ","냥발 도전","Défi patte","Pfotenmodus","Reto patita","Desafio da pata", "Thử thách chân mèo", "Pati mücadelesi", "Tantangan cakar", "貓爪挑戰", "Лапки", "Sfida delle zampe di gatto"],
    replay: ["最佳连锁回放","Best chain","連鎖再生","최고 연쇄","Revoir la série","Beste Kette","Ver cadena","Ver sequência", "Chuỗi tốt nhất", "En iyi zincir", "Rantai terbaik", "最佳連鎖回放", "Лучшая цепь", "La migliore catena"],
    again: ["同序再试","Same drops","同じ順で再挑戦","같은 순서","Même ordre","Gleiche Folge","Mismo orden","Mesma ordem", "Cũng là giọt nước", "Aynı damlalar", "Drop yang sama", "同序再試", "Те же капли", "Le stesse gocce"],
    charge: ["合到 5 级或一投两合充能","Lv.5 or double merge to charge","Lv.5か1投2合成で充電","5단계 또는 한 번에 두 합체","Niv. 5 ou double fusion","Stufe 5 oder Doppelfusion","Nivel 5 o fusión doble","Nível 5 ou fusão dupla", "Lần thứ 5 hay hợp nhất hai lần để tấn công", "Lv.5 ya da iki kez birleşerek yüklen", "Lv.5 atau double merger untuk mengisi", "合到 5 級或一投兩合充能", "Лв.5 или двойное слияние для зарядки", "Lv.5 o doppia fusione per caricare"],
    ready: ["瞄准箱中猫，按箭头轻推","Aim at a cat, tap ← →","猫を狙い矢印で押す","조준 후 화살표로 밀기","Visez puis ← →","Zielen, dann ← →","Apunta y pulsa ← →","Mire e toque ← →", "Đánh con mèo, nhấn ← →", "Kediyi hedef al, dokun ← →", "Aim pada kucing, tap ← →", "瞄準箱中貓，按箭頭輕推", "Нацеливаться на кошку, нажмите ← →", "Mirare a un gatto, toccare ← →"]
  };
  BooplandI18n.register('cat-mergePlus', Object.fromEntries(BooplandI18n.languages.map(({code}, i) =>
    [code, Object.fromEntries(Object.entries(extraText).map(([key, values]) => [key, values[i]]))])));
  const plus = (key, args) => BooplandI18n.t('cat-mergePlus.' + key, args);

  const E = window.CatMerge, A = window.CatMergeArt;
  const $ = id => document.getElementById(id), canvas = $('game'), ctx = canvas.getContext('2d');
  const t = (key, values) => BooplandI18n.t('catMerge.' + key, values);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const game = E.createGame(), keys = new Set(), growth = [];
  let pawMode=false,seed=0,clip=null,frames=[],highlight=[],longest=0,until=0,lastSnap=-1;
  const bestKey=()=>pawMode?'boopland-cat-merge-paw-best':'boopland-cat-merge-best';
  let best = readBest(), startBest = best, sound = read('boopland-cat-merge-sound') === 'on';
  let audio = null, aim = E.WIDTH / 2, pointer = null, raf = 0, last = 0, clock = 0;
  let particles = [], rings = [], labels = [], feedback = null, feedbackTime = 0;
  let uiSignature = '', scale = 1, pixelRatio = 1;

  function read(key) { try { return localStorage.getItem(key); } catch { return null; } }
  function write(key, value) { try { localStorage.setItem(key, String(value)); } catch { /* Play works without storage. */ } }
  function readBest() { const n = Number(read(bestKey())); return Number.isSafeInteger(n) && n >= 0 ? n : 0; }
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
    A.cat(context, size / 2, size / 2, size * .43, level, 0, 1, false);
  }
  for (let level = 0; level < E.RADII.length; level++) {
    const item = document.createElement('canvas');
    item.setAttribute('role', 'img'); icon(item, level);
    $('growth-cats').appendChild(item); growth.push(item);
  }
  function illustrations() {
    growth.forEach((item, level) => icon(item, level));
    icon($('portrait-cat'), 0, 240);
    icon($('welcome-cat'), 0, 120);
    const recipe = $('recipe').getContext('2d');
    recipe.setTransform(1, 0, 0, 1, 0, 0); recipe.clearRect(0, 0, 440, 180);
    recipe.setTransform(2, 0, 0, 2, 0, 0);
    A.cat(recipe, 28, 49, 22, 0, -.08, 1, false);
    A.cat(recipe, 91, 49, 22, 0, .08, 1, false);
    A.cat(recipe, 183, 48, 32, 1, 0, 1, false);
    recipe.fillStyle = '#8b927a'; recipe.font = '18px Georgia'; recipe.textAlign = 'center';
    recipe.fillText('+', 60, 55); recipe.fillText('→', 132, 55);
  }
  illustrations();

  function updateUI(force = false) {
    const mode = game.mode, cooling = game.cooldown > 0;
    const warning = game.danger > .08 ? Math.max(1, Math.ceil(E.DANGER_TIME - game.danger)) : 0;
    const signature = [mode, game.charge, pawMode, !!highlight.length, !!clip, game.score, best, game.highest, game.current, game.next, cooling, warning, sound, BooplandI18n.language].join('|');
    if (!force && signature === uiSignature) return;
    uiSignature = signature;
    setText('score', game.score); setText('best', best);
    $('highest').firstChild.nodeValue = String(game.highest + 1).padStart(2, '0');
    icon($('next-cat'), game.next, 44);
    growth.forEach((item, level) => {
      item.classList.toggle('unlocked', level <= game.highest);
      item.classList.toggle('current', level === game.highest);
      const label = t('levelLabel', { level: level + 1 });
      item.setAttribute('aria-label', label); item.title = label;
    });
    $('overlay').hidden = mode === 'playing'||!!clip;
    $('end-clip').hidden=!clip;setText('end-clip',t('pause')+' ×');
    $('replay').hidden=!highlight.length||mode==='playing';
    $('repeat').hidden=mode!=='over';
    $('paw-start').hidden=mode==='paused';
    setText('repeat',plus('again'));setText('replay',plus('replay')+' ×'+longest);
    setText('paw-start',pawMode?plus('classic'):plus('paw'));
    $('paws').hidden=!pawMode||mode!=='playing';
    for(const dir of ['left','right']){
      const b=$('paw-'+dir);b.disabled=!game.charge;
      b.setAttribute('aria-label',plus('paw')+' '+b.textContent);
    }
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
    if(pawMode&&mode==='playing'&&!warning)setText('status',game.charge?plus('ready'):plus('charge'));
    $('stage').classList.toggle('is-danger', warning > 0);
    setText('overlay-title', t({ ready: 'name', paused: 'paused', over: 'over', playing: 'name' }[mode]));
    setText('overlay-copy', t(mode === 'ready' ? 'intro' : mode === 'paused' ? 'pauseCopy' : game.score > startBest ? 'newBest' : 'overCopy'));
    setText('overlay-action-label', t(mode === 'paused' ? 'resume' : mode === 'over' ? 'again' : 'start'));
    $('overlay-kicker').hidden = mode !== 'ready';
    $('welcome-cat').hidden = mode !== 'ready';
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

  function snapshot() {
    if(game.time-lastSnap<1/15)return;
    lastSnap=game.time;
    frames.push(game.cats.map(c=>[c.x,c.y,c.r,c.level,c.angle]));
    if(frames.length>60)frames.shift();
    if(game.bestCombo>longest){
      longest=game.bestCombo;highlight=frames.slice();until=game.time+.7;
    }else if(game.time<until)highlight.push(frames.at(-1));
  }
  function stopClip(){clip=null;updateUI(true);render();}
  function start(repeat=false) {
    if(repeat!==true)seed=Math.floor(Math.random()*4294967296);
    let value=seed;
    game.random=()=>((value=(Math.imul(value,1664525)+1013904223)>>>0)/4294967296);
    clip=null;frames=[];highlight=[];longest=0;until=0;lastSnap=-1;
    unlockAudio(); best = Math.max(best, readBest()); startBest = best; E.start(game);
    game.paws=pawMode;game.charge=0;game.unlockedPaw=false;game.dropMerges=0;
    aim = E.WIDTH / 2; pointer = null; keys.clear(); particles = []; rings = []; labels = [];
    feedback = null; feedbackTime = 0; updateUI(true); canvas.focus({ preventScroll: true }); wake();
  }
  function pause() {
    keys.clear(); pointer = null;
    if (!E.pause(game)) return;
    audio?.suspend().catch(() => {}); updateUI(true); render();
  }
  function resume() {
    if(clip){stopClip();return;}
    if ($('help-dialog').open || !E.resume(game)) return;
    unlockAudio(); updateUI(true); canvas.focus({ preventScroll: true }); wake();
  }
  function place() {
    if ($('help-dialog').open) return;
    unlockAudio(); E.drop(game, aim); aim = E.aimX(game, aim); handleEvents(); updateUI(); wake();
  }
  function act() {
    if(clip){stopClip();return;}
    if ($('help-dialog').open) return;
    if (game.mode === 'ready' || game.mode === 'over') start();
    else if (game.mode === 'paused') resume();
    else place();
  }

  function handleEvents() {
    for (const event of E.drainEvents(game)) {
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
        if (game.score > best) { best = game.score; write(bestKey(), best); }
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
    const { LEFT, RIGHT, DANGER, FLOOR, WIDTH } = E;
    const rim = DANGER + 10;
    // Draw the folds outside the collision walls, keeping the centre clear.
    const wash = ctx.createLinearGradient(0, rim, 0, FLOOR);
    wash.addColorStop(0, '#e1b87342');
    wash.addColorStop(.14, '#f5e0bb4d');
    wash.addColorStop(.78, '#f2debb69');
    wash.addColorStop(1, '#cf9d5780');
    ctx.fillStyle = wash;
    ctx.fillRect(LEFT, rim, RIGHT - LEFT, FLOOR - rim);
    for (let i = 0; i < 64; i++) {
      const x = LEFT + 8 + i * 103 % 374, y = rim + 6 + i * 71 % (FLOOR - rim - 15);
      pencil([[x, y], [x + 2 + i % 4, y - .8]], '#a57b442c', .85);
    }
    function fold(points, fill, outline = '#a77b4b') {
      ctx.fillStyle = fill;
      ctx.beginPath();
      for (const [x,y] of points) ctx.lineTo(x,y);
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = 1.3; ctx.strokeStyle = outline; ctx.stroke();
    }
    for (const mirror of [false, true]) {
      ctx.save();
      if (mirror) { ctx.translate(WIDTH, 0); ctx.scale(-1, 1); }
      const edge = ctx.createLinearGradient(LEFT, 0, LEFT + 24, 0);
      edge.addColorStop(0,'#ac703040'); edge.addColorStop(1,'#cda76500');
      ctx.fillStyle = edge; ctx.fillRect(LEFT, rim, 24, FLOOR - rim);
      fold([[LEFT,rim],[LEFT,FLOOR],[14,FLOOR+3],[12,324],[14,rim+18]], '#e2b879');
      pencil([[19,rim+16],[17,341],[19,FLOOR-1]], '#fff1c8', 2);
      const tip = mirror ? 159 : 166;
      fold([[LEFT,rim],[14,rim+1],[1,tip-2],[11,tip]], '#f0cb90');
      pencil([[17,rim+3],[6,tip-5]], '#ffebbf', 2);
      pencil([[LEFT+3,rim+1],[43,rim+17],[41,FLOOR-22],[LEFT,FLOOR]], '#b2865055', 1);
      pencil([[42,FLOOR-22],[WIDTH/2,FLOOR-22]], '#ad824d44', 1);
      ctx.restore();
    }
    fold([[14,FLOOR],[RIGHT+7,FLOOR],[RIGHT+4,563],[16,565]], '#e9c48d');
    pencil([[18,551],[170,552],[421,550]], '#fff2cd', 2.5);
    for (let x = 22; x < RIGHT; x += 8) {
      pencil([[x,555],[x + 4,561]], '#a269385e', .95);
    }
    fold([[189,549],[249,549],[250,571],[241,568],[234,571],[226,569],[219,572],[210,569],[191,571]], '#f6e5bce6', '#c5a575');
    pencil([[195,556],[243,555]], '#fff5db', 1.7);
    const danger = game.danger > .08;
    pencil([[17,E.DANGER],[424,E.DANGER]], danger ? '#ad5036' : '#9b8e73', danger ? 2 : 1, [5,7]);
    // Marks at either side make the danger line legible without relying on color.
    for (const x of [12,428]) {
      ctx.fillStyle = danger ? '#ad7155' : '#b6b5a1'; ctx.beginPath(); ctx.arc(x,E.DANGER,2.5,0,Math.PI*2); ctx.fill();
    }
    if (danger) {
      pencil([[22,E.DANGER-7],[22+(396*game.danger/E.DANGER_TIME),E.DANGER-7]], '#bd8968', 3);
    }
    ctx.globalAlpha = .18; ctx.fillStyle = '#a87943';
    ctx.beginPath(); ctx.ellipse(220,492,13,11,0,0,Math.PI*2); ctx.fill();
    for (const [x,y] of [[204,477],[214,470],[226,470],[236,477]]) { ctx.beginPath(); ctx.ellipse(x,y,4,6,0,0,Math.PI*2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  function drawAim() {
    const radius = E.RADII[game.current], x = E.aimX(game, aim);
    let landing = E.FLOOR - radius;
    for (const cat of game.cats) {
      const offset = (cat.x - x) / (radius + cat.rx);
      if (Math.abs(offset) < 1) landing = Math.min(landing, cat.y - (radius + cat.ry) * Math.sqrt(1 - offset * offset));
    }
    landing = Math.max(E.SPAWN_Y, landing);
    ctx.globalAlpha = game.cooldown > 0 ? .28 : .84;
    const start = E.SPAWN_Y + radius + 5, contact = landing + radius - 2;
    if (start < contact) {
      pencil([[x,start],[x,contact-3]], '#667f59', 1.6, [3,6]);
      ctx.fillStyle = '#80955442'; ctx.strokeStyle = '#5e754c'; ctx.lineWidth = 1.35;
      ctx.beginPath(); ctx.ellipse(x,contact,radius*.74,3,0,0,Math.PI*2);
      ctx.fill(); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const bob = game.mode === 'ready' && !reduced ? Math.sin(clock * 2) * 2 : 0;
    A.cat(ctx,x,E.SPAWN_Y+bob,radius,game.current,0,game.cooldown>0?.4:1);
    pencil([[x-7,9],[x,15],[x+7,9]], '#8a987a', 1.2);
  }

  function render() {
    ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(canvas.width / E.WIDTH,0,0,canvas.height / E.HEIGHT,0,0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    backdrop();
    if(clip){
      const index=Math.min(highlight.length-1,Math.floor(clip.elapsed*12));
      for(const point of highlight[index])A.cat(ctx,...point);
      return;
    }
    if (game.mode === 'ready') {
      [[4,219,499,.1],[2,91,516,-.12],[1,350,524,.15],[0,145,526,0],[3,302,471,-.2],[0,191,436,-.2],[1,118,464,.25]].forEach(([level,x,y,angle])=>A.cat(ctx,x,y,E.RADII[level],level,angle));
    } else {
      for (const cat of game.cats) {
        ctx.save(); ctx.translate(cat.x, cat.y);
        ctx.scale(cat.rx / cat.r, cat.ry / cat.r);
        A.cat(ctx, 0, 0, cat.r, cat.level, cat.angle);
        ctx.restore();
      }
    }
    if (game.mode === 'playing' || game.mode === 'ready') drawAim();
    if(game.charge&&game.mode==='playing'){
      const c=E.pawTarget(game,aim);
      if(c){
        ctx.beginPath();ctx.ellipse(c.x,c.y,c.rx+4,c.ry+4,0,0,Math.PI*2);
        ctx.strokeStyle='#567349';ctx.lineWidth=3;ctx.stroke();
        ctx.fillStyle='#365635';ctx.font='bold 22px Georgia';ctx.textAlign='center';ctx.fillText('↔',c.x,c.y-c.ry-6);
      }
    }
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
    if(clip){
      clip.elapsed+=dt;
      if(clip.elapsed>=highlight.length/12+.3){stopClip();return;}
      render();if(!document.hidden)raf=requestAnimationFrame(frame);return;
    }
    if (game.mode === 'playing' || game.mode === 'ready') {
      clock += dt;
      if (game.mode === 'playing') {
        aim = E.aimX(game, aim + ((keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)) * dt * 270);
        E.advance(game,dt);snapshot(); handleEvents();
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
    // Touch has no hover. Keep the aim when touching the pile with a charged paw.
    const rect = canvas.getBoundingClientRect();
    if (game.charge && event.pointerType !== 'mouse' && event.clientY > rect.top + rect.height * .25) return;
    place();
  });
  canvas.addEventListener('pointercancel', () => { pointer = null; });
  canvas.addEventListener('lostpointercapture', () => { pointer = null; });
  $('paw-start').onclick=()=>{pawMode=!pawMode;best=readBest();start();};
  $('repeat').onclick=()=>start(true);
  $('replay').onclick=()=>{clip={elapsed:0};updateUI(true);wake();};
  $('end-clip').onclick=stopClip;
  function push(direction){
    if(!E.nudge(game,aim,direction)){setText('status',plus('ready'));return;}
    pointer=null;updateUI(true);canvas.focus({preventScroll:true});wake();
  }
  $('paw-left').onclick=()=>push(-1);
  $('paw-right').onclick=()=>push(1);
  $('drop').addEventListener('click',act); $('overlay-action').addEventListener('click',act); $('restart').addEventListener('click',start);
  $('pause').addEventListener('click',()=>game.mode==='paused'?resume():pause());
  $('sound').addEventListener('click',()=>{
    sound=!sound; write('boopland-cat-merge-sound',sound?'on':'off');
    if(sound){unlockAudio();tone('merge',1);}else audio?.suspend().catch(()=>{});
    updateUI(true);
  });
  $('help').addEventListener('click',()=>{pause();$('help-dialog').showModal();});
  $('help-dialog').addEventListener('close',()=>$('help').focus({preventScroll:true}));
  document.addEventListener('keydown',event=>{
    if($('help-dialog').open||event.ctrlKey||event.altKey||event.metaKey||event.target.closest('input,select,textarea'))return;
    if(clip){if(event.key==='Escape')stopClip();return;}
    if(game.charge&&!event.repeat&&['KeyA','KeyD'].includes(event.code)){push(event.code==='KeyA'?-1:1);return;}
    if(event.code==='ArrowLeft'||event.code==='ArrowRight'){
      if(game.mode==='playing'&&!event.target.closest('button,a')){event.preventDefault();keys.add(event.code);}return;
    }
    if(event.repeat)return;
    if(event.code==='Space'||event.code==='Enter'){
      if(event.target.closest('button,a'))return;event.preventDefault();act();
    }else if(event.code==='KeyP'||event.code==='Escape'){
      event.preventDefault();game.mode==='paused'?resume():pause();
    }
  });
  document.addEventListener('keyup',event=>keys.delete(event.code));
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){if(clip)stopClip();pause();audio?.suspend().catch(()=>{});cancelAnimationFrame(raf);raf=0;}
    else wake();
  });
  window.addEventListener('pagehide',()=>{pause();cancelAnimationFrame(raf);raf=0;audio?.suspend().catch(()=>{});});
  window.addEventListener('pageshow',wake);
  window.addEventListener('storage',event=>{if(event.key===bestKey()||event.key===null){best=Math.max(best,readBest());updateUI(true);}});
  window.addEventListener('boopland:languagechange',()=>{updateUI(true);render();});
  new ResizeObserver(resize).observe($('stage'));
  window.BooplandLoader?.waitFor(A.ready);
  A.ready.then(() => { illustrations(); updateUI(true); render(); });
  updateUI(true);resize();wake();
})();
