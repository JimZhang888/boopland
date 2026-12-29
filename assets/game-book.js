/* Paper games can store several boards and records in one localStorage item.
   Keep each session whole, even when two tabs are working on different pages. */
(() => {
  'use strict';
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const clock = new Set(['elapsed', 'elapsedMs', 'seconds']);
  function unchanged(now, old) {
    if (!now || !old || typeof now !== 'object' || typeof old !== 'object' ||
        Array.isArray(now) || Array.isArray(old)) return equal(now, old);
    // Page timers may run while a menu is being opened. Advancing a timer alone
    // must not replace a board edited in another tab.
    return [...new Set([...Object.keys(now), ...Object.keys(old)])]
      .every(k => clock.has(k) || equal(now[k], old[k]));
  }
  const safe = k => /^[a-z0-9][a-z0-9_.:-]{0,79}$/i.test(k) && !Object.hasOwn(Object.prototype, k);
  function combine(next, other, choose) {
    if (!next || !other || typeof next !== 'object' || typeof other !== 'object' ||
        Array.isArray(next) !== Array.isArray(other)) return;
    for (const [id, value] of Object.entries(other)) {
      if (!safe(id) || (Array.isArray(next) && (!/^\d+$/.test(id) || +id >= next.length))) continue;
      const selected = choose(next[id], value, id);
      if (selected !== undefined) next[id] = selected;
    }
  }
  function pages(next, other, before) {
    combine(next, other, (ours, theirs, id) =>
      unchanged(ours, before?.[id]) && !equal(theirs, before?.[id]) ? theirs : ours);
    // A checkpoint may have been deliberately removed when restarting a board.
    if (next && other && before && !Array.isArray(next) && typeof other === 'object') {
      for (const id of Object.keys(before)) {
        if (safe(id) && !Object.hasOwn(other, id) && unchanged(next[id], before[id])) delete next[id];
      }
    }
  }
  function records(next, other, rank) {
    combine(next, other, (ours, theirs) => {
      if (typeof rank === 'function') return rank(ours, theirs);
      if (!Number.isSafeInteger(theirs) || theirs < 1) return ours;
      return rank === 'min' ? Math.min(ours || Infinity, theirs) : Math.max(ours || 0, theirs);
    });
  }
  function keep(next, other, before, fields) {
    if (fields.every(k => unchanged(next[k], before[k])) && fields.some(k => Object.hasOwn(other, k))) {
      for (const k of fields) {
        if (Object.hasOwn(other, k)) next[k] = other[k];
        else delete next[k];
      }
    }
  }
  function book(options = {}) {
    if (window.BooplandFeed) return window.BooplandFeed.storage;
    const stores = new Map();
    function forKey(key) {
      if (stores.has(key)) return stores.get(key);
      const config = typeof options === 'function' ? options(key) : options;
      const store = window.BooplandProgress({
        settings: config.settings,
        merge(next, other, before) {
          if (next.version !== other.version) return;
          for (const field of config.pages || []) pages(next[field], other[field], before[field]);
          for (const field of config.sets || []) {
            const a = next[field], b = other[field];
            if (Array.isArray(a) && Array.isArray(b)) next[field] = [...new Set([...b, ...a])];
          }
          for (const [field, rank] of Object.entries(config.records || {})) {
            records(next[field], other[field], rank);
          }
          for (const fields of config.groups || []) keep(next, other, before, fields);
          config.merge?.(next, other, before, { equal, unchanged, pages, records, keep });
        }
      });
      stores.set(key, store);
      return store;
    }
    return {
      getItem(key) { return forKey(key).getItem(key); },
      setItem(key, text, setting) { forKey(key).setItem(key, text, setting); },
      removeItem(key) { stores.get(key)?.removeItem(key); }
    };
  }
  window.BooplandBook = book;
})();

