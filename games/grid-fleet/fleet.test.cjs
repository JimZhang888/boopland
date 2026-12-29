'use strict';
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const { test } = require('node:test');
const engine = runInNewContext(readFileSync(join(__dirname, 'fleet.js'), 'utf8') + '\nGridFleet');
const { lengths, footprint, placement, randomFleet, chooseShot, createMatch } = engine;

function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const fleet = [{ bow:17, vertical:false }, { bow:21, vertical:true }, { bow:50, vertical:false }];
const patrolAtTop = [{ bow:0, vertical:false }, { bow:4, vertical:false }, { bow:7, vertical:true }];

test('every bow and direction fits exactly or is rejected; ships never wrap, overlap or leave the map', () => {
  for (let i = 0; i < lengths.length; i++) {
    for (let cell = 0; cell < 64; cell++) {
      for (const vertical of [false, true]) {
        const room = 8 - (vertical ? Math.floor(cell / 8) : cell % 8);
        const body = footprint(i, cell, vertical);
        assert.equal(body.length, room < lengths[i] ? 0 : lengths[i]);
        assert.ok(body.every(c => c >= 0 && c < 64));
      }
    }
    for (const cell of [-1, 64, 1.3]) assert.equal(footprint(i, cell, false).length, 0);
  }
  assert.equal(placement(fleet, 0, 17, false), 'ok');
  assert.equal(placement(fleet, 0, 18, false), 'overlap');
  assert.equal(placement(fleet, 0, 6, false), 'edge');
  assert.equal(placement(fleet, 1, 56, true), 'edge');
  assert.throws(() => createMatch(fleet, [fleet[0], fleet[0], fleet[2]]));
  for (let seed = 1; seed <= 1000; seed++) {
    const generated = randomFleet(seeded(seed));
    const occupied = generated.flatMap((s, i) => footprint(i, s.bow, s.vertical));
    assert.equal(new Set(occupied).size, 9);
    assert.ok(generated.every((s, i) => placement(generated, i, s.bow, s.vertical) === 'ok'));
  }
});

test('repeat and out-of-turn input do not spend a turn; the last hit ends the match before another reply', () => {
  const game = createMatch(fleet, patrolAtTop);
  assert.equal(game.reply(), null);
  assert.equal(game.fire(64), null);
  assert.equal(game.fire(0).kind, 'hit');
  assert.equal(game.fire(1), null);
  game.reply(() => 0);
  assert.equal(game.fire(0), null);
  assert.equal(game.turn, 0);
  assert.equal(game.history(0).length, 1);
  for (const cell of [1,2,3,4,5,6,7]) {
    game.fire(cell);
    game.reply(() => 0);
  }
  const last = game.fire(15);
  assert.equal(last.kind, 'sunk');
  assert.deepEqual([...last.sunkCells], [7,15]);
  assert.equal(game.winner, 0);
  assert.equal(game.reply(), null);
  assert.equal(game.fire(20), null);
  assert.equal(game.history(1).length, 8);
});

test('search follows orthogonal hits, extends a line and retires only confirmed sunken cells', () => {
  const hit = cell => ({cell, kind:'hit'});
  const miss = cell => ({cell, kind:'miss'});
  for (let n=0; n<100; n++) {
    const random = seeded(n*1597);
    assert.ok([1,8].includes(chooseShot([hit(0)], random)));
    assert.ok([8,17].includes(chooseShot([hit(9),miss(1),miss(10)], random)));
    assert.ok([9,12].includes(chooseShot([hit(10),hit(11)], random)));
    assert.ok([2,9].includes(chooseShot([hit(1),hit(8),{cell:0,kind:'sunk',sunkCells:[0,8]}], random)));
  }
});

test('identical reports give the same next shot even with different hidden fleets', () => {
  const a = createMatch(fleet, patrolAtTop);
  const b = createMatch([{bow:26,vertical:false},{bow:40,vertical:false},fleet[2]], patrolAtTop);
  for (const cell of [62,63,61,60]) {
    a.fire(cell);
    b.fire(cell);
    assert.deepEqual(a.reply(() => 0), b.reply(() => 0));
  }
});

test('computer wins immediately on its final hit, never shoots twice at a cell and never sees an unreported ship', () => {
  const game = createMatch(fleet, patrolAtTop);
  const random = seeded(461);
  const enemyWater = Array.from({length:64}, (_,i)=>i).filter(c => !patrolAtTop.some((s,i)=>footprint(i,s.bow,s.vertical).includes(c)));
  while (game.winner === null) {
    assert.ok(enemyWater.length > 0);
    game.fire(enemyWater.pop());
    const log = game.history(1);
    const response = game.reply(random);
    assert.ok(!log.some(r => r.cell === response.cell));
    assert.equal(Object.keys(response).sort().join(','), response.kind === 'sunk' ? 'cell,kind,sunkCells' : 'cell,kind');
  }
  assert.equal(game.winner, 1);
  assert.equal(game.history(1).at(-1).kind, 'sunk');
  assert.equal(game.fire(0), null);
  assert.equal(game.reply(), null);
});

