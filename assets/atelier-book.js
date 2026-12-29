/* The original workshop save format keeps stars, drafts and artwork independently. */
(() => {
  'use strict';

  const object = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const index = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
  const array = (x, size, valid) =>
    Array.isArray(x) && (size === null || x.length === size) && x.every(valid);
  const pair = x => array(x, 2, Number.isFinite);
  const bool = x => typeof x === 'boolean';
  const pen = x => bool(x) || x === 2;
  // A tap stores x, y and the die. A drag also records rotation and scale.
  const stamp = p => array(p, null, Number.isFinite) && index(p[2], 4) &&
    (p.length === 3 || (p.length === 5 && p[4] > 0));
  const frame = f => object(f) && object(f.pick) && array(f.keys, 3, k => index(k, 8)) &&
    new Set(f.keys).size === 3 && [f.a, f.b, f.final].every(k => index(k, 256)) &&
    Object.entries(f.pick).every(([k, side]) => f.keys.includes(+k) && index(side, 2));

  // Artwork is also rendered in the album and its previews, before the player opens it.
  const valid = {
    'twin-cut': s =>
      index(s.n, 88) && array(s.x, s.n + 1, Number.isFinite) &&
      array(s.eyes, 2, pair) && array(s.sleep, 2, bool) && index(s.die ?? 0, 4) &&
      array(s.marks ?? [], null, stamp) && array(s.crowns ?? [0, 0], 2, k => index(k, 6)),
    'foam-kitten': s =>
      pen(s.pen) && Number.isFinite(s.used) &&
      array(s.lines, null, line => Array.isArray(line) && pen(line[0]) &&
        array(line[1], null, p => array(p, 3, Number.isFinite) && p[2] >= 0)),
    'sketch-fish': (s, page) =>
      array(s.fins, 2, fin => fin === null || (array(fin, null, pair) && fin.length >= 3)) &&
      (!s.ghost || array(s.ghost, null, pair)) &&
      (!page.special || array(s.turns, 3 + Math.floor(page.level / 5), x => [-1, 0, 1].includes(x))),
    'gilded-flowers': (s, page) =>
      array(s.tiles, page.special || page.level >= 12 ? 16 : 9, k => index(k, 16)),
    'curl-salon': s =>
      array(s.locks, 7, Number.isFinite) && index(s.acc, 4) &&
      array(s.plaits ?? [[], []], 2, row => array(row, null, k => k === 0 || k === 2)),
    'thirty-winters': (s, page) =>
      array(s.photos, 4, k => index(k, 4)) && new Set(s.photos).size === 4 &&
      array(s.revealed ?? [], null, k => index(k, 32)) &&
      index(s.tips ?? 0, 33) && index(s.attempt ?? 0, Number.MAX_SAFE_INTEGER) &&
      (!page.special || (index(s.frame, 4) && array(s.film, 4, frame))),
    'nest-test': s =>
      array(s.arms, null, arm => array(arm, 3, Number.isFinite) && index(arm[0], 3) && index(arm[1], 3)) &&
      array(s.ties, null, k => typeof k === 'string') && array(s.pad, 2, bool),
  };

  function stars(data, count) {
    const result = {};
    for (let i = 0; i < count; i++) {
      const score = data?.[i];
      if (Number.isInteger(score) && score >= 1 && score <= 3) result[i] = score;
    }
    return result;
  }

  const slot = page => page.free ? 'free' : (page.special ? 'extra:' : 'main:') + page.level;
  const load = (data, { slug, count, extraCount, colors }) => {
    function usable(page) {
      return object(page) && object(page.S) && bool(page.free) &&
        (page.special == null || bool(page.special)) && !(page.free && page.special) &&
        index(page.level, page.special ? extraCount : count) && index(page.paletteIndex, colors) &&
        valid[slug](page.S, page);
    }
    function trail(items, page) {
      if (!Array.isArray(items)) return [];
      const stack = [];
      // A free drawing can move between base levels. A colour change also
      // counts as an edit, even when the brush marks are identical.
      const key = row => JSON.stringify([row[0], row[1], row[2] ?? page.level]);
      let last = key([page.S, page.paletteIndex]);
      for (const row of items.slice(-18).reverse()) {
        if (!Array.isArray(row) || !(row.length === 2 ||
          (row.length === 3 && page.free && index(row[2], count)))) continue;
        if (!usable({ ...page, S: row[0], paletteIndex: row[1], level: row[2] ?? page.level })) continue;
        const id = key(row);
        if (last !== id) stack.push(row);
        last = id;
      }
      return stack.reverse();
    }
    function entry(value) {
      const draft = value?.draft;
      if (!object(draft)) return;
      const past = trail(value.trail, draft);
      if (usable(draft)) return { draft, trail: past, redo: trail(value.redo, draft) };
      // The page identity must survive. The last brush stroke and palette
      // may not, so fall back to a validated checkpoint on this same page.
      if (!past.length) return;
      const [S, paletteIndex, level = draft.level] = past.pop();
      return { draft: { ...draft, S, paletteIndex, level }, trail: past, redo: [] };
    }
    const active = entry(data);
    const book = {
      level: index(data?.level, count) ? data.level : 0,
      stars: stars(data?.stars, count),
      extra: stars(data?.extra, extraCount),
      draft: active?.draft || null,
      list: Array.isArray(data?.list) ? data.list.filter(usable).slice(0, 12) : [],
      folders: {},
    };
    for (const key of ['main', 'free', 'extra']) {
      const page = data?.folders?.[key];
      if (usable(page) && key === (page.free ? 'free' : page.special ? 'extra' : 'main')) {
        book.folders[key] = page;
      }
    }
    if (object(data?.pages)) {
      book.pages = {};
      for (const [key, value] of Object.entries(data.pages)) {
        const page = entry(value);
        if (page && key === slot(page.draft)) book.pages[key] = page;
      }
    }
    if (active && (data.trail || data.redo)) Object.assign(book, active);
    if (slug === 'foam-kitten' && typeof data?.day === 'string') {
      book.day = data.day;
      book.picks = Array.isArray(data.picks) ? data.picks.filter(usable).slice(0, 4) : [];
    }
    return book;
  };
  window.BooplandAtelierBook = load;

  window.BooplandAtelierSession = options => {
    const { storage, key } = options;
    const read = () => {
      try {
        return storage().getItem(key);
      } catch {
        return null;
      }
    };
    const pages = new Map();
    function unpack(raw) {
      let data;
      try {
        data = JSON.parse(raw);
      } catch {}
      const book = load(data, options);
      // Migrate the three old folders first. A newer page or active draft wins.
      for (const draft of Object.values(book.folders)) {
        pages.set(slot(draft), { draft, trail: [], redo: [] });
      }
      for (const [k, page] of Object.entries(book.pages || {})) pages.set(k, page);
      if (book.draft) pages.set(slot(book.draft), {
        draft: book.draft, trail: book.trail || [], redo: book.redo || [],
      });
      book.folders = {};
      delete book.pages;
      delete book.trail;
      delete book.redo;
      return book;
    }
    let published = read(), seen = published;
    const book = unpack(published);
    const signature = JSON.stringify;
    let previousList = new Set(book.list.map(item => signature(item)));
    function sync(passive = false) {
      const raw = read();
      // A background tab must not publish its old canvas over a newer one.
      if (passive && raw !== published) return false;
      if (!raw || raw === seen) return true;
      const other = unpack(raw);
      for (const name of ['stars', 'extra']) {
        for (const [i, n] of Object.entries(other[name])) {
          book[name][i] = Math.max(n, book[name][i] || 0);
        }
      }
      const fresh = book.list.filter(item => !previousList.has(signature(item)));
      const unique = new Set();
      book.list = [...fresh, ...other.list, ...book.list].filter(item => {
        const value = signature(item);
        if (unique.has(value)) return false;
        unique.add(value);
        return true;
      }).slice(0, 12);
      if (other.day) {
        book.day = other.day;
        book.picks = other.picks;
      }
      seen = raw;
      return true;
    }

    // A gallery may stay open past midnight or while another tab edits a cup.
    // Apply the displayed action by artwork, without republishing the canvas.
    function choose(item, selected, day) {
      sync();
      const picks = book.day === day ? book.picks : [];
      const at = picks.findIndex(other => signature(other) === signature(item));
      if (selected && at < 0) picks.unshift(item);
      if (!selected && at >= 0) picks.splice(at, 1);
      book.day = day;
      book.picks = picks.slice(0, 4);
      try {
        const data = JSON.parse(seen);
        data.day = day;
        data.picks = book.picks;
        const next = JSON.stringify(data);
        storage().setItem(key, next);
        if (published === seen) published = next;
        seen = next;
        return true;
      } catch {
        return false;
      }
    }

    function save(draft, trail, redo, passive = false) {
      if (!sync(passive)) return true;
      const k = slot(draft);
      if (!draft.free && !draft.special) book.level = draft.level;
      book.draft = draft;
      const current = { draft, trail: trail.slice(-18), redo: redo.slice(-18) };
      pages.set(k, current);
      const others = Object.fromEntries(pages);
      delete others[k];
      const data = { ...book, ...current, pages: others };
      function publish(text) {
        storage().setItem(key, text);
        published = seen = text;
        previousList = new Set(book.list.map(item => signature(item)));
      }
      try {
        publish(JSON.stringify(data));
      } catch {
        // Give priority to the drawings. History stays available in this tab.
        try {
          publish(JSON.stringify(data, (name, value) =>
            name === 'trail' || name === 'redo' ? undefined : value));
        } catch {
          return false;
        }
      }
      return true;
    }
    return { book, save, sync, choose, page: (level, special, free) => pages.get(slot({ level, special, free })) };
  };
})();
