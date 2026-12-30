(() => {
  'use strict';
  if (!window.BooplandI18n || !window.LittleKun || !window.KunScene) return;
  const $ = id => document.getElementById(id), i18n = window.BooplandI18n;
  const t = (key, values) => i18n.t('littleKun.' + key, values);
  const game = new window.LittleKun(), scene = new window.KunScene($('sea'), game), keys = new Set();
  const coarsePointer = matchMedia('(pointer: coarse)');
  const storageKey = 'boopland-little-kun-v1';
  let best = 0, storedStage = 0, memoryOnly = false, sound = false, audioContext;
  let frame = 0, last = 0, uiTime = 0, toastUntil = 0, toastKey = '', toastValues = {};
  let mouse = null, stick = null, helpWasPlaying = false;
  const bounded = (v, max) => Number.isSafeInteger(v) && v >= 0 && v <= max ? v : 0;
  let data;
  try { data = JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storageKey)); } catch { /* Start clean. */ }
  best = bounded(data?.best, Number.MAX_SAFE_INTEGER); storedStage = bounded(data?.stage, 5);
  const readList = (list, size) => Array.from({length:size}, (_,i) => bounded(Array.isArray(list) && list[i], 1e9));
  const seen = readList(data?.seen,9), times = readList(data?.times,4);
  let seals = bounded(data?.seals,7), breeds = bounded(data?.breeds,15);
  for (let i = 0; i < 6; i++) { const li = document.createElement('li'); li.innerHTML = '<span class="step"></span><img src="./fish' + i + '.webp" alt=""><span class="stage-name"></span><small></small>'; $('evolution').append(li); }
  function save() {
    best = Math.max(best, game.score); storedStage = Math.max(storedStage, game.stage);
    seals |= game.seals;
    if (game.won) {
      const id = game.breed;
      breeds |= 1 << id;
      if(game.route===3) times[id] = Math.min(times[id] || Infinity, Math.max(1,Math.round(game.returnTime*100)));
    }
    try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(storageKey, JSON.stringify({ best, stage: storedStage, seen, times, seals, breeds })); memoryOnly = false; }
    catch { memoryOnly = true; }
  }
  save();
  const count = () => seen.filter(Boolean).length + ' / 9';
  const duration = n => Math.floor(n/6000) + ':' + String(Math.floor(n/100)%60).padStart(2,'0') + '.' + String(n%100).padStart(2,'0');
  const traits = i => t('trait'+Math.floor(i/2))+' + '+t('trait'+(2+i%2));
  function showBook() {
    $('records').textContent = t('stage'+storedStage)+' · '+t('best')+' '+best.toLocaleString(i18n.language)+' · '+count();
    $('save-note').textContent = t(memoryOnly ? 'memoryOnly' : 'storage');
    $('specimens').innerHTML = ''; $('stamps').innerHTML = ''; $('family').innerHTML = '';
    seen.forEach((n,i) => {
      const cell = document.createElement('div'), picture = document.createElement('canvas');
      picture.width=200; picture.height=106;
      scene.fish(picture.getContext('2d'),108,52,i<6?68:62,0,'#a4beb7',i);
      cell.append(picture);
      const label = document.createElement('span');
      label.textContent = (i>=6?'✦ ':'')+t('species'+i)+' ×'+n;
      cell.append(label);
      if(!n) cell.className='missing';
      $('specimens').append(cell);
    });
    for(let i=0;i<3;i++){
      const line = document.createElement('div');
      line.textContent = (seals & (1<<i) ? '✓ ' : '○ ')+t('goal'+i)+' ×'+[5,3,1][i]+' · '+t('tip'+i);
      $('stamps').append(line);
    }
    times.forEach((n,i) => {
      const line=document.createElement('div');
      line.textContent=(breeds & (1<<i)?'✓ ':'○ ')+t('breed'+i)+' · '+traits(i)+(n?' · '+duration(n):'');
      $('family').append(line);
    });
  }
  function goal() {
    if (!game.won) {
      const i=game.sea, done=game.seals & (1<<i);
      return (done?'✓ ':'◇ ')+t('goal'+i)+(done?'':'  '+[game.combo,game.rushMeals,0][i]+'/'+[5,3,1][i]);
    }
    if (game.route===3) return t('finish')+' · '+duration(Math.round(game.returnTime*100));
    const task = game.route===0 ? t('leg0')+'  '+Math.min(5,game.breathMeals)+'/5 '+(game.leaderMeal?'✓':'☆')
      : game.route===1 ? (game.crossing<2?t('leg1')+'  '+game.crossing.toFixed(1):t('leg2'))
        : t('leg3')+'  '+game.twinMeals+'/2';
    return (game.route+1)+'/3 · '+task;
  }
  function overlay() {
    const status = game.status, picking=status==='choice', a = game.traits.length*2;
    $('overlay').setAttribute('data-mode',status);
    $('overlay').setAttribute('data-stage',game.stage);
    $('actions').hidden = picking; $('picks').hidden = !picking;
    $('start-hint').hidden = status !== 'ready';
    $('restart').hidden = !['paused','won','home'].includes(status);
    $('log-line').hidden = ['ready','choice'].includes(status);
    $('log-line').textContent = status==='home'? duration(Math.round(game.returnTime*100))+' · '+t('breed'+game.breed)
      : (status==='won'?t('breed'+game.breed)+' · ':'') + goal();
    $('result').hidden = !['won', 'over','home'].includes(status);
    $('result').textContent = t('result', { score: game.score, count: game.eaten, name: t('stage'+game.stage) });
    if(picking){
      $('overlay-kicker').textContent = t('evolved',{name:t('stage'+game.stage)});
      $('overlay-title').textContent = t('choose');
      $('overlay-description').textContent = t('tip'+game.sea);
      for(let i=0;i<2;i++){
        $('name'+i).textContent = ['≈','➶','◉','◎'][a+i]+'  '+t('trait'+(a+i));
        $('desc'+i).textContent = t('how'+(a+i));
      }
      return;
    }
    const state = { ready: ['readyTitle','intro','start'], paused:['paused','pausedDesc','resume'], over:['over','overDesc','again'],
      won:['won','hint','continue'], home:['finish','complete','againFree'] }[status];
    $('overlay-title').textContent=t(state[0]); $('overlay-description').textContent=t(state[1]); $('start').textContent=t(state[2])+' →';
    $('overlay-kicker').textContent=t(game.won?'route':'kicker');
  }
  function unlockAudio() {
    if (!sound) return;
    try { audioContext ||= new (window.AudioContext || window.webkitAudioContext)(); if (audioContext.state === 'suspended') audioContext.resume().catch(() => {}); } catch { /* Audio is optional. */ }
  }
  function tone(kind) {
    if (!sound || audioContext?.state !== 'running') return;
    const notes = kind === 'evolve' ? [392, 494, 587, 784] : kind === 'hit' ? [180, 120] : kind === 'dash' ? [300, 520] : kind === 'surge' ? [196, 294, 392] : [620, 830];
    const now = audioContext.currentTime;
    notes.forEach((f, i) => { const o = audioContext.createOscillator(), v = audioContext.createGain(), at = now + i * .07;
      o.type = 'sine'; o.frequency.setValueAtTime(f, at); v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(.035, at + .012); v.gain.exponentialRampToValueAtTime(.001, at + .16); o.connect(v).connect(audioContext.destination); o.start(at); o.stop(at + .17); o.onended = () => { o.disconnect(); v.disconnect(); };
    });
  }
  function toast(key, values = {}) { toastKey = key; toastValues = values; toastUntil = game.time + 3; $('toast').textContent = t(key, values); $('toast').hidden = false; }
  function clearInput() { keys.clear(); mouse = null; stick = null; $('joystick').hidden = true; }
  let lastHealth = -1, lastStage = -1, lastLanguage;
  function write(id, value) {
    const node = $(id);
    if (node.textContent !== String(value)) node.textContent = value;
  }
  function attribute(node, key, value) {
    if (node.getAttribute(key) !== String(value)) node.setAttribute(key, value);
  }
  function disable(node, value) {
    if (node.disabled !== !!value) node.disabled = !!value;
  }
  function hide(node, value) {
    if (node.hidden !== !!value) node.hidden = !!value;
  }
  function updateUI() {
    if (document.title !== t('pageTitle')) document.title = t('pageTitle');
    const active = game.status === 'playing', form = window.LittleKun.STAGES[game.stage];
    document.body.classList.toggle('playing', active); hide($('overlay'), active);
    write('score', game.score.toLocaleString(i18n.language)); write('eaten', game.eaten); write('best', best.toLocaleString(i18n.language));
    write('form-name', t(form.key)); write('form-number', `0${game.stage + 1} / 06`);
    write('next-form', game.won ? t('complete') : t('next', { name: t('stage' + (game.stage + 1)) }));
    write('growth-text', game.won ? '∞' : `${game.xp - form.xp} / ${window.LittleKun.STAGES[game.stage + 1].xp - form.xp}`);
    $('growth-fill').style.width = `${game.progress() * 100}%`; attribute($('growth'), 'aria-valuenow', Math.round(game.progress() * 100));
    if (lastHealth !== game.health) $('health').innerHTML = Array.from({ length: 4 }, (_, i) => `<span${i >= game.health ? ' class="empty"' : ''}>♡</span>`).join('');
    lastHealth=game.health;
    attribute($('health'), 'aria-label', t('health', { value: game.health }));
    write('sea-name', t('sea'+game.sea));
    hide($('mission'), !active);
    write('mission', goal());
    write('traits', game.won ? t('breed'+game.breed) : game.traits.map(i=>t('trait'+i)).join(' · '));
    hide($('traits'), !game.traits.length);
    write('log-count', count()+' ↗');
    disable($('pause'), !['playing', 'paused'].includes(game.status)); write('pause', game.status === 'paused' ? '▷' : 'Ⅱ'); attribute($('pause'), 'aria-label', t(game.status === 'paused' ? 'resume' : 'pause'));
    disable($('ability'), !active || (!game.dash && (game.energy < (game.won ? 50 : 30) || game.cooldown > 0)));
    const touch = stick || coarsePointer.matches;
    const effect = t(game.won ? 'surgeHint' : 'dashHint');
    write('ability-name', t(game.dash ? 'brake' : game.won ? 'surge' : 'dash'));
    write('ability-hint', game.dash ? '↺' : touch ? effect.split(' · ')[0] : effect);
    write('ability-symbol', game.dash ? '↺' : game.won ? '◎' : '↝');
    write('energy-text', Math.floor(game.energy) + '%'); $('energy-fill').style.width = game.energy + '%'; attribute($('energy'), 'aria-valuenow', Math.floor(game.energy));
    attribute($('sound'), 'aria-pressed', String(sound)); attribute($('sound'), 'aria-label', t(sound ? 'soundOff' : 'soundOn'));
    attribute($('sound-mark'), 'd', sound ? 'M17 8q5 4 0 8m3-11q7 7 0 14' : 'm17 9 5 6m0-6-5 6');
    write('saved', t(memoryOnly ? 'memoryOnly' : 'saved'));
    hide($('combo'), game.combo < 3 || !active); write('combo', t('combo', { count: game.combo }));
    if (lastStage !== game.stage || lastLanguage!==i18n.language) [...$('evolution').children].forEach((li, i) => { li.className = i === game.stage ? 'active' : i < game.stage ? 'done' : ''; li.querySelector('.step').textContent = i < game.stage ? '✓' : i === 5 ? '✧' : '0' + (i + 1); li.querySelector('.stage-name').textContent = t('stage' + i); li.querySelector('small').textContent = i === game.stage ? t('here') : i === 5 ? t('legendary') : ''; });
    lastStage=game.stage; lastLanguage=i18n.language;
    write('control-hint', game.won ? t(touch ? 'surge' : 'surgeHint') : t(touch ? 'touchControls' : 'controls'));
    if (toastKey) write('toast', t(toastKey, toastValues)); hide($('toast'), !active || game.time > toastUntil || !toastKey);
    if (!active) overlay();
  }
  function input() {
    const x = Number(keys.has('ArrowRight') || keys.has('KeyD')) - Number(keys.has('ArrowLeft') || keys.has('KeyA'));
    const y = Number(keys.has('ArrowDown') || keys.has('KeyS')) - Number(keys.has('ArrowUp') || keys.has('KeyW'));
    if (x || y) return { x, y };
    if (stick) return { x: stick.dx / 38, y: stick.dy / 38 };
    if (mouse) { const point = scene.worldAt(mouse.x, mouse.y), dx = point.x - game.player.x, dy = point.y - game.player.y, distance = Math.hypot(dx, dy);
      if (distance < 9) return {};
      const amount = Math.min(1, (distance - 9) / 75); return { x: dx / distance * amount, y: dy / distance * amount };
    }
    return {};
  }
  function events() {
    let ate = false;
    for (const e of game.drainEvents()) {
      scene.effect(e, e.type === 'eat' ? '+' + e.points : e.type === 'pearl' ? '+ ♡' : '');
      if (e.type === 'eat') {
        ate = true;
        if (Number.isInteger(e.species)) seen[e.species]++;
      }
      else if (e.type === 'rare') toast('species'+(6+e.sea));
      else if (e.type === 'blocked') toast(e.type);
      else if (e.type === 'seal') toast('stamp');
      else if (e.type === 'leg') toast(game.route===1?'leg2':'leg3');
      else if (e.type === 'evolve') { toast('evolved', { name: t('stage' + e.stage) }); tone('evolve'); }
      else if (e.type === 'hit') { toast('hurt'); tone('hit'); }
      else if (e.type === 'pearl') { toast('healed'); tone('eat'); }
      else if (e.type === 'dash' || e.type === 'surge') tone(e.type);
      if(e.type==='evolve' && game.status==='choice') {
        clearInput(); toastKey=''; updateUI(); $('pick0').focus({ preventScroll:true });
      }
      if (e.type === 'won' || e.type === 'over' || e.type==='home') { clearInput(); save(); updateUI(); $('start').focus({ preventScroll: true }); }
    }
    if (ate) { tone('eat'); save(); if(game.status!=='playing') updateUI(); }
  }
  function loop(now) {
    frame = 0; const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
    game.tick(dt, input()); events(); scene.draw(dt); uiTime += dt;
    if (uiTime > .08) { updateUI(); uiTime = 0; }
    if (game.status === 'playing' && !document.hidden) frame = requestAnimationFrame(loop);
    else { last = 0; updateUI(); }
  }
  function run() { if (!frame && game.status === 'playing' && !document.hidden) { last = 0; frame = requestAnimationFrame(loop); } }
  function begin() {
    if (game.status === 'choice') return;
    unlockAudio(); clearInput();
    if (game.status === 'paused' || game.status === 'won' || game.status==='home') {
      if(game.won) toastKey='';
      game.resume();
    }
    else { game.start(); scene.particles = []; scene.rings = []; scene.updateCamera(1, true); toastKey = ''; }
    updateUI(); $('sea').focus({ preventScroll: true }); run();
  }
  function pause() {
    if (game.status !== 'playing') return;
    game.pause(); clearInput(); if (frame) cancelAnimationFrame(frame); frame = 0; last = 0;
    if (audioContext?.state === 'running') audioContext.suspend().catch(() => {});
    updateUI(); scene.draw(0);
  }
  function ability() { unlockAudio(); if (game.brake() || game.ability()) { events(); updateUI(); } }
  function pick(index){
    if (!game.choose(index)) return;
    clearInput(); toast('trait'+game.traits.at(-1));
    updateUI(); $('sea').focus({preventScroll:true}); run();
  }
  for (const i of [0,1]) $('pick'+i).addEventListener('click',()=>pick(i));
  $('start').addEventListener('click', begin);
  $('restart').addEventListener('click', () => { game.status = 'ready'; begin(); });
  $('pause').addEventListener('click', () => game.status === 'paused' ? begin() : pause());
  // Browsers may suppress click for a second finger while the stick has capture.
  // WebKit can send a mouse-style click after a touch has already spent energy.
  let abilityTouch = false;
  $('ability').addEventListener('pointerdown', e=>{
    abilityTouch = e.pointerType === 'touch';
    if (abilityTouch) { e.preventDefault(); ability(); }
  });
  $('ability').addEventListener('click', e=>{ if(e.pointerType !== 'touch' && !(abilityTouch && e.detail)) ability(); });
  $('sound').addEventListener('click', () => { sound = !sound; if (sound) { unlockAudio(); tone('eat'); } else if (audioContext) audioContext.suspend().catch(() => {}); updateUI(); });
  function openBook(){
    helpWasPlaying = game.status==='playing';
    pause(); showBook(); $('book-dialog').showModal();
  }
  $('book').addEventListener('click',openBook);
  $('log-link').addEventListener('click',openBook);
  $('close-book').addEventListener('click',()=>$('book-dialog').close());
  function openHelp() { helpWasPlaying = game.status === 'playing'; pause(); $('help-dialog').showModal(); }
  function closeHelp() { $('help-dialog').close(); }
  $('help').addEventListener('click', openHelp); $('close-help').addEventListener('click', closeHelp); $('help-done').addEventListener('click', closeHelp);
  for (const id of ['book-dialog','help-dialog']) $(id).addEventListener('close', () => { if (helpWasPlaying && game.status === 'paused' && !document.hidden) begin(); helpWasPlaying = false; });
  window.addEventListener('keydown', e => {
    if ($('help-dialog').open || $('book-dialog').open || e.ctrlKey || e.altKey || e.metaKey) return;
    if(game.status==='choice'){ if(!e.repeat && ['Digit1','Digit2'].includes(e.code)) pick(Number(e.code.at(-1))-1); return; }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) { if (game.status === 'playing') { e.preventDefault(); keys.add(e.code); mouse = null; } return; }
    if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) { e.preventDefault(); game.status === 'paused' ? begin() : pause(); }
    if (e.code === 'Space' && !e.repeat && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { e.preventDefault(); if (game.status === 'playing') ability(); else begin(); }
  });
  window.addEventListener('keyup', e => keys.delete(e.code));
  const canvas = $('sea');
  function pointerPosition(e) { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  canvas.addEventListener('pointerdown', e => {
    if (game.status !== 'playing') return;
    unlockAudio(); const pos = pointerPosition(e);
    if (e.pointerType === 'mouse') { mouse = pos; return; }
    if (stick) return;
    canvas.setPointerCapture(e.pointerId); stick = { id: e.pointerId, x: pos.x, y: pos.y, dx: 0, dy: 0 };
    $('joystick').hidden = false; $('joystick').style.left = pos.x - 45 + 'px'; $('joystick').style.top = pos.y - 45 + 'px'; $('joystick-knob').style.transform = 'translate(0,0)';
  });
  canvas.addEventListener('pointermove', e => {
    if (game.status !== 'playing') return;
    const pos = pointerPosition(e);
    if (e.pointerType === 'mouse') { mouse = pos; return; }
    if (!stick || stick.id !== e.pointerId) return;
    const dx = pos.x - stick.x, dy = pos.y - stick.y, length = Math.hypot(dx, dy), ratio = length > 38 ? 38 / length : 1;
    stick.dx = dx * ratio; stick.dy = dy * ratio; $('joystick-knob').style.transform = `translate(${stick.dx}px,${stick.dy}px)`;
  });
  function release(e) { if (stick?.id === e.pointerId) { stick = null; $('joystick').hidden = true; } }
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release); canvas.addEventListener('lostpointercapture', release);
  canvas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') mouse = null; });
  window.addEventListener('blur', () => { helpWasPlaying = false; pause(); clearInput(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { helpWasPlaying = false; pause(); if (audioContext) audioContext.suspend().catch(() => {}); } });
  window.addEventListener('boopland:languagechange', () => { updateUI(); if($('book-dialog').open) showBook(); });
  // The shared language loader also applies static bindings on DOMContentLoaded.
  document.addEventListener('DOMContentLoaded', updateUI);
  window.addEventListener('pagehide', () => { pause(); clearInput(); });
  window.addEventListener('orientationchange', clearInput);
  new ResizeObserver(() => { scene.resize(); scene.draw(0); }).observe($('ocean'));
  scene.resize(); updateUI(); scene.draw(0);
})();
