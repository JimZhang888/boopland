(function () {
  'use strict';
  const localStore = () => window.BooplandStorage ?? localStorage;
  // The shared loader owns retry if a prerequisite fails to download.
  if (!window.SkyTraffic || !window.BooplandI18n || !window.SkyLocales) return;
  const airport = Object.create(null);
  if (typeof Image === 'function') {
    for (const key of 'windsock tower airfield'.split(' ')) {
      const image = new Image();
      image.onload = () => { invalidate(); };
      image.src = './' + key + '.webp';
      airport[key] = image;
    }
  }
  const biplaneArt = typeof Image === 'function' ? new Image() : null;
  if (biplaneArt) biplaneArt.src = './biplane.webp';
  const E = window.SkyTraffic, I = window.BooplandI18n, $ = id => document.getElementById(id);
  const t = (key, values) => I.t('sky.' + key, values);
  const SAVE_KEY = 'boopland-sky-traffic-v1';
  let state, restored = false, storageNote = '', selected = null, editing = null, modal = '', previousPause = true;
  let preview = [], pointer = null, scale = 1, dirty = true, notice = '', noticeUntil = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = $('map'), ctx = canvas.getContext('2d');
  const SIDE = SAVE_KEY+'-sortie', BOOK = SAVE_KEY+'-book';
  let main, side, forecast, oldTap, returnTo, undo = [], track = [], review = [], labels = [];
  if (!window.BooplandProgress) return;
  const store = () => window.BooplandProgress({ settings: { rate: [1, 2, 4] } });
  const journals = { [SAVE_KEY]: store(), [SIDE]: store() };
  const records = {};
  function today() {
    const d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  }
  function read(key) {
    const raw = journals[key].getItem(key);
    const journal = raw && E.deserialize(raw);
    if (raw && (!journal || !!journal.sortie !== (key === SIDE))) { storageNote = 'saveBroken'; return null; }
    return journal;
  }
  function restoreSlot(readValue) {
    try { return readValue(); }
    catch (e) { storageNote = e instanceof SyntaxError ? 'saveBroken' : 'saveUnavailable'; }
  }
  main = restoreSlot(() => read(SAVE_KEY));
  side = restoreSlot(() => read(SIDE));
  state = restoreSlot(() => localStore().getItem(BOOK+'-active')) === SIDE && side || main;
  restored = !!state;
  restoreSlot(refreshRecords);
  function refreshRecords() {
    const data = JSON.parse(localStore().getItem(BOOK) || '{}');
    for (const key of Object.keys(records)) delete records[key];
    for (const [key,value] of Object.entries(data || {})) {
      if (/^(theme[012]|daily\d{1,8})$/.test(key) && Number.isInteger(value) && value > 0 && value < 1000) records[key] = value;
    }
  }
  main ||= E.newCampaign(Date.now() >>> 0);
  state ||= main;
  const recordKey = t => t.mode + t.index;
  const shiftName = s => !s.sortie ? t('shift'+s.shift) : s.sortie.mode === 'practice' ?
    t('practice') + ' · ' + t('shift'+s.shift) :
    (s.sortie.mode === 'daily' ? t('daily') + ' · ' : '') + t('theme'+s.sortie.theme);
  const goalLine = s => E.score(s)?.goals.map(([k,done]) => (done ? '✓ ' : '○ ')+t(k)).join('  ·  ');
  const time = n => Math.floor(Math.max(0, n) / 60).toString().padStart(2, '0') + ':' + Math.floor(Math.max(0, n) % 60).toString().padStart(2, '0');
  const chosen = () => E.aircraft(state, selected);
  const pendingScores = new Map();
  function save(activate = false, setting) {
    if (state.sortie) side = state; else main = state;
    try {
      const key = state.sortie ? SIDE : SAVE_KEY;
      const pastDaily = state.sortie?.mode === 'daily' && state.sortie.index !== today();
      if ((pastDaily || !activate && !setting) && !journals[key].canCheckpoint(key)) return;
      journals[key].setItem(key, E.serialize(state), setting);
      if (activate) localStore().setItem(BOOK+'-active', key);
      if (pendingScores.size) writeRecords();
      if (storageNote === 'saveUnavailable' && !pendingScores.size) storageNote = '';
    } catch { storageNote = 'saveUnavailable'; }
  }
  function saveBest() {
    const score = E.score(state);
    if (!score || state.status !== 'won') return;
    try { refreshRecords(); } catch { /* Retain the in-memory score table. */ }
    const key = recordKey(state.sortie);
    records[key] = Math.max(score.total, records[key] || 0);
    pendingScores.set(key, Math.max(score.total, pendingScores.get(key) || 0));
    writeRecords();
  }
  function writeRecords() {
    try {
      try { refreshRecords(); } catch (error) { if (!(error instanceof SyntaxError)) throw error; }
      for (const [key,score] of pendingScores) records[key] = Math.max(score, records[key] || 0);
      for (const k of Object.keys(records)) if (k.startsWith('daily') && +k.slice(5) < today() - 30) delete records[k];
      localStore().setItem(BOOK,JSON.stringify(records));
      pendingScores.clear();
    } catch { storageNote = 'saveUnavailable'; }
  }
  let noticeTimer;
  function message(key) {
    notice = key; noticeUntil = performance.now() + 3200;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice = ''; updateUI(); }, 3200);
  }
  function select(id) {
    notice = '';
    selected = id;
    const p = chosen();
    editing = p?.route.length && p.route.every(q => q.role === 'manual') ? id : null;
    invalidate(); updateUI();
  }
  function commit(activate = true, setting) { invalidate(); save(activate, setting); updateUI(); }
  function remember() {
    notice = '';
    if (state.paused) {
      undo.push({journal:E.serialize(state), selected, editing});
      if (undo.length > 24) undo.shift();
    }
  }
  function project() {
    forecast = E.simulate(state,true);
    $('scrub').max = forecast.frames.length - 1;
    $('scrub').value = forecast.issue?.frame ?? forecast.frames.length - 1;
  }
  function changed() {
    if (forecast) project();
    commit();
  }
  function resetTools() {
    undo = []; forecast = null; pointer = oldTap = null; preview = []; notice = '';
  }
  function togglePause() {
    if (modal || state.status !== 'playing') return;
    if (state.paused) resetTools();
    state.paused = !state.paused; commit();
  }
  function commandRunway(id) {
    const p = chosen(); if (!p) return;
    remember();
    if (p.phase === 'queued') {
      if (!E.takeoff(state, p.id)) { if (state.paused) undo.pop(); message('takeoffBlocked'); }
    } else if (p.kind === 'arrival') {
      E.assignLanding(state, p.id, id, editing === p.id ? p.route.filter(q => q.role === 'manual') : []);
      editing = null;
    }
    changed();
  }
  function capture(s) {
    if (track.length && s.time - track.at(-1).time < .16 && s.status === 'playing') return;
    track.push(E.sample(s));
    if (track.length > 64) track.shift();
    if (s.status === 'lost' || s.warningActive) review = track.slice();
  }
  function finish() {
    resetTools(); saveBest(); save(); showDialog('result');
  }
  $('scrub').oninput = () => { invalidate(); updateUI(); };
  $('forecast').onclick = () => {
    state.paused = true;
    if (forecast) forecast = null; else project();
    commit();
  };
  $('jump').onclick = () => {
    resetTools();
    capture(state);
    const before = state.time, roster = state.planes.map(p => p.id);
    const event = E.simulate(state,false,capture);
    const completed = roster.filter(id=>!E.aircraft(state,id));
    if (event.issue) message(event.issue.reason === 'close' ? 'near' : event.issue.reason);
    else message({key:'jumped',n:Math.round(state.time - before),ids:completed.length ? '✓ '+completed.join(' + ')+' · ' : ''});
    if (state.status !== 'playing') finish();
    else commit();
  };
  $('undo').onclick = () => {
    const old = undo.pop();
    if (!old) return;
    state = E.deserialize(old.journal);
    selected = old.selected; editing = old.editing; notice = '';
    changed();
  };
  $('pause').onclick = togglePause;
  $('tempo').onclick = () => { state.rate = state.rate === 1 ? 2 : state.rate === 2 ? 4 : 1; commit(false, 'rate'); };
  function openPanel(name) {
    if (!modal) {
      previousPause = state.paused; state.paused = true; returnTo = '';
      showDialog(name); commit(false);
    }
  }
  $('menu').onclick = () => openPanel('menu');
  $('help').onclick = () => openPanel('help');
  $('runway-a').onclick = () => commandRunway('A');
  $('runway-b').onclick = () => commandRunway('B');
  for (const key of ['hold', 'clear']) $(key).onclick = () => {
    if (selected) { remember(); E.hold(state, selected); editing = null; changed(); }
  };
  function changeSpeed(n) {
    if (chosen()?.phase !== 'airborne') return;
    remember(); E.setSpeed(state,selected,n); changed();
  }
  $('speed').onclick = () => changeSpeed((chosen().speedMode + 1) % 3);
  function statusOf(p) { return p.phase === 'airborne' && p.holding ? 'holding' : p.phase; }
  function updateUI() {
    document.title = t('title') + ' · Boopland';
    $('shift-name').textContent = shiftName(state);
    $('duty').textContent = state.sortie ? time(state.time) : t('duty', { n: state.shift + 1 });
    $('progress').textContent = state.handled + ' / ' + E.quota(state);
    $('menu').title = t('menu');
    $('undo').title = t('undo');
    $('undo').disabled = !undo.length || !state.paused;
    $('forecast').textContent = t(forecast ? 'backPlan' : 'forecast');
    $('forecast').setAttribute('aria-pressed',String(!!forecast));
    $('timeline').hidden = !forecast;
    document.querySelector('.selection').hidden = !!forecast;
    if (forecast) $('ahead').textContent = '+'+(forecast.frames[+$('scrub').value].time-state.time).toFixed(1)+'s';
    $('chart-title').textContent = shiftName(state);
    $('tip').textContent = $('advice').textContent = goalLine(state) || (state.shift===0 && !state.handled ? t('first') : t('boardNote'));
    $('elapsed').textContent = time(state.time)+' · '+t('near')+' '+state.nearMisses;
    $('wave').textContent = t('wave', { n: state.wave });
    $('wind').textContent = t('wind', { arrow: state.wind.x < 0 ? '←' : '→', speed: Math.hypot(state.wind.x, state.wind.y).toFixed(1) });
    $('pause').textContent = state.paused ? '▶' : 'Ⅱ';
    $('pause').setAttribute('aria-label', t(state.paused ? 'resume' : 'pause'));
    $('pause').title = t(state.paused ? 'resume' : 'pause');
    $('pause').disabled = !!modal || state.status !== 'playing';
    $('tempo').textContent = state.rate + '×';
    $('tempo').title = t('tempo');
    $('help').title = t('help');
    $('pause-tag').hidden = !state.paused || state.status !== 'playing';
    const runwayStrip = $('runway-status');
    runwayStrip.replaceChildren(...['A', 'B'].map(id => {
      const r = E.runway(state, id), el = document.createElement('span');
      const label = !r ? t('locked') : r.owner ? r.owner : r.cooldown > 0 ? t('cooldown', { n: Math.ceil(r.cooldown) }) : t('free');
      el.className = 'r-status' + (r && (r.owner || r.cooldown > 0) ? ' busy' : '');
      el.textContent = id + ' · ' + label;
      return el;
    }));
    const flights = $('flights'), ids = new Set(state.planes.map(p => p.id));
    for (const el of [...flights.children]) if (!ids.has(el.dataset.id)) el.remove();
    const dangerIds = new Set(state.warnings.flatMap(w => [w.a, w.b]));
    for (const p of state.planes) {
      let el = [...flights.children].find(el => el.dataset.id === p.id);
      if (!el) {
        el = document.createElement('button'); el.dataset.id = p.id;
        el.append(document.createElement('strong'), document.createElement('span'), document.createElement('small'));
        el.children[1].className = 'fuel';
        el.addEventListener('click', () => select(p.id)); flights.append(el);
      }
      el.className = 'flight' + (p.id === selected ? ' active' : '') + (p.urgent ? ' urgent' : '') + (dangerIds.has(p.id) ? ' danger' : '');
      el.setAttribute('aria-pressed', String(p.id === selected));
      el.children[0].textContent = (p.kind === 'arrival' ? '↘ ' : '↗ ') + p.id + (p.urgent ? ' !' : '');
      el.children[1].textContent = p.phase === 'queued' ? p.runway + ' → ' + p.exit : time(p.fuel);
      el.children[2].textContent = t(statusOf(p));
      el.setAttribute('aria-label', p.id + ' · ' + t(p.kind) + ' · ' + t(statusOf(p)) + ' · ' + (p.urgent ? t('urgent') + ' · ' : '') + t('fuelLabel', { time: time(p.fuel) }));
    }
    if (selected && !ids.has(selected)) { selected = null; editing = null; }
    const p = chosen(), air = p && p.phase === 'airborne', queued = p && p.phase === 'queued';
    $('selected').textContent = p ? p.id + ' · ' + t(p.kind) + (p.kind === 'departure' ? ' → ' + p.exit : '') : t('empty');
    $('detail').textContent = p ? t(p.type === 'swift' ? 'typeSwift' : 'typeHeron') + ' · ' + (queued ? t('queued') : t('fuelLabel', { time: time(p.fuel) })) : '';
    for (const id of ['A', 'B']) {
      const btn = $('runway-' + id.toLowerCase());
      btn.textContent = (queued ? '↗ ' : '↘ ') + id;
      btn.disabled = state.status !== 'playing' || !E.runway(state, id) || !(queued && p.runway === id || air && p.kind === 'arrival');
      btn.title = queued ? t('takeoff') + ' · ' + id : t('land' + id);
      btn.setAttribute('aria-label', btn.title);
    }
    for (const key of ['hold', 'clear', 'speed']) $(key).disabled = !air || state.status !== 'playing';
    $('speed').textContent = t(['slow', 'cruise', 'fast'][p ? p.speedMode : 0]);
    $('speed').title = t('speedLabel');
    $('hold').title = t('hold'); $('clear').title = t('clear');
    let line = goalLine(state) || (state.shift === 0 && state.wave === 1 && !state.handled ? t('first') : t('selectHint')), alert = false;
    if (p) line = queued ? t('queuedHint',{exit:p.exit}) : p.route.length && editing !== selected ?
      t('flyHint') : E.rings(state).length && state.sortie.stamps !== 3 && p.kind === 'arrival' ? t('ringHint') : t('routeHint');
    if (p && p.route.some(q => q.role === 'manual')) line = t('orderHint');
    if (p && p.note === 'busy') line = t('busyNote');
    if (p && p.note === 'alignment') line = t('alignmentNote');
    if (state.warnings.length) { line = t('warning', state.warnings[0]); alert = true; }
    if (forecast) {
      const event = forecast.issue;
      alert = !!event;
      line = event ? '⚠ +' + (event.time-state.time).toFixed(1) + 's · ' + [...new Set(event.ids)].join(' × ') + ' · ' + t(event.reason === 'close' ? 'near' : event.reason)
        : '✓ ' + t('predictOK',{n:forecast.handled}) + (E.rings(state).length ? ' · ✉ ' + [0,1,1,2][forecast.stamps] + '/2' : '');
    }
    if (notice && performance.now() < noticeUntil && !alert) {
      line = notice.key ? t(notice.key,notice) : t(notice);
    }
    $('message').textContent = line;
    $('message').classList.toggle('alert', alert);
  }
  function element(tag, text, cls) { const el = document.createElement(tag); if (text) el.textContent = text; if (cls) el.className = cls; return el; }
  function addRules(body) {
    const rules = element('div', '', 'rules');
    for (let i = 1; i <= 5; ++i) {
      const rule = element('div', '', 'rule'), content = element('div');
      rule.append(element('i', String(i))); content.append(element('h3', t('r' + i + 'title')), element('p', t('r' + i + 'body'))); rule.append(content); rules.append(rule);
    }
    body.append(rules);
  }
  function stamps(body) {
    const row = element('div', '', 'stamps');
    for (let i = 0; i < 6; ++i) {
      const stamp = element('span', state.results[i] ? '✓' : String(i + 1), 'stamp' + (state.results[i] ? ' done' : '') + (i === state.shift ? ' active' : ''));
      stamp.title = t('shift' + i); row.append(stamp);
    }
    body.append(row);
  }
  function closeDialog(resume = false) {
    const starting = modal === 'intro' || modal === 'result' || modal === 'restart' || modal === 'review';
    modal = ''; $('overlay').hidden = true;
    document.querySelector('.shell').inert = false;
    if (state.status === 'playing') state.paused = !resume;
    if (resume) resetTools();
    canvas.focus({ preventScroll: true }); commit(starting);
  }
  function beginShift(retry = false, pause = false) {
    if (retry) E.restart(state);
    selected = editing = null; track = []; review = []; resetTools();
    capture(state);
    closeDialog(!pause);
  }
  // An intro or mission list can stay open while another tab flies this shift.
  function latest(journal) {
    const key = journal.sortie ? SIDE : SAVE_KEY;
    try {
      if (!journals[key].canCheckpoint(key)) {
        return read(key) || (journal.sortie ? E.newSortie(journal.sortie.mode, journal.sortie.index) : E.newCampaign(Date.now() >>> 0));
      }
    } catch { storageNote = 'saveUnavailable'; }
    return journal;
  }
  function switchTo(journal) {
    save(); state = journal; restored = state.time > 0; state.paused = true;
    selected = editing = null; track = []; review = []; resetTools(); save(true);
    showDialog(state.status === 'playing' ? 'intro' : 'result');
  }
  function menu(body) {
    try {
      if (state.sortie) main = read(SAVE_KEY) || E.newCampaign(Date.now() >>> 0);
      else side = read(SIDE);
      refreshRecords();
    } catch { storageNote = 'saveUnavailable'; }
    const list = element('div','','missions');
    function entry(name,detail,id,action) {
      const btn = element('button');
      btn.id = id;
      btn.append(element('b',name),element('span',detail));
      btn.onclick = action; list.append(btn);
    }
    entry(t('campaign'),shiftName(main)+' · '+main.handled+'/'+E.quota(main),'campaign',()=>switchTo(latest(main)));
    if (side && side !== state) entry(t('continue'),shiftName(side),'resume-side',()=>switchTo(latest(side)));
    function challenge(mode,index) {
      const s = E.newSortie(mode,index);
      const best = records[recordKey(s.sortie)];
      const date = mode === 'daily' ? ' · ' + new Date(index * 86400000).toISOString().slice(5,10) : '';
      entry(shiftName(s) + date + (best ? '  ★ '+best : ''), goalLine(s), mode === 'daily' ? mode : mode+index, () => switchTo(s));
    }
    challenge('daily',today());
    for(let i=0;i<3;i++) challenge('theme',i);
    body.append(element('p',t('short'),'small'),list,element('h3',t('practice')));
    const row = element('div','','practice');
    for(let i=0;i<6;i++) {
      const b = element('button',(i+1)+' · '+t('shift'+i));
      b.id = 'practice'+i;
      b.onclick = () => switchTo(E.newSortie('practice',i));
      row.append(b);
    }
    body.append(row);
  }
  function replay(body) {
    const chart = element('canvas','','review-chart'), pen = chart.getContext('2d');
    const ruler = element('input'), clock = element('output');
    ruler.type = 'range'; ruler.id = 'replay'; ruler.setAttribute('aria-label',t('review'));
    ruler.min = 0; ruler.max = review.length-1; ruler.value = ruler.max;
    chart.width=900; chart.height=700;
    body.append(chart,clock,ruler,element('p',t('replayTip'),'small'));
    function paint() {
      const data = review[+ruler.value], end = review.at(-1);
      const ids = state.incident?.ids || end.planes.map(p=>p.id);
      clock.textContent = (data.time-end.time).toFixed(1)+'s · '+ids.join(' / ');
      pen.fillStyle='#d8e8dd'; pen.fillRect(0,0,900,700);
      pen.lineWidth=1; pen.strokeStyle='#33706124';
      for(let n=0;n<900;n+=50) {
        pen.beginPath(); pen.moveTo(n,0); pen.lineTo(n,700); pen.moveTo(0,n); pen.lineTo(900,n); pen.stroke();
      }
      for (const q of state.runways) {
        if(airport.airfield.naturalWidth) pen.drawImage(airport.airfield,445,q.y-64,305,129);
      }
      for (const q of end.planes.filter(a=>ids.includes(a.id))) {
        pen.strokeStyle='#a74238';pen.lineWidth=4;pen.beginPath();pen.arc(q.x,q.y,28,0,Math.PI*2);pen.stroke();
      }
      for (const r of state.runways) {pen.fillStyle='#94a59a';pen.fillRect(510,r.y-14,166,28);}
      for (const z of state.zones) {
        pen.beginPath();pen.arc(z.x,z.y,z.r,0,Math.PI*2);pen.fillStyle='#d99e88';pen.fill();
      }
      for (const [i,p] of data.planes.entries()) {
        const color = ['#a34e2b','#326384','#795981','#536832'][i];
        pen.save();pen.globalAlpha=ids.includes(p.id)?1:.35;
        pen.beginPath();pen.strokeStyle=color;pen.lineWidth=6;pen.lineCap='round';
        for (const f of review.slice(0,+ruler.value+1)) {
          const q=f.planes.find(a=>a.id===p.id); if(q) pen.lineTo(q.x,q.y);
        }
        pen.stroke();pen.fillStyle=color;pen.beginPath();pen.arc(p.x,p.y,14,0,Math.PI*2);pen.fill();
        if (biplaneArt.naturalWidth && data !== end) {
          pen.save();pen.translate(p.x,p.y);pen.rotate(p.heading+Math.PI/2);
          pen.drawImage(biplaneArt,-31,-29,62,58);pen.restore();
        }
        pen.font='bold 34px Segoe UI';pen.textAlign='center';
        pen.strokeStyle='#fffbec';pen.lineWidth=7;
        pen.strokeText(p.id,Math.max(48,Math.min(852,p.x)),Math.max(40,Math.min(686,p.y+(i%2?58:-30))));
        pen.fillText(p.id,Math.max(48,Math.min(852,p.x)),Math.max(40,Math.min(686,p.y+(i%2?58:-30))));
        pen.restore();
      }
    }
    ruler.oninput=paint; paint();
  }
  function showDialog(mode) {
    modal = mode; $('overlay').hidden = false; $('overlay').dataset.mode = mode;
    document.querySelector('.shell').inert = true;
    const body = $('dialog-body'); body.replaceChildren(); body.scrollTop = 0;
    const primary = $('primary'), secondary = $('secondary'), other = $('other');
    other.hidden = secondary.hidden = true;
    primary.onclick = secondary.onclick = other.onclick = null;
    $('dialog-eyebrow').textContent = state.sortie ? t('title') : t('duty', { n: state.shift + 1 }) + ' · ' + t('shift' + state.shift);
    const title = $('dialog-title');
    const button = (el,key,fn) => {el.textContent=t(key); el.onclick=fn; el.hidden=false;};
    const goMenu = () => {returnTo = mode; showDialog('menu');};
    if (mode === 'menu') {
      title.textContent = t('menu'); menu(body);
      button(primary,'cancel',()=>returnTo ? showDialog(returnTo) : closeDialog(!previousPause));
    } else if (mode === 'intro' || mode === 'help') {
      const intro = mode === 'intro';
      title.textContent = intro ? state.sortie ? shiftName(state) : t('introTitle') : t('help');
      if (storageNote || restored && intro) body.append(element('p', t(storageNote || 'saveRestored'), 'save-note'));
      const hero = element('div','','hero'), cover = element('img','','intro-art');
      cover.src = intro ? './cover-art-v2.webp' : './pip.svg'; cover.alt = '';
      const facts = element('div');
      facts.append(element('strong',goalLine(state) || (state.sortie ? t('shift'+state.shift) : t('brief'+state.shift))));
      const first = state.shift === 0 && state.wave === 1 && !state.handled;
      facts.append(element('p',E.rings(state).length ? t('ringHint') : first ? t('first') : t('routeHint')));
      hero.append(cover,facts);body.append(hero);
      if (intro) {
        if (!state.sortie) stamps(body);
        if (E.score(state)) body.append(element('p',t('points',{n:[105,135,210][state.sortie.theme]}),'small'));
        else body.append(element('p',state.sortie ? t('boardNote') : t('introLead'),'small'));
        const how = element('details'); how.append(element('summary',t('help')),element('p',t('how'))); addRules(how); body.append(how);
        button(secondary,'menu',goMenu);
      } else {
        body.append(element('p',t('how'),'brief'));
        body.append(element('p',t('points',{n:[105,135,210][state.sortie?.theme] || '105 / 135 / 210'})));
        body.append(element('p', t('orderHint')));
        addRules(body);
        const restart = element('button', t('restart'), 'restart-action'); restart.id = 'restart';
        restart.onclick = () => showDialog('restart'); body.append(restart);
      }
      button(primary, intro ? restored ? 'continue' : 'start' : 'close', () => {
        if (intro) state = latest(state);
        if (state.status !== 'playing') { showDialog('result'); return; }
        if (intro) { capture(state); closeDialog(!state.sortie); }
        else closeDialog(!previousPause);
      });
    } else if (mode === 'restart') {
      title.textContent = t('restartTitle'); body.append(element('p', t('restartBody')));
      button(primary,'restart',()=>beginShift(true,!!state.sortie));
      button(secondary,'cancel',()=>showDialog('help'));
    } else if (mode === 'review') {
      title.textContent=t('review');replay(body);
      button(primary,'backResult',()=>showDialog('result'));
      button(secondary,'retry',()=>beginShift(true,!!state.sortie));
    } else {
      const won = state.status === 'won', lost = state.status === 'lost';
      title.textContent = t(lost ? 'lost' : won && !state.sortie ? 'won' : 'shiftComplete');
      if (!state.sortie) stamps(body);
      else body.append(element('strong',shiftName(state)));
      const pip = element('img','','result-pip');pip.src='pip.svg';pip.alt='';body.append(pip);
      if (lost) {
        const key = { collision: 'lossCollision', zone: 'lossZone', boundary: 'lossBoundary', fuel: 'lossFuel' }[state.incident.reason];
        body.append(element('p', time(state.time)+' · '+t(key, { ids: state.incident.ids.join(' + ') }), 'brief'));
        body.append(element('p', t('boardNote')));
        button(primary,'retry',()=>beginShift(true,!!state.sortie));
        button(secondary,'menu',goMenu);
        const help = element('button',t('help'));help.onclick=()=>showDialog('help');body.append(help);
      } else {
        const result = state.results.at(-1);
        body.append(element('div', '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars), 'result-number'));
        const count = won ? state.results.reduce((n, r) => n + r.handled, 0) : state.handled;
        const near = won ? state.results.reduce((n, r) => n + r.nearMisses, 0) : state.nearMisses;
        body.append(element('p', t('result', { n: count, near, time: time(won ? state.totalTime : state.time) })));
        const score = E.score(state);
        if (score) {
          body.append(element('strong',t('score')+' '+score.total+' · '+ t('best')+' '+records[recordKey(state.sortie)]));
          body.append(element('p',goalLine(state)+' · '+[count*100,score.bonus,score.safety,score.pace].join(' + '),'brief'));
        }
        if (!won) body.append(element('p', t('brief' + (state.shift + 1)), 'brief'));
        if (state.sortie) button(primary,'menu',goMenu);
        else button(primary, won ? 'newCampaign' : 'next', () => {
          if (won) switchTo(E.newCampaign(Date.now() >>> 0));
          else { E.advance(state); beginShift(); }
        });
        button(secondary,'retry',()=>beginShift(true,!!state.sortie));
      }
      if (review.length>1) button(other,'review',()=>showDialog('review'));
    }
    primary.focus({ preventScroll: true }); invalidate(); updateUI();
  }
  function resize() {
    const r = $('map-wrap').getBoundingClientRect();
    const inset = 0;
    canvas.style.marginBottom = inset + 'px';
    scale = Math.max(.05, Math.min((r.width - 4) / E.W, (r.height - 4 - inset) / E.H));
    const width = E.W * scale, height = E.H * scale, dpr = Math.min(devicePixelRatio || 1, 2);
    $('map-wrap').classList.toggle('tall',r.height-height>190 && r.width>=350);
    $('map-wrap').classList.toggle('margin',r.height-height>65);
    $('map-wrap').classList.toggle('flush',r.height-height<55 && r.width-width<260);
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(canvas.width / E.W, 0, 0, canvas.height / E.H, 0, 0); invalidate();
  }
  // The canvas affects grid sizing in WebKit. Apply its new size in the next paint.
  let resizePending = false;
  new ResizeObserver(() => { resizePending = true; schedule(); }).observe($('map-wrap'));
  function line(points, color, width = 1.5, dash = []) {
    if (points.length < 2) return;
    ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]);
  }
  function label(text, x, y, color = '#50675b', size = 11, align = 'center') {
    ctx.font = `600 ${Math.max(size, size / scale)}px Segoe UI, Microsoft YaHei, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }
  function circle(x, y, r, fill, stroke, width = 1) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }
  function draw() {
    ctx.clearRect(0, 0, E.W, E.H);
    ctx.fillStyle = ['#d2e8df','#dae6e8','#cbe5e2','#d5e1e9','#e3e8d6','#e6deda'][state.shift];
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.fillRect(0, 0, E.W, E.H);
    for (let x = 50; x < E.W; x += 50) line([{x,y:0},{x,y:E.H}], '#44766827', .65);
    for (let y = 50; y < E.H; y += 50) line([{x:0,y},{x:E.W,y}], '#44766827', .65);
    for (const y of [240, 460]) {
      ctx.save();
      ctx.translate(594, y);
      if (airport.airfield?.naturalWidth) {
        ctx.beginPath();
        ctx.roundRect(-157, -59, 314, 124, 60);
        ctx.clip();
        ctx.globalAlpha = .78;
        ctx.drawImage(airport.airfield, -157, -64, 314, 133);
      } else {
        ctx.fillStyle = '#c5d594';
        ctx.beginPath(); ctx.roundRect(-140, -58, 280, 116, 50); ctx.fill();
      }
      ctx.restore();
    }
    for (let i = 0; i < E.HOLDS.length; i++) {
      const h = E.HOLDS[i]; ctx.setLineDash([3 / scale, 4 / scale]); circle(h.x, h.y, 55, null, '#567568', Math.max(1.2, .85 / scale)); ctx.setLineDash([]);
      label('0' + (i + 1), h.x, h.y, '#405d50', 10);
    }
    for (const z of state.zones) {
      ctx.save(); ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = '#dec9b377'; ctx.fillRect(z.x - z.r, z.y - z.r, z.r * 2, z.r * 2);
      for (let n = -z.r * 2; n < z.r * 2; n += 11) line([{ x: z.x + n, y: z.y - z.r }, { x: z.x + n + z.r * 2, y: z.y + z.r }], '#a97c6555', 1.2);
      ctx.restore(); ctx.setLineDash([6, 5]); circle(z.x, z.y, z.r, null, '#b55833', 1.8); ctx.setLineDash([]);
      label('×', z.x, z.y, '#9b6956', 22);
    }
    for (const [id, y] of [['A', 240], ['B', 460]]) {
      const r = E.runway(state, id), busy = r && (r.owner || r.cooldown > 0);
      ctx.fillStyle = !r ? '#bcc5b1' : busy ? '#c18d54' : '#54716a'; ctx.strokeStyle = '#4c5846'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(510, y - 14); ctx.lineTo(676, y - 13); ctx.lineTo(677, y + 14); ctx.lineTo(510, y + 13); ctx.closePath(); ctx.fill(); ctx.stroke();
      line([{ x: 531, y }, { x: 654, y }], '#f8f5df', 2.1, [12, 8]);
      for (const x of [516, 523, 663, 670]) line([{ x, y: y - 9 }, { x, y: y + 9 }], '#f6f2dc', 2);
      circle(502, y, 4, !r ? '#a0aa99' : busy ? '#b7845e' : '#6b8b63');
      const dir = E.SHIFTS[state.shift].dir;
      if (r && airport.windsock?.naturalWidth) {
        ctx.save(); ctx.translate(538,y-41); ctx.scale(dir,1);
        ctx.drawImage(airport.windsock,-11,-17,32,37); ctx.restore();
      }
      if (r && airport.tower?.naturalWidth) ctx.drawImage(airport.tower,639,y-59,27,41);
      label(id + (r ? dir === 1 ? ' →' : ' ←' : ' ×'), 594, y - 29, '#4d6755', 11);
      if (r) {
        const app = E.approach(state, id);
        line([{ x: app.fix.x, y }, app.threshold], '#91a58b88', 1.3, [6, 7]);
        circle(app.fix.x, y, 5, '#f5f3df', '#8d9f7d', 1);
      }
    }
    for (const [i,z] of E.rings(state).entries()) {
      const done = state.sortie.stamps & (1<<i);
      circle(z.x,z.y,z.r,done?'#eef2cd':'#fff0bc',done?'#588961':'#a15928',2/scale);
      ctx.setLineDash([4,5]);circle(z.x,z.y,z.r-7,null,'#b98445',1/scale);ctx.setLineDash([]);
      label(done?'✓':'✉',z.x,z.y,done?'#497b50':'#8b4824',15);
    }
    const p = chosen();
    for (const exit of E.EXITS) {
      const active = p && p.kind === 'departure' && p.exit === exit.id;
      const r = active ? 13 : 10;
      ctx.beginPath(); ctx.moveTo(exit.x, exit.y - r); ctx.lineTo(exit.x + r, exit.y); ctx.lineTo(exit.x, exit.y + r); ctx.lineTo(exit.x - r, exit.y); ctx.closePath();
      ctx.fillStyle = active ? '#c4d8bc' : '#eef1e2'; ctx.fill(); ctx.strokeStyle = active ? '#54754b' : '#a1b09c'; ctx.lineWidth = active ? 2.5 : 1; ctx.stroke();
      label(exit.id, exit.x, exit.y + (exit.id === 'N' ? 27 : -28), active ? '#4e7047' : '#556f5c', 10);
    }
    for (const a of state.planes) {
      line(a.trail, '#ad947b99', 1.3, [2, 5]);
      if (a.id === selected) line(a.originalRoute, '#9b9b86bb', Math.max(1.4, 1 / scale), [5, 7]);
      if (a.route.length) {
        const route = [{ x: a.x, y: a.y }, ...a.route];
        if(a.id===selected) line(route,'#fff9e5cb',4.8/scale);
        line(route, a.id === selected ? '#b54e25' : '#325e57dd', (a.id === selected ? 2.6 : 1.65) / scale, a.id === selected ? [] : [4 / scale, 4 / scale]);
        if (a.id === selected) a.route.forEach((q, i) => {
          circle(q.x, q.y, Math.max(4, 3 / scale), '#fffdee', '#5b806d', 1.3);
          if (q.role !== 'manual') return;
          if (q.outbound === undefined) label(String(i + 1), q.x, q.y - 13 / scale, '#52765f', 9);
          else {
            const ink = ['#225b79','#38653e','#a43e21'][q.outbound];
            circle(q.x, q.y, 12 / scale, '#fffcdf', ink, 1.6 / scale);
            label('›'.repeat(q.outbound + 1), q.x, q.y - 1 / scale, ink, 14);
          }
        });
      }
    }
    if (forecast) {
      const end = +$('scrub').value, frames = forecast.frames.slice(0,end+1);
      for (const a of state.planes) {
        if (a.phase === 'queued') continue;
        const pts = frames.map(f=>f.planes.find(q=>q.id===a.id)).filter(Boolean);
        const risk = forecast.issue?.ids.includes(a.id), color = risk ? '#ac3653' : '#175887';
        if (a.holding && !risk && a.id !== selected) continue;
        line(pts,color,2/scale,[4/scale,3/scale]);
        const ghost = pts.at(-1);
        if(ghost) {
          circle(ghost.x,ghost.y,8/scale,'#fffcf1',color,1.8/scale);
          label(pts.length<frames.length?'✓':a.id.slice(1),ghost.x,ghost.y,color,10);
        }
      }
      const event = forecast.issue, point = event && forecast.frames[event.frame].planes.find(p=>p.id===event.ids[0]);
      if(point) {
        circle(point.x,point.y,14/scale,'#d1413222','#a52f36',2/scale);
        label('!',point.x,point.y,'#912032',18);
      }
    }
    if (preview.length) line(preview, '#aa7c4f', 2 / scale, [5, 3]);
    for (const w of state.warnings) {
      const a = E.aircraft(state, w.a), b = E.aircraft(state, w.b); if (!a || !b) continue;
      line([a, b], '#b56c52', 1.8 / scale, [4, 4]); label('!', (a.x + b.x) / 2, (a.y + b.y) / 2, '#a5513f', 14);
    }
    const dangerous = new Set(state.warnings.flatMap(w => [w.a, w.b]));
    labels = [];
    const sorted = state.planes.slice().sort((a,b) => Number(a.id===selected)-Number(b.id===selected));
    for (const a of sorted) {
      const isSelected = a.id === selected, size = Math.max(1.18, 0.76 / scale), r = Math.max(20, 14 / scale);
      if (a.phase === 'queued') circle(a.x,a.y,r+3,'#fff1cfbd','#9c774d',1.2/scale);
      if (isSelected) circle(a.x, a.y, r + 6, '#fff7c8ab', '#9c5329', 2 / scale);
      if (dangerous.has(a.id)) circle(a.x, a.y, r + 2, null, '#b06751', 1.6 / scale);
      ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.phase==='queued' ? Math.PI/2*E.SHIFTS[state.shift].dir : a.heading + Math.PI / 2); ctx.scale(size, size);
      if (biplaneArt?.naturalWidth && !a.urgent && a.type !== 'heron') {
        ctx.drawImage(biplaneArt, -20, -19, 40, 38);
        if (!state.paused && !reduced && a.phase!=='queued') {
          ctx.translate(0,-17);ctx.rotate(state.time*29);
          line([{x:-8,y:0},{x:8,y:0}],'#67452c99',1.6);
        }
      } else {
        const paint = a.urgent ? '#dc8054' : '#76a7b0';
        ctx.strokeStyle='#434e4e';ctx.fillStyle=paint;ctx.lineWidth=1.25;
        ctx.beginPath();
        ctx.moveTo(-2,-7);
        ctx.bezierCurveTo(-7,-5,-19,-2,-19,1);
        ctx.lineTo(-18,5);ctx.lineTo(-2,3);ctx.lineTo(-2,11);
        ctx.quadraticCurveTo(-11,15,-8,17);ctx.lineTo(0,16);ctx.lineTo(8,17);
        ctx.quadraticCurveTo(11,15,2,11);ctx.lineTo(2,3);ctx.lineTo(18,5);
        ctx.quadraticCurveTo(22,-1,13,-3);ctx.lineTo(2,-7);ctx.closePath();
        ctx.fill();ctx.stroke();
        for (const side of [-1,1]) {
          const x=side*12;
          line([{x,y:-2},{x:x+side*1.5,y:3}],'#ffe9bb',2);
          line([{x:x-side*4,y:-4},{x:x-side*3,y:1}],'#faf5d8',1);
        }
        ctx.fillStyle='#fff4d8';ctx.strokeStyle='#4b544f';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(0,-19);ctx.bezierCurveTo(-7,-17,-3,7,0,17);
        ctx.bezierCurveTo(3,7,7,-16,0,-19);ctx.fill();ctx.stroke();
        circle(0,-10,2.7,'#456174','#5c5c49');
        line([{x:0,y:4},{x:0,y:14}],paint,2);
        line([{x:-5,y:-18},{x:5,y:-18}],'#725e41',1.4);
      }
      ctx.restore();
    }
    // Lay out the selected label first. Prefer a clear gap from other labels
    // and aircraft, with a short leader for the displaced tags.
    for(const a of sorted.reverse()) {
      const isSelected = a.id===selected;
      const width=(a.urgent?44:38)/scale, h=18/scale;
      const offsets = [[0,-30],[0,30],[39,0],[-39,0],[36,-26],[-36,26],[36,26],[-36,-26],[0,-51],[0,51]];
      const options = offsets.map(([x,y])=>({
        x: Math.max(width/2+2,Math.min(898-width/2,a.x+x/scale)),
        y: Math.max(h/2+2,Math.min(698-h/2,a.y+y/scale)),id:a.id,width,h
      }));
      const tag = options.find(q => !labels.some(b=>Math.abs(q.x-b.x)<(width+b.width)/2+2 && Math.abs(q.y-b.y)<h+2)
        && !sorted.some(b=>Math.abs(q.x-b.x)*scale<34 && Math.abs(q.y-b.y)*scale<24)
        && !E.rings(state).some(b=>E.distance(q,b)<b.r+14/scale)) || options[0];
      labels.push(tag);
      const ink = dangerous.has(a.id)?'#9c3631':isSelected?'#874020':'#30574e';
      const offset = Math.min(.8,15/scale/(E.distance(a,tag)||1));
      line([{x:a.x+(tag.x-a.x)*offset,y:a.y+(tag.y-a.y)*offset},tag],ink,1/scale);
      ctx.fillStyle = isSelected ? '#ffe6ac' : '#fffdf1';ctx.strokeStyle=ink;ctx.lineWidth=1/scale;
      ctx.beginPath();ctx.roundRect(tag.x-width/2,tag.y-h/2,width,h,5/scale);ctx.fill();ctx.stroke();
      label(a.id + (a.urgent ? '!' : ''),tag.x,tag.y,ink,12);
    }
    dirty = false;
  }
  function world(event) {
    const r = canvas.getBoundingClientRect(); return { x: (event.clientX - r.left) / r.width * E.W, y: (event.clientY - r.top) / r.height * E.H };
  }
  function hitPlane(point) {
    const tag = labels.find(q=>Math.abs(q.x-point.x)<=q.width/2 && Math.abs(q.y-point.y)<=q.h/2);
    const hits = state.planes.filter(p=>E.distance(p,point)*scale<=24).sort((a,b)=>E.distance(a,point)-E.distance(b,point));
    if (tag) return E.aircraft(state,tag.id);
    if (hits.length>1 && oldTap && performance.now()-oldTap.ms<1500 && E.distance(oldTap,point)*scale<13) {
      const i = hits.findIndex(p=>p.id===selected);
      if (i>=0) hits.unshift(hits.splice((i+1)%hits.length,1)[0]);
    }
    oldTap = {...point,ms:performance.now()};
    return hits[0];
  }
  function hitRunway(point) { return state.runways.find(r => point.x > 495 && point.x < 695 && Math.abs(point.y - r.y) < Math.max(24, 22 / scale)); }
  canvas.addEventListener('pointerdown', event => {
    if (modal || state.status !== 'playing' || pointer || event.button !== 0) return;
    const point = world(event), hit = hitPlane(point); if (hit) select(hit.id);
    pointer = { id: event.pointerId, start: point, hit: hit && hit.id, dragged: false, points: chosen() ? [{ x: chosen().x, y: chosen().y }] : [] };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!pointer || pointer.id !== event.pointerId || !chosen() || chosen().phase !== 'airborne') return;
    const point = world(event);
    if (E.distance(point, pointer.start) * scale > 7) pointer.dragged = true;
    if (pointer.dragged && (!pointer.points.length || E.distance(point, pointer.points.at(-1)) * scale > 10)) {
      pointer.points.push(point); if (pointer.points.length > 72) pointer.points.splice(1, 1); preview = pointer.points; invalidate();
    }
  });
  function simplify(points, epsilon = 17) {
    if (points.length < 3) return points;
    let max = 0, index = 0;
    for (let i = 1; i < points.length - 1; ++i) { const d = E.segmentDistance(points[0], points.at(-1), points[i]); if (d > max) { max = d; index = i; } }
    if (max < epsilon) return [points[0], points.at(-1)];
    return [...simplify(points.slice(0, index + 1), epsilon).slice(0, -1), ...simplify(points.slice(index), epsilon)];
  }
  function fixNear(p, point) {
    if (!state.paused) return -1;
    let best = -1, radius = 18;
    p.route.forEach((q, i) => {
      const d = E.distance(q, point) * scale;
      if (q.role === 'manual' && d < radius) { best = i; radius = d; }
    });
    return best;
  }
  canvas.addEventListener('pointerup', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    let point = world(event);
    const p = chosen(), r = hitRunway(point);
    const fix = p && !pointer.dragged && !pointer.hit ? fixNear(p, point) : -1;
    if (!pointer.dragged && p?.kind==='arrival') point=E.rings(state).find(q=>E.distance(q,point)*scale<=Math.max(22,q.r*scale)) || point;
    if (p && p.phase === 'airborne') {
      if (pointer.dragged) {
        remember();
        pointer.points.push(point); const points = simplify(pointer.points).slice(1,71);
        if (r && p.kind === 'arrival') { E.assignLanding(state, p.id, r.id, points.slice(0, -1)); editing = null; }
        else { E.setRoute(state, p.id, points); editing = p.id; }
      } else if (fix >= 0) {
        remember(); E.cycleOrder(state, p.id, fix);
      } else if (!pointer.hit) {
        if (r && p.kind === 'arrival') commandRunway(r.id);
        else { remember(); const old = editing === p.id ? p.route.filter(q => q.role === 'manual') : []; E.setRoute(state, p.id, [...old, point].slice(-70)); editing = p.id; }
      }
    }
    pointer = null; preview = []; changed();
  });
  canvas.addEventListener('pointercancel', () => { pointer = null; preview = []; invalidate(); });
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || (event.repeat && event.key === 'Escape')) return;
    if (modal) {
      if(event.key==='Escape' && ['menu','review'].includes(modal)) { $('primary').click(); return; }
      if (event.key === 'Tab') {
        const focusables = [...document.querySelectorAll('.dialog button,.dialog a')].filter(el => !el.hidden && !el.disabled && el.getClientRects().length);
        const first = focusables[0], last = focusables.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
      if (event.key === 'Escape' && modal === 'help') $('primary').click();
      return;
    }
    if(event.repeat) return;
    if (event.key.toLowerCase() === 'v' && state.paused && chosen()?.phase === 'airborne') {
      const i = chosen().route.findIndex(q => q.role === 'manual');
      if (i >= 0) { remember(); E.cycleOrder(state, selected, i); changed(); }
    }
    if(event.key.toLowerCase()==='z'&&!event.ctrlKey&&!event.metaKey) $('undo').click();
    if(event.key.toLowerCase()==='p') $('forecast').click();
    if(event.key.toLowerCase()==='a' || event.key.toLowerCase()==='b') $('runway-'+event.key.toLowerCase()).click();
    if (event.code === 'Space' && !event.target.closest?.('input,select,textarea,button,a')) { event.preventDefault(); togglePause(); }
    if (['1', '2', '3'].includes(event.key) && selected) changeSpeed(Number(event.key) - 1);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { previousPause = true; pointer = null; preview = []; state.paused = true; save(); invalidate(); updateUI(); } });
  window.addEventListener('pagehide', () => { state.paused = true; save(); });
  window.BooplandDay?.onChange(() => {
    if (modal === 'menu') showDialog('menu');
  });
  window.addEventListener('boopland:languagechange', () => { I.apply(); resize(); updateUI(); if (modal) showDialog(modal); invalidate(); });
  let last = 0, lastUI = 0, lastSave = 0;
  function invalidate() { dirty = true; schedule(); }
  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(frame);
  }
  function frame(now) {
    if (resizePending) { resizePending = false; resize(); }
    scheduled = false;
    const dt = last ? Math.min(Math.max((now - last) / 1000, 0), .12) : 0;
    last = !modal && !state.paused ? now : 0;
    if (!document.hidden && !modal && !state.paused && state.status === 'playing') {
      E.step(state, dt * state.rate); capture(state); dirty = true;
      if (state.status !== 'playing') finish();
    }
    if (dirty) draw();
    if (!modal && now - lastUI > 180) { updateUI(); lastUI = now; }
    if (!modal && !state.paused && now - lastSave > 1500) { save(); lastSave = now; }
    if (!modal && !state.paused && state.status === 'playing') schedule();
  }
  // A read-only snapshot supports diagnostics without a hidden win or level-skip path.
  window.SkyTrafficGame = Object.freeze({ snapshot: () => JSON.parse(E.serialize(state)), saveKey: SAVE_KEY });
  I.apply(); resize(); updateUI();
  showDialog(state.status === 'playing' ? 'intro' : 'result');

})();
