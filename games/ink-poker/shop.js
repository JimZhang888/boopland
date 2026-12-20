window.InkShop = function (session, sheets, redraw, details) {
  'use strict';
  const E = window.InkPoker;
  const {$, t, number, suits, short, level, base, el, div, span, para, button, describe, icon,
    stamp, deckGrid, label, tabs} = window.InkUI;
  let lesson = 'pair', error = '';
  const heading = (key, glyph) => el('h3', '', icon(glyph), t(key));
  function status() {
    const box = para(error ? t(error) : '', 'shop-error');
    box.id = 'shopError';
    box.setAttribute('role','status');
    return box;
  }
  function run(action, ...args) {
    const result = session.commit(action, ...args);
    error = result.error || '';
    if (result.ok) redraw();
    if (action === E.next && result.ok) sheets.exit();
    else sheets.refresh();
  }
  function select(id, name, options, value, change) {
    const control = el('select');
    control.id = id;
    control.setAttribute('aria-label', t(name));
    for (const [key, text] of options) control.add(new Option(text, key));
    control.value = value;
    control.onchange = () => change(control.value);
    return control;
  }
  function owned(sell) {
    const s = session.state;
    const list = div('stamp-list');
    s.stamps.forEach((id, i) => {
      const tools = div('tools');
      for (const dir of [-1, 1]) {
        const left = dir < 0;
        const move = button(left ? '←' : '→', () => run(E.moveStamp, id, dir), '',
          i + dir < 0 || i + dir >= s.stamps.length);
        describe(move, t('stamp_' + id) + ' · ' + t(left ? 'moveLeft' : 'moveRight'));
        move.dataset[left ? 'left' : 'right'] = id;
        tools.append(move);
      }
      if (sell) {
        const sale = button(t('sell', {n:Math.floor(E.STAMP_MAP[id].price / 2)}), () => run(E.sell, id), 'sell');
        sale.dataset.sell = id;
        tools.append(sale);
      }
      list.append(div('stamp-detail', stamp(id),
        div('copy', el('b', '', (i + 1) + ' · ' + t('stamp_' + id)), para(t('desc_' + id))), tools));
    });
    return list;
  }
  function rack() {
    error = '';
    sheets.open('stamps', () => {
      const p = session.proof;
      const intro = div('summary', el('strong','', t('stampsTitle') + '  ' + session.state.stamps.length + ' / 6'));
      if (p.ok) intro.append(el('b','',t('proofScore') + '  ' + number(p.score)));
      return {title:t('stampsTitle'), nodes:[intro, para(t('stampOrder')), para(t('reorder'), 'fine'),
        status(), session.state.stamps.length ? owned(false) : para(t('emptyStamps'))],
        actions:[button(t('close'), sheets.close, 'primary')]};
    });
  }
  function offers(s) {
    const row = div('offers');
    s.shop.offers.forEach(({id,sold}, index) => {
      const price = E.STAMP_MAP[id].price;
      const item = el('article', 'offer' + (sold ? ' sold' : ''));
      const buy = button(t(sold ? 'sold' : 'buy', {n:price}), () => run(E.buyStamp,index),
        '', sold || s.money < price || s.stamps.length >= 6);
      buy.dataset.buy = index;
      item.append(stamp(id), div('copy', el('b','',t('stamp_' + id)), para(t('desc_' + id))), buy);
      row.append(item);
    });
    const cost = 2 + s.shop.rerolls;
    const reroll = button(t('reroll',{n:cost}), () => run(E.reroll), 'reroll', s.money < cost || s.shop.rerolls >= 1000);
    reroll.dataset.action = 'reroll';
    const section = div('stock',div('line',heading('stamps','i-seal'),reroll),row);
    section.id = 'stock';
    if (s.stamps.length === 6) section.append(para(t('fullStamps'),'warning'));
    return section;
  }
  function lessons(s) {
    const selector = select('lessonSelect','lessonTitle',E.HANDS.map(h => [h,level(h,s.levels[h])]),
      lesson, value => { lesson = value; update(); });
    const study = button('', () => run(E.lesson,lesson));
    study.id = 'study';
    const comparison = div('comparison');
    function update() {
      const lv = s.levels[lesson], cost = E.lessonPrice(s,lesson);
      comparison.replaceChildren(span('',base(lesson,lv)));
      if (lv < 20) comparison.append(icon('i-next'),el('b','',base(lesson,lv + 1)));
      study.textContent = lv >= 20 ? t('maxLevel') : t('upgrade',{n:cost});
      study.disabled = lv >= 20 || s.money < cost;
    }
    update();
    const work = button(t('workbench') + ' →', workbench, 'work-link');
    work.id = 'workbench';
    const section = div('lessons',heading('lessonTitle','i-book'),selector,comparison,study,work);
    section.id = 'lessons';
    return section;
  }
  function shop() {
    error = '';
    lesson = 'pair';
    sheets.open('shop', () => {
      const s = session.state;
      const next = {stage:s.stage + Number(s.round === 2),round:(s.round + 1) % 3};
      const advance = button(t('next'), () => run(E.next), 'primary');
      advance.id = 'nextTrial';
      const receipt = button(t('complete') + '  ' + number(s.score) + ' / ' + number(E.target(s)),details,'receipt');
      receipt.append(icon('i-info'));
      const money = div('summary',receipt,span('reward',t('reward',{n:s.reward})),
        el('strong','',icon('i-money'),t('wallet',{n:number(s.money)})));
      const rack = div('stock-rack',div('line',heading('stampsTitle','i-seal'),el('b','',s.stamps.length + ' / 6')),
        para(t('reorder'),'fine'),owned(true));
      rack.id = 'stockRack';
      const jumps = div('jumps');
      for (const [id,key] of [['stock','stamps'],['lessons','lessonTitle'],['stockRack','stampsTitle']]) {
        const jump = button(t(key), () => {
          const body = $('modalBody');
          body.scrollTop += $(id).getBoundingClientRect().top - jumps.getBoundingClientRect().bottom;
        });
        jumps.append(jump);
      }
      const goal = span('next-goal',t('nextGoal') + '  ' + number(E.target(next)));
      if (next.round === 2) goal.title = t('boss_' + E.boss(next));
      const parts = [money, jumps, status(), div('market',offers(s),lessons(s)),rack];
      if (next.round === 2) parts.push(para(t('boss_' + E.boss(next)),'warning'));
      return {title:t('shopTitle'),nodes:parts,actions:[goal,advance]};
    });
  }

  function workbench() {
    let chosen = null, action = 'etch', suit = 'H', filter = 'all', done = '';
    sheets.open('workbench', () => {
      const s = session.state;
      const money = div('summary',el('strong','',t('wallet',{n:s.money})),
        span('',t('editLeft',{n:4 - s.shop.edits})));
      const apply = button('', () => {
        const result = session.commit(E.editCard,chosen,action,suit);
        if (result.ok) {
          if (action === 'remove') chosen = null;
          if (action === 'suit' && filter !== 'all') filter = suit;
          done = 'changed';
          redraw();
        } else done = result.error;
        sheets.refresh();
      }, 'primary');
      apply.id = 'applyEdit';
      const change = select('editSelect','workbench',
        Object.entries(E.EDIT_COSTS).map(([key,cost]) => [key,t(key) + ' · ' + cost]),
        action, v => {action = v; done = ''; update();});
      const suitsMenu = select('suitSelect','chooseSuit',E.SUITS.map(k => [k,suits[k] + ' ' + t('suit_' + k)]),
        suit, v => {suit = v; done = ''; update();});
      const preview = div('edit-preview');
      preview.setAttribute('role','status');
      const options = tabs([['all',t('all')],...E.SUITS.map(k => [k,suits[k]])], filter,
        key => {filter = key; chosen = null; done = ''; sheets.refresh(true);});
      function update() {
        const before = s.deck.find(c => c.id === chosen);
        // Use the engine on a copy so preview, price and constraints cannot diverge.
        const after = E.clone(s);
        const result = before && E.editCard(after, chosen, action, suit);
        suitsMenu.hidden = action !== 'suit';
        apply.textContent = t('apply',{n:E.EDIT_COSTS[action]});
        apply.disabled = !result?.ok;
        preview.replaceChildren();
        if (done) preview.append(el('b','',t(done)));
        if (s.shop.edits >= 4) preview.append(span('', t('editLimit')));
        else if (!before) preview.append(span('', t('chooseCard')));
        else if (result.ok) {
          const target = after.deck.find(c => c.id === chosen);
          const outcome = action === 'copy' ? short(before) + ' × 2' :
            !target ? t('remove') : short(target) + (target.mark !== 'plain' ? ' · ' + t(target.mark) : '');
          preview.append(span('',short(before)),icon('i-next'),span('',outcome));
          preview.title = label(before);
        } else if (!done || result.error !== 'sameMark') {
          preview.append(span('warning', action === 'suit' && suit === before.suit ? t('chooseSuit') : t(result.error)));
        }
      }
      update();
      const deck = deckGrid(s.deck.filter(c => filter === 'all' || c.suit === filter), id => {
        chosen = id;
        done = '';
        sheets.refresh();
      },chosen);
      return {title:t('workbench'),nodes:[money,div('work-controls',div('edit-fields',change,suitsMenu),preview,options),
        deck,para(t('workbenchText'),'fine'),para(t('finishNote'),'fine')],
        actions:[button(t('shopTitle'),sheets.close),apply]};
    });
  }
  return {shop, rack};
};
