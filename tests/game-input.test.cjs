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
