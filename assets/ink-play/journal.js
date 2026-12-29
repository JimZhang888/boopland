// Bookmark a sequence of moves rather than trusting a saved board. Normal games,
// daily trails and replay frames use exactly the same validation and transitions.
window.openJournal = function (r, view) {
  'use strict';
  const $ = (id) => document.getElementById(id),
    t = BooplandI18n.t,
    book = window.BattleBook.slice(),
    scope = document.documentElement.dataset.i18nScope;
  const panel = document.querySelector('dialog'),
    board = $('board'),
    feed = window.BooplandFeed;
  // A code contains an original level and bounded option indices. No board or
  // pasted instructions are deserialized. Verify every edited battle here.
  const custom = book.length,
    side = custom + 1,
    tag = view.tag;
  // Preserve old save indices (including the editor) and daily seeds.
  book.push(null, ...window.DuelBook);
  const isSide = (i) => isIndex(i) && i >= side;
  let draft, design;
  const codeOf = (model) =>
    tag + [model.base, ...model.picks].map((n) => n.toString(36).padStart(2, '0')).join('');
  function puzzle(base) {
    const row = book[base][0],
      fields = view.fields(row, t);
    return { base, picks: fields.map((f) => f.at) };
  }
  function parseCode(text) {
    if (
      typeof text !== 'string' ||
      text.length > 48 ||
      text[0] !== tag ||
      !/^([0-9a-z]{2})+$/.test(text.slice(1))
    )
      return;
    const [base, ...picks] = text
      .slice(1)
      .match(/../g)
      .map((n) => parseInt(n, 36));
    if (!isIndex(base, custom)) return;
    const fields = view.fields(book[base][0], t);
    if (picks.length === fields.length && fields.every((f, i) => isIndex(picks[i], f.list.length)))
      return { base, picks };
  }
  function rowOf(model) {
    const row = JSON.parse(JSON.stringify(book[model.base][0]));
    view.fields(book[model.base][0], t).forEach((f, i) => f.set(row, model.picks[i]));
    return row;
  }
  function install(model) {
    if (!model) return false;
    const row = rowOf(model),
      best = r.solve(r.begin(row));
    if (!best) return false;
    design = model;
    book[custom] = [row, best.score];
    return true;
  }
  // A pasted code stays separate from the playable model until it passes parsing.
  // Never interpolate the editable string into the preview or the sheet's markup.
  let draftCode = '', origin, notice = '', revision = 0;
  const past = [], future = [];
  const pendingCode = () => draftCode.trim().toLowerCase() !== codeOf(draft);
  const inStudio = () => {
    const fields = view.fields(book[draft.base][0], t);
    const preview = view.paint(r.begin(rowOf(draft)), null, t, draft.base).body;
    const arrows = ['undo', 'redo'].map(k => button('edit-' + k, icon(k)));
    return (
      '<div class="workbench">' +
      art(preview, undefined, 'sample') +
      '<div class="tools">' +
      '<div class="history">' + arrows[0] + button('launch', t('launch'), true) + arrows[1] + '</div>' +
      '<input id="code" maxlength="48" autocomplete="off" autocapitalize="off" autocorrect="off" ' +
        'spellcheck="false" enterkeyhint="done" aria-describedby="codeTip" dir="ltr">' +
      wrap(button('load') + button('copy', BooplandCodes.label('copy'))) +
      '<small id="codeTip" role="status"></small>' +
      '</div></div>' +
      '<div class="compiler">' +
      fields.map((f, j) =>
        '<label>' + f.name + '<span class="choiceField"><select data-field="' + j + '">' +
        f.list.map((s, i) =>
          '<option value="' + i + '" ' + (draft.picks[j] === i ? 'selected' : '') + '>' +
          s + '</option>',
        ).join('') +
        '</select>' + (f.symbol ? '<span class="choiceValue" aria-hidden="true">' +
          f.symbol[draft.picks[j]] + '</span>' : '') + '</span>' +
        (f.describe ? '<span class="effect">' + f.describe[draft.picks[j]] + '</span>' : '') +
        '</label>',
      ).join('') +
      '</div>' + shelf()
    );
  };
  function refreshCode() {
    revision++;
    const field = $('code'), pending = pendingCode();
    if (field.value !== draftCode) field.value = draftCode;
    field.setAttribute('aria-label', t('designCode'));
    field.setAttribute('aria-invalid', String(notice === 'bad'));
    const status = $('codeTip');
    status.textContent = notice === 'invalid' ? t('invalid')
      : notice ? BooplandCodes.label(notice)
      : pending ? BooplandCodes.label('draft') : t('makeRule');
    status.classList.toggle('danger', pending || notice === 'invalid');
    for (const el of panel.querySelectorAll('select')) el.disabled = pending;
    const control = name => panel.querySelector('[data-act="' + name + '"]');
    control('launch').disabled = control('copy').disabled = pending || notice === 'invalid';
    control('load').classList.toggle('primary', pending);
    control('edit-undo').disabled = !pending && !past.length;
    control('edit-redo').disabled = pending || !future.length;
  }
  function showDraft(model) {
    draft = model;
    draftCode = codeOf(model);
    notice = '';
    sheet('make');
  }
  function edit(model) {
    if (codeOf(model) !== codeOf(draft)) {
      past.push(draft);
      if (past.length > 64) past.shift();
      future.length = 0;
    }
    showDraft(model);
  }
  function editHistory(redo) {
    if (pendingCode()) {
      if (!redo) showDraft(draft);
      return;
    }
    const from = redo ? future : past;
    if (!from.length) return;
    (redo ? past : future).push(draft);
    showDraft(from.pop());
  }
  async function copyCode() {
    if (pendingCode()) return;
    const input = $('code'), requested = ++revision;
    const result = await BooplandCodes.copy(codeOf(draft), input,
      () => requested === revision && dialog === 'make' && input.isConnected);
    if (result) {
      notice = result;
      refreshCode();
    }
  }
  panel.addEventListener('change', (e) => {
    const i = e.target.dataset.field;
    if (i == null || dialog !== 'make' || pendingCode()) return;
    const picks = draft.picks.slice();
    picks[+i] = +e.target.value;
    edit({ base: draft.base, picks });
  });
  panel.addEventListener('focusin', (e) => {
    if (e.target.id === 'code') e.target.select();
  });
  panel.addEventListener('input', (e) => {
    if (e.target.id !== 'code') return;
    draftCode = e.target.value;
    notice = '';
    refreshCode();
  });

  const limit = 72,
    slot = 'boopland:' + scope + ':1:',
    day = () => {
      const d = new Date();
      return d.getFullYear() * 10000 + 100 * d.getMonth() + 100 + d.getDate();
    };
  const isIndex = (n, max = book.length) => Number.isInteger(n) && n >= 0 && n < max;
  const pending = new Map();
  const storage = () => feed?.storage ?? window.BooplandStorage ?? localStorage;
  function read(k) {
    if (pending.has(k)) return JSON.parse(pending.get(k).raw);
    try {
      return JSON.parse(storage().getItem(slot + k));
    } catch {
      return null;
    }
  }
  function write(k, v) {
    const raw = JSON.stringify(v);
    let previous;
    try {
      const store = storage();
      previous = store.getItem(slot + k);
      if (raw !== previous) store.setItem(slot + k, raw);
      pending.delete(k);
    } catch {
      if (pending.has(k)) previous = pending.get(k).previous;
      pending.set(k, { raw, previous });
    }
  }
  // A single win updates a checkpoint and a replay in separate slots. When
  // space returns, changing levels must retry both, not only the new chapter.
  function retryPending() {
    for (const [k, { raw, previous }] of pending) {
      try {
        const store = storage();
        const current = store.getItem(slot + k);
        if (current !== raw) {
          if (current === previous || current === null) store.setItem(slot + k, raw);
          else if (previous === undefined) continue; // An unseen slot still belongs to the original game.
          else if (betterRecord(k, raw, current)) {
            if (store.replaceItem) store.replaceItem(slot + k, current, raw);
            else store.setItem(slot + k, raw);
          }
        }
        // Keep the newer checkpoint of another tab separate from our best replay.
        pending.delete(k);
      } catch { /* Keep this entry available in memory. */ }
    }
  }
  function betterRecord(k, raw, current) {
    if (k === 'longest' || /^daily\d+$/.test(k)) return Number(raw) > Number(current);
    if (!/^win\d+$/.test(k)) return false;
    const i = Number(k.slice(3));
    const ours = JSON.parse(raw), theirs = JSON.parse(current);
    if (i === custom && (ours?.code !== theirs?.code || ours?.code !== codeOf(design))) return false;
    const a = verifiedWin(i, ours), b = verifiedWin(i, theirs);
    return a && (!b || compareWins(a, b) < 0);
  }
  const shapes = {
    levels: 'M4 4h9v9H4z M19 4h9v9h-9z M4 19h9v9H4z M19 19h9v9h-9z',
    trail: 'M5 27L9 8 18 5 27 9 25 28 17 24Z M18 5L17 24 M6 17L11 15 15 18M20 17L24 13',
    undo: 'M13 6L4 14 13 22M6 14H20C31 14 30 27 19 27H15',
    redo: 'M19 6L28 14 19 22M26 14H12C1 14 2 27 13 27H17',
    reset: 'M6 5V13H14M6 13A11 11 0 1 1 7 23',
    hint: 'M11 22C11 18 6 18 6 12A10 10 0 1 1 26 12C26 18 21 18 21 22ZM12 26H20M15 29H17M14 13L17 16 21 11',
    review: 'M5 7L26 5 28 24 6 27ZM13 11L13 21 21 16Z',
    sound: 'M4 12H10L17 5V27L10 20H4ZM21 11Q26 16 21 21M25 6Q34 16 25 26',
    quiet: 'M4 12H10L17 5V27L10 20H4ZM21 13L28 20M21 20L28 13',
    back: 'M13 6L3 16 13 26M3 16H21Q29 16 29 24',
  };
  const icon = (k) => '<svg aria-hidden="true" viewBox="0 0 32 32"><path d="' + shapes[k] + '"/></svg>';
  const button = (key, label = t(key), primary = false, off = false) =>
    `<button data-act="${key}" class="${primary ? 'primary' : ''}" ${off ? 'disabled' : ''}>${label}</button>`;
  const wrap = (body) => '<div class="line">' + body + '</div>';
  const art = (svg, box = '0 0 384 398', cl = '') =>
    `<svg data-art class="${cl}" viewBox="${box}">${svg}</svg>`;
  const medals = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  // Keep the last eight verified designs and their own replay logs. Rebuild
  // boards from a validated code on demand, never from stored markup.
  function library() {
    const list = read('library');
    if (!Array.isArray(list)) return [];
    return list.slice(0, 8).filter((x) => parseCode(x?.file?.code));
  }
  let shelfCodes = [];
  function shelf() {
    const list = library();
    shelfCodes = list.map(x => x.file.code);
    if (!list.length) return '';
    return (
      '<strong class="chapter">' +
      t('library') +
      '</strong><div class="library">' +
      list
        .map(({ file }, i) => {
          const model = parseCode(file.code);
          const sample = view.paint(r.begin(rowOf(model)), null, t, model.base).body;
          return button(
            'open' + i,
            '<span>' + art(sample, undefined, 'preview') + '#' + (i + 1) + ' · ' + t('resume') + '</span>',
          );
        })
        .join('') +
      '</div>'
    );
  }
  function storeDesign(file, win) {
    const others = library().filter((x) => x.file.code !== file.code);
    write('library', [{ file, win }, ...others].slice(0, 8));
  }
  function frames(i, log) {
    if (!isIndex(i) || !book[i] || !Array.isArray(log) || log.length > 32) return null;
    let s = r.begin(book[i][0]),
      steps = [s];
    for (const m of log) {
      if (!r.moves(s).includes(m)) return null;
      s = r.play(s, m);
      steps.push(s);
    }
    return steps;
  }
  const quality = (i, s, h) => (s.end === 1 ? (h ? 1 : r.value(s) >= book[i][1] ? 3 : 2) : 0);
  function verifiedWin(i, rec) {
    if (!rec) return null;
    const s = frames(i, rec.log)?.at(-1);
    return s?.end === 1 ? { ...rec, stars: quality(i, s, rec.help), score: r.value(s) } : null;
  }
  const compareWins = (a, b) => b.stars - a.stars || b.score - a.score || a.log.length - b.log.length;
  function bookmark(i) {
    const record = read('win' + i);
    if (i !== custom) return verifiedWin(i, record);
    const code = codeOf(design);
    // Another tab can be playing a different design in the shared custom slot.
    // Its best replay belongs to its own code, even if this tab was left open.
    const saved = library().find(x => x.file.code === code)?.win;
    return [record, saved].filter(rec => rec?.code === code).map(rec => verifiedWin(i, rec)).filter(Boolean)
      .sort(compareWins)[0] || null;
  }
  let index = 0,
    steps,
    branch,
    pos = 0,
    helped = false,
    chosen = null,
    tip = '',
    route = null,
    dialog = '',
    timer = null,
    film,
    cursor,
    drag = null;
  let beforeReset = null;
  window.BooplandDay?.onChange(() => {
    if (dialog === 'trail') sheet('trail');
  });
  if (!feed) window.addEventListener('storage', e => {
    if (!dialog || !e.key?.startsWith(slot)) return;
    const k = e.key.slice(slot.length);
    if (dialog === 'trail' && (k === 'road' || k === 'longest' || k === 'daily' + day())) sheet(dialog);
    if ((dialog === 'levels' || dialog === 'side') && /^win\d+$/.test(k)) sheet(dialog);
  });
  const soundOn = () => read('sound') !== false;
  let ac;
  function ping(win) {
    if (!soundOn() || document.hidden) return;
    try {
      ac ??= new AudioContext();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(),
        v = ac.createGain(),
        now = ac.currentTime;
      o.type = 'sine';
      o.frequency.value = win ? 620 : 350;
      o.frequency.exponentialRampToValueAtTime(win ? 910 : 190, now + 0.055);
      v.gain.setValueAtTime(0.044, now);
      v.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      o.connect(v);
      v.connect(ac.destination);
      o.start(now);
      o.stop(now + 0.16);
    } catch {}
  }
  // Each day presents the same two non-campaign encounters per floor. The second
  // one rewards an unaided first try with no takebacks.
  function pair(seed, floor) {
    const span = (custom - limit) / 6;
    let x = (seed + 13337 * floor) >>> 0;
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x = (x ^ (x >>> 16)) >>> 0;
    const a = x % span,
      b = (a + 1 + ((x >>> 8) % (span - 1))) % span;
    return [limit + floor * span + a, limit + floor * span + b];
  }
  function validRoute(v) {
    return (
      v &&
      isIndex(v.seed, 100000000) &&
      Array.isArray(v.results) &&
      v.results.length < 6 &&
      v.results.every((x) => Number.isInteger(x) && x >= 1 && x <= 4) &&
      isIndex(v.path, 2) &&
      typeof v.daily === 'boolean'
    );
  }
  const state = () => steps[pos],
    points = () => route.results.reduce((a, b) => a + b, 0);
  const bonus = () => (route && route.path && !route.retried && !helped ? 1 : 0);
  function secondTry() {
    if (route) route = { ...route, retried: true };
  }
  function save() {
    retryPending();
    const file = { index, branch, pos, helped, route, code: index === custom ? codeOf(design) : undefined };
    // Yesterday's remaining battles still count towards yesterday's score.
    // Do not redirect Resume if another window has since started a new trip.
    const previousDay = route?.daily && route.seed !== day();
    const active = previousDay && read('road')?.route;
    if (!active || !validRoute(active) || (active.daily && active.seed === route.seed)) {
      write('current', file);
      write(route ? 'road' : 'story' + index, file);
    }
    if (index < limit) write('last', index);
    if (isSide(index)) write('sideLast', index);
    const s = state();
    if (s.end === 1) {
      const best = bookmark(index),
        stars = quality(index, s, helped);
      if (
        !best ||
        stars > best.stars ||
        (stars === best.stars &&
          (r.value(s) > best.score || (r.value(s) === best.score && pos < best.log.length)))
      )
        write('win' + index, { log: branch.slice(0, pos), help: helped, code: file.code });
      if (route && route.results.length === 5) {
        const key = route.daily ? 'daily' + route.seed : 'longest';
        write(key, Math.max(points() + stars + bonus(), read(key) || 0));
      }
    }
    if (index === custom) {
      const win = bookmark(index);
      if (read('win' + index)?.code !== file.code) write('win' + index, win);
      storeDesign(file, win);
    }
  }
  function cancel() {
    clearTimeout(timer);
    timer = null;
    drag = null;
    chosen = null;
    tip = '';
  }
  function close() {
    dialog = '';
    if (panel.open) {
      const keyboard = panel.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
      panel.close();
      if (keyboard && document.activeElement === document.body) restoreFocus({});
    }
  }
  function enter(i, v = null, trail = null) {
    beforeReset = null;
    cancel();
    close();
    index = i;
    route = trail;
    const validated = v?.index === i && isIndex(v.pos, 33) && frames(i, v.branch);
    if (validated && v.pos < validated.length) {
      steps = validated;
      pos = v.pos;
      branch = v.branch.slice();
      helped = !!v.helped;
    } else {
      steps = frames(i, []);
      pos = 0;
      branch = [];
      helped = false;
    }
    save();
    render();
  }
  function restore(file) {
    if (file?.index === custom && install(parseCode(file.code))) {
      enter(custom, file);
    } else if (isSide(file?.index)) enter(file.index, file);
    else if (validRoute(file?.route)) {
      const v = file.route;
      enter(pair(v.seed, v.results.length)[v.path], file, v);
    } else if (isIndex(file?.index, limit)) enter(file.index, file);
    else enter(0);
  }
  function textOnly(key, k = key, body = icon(k)) {
    const el = $(key);
    el.title = t(k);
    el.setAttribute('aria-label', t(k));
    if (body !== null) el.innerHTML = body;
  }
  // A turn can replace both the SVG pieces and their buttons several times.
  // Carry a keyboard position through the animation until the player moves away.
  let focusAfterTurn = null;
  const dropFocus = () => { focusAfterTurn = null; };
  document.addEventListener('focusin', dropFocus, true);
  document.addEventListener('pointerdown', dropFocus, true);
  function boardFocus(activated = false) {
    const el = document.activeElement;
    if (!el || !(activated || el.matches(':focus-visible'))) return null;
    if (board.contains(el) && el.dataset.pick != null) return { pick: el.dataset.pick };
    if ($('actions').contains(el)) return { act: el.dataset.act };
    if (el.closest('nav')) return { id: el.id };
    return null;
  }
  function restoreFocus(saved) {
    if (!saved || dialog) return;
    const choices = [...board.querySelectorAll('[data-pick][tabindex="0"]')];
    const buttons = [...$('actions').querySelectorAll('button:enabled')];
    const primary = buttons.find(b => b.classList.contains('primary'));
    let target;
    if (saved.id) {
      target = $(saved.id);
      if (target.disabled) target = saved.id === 'undo' ? $('redo') : $('undo');
    }
    if (saved.pick != null) target = choices.find(el => el.dataset.pick === saved.pick);
    if (saved.act) target = buttons.find(el => el.dataset.act === saved.act);
    if (!target || target.disabled) target = primary || choices[0] || buttons[0] || $('levels');
    target.focus({ preventScroll: true, focusVisible: true });
  }
  function rememberPanel() {
    const el = document.activeElement;
    if (!panel.contains(el)) return null;
    if (el.id === 'code') return { id: el.id, start: el.selectionStart, end: el.selectionEnd };
    return { act: el.dataset.act, field: el.dataset.field, back: el.matches('a') };
  }
  function preparePanel(k, focus, scroll) {
    // A preview is a picture. Its internal tokens must not become extra Tab stops.
    for (const piece of panel.querySelectorAll('svg [data-pick]')) {
      piece.removeAttribute('tabindex');
      piece.removeAttribute('role');
    }
    const names = { close: 'close', prevF: 'prevF', nextF: 'nextF', 'edit-undo': 'undo', 'edit-redo': 'redo' };
    for (const el of panel.querySelectorAll('button')) {
      const key = names[el.dataset.act];
      if (key && (el.dataset.act !== 'close' || el.closest('.top'))) {
        el.setAttribute('aria-label', t(key));
        el.title = t(key);
      }
    }
    if (k === 'make') refreshCode();
    const back = panel.querySelector('.top a'), closeButton = panel.querySelector('.top button');
    back.href = BooplandI18n.withLanguage('../../games.html');
    closeButton.autofocus = true;
    if (!panel.open) panel.showModal();
    const control = key => panel.querySelector('[data-act="' + key + '"]:enabled');
    const reverse = { prevF: 'nextF', nextF: 'prevF', 'edit-undo': 'edit-redo', 'edit-redo': 'edit-undo' };
    let next = closeButton;
    if (focus?.field != null) next = panel.querySelector('[data-field="' + focus.field + '"]:enabled');
    else if (focus?.id) next = $('code');
    else if (focus?.back) next = back;
    else if (focus?.act) next = control(focus.act) || control(reverse[focus.act]);
    if (!next) next = k === 'make' ? $('code') : closeButton;
    panel.scrollTop = scroll;
    if (next !== document.activeElement) next.focus({ preventScroll: true });
    if (focus?.id === 'code') next.setSelectionRange(focus.start, focus.end);
    if (focus && next !== closeButton && next !== back) {
      const bounds = next.getBoundingClientRect();
      if (bounds.top < closeButton.getBoundingClientRect().bottom ||
          bounds.bottom > panel.getBoundingClientRect().bottom) {
        next.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    }
  }
  function render() {
    const saved = boardFocus() || focusAfterTurn;
    dropFocus();
    const s = state(),
      best = bookmark(index),
      pick = chosen;
    textOnly('sound', soundOn() ? 'sound' : 'quiet');
    textOnly('help', 'help', null);
    textOnly(
      'levels',
      'levels',
      icon('levels') +
        (index === custom
          ? t('custom')
          : route
            ? t('story')
            : isSide(index)
              ? index - side + 1 + ' / ' + (book.length - side)
              : index + 1 + ' / ' + limit),
    );
    textOnly('trail', 'trail', icon('trail') + (route ? route.results.length + 1 + ' / 6' : t('trail')));
    textOnly(
      'stars',
      'side',
      '<span>' +
        t('side') +
        '</span><span>' +
        (route ? '★ ' + points() + (bonus() ? ' +1' : '') : medals(best?.stars || 0)) +
        '</span>',
    );
    $('stars').classList.toggle('active', isSide(index));
    for (const k of ['undo', 'redo', 'reset', 'hint', 'review']) textOnly(k);
    $('undo').disabled = pos === 0 && chosen == null && !beforeReset;
    if (beforeReset && !chosen && !pos) textOnly('undo', 'restoreReset', icon('undo'));
    $('redo').disabled = pos === branch.length;
    $('hint').disabled = !!s.end;
    $('review').disabled = !pos && !best;
    const model = view.paint(s, pick, t, index);
    board.innerHTML = model.body;
    for (const piece of board.querySelectorAll('[data-pick]')) {
      if (s.end || (piece.dataset.pick === 'rock' && !r.moves(s).includes(r.ROCK))) {
        piece.setAttribute('aria-disabled', 'true');
        piece.setAttribute('tabindex', '-1');
      }
    }
    $('cue').textContent = s.end ? t(s.end > 0 ? 'won' : s.error) : model.cue;
    $('cue').className = s.end < 0 || model.warn ? 'warn' : '';
    $('message').textContent = tip
      ? t(tip)
      : s.end
        ? s.end === 1
          ? medals(quality(index, s, helped))
          : t('tryUndo')
        : model.note;
    $('actions').classList.toggle('many', model.actions.length >= 4);
    $('actions').innerHTML = s.end
      ? button('result', t(s.end > 0 ? 'won' : 'again'), true) +
        (s.end < 0 ? button('undo') : button('next', nextLabel(), true))
      : model.actions.map((a) => button(...a)).join('');
    if (!s.end) {
      model.actions.forEach((item, i) => {
        if (item[4]) $('actions').children[i].setAttribute('aria-label', item[4]);
      });
    }
    for (const el of $('actions').querySelectorAll('[data-act="clear"]')) el.setAttribute('aria-label', t('clear'));
    if (dialog) sheet(dialog);
    else restoreFocus(saved);
  }
  function nextLabel() {
    return t(
      index === book.length - 1
        ? 'side'
        : index === custom
          ? 'make'
          : route && route.results.length === 5
            ? 'finish'
            : !route && index === limit - 1
              ? 'levels'
              : 'next',
    );
  }
  function preview(i) {
    return art(view.paint(r.begin(book[i][0]), null, t, i).body, undefined, 'preview');
  }
  function sheet(k) {
    const scroll = dialog === k ? panel.scrollTop : 0;
    const focus = dialog === k ? rememberPanel() : null;
    dialog = k;
    const win = state().end === 1;
    let body = '',
      title = t(k);
    if (k === 'help') {
      body =
        (isSide(index) ? '<strong>' + t('side') + '</strong><p>' + t('sideRule') + '</p>' : '') +
        view.guide(t, art) +
        '<small>' +
        view.goal(state(), book[index][1], t) +
        '</small>' +
        `<p>${t('prize')}</p>`;
    } else if (k === 'levels') {
      const marks = Array.from({ length: limit }, (_, i) => bookmark(i)?.stars || 0);
      body =
        '<small>★ ' +
        marks.reduce((a, b) => a + b, 0) +
        ' / ' +
        limit * 3 +
        (feed ? ' · ' + feed.saveNote : '') +
        '</small>';
      body += wrap(button('side', t('side') + ' · ' + (book.length - side), true));
      body += wrap(
        button('make', t('make'), true) +
          (read('story' + custom)?.code ? button('mine', t('againDesign')) : ''),
      );
      if (route || index >= custom)
        body += wrap(
          button(
            'return',
            t('story') + ' · ' + (isIndex(read('last'), limit) ? read('last') + 1 : 1),
            true,
          ),
        );
      for (let j = 0; j < 6; j++)
        body +=
          '<strong class="chapter">' +
          (j + 1) +
          ' · ' +
          t('ch' + j) +
          '</strong><div class="tiles">' +
          marks
            .slice(j * 12, j * 12 + 12)
            .map((stars, i) => {
              const n = i + j * 12;
              return `<button data-act="stage${n}" class="${index === n ? 'here' : ''}">${n + 1}<span>${medals(stars)}</span></button>`;
            })
            .join('') +
          '</div>';
    } else if (k === 'side') {
      const saved = read('sideLast'),
        marks = window.DuelBook.map((_, j) => bookmark(side + j)?.stars || 0);
      const at = isSide(saved) ? saved : side;
      body =
        art(view.badge(), '0 0 384 100', 'badge') +
        '<p>' +
        t('sideRule') +
        '</p>' +
        wrap(
          button('levels', t('story')) +
            button('stage' + at, (isSide(saved) ? t('resume') : t('side')) + ' · ' + (at - side + 1), true),
        ) +
        '<small>★ ' +
        marks.reduce((a, b) => a + b, 0) +
        ' / ' +
        marks.length * 3 +
        '</small>' +
        '<div class="tiles">' +
        marks
          .map(
            (v, i) =>
              '<button data-act="stage' +
              (side + i) +
              '" class="' +
              (index === side + i ? 'here' : '') +
              '">' +
              (i + 1) +
              '<span>' +
              medals(v) +
              '</span></button>',
          )
          .join('') +
        '</div>';
    } else if (k === 'make') {
      body = inStudio();
    } else if (k === 'trail') {
      const resume = read('road');
      body = '<p>' + t('trek') + '</p>';
      if (validRoute(resume?.route))
        body += wrap(
          button('resume', t('resume') + ' · ' + (resume.route.results.length + 1) + '/6', true),
        );
      body +=
        wrap(
          button('daily', t('daily') + ' · ★ ' + (read('daily' + day()) || 0)) +
            button('new', t('new') + ' · ★ ' + (read('longest') || 0)),
        ) +
        '<small>' +
        t('replace') +
        '</small>';
    } else if (k === 'fork') {
      const ids = pair(trip.seed, trip.results.length);
      title = t('trail') + ' · ' + (trip.results.length + 1) + '/6';
      body =
        '<small>' +
        t('fork') +
        '</small>' +
        wrap(
          ids
            .map((i, j) => button('road' + j, '<span>' + preview(i) + (j ? '★ +1' : '★') + '</span>'))
            .join(''),
        );
    } else if (k === 'result') {
      title = t(win ? 'won' : 'again');
      const stars = quality(index, state(), helped);
      body = win ? '<div class="medals">' + medals(stars) + (bonus() ? ' +1' : '') + '</div>' : '';
      body += art(view.outcome(state(), win, t), '0 0 384 134', 'prize');
      if (!win) body += '<strong>' + t(state().error) + '</strong>';
      body += '<div class="summary">' + view.goal(state(), book[index][1], t) + '</div>';
      if (win && route)
        body +=
          '<strong>★ ' +
          [...route.results, stars + bonus()].join(' + ') +
          ' = ' +
          (points() + stars + bonus()) +
          '</strong>';
      body +=
        '<small>' +
        t(win ? (helped ? 'assisted' : stars === 3 ? 'perfect' : 'prize') : 'tryUndo') +
        '</small>';
      body += wrap(
        (win ? button('next', nextLabel(), true) : button('undo', t('undo'), true)) +
          button('reset') +
          button('review'),
      );
    } else if (k === 'fan') {
      body = view.fan(state(), chosen, t, art, button);
    } else if (k === 'inspect') {
      body = view.inspect(state(), chosen.m, t, art) + wrap(button('close', t('backToHand'), true));
    } else if (k === 'review') {
      const pick = cursor < film.line.length ? view.suggest(film.line[cursor]) : null;
      const model = view.paint(film.steps[cursor], pick, t, index);
      body =
        art(model.body) +
        '<div class="replayControls">' +
        (pick ? '<div class="caption"><strong>' + model.cue + '</strong><br>' + model.note + '</div>' : '');
      body += wrap(
        button('prevF', '◀', false, !cursor) +
          '<strong>' +
          cursor +
          ' / ' +
          (film.steps.length - 1) +
          '</strong>' +
          button('nextF', '▶', false, cursor === film.steps.length - 1),
      );
      body += wrap(
        button('now', t('now'), !film.best) + button('best', t('best'), film.best, !bookmark(index)),
      );
      if (!film.steps[cursor].end) body += wrap(button('take', t('take'), true));
      body += '<small>' + t('assisted') + '</small></div>';
    }
    if (['help', 'levels', 'result', 'side', 'trail'].includes(k)) {
      const note = feed?.saveNote || (pending.size && t('common.sessionOnly'));
      if (note) body = '<small>' + note + '</small>' + body;
    }
    panel.dataset.page = k;
    $('sheet').innerHTML =
      `<div class="top"><a href="../../games.html" aria-label="${t('common.back')}">${icon('back')}</a><h2 id="heading">${title}</h2>${button('close', '×')}</div>` +
      body;
    preparePanel(k, focus, scroll);
  }
  function rewind(best = false) {
    const line = best ? bookmark(index)?.log : branch.slice(0, pos);
    if (!line) return;
    film = { steps: frames(index, line), line, best };
    cursor = best ? 0 : line.length;
    sheet('review');
  }
  let trip;
  function submit(m) {
    const s = state();
    if (!r.moves(s).includes(m)) return;
    cancel();
    focusAfterTurn = boardFocus() || focusAfterTurn;
    const after = r.play(s, m);
    beforeReset = null;
    steps = steps.slice(0, pos + 1).concat(after);
    branch = branch.slice(0, pos).concat(m);
    pos++;
    save();
    ping(after.end === 1);
    const beats = matchMedia('(prefers-reduced-motion: reduce)').matches ? [] : view.beats(s, m, after, t);
    const run = () => {
      if (beats.length) {
        const [body, ms] = beats.shift();
        board.innerHTML = body;
        timer = setTimeout(run, ms);
      } else {
        timer = null;
        render();
        if (after.end) sheet('result');
      }
    };
    run();
  }
  function select(key, to) {
    if (state().end || timer !== null || dialog) return;
    const step = view.select(state(), chosen, key, to);
    if (!step) return;
    if (step.m != null) {
      submit(step.m);
      return;
    }
    chosen = step.pick ?? null;
    tip = step.tip || '';
    render();
  }
  function action(k) {
    if (k === 'close') {
      close();
      return;
    }
    if (timer !== null) return;
    if (k === 'stars') k = 'side';
    if (k === 'fan' && view.fan) {
      sheet('fan');
      return;
    }
    if (k.startsWith('enlarge') && dialog === 'fan') {
      close();
      select('card' + k.slice(7));
      if (chosen?.link && chosen.m == null && !tip) sheet('fan');
      return;
    }
    if (k === 'inspect' && view.inspect && chosen?.m != null) {
      sheet('inspect');
      return;
    }
    if (['levels', 'trail', 'help', 'result', 'side'].includes(k)) {
      sheet(k);
      return;
    }
    if (k === 'make' || (k === 'next' && index === custom)) {
      const base = isSide(index) ? (isIndex(read('last'), limit) ? read('last') : 0) : index;
      const source = index === custom ? design : puzzle(base);
      const token = (index === custom ? 'edit:' : 'stage:') + codeOf(source);
      if (origin === token) sheet('make');
      else {
        origin = token;
        past.length = future.length = 0;
        showDraft(source);
      }
      return;
    }
    if (k === 'mine') {
      restore(read('story' + custom));
      return;
    }
    if (k.startsWith('open')) {
      const code = shelfCodes[Number(k.slice(4))];
      const item = library().find(x => x.file.code === code);
      if (code) restore({ ...item?.file, code, index: custom });
      return;
    }
    if (k === 'edit-undo' || k === 'edit-redo') {
      editHistory(k === 'edit-redo');
      return;
    }
    if (k === 'copy') {
      copyCode();
      return;
    }
    if (k === 'load') {
      const model = parseCode(draftCode.trim().toLowerCase());
      if (model) edit(model);
      else {
        notice = 'bad';
        refreshCode();
      }
      return;
    }
    if (k === 'launch') {
      if (pendingCode()) return;
      if (!install(draft)) {
        notice = 'invalid';
        refreshCode();
        return;
      }
      origin = 'edit:' + codeOf(draft);
      enter(custom);
      return;
    }
    if (k === 'review') {
      rewind(!pos);
      return;
    }
    if (k === 'now' || k === 'best') {
      rewind(k === 'best');
      return;
    }
    if (k === 'nextF' || k === 'prevF') {
      cursor += k === 'nextF' ? 1 : -1;
      sheet('review');
      return;
    }
    if (k === 'take') {
      beforeReset = null;
      steps = film.steps.slice(0, cursor + 1);
      branch = film.line.slice(0, cursor);
      pos = cursor;
      if (film.best) helped = true;
      secondTry();
      cancel();
      close();
      save();
      render();
      return;
    }
    if (k === 'sound') {
      write('sound', !soundOn());
      ping();
      render();
      return;
    }
    if (k === 'hint') {
      const answer = r.solve(state());
      if (answer) {
        chosen = view.suggest(answer.line[0]);
        helped = true;
        tip = '';
        save();
      } else {
        chosen = null;
        tip = 'dead';
      }
      render();
      return;
    }
    if (k === 'reset') {
      if (pos || helped) secondTry();
      const backup = pos || branch.length ? { index, branch, pos, helped } : beforeReset;
      enter(index, null, route);
      beforeReset = backup;
      if (backup) render();
      return;
    }
    if (k === 'undo' || k === 'redo') {
      if (k === 'undo' && chosen != null) chosen = null;
      else if (k === 'undo' && !pos && beforeReset) {
        enter(index, beforeReset, route);
        return;
      } else {
        if (k === 'undo' && pos > 0) secondTry();
        pos = Math.max(0, Math.min(branch.length, pos + (k === 'undo' ? -1 : 1)));
      }
      cancel();
      close();
      save();
      render();
      return;
    }
    if (k === 'daily' || k === 'new') {
      trip = {
        daily: k === 'daily',
        seed: k === 'daily' ? day() : 1 + Math.floor(Math.random() * 99999998),
        results: [],
      };
      sheet('fork');
      return;
    }
    if (k === 'resume') {
      restore(read('road'));
      return;
    }
    if (k.startsWith('road')) {
      const path = +k.at(-1);
      enter(pair(trip.seed, trip.results.length)[path], null, { ...trip, path, retried: false });
      return;
    }
    if (k === 'next') {
      if (!route) {
        if (index === book.length - 1) sheet('side');
        else if (index === limit - 1) sheet('levels');
        else enter(index + 1, read('story' + (index + 1)));
      } else if (route.results.length === 5) sheet('trail');
      else {
        trip = { ...route, results: [...route.results, quality(index, state(), helped) + bonus()] };
        sheet('fork');
      }
      return;
    }
    if (k === 'return' || k.startsWith('stage')) {
      let i = k === 'return' ? read('last') : +k.slice(5);
      if (!isIndex(i, limit) && !isSide(i)) i = 0;
      enter(i, read('story' + i));
      return;
    }
    select(k);
  }
  document.addEventListener('click', (e) => {
    const el = e.target.closest('button');
    if (!el || el.disabled) return;
    if (!e.detail && el === document.activeElement && !dialog) focusAfterTurn = boardFocus(true);
    action(el.dataset.act || el.id);
  });
  panel.addEventListener('cancel', () => {
    dialog = '';
  });
  panel.addEventListener('click', (e) => {
    if (e.target === panel) close();
  });
  board.addEventListener('pointerdown', (e) => {
    if (timer !== null || e.button !== 0 || drag || !e.isPrimary) return;
    const x = e.target.closest('[data-pick]');
    if (x) {
      drag = { key: x.dataset.pick, id: e.pointerId, x: e.clientX, y: e.clientY };
      board.setPointerCapture(e.pointerId);
    }
  });
  function cancelDrag() {
    if (drag?.moving) board.innerHTML = view.paint(state(), chosen, t, index).body;
    drag = null;
  }
  board.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId || !view.drag || chosen || timer || state().end) return;
    if (!drag.moving && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
    const pt = board.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(board.getScreenCTM().inverse());
    if (!drag.moving) {
      drag.moving = true;
      board.innerHTML = view.paint(state(), { src: +drag.key }, t, index).body;
      board.insertAdjacentHTML('beforeend', '<g id="floating" pointer-events="none"></g>');
    }
    const floating = $('floating');
    if (floating) floating.innerHTML = view.drag(p.x, p.y);
  });
  board.addEventListener('pointerup', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const from = drag.key,
      moving = drag.moving;
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-pick],[data-drop]');
    const to = el?.dataset.pick ?? el?.dataset.drop;
    cancelDrag();
    if (to != null) select(from, to === from ? undefined : to);
    else if (moving) select(from);
  });
  for (const k of ['pointercancel', 'lostpointercapture']) board.addEventListener(k, cancelDrag);
  document.addEventListener('keydown', (e) => {
    if (e.isComposing || e.keyCode === 229 || e.altKey || e.repeat) return;
    const ctrl = e.ctrlKey || e.metaKey;
    if (dialog === 'make') {
      if (e.target.id === 'code') {
        if (!ctrl && e.key === 'Enter') {
          e.preventDefault();
          action('load');
        }
      } else if (ctrl && ['z', 'y'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        editHistory(e.key.toLowerCase() === 'y' || e.shiftKey);
      }
      return;
    }
    if (ctrl) {
      if (!dialog && timer === null && ['z', 'y'].includes(e.key.toLowerCase())) {
        e.preventDefault();
        const name = e.shiftKey || e.key.toLowerCase() === 'y' ? 'redo' : 'undo';
        if (!$(name).disabled) action(name);
      }
      return;
    }
    if (dialog === 'review' && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      const step = e.key === 'ArrowLeft' ? 'prevF' : 'nextF';
      if (panel.querySelector('[data-act="' + step + '"]:enabled')) action(step);
      return;
    }
    if (dialog || timer !== null) return;
    const piece = e.target.closest('#board [data-pick]');
    if (piece && ['Enter', ' '].includes(e.key)) {
      e.preventDefault();
      focusAfterTurn = boardFocus(true);
      select(piece.dataset.pick);
    } else if (e.key === 'Escape') {
      cancelPick();
    } else if (e.key === 'z' || e.key === 'y') {
      const name = e.key === 'z' ? 'undo' : 'redo';
      if (!$(name).disabled) action(name);
    } else if (e.key === 'Enter' && !e.target.closest('button,a')) {
      $('actions').querySelector('.primary:enabled')?.click();
    } else if (/^[1-9]$/.test(e.key)) select('key' + e.key);
  });
  function cancelPick() {
    if (!timer) {
      chosen = null;
      tip = '';
      render();
    }
  }
  window.addEventListener('boopland:languagechange', () => {
    cancelDrag();
    if (!timer) render();
  });
  window.addEventListener('blur', cancelDrag);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelDrag();
      if (timer) {
        cancel();
        render();
      }
    }
  });
  const start = feed?.pick(limit);
  if (start != null) enter(start);
  else restore(read('current'));
};
