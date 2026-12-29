const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const loader = new vm.Script(fs.readFileSync(path.resolve(__dirname, '../game-loader.js'), 'utf8'));
class HTMLButtonElement {}
class HTMLAnchorElement {}

function start(inLobby) {
  const capture = [];
  const window = {
    frameElement: inLobby ? { booplandPlayer: { reportProgress() {} } } : null,
    addEventListener(type, listener, capturing) {
      if (type === 'keydown' && capturing) capture.push(listener);
    }
  };
  const document = {
    currentScript: { src: 'https://example.test/game-loader.js', dataset: {} },
    createElement: () => ({ dataset: {} }), head: { append() {} }, addEventListener() {}
  };
  loader.runInNewContext({
    window, document, location: new URL('https://example.test/games/sample/index.html'),
    performance: { now: () => 0 }, URL, setTimeout() {}, HTMLAnchorElement, HTMLButtonElement
  });
  return (target, key, repeat) => {
    let blocked = false;
    const event = { target, key, repeat, preventDefault() { blocked = true; } };
    for (const listener of capture) listener(event);
    return blocked;
  };
}

for (const inLobby of [true, false]) {
  test((inLobby ? 'Lobby' : 'Direct entry') + ' • holding Enter cannot activate a pause button or its newly focused exit twice', () => {
    const blocked = start(inLobby);
    const pause = new HTMLButtonElement(), exit = new HTMLAnchorElement();
    assert.equal(blocked(pause, 'Enter', false), false);
    assert.equal(blocked(pause, 'Enter', true), true);
    assert.equal(blocked(exit, 'Enter', true), true);
    assert.equal(blocked(exit, 'Enter', false), false);
    assert.equal(blocked(pause, 'ArrowRight', true), false);
    assert.equal(blocked(pause, ' ', true), false);
    assert.equal(blocked({}, 'Enter', true), false);
  });
}

// The loader runs before the boards exist. Exercise the actual startup hooks
// so a pending stylesheet, a detached SVG piece and multi-touch use the same
// paths as a direct game entry.
function setup({ boards = [], styles = [] } = {}) {
  const calls = [], listeners = new Map();
  const collect = (name, fn) => {
    const handlers = listeners.get(name) || [];
    handlers.push(fn);
    listeners.set(name, handlers);
  };
  const remove = (name, fn) => listeners.set(name, (listeners.get(name) || []).filter(f => f !== fn));
  const fire = (type, target, event = { target }) => {
    for (const fn of listeners.get(type) || []) fn(event);
  };
  const player = {
    reportProgress(percent, failed) { if (failed) calls.push('failed'); },
    reveal() { calls.push('ready'); }
  };
  const window = { frameElement: { booplandPlayer: player }, addEventListener: collect, removeEventListener: remove };
  const document = {
    currentScript: { src: 'https://example.test/game-loader.js', dataset: {} },
    createElement: () => ({ remove() {} }), head: { append() {} },
    addEventListener: collect, removeEventListener: remove,
    querySelectorAll: selector => selector === '[data-drag-input]' ? boards : styles
  };
  loader.runInNewContext({
    window, document, URL, location: new URL('https://example.test/games/sample/'),
    HTMLScriptElement: class {}, HTMLLinkElement: StyleLink, HTMLAnchorElement, HTMLButtonElement, clearTimeout
  });
  return { calls, fire };
}
class StyleLink extends EventTarget {
  rel = 'stylesheet';
}

test('A late stylesheet error keeps the lobby in retry mode', async () => {
  const good = new StyleLink(), failed = new StyleLink();
  const { calls, fire } = setup({ styles: [good, failed] });
  fire('load', good);
  fire('DOMContentLoaded');
  assert.deepEqual(calls, []);
  fire('error', failed);
  failed.dispatchEvent(new Event('load'));
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, ['failed']);
});

test('Styles that loaded before or after parsing reveal the game exactly once', async () => {
  const early = new StyleLink(), late = new StyleLink(), optional = new StyleLink();
  optional.media = 'print';
  const { calls, fire } = setup({ styles: [early, late, optional] });
  fire('load', early);
  fire('DOMContentLoaded');
  assert.deepEqual(calls, []);
  late.dispatchEvent(new Event('load'));
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, ['ready']);
});

