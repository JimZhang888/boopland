(() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  GamePace.mount(document.getElementById('pace-slot'));
  const E = window.PaperZuma, I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('paperZuma.' + key, values);
  const canvas = $('board'), ctx = canvas.getContext('2d'), space = $('board-space'), wrap = $('board-wrap');
  const game = new E.Game(), keys = new Set(), effects = [];
  let firstLevel = window.BooplandFeed?.pick(E.LEVELS.length) ?? 0;
  if (firstLevel) game.prepare(firstLevel, 0);
  const art = window.PaperZumaArt(() => {
    background = null;
    artPending = true;
    requestFrame();
  });
  const { colors, marble } = art;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let angle = -Math.PI / 2, lastTime = 0, raf = 0, activePointer = null;
  let best = 0, soundEnabled = false, audio = null, lastPhase = '', cachedHud = '', lastAmmo = '';
  let background, pixelScale = 1, recoil = 0, artPending = false;
  try {
    const stored = Number(pageStorage().getItem('boopland-paper-zuma-best'));
    best = Number.isFinite(stored) && stored > 0 ? Math.floor(stored) : 0;
  } catch { /* Scores and sound have independent storage slots. */ }
  try {
    soundEnabled = pageStorage().getItem('boopland-paper-zuma-sound') === 'on';
  } catch { /* The entire game remains playable without browser storage. */ }
  function save(setting) {
    try {
      const storage = pageStorage();
      if (setting === 'sound') return storage.setItem('boopland-paper-zuma-sound', soundEnabled ? 'on' : 'off');
      const score = Number(storage.getItem('boopland-paper-zuma-best'));
      if (Number.isSafeInteger(score)) best = Math.max(best, score);
      storage.setItem('boopland-paper-zuma-best', String(best));
    } catch { /* Private browsing and file URLs may restrict storage. */ }
  }
  function unlockAudio() {
    if (!soundEnabled) return;
    try {
      if (!audio) { const Audio = window.AudioContext || window.webkitAudioContext; if (Audio) audio = new Audio(); }
      if (audio?.state === 'suspended') audio.resume().catch(() => {});
    } catch { /* Audio is optional. */ }
  }
  function tone(frequency, duration, volume = 0.035, delay = 0) {
    if (!soundEnabled || !audio || audio.state !== 'running') return;
    const start = audio.currentTime + delay;
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.8, start + duration);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    oscillator.connect(gain); gain.connect(audio.destination);
    oscillator.start(start); oscillator.stop(start + duration + 0.01);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }
  const setText = (id, text) => { const node = $(id); if (node.textContent !== String(text)) node.textContent = text; };
  const announce = text => setText('announcement', text);
  function updateSound() {
    $('sound').setAttribute('aria-pressed', String(soundEnabled));
    $('sound').setAttribute('aria-label', t(soundEnabled ? 'soundOff' : 'soundOn'));
    $('sound-mark').setAttribute('d', soundEnabled ? 'M17 8q5 4 0 8m3-11q8 7 0 14' : 'm17 9 5 6m0-6-5 6');
  }
  function drawGuide() {
    const dx = Math.cos(angle), dy = Math.sin(angle), x = game.origin.x + dx*48, y = game.origin.y + dy*48;
    const projected = { x, y, vx: dx * 1000, vy: dy * 1000, bank: game.bank }, points=[];
    const hit = game.travel(projected, game.bank ? 2.1 : 1.1, points);
    ctx.save();ctx.lineCap='round';ctx.setLineDash([5,11]);
    if(game.bank){
      ctx.strokeStyle='#147267a6';ctx.lineWidth=3;
      ctx.strokeRect(E.RADIUS,E.RADIUS,E.WIDTH-2*E.RADIUS,E.HEIGHT-2*E.RADIUS);
    }
    ctx.beginPath();ctx.moveTo(x,y);for(const p of points)ctx.lineTo(p.x,p.y);
    ctx.strokeStyle='#fff9e4';ctx.lineWidth=6;ctx.stroke();
    ctx.strokeStyle=colors[game.current].edge;ctx.lineWidth=3.2;ctx.stroke();ctx.setLineDash([]);
    if(points.length===2){
      ctx.beginPath();ctx.arc(points[0].x,points[0].y,11,0,Math.PI*2);
      ctx.fillStyle='#fff8d6';ctx.fill();ctx.strokeStyle='#236d59';ctx.stroke();
    }
    if(hit){ctx.beginPath();ctx.arc(hit.point.x,hit.point.y,23,0,Math.PI*2);ctx.lineWidth=1.6;ctx.strokeStyle=colors[game.current].edge+'b0';ctx.stroke();
      marble(ctx,projected.x,projected.y,game.current,17,.25);}
    ctx.restore();
  }
  function draw() {
    ctx.setTransform(canvas.width / E.WIDTH, 0, 0, canvas.height / E.HEIGHT, 0, 0);
    ctx.clearRect(0,0,E.WIDTH,E.HEIGHT);
    if (!background) background = art.background(game, pixelScale, t);
    ctx.drawImage(background,0,0,E.WIDTH,E.HEIGHT);
    if (game.phase === 'playing') drawGuide();
    if (game.phase === 'playing' && game.chain[0]?.s > game.path.length - 260) {
      const end = game.path.at(game.path.length);
      ctx.save();ctx.beginPath();ctx.arc(end.x,end.y,46,0,Math.PI*2);ctx.setLineDash([4,5]);ctx.lineWidth=4;ctx.strokeStyle='#c35238';ctx.stroke();ctx.restore();
    }
    for (const ball of game.chain) {
      if (ball.s < 0 || ball.s > game.path.length) continue;
      const p = game.path.at(ball.s), q = reduced.matches ? 0 : (ball.settle || 0)/.12;
      marble(ctx,q ? p.x+(ball.fromX-p.x)*q : p.x,q ? p.y+(ball.fromY-p.y)*q : p.y,ball.color);
    }
    for (const shot of game.shots) marble(ctx,shot.x,shot.y,shot.color);
    art.frog(ctx, game, angle, reduced.matches ? 0 : recoil);
    if(game.slowTime>0){ctx.save();ctx.beginPath();ctx.arc(game.origin.x,game.origin.y,77,-Math.PI/2,-Math.PI/2+Math.PI*2*game.slowTime/7);ctx.strokeStyle='#337965';ctx.lineWidth=5;ctx.stroke();ctx.restore();}
    for(const effect of effects){
      ctx.save();ctx.globalAlpha=Math.min(1,effect.life*2);
      if(effect.kind==='text'){ctx.font='bold 25px "Segoe UI", "Microsoft YaHei", sans-serif';ctx.textAlign='center';
        const label = effect.key ? t(effect.key,effect.values) : effect.text;
        ctx.strokeStyle='#fff9e8';ctx.lineWidth=5;ctx.strokeText(label,effect.x,effect.y);
        ctx.fillStyle=effect.color;ctx.fillText(label,effect.x,effect.y);}
      else {ctx.translate(effect.x,effect.y);ctx.rotate(effect.spin*effect.life);ctx.fillStyle=effect.color;ctx.beginPath();ctx.ellipse(0,0,3.4,6,.3,0,Math.PI*2);ctx.fill();}
      ctx.restore();
    }
  }
  function resize() {
    const rect = space.getBoundingClientRect();
    const width = Math.max(1,rect.width), height = Math.max(1,rect.height);
    const scale = Math.min(width/E.WIDTH,height/E.HEIGHT);
    wrap.style.width=E.WIDTH*scale+'px';wrap.style.height=E.HEIGHT*scale+'px';
    const dpr=Math.min(2.5,window.devicePixelRatio||1);
    canvas.width=Math.max(1,Math.round(E.WIDTH*scale*dpr));canvas.height=Math.max(1,Math.round(E.HEIGHT*scale*dpr));
    pixelScale=Math.max(1,Math.min(2,scale*dpr));background=null;requestFrame();
  }
  function updateOverlay(force = false) {
    if(lastPhase===game.phase&&!force)return;
    lastPhase=game.phase;const phase=game.phase;
    $('shell').setAttribute('data-phase', phase);
    $('record').hidden = phase !== 'ready' || !best;
    if (!$('record').hidden) setText('record-score', String(best));
    if (phase !== 'playing') art.vignette($('vignette'), phase);
    $('overlay').hidden=phase==='playing';$('retry').hidden=phase!=='paused';
    $('result').hidden=!['cleared','won','lost'].includes(phase);
    $('start-hint').hidden=phase!=='ready';
    const copy={ready:['name','intro','start'],paused:['paused','pausedInfo','resume'],lost:['lost','lostInfo','retry'],cleared:['cleared','clearInfo','nextLevel'],won:[firstLevel ? 'cleared' : 'won','wonInfo','playAgain']}[phase];
    if(copy){setText('overlay-title',t(copy[0]));setText('overlay-description',t(copy[1]));setText('start',t(copy[2]));setText('result',t('result',{score:game.score,combo:game.maxCombo}));}
    $('pause').disabled=!['playing','paused'].includes(phase);
    $('pause').setAttribute('aria-label',t(phase==='paused'?'resume':'pause'));
    $('pause-mark').setAttribute('d',phase==='paused'?'M8 5v14l11-7Z':'M8 5v14M16 5v14');
    $('swap').disabled=phase!=='playing';
    $('bank').disabled=phase!=='playing';
    if(copy&&phase!=='ready')announce(t(copy[0]));
    if(copy&&phase!=='ready'&&!$('help-dialog').open)$('start').focus({preventScroll:true});
  }
  function syncUI(force = false) {
    if(game.score>best){best=game.score;save();}
    const danger=game.phase==='playing' && game.chain[0]?.s>game.path.length-260;
    const state=[game.score,best,game.level,game.chain.length,game.charge,game.bank,Math.ceil(game.slowTime),game.phase,danger,I.language].join('|');
    if(force||state!==cachedHud){
      cachedHud=state;setText('score',String(game.score).padStart(4,'0'));setText('best',String(best).padStart(4,'0'));
      setText('level-tag',t('level',{level:game.level+1}));
      setText('chapter-name',t('garden'+(game.level+1)));setText('remaining',t('remaining',{count:game.chain.length}));
      $('progress').style.width=Math.max(0,1-game.chain.length/game.config.count)*100+'%';
      $('charge').style.width=game.charge/12*100+'%';
      setText('slow-caption',t(game.slowTime>0?'slowActive':game.charge>=12?'slowReady':'charge',{count:game.charge,seconds:Math.ceil(game.slowTime)}));
      $('slow').disabled=game.phase!=='playing'||game.charge<12||game.slowTime>0;$('slow').classList.toggle('ready',!$('slow').disabled);
      $('bank').setAttribute('aria-pressed',String(game.bank));
      setText('status',t(danger?'danger':game.bank?'bank':'startHint'));$('status').parentElement.classList.toggle('danger',danger);
    }
    const ammo=[game.current,game.next,I.language].join('|');
    if (force || ammo !== lastAmmo) {
      lastAmmo = ammo;
      for (const [id, color] of [['current-ball',game.current], ['next-ball',game.next]]) {
        const c = $(id).getContext('2d');
        c.clearRect(0, 0, 124, 124);
        marble(c, 62, 60, color, 53);
      }
      $('swap').setAttribute('aria-label', t('ammo', {current:t('color'+game.current), next:t('color'+game.next)}));
    }
    updateOverlay(force);
  }
  function handleEvents() {
    for(const event of game.drainEvents()){
      if(event.type==='shot'){recoil=1;tone(460,.065,.022);}
      if(event.type==='swap')tone(330,.07,.02);
      if(event.type==='insert')tone(200,.06,.018);
      if(event.type==='slow'){tone(520,.2);tone(780,.25,.025,.12);}
      if(event.type==='match'){
        const p=event.balls[Math.floor(event.balls.length/2)];
        effects.push({kind:'text',x:p.x,y:p.y-28,life:1.3,text:'+'+event.points,color:'#5b7352'});
        if(event.combo>1){effects.push({kind:'text',x:game.origin.x,y:game.origin.y+93,life:1.6,key:'combo',values:{combo:event.combo},color:'#9b7556'});announce(t('combo',{combo:event.combo}));}
        if(!reduced.matches)for(const ball of event.balls)for(let j=0;j<5;j++){
          const a=Math.random()*Math.PI*2,v=25+Math.random()*55;
          effects.push({kind:'particle',x:ball.x,y:ball.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,spin:Math.random()*8,life:.5+Math.random()*.35,color:colors[ball.color].fill});
        }
        tone(520+event.combo*90,.13);tone(780+event.combo*60,.18,.025,.06);
      }
      if(event.type==='clear'){tone(523,.2);tone(659,.2,.035,.12);tone(784,.3,.035,.24);}
      if(event.type==='lost'){tone(220,.2);tone(160,.3,.025,.15);}
    }
    if(effects.length>220)effects.splice(0,effects.length-220);
  }
  function frame(now) {
    raf=0;const dt=lastTime?Math.min((now-lastTime)/1000,.05):0;lastTime=now;
    if(game.phase==='playing'){
      if(keys.has('ArrowLeft')||keys.has('KeyA'))angle-=2.5*dt;
      if(keys.has('ArrowRight')||keys.has('KeyD'))angle+=2.5*dt;
      game.update(dt * GamePace.rate);
    }
    handleEvents();recoil=Math.max(0,recoil-dt*8);
    for(let i=effects.length-1;i>=0;i--){const e=effects[i];e.life-=dt;if(e.life<=0){effects.splice(i,1);continue;}
      if(e.kind==='text')e.y-=dt*(reduced.matches?0:20);else{e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy+=dt*50;}}
    if (artPending) {
      artPending = false;
      art.example($('example'));
      if (game.phase !== 'playing') art.vignette($('vignette'), game.phase);
    }
    syncUI();
    if (game.phase !== 'ready') draw();
    if(game.phase==='playing'||effects.length)requestFrame();else lastTime=0;
  }
  function requestFrame(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame);}
  function pause() {
    keys.clear();activePointer=null;game.pause();lastTime=0;syncUI();requestFrame();
    if(audio?.state==='running')audio.suspend().catch(()=>{});
  }
  function begin() {
    unlockAudio();effects.length=0;
    if(game.phase==='ready')game.start();
    else if(game.phase==='paused')game.resume();
    else if(game.phase==='cleared')game.advance();
    else if(game.phase==='lost')game.retry();
    else if(game.phase==='won'){firstLevel=0;game.prepare(0,0);game.start();}
    keys.clear();lastTime=0;background=null;syncUI(true);canvas.focus({preventScroll:true});requestFrame();
  }
  function point(event){const r=canvas.getBoundingClientRect();return{x:(event.clientX-r.left)*E.WIDTH/r.width,y:(event.clientY-r.top)*E.HEIGHT/r.height};}
  function aim(event){const p=point(event);if(Math.hypot(p.x-game.origin.x,p.y-game.origin.y)>12)angle=Math.atan2(p.y-game.origin.y,p.x-game.origin.x);requestFrame();}
  canvas.addEventListener('pointerdown',event=>{
    if(game.phase!=='playing'||activePointer!==null)return;
    if(event.button!==0&&event.button!==2)return;
    event.preventDefault();canvas.focus({preventScroll:true});unlockAudio();
    if(event.button===2){game.swap();requestFrame();return;}
    aim(event);
    if(event.pointerType==='mouse'){game.fire(angle);requestFrame();}
    else{activePointer=event.pointerId;canvas.setPointerCapture(event.pointerId);}
  });
  canvas.addEventListener('pointermove',event=>{if(game.phase==='playing'&&(event.pointerType==='mouse'||activePointer===event.pointerId))aim(event);});
  canvas.addEventListener('pointerup',event=>{
    if(activePointer!==event.pointerId)return;activePointer=null;
    if(game.phase==='playing'){aim(event);game.fire(angle);requestFrame();}
    if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
  });
  const cancelPointer=event=>{if(activePointer===event.pointerId)activePointer=null;};
  canvas.addEventListener('pointercancel',cancelPointer);canvas.addEventListener('lostpointercapture',cancelPointer);
  canvas.addEventListener('contextmenu',event=>event.preventDefault());
  document.addEventListener('keydown',event=>{
    if($('help-dialog').open||event.ctrlKey||event.metaKey||event.altKey)return;
    if(event.target.closest('button,a,input,select,textarea')&&['Space','Enter'].includes(event.code))return;
    if(!['ArrowLeft','ArrowRight','KeyA','KeyD','Enter','Space','KeyF','KeyB','KeyP','Escape'].includes(event.code))return;
    event.preventDefault();unlockAudio();
    if(['KeyP','Escape'].includes(event.code)){
      if(event.repeat)return;if(game.phase==='playing')pause();else if(game.phase==='paused')begin();return;
    }
    if(game.phase!=='playing'){if(event.code==='Enter'&&!event.repeat)begin();return;}
    if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(event.code))keys.add(event.code);
    else if(event.code==='Enter')game.fire(angle);
    else if(!event.repeat&&event.code==='Space')game.swap();
    else if(!event.repeat&&event.code==='KeyF')game.slow();
    else if(!event.repeat&&event.code==='KeyB')game.toggleBank();
    requestFrame();
  });
  document.addEventListener('keyup',event=>keys.delete(event.code));
  $('start').addEventListener('click',begin);
  $('retry').addEventListener('click',()=>{unlockAudio();game.retry();effects.length=0;background=null;lastTime=0;syncUI(true);canvas.focus({preventScroll:true});requestFrame();});
  $('pause').addEventListener('click',()=>game.phase==='playing'?pause():begin());
  $('swap').addEventListener('click',()=>{unlockAudio();game.swap();canvas.focus({preventScroll:true});requestFrame();});
  $('bank').addEventListener('click',()=>{game.toggleBank();canvas.focus({preventScroll:true});requestFrame();});
  $('slow').addEventListener('click',()=>{unlockAudio();game.slow();canvas.focus({preventScroll:true});requestFrame();});
  $('sound').addEventListener('click',()=>{soundEnabled=!soundEnabled;updateSound();save('sound');if(soundEnabled){unlockAudio();tone(580,.1);}else if(audio?.state==='running')audio.suspend().catch(()=>{});});
  $('help').addEventListener('click',()=>{if(game.phase==='playing')pause();$('help-dialog').showModal();});
  $('close-help').addEventListener('click',()=>$('help-dialog').close());$('help-done').addEventListener('click',()=>$('help-dialog').close());
  $('help-dialog').addEventListener('close',()=>{$('help').focus({preventScroll:true});requestFrame();});
  window.addEventListener('blur',()=>{if(game.phase==='playing')pause();else keys.clear();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pause();if(raf)cancelAnimationFrame(raf);raf=0;}else{lastTime=0;requestFrame();}
  });
  window.addEventListener('pagehide',()=>{pause();if(raf)cancelAnimationFrame(raf);raf=0;});
  window.addEventListener('pageshow',()=>{lastTime=0;syncUI(true);updateSound();requestFrame();});
  window.addEventListener('boopland:languagechange',()=>{background=null;syncUI(true);updateSound();requestFrame();});
  new ResizeObserver(resize).observe(space);window.addEventListener('resize',resize);
  reduced.addEventListener('change',()=>requestFrame());
  art.example($('example'));
  resize();syncUI(true);updateSound();requestFrame();
})();