test('all charts handle every shape, rotation and anchor including blocked squares', () => {
  for (const b of engine.boards) {
    const random = seeded(771 + b.size);
    for (let k=0; k<500; k++) assert.ok(b.valid(b.randomFleet(random)));
    const f=b.randomFleet(random);
    for (const [i,forms] of b.forms.entries()) {
      for (const [r,offsets] of forms.entries()) for (let c=0;c<b.size*b.size;c++) {
        const cells=offsets.map(([x,y])=>c+x+y*b.size);
        const crosses=offsets.some(([x,y])=>c%b.size+x<0 || c%b.size+x>=b.size || Math.floor(c/b.size)+y>=b.size);
        const collision=f.some((s,j)=>j!==i && b.body(s,j).some(x=>cells.includes(x)));
        const expect=crosses?'edge':cells.some(x=>b.rocks.includes(x))?'rock':collision?'overlap':'ok';
        assert.equal(b.placement(f,i,c,r),expect);
        if (!crosses) assert.equal(new Set(b.footprint(i,c,r)).size,b.lengths[i]);
      }
      assert.equal(b.placement(f,i,0,forms.length),'edge');
      for (let k=0;k<4;k++) {
        const next=b.rotate(f,i);
        if (next) f[i]=next;
        assert.ok(b.valid(f));
      }
    }
    const g=b.createMatch(f,f);
    for (const c of b.rocks) assert.equal(g.fire(c),null);
  }
});

test('every puzzle fits its clues, wins exactly once and preserves its public line totals',()=>{
  for (const [map,ships,start] of engine.puzzles) {
    const b=engine.boards[map], f=ships.map(([bow,r])=>({bow,r}));
    const g=b.createMatch(f,f,true);
    const last=f.flatMap(b.body).filter(c=>!start.includes(c));
    const total=last.length;
    start.forEach(c=>assert.ok(g.fire(c)));
    assert.equal(g.winner,null);
    for (const [k,c] of last.entries()) {
      const {rows,cols}=engine.remaining(b,f,g.history(0));
      for (const counts of [rows,cols]) assert.equal(counts.reduce((s,v)=>s+v,0),total-k);
      assert.ok(rows[Math.floor(c/b.size)]&&cols[c%b.size]);
      const history=g.history(0);
      f.forEach((s,i)=>{
        const actual=b.body(s,i);
        const candidates=b.fits(history,i,{rows,cols});
        if (actual.every(x=>history.some(p=>p.cell===x))) assert.equal(candidates.length,0);
        else assert.ok(candidates.some(p=>p.bow===s.bow&&p.r===s.r));
        assert.ok(candidates.every(p=>!history.some(h=>h.kind==='miss'&&p.cells.includes(h.cell))));
      });
      assert.ok(g.fire(c));
      assert.equal(g.fire(c),null);
    }
    assert.equal(g.winner,0);
  }
});

test('both sides obey the same rules. All AI levels use only public reports on each chart',()=>{
  const rand=seeded(734184);
  for (const [m,b] of engine.boards.entries()) {
    for (const skill of [0,1,2]) {
      const turns=[];
      for (let k=0; k<80; k++) {
        const f=b.randomFleet(rand);
        const a=b.createMatch(f,b.randomFleet(rand)), twin=b.createMatch(b.randomFleet(rand),f);
        const trial=rand();
        a.play(0,b.water[0]);twin.play(0,b.water[0]);
        assert.equal(a.reply(()=>trial,skill).cell,twin.reply(()=>trial,skill).cell);
        while (a.winner===null) {
          const p=a.turn, log=a.history(p);
          const roll=rand();
          const c=b.chooseShot(log,()=>roll,skill);
          assert.ok(b.water.includes(c)&&!log.some(r=>r.cell===c));
          const next=p===1?a.reply(()=>roll,skill):a.play(0,c);
          assert.equal(next.cell,c);
          assert.ok(Object.isFrozen(next));
          assert.equal(a.play(p,c),null);
        }
        assert.equal(a.history(a.winner).filter(r=>r.kind==='sunk').length,b.names.length);
        turns.push(a.history(a.winner).length);
      }
      console.log(JSON.stringify({map:m,skill,games:turns.length,averageWinnerTurns:turns.reduce((a,c)=>a+c,0)/turns.length}));
    }
  }
});
test('one bad medal or annotation is isolated from the rest of a saved chart', () => {
  const copy = data => JSON.parse(JSON.stringify(data));
  const records = engine.records({played:4, wins:3, stars:[2,null,2,1,3,'2']});
  assert.equal(records.played,4);
  assert.equal(records.wins,3);
  assert.equal(records.stars.length, engine.puzzles.length);
  assert.deepEqual(copy(records.stars.slice(0,6)),[2,0,2,1,0,0]);
  assert.equal(engine.records({played:1,wins:2}).wins,0);
  for (const board of engine.boards) {
    const [a,b] = board.water;
    assert.deepEqual(copy(engine.notes([null,[a,b,b,-2,'0',null]],board)),[[],[a,b]]);
  }
});
