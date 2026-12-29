/* Scorecard shared by the timed and skill games. Rules stay in each game. */
(() => {
  'use strict';

  function line(className, text) {
    const item = document.createElement('div');
    item.className = className;
    if (text != null) item.textContent = text;
    return item;
  }

  function goal(box, text) {
    if (!text) return;
    const note = line('star-goal');
    const stars = document.createElement('span');
    stars.textContent = '★★★';
    stars.setAttribute('role', 'img');
    stars.setAttribute('aria-label', '3 / 3');
    note.append(stars, ' ', text);
    box.append(note);
  }

  function show(box, t, { outcome, best, previous, summary, medals, range, target, pair }) {
    const { points, stars } = outcome;
    const rank = line('rank', pair ? '✦' : '★'.repeat(stars) + '☆'.repeat(3 - stars));
    if (pair) rank.setAttribute('aria-hidden', 'true');
    else {
      rank.setAttribute('role', 'img');
      rank.setAttribute('aria-label', stars + ' / 3');
    }
    box.append(rank);

    if (!pair) {
      const values = line('results');
      for (const [key, value] of [['score', points], ['best', best]]) {
        const group = line('result-value', t(key) + ' ');
        const number = document.createElement('b');
        number.textContent = value;
        group.append(number);
        if (key === 'best' && previous > 0 && best === points && points > previous) {
          const gain = document.createElement('span');
          gain.textContent = ' +' + (points - previous);
          group.append(gain);
        }
        values.append(group);
      }
      box.append(values);
    }

    box.append(line('result-summary', summary));
    if (pair) return;
    if (range) {
      const [start, end] = range;
      const count = medals.slice(start, end).filter((value) => value > 0).length;
      box.append(line('result-progress', t('cleared') + ' ' + count + '/' + (end - start)));
    }
    if (stars < 3) goal(box, target);
  }

  // A missing or damaged column must not hide the intact scores, stars or other stages.
  function openBook(id, stages, lastSlot, refreshRecord, options = {}) {
    const { validTrace, storage = window.BooplandFeed?.storage } = options;
    const key = id + '.v1';
    const book = { level: 0, best: [], medals: [] };
    if (validTrace) book.traces = [];
    let store, redraw, lastRead;
    try {
      store = window.BooplandFeed ? storage : (window.BooplandStorage ?? localStorage);
    } catch {}

    function read() {
      let text;
      try {
        text = store.getItem(key);
        lastRead = text;
      } catch {
        // An unreadable record may still be valid. Do not overwrite it.
        return null;
      }
      try {
        const data = JSON.parse(text);
        if (data && typeof data === 'object' && !Array.isArray(data)) return data;
      } catch {}
      return {};
    }

    function merge(data, position) {
      const { level, best, medals, traces } = data;
      if (position && Number.isInteger(level) && level >= 0 && level < stages) book.level = level;
      for (let i = 0; i <= lastSlot; i++) {
        const stars = Array.isArray(medals) && medals[i];
        if (Number.isInteger(stars) && stars <= 3 && stars > (book.medals[i] || 0))
          book.medals[i] = stars;
        const points = Array.isArray(best) && best[i];
        if (!Number.isSafeInteger(points) || points < 0 || points < (book.best[i] ?? 0)) continue;
        // A replay belongs to the score it was recorded with.
        if (validTrace && (points !== book.best[i] || !book.traces[i])) {
          const trace = Array.isArray(traces) && traces[i];
          if (Array.isArray(trace) && trace.length <= 1024 && trace.every(validTrace))
            book.traces[i] = trace;
          else if (book.traces[i]) book.traces[i] = null;
        }
        book.best[i] = points;
      }
    }

    const initial = read();
    if (initial) merge(initial, true);

    function save(rememberLevel) {
      const other = read();
      if (!other) return false;
      // A cup, relay or challenge score must not move another tab's campaign marker.
      merge(other, !rememberLevel);
      try {
        const text = JSON.stringify({ ...other, ...book });
        if (store.replaceItem) store.replaceItem(key, lastRead, text);
        else store.setItem(key, text);
        return true;
      } catch {
        return false;
      }
    }

    function refresh() {
      const other = read();
      if (!other) return;
      merge(other, true);
      redraw?.();
      refreshRecord();
    }

    // Update the cells in place so an open picker keeps its focus and scroll position.
    function bindGrid(grid, caption, first, last) {
      const title = caption.textContent;
      redraw = () => {
        if (!grid.isConnected) {
          redraw = null;
          return;
        }
        const count = book.medals.slice(first, last).filter((x) => x > 0).length;
        caption.textContent = title + ' · ' + count + ' / ' + (last - first);
        grid.querySelectorAll('button').forEach((button, offset) => {
          const i = first + offset,
            stars = book.medals[i] || 0,
            cells = button.querySelectorAll('small');
          const badge = cells[0] || button.appendChild(document.createElement('small'));
          badge.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
          if (book.best[i]) {
            const points = cells[1] || button.appendChild(document.createElement('small'));
            points.textContent = book.best[i];
          }
        });
      };
      redraw();
    }

    if (!window.BooplandFeed) {
      window.addEventListener('storage', (event) => {
        if (event.key === key) refresh();
      });
      window.addEventListener('pageshow', (event) => {
        if (event.persisted) refresh();
      });
    }
    // A live run is not a high score: an older tab cannot replace or revive another run.
    function track(slot) {
      let expected;
      try {
        expected = store.getItem(slot);
      } catch {}
      return (next) => {
        try {
          if (expected === undefined || store.getItem(slot) !== expected) {
            expected = undefined;
            return false;
          }
          if (expected === next) return true;
          if (next === null) store.removeItem(slot);
          else store.setItem(slot, next);
          expected = next;
          return true;
        } catch {
          return false;
        }
      };
    }

    return { book, store, persistent: !!initial, refresh, save, bindGrid, track };
  }

  function focusPanel(box, options) {
    const panel = box.closest('article');
    const grid = box.querySelector('.levelGrid');
    panel.classList.toggle('picker', !!grid);
    panel.scrollTop = box.scrollTop = 0;
    let target = options.firstElementChild;
    if (grid) {
      const level = grid.querySelector('button.solid');
      if (level) {
        level.setAttribute('aria-current', 'true');
        target = level;
      } else {
        // Entering a new mode. Start at its rules before the first row.
        box.tabIndex = 0;
        target = box;
      }
    }
    target?.focus({ preventScroll: true });
    if (grid && target !== box) target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  window.BooplandResult = { goal, show, openBook, focusPanel };
})();

