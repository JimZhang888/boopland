(() => {
  'use strict';
  const extraText = {
    copy: ["复制题码","Copy code","問題をコピー","코드 복사","Copier le code","Code kopieren","Copiar código","Copiar código", "Sao chép mã", "Kod kopyala", "Salin kode", "複製題碼", "Копирование кода", "Copia il codice"],
    play: ["用题码挑战","Play a code","コードで挑戦","코드로 도전","Jouer un code","Code spielen","Jugar con código","Usar código", "Đánh mã", "Kod oynat", "Mainkan kode", "用題碼挑戰", "Играть код", "Riprodurre un codice"],
    privacy: ["题码含地图和最佳路线。导入保留你的草稿。","Codes include the room and best route. Your draft stays safe.","マップと最良手順を共有。下書きは残ります。","맵과 최고 경로를 공유해요. 초안은 유지됩니다.","Salle et meilleur trajet inclus. Brouillon conservé.","Raum und bester Weg. Entwurf bleibt erhalten.","Incluye sala y mejor ruta. Se conserva el borrador.","Inclui sala e melhor rota. O rascunho é mantido.", "Mã bao gồm phòng và đường đi tốt nhất. Tờ trình của anh vẫn an toàn.", "Kodlar oda ve en iyi rotayı içerir. Draft'ın güvende.", "Kode termasuk kamar dan rute terbaik. Draftmu tetap aman.", "題碼含地圖和最佳路線。匯入保留你的草稿。", "Коды включают комнату и лучший маршрут. Ваша черновая остается в безопасности.", "I codici includono la camera e il percorso migliore. La tua bozza rimane al sicuro."],
    manual: ["已选中，请手动复制","Selected. Copy manually.","選択済み。コピーしてください","선택됨. 직접 복사하세요","Sélectionné. Copiez le code.","Markiert. Bitte kopieren.","Seleccionado. Copia el código.","Selecionado. Copie o código.", "Đã chọn. Sao chép bằng tay.", "Seçildi. Elden kopyala.", "Dipilih. Salin secara manual.", "已選中，請手動複製", "Выбран. Копирование вручную.", "Selezionato. Copia manualmente."],
    copied: ["已复制题码","Code copied","コピーしました","코드 복사됨","Code copié","Code kopiert","Código copiado","Código copiado", "Mã đã sao chép", "Kod kopyalandı", "Kodenya disalin", "已複製題碼", "Код копирован", "Codice copiato"],
    versus: ["推数　你 {you} · 好友 {other}","Pushes · You {you} · Friend {other}","押した回数　自分 {you}・友達 {other}","밀기 · 나 {you} · 친구 {other}","Poussées · Vous {you} · Ami {other}","Schübe · Du {you} · Freund {other}","Empujes · Tú {you} · Amigo {other}","Empurrões · Você {you} · Amigo {other}", "Đẩy · Anh {you} · Bạn {other}", "İtmeler · Sen {you} · Arkadaş {other}", "Mendorong · Kau {you} · Teman {other}", "推數　你 {you} · 好友 {other}", "Пулсы · Вы {you} · Друг {other}", "Spinge · Tu {you} · Amico {other}"]
  };
  BooplandI18n.register('cat-sokobanPlus', Object.fromEntries(BooplandI18n.languages.map(({code}, i) =>
    [code, Object.fromEntries(Object.entries(extraText).map(([key, values]) => [key, values[i]]))])));
  const plus = (key, args) => BooplandI18n.t('cat-sokobanPlus.' + key, args);

  const E = window.CatSokoban, source = window.CatSokobanLevels, maps = source.slice();
  const levels = maps.map(map => E.parse(map.rows));
  const i18n = window.BooplandI18n, t = (key, values) => i18n.t('catSokoban.' + key, values);
  const $ = id => document.getElementById(id);
  const board = $('board'), dialog = $('dialog'), content = $('dialog-content');
  const storageKey = 'boopland-cat-sokoban-v1', svgNS = 'http://www.w3.org/2000/svg';
  let current = 0, records = {}, state, cat, crates = [], statusKey = 'ready';
  let dialogMode = '', winTimer = 0, newBest = false, pointer = null, lastKeyMove = 0, selectedChapter = 0;
  let walkTimer = 0, walkQueue = [];
  let selection = null, holdTimer = 0;
  const total = maps.length, chapters = total / 6;
  const icons = ['paw','crate','tunnel','bell','ice','arrow','tunnel','bell','arrow','ice','tunnel','cat'];
  const names = { U:'up', R:'right', D:'down', L:'left' }, symbols = { U:'↑', R:'→', D:'↓', L:'←' };
  const themes = ['morning','attic','moon','garden','frost','ribbon','moon','garden','ribbon','frost','attic','frost','garden','morning'];
  const rank = (pushes, par) => pushes <= par ? 3 : pushes <= par + Math.max(3, Math.ceil(par / 3)) ? 2 : 1;
  const map = () => maps[current];
  const story = () => current < total;
  const recordRank = index => records[maps[index].id] ? rank(records[maps[index].id].bestPushes, maps[index].par) : 0;
  const completed = () => maps.slice(0,total).filter(m => records[m.id]).length;
  const today = () => {
    const d = new Date();
    return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()) / 86400000;
  };
  const dateName = day => new Date(day * 86400000).toISOString().slice(0,10);
  const title = (i,old=classic) => t((!old && i>=2 && i<=5 ? 'name' : 'level')+(i+1));
  const roomName = () => story() ? title(current) : map().day != null ? t('daily') : t('editor');
  const pattern = E.pattern;
  const template = '     ' + '     ' + ' @$ .' + '     ' + '     ';
  let clue = null, classic = false, browsingClassic = false, poseTimer;
  const roomSet = old => old ? source.original : source;
  function switchBook(old) {
    if (old === classic) return;
    classic = old;
    roomSet(old).forEach((m,i) => {
      if (maps[i] !== m) { maps[i] = m; levels[i] = E.parse(m.rows); }
    });
  }
  const isNew = i => !classic && source.original[i] !== source[i];
  let draft = template, brush = '#', draftUndo = [], editorMessage = '', guide = '', review, suspended, memoryOnly = false;
  const runs = {};
  let rival=null, incoming='', published;
  const custom=E.custom;
  function daily(day) { return { ...source.daily(day), day }; }
  function extra(m) {
    maps[total] = m;
    levels[total] = E.parse(m.rows);
    current = total;
  }
  function readProgress() {
    let saved;
    try { published=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storageKey); saved=JSON.parse(published); }
    catch (e) { memoryOnly = !(e instanceof SyntaxError); return ''; }
    if (saved?.version !== 1) return '';
    if (typeof saved.draft === 'string' && pattern.test(saved.draft)) draft = saved.draft;
    const validIndex = i => Number.isInteger(i) && i >= 0 && i < total;
    current = validIndex(saved.level) ? saved.level : 0;
    // An unfinished pre-update room must replay against its original geometry.
    const active = saved.level === total ? saved.suspended : saved;
    const resumeOld = saved.classic === undefined && active?.replay && validIndex(active.level)
      && source.original[active.level] !== source[active.level];
    switchBook(saved.classic === true || !!resumeOld);
    if (validIndex(saved.suspended?.level)) {
      const {level,replay} = saved.suspended;
      suspended = {level, replay: E.serialize(E.replay(levels[level],replay))};
    }
    const known = [...new Set([...source,...source.original])];
    for (let i=0; i<7; i++) known.push(daily(today()-i));
    if (saved.level === total) {
      if (Number.isInteger(saved.day) && Math.abs(saved.day) < 1000000) extra(daily(saved.day));
      else {
        const m = custom(saved.custom);
        if (m?.par) {
          extra(m);
          if(Number.isInteger(saved.target)&&saved.target>=m.par&&saved.target<=20000) rival={id:m.id,pushes:saved.target};
        }
      }
      if (!story()) known.push(map());
    }
    for (const m of known) {
      const r = saved.records?.[m.id];
      if (r && Number.isInteger(r.moves) && r.moves > 0 && r.moves <= 20000 &&
          Number.isInteger(r.pushes) && r.pushes >= m.par && r.pushes <= r.moves) {
        records[m.id] = { moves:r.moves, pushes:r.pushes, bestPushes:
          Number.isInteger(r.bestPushes) && r.bestPushes >= m.par && r.bestPushes <= r.pushes ? r.bestPushes : r.pushes };
        const route = saved.runs?.[m.id];
        if (route) {
          const result = E.replay(E.parse(m.rows),route);
          if (result.won) runs[m.id] = route;
        }
      }
    }
    return current === saved.level ? saved.replay : '';
  }

  function saveProgress() {
    try {
      const storage=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage);
      const id=map().id;
      if (map().day!=null && map().day!==today()) {
        const raw=storage.getItem(storageKey);
        const remote=raw===published?null:JSON.parse(raw);
        if (remote?.version===1 && remote.day===today()) {
          // Only add a finished older route. Never rewind today's replay.
          if (state.won && records[id] && (!remote.records?.[id] || records[id].bestPushes<remote.records[id].bestPushes)) {
            remote.records={...remote.records,[id]:records[id]};
            remote.runs={...remote.runs,[id]:runs[id]};
            storage.setItem(storageKey,JSON.stringify(remote));
          }
          return;
        }
      }
      const raw=JSON.stringify({ version: 1, level: current, classic, records, runs,
        replay: E.serialize(state), draft, day:map().day, custom:map().text, target:rival?.id===map().id?rival.pushes:null, suspended });
      storage.setItem(storageKey,raw);
      published=raw;
      memoryOnly = false;
    } catch { memoryOnly = true; }
    $('offline').hidden = !memoryOnly;
  }

  function visit(m) {
    if (story()) suspended = { level:current, replay:E.serialize(state) };
    closeDialog(); extra(m); loadLevel(total);
  }

  function rule() {
    if (state.level.portals.size) return 'fishRule';
    if (state.level.ice.size && state.level.arrows.size) return 'bothRule';
    if (state.level.ice.size) return map().chapter === 9 ? 'brakeRule' : 'iceRule';
    if (state.level.arrows.size) return 'arrowRule';
    if (state.level.gates.size) return state.gateOpen ? 'gateOpened' : 'bellRule';
    return state.level.tunnels.size ? 'tunnelRule' : 'ready';
  }


  function svg(tag, attributes = {}, children = []) {
    const element = document.createElementNS(svgNS, tag);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
    children.forEach(child => element.append(child));
    return element;
  }

  function use(name, size = 64) { return svg('use', { href: '#' + name, width: size, height: size }); }
  function position(element, cell) {
    const x = cell % state.level.width, y = Math.floor(cell / state.level.width);
    element.style.transform = `translate(${x * 64}px, ${y * 64}px)`;
    element.dataset.cell = String(cell);
  }

  function buildBoard() {
    const level = state.level;
    const width = level.width * 64, height = level.height * 64;
    document.body.dataset.theme = themes[maps[current].chapter];
    board.setAttribute('viewBox', `40 -17 ${width - 80} ${height - 18}`);
    board.innerHTML = window.CatSokobanArt;
    const terrain = svg('g', { 'aria-hidden': 'true' });
    terrain.innerHTML = window.CatRoom(width,height,document.body.dataset.theme);
    for (let y = 0; y < level.height; y++) for (let x = 0; x < level.width; x++) {
      const cell = y * level.width + x;
      if (level.floors.has(cell)) {
        if (level.portals.has(cell)) terrain.append(svg('use',{href:'#fish-art',class:'fish-tile', x:x*64, y:y*64, width:64,height:64}));
        if (level.ice.has(cell)) terrain.append(svg('use', {href:'#ice-art', x:x*64, y:y*64, width:64, height:64}));
        if (level.arrows.has(cell)) {
          const a = Object.keys(E.DIRECTIONS).indexOf(level.arrows.get(cell))*90;
          terrain.append(svg('use',{href:'#arrow-art', x:x*64, y:y*64, width:64, height:64,
            transform:`rotate(${a} ${x*64+32} ${y*64+32})`}));
        }
        if (level.goals.has(cell)) terrain.append(svg('use', { href: '#goal-art', x: x * 64, y: y * 64, width: 64, height: 64 }));
        if (level.tunnels.has(cell)) terrain.append(svg('use', { href: '#tunnel-art', x: x * 64, y: y * 64, width: 64, height: 64 }));
        if (level.bells.has(cell)) terrain.append(svg('use', { class: 'bell-tile', href: '#bell-art', x: x * 64 + 5, y: y * 64 + 5, width: 54, height: 54 }));
        if (level.gates.has(cell)) terrain.append(svg('use', { class: 'gate-tile', href: '#gate-art', x: x * 64, y: y * 64, width: 64, height: 64 }));
      } else if (x > 0 && y > 0 && x < level.width - 1 && y < level.height - 1) {
        const type = (x + y + Math.floor(x/3) + map().chapter) % 3 === 0 ? 'books' : 'wall';
        terrain.append(svg('rect',{x:x*64,y:y*64,width:64,height:64,fill:'var(--wall)'}),
          svg('use', { href: '#'+type+'-art', x: x * 64 - 1, y: y * 64 - 2, width: 66, height: 66 }));
      }
    }
    board.append(terrain);
    board.append(svg('g', { id:'trail', 'aria-hidden':'true' }));
    board.append(svg('g', { id: 'footprint', class: 'footprint', 'aria-hidden': 'true' }, [svg('use', { href: '#paw-art', x: 18, y: 18, width: 28, height: 28, color: '#9c967e' })]));
    crates = state.boxes.map(cell => {
      const mark = svg('g', { class: 'check' }, [
        svg('circle', { cx: 49, cy: 48, r: 10.5, fill: '#516f53', stroke: '#fff5d9', 'stroke-width': 1.8 }),
        svg('path', { d: 'M43.5 48l4 4 7-8', stroke: '#fff9e4', fill: 'none', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
      ]);
      const crate = svg('g', { class: 'actor crate', 'aria-hidden': 'true' }, [svg('ellipse',{cx:32,cy:56,rx:27,ry:5,fill:'#7d4d28',opacity:.23}),use('crate-art'), mark,
        svg('g',{class:'cargo-tag'},[svg('use',{href:'#fish-art',x:40,y:39,width:24,height:24})]),
        svg('path',{class:'spark',d:'M10 9l-2 -4m6 5l2 -6M52 11l5 -4M53 16h6M7 47l-5 3M55 49l5 4',stroke:'#fff4b9','stroke-linecap':'round','stroke-width':3})]);
      position(crate, cell); board.append(crate); return crate;
    });
    cat = svg('g', { class: 'actor cat', 'data-facing': state.history.at(-1)?.direction || (current === 0 ? 'right' : 'down'), 'aria-hidden': 'true' });
    cat.innerHTML = window.Kitten.actor;
    position(cat, state.player); board.append(cat);
    board.append(svg('g', {id:'signals','aria-hidden':'true'}));
    update();
  }

  function update() {
    const placed = E.placed(state), best = records[maps[current].id];
    $('chapter').textContent = story() ? `${classic ? t('classic')+' · ' : ''}${t('chapter' + map().chapter)}  ·  ${String(current+1).padStart(2,'0')} / ${total}`
      : map().day != null ? dateName(map().day) : '5 × 5';
    $('level-name').textContent = roomName();
    $('offline').hidden = !memoryOnly;
    $('review').disabled = !state.moves && !runs[map().id];
    $('review').setAttribute('aria-label', t('review'));
    $('hint').setAttribute('aria-label', t('hint'));
    $('levels').setAttribute('aria-label', t('chooseLevel'));
    $('moves').textContent = state.moves;
    $('pushes').textContent = state.pushes;
    $('placed').textContent = `${placed} / ${state.boxes.length}`;
    $('best').textContent = best ? t('bestValue',best) + ' · ' + t('pushes') + ' ' + best.bestPushes : '—';
    $('challenge').textContent = t('par', { count: maps[current].par });
    $('medals').textContent = '✿'.repeat(recordRank(current)) + '❀'.repeat(3 - recordRank(current));
    if(rival?.id===map().id)$('challenge').textContent+=' · ⚑ '+rival.pushes;
    $('challenge').parentElement.setAttribute('aria-label', t('medalLabel', { count: recordRank(current), par: maps[current].par }));
    $('undo').disabled = state.history.length === 0;
    $('restart').disabled = state.moves === 0;
    $('next').hidden = !state.won;
    $('next').querySelector('span').textContent = t(current >= total - 1 ? 'chooseLevel' : 'next');
    const risks = E.risks(state), signals = $('signals');
    signals.replaceChildren();
    for (const {to} of risks) {
      const warning = svg('g', {class:'risk'},[use('warning-art')]);
      position(warning,to); signals.append(warning);
    }
    if (clue) {
      const ring=svg('g',{class:'clue'},[
        svg('path',{d:'M5 15 Q7 1 38 3 T61 34 Q62 60 33 61 T5 15Z', fill:'none',stroke:'#44765b','stroke-width':3,'stroke-dasharray':'7 3'})
      ]);
      position(ring,clue.pos); signals.append(ring);
    }
    if (guide) drawGuide(signals);
    if (selection) {
      signals.replaceChildren();
      const ring = (cell, r, color) => {
        const marker = svg('g', {}, [svg('circle', {cx:32,cy:32,r,fill:'none',stroke:color,'stroke-width':3.5,'stroke-dasharray':'6 3'})]);
        position(marker,cell); signals.append(marker);
      };
      ring(selection.box, 30, '#9a5722');
      for (const {end,arrow,direction} of selection.options) {
        ring(end, 25, '#34715a');
        const marker = svg('g', {'data-side':direction}, [
          svg('circle',{cx:32,cy:32,r:19,fill:'#37684f',stroke:'#fcf6e6','stroke-width':2}),
          svg('path',{d:'M32 42V22M23 31l9-9 9 9',stroke:'#fffaf0','stroke-linecap':'round','stroke-width':4,fill:'none',
            transform:'rotate('+Object.keys(E.DIRECTIONS).indexOf(direction)*90+' 32 32)'})
        ]);
        position(marker,arrow); signals.append(marker);
      }
    }
    const hint = clue ? t('remaining',{count:clue.pushes}) : guide ? t('follow') + ' ' + [...guide].map(c => symbols[c]).join(' ') : '';
    const msg = state.won ? 'solved' : risks.length ? 'risk' : statusKey === 'ready' ? rule() : statusKey;
    const icon = {fishRule:'fish', transferred:'fish', exitFull:'fish', bellRule:'bell', gateOpened:'bell', tunnelRule:'tunnel', iceRule:'ice', brakeRule:'ice', bothRule:'ice', arrowRule:'arrow', risk:'warning', stuck:'warning', blocked:'warning'};
    $('status-icon').setAttribute('href','#'+(hint?'crate':icon[msg] || 'goal')+'-art');
    $('status').textContent = selection ? t(selection.options.length ? 'chooseSide' : 'blocked') : hint || t(msg);
    $('status').parentElement.classList.toggle('warning', !selection && !guide && !clue && !state.won && (statusKey === 'stuck' || risks.length > 0));
    board.setAttribute('aria-label', t('boardLabel', { level: story() ? current + 1 : roomName(), row: Math.floor(state.player / state.level.width) + 1, col: state.player % state.level.width + 1, placed, total: state.boxes.length }));
    board.dataset.won = String(state.won);
    board.dataset.open = String(state.gateOpen);
    position(cat, state.player);
    state.boxes.forEach((cell, index) => {
      position(crates[index], cell);
      crates[index].classList.toggle('is-placed', state.level.goals.has(cell));
      crates[index].classList.toggle('on-fish', state.level.portals.has(cell));
    });
  }

  function drawGuide(layer) {
    const point = p => [p%state.level.width*64+32,Math.floor(p/state.level.width)*64+32];
    let pos = state.player;
    const line = [point(pos)];
    for (const c of guide) {
      pos = E.neighbor(state.level,pos,names[c]);
      line.push(point(pos));
    }
    const d = names[guide.at(-1)], target = E.entry(state,pos,d);
    if (state.level.portals.has(target)) {
      const [cx,cy]=point(state.level.portals.get(target));
      layer.append(svg('circle',{cx,cy,r:30,fill:'none',stroke:'#7049a4','stroke-width':3,'stroke-dasharray':'4 4'}));
    }
    line.push(point(target));
    layer.append(svg('polyline',{points:line.join(' '),stroke:'#517854',fill:'none','stroke-width':4,
      'stroke-dasharray':'3 8','stroke-linecap':'round'}));
    const [x,y]=point(target);
    layer.append(svg('circle',{cx:x,cy:y,r:16,fill:'#517854',stroke:'#fffce8','stroke-width':2}),
      svg('path',{d:'M0 9V-9M-7 -2L0 -9L7 -2', transform:`translate(${x} ${y}) rotate(${90*Object.keys(E.DIRECTIONS).indexOf(d)})`,
      fill:'none',stroke:'#fffce8','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'}));
  }

  function resetPose() {
    clearTimeout(poseTimer);
    cat.classList.remove('walking','pushing','bump');
  }

  // Teleport in two pieces, never drag the box through intervening walls.
  function transfer(crate, from, via, to) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const at = (p,scale) => {
      const x=p % state.level.width*64, y=Math.floor(p/state.level.width)*64;
      return `translate(${x+32}px,${y+32}px) scale(${scale}) translate(-32px,-32px)`;
    };
    crate.animate([
      {transform:at(from,1)},
      {transform:at(via,.94),offset:.38},
      {transform:at(via,.1),opacity:0,offset:.56},
      {transform:at(to,.1),opacity:0,offset:.57},
      {transform:at(to,1.09),opacity:1,offset:.9},
      {transform:at(to,1)}
    ],{duration:360,easing:'ease-out'});
  }

  function loadLevel(index, route = '') {
    stopWalking(); clearTimeout(poseTimer);
    clearTimeout(winTimer); pointer = null; newBest = false;
    current = index; guide = ''; clue = null; selection = null;
    if (story()) suspended = undefined;
    state = E.replay(levels[current],route); statusKey = E.deadlocked(state) ? 'stuck' : 'ready';
    buildBoard(); saveProgress();
  }

  function rememberWin() {
    const previous = records[maps[current].id];
    newBest = !previous || state.moves < previous.moves || (state.moves === previous.moves && state.pushes < previous.pushes);
    const route = E.serialize(state);
    const past = runs[map().id] && E.replay(state.level,runs[map().id]);
    if (!past || state.pushes < past.pushes || (state.pushes === past.pushes && route.length < past.moves)) {
      runs[map().id] = route;
    }
    const bestPushes = Math.min(previous?.bestPushes ?? Infinity, state.pushes);
    if (newBest) records[maps[current].id] = { moves: state.moves, pushes: state.pushes, bestPushes };
    else previous.bestPushes = bestPushes;
  }

  function stopWalking() {
    clearTimeout(walkTimer); walkTimer = 0; walkQueue = [];
    $('trail')?.replaceChildren();
  }

  function selectBox(box) {
    stopWalking(); guide=''; clue=null;
    selection = {box, options:E.sides(state,box)};
    update();
  }

  function commitSide(option) {
    selection = null; update();
    if (option) walkTo(option.behind, option);
  }

  function walkTo(cell, option = null) {
    stopWalking();
    if (dialog.open || document.hidden || state.won) return;
    const adjacent = Object.keys(E.DIRECTIONS).find(name => E.neighbor(state.level, state.player, name) === cell);
    if (!option && adjacent) { move(adjacent); return; }
    if (!option && state.boxes.includes(cell)) { selectBox(cell); return; }
    const path = option ? option.path.slice() : E.walkPath(state, cell);
    if (!path) { statusKey = E.deadlocked(state) ? 'stuck' : 'blocked'; update(); return; }
    walkQueue = path;
    function step() {
      const direction = walkQueue.shift();
      if (!direction) {
        stopWalking();
        if (option && state.player === cell && E.neighbor(state.level,cell,option.direction) === option.box &&
            state.boxes.includes(option.box) && E.landing(state,option.box,option.direction) === option.end) move(option.direction);
        return;
      }
      if (!move(direction, true) || state.won || (!option && !walkQueue.length)) { stopWalking(); return; }
      const trail = $('trail');
      trail.replaceChildren();
      let p = state.player;
      for (const d of walkQueue) {
        p = E.neighbor(state.level,p,d);
        const dot = svg('g', {}, [svg('circle', {
          cx:32,cy:32,r:p===cell?8:3.7,stroke:'#fff8d9','stroke-width':1.8,fill:'#658053',opacity:.8
        })]);
        position(dot,p); trail.append(dot);
      }
      walkTimer = setTimeout(step, 140);
    }
    step();
  }

  function move(direction, automatic = false) {
    if (!automatic) { stopWalking(); selection = null; }
    if (dialog.open || document.hidden || state.won) return false;
    // Never turn an automatic walking step into an unintended push.
    if (automatic && state.boxes.includes(E.neighbor(state.level, state.player, direction))) return false;
    resetPose();
    cat.dataset.facing = direction;
    cat.dataset.lead = state.moves % 2 ? 'b' : 'a';
    const previousCell = state.player;
    const result = E.move(state, direction);
    if (!result.moved) {
      const box = E.neighbor(state.level,state.player,direction);
      const pad = E.neighbor(state.level,box,direction);
      const occupied = state.boxes.includes(box) && state.boxes.includes(state.level.portals.get(pad));
      statusKey = E.deadlocked(state) ? 'stuck' : occupied ? 'exitFull' : 'blocked';
      // Restart the short blocked-move feedback without animating the whole board.
      void cat.getBoundingClientRect(); cat.classList.add('bump');
      update(); return false;
    }
    statusKey = E.deadlocked(state) ? 'stuck' : result.opened ? 'gateOpened' : result.teleported ? 'transferred' : 'ready';
    if (result.pushed) clue = null;
    guide = guide[0] === E.LETTERS[direction] ? guide.slice(1) : '';
    cat.classList.toggle('pushing', result.pushed);
    if (result.pushed) {
      const crate = crates[result.box];
      crate.getAnimations().forEach(a=>a.cancel());
      const delta = Math.abs(result.via - state.player);
      const cells = delta >= state.level.width ? delta / state.level.width : delta;
      crate.style.transitionDuration = result.teleported ? '0s' : Math.min(.38, .17 + .065*(cells-1))+'s';
    }
    const footprint = $('footprint'); position(footprint, previousCell);
    footprint.firstChild.setAttribute('transform',`rotate(${Object.keys(E.DIRECTIONS).indexOf(direction)*90} 32 32)`);
    footprint.classList.remove('fading'); void footprint.getBoundingClientRect(); footprint.classList.add('fading');
    cat.classList.remove('bump', 'walking'); void cat.getBoundingClientRect(); cat.classList.add('walking');
    poseTimer = setTimeout(resetPose, result.pushed ? 242 : 185);
    if (result.pushed) { crates[result.box].classList.remove('settled'); void crates[result.box].getBoundingClientRect(); if (result.placed) crates[result.box].classList.add('settled'); }
    if (state.won) {
      rememberWin();
      const completedState = state;
      clearTimeout(winTimer);
      winTimer = setTimeout(() => { if (state === completedState && state.won && !dialog.open && !document.hidden) openDialog('win'); }, 520);
    }
    update();
    if (result.teleported) transfer(crates[result.box],state.player,result.via,state.boxes[result.box]);
    saveProgress(); return true;
  }

  function undo() {
    stopWalking();
    clearTimeout(winTimer);
    guide = ''; clue = null; selection = null;
    if (!E.undo(state)) { update(); return; }
    resetPose();
    cat.dataset.facing = state.history.at(-1)?.direction || (current === 0 ? 'right' : 'down');
    crates.forEach(c=>{ c.getAnimations().forEach(a=>a.cancel()); c.classList.remove('settled'); c.style.transitionDuration='0s'; });
    statusKey = E.deadlocked(state) ? 'stuck' : 'undone'; newBest = false;
    update(); saveProgress();
  }

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function action(textKey, name, primary = false) {
    const button = node('button', primary ? 'primary' : '', t(textKey));
    button.type = 'button'; button.dataset.action = name; return button;
  }

  function startReview(best) {
    const route = best ? runs[map().id] : E.serialize(state);
    if (!route) return;
    review = {route, index:0, best};
    openDialog('review');
  }

  function renderReview() {
    $('dialog-title').textContent = t('review');
    const {route,index,best} = review;
    const nav = node('div','mode-row');
    if (state.moves) nav.append(action('current','current',!best));
    if (runs[map().id]) nav.append(action('record','record',best));
    const scene = svg('svg',{viewBox:board.getAttribute('viewBox'),class:'review-board'});
    scene.append(board.children[1].cloneNode(true), ...crates.map(c=>c.cloneNode(true)),cat.cloneNode(true));
    const caption = node('p','readout');
    const scrub = node('input','scrub');
    scrub.type='range'; scrub.min=0; scrub.max=route.length; scrub.value=index;
    scrub.setAttribute('aria-label',t('moves'));
    const controls = node('div','mode-row');
    const buttons = [-2,-1,1,2].map((delta,i)=>{
      const b=node('button','',['«','‹','›','»'][i]);
      b.setAttribute('aria-label',(delta<0?'−':'+')+'1 '+t(Math.abs(delta)===1?'moves':'pushes'));
      b.title=b.getAttribute('aria-label');
      b.onclick=()=> {
        let n=review.index+Math.sign(delta);
        if (Math.abs(delta)===2) {
          const steps = E.replay(state.level,route).history;
          while (n>0 && n<route.length && steps[n-1].box<0) n+=Math.sign(delta);
        }
        show(n);
      };
      controls.append(b); return b;
    });
    const actions=node('div','dialog-actions');
    actions.append(action('close','close'),action('branch','branch',true));
    content.append(nav,scene,caption,controls,scrub,actions);
    function show(n) {
      review.index=n; scrub.value=n;
      const snapshot=E.replay(state.level,route.slice(0,n));
      scene.dataset.open=snapshot.gateOpen;
      const actor=scene.querySelector('.cat');
      position(actor,snapshot.player);
      actor.classList.remove('walking','pushing','bump');
      actor.dataset.facing=names[route[n-1]] || (current === 0 ? 'right' : 'down');
      scene.querySelectorAll('.crate').forEach((c,i)=>{
        position(c,snapshot.boxes[i]); c.classList.toggle('on-fish',state.level.portals.has(snapshot.boxes[i])); c.classList.toggle('is-placed',state.level.goals.has(snapshot.boxes[i]));
      });
      caption.textContent=t('moves')+' '+n+' / '+route.length+'  ·  '+t('pushes')+' '+snapshot.pushes+'   '+(symbols[route[n]]||'✓');
      buttons.forEach((b,i)=>b.disabled=i<2?!n:n===route.length);
    }
    scrub.oninput=()=>show(+scrub.value);
    show(index);
  }

  function hints() {
    $('dialog-title').textContent=t('hintTitle');
    content.append(node('p','hint-room',roomName()));
    const keys=[];
    if (state.level.portals.size) keys.push('fishHelp');
    if (state.level.ice.size) keys.push('iceRule','brakeRule');
    if (state.level.arrows.size) keys.push('arrowRule');
    if (state.level.tunnels.size) keys.push('tunnelRule');
    if (state.level.gates.size) keys.push('bellHelp');
    content.append(node('p','hint-note',t(!story() ? keys.shift() || 'helpPush' :
      isNew(current) && current<24 ? 'studio'+(current+1) : 'hint'+(current+1))));
    for (const key of keys) content.append(node('p','dialog-copy',t(key)));
    const actions=node('div','dialog-actions');
    if (!state.won) actions.append(action('showBox','showBox'),action('step','step',true));
    if (state.moves) actions.append(action('review','current'));
    if (state.won) actions.append(action('gotIt','close'));
    content.append(node('p','dialog-copy',t('hintNote')),actions,node('p','dialog-copy',t('sideHelp')));
  }

  function suggest(boxOnly) {
    const answer=E.solve(state);
    if (!answer.route) {
      const note=content.querySelector('.hint-note');
      note.textContent=t(answer.dead?'noRoute':'tooHard');
      note.scrollIntoView({block:'nearest'});
      return;
    }
    guide='';
    let pos=state.player;
    for (const letter of answer.route) {
      guide+=letter;
      pos=E.neighbor(state.level,pos,names[letter]);
      if (state.boxes.includes(pos)) break;
    }
    clue=boxOnly ? {pos,pushes:answer.pushes} : null;
    if (boxOnly) guide='';
    closeDialog(); update();
  }

  function renderDays() {
    $('dialog-title').textContent=t('daily');
    const list=node('div','days');
    for(let i=0;i<7;i++) {
      const day=today()-i, m=daily(day), score=records[m.id];
      const b=node('button',!i?'primary':'');
      b.dataset.day=day;
      b.append(node('strong','',dateName(day)),node('span','',t('pushes')+' · '+m.par),
        node('span','',score?'★'.repeat(rank(score.bestPushes,m.par)):'→'));
      list.append(b);
    }
    content.append(list,action('chooseLevel','levels'));
  }

  const brushes = { '@':'cat', '$':'crate', '.':'goal', '#':'wall', ' ':'erase', '~':'ice', 'o':'tunnel', 'f':'fish', '!':'bell', '=':'gate', '^':'up', '>':'right','v':'down','<':'left' };
  function paint(tile) {
    const art=svg('svg',{viewBox:'0 0 64 64','aria-hidden':'true'});
    if ('*+'.includes(tile)) art.append(use('goal-art'));
    const index='^>v<'.indexOf(tile);
    if(index>=0) art.append(svg('use',{href:'#arrow-art',width:64,height:64,transform:'rotate('+90*index+' 32 32)'}));
    else if(tile!==' ') art.append(use((tile==='*'?'crate':tile==='+'?'cat':brushes[tile])+'-art'));
    return art;
  }
  function renderEditor() {
    $('dialog-title').textContent=t('editor');
    const tray=node('div','tray'), grid=node('div','draft'), sheet=node('div','workshop');
    for (const [tile,label] of Object.entries(brushes)) {
      const b=node('button');
      b.dataset.brush=tile; b.title=t(label); b.setAttribute('aria-label',t(label));
      b.setAttribute('aria-pressed',tile===brush);
      if(tile===' ') b.textContent='×'; else b.append(paint(tile));
      tray.append(b);
    }
    [...draft].forEach((tile,i)=>{
      const b=node('button');
      b.dataset.square=i;
      const label = tile==='*'?'crate':tile==='+'?'cat':tile===' '?'floor':brushes[tile];
      b.setAttribute('aria-label', (Math.floor(i/5)+1)+','+(i%5+1)+' '+t(label)+('*+'.includes(tile)?' '+t('goal'):''));
      b.append(paint(tile)); grid.append(b);
    });
    const actions=node('div','dialog-actions');
    const back=action('undo','draftUndo'); back.disabled=!draftUndo.length;
    actions.append(back, action('test','test',true));
    sheet.append(grid,tray);
    const message=node('p','edit-note', t(editorMessage || 'editRule'));
    if (!editorMessage && window.BooplandFeed) message.append(' ', window.BooplandFeed.saveNote);
    message.setAttribute('role','status');
    content.append(sheet,actions,message);
    shareRoom(draft,true);
  }
  function shareRoom(text,allowImport) {
    const row=node('div','room-share'),code=node('input'),tools=node('div','dialog-actions');
    const copy=node('button','',plus('copy')),play=node('button','',plus('play'));
    const note=node('p','edit-note',plus('privacy'));
    note.setAttribute('role','status');
    code.id='room-code';code.maxLength=20045;code.spellcheck=false;
    code.setAttribute('aria-label',plus('play'));code.placeholder=plus('play');
    code.value=allowImport?incoming:''; code.oninput=()=>{incoming=code.value;};
    copy.id='copy-room';play.id='play-room';
    copy.onclick=async()=>{
      const room=custom(text);
      if(!room?.par){note.textContent=t(room?.error||'invalid');return;}
      // Codes carry the grid and an optional verifiable route, never a saved game.
      const route=runs[room.id]||'';
      code.value='CAT1-'+btoa(text)+(route?'-'+route:'');
      incoming=code.value;code.focus();code.select();
      note.textContent=plus('manual');
      try{await navigator.clipboard.writeText(code.value);note.textContent=plus('copied');}catch{}
    };
    play.onclick=()=>{
      const imported=E.importRoom(code.value);
      if(!imported.room){note.textContent=t(imported.error);return;}
      const {room}=imported;
      rival=imported.rival;
      incoming='';visit(room);
    };
    tools.append(copy);if(allowImport)tools.append(play);else code.readOnly=true;
    row.append(tools,code,note);content.append(row);
  }
  function changeSquare(i) {
    let a=[...draft];
    if (brush==='@') a=a.map(c=>c==='@'?' ':c==='+'?'.':c);
    const onGoal='.*+'.includes(draft[i]);
    a[i]=brush==='@'&&onGoal?'+':brush==='$'&&onGoal?'*':
      brush==='.'&&draft[i]==='$'?'*':brush==='.'&&draft[i]==='@'?'+':brush;
    if (draft===a.join('')) return;
    draftUndo.push(draft);
    if(draftUndo.length>100) draftUndo.shift();
    draft=a.join(''); editorMessage=''; saveProgress(); renderDialog();
  }
  function testDraft() {
    const pads = draft.split('f').length-1;
    if (pads && pads !== 2) { editorMessage='pairError'; renderDialog(); return; }
    const m=custom(draft);
    if (m?.par) {rival=null;visit(m);}
    else { editorMessage=m?.error || 'invalid'; renderDialog(); content.querySelector('.edit-note').scrollIntoView({block:'nearest'}); }
  }

  function renderPause() {
    $('dialog-title').textContent=t('pause');
    const actions=node('div','dialog-actions');
    actions.append(action('resume','close',true),action('chooseLevel','levels'));
    content.append(node('p','hint-note',roomName()+' · '+t('moves')+' '+state.moves),actions);
  }


  function renderDialog() {
    const oldFocus = document.activeElement?.dataset;
    const focusedAction = oldFocus?.action, focusedLevel = oldFocus?.level;
    content.replaceChildren();
    if (dialogMode === 'review') renderReview();
    else if (dialogMode === 'editor') renderEditor();
    else if (dialogMode === 'daily') renderDays();
    else if (dialogMode === 'pause') renderPause();
    else if (dialogMode === 'help') {
      $('dialog-title').textContent = t('help');
      // Reuse the room's sprites so the goal in the instructions matches the board.
      const sketch = svg('svg', { class: 'push-sketch', viewBox: '0 0 222 68', 'aria-hidden': 'true' }, [
        svg('rect', { x: 1, y: 1, width: 220, height: 66, rx: 6, fill: 'url(#floor)' }),
        use('cat-art'),
        svg('use', { href: '#crate-art', x: 61, width: 64, height: 64 }),
        svg('path', { d: 'M126 34l26-1m-8-7 9 7-8 8', stroke: '#58724c', fill: 'none', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svg('use', { href: '#goal-art', x: 156, width: 64, height: 64 })
      ]);
      content.append(sketch, node('p', 'dialog-copy', t('helpGoal')));
      const list = node('ol', 'help-list');
      ['helpMove', 'helpPush', 'tunnelRule', 'bellHelp','fishHelp','iceRule','arrowRule','risk','reviewHelp','helpUndo','medalHelp'].forEach(key => list.append(node('li', '', t(key))));
      list.insertBefore(node('li','',t('sideHelp')),list.children[2]);
      const saveNote = window.BooplandFeed?.saveNote ?? t('helpSave');
      content.append(list, node('p', 'dialog-copy', saveNote + ' ' + t('helpRestart')));
      const actions = node('div', 'dialog-actions'); actions.append(action('gotIt', 'close', true)); content.append(actions);
    } else if (dialogMode === 'hint') {
      hints();
    } else if (dialogMode === 'levels') {
      $('dialog-title').textContent = t('chooseLevel');
      const modes = node('div','mode-row');
      const collection = roomSet(browsingClassic);
      const editions = node('div','mode-row editions');
      editions.append(action('studio','studio',!browsingClassic), action('classic','classic',browsingClassic));
      content.append(editions);
      modes.append(action('daily','daily'),action('editor','editor'));
      if (!story() && suspended) modes.append(action('return','return'));
      const tabs = node('div', 'chapter-tabs');
      for (let chapter = 0; chapter < chapters; chapter++) {
        const tab = node('button', chapter === selectedChapter ? 'selected' : '', t('chapter' + chapter));
        const count = collection.slice(chapter*6,chapter*6+6).filter(m=>records[m.id]).length;
        tab.prepend(svg('svg',{viewBox:'0 0 64 64','aria-hidden':'true'},[use(icons[chapter]+'-art')]));
        tab.append(node('small','',String(chapter*6+1).padStart(2,'0')+'–'+(chapter*6+6)+' · '+count+'/6'));
        tab.classList.toggle('earned',count===6);
        tab.type = 'button'; tab.dataset.tab = chapter; tab.setAttribute('aria-pressed', chapter === selectedChapter ? 'true' : 'false'); tabs.append(tab);
      }
      content.append(tabs);
      const grid = node('div', 'level-grid');
      collection.forEach((map, index) => {
        if (map.chapter !== selectedChapter) return;
        const best = records[map.id], button = node('button', 'level-choice' + (best ? ' completed' : ''));
        button.type = 'button'; button.dataset.level = index;
        button.setAttribute('aria-current', String(index === current && browsingClassic === classic));
        button.setAttribute('aria-label', t('levelLabel', { level: index + 1, name: title(index,browsingClassic), detail: best ? t('completed') + ', ' + t('bestValue', best) : t('fresh') }));
        const preview = svg('svg', { viewBox: `0 0 ${map.rows[0].length * 8} ${map.rows.length * 8}`, class: 'room-preview', 'aria-hidden': 'true' });
        map.rows.forEach((row, y) => [...row].forEach((tile, x) => {
          if (tile !== '#') preview.append(svg('rect', { x: x * 8 + 1, y: y * 8 + 1, width: 7, height: 7, rx: 1, fill: tile === '~' ? '#9acdd5' : '^>v<'.includes(tile) ? '#d68c69' : tile === 'f' ? '#977cc1' : tile === 'o' ? '#669991' : tile === '=' || tile === '!' ? '#d8b871' : '.$*'.includes(tile) ? '#b1c38d' : '#e7dcc6' }));
          if ('$*'.includes(tile)) preview.append(svg('rect', { x: x * 8 + 2, y: y * 8 + 2, width: 5, height: 5, fill: '#b99a74' }));
          if ('@+'.includes(tile)) preview.append(svg('circle', { cx: x * 8 + 4, cy: y * 8 + 4, r: 2.5, fill: '#778667' }));
        }));
        button.append(node('strong', '', String(index + 1).padStart(2, '0')), preview, node('span', 'room-name', title(index,browsingClassic)), node('small', '', best ? '✿'.repeat(rank(best.bestPushes,map.par)) + ' · ' + t('bestValue', best) : t('fresh')));
        grid.append(button);
      });
      content.append(grid, modes, node('p', 'dialog-copy summary', t('progress', { count: collection.filter(m=>records[m.id]).length, total })));
    } else if (dialogMode === 'win') {
      const allDone = story() && completed() === total;
      $('dialog-title').textContent = t(allDone ? 'allTitle' : 'winTitle');
      const art = node('img','win-art');
      art.src = './art/nap.webp'; art.alt='';
      content.append(art, node('p', 'dialog-copy win-copy', t(allDone ? 'allCopy' : 'winCopy')));
      const medal = rank(state.pushes, maps[current].par);
      content.append(node('p', 'win-medals', '✿'.repeat(medal) + '·'.repeat(3 - medal)), node('p', 'medal-copy', t(medal === 3 ? 'perfect' : 'par', { count: maps[current].par })));
      const stats = node('div', 'win-stats');
      ['moves', 'pushes'].forEach(key => { const item = node('span'); item.append(node('strong', '', state[key]), document.createTextNode(t(key))); stats.append(item); });
      const par=map().par;
      content.append(stats,node('p','medal-copy',t('pushes')+'   ✿✿✿ '+par+'   ·   ✿✿ ≤ '+(par+Math.max(3,Math.ceil(par/3)))));
      if(map().text){
        if(rival?.id===map().id)content.append(node('p','win-best',plus('versus',{you:state.pushes,other:rival.pushes})));
        shareRoom(map().text,false);
      }
      if (newBest) content.append(node('p', 'win-best', t('newBest')));
      if (story() && maps.filter(map => map.chapter === maps[current].chapter).every(map => records[map.id])) content.append(node('p', 'chapter-award', t('chapterAward', { name: t('chapter' + maps[current].chapter) })));
      const actions = node('div', 'dialog-actions');
      actions.append(action('again','restart'),action('review','current'));
      if (map().text) actions.append(action('editor','editor',true));
      else actions.append(action(current < total-1 ? 'next' : 'chooseLevel','next',true));
      content.append(actions);
    }
    if (oldFocus?.brush !== undefined || oldFocus?.square !== undefined) {
      const key=oldFocus.brush!==undefined?'brush':'square';
      content.querySelector(`[data-${key}="${oldFocus[key]}"]`)?.focus({preventScroll:true});
    }
    if (focusedAction) content.querySelector(`[data-action="${focusedAction}"]`)?.focus();
    else if (focusedLevel !== undefined) content.querySelector(`[data-level="${focusedLevel}"]`)?.focus();
  }

  function openDialog(mode) {
    stopWalking();
    if (selection) {selection = null; update();}
    clearTimeout(winTimer); pointer = null; dialogMode = mode;
    if (mode === 'levels') browsingClassic = classic;
    if (mode === 'levels') selectedChapter = story() ? map().chapter : Math.floor((suspended?.level || 0)/6);
    dialog.dataset.mode = mode;
    renderDialog(); if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  function closeDialog() { dialog.close(); dialogMode = ''; }
  function next() {
    if (!state.won) return;
    if (current >= total - 1) openDialog('levels');
    else { closeDialog(); loadLevel(current + 1); board.focus({ preventScroll: true }); }
  }

  $('pause').addEventListener('click', () => openDialog('pause'));
  $('review').addEventListener('click', () => startReview(!state.moves));
  $('help').addEventListener('click', () => openDialog('help'));
  $('hint').addEventListener('click', () => openDialog('hint'));
  $('levels').addEventListener('click', () => openDialog('levels'));
  $('undo').addEventListener('click', undo);
  $('restart').addEventListener('click', () => loadLevel(current));
  $('next').addEventListener('click', next);
  $('close-dialog').addEventListener('click', closeDialog);
  dialog.addEventListener('close', () => { if (!dialog.open) dialogMode = ''; });
  content.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const {brush:tool,square,action:act,day} = button.dataset;
    if (tool !== undefined) { brush=tool; renderDialog(); }
    else if (square !== undefined) changeSquare(+square);
    else if (day !== undefined) visit(daily(+day));
    else if (act === 'draftUndo') { draft=draftUndo.pop() || draft; editorMessage=''; saveProgress(); renderDialog(); }
    else if (act === 'test') testDraft();
    else if (act === 'return' && suspended) { closeDialog(); loadLevel(suspended.level,suspended.replay); }
    else if (act === 'step' || act === 'showBox') suggest(act==='showBox');
    else if (act === 'current' || act === 'record') startReview(act==='record');
    else if (act === 'branch') { closeDialog(); loadLevel(current,review.route.slice(0,review.index)); }
    else if (['editor','daily','levels'].includes(act)) { editorMessage=''; openDialog(act); }
    else if (act === 'studio' || act === 'classic') { browsingClassic = act === 'classic'; renderDialog(); }
    else if (button.dataset.tab !== undefined) { selectedChapter = Number(button.dataset.tab); renderDialog(); content.querySelector(`[data-tab="${selectedChapter}"]`)?.focus(); }
    else if (button.dataset.level !== undefined) { closeDialog(); switchBook(browsingClassic); loadLevel(Number(button.dataset.level)); board.focus({ preventScroll: true }); }
    else if (button.dataset.action === 'close') closeDialog();
    else if (button.dataset.action === 'restart') { closeDialog(); loadLevel(current); board.focus({ preventScroll: true }); }
    else if (button.dataset.action === 'next') next();
  });
  const keyDirections = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', a: 'left', s: 'down', d: 'right' };
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || dialog.open || document.hidden || event.target.closest?.('input,textarea,select,[contenteditable="true"]')) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === 'b' && !event.repeat && !state.won) {
      event.preventDefault(); pointer = null;
      selectBox(state.boxes[(state.boxes.indexOf(selection?.box)+1)%state.boxes.length]);
    } else if (keyDirections[key]) {
      event.preventDefault();
      const now = performance.now();
      if (event.repeat && now - lastKeyMove < 110) return;
      lastKeyMove = now;
      if (selection) {
        const choice=selection.options.find(item=>item.direction===keyDirections[key]);
        if (choice) commitSide(choice);
        return;
      }
      move(keyDirections[key]);
    } else if (key === 'z') { event.preventDefault(); undo(); }
    else if (key === 'r' && !event.repeat) { event.preventDefault(); loadLevel(current); }
    else if (key === '?' && !event.repeat) { event.preventDefault(); openDialog('help'); }
    else if (key === 'h' && !event.repeat) { event.preventDefault(); openDialog('hint'); }
    else if (key === 'p' && !event.repeat) { event.preventDefault(); openDialog('pause'); }
    else if (key === 'Escape') { event.preventDefault(); stopWalking(); selection = null; guide = ''; clue = null; update(); }
  });

  function boardCell(event) {
    const matrix = board.getScreenCTM();
    if (!matrix) return -1;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const x = Math.floor(point.x / 64), y = Math.floor(point.y / 64);
    return x < 0 || y < 0 || x >= state.level.width || y >= state.level.height ? -1 : y * state.level.width + x;
  }
  board.addEventListener('pointermove', event => {
    if (pointer?.id === event.pointerId && Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)>12) clearTimeout(holdTimer);
  });
  board.addEventListener('pointerdown', event => {
    if (event.button !== 0 || dialog.open || !event.isPrimary) return;
    stopWalking();
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    const cell=boardCell(event), start=pointer, moves=state.moves;
    clearTimeout(holdTimer);
    if (!state.won && !selection && state.boxes.includes(cell)) holdTimer=setTimeout(()=>{
      if (pointer!==start || state.moves!==moves || dialog.open || document.hidden) return;
      pointer.held=true; selectBox(cell);
    },340);
    board.setPointerCapture(event.pointerId);
    board.focus({ preventScroll: true });
  });
  board.addEventListener('pointerup', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    clearTimeout(holdTimer);
    const held=pointer.held, dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
    pointer = null;
    if (board.hasPointerCapture(event.pointerId)) board.releasePointerCapture(event.pointerId);
    if (selection) {
      const cell=boardCell(event);
      if (held && cell === selection.box) return;
      const choices = selection.options;
      commitSide(choices.find(o=>o.arrow===cell) || choices.find(o=>o.end===cell));
      return;
    }
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    else {
      const cell=boardCell(event);
      if (cell >= 0) walkTo(cell);
    }
  });
  board.addEventListener('pointercancel', () => { pointer = null; });
  board.addEventListener('lostpointercapture', () => { pointer = null; });
  document.addEventListener('visibilitychange', () => { pointer = null; clearTimeout(winTimer); stopWalking(); });
  window.addEventListener('pagehide', () => { stopWalking(); pointer = null; });
  window.addEventListener('blur', () => { pointer = null; stopWalking(); });
  window.BooplandDay?.onChange(()=>{
    if(!dialog.open||dialogMode!=='daily')return;
    const choices=()=>document.querySelectorAll('#dialog [data-day]');
    const focus=[...choices()].indexOf(document.activeElement);
    renderDialog();
    if(focus>=0)choices()[focus]?.focus();
  });
  window.addEventListener('boopland:languagechange', () => { update(); if (dialog.open) renderDialog(); });

  if (window.BooplandFeed) current = window.BooplandFeed.pick(total);
  const savedReplay = readProgress();
  state = E.replay(levels[current], savedReplay);
  statusKey = E.deadlocked(state) ? 'stuck' : 'ready';
  if (state.won) rememberWin();
  buildBoard();
})();
