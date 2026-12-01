(function (root, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./engine.js') : root.LadderRescue);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LadderStorage = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (E) {
  'use strict';
  const KEY = 'boopland-ladder-rescue-v1';
  const blank = () => ({ version: 1, completed: [], best: {}, run: null });
  function read(storage, levels) {
    try {
      const raw = storage.getItem(KEY); if (!raw) return blank();
      const p = JSON.parse(raw);
      if (p.version !== 1 || !Array.isArray(p.completed) || p.completed.length > levels.length || p.completed.some((v, i) => v !== i + 1) || !p.best || typeof p.best !== 'object' || Array.isArray(p.best)) return blank();
      const best = {};
      for (const [k, v] of Object.entries(p.best)) if (levels.some(l => String(l.id) === k) && Number.isInteger(v) && v > 0 && v <= 10000000) best[k] = v;
      const run = E.restore(p.run, levels);
      return { version: 1, completed: [...p.completed], best, run: run && run.level.id <= p.completed.length + 1 ? run : null };
    } catch { return blank(); }
  }
  function write(storage, progress, state) {
    try {
      storage.setItem(KEY, JSON.stringify({ version: 1, completed: progress.completed, best: progress.best, run: E.snapshot(state) }));
      return true;
    } catch { return false; }
  }
  return Object.freeze({ KEY, blank, read, write });
});
