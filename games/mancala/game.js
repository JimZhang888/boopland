(() => {
  'use strict';
  const E = window.Mancala, I = window.BooplandI18n;
  // A failed dependency is handled by the shared retry screen.
  if (!E || !I || I.t('mancala.name') === 'mancala.name') return;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('mancala.' + key, values);
  const SAVE_KEY = 'boopland-mancala-v1';
  if (!window.BooplandBook || !window.BooplandProgress) return;
  const saves = window.BooplandBook(key => key === SAVE_KEY ? {
    merge(next, other) {
      // A previous day's board can finish without replacing today's match.
      if (next.mode === 'daily' && other.mode === 'daily' &&
          next.index !== other.index && other.index === dailyIndex()) {
        delete next.assisted;
        Object.assign(next, other);
      }
    }
  } : {
    merge(next, other, before, { records }) { records(next, other, 'max'); }
  });
  let storageOK = true, badSave = false, saved = null;
  try {
    const raw = saves.getItem(SAVE_KEY);
    if (raw !== null) { saved = E.restore(raw); badSave = !saved; }
  } catch { storageOK = false; }
  let match = saved || E.createMatch();
  let hasProgress = !!saved, active = false, aiTimer = null, confirmAction = null;
  let lastEvent = null, hinted = null;
  const dialogs = [...document.querySelectorAll('dialog')];
  const isModal = () => dialogs.some(d => d.open);
  const season = () => match.mode === 'season';
  const owner = player => season() ? 'AB'[player] : t(player === 0 ? 'you' : 'computer');

  for (const [id, pits, player] of [ ['human-pits', [0, 1, 2, 3, 4, 5], 0], ['computer-pits', [12, 11, 10, 9, 8, 7], 1] ]) {
    for (const pit of pits) {
      const button = document.createElement('button');
      button.className = 'pit ' + (player === 0 ? 'human' : 'computer');
      button.id = 'pit-' + pit;
      button.dataset.pit = pit;
      const bed = document.createElement('span'); bed.className = 'seed-bed'; bed.setAttribute('aria-hidden', 'true');
      const count = document.createElement('span'); count.className = 'pit-count'; count.setAttribute('aria-hidden', 'true');
      const number = document.createElement('span'); number.className = 'pit-number'; number.setAttribute('aria-hidden', 'true');
      number.textContent = player === 0 ? pit + 1 : pit - 6;
      button.append(bed, count, number);
      button.addEventListener('click', () => humanMove(pit));
      $(id).append(button);
    }
  }

  function seeds(element, count, index) {
    const bed = element.querySelector('.seed-bed');
    if (bed.dataset.count === String(count)) return;
    bed.dataset.count = String(count);
    bed.replaceChildren();
    for (let i = 0; i < Math.min(count, 16); i++) {
      const seed = document.createElement('i'); seed.className = 'seed';
      // Two arcs keep the count readable. In tall stores turn them above and below the score.
      const side = i % 2 ? 1 : -1, rank = Math.floor(i / 2);
      const rows = Math.ceil((count - (i % 2)) / 2);
      const spread = rows < 2 ? 0 : ((rank % 4) / Math.min(3, rows - 1) - .5) * (rows > 2 ? 57 : 38);
      const offset = (rank >= 4 ? 21 : 28) - Math.abs(spread) * .13;
      seed.style.setProperty('--across', (50 + side * offset) + '%');
      seed.style.setProperty('--along', (50 + spread + (index * 3 + i * 7) % 5 - 2) + '%');
      seed.style.transform = 'translate(-50%, -50%) rotate(' + ((i * 43 + index * 9) % 114 - 57) + 'deg)';
      bed.append(seed);
    }
  }

  const MARKS = 'boopland-mancala-lessons';
  const chapters = ['again','take','chain','tempo'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const dailyIndex = () => {
    const d = new Date();
    return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()) / 86400000);
  };
  const dateLabel = day => new Date(day * 86400000).toISOString().slice(0,10);
  const medal = value => value === 2 ? '★' : value === 1 ? '✓' : '';
  const solved = () => match.game.over && match.game.board[6] >= match.target;
  const number = pit => pit % 7 + 1;
  const cell = pit => $((pit % 7 === 6 ? 'store-' : 'pit-') + pit);
  const human = () => match.game.turn === 0 || season();
  const allowed = () => active && !review && !busy && !isModal() && !document.hidden && !match.game.over && human();
  let marks = {}, preview = false, selected = null, busy = false, revision = 0, review = null;
  let fromMenu = false, fromBook = false, confirmation;
  let cue = () => t('movePrompt');
  try {
    const data = JSON.parse(saves.getItem(MARKS) || '{}');
    marks = Object.fromEntries(Object.entries(data).filter(([k,v]) => /^(study|daily)\d+$/.test(k) && [1,2].includes(v)));
  } catch { marks = {}; }
  function save() {
    hasProgress = true;
    if (E.study(match) && solved()) {
      const key = match.mode + match.index;
      marks[key] = Math.max(marks[key] || 0, match.assisted ? 1 : 2);
    }
    try {
      saves.setItem(SAVE_KEY, JSON.stringify(match));
      if (E.study(match)) saves.setItem(MARKS, JSON.stringify(marks));
      storageOK = true; badSave = false;
    } catch { storageOK = false; }
  }
  function stopAI() { clearTimeout(aiTimer); aiTimer = null; }
  function scheduleAI() {
    stopAI();
    if (!active || isModal() || document.hidden || review || busy || match.game.over || human()) return;
    aiTimer = setTimeout(() => {
      aiTimer = null;
      if (!active || isModal() || document.hidden || review || busy || match.game.over || human()) return;
      move(E.chooseMove(match.game, match.level));
    }, reduce.matches ? 140 : 530);
  }
  function place(board) {
    for (let i = 0; i < 14; i++) {
      const bank = i % 7 === 6, elem = cell(i), count = board[i];
      const label = t(bank ? 'storeLabel' : 'pitLabel', { owner: owner(Number(i>6)), number:number(i), count });
      elem.setAttribute('aria-label',label);
      if (bank) elem.setAttribute('role','img');
      (bank ? $('count-'+i) : elem.querySelector('.pit-count')).textContent = count;
      seeds(elem,count,i);
    }
  }

  // Keep route geometry anchored to the actual holes in both orientations.
  const ns = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs) {
    const el = document.createElementNS(ns,tag);
    for (const [name,value] of Object.entries(attrs)) el.setAttribute(name,value);
    return el;
  }
  const ink = svg('svg', {class:'route','aria-hidden':true});
  $('board').append(ink);
  function point(pit, badge = false) {
    const b = ink.getBoundingClientRect(), r = cell(pit).getBoundingClientRect();
    const offset = badge ? Math.min(24,r.height * .32,r.width * .32) : 0;
    return { x:r.left-b.left+r.width*.5-(badge && pit%7===6 && r.width>r.height ? -r.width*.18 : offset), y:r.top-b.top+r.height*.5-offset };
  }
  function route(event) {
    ink.replaceChildren();
    for (let i=0;i<14;i++) {
      cell(i).classList.toggle('source',event?.pit===i);
      cell(i).classList.toggle('destination',event?.lastPit===i);
      cell(i).classList.toggle('victim',event?.opposite===i);
    }
    if (!event) return;
    const vertical = cell(0).offsetTop !== cell(1).offsetTop;
    const unique = new Map();
    let p = point(event.pit,true);
    event.path.forEach((pit,i) => {
      const q = point(pit,true);
      if (!unique.has(pit)) {
        const dx = q.x-p.x, dy = q.y-p.y;
        const k = Math.min(18,Math.hypot(dx,dy)*.21);
        const mx = (p.x+q.x)/2 + (vertical ? -k : 0), my = (p.y+q.y)/2 - (vertical ? 0 : k);
        const d = 'M'+p.x+' '+p.y+' Q'+mx+' '+my+' '+q.x+' '+q.y;
        ink.append(svg('path',{d,class:'thread'}),svg('path',{d,class:'stitch'}));
      }
      unique.set(pit,i+1); p = q;
    });
    for (const [pit,n] of unique) {
      const {x,y} = point(pit,true), r = cell(pit).offsetHeight < 54 ? 8 : 10;
      const badge = svg('circle',{cx:x,cy:y,r,fill:pit===event.lastPit?'#9c442b':'#47613b'});
      const text = svg('text',{x,y:y+4,'text-anchor':'middle'});
      text.textContent = n; ink.append(badge,text);
    }
  }
  const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));
  function cancelMotion() {
    revision++; busy = false;
    document.querySelectorAll('.flying,.gain').forEach(e=>e.remove());
    document.querySelectorAll('.landing').forEach(e=>e.classList.remove('landing'));
  }
  function fly(a,b,duration,i) {
    const p = point(a), q = point(b), bean = document.createElement('i');
    bean.className = 'flying';
    bean.style.backgroundImage = 'url('+['red','gold','green'][i%3]+'.webp)';
    $('board').append(bean);
    const pose = (x,y,deg) => ({ transform:'translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+deg+'deg)' });
    const animation = bean.animate([pose(p.x,p.y,-35),pose((p.x+q.x)/2+12,(p.y+q.y)/2-22,10),pose(q.x,q.y,65)],
      {duration,easing:'ease-in-out'});
    animation.finished.then(()=>bean.remove(),()=>bean.remove());
  }
  async function animate(before,event,id) {
    const board = before.board.slice(), home = E.store(event.player);
    board[event.pit] = 0;
    place(board);
    const duration = Math.max(38,Math.min(160,1050/event.path.length));
    let prev = event.pit;
    for (const [i,pit] of event.path.entries()) {
      fly(prev,pit,duration,i);
      await sleep(duration);
      if (id!==revision) return;
      cell(prev).classList.remove('landing');
      cell(pit).classList.add('landing');
      board[pit]++; place(board); prev = pit;
    }
    if (event.captured) {
      cell(event.opposite).classList.add('landing');
      await sleep(180);
      if (id!==revision) return;
      for (const pit of [event.lastPit,event.opposite]) {
        fly(pit,home,300,1); board[pit] = 0;
      }
      place(board);
      await sleep(300);
      if (id!==revision) return;
      board[home] += event.captured; place(board);
    }
    if (match.game.over) {
      for (let i=0;i<14;i++) if (i%7!==6 && board[i]) fly(i,E.store(Number(i>6)),330,i);
      await sleep(340);
      if (id!==revision) return;
    }
    place(match.game.board);
    const gain = match.game.board[home]-before.board[home];
    if (gain) {
      const tag = document.createElement('span');
      tag.className='gain'; tag.textContent='+'+gain;
      cell(home).append(tag);
      setTimeout(()=>tag.remove(),700);
    }
    await sleep(match.game.over ? 550 : 95);
  }
  function sweep(event) {
    return t('sweep')+' · '+owner(0)+' +'+event.sweep[0]+' / '+owner(1)+' +'+event.sweep[1];
  }
  function describe(event) {
    return t(event.captured?'captured':event.extra?'extra':'moved',
      {owner:owner(event.player),count:event.captured || event.path.length});
  }
  function summary(game,pit) {
    const {event,state} = E.sow(game,pit), bank = E.store(game.turn);
    const gain = state.board[bank]-game.board[bank];
    return '#'+number(pit)+' · '+(event.captured ? t('take')+' ×'+event.captured : event.extra ? t('again') : t('moved',{owner:owner(game.turn),count:event.path.length}))+
      (state.over ? ' · '+state.board[6]+'∶'+state.board[13] : ' · +'+gain);
  }
  function showRoute() {
    if (review) { reviewBoard(); return; }
    const pit = selected ?? hinted;
    route(allowed() && pit!==null ? E.sow(match.game,pit).event : null);
    $('feedback').textContent = busy ? t('moved',{owner:owner(lastEvent.player),count:lastEvent.path.length}) : allowed() && selected!==null && selected!==hinted ?
      summary(match.game,selected)+(preview ? ' · '+t('tap') : '') : cue();
  }
  function showBook() {
    $('chapters').replaceChildren();
    chapters.forEach((key,c) => {
      const section = document.createElement('section'), title = document.createElement('strong');
      title.textContent = t(key); section.append(title);
      for (let i=c*4;i<c*4+4;i++) {
        const button = document.createElement('button');
        button.textContent = (i+1)+' '+medal(marks['study'+i]);
        button.dataset.study = i;
        button.onclick = () => offer(E.challenge('study',i));
        section.append(button);
      }
      $('chapters').append(section);
    });
  }
  function modeName(m) {
    return m.mode==='study' ? t(chapters[Math.floor(m.index/4)])+' '+(m.index+1) :
      m.mode==='daily' ? t('daily')+' '+dateLabel(m.index) : m.mode==='season' ? t('season') : t(m.level);
  }
  function renderMenu() {
    $('resume').hidden = $('restart-round').hidden = !hasProgress;
    $('start').textContent = t(hasProgress?'newMatch':'start');
    $('start').classList.toggle('primary',!hasProgress);
    $('level-hint').textContent = t($('level').value+'Hint');
    $('format-hint').hidden = $('mode').value==='single';
    $('menu-save').textContent = !storageOK ? t('saveOff') : badSave ? t('saveBad') : hasProgress ?
      t('saveReady',{round:match.round,level:modeName(match)})+' · '+match.game.board[6]+'∶'+match.game.board[13] : t('saveEmpty');
    const done = Array.from({length:E.lessonCount},(_,i)=>marks['study'+i]).filter(Boolean);
    $('earned').textContent = done.length+'/'+E.lessonCount+' · ★ '+done.filter(n=>n===2).length;
    const day = dailyIndex();
    $('today').textContent = dateLabel(day).slice(5)+' '+medal(marks['daily'+day]);
    if ($('book').open) showBook();
    if ($('confirm-dialog').open) {
      $('confirm-title').textContent = confirmation.title();
      $('confirm-message').textContent = confirmation.body();
    }
  }
  function renderResults() {
    const game = match.game, study = E.study(match);
    if (!game.over) return;
    const scores = E.standings(match), done = E.complete(match);
    const verdict = winner => winner===2 ? t('tie') : t('winner',{side:owner(winner)});
    $('result-title').textContent = study ? solved() ? medal(match.assisted?1:2)+' '+t('met') : t('miss',{n:match.target-game.board[6]}) :
      season() ? verdict(game.winner)+' · '+t('roundLabel',{round:match.round,total:E.totalRounds(match)}) : t(['win','lose','tie'][game.winner]);
    $('result-score').textContent = game.board[6]+' : '+game.board[13];
    $('result-caption').textContent = lastEvent ? describe(lastEvent)+' '+sweep(lastEvent) : t('endCaption');
    $('round-results').replaceChildren(...scores.results.map((r,i) => {
      const p = document.createElement('p');
      p.textContent = season() ? (i+1)+' · A '+r.stores[0]+' ∶ '+r.stores[1]+' B · '+t('moveCounter',{count:r.moves}) :
        t('resultDetails',{round:i+1,you:r.stores[0],ai:r.stores[1],moves:r.moves});
      return p;
    }));
    $('series-verdict').textContent = study ? t('goal',{n:match.target}) : E.totalRounds(match)>1 ?
      (done ? (season()? t('season')+' · '+verdict(scores.champion) : t(['seriesWin','seriesLose','seriesTie'][scores.champion]))+' · ' : '')+
      t('finalPoints',{you:scores.points[0],ai:scores.points[1]}) : '';
    $('result-help').textContent = study ? t('studyHelp') : season() ? t('seasonHelp') : match.mode==='series'?t('pointsRule'):'';
    $('next').textContent = t(study ? match.mode==='study' && solved() ? match.index+1===E.lessonCount?'lessons':'advance' : 'retry' : done?'playAgain':'nextRound');
    $('result-undo').disabled = !match.history.length;
    $('result-review').disabled = !match.record;
  }
  function render() {
    document.title = t('title');
    const game = match.game, study = E.study(match);
    for (const node of document.querySelectorAll('[data-i18n="mancala.you"],[data-i18n="mancala.computer"]'))
      node.textContent = owner(Number(node.dataset.i18n==='mancala.computer'));
    if (!busy) place(game.board);
    const moves = allowed() ? E.legalMoves(game) : [];
    for (let i=0;i<14;i++) {
      const el = cell(i);
      if (i%7!==6) el.disabled = !moves.includes(i);
      el.classList.toggle('last', !busy && lastEvent?.lastPit===i);
      el.classList.toggle('hinted', hinted===i);
    }
    $('board').classList.toggle('hotseat',season());
    $('board').setAttribute('aria-busy',String(busy));
    $('round-label').textContent = study ? match.mode==='study' ? modeName(match) : t('daily') :
      t('roundLabel',{round:match.round,total:E.totalRounds(match)});
    $('difficulty-label').textContent = modeName(match);
    $('difficulty-label').hidden = study;
    const scores = E.standings(match);
    $('points-you').textContent = scores.points[0]; $('points-ai').textContent = scores.points[1];
    document.querySelector('.match-points').hidden = study;
    $('goal').hidden = !study;
    $('goal').textContent = study ? t('goal',{n:match.target}) : '';
    $('turn-status').textContent = busy ? t('turn',{side:owner(lastEvent.player)}) : game.over ? t('turnOver') :
      season() ? t('turn',{side:owner(game.turn)}) : t(game.turn ? 'turnAI':'turnYou');
    $('turn-status').parentElement.classList.toggle('ai', (busy?lastEvent.player:game.turn)===1 && !game.over);
    $('move-counter').textContent = t('moveCounter',{count:game.moves});
    $('undo').disabled = !active || !match.history.length;
    $('hint').disabled = !allowed() || season();
    $('hint').hidden = season() || game.over;
    $('preview').hidden = game.over;
    $('preview').setAttribute('aria-pressed',String(preview));
    $('review').disabled = busy || !match.record;
    $('result').hidden = !game.over || busy;
    $('save-status').textContent = t(storageOK ? hasProgress?'saveOk':'modeSeries' : 'saveOff');
    $('save-status').classList.toggle('warning',!storageOK);
    $('review-bar').hidden = !review;
    document.querySelector('.controls').hidden = !!review;
    showRoute();
    renderMenu();
    renderResults();
  }
  function openDialog(id) {
    stopAI(); cancelMotion(); selected = null;
    for (const d of dialogs) if (d.open) d.close();
    $(id).showModal();
    render();
    const body = $(id).querySelector('.dialog-scroll');
    if (body) body.scrollTop = 0;
  }
  function closeDialogs() {
    for (const d of dialogs) if (d.open) d.close();
    render(); scheduleAI();
  }
  function initialCue() {
    return E.study(match) ? match.mode==='study' ? t('guide'+Math.floor(match.index/4)) : modeName(match)+' · '+t('goal',{n:match.target}) :
      season() ? t('turn',{side:owner(match.game.turn)})+' · 1 → 6' : t(preview?'trail':'movePrompt');
  }
  async function move(pit) {
    stopAI();
    const before = match.game;
    const result = E.play(match,pit);
    match = result.match; lastEvent = result.event; hinted = selected = null;
    cue = () => describe(lastEvent)+(match.game.over?' · '+sweep(lastEvent):'');
    save();
    if (!reduce.matches) {
      const id = ++revision;
      busy = true; render();
      await animate(before,lastEvent,id);
      if (id!==revision) return;
      busy = false;
      document.querySelectorAll('.landing').forEach(el=>el.classList.remove('landing'));
    }
    render();
    if (match.game.over) openDialog('result-dialog');
    else scheduleAI();
  }
  function humanMove(pit) {
    if (review) {
      if (isModal() || document.hidden) return;
      const trial = review.trial || E.variation(review.frames[review.index].state);
      if (!trial.play(pit)) return;
      review.trial = trial;
      review.comparison = null;
      if (E.study(match) && !match.game.over && !match.assisted) { match.assisted = true; save(); }
      reviewBoard();
      return;
    }
    if (!allowed() || !E.legalMoves(match.game).includes(pit)) return;
    if (preview && selected!==pit) {
      selected = pit; hinted = null; cue = initialCue; render(); return;
    }
    move(pit);
  }
  function doUndo() {
    if (!active || review) return;
    const previous = E.undo(match);
    if (!previous) return;
    stopAI(); cancelMotion(); match = previous; lastEvent = hinted = selected = null;
    if (E.study(match)) match.assisted = true;
    cue = () => season()? initialCue():t('undone');
    save(); closeDialogs();
    cell(E.legalMoves(match.game)[0]).focus({ preventScroll:true });
  }
  function doHint() {
    if (!allowed() || season()) return;
    const g = match.game, exact = E.endgame(g);
    hinted = exact ? exact[0].pit : E.chooseMove(g,'hard');
    const {state,event} = E.sow(g,hinted);
    const gained = state.board[6]-g.board[6], pit = hinted;
    const key = event.captured?'hintCapture':event.extra?'hintExtra':state.over?'hintEnd':gained?'hintGain':'hintPosition';
    selected = preview ? pit : null;
    cue = () => t('hintText',{number:number(pit),reason:t(key,{count:event.captured||gained})})+
      (exact ? ' · '+t('exact')+' '+exact[0].score+'∶'+(48-exact[0].score) : '');
    if (E.study(match)) { match.assisted = true; save(); }
    render();
  }
  function reviewBoard() {
    const {trial,comparison} = review, {frames,index} = trial || review;
    const {state,event} = frames[index], moves = E.legalMoves(state);
    $('board').classList.toggle('hotseat',season()||!!moves.length);
    for(const b of document.querySelectorAll('.pit')) b.disabled=!moves.includes(+b.dataset.pit);
    $('timeline').max = frames.length - 1;
    $('compare').textContent = t(trial?'played':'compare');
    place(state.board);
    $('timeline').value = index;
    $('prev').disabled = index===0;
    $('forward').disabled = index===frames.length-1;
    $('compare').disabled = !trial && index===frames.length-1;
    $('compare').setAttribute('aria-pressed',String(!!comparison||!!trial));
    $('turn-status').textContent = (trial?t('line')+' · '+(state.over?t('turnOver'):owner(state.turn)):t('review'))+' · '+index+'/'+(frames.length-1);
    $('move-counter').textContent = trial||state.over ? t('moveCounter',{count:state.moves}) : t('tryPit');
    $('turn-status').parentElement.classList.toggle('ai',state.turn===1 && !state.over);
    for (let i=0;i<14;i++) cell(i).classList.toggle('last',i===event?.lastPit);
    const next = frames[index+1]?.event;
    route(comparison ? E.sow(state,comparison.pit).event : next || (trial ? event : null));
    if(trial){
      $('feedback').textContent = next ? summary(state,next.pit) :
        describe(event)+(state.over?' · '+state.board[6]+'∶'+state.board[13]:'');
      return;
    }
    $('feedback').textContent = !next ? describe(event)+(state.over?' · '+sweep(event):'') :
      comparison ? comparison.text() : owner(state.turn)+' · '+t('played')+' '+summary(state,next.pit);
  }
  function scrub(index) {
    if(review.trial){review.trial.seek(index);reviewBoard();return;}
    review.index = Math.min(review.frames.length-1,Math.max(0,index));
    review.comparison = null; reviewBoard();
  }
  function enterReview() {
    if (!match.record || busy) return;
    stopAI(); selected = hinted = null;
    const frames = E.replay(match);
    // When the exact endgame is available, start at the most costly choice.
    let index = frames.length-2, cost = 0;
    if (match.game.over) {
      frames.slice(0,-1).forEach(({state},i) => {
        if (state.turn && !season()) return;
        const options = E.endgame(state);
        if (!options) return;
        const lost = options[0].score-options.find(m=>m.pit===frames[i+1].event.pit).score;
        if (lost>cost) { cost=lost; index=i; }
      });
    }
    review = {frames,index,returnResult:$('result-dialog').open};
    $('timeline').max = frames.length-1;
    closeDialogs();
    $('timeline').focus();
  }
  function leaveReview() {
    const result = review.returnResult;
    review = null;
    if (result) openDialog('result-dialog'); else closeDialogs();
  }
  $('compare').onclick = () => {
    if(review.trial){review.trial=null;reviewBoard();return;}
    if (review.comparison) return scrub(review.index);
    const g = review.frames[review.index].state, played = review.frames[review.index+1].event.pit;
    const exact = E.endgame(g), pit = exact ? exact[0].pit : E.chooseMove(g,'hard');
    const score = p => exact ? ' → '+exact.find(m=>m.pit===p).score : '';
    review.comparison = {pit,text:() => (exact ? t('exact')+' · ' : '')+owner(g.turn)+' · '+t('played')+' #'+number(played)+score(played)+
      ' / '+t('hint')+' #'+number(pit)+score(pit)};
    if (E.study(match) && !match.game.over) { match.assisted = true; save(); }
    reviewBoard();
  };
  $('timeline').oninput = () => scrub(+$('timeline').value);
  $('prev').onclick = () => scrub((review.trial||review).index-1);
  $('forward').onclick = () => scrub((review.trial||review).index+1);
  $('exit').onclick = leaveReview;
  $('review').onclick = $('result-review').onclick = enterReview;
  function begin(m) {
    stopAI(); cancelMotion(); match = m;
    active = true; review = selected = hinted = lastEvent = null;
    cue = initialCue;
    save(); closeDialogs();
  }
  function ask(title,body,fn,book=false) {
    confirmation = {title,body}; confirmAction = fn; fromBook = book;
    openDialog('confirm-dialog'); $('cancel').focus();
  }
  function offer(m) {
    if (!hasProgress && m.mode!=='season') return begin(m);
    ask(()=>m.mode==='season'||E.study(m)?modeName(m):t('newMatch'),()=>
      (m.mode==='season'?t('seasonHelp'):E.study(m)?t('studyHelp')+' '+t('goal',{n:m.target}):'')+
      (hasProgress?' '+t('replace'):''),()=>begin(m),$('book').open);
  }
  $('mode').value = ['series','single'].includes(match.mode)?match.mode:'series';
  $('level').value = match.level;
  $('start').onclick = () => offer(E.createMatch($('mode').value,$('level').value));
  $('lessons').onclick = () => openDialog('book');
  $('season').onclick = () => offer(E.createMatch('season'));
  $('daily').onclick = () => offer(E.challenge('daily',dailyIndex()));
  function resume() {
    active = true;
    if (!lastEvent && match.record) lastEvent = E.replay(match).at(-1).event;
    if (match.game.over) openDialog('result-dialog');
    else { cue = match.game.moves ? () => t('resumed') : initialCue; closeDialogs(); }
  }
  $('resume').onclick = resume;
  window.BooplandDay?.onChange(() => { if ($('menu-dialog').open) renderMenu(); });
  $('menu').onclick = $('result-menu').onclick = () => { review = null; openDialog('menu-dialog'); };
  $('help').onclick = $('menu-help').onclick = () => { fromMenu = $('menu-dialog').open; openDialog('help-dialog'); };
  $('level').onchange = $('mode').onchange = renderMenu;
  $('undo').onclick = $('result-undo').onclick = doUndo;
  $('hint').onclick = doHint;
  $('result').onclick = () => openDialog('result-dialog');
  $('preview').onclick = () => {
    selected = hinted = null; preview = !preview;
    cue = () => preview ? t('trail') : initialCue(); render();
  };
  $('restart-round').onclick = () => ask(()=>t('restartRound'),()=>t('restartConfirm'),()=>begin(E.restartRound(match)));
  $('confirm').onclick = () => { const action = confirmAction; confirmAction = null; if (action) action(); };
  $('cancel').onclick = () => { confirmAction = null; openDialog(fromBook?'book':'menu-dialog'); };
  $('next').onclick = () => {
    if (match.mode==='study' && solved()) {
      if (match.index+1===E.lessonCount) return openDialog('book');
      return begin(E.challenge('study',match.index+1));
    }
    if (E.study(match)) return begin(E.restartRound(match));
    begin(E.complete(match)?E.createMatch(match.mode,match.level):E.nextRound(match));
  };
  function dismiss(dialog) {
    if (dialog.id==='confirm-dialog') return $('cancel').click();
    if (dialog.id==='book' || (dialog.id==='help-dialog' && fromMenu)) return openDialog('menu-dialog');
    if (!active) return hasProgress ? resume() : $('start').click();
    closeDialogs();
  }
  for (const dialog of dialogs) {
    dialog.querySelectorAll('.close-dialog').forEach(el=>el.onclick=()=>dismiss(dialog));
    dialog.oncancel = event => { event.preventDefault(); dismiss(dialog); };
  }
  for (const button of document.querySelectorAll('.pit')) {
    const pit = +button.dataset.pit;
    button.onpointerenter = event => {
      if (!preview && event.pointerType==='mouse' && allowed() && !button.disabled) { selected = pit; showRoute(); }
    };
    button.onpointerleave = () => {
      if (!preview && selected===pit) { selected = null; showRoute(); }
    };
  }
  document.addEventListener('keydown',event=>{
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || isModal()) return;
    if (review) {
      if (event.key==='Escape') { event.preventDefault(); if(review.trial)$('compare').click();else leaveReview(); }
      if (/^[1-6]$/.test(event.key)) {
        const g=review.trial?.at().state||review.frames[review.index].state;
        event.preventDefault();humanMove(Number(event.key)-1+7*g.turn);
      }
      return;
    }
    if (/^[1-6]$/.test(event.key)) { event.preventDefault(); humanMove(Number(event.key)-1+7*match.game.turn); }
    else if (event.key.toLowerCase()==='u') { event.preventDefault(); doUndo(); }
    else if (event.key.toLowerCase()==='h') { event.preventDefault(); doHint(); }
    else if (event.key==='Escape') { event.preventDefault(); openDialog('menu-dialog'); }
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) { stopAI(); cancelMotion(); }
    else { render(); scheduleAI(); }
  });
  window.addEventListener('pagehide',()=>{ stopAI(); cancelMotion(); });
  window.addEventListener('pageshow',()=>{ render(); scheduleAI(); });
  window.addEventListener('boopland:languagechange',render);
  new ResizeObserver(showRoute).observe($('board'));
  for (const asset of ['wood','green','gold','red']) {
    const img = new Image();
    img.src = asset+'.webp';
    if (img.decode) window.BooplandLoader?.waitFor(img.decode());
  }
  openDialog('menu-dialog');
})();
