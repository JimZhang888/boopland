/* Persistent drafts for the seven workshops with per-game artwork validators. */
(() => {
  'use strict';
  const object = value => !!value && typeof value === 'object' && !Array.isArray(value);
  const index = (value, count) => Number.isInteger(value) && value >= 0 && value < count;
  const slot = draft => draft.free ? 'free' : 'main-' + draft.level;
  const signature = value => JSON.stringify(value);

  window.BooplandWorkshopBook = function ({ storage, key, count, story, serial, valid }, initial) {
    function usable(draft) {
      if (!object(draft) || !index(draft.level, count) || !index(draft.paletteIndex, 5) ||
          typeof draft.free !== 'boolean' || (story && draft.free) || !object(draft.S)) return false;
      try {
        return valid(draft.S, draft.level, draft.free);
      } catch {
        return false;
      }
    }
    function tail(entries) {
      // Dense icing paths need a larger allowance than individual moves.
      let budget = serial === 455 ? 70000 : 24000;
      let start = entries.length;
      while (start && start > entries.length - 48) {
        budget -= signature(entries[start - 1]).length;
        if (budget < 0 && start < entries.length) break;
        start--;
      }
      return entries.slice(start);
    }
    function read() {
      try {
        return storage().getItem(key);
      } catch {
        return null;
      }
    }
    function decode(text) {
      try {
        return JSON.parse(text);
      } catch {
        return null;
      }
    }
    function history(items, draft) {
      if (!Array.isArray(items)) return [];
      const stack = [];
      let last = signature([draft.S, draft.paletteIndex]);
      for (const row of items.slice(-48).reverse()) {
        if (!Array.isArray(row) || row.length !== 2 ||
          !usable({ ...draft, S: row[0], paletteIndex: row[1] })) continue;
        const id = signature(row);
        if (last !== id) stack.push(row);
        last = id;
      }
      return tail(stack.reverse());
    }
    function list(items) {
      return Array.isArray(items) ? items.filter(usable).slice(0, 12) : [];
    }
    function distinct(values, limit) {
      const seen = new Set();
      const result = [];
      for (const value of values) {
        const id = signature(value);
        if (seen.has(id)) continue;
        result.push(value);
        if (result.length === limit) break;
        seen.add(id);
      }
      return result;
    }
    const book = { level: 0, stars: {}, list: [], draft: null, pages: {} };
    let priorList = new Set();
    let priorCodes = new Set();
    const priorPlates = new Map();
    function lockAlbum() {
      priorList = new Set(book.list.map(signature));
      if (serial === 463) priorCodes = new Set(book.codes);
      if (serial === 442) {
        for (const [k, item] of Object.entries(book.plates || {})) priorPlates.set(k, signature(item));
      }
    }
    function accept(record) {
      const d = record?.draft;
      if (!object(d)) return;
      const trail = history(record.trail, d);
      const intact = usable(d);
      if (!intact && !trail.length) return;
      // An interrupted save may leave only a checkpoint. Its redo branch
      // belongs to the lost edit and cannot be reused on the recovered one.
      const last = !intact && trail.pop();
      const draft = intact ? d : { ...d, S: last[0], paletteIndex: last[1] };
      book.pages[slot(draft)] = { draft, trail, redo: intact ? history(record.redo, d) : [] };
      return draft;
    }
    function merge(data) {
      if (!object(data)) return;
      if (index(data.level, count)) book.level = data.level;
      for (let i = 0; i < count; i++) {
        const n = data.stars?.[i];
        if ([1, 2, 3].includes(n)) book.stars[i] = Math.max(book.stars[i] || 0, n);
      }
      // Migrate the two old folders first. A newer page or active draft wins.
      accept({ draft: data.folders?.main });
      accept({ draft: data.folders?.free });
      for (const page of Object.values(data.pages || {})) accept(page);
      const active = accept(data);
      if (active) book.draft = active;
      const fresh = book.list.filter(item => !priorList.has(signature(item)));
      book.list = distinct([...fresh, ...list(data.list), ...book.list], 12);
      if (serial === 442 && object(data.plates)) {
        for (const [i, plate] of Object.entries(data.plates)) {
          if (!usable(plate) || plate.level !== Number(i) || plate.free) continue;
          if (priorPlates.get(i) !== signature(book.plates?.[i])) continue;
          book.plates ??= {};
          book.plates[i] = plate;
        }
      }
      if (serial === 463) {
        const codes = Array.isArray(data.codes) ? data.codes.filter(x =>
          typeof x === 'string' && /^[1-5]{6}$/.test(x) && x !== '333333' &&
          Array.from(x, Number).reduce((a, b) => a + b, 0) === 18) : [];
        const local = book.codes.filter(x => !priorCodes.has(x));
        book.codes = distinct([...local, ...codes, ...book.codes], 6);
      }
      if (serial === 466 && object(data.traces)) {
        for (let i = 0; i < 18; i++) {
          if (data.traces[i] !== true) continue;
          book.traces ??= {};
          book.traces[i] = true;
        }
      }
    }
    if (serial === 463) book.codes = [];
    let published = read(), seen = published;
    merge(initial ?? decode(published));
    lockAlbum();

    function sync(passive = false) {
      const raw = read();
      if (passive && raw !== published) return false;
      if (raw && raw !== seen) {
        merge(decode(raw));
        seen = raw;
      }
      return true;
    }
    function save(draft, trail, redo, passive = false) {
      if (!sync(passive)) return true;
      if (!draft.free) book.level = draft.level;
      book.draft = draft;
      const current = { draft, trail: tail(trail), redo: tail(redo) };
      book.pages[slot(draft)] = current;
      const pages = { ...book.pages };
      delete pages[slot(draft)];
      const data = { ...book, ...current, pages };
      function write(text) {
        if (text !== seen) storage().setItem(key, text);
        published = seen = text;
        lockAlbum();
      }
      try {
        write(signature(data));
      } catch {
        // Preserve actual artwork first. Local edits still have both stacks.
        try {
          write(JSON.stringify(data, (k, v) => k === 'trail' || k === 'redo' ? undefined : v));
        } catch {
          return false;
        }
      }
      return true;
    }
    return { book, save, sync, page: (level, free) => book.pages[slot({ level, free })] };
  };
})();
