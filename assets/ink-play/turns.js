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
    slide = 0;
  // The new toolbar opts a book into reversible turns and recovery during animations.
  const redoButton = $('redo');
  // A full disk may leave several unfinished levels in this page. Remember
  // each original slot, so a newer draft in another tab still takes priority.
  const unsaved = new Map();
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
    // Keep the slider anchored even on a terminal frame or the computer's turn.
    const branch = moves ? `<button data-to="branch" ${back ? '' : 'disabled'}>${T('branch')}</button>` : '';
    const image = sample.caption
      ? `<div class="still"><div class="match-view" inert>${svg}</div><p class="match-rule">${sample.caption}</p></div>`
      : `<div class="still" inert>${svg}</div>`;
    const position = n => `${n} / ${steps.length}`;
    return `${image}<div class="row"><button data-to="prev" aria-label="${T('step')} ${position(Math.max(1, slide))}" ${slide ? '' : 'disabled'}>‹</button><output>${position(slide + 1)}</output><button data-to="forward" aria-label="${T('step')} ${position(Math.min(steps.length, slide + 2))}" ${slide + 1 < steps.length ? '' : 'disabled'}>›</button></div>
 <input type="range" aria-label="${T('step')}" aria-valuetext="${position(slide + 1)}" id="scrub" min="0" max="${steps.length - 1}" value="${slide}">
 <div class="row">${branch}<button class="strong" data-to="resume">${T('resume')}</button></div>`;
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
  function rating(at, helped) {
    return at.end === 1 ? Math.max(1, Math.min(r.stars ? r.stars(at) : 3, helped ? 2 : 3)) : 0;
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
  function todayIndex() {
    const day = new Date();
    const number = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86400000;
    return (number + scope.length * 37) % pages(browse).length;
  }
  window.BooplandDay?.onChange(() => {
    if (modal !== 'levels') return;
    const button = panel.querySelector('[data-to="day"]');
    if (!button) return;
    const index = todayIndex();
    button.dataset.idx = index;
    button.textContent = T('daily') + ' · ' + (index + 1);
  });
  function album() {
    const friendly = browse === 2 && book.friendly,
      rows = pages(browse),
      idx = todayIndex();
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
    const tab = (type, name, current) =>
      `<button data-to="${type}" aria-pressed="${browse === current}">${name}</button>`;
    const nav = tab('plain', T('main'), false) + tab('extra', T('chapter'), true) +
      (trials ? tab('trial', '✦ ' + T('challenge'), 3) : '') +
      (book.friendly ? tab('friendly', T('fair'), 2) : '');
    const page = info => `<div class="row booknav">${nav}</div>
      <div class="bookpane">${info}<div class="map">${buttons}</div></div>`;
    if (friendly) {
      const count = k => Object.values(duels).filter(v => v === k).length;
      return page(`<p class="recipe">${T('fairHow')}</p>
      <div class="row"><button data-to="solo">${T('solo')}</button>${vs && plus === 2 && log?.length ? '<button data-to="review">' + T('review') + '</button>' : ''}</div>
      <div class="status">◆ ${T('green')} ${count(1)}　＝ ${count(2)}　● ${T('red')} ${count(-1)}</div>`);
    }
    return page(`${browse ? '<p class="recipe">' + T(browse === 3 ? 'trialHow' : 'newRule') + '</p>' : ''}
 <div class="row"><button data-to="day" data-idx="${idx}">${T('daily')} · ${idx + 1}</button>${view.duo ? '<button data-to="mode">' + T(vs ? 'solo' : 'duo') + '</button>' : ''}${view.creator ? '<button data-to="create">' + T('make') + '</button>' : ''}</div>
  ${here || log?.length ? '<div class="row">' + (here ? '<button data-to="best">' + T('best') + ' · ' + here.moves.length + '</button>' : '') + (log?.length ? '<button data-to="review">' + T('review') + '</button>' : '') + '</div>' : ''}
 <div class="status">★ ${stars} / ${rows.length * 3}</div>`);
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
    if (!Array.isArray(draft?.moves) && draft?.position && Array.isArray(draft.trail)) {
      s = draft.position;
      trail = draft.trail.slice();
      assist = !!draft.assist;
      log = null;
      migrateTrail();
      if (!log) {
        s = r.start(row);
        trail = [];
        log = [];
        assist = false;
      }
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
    if (redoButton && draft?.future) future = redoStack(s, draft.future, vs);
    store();
    controls();
    scene();
  }
  function openAlbum(tab) {
    browse = tab;
    dialog('levels');
  }
  const editor = view.creator && Ink.makeEditor(view.creator, {
    T, frame, icon, choicePosition, refocusChoice,
    play(code) {
      shelf = [code, ...shelf.filter(x => x !== code)].slice(0, 12);
      enter(0, true, code, vs, true);
    },
  });
  panel.addEventListener('input', e => {
    if (modal === 'create' && e.target.id === 'share') return editor.input(e.target);
    if (e.target.id !== 'scrub') return;
    slide = +e.target.value;
    // Keep the active range element and pointer while stepping through a replay.
    const buffer = document.createElement('div');
    buffer.innerHTML = filmFrame();
    e.target.setAttribute('aria-valuetext', buffer.querySelector('output').textContent);
    panel.firstElementChild.replaceWith(buffer.firstElementChild);
    panel.querySelector('.row').replaceWith(buffer.querySelector('.row'));
    panel.lastElementChild.replaceWith(buffer.lastElementChild);
  });
  panel.addEventListener('keydown', e => {
    if (modal === 'create') editor.keydown(e);
  });

  function filtered(values, accept) {
    return Object.fromEntries(Object.entries(values || {}).filter(([key, value]) => accept(value, key)));
  }
  const isStar = pts => Number.isInteger(pts) && pts >= 1 && pts <= 3;
  const isDuel = (result, i) => !!book.friendly?.[i] && [1, 2, -1].includes(result);
  const validCode = code =>
    typeof code === 'string' && code && code.length <= 64 && view.creator?.open(code, true);
  const validShelf = list => (Array.isArray(list) ? list.filter(validCode).slice(0, 12) : []);
  // A bookmark is a promise that the route can actually open. Verify it on
  // its own board, once per changed path, even when a different tab wrote it.
  const verifiedPaths = new Map();
  function storedPosition(id, moves, kind) {
    if (!Array.isArray(moves) || !moves.every(Number.isInteger)) return;
    const slot = kind + id, signature = moves.join(',');
    const known = verifiedPaths.get(slot);
    if (known?.signature === signature) return known.at;
    const name = id.replace(/^v:/, '');
    const match = /^(p:|t:|f:)?(0|[1-9]\d*)$/.exec(name);
    let row;
    if (match) {
      const set = { 'p:': book.special, 't:': book.trials, 'f:': book.friendly };
      row = (match[1] ? set[match[1]] : book)?.[+match[2]];
    } else if (name.startsWith('c:') && validCode(name.slice(2))) {
      row = view.creator.decode(name.slice(2));
    }
    if (row == null) return;
    const at = replay(row, moves).at(-1);
    verifiedPaths.set(slot, { signature, at });
    return at;
  }
  function redoStack(at, chunks, twoPlayers) {
    if (!Array.isArray(chunks)) return [];
    let i = chunks.length;
    // Each undo saves one human turn, including a possible reply. Retain
    // the playable prefix only, in stack order, when a later turn is broken.
    while (i && !at.end) {
      const chunk = chunks[i - 1];
      if (!Array.isArray(chunk) || !chunk.length || chunk.length > (view.duo && !twoPlayers ? 2 : 1)) break;
      let next = at;
      for (const m of chunk) {
        if (next.end || !r.moves(next).includes(m)) return chunks.slice(i);
        next = r.apply(next, m);
      }
      i--;
      at = next;
      if (view.duo && !twoPlayers && at.turn) break;
    }
    return chunks.slice(i);
  }
  function isDraft(d, id) {
    // Books from before turn logs are reconstructed by migrateTrail on open.
    if (!Array.isArray(d?.moves))
      return !!d?.position && typeof d.position === 'object' && Array.isArray(d.trail);
    const at = storedPosition(id, d.moves, 'draft');
    if (!at || at.end) return false;
    if (d.future) d.future = redoStack(at, d.future, id.startsWith('v:'));
    return !!(d.moves.length || d.assist || d.future?.length);
  }
  function isLine(line, id) {
    if (!line?.moves?.length || !isStar(line.stars) || !Number.isFinite(line.metric)) return false;
    const at = storedPosition(id, line.moves, 'best');
    if (at?.end !== 1) return false;
    line.stars = Math.min(line.stars, rating(at, line.assist));
    line.metric = view.value ? view.value(at) : -line.moves.length;
    return true;
  }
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
    if (!old || typeof old !== 'object' || Array.isArray(old)) return;
    for (const [id, pts] of Object.entries(old.records || {})) {
      if (Number.isInteger(pts) && pts >= 1 && pts <= 3 && pts > (records[id] || 0)) records[id] = pts;
    }
    for (const [id, line] of Object.entries(old.best || {})) {
      if (!isLine(line, id)) continue;
      const ours = best[id];
      if (!ours || line.stars > ours.stars || (line.stars === ours.stars && line.metric > ours.metric))
        best[id] = line;
    }
    const currentResult = duels[level];
    duels = { ...duels, ...filtered(old.duels, isDuel) };
    if (plus === 2 && s.end && currentResult) duels[level] = currentResult;
    shelf = [...new Set([...(chosen ? [chosen] : []), ...validShelf(old.shelf), ...shelf])].slice(0, 12);
    const id = identity(), latest = filtered(old.drafts, isDraft);
    const previous = JSON.stringify(latest[id]);
    function keep(name) {
      if (drafts[name]) latest[name] = drafts[name];
      else delete latest[name];
    }
    for (const [name, original] of unsaved) {
      if (JSON.stringify(latest[name]) === original) keep(name);
    }
    keep(id);
    drafts = latest;
    return previous;
  }
  function store(checkpoint = false) {
    if (locked && !checkpoint) return;
    let previous;
    try {
      remember();
      previous = mergeRecords();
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
      unsaved.clear();
    } catch {
      const id = identity();
      if (!unsaved.has(id)) unsaved.set(id, previous);
    }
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
  function paintAudio() {
    const name = sound ? 'sound' : 'mute';
    paintBtn($('audio'), name, name, false);
  }
  function frame(art, sz) {
    return `<svg viewBox="0 0 400 ${sz}" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round">${defs}${art}<path d="M0 0H400V${sz}H0Z" fill="url(#linen)" pointer-events="none"/></svg>`;
  }
  function tool(k, name, tone = '', disabled = false) {
    return `<button data-choice="${k}" class="${tone}"${disabled ? ' disabled' : ''}>${name}</button>`;
  }
  // Redrawing replaces the SVG nodes. Remember the keyboard user's piece
  // through both the preview and any computer turn, unless they move away.
  let keyboardChoice = null;
  const dropChoice = () => { keyboardChoice = null; };
  document.addEventListener('pointerdown', dropChoice, true);
  document.addEventListener('focusin', dropChoice, true);
  function choicePosition(root, activated = false) {
    const active = document.activeElement;
    if (!root?.contains(active) || !active.matches('[data-choice]')) return null;
    if (!activated && !active.matches(':focus-visible')) return null;
    const all = [...root.querySelectorAll('[data-choice]')];
    const key = active.dataset.choice;
    return { root, key, index: all.indexOf(active), copy: all.filter(el => el.dataset.choice === key).indexOf(active) };
  }
  function refocusChoice(position, fallback) {
    const { root, key, index, copy } = position;
    const choices = [...root.querySelectorAll('[data-choice]')];
    const enabled = el => !el.disabled && el.tabIndex >= 0 && el.getAttribute('aria-disabled') !== 'true';
    const matches = choices.filter(el => el.dataset.choice === key && enabled(el));
    const next = matches[copy] || matches[0] || choices.slice(index).find(enabled)
      || choices.slice(0, index).reverse().find(enabled)
      || [...(fallback?.querySelectorAll('[data-choice]') || [])].find(enabled);
    next?.focus({ preventScroll: true, focusVisible: true });
  }
  function scene() {
    const buttons = $('buttons');
    keyboardChoice = choicePosition(board) || choicePosition(buttons) || keyboardChoice;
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
    $('note').classList.toggle('warn', !!s.end || showHint || !!p.warning);
    buttons.innerHTML = p.buttons || '';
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
      buttons.innerHTML = tool('result', T('result'), 'strong');
    }
    if (!locked && keyboardChoice && !popup.open) {
      const saved = keyboardChoice;
      dropChoice();
      refocusChoice(saved, saved.root === board ? buttons : board);
    }
  }
  function controls() {
    $('title').textContent = T('title');
    document.title = T('title') + ' · Boopland';
    for (const k of ['again', 'undo', 'tip', 'help', 'close'])
      paintBtn($(k), k, k, !['help', 'close'].includes(k));
    if (redoButton) paintBtn(redoButton, 'redo', 'redo');
    paintAudio();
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
    if (k === 'levels') {
      try { mergeRecords(); } catch { /* Keep the in-memory album. */ }
      content = album();
    }
    if (k === 'film') {
      title = film.title;
      content = filmFrame();
    }
    if (k === 'create') {
      title = 'make';
      content = editor.html(shelf, records);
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
    const active = document.activeElement;
    const focused = panel.contains(active) && active.closest('.booknav');
    const focusLevel = k === 'levels' && active.closest('.bookpane .map button');
    const focusAction = (k === 'result' || k === 'levels') && panel.contains(active) && active.dataset.to;
    const playback = k === 'film' && panel.contains(active) && panel.querySelector('#scrub');
    panel.innerHTML = content;
    const saveNote = feed?.saveNote || (unsaved.size && T('common.sessionOnly'));
    if (saveNote) {
      if (k === 'help') {
        const note = document.createElement('small');
        note.textContent = saveNote;
        panel.querySelector('.row').before(note);
      } else if (k === 'levels' || k === 'result') {
        panel.querySelector('.status')?.append(' · ', saveNote);
      }
    }
    if (!popup.open) popup.showModal();
    popup.scrollTop = 0;
    // A language change rebuilds the buttons, even if the highlighted level
    // is different from the one being played.
    const target = focusLevel
      ? panel.querySelector(`.map button[data-idx="${focusLevel.dataset.idx}"]`)
      : focusAction && panel.querySelector(`button[data-to="${focusAction}"]:enabled`);
    if (target) target.focus({ preventScroll: true });
    if (k === 'levels') {
      if (!target || focusLevel || focused) alignLevel();
      if (focused && !target) panel.querySelector('.booknav [aria-pressed="true"]')?.focus({ preventScroll: true });
    } else if (k === 'create') editor.draw();
    else if (playback) {
      const button = active.dataset.to && panel.querySelector(`[data-to="${active.dataset.to}"]:enabled`);
      (button || $('scrub')).focus({ preventScroll: true });
    }
    if (target && !focusLevel && !focused) target.scrollIntoView({ block: 'nearest' });
  }
  function alignLevel() {
    if (!popup.open || modal !== 'levels') return;
    // The number of columns can change on rotation. Keep keyboard navigation
    // on the focused level, or bring the current level back into the list.
    const marker = panel.querySelector('.map button:focus')
      || panel.querySelector('.map button[aria-pressed="true"]');
    marker?.scrollIntoView({ block: 'nearest' });
  }
  addEventListener('resize', alignLevel);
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
      lastResult = rating(s, assist);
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
    if (!a || locked || popup.open) return;
    // A key activation can precede :focus-visible after switching from a mouse.
    if (!e.detail && a === document.activeElement) keyboardChoice = choicePosition(e.currentTarget, true);
    action(a.dataset.choice);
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
    if (e.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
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
    paintAudio();
    // A settings change in a second tab must not replace the board or a pending move.
    try {
      const latest = JSON.parse(saveStore.getItem(key));
      if (latest?.s) {
        latest.sound = sound;
        saveStore.setItem(key, JSON.stringify(latest));
      }
    } catch {
      // Sound is still available for this session when storage is disabled.
    }
  });
  addEventListener('storage', e => {
    if (feed || e.key !== key || !e.newValue) return;
    try {
      if (e.storageArea !== localStorage) return;
      const enabled = JSON.parse(e.newValue)?.sound;
      if (typeof enabled === 'boolean' && enabled !== sound) {
        sound = enabled;
        paintAudio();
      }
      if (popup.open && modal === 'levels') {
        const pane = panel.querySelector('.bookpane');
        const top = pane.scrollTop;
        const active = document.activeElement;
        const idx = active.dataset.idx, action = active.dataset.to;
        dialog('levels');
        const button = [...panel.querySelectorAll('button')].find(el =>
          el.dataset.idx === idx && el.dataset.to === action);
        if (idx || action) button?.focus({ preventScroll: true });
        panel.querySelector('.bookpane').scrollTop = top;
      }
    } catch {
      // Ignore malformed saves in other tabs.
    }
  });
  listen($('undo'), undo);
  if (redoButton) {
    listen(redoButton, redo);
    document.addEventListener('keydown', e => {
      if (popup.open || e.isComposing || e.keyCode === 229 || e.repeat || e.altKey || !(e.ctrlKey || e.metaKey)) return;
      const target = e.composedPath()[0];
      if (target?.isContentEditable || target?.closest?.('input, textarea, select, [role="textbox"]')) return;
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
    if (modal === 'create') return editor.click(e, shelf);
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-idx')) {
      const index = b.dataset.to === 'day' ? todayIndex() : +b.dataset.idx;
      enter(index, browse, null, trials && plus === 2 && browse !== 2 ? false : vs, true);
      return;
    }
    switch (b.dataset.to) {
      case 'create':
        editor.open(chosen);
        dialog('create');
        break;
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
    saveStore = feed?.storage ?? window.BooplandStorage ?? localStorage;
    saved = JSON.parse(saveStore.getItem(key));
  } catch {}
  try {
    if (
      !feed &&
      saved &&
      typeof saved === 'object' && !Array.isArray(saved) &&
      (redoButton || (saved.s && Number.isInteger(saved.level) &&
        pages(saved.plus)?.[saved.level] && Array.isArray(saved.trail)))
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
      if (redoButton) {
        plus = plus === 3 && trials ? 3 : plus === 2 && book.friendly ? 2 : plus === true || plus === 1;
        vs = (plus === 2 && !!trials) || (!!view.duo && (plus === 2 || !!vs));
        duels = filtered(saved.duels, isDuel);
        records = filtered(records, isStar);
        best = filtered(best, isLine);
        drafts = filtered(drafts, isDraft);
        shelf = validShelf(shelf);
        if (!Number.isInteger(level) || !pages(plus)?.[level] ||
            (chosen && (level !== 0 || !validCode(chosen) || !view.creator.check(validCode(chosen))))) {
          enter(0, false, null, false, true);
          return;
        }
        if (!Array.isArray(log)) {
          log = null;
          if (s && Array.isArray(trail)) migrateTrail();
          if (!log) {
            enter(level, plus, chosen, vs, true);
            return;
          }
          store();
        }
        {
          const steps = replay(currentRow(), log);
          if (!steps.length) {
            enter(level, plus, chosen, vs, true);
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
          future = redoStack(s, saved.future, vs);
          count = chosen ? 1 : pages(plus).length;
          if (saved.pending) {
            controls();
            finishTurn();
            if (s.end) dialog('result');
            return;
          }
        }
      }
      count = chosen ? 1 : pages(plus).length;
      if (!log) {
        migrateTrail();
        store();
      }
      controls();
      scene();
      if (s.end) {
        lastResult = rating(s, assist);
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
