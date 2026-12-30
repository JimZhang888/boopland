(() => {
  'use strict';
  const E = window.NineGrid, art = window.NineGridArt, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('nineGrid.' + key, values);
  const names = ['slime', 'wolf', 'spirit', 'guardian'];
  const ends = ['garden', 'village', 'home'];
  const saveKey = 'boopland-nine-grid-run-v1', bestKey = 'boopland-nine-grid-best', albumKey = 'boopland-nine-grid-endings';
  let unavailable = false;
  const pendingWrites = new Set();
  function load(key) {
    let raw;
    try { raw = (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key); } catch { unavailable = true; }
    try { return raw && raw.length < 200000 ? JSON.parse(raw) : null; } catch { return null; }
  }
  function save(key, value) {
    try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key, JSON.stringify(value)); pendingWrites.delete(key); } catch { pendingWrites.add(key); }
    unavailable = pendingWrites.size > 0;
  }
  const randomSeed = () => Math.floor(Math.random() * 1000000000);
  const record = load(saveKey), prior = load(bestKey), collection = load(albumKey);
  const found = new Set(Array.isArray(collection) ? collection.filter(id => ends.includes(id)) : []);
  let best = Number.isSafeInteger(prior) && prior > 0 && prior < 1000000 ? prior : 0;
  let state = E.restore(record), commands = state ? record.commands : [], selected = 'scout';
  function ready(seed = randomSeed()) {
    state = E.create(seed); E.applyCommand(state, selected); state.phase = 'ready';
    state.log.length = 0; state.message = null;
  }
  if (!state || state.phase === 'ready') ready();
  else {
    selected = state.role || 'scout';
    if (record.version === 1) save(saveKey, {version: 2, seed: state.seed, commands});
  }
  function finish() {
    if (!['won','lost'].includes(state.phase)) return;
    best = Math.max(best, E.score(state)); save(bestKey, best);
    if (state.ending) { found.add(state.ending); save(albumKey, [...found]); }
  }
  finish();
  function node(tag, text, cls) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  function message(item) {
    if (!item) return '';
    if (state.role && item.key === 'locked') return t('lockedQuest', { n: item.values.n ?? state.need - state.runes });
    const values = { ...item.values };
    if ('kind' in values) values.monster = t(names[values.kind]);
    if ('choice' in values) values.item = t(values.choice);
    return t(item.key, values);
  }
  function token(key, value) {
    const el = node('span', '', 'token');
    el.innerHTML = art(key); el.append(String(value));
    el.title = t(key); el.setAttribute('aria-label', t(key) + ' ' + value); return el;
  }
  const hero = role => !role || role === 'scout' ? 'hero' : role;
  const floorName = (route, i) => t(!route || route === 'moss' ? 'floor' + (i + 1) : route);
  function open(id) { $(id).showModal(); $(id).scrollTop = 0; }
  function reset() {
    commands = []; ready(); save(saveKey, null); render();
  }
  function execute(command) {
    if (document.querySelector('dialog[open]')) return;
    const before = { pos: state.pos, floor: state.floor, hp: state.hp, flowers: state.flowers, phase: state.phase };
    if (command === 'retry') {
      command = state.role || 'start'; commands = []; state = E.create(state.seed);
    } else if (state.phase === 'ready') {
      if (![...E.roles, 'start'].includes(command)) return;
      state = E.create(state.seed);
    }
    if (!E.applyCommand(state, command)) return;
    if (state.message?.key !== 'locked') commands.push(command);
    save(saveKey, { version: 2, seed: state.seed, commands });
    finish(); render(before);
  }
  function action(cmd, label, style = '', hint = '', onClick = () => execute(cmd), box = $('actions')) {
    const el = node('button', label, style); el.dataset.cmd = cmd;
    if (hint) el.append(node('small', hint));
    el.addEventListener('click', onClick); box.append(el); return el;
  }
  function createBoard() {
    for (let i = 0; i < 9; i++) {
      const el = node('button'); el.dataset.index = i; el.onclick = () => execute(i); $('board').append(el);
    }
  }
  function drawCell(tile, i) {
    const s = state, here = i === s.pos, fighting = here && ['combat','offer'].includes(s.phase);
    const gate = tile.type === 'exit', locked = gate && !s.rune;
    const near = E.canMove(s, i), leap = near && !E.adjacent(i, s.pos);
    const thorn = tile.thorn && !tile.cleared, spring = tile.spring && !tile.cleared;
    const rescue = thorn && s.dew > 0;
    const enemy = tile.enemy || (gate && s.floor === E.FLOORS && E.guardian(s));
    let draw = enemy ? names[enemy.kind] : tile.type, label = t(draw), detail = '';
    if (enemy) detail = enemy.hp + ' ♥ · ' + enemy.atk + ' ⚔';
    if (gate && !enemy) detail = s.role ? '◇ ' + Math.min(s.runes,s.need) + '/' + s.need : t(locked ? 'needRune' : 'nextFloor');
    if (tile.type === 'supply') detail = (s.role ? '+5 ♥  +3 ' : '+9 ♥  +5 ') + t('food');
    if (tile.type === 'chest') detail = t('chooseOne');
    if (spring) label = t('spring');
    if (rescue) detail = t('rescue') + ' ✿';
    if (tile.cleared) { draw = tile.bloom ? 'flower' : tile.type === 'camp' ? 'camp' : 'path'; label = t(draw === 'path' ? 'cleared' : draw); detail = t('empty'); }
    if (here && !fighting) { draw = hero(s.role); label = t(s.role || 'you'); detail = t('here'); }
    const el = $('board').children[i];
    el.disabled = !near;
    el.className = ['cell',tile.type, tile.cleared && 'cleared', here && 'current', near && 'reachable', locked && 'locked',
      leap && 'leap', spring && 'spring', thorn && 'thorn', rescue && 'rescue', fighting && 'fighting'].filter(Boolean).join(' ');
    const full = t('cellLabel',{row: 1 + Math.floor(i / 3), col: i % 3 + 1, name: (thorn ? t('thorn') + ' ' : '') + label, detail});
    el.setAttribute('aria-label', full); el.title = full;
    if (here) el.setAttribute('aria-current','location'); else el.removeAttribute('aria-current');
    const arrow = {'-4':'↖','-3':'↑','-2':'↗','-1':'←',1:'→',2:'↙',3:'↓',4:'↘'};
    const mark = here ? fighting ? '!' : '●' : locked ? '◇' : near ? arrow[i - s.pos] : tile.cleared ? '✓' : '';
    const stamp = spring ? 'dew' : thorn ? rescue ? 'flower' : 'thorn' : '';
    const markup = '<span class="symbol">' + (stamp ? art(stamp) : '') + '</span><span class="marker">' + mark +
      '</span><span class="cell-art">' + (spring ? art('waves','terrain') : '') + art(draw,'piece') +
      (thorn ? art('vines','terrain') : '') + '</span><span class="cell-label"></span><span class="cell-detail"></span>';
    if (markup !== el.drawing) { el.innerHTML = markup; el.drawing = markup; }
    el.querySelector('.cell-label').textContent = label; el.querySelector('.cell-detail').textContent = detail;
  }
  function drawEnding(s) {
    const el = $('finish');
    el.hidden = !s.ending;
    if (el.hidden) return;
    const graphic = node('div','','scene');
    function sticker(id,x,y,size,cls = '') {
      return '<g transform="translate('+x+' '+y+') scale('+size/100+')"><g class="'+cls+'">'+
        art(id).replace('<svg ', '<svg width="100" height="100" ')+'</g></g>';
    }
    const vignette = s.ending === 'garden' ?
      sticker('guardian',120,7,133) + sticker(hero(s.role),14,17,130) + sticker('flower',111,66,43,'gift') :
      s.ending === 'village' ? sticker('camp',70,0,120) + sticker('well',176,48,80) + sticker('kitchen',15,79,61) +
      sticker('forge',143,92,58)+sticker(hero(s.role),44,30,120) :
      sticker('exit',103,0,153) + sticker(hero(s.role),30,22,124) + sticker('leaf',93,9,33,'gift');
    graphic.innerHTML = '<svg viewBox="0 0 260 158" aria-hidden="true"><ellipse cx="129" cy="135" rx="105" ry="10" fill="#aa8c5b" opacity=".16"/>'+vignette+'</svg>';
    const stamp = node('div','','stamp');
    stamp.append(token('coin',s.gold),token('flower',s.flowers),token('rune',s.floorsCleared+'/5'),node('b',t('best')+' '+best));
    el.replaceChildren(node('h2',t(s.ending)),graphic,node('p',s.path.map(floorName).join(' → ')),stamp);
  }
  function renderMap() {
    const s = state, camp = s.phase === 'camp';
    drawEnding(s);
    $('board').hidden = camp || !!s.ending; $('workshop').hidden = !camp;
    $('floor-name').textContent = s.floor + '/5 · ' + (camp ? t('camp') : floorName(s.route,s.floor-1));
    $('progress').replaceChildren(...(s.role ? [token('rune',Math.min(s.runes,s.need)+'/'+s.need),token('dew',s.dew+'/'+(1+s.camp.well)),token('flower',s.flowers >= 4 ? s.flowers+'✓' : s.flowers+'/4')] : [token('rune',+s.rune+'/1')]));
    if (!camp) s.tiles.forEach(drawCell);
    else {
      const box = $('workshop'); box.replaceChildren();
      const top = node('div','','tent'); top.innerHTML = art('camp'); top.append(node('strong',message(s.message))); box.append(top);
      for (const id of E.buildings) {
        const level = s.camp[id], el = action(id,'','project','', undefined, box);
        el.disabled = !E.canBuild(s,id); el.classList.toggle('built',id === s.built);
        el.innerHTML = art(id);
        const info = node('span', t(id) + '  ' + level + '/2');
        info.append(node('small',t(id+'Tip')));
        el.append(info,level === 2 || id === s.built ? node('b','✓') : token('coin',E.price(s,id)));
      }
    }
    let hint = s.phase === 'explore' ? (s.rune ? 'runeHint' : 'moveHint') : 'eventHint';
    if (s.phase === 'ready') hint = 'terrain';
    if (s.role && s.phase === 'explore' && !s.rune && !s.dew) hint = 'terrain';
    if (!s.food && s.phase === 'explore') hint = 'hungerLoss';
    if (s.phase === 'combat') hint = 'hitTip';
    if (s.phase === 'offer') hint = 'gardenGoal';
    if (['lost','won'].includes(s.phase)) hint = 'endHint';
    $('map-hint').textContent = camp ? '↑ '+t('danger')+'  ·  '+t('thorn')+' ×2 '+t('gold') : t(hint);
  }
  function renderEvent() {
    const s = state, phase = s.phase;
    $('event').className = phase; $('actions').replaceChildren(); $('roles').replaceChildren();
    $('enemy-stats').textContent = '';
    let title = t('exploreTitle'), copy = message(s.message), icon = 'leaf';
    if (phase === 'ready') {
      for (const id of E.roles) {
        const btn = action('pick-'+id,t(id),'pick','',() => { selected = id; ready(s.seed); render(); },$('roles'));
        btn.setAttribute('aria-pressed', String(id === selected)); btn.insertAdjacentHTML('afterbegin', art(hero(id)));
      }
      title = ''; copy = t(selected+'Tip');
      action('seed','#' + s.seed,'seed','',()=> { $('seed').value = s.seed; open('seed-dialog'); }).title = t('seed');
      action('start',t('classic')); action(selected,t('start'),'primary');
    }
    if (phase === 'explore') {
      const titles = {
        supplyMessage:['supplyTitle','supply'], springMessage:['spring','dew'], fullMessage:['spring','dew'],
        victory:['defeatTitle','rune'], defeated:['defeatTitle','rune'], lootMessage:['lootTitle','chest'],
        locked:['lockedTitle','exit'], bloom:['rescue','flower'], brewed:['dew','dew']
      };
      if (Object.hasOwn(titles,s.message.key)) { const pair = titles[s.message.key]; title = t(pair[0]); icon = pair[1]; }
      if (s.role === 'herbalist' && !s.used) {
        const btn = action('brew',t('brew') + '  −1','brew');
        btn.insertAdjacentHTML('beforeend',art('potion')); btn.disabled = !E.canBrew(s);
      }
    }
    if (phase === 'combat') {
      icon = names[s.enemy.kind]; title = t(icon);
      const heavy = s.enemy.round % 3 === 2;
      $('enemy-stats').textContent = s.enemy.hp + '/' + s.enemy.maxHp + ' ♥';
      copy = t(heavy ? 'heavyIntent':'intent',{hit:E.estimate(s)}) + (s.charged ? '  ·  ' + t('attack') + ' +4' : '');
      if (s.message.key === 'potionMessage') copy += '  +' + s.message.values.hp + ' ♥';
      $('event').classList.toggle('heavy',heavy);
      for (const guard of [false,true]) {
        const dealt = E.power(s,guard), cost = dealt >= s.enemy.hp ? 0 : E.estimate(s,guard);
        const btn = action(guard ? 'guard':'attack',t(guard ? 'guard':'attack')+' '+dealt,guard ? '' : 'primary', cost ? '−'+cost+' ♥' : '✓ 0 ♥');
        if (cost >= s.hp) btn.classList.add('danger');
        btn.title = t('guardTip',{hit:dealt,damage:cost});
      }
      const hit = Math.max(1,s.enemy.atk-s.armor), cost = hit + (s.food ? 0 : 3);
      action('retreat',t('retreat'),cost>=s.hp ? 'danger' : '', '−'+cost+' ♥'+(s.food ? ' −1 '+t('food') : '')).title = s.food ? t('retreatTip',{hit}) : t('rule3');
      if (E.canLure(s)) {
        const btn = action('lure',t('lure'),'low','−2 '+t('food'));
        btn.title = t('lureGuide'); btn.disabled = s.food < 2;
      }
    }
    if (phase === 'treasure') {
      title = t('treasureTitle'); icon = 'chest';
      for (const [id,pic] of [['blade','sword'],['shield','shield'],['flask','potion']]) {
        const hint = s.role && id === 'flask' ? t('kit') : t(id+'Effect');
        const btn = action(id,t(id),'choice',hint); btn.insertAdjacentHTML('afterbegin',art(pic));
      }
    }
    if (phase === 'stairs') {
      icon = 'exit'; title = t('stairsTitle'); copy = t(s.role ? 'rest':'stairsMessage');
      action(s.role ? 'camp':'descend',t(s.role ? 'camp':'continue'),'primary'); action('stay',t('stay'));
    }
    if (phase === 'camp') {
      title = t('fork'); icon = 'camp';
      copy = '+'+(4+3*s.camp.kitchen)+' ♥   +'+(2+2*s.camp.kitchen)+' '+t('food')+'   +'+s.camp.well+' '+t('dew');
      E.forks(s).forEach((id,i) => {
        const route = E.routes[id];
        const btn = action(id,t(id)+(i ? ' ↑' : ''),i ? 'high':'low');
        const row = node('small'); row.append(token('dew',route.springs),token('thorn',route.thorns),token('rune',route.need)); btn.append(row);
      });
    }
    if (phase === 'offer') {
      icon = 'guardian'; title = t('guardian'); copy = t('offer');
      action('peace',t('peace'),'primary'); action('challenge',t('challenge'));
    }
    if (phase === 'lost' || phase === 'won') {
      const won = phase === 'won';
      title = t(won ? s.ending ? 'journeyEnd' : 'wonTitle' : 'lostTitle');
      icon = !won || s.ending === 'village' ? 'camp' : s.ending === 'garden' ? 'flower' : 'rune';
      copy = (won ? t(s.ending ? s.ending+'Story' : 'wonMessage') : t(s.cause)) +
        '  ·  '+t('score')+' '+E.score(s)+'  ·  '+t('steps',{count:s.moves});
      action('retry',t('retry'),'primary'); action('new',t('new'),'','',reset);
    }
    $('event-icon').innerHTML = art(icon);
    $('event-title').textContent = title; $('event-copy').textContent = copy;
  }
  function renderStats() {
    const s = state;
    $('portrait').innerHTML = art(hero(s.role));
    $('traveler').textContent = s.phase === 'ready' ? t('quest') : t(s.role || 'travelerName');
    $('trait').textContent = s.phase === 'ready' ? t('firstStep') : s.role ? t(s.role+'Tip') + (s.used ? ' ✓' : '') : t('classic');
    for (const [id,val,max] of [['hp',s.hp,s.maxHp],['food',s.food,s.maxFood]]) {
      $(id).textContent = val+'/'+max;
      $(id+'-bar').style.width = val/max*100+'%';
      $(id).parentElement.classList.toggle('low',val <= (id === 'hp' ? 10 : 3));
    }
    for (const [id,pic,val] of [['attack','sword',s.atk],['armor','shield',s.armor],['gold','coin',s.gold]]) {
      const el = $(id+'-stat'); el.innerHTML = art(pic); el.append(String(val)); el.title = t(id); el.setAttribute('aria-label',t(id)+' '+val);
    }
    const potion = $('potion');
    potion.innerHTML = art('potion'); potion.append(t('drink')+' ×'+s.potions);
    potion.disabled = !['explore','combat','treasure','stairs'].includes(s.phase) || !s.potions || s.hp === s.maxHp;
    potion.title = t('potionTip'); potion.setAttribute('aria-label',t('potionLabel',{count:s.potions}));
    $('turns').textContent = t('steps',{count:s.moves}); $('best').textContent = best || '—';
    $('seed-note').textContent = unavailable ? t('offline') : '#'+s.seed;
    $('log').replaceChildren(...(s.log.length ? s.log.slice(0,3).map(item => node('li',message(item))) :
      ends.map(id => node('li',(found.has(id)?'✓ ':'◇ ')+t(id)+' · '+t(id+'Goal')))));
  }
  function renderBook() {
    const s = state, book = $('book'), guide = $('guide');
    const route = s.path ? s.path.map(floorName).join(' → ') : t('classic');
    book.replaceChildren(node('p','#'+s.seed+' · '+t(s.role || 'classic')+' · '+t('steps',{count:s.moves})),
      node('p',route),node('p',t('score')+' '+E.score(s)+' · '+t('best')+' '+best));
    if (unavailable) book.prepend(node('strong',t('offline')));
    if (s.role) {
      book.append(node('p',t(s.role+'Tip')+(s.used?' ✓':'')),node('p',E.buildings.map(b=>t(b)+' ×'+s.camp[b]).join(' · ')));
    }
    book.append(node('h3',t('endings')+'  '+found.size+'/3'));
    for (const id of ends) book.append(node('p',(found.has(id)?'✓ ':'◇ ')+t(id)+' · '+t(id+'Goal')));
    if (s.log.length) book.append(node('h3',t('notes')),...s.log.map(item => node('p',message(item))));
    guide.replaceChildren();
    function line(pic,key,header = '') {
      const row = node('p'); row.innerHTML = art(pic); row.append((header ? t(header)+' · ' : '')+t(key)); guide.append(row);
    }
    if (s.role) {
      line('hero','questGuide'); line('rune','gateGuide'); line('dew','waterGuide'); line('supply','lureGuide'); line('camp','campGuide');
      E.roles.forEach(r => line(hero(r),r+'Tip',r));
      guide.append(node('h3',t('endings')));
      ends.forEach((id,i) => line(['flower','camp','exit'][i],id+'Goal',id));
    }
    guide.append(node('h3',t('combat')));
    line('shield','rule2'); line('potion','rule3');
    guide.append(node('h3',t('classic')));
    line('hero','rule1'); line('chest','rule4'); line('exit','rule5');
  }
  function render(before) {
    const active = document.activeElement, prev = active?.dataset?.cmd;
    document.title = t('pageTitle');
    document.body.dataset.phase = state.phase;
    renderStats(); renderMap(); renderEvent();
    if (document.querySelector('dialog[open]')) renderBook();
    if (prev || active?.matches('.cell')) {
      const next = document.querySelector('[data-cmd="'+prev+'"]:enabled') ||
        document.querySelector('#actions button:enabled:not(.brew), #board:not([hidden]) button:enabled');
      if (next && next !== active) next.focus({preventScroll:true});
    }
    $('announcement').textContent = $('event-title').textContent+' '+$('event-copy').textContent;
    if (before && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const cell = $('board').children[state.pos], art = cell.querySelector('.piece');
      if (state.ending) $('finish').animate([{opacity:.35,transform:'translateY(7px)'},{opacity:1,transform:'none'}],300);
      else if (state.phase === 'camp') $('workshop').animate([{opacity:.6},{opacity:1}],{duration:200});
      else if (['combat','offer'].includes(state.phase) && before.phase === 'explore') {
        art.animate([{transform:'translateY(8%) scale(.88)'},{transform:'translateY(-5%) scale(1.05)'},{transform:'none'}],240);
      } else if (state.pos !== before.pos && before.floor === state.floor) {
        const a = $('board').children[before.pos].getBoundingClientRect(), b = cell.getBoundingClientRect();
        art.animate([{transform:'translate('+(a.left-b.left)*.52+'px,'+(a.top-b.top)*.52+'px) rotate(-9deg)'},{transform:'translateY(-8%) rotate(4deg)'},{transform:'none'}],{duration:230,easing:'ease-out'});
      } else if (before.hp !== state.hp) {
        art.animate([{transform:'rotate(-8deg)'},{transform:'rotate(6deg)'},{transform:'none'}],180);
      }
      if (before.hp !== state.hp) $('hp').animate([{color:'#b34d32',transform:'scale(1.2)'},{transform:'none'}],330);
      if (state.flowers > before.flowers) {
        $('progress').lastChild.animate([{transform:'scale(1.2) rotate(8deg)'},{transform:'none'}],400);
        const flower = node('span', '', 'petals'); flower.innerHTML = window.NineGridArt('flower');
        cell.append(flower);
        flower.animate([{opacity:0, transform:'scale(.5)'},{opacity:1, transform:'translateY(-25%) rotate(8deg)'},{opacity:0, transform:'translateY(-68%) rotate(-12deg)'}],650).onfinish = () => flower.remove();
      }
    }
  }
  $('potion').onclick = () => execute('potion');
  $('help').onclick = () => { renderBook(); open('help-dialog'); };
  $('pause').onclick = () => { renderBook(); open('pause-dialog'); };
  $('restart').onclick = () => ['won','lost','ready'].includes(state.phase) ? reset() : open('restart-dialog');
  $('confirm-restart').onclick = () => { $('restart-dialog').close(); reset(); };
  document.querySelectorAll('[data-close]').forEach(btn => { btn.onclick = () => btn.closest('dialog').close(); });
  $('roll').onclick = () => { $('seed').value = randomSeed(); };
  $('seed-form').onsubmit = e => {
    e.preventDefault(); ready(Number($('seed').value)); $('seed-dialog').close(); render();
  };
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || document.querySelector('dialog[open]')) return;
    const key = event.key.toLowerCase();
    const directions = { arrowup:-3, w:-3, arrowdown:3, s:3, arrowleft:-1, a:-1, arrowright:1, q:-4, e:-2, z:2, c:4 };
    if (key === 'p' || key === 'escape') { event.preventDefault(); $('pause').click(); }
    if (Object.hasOwn(directions,key)) {
      event.preventDefault();
      const i = state.pos+directions[key];
      if (E.adjacent(state.pos,i) === !['q','e','z','c'].includes(key)) execute(i);
    }
    if (key === 'h') { event.preventDefault(); execute('potion'); }
    if (state.phase === 'combat' && ['1','2','3','4'].includes(key)) { event.preventDefault(); execute(['','attack','guard','retreat','lure'][key]); }
  });
  window.addEventListener('boopland:languagechange', () => render());
  createBoard(); render();
})();
