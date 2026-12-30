(() => {
  'use strict';
  // The shared loader owns error reporting and retry if a required file is missing.
  const E = window.InkPoker, I = window.BooplandI18n;
  if (!E || !I || !window.InkSession || !window.InkUI || !window.InkShop || !window.InkTranslations) return;
  const {$, t, number, multiplier, short, red, label, level, base, el, div, span, para, button,
    describe, icon, stamp, card, mini, tabs, deckGrid, dialogs} = window.InkUI;
  const session = InkSession.open({
    getItem: key => (window.BooplandStorage ?? localStorage).getItem(key),
    setItem: (key,value) => (window.BooplandStorage ?? localStorage).setItem(key,value)
  });
  const sheets = dialogs();
  const store = InkShop(session, sheets, render, details);
  const stages = ['i-sun','s-sprout','i-rain','i-tree','i-star','i-ticket','i-book','i-seal'];
  const text = (id, value) => $(id).textContent = value;
  const closeButton = () => button(t('close'), sheets.close, 'primary');
  const stageLabel = () => [t('chapter',{n:session.state.stage + 1}), t('round',{n:session.state.round + 1})].join(' · ');

  function progress(s, p) {
    const goal = E.target(s);
    const width = n => Math.min(100, 100 * n / goal) + '%';
    $('chapterArt').replaceChildren(icon(stages[s.stage]));
    text('chapter',t('chapter',{n:s.stage+1}));
    text('round',t('round',{n:s.round+1}));
    text('stageName',t('stage' + s.stage));
    text('score',number(s.score));
    text('target',number(goal));
    $('score').parentElement.classList.toggle('long', number(s.score).length + number(goal).length > 11);
    $('progress').style.width = width(s.score);
    $('projection').style.width = width(s.score + (p.ok ? p.score : 0));
    text('hands',s.handsLeft);
    text('discards',s.discardsLeft);
    text('money',number(s.money));
    text('deckCount',s.draw.length + ' / ' + s.deck.length);
    describe($('deck'),t('deckCount',{n:s.draw.length,total:s.deck.length}));
    const boss = E.boss(s);
    text('challengeTag', boss !== 'none' ? t('boss_' + boss) : '');
    $('challengeTag').hidden = boss === 'none';
    $('route').title = t('route') + ' · ' + (s.stage * 3 + s.round + 1) + ' / 24';
  }

  function rack(s, p) {
    text('stampCount', s.stamps.length + ' / 6');
    const slots = s.stamps.map(id => {
      const index = p.ok ? p.trace.findIndex(row => row.key === 'stamp' && row.values.id === id) : -1;
      const effect = index < 0 ? null : p.trace[index].values;
      const tile = button(stamp(id), store.rack, 'stamp');
      tile.dataset.stamp = id;
      const name = t('stamp_' + id);
      describe(tile, name + ' · ' + t('desc_' + id));
      const copy = span('stamp-name', name);
      if (effect?.active) {
        tile.classList.add('active');
        const product = ['press','prism','velvet','folio','patience','binding'].includes(id);
        const delta = product ? '×' + number(p.trace[index].mult / p.trace[index - 1].mult)
          : '+' + number(effect.chipDelta || effect.multDelta);
        copy.append(el('small','',delta));
      } else if (effect) tile.classList.add('idle');
      tile.append(copy);
      return tile;
    });
    while (slots.length < 6) slots.push(span('empty', slots.length + 1));
    $('stampbar').replaceChildren(...slots);
  }

  function renderProof(s, p, ids, warning) {
    const last = !ids.length && s.last;
    const result = p.ok ? p : last;
    const name = p.ok ? level(p.type,p.level) : t(E.boss(s) === 'full' ? 'fiveOnly' : 'selectHint');
    text('handType', name);
    const proof = E.cardsFor(s,ids).map(c => {
      const tile = mini(short(c),red(c),() => toggle(c.id));
      if (p.ok && !p.scoring.includes(c.id)) tile.classList.add('unused');
      return describe(tile, t('clear') + ' · ' + label(c));
    });
    while (proof.length < 5) proof.push(span('proof-slot',''));
    $('proofCards').replaceChildren(...proof);
    text('chips',result ? number(result.chips) : '—');
    text('mult',result ? multiplier(result.mult) : '—');
    text('forecast',result ? number(result.score) : '0');
    text('resultLabel',t(last ? 'previous' : 'proofScore'));
    $('details').disabled = !result;
    $('details').setAttribute('aria-label', t('details') + ' · ' + $('details').textContent.trim());
    $('details').classList.toggle('big', result && (number(result.score).length > 6 || multiplier(result.mult).length > 5));
    const left = E.target(s) - s.score - (p.ok ? p.score : 0);
    const extra = p.ok && p.scoring.length < ids.length;
    let note = '';
    if (p.ok) note = (extra ? t('extra') + ' · ' : '') + (left > 0 ? t('remaining',{n:number(left)}) : t('enough'));
    else if (last) note = t('hand_' + last.type) + '  +' + number(last.score) + ' · ' + t('remaining',{n:number(left)});
    else if (E.boss(s) === 'none') note = t('remaining',{n:number(left)});
    if (s.phase !== 'play') note = t(s.phase === 'shop' ? 'complete' : s.phase === 'won' ? 'winTitle' : 'lossTitle');
    $('challengeTag').classList.toggle('secondary', !!(note || warning || session.notice));
    text('message', warning || (session.notice === 'savedError' ? t('savedError') : note));
    $('message').classList.toggle('ready',p.ok && left <= 0);
    $('message').classList.toggle('warn', !!warning || extra);
  }

  function renderHand(s, p, ids) {
    const hand = $('hand');
    const previous = new Map([...hand.children].map(item => [item.dataset.card,item]));
    const cards = session.hand.map(c => {
      const selected = ids.includes(c.id);
      const scoring = p.ok && p.scoring.includes(c.id);
      // A card keeps its ID after workshop edits. Only reuse a matching printed face.
      const printed = short(c) + c.mark;
      const single = ['faces','faded'].includes(E.boss(s)) && E.preview(s,[c.id]);
      const points = single?.trace?.find(x => x.key === 'card')?.values.points ?? E.cardValue(c);
      let item = previous.get(c.id);
      if (item?.dataset.print !== printed) {
        item = card(c, () => toggle(c.id), points);
        item.dataset.print = printed;
        item.classList.add('dealt');
        item.onanimationend = () => item.classList.remove('dealt');
      }
      item.querySelector('.card-value').textContent = '+' + points;
      item.classList.toggle('selected', selected);
      item.classList.toggle('scoring', scoring);
      item.classList.toggle('unused', selected && p.ok && !scoring);
      item.setAttribute('aria-pressed', String(selected));
      item.disabled = s.phase !== 'play';
      describe(item, label(c) + (selected && p.ok ? ' · ' + t(scoring ? 'scoringLabel' : 'notScored') : ''));
      return item;
    });
    if (cards.length !== previous.size || cards.some((item,i) => item !== hand.children[i])) hand.replaceChildren(...cards);
    hand.style.setProperty('--count', Math.max(cards.length,1));
  }
  function render(warning = '') {
    const s = session.state, ids = session.selected, p = session.proof;
    const active = document.activeElement;
    document.title = t('title');
    progress(s,p);
    rack(s,p);
    renderProof(s,p,ids,warning);
    renderHand(s,p,ids);
    $('sort').querySelector('span').textContent = t(session.bySuit ? 'byRank' : 'bySuit');
    describe($('sort'),$('sort').textContent);
    $('sort').disabled = s.phase !== 'play';
    $('play').querySelector('span').textContent = t(s.phase === 'play' ? 'play' : s.phase === 'shop' ? 'shopTitle' : 'details');
    $('play').querySelector('b').textContent = s.phase === 'play' ? s.handsLeft : '';
    $('discard').querySelector('b').textContent = s.discardsLeft;
    $('play').disabled = s.phase === 'play' && !p.ok;
    $('discard').disabled = s.phase !== 'play' || !ids.length || !s.discardsLeft || !s.draw.length;
    $('hint').replaceChildren(icon(ids.length ? 'i-clear' : 'i-book'), span('',t(ids.length ? 'clear' : 'hint')));
    describe($('hint'),$('hint').textContent);
    if (active.dataset.stamp) $('stampbar').querySelector('[data-stamp="' + active.dataset.stamp + '"]')?.focus({preventScroll:true});
  }

  function toggle(id) { render(session.toggle(id) ? '' : t('select')); }
  function resume() {
    const phase = session.state.phase;
    if (phase === 'shop') store.shop();
    else if (phase !== 'play') ending();
  }
  function turn(action, keep = []) {
    if (session.state.phase !== 'play') return resume();
    const result = session.commit(action,session.selected);
    if (!result.ok) return render(t(result.error));
    if (session.state.phase==='play') for(const id of keep)session.toggle(id);
    render();
    if (action === E.play && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('score').animate([{transform:'scale(1.19)',color:'#bb542d'},{transform:'scale(1)'}],{duration:420});
    }
    resume();
  }

  function welcome() {
    const saved = session.saved;
    sheets.open('welcome', () => {
      const s = session.state;
      const art = el('img','welcome-art');
      art.src = './cover-art-v2.webp';
      art.alt = '';
      const steps = div('steps');
      if (saved) {
        steps.append(el('b','',t('stage' + s.stage) + ' · ' + stageLabel()),
          para(t(s.phase === 'play' ? 'score' : s.phase === 'shop' ? 'shopTitle' : s.phase === 'won' ? 'winTitle' : 'lossTitle')
            + '   ' + number(s.score) + ' / ' + number(E.target(s))),para(t('savedRun'),'fine'));
      } else {
        for (const [key,glyph] of [['first','i-cards'],['second','i-seal'],['third','i-shop']]) {
          steps.append(div('step',icon(glyph),span('',t(key,{n:number(E.target(s))}))));
        }
      }
      if (session.notice) steps.append(para(t(session.notice),'warning'));
      const go = button(t(saved ? 'continue' : 'start'), () => {
        if (!saved) session.save();
        sheets.exit();
        render();
        resume();
      },'primary');
      go.append(icon('i-next'));
      const artPage = div('art-page', art, span('art-caption',t('help1Title')));
      const page = div('cover-copy',div('flourish',icon('i-seal')),el('h2','',t('title')),steps);
      return {title:t('title'),nodes:[artPage,page],actions:[button(t('guide'),guide,'guide-link'),go],locked:true};
    });
  }
  function guide() {
    sheets.open('guide', () => {
      const nodes = [];
      const pic = el('img','sample');
      pic.src = './study.webp';
      pic.alt = '';
      nodes.push(pic);
      for (let i=1; i<=4; i++) {
        nodes.push(el('h3','',t('help' + i + 'Title')),para(t('help' + i)));
        if (i === 2) nodes.push(para(t('selection') + ' ' + t('change'),'tip'));
      }
      nodes.push(para(t('sequenceTip'),'fine'),para(t('traceOrder'),'fine'),para(t('autosave'),'fine'));
      return {title:t('guide'),nodes,actions:[button(t('hint'),() => journal()),closeButton()]};
    });
  }
  function restart() {
    let seed = session.state.seed;
    sheets.open('new', () => {
      const input = el('input');
      input.id = 'seedInput';
      input.value = seed;
      input.maxLength = 40;
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.setAttribute('aria-label',t('seed'));
      input.oninput = () => seed = input.value;
      const random = describe(button(icon('i-dice'), () => {
        input.value = seed = 'INK-' + crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase();
      }), t('random'));
      const go = button(t('restart'),() => {
        session.restart(input.value);
        $('hand').replaceChildren();
        render();
        sheets.exit();
      },'primary');
      return {title:t('restartTitle'),nodes:[para(t('restartText')),el('h3','',t('seed')),
        div('seed-entry',input,random),para(t('seedHint'),'fine')], actions:[button(t('close'),sheets.close),go]};
    });
  }

  const canPlan=s=>s.phase==='play' && s.handsLeft>=2 && s.hand.length>=2 && E.boss(s)!=='full';
  function planSheet() {
    const hands=[session.selected,[]];
    let active=1;
    sheets.open('sequence',()=>{
      const s=session.state;
      const check=InkSession.planHands(s,...hands);
      const blocks=div('lineup');
      const shown=[check.first,check.second||E.preview(s,hands[1])];
      hands.forEach((ids,i)=>{
        const p=shown[i];
        const action=button('',()=>{active=i;sheets.refresh();},'assignment');
        action.id='hand-side-'+i;
        action.setAttribute('aria-pressed',String(i===active));
        const title=el('b','', (i?'B':'A')+' · '+(p.ok?t('hand_'+p.type):t('selectHint')));
        const score=span('',p.ok && (!i || check.second)?number(p.score):'—');
        const tags=div('sequence-tags');
        for(const c of E.cardsFor(s,ids))tags.append(mini(short(c),red(c)));
        action.append(title,score,tags);
        blocks.append(action);
      });
      const reverse=button('A ⇄ B',()=>{hands.reverse();active=1-active;sheets.refresh();});
      reverse.id='reverse-hands';blocks.append(reverse);
      const rack=div('sequence-deck');
      for(const c of session.hand){
        const side=hands.findIndex(ids=>ids.includes(c.id));
        const mark=side<0?'':side?'B':'A';
        const tile=button('',()=>{
          if(side!==active && hands[active].length===5)return;
          if(side>=0)hands[side].splice(hands[side].indexOf(c.id),1);
          if(side!==active)hands[active].push(c.id);
          sheets.refresh();
        },'plan-tile');
        tile.dataset.card=c.id;
        tile.setAttribute('aria-pressed',String(side===active));
        describe(tile,mark+' '+label(c));
        tile.append(mini(short(c),red(c)),span('',mark||'·'));
        rack.append(tile);
      }
      const nodes=[para(t('assignHands'),'fine'),blocks,rack];
      const preview=check.total??(check.first?.ok?s.score+check.first.score:s.score);
      const order=check.second?.ok?'A + B':check.first?.ok?'A':'—';
      const balance=preview>=E.target(s)?'✓ '+order:t('remaining',{n:number(E.target(s)-preview)});
      nodes.push(div('summary',el('strong','',t('proofScore')+' · '+number(preview)+' / '+number(E.target(s))),
        span('',balance)));
      if(check.draws)nodes.push(para(t('sequenceOdds',{n:check.draws,p:number(check.probability*100)})+' · '+check.better+'/'+check.count,'fine'));
      const go=button('A · '+t('play'),()=>{
        if(!check.second?.ok&&!check.done)return;
        session.clear();
        for(const id of hands[0])session.toggle(id);
        sheets.exit();
        turn(E.play,hands[1]);
      },'primary',!check.second?.ok&&!check.done);
      go.id='print-first';
      return {title:t('sequence'),nodes,actions:[go]};
    });
  }
  function details() {
    sheets.open('details', () => {
      const current = session.proof, p = current.ok ? current : session.state.last;
      const sum = div('summary',el('strong','',level(p.type,p.level)),
        el('b','', number(p.chips) + ' × ' + multiplier(p.mult) + ' = ' + number(p.score)));
      const trace = div('trace');
      for (const row of p.trace) {
        const v = row.values;
        let name;
        if (row.key === 'base') name = t('baseLine',{hand:t('hand_' + v.type),n:v.level});
        else if (row.key === 'boss') name = t('boss_' + v.boss);
        else if (row.key === 'stamp') name = t('stamp_' + v.id) + (v.active ? '' : ' · ' + t('inactive'));
        else name = t('cardLine',{card:short(v),mark:t(row.key === 'glass' ? 'glass' : v.mark || 'plain')});
        trace.append(div('trace-row',span('',name),el('b','',number(row.chips) + ' × ' + multiplier(row.mult))));
      }
      const nodes=[sum,trace,para(t('traceOrder'),'fine'),para(t('precisionNote'),'fine')];
      if(current.ok && canPlan(session.state)){
        const b=button('A → B · '+t('sequence'),planSheet);
        b.id='plan-sequence';
        nodes.splice(1,0,b);
      }
      return {title:t('details'),nodes,actions:[closeButton()]};
    });
  }
  const examples = {
    high:'A♠', pair:'7♠ 7♥', twoPair:'7♣ 7♥ 4♠ 4♦', three:'7♠ 7♥ 7♦',
    straight:'5♣ 6♥ 7♠ 8♦ 9♠', flush:'2♥ 4♥ 7♥ 8♥ K♥', fullHouse:'7♠ 7♥ 7♦ 4♠ 4♥',
    four:'7♠ 7♥ 7♣ 7♦', straightFlush:'5♣ 6♣ 7♣ 8♣ 9♣', five:'7♠ 7♥ 7♣ 7♦ 7♠',
    flushHouse:'7♥ 7♥ 7♥ 4♥ 4♥', flushFive:'7♥ 7♥ 7♥ 7♥ 7♥'
  };
  function journal(tab = 'hint') {
    let draw = false;
    sheets.open('journal', () => {
      const s = session.state;
      const keys = ['hint','stamps','deck','route'];
      const nav = tabs(keys.map(k => [k,t(k)]),tab,key => {tab = key; sheets.refresh(true);});
      const hands = div('hand-list');
      for (const type of E.HANDS) {
        const lv = s.levels[type], example = div('example');
        for (const name of examples[type].split(' ')) example.append(mini(name,/[♥♦]/.test(name)));
        hands.append(div('rule',div('copy',el('b','',level(type,lv)),para(t('rule_' + type))),example,el('strong','',base(type,lv))));
      }
      hands.append(para(t('lessonText'),'fine'));
      const stamps = div('stamp-list');
      for (const {id} of E.STAMPS) stamps.append(div('stamp-detail',stamp(id),
        div('copy',el('b','',t('stamp_' + id)),para(t('desc_' + id)))));
      const pack = div('pack',el('h3','',t('deckCount',{n:s.draw.length,total:s.deck.length})));
      if (tab === 'deck') {
        pack.append(tabs([['all',t('all')],['draw',t('available')]],draw ? 'draw' : 'all',
          key => {draw = key === 'draw'; sheets.refresh(true);}),
          deckGrid(draw ? E.cardsFor(s,s.draw) : s.deck));
      }
      const route = div('route',para(t('bossInfo'),'fine'));
      stages.forEach((glyph,stage) => {
        const goals = div('goals');
        for (let round = 0; round < 3; round++) {
          const i = stage * 3 + round;
          goals.append(span(i < s.wins ? 'past' : i === s.wins ? 'now' : '', number(E.target({stage,round}))));
        }
        route.append(div('itinerary',icon(glyph),div('copy',el('b','', (stage+1) + ' · ' + t('stage' + stage)),
          para(t('boss_' + E.boss({stage,round:2})))),goals));
      });
      route.append(para(t('seed') + ' · ' + s.seed,'tip'),para(t(session.notice || 'autosave'),'fine'));
      const pages = [hands,stamps,pack,route];
      pages.forEach((page,i) => page.hidden = tab !== keys[i]);
      return {title:t('collection'),nodes:[nav,...pages],actions:[closeButton()]};
    });
  }
  function ending() {
    sheets.open('ending', () => {
      const s = session.state, won = s.phase === 'won';
      const seal = div('final-seal',icon(won ? 'i-seal' : 's-vault'));
      const result = div('result-sheet',seal,el('strong','',s.wins + ' / 24'),
        para(t(won ? 'winText' : 'lossText',{score:number(s.score),target:number(E.target(s))})),
        para(t('resultSummary',{n:s.wins,score:number(s.totalScore)}),'tip'),
        para(t('seed') + ' · ' + s.seed,'fine'));
      return {title:t(won ? 'winTitle' : 'lossTitle'),nodes:[result],
        actions:[button(t('collection'),() => journal('route')),button(t('restart'),restart,'primary')]};
    });
  }
  $('route').onclick = () => journal('route');
  $('rack').onclick = store.rack;
  $('deck').onclick = () => journal('deck');
  $('book').onclick = () => journal();
  $('guide').onclick = guide;
  $('new').onclick = restart;
  $('details').onclick = details;
  $('play').onclick = () => turn(E.play);
  $('discard').onclick = () => turn(E.discard);
  $('sort').onclick = () => { session.sort(); render(); };
  $('hint').onclick = () => {
    if (!session.selected.length) return journal();
    session.clear();
    render();
  };
  window.addEventListener('keydown',event => {
    if (sheets.active || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (event.key === 'Escape') {session.clear(); render();}
    else if (/^[1-8]$/.test(event.key)) $('hand').children[Number(event.key) - 1]?.click();
    else if (event.key === 'Enter' && (event.target === document.body || event.target.matches('.shell'))) {
      event.preventDefault();
      $('play').click();
    }
  });
  window.addEventListener('boopland:languagechange',() => { render(); sheets.refresh(); });
  render();
  welcome();
})();
