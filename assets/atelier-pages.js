/* Multi-page workshops share one local book. A visit is not an edit. */
window.BooplandWorkshop = function (options) {
  'use strict';
  const { storage, key, albumId } = options;
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const score = n => Number.isInteger(n) && n >= 0 && n <= 3;
  const preferences = ['half', 'zoom', 'silent', 'slow', 'trail'];
  const stringify = JSON.stringify;
  let rules;
  // Replaying ink and physics can be expensive. Calculate on demand for a
  // missing rating, or when the player actually opens a saved performance.
  function checkBest(data, name) {
    const item = data.best[name];
    if (!item) return null;
    let earned = 0;
    try {
      earned = Math.min(item.score, rules.rate(item.s));
    } catch {}
    if (!score(earned) || !earned) {
      delete data.best[name];
      return null;
    }
    item.score = earned;
    data.stars[name] = Math.max(earned, data.stars[name] || 0);
    return item.s;
  }

  function read() {
    try {
      return storage().getItem(key);
    } catch {
      return null;
    }
  }
  function decode(raw) {
    let value;
    try {
      value = JSON.parse(raw);
    } catch {}
    const data = object(value) ? value : {};
    for (const k of preferences) if (typeof data[k] !== 'boolean') delete data[k];
    if (!Number.isSafeInteger(data.high) || data.high < 0) delete data.high;
    // Preserve undo points when just the current snapshot is unreadable.
    if (object(data.pages)) {
      for (const page of Object.values(data.pages)) {
        if (object(page) && !object(page.s) && Array.isArray(page.h) && page.h.length) page.s = {};
      }
    }
    for (const section of ['pages', 'stars', 'best']) {
      data[section] = Object.fromEntries(Object.entries(object(data[section]) ? data[section] : {})
        .filter(([name, item]) => /^[0-4]-(0|[1-9]\d{0,6})$/.test(name) &&
          (!rules || rules.page(...name.split('-').map(Number))) &&
          (section === 'stars' ? score(item) : object(item) && object(item.s) &&
            (section !== 'best' || score(item.score)))));
    }
    // A personal best belongs to a specific board. Keep a separately earned
    // rating even when the drawing is lost, and recover missing ratings only
    // from an independently solved, readable best on that exact board.
    if (rules) for (const [name, item] of Object.entries(data.best)) {
      const [mode, level] = name.split('-').map(Number);
      if (!item.score || item.s.guided || !rules.saved(item.s, level, mode, true)) delete data.best[name];
      else if (item.score > (data.stars[name] || 0)) checkBest(data, name);
    }
    for (const [name, limit] of [['art', 12], ['album', 12], ['films', 6]]) {
      if (!(name in data)) continue;
      const entries = [];
      for (const item of Array.isArray(data[name]) ? data[name] : []) {
        if (!object(item)) continue;
        if (rules && !rules.entry(item, name)) continue;
        if (typeof item.image !== 'string') delete item.image;
        entries.push(item);
        if (entries.length === limit) break;
      }
      data[name] = entries;
    }
    return data;
  }

  let published = read(), seen = published;
  const book = decode(published);
  let savedSettings, savedLists;
  const lists = {
    art: item => stringify(item.s),
    album: item => {
      try {
        if (albumId) return albumId(item);
      } catch {}
      return stringify(item.s);
    },
    films: item => stringify(item),
  };
  function checkpoint() {
    savedSettings = Object.fromEntries(preferences.map(k => [k, book[k]]));
    savedLists = Object.fromEntries(Object.keys(lists).map(k =>
      [k, new Set((book[k] || []).map(item => stringify(item.s || item)))]));
  }
  checkpoint();

  // Per-game validators are available after the game has created its tools.
  // They are also applied when bringing in another window's album.
  function validate({ count, modes, limit, valid, finished, film, rate }) {
    const page = (m, i) => Number.isInteger(m) && m >= 0 && m < modes &&
      Number.isInteger(i) && i >= 0 && i < (limit?.(m) || count);
    const saved = (s, i, m, best) => {
      try {
        return object(s) && page(m, i) && valid(s, i, m) && (!best || !finished || finished(s));
      } catch { return false; }
    };
    function entry(item, name) {
      try {
        if (name === 'films') return !!film && page(item.m ?? item.mode, item.i) && film(item);
        const s = item.s;
        return saved(s, s?.i, s?.m, false) && (name !== 'album' || s.closed === true);
      } catch { return false; }
    }
    rules = { page, saved, entry, rate };
    const clean = decode(seen);
    for (const k of ['pages', 'stars', 'best', ...Object.keys(lists)])
      if (k in clean) book[k] = clean[k];
    checkpoint();
  }

  // Prefer locally added items, then the other tab's newest entries. Visiting
  // an old tab without editing must never demote an entry in the shared album.
  function mergeList(name, remote) {
    const local = book[name] || [];
    if (!remote && !local.length) return;
    const fresh = local.filter(item => !savedLists[name].has(stringify(item.s || item)));
    const items = new Map();
    for (const item of [...fresh, ...(remote || []), ...local]) {
      const id = lists[name](item);
      if (id == null) continue;
      const other = items.get(id);
      if (!other || (name === 'album' && other.s?.guided && !item.s?.guided)) items.set(id, item);
    }
    book[name] = [...items.values()].slice(0, name === 'films' ? 6 : 12);
  }

  function sync(raw = read()) {
    if (raw === seen || raw == null) return;
    const other = decode(raw);
    for (const [k, n] of Object.entries(other.stars)) book.stars[k] = Math.max(n, book.stars[k] || 0);
    for (const [k, v] of Object.entries(other.best)) {
      if (v.score > (book.best[k]?.score || 0)) book.best[k] = v;
    }
    for (const name of Object.keys(lists)) mergeList(name, other[name]);
    for (const k of preferences) {
      if (book[k] === savedSettings[k] && typeof other[k] === 'boolean') book[k] = savedSettings[k] = other[k];
    }
    if (Number.isSafeInteger(other.high)) {
      book.high = Math.max(other.high, Number.isSafeInteger(book.high) ? book.high : 0);
    }
    Object.assign(book.pages, other.pages);
    // A preference change in an idle tab should keep the most recently
    // edited page as the resume target. A local edit updates it in save().
    if (Number.isSafeInteger(other.level) && Number.isSafeInteger(other.mode) &&
        other.pages[other.mode + '-' + other.level]) {
      book.level = other.level;
      book.mode = other.mode;
    }
    seen = raw;
  }

  // Preserve the point from which a move was undone. Some tools (aim,
  // angle, colour) update the state directly, without adding a full turn.
  // Changing one after undo starts a new branch.
  const copy = value => JSON.parse(stringify(value));
  const editKey = options.editKey || stringify;
  let past = [], future = [], origin = '', pending = null;
  // A handle can be pressed at its current value or dragged back to it.
  // Keep the original redo branch until the edit actually changes the page.
  function settle(state) {
    if (!pending) return;
    if (stringify(past.at(-1)) === stringify(state)) {
      ({ past, future, origin } = pending);
    }
    pending = null;
  }
  function checkBranch(state) {
    if (future.length && origin !== editKey(state)) future = [];
  }
  const edits = {
    get canUndo() { return past.length > 0; },
    get canRedo() { return future.length > 0; },
    remember(state) {
      settle(state);
      pending = this.snapshot();
      future = [];
      past.push(copy(state));
      if (past.length > 48) past.shift();
    },
    step(state, forward) {
      settle(state);
      checkBranch(state);
      const from = forward ? future : past;
      if (!from.length) return null;
      (forward ? past : future).push(copy(state));
      const next = from.pop();
      origin = future.length ? editKey(next) : '';
      return next;
    },
    assisted() {
      pending = null;
      future = [];
      past = past.map(item => item.closed || item.end || item.winner >= 0 ? item : { ...item, guided: true });
    },
    load(page, valid) {
      pending = null;
      const list = items => {
        if (!Array.isArray(items)) return [];
        const stack = [];
        let last = stringify(page.s);
        for (const state of items.slice(-48).reverse()) {
          if (!valid(state)) continue;
          const id = stringify(state);
          if (id !== last) stack.push(state);
          if (stack.length === 18) break;
          last = id;
        }
        return copy(stack.reverse());
      };
      past = list(page?.h);
      future = list(page?.r);
      origin = future.length ? editKey(page.s) : '';
    },
    snapshot() {
      return { past: past.slice(), future: future.slice(), origin };
    },
    restore(snapshot) {
      pending = null;
      ({ past, future, origin } = snapshot);
    },
  };

  function shortcut(event) {
    if (event.altKey || event.repeat || event.isComposing || event.keyCode === 229 ||
        event.target?.closest?.('input, textarea, select, [contenteditable], [role="textbox"], [role="combobox"]')) return;
    let key = event.key.toLowerCase();
    if (/^[а-яё]$/i.test(key) && /^Key[ZY]$/.test(event.code)) key = event.code[3].toLowerCase();
    if (key === 'z') return event.shiftKey ? 'redo' : 'undo';
    if (key === 'y' && !event.shiftKey) return 'redo';
  }


  // Compare with this tab's own snapshot, not the most recent writer's.
  // A menu change, blur or pagehide can otherwise replace a newer drawing
  // with the original blank canvas from an idle tab.
  let localPage = '', localState = '';
  function save(level, mode, state, passive = false) {
    settle(state);
    const raw = read();
    if (passive && raw !== published) return true;
    sync(raw);
    const name = mode + '-' + level;
    checkBranch(state);
    const page = { s: state, h: past.slice(-18) };
    if (future.length) page.r = future.slice(-18);
    const signature = stringify(page);
    if (name !== localPage || signature !== localState || !book.pages[name]) {
      book.pages[name] = JSON.parse(signature);
      book.level = level;
      book.mode = mode;
    }

    function publish(text) {
      if (raw !== text) storage().setItem(key, text);
      localPage = name;
      localState = signature;
      published = seen = text;
      checkpoint();
    }
    try {
      publish(stringify(book));
    } catch {
      // Keep the live history in this tab. Under quota pressure save the
      // drawings and records first. A thumbnail is optional for reopening.
      try {
        const compact = { ...book, pages: Object.fromEntries(
          Object.entries(book.pages).map(([k, v]) => [k, { s: v.s }])) };
        try {
          publish(stringify(compact));
        } catch {
          if (!compact.art?.length) return false;
          compact.art = compact.art.map(({ s, score }) => ({ s, score }));
          publish(stringify(compact));
        }
      } catch {
        return false;
      }
    }
    return true;
  }
  // If a draft was interrupted, prefer its most recent usable undo point.
  // Discard the invalid branch and never take a snapshot from a different page.
  function restorePage(page, valid) {
    if (!page) return null;
    if (valid(page.s)) return page;
    if (!Array.isArray(page.h)) return null;
    const entries = page.h.slice(-48);
    for (let j = entries.length - 1; j >= 0; j--) {
      if (valid(entries[j])) return { s: entries[j], h: entries.slice(0, j) };
    }
    return null;
  }

  // One press, stroke or drag is one edit. A release can arrive with a
  // different coordinate and no intervening move, especially on touch devices.
  function gestures({ app, canvas, dialog, width, height, readState, rollback, commit, refresh, request }) {
    let pointer = null, prior, lastX, lastY;
    function begin(x, y, id = -1) {
      if (pointer !== null || dialog.open || app.busy?.()) return false;
      if (id >= 0) canvas.setPointerCapture(id);
      pointer = id;
      lastX = x;
      lastY = y;
      prior = { state: copy(readState()), history: edits.snapshot() };
      app.down?.(x, y);
      refresh();
      request();
      return true;
    }
    function move(x, y) {
      if (pointer === null || (x === lastX && y === lastY)) return;
      lastX = x;
      lastY = y;
      app.move?.(x, y);
      request();
    }
    function finish(x, y) {
      if (pointer === null) return;
      move(x, y);
      pointer = null;
      prior = null;
      app.up?.(x, y);
      commit();
    }
    function abort() {
      if (pointer === null) return false;
      const id = pointer;
      pointer = null;
      if (id >= 0 && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
      edits.restore(prior.history);
      rollback(prior.state);
      prior = null;
      refresh();
      request();
      return true;
    }
    function handle(e) {
      const down = e.type === 'pointerdown';
      if (down ? e.button !== 0 : pointer !== e.pointerId) return;
      if (e.type === 'pointercancel' || e.type === 'lostpointercapture') return abort();
      const r = canvas.getBoundingClientRect();
      const x = Math.min(width, Math.max(0, (e.clientX - r.left) * width / r.width));
      const y = Math.min(height, Math.max(0, (e.clientY - r.top) * height / r.height));
      if (down) begin(x, y, e.pointerId);
      else if (e.type === 'pointermove') move(x, y);
      else finish(x, y);
    }
    for (const name of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture'])
      canvas.addEventListener(name, handle);
    window.addEventListener('blur', abort);
    return { begin, move, finish, abort, get active() { return pointer !== null; }, get pointer() { return pointer; } };
  }

  return { book, save, sync, edits, shortcut, gestures, restorePage, validate,
    best: name => checkBest(book, name) };
};
