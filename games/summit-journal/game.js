(() => {
  'use strict';
  const stones = Object.create(null);
  if (typeof Image === 'function') {
    for (const key of 'canvas-tent crag ledge grip flag'.split(' ')) {
      const image = new Image();
      image.src = './' + key + '.webp';
      stones[key] = image;
    }
  }
  const E = window.SummitEngine, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('summit.' + key, values);
  const KEY = 'boopland-summit-journal-v1';
  const canvas = $('landscape'), ctx = canvas.getContext('2d'), stage = $('stage'), dialog = $('dialog');
  let raw = null, storageOK = true;
  try { raw = localStorage.getItem(KEY); } catch { storageOK = false; }
  let saved = E.load(raw), corrupt = !!raw && !saved;
  const randomSeed = () => { try { return crypto.getRandomValues(new Uint32Array(1))[0] || 1; } catch { return Date.now() >>> 0 || 1; } };
  let state = saved || E.newGame(randomSeed()), selectedPack = state.checkpoint.pack;
  let started = false, dialogKind = '', returnDialog = '', noticeUntil = 0, noticeKey = '';
  let width = 1, height = 1, scale = 1, camera = 0, targetSignature = '';
  let lastFrame = 0, lastUI = 0, lastSave = 0, cachedPitch = null, cachedKey = '';
  let visualHand = null, previousPitch = state.pitch;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const node = (tag, text, cls) => { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el; };
  const setText = (id, value) => { if ($(id).textContent !== String(value)) $(id).textContent = value; };
  function getMap() {
    const key = state.seed + ':' + state.pitch;
    if (key !== cachedKey) { cachedKey = key; cachedPitch = E.map(state); }
    return cachedPitch;
  }
  function persist() {
    try { localStorage.setItem(KEY, E.serialize(state)); storageOK = true; }
    catch { storageOK = false; }
    setText('saveStatus', t(storageOK ? 'savedNotice' : 'saveOff'));
  }
  function notify(key) {
    noticeKey = key; noticeUntil = performance.now() + (key === 'caught' ? 6500 : 3300);
    setText('notice', t(key)); $('notice').classList.add('show');
  }
  function resize() {
    const rect = stage.getBoundingClientRect(); width = rect.width; height = rect.height;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = height < 270 ? .76 : width < 390 ? .79 : width < 650 ? .9 : 1.03;
    targetSignature = ''; render(true); draw();
  }
  function screen(point) {
    const anchorY = Math.max(87, Math.min(height - 142, height * .56));
    return { x: width * .52 + (point.x - 230) * scale, y: anchorY - (point.y - camera) * scale };
  }
  function routeMap(container) {
    container.replaceChildren();
    for (let r = 0; r < 4; r++) {
      const row = node('div', undefined, 'map-row' + (r === E.region(state) ? ' current' : ''));
      row.append(node('span', t('region' + r)));
      const dots = node('div', undefined, 'map-dots');
      for (let j = 0; j < 5; j++) {
        const n = r * 5 + j, done = n < state.pitch || n === state.pitch && ['pitchEnd', 'won'].includes(state.phase);
        const dot = node('i', undefined, done ? 'done' : n === state.pitch ? 'current' : '');
        dot.title = t('route', { n: j + 1 }); dots.append(dot);
      }
      row.append(dots); container.append(row);
    }
  }
  function syncTargets() {
    let targets = started && !dialog.open ? E.targets(state) : [];
    // A hand target must have a legal foot placement as well as a valid reach.
    if (!state.pending) targets = targets.filter(h => getMap().feet.some(f => E.canStep(state, f.id, h.id)));
    else {
      // Present the two natural left/right supports without overlapping nearby chalk marks.
      // On an unusual traverse, all legal alternatives remain available if this pair is out of reach.
      const pair = targets.filter(f => f.hand === state.pending);
      if (pair.length) targets = pair;
    }
    targets.sort((a, b) => b.y - a.y || a.x - b.x);
    targets = targets.filter(p => { const q = screen(p); return q.x >= 25 && q.x <= width - 25 && q.y > 23 && q.y < height - 60; }).slice(0, 9);
    const signature = JSON.stringify([I.language, state.pending, targets.map(p => [p.id, p.cost, p.risk, state.stamina <= p.cost])]);
    if (signature !== targetSignature) {
      targetSignature = signature; $('holds').replaceChildren();
      targets.forEach((p, i) => {
        const button = node('button', String(i + 1), 'hold-button' + (state.pending ? ' foot' : '') +
          (state.stamina <= p.cost ? ' danger' : '') + (p.risk ? ' risky' : ''));
        button.dataset.target = p.id; button.dataset.number = i + 1;
        button.dataset.mode = state.pending ? 'foot' : 'hand';
        const label = t(state.pending ? 'footLabel' : 'gripLabel', { n: i + 1, kind: t(p.kind), cost: p.cost }) +
          (p.risk ? '. ' + t('risk', { n: Math.round(p.risk * 100) }) : '') +
          (p.reward ? '. ' + t(p.reward === 'note' ? 'journal' : p.reward === 'pitons' ? 'piton' : p.reward) : '');
        button.setAttribute('aria-label', label); button.title = label;
        button.append(node('span', '−' + p.cost, 'hold-cost'));
        button.addEventListener('click', () => act(button.dataset.mode === 'foot' ? 'step' : 'grip', p.id));
        $('holds').append(button);
      });
    }
    for (const button of $('holds').children) {
      const p = targets.find(p => p.id === button.dataset.target); if (!p) continue;
      const q = screen(p); button.style.left = q.x + 'px'; button.style.top = q.y + 'px';
    }
  }
  function render(force = false) {
    document.title = t('title');
    setText('staminaValue', Math.ceil(state.stamina)); setText('healthValue', Math.ceil(state.health));
    $('staminaBar').setAttribute('aria-valuenow', Math.ceil(state.stamina));
    $('staminaBar').firstElementChild.style.width = state.stamina + '%'; $('staminaBar').classList.toggle('low', state.stamina < 30);
    $('weightValue').replaceChildren(document.createTextNode(E.weight(state).toFixed(1) + ' '), node('small', 'kg'));
    setText('regionName', t('region' + E.region(state)));
    setText('routeNumber', t('route', { n: state.pitch % 5 + 1 }) + ' · ' + t('total', { n: state.pitch + 1 }));
    const weather = E.weather(state);
    setText('weatherName', ({clear:'☀',breeze:'≈',rain:'☂',wind:'≋',snow:'❄'})[weather.id] + ' ' + t('weather_' + weather.id));
    setText('weatherNext', t('forecast', { weather: t('weather_' + E.weather(state, weather.remaining + .01).id) }));
    setText('ropeStatus', t(state.anchor ? E.protectedByRope(state) ? 'protected' : 'ropeLong' : 'unprotected'));
    $('ropeStatus').className = E.protectedByRope(state) ? '' : 'unprotected';
    setText('warmthStatus', state.warmth > 0 ? t('warm', { n: Math.ceil(state.warmth) }) : '');
    setText('modeLabel', t(state.pending ? 'footMode' : 'handMode'));
    setText('stanceLabel', t(E.isSafe(state) ? 'safe' : 'exposed') + ' · ' + t('reach', { n: Math.floor(E.reach(state)) }));
    $('cancelButton').hidden = !state.pending;
    setText('pitonCount', state.inventory.pitons); setText('foodCount', state.inventory.food); setText('teaCount', state.inventory.tea);
    setText('notesCount', t('notesCount', { n: E.notes(state) }));
    for (const id of ['restButton','pitonButton','foodButton','teaButton']) $(id).disabled = !started || state.phase !== 'climbing' || state.paused;
    if (force) { routeMap($('routeMap')); setText('saveStatus', t(storageOK ? 'savedNotice' : 'saveOff')); }
    syncTargets();
  }
  function act(action, argument) {
    if (!started || dialog.open || state.paused) return;
    const oldPitch = state.pitch, changed = action === 'food' || action === 'tea' ? E.consume(state, action) : E[action](state, argument);
    if (changed) persist();
    if (action !== 'grip' && action !== 'step' || ['caught','found_food','found_tea','found_pitons','found_note'].includes(state.last) || !changed) notify(state.last);
    else noticeUntil = 0;
    render(changed || oldPitch !== state.pitch); phaseDialog();
  }
  function button(textKey, fn, primary = false) {
    const el = node('button', t(textKey), primary ? 'primary' : '');
    el.dataset.action = textKey; el.addEventListener('click', fn); return el;
  }
  function addBackLink() {
    const a = node('a', I.t('common.back')); a.href = I.withLanguage('../../games.html'); $('dialogFooter').append(a);
  }
  function appendTutorial() {
    const tutorial = node('div', undefined, 'tutorial');
    for (let i = 1; i <= 4; i++) {
      const section = node('section'), body = node('div');
      section.append(node('span', i)); body.append(node('h3', t('intro' + i)), node('p', t('intro' + i + 'Body'))); section.append(body); tutorial.append(section);
    }
    $('dialogBody').append(tutorial);
  }
  function appendCover() { const img = node('img', undefined, 'dialog-cover'); img.src = './cover-play.webp'; img.alt = ''; $('dialogBody').append(img); }
  function appendPacks() {
    $('dialogBody').append(node('h3', t('pack')));
    const list = node('div', undefined, 'pack-choices'), description = node('p', undefined, 'pack-description');
    for (const name of Object.keys(E.PACKS)) {
      const trial = E.newGame(1); trial.inventory = E.PACKS[name];
      const choice = node('button', undefined, 'pack-choice'); choice.dataset.pack = name;
      choice.setAttribute('aria-pressed', selectedPack === name ? 'true' : 'false');
      choice.append(node('strong', t(name)), node('small', E.weight(trial).toFixed(1) + ' kg'));
      choice.addEventListener('click', () => {
        selectedPack = name; list.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.pack === name ? 'true' : 'false'));
        description.textContent = t('packDetail', E.PACKS[name]);
      }); list.append(choice);
    }
    description.textContent = t('packDetail', E.PACKS[selectedPack]); $('dialogBody').append(list, description);
  }
  function statsLine() { return t('stats', { moves: state.moves, falls: state.falls, notes: E.notes(state) }); }
  function resumePlay() {
    dialog.close(); dialogKind = ''; E.pause(state, false); started = true; lastFrame = performance.now();
    persist(); render(true); phaseDialog();
    if (!dialog.open) stage.focus({ preventScroll: true });
  }
  function beginNew() {
    const seed = state.seed; state = E.newGame(seed); saved = null; corrupt = false; camera = 0; visualHand = null;
    E.leaveCamp(state, selectedPack); started = true; dialog.close(); dialogKind = ''; persist(); render(true); notify('ready');
  }
  function showDialog(kind) {
    if (state.phase === 'climbing') E.pause(state, true);
    dialogKind = kind; $('dialogBody').replaceChildren(); $('dialogFooter').replaceChildren();
    $('dialogClose').hidden = !['pause','help','map','restart'].includes(kind);
    const body = $('dialogBody'), footer = $('dialogFooter');
    if (kind === 'intro') {
      setText('dialogTitle', t('title')); appendCover(); body.append(node('p', t('subtitle'), 'intro-subtitle'));
      if (corrupt) body.append(node('p', t('saveBad'), 'error-note'));
      if (!storageOK) body.append(node('p', t('saveOff'), 'error-note'));
      appendTutorial();
      if (!saved) appendPacks();
      footer.append(button(saved ? 'saved' : 'start', saved ? resumePlay : beginNew, true));
      if (saved) footer.append(button('restart', () => { returnDialog = 'intro'; showDialog('restart'); }));
    } else if (kind === 'help') {
      setText('dialogTitle', t('help')); appendTutorial(); footer.append(button('close', closeExtra, true));
    } else if (kind === 'map') {
      setText('dialogTitle', t('map')); appendCover(); const map = node('div', undefined, 'dialog-map'); routeMap(map);
      body.append(map, node('p', t('notesCount', { n: E.notes(state) })), node('p', t('notesInfo')), node('p', statsLine(), 'dialog-stats'));
      footer.append(button('close', closeExtra, true));
    } else if (kind === 'pause') {
      setText('dialogTitle', t('pause')); appendCover(); body.append(node('p', statsLine(), 'dialog-stats'), node('p', t(storageOK ? 'savedNotice' : 'saveOff')));
      footer.append(button('resume', resumePlay, true), button('restart', () => { returnDialog = 'pause'; showDialog('restart'); }));
    } else if (kind === 'restart') {
      setText('dialogTitle', t('restartTitle')); body.append(node('p', t('restartInfo'))); appendPacks();
      footer.append(button('restart', beginNew, true), button('close', () => showDialog(returnDialog || 'pause')));
    } else if (kind === 'camp') {
      setText('dialogTitle', t('camp') + ' · ' + t('region' + E.region(state))); appendCover(); body.append(node('p', t('campInfo'))); appendPacks();
      footer.append(button('start', () => { E.leaveCamp(state, selectedPack); resumePlay(); notify('ready'); }, true));
    } else if (kind === 'pitchEnd') {
      setText('dialogTitle', t('pitchDone')); body.append(node('p', t('region' + E.region(state)) + ' · ' + t('route', { n: state.pitch % 5 + 1 })), node('p', t('nextInfo')));
      const map = node('div', undefined, 'dialog-map'); routeMap(map); body.append(map);
      footer.append(button('next', () => { E.nextPitch(state); camera = 0; visualHand = null; resumePlay(); }, true));
    } else if (kind === 'won') {
      setText('dialogTitle', t('wonTitle')); appendCover(); body.append(node('p', t('wonBody')), node('p', statsLine(), 'dialog-stats'));
      footer.append(button('restart', () => { returnDialog = 'won'; showDialog('restart'); }, true));
    } else if (kind === 'fallen') {
      setText('dialogTitle', t('lostTitle')); body.append(node('p', t(state.last === 'loaded' ? 'lostBody' : state.last)), node('p', t('lostBody')), node('p', statsLine(), 'dialog-stats'));
      footer.append(button('rescue', () => { E.rescue(state); camera = 0; visualHand = null; persist(); showDialog('camp'); render(true); }, true),
        button('restart', () => { returnDialog = 'fallen'; showDialog('restart'); }));
    }
    addBackLink();
    if (!dialog.open) dialog.showModal();
    render(true); $('dialogBody').scrollTop = 0;
    const primary = footer.querySelector('.primary'); if (primary) primary.focus({ preventScroll: true });
  }
  function phaseDialog() { if (started && ['camp','pitchEnd','won','fallen'].includes(state.phase) && dialogKind !== state.phase) showDialog(state.phase); }
  function closeExtra() {
    if (dialogKind === 'restart') return showDialog(returnDialog || 'pause');
    if (!started) return showDialog('intro');
    resumePlay();
  }
  // The only renderer inputs are the actual engine state and the seeded pitch.
  function path(points, fill, stroke = '#758167', line = 1) {
    if (!points.length) return;
    ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
  }
  function line(points, color = '#66735d', lineWidth = 1) { path(points, null, color, lineWidth); }
  function circle(x, y, r, fill, stroke, lineWidth = 1) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }
  function pine(x, y, size, color) {
    ctx.save(); ctx.translate(x,y); ctx.scale(size,size);
    path([[0,-55],[-9,-33],[-5,-34],[-15,-17],[-9,-19],[-21,1],[-2,-3],[0,9],[3,9],[3,-3],[21,1],[10,-17],[15,-16],[5,-34],[9,-33]],color,'#687e66',.8);
    line([[0,-45],[1,3]], '#72856a', .8); ctx.restore();
  }
  function background() {
    const r = E.region(state), palette = [
      ['#d9ece6','#a5c6ad','#789e7c','#d7ae7d','#f2d199','#a8ba75'],
      ['#eee9da','#d6b580','#be935e','#cb8655','#f0b470','#aeaa8d'],
      ['#e5eaE7','#c5d3cf','#acbfb9','#88aba7','#b9cfc4','#99aea1'],
      ['#e8edf0','#cbd9dc','#b2c4cb','#8ca8b7','#d1dad6','#b0beb9']
    ][r];
    ctx.fillStyle = palette[0]; ctx.fillRect(0,0,width,height);
    circle(width * .16, height * .25, Math.min(29,width*.05), '#e6d9af', null);
    for (let layer = 0; layer < 3; layer++) {
      const points = [[-20,height + 20]], base = height * (.58 + layer*.14) + Math.sin(camera / 370)*12;
      for (let x = -70; x < width + 140; x += 65) {
        const top = base - 58 - Math.sin(x*.017 + layer*2 + state.pitch*.6)*45;
        points.push([x,top+25],[x+32,top-28],[x+65,top+24]);
      }
      points.push([width+100,height+20]); path(points, layer===0?palette[1]:layer===1?palette[2]:'#bbc9af',layer===0?'#b3c0ac':'#9bad98',.7);
      if (r > 1 && layer === 0) for (let x=-70;x<width+140;x+=130) {
        const top=base-58-Math.sin(x*.017+state.pitch*.6)*45;
        path([[x+11,top+5],[x+32,top-28],[x+55,top+7],[x+38,top-1],[x+31,top+8],[x+24,top]],'#eef1e6',null);
      }
    }
    ctx.globalAlpha = .35;
    line([[0,height*.63],[width*.27,height*.64],[width*.43,height*.61]],'#fafbef',12);
    line([[width*.6,height*.76],[width,height*.72]],'#fafbef',14); ctx.globalAlpha = 1;
    if (r < 2) for (let i=0;i<9;i++) pine(i*width/9+12,height*.98+(i%3)*10,.5+(i%3)*.18,palette[2]);
    const topY = camera + height / scale, lowY = camera - height / scale;
    const left=[],right=[];
    for(let y=topY;y>=lowY;y-=55){let a=screen({x:112+Math.sin(y*.014+state.pitch)*15,y}),b=screen({x:365+Math.sin(y*.018+state.pitch)*18,y});left.push([a.x,a.y]);right.unshift([b.x,b.y]);}
    path([...left,...right],palette[3],'#865632',1.2);
    const strip=[]; for(let y=topY;y>=lowY;y-=55){let q=screen({x:214+Math.sin(y*.013+state.pitch)*22,y});strip.unshift([q.x,q.y]);}
    path([...left,...strip],palette[4],'#bd8354',.7);
    for (let y = Math.floor(lowY / 125) * 125; y < topY; y += 125) {
      const start = screen({x:142 + Math.sin(y * .014 + state.pitch) * 15, y});
      const ledge = screen({x:216 + Math.sin(y * .013 + state.pitch) * 16, y:y - 15});
      const edge = screen({x:331 + Math.sin(y * .018 + state.pitch) * 11, y:y - 39});
      line([[start.x,start.y],[ledge.x,ledge.y],[edge.x,edge.y]],'#8b795544',1.1);
      line([[start.x+4,start.y+2],[ledge.x-2,ledge.y+3],[edge.x-5,edge.y+4]],'#f7efcf8f',1);
    }
    ctx.globalAlpha=.5;
    const start = Math.floor(lowY/70)*70;
    for(let y=start;y<topY;y+=70){
      const p=screen({x:132+((Math.floor(y/70)+60)*37%174),y});
      line([[p.x,p.y],[p.x-8*scale,p.y+17*scale],[p.x-4*scale,p.y+27*scale],[p.x-10*scale,p.y+39*scale]],'#889677',.85);
      for(let j=0;j<4;j++) line([[p.x+82+j*4,p.y+8],[p.x+77+j*4,p.y+16]],'#99a287',.6);
    } ctx.globalAlpha=1;
    if(r===3){ for(let y=start;y<topY;y+=136){const p=screen({x:147,y});path([[p.x-20,p.y],[p.x+30,p.y-5],[p.x+27,p.y+1],[p.x+5,p.y+4]],'#f3f4e9','#b9c3ba',.7);}}
    const ground=screen({x:110,y:-88});
    if(ground.y>-100&&ground.y<height+160){
      path([[0,ground.y+70],[ground.x-30,ground.y],[ground.x+85,ground.y-9],[width,ground.y+61],[width,height+5],[0,height+5]],r===3?'#d9dfcf':'#b9c4a1','#85946f',1.2);
      ctx.save();ctx.translate(ground.x-38,ground.y-2);ctx.scale(scale,scale);
      if (stones['canvas-tent']?.naturalWidth) ctx.drawImage(stones['canvas-tent'],-39,-52,77,65);
      else {
      path([[-30,0],[0,-40],[36,3],[5,10]],'#d6ba8a','#798264',1.3);path([[0,-40],[5,10],[36,3],[13,-33]],'#b3aa7f','#798264',1);
      path([[0,-23],[-16,3],[5,10]],'#747d61','#76825f',.7);line([[-30,0],[-44,5]],'#7c8a68');
      }
      ctx.restore();
    }
    ctx.fillStyle='#526545';ctx.globalAlpha=.055;
    for(let y=6;y<height;y+=11) for(let x=(y%17);x<width;x+=17) ctx.fillRect(x,y,.7,1);
    ctx.globalAlpha=1;
  }
  function supplyIcon(h,p){
    if(!h.reward||state.collected.includes(state.pitch+':'+h.id))return;
    const sign=h.x>230?1:-1,x=p.x+sign*27,y=p.y-16;
    ctx.save();ctx.translate(x,y);ctx.scale(.85,.85);
    if(h.reward==='food'){path([[-7,-9],[5,-9],[8,9],[-8,9]],'#e0c799','#83785d',1.2);line([[-6,-5],[6,-4]],'#9c855d');line([[0,-5],[0,7]],'#9c855d');}
    else if(h.reward==='tea'){path([[-5,-10],[5,-10],[6,10],[-6,10]],'#a8bfb6','#6c8478',1.2);path([[-3,-14],[3,-14],[3,-10],[-3,-10]],'#7a9686','#6c8478',1);line([[-5,-4],[5,-4]],'#769389');}
    else if(h.reward==='pitons'){line([[-6,11],[2,-7],[8,-3]],'#64756b',3);line([[-2,-8],[7,-4]],'#aab8ac',2);}
    else{path([[-8,-10],[8,-9],[7,12],[-8,10]],'#f7efce','#a18f64',1);line([[-5,4],[0,-3],[5,5]],'#8c9d79');line([[-4,-7],[4,-6]],'#ab9b70');}
    ctx.restore();
  }
  function drawHolds(){
    const m=getMap();ctx.setLineDash([2,7]);
    const core=m.hands.filter(h=>h.id[0]==='h').map(h=>{const p=screen(h);return[p.x,p.y];});line(core,'#b8a48088',1.4);
    for(const h of m.hands.filter(h=>h.id[0]==='b'&&h.reward)){
      const a=screen(m.hands.find(x=>x.id==='h'+h.row)),b=screen(h),c=screen(m.hands.find(x=>x.id==='h'+(h.row+1)));
      line([[a.x,a.y],[b.x,b.y],[c.x,c.y]],'#a2967899',1);
    }ctx.setLineDash([]);
    const current=screen(E.hand(state));
    if(started&&!dialog.open&&!state.pending){ctx.setLineDash([3,8]);circle(current.x,current.y,E.reach(state)*scale,null,'#62795325',1);ctx.setLineDash([]);}
    for(const f of m.feet){const p=screen(f);if(p.y<-15||p.y>height+15)continue;
      ctx.globalAlpha=state.pending?.82:.42;
      path([[p.x-6,p.y+3],[p.x+1,p.y-3],[p.x+7,p.y+2]],f.kind==='edge'?'#b39e7c':'#8e9f7e','#697a5d',.8);
      ctx.globalAlpha=1;
    }
    for(const h of m.hands){const p=screen(h);if(p.y<-30||p.y>height+40)continue;
      const rock = stones[h.kind==='ledge' ? 'ledge' : h.kind==='loose' ? 'grip' : 'crag'];
      if (rock?.naturalWidth) {
        const w = h.kind==='ledge' ? 55 : h.kind==='crimp' ? 15 : 22;
        const height = h.kind==='ledge' ? 25 : w*.82;
        ctx.drawImage(rock,p.x-w/2,p.y-height*.43,w,height);
        if (h.sheltered) line([[p.x-20,p.y-4],[p.x-18,p.y-14],[p.x-11,p.y-6]],'#547336',2);
      } else if(h.kind==='ledge'){
        path([[p.x-23,p.y+2],[p.x-14,p.y-5],[p.x+22,p.y-4],[p.x+29,p.y+3],[p.x+17,p.y+8],[p.x-24,p.y+7]],'#9caa85','#62755a',1.2);
        line([[p.x-18,p.y-3],[p.x+19,p.y-3]],'#edf0d9',1.5);
        if(h.sheltered){line([[p.x-19,p.y-5],[p.x-18,p.y-13],[p.x-14,p.y-8],[p.x-11,p.y-16]],'#798c68',1);}
      }else{
        const small=h.kind==='crimp',r=small?6:9;
        path([[p.x-r,p.y+3],[p.x-r+2,p.y-3],[p.x+2,p.y-6],[p.x+r,p.y-2],[p.x+r+2,p.y+4],[p.x-2,p.y+7]],h.kind==='loose'?'#c4a286':'#b9c2a3',h.kind==='loose'?'#966e52':'#69795e',1.2);
        line([[p.x-3,p.y-2],[p.x+4,p.y-3]],'#f1f0d5',1.7);
        if(h.kind==='loose')line([[p.x-2,p.y-4],[p.x+2,p.y+1],[p.x,p.y+5]],'#9c6c54',1);
      }
      if(h.id===state.hold||h.id===state.pending)circle(p.x,p.y,15*scale,null,h.id===state.pending?'#bc8853':'#6d8760',1.5);
      supplyIcon(h,p);
    }
    const top=screen({x:m.hands.find(h=>h.id==='h'+E.ROWS).x+25,y:m.height});
    if(top.y>-30&&top.y<height && stones.flag?.naturalWidth) ctx.drawImage(stones.flag,top.x-4,top.y-46,39,49);
    else if(top.y>-30&&top.y<height){line([[top.x,top.y],[top.x,top.y-43]],'#73836a',1.5);path([[top.x,top.y-43],[top.x+25,top.y-36],[top.x,top.y-29]],E.region(state)===3?'#b88865':'#c3aa79','#8c815e',1);}
  }
  function climber(){
    const h=E.hand(state),f=E.foot(state),target=E.hand(state,state.pending||state.hold);
    if(!visualHand)visualHand={x:h.x,y:h.y};
    visualHand.x+=(h.x-visualHand.x)*(reducedMotion?1:.24);visualHand.y+=(h.y-visualHand.y)*(reducedMotion?1:.24);
    const shift=state.pending?(target.y-h.y)*.32:0;
    const shoulder=screen({x:visualHand.x+5,y:visualHand.y-27+shift}),hip=screen({x:visualHand.x+4,y:visualHand.y-55+shift*.5}),head=screen({x:visualHand.x+7,y:visualHand.y-16+shift});
    const left=screen(h),right=screen(state.pending?target:{x:h.x+12,y:h.y-2}),feet=screen(f);
    if(state.anchor){const anchor=screen(E.hand(state,state.anchor.hold));
      ctx.beginPath();ctx.moveTo(anchor.x-10,anchor.y+3);ctx.quadraticCurveTo(Math.min(anchor.x,hip.x)-32,Math.max(anchor.y,hip.y)+38,hip.x,hip.y);
      ctx.strokeStyle=E.protectedByRope(state)?'#ac8057':'#aa7b6d';ctx.lineWidth=2.5;ctx.setLineDash(E.protectedByRope(state)?[]:[4,4]);ctx.stroke();ctx.setLineDash([]);
      line([[anchor.x-16,anchor.y-2],[anchor.x-7,anchor.y+2],[anchor.x-14,anchor.y+12]],'#596d65',3);circle(anchor.x-12,anchor.y+8,4,null,'#73857a',1.4);
    }
    const limb=(a,b,bend,color,size)=>{line([[a.x,a.y],[(a.x+b.x)/2+bend,(a.y+b.y)/2],[b.x,b.y]],'#5d4932',size+2);line([[a.x,a.y],[(a.x+b.x)/2+bend,(a.y+b.y)/2],[b.x,b.y]],color,size);};
    limb(hip,feet,-9*scale,'#53727e',7*scale);const other={x:feet.x+19*scale,y:feet.y-4*scale};limb({x:hip.x+5*scale,y:hip.y},other,8*scale,'#53727e',6*scale);
    line([[feet.x-4,feet.y+2],[feet.x+6,feet.y+2]],'#4c5c50',5*scale);line([[other.x-3,other.y],[other.x+7,other.y]],'#4c5c50',5*scale);
    limb(shoulder,left,-11*scale,'#bd6239',6*scale);limb({x:shoulder.x+7*scale,y:shoulder.y+2*scale},right,11*scale,'#bd6239',6*scale);
    path([[shoulder.x-9*scale,shoulder.y],[shoulder.x+10*scale,shoulder.y],[hip.x+11*scale,hip.y+4*scale],[hip.x-10*scale,hip.y+4*scale]],'#c66a3e','#576047',1.3);
    path([[shoulder.x-8*scale,shoulder.y+2],[shoulder.x-17*scale,shoulder.y+6],[hip.x-13*scale,hip.y-2],[hip.x-4*scale,hip.y-3]],'#a18b52','#5e7556',1.2);
    line([[shoulder.x-11*scale,shoulder.y+11*scale],[hip.x-7*scale,hip.y-9*scale]],'#b5c5a3',1.1);
    circle(head.x,head.y,8.5*scale,'#f4c294','#5c614d',1.1);
    path([[head.x-9*scale,head.y-1*scale],[head.x-7*scale,head.y-8*scale],[head.x+4*scale,head.y-11*scale],[head.x+11*scale,head.y-3*scale]],'#d2a34e','#6f755a',1.1);
    line([[head.x-10*scale,head.y-1*scale],[head.x+11*scale,head.y-3*scale]],'#8f936d',1);
    circle(head.x+3.8*scale,head.y+1.4*scale,1.15*scale,'#594e42',null);
    line([[head.x+4*scale,head.y+2*scale],[head.x+6*scale,head.y+4*scale],[head.x+4.3*scale,head.y+5.2*scale]],'#946d59',.75);
    line([[shoulder.x+2*scale,shoulder.y+7*scale],[shoulder.x+6*scale,shoulder.y+12*scale],[hip.x+4*scale,hip.y-7*scale]],'#8e6754',.75);
    line([[hip.x-9*scale,hip.y],[hip.x+10*scale,hip.y-2*scale]],'#526858',2.6*scale);
    circle(left.x,left.y,3.6*scale,'#efe0c1','#77755c',.7);circle(right.x,right.y,3.6*scale,'#efe0c1','#77755c',.7);
  }
  function weatherDraw(){
    const w=E.weather(state).id,time=reducedMotion?0:state.elapsed;
    if(w==='rain'||w==='snow'){
      ctx.globalAlpha=w==='snow'?.65:.28;
      for(let i=0;i<30;i++){const x=(i*73+time*(w==='snow'?7:19))%(width+30)-15,y=(i*43+time*(w==='snow'?15:91))%(height+40)-20;
        if(w==='snow')circle(x,y,1.8,'#fffef4',null);else line([[x,y],[x-4,y+13]],'#718c8b',.8);}
      ctx.globalAlpha=1;
    }
    if(w==='wind'||w==='breeze'){
      ctx.globalAlpha=.35;
      for(let i=0;i<6;i++){const x=(i*157+time*23)%(width+80)-40,y=height*.25+i*47;line([[x,y],[x+27,y-2],[x+41,y]],'#91a58a',1);}
      ctx.globalAlpha=1;
    }
  }
  function draw(){
    if(!width||!height)return;
    ctx.lineCap='round';ctx.lineJoin='round';background();drawHolds();climber();weatherDraw();
  }
  function frame(now){
    const dt=lastFrame?Math.min((now-lastFrame)/1000,.1):0;lastFrame=now;
    if(started&&!dialog.open){
      const beforeFalls=state.falls;E.tick(state,dt);
      if(state.falls!==beforeFalls){persist();if(state.last==='caught')notify('caught');phaseDialog();}
    }
    const target=E.hand(state).y;
    if(previousPitch!==state.pitch){camera=0;previousPitch=state.pitch;visualHand=null;}
    camera+=(target-camera)*(reducedMotion?1:.17);if(Math.abs(target-camera)<.05)camera=target;
    if(now-lastUI>140){render();lastUI=now;}
    else syncTargets();
    draw();
    if(now>noticeUntil)$('notice').classList.remove('show');
    if(started&&now-lastSave>2500){persist();lastSave=now;}
    requestAnimationFrame(frame);
  }
  $('restButton').addEventListener('click',()=>act('rest'));
  $('pitonButton').addEventListener('click',()=>act('piton'));
  $('foodButton').addEventListener('click',()=>act('food'));
  $('teaButton').addEventListener('click',()=>act('tea'));
  $('cancelButton').addEventListener('click',()=>act('cancel'));
  $('pauseButton').addEventListener('click',()=>{if(started)showDialog('pause');});
  $('helpButton').addEventListener('click',()=>showDialog('help'));
  $('mapButton').addEventListener('click',()=>showDialog('map'));
  $('dialogClose').addEventListener('click',closeExtra);
  dialog.addEventListener('cancel',event=>{event.preventDefault();if(['help','map','pause','restart'].includes(dialogKind))closeExtra();});
  window.addEventListener('keydown',event=>{
    if(event.repeat||event.ctrlKey||event.metaKey||event.altKey)return;
    if(dialog.open)return;
    const key=event.key.toLowerCase();
    if(key==='escape'){event.preventDefault();showDialog('pause');return;}
    const actions={r:'rest',p:'piton',e:'food',t:'tea'};
    if(actions[key]){event.preventDefault();act(actions[key]);}
    else if(/^[1-9]$/.test(key)){const button=$('holds').querySelector('[data-number="'+key+'"]');if(button){event.preventDefault();button.click();}}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&started){if(!dialog.open&&state.phase==='climbing')showDialog('pause');persist();}lastFrame=performance.now();});
  window.addEventListener('pagehide',persist);
  window.addEventListener('boopland:languagechange',()=>{targetSignature='';render(true);if(dialog.open)showDialog(dialogKind);if(noticeKey)setText('notice',t(noticeKey));});
  new ResizeObserver(resize).observe(stage);
  // Read-only integration surface for browser assertions. Play still goes through the visible controls.
  window.SummitJournal = Object.freeze({ getState:()=>JSON.parse(E.serialize(state)).state, storageKey:KEY });
  render(true);showDialog('intro');requestAnimationFrame(frame);
})();
