const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');

test('all 36 reference routes are valid, obstacle-free and earn three stars', () => {
  assert.equal(E.levels.length, 36);
  for (const level of E.levels) {
    assert.equal(new Set(level.solution.map(E.key)).size, level.solution.length, `Repeated node in ${level.id}`);
    assert.equal(new Set(level.houses.map(E.key)).size, level.houses.length);
    assert(!level.houses.some(p => E.same(p,level.start)||E.same(p,level.finish)));
    const state = E.create(level);
    for (const point of level.solution.slice(1)) assert(E.move(state,point).changed, `Invalid route in level ${level.id} at ${point}`);
    assert(state.won); assert.equal(E.connected(state),level.houses.length); assert.equal(E.stars(state),3);
    assert.equal(E.move(state,[0,0]).reason,'done');
  }
});
test('obstacles, diagonal moves, out-of-bounds and early finish leave the road unchanged', () => {
  const level = {size:4,start:[0,0],finish:[1,0],houses:[[3,3]],obstacles:[{position:[0,1],type:'rock'}],target:8};
  const state=E.create(level);
  for (const [p,reason] of [[[0,1],'obstacle'],[[1,0],'missing'],[[1,1],'adjacent'],[[-1,0],'outside']]) {
    assert.equal(E.move(state,p).reason,reason); assert.deepEqual(state.path,[[0,0]]);
  }
});
test('crossing an earlier point is blocked, retracing erases only the last segment', () => {
  const state=E.create({size:4,start:[0,0],finish:[3,3],houses:[[3,2]],obstacles:[],target:10});
  [[1,0],[1,1],[0,1]].forEach(p=>E.move(state,p));
  assert.equal(E.move(state,[0,0]).reason,'crossing'); assert.equal(state.path.length,4);
  assert.equal(E.move(state,[1,1]).reason,'undo'); assert.equal(state.path.length,3);
  assert(E.undo(state)); assert.deepEqual(state.path,[[0,0],[1,0]]);
});
test('undo updates connected homes and can reopen a won level', () => {
  const state=E.create(E.levels[0]);
  for(const p of state.level.solution.slice(1,4)) E.move(state,p);
  assert.equal(E.connected(state),1); E.undo(state); assert.equal(E.connected(state),0);
  for(const p of state.level.solution.slice(3)) E.move(state,p);
  assert(state.won); E.undo(state); assert(!state.won); assert.equal(E.stars(state),0);
  E.move(state,state.level.finish); assert(state.won);
});
test('star thresholds reward target-length paths without rejecting longer solutions', () => {
  const state=E.create(E.levels[0]); state.won=true;
  for (const [extra,stars] of [[0,3],[1,2],[2,2],[3,1]]) {
    state.path=Array(state.level.target+extra+1).fill([0,0]); assert.equal(E.stars(state),stars);
  }
});

function enumerate(level) {
    const index = ([x,y]) => y * level.size + x;
    const blocked = new Set(level.obstacles.map(o => index(o.position)));
    const homes = new Set(level.houses.map(index));
    const finish = index(level.finish), start = index(level.start);
    const adjacent = Array.from({length:level.size ** 2}, (_, cell) => {
      const x = cell % level.size, y = Math.floor(cell / level.size);
      return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]
        .filter(point => point.every(v => v >= 0 && v < level.size))
        .map(index).filter(neighbor => !blocked.has(neighbor));
    });
    const used = new Set([start]), path = [start], routes = new Map();
    const need = new Set([...homes,...(level.special||[]).map(o=>index(o.position))]);
    const orders = (level.numbers||[]).map(index);
    const symbols = new Map((level.special||[]).map(o=>[index(o.position),o.kind]));
    const key = [...symbols].find(([i,k])=>k==='K')?.[0];
    const vectors = { '>':1, '<':-1, '^':-level.size, v:level.size };
    const counts = new Map();
    function visit(cell, houses) {
      if (cell === finish) {
        if (houses === need.size) {
          const length=path.length-1;
          if (!routes.has(length)) routes.set(length, [...path]);
          counts.set(length,(counts.get(length)||0)+1);
        }
        return;
      }
      for (const next of adjacent[cell]) {
        if (used.has(next)) continue;
        const a=symbols.get(cell),b=symbols.get(next),direction=next-cell,order=orders.indexOf(next);
        if (order>0&&!used.has(orders[order-1])) continue;
        if (b==='G'&&!used.has(key)) continue;
        if (a in vectors&&vectors[a]!==direction) continue;
        if ([a,b].includes('-')&&Math.abs(direction)!==1) continue;
        if ([a,b].includes('|')&&Math.abs(direction)!==level.size) continue;
        used.add(next); path.push(next);
        visit(next, houses + Number(need.has(next)));
        path.pop(); used.delete(next);
      }
    }
    visit(start, 0);
    assert.deepEqual(counts, E.routes(level).reduce((m,r)=>m.set(r.length-1,(m.get(r.length-1)||0)+1),new Map()));
    assert.equal(Math.min(...routes.keys()), level.target, 'target on map ' + level.id);
    const ratings = new Set();
    for (const route of routes.values()) {
      const state = E.create(level);
      for (const cell of route.slice(1)) E.move(state, [cell % level.size, Math.floor(cell / level.size)]);
      assert.ok(state.won);
      ratings.add(E.stars(state));
    }
    return { ratings, counts };
}
test('independent DFS counts every length and shortest tie, including all three star tiers on 36 maps', () => {
  for (const level of E.levels) {
    const {ratings}=enumerate(level);
    assert.deepEqual(ratings,new Set([1,2,3]),'ratings on map '+level.id);
    const bonus=E.bonus(level);
    assert(bonus.target>level.target);
    enumerate(bonus);
  }
});


