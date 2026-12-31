'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = Function(fs.readFileSync(path.resolve(__dirname, '../games/marble-works/mechanics.js'), 'utf8') + ';return Marble')();

function tracks(n) {
  const b = M.levels[n - 1], a = b.a.slice();
  for (const [i, p] of b.guide) a[i] = p;
  return [b, a];
}

test('marble-works · 分层透视指出断口，桥底和桥面允许同拍通行', () => {
  const [b, a] = tracks(21);
  const wrong = M.trace(b, b.a, 0);
  assert.deepEqual(wrong.map(o => o.mismatch), [{ i: 12, from: 2, h: 1 }, { i: 12, from: 3, h: 0 }]);
  assert.equal(M.run(b, b.a, 0).why, 'height');
  assert(M.trace(b, a, 0).every(o => !o.mismatch));
  const preview = M.timing(b, a, 0);
  assert.equal(preview.trial.why, null);
  assert.equal(preview.focus, 2);
  assert.deepEqual(preview.beats[2].lanes.map(node => [node.i, node.h]), [[12, 1], [12, 0]]);
  const [other, rails] = tracks(40);
  const visit = M.timing(other, rails, 4);
  assert.equal(M.visitBeat({ ...visit, at: 0 }, 9, 1), 2);
  assert.equal(M.visitBeat({ ...visit, at: 0 }, 9, 0), 5);
  assert.equal(M.visitBeat({ ...visit, at: 2 }, 9, -1), 5);
  assert.equal(M.visitBeat({ ...visit, at: 5 }, 9, -1), 2);
});

test('marble-works · 碰撞、闸门、同步板都按试跑时序定位，不穿过故障点', () => {
  const crash = M.timing(...tracks(11), 0);
  assert.equal(crash.trial.why, 'clash');
  assert.equal(crash.focus, 2);
  assert.equal(crash.beats[2].time, 1.82);
  const board = tracks(40);
  const choices = [0, 1, 2, 3, 4, 5].map(d => M.timing(...board, d));
  assert.deepEqual(choices.map(x => x.trial.why), ['earlyBlue', 'closed', 'closed', 'earlyBlue', null, 'closed']);
  assert.equal(choices[0].trial.diff, 4);
  const blocked = choices[1];
  assert.equal(blocked.focus, 5);
  assert.equal(blocked.trial.blocked, 'U');
  assert.equal(blocked.beats[5].ring.t, 1); // A bell struck on beat 5 cannot open this gate yet.
  assert.equal(blocked.beats.length, 6);
  assert(blocked.beats[5].fault);
  const ok = choices[4];
  assert.equal(ok.focus, 7);
  assert.deepEqual(ok.beats[7].lanes.map(node => node.k), ['D', 'D']);
  assert.equal(ok.beats[8].ring.t, 5);
  assert.equal(ok.trial.synced, true);
  assert.equal(M.score(...board, ok.trial, false).points, 100);
});

test('marble-works · 40 关和 12 份维修单的预览与实际运行一致，试调不修改轨道', () => {
  for (const b of [...M.levels.filter(l => !l.free), ...M.repairs]) {
    const board = b.a.slice();
    for (const [i, p] of b.guide) board[i] = p;
    for (const a of [b.a, board]) {
      const saved = JSON.stringify(a);
      for (let d = 0; d <= 5; d++) {
        const { trial, beats, focus } = M.timing(b, a, d);
        assert.deepEqual(trial, M.run(b, a, d));
        assert(beats[focus]);
        for (const { time } of beats) {
          assert(time <= trial.t);
          for (const ball of trial.balls) {
            const { x, z, h, lift } = M.position(b, a, ball, time);
            assert([x, z, h, lift].every(Number.isFinite));
          }
        }
      }
      assert.equal(JSON.stringify(a), saved);
    }
  }
});
