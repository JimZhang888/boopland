'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const messages = require('./translations.js');

function fixture(entries, bar = [0, 0]) {
  const points = Array(24).fill(0); for (const [i, n] of entries) points[i] = n;
  const off = [0, 1].map(p => 15 - bar[p] - points.reduce((sum, n) => sum + Math.max(0, p === 0 ? n : -n), 0));
  const pos = { points, bar: bar.slice(), off }; assert.ok(E.validPosition(pos)); return pos;
}
function moving(pos, player, a, b, score = [0, 0]) {
  return E.roll({ ...E.createMatch(), position: pos, player, phase: 'roll', score }, a, b);
}
const sig = path => path.map(m => `${m.from}>${m.to}:${m.die}`).join('|');
const sigs = paths => [...new Set(paths.map(sig))].sort();
const reverse = pos => ({ points: pos.points.slice().reverse().map(n => -n), bar: pos.bar.slice().reverse(), off: pos.off.slice().reverse() });

test('standard setup has 15 each, 30 total and 167 pips each', () => {
  const p = E.initialPosition(); assert.ok(E.validPosition(p));
  assert.deepEqual(p.points.filter(n => n > 0), [5, 3, 5, 2]);
  assert.equal(E.pipCount(p, 0), 167); assert.equal(E.pipCount(p, 1), 167);
  assert.equal(p.points.reduce((n, v) => n + Math.abs(v), 0), 30);
});
test('opening ties reroll, higher player starts using the two original dice', () => {
  const m = E.createMatch(), tied = E.roll(m, 4, 4);
  assert.equal(tied.phase, 'opening'); assert.equal(tied.player, null); assert.equal(tied.turn, null);
  assert.deepEqual(E.roll(tied, 2, 6).turn.dice, [2, 6]); assert.equal(E.roll(tied, 2, 6).player, 1);
  assert.equal(E.roll(tied, 6, 2).player, 0); assert.equal(m.lastRoll, null);
});
test('two opposing checkers block landing; one is hit and total remains 30', () => {
  assert.deepEqual(E.singleMoves(fixture([[7, 1], [6, -2], [18, -13]]), 0, 1), []);
  const p = fixture([[7, 1], [6, -1], [18, -14]]), before = JSON.stringify(p);
  const next = E.applyMove(p, 0, { from: 7, to: 6, die: 1 });
  assert.equal(next.points[6], 1); assert.deepEqual(next.bar, [0, 1]); assert.ok(E.validPosition(next));
  assert.equal(JSON.stringify(p), before); assert.throws(() => E.applyMove(p, 0, { from: 7, to: 5, die: 1 }));
});
test('bar entry is compulsory; blocked entry is impossible; entry can hit', () => {
  const p = fixture([[0, 14], [23, -2], [22, -1], [18, -12]], [1, 0]);
  assert.deepEqual(E.singleMoves(p, 0, 1), []);
  assert.deepEqual(E.singleMoves(p, 0, 2), [{ from: 'bar', to: 22, die: 2 }]);
  const next = E.applyMove(p, 0, E.singleMoves(p, 0, 2)[0]);
  assert.deepEqual(next.bar, [0, 1]); assert.ok(E.validPosition(next));
});
test('multiple bar checkers must enter before a checker on the board moves', () => {
  const p = fixture([[0, 13], [18, -15]], [2, 0]);
  for (const path of E.legalTurns(p, 0, [1, 2])) { assert.equal(path.length, 2); assert.equal(path[0].from, 'bar'); assert.equal(path[1].from, 'bar'); }
});
test('a completely closed entry makes a legal zero-move pass', () => {
  const p = fixture([[18, -3], [19, -2], [20, -2], [21, -2], [22, -2], [23, -4]], [15, 0]);
  const m = moving(p, 0, 3, 5); assert.deepEqual(E.availableMoves(m), []); assert.ok(E.canConfirm(m));
  assert.equal(E.confirm(m).player, 1); assert.equal(E.confirm(m).phase, 'roll');
});
test('double is four individual moves, not two or a single combined jump', () => {
  const p = fixture([[23, 1], [18, -15]]);
  assert.deepEqual(E.expandDice(6, 6), [6, 6, 6, 6]);
  assert.deepEqual(E.legalTurns(p, 0, E.expandDice(6, 6))[0], [
    { from: 23, to: 17, die: 6 }, { from: 17, to: 11, die: 6 }, { from: 11, to: 5, die: 6 }, { from: 5, to: 'off', die: 6 }
  ]);
});
test('maximum dice rule rejects a tempting early bear-off', () => {
  const p = fixture([[1, 1], [18, -15]]), m = moving(p, 0, 1, 2);
  assert.deepEqual(E.availableMoves(m), [{ from: 1, to: 0, die: 1 }]);
  assert.throws(() => E.play(m, { from: 1, to: 'off', die: 2 }));
  assert.throws(() => E.confirm(m));
});
test('if only one die can be used, it must be the higher playable die', () => {
  const p = fixture([[0, 1], [18, -15]]);
  assert.deepEqual(E.legalTurns(p, 0, [2, 5]), [[{ from: 0, to: 'off', die: 5 }]]);
  assert.deepEqual(E.legalTurns(p, 0, [5, 2]), E.legalTurns(p, 0, [2, 5]));
});
test('the low die remains allowed when the high die is impossible', () => {
  const p = fixture([[18, -2], [17, -2], [10, -11]], [1, 0]);
  assert.deepEqual(E.legalTurns(p, 0, [1, 6]), [[{ from: 'bar', to: 23, die: 1 }]]);
});
test('bearing off requires every remaining checker home and an empty bar', () => {
  const outside = fixture([[0, 1], [6, 1], [18, -15]]);
  assert.equal(E.allHome(outside, 0), false);
  assert.ok(E.singleMoves(outside, 0, 1).every(m => m.to !== 'off'));
  const barred = fixture([[0, 1], [18, -15]], [1, 0]);
  assert.ok(E.singleMoves(barred, 0, 1).every(m => m.from === 'bar'));
});
test('exact bearing off is allowed even with a checker farther away', () => {
  const p = fixture([[0, 1], [5, 1], [18, -15]]);
  assert.ok(E.singleMoves(p, 0, 1).some(m => m.from === 0 && m.to === 'off'));
});
test('oversized die bears off only from the farthest occupied point', () => {
  const p = fixture([[0, 1], [3, 1], [18, -15]]);
  assert.deepEqual(E.singleMoves(p, 0, 6), [{ from: 3, to: 'off', die: 6 }]);
  assert.ok(E.singleMoves(p, 0, 3).every(m => !(m.from === 0 && m.to === 'off')));
});
test('entry, blocking and bear-off are symmetric for the AI', () => {
  const positions = [fixture([[0, 1], [3, 1], [18, -15]]), fixture([[0, 14], [23, -2], [22, -1], [18, -12]], [1, 0])];
  const mirrorMove = m => ({ from: typeof m.from === 'number' ? 23 - m.from : m.from, to: typeof m.to === 'number' ? 23 - m.to : m.to, die: m.die });
  for (const p of positions) for (let die = 1; die <= 6; die++) {
    assert.deepEqual(sigs(E.singleMoves(p, 0, die).map(m => [mirrorMove(m)])), sigs(E.singleMoves(reverse(p), 1, die).map(m => [m])));
  }
});
test('single, gammon and backgammon scores are distinguished, for either player', () => {
  const cases = [[fixture([[12, -14]]), 1], [fixture([[12, -15]]), 2], [fixture([[0, -1], [12, -14]]), 3], [fixture([[12, -14]], [0, 1]), 3]];
  for (const [p, expected] of cases) {
    assert.equal(E.resultFor(p, 0).points, expected); assert.equal(E.resultFor(reverse(p), 1).points, expected);
  }
  assert.equal(E.resultFor(E.initialPosition(), 0), null);
});
test('undo restores a hit, dice and exact start; ending the turn closes undo', () => {
  const p = fixture([[7, 1], [6, -1], [18, -14]]), m = moving(p, 0, 1, 2);
  const move = E.availableMoves(m).find(x => x.die === 1);
  const played = E.play(m, move); assert.deepEqual(E.undo(played), m); assert.throws(() => E.undo(m));
  let done = played; while (E.availableMoves(done).length) done = E.play(done, E.availableMoves(done)[0]);
  const committed = E.confirm(done); assert.throws(() => E.undo(committed)); assert.throws(() => E.confirm(committed));
});
test('winning move remains undoable until confirmation, then awards score once', () => {
  const m = moving(fixture([[0, 1], [12, -14]]), 0, 2, 5, [4, 2]);
  const finish = E.play(m, E.availableMoves(m)[0]); assert.equal(finish.position.off[0], 15); assert.deepEqual(finish.score, [4, 2]);
  assert.deepEqual(E.undo(finish), m); const won = E.confirm(finish);
  assert.equal(won.phase, 'matchOver'); assert.deepEqual(won.score, [5, 2]); assert.throws(() => E.confirm(won)); assert.throws(() => E.nextRound(won));
});
test('human defeat and score overshoot also end the match', () => {
  const p = reverse(fixture([[0, 1], [12, -15]]));
  const m = moving(p, 1, 3, 6, [2, 4]);
  const lost = E.confirm(E.play(m, E.availableMoves(m)[0]));
  assert.equal(lost.phase, 'matchOver'); assert.equal(lost.result.winner, 1); assert.deepEqual(lost.score, [2, 6]); assert.ok(E.validateMatch(lost));
});
test('next game preserves the score; new match fully resets the lifecycle', () => {
  const m = moving(fixture([[0, 1], [12, -14]]), 0, 1, 6, [1, 2]);
  const end = E.confirm(E.play(m, E.availableMoves(m)[0])); assert.equal(end.phase, 'roundOver');
  const next = E.nextRound(end); assert.deepEqual(next.score, [2, 2]); assert.equal(next.round, 2); assert.equal(next.phase, 'opening');
  assert.deepEqual(next.position, E.initialPosition()); assert.equal(next.turn, null); assert.equal(next.result, null);
  assert.deepEqual(E.createMatch().score, [0, 0]); assert.throws(() => E.nextRound(next));
});
test('save roundtrip retains partial turn, undo and result without duplicate points', () => {
  let m = E.roll(E.createMatch(), 6, 1); m = E.play(m, E.availableMoves(m)[0]);
  const copy = E.restore(JSON.stringify(m)); assert.deepEqual(copy, m); assert.deepEqual(E.undo(copy), E.undo(m));
  let ending = moving(fixture([[0, 1], [12, -14]]), 0, 5, 6, [4, 0]); ending = E.confirm(E.play(ending, E.availableMoves(ending)[0]));
  assert.deepEqual(E.restore(JSON.stringify(ending)), ending); assert.equal(ending.score[0], 5);
});
test('damaged, impossible and forged partial saves are rejected safely', () => {
  for (const raw of ['', '{', 'null', '[]', '"text"', 'x'.repeat(25001)]) assert.equal(E.restore(raw), null);
  const m = E.roll(E.createMatch(), 6, 1);
  const bad = JSON.parse(JSON.stringify(m)); bad.position.points[0] = -99; assert.equal(E.restore(JSON.stringify(bad)), null);
  const illegal = JSON.parse(JSON.stringify(m)); illegal.turn.moves = [{ from: 23, to: 0, die: 6 }]; assert.equal(E.restore(JSON.stringify(illegal)), null);
  const dice = JSON.parse(JSON.stringify(m)); dice.turn.dice = [6, 6, 6, 6, 6]; assert.equal(E.restore(JSON.stringify(dice)), null);
  const wrong = JSON.parse(JSON.stringify(m)); wrong.player = 1; assert.equal(E.restore(JSON.stringify(wrong)), null);
  const premature = JSON.parse(JSON.stringify(m)); premature.score = [5, 0]; assert.equal(E.restore(JSON.stringify(premature)), null);
});
test('invalid dice and forbidden lifecycle transitions do not mutate a match', () => {
  const m = E.createMatch(), before = JSON.stringify(m);
  for (const dice of [[0, 1], [7, 6], [1.5, 3], [NaN, 2]]) assert.throws(() => E.roll(m, ...dice));
  assert.throws(() => E.confirm(m)); assert.throws(() => E.play(m, { from: 0, to: 1, die: 1 }));
  assert.throws(() => E.roll(E.roll(m, 6, 1), 2, 3)); assert.equal(JSON.stringify(m), before);
});

