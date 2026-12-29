/* Restore the classic, advanced and workshop pages of the paper puzzles. */
(() => {
  'use strict';

  // A current run and its entry on the level map are two copies of the
  // same attempt. Older versions sometimes wrote only one of them.
  function resumePage(page, read, done) {
    const { levels, index, drafts } = page;
    const level = levels[index];
    if (!level) return Object.assign(page, { moves: [], used: false });
    // The map and the restart button should only offer recoverable steps.
    if (page.backups) {
      for (const table of [drafts, page.backups]) {
        for (const [i, entry] of Object.entries(table)) {
          const { moves, redo, state, used } = read(levels[i], entry);
          if (done(levels[i], state) || (!moves.length && !redo.length && (!used || entry.moves.length))) {
            delete table[i];
          } else {
            table[i] = { moves, redo, used, tools: entry.tools };
          }
        }
      }
    }
    let data = page;
    let tape = read(level, data);
    const copy = drafts[index];
    if (copy && (!Array.isArray(data.moves) || tape.moves.length < data.moves.length)) {
      const other = read(level, copy);
      if (other.moves.length >= tape.moves.length && !done(level, other.state)) {
        data = copy;
        tape = other;
      }
    }
    if (copy && data !== copy && unchanged(data.moves, copy.moves)) {
      if (typeof data.used !== 'boolean') data.used = copy.used;
      if (data.tools === undefined) data.tools = copy.tools;
      if (copy.redo && (!Array.isArray(data.redo) || tape.redo.length < data.redo.length)) {
        tape.redo = copy.redo;
      }
    }
    const run = { moves: tape.moves, used: !!data.used };
    if (tape.redo) Object.assign(run, { redo: tape.redo, tools: data.tools });
    if (done(level, tape.state)) {
      delete drafts[index];
      const score = page.records[index];
      // The games with extra objectives also restore their own awards on entry.
      if (!score && !page.backups) {
        page.records[index] = {
          stars: 1 + Number(!run.used) + Number(run.moves.length <= level.par),
          best: run.moves.length,
          route: run.moves.slice(),
        };
      } else if (score && !score.route && score.best === run.moves.length) {
        score.route = run.moves.slice();
      }
    } else if (run.moves.length || run.redo?.length || run.used) {
      drafts[index] = { ...run };
    }
    return Object.assign(page, run);
  }

  // Map badges cover old entries without a cursor and reject empty or
  // broken paths. Checking the first step avoids rebuilding an entire run.
  function canResume(level, entry, restore) {
    if (!entry?.actions?.length || (Number.isInteger(entry.cursor) && entry.cursor <= 0)) return false;
    return restore(level, { ...entry, actions: [entry.actions[0]] }).cursor > 0;
  }

  // Only a complete replay can replace a missing grade. Never award a
  // second victory or change an intact score while opening a saved level.
  function restoreStars(id, earned, cursor, entry, stars, secondary) {
    if (!earned || !cursor || cursor !== entry?.actions?.length) return;
    stars[id] ??= earned;
    if (secondary) secondary[id] ??= earned;
  }

  // A slower finish cannot replace a faster score whose replay was lost.
  function bestRoute(old, moves) {
    if (old?.route && old.route.length <= moves.length) return old.route;
    if (moves.length <= (old?.best ?? Infinity)) return moves.slice();
  }

  window.BooplandPuzzleShelves = function (saved, { levels, extraLevels, applyRecipe, boot, options, done }) {
    const library = [], custom = [], sources = [];
    // An unreadable workshop entry must not shift the records of later puzzles.
    if (Array.isArray(saved?.library)) {
      saved.library.forEach((entry, index) => {
        if (typeof entry?.code !== 'string' || !Number.isSafeInteger(entry.par) || entry.par < 1) return;
        const board = applyRecipe(entry.code);
        if (!board) return;
        sources.push(index);
        library.push({ code: entry.code, par: entry.par });
        custom.push({ ...board, par: entry.par });
      });
    }

    function readPath(level, path) {
      const moves = [];
      let state = boot(level);
      if (Array.isArray(path)) {
        for (const key of path) {
          if (typeof key !== 'string' || done(level, state)) break;
          const next = options(level, state);
          if (!Object.hasOwn(next, key)) break;
          state = next[key];
          moves.push(key);
        }
      }
      return { moves, state, won: done(level, state) };
    }

    function readShelf(pack, data, links = pack.map((_, i) => i)) {
      const records = {}, drafts = {};
      for (const [i, level] of pack.entries()) {
        const key = links[i];
        const record = data?.records?.[key];
        if (record) {
          const stars = [1, 2, 3].includes(record.stars) ? record.stars : 0;
          const { moves, won } = readPath(level, record.route);
          if (won && moves.length) {
            records[i] = { stars: stars || 1, best: moves.length, route: moves };
          } else if (stars && Number.isSafeInteger(record.best) && record.best > 0) {
            // Keep the score even if an older replay can no longer be played.
            records[i] = { stars, best: record.best };
          }
        }
        const draft = data?.drafts?.[key];
        if (Array.isArray(draft?.moves)) {
          const { moves, won } = readPath(level, draft.moves);
          if (!won && (moves.length || (draft.used && !draft.moves.length))) drafts[i] = { moves, used: !!draft.used };
        }
      }
      const selected = links.indexOf(data?.index ?? 0);
      const index = Math.max(0, selected);
      const page = selected >= 0 ? data : null;
      return resumePage(
        { levels: pack, records, drafts, index, moves: page?.moves, used: page?.used },
        (level, run) => readPath(level, run.moves),
        done,
      );
    }

    const shelves = [
      readShelf(levels, saved),
      readShelf(extraLevels, saved?.extra),
      readShelf(custom, saved?.custom, sources),
    ];
    return { library, shelves };
  };

  // A run, its undo history and its active tools must always travel together.
  // Compare with this tab's previous snapshot, not with a merged save.
  const unchanged = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  function bestRecord(left, right) {
    if (!left || !right) return left || right;
    const shorter = (a, b) => a && (!b || a.length < b.length);
    const route = shorter(left.route, right.route) ? left.route : right.route;
    const record = {
      ...right,
      ...left,
      stars: Math.max(left.stars, right.stars),
      best: Math.min(left.best, right.best),
    };
    if (route?.length === record.best) record.route = route;
    else delete record.route;

    // Water saved and treasure carried are independent of the shortest route.
    for (const [amount, path] of [['reserve', 'waterRoute'], ['profit', 'profitRoute']]) {
      if (left[amount] == null && right[amount] == null) continue;
      const pick =
        (left[amount] ?? -1) > (right[amount] ?? -1) ||
        (left[amount] === right[amount] && shorter(left[path], right[path]))
          ? left : right;
      record[amount] = pick[amount];
      if (pick[path]) record[path] = pick[path];
      else delete record[path];
    }
    if (left.doubleBest || right.doubleBest) {
      const pick =
        (left.doubleBest ?? Infinity) < (right.doubleBest ?? Infinity) ||
        (left.doubleBest === right.doubleBest && left.doubleRoute)
          ? left : right;
      record.doubleBest = pick.doubleBest;
      if (pick.doubleRoute) record.doubleRoute = pick.doubleRoute;
      else delete record.doubleRoute;
    }
    if (shorter(right.blindRoute, left.blindRoute)) record.blindRoute = right.blindRoute;
    return record;
  }

  // Workshop slots are local to a tab. Two tabs can both create puzzle 1,
  // or a removed recipe can shift every later slot, so align by recipe code.
  function align(page, library, order) {
    const byCode = new Map(library.map(({ code }, i) => [code, i]));
    const indices = order.map(entry => byCode.get(entry.code));
    const aligned = { ...page, index: indices.indexOf(page.index) };
    for (const field of ['records', 'drafts', 'backups']) {
      if (!page[field]) continue;
      aligned[field] = {};
      indices.forEach((old, i) => {
        if (old !== undefined && page[field][old]) aligned[field][i] = page[field][old];
      });
    }
    return aligned;
  }

  function mergeShelf(page, remote, prior, active) {
    const live = active && page.index >= 0 ? page : remote;
    const out = live.index >= 0 ? { ...live } : { index: 0, moves: [], used: false };
    out.records = {};
    for (const i of new Set([...Object.keys(page.records), ...Object.keys(remote.records)])) {
      out.records[i] = bestRecord(page.records[i], remote.records[i]);
    }
    for (const name of ['drafts', 'backups']) {
      if (!page[name]) continue;
      const table = { ...remote[name] };
      const old = prior[name] || {};
      for (const i of new Set([...Object.keys(page[name]), ...Object.keys(old)])) {
        if (unchanged(page[name][i], old[i])) continue;
        if (page[name][i]) table[i] = page[name][i];
        else delete table[i];
      }
      out[name] = table;
    }
    return out;
  }

  function mergeShelves(restore, savePage, next, other, before) {
    const a = restore(other);
    const b = restore(before);
    const ours = new Set(next.library.map(item => item.code));
    const theirs = new Set(a.library.map(item => item.code));
    const prior = new Set(b.library.map(item => item.code));
    const library = a.library.filter(item => !prior.has(item.code) || ours.has(item.code));
    for (const item of next.library) {
      if (!theirs.has(item.code) && !prior.has(item.code)) library.push(item);
    }

    const page = align(next.custom, next.library, library);
    const remote = align(savePage(a.shelves[2]), a.library, library);
    const old = align(savePage(b.shelves[2]), b.library, library);
    if (next.mode === 2 && page.index < 0) next.mode = other.mode === 1 ? 1 : 0;
    Object.assign(next, mergeShelf(next, savePage(a.shelves[0]), savePage(b.shelves[0]), next.mode === 0));
    next.extra = mergeShelf(next.extra, savePage(a.shelves[1]), savePage(b.shelves[1]), next.mode === 1);
    next.custom = mergeShelf(page, remote, old, next.mode === 2);
    next.library = library;
  }

  function mergeSeries(limit, next, other, before) {
    const valid = limit === 160 ? /^(m|v|\d{3})\.\d{1,2}$/ : /^x?(m|\d{3})\.\d{1,2}$/;
    for (const name of ['stars', 'bonus', 'replies']) {
      if (!next[name]) continue;
      for (const [key, n] of Object.entries(other[name] || {})) {
        if (valid.test(key) && [1, 2, 3].includes(n)) next[name][key] = Math.max(next[name][key] || 0, n);
      }
    }
    const runs = {};
    for (const [key, item] of Object.entries(other.progress || {})) {
      if (valid.test(key) && Array.isArray(item?.actions)) runs[key] = item;
    }
    for (const key of new Set([...Object.keys(before.progress || {}), ...Object.keys(next.progress)])) {
      if (!valid.test(key) || unchanged(next.progress[key], before.progress?.[key])) continue;
      delete runs[key];
      if (next.progress[key]) runs[key] = next.progress[key];
    }
    for (const key of Object.keys(runs).slice(0, -limit)) delete runs[key];
    next.progress = runs;
    for (const name of ['lastBase', 'lastFolio']) {
      if (name in next && next[name] === (before[name] ?? 0) && Number.isInteger(other[name])) next[name] = other[name];
    }
  }

  function mergeRuns(next, other, before) {
    for (const [key, value] of Object.entries(other)) {
      if (/^\d{1,3}$/.test(key) && Number.isInteger(value) && value > 0 && value <= 5) {
        next[key] = Math.max(next[key] || 0, value);
      } else if (/^r\d{1,3}$/.test(key) && Array.isArray(value?.actions) && unchanged(next[key], before[key])) {
        next[key] = value;
      }
    }
    for (const key of Object.keys(before)) {
      if (/^r\d{1,3}$/.test(key) && !(key in other) && unchanged(next[key], before[key])) delete next[key];
    }
  }

  // Each hearing has three possible answers. A broken selection and a
  // broken set of completed answers must not invalidate one another.
  function readHearings(data) {
    const cases = {};
    for (const [key, value] of Object.entries(data || {})) {
      if (!/^v\.\d+$/.test(key)) continue;
      const secret = [0, 1, 2].includes(value?.secret) ? value.secret : undefined;
      const closed = Number.isInteger(value?.closed) && value.closed >= 0 && value.closed < 8 ? value.closed : 0;
      if (secret !== undefined || closed) cases[key] = { secret, closed };
    }
    return cases;
  }

  function mergeHearings(next, other, before) {
    for (const [key, value] of Object.entries(readHearings(other))) {
      if (!next[key] || unchanged(next[key], before[key])) next[key] = value;
      else next[key].closed |= value.closed;
    }
  }

  // Each key has its own baseline. Trial games never access persistent storage.
  const storage = merge => window.BooplandFeed?.storage ?? window.BooplandProgress({ merge });
  window.BooplandPuzzleSaves = {
    resumePage,
    canResume,
    restoreStars,
    bestRoute,
    shelves: (restore, savePage) => storage(mergeShelves.bind(null, restore, savePage)),
    series: limit => storage(mergeSeries.bind(null, limit)),
    runs: () => storage(mergeRuns),
    readHearings,
    hearings: () => storage(mergeHearings),
  };
})();
