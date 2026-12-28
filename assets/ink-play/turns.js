// Shared turn lifecycle. The rules module is pure and is also used by the level checks.
Ink.mount = function (r, view) {
  const $ = id => document.getElementById(id),
    { star, defs, glint } = Ink;
  const I = window.BooplandI18n,
    T = k => I.t(k),
    scope = document.documentElement.dataset.i18nScope,
    key = 'ink:' + scope + ':1';
  const paths = {
    back: 'M20 12H4m7-7-7 7 7 7',
    levels: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    help: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9c0-4 7-4 6 0 0 2-3 2-3 5m0 3v.1',
    again: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
    redo: 'M15 9l4 4-4 4M19 13H10q-6 0-6-6V5',
    undo: 'M9 4 3 10l6 6M4 10h9q8 0 7 10',
    tip: 'M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8zM10 21h4M12 17v-6m-2-1 2 2 2-2',
    close: 'M6 6l12 12M18 6 6 18',
    sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',
    mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  };
  const icon = k =>
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9"/></svg>`;
  const board = $('stage'),
    popup = $('dialog'),
    panel = $('content');
  let level = 0,
    s,
    before = null,
    trail = [],
    records = {},
    assist = false,
    selected = null,
    focus = [],
    modal = '',
    fx = null,
    locked = false,
    token = 0,
    lastResult = 0,
    showHint = false,
    auto = false,
    clock = null,
    vs = false;
  let sound = false,
    ac,
    saveStore;
  const css = matchMedia('(prefers-reduced-motion: reduce)');
  // Keep input histories independent from the original book. Rebuild positions using legal moves only.
  let plus = false,
    browse = false,
    chosen = null,
    drafts = {},
    best = {},
    shelf = [],
    log = [],
    film = null,
    slide = 0,
    design = null;
  // The new toolbar opts a book into reversible turns and recovery during animations.
  const redoButton = $('redo');
  let future = [],
    duels = {};
  let count = book.length;
  const trials = book.trials && $('challenge');
  const prefix = mode => mode === 3 ? 't:' : mode === 2 ? 'f:' : mode ? 'p:' : '';
  const identity = () =>
    (vs ? 'v:' : '') + (chosen ? 'c:' + chosen : prefix(plus) + level);
  const pages = mode => (mode === 3 && trials ? book.trials : mode === 2 && book.friendly ? book.friendly : mode ? book.special : book);
  const currentRow = () => (chosen ? view.creator.decode(chosen) : pages(plus)[level]);
  const quick = () => (plus && plus !== 2 ? T('intro') : T('quick'));
  function replay(row, path) {
    if (!Array.isArray(path)) return [];
    let at = r.start(row),
      views = [at];
    for (const m of path) {
      if (at.end || !r.moves(at).includes(m)) return [];
      at = r.apply(at, m);
      views.push(at);
    }
    return views;
  }
  function adopt(views, moves) {
    const history = [];
    for (let i = 0; i < moves.length; i++)
      if (!view.duo || vs || !views[i].turn) history.push({ ...views[i], _cut: i });
    trail = history;
    log = moves.slice();
    s = views.at(-1);
  }
  // Original saves stored undo positions, with the computer's move folded into the player's turn.
  // Match the old fields only. New boards also carry preview paths and reverse pearl faces.
  function migrateTrail() {
    const matches = (old, fresh) =>
      old === fresh ||
      (old &&
        fresh &&
        typeof old === 'object' &&
        typeof fresh === 'object' &&
        Object.keys(old).every(k => k === '_cut' || matches(old[k], fresh[k])));
    const frames = [r.start(currentRow())],
      moves = [];
    if (!matches(trail[0] || s, frames[0])) return;
    for (let i = 0; i < trail.length; i++) {
      const dest = trail[i + 1] || s;
      const prev = frames.at(-1);
      if (prev.end) return;
      const found = r.moves(prev).some(m => {
        const next = r.apply(prev, m);
        if (view.duo && !vs && !next.end) {
          const reply = r.hint(next);
          if (!r.moves(next).includes(reply)) return false;
          const after = r.apply(next, reply);
          if (!matches(dest, after)) return false;
          moves.push(m, reply);
          frames.push(next, after);
        } else {
          if (!matches(dest, next)) return false;
          moves.push(m);
          frames.push(next);
        }
        return true;
      });
      if (!found) return;
    }
    adopt(frames, moves);
  }
  function remember() {
    const id = identity();
    if (!s.end && (log?.length || future.length || (redoButton && assist && log)))
      drafts[id] = { moves: log, assist, ...(future.length ? { future } : {}) };
    else if (!s.end && !log && trail.length) drafts[id] = { position: s, trail, assist };
    else if (s.end || !trail.length) delete drafts[id];
  }
  function review(steps, title, moves = null, assistFlag = false) {
    if (!steps?.length) return;
    film = { steps, title, moves, assistFlag };
    slide = title === 'study' ? 0 : steps.length - 1;
    dialog('film');
  }
  function filmFrame() {
    const { steps, moves } = film,
      at = steps[slide];
    const sample = view.draw(at, { T, tool: () => '', selected: null, focus: [], vs, level });
    const svg = frame(sample.art, sample.h || 390).replaceAll('tabindex="0"', 'tabindex="-1"');
    const back = moves && slide < steps.length - 1 && (!view.duo || vs || !at.turn);
    return `<div class="still" inert>${svg}</div><div class="row"><button data-to="prev" ${slide ? '' : 'disabled'}>‹</button><output>${slide + 1} / ${steps.length}</output><button data-to="forward" ${slide + 1 < steps.length ? '' : 'disabled'}>›</button></div>
 <input type="range" aria-label="${T('step')}" id="scrub" min="0" max="${steps.length - 1}" value="${slide}">
 <div class="row">${back ? '<button data-to="branch">' + T('branch') + '</button>' : ''}<button class="strong" data-to="resume">${T('resume')}</button></div>`;
  }
  function record() {
    if (vs && plus === 2 && !chosen && s.end) duels[level] = s.end;
    if (!lastResult || vs) return;
    const name = identity();
    records[name] = Math.max(records[name] || 0, lastResult);
    if (!log || !log.length) return;
    const old = best[name],
      metric = view.value ? view.value(s) : -log.length;
    if (!old || lastResult > old.stars || (lastResult === old.stars && metric > old.metric))
      best[name] = { moves: log, stars: lastResult, metric, assist };
  }
  function showRoute(saved) {
    const trace = saved ? best[identity()] : { moves: log, assist };
    if (!trace?.moves?.length) return;
    const steps = replay(currentRow(), trace.moves);
    if (steps.length) review(steps, saved ? 'best' : 'review', trace.moves, trace.assist);
  }
  // Opt-in post-game review. Find a player's first loss of achievable value,
  // including the cost of the current move. Never reveal a solution or change the save.
  function turningPoint() {
    if (!trials || !r.quality || !log?.length || vs || lastResult === 3) return null;
    const frames = replay(currentRow(), log);
    for (let i = 0; i + 1 < frames.length; i++) {
      if (view.duo && frames[i].turn) continue;
      const a = r.quality(frames[i]), b = r.quality(frames[i + 1]);
      if (b < a) return { frames, i, a, b };
    }
    return null;
  }
  function album() {
    const friendly = browse === 2 && book.friendly,
      rows = pages(browse),
      day = new Date(),
      idx =
        Math.floor(
          Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86400000 + scope.length * 37,
        ) % rows.length;
    let stars = 0;
    const buttons = rows
      .map((_, i) => {
        const name = prefix(browse) + i,
          points = records[name] || 0;
        stars += points;
        const draft = drafts[(friendly || vs ? 'v:' : '') + name],
          now = plus === browse && !chosen && level === i;
        if (friendly) {
          const mark = { 1: '◆', 2: '＝', '-1': '●' }[duels[i]] || '·';
          return `<button aria-pressed="${now}" data-idx="${i}" class="${draft ? 'bookmark' : ''}">${i + 1}<small>${mark}</small></button>`;
        }
        return `<button aria-pressed="${now}" data-idx="${i}" class="${draft ? 'bookmark' : ''}">${i + 1}<small>${'★'.repeat(points) + '·'.repeat(3 - points)}</small></button>`;
      })
      .join('');
    const here = best[identity()];
    if (friendly) {
      const count = k => Object.values(duels).filter(v => v === k).length;
      return `<div class="row"><button data-to="plain">${T('main')}</button><button data-to="extra">${T('chapter')}</button></div>
      <p class="recipe">${T('fairHow')}</p>
      <div class="row"><button data-to="solo">${T('solo')}</button>${vs && plus === 2 && log?.length ? '<button data-to="review">' + T('review') + '</button>' : ''}</div>
      <div class="status">◆ ${T('green')} ${count(1)}　＝ ${count(2)}　● ${T('red')} ${count(-1)}</div>
      <div class="map">${buttons}</div>`;
    }
    return `<div class="row"><button data-to="plain" class="${browse ? '' : 'strong'}">${T('main')}</button><button data-to="extra" class="${browse && browse !== 3 ? 'strong' : ''}">${T('chapter')}</button></div>
 ${trials ? '<div class="row"><button data-to="trial" class="' + (browse === 3 ? 'strong' : '') + '">✦ ' + T('challenge') + '</button></div>' : ''}
 ${browse ? '<p class="recipe">' + T(browse === 3 ? 'trialHow' : 'newRule') + '</p>' : ''}
 <div class="row"><button data-to="day" data-idx="${idx}">${T('daily')} · ${idx + 1}</button>${view.duo ? '<button data-to="mode">' + T(vs ? 'solo' : 'duo') + '</button>' : ''}${view.creator ? '<button data-to="create">' + T('make') + '</button>' : ''}</div>
 ${book.friendly ? '<div class="row"><button data-to="friendly">' + T('fair') + '</button></div>' : ''}
 ${here || log?.length ? '<div class="row">' + (here ? '<button data-to="best">' + T('best') + ' · ' + here.moves.length + '</button>' : '') + (log?.length ? '<button data-to="review">' + T('review') + '</button>' : '') + '</div>' : ''}
 <div class="status">★ ${stars} / ${rows.length * 3}</div>
 <div class="map">${buttons}</div>`;
  }
  function enter(i, advanced, code = null, mode = vs, resume = false) {
    if (redoButton && s) {
      try {
        mergeRecords();
      } catch {
        /* Storage can be blocked. */
      }
    }
    close();
    cancel();
    plus = advanced;
    chosen = code;
    level = i;
    vs = advanced === 2 || mode;
    count = chosen ? 1 : pages(plus).length;
    future = [];
    const draft = resume && drafts[identity()];
    const row = currentRow();
    s = r.start(row);
    assist = false;
    trail = [];
    log = [];
    lastResult = 0;
    if (redoButton && Array.isArray(draft?.future)) future = draft.future;
    if (!redoButton && draft?.position && Array.isArray(draft.trail)) {
      s = draft.position;
      trail = draft.trail.slice();
      assist = draft.assist;
      log = null;
    } else if (draft?.moves) {
      const frames = replay(row, draft.moves);
      if (frames.length && !frames.at(-1).end) {
        const at = frames.at(-1);
        const path = draft.moves.slice();
        // This can also be a checkpoint from another tab waiting for the computer.
        if (redoButton && view.duo && !vs && at.turn) {
          const reply = r.hint(at);
          if (!r.moves(at).includes(reply)) return enter(level, plus, chosen, vs);
          path.push(reply);
          frames.push(r.apply(at, reply));
        }
        adopt(frames, path);
        assist = !!draft.assist;
        if (s.end) {
          controls();
          finishTurn();
          dialog('result');
          return;
        }
      }
    }
    store();
    controls();
    scene();
  }
  function openAlbum(tab) {
    browse = tab;
    dialog('levels');
  }
  function startMaker(code) {
    design = view.creator.open(code || chosen || null);
    dialog('create');
  }
  function makerContent() {
    const kit = view.creator,
      code = kit.code(design),
      stat = kit.check(design);
    const art = kit.draw(design, T);
    return `<div id="drawboard">${frame(art, kit.height)}</div>
 <p class="recipe">${T('makeHow')}</p>
 <div class="status">${stat > 0 ? T('step') + ' · ' + stat : T('invalid')}</div>
 <div class="row"><button data-to="fresh">${T('fresh')}</button>
 <button class="strong" data-to="run" ${stat > 0 ? '' : 'disabled'}>${T('try')}</button></div>
 <div class="row import"><input id="share" maxlength="64" autocomplete="off" spellcheck="false" aria-label="${T('code')}" value="${code}"><button data-to="load">${T('load')}</button></div>
 <p class="recipe">${T('copy')}</p>
 ${shelf.length ? '<div class="row">' + shelf.map((val, i) => '<button data-shelf="' + i + '">' + T('mine') + ' ' + (i + 1) + (records['c:' + val] ? ' ★' : '') + '</button>').join('') + '</div>' : ''}`;
  }
  function saveDesign() {
    if (redoButton && $('share').value.trim() !== view.creator.code(design)) return;
    if (!view.creator.check(design)) return;
    const code = view.creator.code(design);
    shelf = [code, ...shelf.filter(x => x !== code)].slice(0, 12);
    enter(0, true, code, vs, true);
  }
  panel.addEventListener('input', e => {
    if (redoButton && modal === 'create' && e.target.id === 'share') {
      // A pasted code has not replaced the board until it passes validation.
      const pending = e.target.value.trim() !== view.creator.code(design);
      panel.querySelector('[data-to=run]').disabled = pending || !view.creator.check(design);
      if (pending) panel.querySelector('.status').textContent = T('load');
      else {
        const n = view.creator.check(design);
        panel.querySelector('.status').textContent = n ? T('step') + ' · ' + n : T('invalid');
      }
    }
    if (e.target.id !== 'scrub') return;
    slide = +e.target.value;
    // Keep the active range element and pointer while stepping through a replay.
    const buffer = document.createElement('div');
    buffer.innerHTML = filmFrame();
    panel.firstElementChild.replaceWith(buffer.firstElementChild);
    panel.querySelector('.row').replaceWith(buffer.querySelector('.row'));
    panel.lastElementChild.replaceWith(buffer.lastElementChild);
  });
  panel.addEventListener('keydown', e => {
    if (modal === 'create' && e.target.closest('[data-choice]') && [' ', 'Enter'].includes(e.key)) {
      e.preventDefault();
      e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
  });

  function filtered(values, accept) {
    return Object.fromEntries(Object.entries(values || {}).filter(([key, value]) => accept(value, key)));
  }
  const isStar = pts => Number.isInteger(pts) && pts >= 1 && pts <= 3;
  const isLine = line =>
    Array.isArray(line?.moves) &&
    line.moves.length &&
    line.moves.every(Number.isInteger) &&
    isStar(line.stars) &&
    Number.isFinite(line.metric);
  const isDuel = (result, i) => !!book.friendly?.[i] && [1, 2, -1].includes(result);
  const validCode = code =>
    typeof code === 'string' && code && code.length <= 64 && view.creator.open(code, true);
  const validShelf = list => (Array.isArray(list) ? list.filter(validCode).slice(0, 12) : []);
  function mergeRecords() {
    if (!redoButton || feed) return;
    const raw = saveStore?.getItem(key);
    if (!raw) return;
    let old;
    try {
      old = JSON.parse(raw);
    } catch {
      return;
    }
    if (!old?.records) return;
    for (const [id, pts] of Object.entries(old.records)) {
      if (Number.isInteger(pts) && pts >= 1 && pts <= 3 && pts > (records[id] || 0)) records[id] = pts;
    }
    for (const [id, line] of Object.entries(old.best || {})) {
      if (!isLine(line)) continue;
      const ours = best[id];
      if (!ours || line.stars > ours.stars || (line.stars === ours.stars && line.metric > ours.metric))
        best[id] = line;
    }
    const currentResult = duels[level];
    duels = { ...duels, ...filtered(old.duels, isDuel) };
    if (plus === 2 && s.end && currentResult) duels[level] = currentResult;
    shelf = [...new Set([...(chosen ? [chosen] : []), ...validShelf(old.shelf), ...shelf])].slice(0, 12);
    // Every completed input is persisted immediately. Only this board is being edited here.
    const id = identity(),
      local = drafts[id];
    drafts = filtered(old.drafts, d => Array.isArray(d?.moves));
    if (local) drafts[id] = local;
    else delete drafts[id];
  }
  function store(checkpoint = false) {
    if (locked && !checkpoint) return;
    try {
      remember();
      mergeRecords();
      saveStore.setItem(
        key,
        JSON.stringify({
          plus,
          chosen,
          drafts,
          best,
          shelf,
          ...(redoButton ? { future, duels, pending: !!checkpoint } : {}),
          log,
          level,
          records,
          trail: trail.slice(-45),
          s,
          vs,
          assist,
          sound,
        }),
      );
    } catch {}
  }
  function beep(done = 0) {
    if (!sound) return;
    try {
      ac ||= new AudioContext();
      if (ac.state === 'suspended') ac.resume();
      const a = ac.createOscillator(),
        v = ac.createGain(),
        n = ac.currentTime;
      a.type = 'sine';
      a.frequency.setValueAtTime(done > 0 ? 710 : done < 0 ? 250 : 465, n);
      a.frequency.exponentialRampToValueAtTime(done > 0 ? 1150 : done < 0 ? 85 : 365, n + 0.095);
      v.gain.setValueAtTime(0.00001, n);
      v.gain.exponentialRampToValueAtTime(0.04, n + 0.008);
      v.gain.exponentialRampToValueAtTime(0.00001, n + (done ? 0.24 : 0.1));
      a.connect(v).connect(ac.destination);
      a.start(n);
      a.stop(n + 0.26);
    } catch {}
  }
  const listen = (el, fn) => el.addEventListener('click', fn);
  function paintBtn(el, name, iconName, show = true) {
    el.innerHTML =
      icon(iconName) + (show ? `<span class="${T(name).length > 6 ? 'long' : ''}">${T(name)}</span>` : '');
    el.title = T(name);
    el.setAttribute('aria-label', T(name));
  }
  function frame(art, sz) {
    return `<svg viewBox="0 0 400 ${sz}" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round">${defs}${art}<path d="M0 0H400V${sz}H0Z" fill="url(#linen)" pointer-events="none"/></svg>`;
  }
  function tool(k, name, tone = '') {
    return `<button data-choice="${k}" class="${tone}">${name}</button>`;
  }
  function scene() {
    const state = fx ? before : s;
    const h = { T, tool, fx, selected, before, vs, auto, level, focus };
    const p = view.draw(state, h);
    board.innerHTML = frame(p.art, p.h || 390);
    for (const el of board.querySelectorAll('text[x="200"]'))
      if (el.getComputedTextLength() > 380) {
        el.setAttribute('textLength', '380');
        el.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
    $('counter').textContent = p.count;
    $('note').textContent = locked
      ? fx?.text || p.note || quick()
      : showHint && !focus.length
        ? T('stuck')
        : s.end
          ? s.end === 2
            ? T('tie')
            : vs
              ? T(s.end === 1 ? 'greenWin' : 'redWin')
              : s.end === 1
                ? T('win')
                : T(s.error || 'loss')
          : showHint
            ? T('marked')
            : p.note || quick();
    $('note').classList.toggle('warn', !!s.end || showHint);
    $('buttons').innerHTML = p.buttons || '';
    if (redoButton) redoButton.disabled = locked || !future.length || selected != null || !log;
    $('undo').disabled = !trail.length && !locked && selected == null;
    $('chapter').disabled = $('levels').disabled = $('help').disabled = locked;
    if (trials) trials.disabled = locked;
    $('tip').disabled = locked || vs || !!s.end;
    $('stage').setAttribute('aria-busy', String(locked));
    for (const elem of document.querySelectorAll('[data-choice]')) {
      const m = elem.dataset.choice;
      elem.classList.toggle('glow', !locked && focus.includes(m));
      if (locked || s.end) {
        elem.setAttribute('aria-disabled', 'true');
        if (elem.tagName === 'BUTTON') elem.disabled = true;
        else elem.removeAttribute('tabindex');
      }
    }
    if (s.end && !locked) {
      $('buttons').innerHTML = tool('result', T('result'), 'strong');
    }
  }
  function controls() {
    $('title').textContent = T('title');
    document.title = T('title') + ' · Boopland';
    for (const k of ['again', 'undo', 'tip', 'help', 'close'])
      paintBtn($(k), k, k, !['help', 'close'].includes(k));
    if (redoButton) paintBtn(redoButton, 'redo', 'redo');
    paintBtn($('audio'), sound ? 'sound' : 'mute', sound ? 'sound' : 'mute', false);
    paintBtn($('home'), 'common.back', 'back', false);
    $('levels').innerHTML = icon('levels') + ' ' + (chosen ? T('mine') : level + 1 + ' / ' + count);
    if (plus === 2) $('levels').innerHTML = icon('levels') + ' ◆ ' + (level + 1) + ' / ' + count;
    $('chapter').textContent = T(plus ? 'main' : 'extra');
    $('chapter').title = T(plus ? 'main' : 'chapter');
    if (trials) {
      trials.setAttribute('aria-pressed', String(plus === 3));
      trials.title = T('challenge');
      trials.setAttribute('aria-label', T('challenge'));
      trials.querySelector('span').textContent = T('challenge');
    }
    $('levels').title = T('levels');
    $('levels').setAttribute('aria-label', T('levels') + ' ' + (level + 1));
  }
  function cancel() {
    token++;
    clearTimeout(clock);
    auto = false;
    fx = null;
    locked = false;
    before = null;
    clearPick();
  }
  function clearPick() {
    selected = null;
    focus = [];
    showHint = false;
  }
  function restart() {
    enter(level, plus, chosen, vs, false);
  }
  function undo() {
    close();
    if (selected != null && !locked) {
      clearPick();
      scene();
      return;
    }
    cancel();
    if (trail.length) {
      s = trail.pop();
      if (redoButton && log) future.push(log.slice(s._cut ?? 0));
      if (log) log = log.slice(0, s._cut ?? 0);
    }
    lastResult = 0;
    store();
    scene();
  }
  function redo() {
    if (!redoButton || !future.length || selected != null || locked || !log || popup.open) return;
    const chunk = future.pop();
    if (!Array.isArray(chunk) || !chunk.length) {
      future = [];
      scene();
      store();
      return;
    }
    const path = log.concat(chunk);
    const frames = replay(currentRow(), path);
    if (!frames.length) {
      future = [];
      scene();
      store();
      return;
    }
    // Undo during a computer's thinking delay can leave just the player's move in a chunk.
    const at = frames.at(-1);
    if (view.duo && !vs && !at.end && at.turn) {
      const m = r.hint(at);
      if (!r.moves(at).includes(m)) return;
      path.push(m);
      frames.push(r.apply(at, m));
    }
    cancel();
    adopt(frames, path);
    finishTurn();
    beep(s.end === 2 ? 0 : s.end);
    if (s.end) dialog('result');
  }
  function close() {
    modal = '';
    if (popup.open) popup.close();
  }
  function dialog(k) {
    if (locked) return;
    if (auto) stop();
    modal = k;
    let title = k,
      content = '';
    if (k === 'help') {
      const art = view.tutorial?.(s);
      content = `${art ? '<svg class="help-art" viewBox="0 0 400 142" stroke-linejoin="round" stroke-linecap="round">' + art + '</svg>' : ''}<p>${quick()}</p><p>${plus && scope === 'monster-outfit' ? [0, 1, 2, 3].map(v => T('item' + v)).join('\n') : T('how')}</p>${plus ? '<p class="recipe">' + (plus === 2 ? T('fairHow') : T('chapter') + ' · ' + T('newRule')) + '</p>' : ''}${vs ? '' : '<p>' + T('hintCost') + '</p>'}<div class="row"><button class="strong" data-to="resume">${T('resume')}</button></div>`;
    }
    if (k === 'help' && plus === 3 && trials) content = content.replace(T('chapter') + ' · ' + T('newRule'), T('challenge') + ' · ' + T('trialHow'));
    if (k === 'levels') content = album();
    if (k === 'film') {
      title = film.title;
      content = filmFrame();
    }
    if (k === 'create') {
      title = 'make';
      content = makerContent();
    }
    if (k === 'result') {
      const ok = s.end === 1;
      title = s.end === 2 ? 'tie' : vs ? (ok ? 'greenWin' : 'redWin') : ok ? 'win' : 'loss';
      const reason = view.result?.(s, vs) || T(s.error || (ok ? 'passed' : 'retryNote'));
      const seal = `<svg class="seal stamp" viewBox="0 0 130 57" stroke-linejoin="round" aria-hidden="true">${[0, 1, 2].map(i => star(23 + 42 * i, i === 1 ? 22 : 33, i === 1 ? 1.24 : 1, i < lastResult ? '#f3bd50' : '#e3dcc7')).join('')}</svg>`;
      content =
        (vs ? '' : seal) +
        `<p class="status">${reason}</p><div class="row">${trail.length ? '<button data-to="undo">' + T('undo') + '</button>' : ''}<button data-to="new">${T('again')}</button>${ok || vs ? '<button data-to="next" class="strong">' + T(level === count - 1 ? 'levels' : 'next') + '</button>' : ''}</div>`;
    }
    if (k === 'result' && trials) {
      const point = turningPoint();
      if (point) {
        const turn = view.duo ? 1 + point.i / 2 : point.i + 1;
        content += '<div class="diagnosis"><p>' + T('swing') + ' ' + turn + ' · ' +
          T('metric') + ' ' + view.describe(point.a) + ' → ' + view.describe(point.b) +
          '</p><button data-to="pivot">' + T('inspect') + '</button></div>';
      }
    }
    if (k === 'result' && log?.length)
      content +=
        '<div class="row"><button data-to="review">' +
        T('review') +
        ' · ' +
        log.length +
        '</button>' +
        (chosen ? '<button data-to="create">' + T('make') + '</button>' : '') +
        '</div>';
    $('heading').textContent = T(title);
    panel.innerHTML = content;
    if (!popup.open) popup.showModal();
    popup.scrollTop = 0;
    if (k === 'levels') panel.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
  }
  function stop() {
    auto = false;
    clearTimeout(clock);
    scene();
  }
  function schedule() {
    if (!auto || s.end || locked || document.hidden || popup.open) return;
    clearTimeout(clock);
    clock = setTimeout(() => action(0), 1850);
  }
  async function commit(m, robot = false) {
    if (s.end || !r.moves(s).includes(m)) return;
    if (!robot) future = [];
    if (!robot) trail.push({ ...s, _cut: log?.length });
    if (log) log = log.concat(m);
    before = s;
    clearPick();
    s = r.apply(before, m);
    locked = true;
    const id = ++token;
    // Checkpoint the committed move before awaiting a single animation frame.
    // On reload the turn log, never a transient board image, is the source of truth.
    if (redoButton && !robot && (view.animate || view.duo)) store(true);
    let beats = view.animate?.(before, s, m) || [];
    beep();
    for (const beat of beats) {
      fx = beat;
      scene();
      await new Promise(resolve => setTimeout(resolve, css.matches ? Math.min(105, beat.ms) : beat.ms));
      if (token !== id) return;
    }
    fx = null;
    if (!s.end && view.duo && !vs && !robot) {
      scene();
      await new Promise(resolve => setTimeout(resolve, css.matches ? 75 : 360));
      if (token !== id) return;
      return commit(r.hint(s), true);
    }
    finishTurn();
    if (s.end) {
      beep(s.end === 1 ? 1 : -1);
      await new Promise(resolve => setTimeout(resolve, 430));
      if (id === token && !popup.open) dialog('result');
    }
  }
  function finishTurn() {
    locked = false;
    if (s.end) {
      auto = false;
      lastResult = s.end === 1 ? Math.max(1, Math.min(r.stars ? r.stars(s) : 3, assist ? 2 : 3)) : 0;
      record();
    }
    scene();
    store();
    schedule();
  }
  function action(k) {
    if (locked || popup.open) return;
    if (k === 'result') {
      dialog(k);
      return;
    }
    if (s.end) return;
    if (k === 'study') {
      review(view.study(s, selected), 'study');
      return;
    }
    if (k === 'auto') {
      if (auto) stop();
      else {
        auto = true;
        scene();
        schedule();
      }
      return;
    }

    const x = Number.isFinite(+k) ? +k : k;
    const out = view.select ? view.select(s, x, selected) : { move: x };
    if (out.move != null) commit(out.move);
    else {
      selected = out.selected;
      scene();
      beep();
    }
  }
  function clicked(e) {
    const a = e.target.closest('[data-choice]');
    if (a) action(a.dataset.choice);
  }
  listen(board, clicked);
  listen($('buttons'), clicked);
  if (view.dropZone) {
    const [x0, y0, x1, y1] = view.dropZone;
    let drag;
    board.style.touchAction = 'none';
    board.addEventListener('pointerdown', e => {
      const el = e.target.closest('[data-choice]');
      if (!el || locked || s.end || !e.isPrimary || e.button !== 0) return;
      const svg = el.ownerSVGElement;
      const toLocal = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      drag = { el, toLocal, start: toLocal(e), id: e.pointerId };
      el.setPointerCapture(e.pointerId);
    });
    board.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return;
      const p = drag.toLocal(e);
      drag.el.setAttribute(
        'transform',
        'translate(' + (p.x - drag.start.x) + ' ' + (p.y - drag.start.y) + ')',
      );
      drag.el.setAttribute('opacity', '.82');
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      board.addEventListener(event, e => {
        if (!drag || drag.id !== e.pointerId) return;
        const { el, toLocal, start } = drag;
        drag = null;
        el.removeAttribute('opacity');
        el.removeAttribute('transform');
        if (event !== 'pointerup') return;
        const p = toLocal(e);
        if (Math.hypot(p.x - start.x, p.y - start.y) < 8) return;
        // Redraw before the synthetic click so a cancelled drop cannot select an item.
        if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1) action(el.dataset.choice);
        else scene();
      });
  }
  board.addEventListener('keydown', e => {
    if (!e.repeat && ['Enter', ' '].includes(e.key)) {
      e.preventDefault();
      clicked(e);
    }
  });
  listen($('close'), close);
  popup.addEventListener('cancel', () => {
    modal = '';
  });
  listen($('again'), () => restart());
  listen($('chapter'), () => openAlbum(!plus));
  if (trials) listen(trials, () => openAlbum(3));
  listen($('levels'), () => {
    browse = plus;
    dialog('levels');
  });
  listen($('help'), () => {
    dialog('help');
  });
  listen($('audio'), () => {
    sound = !sound;
    beep();
    controls();
    store();
  });
  listen($('undo'), undo);
  if (redoButton) {
    listen(redoButton, redo);
    document.addEventListener('keydown', e => {
      if (popup.open || e.repeat || e.altKey || !(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (!['z', 'y'].includes(k)) return;
      e.preventDefault();
      if (k === 'y' || e.shiftKey) redo();
      else undo();
    });
  }
  listen($('tip'), () => {
    if (locked || s.end || vs) return;
    if (auto) stop();
    selected = null;
    const move = r.hint(s);
    showHint = true;
    assist = true;
    focus = move == null ? [] : (view.guide ? view.guide(move, s) : [move]).map(String);
    scene();
    store();
  });
  listen(panel, e => {
    const b = e.target.closest('button');
    const piece = e.target.closest('[data-choice]');
    if (modal === 'create' && piece) {
      view.creator.toggle(design, piece.dataset.choice);
      const top = popup.scrollTop;
      dialog('create');
      popup.scrollTop = top;
      return;
    }
    if (!b) return;
    if (b.hasAttribute('data-idx')) {
      enter(+b.dataset.idx, browse, null, trials && plus === 2 && browse !== 2 ? false : vs, true);
      return;
    }
    if (b.hasAttribute('data-shelf')) {
      startMaker(shelf[+b.dataset.shelf]);
      return;
    }
    switch (b.dataset.to) {
      case 'create':
        startMaker();
        break;
      case 'fresh':
        design = view.creator.open(null);
        dialog('create');
        break;
      case 'run':
        saveDesign();
        break;
      case 'load': {
        const code = $('share').value.trim();
        const test = (!redoButton || code) && view.creator.open(code, true);
        if (!test) {
          panel.querySelector('.status').textContent = T('invalid');
          break;
        }
        design = test;
        dialog('create');
        break;
      }
      case 'friendly':
        openAlbum(2);
        break;
      case 'trial':
        if (trials) openAlbum(3);
        break;
      case 'pivot': {
        const point = turningPoint();
        if (point) {
          film = { steps: point.frames, title: 'inspect', moves: log, assistFlag: assist };
          slide = point.i;
          dialog('film');
        }
        break;
      }
      case 'solo':
        enter(0, false, null, false, true);
        break;
      case 'plain':
        openAlbum(false);
        break;
      case 'extra':
        openAlbum(true);
        break;
      case 'review':
        showRoute(false);
        break;
      case 'best':
        showRoute(true);
        break;
      case 'prev':
      case 'forward':
        slide += b.dataset.to === 'prev' ? -1 : 1;
        dialog('film');
        break;
      case 'branch':
        if (!film?.moves || slide >= film.steps.length - 1) return;
        close();
        cancel();
        future = [];
        adopt(film.steps.slice(0, slide + 1), film.moves.slice(0, slide));
        assist = film.assistFlag;
        lastResult = 0;
        store();
        scene();
        break;
      case 'resume':
        close();
        break;
      case 'undo':
        undo();
        break;
      case 'new':
        restart();
        break;
      case 'mode':
        enter(plus === browse ? level : 0, browse, plus === 2 ? null : chosen, !vs, true);
        break;
      case 'next':
        if (level < count - 1) enter(level + 1, plus, null, vs, true);
        else openAlbum(plus);
        break;
    }
  });
  addEventListener('boopland:languagechange', () => {
    controls();
    scene();
    if (modal) dialog(modal);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && auto) stop();
  });
  addEventListener('pagehide', () => {
    if (auto) stop();
    // Checkpointed books save on input. An idle page closing must not overwrite a newer tab.
    if (!redoButton) store();
  });
  const feed = window.BooplandFeed;
  let saved;
  try {
    saveStore = feed?.storage ?? localStorage;
    saved = JSON.parse(saveStore.getItem(key));
  } catch {}
  try {
    if (
      !feed &&
      saved &&
      saved.s &&
      Number.isInteger(saved.level) &&
      pages(saved.plus)[saved.level] &&
      Array.isArray(saved.trail)
    ) {
      ({
        s,
        level,
        trail,
        assist,
        records = {},
        vs,
        sound,
        plus = false,
        chosen = null,
        drafts = {},
        best = {},
        shelf = [],
        log = null,
      } = saved);
      count = chosen ? 1 : pages(plus).length;
      if (redoButton) {
        plus = plus === 3 && trials ? 3 : plus === 2 && book.friendly ? 2 : !!plus;
        vs = (plus === 2 && !!trials) || (!!view.duo && (plus === 2 || !!vs));
        duels = filtered(saved.duels, isDuel);
        records = filtered(records, isStar);
        best = filtered(best, isLine);
        drafts = filtered(drafts, d => Array.isArray(d?.moves));
        future = Array.isArray(saved.future) ? saved.future : [];
        shelf = validShelf(shelf);
        if (!Array.isArray(log)) {
          enter(level, plus, null, vs, true);
          return;
        }
        if (chosen && (!validCode(chosen) || !view.creator.check(validCode(chosen)))) {
          chosen = null;
          enter(0, false, null, vs, true);
          return;
        }
        {
          const steps = replay(currentRow(), log);
          if (!steps.length) {
            enter(level, plus, chosen, vs);
            return;
          }
          const at = steps.at(-1);
          if (view.duo && !vs && at.turn && !at.end) {
            const reply = r.hint(at);
            if (!r.moves(at).includes(reply)) {
              enter(level, plus, chosen, vs);
              return;
            }
            steps.push(r.apply(at, reply));
            log.push(reply);
          }
          adopt(steps, log);
          if (saved.pending) {
            controls();
            finishTurn();
            if (s.end) dialog('result');
            return;
          }
        }
      }
      if (!log) {
        migrateTrail();
        store();
      }
      controls();
      scene();
      if (s.end) {
        lastResult = s.end === 1 ? Math.max(1, Math.min(r.stars ? r.stars(s) : 3, assist ? 2 : 3)) : 0;
        dialog('result');
      }
    } else enter(feed?.pick(count) ?? 0, false, null, false);
  } catch {
    records = {};
    drafts = {};
    best = {};
    shelf = [];
    enter(0, false, null, false);
  }
};
