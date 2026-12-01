(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.DominoStorage = factory(root.DominoEngine);
})(typeof globalThis === 'object' ? globalThis : this, function (E) {
  'use strict';
  const KEY = 'boopland-domino-tiling-v1';
  function blank() { return { version: 1, current: 0, states: {}, stars: {} }; }
  function parse(raw, levels) {
    const archive = blank();
    try {
      const value = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!value || value.version !== 1) return archive;
      if (Number.isInteger(value.current) && value.current >= 0 && value.current < levels.length) archive.current = value.current;
      for (const p of levels) {
        if (value.states && Object.hasOwn(value.states, p.id)) archive.states[p.id] = E.restore(p, value.states[p.id]);
        if (value.stars && [1, 2, 3].includes(value.stars[p.id])) archive.stars[p.id] = value.stars[p.id];
      }
    } catch { /* Corrupt saves become a fresh notebook. */ }
    return archive;
  }
  function create(storage, levels) {
    let available = !!storage;
    return {
      get available() { return available; },
      load() {
        try { return parse(storage.getItem(KEY), levels); }
        catch { available = false; return blank(); }
      },
      save(archive) {
        try { storage.setItem(KEY, JSON.stringify(archive)); available = true; return true; }
        catch { available = false; return false; }
      }
    };
  }
  return Object.freeze({ KEY, blank, parse, create });
});
