/* Small shared DOM vocabulary for the table, journal and shop. */
window.InkUI = (() => {
  'use strict';
  const I = window.BooplandI18n, E = window.InkPoker;
  const $ = id => document.getElementById(id);
  const t = (key, values) => I.t('ink.' + key, values);
  const formats = new Map();
  function number(n) {
    if (!formats.has(I.language)) formats.set(I.language, new Intl.NumberFormat(I.language, {maximumFractionDigits: 2}));
    return formats.get(I.language).format(n);
  }
  const multiplier = n => (Math.abs(n - Math.round(n * 100) / 100) > 1e-7 ? '≈' : '') + number(n);
  const suits = {S:'♠', H:'♥', C:'♣', D:'♦'};
  const rank = c => ({11:'J', 12:'Q', 13:'K', 14:'A'})[c.rank] || String(c.rank);
  const short = c => rank(c) + suits[c.suit];
  const red = c => c.suit === 'H' || c.suit === 'D';
  const label = c => t('cardLabel', {rank:rank(c), suit:t('suit_' + c.suit), mark:t(c.mark)});
  const level = (type, n) => t('handLevel', {hand:t('hand_' + type), n});
  const base = (type, n) => {
    const [chips, mult] = E.BASE[E.HANDS.indexOf(type)];
    return (chips + 15 * (n - 1)) + ' × ' + (mult + 2 * (n - 1));
  };
  function el(tag, cls, ...children) {
    const item = document.createElement(tag);
    if (cls) item.className = cls;
    item.append(...children);
    return item;
  }
  const div = (cls, ...children) => el('div', cls, ...children);
  const span = (cls, text) => el('span', cls, text);
  const para = (text, cls = '') => el('p', cls, text);
  function button(text, click, cls = '', disabled = false) {
    const item = el('button', cls, text);
    item.type = 'button';
    item.disabled = disabled;
    item.addEventListener('click', click);
    return item;
  }
  function describe(item, text) {
    item.title = text;
    item.setAttribute('aria-label', text);
    return item;
  }
  function icon(id) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'), use = document.createElementNS(ns, 'use');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', '#' + id);
    svg.append(use);
    return svg;
  }
  function stamp(id) {
    const i = E.STAMPS.findIndex(s => s.id === id);
    const tone = i < 8 ? 'blue' : i < 18 ? 'clay' : i < 24 ? 'green' : 'gold';
    return span('stamp-glyph ' + tone, icon('s-' + id));
  }
  function card(c, click, points = E.cardValue(c)) {
    const face = click ? button('', click) : el('span');
    face.className = 'playing-card suit-' + c.suit + ' mark-' + c.mark + (red(c) ? ' red' : '');
    face.dataset.card = c.id;
    describe(face, label(c));
    const corner = span('corner', rank(c));
    corner.append(el('small', '', suits[c.suit]));
    const mark = {etch:'+20', foil:'+3×', glass:'×1.25'}[c.mark] || '';
    face.append(corner, span('suit', ''), span('card-value', '+' + points),
      span('finish', mark), span('check', icon('i-tick')));
    return face;
  }
  function mini(text, isRed, click) {
    const cls = 'proof-slot filled' + (isRed ? ' red' : '');
    return click ? button(text, click, cls) : span(cls, text);
  }
  function tabs(items, current, choose) {
    const row = div('tabs');
    for (const [id, name] of items) {
      const item = button(name, () => choose(id));
      item.dataset.tab = id;
      item.setAttribute('aria-pressed', String(current === id));
      row.append(item);
    }
    return row;
  }
  function deckGrid(cards, click, selected) {
    const grid = div('deck-grid');
    const sorted = cards.slice().sort((a,b) => E.SUITS.indexOf(a.suit) - E.SUITS.indexOf(b.suit) || a.rank - b.rank);
    for (const c of sorted) {
      const item = card(c, click && (() => click(c.id)));
      if (click) {
        item.classList.toggle('selected', selected === c.id);
        item.setAttribute('aria-pressed', String(selected === c.id));
      }
      grid.append(item);
    }
    return grid;
  }

  // Each stacked sheet owns its scroll offset and return target, including on language changes.
  function dialogs() {
    const stack = [], layer = $('overlay'), body = $('modalBody'), footer = $('modalFooter');
    const shell = document.querySelector('.shell');
    let opener;
    const current = () => stack.at(-1);
    const focus = item => item?.focus({preventScroll:true});
    function remember() {
      const page = current();
      if (!page) return;
      page.scroll = body.scrollTop;
      const active = document.activeElement;
      page.restore = active.id ? '#' + CSS.escape(active.id) : null;
      for (const key of ['card','left','right','buy','sell','tab','action']) {
        if (active.dataset[key]) page.restore = '[data-' + key + '="' + CSS.escape(active.dataset[key]) + '"]';
      }
    }
    function paint() {
      const page = current();
      const {title, nodes, actions, locked = false} = page.build();
      layer.dataset.kind = page.kind;
      $('modalTitle').textContent = title;
      $('modalClose').hidden = locked;
      body.replaceChildren(...nodes);
      const back = describe(el('a', 'lobby', icon('i-back'), span('', I.t('common.back'))), I.t('common.back'));
      back.href = I.withLanguage('../../games.html');
      footer.replaceChildren(back, ...actions);
      shell.inert = true;
      layer.hidden = false;
      body.scrollTop = page.scroll;
      const restore = page.restore && layer.querySelector(page.restore);
      focus(restore && !restore.disabled && restore.getClientRects().length ? restore :
        footer.querySelector('.primary:enabled') || footer.querySelector('button:enabled') || $('modalClose'));
    }
    function open(kind, build) {
      if (!current()) opener = document.activeElement;
      remember();
      stack.push({kind, build, scroll:0});
      paint();
    }
    function exit() {
      stack.length = 0;
      layer.hidden = true;
      shell.inert = false;
      if (opener?.isConnected && !opener.disabled && opener !== document.body) focus(opener);
      else {
        shell.tabIndex = -1;
        shell.focus({preventScroll:true});
      }
    }
    function close() {
      if ($('modalClose').hidden) return;
      if (stack.length <= 1) exit();
      else { stack.pop(); paint(); }
    }
    function refresh(resetScroll = false) {
      if (!current()) return;
      remember();
      if (resetScroll) current().scroll = 0;
      paint();
    }
    $('modalClose').onclick = close;
    layer.addEventListener('click', e => { if (e.target === layer) close(); });
    layer.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      if (e.key !== 'Tab') return;
      const controls = [...layer.querySelectorAll('button:enabled,a[href],input,select:enabled,summary')]
        .filter(x => x.getClientRects().length);
      if (e.shiftKey && controls[0] === document.activeElement) {e.preventDefault(); controls.at(-1).focus();}
      else if (!e.shiftKey && controls.at(-1) === document.activeElement) {e.preventDefault(); controls[0].focus();}
    });
    return {open, close, exit, refresh, get active() {return !!current();}};
  }
  return {$, t, number, multiplier, suits, short, red, label, level, base, el, div, span, para, button,
    describe, icon, stamp, card, mini, tabs, deckGrid, dialogs};
})();
