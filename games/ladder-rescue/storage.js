(function (root, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./engine.js') : root.LadderRescue);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LadderStorage = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (E) {
  'use strict';
  const KEY = 'boopland-ladder-rescue-v1';
  const blank = () => ({ version: 1, completed: [], crystals: [], best: {}, run: null });
  function read(storage, levels) {
    try {
      const raw = storage.getItem(KEY); if (!raw) return blank();
      const p = JSON.parse(raw);
      if (p.version !== 1 || !Array.isArray(p.completed) || p.completed.length > levels.length || p.completed.some((v, i) => v !== i + 1) || !p.best || typeof p.best !== 'object' || Array.isArray(p.best)) return blank();
      const best = {};
      for (const [k, v] of Object.entries(p.best)) if (levels.some(l => String(l.id) === k) && Number.isInteger(v) && v > 0 && v <= 10000000) best[k] = v;
      const run = E.restore(p.run, levels);
      const crystals = Array.isArray(p.crystals) ? p.completed.filter(id=>id>20 && p.crystals.includes(id)) : [];
      const valid = run && run.level.id <= p.completed.length + (run.status==='won'?0:1);
      return {version:1, completed:[...p.completed], crystals, best, run:valid?run:null};
    } catch { return blank(); }
  }
  function write(storage, progress, state) {
    try {
      storage.setItem(KEY, JSON.stringify({ version: 1, completed: progress.completed, crystals:progress.crystals, best: progress.best, run: state ? E.snapshot(state) : null }));
      return true;
    } catch { return false; }
  }
  return Object.freeze({ KEY, blank, read, write });
});
