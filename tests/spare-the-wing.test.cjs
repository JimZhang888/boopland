'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const book = require('../games/spare-the-wing/levels.js');
const rules = require('../games/spare-the-wing/game.js');

// Use the real view, artwork and translations without a browser or local storage.
function mount() {
  const load = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
  const host = { window: {}, book };
  const run = file => vm.runInNewContext(load(file), host, { filename: file });
  run('assets/ink-play/sketch.js');
  host.Ink = host.window.Ink;
  let view, words;
  host.Ink.mount = (_, v) => {
    view = v;
  };
  host.BooplandI18n = {
    register: (_, dict) => {
      words = dict;
    },
    t: (key, values) => words['zh-CN'][key].replace(/\{(\w+)\}/g, (_, field) => values[field]),
  };
  run('games/spare-the-wing/words.js');
  run('games/spare-the-wing/game.js');
  function draw(s, selected = null) {
    return view.draw(s, {
      selected,
      tool: (id, text, css) => '<button data-choice="' + id + '" class="' + css + '">' + text + '</button>',
    });
  }
  return { view, words, draw };
}
const { view, words, draw } = mount();

test('前两关教学逐步指向不同打法，第三关起不再给出答案', () => {
  for (const [level, path] of [
    [0, [0, 2, 0, 0, 1]],
    [1, [1, 0, 0, 0, 2]],
  ]) {
    let s = rules.start(book[level]);
    for (const action of path) {
      const { buttons, note } = draw(s);
      assert.equal(buttons.match(/data-choice="(\d)" class="action suggested"/)?.[1], String(action));
      assert.doesNotMatch(note, /undefined/);
      s = rules.apply(s, action);
    }
    assert.equal(s.end, 1);
    assert.equal(rules.stars(s), 3);
  }
  assert.doesNotMatch(draw(rules.start(book[2])).buttons, /suggested/);
  const alternative = rules.apply(rules.start(book[0]), 2);
  assert.match(draw(alternative).buttons, /data-choice="0" class="action suggested"/);
});

test('打坏出口零件、致命反击和绕路需要单独确认，预览不改变回合', () => {
  const s = rules.start(book[0]);
  const afterCore = rules.apply(s, 0);
  const loot = [0, 2, 0, 0].reduce(rules.apply, s);
  for (const [state, move] of [
    [s, 1],
    [afterCore, 0],
    [loot, 3],
  ]) {
    const before = JSON.stringify(state);
    assert.equal(view.select(state, move, move).move, undefined);
    assert.equal(view.select(state, 'ok', move).move, move);
    assert.match(draw(state, move).buttons, /preview danger/);
    assert.equal(JSON.stringify(state), before);
  }
  assert.match(draw(s, 1).buttons, /打坏翅膀.*8/);
  assert.match(draw(rules.apply(s, 1)).note, /退一步/);
  assert.equal(view.select(loot, 1, 1).move, 1);
});

test('反击预览遵守最后一击、两层零件、举盾与上一场减伤', () => {
  const s = rules.start([
    10,
    [
      [1, 1, '11', 4, 2, 2, 1, 5],
      [3, 2, '11', 3, 3, 1, 1, 2],
    ],
    1,
    3,
  ]);
  const cracked = rules.preview(s, 1);
  assert.equal(cracked.breaksGoal, false);
  assert.equal(cracked.next.hp, 6);
  assert.equal(rules.preview(cracked.next, 1).breaksGoal, true);
  assert.equal(rules.preview(cracked.next, 1).next.hp, 6);
  assert.equal(rules.preview(s, 3).next.hp, 10);
  assert.equal(rules.preview(s, 0).next.hp, 10);
  const next = rules.apply(rules.apply(s, 0), 1);
  assert.equal(rules.counter(next), 1);
  assert.equal(rules.counter(next, 1), 1);
  assert.equal(rules.preview(next, 0).next.hp, 9);
  assert.match(draw(s, 3).art, /不扣心/);
  assert.match(draw(s, 0).art, /不扣心/);
  assert.match(draw(s, 1).art, /−4/);
});

test('14 语引导和预警都有对应的占位符', () => {
  const zh = words['zh-CN'];
  const slots = text => (text.match(/\{\w+\}/g) || []).sort();
  assert.equal(Object.keys(words).length, 14);
  for (const [language, dict] of Object.entries(words)) {
    for (const key of Object.keys(zh)) {
      assert.ok(dict[key]?.trim(), language + ' ' + key);
      assert.deepEqual(slots(dict[key]), slots(zh[key]), language + ' ' + key);
    }
  }
});