/* Independent oracle represents individual checkers as distances to the exit,
   not signed point counts. It exhaustively tries die orders and filters only
   at the end, independently of the production memoized point-board search. */
function oracle(pos, player, dice) {
  const own = [], enemy = [], s = player === 0 ? 1 : -1;
  for (let i = 0; i < 24; i++) {
    const distance = player === 0 ? i + 1 : 24 - i;
    for (let n = 0; n < Math.abs(pos.points[i]); n++) (pos.points[i] * s > 0 ? own : enemy).push(distance);
  }
  own.push(...Array(pos.bar[player]).fill(25), ...Array(pos.off[player]).fill(0));
  enemy.push(...Array(pos.bar[1 - player]).fill(25), ...Array(pos.off[1 - player]).fill(0));
  const paths = [];
  const index = d => d === 25 ? 'bar' : d === 0 ? 'off' : player === 0 ? d - 1 : 24 - d;
  function search(a, b, left, history) {
    let extended = false;
    for (const die of new Set(left)) {
      const remaining = left.slice(); remaining.splice(remaining.indexOf(die), 1);
      const starts = a.includes(25) ? [25] : [...new Set(a.filter(n => n > 0))];
      for (const start of starts) {
        let end = start - die;
        if (end <= 0) {
          if (a.some(n => n > 6) || (end < 0 && start !== Math.max(...a))) continue;
          end = 0;
        }
        if (end > 0 && b.filter(n => n === end).length >= 2) continue;
        const ac = a.slice(), bc = b.slice(); ac[ac.indexOf(start)] = end;
        if (end > 0 && bc.includes(end)) bc[bc.indexOf(end)] = 25;
        extended = true; search(ac, bc, remaining, [...history, { from: index(start), to: index(end), die }]);
      }
    }
    if (!extended) paths.push(history);
  }
  search(own, enemy, dice, []);
  const maximum = Math.max(...paths.map(p => p.length)); let legal = paths.filter(p => p.length === maximum);
  if (maximum === 1) { const high = Math.max(...legal.map(p => p[0].die)); legal = legal.filter(p => p[0].die === high); }
  return legal;
}
function rng(seed) { return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; }
test('96 seeded reachable positions match an independent exhaustive solver', () => {
  const random = rng(0xBACC600D); let pos = E.initialPosition(), player = 0;
  for (let n = 0; n < 96; n++) {
    const dice = E.expandDice(1 + Math.floor(random() * 6), 1 + Math.floor(random() * 6));
    const paths = E.legalTurns(pos, player, dice);
    assert.deepEqual(sigs(paths), sigs(oracle(pos, player, dice)), `position ${n}, player ${player}, dice ${dice}`);
    const path = paths[Math.floor(random() * paths.length)];
    for (const move of path) { pos = E.applyMove(pos, player, move); assert.ok(E.validPosition(pos)); }
    if (pos.off[player] === 15) pos = E.initialPosition(); player = 1 - player;
  }
});
test('160 seeded home/bar fixtures match the independent solver in both directions', () => {
  const random = rng(0x15C0FFEE);
  for (let n = 0; n < 80; n++) {
    const points = Array(24).fill(0);
    for (let c = 0; c < 3; c++) points[Math.floor(random() * 6)]++;
    points[12] = -12; points[19] = -2;
    const bar = [n % 4 === 0 ? 1 : 0, 1];
    const p = { points, bar, off: [12 - bar[0], 0] };
    assert.ok(E.validPosition(p));
    const dice = E.expandDice(1 + Math.floor(random() * 6), 1 + Math.floor(random() * 6));
    assert.deepEqual(sigs(E.legalTurns(p, 0, dice)), sigs(oracle(p, 0, dice)));
    assert.deepEqual(sigs(E.legalTurns(reverse(p), 1, dice)), sigs(oracle(reverse(p), 1, dice)));
  }
});
test('8 seeded complete games preserve 30 checkers, terminate, and AI uses legal paths', () => {
  for (let seed = 1; seed <= 8; seed++) {
    const random = rng(seed * 317), die = () => 1 + Math.floor(random() * 6);
    let pos = E.initialPosition(), player = seed % 2, won = false;
    for (let turn = 0; turn < 600; turn++) {
      const dice = E.expandDice(die(), die()), paths = E.legalTurns(pos, player, dice);
      const path = player === 1 ? E.chooseTurn(pos, player, dice) : paths[Math.floor(random() * paths.length)];
      assert.ok(sigs(paths).includes(sig(path)));
      for (const move of path) {
        pos = E.applyMove(pos, player, move); assert.ok(E.validPosition(pos));
        assert.equal(pos.points.reduce((a, n) => a + Math.abs(n), 0) + pos.bar[0] + pos.bar[1] + pos.off[0] + pos.off[1], 30);
      }
      if (pos.off[player] === 15) { assert.ok(E.resultFor(pos, player)); won = true; break; }
      player = 1 - player;
    }
    assert.ok(won, `seed ${seed} must finish within 600 turns`);
  }
});
test('all fourteen languages have full keys and matching interpolation placeholders', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'].sort());
  const keys = Object.keys(messages.en).sort(), vars = text => [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
  for (const [lang, dict] of Object.entries(messages)) {
    assert.deepEqual(Object.keys(dict).sort(), keys, lang);
    for (const key of keys) { assert.ok(typeof dict[key] === 'string' && dict[key].length > 0, `${lang}.${key}`); assert.deepEqual(vars(dict[key]), vars(messages.en[key]), `${lang}.${key}`); }
  }
});
test('three seeded full matches survive mid-turn restores and finish at five points', () => {
  for (const seed of [311, 710, 2026]) {
    const random = rng(seed), die = () => 1 + Math.floor(random() * 6);
    let m = E.createMatch(), turns = 0;
    while (m.phase !== 'matchOver' && turns++ < 1500) {
      if (m.phase === 'roundOver') { m = E.nextRound(m); continue; }
      if (m.phase === 'opening' || m.phase === 'roll') m = E.roll(m, die(), die());
      if (m.phase === 'opening') continue;
      const plan = E.chooseTurn(m.position, m.player, m.turn.dice);
      for (const move of plan) {
        const before = m; m = E.play(m, move);
        assert.deepEqual(E.undo(m), before);
        m = E.restore(JSON.stringify(m)); assert.ok(m); assert.ok(E.validPosition(m.position));
      }
      assert.ok(E.canConfirm(m)); m = E.confirm(m); assert.ok(E.validateMatch(m));
    }
    assert.equal(m.phase, 'matchOver'); assert.ok(m.score[m.result.winner] >= 5);
    assert.ok(m.score[1 - m.result.winner] < 5); assert.ok(m.round <= 9);
  }
});

