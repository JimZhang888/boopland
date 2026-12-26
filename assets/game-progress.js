/* One instance per game page. Feed games keep using the loader's memory store.
   No extra keys or schema changes. Other games do not load this script. */
(() => {
  'use strict';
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

  window.BooplandProgress = function ({scores = {}, levels = [], merge} = {}) {
    let key, original, own, authorized;
    // Only a new action may take over an updated save. A delayed AI reply,
    // animation, visibility change or closing an old tab cannot do that.
    function interact(event) {
      if (!key || event.target.closest?.('a[href]') || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.type === 'keydown' && /^(Tab|Escape|Alt|Control|Meta|F\d+)$/.test(event.key)) return;
      try { authorized = localStorage.getItem(key); } catch { /* Storage disabled. */ }
    }
    if (!window.BooplandFeed) {
      window.addEventListener('pointerdown', interact, true);
      window.addEventListener('keydown', interact, true);
    }
    return {
      getItem(name) {
        const text = localStorage.getItem(name);
        if (!key) {
          key = name;
          original = authorized = text;
        }
        return text;
      },
      setItem(name, text) {
        if (text === own) return;
        const current = localStorage.getItem(name);
        if (key && current !== authorized) {
          // Keep a baseline even when this page started with an empty save.
          // If play resumes here, the next move should update only its own slot.
          own = text;
          return;
        }
        let result = text;
        // Comparing with our *unmerged* last snapshot also keeps a foreign
        // record on subsequent turns without changing this tab's live board.
        if (current && current !== (own ?? original)) {
          const next = parse(text), other = parse(current), before = parse(own ?? original);
          for (const [field, rule] of Object.entries(scores)) records(next[field], other[field], rule);
          for (const field of levels) slots(next[field], other[field], before[field]);
          for (const field of ['muted', 'sound']) {
            if (typeof other[field] === 'boolean' && before[field] === next[field]) next[field] = other[field];
          }
          merge?.(next, other, before, slots);
          result = JSON.stringify(next);
        }
        if (current !== result) localStorage.setItem(name, result);
        key = name;
        authorized = result;
        own = text;
      }
    };
  };
})();