test('daily calendar is deterministic, offers real variants and has a legal shortest route',()=>{
  const signatures=new Set();
  for(let i=0;i<366;i++) {
    const day=new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);
    const l=E.daily(day);
    assert.deepEqual(l,E.daily(day));
    const key=JSON.stringify([l.houses,l.special,l.start,l.finish]);
    signatures.add(key);
    assert.equal(E.stars(E.restore(l,l.solution)),3);
    enumerate(l);
  }
  assert.equal(signatures.size,366);
  console.log('daily unique layouts',signatures.size);
});
test('all legal roads pass through the live move validator; undo restores each prior state',()=>{
  let total=0;
  for (const l of E.levels.flatMap(l=>[l,E.bonus(l)])) {
    for(const path of E.routes(l)) {
      const s=E.restore(l,path);
      assert(s.won);
      assert(E.undo(s));assert(!s.won);
      assert.equal(E.move(s,l.finish).reason,'win');
      total++;
    }
  }
  console.log('validated paths',total);
});
test('dead end hints recommend a reversible fork, viable hints preserve actual nonoptimal prefixes',()=>{
  for(const l of E.levels){
    const path=E.routes(l).at(-1), s=E.restore(l,path.slice(0,-1));
    const tip=E.advice(s);
    assert.equal(tip.back,0);assert.equal(tip.best,path.length-1);
    assert(E.same(tip.route.at(-1),l.finish));
  }
  const s=E.create(E.levels[0]);
  for(const p of [[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[4,1]]) E.move(s,p);
  const tip=E.advice(s);assert(tip.back>0);
  for(let i=0;i<tip.back;i++) E.undo(s);
  for(const p of tip.route.slice(s.path.length)) E.move(s,p);
  assert(s.won);
});
test('each special rule rejects an illegal step without corrupting the road',()=>{
  const cases=[
    ['S2.F/..../1.../....',[],[1,0],'order'],
    ['SG.F/..../K.../....',[],[1,0],'locked'],
    ['S>.F/..../..../....',[[1,0]],[1,1],'wind'],
    ['S|.F/..../..../....',[],[1,0],'bridge'],
    ['S-.F/..../..../....',[[1,0]],[1,1],'bridge'],
    ['SF../.>../..../....',[],[1,0],'missMark']
  ];
  for(const [map,prefix,point,error] of cases){
    const s=E.create(E.parse(map,100));for(const p of prefix) E.move(s,p);
    assert.equal(E.move(s,point).reason,error);
    assert.deepEqual(s.path,[[0,0],...prefix]);
  }
});
test('restore discards malformed paths, repeated steps and non-adjacent positions',()=>{
  const l=E.levels[0];
  for(const path of [null,{},[],[[0,4],[0,2]],[[0,4],[0,3],[0,4]],[[0,4],[]],[[0,4],['1',4]],[[0,4],[0,3,0]]])assert.equal(E.restore(l,path),null);
});
