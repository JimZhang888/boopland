(() => {
  'use strict';
  const E = window.Doudizhu, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t(`ddz.${key}`, values);
  const storageKey = 'boopland-doudizhu-v1';
  const storage = window.BooplandProgress({
    settings:{fast:[false,true], level:[0,1,2]},
    merge(next,other) {
      if (Array.isArray(other.solved)) next.solved = S.lessons.map((_,i)=>next.solved[i]===true || other.solved[i]===true);
    }
  });
  const splitHand = matchMedia('(max-width: 639px) and (min-height: 531px), (max-width: 499px), (min-height: 850px) and (max-aspect-ratio: 9/10)');
  const suits = ['♠', '♥', '♣', '♦'], suitKeys = ['spades', 'hearts', 'clubs', 'diamonds'];
  let state = null, total = 0, credited = false, selected = new Set(), timer = null, dialogKind = null;
  let notice = null, hintIndex = 0, hintMoves = [];

  const pipContours = {
    '♧': ['M23 11c-5-7-16-3-17 5-1 5 2 9 6 10-5 6-3 15 4 16 5 1 8-4 9-8 3 8 12 9 16 2 3-5 0-10-5-13 5-3 6-10 0-14-5-4-10-2-13 2ZM24 30l-3 14','M11 17q3-5 7-4m11 1 4-1m-1 21 5-5'],
    '♦': ['M23 5c7 9 13 15 20 20-7 5-14 12-19 20-5-8-13-15-19-20 7-6 13-13 18-20Z','m12 25 11-13m3 28 11-13m-13 9 11-12m-13 10 7-8'],
    '♥': ['M24 43C20 37 4 27 5 17 6 7 16 6 23 14c6-9 18-9 20 1 3 11-12 22-19 28Z','M9 18q0-6 6-7m16 22 7-8m-10 6 8-9m-12 10 8-9'],
  };

  function pipDrawing(symbol) {
    const [shape, marks] = pipContours[symbol];
    return `<svg class="ink-pip" viewBox="0 0 48 48" aria-hidden="true"><path d="${shape}" fill="currentColor" fill-opacity=".81" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/><path d="${marks}" fill="none" stroke="#fffbef" stroke-opacity=".70" stroke-width="1.1" stroke-linecap="round"/></svg>`;
  }

  const playerName = index => t(index === 0 ? 'you' : `player${index}`);
  const rankText = id => ({ 11:'J',12:'Q',13:'K',14:'A',15:'2',16:'JOKER',17:'JOKER' })[E.rank(id)] || String(E.rank(id));
  const cardLabel = id => id >= 52 ? t(id === 52 ? 'smallJoker' : 'bigJoker') : t('cardLabel', { rank:rankText(id), suit:t(suitKeys[id % 4]) });
  const myTurn = () => state?.phase === 'playing' && state.turn === 0;
  const multiplier = () => state ? 2 ** (state.bombs + Number(state.spring)) : 1;
  const S = window.DDZStudy;
  const inLesson = () => practice?.lesson != null;
  const signed = n => n > 0 ? '+' + n : String(n);
  const compact = cards => E.sort(cards).map(id => id >= 52 ? (id === 52 ? '☆' : '★') : rankText(id)).join(' ');
  const levelKeys = ['easy','normal','hard'];
  let level = 1, fast = false, solved = [], rounds = [], previous = [], practice = null;
  let suspended = null, analyze = null, strategy = null, advised = '', storageIssue = false;
  let replayGame, cursor, gesture;
  const pack = s => s ? S.record(s) : null;
  const validLevel = n => [0,1,2].includes(n);
  const matchTotals = list => [0,1,2].map(i => list.reduce((n,r) => n + r.scores[i],0));
  function save(setting) {
    try {
      const extra = practice && { ...practice, history:state.history.slice(practice.prefix) };
      storage.setItem(storageKey, JSON.stringify({total, credited, game:pack(practice ? suspended : state),
        level, fast, solved, rounds:rounds.map(pack), previous:previous.map(pack), practice:extra }), setting);
      storageIssue = false;
    } catch { storageIssue = true; }
  }
  function readRounds(list) {
    if (!Array.isArray(list) || list.length > 3) return [];
    const games = list.map(E.restore);
    return games.every(g => g?.phase === 'finished') && new Set(games.map(g => g.seed)).size === games.length ? games : [];
  }
  function replayPractice(data) {
    if (!data || !Array.isArray(data.history) || data.history.length > 200) return;
    const lesson = Number.isInteger(data.lesson) && !!S.lessons[data.lesson];
    const original = E.restore(data.original);
    const s = lesson ? S.setup(S.lessons[data.lesson]) : S.branch(original, data.step);
    if (!s) return;
    const prefix = s.history.length;
    for (const a of data.history) {
      if (!a || !(a.kind === 'bid' ? E.bid(s,a.player,a.value) : a.kind === 'play' && E.play(s,a.player,a.cards))) return;
    }
    practice = lesson ? { lesson:data.lesson, prefix } : { original:pack(original), step:data.step, prefix };
    suspended = state;
    state = s;
    analyze = lesson ? S.solver() : null;
  }
  function load() {
    let raw;
    try { raw = storage.getItem(storageKey); } catch { storageIssue = true; return; }
    try { raw = JSON.parse(raw); } catch { return; }
    if (!raw) return;
    state = E.restore(raw.game);
    total = Number.isSafeInteger(raw.total) && Math.abs(raw.total) < 1e12 ? raw.total : 0;
    if (validLevel(raw.level)) level = raw.level;
    fast = raw.fast === true;
    if (Array.isArray(raw.solved)) solved = S.lessons.map((_,i) => raw.solved[i] === true);
    rounds = readRounds(raw.rounds);
    previous = readRounds(raw.previous);
    credited = state?.phase === 'finished' && (raw.credited === true || rounds.some(r => r.seed === state.seed && r.first === state.first));
    if (state?.phase === 'finished' && !credited) credit();
    else if (credited && !rounds.length) rounds = [state];
    replayPractice(raw.practice);
  }
  function credit() {
    if (practice) {
      if (inLesson() && state.scores[0] > 0) solved[practice.lesson] = true;
      return;
    }
    if (credited) return;
    total += state.scores[0]; credited = true;
    if (rounds.length === 3) { previous = rounds; rounds = []; }
    rounds.push(state);
  }
  function card(id, interactive = false) {
    const el = document.createElement(interactive ? 'button' : 'span');
    el.className = `card${id >= 52 ? ' joker' : ''}${id === 53 || (id < 52 && [1,3].includes(id % 4)) ? ' red' : ''}`;
    el.setAttribute('aria-label', cardLabel(id));
    for (const [className, text] of [['card-rank',rankText(id)],['card-suit',suits[id % 4]],['card-center',id >= 52 ? '♧' : suits[id % 4]],['card-corner',id >= 52 ? '✧' : rankText(id)]]) {
      const span = document.createElement('span');
      span.className = className;
      if (className === 'card-center') {
        const botanical = text === '♣' ? 'club' : text === '♠' ? 'spade' : null;
        span.innerHTML = botanical ? `<img class="ink-pip" src="./${botanical}.webp" alt="">` : pipDrawing(text);
      }
      else span.textContent = text;
      span.setAttribute('aria-hidden','true');
      el.append(span);
    }
    if (interactive) {
      el.type = 'button'; el.dataset.card = id;
      el.disabled = !myTurn();
      el.classList.toggle('selected', selected.has(id));
      el.setAttribute('aria-pressed', String(selected.has(id)));
      el.addEventListener('click', e => { if (!myTurn() || e.detail) return; advised = ''; selected.has(id) ? selected.delete(id) : selected.add(id); notice = null; renderSelection(); });
    } else el.setAttribute('role','img');
    return el;
  }
  function fillRow(row, ids, interactive = false) {
    row.style.setProperty('--gaps', Math.max(1, ids.length - 1));
    row.replaceChildren(...ids.map((id, index) => {
      const el = card(id, interactive);
      if (interactive) {
        const offset = (index - (ids.length - 1) / 2) / 10;
        el.style.setProperty('--tilt', offset);
        el.style.setProperty('--bend', offset * offset);
      }
      return el;
    }));
  }
  function handRows(cards) {
    if (!splitHand.matches || cards.length <= 10) return [cards];
    // Keep equal ranks together where possible, with at most ten cards per row.
    const middle = cards.length / 2;
    let split = Math.ceil(middle), distance = Infinity;
    for (let i = 10; i >= cards.length - 10; i--) {
      if (Math.abs(i - middle) >= distance || E.rank(cards[i - 1]) === E.rank(cards[i])) continue;
      split = i;
      distance = Math.abs(i - middle);
    }
    return [cards.slice(0, split), cards.slice(split)];
  }
  function renderHand() {
    const activeId = document.activeElement?.dataset.card;
    const hand = $('hand'); hand.replaceChildren();
    if (!state) return;
    for (const cards of handRows(state.hands[0])) {
      const row = document.createElement('div'); row.className = 'hand-row';
      fillRow(row, cards, true);
      hand.append(row);
    }
    if (activeId != null) hand.querySelector(`[data-card="${activeId}"]`)?.focus({ preventScroll:true });
  }
  // Freeze the hit strips for the entire drag. Lifted cards must not intercept a
  // return stroke. Snapshot-based range selection makes reversing direction undo.
  const handNode = $('hand');
  function dragTo(event) {
    if (gesture?.pointer !== event.pointerId) return;
    const g = gesture;
    const x = event.clientX, y = event.clientY;
    const row = g.rows.findLast(r => y >= r.top - 2 && y <= r.bottom + 12);
    if (!row) return;
    const end = row.cards.findLast(c => x >= c.left)?.index ?? row.cards[0].index;
    if (end === g.end) return;
    g.end = end;
    selected = new Set(g.initial);
    const ids = state.hands[0].slice(Math.min(g.start,end),Math.max(g.start,end)+1);
    for (const id of ids) g.remove ? selected.delete(id) : selected.add(id);
    notice = null; advised = ''; renderSelection();
  }
  function cancelGesture() {
    if (!gesture) return;
    selected = gesture.initial; gesture = null; renderSelection();
  }
  handNode.addEventListener('touchstart',e => {
    if (myTurn() && e.target.closest('[data-card]') && e.cancelable) e.preventDefault();
  },{passive:false});
  handNode.addEventListener('pointerdown',event => {
    const button = event.target.closest('[data-card]');
    if (!button || !myTurn() || event.button || !event.isPrimary || gesture) return;
    const id = Number(button.dataset.card);
    const rows = [...handNode.children].map(row => {
      const {bottom} = row.getBoundingClientRect();
      const cards = [...row.children].map(c => ({left:c.getBoundingClientRect().left, index:state.hands[0].indexOf(Number(c.dataset.card))}));
      return {top:Math.min(...[...row.children].map(c=>c.getBoundingClientRect().top)), bottom, cards};
    });
    handNode.setPointerCapture(event.pointerId);
    gesture = {rows, pointer:event.pointerId, initial:new Set(selected), start:state.hands[0].indexOf(id), remove:selected.has(id)};
    selected.has(id) ? selected.delete(id) : selected.add(id);
    gesture.end = gesture.start;
    notice = null; advised = ''; renderSelection();
  });
  handNode.addEventListener('pointermove',dragTo);
  handNode.addEventListener('pointerup',e => { if (gesture?.pointer === e.pointerId) { dragTo(e); gesture = null; } });
  handNode.addEventListener('lostpointercapture',cancelGesture);
  handNode.addEventListener('pointercancel',cancelGesture);
  window.addEventListener('resize',cancelGesture);
  function updateStrategy() {
    advised = ''; strategy = null;
    if (!myTurn()) return;
    if (inLesson()) {
      const {options} = analyze(state);
      strategy = {legal:options.filter(o => o.cards.length), move:options[0].cards, reason:options[0].wins ? 'force' : 'trouble'};
    } else strategy = E.plan(E.view(state),2);
    hintMoves = strategy.legal;
    hintIndex = 0;
  }
  function statusText() {
    if (notice) return t(notice);
    if (!state) return '';
    if (state.phase === 'redeal') return t('redeal');
    if (state.phase === 'finished') return t(state.scores[0] > 0 ? 'won' : 'lost');
    if (state.phase === 'bidding') return state.turn === 0 ? t('bidTurn') : t('bidThinking', {name:playerName(state.turn)});
    if (state.turn !== 0) return t('thinking', {name:playerName(state.turn)});
    if (advised) return (inLesson() && !selected.size ? t('pass')+' · ' : '')+t(advised);
    if (!strategy.legal.length) return t('noResponse');
    if (inLesson() && !state.history.length && !selected.size) return t('openGoal');
    if (!strategy.move.length && !selected.size && !inLesson()) return t(strategy.reason);
    return t(state.trick ? 'playTurn' : 'leadTurn');
  }
  function renderSelection() {
    const shape = E.classify([...selected]);
    const canPlay = myTurn() && E.beats(shape, state.trick);
    const label = $('selection-label');
    label.textContent = selected.size ? t(shape ? 'selected' : 'invalidSelection', {n:selected.size, type:shape ? t(shape.type) : ''}) : myTurn() ? t('drag') : '';
    label.classList.toggle('error', !!selected.size && !canPlay);
    handNode.querySelectorAll('[data-card]').forEach(el => {
      const on = selected.has(Number(el.dataset.card)); el.classList.toggle('selected',on); el.setAttribute('aria-pressed',String(on));
    });
    $('play').disabled = !canPlay;
    $('clear').disabled = !selected.size;
    const invalid = myTurn() && selected.size && !canPlay;
    let status = statusText();
    if (invalid) {
      const prev = state.trick;
      if (prev?.type === 'rocket') status = t('noResponse');
      else if (prev && (!shape || shape.type !== prev.type || shape.size !== prev.size)) status = t('match',{type:t(prev.type),n:prev.size});
      else if (prev) status = t('higher',{rank:compact([prev.cards.find(id => E.rank(id) === prev.main)])});
      else status = t('invalid');
    }
    $('status').textContent = status;
    $('status').classList.toggle('error', Boolean(notice || invalid));
    $('pass').classList.toggle('recommended', myTurn() && !selected.size && !strategy.move.length && (!inLesson() || !!advised));
  }
  function render() {
    $('shell').dataset.phase = state?.phase || 'ready';
    $('shell').classList.toggle('sandbox',Boolean(practice));
    $('shell').classList.toggle('study',inLesson());
    $('welcome').hidden = Boolean(state);
    $('round').hidden = !state;
    $('restart').hidden = !state;
    $('book-label').textContent = practice ? (inLesson() ? (practice.lesson+1)+'/12' : '↺') : (state ? Math.min(3,rounds.length + Number(!credited))+'/3' : t('book'));
    $('level').textContent = t(levelKeys[level]) + '  ▾';
    $('total').textContent = total;
    $('total').classList.toggle('long', String(total).length>5);
    $('base').textContent = state?.highBid || '—'; $('multiplier').textContent = '×'+multiplier();
    if (!state) {
      $('fan').replaceChildren(...[0, 1, 2, 7, 4].map(id => card(id)));
      return;
    }
    const bidding = state.phase === 'bidding' && state.turn === 0;
    $('bid-note').hidden = !bidding;
    document.querySelectorAll('[data-bid]').forEach(el => el.classList.remove('recommended'));
    if (bidding) {
      const r = E.bidReport(state.hands[0],state.highBid);
      document.querySelector(`[data-bid="${r.value}"]`).classList.add('recommended');
      $('bid-note').textContent = t('bidGuide',{...r,bid:t(r.value ? 'bid'+r.value : 'noBid')});
    }
    document.querySelector('.kitty').hidden = inLesson();
    $('study-name').hidden = !inLesson();
    if (inLesson()) $('study-name').textContent = t('puzzle'+practice.lesson);
    for (let i=1;i<=2;i++) {
      $('face-'+i).hidden = !inLesson();
      $('face-'+i).textContent = inLesson() ? compact(state.hands[i]) : '';
      $('count-'+i).classList.toggle('urgent',state.hands[i].length <= 2);
      $('player-'+i).classList.toggle('partner',state.landlord != null && state.landlord !== 0 && i !== state.landlord);
    }
    $('restart').setAttribute('aria-label', t(practice ? 'retry' : 'newGame'));
    $('restart').title = t(practice ? 'retry' : 'newGame');
    $('summary').hidden = state.phase !== 'finished';
    $('next').textContent = t(practice ? 'retry' : 'next');
    for (let i = 0; i < 3; i++) {
      const role = state.landlord == null ? 'waiting' : state.landlord === i ? 'landlord' : 'farmer';
      $(`role-${i}`).textContent = t(role); $(`role-${i}`).className = `role ${role}`;
      $(`count-${i}`).textContent = t('cards', {n:state.hands[i].length});
      const active = ['playing','bidding'].includes(state.phase) && state.turn === i;
      $(`player-${i}`).classList.toggle('active', active);
      if (i) {
        const seat = $('player-'+i);
        seat.dataset.mood = active ? 'thinking' : state.trick?.player === i ? 'played' : state.hands[i].length <= 2 ? 'last' : '';
        const last = inLesson() || active || state.trick?.player === i ? null : state.last[i];
        $(`action-${i}`).textContent = !last ? '' : last.bid != null ? (last.bid ? t('bidAction',{n:last.bid}) : t('noBid')) : last.pass ? t('pass') : t(last.type);
      }
    }
    $('bottom-cards').replaceChildren();
    for (let i = 0; i < 3; i++) {
      if (inLesson()) break;
      if (state.landlord != null) $('bottom-cards').append(card(state.bottom[i]));
      else { const back = document.createElement('span'); back.className = 'card back-card'; back.setAttribute('role','img'); back.setAttribute('aria-label',t('backCard')); $('bottom-cards').append(back); }
    }
    $('turn-mark').toggleAttribute('hidden', Boolean(state.trick) || bidding);
    $('trick-label').hidden = !state.trick;
    $('trick-cards').hidden = !state.trick;
    $('trick-label').textContent = state.trick ? t('lastPlay', {name:playerName(state.trick.player),type:t(state.trick.type)}) : '';
    fillRow($('trick-cards'), state.trick?.cards || []);
    $('bid-actions').hidden = state.phase !== 'bidding'; $('play-actions').hidden = state.phase !== 'playing'; $('next').hidden = !['finished','redeal'].includes(state.phase);
    document.querySelectorAll('[data-bid]').forEach(el => { const value = Number(el.dataset.bid); el.disabled = state?.phase !== 'bidding' || state.turn !== 0 || (value > 0 && value <= state.highBid); });
    $('pass').disabled = !myTurn() || !state.trick;
    $('hint').disabled = !myTurn();
    renderHand(); renderSelection(); schedule();
  }
  function schedule() {
    clearTimeout(timer); timer = null;
    if (!state || state.turn === 0 || !['playing','bidding'].includes(state.phase) || document.hidden || $('dialog').open) return;
    timer = setTimeout(() => {
      timer = null;
      if (document.hidden || $('dialog').open) return;
      if (state.phase === 'bidding') E.bid(state, state.turn, E.suggestBid(state.hands[state.turn], state.highBid, level));
      else E.play(state, state.turn, inLesson() ? analyze(state).options[0].cards : E.chooseMove(state,state.turn,level));
      advance();
    }, fast ? 330 : 980);
  }
  function advance() {
    selected.clear(); notice = null;
    if (state?.phase === 'finished') credit();
    updateStrategy(); save(); render();
    if (state?.phase === 'finished') openDialog('result');
  }
  function newRound() {
    if (practice) return startPractice(practice);
    const first = state ? (state.first + 1) % 3 : 0;
    let seed = Date.now() >>> 0;
    if (globalThis.crypto?.getRandomValues) seed = crypto.getRandomValues(new Uint32Array(1))[0];
    if (rounds.length === 3) { previous = rounds; rounds = []; }
    state = E.newGame(seed, first); credited = false;
    $('dialog').close(); advance();
  }
  function startPractice(data) {
    if (practice) state = suspended;
    practice = null;
    replayPractice({...data, history:[]});
    $('dialog').close(); advance();
  }
  function returnToMatch() {
    state = suspended; practice = null; suspended = null; analyze = null;
    $('dialog').close(); advance();
  }
  function showNotice(key) { notice = key; renderSelection(); }
  function humanPlay() {
    if (!myTurn() || gesture) return;
    if (!selected.size) return showNotice('selectFirst');
    if (E.play(state, 0, [...selected])) advance();
    else showNotice('invalid');
  }
  function hint() {
    if (!myTurn() || gesture) return;
    notice = null;
    if (!strategy.move.length && hintIndex === 0) {
      selected.clear(); advised = strategy.reason;
      if (hintMoves.length) hintIndex = -1;
    } else {
      const index = Math.max(0,hintIndex);
      selected = new Set(hintMoves[index].cards);
      advised = index === 0 && strategy.move.length ? strategy.reason : '';
      hintIndex = (index + 1) % hintMoves.length;
    }
    renderSelection();
  }
  function paragraph(text, tag = 'p') { const el = document.createElement(tag); el.textContent = text; return el; }
  const copy = $('dialog-copy');
  function button(text, callback, parent = copy, primary = false) {
    const el = paragraph(text,'button');
    if (primary) el.className = 'primary';
    el.addEventListener('click',callback);
    parent.append(el); return el;
  }
  function dialogButton(key, callback, primary = false) {
    return button(t(key), callback, $('dialog-actions'),primary);
  }
  const close = () => $('dialog').close();
  const heading = text => copy.append(paragraph(text,'h3'));
  function progress(list) {
    heading(t('cup')+' · '+list.length+'/3');
    const totals = matchTotals(list);
    for (let i=0;i<3;i++) {
      const row = paragraph('','div'); row.className = 'result-row ledger';
      const top = list.length === 3 && Math.max(...totals) === totals[i];
      row.append(paragraph((top?'♛ ':'')+playerName(i),'strong'));
      for (let j=0;j<3;j++) row.append(paragraph(list[j] ? signed(list[j].scores[i]) : '·','span'));
      row.append(paragraph(signed(totals[i]),'b'));
      copy.append(row);
    }
    if (list.length) {
      const group = paragraph('','div'); group.className = 'choices'; copy.append(group);
      list.forEach((g,i) => button(t('replay')+' '+(i+1), () => showReplay(g), group));
    }
  }
  function showReplay(g, index = g.history.length - 1) {
    replayGame = g; cursor = index;
    openDialog('replay');
  }
  const actionText = a => a.kind === 'bid' ? t(a.value?'bid'+a.value:'noBid') :
    a.cards.length ? t(E.classify(a.cards).type)+' · '+compact(a.cards) : t('pass');
  function replay() {
    const g = replayGame, list = g.history;
    const rail = paragraph('','div'); rail.className = 'rail'; copy.append(rail);
    const seek = n => { cursor = n; range.value = n; draw(); };
    const prev = button('‹',()=>seek(cursor-1),rail); prev.disabled = cursor === 0;
    prev.setAttribute('aria-label',t('prevStep'));
    const range = document.createElement('input');
    range.type='range'; range.min=0; range.max=list.length-1; range.value=cursor;
    range.setAttribute('aria-label',t('replay')); rail.append(range);
    range.oninput = () => { cursor = Number(range.value); draw(); };
    const next = button('›',()=>seek(cursor+1),rail); next.disabled = cursor === list.length-1;
    next.setAttribute('aria-label',t('nextStep'));
    const scene = paragraph('','div'); copy.append(scene);
    function draw() {
      prev.disabled = cursor === 0; next.disabled = cursor === list.length-1;
      const a = list[cursor], p = a.player;
      const s = E.restore({...S.record(g),history:list.slice(0,cursor)});
      scene.replaceChildren();
      scene.append(paragraph((cursor+1)+' / '+list.length+' · '+playerName(p)+' → '+actionText(a),'h3'));
      if (s.trick) scene.append(paragraph('← '+playerName(s.trick.player)+' · '+compact(s.trick.cards)));
      for (let i=0;i<3;i++) {
        const row = paragraph('','div'); row.className = 'holding';
        row.classList.toggle('acting',i===p);
        row.append(paragraph(playerName(i)+' · '+t(i===s.landlord?'landlord':s.landlord==null?'waiting':'farmer'),'strong'),paragraph(compact(s.hands[i]),'span'));
        scene.append(row);
      }
      if (a.kind === 'play') {
        const advice = E.plan(E.view(s),2);
        scene.append(paragraph(t('hint')+' · '+(compact(advice.move)||t('pass'))+' — '+t(advice.reason)));
      }
      fork.textContent = t('fork',{name:playerName(p)});
    }
    copy.append(paragraph(t('forkNote')));
    dialogButton('book',()=>openDialog('book'));
    const fork = dialogButton('replay',()=>startPractice({original:S.record(g),step:cursor}),true);
    fork.id = 'fork'; draw();
  }
  function studyResult() {
    const l = practice.lesson;
    const s = S.setup(S.lessons[l]), solve = analyze;
    copy.append(paragraph(t('why'+l)));
    const main = solve(s);
    const line = [];
    let actor = 0, answer = main;
    while (answer.options.length) {
      const o = answer.options[0];
      line.push(playerName(actor)+' '+(compact(o.cards) || t('pass')));
      actor = (actor+1)%3; answer = o.child;
    }
    heading(t('force')); copy.append(paragraph(line.join(' → ')));
    const actual = state.history.map(a => playerName(a.player)+' '+(compact(a.cards)||t('pass'))).join(' → ');
    if (actual !== line.join(' → ')) {
      heading(t('yourLine')); copy.append(paragraph(actual));
    } else {
      const trap = [];
      let response = main.options.find(o => !o.wins);
      while (response) {
        trap.push(playerName(trap.length % 3)+' '+(compact(response.cards)||t('pass')));
        response = response.child.options[0];
      }
      heading(t('pitfall')); copy.append(paragraph(trap.join(' → ')));
    }
    dialogButton('lessons',()=>openDialog('lessons'));
    dialogButton('retry',newRound,state.scores[0]<0);
    if (state.scores[0]>0 && l+1<S.lessons.length) dialogButton('nextLesson',()=>startPractice({lesson:l+1}),true);
    else dialogButton('resume',returnToMatch);
  }
  function settlement() {
    const won = state.scores[0] > 0;
    $('dialog-title').textContent = t(won ? 'won' : 'lost');
    const stamp = paragraph('','div'); stamp.className='stamp';
    const face = document.createElement('img');
    face.alt=''; face.src=state.winner === 2 ? 'rabbit.webp' : 'cat.webp';
    if (state.winner !== 0) stamp.append(face);
    stamp.append(paragraph(inLesson() ? t('puzzle'+practice.lesson) : signed(state.scores[0]),'strong'));
    copy.append(stamp);
    copy.append(paragraph(playerName(state.winner)+' · '+t(state.winner === state.landlord ? 'landlordWon' : 'farmersWon')));
    if (inLesson()) return studyResult();
    if (practice) copy.append(paragraph(t('free')));
    if (state.spring) copy.append(paragraph(t(state.winner === state.landlord ? 'spring' : 'antiSpring')));
    copy.append(paragraph(t('bomb')+' / '+t('rocket')+' × '+state.bombs+' · '+t('settlement',{base:state.highBid,multi:multiplier()})));
    for (let i=0;i<3;i++) {
      const row = paragraph('','div'); row.className = 'result-row';
      row.append(paragraph(playerName(i)+' · '+t(i===state.landlord?'landlord':'farmer'),'span'),paragraph(signed(state.scores[i]),'b')); copy.append(row);
    }
    if (!practice) progress(rounds);
    for (let i=1;i<3;i++) if(state.hands[i].length) copy.append(paragraph(t('remaining',{name:playerName(i)}),'h3'),paragraph(state.hands[i].map(cardLabel).join(' · ')));
    if (practice) {
      dialogButton('replay',()=>showReplay(E.restore(practice.original),practice.step));
      dialogButton('resume',returnToMatch);
      dialogButton('retry',newRound,true);
    } else {
      dialogButton('review',close);
      dialogButton('replay',()=>showReplay(state));
      dialogButton('next',newRound,true);
    }
  }
  function fillDialog() {
    copy.replaceChildren(); $('dialog-actions').replaceChildren();
    $('dialog').dataset.kind = dialogKind;
    $('dialog-title').textContent = t(dialogKind === 'restart' ? 'restartTitle' : dialogKind === 'result' ? 'summary' : dialogKind);
    if (dialogKind === 'help') {
      for (const section of ['Goal','Bid','Types','Details','Score','Controls']) copy.append(paragraph(t('help'+section),'h3'),paragraph(t('help'+section+'Text')));
      heading(t('sample'));
      for (const [name,ids] of [['triplePair',[0,1,2,7,4]],['straight',[0,5,10,15,16]],
        ['pairRun',[0,1,4,5,8,9]],['airplaneSingle',[0,1,2,4,5,6,9,13]],['fourPair',[0,1,2,3,4,5,8,9]]]) {
        const sample = paragraph(t(name),'div'); sample.className='sample';
        const row = paragraph('','div'); row.className='trick-cards';
        fillRow(row,ids); sample.append(row); copy.append(sample);
      }
      copy.append(paragraph(t('drag')),paragraph(t('season')),paragraph(t('fair')),paragraph(t('free')));
      dialogButton('close',close,true);
    } else if (dialogKind === 'book') {
      if (storageIssue) copy.append(paragraph(t('blocked')));
      if (practice) {
        button('↶ '+t('resume'),returnToMatch,copy,true);
        if (inLesson()) {
          heading(t('puzzle'+practice.lesson));
          copy.append(paragraph(t('why'+practice.lesson)));
        } else button(t('replay'),()=>showReplay(E.restore(practice.original),practice.step));
      }
      if (!inLesson()) {
        const group = paragraph('','div'); group.className='choices'; copy.append(group);
        levelKeys.forEach((key,i) => {
          const b = button(t(key),()=>{level=i; save('level'); render(); fillDialog();},group,i===level);
          b.setAttribute('aria-pressed',String(level===i));
        });
        copy.append(paragraph(t('level'+level)));
      }
      const pace = button((fast?'✓ ':'')+t('fast'),()=>{fast=!fast; save('fast'); fillDialog();});
      pace.setAttribute('aria-pressed',String(fast));
      copy.append(paragraph(t('fair')));
      progress(rounds);
      copy.append(paragraph(t('season')));
      if (previous.length) { heading(t('lastCup')); progress(previous); }
      dialogButton('lessons',()=>openDialog('lessons'));
      dialogButton('cancel',close,true);
    } else if (dialogKind === 'lessons') {
      copy.append(paragraph(t('free')+' '+t('openGoal')+' · '+solved.filter(Boolean).length+'/12'));
      const grid = paragraph('','div'); grid.className='lesson-grid'; copy.append(grid);
      S.lessons.forEach((_,i) => {
        const b = button('',()=>startPractice({lesson:i}),grid);
        b.dataset.lesson = i;
        b.append(paragraph(solved[i]?'✓':String(i+1).padStart(2,'0'),'b'),paragraph(t('puzzle'+i),'span'));
        b.classList.toggle('done',!!solved[i]);
      });
      dialogButton('book',()=>openDialog('book'));
      if (practice) dialogButton('resume',returnToMatch,true);
      else dialogButton('close',close);
    } else if (dialogKind === 'replay') replay();
    else if (dialogKind === 'restart') {
      copy.append(paragraph(t('restartCopy')));
      dialogButton('cancel',close); dialogButton('confirm',newRound,true);
    } else if (dialogKind === 'result') settlement();
    copy.scrollTop = 0;
  }
  function openDialog(kind) {
    cancelGesture(); dialogKind = kind; clearTimeout(timer); fillDialog();
    if (!$('dialog').open) {
      $('dialog').showModal();
      copy.scrollTop = 0;
    }
  }
  $('book').onclick = $('level').onclick = () => openDialog('book');
  $('lessons').onclick = () => openDialog('lessons');
  $('summary').onclick = () => openDialog('result');
  $('start').addEventListener('click',newRound); $('next').addEventListener('click',newRound);
  $('restart').addEventListener('click',() => { if (!practice && state && ['playing','bidding'].includes(state.phase)) openDialog('restart'); else newRound(); });
  $('help').addEventListener('click',() => openDialog('help'));
  $('close-dialog').addEventListener('click',() => $('dialog').close());
  $('dialog').addEventListener('close',() => { if (!$('dialog').open) { dialogKind = null; schedule(); } });
  document.querySelectorAll('[data-bid]').forEach(el => el.addEventListener('click',() => { if (state && E.bid(state,0,Number(el.dataset.bid))) advance(); }));
  $('play').addEventListener('click',humanPlay); $('hint').addEventListener('click',hint);
  $('clear').addEventListener('click',() => { cancelGesture(); selected.clear(); notice = null; advised = ''; renderSelection(); });
  $('pass').addEventListener('click',() => { if (!gesture && myTurn() && E.play(state,0,[])) { selected.clear(); advance(); } });
  document.addEventListener('keydown',event => {
    if ($('dialog').open || event.altKey || event.ctrlKey || event.metaKey) return;
    const cardId = event.target.dataset?.card;
    if (cardId != null && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) {
      const buttons = [...$('hand').querySelectorAll('button')], index = buttons.indexOf(event.target);
      const firstRow = $('hand').firstElementChild.children.length;
      const target = {
        Home: 0, End: buttons.length - 1,
        ArrowLeft: index - 1, ArrowRight: index + 1,
        ArrowUp: index >= firstRow ? Math.min(firstRow - 1, index - firstRow) : index,
        ArrowDown: index < firstRow && buttons.length > firstRow ? index + firstRow : index
      }[event.key];
      buttons[Math.max(0, Math.min(buttons.length - 1, target))].focus({preventScroll:true});
      event.preventDefault();
      return;
    }
    if (event.key.toLowerCase() === 'h') { event.preventDefault(); hint(); }
    if (event.key === 'Escape') { cancelGesture(); selected.clear(); notice = null; advised = ''; renderSelection(); }
    if (event.key === 'Enter' && !event.target.closest('button,a')) { event.preventDefault(); humanPlay(); }
  });
  document.addEventListener('visibilitychange',() => { cancelGesture(); schedule(); });
  window.addEventListener('pagehide',() => { clearTimeout(timer); if (storageIssue) save(); });
  window.addEventListener('pageshow',schedule);
  splitHand.addEventListener('change', renderHand);
  window.addEventListener('boopland:languagechange',() => { render(); if ($('dialog').open) fillDialog(); });
  load();
  updateStrategy(); render(); save();
})();