const S=require('./study.js');
test('12 tactical studies have legal solutions, independent enumeration and reversible moves',()=>{
  for(let i=0;i<S.count;i++){
    const m=S.puzzle(i), paths=E.legalTurns(m.position,0,m.turn.dice);
    assert.ok(E.validateMatch(m));assert.deepEqual(sigs(paths),sigs(oracle(m.position,0,m.turn.dice)));
    const solutions=paths.filter(path=>S.solved(i,S.after(m.position,0,path)));
    assert.ok(solutions.length,'study '+i);
    for(const path of solutions){
      let b=m;
      for(const move of path){const before=b;b=E.play(b,move);assert.deepEqual(E.undo(b),before);}
      assert.ok(E.canConfirm(b));
    }
  }
});
test('hit, pass, bear-off and finish grids agree with exhaustive individual-checker oracle',()=>{
  const random=rng(0x7151);
  let board=E.initialPosition(),n=0;
  const positions=Array.from({length:S.count},(_,i)=>S.puzzle(i).position);
  for(let i=0;i<45;i++){
    const p=i%2, dice=E.expandDice(1+Math.floor(random()*6),1+Math.floor(random()*6));
    const lines=E.legalTurns(board,p,dice);positions.push(board);
    board=S.after(board,p,lines[Math.floor(random()*lines.length)]);
    if(board.off[p]===15)board=E.initialPosition();
  }
  for(const pos of positions){
    for(const p of [0,1]){
      const grid=S.odds(pos,p),mirror=S.odds(reverse(pos),1-p);
      assert.deepEqual(grid,mirror);
      for(let a=1;a<=6;a++)for(let b=a;b<=6;b++){
        const dice=E.expandDice(a,b);
        const lines=oracle(pos,p,dice);
        assert.deepEqual(sigs(lines),sigs(E.legalTurns(pos,p,dice)));
        assert.deepEqual(sigs(lines),sigs(E.legalTurns(pos,p,[...dice].reverse())));
        let bits=lines[0].length?0:8;
        for(const path of lines){
          const end=S.after(pos,p,path);
          if(end.bar[1-p]>pos.bar[1-p])bits|=1;
          if(end.off[p]>pos.off[p])bits|=2;
          if(end.off[p]===15)bits|=4;
        }
        assert.equal(grid.grid[(a-1)*6+b-1],bits);assert.equal(grid.grid[(b-1)*6+a-1],bits);n++;
      }
      for(const [i,k] of ['hit','bear','win','pass'].entries())assert.equal(grid[k],grid.grid.filter(x=>x&(1<<i)).length);
    }
  }
  assert.equal(n,2394);
});
test('three levels use only legal paths without consulting a random source',()=>{
  const random=rng(6157),pick=()=>1+Math.floor(random()*6),stats=[];
  for(let level=0;level<3;level++){
    for(let game=0;game<3;game++){
      let b=E.initialPosition(),p=game%2,won=false;
      for(let turn=0;turn<600;turn++){
        const dice=E.expandDice(pick(),pick()), paths=E.legalTurns(b,p,dice);
        const line=S.plan(b,p,paths,p===0?level:1);
        assert.ok(sigs(paths).includes(sig(line)));b=S.after(b,p,line);
        assert.ok(E.validPosition(b));
        if(b.off[p]===15){won=true;stats.push([level,p,turn+1]);break;}
        p=1-p;
      }
      assert.ok(won);
    }
  }
  console.log('level,winner,turns',JSON.stringify(stats));
});
test('all opening pairs are symmetric and the higher die is compulsory on a single playable step',()=>{
  const tally=[0,0,0];
  for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){
    const m=E.roll(E.createMatch(),a,b);tally[m.player??2]++;
    if(a!==b){
      const {position}=S.puzzle(4);
      assert.deepEqual(E.legalTurns(position,0,[a,b]),[[{from:0,to:'off',die:Math.max(a,b)}]]);
    }
  }
  assert.deepEqual(tally,[15,15,6]);
});

test('a forged ninth round cannot continue into a tenth after restoration',()=>{
  const m=S.puzzle(4);
  const end=E.confirm(E.play(m,E.availableMoves(m)[0]));
  assert.equal(E.restore(JSON.stringify({...end,round:9})),null);
  assert.equal(E.restore(JSON.stringify({...E.createMatch(),round:9})),null);
});
