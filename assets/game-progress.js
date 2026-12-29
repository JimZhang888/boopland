/* One instance per game page. Feed games keep using the loader's memory store.
   No extra keys or schema changes. Other games do not load this script. */
(() => {
  'use strict';
  const store = () => window.BooplandStorage ?? localStorage;
  const parse = text => {
    try {
      const value = JSON.parse(text);
      if (value && typeof value === 'object' && !Array.isArray(value)) return value;
    } catch { /* A damaged save is repaired by the game's own validation. */ }
    return {};
  };

  // Merge records by level. 0 means "not completed" in the shortest-route games.
  function records(next, other, rule) {
    if (!next || !other) return;
    for (const [i, value] of Object.entries(other)) {
      if (!/^(0|[1-9]\d{0,4})$/.test(i) || (Array.isArray(next) && +i >= next.length)) continue;
      if (!Number.isSafeInteger(value) || value <= 0) continue;
      const n = next[i] || 0;
      if (rule === 'min') next[i] = n ? Math.min(n, value) : value;
      if (rule === 'max') next[i] = Math.max(n, value);
      if (rule === 'flags') next[i] = n | value;
    }
  }

  // Never splice two move histories together. Only replace whole untouched slots.
  function slots(next, other, before) {
    if (!next || !other) return;
    for (const [i, item] of Object.entries(other)) {
      if (!/^(0|[1-9]\d{0,4})$/.test(i) || (Array.isArray(next) && +i >= next.length)) continue;
      if (JSON.stringify(next[i]) === JSON.stringify(before?.[i])) next[i] = item;
    }
  }

  // An old album may still contain pieces evicted by a newer tab. Only
  // promote local additions and edits, then fill the shelf from storage.
  function album(next, other, before, { field, limit = Infinity, id = JSON.stringify, valid }) {
    if (!Array.isArray(next[field]) || !Array.isArray(other[field])) return;
    const old = Array.isArray(before[field]) ? before[field].filter(valid) : [];
    const known = new Map(old.map(item => [id(item), JSON.stringify(item)]));
    const seen = new Set(), items = [];
    function insert(item) {
      if (items.length >= limit || !valid(item)) return;
      const key = id(item);
      if (seen.has(key)) return;
      seen.add(key);
      items.push(item);
    }
    next[field].forEach((item, i) => {
      if (!valid(item)) return;
      const key = id(item);
      if (known.get(key) !== JSON.stringify(item) || (i === 0 && old.length && id(old[0]) !== key)) insert(item);
    });
    other[field].forEach(insert);
    next[field] = items;
  }

  const soundFields = ['muted', 'sound', 'audio', 'sounds', 'mute', 'silent'];
  window.BooplandProgress = function ({scores = {}, levels = [], collection, settings = {}, merge} = {}) {
    const fields = new Set([...soundFields, ...Object.keys(settings)]);
    const validSetting = (field, value) => soundFields.includes(field)
      ? typeof value === 'boolean'
      : Object.hasOwn(settings, field) && Array.isArray(settings[field]) && settings[field].includes(value);
    let key, original, own, authorized, published;
    // A sibling may have changed only the playback speed while the local
    // computer player is thinking. Its pending move still belongs to this
    // board. Require the entire non-settings payload to match our last write.
    function sameBoard(text) {
      if (text === published) return true;
      if (!text || !published || authorized === undefined) return false;
      const latest = parse(text), last = parse(published);
      if (!Object.keys(last).some(field => !fields.has(field))) return false;
      for (const field of fields) {
        if (last[field] === latest[field]) continue;
        if (!validSetting(field, latest[field])) return false;
        delete latest[field];
        delete last[field];
      }
      return JSON.stringify(latest) === JSON.stringify(last);
    }
    // Only a new action may take over an updated save. A delayed AI reply,
    // animation, visibility change or closing an old tab cannot do that.
    function interact(event) {
      if (!key || event.target.closest?.('a[href]') || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.type === 'keydown' && /^(Tab|Escape|Alt|Control|Meta|F\d+)$/.test(event.key)) return;
      try { authorized = store().getItem(key); } catch { /* Storage disabled. */ }
    }
    if (!window.BooplandFeed) {
      window.addEventListener('pointerdown', interact, true);
      window.addEventListener('keydown', interact, true);
    }
    return {
      // Opening a menu counts as a gesture but does not mean this board
      // should replace one saved elsewhere. Check before passive writes.
      canCheckpoint(name) {
        return !key || name !== key || sameBoard(store().getItem(name));
      },
      getItem(name) {
        const text = store().getItem(name);
        if (!key) {
          key = name;
          original = authorized = published = text;
        }
        return text;
      },
      setItem(name, text, setting) {
        const settingOnly = fields.has(setting);
        if (text === own && !settingOnly) return;
        const current = store().getItem(name);
        if (key && current !== authorized && (authorized === undefined || !sameBoard(current))) {
          // Keep a baseline even when this page started with an empty save.
          // If play resumes here, the next move should update only its own slot.
          own = text;
          return;
        }
        // Another tab removed the run on completion or reset. A settings
        // change is not a request to restart it from an old board.
        if (settingOnly && current === null && published != null) {
          own = text;
          authorized = undefined;
          return;
        }
        let result = text;
        // Comparing with our *unmerged* last snapshot also keeps a foreign
        // record on subsequent turns without changing this tab's live board.
        if (current && current !== (own ?? original)) {
          const next = parse(text), other = parse(current), before = parse(own ?? original);
          // A volume, speed or display change does not resume an older game.
          // Block timers and pagehide until the player interacts again.
          if (settingOnly && current !== published && validSetting(setting, next[setting]) &&
              Object.keys(other).length) {
            const previous = parse(published);
            previous[setting] = other[setting];
            // A sibling may have changed another setting on this same board.
            if (JSON.stringify(previous) !== JSON.stringify(other) && !sameBoard(current)) {
              if (other[setting] !== next[setting]) {
                other[setting] = next[setting];
                store().setItem(name, JSON.stringify(other));
              }
              key = name;
              own = text;
              authorized = undefined;
              return;
            }
          }
          for (const [field, rule] of Object.entries(scores)) records(next[field], other[field], rule);
          for (const field of levels) slots(next[field], other[field], before[field]);
          if (collection) album(next, other, before, collection);
          for (const field of fields) {
            if (field !== setting && validSetting(field, other[field]) && before[field] === next[field] &&
                (field === 'muted' || field === 'sound' || validSetting(field, next[field]))) next[field] = other[field];
          }
          merge?.(next, other, before, slots);
          result = JSON.stringify(next);
        }
        if (current !== result) store().setItem(name, result);
        key = name;
        authorized = published = result;
        own = text;
      },
      removeItem(name) {
        // A delayed loss or victory must not erase another tab's newer run.
        if (!key || name !== key || window.BooplandFeed) return;
        const current = store().getItem(name);
        if (current !== authorized) return;
        if (current !== null) store().removeItem(name);
        original = authorized = published = null;
        own = undefined;
      }
    };
  };
})();
