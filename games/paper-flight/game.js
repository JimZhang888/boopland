(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const i18n = window.BooplandI18n, t = (key, values) => i18n.t('paperFlight.' + key, values);
  const canvas = $('game'), context = canvas.getContext('2d');
  if (!context) { $('overlay-description').textContent = t('unavailable'); $('start').disabled = true; return; }
  const flight = new window.PaperFlightCore.Flight();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const {readLog, missions} = window.PaperFlightCore;
  const key = 'boopland-paper-flight-log-v1', oldKey = 'boopland-paper-flight-best';
  const frameArt = ['airframe-player.webp','swallow.svg','crane.svg'];
  let panel=null,unlocked=0,temporary=false;
  const storage = {
    get(key) { try { return (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key); } catch { temporary=true; return null; } },
    set(key, value) { try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key, String(value)); } catch { temporary=true; } }
  };
  const log=readLog(storage.get(key),storage.get(oldKey));
  if (window.BooplandFeed) log.selected = window.BooplandFeed.pick(missions.length);
  let best = log.best;
  flight.reset(log.selected,log.frame); flight.mode='ready';
  function persist() {
    temporary=false;
    const previous=readLog(storage.get(key), storage.get(oldKey));
    for (let i=0;i<missions.length;i++) {
      log.stars[i]=Math.max(log.stars[i],previous.stars[i]);
      log.scores[i]=Math.max(log.scores[i],previous.scores[i]);
    }
    log.endless=Math.max(log.endless,previous.endless);
    log.best=best=Math.max(best,previous.best);
    storage.set(key,JSON.stringify(log));storage.set(oldKey,best);
  }
  let recordAtStart = best, scale = 1, pixelRatio = 1, frameId = 0, lastTime = 0;
  let particles = [], labels = [], toast = null, eraseGlow = 0, shake = 0, previousHUD = '';
  let target = null, pointerId = null, audio = null, soundEnabled = false, lastShotSound = 0;
  const keys = new Set();
  const graphite = '#4e503f', sage = '#627a42', red = '#b45f44';
  const airframes = Object.fromEntries(['player', 'dart', 'wing', 'heavy','swallow','crane'].map(name => {
    const image = new Image();
    image.src = ['swallow','crane'].includes(name)?name+'.svg':`./airframe-${name}.webp`;
    return [name, image];
  }));
  for (const image of Object.values(airframes)) image.addEventListener('load', render);

  window.BooplandLoader?.waitFor(Promise.all(Object.values(airframes).map(img=>img.decode?.()?.catch(()=>{}))));
  // Slightly offset strokes and clipped hatching keep the artwork pencil-like at any size.
  function line(points, color = graphite, width = 1.2, close = false, fill = null) {
    context.strokeStyle = color; context.lineWidth = width; context.lineJoin = 'round'; context.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      context.beginPath();
      points.forEach(([x, y], index) => {
        const jitter = pass ? Math.sin(index * 5.3 + x * .13) * .8 : 0;
        if (index) context.lineTo(x + jitter, y + (pass ? .7 : 0)); else context.moveTo(x, y + (pass ? .7 : 0));
      });
      if (close) context.closePath();
      if (!pass && fill) { context.fillStyle = fill; context.fill(); }
      context.save(); context.globalAlpha *= pass ? .24 : .85; context.stroke(); context.restore();
    }
  }
  function hatch(points, color) {
    context.save(); context.beginPath(); points.forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y)); context.closePath(); context.clip();
    context.strokeStyle = color; context.globalAlpha *= .28; context.lineWidth = .7;
    for (let x = -90; x < 90; x += 4.5) { context.beginPath(); context.moveTo(x, -55); context.lineTo(x + 70, 55); context.stroke(); }
    context.restore();
  }
  function plane(x, y, size, enemy = false, type = 'dart', tilt = 0, flash = false) {
    context.save(); context.translate(x, y); context.rotate((enemy ? Math.PI : 0) + tilt); context.scale(size / 26, size / 26);
    const color = enemy ? graphite : sage;
    if (!enemy && flight.folded) {
      // Fold along the two creases, keeping the visible hub at the collision center.
      const paper = ['#8db4a5','#e3a675','#8f9fc4'][flight.frame];
      line([[0,-35],[-13,21],[-4,16],[0,25],[13,21]], graphite,1.5,true,'#fff8df');
      line([[0,-35],[-5,13],[-13,21]], graphite,1,true,paper);
      line([[0,-35],[5,13],[13,21]], graphite,1,true,paper);
      line([[0,-35],[0,24]],'#8c775a',1);
      line([[-7,26],[-5,45]],sage,1.2);
      line([[7,26],[5,45]],sage,1.2);
      context.restore();
      return;
    }
    const points = type === 'heavy' ? [[0, -34], [-36, 20], [-15, 15], [0, 26], [15, 15], [36, 20]] : type === 'wing' ? [[0, -31], [-35, 15], [-12, 10], [0, 25], [12, 10], [35, 15]] : [[0, -32], [-25, 24], [0, 13], [25, 24]];
    const image = airframes[enemy ? type : ['player','swallow','crane'][flight.frame]];
    if (image?.naturalWidth) {
      const width = type === 'dart' ? 55 : 74;
      const height = Math.min(62, width * image.naturalHeight / image.naturalWidth);
      const drawWidth = Math.max(width * .82, height * image.naturalWidth / image.naturalHeight);
      context.shadowColor = enemy ? '#4e393b77' : '#3646358c';
      context.shadowOffsetY = 2 * pixelRatio;
      context.shadowBlur = 2 * pixelRatio;
      if (flash) context.globalAlpha *= .65;
      context.drawImage(image, -drawWidth / 2, -height / 2 - 3, drawWidth, height);
      context.shadowColor = "transparent";
    } else {
      line(points, color, 1.25, true, flash ? '#c9ad7e' : enemy ? '#eeece1' : '#e2e7d7');
      hatch([[0, -30], [0, 13], [type === 'dart' ? 25 : 35, type === 'dart' ? 24 : 15]], color);
      line([[0, -31], [0, 13], [-7, 21], [0, -31]], color, .8);
    }
    if (!enemy) {
      context.globalAlpha *= .86;
      line([[-8, 21], [-11, 49], [-17, 72]], '#fffcdf', 3);
      line([[8, 21], [11, 49], [17, 72]], '#fffcdf', 3);
      line([[-8, 28], [-10, 42], [-8, 52]], '#627a72', 1.25);
      line([[8, 28], [10, 42], [9, 49]], '#627a72', 1.25);
      line([[-5, 35], [-5, 47]], '#fff7d2', 1.4);
      line([[6, 33], [7, 44]], '#fff7d2', 1.4);
    }
    context.restore();
  }
  function winds() {
    for (const {top,bottom,speed} of flight.fields) {
      context.save();
      const flow = context.createLinearGradient(0, top, 0, bottom);
      flow.addColorStop(0,'#9ac4b34d'); flow.addColorStop(.55,'#c9e5da6e'); flow.addColorStop(1,'#96bdaa4d');
      context.fillStyle = flow; context.fillRect(0,top,480,bottom-top);
      context.setLineDash([6,7]);
      for (const y of [top,bottom]) line([[0,y],[480,y]],'#649684',1.2);
      context.setLineDash([]);
      context.globalAlpha=.68;
      if (speed<0) {context.translate(480,0); context.scale(-1,1);}
      const travel = reducedMotion.matches ? 0 : flight.time*40%154;
      for(let i=0;i<3;i++) for(let n=-1;n<4;n++){
        const x=n*154+((travel+i*72)%154), y=top+(bottom-top)*(i+.5)/3;
        context.save(); context.translate(x,y); context.strokeStyle='#518571'; context.lineWidth=1.6;
        context.stroke(new Path2D('M0 0Q24 -4 43 -1T77 -5C85 -12 72 -17 70 -10M18 6Q45 2 59 6T92 1M84 -4L93 1 85 9'));
        context.restore();
      }
      context.restore();
    }
  }
  function gate() {
    const g=flight.ribbon;
    if (!g) return;
    context.save(); context.translate(0,g.y);
    if(g.passed) context.globalAlpha=.32;
    const edges = [g.x];
    if(g.second) edges.push(g.second*480);
    const span = g.span*480;
    const strip = (l,r)=>{
      if(r<=l) return;
      const shape = [[l,-8],[r,-9],[r-3,-4],[r+1,1],[r-3,4],[r,9],[l,8],[l+3,3],[l,0],[l+3,-4]];
      line(shape,'#975840',1.4,true,'#dfa68a');
      line([[l+2,-5],[r-4,-6]],'#ffe2c0',1.2);
      for(let x=l+8;x<r-7;x+=16) line([[x-4,6],[x+4,-5]],'#ae6a51',2.4);
      line([[l+2,11],[r,11]],'#85593742',2);
    };
    let left=0;
    for(const x of edges.sort((a,b)=>a-b)) {
      strip(left,x-span); left=x+span;
      const blue=x!==g.x, edge=blue?'#3c7975':'#a26a1e';
      for(const sign of [-1,1]){
        context.save(); context.translate(x+sign*span,0); context.scale(sign,1);
        line([[0,-14],[12,-10],[9,0],[13,10],[0,14]],edge,1.4,true,blue?'#91c9c0':'#f5c269');
        line([[2,-10],[2,10]],'#fffceb',1.6);
        context.restore();
      }
      context.save(); context.translate(x,0);
      context.setLineDash([3,6]); context.strokeStyle=edge; context.lineWidth=1.5;
      context.beginPath(); context.arc(0,0,24,0,Math.PI*2); context.stroke(); context.setLineDash([]);
      if(blue){
        const shield = new Path2D('M0-16L14-11Q16 7 0 17Q-16 7-14-11Z');
        context.fillStyle='#80bcb8'; context.fill(shield); context.stroke(shield);
        line([[0,-12],[0,12],[8,1],[10,-8]],'#fffbe0',1,true,'#cde6de');
      } else {
        line([[0,-18],[5,-5],[17,0],[5,6],[0,18],[-6,6],[-17,0],[-6,-5]],edge,1.5,true,'#f8c15d');
        line([[0,-15],[0,0],[-14,0],[-5,-4]],'#fff4c9',1,true,'#fff2bc');
        line([[0,0],[0,14],[5,5],[14,0]],'#ffe9a8',1,true,'#e49a49');
      }
      context.restore();
    }
    strip(left,480); context.restore();
  }
  function pinwheel(e) {
    context.save(); context.translate(e.x,e.y); context.rotate(e.age*2);
    if (e.flash>0) context.globalAlpha=.56;
    for(let i=0;i<4;i++) {
      context.rotate(Math.PI/2);
      line([[0,0],[-22,-21],[10,-21],[12,-8]],'#805541',1.4,true,i%2?'#dd8870':'#f4be6f');
      line([[-22,-21],[10,-21],[0,0]],'#986046',1,true,'#fae5bc');
      line([[-15,-18],[-3,-17],[2,-18]],'#db9871',1);
    }
    context.beginPath(); context.arc(0,0,5,0,Math.PI*2);context.fillStyle='#785e45';context.fill();
    context.restore();
  }
  function focusRing(p) {
    context.save(); context.translate(p.x,p.y);
    context.strokeStyle='#fff4dc'; context.lineWidth=3.2;
    context.beginPath(); context.arc(0,0,p.r,0,Math.PI*2); context.stroke();
    context.strokeStyle='#385d47'; context.lineWidth=1.65; context.stroke();
    context.fillStyle='#385d47';context.beginPath();context.arc(0,0,3,0,Math.PI*2);context.fill();
    if (flight.draft>0) {
      context.strokeStyle='#468777'; context.lineWidth=3;
      context.beginPath(); context.arc(0,0,36,Math.PI*.23,Math.PI*(.23+.54*flight.draft/3)); context.stroke();
    }
    if (p.invincible>0 && flight.mode==='playing') {
      context.strokeStyle='#b49246';context.lineWidth=1.8; context.setLineDash([3,6]);
      context.beginPath();context.arc(0,0,33,0,Math.PI*2);context.stroke();
    }
    context.restore();
  }
  function background() {
    const w = flight.width, h = flight.height;
    context.fillStyle = '#fbf9f1'; context.fillRect(0, 0, w, h);
    context.lineWidth = .65; context.strokeStyle = '#a0ada044';
    const offset = reducedMotion.matches ? 0 : (flight.time * 13) % 30;
    context.beginPath(); for (let y = offset; y < h; y += 30) { context.moveTo(0, y); context.lineTo(w, y); } context.stroke();
    context.strokeStyle = '#bd978b52'; context.beginPath(); context.moveTo(38, 0); context.lineTo(38, h); context.stroke();
    // Static graphite flecks: no random flicker between frames.
    context.fillStyle = '#6b68550a';
    for (let i = 0; i < 420; i++) { const x = (i * 97.13) % w, y = (i * 137.71) % h; context.fillRect(x, y, 1, .8); }
  }
  function render() {
    context.setTransform(pixelRatio * scale, 0, 0, pixelRatio * scale, 0, 0);
    background(); winds(); gate(); context.save();
    if (shake && !reducedMotion.matches) context.translate(Math.sin(flight.time * 73) * shake * 4, Math.cos(flight.time * 61) * shake * 3);
    for (const bullet of flight.bullets) line([[bullet.x, bullet.y + 8], [bullet.x + .6, bullet.y - 6]], "#3c6854", 2.7);
    for (const bullet of flight.hostile) {
      context.fillStyle = "#f7b368"; context.strokeStyle = red; context.lineWidth = 1.8; context.beginPath(); context.ellipse(bullet.x, bullet.y, 4, 6, -.25, 0, Math.PI * 2); context.fill(); context.stroke();
    }
    for (const enemy of flight.enemies) {
      if (enemy.type!=='dart' && enemy.shot<.42 && enemy.y<420) {
        context.save(); context.translate(enemy.x,enemy.y);
        context.rotate(Math.atan2(flight.player.y-enemy.y,flight.player.x-enemy.x));
        line([[enemy.r,0],[enemy.r+12,0]],red,2);
        line([[enemy.r+6,-5],[enemy.r+6,5]],red,2);
        context.restore();
      }
      if (enemy.type==='mill') pinwheel(enemy);
      else plane(enemy.x, enemy.y, enemy.r, true, enemy.type, Math.sin(enemy.age * 1.7 + enemy.phase) * .12, enemy.flash > 0);
      if (enemy.hp < enemy.maxHp && enemy.maxHp > 1) { line([[enemy.x - 17, enemy.y - enemy.r - 14], [enemy.x + 17, enemy.y - enemy.r - 14]], '#ceccbd', 2); line([[enemy.x - 17, enemy.y - enemy.r - 14], [enemy.x - 17 + 34 * enemy.hp / enemy.maxHp, enemy.y - enemy.r - 14]], graphite, 2); }
    }
    for (const item of flight.pickups) {
      context.save(); context.translate(item.x, item.y); context.rotate(Math.sin(item.age * 3) * .1);
      const accent = { power: '#d5a34c', shield: '#75a1a0', heart: '#cd7255' }[item.type];
      line([[-15,-14],[12,-16],[16,-11],[14,15],[-14,16]], '#6c5942', 1.3, true, '#fff6de');
      line([[-12,9],[-9,12],[-4,12]], '#b9a17c', .8);
      context.fillStyle = accent; context.strokeStyle = '#704d37'; context.lineWidth = 1.2;
      const stamp = new Path2D({
        power: 'M-8 1L0-10 9 1 4 0 5 9 -4 9 -4 0Z',
        shield:'M0-10L9-6Q10 6 0 11Q-9 6-9-6Z',
        heart:'M0 9C-20-3-6-14 0-6C6-15 19-3 0 9Z'
      }[item.type]);
      context.fill(stamp); context.stroke(stamp);
      line([[-4,-3],[-2,-5]],'#fff8e7',1.6);
      context.restore();
    }
    const p = flight.player;
    if (p.lives > 0) {
      context.save();
      if (p.invincible > 0 && flight.mode==='playing' && !reducedMotion.matches) context.globalAlpha = .84 + Math.sin(flight.time * 13) * .14;
      plane(p.x,p.y,26,false,'dart',p.tilt||0);
      context.restore(); focusRing(p);
      if (p.shield > 0) { context.strokeStyle = '#94a881'; context.lineWidth = 1.3; context.setLineDash([6, 4]); context.beginPath(); context.arc(p.x, p.y, 40, 0, Math.PI * 2); context.stroke(); context.setLineDash([]); }
    }
    for (const particle of particles) {
      context.save(); context.translate(particle.x, particle.y); context.rotate(particle.angle); context.globalAlpha = Math.min(1, particle.life * 2);
      line([[-particle.size, 0], [particle.size, 1]], particle.color, .9); context.restore();
    }
    context.font = 'italic 16px Georgia, serif'; context.textAlign = 'center';
    for (const label of labels) { context.globalAlpha = Math.min(1, label.life * 2); context.fillStyle = sage; context.fillText('+' + label.value, label.x, label.y); }
    context.restore(); context.globalAlpha = 1;
    if (eraseGlow > 0) { context.fillStyle = `rgba(229,235,215,${eraseGlow * .6})`; context.fillRect(0, 0, flight.width, flight.height); }
  }
  function burst(x, y, color, heavy = false) {
    const count = reducedMotion.matches ? 5 : heavy ? 26 : 13;
    for (let i = 0; i < count; i++) { const angle = Math.random() * Math.PI * 2, speed = 30 + Math.random() * 110; particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, angle, size: 1.5 + Math.random() * 4, color, life: .4 + Math.random() * .45 }); }
  }
  function enableAudio() {
    if (!soundEnabled) return;
    try { const Audio = window.AudioContext || window.webkitAudioContext; if (!audio && Audio) audio = new Audio(); if (audio?.state === 'suspended') audio.resume().catch(() => {}); } catch { /* Audio is optional. */ }
  }
  function tone(frequency, duration, volume, type = 'sine', end = frequency) {
    if (!soundEnabled || !audio || audio.state !== 'running' || document.hidden) return;
    const oscillator = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, now); oscillator.frequency.exponentialRampToValueAtTime(end, now + duration);
    gain.gain.setValueAtTime(volume, now); gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(now); oscillator.stop(now + duration);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }
  function showToast(key, values = {}) { toast = { key, values, until: flight.time + 1.15 }; updateToast(); }
  function updateToast() {
    $('toast').hidden = !toast || flight.mode !== 'playing';
    if (toast) $('toast').textContent = toast.intro ? title(log.selected)+'\n'+hint(flight.mission) : t(toast.key, toast.values);
  }
  function saveBest() { best = Math.max(best, flight.score); persist(); }
  function clearInput() {
    keys.clear(); target = null;
    if (pointerId !== null && canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
    pointerId = null;
  }
  function updateHUD(force = false) {
    const p = flight.player;
    const m=flight.mission, active=flight.mode!=='ready';
    $('run').style.transform='scaleX('+(m?flight.time/m.seconds:flight.time%18/18)+')';
    const snapshot = [flight.folded, flight.score, best, flight.wave, p.lives, flight.erasers, flight.mode, Math.ceil(p.power), Math.ceil(p.shield), Math.ceil(flight.time),flight.progress, flight.charge, Math.floor(flight.draft*10/3),flight.combo, flight.comboTime>0, soundEnabled, i18n.language].join('|');
    if (!force && snapshot === previousHUD) return; previousHUD = snapshot;
    $('objective').textContent=(m && active && flight.progress>=m.need?'✓ ':'')+goal(m,active)+(m?' · '+Math.ceil(m.seconds-flight.time)+'s':'');
    $('detail').textContent=temporary && flight.mode!=='playing'?t('temporary'):active?
      ('✧ '+flight.charge+'/3'+(flight.wind?'  ≋ '+Math.floor(flight.draft*10/3)*10+'%':'')+
        (flight.comboTime>0?'  '+t('chain')+' '+flight.combo:'')):t('tip');
    document.querySelector('.hud').classList.toggle('compact',Math.max(best,flight.score)>999999);
    $('score').textContent = String(flight.score).padStart(5, '0'); $('best').textContent = String(Math.max(best, flight.score)).padStart(5, '0');
    $('wave').textContent = t('wave', { value: flight.wave })+(flight.comboTime>0&&flight.combo>=5?' ×'+Math.min(3,1+Math.floor(flight.combo/5)):''); $('lives').textContent = '♡ '.repeat(p.lives).trim() + (p.lives < 3 ? ' ·'.repeat(3 - p.lives) : '');
    $('lives').setAttribute('aria-label', t('lives', { value: p.lives }));
    $('fold').hidden = !['playing','paused'].includes(flight.mode);
    $('fold').disabled = flight.mode !== 'playing';
    $('fold').setAttribute('aria-pressed', String(flight.folded));
    $('fold').setAttribute('aria-label', t(flight.folded ? 'openWings' : 'fold'));
    $('fold').title = t('foldGuide');
    $('erasers').textContent = flight.erasers; $('erase').disabled = flight.mode !== 'playing' || !flight.erasers;
    $('erase').setAttribute('aria-label', t('eraseLabel', { value: flight.erasers }));
    $('pause').disabled = !['playing', 'paused'].includes(flight.mode);
    const pauseLabel = t(flight.mode === 'paused' ? 'resume' : 'pause'); $('pause').setAttribute('aria-label', pauseLabel); $('pause').title = pauseLabel;
    $('pause').querySelector('path').setAttribute('d', flight.mode === 'paused' ? 'm7 4 13 8-13 8Z' : 'M8 5v14M16 5v14');
    $('sound').setAttribute('aria-label', t(soundEnabled ? 'soundOff' : 'soundOn')); $('sound').title = t(soundEnabled ? 'soundOff' : 'soundOn'); $('sound').setAttribute('aria-pressed', String(soundEnabled));
    $('sound').querySelector('path').setAttribute('d', soundEnabled ? 'M4 9h4l5-4v14l-5-4H4ZM17 8q5 4 0 8m3-11q7 7 0 14' : 'M4 9h4l5-4v14l-5-4H4ZM17 9l5 6m0-6-5 6');
    $('power').hidden = flight.mode !== 'playing' || !(p.power || p.shield);
    $('power').textContent = [p.power > 0 ? t('power', { value: Math.ceil(p.power) }) : '', p.shield > 0 ? t('shield', { value: Math.ceil(p.shield) }) : ''].filter(Boolean).join(' · ');
  }
  function number(index) {return (1+Math.floor(index/3))+'–'+(1+index%3);}
  function title(index) {return index<0 ? t('endless') : number(index)+' · '+t('ch'+Math.floor(index/3));}
  function marks(n) {return '★'.repeat(n)+'☆'.repeat(3-n);}
  function goal(m,active) {
    return m ? t(m.goal)+' '+(active ? flight.progress+'/' : '')+m.need : t('endless');
  }
  function hint(m) {
    if (!m) return t('fire');
    if (!m.level) return t('fly');
    if (m.goal==='chain') return t('comboTip');
    if (m.goal==='drafts' || m.level===3) return t('ride');
    if (m.level>=7) return t('fork');
    return t('fire');
  }
  function updateOverlay() {
    const mode = flight.mode, over = mode==='over', paused=mode==='paused', won=flight.won, done=over||won, ready=mode==='ready';
    const m=missions[log.selected];
    const last=won && m.level===missions.length-1;
    $('overlay').hidden=mode==='playing'; $('overlay').dataset.mode=mode;
    $('overlay-title').textContent=t(won ? last?'finish':'won' : paused?'paused': over ? flight.cause==='miss'?'miss':'over' : 'name');
    $('overlay-kicker').textContent=done && flight.score>recordAtStart ? t('newBest') : ready && m ? goal(m,false)+' · '+m.seconds+'s' : title(log.selected);
    $('heroPlane').src=$('hangar').querySelector('img').src=frameArt[log.frame];
    $('routeName').textContent=title(log.selected);
    $('marks').textContent=m ? marks(log.stars[m.level]) : '∞';
    $('frameName').textContent=t('model'+log.frame)+' · '+t('hangar');
    $('select').hidden=!ready;
    $('overlay-description').textContent=ready ? hint(m)+'\n'+t('move') :
      paused ? goal(m,true)+'\n'+hint(m) :
      won ? (unlocked ? t('hangar')+' + '+t('model'+unlocked)+'\n' : '')+
        (flight.damage?'☆ ':'★ ')+t('clean')+'   '+(flight.used?'☆ ':'★ ')+t('spare') :
      over ? (flight.cause==='miss' ? goal(m,true)+'\n'+hint(m) : t(flight.cause)) : '';
    $('start').textContent=t(paused?'resume':over?'restart':won?last?'endless':'next':'start');
    $('restart').hidden=!paused&&!won; $('home').hidden=ready;
    $('endless').hidden=!ready||!m; $('results').hidden=!done;
    if(done) $('results').textContent=(won ? marks(flight.stars)+'\n':'')+
      t('result',{score:flight.score,kills:flight.kills,seconds:Math.floor(flight.time),wave:flight.wave});
    updateToast(); updateHUD(true);
    if (panel) drawPanel();
    canvas.tabIndex=mode==='playing' ? 0 : -1;
  }
  function prepare(index=log.selected, frame=log.frame) {
    cancelAnimationFrame(frameId); clearInput(); saveBest();
    log.selected=index; log.frame=frame; persist();
    flight.reset(index,frame); flight.mode='ready';
    particles=[]; labels=[]; toast=null; shake=eraseGlow=0;
    closePanel(); updateOverlay(); render(); $('start').focus({preventScroll:true});
  }
  function finish() {
    const m=flight.mission;
    unlocked=0;
    if (!m) log.endless=Math.max(log.endless,flight.score);
    else {
      if (!log.stars[m.level] && flight.won && [1,3].includes(m.level)) unlocked=(m.level+1)/2;
      log.stars[m.level]=Math.max(log.stars[m.level],flight.stars);
      log.scores[m.level]=Math.max(log.scores[m.level],flight.score);
    }
    saveBest(); clearInput(); updateOverlay();
    $('start').focus({preventScroll:true});
  }
  function closePanel(){
    if(!panel)return;
    panel=null; $('panel').hidden=true; $('overlay').inert=false;
    $('start').focus({preventScroll:true});
  }
  function openPanel(name) {
    if(flight.mode==='playing') pause();
    panel=name; $('panel').hidden=false; $('overlay').inert=true;
    drawPanel(); $('panel').scrollTop=0; $('close').focus({preventScroll:true});
  }
  function drawPanel(){
    $('panel-title').textContent=t(panel)+(panel==='routes'?' · ★ '+log.stars.reduce((a,b)=>a+b,0)+'/36':'');
    $('instructions').hidden=panel!=='help';
    const list=$('list'); list.replaceChildren(); list.hidden=panel==='help';
    const count=log.stars.filter(Boolean).length;
    const el=(parent,type,text,cls='')=>{
      const child=document.createElement(type); child.className=cls;
      if(text) child.textContent=text;
      parent.append(child); return child;
    };
    if(panel==='routes'){
      for(let chapter=0;chapter<4;chapter++){
        el(list,'h3',('I II III IV'.split(' ')[chapter])+' · '+t('ch'+chapter));
        const row=el(list,'div','','row');
        for(let j=0;j<3;j++) {
          const i=chapter*3+j, btn=el(row,'button');
          btn.disabled=!window.BooplandFeed && i>count; btn.setAttribute('aria-pressed',log.selected===i);
          el(btn,'b',number(i));
          el(btn,'span',btn.disabled?'—':marks(log.stars[i]),'marks');
          if(log.scores[i]) el(btn,'span',String(log.scores[i]));
          btn.onclick=()=>prepare(i);
        }
      }
      const btn=el(list,'button',t('endless')+' · '+t('best')+' '+log.endless);
      btn.style.width='100%';btn.onclick=()=>prepare(-1);
    }
    if(panel==='hangar'){
      frameArt.forEach((src,i)=>{
        const btn=el(list,'button','','model');
        btn.disabled=count<i*2; btn.setAttribute('aria-pressed',log.frame===i);
        const img=el(btn,'img'); img.alt=''; img.src=src;
        el(btn,'span',t('model'+i)+' · '+t('spec'+i)+(btn.disabled?'\n'+t('unlock',{n:number(i*2-1)}):''));
        btn.onclick=()=>prepare(log.selected,i);
      });
    }
  }
  function handleEvents() {
    for (const event of flight.events.splice(0)) {
      if (event.type === 'shot' && flight.time - lastShotSound > .17) { tone(720, .045, .018, 'triangle', 420); lastShotSound = flight.time; }
      if (event.type === 'destroy') { burst(event.x, event.y, graphite, event.heavy); labels.push({ x: event.x, y: event.y, value: event.value, life: .8 }); tone(160, .1, .04, 'triangle', 65); }
      if (event.type === 'hit') { showToast(flight.cause); burst(event.x, event.y, red, true); shake = .6; tone(180, .2, .06, 'triangle', 50); }
      if (event.type === 'shield') burst(event.x, event.y, sage, true);
      if (event.type === 'wave') showToast('wave', { value: event.wave });
      if (event.type === 'collect') { showToast({ power: 'gotPower', shield: 'gotShield', heart: 'gotHeart' }[event.item]); burst(event.x, event.y, sage); tone(620, .22, .06, 'sine', 1100); }
      if (event.type === 'erase') { eraseGlow = .8; showToast('erased'); tone(350, .3, .06, 'sine', 90); }
      if(event.type==='pass' || event.type==='draft') {
        burst(event.x,event.y,event.item==='gold'?'#c58939':sage);
        if(event.type==='draft')showToast('gotPower');
        else if(event.item==='guard')showToast('gotShield');
        else if(event.item==='refill') showToast('refill');
        else labels.push({x:event.x,y:event.y-30,value:event.item==='bonus'?150:50,life:1});
      }
      if(event.type==='over')finish();
    }
  }
  function tick(now) {
    frameId = 0;
    const dt = lastTime ? Math.min((now - lastTime) / 1000, .04) : 0; lastTime = now;
    const input = { x: Number(keys.has('ArrowRight') || keys.has('KeyD')) - Number(keys.has('ArrowLeft') || keys.has('KeyA')), y: Number(keys.has('ArrowDown') || keys.has('KeyS')) - Number(keys.has('ArrowUp') || keys.has('KeyW')), target };
    flight.update(dt, input); handleEvents();
    for (const particle of particles) { particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.vy += 60 * dt; particle.life -= dt; particle.angle += dt * 2; }
    particles = particles.filter(particle => particle.life > 0);
    for (const label of labels) { label.y -= dt * 25; label.life -= dt; } labels = labels.filter(label => label.life > 0);
    if (toast && flight.time > toast.until) { toast = null; updateToast(); }
    eraseGlow = Math.max(0, eraseGlow - dt * 2); shake = Math.max(0, shake - dt * 2);
    updateHUD(); render();
    if (flight.mode === 'playing' && !document.hidden) frameId = requestAnimationFrame(tick);
  }
  function animate() { cancelAnimationFrame(frameId); lastTime = 0; frameId = requestAnimationFrame(tick); }
  function start() {
    closePanel();
    if(flight.won) prepare(log.selected===missions.length-1?-1:log.selected+1);
    enableAudio(); clearInput();
    if (flight.mode === 'paused') flight.mode = 'playing';
    else {
      saveBest(); recordAtStart=best; flight.reset(log.selected,log.frame);
      particles=[]; labels=[]; eraseGlow=shake=lastShotSound=0;
      toast={intro:true, until:1.85};
    }
    updateOverlay(); canvas.focus({ preventScroll: true }); animate();
  }
  function pause() {
    if (flight.mode !== 'playing') return;
    flight.mode = 'paused'; clearInput(); cancelAnimationFrame(frameId); frameId = 0; lastTime = 0;
    updateOverlay(); render();
  }
  function changeWings() {
    if (!flight.fold()) return;
    canvas.focus({ preventScroll: true });
    showToast(flight.folded ? 'fold' : 'openWings');
    updateHUD(); render();
  }
  function useEraser() { enableAudio(); if (flight.erase()) { canvas.focus({preventScroll:true}); handleEvents(); updateHUD(); render(); } }
  function resize() {
    const bounds = $('stage').getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return;
    pixelRatio = Math.min(devicePixelRatio || 1, 2);
    scale = Math.min(bounds.width/480,bounds.height/600);
    canvas.style.width=480*scale+'px'; canvas.style.height=600*scale+'px';
    canvas.width=Math.round(480*scale*pixelRatio);canvas.height=Math.round(600*scale*pixelRatio);
    target=null;render();
  }
  function pointerPosition(event) {
    const bounds = canvas.getBoundingClientRect();
    return { x: (event.clientX - bounds.left) / bounds.width * flight.width, y: (event.clientY - bounds.top) / bounds.height * flight.height - (event.pointerType === 'touch' ? 40 : 0) };
  }
  canvas.addEventListener('pointerdown', event => {
    if (flight.mode !== 'playing' || pointerId !== null || event.button !== 0) return;
    event.preventDefault(); enableAudio(); canvas.focus({ preventScroll: true }); pointerId = event.pointerId;
    canvas.setPointerCapture(pointerId); target = pointerPosition(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (flight.mode !== 'playing' || (event.pointerType !== 'mouse' && event.pointerId !== pointerId)) return;
    target = pointerPosition(event);
  });
  const releasePointer = event => { if (event.pointerId === pointerId) { if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId); pointerId = null; target = null; } };
  canvas.addEventListener('pointerup', releasePointer); canvas.addEventListener('pointercancel', releasePointer);
  canvas.addEventListener('lostpointercapture', () => { pointerId = null; target = null; });
  canvas.addEventListener('pointerleave', () => { if (pointerId === null) target = null; });
  const movementKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyA', 'KeyS', 'KeyD'];
  document.addEventListener('keydown', event => {
    if (panel) { if (event.code==='Escape') { event.preventDefault(); closePanel(); } return; }
    if (event.target.closest('select, input, textarea') || event.ctrlKey || event.altKey || event.metaKey) return;
    if (movementKeys.includes(event.code) && flight.mode === 'playing') { event.preventDefault(); keys.add(event.code); target = null; }
    if (event.repeat) return;
    if (event.code === 'KeyP' || event.code === 'Escape') { if (flight.mode === 'playing') { event.preventDefault(); pause(); $('start').focus({ preventScroll: true }); } else if (flight.mode === 'paused') { event.preventDefault(); start(); } }
    if (event.code === 'KeyF' && flight.mode === 'playing') { event.preventDefault(); changeWings(); }
    if (event.code === 'Space' && flight.mode === 'playing' && !event.target.closest('button, a')) { event.preventDefault(); useEraser(); }
  });
  document.addEventListener('keyup', event => keys.delete(event.code));
  $('start').addEventListener('click', ()=>start());
  $('routes').onclick=()=>openPanel('routes');
  $('hangar').onclick=()=>openPanel('hangar');
  $('endless').onclick=()=>{prepare(-1);start();};
  $('home').onclick=()=>{prepare(log.selected<0 ? Math.min(log.stars.filter(Boolean).length,11) : log.selected);openPanel('routes');};
  $('help').onclick=()=>panel?closePanel():openPanel('help');
  $('close').onclick=closePanel;
  $('restart').addEventListener('click', () => { flight.mode='ready';start(); });
  $('pause').addEventListener('click', () => flight.mode === 'paused' ? start() : pause());
  $('fold').addEventListener('click', changeWings);
  $('erase').addEventListener('click', useEraser);
  $('sound').addEventListener('click', () => { soundEnabled = !soundEnabled; enableAudio(); if (!soundEnabled && audio) audio.suspend().catch(() => {}); tone(680, .08, .04); updateHUD(true); });
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); if (audio) audio.suspend().catch(() => {}); } });
  window.addEventListener('pagehide', () => { pause(); saveBest(); cancelAnimationFrame(frameId); if (audio) audio.suspend().catch(() => {}); });
  window.addEventListener('pageshow', () => { resize(); updateOverlay(); });
  window.addEventListener('boopland:languagechange', () => { updateOverlay(); render(); });
  if (!window.BooplandFeed) window.addEventListener('storage', event => { if (event.key === 'boopland-paper-flight-best') { const value = Number(event.newValue); if (Number.isSafeInteger(value) && value<=999999999 && value > best) { best = Math.floor(value); updateHUD(true); } } });
  new ResizeObserver(resize).observe($('stage'));
  resize(); updateOverlay();
})();