test('IME confirmation and candidate selection keep their native action without playing a move', () => {
  const { fire } = setup();
  for (const ev of [{ isComposing: true }, { keyCode: 229 }, { keyCode: 13 }]) {
    let stopped = false;
    const event = {
      ...ev, key: 'Enter', repeat: true, target: new HTMLButtonElement(),
      stopImmediatePropagation() { stopped = true; },
      preventDefault() { assert.equal(ev.keyCode, 13); }
    };
    fire('keydown', event.target, event);
    assert.equal(stopped, ev.keyCode !== 13);
  }
});

test('Holding Escape only dismisses the first layer and keeps IME cancellation native', () => {
  const { fire } = setup();
  const press = (repeat, isComposing = false) => {
    const calls = [];
    fire('keydown', {}, {
      key: 'Escape', repeat, isComposing,
      preventDefault() { calls.push('prevented'); },
      stopImmediatePropagation() { calls.push('stopped'); }
    });
    return calls;
  };
  assert.deepEqual(press(false), []);
  assert.deepEqual(press(true), ['prevented', 'stopped']);
  assert.deepEqual(press(true, true), ['stopped']);
  assert.deepEqual(press(false), []);
});

function surface(mode, localName) {
  const board = new EventTarget();
  board.localName = localName;
  board.dataset = { dragInput: mode };
  return board;
}
function prevented(target, type, fingers = 1) {
  const e = new Event(type, { cancelable: true });
  e.touches = Array(fingers);
  target.dispatchEvent(e);
  return e.defaultPrevented;
}

test('Swipe protection preserves native cell taps, multi-touch and unmarked controls', () => {
  const canvas = surface('pointer', 'canvas'), grid = surface('click', 'div'), plain = surface('', 'section');
  setup({ boards: [canvas, grid, plain] }).fire('DOMContentLoaded');
  assert.equal(prevented(canvas, 'touchstart'), true);
  assert.equal(prevented(grid, 'touchstart'), false);
  assert.equal(prevented(grid, 'touchmove'), true);
  assert.equal(prevented(canvas, 'touchstart', 2), false);
  assert.equal(prevented(grid, 'touchmove', 2), false);
  assert.equal(prevented(plain, 'touchstart'), false);
  assert.equal(prevented(plain, 'touchmove'), false);
});

test('A redrawn SVG piece handles its detached touch only once', () => {
  const board = surface('click', 'svg'), piece = new EventTarget();
  const collect = board.addEventListener.bind(board);
  board.addEventListener = (type, fn, options) => {
    if (type !== 'pointerdown') return collect(type, fn, options);
    assert.equal(options, true);
    board.press = pointerType => fn({ target: piece, pointerType });
  };
  setup({ boards: [board] }).fire('DOMContentLoaded');
  board.press('mouse');
  assert.equal(prevented(piece, 'touchmove'), false);
  board.press('touch');
  assert.equal(prevented(piece, 'touchmove'), true);
  assert.equal(prevented(piece, 'touchmove'), false);
});

test('Release the mapped gameplay letter even after changing focus or modifiers', () => {
  const { fire } = setup();
  const input = { closest: () => true };
  const key = (type, target, extras = {}) => {
    const event = { type, target, key: 'ы', code: 'KeyS', ...extras };
    fire(type, target, event);
    return event.key;
  };
  for (const options of [{ altKey: true }, { metaKey: true }, { ctrlKey: true }, { isComposing: true }]) {
    assert.equal(key('keydown', {}), 's');
    assert.equal(key('keyup', {}, options), 's');
    assert.equal(key('keyup', input, options), 'ы');
  }
  assert.equal(key('keydown', {}, { key: 'Ы', shiftKey: true }), 'S');
  assert.equal(key('keyup', input), 'S');
  // Missing a release outside this window must not translate a later edit.
  assert.equal(key('keydown', {}), 's');
  assert.equal(key('keydown', input), 'ы');
  assert.equal(key('keyup', input), 'ы');
  assert.equal(key('keydown', {}, { altKey: true }), 'ы');
  assert.equal(key('keyup', {}, { altKey: true }), 'ы');
});
