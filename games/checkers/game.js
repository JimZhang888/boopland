/* Rules and search live in engine.js. Review uses an independent timeline. */
(() => {
  'use strict';
  const E = window.Checkers, I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('checkers.' + key, values);
  const SAVE_KEY = 'boopland-checkers-v1', BOOK = SAVE_KEY + '-book';
  if (!window.BooplandBook || !window.BooplandProgress) return;
  const saves = window.BooplandBook(key => key === SAVE_KEY ? {
    merge(next, other) {
      // A previous day's board can finish without replacing today's match.
      if (next.mode === 'daily' && other.mode === 'daily' &&
          next.day !== other.day && other.day === day()) {
        delete next.assisted;
        Object.assign(next, other);
      }
    }
  } : {
    merge(next, other, before, { records }) { records(next, other, 'max'); }
  });
  const crown = '<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M4 7l7 6 5-10 5 10 7-6-3 16H7Z M8 26h16"/><path d="M16 14l-2 3 2 2 2-2Z" fill="#90581f"/></svg>';
  const cells = [], dialogs = [$('setup-dialog'), $('rules-dialog'), $('restart-dialog')];
  let session, hasStarted = false, selected = null, focusSquare = 42;
  let hintPath = [], notice = null, saveState = 'saved', loadIssue = false;
  let aiTimer = null, generation = 0, returnToSetup = false;
  let tab = 'matches', lesson = 0, flipped = false, timeline = null, cursor = 0;
  let variant=1;
  let book = {}, usedHelp = false, suggestion = null;
  const day = () => {
    const d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  };
  const dateLabel = n => new Date(n * 86400000).toISOString().slice(0,10);
  const mark = s => s.mode === 'daily' ? s.variant?'g'+(s.day*2+s.variant):'d'+s.day : 'l' + s.lesson;
  const symbols = ['', '✓', '★'];
  const notation = m => m.path.map(E.squareName).join(m.captures.length ? ' × ' : ' → ') + (m.promotes ? ' ♛' : '');
  const player = (s, side) => E.seat(s, side) === 1 ? 'A' : 'B';
  try {
    const raw = saves.getItem(SAVE_KEY);
    session = raw ? E.restore(raw) : null;
    hasStarted = !!session;
    if (raw && !session) loadIssue = true;
    if (session) usedHelp = JSON.parse(raw).assisted === true;
  } catch { saveState = 'notSaved'; }
  try {
    const badges = saves.getItem(BOOK);
    if (badges && badges.length < 100000) {
      try {
        for (const [key,value] of Object.entries(JSON.parse(badges))) {
          if (/^[ldg]\d{1,7}$/.test(key) && [1,2].includes(value)) book[key] = value;
        }
      } catch { /* A damaged badge list cannot invalidate a legal replay. */ }
    }
  } catch { saveState = 'notSaved'; }
  session ||= E.createSession({ seed: newSeed() });
  function newSeed() {
    try { return crypto.getRandomValues(new Uint32Array(1))[0]; }
    catch { return (Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0; }
  }
  function modalOpen() { return dialogs.some(dialog => dialog.open); }
  function cancelAI() { generation++; clearTimeout(aiTimer); aiTimer = null; }
  function save() {
    try {
      const raw = E.serialize(session);
      saves.setItem(SAVE_KEY, usedHelp && E.study(session) ? JSON.stringify({...JSON.parse(raw), assisted:true}) : raw);
      if (E.study(session)) saves.setItem(BOOK,JSON.stringify(book));
      saveState = 'saved';
    } catch { saveState = 'notSaved'; }
    loadIssue = false;
  }
  function change(next, step) {
    cancelAI();
    session = next; timeline = null; suggestion = null; selected = null; hintPath = []; notice = null;
    if (E.study(session) && E.resultOf(session)?.winner === 1) {
      const key = mark(session);
      book[key] = Math.max(book[key] || 0, usedHelp ? 1 : 2);
    }
    hasStarted = true; save(); render(); scheduleAI();
    if (step) animateStep(step);
  }
  function scheduleAI() {
    if (aiTimer !== null || !hasStarted || timeline || document.hidden || modalOpen() ||
        E.local(session) || session.game.turn !== E.RED || E.resultOf(session)) return;
    const version = generation;
    aiTimer = setTimeout(() => {
      aiTimer = null;
      if (version !== generation || document.hidden || modalOpen() || timeline) return;
      const seed = (session.seed ^ Math.imul(session.game.ply + 1, 2654435761) ^ session.results.length * 101) >>> 0;
      let move = E.study(session) ? E.studyMove(session) : E.chooseMove(session.game, E.roundLevel(session), seed);
      if (session.pending.length && !E.candidates(session).some(m => m.path.join() === move?.path.join())) move = E.candidates(session)[0];
      if (move) advance(move.path.slice(0, Math.max(2,session.pending.length + 1)));
    }, session.pending.length ? 360 : session.game.lastMove?.promotes ? 720 : 390);
  }
  function advance(path) {
    const from = path.at(-2), to = path.at(-1);
    const next = E.playPath(session, path);
    change(next, {from, to, promotes: !next.pending.length && next.game.lastMove.promotes});
  }
  function animateStep({from,to,promotes}) {
    const disc = cells[to].firstChild;
    if (!disc?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = cells[from].getBoundingClientRect(), b = cells[to].getBoundingClientRect();
    const x = a.x-b.x, y = a.y-b.y;
    disc.animate([{transform:'translate('+x+'px,'+y+'px)'}, {transform:'translate('+x/2+'px,'+(y/2-b.width*.23)+'px) scale(1.2)'}, {transform:'none'}], {duration:210,easing:'ease-out'});
    if (promotes) disc.querySelector('svg')?.animate([{transform:'translateY(-80%) scale(1.7)',opacity:0},{transform:'none',opacity:1}], {duration:380,easing:'ease-out'});
    if (Math.abs(x) > b.width * 1.5) {
      const puff = cells[(from+to)/2];
      puff.animate([{boxShadow:'inset 0 0 0 0 #ffe4a2'},{boxShadow:'inset 0 0 0 7px #ffe4a2'},{boxShadow:'inset 0 0 0 0 #ffe4a200'}],{duration:320});
    }
  }
  function currentPath() { return session.pending.length ? session.pending : selected === null ? [] : [selected]; }
  function setFocus(index, moveFocus = true) {
    cells[focusSquare].tabIndex = -1;
    focusSquare = Math.max(0, Math.min(63, index));
    cells[focusSquare].tabIndex = 0;
    if (moveFocus) cells[focusSquare].focus({ preventScroll: true });
  }

  for (let r = 0; r < 8; r++) {
    const row = document.createElement('div'); row.className = 'board-row'; row.setAttribute('role', 'row');
    for (let c = 0; c < 8; c++) {
      const index = r * 8 + c, cell = document.createElement('button');
      cell.type = 'button'; cell.className = 'cell'; cell.dataset.square = E.squareName(index);
      cell.setAttribute('role', 'gridcell'); cell.setAttribute('aria-rowindex', r + 1); cell.setAttribute('aria-colindex', c + 1);
      cell.tabIndex = index === focusSquare ? 0 : -1;
      cell.addEventListener('click', () => { setFocus(index, false); selectSquare(index); });
      cell.addEventListener('keydown', event => {
        if (event.ctrlKey || event.altKey || event.metaKey) return;
        const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[event.key];
        if (delta !== undefined) {
          event.preventDefault();
          if (Math.abs(delta)===1 && (index%8 + (flipped?-delta:delta) < 0 || index%8 + (flipped?-delta:delta) > 7)) return;
          const dest = index + (flipped?-delta:delta); if(dest>=0 && dest<64) setFocus(dest);
        } else if (event.key === 'Home' || event.key === 'End') {
          event.preventDefault(); setFocus(Math.floor(index / 8) * 8 + ((event.key === 'End') !== flipped ? 7 : 0));
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault(); if (!event.repeat) selectSquare(index);
        } else if (event.key === 'Escape') {
          selected = null; hintPath = []; notice = null; render();
        }
      });
      cells.push(cell); row.append(cell);
    }
    $('board').append(row);
  }


  function selectSquare(index) {
    if (modalOpen() || timeline || (!E.local(session) && session.game.turn !== E.BLACK) || E.resultOf(session)) return;
    const path = currentPath(), moves = E.legalMoves(session.game);
    if (path.length && E.candidates(session, path).some(m => m.path[path.length] === index)) {
      advance(path.concat(index)); return;
    }
    hintPath = [];
    if (session.pending.length) { notice = { key: 'chainCapture' }; render(); return; }
    if (moves.some(move => move.path[0] === index)) {
      selected = selected === index ? null : index; notice = null;
    } else notice = { key: moves[0].captures.length ? 'mustCapture' : 'invalid' };
    render();
  }

  // Use logical coordinates even after swapping the two seats.
  function route(path) {
    const point = n => {
      const i = flipped ? 63-n : n;
      return [(i%8)*100+50, Math.floor(i/8)*100+50];
    };
    let drawing = '';
    for (let j=1; j<path.length; j++) {
      const [x,y]=point(path[j-1]), [a,b]=point(path[j]);
      const dx = Math.sign(a-x), dy = Math.sign(b-y);
      const sx=x+dx*28, sy=y+dy*28, tx=a-dx*30, ty=b-dy*30;
      drawing += '<path d="M'+sx+' '+sy+' Q'+((sx+tx)/2+dy*24)+' '+((sy+ty)/2-dx*24)+' '+tx+' '+ty+'"/>';
      drawing += '<circle cx="'+sx+'" cy="'+sy+'" r="6"/>';
    }
    $('route').innerHTML = drawing;
  }
  function render() {
    const s = timeline ? {...session,game:timeline[cursor],pending:[]} : session;
    const board = E.preview(s), moves = E.legalMoves(s.game), result = E.resultOf(s);
    const human = !timeline && !result && (E.local(s) || s.game.turn === E.BLACK);
    const path = timeline ? [] : currentPath();
    const choices = human ? E.candidates(s, path) : [];
    const destinations = new Set(path.length ? choices.map(move => move.path[path.length]) : []);
    const sources = new Set(human && !s.pending.length ? moves.map(move => move.path[0]) : []);
    const activeSquare = s.pending.length ? s.pending.at(-1) : selected;
    const lastMove = s.game.lastMove;
    const trail = s.pending.length ? s.pending : lastMove?.path || [];
    const last = new Set(trail);
    route(suggestion ? suggestion.path : !timeline && hintPath.length ? hintPath : trail);
    $('board-frame').classList.toggle('flipped',flipped);
    const pieceNames = { 1: 'blackMan', 2: 'blackKing', '-1': 'redMan', '-2': 'redKing' };
    cells.forEach((cell, index) => {
      const dark = (Math.floor(index / 8) + index % 8) % 2 === 1;
      cell.className = `cell ${dark ? 'dark' : 'light'}`;
      cell.classList.toggle('selected', human && index === activeSquare);
      cell.classList.toggle('destination', destinations.has(index));
      cell.classList.toggle('available', sources.has(index) && selected === null);
      cell.classList.toggle('last', last.has(index));
      cell.classList.toggle('hinted', suggestion ? suggestion.path.includes(index) : !timeline && hintPath.includes(index));
      const promotion = destinations.has(index) && choices.some(m => m.path[path.length]===index && m.path.length===path.length+1 && m.promotes);
      cell.classList.toggle('promotion',promotion);
      cell.classList.toggle('victim',path.length>0 && choices.some(m=>m.captures[path.length-1]===index));
      const piece = board[index], signature = String(piece);
      if (cell.dataset.piece !== signature) {
        cell.dataset.piece = signature;
        cell.replaceChildren();
        if (piece) {
          const disc = document.createElement('span');
          disc.className = `piece ${piece > 0 ? 'black' : 'red'}${Math.abs(piece) === 2 ? ' king' : ''}`;
          disc.setAttribute('aria-hidden', 'true');
          if (Math.abs(piece) === 2) disc.innerHTML = crown;
          cell.append(disc);
        }
      }
      const action = index === activeSquare && human ? t('chosen') : destinations.has(index) ? t('landing') + (promotion?' · '+t('crowned'):'') : sources.has(index) ? t('available') : '';
      cell.setAttribute('aria-label', t('cellLabel', { square: E.squareName(index), piece: t(piece ? pieceNames[piece] : dark ? 'empty' : 'light'), action }));
      cell.setAttribute('aria-selected', String(human && index === activeSquare));
      cell.setAttribute('aria-disabled', String(!human || !dark));
    });

    for (const [side, id, name] of [[1, 'black', 'you'], [-1, 'red', 'ai']]) {
      const n = board.filter(p => Math.sign(p) === side).length, k = board.filter(p => p === side * 2).length;
      const label = E.local(s) ? player(s,side) : t(name);
      $(id+'-name').textContent = label;
      $(id+'-count').textContent = n;
      $(id+'-count').parentElement.setAttribute('aria-label', t('countLabel', { side: label, n, k }));
      $(id+'-count').parentElement.classList.toggle('on', !result && s.game.turn === side);
    }
    const round = s.results.length+1, total = E.multi(s) ? 3 : 1;
    const study = E.study(s), cup = s.mode === 'cup';
    const exercise = study && s.mode === 'lesson';
    $('round-name').textContent = t(s.mode === 'series' ? ['opening','middle','finale'][round-1] : s.mode);
    $('round-count').textContent = exercise ? (s.lesson+1)+' / '+E.lessonCount : s.mode === 'daily' ? dateLabel(s.day).slice(5) : round+' / '+total;
    $('round-count').setAttribute('aria-label', study ? $('round-count').textContent : t('roundLabel',{n:round,total}));
    $('level-note').textContent = study ? t('goal',{n:E.limit(s)}) : E.local(s) ? 'A · B' : t('levelLabel',{level:t(E.roundLevel(s))});
    $('stamps').replaceChildren();
    const winner = result && E.seat(s,result.winner);
    for (let n=0; n<total && !study; n++) {
      const recorded = s.results[n] ?? (n === round-1 && result ? winner : null);
      const state = recorded === 1 ? 'Win' : recorded === -1 ? 'Loss' : recorded === 0 ? 'Draw' : n === round-1 ? 'Current' : 'Future';
      const stamp = document.createElement('span'); stamp.className = 'stamp '+state.toLowerCase();
      stamp.textContent = recorded === 1 ? cup?'A':'✓' : recorded === -1 ? cup?'B':'−' : recorded === 0 ? '½' : n+1;
      stamp.title = t('round'+state,{n:n+1}); stamp.setAttribute('aria-label',stamp.title);
      $('stamps').append(stamp);
    }
    $('stamps').hidden = study;
    const memo = $('memo');
    memo.hidden = !study || !!timeline;
    if (study) memo.textContent = t('goal',{n:E.limit(s)})+' · '+(exercise ? t('lesson'+s.lesson) : dateLabel(s.day));
    const pts = s.results.concat(result ? winner : []).reduce((sum,v)=>sum+(v===1?1:v===0 ? 0.5 : 0),0);
    const score = 'A '+pts+' — '+((round-(result?0:1))-pts)+' B';
    if (cup) $('level-note').textContent = score;
    let title, detail;
    if (timeline) {
      title = t('review')+' · '+cursor+' / '+session.moves.length;
      const side = -s.game.turn;
      detail = lastMove ? (E.local(s)?player(s,side):t(side===1?'you':'ai'))+' · '+notation(lastMove) : t('reviewStart');
      if (lastMove?.promotes) detail += ' · '+t('crowned');
      else if (lastMove?.captures.length) detail += ' · '+t('taken',{n:lastMove.captures.length});
      if (!result && moves[0].captures.length) detail += ' · '+t('forcedNext');
      if (suggestion) detail = t('hint')+' · '+notation(suggestion);
    } else if (result) {
      title = t(result.winner === 1 ? 'won' : result.winner === -1 ? 'lost' : 'draw');
      detail = t(result.reason+'Reason');
      if (study) {
        title = result.winner === 1 ? (usedHelp?'✓ ':'★ ')+t('solved') : t('tryAgain');
      } else if (E.local(s)) {
        title = result.winner ? t('winner',{p:player(s,result.winner)}) : t('draw');
        if (cup) detail += ' · '+score+(round===3?' · '+(pts===1.5?'½':pts>1.5?'★ A':'★ B'):'');
      } else detail += ' '+t(s.mode==='series' && round===3 ? 'seriesScore':'score',{score:pts,total});
    } else if (!human) {
      title = t('turnAI');
      detail = s.pending.length ? t('chainCapture') : lastMove?.promotes ? t('crowned') : study ? t('goal',{n:E.limit(s)}) : t('levelLabel',{level:t(E.roundLevel(s))});
    } else {
      title = E.local(s) ? t('turnLocal',{p:player(s,s.game.turn)}) : t('turnYou');
      detail = notice ? t(notice.key,notice.values) : s.pending.length ? t('chainCapture') : selected!==null ? t('landingOnly') : moves[0]?.captures.length ? t('mustCapture') : E.local(s) ? t('localChoose') : t('choosePiece');
      if (s.pending.length) title += ' · ×'+(s.pending.length-1);
      else if (lastMove?.promotes) title += ' · ♛';
    }
    $('turn-title').textContent = title;
    $('turn-detail').textContent = detail;
    $('turn-card').classList.toggle('result', !!result && !timeline);
    $('next').hidden = !result || !!timeline;
    const nextExercise = exercise && result?.winner === 1 && s.lesson+1<E.lessonCount;
    $('next').textContent = t(nextExercise || (E.multi(s) && round<3) ? 'next' : study ? 'retry' : 'again');
    $('undo').disabled = cup || (!session.moves.length && !session.pending.length);
    $('hint').disabled = !human || cup;
    $('review').disabled = !session.moves.length;
    $('replay').hidden = !timeline;
    document.querySelector('.actions').hidden = !!timeline;
    if (timeline) {
      $('coach').disabled = cup || !!result || (study && s.game.turn === E.RED);
      $('coach').setAttribute('aria-pressed',String(!!suggestion));
      $('scrub').max = session.moves.length; $('scrub').value = cursor;
      $('previous').disabled = cursor === 0; $('forward').disabled = cursor === session.moves.length;
      $('try').disabled = cup || !!result || (!E.local(s) && s.game.turn === E.RED) || cursor === session.moves.length;
    }
    $('quiet-text').textContent = study ? '● '+Math.ceil(s.game.ply/2)+' / '+E.limit(s) : t('quietText', { n:s.game.quiet });
    $('quiet-fill').style.width = (study ? Math.ceil(s.game.ply/2)/E.limit(s) : s.game.quiet/80)*100+'%';
    $('move-number').textContent = t('moveNumber', { n:s.game.ply });
    $('last-move').hidden = !!timeline;
    $('last-move').textContent = s.pending.length ? s.pending.map(E.squareName).join(' × ') : lastMove ? t('lastMove',{move:notation(lastMove)}) : E.local(s)?t('localChoose'):t('firstMove');
    $('save-note').textContent = t(loadIssue ? 'corruptSave' : saveState);
    $('save-note').classList.toggle('warning', loadIssue || saveState === 'notSaved');
    $('continue').hidden = !hasStarted;
    $('start').textContent = t(hasStarted ? 'newGame' : 'start');
    $('replace-note').textContent = loadIssue ? t('corruptSave') : saveState === 'notSaved' ? t('notSaved') : hasStarted ? t('replaceNote') : '';
  }

  function settings() {
    for (const id of ['matches','lessons','daily']) $(id).setAttribute('aria-pressed',String(tab===id));
    const mode = $('mode').value, matches = tab==='matches', daily = tab==='daily';
    $('match-settings').hidden = !matches;
    $('study-settings').hidden = matches;
    $('lesson-grid').hidden = daily;
    $('variants').hidden = !daily;
    if(daily){
      for(const [i,button] of [...$('variants').children].entries()){
        button.textContent=(i===0?t('classicDaily'):t('goal',{n:i+1}))+' '+(symbols[book[mark({mode:'daily',day:day(),variant:i})]]||'');
        button.setAttribute('aria-pressed',String(variant===i));
      }
    }
    $('difficulty').disabled = E.local({mode});
    $('intro').textContent = t(matches ? E.local({mode}) ? 'localChoose' : 'setupIntro' : 'studyNote');
    $('mode-note').textContent = E.local({mode}) ? t(mode+'Note') :
      t($('difficulty').value+'Note') + (mode==='series' ? ' '+t('modeNote') : '');
    if (matches) return;
    const s = E.createSession({ mode:daily?'daily':'lesson',lesson,variant,day:day() });
    $('lesson-info').textContent = (daily ? dateLabel(s.day)+' '+(symbols[book[mark(s)]] || '') : t('lesson'+lesson))+' · '+t('goal',{n:E.limit(s)});
    Array.from($('lesson-grid').children).forEach((button,i)=>{
      button.textContent = (i+1)+' '+(symbols[book['l'+i]] || '');
      button.title = t('lesson'+i);
      button.setAttribute('aria-pressed',String(i===lesson));
      button.setAttribute('aria-label',(i+1)+' '+button.title);
    });
  }
  [...$('variants').children].forEach((button,i)=>button.onclick=()=>{variant=i;settings();});
  for (let i=0;i<E.lessonCount;i++) {
    const button = document.createElement('button');
    button.onclick = () => {lesson=i; settings();};
    $('lesson-grid').append(button);
  }
  for (const id of ['matches','lessons','daily']) $(id).onclick = () => { tab=id; settings(); };
  $('mode').onchange = $('difficulty').onchange = settings;
  function openSetup() {
    cancelAI();
    tab = E.study(session) ? session.mode==='daily'?'daily':'lessons' : 'matches';
    lesson = session.lesson ?? 0;
    variant = session.mode==='daily' ? session.variant??0 : 1;
    $('mode').value = E.study(session) ? 'series' : session.mode;
    $('difficulty').value = session.difficulty;
    render(); settings(); $('setup-dialog').showModal();
    $(hasStarted ? 'continue' : 'start').focus({ preventScroll:true });
  }
  window.BooplandDay?.onChange(() => { if ($('setup-dialog').open && tab === 'daily') settings(); });
  $('menu').onclick = openSetup;
  $('start').onclick = () => {
    const mode = tab==='matches' ? $('mode').value : tab==='daily' ? 'daily' : 'lesson';
    flipped = false; usedHelp = false;
    change(E.createSession({ mode, lesson, variant, day:day(), difficulty:$('difficulty').value, seed:newSeed() }));
    $('setup-dialog').close();
  };
  for (const id of ['continue','setup-close']) $(id).onclick = () => $('setup-dialog').close();
  $('setup-dialog').onclose = () => {
    if (returnToSetup) return;
    hasStarted = true; save(); render(); scheduleAI();
  };
  function openRules() {
    cancelAI(); returnToSetup = $('setup-dialog').open;
    $('rules-dialog').showModal();
    $('rules-dialog').scrollTop=0;
  }
  $('help').onclick = $('setup-help').onclick = openRules;
  $('rules-close').onclick = () => $('rules-dialog').close();
  $('rules-dialog').onclose = () => { returnToSetup=false; scheduleAI(); };
  $('flip').onclick = () => { flipped=!flipped; render(); };
  $('undo').onclick = () => {
    if (session.mode==='cup') return;
    usedHelp = true;
    const s = !E.local(session) && session.game.turn===E.RED ? {...session,pending:[]} : session;
    change(E.undo(s));
  };
  $('hint').onclick = () => {
    if (session.mode==='cup' || E.resultOf(session)) return;
    usedHelp = true; save();
    let move = E.study(session) ? E.studyMove(session) : E.chooseMove(session.game,'hard',session.seed);
    if (session.pending.length && !E.candidates(session).some(m=>m.path.join()===move?.path.join())) {
      if (E.study(session)) {notice={key:'limitReason'}; render(); return;}
      move = E.candidates(session)[0];
    }
    if (!move) return;
    const n=Math.max(1,session.pending.length), from=move.path[n-1], to=move.path[n];
    if (!session.pending.length) selected = from;
    hintPath = [from,to];
    notice = {key:'hintMessage',values:{from:E.squareName(from),to:E.squareName(to)}};
    render();
  };
  $('review').onclick = () => {
    cancelAI();
    timeline = [E.opening(session)];
    for (const path of session.moves) timeline.push(E.applyMove(timeline.at(-1),path));
    cursor=session.moves.length; render(); $('previous').focus();
  };
  function seek(n) {suggestion=null;cursor=Math.max(0,Math.min(session.moves.length,n)); render();}
  $('scrub').oninput = () => seek(Number($('scrub').value));
  $('previous').onclick = () => seek(cursor-1);
  $('forward').onclick = () => seek(cursor+1);
  $('resume').onclick = () => {timeline=null; suggestion=null; render(); scheduleAI(); $('review').focus();};
  $('coach').onclick = () => {
    if ($('coach').disabled || !timeline) return;
    const s = {...session,game:timeline[cursor],pending:[]};
    if (suggestion) suggestion = null;
    else {
      if (!E.resultOf(session)) usedHelp = true;
      suggestion = E.study(s) ? E.studyMove(s) : E.chooseMove(s.game,'hard',s.seed);
      save();
    }
    render();
  };
  function confirmReset() {
    cancelAI();
    $('restart-title').textContent = t(timeline ? 'rewind' : 'restartTitle');
    $('restart-copy').textContent = t(timeline ? 'reviewNote' : 'restartText');
    $('restart-confirm').textContent = t(timeline ? 'rewind' : 'confirmRestart');
    $('restart-dialog').showModal();
  }
  $('try').onclick = $('restart').onclick = confirmReset;
  $('restart-cancel').onclick = () => $('restart-dialog').close();
  $('restart-confirm').onclick = () => {
    if (timeline) {
      usedHelp=true;
      change({...session, moves:session.moves.slice(0,cursor), game:timeline[cursor], pending:[]});
    } else {
      usedHelp=false; change(E.restartRound(session));
    }
    $('restart-dialog').close();
  };
  $('restart-dialog').onclose = scheduleAI;
  $('next').onclick = () => {
    const end = E.resultOf(session);
    if (!end) return;
    usedHelp=false;
    if (E.multi(session) && session.results.length<2) return change(E.nextRound(session));
    if (session.mode==='lesson' && end.winner===1 && session.lesson+1<E.lessonCount)
      return change(E.createSession({mode:'lesson',lesson:session.lesson+1}));
    if (E.study(session)) return change(E.restartRound(session));
    change(E.createSession({mode:session.mode,difficulty:session.difficulty,seed:newSeed()}));
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAI(); else scheduleAI();
  });
  window.addEventListener('pagehide', () => { cancelAI(); if (hasStarted) save(); });
  window.addEventListener('pageshow', scheduleAI);
  window.addEventListener('boopland:languagechange', () => { I.apply(); render(); settings(); if ($('restart-dialog').open) confirmReset(); });
  function fitBoard() {
    const host = $('board-host'), style = getComputedStyle(host);
    const width = host.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = host.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    $('board-frame').style.setProperty('--board-size', `${Math.max(80, Math.floor(Math.min(width, height)))}px`);
  }
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(fitBoard).observe($('board-host'));
  window.addEventListener('resize', fitBoard);
  render(); fitBoard(); openSetup();
})();
