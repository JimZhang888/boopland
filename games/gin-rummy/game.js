(() => {
  'use strict';
  const E = window.GinRummy;
  const I = window.BooplandI18n;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('gin.' + key, values);
  const symbols = ['♣', '♦', '♥', '♠'];
  const suitNames = ['clubs', 'diamonds', 'hearts', 'spades'];
  const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const saveKey = 'boopland-gin-rummy-v1';
  const bounded = (x,n=1e6) => Number.isInteger(x) && x >= 0 && x <= n ? x : 0;
  let data, classic, storageIssue = '';
  try {
    const raw = (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(saveKey);
    if (raw) {
      data = JSON.parse(raw);
      classic = !data?.cup && E.Match.restore(data);
      if (!classic) { data = null; storageIssue = 'damaged'; }
    }
  } catch (err) { storageIssue = err instanceof SyntaxError ? 'damaged' : 'unsaved'; }
  const prefs = data?.club || {};
  if (classic && classic.record.actions.length && (data.floor!==undefined || !data.club)) {
    classic.record.floor=data.floor===undefined ? 1 : bounded(data.floor,2);
  }
  const cup = prefs.event?.cup === true && E.Match.restore(prefs.event);
  if (prefs.event && !cup) storageIssue = 'damaged';
  const games = [classic || new E.Match(), cup || null];
  const past=[];
  if(Array.isArray(prefs.past))for(const record of prefs.past.slice(0,3)){
    const old=E.Match.restore(record);
    if(old?.state.result)past.push(E.archive(old));
  }
  let drillIndex=0,drillChoice=null,drillLayout=0,decisions=[];
  const modes = [prefs.classicOrder,prefs.eventOrder].map(x => ({
    mode:bounded(x?.mode,3), cards:Array.isArray(x?.cards) ? [...new Set(x.cards.filter(c => Number.isInteger(c) && c >= 0 && c < 52))] : []
  }));
  const stats = Array.from({length:4},(_,i)=>[0,1].map(j=>bounded(prefs.stats?.[i]?.[j])));
  const solved = E.lessons.map((_,i)=>prefs.solved?.[i] === true);
  let slot = cup && prefs.active === 1 ? 1 : 0;
  let difficulty = prefs.level === undefined ? 1 : bounded(prefs.level,2);
  let match = games[slot], state = match.state;
  let selected = null, timer = null, dialogMode = null, notice = null;
  let lesson = 0, answer = null, reviewRound, step, replay, draft;
  const wins = s => [0,1].map(i => s.history.filter(h=>h.winner===i).length);
  const level = () => slot ? Math.min(2, wins(state).reduce((a,b)=>a+b) - Number(!!state.result && state.result.kind!=='draw')) : difficulty;
  const levelName = i => t(['easy','regular','expert'][i]);
  const sorted = () => modes[slot];
  function save() {
    const club = {event:games[1]?.record,active:slot,level:difficulty,classicOrder:modes[0],eventOrder:modes[1],stats,solved,past};
    try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(saveKey, JSON.stringify({...games[0].record,club})); if (storageIssue === 'unsaved') storageIssue = ''; }
    catch { storageIssue = 'unsaved'; }
  }
  const ended = () => state.phase === 'roundOver' || state.phase === 'matchOver';
  const human = () => state.current === 0 && !ended();
  const who = index => t(index === 0 ? 'you' : 'opponent');
  const shortCard = card => ranks[E.rank(card) - 1] + symbols[E.suit(card)];
  const cardName = card => t('cardLabel', { rank: ranks[E.rank(card) - 1], suit: t(suitNames[E.suit(card)]) });
  const node = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };


  function face(card) {
    const el = node('span', 'card-face');
    for (const cls of ['corner', 'corner bottom-corner']) {
      const corner = node('span', cls, ranks[E.rank(card) - 1]);
      corner.append(node('small', '', symbols[E.suit(card)]));
      el.append(corner);
    }
    const pip = node('span', 'center-suit');
    const mark = node('span', 'ink-pip');
    mark.dataset.suit = symbols[E.suit(card)];
    mark.dataset.rank = ranks[E.rank(card) - 1];
    pip.append(mark);
    el.append(pip);
    el.setAttribute('aria-hidden', 'true');
    return el;
  }

  function orderedHand(hand) {
    const {mode:sortMode,cards}=sorted();
    if (sortMode===3) return [...cards.filter(c=>hand.includes(c)),...hand.filter(c=>!cards.includes(c))];
    if (sortMode === 1) return [...hand].sort(E.bySuit);
    if (sortMode === 2) return [...hand].sort(E.byRank);
    const result = E.analyze(hand);
    return [...result.melds.flatMap(group => [...group].sort(E.bySuit)), ...result.deadwood.sort(E.bySuit)];
  }

  function handAnalysis() {
    const preview = human() && state.phase === 'discard' && selected !== null && selected !== state.forbidden;
    return { preview, ...E.analyze(preview ? state.hands[0].filter(c => c !== selected) : state.hands[0]) };
  }

  function renderHand(analysis) {
    const focused = document.activeElement?.dataset.card;
    const container = $('hand');
    container.replaceChildren();
    const active = human() && state.phase === 'discard';
    for (const card of orderedHand(state.hands[0])) {
      const group = analysis.melds.findIndex(meld => meld.includes(card));
      const button = node('button', 'card' + ([1, 2].includes(E.suit(card)) ? ' red' : '') + (card === selected ? ' selected' : '') + (card === state.forbidden && human() ? ' locked' : '') + (card === state.drawn && human() ? ' drawn' : '') + (group >= 0 ? ' meld-' + group : ''));
      button.dataset.card = card;
      button.disabled = ended();
      button.setAttribute('aria-pressed', String(card === selected));
      button.setAttribute('aria-label', [cardName(card), group >= 0 ? t('meldLabel', { n: group + 1 }) : '', card === state.forbidden && human() ? t('lockedLabel') : ''].filter(Boolean).join(', '));
      button.append(face(card));
      if (group >= 0) {
        const mark = node('span', 'meld-mark', String(group + 1));
        mark.setAttribute('aria-hidden', 'true');
        button.append(mark);
      }
      button.addEventListener('click', () => {
        if (!active) { notice={key:'manual'}; render(); return; }
        if (card === state.forbidden) { notice = { key: 'locked' }; render(); return; }
        selected = selected === card ? null : card;
        notice = null;
        render();
      });
      container.append(button);
    }
    if (focused !== undefined) container.querySelector(`[data-card="${focused}"]`)?.focus({ preventScroll: true });
    $('deadwood').textContent = analysis.points;
    $('deadwood-label').textContent = t(analysis.preview ? 'afterDiscard' : 'deadwood');
    $('deadwood').parentElement.classList.toggle('ready', analysis.points <= 10);
  }

  function statusText() {
    if (notice) return t(notice.key, notice.values);
    if (ended()) return t('roundDone');
    if (!human()) return t('aiTurn');
    if (state.phase === 'opening') return t('opening');
    if (state.phase === 'draw') return t(state.forceStock ? 'forced' : 'drawPrompt');
    if (selected === null) return t('discardPrompt');
    const analysis = handAnalysis();
    return t(analysis.points === 0 ? 'canGin' : analysis.points <= 10 ? 'canKnock' : 'selected', { card: shortCard(selected), n: analysis.points });
  }

  function render() {
    $('your-score').textContent = state.scores[0];
    $('opponent-score').textContent = state.scores[1];
    $('round').textContent = t('round', { n: state.round });
    $('stock-count').textContent = t('stockCount', { n: state.stock.length });
    $('turn-count').textContent = t('turnCount', { n: state.turns });
    $('opponent-state').textContent = state.current === 1 && !ended() ? t('thinking') : t('cards', { n: state.hands[1].length });
    const opponentHand = $('opponent-hand');
    opponentHand.replaceChildren();
    state.hands[1].forEach((_, index) => {
      const back = node('span', 'mini-back');
      back.style.setProperty('--tilt', ((index - (state.hands[1].length - 1) / 2) * 2) + 'deg');
      opponentHand.append(back);
    });
    const drawAllowed = human() && ['draw', 'opening'].includes(state.phase);
    $('stock').disabled = !drawAllowed || state.phase === 'opening';
    $('discard-pile').disabled = !drawAllowed || state.forceStock || !state.discards.length;
    const top = state.discards.at(-1);
    $('discard-pile').replaceChildren();
    $('discard-pile').classList.toggle('red', top !== undefined && [1, 2].includes(E.suit(top)));
    $('discard-pile').setAttribute('aria-label', top === undefined ? t('discardPile') : t('takeDiscard') + ': ' + cardName(top));
    if (top !== undefined) $('discard-pile').append(face(top));
    $('stock').setAttribute('aria-label', t('drawStock') + ', ' + t('stockCount', { n: state.stock.length }));
    const analysis = handAnalysis();
    renderHand(analysis);
    refreshNotes(analysis);
    const primary = $('primary');
    primary.disabled = false;
    if (ended()) primary.textContent = t('viewResult');
    else if (!human()) { primary.textContent = t('wait'); primary.disabled = true; }
    else if (state.phase === 'opening') primary.textContent = t('pass');
    else if (state.phase === 'draw') primary.textContent = t('drawStock');
    else { primary.textContent = t('discard'); primary.disabled = selected === null || selected === state.forbidden; }
    $('knock').textContent = t(analysis.preview && analysis.points === 0 ? 'gin' : 'knock');
    $('knock').disabled = !analysis.preview || analysis.points > 10;
    $('hint').disabled = !human();
    $('status').textContent = statusText();
    const event = state.event;
    const eventKeys = { pass: 'eventPass', stock: 'eventStock', pickup: 'eventPickup', discard: 'eventDiscard' };
    $('last-event').textContent = eventKeys[event.type] ? t(eventKeys[event.type], { who: who(event.player), card: event.card === null ? '' : shortCard(event.card) }) : t(event.type === 'end' ? 'roundDone' : 'dealt');
  }

  function stopTimer() { if (timer !== null) clearTimeout(timer); timer = null; }

  function schedule() {
    stopTimer();
    if (drag || document.hidden || $('dialog').open || state.current !== 1 || ended()) return;
    timer = setTimeout(() => {
      timer = null;
      if (document.hidden || $('dialog').open || state.current !== 1 || ended()) return;
      perform(E.chooseAction(state,level()));
    }, state.phase === 'discard' ? 850 : 650);
  }

  function perform(action) {
    if (!action) return;
    const before=new Map([...$('hand').children].map(b=>[b.dataset.card,b.getBoundingClientRect()]));
    const seat=state.current;
    match.play(action);
    if (sorted().mode===3) sorted().cards=orderedHand(state.hands[0]);
    if (!slot && seat===1) match.record.floor = Math.min(match.record.floor ?? difficulty, difficulty);
    if (state.phase==='matchOver') stats[slot?3:match.record.floor ?? difficulty][state.result.winner]++;
    save();
    selected = null;
    notice = null;
    render();
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
      if (seat===0) for (const el of $('hand').children) {
        const rect=el.getBoundingClientRect();
        const old=before.get(el.dataset.card);
        const from=old || $(action.source==='stock'?'stock':'discard-pile').getBoundingClientRect();
        el.animate([{transform:'translate('+(from.left-rect.left)+'px,'+(from.top-rect.top)+'px) rotate('+(old?0:-8)+'deg)',opacity:old?1:.4},{transform:'none',opacity:1}],{duration:old?145:235,easing:'ease-out'});
      }
      if (action.type==='discard') $('discard-pile').animate([{translate:seat?'0 -46px':'0 46px',opacity:.15},{translate:'0',opacity:1}],{duration:225,easing:'ease-out'});
    }
    if (ended()) openDialog('result');
    else schedule();
  }

  function smallGroup(cards, className) {
    const group = node('div', 'result-group ' + className);
    cards.forEach(card => {
      const el = node('span', 'small-card' + ([1, 2].includes(E.suit(card)) ? ' red' : ''), shortCard(card));
      el.setAttribute('aria-label', cardName(card));
      group.append(el);
    });
    return group;
  }

  function resultHand(index, analysis, knocker) {
    const section = node('section', 'result-hand');
    const title = node('h3', '', who(index) + (knocker ? ' · ' + t('knocker') : ''));
    title.append(node('span', 'quiet', t('deadwoodPoints', { n: analysis.points })));
    section.append(title);
    const cards = node('div', 'result-cards');
    analysis.melds.forEach(group => cards.append(smallGroup([...group].sort(E.bySuit), '')));
    if (analysis.layoffs?.length) cards.append(smallGroup(analysis.layoffs.map(item => item.card), 'laid'));
    if (analysis.deadwood.length) cards.append(smallGroup([...analysis.deadwood].sort(E.bySuit), 'unmatched'));
    section.append(cards);
    return section;
  }

  function addDialogAction(key, callback, primary = false) {
    const button = node('button', primary ? 'primary-button' : 'soft-button', t(key));
    button.addEventListener('click', callback);
    $('dialog-actions').append(button);
  }

  function closeDialog() { $('dialog').close(); }

  function refreshNotes(analysis) {
    const memo = $('memo');
    memo.replaceChildren(node('span','tape'), node('strong','eyebrow',t(analysis.melds.length?'yourHand':'littleNote')));
    if (!analysis.melds.length) {
      memo.append(smallGroup([28,29,30],''),node('span','',t('runLabel')),smallGroup([6,32,45],''),node('span','',t('setLabel')));
    } else {
      analysis.melds.forEach((meld,i)=>{
        const row = node('div','memo-row');
        row.append(node('span','',String(i+1)),node('span','',codes(meld)));
        memo.append(row);
      });
      memo.append(node('small','', t('deadwoodPoints',{n:analysis.points})));
    }
    const count = wins(state);
    const scores = slot ? count : state.scores;
    $('target').textContent = slot ? t('cup')+' · '+count.join('–') : t('target');
    $('level').textContent = levelName(level());
    $('portrait').className = ['easy','regular','expert'][level()] + (state.current===1 && !ended() ? ' thinking' : '');
    $('footer').textContent = t(storageIssue || 'manualGuide');
    $('hand-guide').textContent = t(sorted().mode === 3 ? 'manual' : 'meldKey');
    document.querySelectorAll('.score-player').forEach((el,i)=>el.style.setProperty('--score',Math.min(100,scores[i]*(slot?50:1))+'%'));
    $('seen').textContent = state.known[1].length ? t('known')+' · '+codes(state.known[1]) : '';
    $('club').classList.toggle('warning',!!storageIssue);
    $('club').title = t(storageIssue || 'club');
    $('study').textContent = t(ended()?'review':'study');
    $('stock').classList.toggle('forced',state.forceStock && human());
    $('discard-note').textContent = state.discards.length ? t('topCard') : '—';
  }
  function switchGame(index, fresh = false) {
    stopTimer();
    slot = index;
    if (fresh || !games[index]) {
      const previous=E.archive(games[index]);
      if(previous){past.unshift(previous);past.splice(3);}
      games[index] = new E.Match(undefined,index===1);
      modes[index]={mode:0,cards:[]};
    }
    match=games[index];
    state=match.state;
    selected=null;
    notice=null;
    save();
    render();
    if (ended()) openDialog('result');
    else { closeDialog(); schedule(); }
  }
  const codes = cards => cards.map(shortCard).join(' ') || '—';
  function button(label, callback, primary=false) {
    const el = node('button',primary ? 'primary-button' : 'soft-button',label);
    el.addEventListener('click',callback);
    return el;
  }
  const para = (parent,label,cls='') => parent.append(node('p',cls,label));
  function tabs(parent,labels,active,change) {
    const group=node('div','tabs');
    labels.forEach((label,i)=>{
      const el = button(label,()=>change(i));
      el.setAttribute('aria-pressed',String(i===active));
      group.append(el);
    });
    parent.append(group);
  }
  function menu(content) {
    $('dialog-title').textContent=t('club');
    if (storageIssue) para(content,t(storageIssue),'flag');
    const modes = node('div','mode-list');
    const item = (label,sub,callback) => {
      const el=button('',callback);
      el.append(node('strong','',label),node('span','',sub));
      modes.append(el);
    };
    item('♣  '+t('classic'),levelName(difficulty)+' · '+games[0].state.scores.join(' – '),()=>switchGame(0));
    item('♥  '+t('cup'),games[1] ? wins(games[1].state).join(' – ') : t('cupGoal'),()=>switchGame(1));
    item('♦  '+t('school'),solved.filter(Boolean).length+' / '+solved.length,()=>openDialog('school'));
    item('♠  '+t('review'),t('cardsPlayed',{n:state.history.length}),()=>openDialog('archive'));
    content.append(modes);
    para(content,t('cupRules'));
    content.append(node('h3','',t('level')));
    tabs(content,[0,1,2].map(levelName),difficulty,i=>{
      difficulty=i; save(); render(); openDialog('club');
      $('dialog-content').querySelectorAll('.tabs button')[i].focus({preventScroll:true});
    });
    para(content,t(['easyInfo','regularInfo','expertInfo'][difficulty]),'flag');
    content.append(node('h3','',t('record')));
    const log = node('div','totals');
    stats.forEach(([a,b],i)=>log.append(node('span','',(i===3?t('cup'):levelName(i))+'  '+a+' / '+b)));
    content.append(log);
    para(content,t('recordRule'),'quiet');
    addDialogAction('continue',closeDialog,true);
  }

  function explanation(parent,result,defender) {
    if (result.kind === 'draw') return;
    const {knocker:k,defender:d} = result;
    const base=E.analyze(defender).points;
    const extended=k.melds.map(group=>[...group]);
    const moves=d.layoffs.map(({card,target})=>{
      const group=extended[target];
      const move=shortCard(card)+' → '+codes(group);
      group.push(card);
      group.sort(E.bySuit);
      return move;
    });
    para(parent,t(result.kind==='gin'?'ginRule':'trap',{n:k.points}),'flag');
    if (moves.length) {
      para(parent,t('layoff')+' · '+base+' → '+d.points);
      for (const move of moves) para(parent,move,'trail');
    }
  }

  function analyzeDialog(content) {
    $('dialog-title').textContent=t('study');
    const hand=state.hands[0];
    const analysis=handAnalysis();
    const discard=human() && state.phase==='discard';
    const known=state.known[1];
    const shown=state.discards;
    const top=shown.at(-1);
    content.append(resultHand(0,analysis,false));
    if (analysis.deadwood.length) para(content,[...analysis.deadwood].sort(E.bySuit).map(c=>shortCard(c)+'('+E.value(c)+')').join(' + ')+' = '+analysis.points,'trail');
    const left=analysis.preview ? hand.filter(c=>c!==selected) : hand;
    if (!discard) {
      if (human() && !state.forceStock && top !== undefined) {
        const choice=E.options([...hand,top],top,shown,known)[0];
        para(content,t('takeDiscard')+' '+shortCard(top)+' → '+t('discard')+' '+shortCard(choice.card)+'  ·  '+analysis.points+' → '+choice.analysis.points,'flag');
      }
      para(content,t('waits')+' · '+codes(E.waits(left,[...shown,...known])));
    }
    para(content,t('known')+' · '+codes(known));
    if (discard) {
      const rows=E.options(hand,state.forbidden,shown,known);
      if (analysis.preview) {
        const row=rows.find(x=>x.card===selected);
        para(content,shortCard(selected)+' → '+t('waits')+' · '+codes(row.waits)+'   /   '+t('risk')+' · '+codes(row.risk),'flag');
        if (analysis.points<=10) para(content,t(analysis.points?'trap':'ginRule',{n:analysis.points}));
      }
      const list=node('div','compare');
      const line = (el,arr)=>{arr.forEach(x=>el.append(node('span','',x)));list.append(el);};
      line(node('div','comparison'),[t('discardPile'),t('deadwood'),t('waits'),t('risk')]);
      for (const row of rows) {
        const el=button('',()=>{
          selected=row.card; notice=null; render(); openDialog('study');
          $('dialog-content').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
        });
        el.className='comparison';
        el.setAttribute('aria-pressed',String(selected===row.card));
        el.dataset.choice=row.card;
        line(el,[shortCard(row.card),row.analysis.points,row.waits.length,codes(row.risk)]);
      }
      content.append(list);
      if (state.forbidden!==null) para(content,shortCard(state.forbidden)+' · '+t('locked'));
      if (analysis.preview) addDialogAction('keep',closeDialog,true);
    }
    para(content,t('outsInfo'));
    para(content,t('riskInfo'));
    para(content,t('discardPile')+' · '+codes(shown),'trail');
    if (!analysis.preview) addDialogAction('continue',closeDialog,true);
  }

  function declareDialog(content) {
    const cards=state.hands[0].filter(c=>c!==selected);
    const layouts=E.declarations(cards);
    const choice=layouts[draft];
    $('dialog-title').textContent=t(choice.points?'knock':'gin')+'  ·  '+shortCard(selected);
    if (layouts.length>1) {
      para(content,t('chooseLayout'));
      tabs(content,layouts.map((a,i)=>'#'+(i+1)+' · '+a.points),draft,i=>{draft=i;openDialog('declare');});
    }
    content.append(resultHand(0,choice,true));
    para(content,t(choice.points?'trap':'ginRule',{n:choice.points}),'flag');
    if (choice.points) {
      const holes=E.exposed(choice,state.hands[0],state.discards);
      para(content,t('possible')+' · '+codes(holes));
      para(content,t('known')+' · '+codes(holes.filter(c=>state.known[1].includes(c))));
    }
    addDialogAction('cancel',closeDialog);
    addDialogAction(choice.points?'knock':'gin',()=>{
      closeDialog();
      perform({type:'discard',card:selected,knock:true,layout:draft});
    },true);
  }
  function archive(content) {
    $('dialog-title').textContent=t('review');
    if (!state.history.length&&!past.length) para(content,t('afterHand'));
    for (const item of [...state.history].reverse()) {
      const el=button(t('round',{n:item.round})+'   ·   '+(item.winner===null?t('noWinner'):who(item.winner)+' +'+item.points)+'   ·   '+item.scores.join(' – ')+'  ›',()=>startReview(item.round));
      el.classList.add('archive');
      content.append(el);
    }
    for(const [i,record] of past.entries()){
      const prior=E.Match.restore(record).state;
      const folder=node('details');
      folder.append(node('summary','',t('pastMatch')+' '+(i+1)+' · '+t(record.cup?'cup':'classic')+' · '+prior.scores.join(' – ')));
      for(const h of [...prior.history].reverse()){
        const b=button(t('round',{n:h.round})+' · '+(h.winner===null?t('noWinner'):who(h.winner)+' +'+h.points)+'  ›',
          ()=>startReview(h.round,record));
        b.classList.add('archive');folder.append(b);
      }
      content.append(folder);
    }
    addDialogAction('club',()=>openDialog('club'));
    if (ended()) addDialogAction('viewResult',()=>openDialog('result'),true);
  }
  function startReview(round,record=match.record) {
    reviewRound=round;
    replay=E.review(record,round);
    if (!replay) return;
    step=replay.frames.length;
    decisions=E.decisions(replay);
    openDialog('replay');
  }
  // Only completed hands reach this view. Track the ten-card position
  // after each discard. Draw frames keep the last settled ten-card point.
  function scorePlot(parent,start,frames,seek) {
    const positions=[{hands:start.hands,step:0}];
    frames.forEach((frame,i)=>{
      if (frame.action.type==='discard') positions.push({hands:frame.hands,step:i+1});
    });
    const values=positions.map(e=>e.hands.map(h=>E.analyze(h).points));
    const ceiling=Math.max(25,...values.flat())+4;
    const y=n=>62-56*n/ceiling;
    const x=i=>9+342*i/(values.length-1);
    const chart=node('div','plot');
    const legend=node('div','plot-key');
    const colors=['#456748','#af5827'];
    const labels=colors.map((color,i)=>{
      const el=node('span');
      el.style.color=color; legend.append(el); return el;
    });
    legend.prepend(node('span','',t('plotLabel')));
    chart.append(legend);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 360 68');
    svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');
    function paint(type,attrs) {
      const el=document.createElementNS(svg.namespaceURI,type);
      for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
      svg.append(el);
      return el;
    }
    paint('rect',{x:0,y:y(10),width:360,height:62-y(10),fill:'#e1e8cc'});
    paint('path',{d:'M0 '+y(10)+'H360',stroke:'#8b996e','stroke-dasharray':'2 3'});
    const cursor=paint('line',{y1:0,y2:66,stroke:'#736142','stroke-width':1});
    const dots=colors.map((color,i)=>{
      paint('polyline',{points:values.map((v,j)=>x(j)+','+y(v[i])).join(' '),fill:'none',stroke:color,
        'stroke-width':2,'stroke-linejoin':'round','stroke-dasharray':i?'5 2':'none'});
      return paint('circle',{fill:color,r:3.4,stroke:'#fffdf4'});
    });
    svg.addEventListener('click',e=>{
      const box=svg.getBoundingClientRect();
      const frac=((e.clientX-box.left)*360/box.width-9)/342;
      seek(positions[Math.round(Math.max(0,Math.min(1,frac))*(values.length-1))].step);
    });
    chart.append(svg);
    parent.append(chart);
    return index=>{
      const j=positions.filter(p=>p.step<=index).length-1;
      cursor.setAttribute('x1',x(j));cursor.setAttribute('x2',x(j));
      dots.forEach((el,i)=>{
        labels[i].textContent=(i?'┄ ':'― ')+who(i)+' '+values[j][i];
        el.setAttribute('cx',x(j));el.setAttribute('cy',y(values[j][i]));
      });
    };
  }
  function reviewDialog(content) {
    const {start,frames,result}=replay;
    $('dialog-title').textContent=t('review')+' · '+t('round',{n:reviewRound});
    const controls=node('div','scrub');
    const input=node('input');
    input.type='range';
    input.min=0;
    input.max=frames.length;
    input.value=step;
    input.setAttribute('aria-label',t('review'));
    const output=node('output');
    const area=node('section');
    const prev=button('‹',()=>update(step-1)),next=button('›',()=>update(step+1));
    prev.setAttribute('aria-label',t('previous'));
    next.setAttribute('aria-label',t('next'));
    controls.append(prev,input,next,output);
    content.append(controls);
    const trace=scorePlot(content,start,frames,update);
    content.append(area);
    input.addEventListener('input',()=>update(Number(input.value)));
    function update(index) {
      trace(index);
      step=input.value=index;
      prev.disabled=!step; next.disabled=step===frames.length;
      output.value=step+' / '+frames.length;
      area.replaceChildren();
      const f=frames[index-1];
      const hands=f?.hands||start.hands;
      const a=f?.action;
      const last=step===frames.length;
      let message=t('dealt')+'  '+shortCard(start.up);
      if (f) {
        const key=a.type==='pass'?'eventPass':a.type==='discard'?'eventDiscard':a.source==='stock'?'eventStock':'eventPickup';
        message=t(key,{who:who(f.player),card:shortCard(a.type==='discard'?a.card:f.drawn)});
        if (a.source==='stock') message+='  '+shortCard(f.drawn);
        if (a.knock) message+='  ·  '+t(result.kind==='gin'?'gin':'knock');
      }
      para(area,message,'flag');
      for (const i of [0,1]) {
        const fin=last && result.kind!=='draw';
        const knocker=fin && result.knockerIndex===i;
        area.append(resultHand(i,fin?(knocker?result.knocker:result.defender):E.analyze(hands[i]),knocker));
      }
      if (last) {
        if (result.kind==='draw') para(area,t('drawCopy'));
        else {
          para(area,t('winnerPoints',{who:who(result.winner),n:result.points})+' · '+t(result.kind+'Math',{k:result.knocker.points,d:result.defender.points,n:result.points}));
          explanation(area,result,hands[1-result.knockerIndex]);
        }
      }
      if (a?.type==='discard') {
        area.append(node('h3','',t('compare')));
        const choices=E.options(f.before,f.forbidden,f.out,f.known);
        const compare=node('div');
        const pick=node('select');
        pick.setAttribute('aria-label',t('compare'));
        choices.forEach(row=>{
          const option=node('option','',shortCard(row.card)+'  ·  '+t('deadwoodPoints',{n:row.analysis.points}));
          option.value=row.card; option.selected=a.card===row.card; pick.append(option);
        });
        const show=()=>{
          const row=choices.find(r=>r.card===Number(pick.value));
          compare.replaceChildren();
          para(compare,t('waits')+' · '+codes(row.waits)+'   /   '+t('risk')+' · '+codes(row.risk));
          if (row.analysis.points<=10) {
            const hand=f.before.filter(c=>c!==row.card);
            const score=E.settle(hand,hands[1-f.player],row.card===a.card && a.knock ? a.layout : 0);
            para(compare,t('ifKnock')+' · '+t('winnerPoints',{who:who(score.winner?1-f.player:f.player),n:score.points}),'flag');
          }
        };
        pick.addEventListener('change',show);
        show(); area.append(pick,compare);
      }
    }
    update(step);
    if(decisions.length)addDialogAction('tryDiscard',()=>startDrill(0),true);
    addDialogAction('roundHistory',()=>openDialog('archive'));
    if (ended()) addDialogAction('viewResult',()=>openDialog('result'),true);
  }

  function startDrill(i){
    drillIndex=i;drillChoice=null;drillLayout=0;
    openDialog('drill');
  }
  function drillDialog(content){
    const frame=decisions[drillIndex].i,f=replay.frames[frame];
    $('dialog-title').textContent=t('tryDiscard')+' · '+(drillIndex+1)+' / '+decisions.length;
    para(content,t('drillInfo'));
    const deck=node('div','quiz-hand');
    for(const c of [...f.before].sort(E.bySuit)) {
      const b=button('',()=>{drillChoice=c;drillLayout=0;openDialog('drill');});
      b.className='card'+([1,2].includes(E.suit(c))?' red':'')+(drillChoice===c?' selected':'');
      b.disabled=c===f.forbidden;b.dataset.practice=c;
      b.setAttribute('aria-label',cardName(c));b.append(face(c));deck.append(b);
    }
    content.append(deck);
    if(f.forbidden!=null)para(content,shortCard(f.forbidden)+' · '+t('lockedLabel'));
    if(drillChoice!==null){
      const options=E.options(f.before,f.forbidden,f.out,f.known);
      const before=options.find(o=>o.card===f.action.card);
      const current=options.find(o=>o.card===drillChoice);
      const stat=o=>shortCard(o.card)+' · '+t('deadwoodPoints',{n:o.analysis.points});
      para(content,t('compare')+' · '+stat(before)+' → '+stat(current),'flag');
      for(const row of [before,current]) {
        para(content,shortCard(row.card)+' · '+t('waits')+' '+codes(row.waits)+' / '+t('risk')+' '+codes(row.risk));
        if(before===current)break;
      }
      const hand=f.before.filter(c=>c!==current.card);
      const layouts=E.declarations(hand);
      if(layouts.length){
        if(layouts.length>1){
          const select=node('select');
          select.setAttribute('aria-label',t('knock'));
          layouts.forEach((layout,i)=>select.append(new Option(layout.melds.map(codes).join(' / '),i,false,i===drillLayout)));
          select.onchange=()=>{drillLayout=+select.value;openDialog('drill');};
          content.append(select);
        }
        const score=E.settle(hand,f.hands[1],drillLayout);
        para(content,t('ifKnock')+' · '+t('winnerPoints',{who:who(score.winner),n:score.points}),'flag');
        content.append(resultHand(0,score.knocker,true));
      }else content.append(resultHand(0,current.analysis,false));
    }
    addDialogAction('review',()=>{step=frame+1;openDialog('replay');});
    if(drillIndex>0)addDialogAction('previous',()=>startDrill(drillIndex-1));
    if(drillIndex+1<decisions.length)addDialogAction('next',()=>startDrill(drillIndex+1),true);
  }
  function startStudy(i) {
    lesson=i; answer=null; openDialog('lesson');
  }
  function school(content) {
    $('dialog-title').textContent=t('school')+'  '+solved.filter(Boolean).length+' / '+solved.length;
    const list=node('div','course-list');
    E.lessons.forEach((l,i)=>{
      const el=button((solved[i]?'✓ ':'')+(i+1)+'  ·  '+t('topic'+i),()=>startStudy(i));
      el.dataset.lesson=i;
      el.classList.toggle('done',solved[i]);
      list.append(el);
    });
    content.append(list);
    addDialogAction('club',()=>openDialog('club'));
    addDialogAction('continue',closeDialog,true);
  }
  function lessonDialog(content) {
    const {hand,forbidden,other,selectLayout}=E.lessons[lesson];
    $('dialog-title').textContent=(lesson+1)+'  ·  '+t('topic'+lesson);
    const chosen=answer!==null;
    const select=value=>{answer=value;openDialog('lesson');};
    let ok=false;
    if (!other) {
      const best=E.options(hand,forbidden,[],[])[0];
      para(content,t('puzzle',{n:best.analysis.points}));
      const deck=node('div','quiz-hand');
      for (const c of [...hand].sort(E.bySuit)) {
        const el=button('',()=>select(c));
        el.className='card'+([1,2].includes(E.suit(c))?' red':'')+(c===answer?' selected':'');
        el.append(face(c));
        el.setAttribute('aria-label',cardName(c));
        el.dataset.quiz=c;
        el.disabled=c===forbidden;
        deck.append(el);
      }
      content.append(deck);
      if (forbidden!=null) para(content,shortCard(forbidden)+' · '+t('lockedLabel'));
      if (chosen) {
        const after=E.analyze(hand.filter(c=>c!==answer));
        ok=after.points===best.analysis.points;
        content.append(resultHand(0,after,false));
        para(content,shortCard(answer)+'  →  '+after.points+'  ·  '+t('goal')+' '+best.analysis.points,'trail');
      }
    } else {
      para(content,t(selectLayout?'avoid':'predict'));
      const raw=node('div','open-hands');
      for (const [i,h] of [hand,other].entries()) {
        raw.append(node('h3','',who(i)+(i?'':' · '+t('knocker'))),smallGroup([...h].sort(E.bySuit),'unmatched'));
      }
      const result=E.settle(hand,other,selectLayout && chosen ? answer : 0);
      if (!chosen) content.append(raw);
      else content.append(resultHand(0,result.knocker,true),resultHand(1,result.defender,false));
      if (selectLayout) {
        E.declarations(hand).forEach((a,i)=>{
          const el=button(a.melds.map(codes).join('   /   '),()=>select(i));
          el.dataset.quiz=i; el.classList.add('archive');
          el.setAttribute('aria-pressed',String(i===answer)); content.append(el);
        });
        ok=chosen && !result.winner;
      } else {
        const net=result.points*(result.winner?-1:1);
        const choices=[[5,-25,10],[-25,5,0],[-28,16,-25],[25,46,27]][lesson-6];
        const opts=node('div','tabs');
        choices.forEach(v=>{
          const el=button(v===0?t('noWinner'):who(v<0?1:0)+' +'+Math.abs(v),()=>select(v));
          el.dataset.quiz=v; el.setAttribute('aria-pressed',String(v===answer)); opts.append(el);
        });
        content.append(opts);
        ok=answer===net;
      }
      if (chosen) {
        para(content,t('winnerPoints',{who:who(result.winner),n:result.points})+' · '+t(result.kind+'Math',{k:result.knocker.points,d:result.defender.points,n:result.points}));
        explanation(content,result,other);
      }
    }
    if (chosen) {
      if (ok) {solved[lesson]=true;save();}
      const feedback=node('p','flag '+(ok?'correct':'incorrect'),(ok?'✓ '+t('correct'):'↺ '+t('again'))+' · '+t('tip'+lesson));
      feedback.setAttribute('role','status');
      content.append(feedback);
    }
    addDialogAction('school',()=>openDialog('school'));
    if (chosen) addDialogAction('retry',()=>startStudy(lesson));
    if (ok) addDialogAction(lesson===solved.length-1?'finish':'next',()=>lesson===solved.length-1?openDialog('school'):startStudy(lesson+1),true);
  }
  function reorder(from,to) {
    const cards = orderedHand(state.hands[0]);
    if (to < 0 || to >= cards.length || from < 0 || from === to) return;
    const [card] = cards.splice(from,1);
    cards.splice(to,0,card);
    modes[slot] = {mode:3,cards};
    notice = {key:'manual'};
    save();
    render();
    $('hand').querySelector('[data-card="'+card+'"]')?.focus({preventScroll:true});
  }

  let drag = null;
  function cancelDrag() {
    if (!drag) return;
    drag.target?.classList.remove('drop-target');
    drag.ghost?.remove();
    drag = null;
    if (!$('dialog').open) schedule();
  }
  $('hand').addEventListener('pointerdown',e=>{
    const item = e.target.closest('.card');
    if (ended() || !item || drag || !e.isPrimary || e.button !== 0) return;
    item.setPointerCapture(e.pointerId);
    drag = {item,x:e.clientX,y:e.clientY,id:e.pointerId};
    stopTimer();
  });
  $('hand').addEventListener('pointermove',e=>{
    if (!drag || drag.id !== e.pointerId) return;
    const {item,x,y} = drag;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX-x,e.clientY-y)<7) return;
      drag.ghost = item.cloneNode(true);
      drag.ghost.removeAttribute('data-card');
      drag.ghost.classList.add('ghost');
      drag.ghost.setAttribute('aria-hidden','true');
      drag.ghost.tabIndex = -1;
      drag.ghost.style.width = item.offsetWidth+'px';
      document.body.append(drag.ghost);
    }
    drag.ghost.style.left = e.clientX+'px';
    drag.ghost.style.top = e.clientY+'px';
    drag.target?.classList.remove('drop-target');
    drag.target = document.elementFromPoint(e.clientX,e.clientY)?.closest('#hand .card');
    drag.target?.classList.add('drop-target');
  });
  $('hand').addEventListener('pointerup',e=>{
    if (!drag || drag.id !== e.pointerId) return;
    const {item,ghost} = drag;
    if (ghost) {
      // A fast touch can finish a card beyond the last delivered pointermove.
      const target = document.elementFromPoint(e.clientX,e.clientY)?.closest('#hand .card');
      item.addEventListener('click', prevent, {capture:true,once:true});
      function prevent(ev) { ev.stopImmediatePropagation(); }
      setTimeout(()=>item.removeEventListener('click',prevent,true),100);
      const cards = [...$('hand').children];
      if (target) reorder(cards.indexOf(item),cards.indexOf(target));
    }
    cancelDrag();
  });
  for (const type of ['pointercancel','lostpointercapture']) $('hand').addEventListener(type,cancelDrag);
  window.addEventListener('blur',cancelDrag);
  function populateDialog() {
    const content = $('dialog-content');
    content.replaceChildren();
    $('dialog-actions').replaceChildren();
    if (dialogMode==='pause') {
      $('dialog-title').textContent=t('pause');
      para(content,t('round',{n:state.round})+' · '+state.scores.join(' – '));
      addDialogAction('continue',closeDialog,true);
    } else if (dialogMode==='study') analyzeDialog(content);
    else if (dialogMode==='club') menu(content);
    else if (dialogMode==='archive') archive(content);
    else if (dialogMode==='replay') reviewDialog(content);
    else if (dialogMode==='drill') drillDialog(content);
    else if (dialogMode==='declare') declareDialog(content);
    else if (dialogMode==='school') school(content);
    else if (dialogMode==='lesson') lessonDialog(content);
    else if (dialogMode === 'help') {
      $('dialog-title').textContent = t('rulesTitle');
      content.append(node('p', '', t('rulesIntro')));
      const example = document.createElement('div');
      example.className = 'deck-example';
      example.setAttribute('aria-hidden', 'true');
      example.innerHTML = '<b>3<i class="ink-pip" data-suit="♥"></i></b><b>4<i class="ink-pip" data-suit="♥"></i></b><b>5<i class="ink-pip" data-suit="♥"></i></b><em>·</em><b>7<i class="ink-pip" data-suit="♣"></i></b><b>7<i class="ink-pip" data-suit="♥"></i></b><b>7<i class="ink-pip" data-suit="♠"></i></b>';
      content.append(example);
      const list = node('ol');
      for (let n = 1; n <= 7; n++) list.append(node('li', '', t('rule' + n)));
      content.append(list);
      para(content,t('manualGuide'),'flag');
      para(content,t('cupRules'));
      addDialogAction('school',()=>openDialog('school'));
      addDialogAction('continue', closeDialog, true);
    } else if (dialogMode === 'new') {
      $('dialog-title').textContent = t('newTitle');
      content.append(node('p', '', t(slot?'cup':'classic')+' · '+t('newCopy')));
      addDialogAction('cancel', closeDialog);
      addDialogAction('restart', ()=>switchGame(slot,true), true);
    } else if (dialogMode === 'result') {
      const result = state.result;
      const resultKeys = { gin: 'resultGin', knock: 'resultKnock', undercut: 'resultUndercut', draw: 'resultDraw' };
      $('dialog-title').textContent = t(state.phase === 'matchOver' ? result.winner === 0 ? 'youWin' : 'aiWin' : resultKeys[result.kind]);
      if (result.kind === 'draw') content.append(node('p', '', t('drawCopy')));
      else {
        const score = node('div', 'result-score');
        score.append(node('strong', '', '+' + result.points));
        const detail = node('div');
        detail.append(node('p', '', t('winnerPoints', { who: who(result.winner), n: result.points })));
        detail.append(node('p', 'result-detail', t(result.kind + 'Math', { d: result.defender.points, k: result.knocker.points, n: result.points })));
        score.append(detail);
        if (state.phase==='matchOver') {
          const badge=node('div','finish-friend '+(result.winner===0?'salute':'smile'));
          badge.setAttribute('aria-hidden','true');
          const art=$('portrait').firstElementChild.cloneNode(true);
          art.querySelector('defs').remove();
          if(level()!==2) art.querySelector('.specs').remove();
          badge.append(art);
          score.append(badge);
        }
        content.append(score);
      }
      if (slot) para(content,t('cupGoal')+'  ·  '+wins(state).join(' – '),'flag');
      const totals = node('div', 'result-total');
      totals.append(node('span', '', who(0) + '  ' + state.scores[0]), node('span', '', who(1) + '  ' + state.scores[1]));
      content.append(totals);
      for (let index = 0; index < 2; index++) {
        const knocker = result.kind !== 'draw' && index === result.knockerIndex;
        const analysis = result.kind === 'draw' ? E.analyze(state.hands[index]) : knocker ? result.knocker : result.defender;
        content.append(resultHand(index, analysis, knocker));
      }
      if (result.kind !== 'draw') content.append(node('p', 'result-detail', result.defender.layoffs.length ? t('laidOff', { cards: result.defender.layoffs.map(item => shortCard(item.card)).join(' · ') }) : t('noLayoff')));
      explanation(content,result,state.hands[1-result.knockerIndex]);
      const history = node('details');
      history.append(node('summary', '', t('roundHistory')));
      const table = node('table', 'history-table');
      const head = node('tr');
      ['historyRound', 'historyWinner', 'historyPoints'].forEach(key => head.append(node('th', '', t(key))));
      const thead = node('thead');
      thead.append(head);
      const tbody = node('tbody');
      state.history.forEach(item => {
        const row = node('tr');
        [item.round, item.winner === null ? t('noWinner') : who(item.winner), item.points].forEach(text => row.append(node('td', '', text)));
        tbody.append(row);
      });
      table.append(thead, tbody);
      history.append(table);
      content.append(history);
      addDialogAction('review',()=>startReview(state.round));
      addDialogAction(state.phase === 'matchOver' ? 'playAgain' : 'nextRound', () => {
        if (state.phase === 'matchOver') switchGame(slot,true);
        else {
          match.play({ type: 'nextRound' });
          sorted().cards=[];
          if (sorted().mode===3) sorted().mode=0;
          save();
          selected = null;
          notice = null;
          closeDialog();
          render();
          schedule();
        }
      }, true);
    }
    I.apply($('dialog'));
  }

  function openDialog(mode) {
    stopTimer();
    dialogMode = mode;
    populateDialog();
    if (!$('dialog').open) $('dialog').showModal();
    $('dialog').scrollTop = 0;
    $('dialog-content').scrollTop = 0;
    if (mode==='lesson' && answer!==null) $('dialog-content').querySelector('[role=status]')?.scrollIntoView({block:'nearest'});
  }

  $('stock').addEventListener('click', () => { if (!$('stock').disabled) perform({ type: 'draw', source: 'stock' }); });
  $('discard-pile').addEventListener('click', () => { if (!$('discard-pile').disabled) perform({ type: 'draw', source: 'discard' }); });
  $('primary').addEventListener('click', () => {
    if (ended()) openDialog('result');
    else if (human() && state.phase === 'opening') perform({ type: 'pass' });
    else if (human() && state.phase === 'draw') perform({ type: 'draw', source: 'stock' });
    else if (human() && state.phase === 'discard' && selected !== null && selected !== state.forbidden) perform({ type: 'discard', card: selected });
  });
  $('knock').addEventListener('click', () => { if (!$('knock').disabled) { draft=0; openDialog('declare'); } });
  $('sort').addEventListener('click', () => {
    const sortMode=sorted().mode=sorted().mode===3 ? 0 : (sorted().mode+1)%3;
    save();
    notice = { key: ['sortMelds', 'sortSuits', 'sortRanks'][sortMode] };
    render();
  });
  $('hint').addEventListener('click', () => {
    if (!human()) return;
    const action = E.chooseAction(state);
    if (action.type === 'discard') {
      selected = action.card;
      notice = { key: 'hintDiscard', values: { card: shortCard(selected), n: handAnalysis().points } };
    } else notice = { key: action.type === 'pass' ? 'hintPass' : action.source === 'discard' ? 'hintTake' : 'hintStock' };
    render();
  });
  $('club').addEventListener('click',()=>openDialog('club'));
  $('study').addEventListener('click',()=>openDialog(ended()?'archive':'study'));
  $('pause').addEventListener('click',()=>openDialog('pause'));
  $('help').addEventListener('click', () => openDialog('help'));
  $('new-game').addEventListener('click', () => openDialog('new'));
  $('close-dialog').addEventListener('click', closeDialog);
  $('dialog').addEventListener('close', () => { if (!$('dialog').open) {dialogMode = null; schedule();} });
  $('hand').addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const buttons = [...$('hand').querySelectorAll('button:not(:disabled)')];
    if (!buttons.length) return;
    event.preventDefault();
    let index = buttons.indexOf(document.activeElement);
    const old=index;
    if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = buttons.length - 1;
    else index = (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
    if (event.shiftKey) reorder(old,index);
    else buttons[index].focus();
  });
  document.addEventListener('visibilitychange', ()=>{if(document.hidden) cancelDrag();schedule();});
  window.addEventListener('resize',cancelDrag);
  window.addEventListener('pagehide', stopTimer);
  window.addEventListener('pageshow', schedule);
  window.addEventListener('boopland:languagechange', () => { render(); if ($('dialog').open) populateDialog(); });
  save();
  render();
  if (ended()) openDialog('result');
  else schedule();
})();
