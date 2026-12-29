(() => {
  'use strict';
  // The shared loader owns retries after a failed dependency.
  if (!window.ParcelGame || !window.BooplandI18n) return;
  const { SortingGame, DESTINATIONS, LEVELS, TAGS, GOLD, FAST, EXIT, dayKey } = window.ParcelGame;
  const i18n = window.BooplandI18n;
  const t = (key, values) => i18n.t('parcelSorter.' + key, values);
  const $ = sel => document.querySelector(sel);
  const card = $('#welcomeCard'), scene = $('#scene'), pause = $('#pauseButton'), game = new SortingGame();
  const station = i => t('station'+i);
  const glyph = name => '<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const nodes = new Map();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const SAVE = 'boopland-parcel-sorter-best';
  const thresholds = [0, 1, 4, 8, 13, 18];
  let temporary = false, saved = read(), mode = 'easy', level = Math.max(0,saved.stars.findIndex(n=>!n));
  let tag = 'mix', date = dayKey(), record, promoted, drag, sound = false, audio, feedbackTimer;
  let prev, frameId, trackCount, width, size, hintId, ticketKey = '';
  function count(n) { return Number.isSafeInteger(n) && n >= 0 && n < 1e7 ? n : 0; }
  if (window.BooplandFeed) { mode = 'route'; level = window.BooplandFeed.pick(LEVELS.length); }
  function read() {
    let data;
    try { data = JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(SAVE)); }
    catch (error) { if (!(error instanceof SyntaxError)) temporary = true; }
    const list = (field, max) => LEVELS.map((_,i) => {
      const value = count(data?.[field]?.[i]);
      return value <= max ? value : 0;
    });
    const stars = list('stars',7).map(n=>n&1?n:0);
    const days = {};
    for (const [d,n] of Object.entries(data?.days || {})) if (/^\d{8}$/.test(d)) days[d] = count(n);
    return { easy:count(data?.easy), rush:count(data?.rush), stars, scores:list('scores',99999), days };
  }
  function total() { return saved.stars.reduce((n,m) => n + (m&1) + ((m&2)>>1) + (m>>2),0); }
  const rank = () => thresholds.filter(x=>x<=total()).length-1;
  const stars = mask => [1,2,4].map(i=>mask&i?'★':'☆').join('');
  function best() {
    return mode==='route' ? saved.scores[level] : mode==='daily' ? saved.days[date] || 0 : saved[mode] || 0;
  }
  function save() {
    if (game.training) return;
    const fresh = read();
    for (const key of ['easy','rush']) saved[key] = Math.max(fresh[key],saved[key]);
    LEVELS.forEach((_,i)=>{
      saved.stars[i] |= fresh.stars[i];
      saved.scores[i] = Math.max(saved.scores[i],fresh.scores[i]);
    });
    for (const d in fresh.days) saved.days[d] = Math.max(saved.days[d]||0,fresh.days[d]);
    const before = rank();
    record = game.score > best();
    const n = Math.max(best(),game.score);
    if (game.classic) saved[mode] = n;
    else if (mode==='daily') {
      saved.days[date] = n;
      for (const d of Object.keys(saved.days).sort().slice(0,-7)) delete saved.days[d];
    } else {
      saved.stars[level] |= game.medals;
      saved.scores[level] = n;
      promoted = rank() > before;
    }
    try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(SAVE,JSON.stringify(saved)); temporary = false; }
    catch { temporary = true; }
  }
  function el(type, text='', cls='', parent) {
    const node = document.createElement(type);
    node.textContent = text;
    node.className = cls;
    parent?.append(node);
    return node;
  }
  function btn(parent,text,handler,cls='secondary-button',id) {
    const b = el('button',text,cls,parent);
    if (id) b.id = id;
    b.onclick = handler;
    return b;
  }
  function choice(parent, text, active, action, id) {
    const b = btn(parent,text,()=>{ action(); menu(); $('#'+id)?.focus({preventScroll:true}); },'mode',id);
    b.setAttribute('aria-pressed',active);
    return b;
  }
  function title(parent,text) { el('h2',text,'',parent).id = 'overlayTitle'; }
  function objective(c) { return t(c.task)+' '+c.goal; }
  function routeName() { return mode==='daily' ? t('daily')+' · '+date : '0'+(level+1)+' · '+t('level'+level); }
  function menu() {
    game.reset(mode,{level,day:date,tag});
    setScreen();
    const art = el('div','','hero',card);
    title(art,t('welcome'));
    const picture = el('img','','stock',art);
    picture.src = 'cover-art-v2.webp';
    picture.alt = '';
    el('p',t('beltTip'),'intro',art);
    const choices = el('div','','choices',card);
    const tabs = el('nav','','tabs',choices);
    for (const m of ['classic','route','daily','practice']) {
      choice(tabs,t(m),m===mode || (m==='classic' && game.classic),()=>{
        mode = m==='classic'?'easy':m;
        date = dayKey();
      },'tab-'+m);
    }
    const panel = el('div','','plan',choices);
    if (game.classic) {
      const group = el('div','','mode-options',panel);
      for (const m of ['easy','rush']) {
        const b = choice(group,'',mode===m,()=>{mode=m;},m);
        b.innerHTML = glyph(m==='easy'?'leaf':'sun');
        el('b',t(m),'',b);
        el('small',t('seconds',{n:m==='easy'?90:60}),'',b);
      }
      el('p',t(mode==='rush'?'flipTip':'plainTip'),'brief',panel);
    } else if (game.training) {
      const group = el('div','','tag-options',panel);
      for (const key of ['mix',...Object.keys(TAGS)]) {
        const b = choice(group,'',tag===key,()=>{tag=key;},'tag-'+key);
        el('b',TAGS[key] || (key==='mix'?'✳':'='),'',b);
        el('small',t(key),'',b);
      }
      el('p',t(tag==='mix'?'practiceTip':tag+'Tip'),'brief',panel);
    } else {
      const c = game.config;
      if (mode==='route') {
        const group = el('div','','levels',panel);
        LEVELS.forEach((_,i)=>{
          const b = choice(group,'0'+(i+1),level===i,()=>{level=i;},'level-'+i);
          el('small',stars(saved.stars[i]),'',b);
        });
      } else {
        const weeks = el('div','','days',panel);
        for (let i=6;i>=0;i--) {
          const d = new Date();
          d.setDate(d.getDate()-i);
          const stamp = dayKey(d);
          const cell = el('div',String(stamp).slice(-2),stamp===date?'today':'',weeks);
          el('small',String(saved.days[stamp]??'·'),'',cell);
        }
      }
      el('b',routeName()+'   '+c.waves.length+' × 3','route-name',panel);
      el('p',t('routeTip'),'brief',panel);
      el('div','★ '+t('quota')+' '+c.quota+'   ★ '+t('allChain')+'   ★ '+objective(c),'goals',panel);
    }
    const footer = el('div','','plan-bottom',choices);
    if (mode==='route') {
      const r = rank();
      btn(footer,t('rank'+r)+' · ★ '+total()+'/'+(thresholds[r+1]||18),career,'rank','rank');
    } else el('span',game.training?'6 × ∞':t('best',{n:best()}),'mode-best',footer);
    btn(footer,t('start'),()=>start(),'primary-button','start');
    if (temporary) el('small',t('memory'),'memory',choices);
  }
  function career() {
    card.className = 'welcome-card career';
    card.replaceChildren();
    title(card,t('goals')+' · ★ '+total()+'/18');
    const grid = el('div','','ranks',card);
    thresholds.forEach((n,i)=>el('div',(rank()>=i?'✓ ':'')+t('rank'+i)+' · ★ '+n,rank()>=i?'done':'',grid));
    el('p',t('quota')+' → ★   ·   '+t('allChain')+' → ★   ·   '+objective(LEVELS[level])+' → ★','',card);
    btn(card,t('gotIt'),()=>{menu();$('#rank').focus();},'primary-button').focus();
  }
  function setScreen() {
    const active = game.status==='running';
    if (!active) document.querySelectorAll('.flight').forEach(f=>f.remove());
    $('#stageOverlay').hidden = active;
    for (const part of [$('.station'),$('.stats-row'),pause]) part.hidden = !active;
    document.body.className = active?'running '+(game.classic?'classic':game.training?'training':'challenge'):'';
    card.className = active?'welcome-card':'welcome-card '+game.status;
    card.replaceChildren();
  }
  function overlay() {
    setScreen();
    const paused = game.status==='paused';
    const summary = el('div','','summary',card);
    const name = paused?'paused':game.reason==='lives'?'exhausted':game.classic?'finished':
      game.training?'trained':game.reason==='clear'?'clear':'short';
    const sub = game.challenge ? routeName() : t(game.mode);
    el('small',sub+'  ·  '+(game.training?t('wrongBin')+' '+game.errors:t('best',{n:best()})),'',summary);
    title(summary,t(name));
    el('div',String(game.score),'result-score',summary);
    el('p',t('summary',{n:game.delivered,combo:game.maxCombo}),'result-metrics',summary);
    if (promoted || record || temporary) el('b',[promoted?t('up')+' · '+t('rank'+rank()):'',record?t('newBest'):'',temporary?t('memory'):''].filter(Boolean).join(' · '),'record',summary);
    const sheet = el('div','','sheet',card);
    const info = el('div','','details',sheet);
    if (game.challenge) {
      const c = game.config;
      el('b',(paused?t('wave')+' '+game.wave+'/'+game.plan.length:stars(game.medals))+' · '+t('quota')+' '+game.delivered+'/'+c.quota,'',info);
      el('p',t('chain')+' '+game.chains+'/'+game.plan.length+' · '+t(c.task)+' '+game[c.task]+'/'+c.goal,'',info);
      if (paused) el('p',t('chainTip'),'brief',info);
    } else if (paused) el('p',t('pausedText'),'',info);
    else el('p',t('late')+' × '+game.late+'  ·  '+t('review')+' '+game.errors,'',info);
    if (!paused && game.log.length) {
      const log = el('div','','log',info);
      el('b',t('review'),'',log);
      for (const {parcel:p,destination:d,type} of game.log) {
        const reason = type==='missed'?t('lost'):'× '+station(d);
        const row = el('div','','miss',log);
        el('span','#'+p.id+' '+station(p.label)+' '+marker(p),'',row);
        el('span',reason,'bad',row);
        el('b','→ '+station(p.destination),'',row);
      }
    }
    const actions = el('div','','actions',sheet);
    const goNext = mode==='route' && game.medals && level<LEVELS.length-1;
    if (paused) btn(actions,t('resume'),togglePause,'primary-button','resume');
    if (goNext) btn(actions,t('next'),()=>{level++;menu();$('#start').focus();},'primary-button','next');
    btn(actions,t(paused?'again':'replay'),()=>start(game.options.drill),paused||goNext?'secondary-button':'primary-button','replay');
    if (!paused && game.log.length) btn(actions,t('retryErrors'),()=>start(game.log.map(e=>e.parcel)),'secondary-button','retryErrors');
    btn(actions,t('change'),()=>{date=dayKey();menu();$('#start').focus();},'secondary-button','change');
    actions.firstChild.focus({preventScroll:true});
  }
  function marker(p) { return p.redirected?TAGS.plus:p.stamped?'✓ +1':TAGS[p.tag]; }
  const beforeLine = p => p?.tag==='flip' && !p.redirected;
  // If the last delivery changes the screen, a compatibility click can land
  // on a newly revealed replay/change button under the finger.
  document.addEventListener('touchend',e=>{
    if (e.target.closest('.destination,.parcel') && e.cancelable) e.preventDefault();
  },{passive:false,capture:true});
  const bins = DESTINATIONS.map(({icon,color},i)=>{
    let press;
    const b = btn($('.destinations'),'',e=>{
      if (drag || e.pointerType==='touch' || (e.detail && e.sourceCapabilities?.firesTouchEvents)) return;
      send(i);
    },'destination '+color);
    // Touch browsers may swallow the first synthetic click after a drag.
    // Commit on release to the same bin and the same selected parcel.
    b.addEventListener('pointerdown',e=>{
      if (e.pointerType!=='touch' || !e.isPrimary || drag) return;
      press = {pointer:e.pointerId,id:game.selected,early:beforeLine(game.current)};
      e.preventDefault();
    });
    b.addEventListener('pointercancel',()=>{press=null;});
    b.addEventListener('pointerup',e=>{
      if (press?.pointer!==e.pointerId) return;
      const {id,early} = press;
      press = null;
      if (!drag && game.selected===id && binAt(e)===b) send(i,id,early);
    });
    b.dataset.destination = i;
    b.dataset.i18nLabel = 'parcelSorter.bin'+i;
    b.innerHTML = '<span class="slot"></span><span class="bin-front">'+glyph(icon)+'<b data-i18n="parcelSorter.station'+i+'"></b><kbd>'+(i+1)+'</kbd></span>';
    return b;
  });
  i18n.apply();
  function makeParcel(p) {
    const b = el('button','','parcel '+DESTINATIONS[p.label].color,$('#parcels'));
    b.dataset.id = p.id;
    b.dataset.tag = p.tag;
    b.innerHTML = '<span class="shipping-label">'+glyph(DESTINATIONS[p.label].icon)+'<i>'+(p.label+1)+'</i><b></b></span><span class="tag"></span><span class="marker"></span>';
    b.addEventListener('pointerdown',e=>{
      if (drag || !e.isPrimary || e.button || game.status!=='running') return;
      b.setPointerCapture(e.pointerId);
      drag = {id:p.id, pointer:e.pointerId, x:e.clientX, y:e.clientY, early:beforeLine(p)};
      game.select(p.id);
      render();
    });
    b.onclick = ()=>{game.select(p.id);render();};
    nodes.set(p.id,b);
    return b;
  }
  function position() {
    const low = game.classic?-.1:0;
    const span = width-size-18;
    const offset = x => 9+(x-low)*span/(EXIT-low);
    for (const p of game.parcels) {
      const b = nodes.get(p.id);
      b.style.transform = 'translate3d('+offset(p.x)+'px,0,0)';
      b.classList.toggle('gold',p.x>=GOLD);
      if (p.tag==='fast' && !game.training) {
        b.classList.toggle('lit',p.x<FAST);
        b.style.setProperty('--charge', Math.max(0,(FAST-p.x)/(FAST-p.origin)));
      }
      b.classList.toggle('danger',p.x>=.96);
    }
    const seconds = Math.ceil(game.remaining);
    const time = game.training?'∞':game.challenge?Math.ceil(game.remaining*10)/10+'s':
      String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
    if ($('#time').textContent!==time) $('#time').textContent = time;
    $('#time').classList.toggle('bad',!game.training && seconds<=(game.challenge?3:15));
    if (game.classic && !game.parcels.length) {
      const interval = game.config.interval/(1+(1-game.remaining/game.config.duration)*.4);
      const wait = Math.ceil(interval-game.spawnClock);
      const value = wait>=game.remaining?t('running'):t('waiting')+' · '+wait;
      if ($('#guide').textContent!==value) $('#guide').textContent = value;
    }
  }
  function layout() {
    if (game.status!=='running') return;
    clearDrag();
    width = scene.clientWidth;
    trackCount = width<492 && scene.clientHeight>158 && !game.training ? 2 : 1;
    // Same-track spacing is about .18 in classic shifts and .20 in trios.
    // Leave space for the label corner, focus outline and both end stops.
    const max = game.training ? .32 : trackCount===2
      ? (game.classic ? .19 : .222) : (game.classic ? .113 : .135);
    size = Math.floor(Math.min(142, width*max, (scene.clientHeight/trackCount-21)*1.06));
    size = Math.max(44,size);
    scene.style.setProperty('--box',size+'px');
    const lead = game.classic ? .1 : 0;
    scene.style.setProperty('--gold',(9+size/2+(GOLD+lead)*(width-size-18)/(EXIT+lead))+'px');
    $('#tracks').replaceChildren();
    for (let i=0;i<trackCount;i++) {
      const track = el('div','','track',$('#tracks'));
      track.innerHTML = '<div class="belt"><i></i></div><span class="zone">+5</span>';
    }
    render();
  }
  function render() {
    if (game.status!=='running') return;
    $('#score').textContent = String(game.score).padStart(3,'0');
    $('#combo').textContent = game.combo;
    $('#multiplier').textContent = '×'+game.multiplier;
    $('#timerLabel').textContent = t(game.challenge?'wave':'time')+(game.challenge?' '+game.wave+'/'+game.plan.length:'');
    $('#lifeLabel').textContent = t(game.training?'wrongBin':'lives');
    $('#lives').innerHTML = game.training?String(game.errors):Array.from({length:5},(_,i)=>'<svg class="'+(i>=game.lives?'empty':'')+'"><use href="#i-heart"/></svg>').join('');
    $('#lives').setAttribute('aria-label',game.training?t('wrongBin')+' '+game.errors:t('livesLabel',{n:game.lives}));
    $('#deliveredLabel').textContent = game.challenge?t('quota')+' '+game.delivered+'/'+game.config.quota:t('delivered',{n:game.delivered});
    $('#objective').textContent = game.challenge?t(game.config.task)+' '+game[game.config.task]+'/'+game.config.goal:game.training?game.wave+'/'+game.plan.length:t('late')+' × '+game.late;
    $('#bestLabel').textContent = game.training?t('practice'):t('best',{n:best()});
    for (const [id,node] of nodes) if (!game.parcels.some(p=>p.id===id)) {
      node.remove();
      nodes.delete(id);
    }
    for (const p of game.parcels) {
      const b = nodes.get(p.id) || makeParcel(p);
      b.querySelector('b').textContent = station(p.label);
      b.querySelector('.tag').textContent = marker(p);
      b.classList.toggle('selected',game.selected===p.id);
      b.classList.toggle('stamped',p.stamped);
      b.setAttribute('aria-pressed',p.id===game.selected);
      b.setAttribute('aria-label',t('parcelLabel',{id:p.id,name:station(p.label)})+' '+t(p.redirected?'plus':p.stamped?'stamp':p.tag));
      b.style.top = (trackCount===2?(p.id%2?25:75):50)+'%';
    }
    bins.forEach((b,i)=>{
      b.disabled = !game.current;
      b.classList.toggle('hint',game.training && hintId===game.selected && i===game.current?.destination);
    });
    $('#routeBar').hidden = !game.challenge;
    if (game.challenge) {
      const key = [game.wave,game.link,game.broken,i18n.language].join('/');
      if (ticketKey!==key) {
        ticketKey = key;
        const ticket = $('#ticket');
        ticket.replaceChildren();
        el('small',t(game.broken?'break':'order'),'',ticket);
        game.order.forEach((index,n)=>{
          const step = el('span','','step '+DESTINATIONS[index].color,ticket);
          step.innerHTML = glyph(DESTINATIONS[index].icon)+(n<game.link?'✓':(index+1));
          step.classList.toggle('active',!game.broken && n===game.link);
          step.classList.toggle('done',n<game.link);
          step.title = station(index);
        });
      }
      $('#cash').disabled = !game.pot;
      $('#cash').textContent = t('cash')+' +'+game.pot;
      if (game.pot) el('small','✓ '+(game.pot+(game.stake+1)*30)+'  /  × 0','risk',$('#cash'));
    }
    updateGuide();
    position();
  }
  function updateGuide() {
    const p = game.current;
    const held = p && drag?.id===p.id && drag.early && p.redirected;
    $('#guide').textContent = p ? t(held?'plainTip':p.redirected?'plusTip':p.stamped?'stamp':p.tag==='plain' && game.challenge?'chainTip':p.tag+'Tip') : '';
    if (p && game.training) $('#guide').textContent += '  ·  '+station(p.label)+' → '+station(p.destination);
  }
  function start(drill) {
    clearDrag();
    cancelAnimationFrame(frameId);
    hintId = null;
    record = promoted = false;
    ticketKey = '';
    if (game.status==='ready') date = dayKey();
    game.reset(drill?'practice':mode,{level,day:date,tag,drill});
    game.start();
    nodes.clear();
    $('#parcels').replaceChildren();
    setScreen();
    flash('');
    layout();
    pause.focus({preventScroll:true});
    tone('start');
    runBelt();
  }
  function runBelt() {
    // Training has no clock or moving parcels. Inputs and resize repaint it directly.
    if (game.training) return;
    prev = performance.now();
    frameId = requestAnimationFrame(frame);
  }
  function togglePause() {
    if (game.status==='running') {
      cancelAnimationFrame(frameId);
      clearDrag();
      game.pause();
      overlay();
    } else if (game.status==='paused') {
      game.resume();
      setScreen();
      layout();
      pause.focus({preventScroll:true});
      runBelt();
    }
  }
  function flash(message,bad=false) {
    const div = $('#feedback');
    clearTimeout(feedbackTimer);
    div.classList.toggle('bad',bad);
    div.textContent = message || t(game.challenge?'routeTip':game.training?'practice':'beltTip');
    const bird = $('.bird');
    bird.classList.remove('cheer','oops');
    if (message) {
      void bird.clientWidth;
      bird.classList.add(bad?'oops':'cheer');
      feedbackTimer = setTimeout(()=>flash(''),1900);
    }
  }
  function animate(event) {
    const bin = bins[event.destination];
    const b = nodes.get(event.parcel.id);
    if (!bin || !b || motion.matches) return;
    const failed = event.type==='wrong';
    bin.animate(failed?[{translate:'0'},{translate:'-4px'},{translate:'5px'},{translate:'0'}]:
      [{translate:'0'},{translate:'0 5px'},{translate:'0'}],{duration:250});
    if (event.type!=='correct') {
      b.animate([{scale:1},{scale:.83,rotate:'-5deg'},{scale:1}],{duration:220});
      return;
    }
    const r = (drag?.ghost || b).getBoundingClientRect(), to = bin.getBoundingClientRect();
    const f = b.cloneNode(true);
    f.removeAttribute('data-id');
    f.classList.remove('selected');
    f.classList.add('flight');
    f.setAttribute('aria-hidden','true');
    f.tabIndex = -1;
    f.style.cssText = '--box:'+size+'px;left:'+r.left+'px;top:'+r.top+'px';
    // Let the next batch stay legible above parcels already in flight.
    scene.append(f);
    const x = to.x+to.width/2-r.x-r.width/2, y = to.y-r.y-r.height/2+12;
    const a = f.animate([{transform:'none'},{offset:.44,transform:'translate('+x*.48+'px,'+(y*.38-26)+'px) rotate(-9deg) scale(.89)'},
      {transform:'translate('+x+'px,'+y+'px) rotate(5deg) scale(.23)',opacity:.2}],{duration:300,easing:'ease-in'});
    a.onfinish = a.oncancel = ()=>f.remove();
  }
  function events() {
    const messages = [];
    let bad = false;
    for (const e of game.takeEvents()) {
      if (e.type==='redirect') continue; // render() updates the tag without interrupting an active drag.
      if (e.type==='finished') {
        clearDrag();
        save();
        cancelAnimationFrame(frameId);
        overlay();
        tone('end');
        return;
      }
      if (e.type==='break') {
        if (!bad || e.points) messages.push(t('break')+(e.points?' −'+e.points:''));
        bad = true;
      } else if (e.type==='chain' || e.type==='cash') {
        messages.push(t(e.type)+' +'+e.points);
      } else {
        animate(e);
        if (drag?.id===e.parcel.id) clearDrag();
        if (e.type==='correct') {
          tone('correct');
          messages.push((e.express?'ϟ ':e.late?'★ ':'✓ ')+station(e.destination)+' +'+e.points+(e.combo%5===0?' · '+t('streak',{n:e.combo,m:game.multiplier}):''));
        } else if (e.type==='stamp') {
          tone('correct');
          messages.push(t('stamp'));
        } else {
          bad = true;
          tone('wrong');
          hintId = e.parcel.id;
          messages.push(t(e.type==='wrong'?'wrongBin':'lost')+' → '+station(e.parcel.destination)+(game.training?'':'  −1 ♥'));
        }
      }
    }
    if (messages.length) flash(messages.join(' · '),bad);
  }
  function send(dest,id,early) {
    if (game.sort(dest,id,early)) {
      hintId = null;
      events();
      render();
    }
  }
  function cash() { if (game.cash()) { events();render(); } }
  function clearDrag() {
    if (drag) {
      drag.ghost?.remove();
      const b = nodes.get(drag.id);
      if (b) b.style.opacity = '';
      drag = null;
      if (game.status==='running') updateGuide();
    }
    bins.forEach(bin=>bin.classList.remove('drag-over'));
  }
  const binAt = e => document.elementFromPoint(e.clientX,e.clientY)?.closest('.destination');
  document.addEventListener('pointermove',e=>{
    if (drag?.pointer!==e.pointerId || game.status!=='running') return;
    if (!drag.ghost && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6) {
      const b = nodes.get(drag.id);
      const f = drag.ghost = b.cloneNode(true);
      if (drag.early) f.querySelector('.tag').textContent = TAGS.flip;
      f.removeAttribute('data-id');
      f.classList.add('dragging');
      f.setAttribute('aria-hidden','true');
      f.tabIndex = -1;
      f.style.cssText = '--box:'+size+'px';
      document.body.append(f);
      b.style.opacity = '.35';
    }
    if (!drag.ghost) return;
    drag.ghost.style.left = e.clientX-size/2+'px';
    drag.ghost.style.top = e.clientY-size*.62+'px';
    const target = binAt(e);
    bins.forEach(b=>b.classList.toggle('drag-over',b===target));
  });
  document.addEventListener('pointerup',e=>{
    if (drag?.pointer!==e.pointerId) return;
    const {ghost,id} = drag;
    const bin = ghost && binAt(e);
    if (bin) send(Number(bin.dataset.destination),id,drag.early);
    clearDrag();
  });
  for (const type of ['pointercancel','lostpointercapture']) document.addEventListener(type,e=>{
    if (drag?.pointer===e.pointerId) clearDrag();
  });
  // A short paper thump, synthesized from filtered noise on demand.
  function tone(kind) {
    if (!sound) return;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state==='suspended') audio.resume().catch(()=>{});
      const data = audio.createBuffer(1,Math.round(audio.sampleRate*.105),audio.sampleRate);
      const samples = data.getChannelData(0);
      for (let i=0;i<samples.length;i++) samples[i] = .24*(Math.random()*2-1)*Math.exp(-7*i/samples.length);
      const source = audio.createBufferSource(), filter = audio.createBiquadFilter();
      source.buffer = data;
      filter.frequency.value = kind==='wrong'?470:kind==='correct'?2200:1150;
      source.connect(filter).connect(audio.destination);
      source.start();
    } catch { sound = false; updateSound(); }
  }
  function updateSound() {
    $('#soundButton').setAttribute('aria-pressed',sound);
    $('#soundButton').setAttribute('aria-label',t(sound?'soundOff':'soundOn'));
  }
  pause.onclick = togglePause;
  $('#cash').onclick = cash;
  $('#soundButton').onclick = ()=>{sound=!sound;updateSound();tone('correct');};
  $('#helpButton').onclick = ()=>{
    if (game.status==='running') togglePause();
    $('#helpDialog').showModal();
    $('.help-steps').scrollTop = game.challenge?$('.help-steps h3').offsetTop-70:0;
  };
  $('#closeHelp').onclick = $('#helpDone').onclick = ()=>$('#helpDialog').close();
  document.addEventListener('keydown',e=>{
    if ($('#helpDialog').open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code==='Space' && ['paused','running'].includes(game.status) || e.key==='Escape' && game.status==='running') {
      e.preventDefault();
      if (!e.repeat) togglePause();
      return;
    }
    if (game.status!=='running' || drag || e.repeat) return;
    if (['1','2','3'].includes(e.key)) {e.preventDefault();send(Number(e.key)-1);}
    if (e.code==='KeyB') cash();
    if (game.current && e.key.startsWith('Arrow')) {
      e.preventDefault();
      const list = game.parcels.slice().sort((a,b)=>a.x-b.x);
      const step = ['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
      game.select(list[(list.indexOf(game.current)+step+list.length)%list.length].id);
      render();
      nodes.get(game.selected).focus({preventScroll:true});
    }
  });
  function leave() {
    if (game.status==='running') togglePause();
    if (audio?.state==='running') audio.suspend().catch(()=>{});
  }
  window.addEventListener('blur',leave);
  window.addEventListener('pagehide',leave);
  document.addEventListener('freeze',leave);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();});
  window.BooplandDay?.onChange(() => {
    if (game.status==='ready' && mode==='daily' && !card.classList.contains('career')) {
      const focused=card.contains(document.activeElement)?document.activeElement.id:'';
      date=dayKey();
      menu();
      if(focused)document.getElementById(focused)?.focus();
    }
  });
  window.addEventListener('boopland:languagechange',()=>{
    updateSound();
    if (game.status==='running') {flash('');render();}
    else if (card.classList.contains('career')) career();
    else if (game.status==='ready') menu();
    else overlay();
  });
  new ResizeObserver(layout).observe(scene);
  function frame(now) {
    if (game.status!=='running') return;
    const before = game.nextId;
    game.tick((now-prev)/1000);
    prev = now;
    if (game.events.length || before!==game.nextId) {events();render();}
    else position();
    if (game.status==='running') frameId = requestAnimationFrame(frame);
  }
  menu();
  updateSound();
})();
