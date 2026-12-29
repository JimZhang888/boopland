/* Shared controls for the scene grid and the artwork history. */
window.BooplandWorkshopKeys = function (options) {
  'use strict';
  const { dialog, sheet, view, cancel } = options;
  const buttons = () => [...sheet.querySelectorAll('.grid button')];
  const editable = 'input, textarea, select, [contenteditable], [role="textbox"], [role="combobox"]';
  const history = redo => document.getElementById(redo ? 'redo' : 'undo').click();
  document.addEventListener('keydown', e => {
    if (e.isComposing || e.keyCode === 229 || e.defaultPrevented || e.altKey ||
        e.target.closest?.(editable)) return;
    const k = e.key.toLowerCase();
    if (e.repeat && (k === 'enter' || k === ' ' || k === 'escape')) {
      e.preventDefault();
      return;
    }
    if (!dialog.open) {
      if (k === 'escape') {
        if (!e.ctrlKey && !e.metaKey && cancel()) e.preventDefault();
        return;
      }
      if (options.shortcut) {
        const command = options.shortcut(e);
        if (command) {
          e.preventDefault();
          history(command === 'redo');
          return;
        }
      } else if (k === 'y' || k === 'z') {
        e.preventDefault();
        if (!e.repeat) history(k === 'y' || e.shiftKey);
        return;
      }
      if (e.ctrlKey || e.metaKey || (e.repeat && !k.startsWith('arrow'))) return;
      // Preserve native activation when navigating toolbars with Tab.
      if ((k === ' ' || k === 'enter') && e.target.closest?.('button, a, [role="button"]')) return;
      const command = /^Digit\d$/.test(e.code) ? e.code.slice(-1) : k;
      if (options.press(command, e.shiftKey)) {
        e.preventDefault();
        if (!dialog.open) options.canvas.focus({ preventScroll: true });
        options.request();
      }
      return;
    }
    if (e.ctrlKey || e.metaKey || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const all = buttons();
    if (!all.length) return;
    const index = all.indexOf(document.activeElement);
    const cols = getComputedStyle(all[0].parentElement).gridTemplateColumns.split(/\s+/).length;
    const delta = { ArrowUp: -cols, ArrowDown: cols, ArrowLeft: -1, ArrowRight: 1 };
    const next = e.key === 'Home' ? all.find(b => !b.disabled) : e.key === 'End' ? all.filter(b => !b.disabled).at(-1)
      : index < 0 ? all.find(b => !b.disabled && b.matches('.on, [aria-current=true]')) || all.find(b => !b.disabled) : all[index + delta[e.key]];
    if (next && !next.disabled) {
      next.focus({ preventScroll: true });
      next.scrollIntoView({ block: 'nearest' });
    }
    e.preventDefault();
  });

  // Choosing a stage with Enter should leave the board ready for the next move.
  sheet.addEventListener('click', e => {
    if (!e.detail && !dialog.open && e.target.closest?.('.grid button, button.free')) {
      options.canvas.focus({ preventScroll: true });
    }
  });
  options.canvas.addEventListener('focus', options.request);
  options.canvas.addEventListener('blur', options.request);
  if (options.release) {
    document.addEventListener('keyup', e => {
      if (e.key === ' ' && options.release()) e.preventDefault();
    });
    options.canvas.addEventListener('blur', () => options.release(true));
  }

  return () => {
    if (!dialog.open) return;
    const active = document.activeElement;
    const items = () => [...sheet.querySelectorAll('button, input')];
    const selected = items().indexOf(active);
    const field = sheet.querySelector('input');
    const value = field?.value, start = field?.selectionStart, end = field?.selectionEnd;
    const top = dialog.scrollTop;
    view();
    if (field && sheet.querySelector('input')) {
      const input = sheet.querySelector('input');
      input.value = value;
      input.setSelectionRange(start, end);
    }
    dialog.scrollTop = top;
    const b = items()[selected];
    b?.focus({ preventScroll: true });
    if (b && !b.classList.contains('x')) b.scrollIntoView({ block: 'nearest' });
  };
};

// The paper games use the same stroke callbacks for a pointer and Space.
// A key release seals one undo step, even after many small arrow movements.
window.BooplandDrawingKeys = function (options) {
  'use strict';
  const { app, canvas, request, active, begin, finish, abort, main } = options;
  let pen;
  const origin = () => app.cursor?.();
  const point = () => pen ??= origin()?.point;
  const changes = {
    arrowleft: [-1, 0], arrowright: [1, 0],
    arrowup: [0, -1], arrowdown: [0, 1],
  };
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const redrawDialog = window.BooplandWorkshopKeys({
    ...options,
    press(key, shift) {
      if (active() !== -1) {
        if (active() !== null) return false;
        if (key === 'enter') {
          main.click();
          return true;
        }
        if (app.busy?.()) return app.previewKey?.(key) || false;
        if (app.key(key, shift)) return true;
      }
      const spec = origin();
      if (!spec) return false;
      if (key === 'home' && active() === null) pen = spec.point;
      else if (key === ' ' && active() === null) begin(...point());
      else if (changes[key]) {
        const [x, y] = point(), [dx, dy] = changes[key];
        const by = shift ? (spec.fine || 1) : (spec.step || 8);
        const [left, top, right, bottom] = spec.bounds ?? [0, 0, options.width ?? 480, options.height ?? 460];
        pen = [clamp(x + dx * by, left, right), clamp(y + dy * by, top, bottom)];
        if (active() === -1) (options.move ?? app.move)?.(...pen);
      } else return false;
      return true;
    },
    release(cancel) {
      if (active() !== -1) return false;
      if (cancel) abort();
      else finish(...point());
      return true;
    },
    cancel() {
      if (abort()) return true;
      if (options.dismiss) {
        if (!options.dismiss()) return false;
      } else if (app.busy?.() || app.preview?.()) main.click();
      else if (!app.key('escape')) return false;
      if (!options.dialog.open) canvas.focus({ preventScroll: true });
      request();
      return true;
    },
  });
  return {
    redrawDialog, point,
    reset() { pen = undefined; app.resetCursor?.(); },
    aim(x, y) { pen = [x, y]; },
    playAt(x, y, toX = x, toY = y) {
      if (begin(x, y) === false) return;
      if (x !== toX || y !== toY) (options.move ?? app.move)?.(toX, toY);
      finish(toX, toY);
    },
    draw(mark) {
      if (app.busy?.()) return;
      app.keyArt?.();
      if (origin()) mark(...point(), active() === -1);
    },
  };
};
