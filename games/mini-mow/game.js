(() => {
  'use strict';
  const leafArt = typeof Image === 'function' ? new Image() : null;
  if (leafArt) leafArt.src = './piece.webp';
  const sprites = {};
  for (const [kind, file] of Object.entries({ slime:'sprout', runner:'hare', brute:'boulder', boss:'crown', apple:'apple' })) {
    const image = sprites[kind] = new Image();
    image.onload = () => {
      if (game.mode !== 'running') render();
    };
    image.src = './' + file + '.webp';
  }
  const introArt=new Image();
  introArt.src='./mow.webp';
  const $ = id => document.getElementById(id);
  const t = (key, values) => BooplandI18n.t('mow.' + key, values);
  const game = new MeadowGame(), canvas = $('game'), ctx = canvas.getContext('2d');
  const stage = $('stage'), overlay = $('overlay'), panel = $('panel');
  const TAU = Math.PI * 2, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const runner = new MeadowRunner(ctx, reduced);
  const icons = { power:'maple', haste:'feather', leaf:'piece', seed:'seeds',
    pulse:'ripples', magnet:'magnet', boots:'boots', heart:'apple' };
  const keys = new Set();
  let width = 0, height = 0, scale = 1, last = 0, animation = 0, uiKey = '';
  let effects = [], toastUntil = 0, pointer = null, stick = { x: 0, y: 0 }, soundEnabled = false, audio = null;
  try {
    soundEnabled = (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem('boopland-mini-mow-sound') === '1';
  } catch { /* The game also works with storage disabled. */ }
  const formatTime = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  function node(tag, text, className) { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (className) e.className = className; return e; }
  function button(text, action, className = 'primary') { const e = node('button', text, className); e.addEventListener('click', action); return e; }
  function resetInput() { keys.clear(); pointer = null; stick = { x: 0, y: 0 }; $('joystick').hidden = true; }
  function activateAudio() {
    if (!soundEnabled) return;
    try { if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume().catch(() => {}); } catch { /* Optional sound. */ }
  }
  function tone(frequency, duration = .09, volume = .035) {
    if (!soundEnabled || !audio || audio.state !== 'running') return;
    const oscillator = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(frequency, now); oscillator.frequency.exponentialRampToValueAtTime(Math.max(80, frequency * .65), now + duration);
    gain.gain.setValueAtTime(volume, now); gain.gain.exponentialRampToValueAtTime(.001, now + duration);
    oscillator.connect(gain); gain.connect(audio.destination); oscillator.start(now); oscillator.stop(now + duration);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  }
  function refreshSound() { $('sound').setAttribute('aria-pressed', String(soundEnabled)); $('sound').setAttribute('aria-label', t(soundEnabled ? 'soundOn' : 'soundOff')); }
  const journal=MeadowJournal, {album,goals}=journal;
  const {PAIRS,GOALS}=MeadowGame;
  let route=0,hero=0,extra='',confirmAction=null,earned=0,checkpoint=0,stored=true,resumeAfterHelp=false;
  const resumed=journal.restore();
  if (resumed) {
    Object.assign(game,resumed);route=game.route;hero=game.hero;
  }
  const art=(name,cls='')=>{
    const img=node('img',undefined,cls);img.src='./'+name+'.webp';img.alt='';return img;
  };
  function portrait(id) {
    const c=node('canvas',undefined,'portrait');c.width=c.height=228;
    const brush=c.getContext('2d');brush.translate(108,154);brush.scale(3.5,3.5);
    brush.lineCap=brush.lineJoin='round';
    const model=new MeadowRunner(brush,true);
    model.look=model.body=.35;model.draw({x:0,y:0,hero:id},1);
    return c;
  }
  function snapshot() {
    stored=journal.save(game);
    checkpoint=game.time+10;
  }
  function start() {
    extra='';resetInput();effects=[];game.start(route,hero);runner.reset();
    $('toast').hidden=true;earned=0;activateAudio();uiKey='';last=0;
    snapshot();sync();render();canvas.focus({preventScroll:true});
  }
  function home() {
    journal.save(null);
    extra='';game.reset(route,hero);runner.reset();effects=[];resetInput();
    $('toast').hidden=true;sync(true);render();
  }
  function show(view='') {
    if (extra==='help' && resumeAfterHelp && !view) {game.resume();last=0;activateAudio();}
    extra=view;sync(true);
  }
  function togglePause() {
    if (extra) {show();return;}
    if (game.mode==='running') {game.pause();snapshot();}
    else if (game.mode==='paused') {game.resume();last=0;activateAudio();}
    resetInput();sync();
  }
  function openHelp() {
    if(extra==='help'){ show();return; }
    resumeAfterHelp=game.mode==='running';
    if(resumeAfterHelp) { game.pause();snapshot(); }
    resetInput();show('help');
  }
  function confirmRun(action) {
    confirmAction=action;
    show('confirm');
  }
  function strip(parent,items,cls='actions') {
    const div=node('div',undefined,cls);div.append(...items);parent.append(div);return div;
  }
  function scoreLine() {
    const best=album.records[route];
    return node('p',stored?t('best',{time:formatTime(best.time),kills:best.kills}):t('noSave'),'best-line');
  }
  function sealRow(parent) {
    if (!route) return;
    strip(parent,GOALS.map((id,i)=>{
      const el=node('span',String(game.seals[i])+(route===1?(game.seals[i]>=3?' ✓':'/3'):''));
      el.prepend(MeadowPaper.badge(id));el.title=t(id);
      if(game.seals[i]>=3) el.className='done';
      return el;
    }),'seals');
  }
  function bookButton() {
    const n=goals.filter((v,i)=>album.progress[i]===v).length;
    return button(t('book')+' '+n+'/12',()=>show('book'),'book-button');
  }
  function renderBook() {
    const rows=node('div',undefined,'pages');
    const labels=[0,1,2].map(i=>t('bossTask',{name:t('hero'+i)})).concat(
      GOALS.map(id=>t(id)),t('clean'),t('kills'),t('allPairs'),
      t('route0')+' · '+t('clear'),t('route1')+' · '+t('clear'),t('route2')+' · 5:00');
    labels.forEach((label,i)=>{
      const pic=i<3?portrait(i):i<6?MeadowPaper.badge(GOALS[i-3]):art(['feather','sprout','piece','mow','crown','ripples'][i-6]);
      const n=album.progress[i];
      const count=i===11?formatTime(n):n+'/'+goals[i];
      strip(rows,[pic,node('span',label),node('b',n===goals[i]?'✓':count)],n===goals[i]?'stamp done':'stamp');
    });
    panel.append(node('p',t('oneRun'),'panel-copy'),rows);
  }
  function renderPairs() {
    const grid=node('div',undefined,'pairs');
    PAIRS.forEach((pair,i)=>{
      const info=node('div');
      info.append(node('strong',pair.map(id=>t(id)+(game.upgrades[id]?' ×'+game.upgrades[id]:'')).join(' + ')),
        node('small',t('link'+i)));
      strip(grid,[art(icons[pair[0]]),art(icons[pair[1]]),info,node('b',game.links[i]?'✓':'')],game.links[i]?'pair done':'pair');
    });
    panel.append(grid);
  }
  function renderReady(title) {
    title.textContent=t('title');
    const head=node('div',undefined,'intro');
    head.append(art('mow'),title,art('sprout'));
    const tabs=[0,1,2].map(i=>{
      const b=button(t('route'+i),()=>{route=i;game.reset(route,hero);sync(true);panel.querySelectorAll('.tabs button')[i].focus({preventScroll:true});},'tab');
      b.setAttribute('aria-pressed',route===i);return b;
    });
    panel.append(head);
    strip(panel,tabs,'tabs');
    panel.append(node('p',t('plan'+route),'plan'));
    const arrows=[-1,1].map(delta=>{
      const b=button(delta<0?'‹':'›',()=>{
        hero=(hero+delta+3)%3;game.reset(route,hero);sync(true);
        panel.querySelectorAll('.turn')[delta<0?0:1].focus({preventScroll:true});
      },'turn');
      b.setAttribute('aria-label',t(delta<0?'previous':'next'));return b;
    });
    const text=node('div');
    text.append(node('strong',t('hero'+hero)+'  ·  ♡ '+game.player.maxHp),node('small',t('perk'+hero)));
    strip(panel,[arrows[0],portrait(hero),text,arrows[1]],'hero');
    strip(panel,[button(t('start')+'  →',start),bookButton()]);
    panel.append(scoreLine());
  }
  function renderUpgrade(title) {
    title.textContent=t('upgradeTitle');
    title.append(node('small','♡ '+game.player.hp+'/'+game.player.maxHp));
    panel.append(title,node('p',t('upgradeCopy'),'panel-copy'));
    const grid=node('div',undefined,'upgrade-grid');
    for(const id of game.choices) {
      const choice=button('',()=>{
        resetInput();activateAudio();
        if(!game.choose(id))return;
        snapshot();tone(620,.15);last=0;sync();
      },'upgrade');
      const pair=PAIRS.findIndex(pair=>pair.includes(id));
      const body=node('div');
      body.append(node('strong',t(id)+(pair<0?'':' ×'+(game.upgrades[id]+1))),node('small',t(id+'Desc')));
      choice.append(art(icons[id]||({shelter:'mow',gust:'feather',dew:'apple'})[id],'upgrade-icon'),body);
      if(pair>=0){
        const other=PAIRS[pair].find(k=>k!==id);
        const link=node('span',game.upgrades[other]?'✓ '+t('link'+pair):'+ '+t(other),'link');
        if(game.upgrades[other])choice.classList.add('matched');
        choice.append(link);
      }
      grid.append(choice);
    }
    panel.append(grid);
    const draw=button(t('draw')+' ×'+game.shuffles,()=>{if(game.redraw()){snapshot();sync(true);}},'secondary');
    draw.disabled=!game.shuffles;
    if(game.level<=MeadowGame.LAST_UPGRADE) strip(panel,[button(t('combo'),()=>show('combo'),'secondary'),draw]);
  }
  function renderPanel() {
    panel.replaceChildren();panel.scrollTop=0;
    const mode=extra||game.mode;
    panel.className='paper-card '+(mode==='upgrade'?'draft':mode);
    const title=node('h2');title.id='panel-title';
    const close=button(t('close'),()=>show());
    if (mode==='ready') renderReady(title);
    else if (mode==='help'||mode==='book'||mode==='combo'){
      title.textContent=t(mode==='help'?'helpTitle':mode);
      panel.append(title);
      if(mode==='book')renderBook();
      else {
        if(mode==='help') {
          panel.append(node('p',t('helpCopy'),'help-lines'),node('p',t('orbitHelp'),'help-lines'));
          strip(panel,GOALS.map(id=>MeadowPaper.badge(id)),'seals');
          panel.append(node('p',t('taskRule'),'help-lines'),node('h3',t('combo')));
        }
        renderPairs();
      }
      const exit=button('×',()=>show(),'exit');exit.setAttribute('aria-label',t('close'));
      panel.prepend(exit);panel.append(close);
    } else if(mode==='confirm') {
      title.textContent=t('retryAsk');panel.append(title);
      strip(panel,[button(t('cancel'),()=>show()),button(t('yes'),confirmAction,'secondary')]);
    } else if(mode==='paused') {
      title.textContent=t('paused');panel.append(title,node('p',t('route'+route)+' · '+t('hero'+hero)+' · '+formatTime(game.time),'panel-copy'));
      if(!stored)panel.append(node('p',t('noSave')));
      sealRow(panel);
      strip(panel,[button(t('resume')+' →',togglePause),button(t('restart'),()=>confirmRun(start),'secondary')]);
      strip(panel,[button(t('combo'),()=>show('combo'),'secondary'),bookButton(),button(t('home'),()=>confirmRun(home),'secondary')]);
    } else if(mode==='upgrade')renderUpgrade(title);
    else if(mode==='won'||mode==='lost'){
      const win=mode==='won';
      title.textContent=t(win&&route?'tourWin':mode+'Title');
      const mark=win?'mow':({brute:'boulder',slime:'sprout',runner:'hare',boss:'crown',missing:'piece',ink:'ripples'})[game.lastHit];
      strip(panel,[art(mark,'result-mark'),title],'outcome');
      if(!win||!route)panel.append(node('p',t(win?'wonCopy':['ink','missing'].includes(game.lastHit)?game.lastHit:'bump'),'panel-copy'));
      const stats=node('div',undefined,'result-stats');
      for(const [label,value] of [['time',formatTime(game.time)],['kills',game.kills],['levelLabel',game.level]]){
        const item=node('div');item.append(node('strong',value),node('span',t(label)));stats.append(item);
      }
      panel.append(stats);sealRow(panel);
      strip(panel,[button(t('again')+' ↗',start),button(t('home'),home,'secondary')]);
      const book=bookButton();if(earned)book.append(node('b','  +'+earned));
      strip(panel,[book,button(t('combo'),()=>show('combo'),'secondary')]);
      panel.append(scoreLine());
    }
    (panel.querySelector('.exit')||panel.querySelector('.primary')||panel.querySelector('button'))?.focus({preventScroll:true});
  }
  let statusKey='',goalKey='';
  function sync(force=false) {
    const p=game.player;
    const mode=extra||game.mode;
    const key=mode+':'+game.level;
    const hud=[game.mode,Math.floor(game.time),p.hp,p.maxHp,game.kills,game.xp,game.wave,game.level,Math.ceil(p.dashCooldown),mode].join();
    if (force||hud!==statusKey) {
      statusKey=hud;
      $('hp-fill').style.width=(p.hp/p.maxHp*100)+'%';$('hp-value').textContent=Math.ceil(p.hp);
      $('timer').textContent=formatTime(game.time);$('limit').textContent='/ '+['03:00','04:30','∞'][route];
      $('kills').textContent=game.kills;
      $('level').textContent=t('level',{n:game.level});$('wave').textContent=t('wave',{n:game.wave,max:[6,9,'∞'][route]});
      $('xp-fill').style.width=Math.min(100,game.xp/game.nextXP*100)+'%';
      $('ring').disabled=mode!=='running';
      $('ring').setAttribute('aria-pressed',String(game.wideRing));
      $('ring').title=t('orbitHelp');
      $('ring-label').textContent=t(game.wideRing?'outer':'inner');
      $('dash').disabled=mode!=='running'||p.dashCooldown>0;
      $('dash-label').textContent=p.dashCooldown>0?Math.ceil(p.dashCooldown)+'s':t('dash');
      $('dash').setAttribute('aria-label',t(p.dashCooldown>0?'dashWait':'dashReady',{s:Math.ceil(p.dashCooldown)}));
      $('pause').disabled=!['running','paused'].includes(mode);
      $('pause').setAttribute('aria-label',t(game.mode==='paused'?'resume':'pause'));
    }
    const goal=mode+route+':'+game.wave+':'+game.marks;
    if (force || goal!==goalKey) {
      goalKey=goal;
      $('mission').hidden=mode!=='running'||!route;
      if(!$('mission').hidden){
        $('mission').replaceChildren(node('b',t(GOALS[game.scene])));
        sealRow($('mission'));
      }
    }
    if (force||key!==uiKey) {
      if(mode==='running'&&!animation&&!document.hidden)animation=requestAnimationFrame(frame);
      $('pause').innerHTML=game.mode==='paused'?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 4 11 8-11 8Z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
      uiKey=key;overlay.hidden=mode==='running';
      document.querySelector('main').dataset.view=mode;
      canvas.tabIndex=overlay.hidden?0:-1;
      if (!overlay.hidden) {resetInput();renderPanel();}
      else {panel.replaceChildren();canvas.focus({preventScroll:true});}
    }
  }

  function toast(key, values, duration = 3) { $('toast').textContent = t(key, values); $('toast').hidden = false; toastUntil = game.time + duration; }
  function events() {
    let popped = false;
    for (const event of game.drainEvents()) {
      if (event.type === 'pop') {
        popped = true;
        for (let i = 0; i < (reduced ? 3 : 7); i++) {
          const a = Math.random() * TAU, speed = 20 + Math.random() * 65;
          if (effects.length < 220) effects.push({ kind: 'petal', x: event.x, y: event.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: .5, max: .5, color: event.typeName === 'runner' ? '#b28d76' : '#8c9f73' });
        }
      }
      if(event.type==='stamp') {
        effects.push({kind:'seal', ...event, life:.85,max:.85});
      }
      if (event.type === 'spark' || event.type==='block' || event.type==='stamp') {
        if (effects.length<220) effects.push({kind:'ring',radius:66,...event,life:.36,max:.36});
      }
      if (event.type === 'pulse') { effects.push({ kind: 'ring', ...event, life: .5, max: .5 }); tone(190, .19); }
      if (event.type === 'dash') { effects.push({ kind: 'dash', ...event, angle: Math.atan2(game.player.dy, game.player.dx), life: .35, max: .35 }); tone(360, .12); }
      if (event.type === 'hurt') { effects.push({ kind: 'hurt', ...event, life: .3, max: .3 }); tone(95, .16, .065); }
      if (event.type === 'wave' && !route) toast('waveToast', { n: event.wave });
      if (event.type === 'boss') toast(route?'king':'bossToast', {}, 3);
      if (event.type === 'bossDown') toast('bossDown');
      if (event.type === 'heal') { effects.push({ kind: 'heal', ...event, life: .8, max: .8 }); tone(720, .12); }
      if (event.type === 'level') {snapshot();tone(800, .2);}
      if (event.type === 'won' || event.type === 'lost') { $('toast').hidden = true; earned=journal.record(game);journal.save(null); tone(event.type === 'won' ? 650 : 160, .4); }
    }
    if (popped) tone(260, .055, .018);
  }

  // Canvas artwork is drawn in world units, with stable irregular contours and fine pencil strokes.
  const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
  function ellipse(x, y, rx, ry, fill, stroke, rotation = 0) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rotation, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function path(points, color, lineWidth = 1) {
    ctx.beginPath(); ctx.moveTo(...points[0]); for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]); ctx.strokeStyle = color; ctx.lineWidth = lineWidth; ctx.stroke(); ctx.lineWidth = 1;
  }
  function leaf(x, y, a, size = 14, color = '#8da475') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-size, 0); ctx.quadraticCurveTo(-2, -size * .82, size, 0); ctx.quadraticCurveTo(2, size * .7, -size, 0); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#5e7551'; ctx.stroke(); path([[-size + 3, 0], [size - 2, 0]], '#5e7551'); ctx.restore();
  }
  // These world-anchored grass marks show movement while the runner stays centered.
  let meadow,meadowIndex;
  function meadowPattern() {
    const tile = document.createElement('canvas');
    const size = tile.width = tile.height = 896;
    const brush = tile.getContext('2d');
    brush.fillStyle = ['#e6ebcb','#e5ebdb','#f1e6c9'][route?game.scene:0];
    brush.fillRect(0, 0, size, size);
    brush.strokeStyle = '#8aa06966';
    brush.lineCap = 'round';
    const mark = new Path2D('M-6 -6L-2 0M0 -8L1 -1M6 -5L4 -1');
    for (let i = 0; i < 64; i++) {
      const x = (i % 8 + .2 + .6*hash(i,31))*size/8;
      const y = (Math.floor(i/8) + .2 + .6*hash(i,65))*size/8;
      brush.setTransform(1,0,0,1,x,y);
      brush.rotate(hash(i,5) - .5);
      brush.stroke(mark);
    }
    return ctx.createPattern(tile,'repeat');
  }
  function scenery() {
    const p = game.player;
    ctx.save(); ctx.translate(width / 2 - p.x * scale, height / 2 - p.y * scale); ctx.scale(scale, scale);
    if(meadowIndex!==(route?game.scene:0)){meadowIndex=route?game.scene:0;meadow=meadowPattern();}
    ctx.fillStyle = meadow;
    ctx.fillRect(p.x - width / scale / 2 - 1, p.y - height / scale / 2 - 1, width / scale + 2, height / scale + 2);

    ctx.strokeStyle = '#a5b58c'; ctx.lineWidth = 2; ctx.setLineDash([6, 9]); ctx.strokeRect(42, 42, 2316, 1916); ctx.setLineDash([]); ctx.lineWidth = 1;
  }
  function drawEnemy(e, time) {
    const bob = reduced ? 0 : Math.sin(time * 6 + e.phase) * 1.7, r = e.r;
    ctx.save(); ctx.translate(e.x, e.y + bob);
    ellipse(0, r * .68 - bob, r * .87, r * .24, '#65774c34');
    const sprite = sprites[e.type];
    if (sprite?.naturalWidth) {
      const h = r * (e.type === 'runner' ? 2.65 : e.type === 'boss' ? 2.34 : 2.15);
      const w = h * sprite.naturalWidth / sprite.naturalHeight;
      ctx.save();
      if (e.type === 'runner' && e.x > game.player.x) ctx.scale(-1, 1);
      if (e.flash > 0) {
        ellipse(0, 0, r, r, '#fff6ce');
        ctx.globalAlpha = .48;
      }
      ctx.drawImage(sprite, -w/2, r*.85-h, w, h);
      ctx.restore();
    } else {
      ellipse(0, 0, r, r*.85, '#bbc98d', '#617454');
      ellipse(-r*.32, 0, 1.5, 2, '#4d5943');
      ellipse(r*.32, 0, 1.5, 2, '#4d5943');
    }
    if (e.type === 'boss' || (e.type === 'brute' && e.hp < e.maxHp)) {
      const top = -1.5 * r - 8;
      ctx.fillStyle = '#fff9db'; ctx.fillRect(-r-1, top-1, r*2+2, 6);
      ctx.fillStyle = '#905479'; ctx.fillRect(-r, top, r*2*e.hp/e.maxHp, 4);
    }
    ctx.restore();
  }
  function render() {
    ctx.setTransform(Math.min(devicePixelRatio || 1, 2), 0, 0, Math.min(devicePixelRatio || 1, 2), 0, 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; scenery();
    const p = game.player, time = game.mode === 'ready' ? 0 : game.time;
    MeadowPaper.terrain(ctx,game,time,width/scale,height/scale);
    // A pale clearing and a broken trail separate the runner from the grass.
    const glow = ctx.createRadialGradient(p.x,p.y,8,p.x,p.y,53);
    glow.addColorStop(0,'#fffadaaf'); glow.addColorStop(1,'#fffada00');
    ctx.fillStyle=glow;
    ctx.fillRect(p.x-56,p.y-56,112,112);
    for (const d of game.drops) {
      if (Math.abs(d.x - p.x) > width / scale / 2 + 20 || Math.abs(d.y - p.y) > height / scale / 2 + 20) continue;
      if (d.type === 'heal') {
        if (sprites.apple.naturalWidth) ctx.drawImage(sprites.apple, d.x-9, d.y-11, 18, 20);
        else ellipse(d.x, d.y, 6, 6, '#c78d7c', '#8f6657');
      }
      else { ellipse(d.x, d.y, 8, 8, '#fffadbc2'); ctx.beginPath(); ctx.moveTo(d.x, d.y - 5); ctx.lineTo(d.x + 4, d.y); ctx.lineTo(d.x, d.y + 6); ctx.lineTo(d.x - 4, d.y); ctx.closePath(); ctx.fillStyle = d.value > 3 ? '#53938b' : '#80a855'; ctx.fill(); ctx.strokeStyle = '#6c8861'; ctx.stroke(); }
    }
    if (game.mode === 'ready' && width>900) {
      for (const [x, y, type, r] of [[-280,-90,'slime',16],[285,100,'slime',14],[-195,150,'runner',12],[220,-160,'brute',22],[340,-45,'runner',12]]) drawEnemy({ x:p.x+x, y:p.y+y, type, r, phase:x, hp:1,maxHp:1,flash:0 }, 0);
    }
    for (const e of game.enemies) {
      if (Math.abs(e.x - p.x) > width / scale / 2 + 70 || Math.abs(e.y - p.y) > height / scale / 2 + 70) continue;
      drawEnemy(e, time);
    }
    for (const shot of game.shots) {
      path([[shot.x - shot.vx * .025, shot.y - shot.vy * .025], [shot.x, shot.y]], '#c3b481', 2);
      ellipse(shot.x, shot.y, 5, 2.8, '#e3cc88', '#8d875b', Math.atan2(shot.vy, shot.vx));
    }
    ctx.strokeStyle = '#596a38b0'; ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.arc(p.x, p.y, game.radius, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    MeadowPaper.marker(ctx,game,reduced?0:time,width/scale,height/scale);
    runner.draw(p, time);
    for (let i = 0; i < p.leaves; i++) {
      const a = game.orbit + i * TAU / p.leaves;
      const x = p.x + Math.cos(a) * game.radius, y = p.y + Math.sin(a) * game.radius;
      if (leafArt?.naturalWidth) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x,p.y,game.radius,a-.68*58/game.radius,a-.05);
        ctx.strokeStyle='#fffbd1dd'; ctx.lineWidth=3; ctx.stroke();
        ctx.translate(x, y);
        ctx.rotate(a + 2.45);
        ctx.drawImage(leafArt, -20, -20, 40, 40);
        ctx.restore();
      } else {
        leaf(x, y, a + Math.PI / 2, 15, '#9cb77e');
      }
    }
    for (const effect of effects) {
      ctx.save(); ctx.globalAlpha = effect.life / effect.max;
      if(effect.kind==='seal') {
        ctx.translate(effect.x,effect.y-40-(reduced?0:(1-effect.life)*28));
        ctx.font='bold 17px Georgia';ctx.lineWidth=5;ctx.strokeStyle='#fff7d8';ctx.fillStyle='#336450';
        const label='+1  ·  '+(effect.reward==='bloom'?'♡ 12':effect.reward==='mill'?'↝':'◇');
        ctx.strokeText(label,-26,0);ctx.fillText(label,-26,0);
      }
      if (effect.kind === 'petal') leaf(effect.x, effect.y, effect.life * 3, 3, effect.color);
      if (effect.kind === 'ring') { ctx.strokeStyle = '#9ba970'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(effect.x, effect.y, effect.radius * (1 - effect.life / effect.max), 0, TAU); ctx.stroke(); }
      if (effect.kind === 'hurt') { ctx.strokeStyle = '#bc7c6a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(effect.x, effect.y, 25 + (1 - effect.life / effect.max) * 20, 0, TAU); ctx.stroke(); }
      if (effect.kind === 'dash') {
        ctx.translate(effect.x, effect.y); ctx.rotate(effect.angle);
        for (let i = -1; i <= 1; i++) path([[-18, i * 9], [16, i * 9]], '#b6c49a', 2);
      }
      if (effect.kind === 'heal') { path([[effect.x - 5, effect.y - 30], [effect.x + 5, effect.y - 30]], '#708d68', 3); path([[effect.x, effect.y - 35], [effect.x, effect.y - 25]], '#708d68', 3); }
      ctx.restore();
    }
    ctx.restore();
  }
  function resize() { const box = stage.getBoundingClientRect(); width = box.width - 2; height = box.height - 2; const ratio = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio); scale = Math.max(.52, Math.min(width/490,height/400,1.55)); render(); }
  function frame(now) {
    animation = 0;
    const dt = Math.max(0,Math.min((now - (last || now)) / 1000, .05)); last = now;
    if (game.mode === 'running') {
      const x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      const y = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
      const p = game.player, oldX = p.x, oldY = p.y;
      // Substeps keep fast leaves and dashes from skipping small contacts on slow frames.
      const steps=Math.ceil(dt*60);
      const input={x:x || stick.x,y:y || stick.y};
      for(let i=0;i<steps;i++)game.step(dt/steps,input);
      runner.update(dt, p, p.x - oldX, p.y - oldY);
      events();
      for (const e of effects) { e.life -= dt; if (e.kind === 'petal') { e.x += e.vx * dt; e.y += e.vy * dt; } }
      effects = effects.filter(e => e.life > 0);
    if (game.time > toastUntil && !$('toast').hidden) $('toast').hidden = true;
    }
    if(game.mode==='running' && game.time>=checkpoint)snapshot();
    sync();
    if(game.mode==='running')render();
    if(game.mode==='running'&&!animation)animation=requestAnimationFrame(frame);
  }
  const controlCodes = ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) { e.preventDefault(); togglePause(); } return; }
    if (e.target.closest('button,a') && (e.code === 'Space' || e.code === 'Enter')) return;
    if (e.code==='KeyF'&&!e.repeat&&game.mode==='running'&&!extra){e.preventDefault();$('ring').click();return;}
    if (game.mode !== 'running' || extra || !controlCodes.includes(e.code)) return;
    e.preventDefault(); activateAudio(); if (e.code === 'Space') { if (!e.repeat) {game.dash();sync();} } else keys.add(e.code);
  });
  window.addEventListener('keyup', e => keys.delete(e.code));
  function updateStick(e) {
    if (!pointer || e.pointerId !== pointer.id) return;
    const dx = e.clientX - pointer.x, dy = e.clientY - pointer.y, length = Math.hypot(dx, dy), distance = Math.min(34, length);
    stick = length < 4 ? { x: 0, y: 0 } : { x: dx / length * distance / 34, y: dy / length * distance / 34 };
    $('joystick').firstElementChild.style.transform = `translate(${stick.x * 28}px,${stick.y * 28}px)`;
  }
  canvas.addEventListener('pointerdown', e => {
    if (game.mode !== 'running' || pointer || e.button !== 0) return;
    e.preventDefault(); canvas.focus({ preventScroll: true }); canvas.setPointerCapture(e.pointerId);
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY }; const rect = stage.getBoundingClientRect();
    $('joystick').style.left = (e.clientX - rect.left - 45) + 'px'; $('joystick').style.top = (e.clientY - rect.top - 45) + 'px'; $('joystick').hidden = false;
    $('joystick').firstElementChild.style.transform = ''; activateAudio();
  });
  canvas.addEventListener('pointermove', updateStick);
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, e => { if (pointer?.id === e.pointerId) resetInput(); });
  $('ring').onclick=()=>{
    if(!extra&&game.spread()){
      sync(true);canvas.focus({preventScroll:true});
    }
  };
  $('dash').addEventListener('click', () => { activateAudio(); game.dash(); sync(); canvas.focus({ preventScroll: true }); });
  $('pause').addEventListener('click', togglePause); $('help').addEventListener('click', openHelp);
  $('sound').addEventListener('click', () => { soundEnabled = !soundEnabled; try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem('boopland-mini-mow-sound', soundEnabled ? '1' : '0'); } catch {} activateAudio(); refreshSound(); tone(500); });
  function suspend() { resumeAfterHelp=false;game.pause(); if(['paused','upgrade'].includes(game.mode))snapshot(); resetInput(); sync(); if (audio?.state === 'running') audio.suspend().catch(() => {}); }
  window.addEventListener('blur', suspend);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { suspend(); cancelAnimationFrame(animation); animation = 0; }
    else { last = 0; if (!animation) animation = requestAnimationFrame(frame); }
  });
  window.addEventListener('pagehide', () => { suspend(); cancelAnimationFrame(animation); animation = 0; });
  window.addEventListener('pageshow', () => { last = 0; if (!animation && !document.hidden) animation = requestAnimationFrame(frame); });
  window.addEventListener('boopland:languagechange', () => { refreshSound(); $('toast').hidden = true; sync(true); });
  new ResizeObserver(resize).observe(stage);
  for (const image of [leafArt,introArt,...Object.values(sprites)]) {
    window.BooplandLoader?.waitFor(image.decode());
  }
  refreshSound();sync(true);resize();
})();
