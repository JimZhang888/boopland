(function (root, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./engine.js') : root.BubbleOrchard);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.OrchardStorage = api;
})(typeof globalThis === 'object' ? globalThis : this, function (E) {
  'use strict';
  const KEY = 'boopland-bubble-orchard-v1';
  const fresh = () => ({ version: 1, stars: Array(24).fill(0), best: 0, game: null });
  function parse(raw) {
    if (raw == null) return { data: fresh(), issue: null };
    try {
      if (typeof raw !== 'string' || raw.length > 100000) throw new Error('size');
      const data = JSON.parse(raw);
      if (!data || data.version !== 1 || !Array.isArray(data.stars) || data.stars.length !== 24 || data.stars.some(n => !Number.isInteger(n) || n < 0 || n > 3) || !Number.isSafeInteger(data.best) || data.best < 0 || data.best > 1e9) throw new Error('progress');
      const game = data.game == null ? null : E.restore(data.game);
      return { data: { version: 1, stars: data.stars, best: data.best, game }, issue: data.game && !game ? 'corruptSave' : null };
    } catch { return { data: fresh(), issue: 'corruptSave' }; }
  }
  function record(data, state) {
    const next = { version: 1, stars: data.stars.slice(), best: data.best, game: state };
    if (state.mode === 'campaign' && state.status === 'won') next.stars[state.level - 1] = Math.max(next.stars[state.level - 1], E.stars(state));
    if (state.mode === 'endless') next.best = Math.max(next.best, state.score);
    return next;
  }
  function unlocked(data) { return Math.min(24, Math.max(1, data.stars.reduce((max, n, i) => n ? i + 2 : max, 1))); }
  function open(storage) {
    let loaded;
    try { loaded = parse(storage.getItem(KEY)); } catch { loaded = { data: fresh(), issue: 'storageOff' }; }
    return { ...loaded, save(data) { try { storage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } } };
  }
  return Object.freeze({ KEY, fresh, parse, record, unlocked, open });
});
