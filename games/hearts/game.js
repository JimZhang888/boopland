(() => {
  'use strict';
  const E = window.HeartsEngine;
  const I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('hearts.' + key, values);
  const names = player => t(player === 0 ? 'you' : 'player' + player);
  const symbols = { C: '♣', D: '♦', S: '♠', H: '♥' };
  const rankText = card => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[E.rank(card)] || String(E.rank(card)));
  const cardName = card => t('cardLabel', { suit: t(E.suit(card)), rank: rankText(card) });
  const saveKey = 'boopland-hearts-v1';
  let state, actions = [], selected = [], timer = null, dialogKind = null, notice = null, storageFailed = false;
  const avatars = ["", "sprout", "rain", "leaf"];
  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function seed() {
    try { return crypto.getRandomValues(new Uint32Array(1))[0]; }
    catch { return Math.floor(Math.random() * 4294967296); }
  }
  const S = window.HeartsStrategy, P = window.HeartsPractice;
  const bookKey = 'boopland-hearts-club-v1';
  const classicStorage = window.BooplandProgress({settings:{moon:[false,true]}});
  const clubStorage = window.BooplandProgress({
    settings:{quick:[false,true]},
    merge(next,other,before) {
      for (const field of ['gold','seals','learned']) {
        const list = field==='learned' ? P.lessons : P.season;
        if (Array.isArray(other[field])) for (const i of other[field]) {
          if (Number.isInteger(i) && list[i] && !next[field].includes(i)) next[field].push(i);
        }
      }
      if (Array.isArray(other.hands)) P.season.forEach((_,i)=>{
        if (other.hands[i] && JSON.stringify(next.hands[i])===JSON.stringify(before.hands?.[i])) next.hands[i]=other.hands[i];
      });
    }
  });
  if (!E || !I || !S || !P) return; // The shared loader handles failed script downloads.
  let assisted = false, book, quest = -1, level = 1, moon = false, reviewRound, reviewIndex, compare, lesson = 0, moves = [], suggested;
  const activeQuest = () => P.season[quest];
  const label = card => symbols[E.suit(card)] + rankText(card);
  const levelName = n => t('level' + n);
  const countWins = () => state.completed.filter(t => !t.winner).length;
  const moonAlive = () => state.roundPoints.slice(1).every(n => !n);
  function persist(setting) {
    const snapshot = { version: 1, seed: state.seed, actions, selected, level, moon, assisted };
    if (activeQuest()) book.hands[quest] = snapshot;
    else book.classic = snapshot;
    book.current = quest;
    try {
      if (!activeQuest() && setting!=='quick') classicStorage.setItem(saveKey,JSON.stringify(snapshot),setting);
      if (setting==='moon' && !activeQuest()) return;
      const {classic, ...progress} = book;
      clubStorage.setItem(bookKey, JSON.stringify(progress), setting);
      if (!setting) storageFailed = false;
    } catch { storageFailed = true; }
  }
  function read(key) {
    try {
      const raw = (key===saveKey ? classicStorage : clubStorage).getItem(key);
      if (raw && raw.length <= 1800000) return JSON.parse(raw);
    } catch { /* Bad data and private browsing have an in-memory fallback. */ }
    return null;
  }
  function openHand(id, fresh = false, difficulty = 1) {
    clearTimeout(timer);
    quest = id;
    const spec = activeQuest();
    const save = spec ? book.hands[id] : book.classic;
    notice = null;
    if (!fresh && save) {
      try {
        if (spec && (save.seed !== spec.seed || save.actions.length > 66 || save.actions.some(a => a.type === 'next'))) throw Error();
        state = E.restore(save, spec?.offset);
        level = spec?.level ?? ([0,1,2].includes(save.level) ? save.level : 1);
        actions = save.actions;
        assisted = save.assisted !== false;
        moon = save.moon === true && moonAlive();
        const allowed = state.phase === 'pass' ? state.hands[0] : E.legalCards(state,0);
        selected = Array.isArray(save.selected) ? [...new Set(save.selected)].filter(c => allowed.includes(c)).slice(0,state.phase === 'pass' ? 3 : 1) : [];
        notice = state.phase === 'collect' ? null : {key:'saved'};
        return;
      } catch { /* Start only this slot again. */ }
    }
    level = spec?.level ?? difficulty;
    state = E.restore({version:1,seed:spec?.seed ?? seed(),actions:[]},spec?.offset);
    actions = []; selected = []; moon = id === 5; assisted = false;
  }
  function load() {
    const data = read(bookKey);
    const validIds = (values, list) => Array.isArray(values) ? [...new Set(values.filter(i => Number.isInteger(i) && list[i]))] : [];
    book = {
      classic:read(saveKey),
      hands:Array.isArray(data?.hands) ? data.hands.slice(0,P.season.length) : [],
      gold:validIds(data?.gold,P.season), seals:validIds(data?.seals,P.season), learned:validIds(data?.learned,P.lessons),
      quick:data?.quick === true
    };
    openHand(Number.isInteger(data?.current) && P.season[data.current] ? data.current : -1);
    persist();
  }
  function switchHand(id,fresh = false, difficulty = 1) {
    persist();
    openHand(id,fresh,difficulty);
    persist(); render();
    if (state.result) showDialog('result');
    else closeDialog();
  }
  function passReason() {
    const report = S.passInfo(state.hands[0],selected);
    if (moon) return t('controls',{n:report.high});
    if (report.danger && report.guards < 3) return t('danger',{n:report.guards});
    if (report.empty.length) return t('void',{s:report.empty.map(s => symbols[s]).join(' ')});
    if (selected.includes('S12')) return t('queenOut');
    return t('guards',{n:report.guards});
  }
  function alertMoon() {
    const lead = state.roundPoints.findIndex(n => n >= 13 && n < 26);
    if (lead < 0 || state.roundPoints.filter(Boolean).length !== 1) return '';
    return t(lead ? 'threat' : 'chance',{player:names(lead),n:state.roundPoints[lead]});
  }
  function renderNote() {
    const pass = state.phase === 'pass', fan = $('pass-fan');
    fan.replaceChildren();
    if (pass) {
      for (let i=0; i<3; i++) {
        fan.append(selected[i] ? cardElement(selected[i]) : node('i','back-card'));
      }
    }
    $('table-note').hidden = !!state.trick.length;
    $('table-note').classList.toggle('passing',pass);
    $('note-title').textContent = pass ? t('passTitle') : state.result ? t('results') : alertMoon() || t('readyTitle');
    $('note-copy').textContent = pass ? selected.length ? t('selectPass',{target:passTarget(),n:selected.length}) : t('passCopy',{target:passTarget()}) : activeQuest() ? goal(quest) : t('readyCopy');
  }
  const goal = i => t('goal'+i,{player:names(1)});
  function avatar(p) {
    const img = node('img','avatar');
    img.src = './' + avatars[p] + '.webp'; img.alt = '';
    return img;
  }
  function coach() {
    return S.advise(state,0,moon && moonAlive());
  }
  function passMenu(content) {
    const pass = state.phase === 'pass';
    content.append(node('p','goal',activeQuest() ? goal(quest) : t('scoreNote')));
    const group = node('div','pair');
    for (const chase of [false,true]) {
      const b = button(t(chase ? 'shoot' : 'duck'), () => {
        moon = chase; notice = null; persist('moon'); render(); renderDialog();
      });
      b.disabled = chase && !moonAlive();
      b.setAttribute('aria-pressed',String(chase === moon));
      group.append(b);
    }
    content.append(group,node('p','aside', t(!moonAlive() ? 'split' : moon ? 'moonIdea' : 'avoidIdea')));
    if (pass) {
      const plan = S.planPass(state.hands[0],moon);
      const report = S.passInfo(state.hands[0], selected.length ? selected : plan);
      content.append(node('strong','',t('hint') + '  ' + plan.map(label).join('  ')));
      if (selected.length) content.append(node('div','',t('chosen')+'  '+selected.map(label).join('  ')));
      const lines = [t(report.danger ? 'danger' : 'guards',{n:report.guards}), t('controls',{n:report.high})];
      if (report.empty.length) lines.push(t('void',{s:report.empty.map(s=>symbols[s]).join(' ')}));
      if ((selected.length ? selected : plan).includes('S12')) lines.push(t('queenOut'));
      for (const line of lines) content.append(node('div','analysis-line',line));
      content.append(node('small','aside',t('beforeSwap')));
    } else {
      if (alertMoon()) content.append(node('strong','',alertMoon()));
      if (state.turn === 0 && state.phase === 'play') {
        const tip = coach();
        content.append(node('p','goal',label(tip.card)+' · '+t(tip.why)));
      }
      const {voids,live} = S.readTable(state.completed,state.trick);
      content.append(node('strong','',t('left')));
      for (const group of live) {
        const i = live.indexOf(group);
        content.append(node('div','analysis-line',symbols[E.SUITS[i]]+'   '+ (group.map(rankText).join('  ') || '—')));
      }
      content.append(node('div','aside',t('voids')+' · '+voids.map((v,i)=>names(i)+' '+(v.map(s=>symbols[s]).join('')||'—')).join('  ')));
    }
    dialogButton('resume',closeDialog);
    if (!$('hint').disabled) dialogButton('hint',()=>{ closeDialog(); hint(true); },true);
  }

  function cardElement(card, interactive = false, legal = null) {
    const el = node(interactive ? 'button' : 'div', 'card' + (['H', 'D'].includes(E.suit(card)) ? ' red' : '') + (E.points(card) ? ' penalty' : ''));
    const corner = node('span', 'corner');
    corner.append(node('span', '', rankText(card)), node('span', '', symbols[E.suit(card)]));
    const pip = node('span', 'pip');
    const mark = node('span', 'ink-pip');
    mark.dataset.suit = symbols[E.suit(card)];
    mark.dataset.rank = rankText(card);
    pip.append(mark);
    el.append(corner, pip, node('span', 'bottom-corner', rankText(card) + symbols[E.suit(card)]));
    if (interactive) {
      el.type = 'button';
      el.dataset.card = card;
      el.setAttribute('aria-pressed', String(selected.includes(card)));
      const received = state.received.includes(card);
      el.setAttribute('aria-label', cardName(card) + (received ? ', ' + t('newCard') : ''));
      el.title = cardName(card);
      el.classList.toggle('selected', selected.includes(card));
      el.classList.toggle('received', received);
      el.disabled = legal !== null && !legal.includes(card);
      el.classList.toggle('only-play', !el.disabled && legal?.length === 1);
      el.addEventListener('click', () => select(card));
    } else {
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', cardName(card));
    }
    [...el.children].forEach(child => child.setAttribute('aria-hidden', 'true'));
    return el;
  }
  function select(card) {
    if (dialogKind) return;
    if (state.phase === 'pass') {
      if (selected.includes(card)) selected = selected.filter(c => c !== card);
      else if (selected.length < 3) selected.push(card);
      else { notice = { key: 'passLimit' }; render(); return; }
      notice = null;
    } else if (E.legalCards(state, 0).includes(card)) {
      selected = selected[0] === card ? [] : [card];
      notice = selected.length ? { key: 'selectedPlay', card } : null;
    } else return;
    persist();
    render();
  }
  const passTarget = () => t({ 1: 'passLeft', 3: 'passRight', 2: 'passAcross', 0: 'passNone' }[state.passOffset]);
  function statusText() {
    if (notice?.key === 'hintPlay') return label(notice.card) + ' · ' + t(notice.why);
    if (notice?.key === 'saved' && selected.length) return t('saved')+' · '+selected.map(label).join(' ');
    if (notice && notice.key !== 'hintPass') return t(notice.key, notice.card ? { card: cardName(notice.card) } : {});
    if (state.phase === 'pass' && selected.length) return selected.map(label).join('  ') + '  ·  ' + passReason();
    if (state.phase === 'pass') return activeQuest() ? goal(quest) : t('scoreNote');

    if (state.phase === 'collect') return t('wonTrick', { player: names(E.trickWinner(state.trick)), points: state.trick.reduce((sum, p) => sum + E.points(p.card), 0) });
    if (state.phase === 'roundEnd' || state.phase === 'matchEnd') return activeQuest()?goal(quest):t('scoreNote');
    if (state.turn !== 0) return t('thinking', { player: names(state.turn) });
    if (selected.length) return t('selectedPlay', { card: cardName(selected[0]) });
    if (!state.trick.length) return !state.completed.length ? t('firstLead') : t(state.broken || state.hands[0].every(c => E.suit(c) === 'H') ? 'openLead' : 'lead');
    const led = E.suit(state.trick[0].card);
    if (state.hands[0].some(c => E.suit(c) === led)) return t('follow', { suit: t(led) });
    return t(!state.completed.length ? 'firstSafe' : 'yourTurn');
  }
  function renderSeats() {
    for (let p = 0; p < 4; p++) {
      const seat = $('seat-' + p);
      seat.replaceChildren();
      seat.classList.toggle('active', state.phase === 'play' && state.turn === p || state.phase === 'pass' && p === 0);
      if (p) {
        seat.append(avatar(p));
        const taken = state.phase === 'collect' && E.trickWinner(state.trick) === p;
        seat.classList.toggle('takes',taken);
        if (taken) seat.append(node('span','bubble','+' + state.trick.reduce((n,x)=>n+E.points(x.card),0)));
        else if (state.phase === 'pass' && state.passOffset === p) seat.append(node('span','bubble','↓ 3'));
      }
      seat.append(node(p ? 'span' : 'strong', 'seat-name', names(p)));
      const score = node('span', 'seat-score');
      score.append(document.createTextNode(t('total')), node('b', '', state.totals[p]));
      // End-of-round totals already include this hand; show zero pending points.
      const pending = ['roundEnd', 'matchEnd'].includes(state.phase) ? 0 : state.roundPoints[p];
      score.append(node('em', '', '+' + pending));
      score.setAttribute('aria-label', t('total') + ' ' + state.totals[p] + ', ' + t('roundScore') + ' ' + state.roundPoints[p]);
      seat.append(score);
      if (p) {
        seat.append(node('span','card-count',t('cards',{n:state.hands[p].length})));
        if (state.hands[p].length) {
          const backs=node('div','seat-fan');
          backs.setAttribute('aria-hidden','true');
          for(let i=0;i<Math.min(3,state.hands[p].length);i++) backs.append(node('i','back-card'));
          seat.append(backs);
        }
      }
    }
  }
  function render() {
    const focused = document.activeElement?.dataset?.card;
    $('round-label').textContent = activeQuest() ? '☾ '+(quest+1)+'/6' : t('round',{n:state.round});
    $('trick-label').textContent = t('trick', { n: Math.min(13, state.completed.length + 1) });
    $('hearts-state').textContent = t(state.broken ? 'heartsOpen' : 'heartsLocked');
    renderSeats();
    const legal = state.phase === 'pass' ? null : E.legalCards(state, 0);
    $('hand').replaceChildren(...state.hands[0].map(card => cardElement(card, true, legal)));
    $('hand-note').textContent = activeQuest() && state.phase !== 'pass' ? goal(quest) : state.phase === 'pass' ? t('selectPass', { target: passTarget(), n: selected.length }) : t(state.received.length ? 'received' : 'handNote');
    const trick = $('trick-cards');
    // Keep already dealt cards still while the player changes their choice.
    const previous = [...trick.children].map(el => el.dataset.key);
    trick.replaceChildren();
    for (const play of state.trick) {
      const played = node('div', 'played played-' + play.player + (state.phase === 'collect' && E.trickWinner(state.trick) === play.player ? ' winner' : ''));
      played.dataset.key = play.player+'-'+play.card;
      if (previous.includes(played.dataset.key)) played.style.animation = 'none';
      if (play===state.trick[0]) played.classList.add('leads');
      played.append(cardElement(play.card), node('span', 'played-label', names(play.player)));
      trick.append(played);
    }
    renderNote();
    $('plan').textContent = (moon?'☾ ':'♧ ') + t(moon?'shoot':'duck');
    $('club').title = t('club') + ' · ' + levelName(level);
    $('new-game').removeAttribute('data-i18n');
    $('new-game').textContent = t(activeQuest()?'season':'newGame');
    $('footer-note').removeAttribute('data-i18n');
    $('status').textContent = statusText();
    $('footer-note').textContent = storageFailed ? t('noStorage') : levelName(level) + '  ·  ' + (activeQuest() ? goal(quest) : t('footer'));
    $('hint').disabled = !(state.phase === 'pass' || state.phase === 'play' && state.turn === 0);
    $('last-trick').disabled = !state.completed.length;
    const primary = $('primary');
    primary.disabled = false;
    if (state.phase === 'pass') {
      primary.textContent = t('confirmPass', { n: selected.length });
      primary.disabled = selected.length !== 3;
    } else if (state.result && activeQuest()) primary.textContent = t('results');
    else if (state.phase === 'roundEnd') primary.textContent = t('nextRound');
    else if (state.phase === 'matchEnd') primary.textContent = t('results');
    else {
      primary.textContent = t(state.phase === 'play' && state.turn === 0 ? 'play' : 'waiting');
      primary.disabled = !(state.phase === 'play' && state.turn === 0 && selected.length === 1);
    }
    if (focused) [...$('hand').children].find(el => el.dataset.card === focused && !el.disabled)?.focus({ preventScroll: true });
  }
  function commit(action) {
    E.apply(state, action);
    actions.push(action);
    if (state.result && activeQuest()?.test(state)) {
      if (!book.seals.includes(quest)) book.seals.push(quest);
      if (!assisted && !book.gold.includes(quest)) book.gold.push(quest);
    }
    if (!moonAlive() || action.type==='next') moon=false;
    selected = [];
    notice = null;
    persist();
    render();
    if (['roundEnd', 'matchEnd'].includes(state.phase)) showDialog('result');
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    timer = null;
    if (document.hidden || dialogKind) return;
    if (state.phase === 'collect') timer = setTimeout(() => commit({ type: 'collect' }), book.quick ? 380 : 1450);
    else if (state.phase === 'play' && state.turn !== 0) timer = setTimeout(() => {
      commit({ type: 'play', player: state.turn, card: S.bot(state,level) });
    }, book.quick ? 135 : 650);
  }
  function primary() {
    if (dialogKind) return;
    if (state.phase === 'pass' && selected.length === 3) commit(S.action(state,selected.slice(),level));
    else if (state.phase === 'play' && state.turn === 0 && selected.length === 1) commit({ type: 'play', player: 0, card: selected[0] });
    else if (state.result && activeQuest()) showDialog('result');
    else if (state.phase === 'roundEnd') commit({ type: 'next' });
    else if (state.phase === 'matchEnd') showDialog('result');
  }
  function hint(fromMenu) {
    if (dialogKind && fromMenu !== true) return;
    if (state.phase === 'pass') {
      selected = S.planPass(state.hands[0],moon);
      notice = { key: 'hintPass' };
    } else if (state.phase === 'play' && state.turn === 0) {
      const tip = coach();
      selected = [tip.card];
      notice = { key: 'hintPlay', card: selected[0], why:tip.why };
    } else return;
    if (activeQuest()) assisted = true;
    persist();
    render();
  }
  function scoreTable(history = false) {
    const table = node('table', 'score-table');
    const head = node('thead'), row = node('tr');
    row.append(node('th', '', history ? t('roundScore') : ''));
    for (let p = 0; p < 4; p++) {
      const th = node('th', p === 0 ? 'me' : '', names(p));
      th.scope = 'col'; row.append(th);
    }
    head.append(row); table.append(head);
    const body = node('tbody');
    const rounds = history ? state.history : state.result ? [state.result] : [];
    for (const round of rounds) {
      const tr = node('tr');
      const cell = node('th');
      if (history) {
        const b = button('↺ '+round.round,()=>review(round.round));
        b.setAttribute('aria-label', t('review')+' '+round.round);
        cell.append(b);
      } else cell.textContent = String(round.round);
      tr.append(cell);
      round.delta.forEach((points, p) => tr.append(node('td', p === 0 ? 'me' : '', '+' + points)));
      body.append(tr);
    }
    table.append(body);
    const foot = node('tfoot'), total = node('tr');
    total.append(node('th', '', t('total')));
    state.totals.forEach((score, p) => total.append(node('td', p === 0 ? 'me' : '', String(score))));
    foot.append(total); table.append(foot);
    return table;
  }
  function dialogButton(key, callback, primary = false) {
    const button = node('button', primary ? 'primary-button' : '', t(key));
    button.addEventListener('click', callback);
    $('dialog-actions').append(button);
  }
  function closeDialog() {
    $('dialog').close();
    dialogKind = null;
    schedule();
  }
  function button(text,action,cl = '') {
    const b = node('button',cl,text);
    b.addEventListener('click',action);
    return b;
  }
  function speedButton() {
    const b = button('»  ' + t('quick'), () => {
      book.quick = !book.quick; persist('quick'); b.setAttribute('aria-pressed', String(book.quick));
    },'speed');
    b.setAttribute('aria-pressed',String(book.quick));
    return b;
  }
  function club(content) {
    const ribbon = node('div','ribbon');
    for (let i=1; i<=3; i++) ribbon.append(avatar(i));
    content.append(ribbon);
    const nav = node('div','club-menu');
    nav.append(button('☾   '+t('season')+'    '+book.seals.length+'/6',()=>showDialog('season'),'season'),
      button('♧   '+t('lessons')+'    '+book.learned.length+'/4',()=>showDialog('lessons'),'lessons'),
      button(t('classic')+'  ·  '+levelName([0,1,2].includes(book.classic?.level)?book.classic.level:1),()=>switchHand(-1),'classic'),
      button(t('newGame') + '  /  ' + t('level'),()=>showDialog('new'),'new-level'));
    content.append(nav,speedButton(),node('p','aside',t('fair')));
    dialogButton('resume',closeDialog,true);
  }
  function menu(content, isLesson) {
    const list = isLesson ? P.lessons : P.season;
    const earned = isLesson ? book.learned : book.seals;
    content.append(node('p','goal',earned.length+'/'+list.length+'  ·  '+t(earned.length === list.length ? 'complete' : isLesson ? 'training' : 'seasonNote')));
    if (!isLesson) content.append(node('p','aside','★ '+book.gold.length+'/6  ·  '+t('gold')));
    list.forEach((item,i)=>{
      const b = button('',()=> {
        if (isLesson) { lesson = i; moves = []; suggested = null; showDialog('lesson'); }
        else switchHand(i);
      },'chapter');
      const done = earned.includes(i);
      if (done) b.classList.add('done');
      const star = !isLesson && book.gold.includes(i);
      b.append(node('b','stamp',star ? '★' : done ? '✓' : String(i+1)),node('span','',isLesson ? t('lesson'+i) : goal(i)));
      b.append(node('small','',isLesson ? (13-item.start)+' × 4' : levelName(item.level)+'  '+['—','←','↑','→'][item.offset]));
      content.append(b);
    });
    dialogButton('club',()=>showDialog('club'));
    dialogButton('resume',closeDialog,true);
  }
  function rowView(row, compact = false) {
    const cards = node('div','last-cards'+(compact ? ' compact' : ''));
    for (const p of row.plays) {
      const wrap = node('div','last-card'+(p.player===row.winner?' took':''));
      wrap.append(node('span','',(p.player===row.winner?'✓ ':'') + names(p.player)),cardElement(p.card));
      cards.append(wrap);
    }
    return cards;
  }
  const takeaway = row => t('wonTrick',{player:names(row.winner),points:row.points});
  function training(content) {
    const s = P.puzzle(lesson,moves);
    const spec = P.lessons[lesson], finished = !!s.result, success = finished && spec.test(s);
    const progress = moves.length + '/' + (13 - spec.start);
    const previous = moves.length ? s.completed.at(-1) : null;
    const solution = finished ? null : P.solve(lesson,s);
    const feedback = finished ? t(success?'cleared':'miss') + '  ·  '+names(0)+' +'+s.result.delta[0] :
      suggested ? t('hint')+'  '+label(suggested) : !solution ? t('noWay') : t('aim'+lesson);
    content.append(node('strong','goal',progress + '  ·  ' + feedback));
    if (previous) {
      content.append(node('div','aside',previous.plays.map(p=>label(p.card)).join('  ')+'  ·  '+takeaway(previous)));
    }
    if (finished) {
      if (success && !book.learned.includes(lesson)) {book.learned.push(lesson);persist();}
      content.append(rowView(previous,true), node('p','',t('why'+lesson)));
      if (s.result.moon >= 0) content.append(node('p','',t('moon',{player:names(s.result.moon)})));
    } else {
      if (s.trick.length) content.append(node('div','lead-line',s.trick.map(p => names(p.player)+' '+label(p.card)).join('   →   ')));
      else content.append(node('div','lead-line',t('openLead')));
      const choices = node('div','choices');
      for (const card of s.hands[0]) {
        const b = cardElement(card);
        const option = button('',()=>{moves.push(card);suggested=null;renderDialog();},'choice');
        option.dataset.move=card;
        option.disabled = !E.legalCards(s).includes(card);
        option.append(b);
        if (suggested === card) option.classList.add('pick');
        choices.append(option);
      }
      content.append(choices);
      const grid = node('div','open-hands');
      for (const [p,h] of s.hands.entries()) {
        const row = node('div','');
        row.append(node('b','',names(p)+' +'+s.roundPoints[p]),node('span','',p ? h.map(label).join('  ') : t('yourHand')));
        grid.append(row);
      }
      content.append(grid);
      if (suggested || !solution) content.append(node('p','aside',t('why'+lesson)));
    }
    dialogButton('lessons',()=>showDialog('lessons'));
    if (moves.length) dialogButton('undo',()=>{ moves.pop();suggested=null;renderDialog(); });
    if (!finished && solution) dialogButton('hint',()=>{suggested=solution[0];renderDialog();},true);
    else dialogButton('retry',()=>{moves=[];suggested=null;renderDialog();},!success);
    if (success && lesson < 3) dialogButton('next',()=>{lesson++;moves=[];suggested=null;renderDialog();},true);
  }
  let branchMoves=[];
  function branchReview(content) {
    const original=state.history[reviewRound-1],tricks=original.tricks;
    const s=P.branch(tricks,reviewIndex,branchMoves,level),n=s.completed.length;
    content.append(node('p','aside',t('branchNote')));
    if(branchMoves.length) {
      const last=s.completed.at(-1);
      content.append(rowView(last,true),node('p','aside',takeaway(last)));
    }
    if(!s.result) {
      const shown=s.trick.map(p=>names(p.player)+' '+label(p.card)).join(' → ');
      content.append(node('strong','goal',(n+1)+' / 13 · '+(shown||t('openLead'))));
      const cards=node('div','strip'),legal=E.legalCards(s);
      const actual=tricks[n].plays.find(p=>p.player===0).card;
      for(const card of s.hands[0]) {
        const b=button((card===actual?'✓ ':'')+label(card),()=>{branchMoves.push(card);renderDialog();});
        b.disabled=!legal.includes(card);
        b.dataset.branchCard=card;
        b.title=cardName(card);
        cards.append(b);
      }
      content.append(cards);
    }else if (s.result.moon>=0) content.append(node('p','goal',t('moon',{player:names(s.result.moon)})));
    const scores=node('div','open-hands');
    const raw=[0,0,0,0];
    for(const tr of tricks.slice(0,n))raw[tr.winner]+=tr.points;
    const before=s.result?original.delta:raw,after=s.result?s.result.delta:s.roundPoints;
    for (let p=0;p<4;p++) {
      const row=node('div','');
      row.append(node('b','',names(p)),node('span','', '+'+before[p]+' → +'+after[p]));
      scores.append(row);
    }
    content.append(scores);
    dialogButton('review',()=>showDialog('last'));
    if(branchMoves.length)dialogButton('undo',()=>{branchMoves.pop();renderDialog();});
    if(s.result)dialogButton('retry',()=>{branchMoves=[];renderDialog();},true);
  }
  function review(round = state.round, findChoice = true) {
    reviewRound = round;
    const tricks=round===state.round?state.completed:state.history[round-1].tricks;
    reviewIndex=tricks.length-1;
    // A final trick has only one card per hand. After settlement, open a
    // decision point, preferring a trick where the player took penalties.
    if(findChoice && tricks.length===13 && state.history[round-1]){
      let fallback;
      for(let i=11;i>=0;--i){
        if(E.legalCards(P.branch(tricks,i,[],level)).length<2)continue;
        fallback??=i;
        if(tricks[i].winner===0&&tricks[i].points){fallback=i;break;}
      }
      reviewIndex=fallback??reviewIndex;
    }
    compare = null; showDialog('last');
  }
  function showReview(content) {
    const now = reviewRound === state.round;
    const tricks = now ? state.completed : state.history[reviewRound-1].tricks;
    const row = tricks[reviewIndex];
    const picker = node('div','picker');
    for (const [i,r] of tricks.entries()) {
      const b = button(String(i+1),()=>{reviewIndex=i;compare=null;renderDialog();}, r.points?'cost':'');
      b.setAttribute('aria-pressed',String(i===reviewIndex));
      b.title = takeaway(r);
      picker.append(b);
    }
    content.append(picker);
    const mine = row.plays.find(p => !p.player).card;
    const current = compare || mine;
    const plays = row.plays.map(p => p.player ? p : {player:0,card:current});
    const winner = E.trickWinner(plays);
    const points = plays.reduce((n,p)=>n+E.points(p.card),0);
    const won = plays.find(p=>p.player===winner).card;
    content.append(rowView({plays,winner}),node('strong','goal', (compare?t('trial')+'  ·  ':'') +label(plays[0].card)+' → '+label(won)+'  ·  '+takeaway({winner,points})));
    const penalties = plays.filter(p=>E.points(p.card)).map(p=>label(p.card)+' +'+E.points(p.card));
    content.append(node('p','aside',t('ledWins') + (penalties.length?'   '+penalties.join('  '):'')));
    const hand = now ? state.hands[0].concat(state.trick.filter(p=>!p.player).map(p=>p.card)) : [];
    const options = P.alternatives(tricks,reviewIndex,hand);
    if (options.length>1) {
      content.append(node('small','',t('compare')));
      const strip = node('div','strip');
      for (const {card} of options) {
        const b = button((mine===card?'✓ ':'')+label(card),()=>{ compare=mine===card?null:card;renderDialog(); });
        b.setAttribute('aria-pressed',String(card===current));
        strip.append(b);
      }
      content.append(strip);
    } else if(options.length || tricks.length<13) content.append(node('small','',t(options.length?'forced':'leadChange')));
    if(tricks.length===13){
      const replay=button(t('branch'),()=>{branchMoves=compare?[compare]:[];showDialog('branch');},'primary-button');
      replay.id='branch';
      content.append(replay);
    }
    dialogButton('scores',()=>showDialog('scores'));
    dialogButton(state.result?'results':'resume',state.result?()=>showDialog('result'):closeDialog,true);
  }

  function renderDialog() {
    $('dialog').dataset.kind = dialogKind;
    const content = $('dialog-content');
    content.replaceChildren();
    $('dialog-actions').replaceChildren();
    let title = '';
    if (dialogKind === 'help') {
      title = t('help');
      const example = document.createElement('div');
      example.className = 'deck-example';
      example.setAttribute('aria-hidden', 'true');
      example.innerHTML = '<b>7<i class="ink-pip" data-suit="♥"></i></b><em>+1</em><b>Q<i class="ink-pip" data-suit="♠" data-rank="Q"></i></b><em>+13</em>';
      content.append(example);
      const list = node('ol');
      for (let i = 1; i <= 6; i++) list.append(node('li', '', t('rule' + i)));
      content.append(list);
      content.append(node('p','aside',t('fair')));
      dialogButton('lessons',()=>showDialog('lessons'));
      dialogButton('resume', closeDialog, true);
    } else if (dialogKind === 'pause') {
      title = t('paused');
      content.append(node('p','result-copy',t('pauseCopy')),speedButton());
      if (storageFailed) content.append(node('p','',t('noStorage')));
      if (activeQuest()) content.append(node('p','goal',goal(quest)),button(t('retry'),()=>showDialog('retry')));
      dialogButton('resume', closeDialog, true);
    } else if (dialogKind === 'new') {
      title = t('newTitle');
      content.append(node('p','',t('newCopy')),node('strong','',t('level')));
      const group = node('div','pair');
      let choice = [0,1,2].includes(book.classic?.level) ? book.classic.level : 1;
      const detail = node('p','goal',t('style'+choice));
      for (let i=0;i<3;i++) {
        const b=button(levelName(i),()=>{
          choice=i;detail.textContent=t('style'+i);
          [...group.children].forEach((option,j)=>option.setAttribute('aria-pressed',String(i===j)));
        });
        b.setAttribute('aria-pressed',String(i===choice));
        group.append(b);
      }
      content.append(group,detail,node('small','aside',t('fair')));
      dialogButton('cancel', closeDialog);
      dialogButton('start', () => switchHand(-1,true,choice), true);
    } else if (dialogKind === 'scores') {
      title = t('scores');
      content.append(node('p','score-small',activeQuest()?goal(quest):t('scoreNote')), scoreTable(true));
      if (!state.history.length && !activeQuest()) content.append(node('p','',t('emptyScores')));
      if (state.completed.length) dialogButton('review',()=>review());
      dialogButton('resume', closeDialog, true);
    } else if (dialogKind === 'branch') {
      title=t('branch');branchReview(content);
    } else if (dialogKind === 'last') {
      title = t('review') + ' · ' + t('round',{n:reviewRound}) + ' · ' + t('trick',{n:reviewIndex+1});
      showReview(content);
    } else if (dialogKind === 'club') {
      title = t('club');
      club(content);
    } else if (dialogKind === 'plan') {
      title = t('plan');
      passMenu(content);
    } else if (dialogKind === 'season' || dialogKind === 'lessons') {
      title = t(dialogKind);
      menu(content,dialogKind === 'lessons');
    } else if (dialogKind === 'lesson') {
      title = t('lesson'+lesson);
      training(content);
    } else if (dialogKind === 'retry') {
      title = t('retry');
      content.append(node('p','goal',goal(quest)));
      dialogButton('cancel',closeDialog);
      dialogButton('retry',()=>switchHand(quest,true),true);
    } else if (dialogKind === 'result') {
      const end = state.phase === 'matchEnd';
      title = end ? t('matchEnd') : t('roundEnd', { n: state.round });
      let copy = t('normalEnd');
      if (end) copy = state.winners.length > 1 ? t('tie', { players: state.winners.map(names).join(' · ') }) : state.winners[0] === 0 ? t('win') : t('winner', { player: names(state.winners[0]) });
      const success = activeQuest()?.test(state);
      if (activeQuest()) { title = (success && !assisted ? '★ ' : '')+t(success?'cleared':'miss'); copy = goal(quest); }
      const art = node('div','result-art');
      const star = state.result.moon >= 0 ? state.result.moon : state.totals.indexOf(Math.min(...state.totals));
      if (star && !activeQuest()) art.append(avatar(star));
      else art.append(cardElement(state.result.moon >= 0 ? 'S12':'H7'));
      art.append(node('b','',state.result.moon >= 0 ? '☾' : success ? '✓' : '♡'));
      content.append(art,node('p','result-copy',copy));
      if (state.result.moon >= 0) content.append(node('p','',t('moon',{player:names(state.result.moon)})));
      const q = state.completed.find(r=>r.plays.some(p=>p.card==='S12'));
      content.append(node('p','goal', '♠Q  →  '+names(q.winner)+'   ·   '+t('wonCount',{n:countWins()})),scoreTable());
      if (!activeQuest()) content.append(node('p','score-small',t('scoreNote')));
      dialogButton('review',()=>review());
      if (activeQuest()) {
        dialogButton('retry',()=>switchHand(quest,true),!success);
        dialogButton('season',()=>showDialog('season'),success);
      } else dialogButton(end?'start':'nextRound',()=> {
        if (end) switchHand(-1,true,level);
        else { closeDialog();commit({type:'next'}); }
      },true);
    }
    $('dialog-title').textContent = title;
    content.scrollTop = 0;
  }
  function showDialog(kind) {
    dialogKind = kind;
    clearTimeout(timer);
    renderDialog();
    if (!$('dialog').open) {
      $('dialog').showModal();
      $('dialog-content').scrollTop = 0;
    }
    $('close-dialog').focus({ preventScroll: true });
  }
  $('plan').addEventListener('click',()=>{
    if (activeQuest() && !state.result) { assisted=true;persist(); }
    showDialog('plan');
  });
  $('club').addEventListener('click',()=>showDialog('club'));
  $('primary').addEventListener('click', primary);
  $('hint').addEventListener('click', hint);
  $('help').addEventListener('click', () => showDialog('help'));
  $('pause').addEventListener('click', () => showDialog('pause'));
  $('scores').addEventListener('click', () => showDialog('scores'));
  $('last-trick').addEventListener('click', () => review(state.round,false));
  $('new-game').addEventListener('click', () => showDialog(activeQuest()?'season':'new'));
  $('close-dialog').addEventListener('click', closeDialog);
  $('dialog').addEventListener('close', () => {
    if (!$('dialog').open && dialogKind) { dialogKind = null; schedule(); }
  });
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('pagehide', () => { clearTimeout(timer); if (storageFailed) persist(); });
  window.addEventListener('pageshow', schedule);
  window.addEventListener('boopland:languagechange', () => {
    render();
    if (dialogKind) renderDialog();
  });
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (dialogKind) return;
    if (event.key.toLowerCase() === 'h') { event.preventDefault(); hint(); }
    if (event.key.toLowerCase() === 'p') { event.preventDefault(); showDialog('pause'); }
    if (event.key === 'Escape') { selected = []; notice = null; persist(); render(); }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      const cards = [...$('hand').querySelectorAll('button:not(:disabled)')];
      if (!cards.length) return;
      event.preventDefault();
      const index = cards.indexOf(document.activeElement);
      const change = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
      const next = index < 0 ? 0 : (index + change % cards.length + cards.length) % cards.length;
      cards[next].focus({ preventScroll: true });
    }
  });
  load(); render();
  if (['roundEnd', 'matchEnd'].includes(state.phase)) showDialog('result');
  schedule();
})();
