(() => {
  'use strict';
  if (!window.RicochetEngine || !window.KeepArt || !window.BooplandI18n || !window.RicochetStrings) return;
  const E = window.RicochetEngine, I = window.BooplandI18n, $ = id => document.getElementById(id);
  const t = (key, values) => I.t('ricochet.' + key, values);
  const SAVE_KEY = 'boopland-ricochet-delvers-v1';
  const dailyKey=SAVE_KEY+'-daily', bestKey=dailyKey+'-best';
  function today() {
    const d=new Date();
    return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
  }
  const pastDaily = () => state.day && state.day !== today();
  function dailyRecord(day) {
    try {
      const r=JSON.parse((window.BooplandStorage ?? localStorage).getItem(bestKey));
      if(r?.day===day && Number.isSafeInteger(r.score) && r.score>=0) return r.score;
    } catch {}
    return 0;
  }
  function continueRun(previous) {
    if (storageFailed) return play(previous);
    const daily = !!previous.day;
    try {
      const latest = E.restore(storage.getItem(daily ? dailyKey : SAVE_KEY));
      if (latest && (daily ? latest.day === today() : !latest.day)) return play(latest);
    } catch { return play(previous); }
    if (daily) { dailySave = null; setMode('daily'); }
    else { saved = null; state = E.createGame(726031); setMode('welcome'); }
  }
  function play(s) {
    modeStack.length=0; state=s; undo=null; input={moveX:0,moveY:0};
    if(state.phase==='ready') E.startWave(state);
    activePhase(); save();
  }
  function menu() {
    save(); modeStack.length=0;
    state=saved||E.createGame(726031); setMode('welcome');
  }
  function showDaily() {
    const date=today(), d=E.createDaily(date);
    if (!storageFailed) {
      try { dailySave=E.restore(storage.getItem(dailyKey)); } catch { storageFailed=true; }
    }
    const old=dailySave?.day===date ? dailySave : null;
    $('modal-title').textContent=t('daily')+' · '+date;
    const journey=el('div',null,'journey');
    for(let i=1;i<=4;i++) {
      d.wave=i;
      const mark=el('div');
      mark.append(icon('boss'+i),el('b',t('boss'+i)));
      journey.append(mark);
    }
    body.append(journey,el('p',t('dailyRule'),'lead'),el('p',t('best')+' '+dailyRecord(date)+' · '+t(d.inventory[3].type),'result-stats'));
    if(old) body.append(el('p',t('chapter',{n:old.wave})+' · '+t('score')+' '+old.journal.score,'muted'));
    actions.append(action(t('close'),closeAuxiliary,'','close'));
    if(old && old.phase!=='victory' && old.phase!=='defeat')
      actions.append(action(t('continue'),()=>continueRun(old),'primary','daily-continue'));
    else actions.append(action(t(old?'retry':'start'),()=>play(E.createDaily(date)),'primary','daily-start'));
  }
  function lastRow() { return state.journal.rows.at(-1); }
  function routeText() {
    if(E.terrain(state)==='court') return t('bankRule');
    const task=state.route ? t('risk') : t('collect');
    return t(E.terrain(state))+' · '+task+'  '+(state.route?(E.challenge(state)?'◇':'×'):Math.min(3,state.marks)+'/3');
  }
  function routeCards() {
    const grid=el('div',null,'routes');
    for (const side of [0,1]) {
      const kind=E.terrain(state,side), active=state.route===side;
      const tile=action('',()=>{if(E.setRoute(state,side)){save();setMode('forge');}},'route','route-'+side);
      tile.setAttribute('aria-pressed',String(active));
      const title=el('strong', (active?'✓ ':'')+t(kind));
      title.prepend(icon(kind));
      tile.append(title,el('small',t(kind+'Rule')),el('b',t(side?'risk':'collect')),
        el('small',(side && E.totalEssence(state)<32?t('extra'):'♥ +15')+' · '+t('score')+' +'+(side?400:200)));
      grid.append(tile);
    }
    body.append(grid);
  }
  function recap() {
    const j=state.journal;
    body.append(el('p',t('score')+' '+j.score+' · '+t('bestChain')+' ×'+j.best,'result-stats'),
      el('p',t('hits',{n:j.hits,b:j.banks,f:state.stats.fusions})+' · '+t('routesWon',{n:j.passes})),
      el('p',t('losses',{a:j.front,b:j.direct,c:j.ink}),'muted'));
    if(state.phase==='defeat') body.append(el('p',t(j.front>j.direct+j.ink?'frontTip':'moveTip'),'lead'));
    if(state.day) {
      const label = pastDaily() ? I.t('common.sessionOnly') : t('best')+' '+dailyRecord(state.day);
      body.append(el('p',t('daily')+' '+state.day+' · '+label));
    }
    for(const k of E.links(state.base)) body.append(el('p',t(k),'link-note'));
    const ledger=el('div',null,'ledger');
    for(const r of j.rows.slice().reverse()) {
      const row=el('div');
      const balls=el('span');
      for(const o of r.orbs) balls.append(orbDot(o));
      row.append(el('strong','#'+r.wave+' '+t(r.kind)+(r.passed?' ✓':r.clear?'':' ×')),balls,
        el('span','♥ '+r.hp),el('span',formatTime(r.ticks)));
      ledger.append(row);
    }
    body.append(ledger);
  }
  function fuseChoice(i) {
    const before=E.serialize(state);
    if(!E.fuse(state,i)) return;
    undo={before,i};
    save();setMode('forge');
  }
  function fusionReceipt() {
    const r=E.RECIPES[undo.i],out=state.inventory.find(o=>o.type===r.out);
    const line=el('div',null,'receipt');
    line.append(orbDot(r.a),el('span','+'),orbDot(r.b),el('span','→'),orbDot(r.out),
      el('strong',t(r.out)+' · '+t('essence',{n:out.mass})),action(t('undo'),()=>{
        const restored=E.restore(undo.before);
        if(restored) {restored.route=state.route;state=restored;undo=null;save();setMode('forge');}
      },'','undo'));
    body.append(line,el('p',t(r.out+'Desc'),'link-note'));
  }
  if (!window.BooplandProgress || !window.BooplandBook) return;
  const storage = window.BooplandBook();
  let dailySave=null,undo=null,storageFailed=false;
  try { dailySave=E.restore(storage.getItem(dailyKey)); } catch {}
  let saved = null, damagedSave = false;
  try { const raw = storage.getItem(SAVE_KEY); if (raw) { saved = E.restore(raw); if(saved?.day) saved=null; damagedSave = !saved; } } catch { /* Playing remains available. */ }
  let state = saved || E.createGame(726031), mode = 'welcome';
  const modeStack = [];
  let lastTime = 0, lastSave = 0, hudClock = 0, toastTimer = 0;
  let pointerFire = false, stickPointer = null, aimPointer = null, input = { moveX: 0, moveY: 0 };
  const keys = new Set(), field = $('field');
  const overlay = $('overlay'), body = $('modal-body'), actions = $('modal-actions');
  const {icon} = window.KeepArt, renderField = KeepArt.create(field);
  $('horn').prepend(icon('horn')); $('bag').prepend(icon('bag'));
  document.querySelector('.chapter-status').prepend(icon('tower'));
  document.querySelector('.formation-status').append(icon('foe'));
  const sheetHeader = document.querySelector('.sheet-header');
  function el(tag, text, className) {
    const node = document.createElement(tag); if (text !== undefined && text !== null) node.textContent = text;
    if (className) node.className = className; return node;
  }
  function action(label, run, kind = '', id) {
    const node = el('button', label, kind); node.type = 'button';
    if (id) node.dataset.action = id;
    node.addEventListener('click', run); return node;
  }
  function toast(message) { $('toast').textContent = message; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3300); }
  function save(notify = false) {
    if (state.phase === 'ready' || mode==='welcome' || modeStack.includes('welcome')) return;
    const raw=E.serialize(state), copy=E.restore(raw);
    if(!copy) {toast(t('unavailable'));return;}
    if(pastDaily()) {
      if(notify) toast(I.t('common.sessionOnly'));
      return;
    }
    if(state.day) dailySave=copy;
    else saved=copy;
    try {
      storage.setItem(state.day?dailyKey:SAVE_KEY,raw);
      if(state.day===today() && state.phase==='victory' && dailyRecord(state.day)<state.journal.score)
        (window.BooplandStorage ?? localStorage).setItem(bestKey,JSON.stringify({day:state.day,score:state.journal.score}));
      if (storageFailed && $('toast').textContent === t('unavailable')) $('toast').hidden = true;
      storageFailed=false;
      if(notify) toast(t('saved'));
    } catch { if(notify||!storageFailed) toast(t('unavailable')); storageFailed=true; }
  }
  function stopInput() { keys.clear(); input.tap=false; input.moveX = 0; input.moveY = 0; pointerFire = false; stickPointer = null; aimPointer = null; $('stick-knob').style.transform = ''; }
  function setMode(next) {
    mode = next; stopInput();
    document.documentElement.dataset.mode = next || 'battle';
    document.querySelector('.shell').classList.toggle('at-start', mode === 'welcome' || (mode === 'help' && modeStack.includes('welcome')));
    for (const item of document.querySelectorAll('.shell > :not(.topbar)')) item.inert = !!mode;
    overlay.hidden = !mode;
    if (mode) {
      const symbol = mode === 'arsenal' || mode === 'forge' ? 'bag' : mode === 'help' ? 'aim' : mode === 'defeat' ? 'foe' : 'tower';
      sheetHeader.replaceChildren(icon(symbol), $('modal-title'));
      body.replaceChildren(); actions.replaceChildren(); body.scrollTop = 0; renderModal();
      body.focus({ preventScroll: true });
    }
    if (!mode) { field.focus({ preventScroll: true }); schedule(); }
    lastTime = 0; updateHud();
    if (mode && mode !== 'welcome') renderField(state, false);
  }
  function activePhase() {
    if (state.phase === 'battle') { state.paused = false; setMode(null); }
    else setMode(state.phase === 'ready' ? 'welcome' : state.phase);
  }
  function freshRun() {
    const seed = (window.crypto?.getRandomValues ? window.crypto.getRandomValues(new Uint32Array(1))[0] : Date.now() >>> 0) || 1;
    play(E.createGame(seed));
  }
  function showPause() {
    if (mode && mode!=='pause') return;
    if (mode === 'pause') { activePhase(); return; }
    if (state.phase === 'battle') { E.pause(state, true); save(); setMode('pause'); }
  }
  function closeAuxiliary() {
    const back = modeStack.pop();
    if (back) setMode(back);
    else activePhase();
  }
  function showAuxiliary(next) {
    modeStack.push(mode);
    if (state.phase === 'battle') E.pause(state, true);
    setMode(next); save();
  }
  function orbDot(type) { return icon(type, 'orb-dot'); }
  function drawGuide(isWelcome) {
    $('modal-title').textContent = t(isWelcome ? 'introHeading' : 'help');
    if (isWelcome) {
      const art = el('img', null, 'welcome-cover');
      art.src = './cover-art-v2.webp'; art.alt = '';
      body.append(art, el('div', t('title'), 'game-name'), el('p', t('tagline'), 'tagline'));
      if (damagedSave) body.append(el('p', t('badSave'), 'notice'));
      if (saved) {
        body.append(el('p', t('savedContinue'), 'notice'));
        actions.append(action(t('newSeed'), () => showAuxiliary('replace'), 'secondary', 'new-run'));
        actions.append(action(t('continue'), () => continueRun(saved), 'primary', 'continue'));
      } else {
        actions.append(action(t('help'), () => showAuxiliary('help'), 'secondary', 'guide'));
        actions.append(action(t('start'), freshRun, 'primary', 'start'));
      }
      const daily=action(t('daily')+'  ›',()=>showAuxiliary('daily'),'daily-button','daily');
      daily.prepend(icon('gate'));
      body.append(daily,el('p', t('duration'), 'muted'));
      return;
    }
    body.append(el('p', t('introLead'), 'lead'));
    const symbols = ['move', 'aim', 'horn', 'bag', 'tower'];
    ['howMove','howAim','howPulse','howBuild','howGoal'].forEach((key,i) => {
      const row = el('div', null, 'instruction');
      row.append(icon(symbols[i]), el('p', t(key))); body.append(row);
    });
    body.append(el('p',t('aimHelp'),'lead'),el('p',t('paddle')),el('p',t('bankRule')));
    for(const terrain of ['bell','ice','gate']) {
      const row=el('div',null,'legend');row.append(icon(terrain),el('p',t(terrain)+' · '+t(terrain+'Rule')));body.append(row);
    }
    body.append(el('h3',t('score'),'inventory-title'),el('p',t('pointsRule')),el('p',t('endlessRule')),el('p',t('dailyRule')),el('p',t('duration'),'muted'));
    actions.append(action(t('close'), closeAuxiliary, 'primary', 'close'));
  }
  function inventory(readOnly) {
    if (!readOnly) body.append(el('p', t('slotHint'), 'muted'));
    body.append(el('h3', t('loadout', { n: state.equipped.length }) + ' · ' + t('essence', { n: E.totalEssence(state) }), 'inventory-title'));
    const grid = el('div', null, 'inventory-grid');
    for (const orb of state.inventory) {
      const selected = state.equipped.includes(orb.type);
      const card = el(readOnly ? 'div' : 'button', null, 'orb-card' + (selected ? ' selected' : ''));
      const copy = el('span'); copy.append(el('strong', t(orb.type) + ' · ' + t('level', { n: E.level(orb) })), el('small', t(orb.type + 'Desc')),
        el('small', t('essence', { n: orb.mass }) + (orb.mass >= 3 ? ' · ' + t('evolved') : '') + (!readOnly ? ' · ' + t(selected ? 'unequip' : 'equip') : '')));
      card.append(orbDot(orb.type), copy);
      if (!readOnly) {
        card.dataset.orb = orb.type; card.setAttribute('aria-pressed', String(selected));
        card.addEventListener('click', () => { if (!E.equip(state, orb.type)) { toast(t(selected?'lastOrb':'fullSlots')); } else { undo=null; save(); setMode('forge'); } });
      }
      grid.append(card);
    }
    body.append(grid, el('h3', t('recipes'), 'inventory-title'), el('p', t('recipeHint'), 'muted'));
    for (const i of E.RECIPES.map((r,i)=>i).sort((i,j)=> {
      const has=k=>state.inventory.some(o=>o.type===E.RECIPES[k].a)&&state.inventory.some(o=>o.type===E.RECIPES[k].b);
      return Number(has(j))-Number(has(i));
    })) {
      const r = E.RECIPES[i], can = state.inventory.some(o => o.type === r.a) && state.inventory.some(o => o.type === r.b);
      const row = el('div', null, 'recipe' + (can ? ' available' : ''));
      const copy = el('div'); copy.append(el('strong', t(r.a) + ' + ' + t(r.b) + ' → ' + t(r.out)), el('small', t(r.out + 'Desc')));
      if(can) {
        const mass=state.inventory.reduce((sum,o)=>sum+([r.a,r.b,r.out].includes(o.type)?o.mass:0),0);
        copy.append(el('b',t('essence',{n:mass})+' · '+t('level',{n:Math.min(3,mass)})+(mass>=3?' ✦':'')));
      }
      const button = action(t(can ? 'fuse' : 'unavailableRecipe'), () => fuseChoice(i), can ? 'secondary' : '', 'fuse-' + i);
      button.disabled = readOnly || !can; row.append(orbDot(r.out), copy, button); body.append(row);
    }
  }
  function renderModal() {
    if(mode==='daily') {showDaily();return;}
    if(mode==='replace') {
      $('modal-title').textContent=t('newSeed');
      body.append(el('p',t('savedContinue'),'lead'));
      actions.append(action(t('close'),closeAuxiliary,'','cancel'),action(t('newSeed'),freshRun,'primary','confirm-new'));return;
    }
    if (mode === 'welcome' || mode === 'help') { drawGuide(mode === 'welcome'); return; }
    if (mode === 'pause') {
      $('modal-title').textContent = t('pause');
      if (!pastDaily()) body.append(el('p', t('pausedLead'), 'lead'));
      body.append(el('p', resultText(), 'result-stats'), el('p', t('elapsed', { time: timeText() })), el('p', t('seedLabel', { n: state.seed }), 'muted'));
      const choices = el('div', null, 'choice-grid');
      if (!pastDaily()) choices.append(action(t('save'), () => save(true), 'secondary', 'save'));
      choices.append(action(t('arsenal'), () => showAuxiliary('arsenal'), '', 'arsenal'));
      choices.append(action(t('home'),menu,'','home'));
      body.append(choices,el('p',routeText(),'link-note'));recap();
      actions.append(action(t('restart'), () => setMode('restart'), 'secondary', 'restart'), action(t('resume'), activePhase, 'primary', 'resume')); return;
    }
    if (mode === 'restart') {
      $('modal-title').textContent = t('newSeed'); body.append(el('p', t('savedContinue'), 'lead'));
      actions.append(action(t('close'), () => setMode('pause'), 'secondary', 'cancel'), action(t('restart'), () => state.day?play(E.createDaily(state.day)):freshRun(), 'primary', 'confirm-restart')); return;
    }
    if (mode === 'reward') {
      $('modal-title').textContent = t('rewardTitle'); body.append(el('p', t('rewardIntro'), 'lead'));
      const grid = el('div', null, 'choice-grid');
      const row=lastRow();
      if(row) body.append(el('p',t('score')+' '+row.score+' · '+t(row.kind)+(row.kind==='court'?'':row.passed?' ✓ '+(row.prize?t(row.prize)+' +1':'♥ +15'):' ×'),'link-note'));
      state.offers.forEach((offer, index) => {
        const card = action('', () => { if (E.chooseReward(state, index)) { save(); activePhase(); } }, 'choice', 'reward-' + index);
        const copy = el('span');
        if (offer.kind === 'orb') {
          const exists = state.inventory.find(o => o.type === offer.type);
          copy.append(el('strong', t(exists ? 'upgradeOrb' : 'addOrb', { name: t(offer.type) })), el('small', t(offer.type + 'Desc')), el('small', t('essence', { n: (exists?.mass || 0) + 1 })));
          card.append(orbDot(offer.type));
        } else { card.disabled=state.castle>=state.maxCastle;card.append(icon('tower'));copy.append(el('strong',t('repair')+' +'+Math.min(45,state.maxCastle-state.castle)),el('small',t('repairDesc'))); }
        card.append(copy); grid.append(card);
      }); body.append(grid); actions.append(el('span', t('castle') + ' ' + Math.ceil(state.castle) + ' / ' + state.maxCastle, 'muted')); return;
    }
    if (mode === 'base') {
      $('modal-title').textContent = t('baseTitle'); body.append(el('p', t('baseIntro'), 'lead'));
      const grid = el('div', null, 'choice-grid');
      ['tower', 'garden', 'workshop'].forEach(kind => {
        const card = action('', () => { if (E.chooseBase(state, kind)) { save(); activePhase(); } }, 'choice', 'base-' + kind);
        const copy = el('span'); copy.append(el('strong', t(kind)), el('small', t(kind + 'Desc')), el('small', t('baseLevel', { n: state.base[kind] + 1 })));
        const old=E.links(state.base);
        for(const key of E.links({...state.base,[kind]:1})) if(!old.includes(key)) copy.append(el('b',t(key),'combo'));
        card.append(icon(kind), copy); grid.append(card);
      }); body.append(grid); actions.append(el('span', t('chapter', { n: E.chapter(state) + 1 }) + ' ✓', 'muted')); return;
    }
    if (mode === 'forge' || mode === 'arsenal') {
      $('modal-title').textContent = t('arsenal');
      if(mode==='forge'){
        if(undo) fusionReceipt();
        routeCards();
      } else body.append(el('p',routeText(),'lead'));
      for(const key of E.links(state.base)) body.append(el('p',t(key),'link-note'));
      inventory(mode === 'arsenal');
      if (mode === 'forge') actions.append(action(t('nextWave') + ' · ' + state.wave + (state.day?'/4':state.wave>20?'/∞':'/20'), () => { if (E.startWave(state)) { undo=null; save(); activePhase(); } }, 'primary', 'next-wave'));
      else actions.append(action(t('close'), closeAuxiliary, 'primary', 'close')); return;
    }
    if (mode === 'victory' || mode === 'defeat') {
      const victory = mode === 'victory'; $('modal-title').textContent = t(victory ? 'victoryTitle' : 'defeatTitle');
      const image = el('div', '', 'result-art');
      image.setAttribute('aria-hidden', 'true');
      const keeper = el('img'); keeper.src = './hero-boop.webp'; keeper.alt = '';
      image.append(keeper);
      if (!victory) image.append(icon('foe'),icon('runner'));
      else {
        for(const [kind,count] of Object.entries(state.base)) {
          for(let i=0;i<count;i++) {
            const building=icon(kind);
            if(image.childElementCount===1) image.prepend(building);
            else image.append(building);
          }
        }
      }
      body.append(image,el('p',resultText(),'lead'));
      if(victory) body.append(el('p',t('victoryLead')));
      body.append(el('p',t('elapsed',{time:timeText()})+' · '+t('seedLabel',{n:state.seed}),'muted'));
      recap();
      const more=el('div',null,'choice-grid end-menu');
      more.append(action(t('arsenal'),()=>showAuxiliary('arsenal'),'secondary','arsenal'));
      if(!state.day) more.append(action(t('retry'),()=>play(E.createGame(state.seed)),'','retry'));
      body.append(more);
      actions.append(action(t('home'),menu,'secondary','home'));
      if(victory && !state.day) actions.append(action(t('endless'),()=>{if(E.endless(state)){save();activePhase();}},'primary','endless'));
      if(!state.day) actions.append(action(t('newSeed'),freshRun,'secondary','new-run'));
      else actions.append(action(t('retry'),()=>play(E.createDaily(state.day)),'primary','new-run'));
    }
  }
  function resultText() {
    const summary=t('result',{waves:state.stats.waves,bosses:state.stats.bosses,kills:state.stats.kills});
    if(state.day) return summary.replace('/20','/4');
    return state.wave>20 ? summary.replace('/20','/∞').replace('/4','/∞') : summary;
  }
  function timeText() { return formatTime(state.tick); }
  function formatTime(tick) { const sec = Math.floor(tick / E.HZ); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }
  let deckSignature = '';
  function updateHud() {
    document.title = t('title');
    const c = E.chapter(state) + 1;
    $('chapter-name').textContent = t('chapter', { n: c }); $('wave-label').textContent = state.day?t('daily'):state.wave>20?'∞ '+state.wave:t('wave', { n: (state.wave - 1) % 5 + 1 });
    $('wall-number').textContent = Math.ceil(state.castle) + ' / ' + state.maxCastle;
    $('wall-meter').style.width = state.castle / state.maxCastle * 100 + '%';
    $('wall-meter').classList.toggle('low', state.castle < state.maxCastle * .3);
    $('foe-count').textContent = t('enemies', { n: state.enemies.length });
    $('formation').textContent = t('waveProgress', { n: state.spawned, total: state.quota });
    $('assist').disabled=!!mode;
    $('assist').textContent=t(state.assist?'guided':'free');
    $('assist').setAttribute('aria-pressed',String(state.assist));
    $('live-note').textContent=routeText()+' · '+t('score')+' '+state.journal.score;
    $('fire-toggle').textContent = t(state.autoFire ? 'automatic' : 'manual'); $('fire-toggle').setAttribute('aria-pressed', String(state.autoFire));
    $('horn-label').textContent = state.pulseClock ? t('pulseWait', { n: Math.ceil(state.pulseClock / E.HZ) }) : t('pulse');
    $('horn').disabled = !!mode || state.phase !== 'battle' || state.pulseClock > 0;
    $('fire-toggle').disabled = !!mode || state.phase !== 'battle';
    $('bag').disabled = !!mode;
    $('pause').disabled = state.phase !== 'battle' || (mode && mode !== 'pause');
    $('region-name').textContent = t('chapter' + c);
    const boss = state.bossSpawned && !state.bossKilled;
    $('stage-caption').classList.toggle('boss', boss);
    $('stage-caption').textContent = boss ? t('boss' + c) : t('chapter' + c);
    const signature = I.language + JSON.stringify(state.inventory) + state.equipped.join() + state.wave + JSON.stringify(state.base);
    if (signature !== deckSignature) {
      deckSignature = signature; document.documentElement.dataset.chapter = c; $('deck-strip').replaceChildren(); $('side-orbs').replaceChildren(); $('chapter-track').replaceChildren(); $('base-summary').replaceChildren();
      $('deck-heading').textContent = t('loadout', { n: state.equipped.length });
      for (let i = 1; i <= 4; i++) $('chapter-track').append(el('span', i, i < c ? 'done' : i === c ? 'current' : ''));
      for (const type of state.equipped) {
        const orb = state.inventory.find(o => o.type === type), button = action('', () => { if (!mode) showAuxiliary('arsenal'); }, 'deck-token');
        button.append(orbDot(type), el('span', t(type), 'orb-name'), el('span', '•'.repeat(E.level(orb)), 'tier-dot'));
        button.setAttribute('aria-label', t(type) + ', ' + t('level', { n: E.level(orb) }) + '. ' + t(type + 'Desc'));
        $('deck-strip').append(button);
        const side = action('', () => showAuxiliary('arsenal'), 'side-orb');
        const copy = el('span'), heading = el('b', t(type));
        heading.append(el('small', t('level', { n: E.level(orb) }) + (orb.mass >= 3 ? ' · ' + t('evolved') : '')));
        copy.append(heading, el('span', t(type + 'Desc')));
        side.append(orbDot(type), copy); $('side-orbs').append(side);
      }
      for (const kind of ['tower', 'garden', 'workshop']) if (state.base[kind]) {
        const row=el('span', '×'+state.base[kind]);row.prepend(icon(kind));row.title=t(kind);$('base-summary').append(row);
      }
    }
    for(const list of [$('side-orbs'),$('deck-strip')]) [...list.children].forEach((node,i)=>node.classList.toggle('next',i===state.cycle%state.equipped.length));
  }
  function resize() {
    const r = $('field-wrap').getBoundingClientRect(), size = Math.min(r.width / 600, r.height / 480);
    const w = Math.max(1, Math.floor(600 * size)), h = Math.max(1, Math.floor(480 * size));
    field.style.width = w + 'px'; field.style.height = h + 'px';
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2); field.width = Math.round(w * dpr); field.height = Math.round(h * dpr);
    renderField(state, !mode);
  }
  function pointerAim(event) {
    const r = field.getBoundingClientRect(); input.aimX = (event.clientX - r.left) / r.width * 600; input.aimY = (event.clientY - r.top) / r.height * 480;
  }
  field.addEventListener('pointerdown', event => { if (mode || aimPointer!==null || event.button!==0) return; input.tap=true;event.preventDefault(); field.focus({ preventScroll: true }); aimPointer = event.pointerId; field.setPointerCapture(event.pointerId); pointerAim(event); pointerFire = true; });
  field.addEventListener('pointermove', event => { if (!mode && (event.pointerType === 'mouse' || event.pointerId === aimPointer)) pointerAim(event); });
  function releaseAim(event) { if (event.pointerId === aimPointer) { pointerFire = false; aimPointer = null; } }
  field.addEventListener('pointerup', releaseAim); field.addEventListener('pointercancel', releaseAim); field.addEventListener('lostpointercapture', releaseAim);
  const stick = $('stick');
  function moveStick(event) {
    if (mode || event.pointerId !== stickPointer) return;
    const r = stick.getBoundingClientRect(), dx = event.clientX - r.left - r.width / 2, dy = event.clientY - r.top - r.height / 2;
    const length = Math.hypot(dx, dy), factor = Math.min(1, 20 / (length || 1));
    input.moveX = dx * factor / 20; input.moveY = dy * factor / 20;
    $('stick-knob').style.transform = 'translate(' + dx * factor + 'px,' + dy * factor + 'px)';
  }
  stick.addEventListener('pointerdown', event => { if (mode || stickPointer!==null) return; event.preventDefault(); stickPointer = event.pointerId; stick.setPointerCapture(event.pointerId); moveStick(event); });
  stick.addEventListener('pointermove', moveStick);
  function releaseStick(event) { if (event.pointerId !== stickPointer) return; stickPointer = null; input.moveX = 0; input.moveY = 0; $('stick-knob').style.transform = ''; }
  stick.addEventListener('pointerup', releaseStick); stick.addEventListener('pointercancel', releaseStick); stick.addEventListener('lostpointercapture', releaseStick);
  $('assist').addEventListener('click',()=>{if(!mode){state.assist=!state.assist;updateHud();}});
  $('fire-toggle').addEventListener('click', () => { state.autoFire = !state.autoFire; updateHud(); });
  $('horn').addEventListener('click', () => { E.pulse(state); updateHud(); });
  $('pause').addEventListener('click', showPause); $('help').addEventListener('click', () => { if (mode === 'help') closeAuxiliary(); else showAuxiliary('help'); });
  $('bag').addEventListener('click', () => showAuxiliary('arsenal'));
  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.target.closest?.('input,select,textarea') ||
        (event.code === 'Space' && event.target.closest?.('button,a'))) return;
    if (!mode && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(event.code)) event.preventDefault();
    if (event.code === 'Escape' && !event.repeat) { if(mode==='restart') setMode('pause'); else if (['help','arsenal','daily','replace'].includes(mode)) closeAuxiliary(); else showPause(); return; }
    if (mode) return; keys.add(event.code);
    if (event.code === 'Space' && !event.repeat) { E.pulse(state); updateHud(); }
    if (event.code === 'KeyP' && !event.repeat) showPause();
  });
  window.addEventListener('keyup', event => keys.delete(event.code));
  function suspend() {
    stopInput(); if (state.phase === 'battle' && !mode) { E.pause(state, true); setMode('pause'); } save(); lastTime = 0;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
  window.addEventListener('pagehide', suspend); window.addEventListener('blur', suspend);
  window.BooplandDay?.onChange(() => {
    if (mode === 'daily' || mode === 'pause' && state.day) setMode(mode);
  });
  window.addEventListener('boopland:languagechange', () => { deckSignature = ''; updateHud(); if (mode) setMode(mode); });
  new ResizeObserver(resize).observe($('field-wrap'));
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(frame);
  }
  function frame(now) {
    scheduled = false;
    const delta = lastTime ? Math.min((now - lastTime) / 1000, .25) : 0; lastTime = now;
    if (!mode && state.phase === 'battle') {
      const was = state.phase;
      const moveX = input.moveX + (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
      const moveY = input.moveY + (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0);
      if(E.advance(state, delta, { ...input, moveX, moveY, fire: pointerFire })) input.tap=false;
      if (was !== state.phase) { save(); activePhase(); }
      if (now - lastSave > 5000) { save(); lastSave = now; }
    }
    if (!mode) {
      const hint=state.waveTick<370 ? (E.terrain(state)==='court'?t('aimHelp'):routeText()):state.wave===1&&state.waveTick<760?t('paddle'):'';
      renderField(state,true,hint);
    }
    if (!mode && now - hudClock > 90) { updateHud(); hudClock = now; }
    if (!mode) schedule();
  }
  // Read-only observation supports browser verification without mutating game rules.
  window.RicochetGame = Object.freeze({ snapshot: () => JSON.parse(JSON.stringify(state)), get mode() { return mode; }, saveKey: SAVE_KEY });
  I.apply(); setMode('welcome'); resize();
})();
