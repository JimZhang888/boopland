(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.RollingBlockStorage = factory(root.RollingBlock);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (E) {
  'use strict';
  // I/O is kept outside the pure engine. Even the storage object is injected.
  function loadSave(storage, levels, name = 'boopland-rolling-block-v1') {
    const blank = { run: E.createRun(levels[0]), best: {}, available: true, recovered: false };
    let text;
    try { text = storage.getItem(name); }
    catch { return { ...blank, available: false }; }
    try {
      if (!text) return blank;
      const data = JSON.parse(text);
      if (!data || data.version !== 1 || !data.best || typeof data.best !== 'object' || Array.isArray(data.best)) return { ...blank, recovered: true };
      const best = {};
      for (const l of levels) {
        const b = data.best[l.id];
        if (b && Number.isInteger(b.moves) && b.moves >= l.par && b.moves <= 10000 && Number.isInteger(b.stars) && b.stars >= 1 && b.stars <= 3) best[l.id] = { moves: b.moves, stars: b.stars };
      }
      // Old best records contain just numbers. New ones may also carry a verified win.
      for (const l of levels) {
        const route = data.best[l.id]?.route;
        if (!best[l.id] || !Array.isArray(route) || route.length !== best[l.id].moves) continue;
        const replay = E.restore([l], {levelId:l.id,path:route,hinted:false});
        if (replay?.state.status === 'won') best[l.id].route = route;
      }
      const run = E.restore(levels, data.run);
      return { ...blank, best, run: run || blank.run, recovered: !run };
    } catch { return { ...blank, recovered: true }; }
  }
  function writeSave(storage, run, best, name = 'boopland-rolling-block-v1') {
    if (run.path.length > 10000) return false;
    try { storage.setItem(name, JSON.stringify({ version: 1, run: E.pack(run), best })); return true; }
    catch { return false; }
  }
  return Object.freeze({ loadSave, writeSave });
});
