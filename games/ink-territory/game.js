(() => {
  'use strict';
  const E = window.InkTerritory, I = window.BooplandI18n;
  if (!E || !I || !window.InkTranslations) return; // The shared loader handles a failed dependency.
  const $ = id => document.getElementById(id), t = (key, values) => window.BooplandFeed && (key === 'saveOk' || key === 'bookNote') ? window.BooplandFeed.saveNote : I.t('ink.' + key, values);
  const canvas = $('board'), ctx = canvas.getContext('2d'), terrain = document.createElement('canvas');
  const modal = $('modal'), SAVE_KEY = 'boopland-ink-territory-v1', DAILY = SAVE_KEY+'-day', LIBRARY = SAVE_KEY+'-album';
  const STEP = 1 / 60, COUNT = E.TARGETS.length;
  const keyDirections = { ArrowUp:'up', ArrowRight:'right', ArrowDown:'down', ArrowLeft:'left', w:'up', d:'right', s:'down', a:'left' };
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const firstPage = (window.BooplandFeed?.pick(COUNT) ?? 0) + 1;
  let game = E.create({ seed: Date.now() >>> 0, level: firstPage }), records = Array(COUNT).fill(null);
  let started = false, paused = true, modalKind = 'welcome', helpReturn = 'welcome', confirmReturn = '';
  let saveMessage = 'saveOk', saved = null, daySave = null, terrainDirty = true, widthPx = 0, heightPx = 0;
  let raf = 0, lastTime = 0, accumulator = 0, moveTimer = 0, saveTimer = 0, lastClock = -1;
  let mode = 'book', date = '', album = {}, group = 0, shelfFrom = '', tape, replay = null;
  let pointerDirection = '', pointerId = null, drag = null, queue = [], feedback = null, flash = null;
  const heldKeys = new Map(), sketches = {};
  for (const key of ['ink-blue','ink-plum','garden','pencil','paper']) {
    const image = new Image();
    image.onload = () => { terrainDirty = true; render(); };
    image.src = './' + key + '.webp';
    sketches[key] = image;
    window.BooplandLoader?.waitFor(image.decode());
  }
  const pad = v => String(v).padStart(2,'0');
  function today() {
    const d = new Date();
    return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  }
  const formatTime = sec => pad(Math.floor(sec/60))+':'+pad(Math.floor(sec%60));
  const percent = () => (Math.floor(E.ratio(game) * 1000) / 10).toFixed(1);
  const identity = () => mode === 'daily' ? date : String(game.level);
  const button = (label,fn,id) => {
    const b = document.createElement('button');
    b.textContent = label; b.onclick = fn; b.dataset.action = id;
    return b;
  };

  // Store only accepted commands at their exact 60 Hz simulation tick.
  function newTape() { return { from:E.serialize(game), ticks:0, actions:[] }; }
  function validTape(a,level) {
    if (!a || !Number.isInteger(a.ticks) || a.ticks<0 || a.ticks>216000 ||
      !Array.isArray(a.actions) || a.actions.length>7000) return false;
    const s = E.restore(a.from);
    if (!s || s.level !== level || s.width !== E.WIDTH || s.height !== E.HEIGHT) return false;
    let time = 0;
    return a.actions.every(x => Array.isArray(x) && x.length===2 && Number.isInteger(x[0]) &&
      x[0]>=time && (time=x[0])<=a.ticks && (typeof x[1]==='string' && Object.hasOwn(E.DIRECTIONS,x[1]) || ['arm','chill','resume'].includes(x[1])));
  }
  function record(cmd) {
    if (tape.actions.length >= 7000) tape = newTape();
    else tape.actions.push([tape.ticks,cmd]);
  }
  function validRecord(r,i) {
    return r===null || (r && r.level===i+1 && Number.isFinite(r.elapsed) && r.elapsed>=0 && r.elapsed<=1e8 &&
      Number.isInteger(r.cuts) && r.cuts>=1 && Number.isInteger(r.deaths) && r.deaths>=0 &&
      Number.isFinite(r.percent) && r.percent>=E.TARGETS[i] && r.percent<=100);
  }
  if (!window.BooplandProgress || !window.BooplandBook) return;
  const storage = window.BooplandBook();
  function readSave(key) {
    try {
      const raw = storage.getItem(key);
      if (!raw) return null;
      if (raw.length > 450000) throw Error();
      const data = JSON.parse(raw), s = E.restore(data.game);
      if (![1,2].includes(data.version) || !s || s.width !== E.WIDTH || s.height !== E.HEIGHT) throw Error();
      if (key === SAVE_KEY) {
        if (s.dailyMap || !Array.isArray(data.records) || data.records.length !== (data.version===1?12:COUNT) || !data.records.every(validRecord)) throw Error();
        for (let i=0;i<s.level-1;i++) if (!data.records[i]) throw Error();
        data.records = data.records.concat(Array(COUNT-data.records.length).fill(null));
      } else {
        if (data.date !== today()) return null;
        const d = E.daily(data.date);
        if (s.level!==d.level || s.seed!==d.seed) throw Error();
      }
      return { game:s, records:data.records, date:data.date, tape: validTape(data.tape,s.level)?data.tape:null };
    } catch (e) {
      saveMessage = ['SecurityError','QuotaExceededError'].includes(e.name)?'saveOff':'saveBad';
      return null;
    }
  }
  function readAlbum() {
    try {
      const raw = storage.getItem(LIBRARY);
      if (!raw || raw.length>2100000) return;
      for (const [key,item] of Object.entries(JSON.parse(raw)).slice(0,37)) {
        if (!/^(?:[1-9]|[12]\d|30|\d{4}-\d{2}-\d{2})$/.test(key)) continue;
        const level = key.includes('-') ? E.daily(key).level : +key;
        if (item && Number.isInteger(item.score) && item.score>=0 && item.score<10000 &&
          [1,2,3].includes(item.stars) && (!item.tape || validTape(item.tape,level))) album[key]=item;
      }
    } catch { /* The collection is independent of both active saves. */ }
  }
  const pendingWrites = new Set();
  function write(key,data) {
    try {
      storage.setItem(key,JSON.stringify(data));
      pendingWrites.delete(key);
      if (saveMessage==='saveOff' && !pendingWrites.size) saveMessage='saveOk';
    }
    catch { pendingWrites.add(key); saveMessage='saveOff'; }
    $('save-notice').textContent=t(saveMessage);
  }
  function save() {
    if (!started || replay || mode==='practice') return;
    if (mode==='daily' && date!==today()) return;
    if (mode==='daily') daySave={game,tape,date};
    else saved={game,tape,records};
    write(mode==='daily'?DAILY:SAVE_KEY,{version:2,game:E.serialize(game),records:mode==='book'?records:undefined,date,tape});
  }
  function recordPage() {
    if (mode === 'book') records[game.level-1]={level:game.level,elapsed:game.elapsed,cuts:game.cuts,deaths:game.deaths,percent:E.ratio(game)*100};
    // Another tab may have added a replay or improved this page since launch.
    readAlbum();
    const id=identity(), score=E.points(game), stars=E.stars(game), best=album[id];
    if (!best || best.stars<stars || (best.stars===stars && best.score<=score)) {
      album[id]={score,stars,tape};
      const days=Object.keys(album).filter(k=>k.includes('-')).sort().reverse();
      for (const key of days.slice(7)) delete album[key];
      // Keep marks even when particularly long recordings need to be retired.
      for (const key of Object.keys(album)) {
        if (JSON.stringify(album).length<=2000000) break;
        if (key!==id) delete album[key].tape;
      }
      write(LIBRARY,album);
    }
  }
  function announce(message) { $('live-status').textContent = message; }
  function releaseInput() {
    heldKeys.clear(); pointerDirection=''; pointerId=null; moveTimer=0; queue=[]; drag=null;
    document.querySelectorAll('.dir').forEach(b=>b.classList.remove('is-held'));
  }
  function stopLoop() { if (raf) cancelAnimationFrame(raf); raf=0; releaseInput(); }
  function run() {
    if (modal.open) modal.close();
    modalKind=''; paused=false; releaseInput(); updateUI(); render();
    lastTime=performance.now(); accumulator=0;
    if (!raf) raf=requestAnimationFrame(frame);
    canvas.focus({preventScroll:true});
  }
  function resultKind() {
    return game.status==='won' ? (mode==='book' && game.level===COUNT ? 'complete':'won') : game.status;
  }
  function activate(s,kind=mode,recording=null) {
    mode=kind; game=s; started=true; terrainDirty=true; lastClock=-1; feedback=flash=null;
    tape=recording || newTape(); save();
    if (game.status==='playing') run();
    else { if (game.status==='won' && mode==='book' && !records[game.level-1]) recordPage(); showDialog(resultKind()); }
  }
  function startNew() {
    records=Array(COUNT).fill(null);
    activate(E.create({level:firstPage,seed:(Date.now() ^ Math.floor(performance.now()*1000))>>>0}),'book');
  }
  function loadSaved() {
    if (saveMessage!=='saveOff') saved=readSave(SAVE_KEY);
    if (!saved) return startNew();
    records=saved.records; activate(saved.game,'book',saved.tape);
  }
  function startDay() {
    date=today();
    if (saveMessage!=='saveOff') daySave=readSave(DAILY);
    if (daySave?.date===date) activate(daySave.game,'daily',daySave.tape);
    else activate(E.create(E.daily(date)),'daily');
  }
  function home() {
    save(); started=false; mode='book'; flash=feedback=null;
    game=saved?.game || E.create(); terrainDirty=true;
    showDialog('welcome');
  }
  function restartPage() {
    if (mode==='book') records=records.map((r,i)=>i>=game.level-1?null:r);
    activate(E.restart(game));
  }
  function askRestart(origin='') { confirmReturn=origin; showDialog('confirm'); }
  function back(origin) { if (origin) showDialog(origin); else run(); }
  function showHelp(origin='') { helpReturn=origin; showDialog('help'); }
  function showShelf(origin) { shelfFrom=origin; group=Math.floor((game.level-1)/6); showDialog('shelf'); }
  function showDialog(kind) {
    paused=true; stopLoop(); modalKind=kind;
    save(); updateUI(); render(); populateDialog();
    if (!modal.open) modal.showModal();
    document.querySelector('.modal-scroll').scrollTop=0;
    $('modal-actions').querySelector('button')?.focus({preventScroll:true});
  }
  function shelf() {
    const box=$('shelf');
    const play=(id,best)=>{
      if (best?.tape) {
        const b=button('▷',()=>watch(best.tape),'watch'+id);
        b.setAttribute('aria-label',t('replay')+' '+id); box.append(b);
      } else box.append(document.createElement('span'));
    };
    if (group===5) {
      const dates=[...new Set([today(),...Object.keys(album).filter(k=>k.includes('-')).sort().reverse()])];
      for (const d of dates) {
        const best=album[d];
        const b=button(d + (best?'  '+marks(best.stars)+'  '+best.score:''),startDay,'day'+d);
        b.disabled=d!==today(); box.append(b); play(d,best);
      }
      return;
    }
    for (let i=1;i<=6;i++) {
      const n=group*6+i, best=album[n];
      const b=button(pad(n)+' · '+t('page'+n),()=>activate(E.create({level:n,seed:20261216+n}),'practice'),'page'+n);
      const stat=document.createElement('small');
      stat.textContent=best?marks(best.stars)+'  '+best.score:(saved?.records[n-1]?'✓':E.TARGETS[n-1]+'%');
      b.append(stat); box.append(b); play(n,best);
    }
  }
  function marks(n) { return '★'.repeat(n)+'☆'.repeat(3-n); }
  function populateDialog() {
    const kind=modalKind, actions=[];
    let title='', body='', note='', art=false, rules=false;
    const add=(key,fn,id=key,label=t(key))=>actions.push(button(label,fn,id));
    const progress=t('bookProgress',{n:saved?saved.records.filter(Boolean).length:0});
    const page=mode==='daily'?date:mode==='practice'?t('practice'):t('ready',{n:game.level});
    $('modal-eyebrow').textContent=kind==='welcome'?progress:page+' · '+t('page'+game.level);
    modal.dataset.kind=kind;
    $('result-stats').replaceChildren(); $('result-stats').hidden=true;
    $('shelf').replaceChildren(); $('shelf').hidden=kind!=='shelf';
    $('proof').hidden=!['won','complete','lost'].includes(kind);
    if (!$('proof').hidden) $('proof').getContext('2d').drawImage(canvas,0,0,360,302);
    const help=()=>showHelp(kind), restart=()=>askRestart(kind);
    if (kind==='welcome') {
      title=t('welcomeTitle'); body=t('welcomeBody'); note=t(saveMessage==='saveOk'?'bookNote':saveMessage); art=true;
      if (saved) add('continue',loadSaved);
      else add('start',startNew);
      add('daily',startDay,'daily',t('daily')+(album[today()]?' ✓':''));
      add('shelf',()=>showShelf(kind)); add('help',help);
      if (saved) add('newBook',()=>showDialog('replace'),'start');
    } else if (kind==='replace') {
      title=t('newBook'); body=t('replace'); add('cancel',home); add('newBook',startNew);
    } else if (kind==='shelf') {
      $('modal-eyebrow').textContent=t('shelf')+' · '+(group+1)+' / 6';
      title=group===5?t('daily'):t('practice')+' · '+pad(group*6+1)+'–'+pad(group*6+6);
      note=t(group===5?'dayNote':'practiceNote'); shelf();
      for (const [id,label,d] of [['prev','←',5],['forward','→',1]]) {
        add('shelf',()=>{group=(group+d)%6; showDialog('shelf');},id,label);
        actions.at(-1).setAttribute('aria-label',t('shelf')+' '+label);
      }
      add('exit',()=>back(shelfFrom));
    } else if (kind==='help') {
      title=t('helpTitle'); rules=true; art=true; add('close',()=>back(helpReturn));
    } else if (kind==='pause') {
      title=t('pausedTitle'); body=t('pausedBody'); note=mode==='daily' && date!==today() ? I.t('common.sessionOnly') : t(mode==='practice'?'practiceNote':saveMessage);
      add('resume',run); add('restart',restart); add('help',help); add('home',home);
    } else if (kind==='confirm') {
      title=t('confirmTitle'); body=t('confirmBody');
      add('cancel',()=>back(confirmReturn)); add('confirmYes',restartPage);
    } else if (kind==='hit') {
      title=t('hitTitle'); body=t(game.cause==='self'?'hitSelf':'hitEnemy'); note=t('lives',{n:game.lives});
      add('resume',()=>{ E.resume(game); record('resume'); save(); run(); }); add('restart',restart); add('home',home);
    } else {
      const won=kind!=='lost', complete=kind==='complete';
      title=t(complete?'completeTitle':won?'winTitle':'lostTitle');
      body=t(complete?'completeBody':won?'winBody':'lostBody',{percent:percent(),target:game.target});
      if (!won) body=t(game.cause==='self'?'hitSelf':'hitEnemy')+' '+body;
      note=marks(E.stars(game))+'  ·  '+t('score')+' '+E.points(game)+'  ·  ✿ '+E.flowers(game)+'/'+E.layout(game).buds.length+'  ·  '+t('combo')+' ×'+game.peak;
      if (mode==='book' && !complete && won) note+='  ·  '+t('lifeReward');
      showStats(complete);
      if (complete) add('newBook',startNew);
      else if (won && mode==='book') add('next',()=>activate(E.next(game)));
      add('restart',won?restart:restartPage);
      if (tape.ticks || tape.actions.length) add('replay',()=>watch(tape));
      if (!won) add('help',help);
      add('home',home);
    }
    $('modal-title').textContent=title; $('modal-body').textContent=body;
    $('modal-body').hidden=!body; $('modal-note').textContent=note;
    $('mini-art').hidden=!art; $('rules').hidden=!rules; $('keyboard-note').hidden=!rules;
    $('page-dots').replaceChildren();
    if (kind==='welcome' || kind==='complete') {
      const past=kind==='welcome'?saved?.records:records;
      for (let i=0;i<COUNT;i++) {
        const dot=document.createElement('span');
        dot.className='page-dot'+(past?.[i]?' done':'')+(i+1===(saved?.game.level||1)?' current':'');
        $('page-dots').append(dot);
      }
    }
    actions[0].classList.add('primary'); $('modal-actions').replaceChildren(...actions);
  }
  function showStats(total) {
    const stats=total?records.filter(Boolean).reduce((s,r)=>({elapsed:s.elapsed+r.elapsed,cuts:s.cuts+r.cuts,deaths:s.deaths+r.deaths}),{elapsed:0,cuts:0,deaths:0}):game;
    $('result-stats').hidden=false;
    for (const [label,value] of [['timeStat',formatTime(stats.elapsed)],['cutsStat',stats.cuts],['deathsStat',stats.deaths]]) {
      const box=document.createElement('div'), number=document.createElement('strong'), caption=document.createElement('span');
      box.className='result-stat'; number.textContent=value; caption.textContent=t(label);
      box.append(number,caption); $('result-stats').append(box);
    }
  }

  function writeLabel(id, value) {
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
    if (document.title !== t('title')) document.title = t('title');
    writeLabel('page-number', mode==='daily'?date: t('page',{n:game.level}));
    writeLabel('page-name', t('page'+game.level));
    writeLabel('percent', percent()+'%'); writeLabel('target', t('goal',{n:game.target}));
    $('meter-fill').style.width=percent()+'%'; $('meter-goal').style.left=game.target+'%';
    attribute($('meter'), 'aria-valuenow',percent()); attribute($('meter'), 'aria-valuetext',percent()+'%, '+t('goal',{n:game.target}));
    writeLabel('hearts', '♡'.repeat(game.lives)+'·'.repeat(Math.max(0,4-game.lives)));
    writeLabel('lives', t('lives',{n:game.lives}));
    const drawing=game.trail.length>0, sheet=E.layout(game);
    writeLabel('draw-label', t(drawing?'drawing':game.armed?'armed':'draw'));
    attribute($('draw'), 'aria-pressed',String(game.armed));
    disable($('draw'), !started || paused || drawing);
    writeLabel('hint', t(drawing?'hintDrawing':game.armed?'hintArmed':game.chain?'spend':'touch'));
    if (game.dailyMap && !game.cuts) writeLabel('page-tip', t('bridge'));
    else if (game.legacy) writeLabel('page-tip', t('tip'+Math.ceil(game.level/3)));
    else writeLabel('page-tip', t(game.level===1 && !game.cuts?'lesson':game.level===1?'rule6':game.level<4?'tape':game.level<7?'bridge':game.level<13?'wet':game.level<19?'wax':'both'));
    writeLabel('save-notice', !replay && mode==='daily' && date!==today() ? I.t('common.sessionOnly') : t(replay?'replay':mode==='practice'?'practice':saveMessage));
    writeLabel('board-page', replay?'▷ '+pad(game.level):mode==='daily'?'☀ '+pad(game.level):pad(game.level)+' / '+COUNT);
    writeLabel('tally', '✿ '+E.flowers(game)+'/'+sheet.buds.length+'  ·  '+E.points(game));
    writeLabel('features', feedback && game.elapsed<feedback.until ? feedback.text : game.frost>0?'❄ '+Math.ceil(game.frost)+'s':t('combo')+' ×'+game.chain);
    $('features').classList.toggle('cold',game.frost>0);
    writeLabel('chain', game.chain||'');
    disable($('chill'), !game.chain);
    writeLabel('clock', formatTime(game.elapsed));
    attribute(canvas, 'aria-label',t('boardLabel')+' '+t('statusLabel',{level:game.level,percent:percent(),target:game.target,lives:game.lives}));
    document.body.classList.toggle('watching',!!replay); hide($('playback'), !replay);
    disable($('pause'), !!replay); disable($('help'), !!replay);
    if (replay) {
      writeLabel('toggle', t(replay.done?'replay':replay.stop?'resume':'pause'));
      writeLabel('rate', '×'+replay.speed);
    }
  }
  function notice(text) {
    feedback={text,until:game.elapsed+1.6}; announce(text); updateUI();
  }
  function outcome(event) {
    if (event.type==='capture' || event.type==='won') {
      const gain=(event.cells/game.total*100).toFixed(1);
      terrainDirty=true; releaseInput();
      flash={start:game.elapsed,x:game.player.x+.5,y:game.player.y+.5,bloom:event.blooms};
      notice('+'+gain+'%'+(event.blooms?'  ✿ +'+(event.blooms*4)+'s':'  ×'+game.chain));
      if (!replay) {
        if (event.type==='won') { recordPage(); showDialog(resultKind()); }
        else save();
      }
    } else if (event.type==='hit' || event.type==='lost') {
      announce(t('hitNotice',{n:game.lives}));
      if (!replay) showDialog(event.type);
    } else if (event.type==='tape' || event.type==='unarmed') {
      releaseInput(); notice(t(event.type==='tape'?'blocked':'draw'));
    }
    if (event.type!=='tick' && event.type!=='idle') updateUI();
  }
  function moveOnce(direction,assist=false) {
    if (paused || !started || replay) return;
    const [dx,dy]=E.DIRECTIONS[direction], cell=(game.player.y+dy)*game.width+game.player.x+dx;
    // Sliding a thumb across the pad may briefly point back along the last segment.
    if (assist && game.trail.length>1 && game.trail.at(-2)===cell) {
      queue=[]; pointerDirection=''; return;
    }
    if (game.level===1 && !game.cuts) terrainDirty=true;
    const event=E.move(game,direction);
    if (['move','draw','hit','lost','capture','won'].includes(event.type)) record(direction);
    outcome(event);
  }
  function arm() {
    if (!paused && !replay && E.setArmed(game,!game.armed)) {
      record('arm'); announce(t(game.armed?'hintArmed':'hintSafe')); updateUI(); render();
    }
  }
  function chill() {
    if (!paused && !replay && E.chill(game)) {
      record('chill'); feedback=null; updateUI(); render();
    }
  }
  function direction() { return pointerDirection || [...heldKeys.values()].at(-1) || ''; }
  function watch(track,speed=2) {
    const initial=E.restore(track.from);
    if (!initial) return;
    replay={track,source:game,origin:modalKind,tick:0,cursor:0,speed,stop:false,done:false};
    game=initial; terrainDirty=true; flash=feedback=null;
    $('position').max=Math.max(1,track.ticks); $('position').value=0; run();
  }
  function endWatch() {
    const {source,origin}=replay;
    game=source; replay=null; terrainDirty=true; flash=feedback=null; showDialog(origin);
  }
  function playbackStep() {
    const r=replay, a=r.track.actions;
    while (r.cursor<a.length && a[r.cursor][0]===r.tick) {
      const cmd=a[r.cursor++][1];
      if (cmd==='arm') E.setArmed(game,!game.armed);
      else if (cmd==='chill') E.chill(game);
      else if (cmd==='resume') E.resume(game);
      else { if (game.level===1 && !game.cuts) terrainDirty=true; outcome(E.move(game,cmd)); }
    }
    $('position').value=r.tick;
    if (r.tick>=r.track.ticks) {
      r.stop=r.done=true; updateUI(); return;
    }
    r.tick++; outcome(E.advance(game,STEP));
  }
  function toggleWatch() {
    if (replay.done) {
      const {source,origin,track,speed}=replay; game=source; modalKind=origin; stopLoop(); watch(track,speed);
    } else { replay.stop=!replay.stop; updateUI(); }
  }
  function frame(now) {
    raf=0;
    if (paused) return;
    if (replay?.stop) { lastTime=now; raf=requestAnimationFrame(frame); return; }
    accumulator+=Math.min(.08,Math.max(0,(now-lastTime)/1000)); lastTime=now;
    while (accumulator>=STEP && !paused) {
      accumulator-=STEP;
      if (replay) {
        for (let i=0;i<replay.speed && !replay.stop;i++) playbackStep();
        continue;
      }
      if (tape.ticks>=216000) tape=newTape();
      tape.ticks++; outcome(E.advance(game,STEP));
      if (paused) break;
      const dir=direction();
      if (dir || queue.length) {
        if (++moveTimer>= (dir?4:3)) {
          moveTimer=0; moveOnce(dir || queue.shift(),!dir || !!pointerDirection);
        }
      } else moveTimer=0;
      if ((saveTimer+=STEP)>=4) { saveTimer=0; save(); }
    }
    const second=Math.floor(game.elapsed);
    if (second!==lastClock || (feedback && game.elapsed>=feedback.until) || lastFrost!==Math.ceil(game.frost)) {
      if (feedback && game.elapsed>=feedback.until) feedback=null;
      lastClock=second; lastFrost=Math.ceil(game.frost); updateUI();
    }
    render(); if (!paused) raf=requestAnimationFrame(frame);
  }
  let lastFrost=0;

  function resize() {
    const box = $('stage'), css = getComputedStyle(box);
    const availableW = box.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    const availableH = box.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
    const scale = Math.max(1, Math.min(availableW / (game.width + 2), availableH / (game.height + 2)));
    widthPx = Math.floor((game.width + 2) * scale); heightPx = Math.floor((game.height + 2) * scale);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = widthPx + 'px'; canvas.style.height = heightPx + 'px';
    canvas.width = Math.round(widthPx * dpr); canvas.height = Math.round(heightPx * dpr);
    terrain.width = canvas.width; terrain.height = canvas.height; terrainDirty = true; render();
  }
  function paintTerrain() {
    const c = terrain.getContext('2d'), w = game.width, h = game.height;
    const sx = terrain.width / (w + 2), sy = terrain.height / (h + 2);
    c.setTransform(sx, 0, 0, sy, sx, sy);
    c.fillStyle = ['#fff7e6','#fcf3df','#fff7e8','#fff4e1','#fff8e8'][Math.floor((game.level-1)/6)]; c.fillRect(-1, -1, w + 2, h + 2);
    if (sketches.paper?.naturalWidth) {
      c.save();
      c.globalAlpha = .21;
      c.drawImage(sketches.paper, -1, -1, w + 2, h + 2);
      c.restore();
    }
    c.strokeStyle = '#d6bf97'; c.lineWidth = 0.025;
    c.beginPath();
    for (let x = 0; x <= w; x++) { c.moveTo(x, 0); c.lineTo(x, h); }
    for (let y = 0; y <= h; y++) { c.moveTo(0, y); c.lineTo(w, y); }
    c.stroke();
    const {zones,mask,buds}=E.layout(game);
    // Ruled wax and pools of wet wash are below any new paint.
    for (const {type,x,y,w:tw,h:th} of zones) {
      if (type<3) continue;
      const wet=type===3;
      c.save(); c.translate(x,y);
      c.fillStyle=wet?'#98cbd557':'#efba6752';
      c.strokeStyle=wet?'#628e9caa':'#ba793faa'; c.lineWidth=.075;
      c.beginPath(); c.roundRect(0,0,tw,th,.46); c.fill(); c.stroke(); c.clip();
      c.globalAlpha=.73; c.lineWidth=.09; c.lineCap='round';
      for(let yy=1.4;yy<th;yy+=3) for(let xx=1+(Math.round(yy)%2);xx<tw;xx+=3.6) {
        c.beginPath();
        if (wet) { c.moveTo(xx-.7,yy); c.bezierCurveTo(xx,yy-.64,xx,yy+.64,xx+.75,yy); }
        else for(const j of [0,.5]) { c.moveTo(xx+j-.46,yy-.36); c.lineTo(xx+j,yy); c.lineTo(xx+j-.46,yy+.36); }
        c.stroke();
      }
      c.restore();
    }
    const paint = i=>game.cells[i] && mask[i]!==1 && mask[i]!==2;
    // Reveal the same part of the painting after each capture, even after resizing.
    const garden = sketches.garden;
    if (garden?.naturalWidth) {
      c.save();
      c.beginPath();
      for (let y = 1; y < h - 1; y++) {
        let x = 1;
        while (x < w - 1) {
          if (!paint(y*w+x)) { x++; continue; }
          const first = x++;
          while (x < w - 1 && paint(y*w+x)) x++;
          c.rect(first,y,x-first,1);
        }
      }
      c.clip();
      const extent = Math.max(w, h);
      c.drawImage(garden, -(game.level*13%48), (h-extent)/2,extent*2,extent);
      c.fillStyle=['#94b94b22','#77b3a43b','#edbb5745','#90adbd3b','#b58bb638'][Math.floor((game.level-1)/6)];
      c.fillRect(0,0,w,h);
      c.restore();
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!paint(y*w+x)) continue;
      const edge = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      c.fillStyle = edge ? '#91a859' : garden?.naturalWidth ? '#7bad5933' : ['#d2e19f','#d5e3a5','#d6e4a7','#d4e2a4'][(x*17+y*11)%4];
      c.fillRect(x, y, 1.015, 1.015);
      if (!edge && (x + y) % 4 === 0) {
        c.strokeStyle = '#a5bd78'; c.lineWidth = .035; c.beginPath();
        c.moveTo(x + .1, y + .77); c.lineTo(x + .8, y + .17); c.stroke();
      }
      if (!garden?.naturalWidth && !edge && (x * 7 + y * 13) % 61 === 0) {
        c.save();c.translate(x+.5,y+.43);
        c.strokeStyle='#72944a';c.lineWidth=.1;c.beginPath();
        c.moveTo(-.27,.32);c.lineTo(0,.49);c.lineTo(.36,.27);c.stroke();
        c.fillStyle='#fffce5';
        for(let i=0;i<5;i++){
          c.rotate(Math.PI*2/5);c.beginPath();c.ellipse(0,.24,.13,.21,0,0,Math.PI*2);c.fill();
        }
        c.beginPath();c.arc(0,0,.14,0,Math.PI*2);c.fillStyle='#ecac35';c.fill();c.restore();
      }
      c.strokeStyle = edge ? '#657848' : '#617d3e'; c.lineWidth = .12; c.beginPath();
      if (x > 0 && !game.cells[y * w + x - 1]) { c.moveTo(x, y); c.lineTo(x, y + 1); }
      if (x < w - 1 && !game.cells[y * w + x + 1]) { c.moveTo(x + 1, y); c.lineTo(x + 1, y + 1); }
      if (y > 0 && !game.cells[(y - 1) * w + x]) { c.moveTo(x, y); c.lineTo(x + 1, y); }
      if (y < h - 1 && !game.cells[(y + 1) * w + x]) { c.moveTo(x, y + 1); c.lineTo(x + 1, y + 1); }
      c.stroke();
    }
    for (const {type,x,y,w:tw,h:th} of zones) {
      if (type>2) continue;
      const green=type===2;
      c.save(); c.translate(x,y);
      c.fillStyle='#86533524'; c.fillRect(.1,.16,tw,th);
      c.fillStyle=green?'#a9bf77':'#ddb699'; c.strokeStyle=green?'#5d733c':'#93674f'; c.lineWidth=.13;
      c.beginPath(); c.roundRect(0,0,tw,th,.16); c.fill(); c.stroke(); c.clip();
      c.lineWidth=.14; c.strokeStyle=green?'#fdf2c5':'#b07759'; c.beginPath();
      if(green) {
        c.setLineDash([.55,.35]); c.strokeRect(.33,.33,tw-.66,th-.66);
      } else {
        for(let i=-th;i<tw;i+=1.15){ c.moveTo(i,th); c.lineTo(i+th,0); } c.stroke();
        c.strokeStyle='#ffedc9'; c.lineWidth=.12; c.strokeRect(.25,.23,tw-.5,th-.46);
      }
      c.restore();
    }
    if(game.level===1 && !game.cuts && !game.legacy && !game.trail.length && game.player.x===24 && game.player.y===39) {
      c.save(); c.strokeStyle='#b57248aa'; c.lineWidth=.14; c.setLineDash([.45,.44]);
      c.beginPath(); c.moveTo(24.5,39); c.lineTo(24.5,31.5); c.lineTo(.5,31.5); c.stroke();
      c.setLineDash([]); c.fillStyle='#b57248'; c.beginPath(); c.arc(.5,31.5,.37,0,7); c.fill(); c.restore();
    }
    for (const i of buds) {
      const taken=game.cells[i];
      c.save(); c.translate(i%w+.5,Math.floor(i/w)+.5);
      c.scale(taken ? .72 : 1,taken ? .72 : 1);
      c.fillStyle='#f7c74130'; c.strokeStyle='#bd8545'; c.lineWidth=.09;
      if(!taken) { c.beginPath(); c.arc(0,0,1.72,0,7); c.fill(); c.setLineDash([.23,.26]); c.stroke(); c.setLineDash([]); }
      c.fillStyle='#88622d34'; c.beginPath(); c.ellipse(.06,.36,1.07,.85,0,0,7); c.fill();
      for(let k=0;k<6;k++) {
        c.rotate(Math.PI/3); c.beginPath(); c.ellipse(.02,-.68,.39,.58,.09,0,7);
        c.fillStyle=taken?'#fffadc':'#fffef8'; c.fill(); c.strokeStyle='#ad7849'; c.stroke();
        c.fillStyle='#f5ca7f'; c.beginPath(); c.ellipse(0,-.52,.1,.19,0,0,7); c.fill();
      }
      c.fillStyle='#e8a534'; c.beginPath(); c.arc(0,0,.47,0,7); c.fill(); c.stroke();
      c.fillStyle='#fff6a7'; c.beginPath(); c.arc(-.12,-.13,.14,0,7); c.fill(); c.restore();
    }
    // Sparse, stable pencil speckles: no random flicker or external texture.
    c.fillStyle = '#69785814';
    for (let i = 0; i < 280; i++) {
      const x = ((i * 71 + 19) % 997) / 997 * w, y = ((i * 47 + 7) % 991) / 991 * h;
      c.fillRect(x, y, .05, .05);
    }
    c.strokeStyle = '#697c58'; c.lineWidth = .07; c.strokeRect(.22, .2, w - .44, h - .4);
    terrainDirty = false;
  }
  function render() {
    if (!widthPx) return;
    if (terrainDirty) paintTerrain();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(terrain, 0, 0);
    const sx = canvas.width / (game.width + 2), sy = canvas.height / (game.height + 2);
    ctx.setTransform(sx, 0, 0, sy, sx, sy);
    if (queue.length) {
      let {x,y}=game.player;
      ctx.save(); ctx.strokeStyle='#846046bf'; ctx.lineWidth=.19; ctx.setLineDash([.36,.35]);
      ctx.beginPath(); ctx.moveTo(x+.5,y+.5);
      for(const d of queue){ const [dx,dy]=E.DIRECTIONS[d]; x+=dx; y+=dy; ctx.lineTo(x+.5,y+.5); }
      ctx.stroke(); ctx.restore();
    }
    if (flash && !reduced.matches && game.elapsed-flash.start<.78) {
      const age=(game.elapsed-flash.start)/.78;
      ctx.save(); ctx.translate(flash.x,flash.y); ctx.globalAlpha=1-age;
      for (let i=0;i<13;i++) {
        ctx.rotate(2.4); ctx.fillStyle=['#bf6938','#709557','#eeb954'][i%3];
        ctx.beginPath(); ctx.ellipse(1+age*(3+i%4),0,.36,.17,.45,0,7); ctx.fill();
      }
      ctx.restore();
    }
    if (game.trail.length) {
      ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = '#c05533'; ctx.lineWidth = .44;
      ctx.beginPath(); ctx.moveTo(game.anchor % game.width + .5, Math.floor(game.anchor / game.width) + .5);
      for (const cell of game.trail) ctx.lineTo(cell % game.width + .5, Math.floor(cell / game.width) + .5);
      ctx.stroke(); ctx.setLineDash([.14, .46]); ctx.strokeStyle = '#f3e4cb'; ctx.lineWidth = .07; ctx.stroke(); ctx.setLineDash([]);
    }
    game.enemies.forEach((e, i) => {
      ctx.save(); ctx.translate(e.x, e.y); const sway=reduced.matches || game.frost ? 0 : Math.sin(game.elapsed*4+i);
      if (game.frost>0) {
        ctx.strokeStyle='#47869b'; ctx.lineWidth=.12; ctx.fillStyle='#bbdfe8b0';
        ctx.beginPath(); ctx.arc(0,0,1.42,0,7); ctx.fill(); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(e.vx*1.05,e.vy*1.05); ctx.lineTo(e.vx*1.55,e.vy*1.55);
        ctx.lineWidth=.16; ctx.strokeStyle=i%2?'#86516e':'#40667a'; ctx.stroke();
      }
      ctx.rotate(e.vx*.12+sway*.08); ctx.scale(1-.045*sway,1+.045*sway);
      // Keep hazards legible when the complete board fits a short phone screen.
      const blotScale = Math.max(1.53, 17 / (widthPx / (game.width + 2) * 1.52));
      ctx.scale(blotScale, blotScale);
      const stain = sketches[i % 2 ? 'ink-plum' : 'ink-blue'];
      if (stain?.naturalWidth) {
        ctx.drawImage(stain, -.76, -.72, 1.52, 1.44);
        ctx.fillStyle='#fffbe4';
        for(const side of [-1,1]) {
          ctx.beginPath(); ctx.ellipse((i%2 ? .13 : .09)+side*.1+e.vx*.019,(i%2?0:.11)+.018*e.vy,.042,.068,0,0,7); ctx.fill();
        }
        ctx.restore(); return;
      }
      ctx.beginPath();
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8, r = k % 2 ? .43 : .58;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fillStyle = ['#4e7288', '#596571', '#786480'][i % 3]; ctx.fill();
      ctx.strokeStyle = '#4a5e68'; ctx.lineWidth = .06; ctx.stroke();
      ctx.strokeStyle = '#c2d3ce80'; ctx.lineWidth = .035;
      ctx.beginPath(); ctx.moveTo(-.32,.24); ctx.quadraticCurveTo(-.13,.44,.18,.32); ctx.stroke();
      ctx.fillStyle = '#fffef7'; ctx.beginPath(); ctx.arc(-.15, -.06, .095, 0, Math.PI * 2); ctx.arc(.14, -.06, .095, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    const px = game.player.x + .5, py = game.player.y + .5;
    ctx.save(); ctx.translate(px, py);
    // The point stays on the exact cell. Angle the barrel inward at the paper edges.
    const unit = widthPx / (game.width + 2);
    const drawing = game.armed || game.trail.length > 0;
    const ink = drawing ? '#b54c2a' : '#526938';
    const radius = Math.max(.5, 4 / unit);
    ctx.lineWidth = Math.max(.12, 1.25 / unit);
    ctx.strokeStyle = ink; ctx.fillStyle = '#fffce7';
    ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();ctx.stroke();
    const length = Math.max(3.15, 24 / unit);
    const dx = game.width - px < length ? -1 : 1;
    const dy = py < length ? 1 : -1;
    if (drawing) {
      ctx.strokeStyle='#bf5734'; ctx.lineWidth=.13; ctx.beginPath();
      ctx.arc(0,0,radius+.29,0,7); ctx.stroke();
    }
    ctx.scale(dx * length / 24, -dy * length / 24);
    if (sketches.pencil?.naturalWidth && !drawing) {
      ctx.drawImage(sketches.pencil, 0, -22, 20.5, 22);
      ctx.restore();
      return;
    }
    ctx.rotate(.57);
    ctx.lineJoin = 'round';ctx.lineWidth = 1.15;
    ctx.strokeStyle = '#695035';
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-3.6,-6);ctx.lineTo(3.6,-6);ctx.closePath();
    ctx.fillStyle='#f4d59c';ctx.fill();ctx.stroke();
    ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(0,.4);ctx.lineTo(-1.8,-3);ctx.lineTo(1.8,-3);ctx.fill();
    ctx.fillStyle=drawing?'#ed9862':'#b5c867';ctx.fillRect(-3.5,-19,7,13);ctx.strokeRect(-3.5,-19,7,13);
    ctx.fillStyle='#fff6ad';ctx.fillRect(-2,-18,1.4,11);
    ctx.fillStyle='#61472755';ctx.fillRect(1.2,-18,1.6,11);
    ctx.beginPath();ctx.moveTo(-3.5,-21);ctx.quadraticCurveTo(-4,-27,3.3,-24);
    ctx.lineTo(3.5,-21);ctx.closePath();ctx.fillStyle='#db826f';ctx.fill();ctx.stroke();
    ctx.fillStyle='#f7e2af';ctx.fillRect(-3.8,-21,7.6,2.6);ctx.strokeRect(-3.8,-21,7.6,2.6);
    ctx.restore();
  }


  // A touch is mapped to a cell in the same coordinate system used by render().
  // Travel on paint follows a shortest safe path. In the blank, route the long
  // axis first. Further waypoints replace the remaining guide, never the trail.
  function cellAt(e) {
    const r=canvas.getBoundingClientRect();
    const coord=(d,size,n)=>Math.min(n-1,Math.max(0,Math.floor((d-1)/(size-2)*(n+2))-1));
    return {x:coord(e.clientX-r.x,r.width,game.width),y:coord(e.clientY-r.y,r.height,game.height)};
  }
  function safeRoute(goal) {
    const start=game.anchor, todo=[start], parent=new Map([[start,null]]);
    const w=game.width, mask=E.layout(game).mask;
    for (let i=0;i<todo.length;i++) {
      const from=todo[i];
      if (from===goal) {
        const list=[];
        for (let j=goal;j!==start;) { const [p,d]=parent.get(j); list.push(d); j=p; }
        return list.reverse();
      }
      for (const [d,[dx,dy]] of Object.entries(E.DIRECTIONS)) {
        const x=from%w+dx, cell=from+dy*w+dx;
        if (x>=0 && x<w && game.cells[cell] && mask[cell]!==1 && !parent.has(cell)) {
          todo.push(cell); parent.set(cell,[from,d]);
        }
      }
    }
    return null;
  }
  function aim(p,finish) {
    const w=game.width, mask=E.layout(game).mask;
    let {x,y}=p;
    const dx=x-game.player.x, dy=y-game.player.y;
    if (!dx && !dy) { queue=[]; return; }
    const horizontal=Math.abs(dx)>=Math.abs(dy);
    const precise = !game.armed && game.cells[y*w+x];
    if (!precise && horizontal && Math.abs(dx)>3 && Math.abs(dy)<=1) y=game.player.y;
    if (!precise && !horizontal && Math.abs(dy)>3 && Math.abs(dx)<=1) x=game.player.x;
    let cell=y*w+x;
    if (finish && !game.cells[cell]) {
      const sx=Math.sign(dx), sy=Math.sign(dy);
      for (const [a,b] of (horizontal?[[sx,0],[0,sy]]:[[0,sy],[sx,0]])) {
        const next=cell+a+w*b;
        if (game.cells[next] && mask[next]!==1) { cell=next; x+=a; y+=b; break; }
      }
    }
    if (!game.armed && game.cells[cell] && mask[cell]!==1) {
      const path=safeRoute(cell);
      if (path) { queue=path; return; }
    }
    if (!game.armed && mask[cell]===1) { queue=[]; notice(t('blocked')); return; }
    if (!game.armed) arm();
    const across=Array(Math.abs(x-game.player.x)).fill(dx>0?'right':'left');
    const vertical=Array(Math.abs(y-game.player.y)).fill(dy>0?'down':'up');
    queue=horizontal?across.concat(vertical):vertical.concat(across);
  }
  canvas.addEventListener('pointerdown',e=>{
    if (paused || replay || e.button>0 || !e.isPrimary) return;
    e.preventDefault(); releaseInput(); canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId, ...cellAt(e)}; aim(drag,false); render();
  });
  canvas.addEventListener('pointermove',e=>{
    if (drag?.id!==e.pointerId) return;
    const p=cellAt(e);
    if (drag.x===p.x && drag.y===p.y) return;
    Object.assign(drag,p); aim(p,false);
  });
  canvas.addEventListener('pointerup',e=>{
    if (drag?.id===e.pointerId) { aim(cellAt(e),true); drag=null; }
  });
  for (const type of ['lostpointercapture','pointercancel']) canvas.addEventListener(type,e=>{
    if (drag?.id===e.pointerId) releaseInput();
  });
  $('draw').addEventListener('click',()=>{ queue=[]; arm(); });
  $('chill').addEventListener('click',chill);
  $('toggle').onclick=toggleWatch; $('rate').onclick=()=>{replay.speed=replay.speed===4?1:replay.speed*2; updateUI();};
  $('exit').onclick=endWatch;
  $('pause').onclick=()=>showDialog('pause');
  $('help').onclick=()=>showHelp(started?'':'welcome');
  $('restart').onclick=()=>askRestart();
  function point(dir) {
    pointerDirection=dir; moveTimer=0;
    document.querySelectorAll('.dir').forEach(b=>b.classList.toggle('is-held',b.dataset.dir===dir));
    if (dir) { moveOnce(dir,true); render(); }
  }
  document.querySelectorAll('[data-dir]').forEach(b=>{
    b.addEventListener('pointerdown',e=>{
      if (paused || replay || e.button>0 || !e.isPrimary) return;
      e.preventDefault(); releaseInput(); pointerId=e.pointerId;
      b.setPointerCapture(e.pointerId); point(b.dataset.dir);
    });
    b.addEventListener('pointermove',e=>{
      if (e.pointerId!==pointerId) return;
      const node=document.elementFromPoint(e.clientX,e.clientY);
      const dir=node?.dataset.dir || '';
      if (dir!==pointerDirection) point(dir);
    });
    const end=e=>{if (e.pointerId===pointerId) releaseInput();};
    for (const type of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(type,end);
    b.addEventListener('click',e=>{if (!e.detail) moveOnce(b.dataset.dir,true);});
  });
  window.addEventListener('keydown',e=>{
    if (modal.open || (!started && !replay) || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.target.closest?.('input,select,textarea') || (e.key === ' ' && e.target.closest?.('button,a'))) return;
    const key=e.key.length===1?e.key.toLowerCase():e.key;
    if (replay) {
      if (key==='Escape') { e.preventDefault(); endWatch(); }
      else if (key===' ' && !e.repeat) { e.preventDefault(); toggleWatch(); }
      return;
    }
    if (Object.hasOwn(keyDirections,key)) {
      e.preventDefault();
      if (!heldKeys.has(key)) {
        const prev=direction();
        queue=[]; heldKeys.set(key,keyDirections[key]); moveTimer=0;
        moveOnce(keyDirections[key],!!prev); render();
      }
    } else if (!e.repeat && [' ','p','Escape','r','f'].includes(key)) {
      e.preventDefault();
      if (key===' ') { queue=[]; arm(); }
      else if (key==='r') askRestart();
      else if (key==='f') chill();
      else showDialog('pause');
    }
  });
  window.addEventListener('keyup',e=>{
    const key=e.key.length===1?e.key.toLowerCase():e.key;
    if (heldKeys.get(key)===direction()) heldKeys.clear(); else heldKeys.delete(key);
  });
  modal.addEventListener('cancel',e=>{
    e.preventDefault();
    if (modalKind==='pause') run();
    else if (modalKind==='help') back(helpReturn);
    else if (modalKind==='confirm') back(confirmReturn);
    else if (modalKind==='replace') home();
    else if (modalKind==='shelf') back(shelfFrom);
  });
  function suspend() {
    if (replay) { replay.stop=true; updateUI(); }
    else if (started && !paused) showDialog('pause');
    else releaseInput();
  }
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) suspend(); });
  window.addEventListener('pagehide',save);
  document.querySelectorAll('a[href]').forEach(link=>link.addEventListener('click',save));
  window.BooplandDay?.onChange(()=>{
    updateUI();
    if (modal.open && (modalKind==='welcome' || modalKind==='pause' || modalKind==='shelf' && group===5)) populateDialog();
  });
  window.addEventListener('boopland:languagechange',()=>{
    feedback=null; announce(''); updateUI(); if (modal.open) populateDialog(); resize();
  });
  saved=readSave(SAVE_KEY); daySave=readSave(DAILY); readAlbum();
  if (saved) { game=saved.game; records=saved.records; }
  updateUI(); new ResizeObserver(resize).observe($('stage'));
  resize(); showDialog('welcome');
})();
