// From this directory: node --test puzzle.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const { press, count, solve, generate } = require('./puzzle.js');

function replay(board, size, moves) {
  return moves.reduce((current, index) => press(current, size, index), board);
}

test('each press changes exactly the cells within one orthogonal step', () => {
  for (const size of [3, 4, 5]) {
    for (let i = 0; i < size * size; i++) {
      const changed = press(0, size, i);
      for (let j = 0; j < size * size; j++) {
        const dx = Math.abs((i % size) - (j % size));
        const dy = Math.abs(Math.floor(i / size) - Math.floor(j / size));
        assert.equal(Boolean(changed & (1 << j)), dx + dy <= 1);
      }
      assert.equal(press(changed, size, i), 0);
    }
    assert.equal(count(press(0, size, 0)), 3);
    assert.equal(count(press(0, size, 1)), 4);
    assert.equal(count(press(0, size, size + 1)), 5);
  }
});

test('all reachable 3×3 and 4×4 states agree with independent breadth-first distances', () => {
  for (const size of [3, 4]) {
    const states = [0];
    const distance = new Map([[0, 0]]);
    for (let i = 0; i < states.length; i++) {
      const board = states[i];
      const solution = solve(board, size);
      assert.equal(solution.length, distance.get(board));
      assert.equal(replay(board, size, solution), 0);
      for (let cell = 0; cell < size * size; cell++) {
        const next = press(board, size, cell);
        if (distance.has(next)) continue;
        distance.set(next, distance.get(board) + 1);
        states.push(next);
      }
    }
    assert.equal(states.length, size === 3 ? 512 : 4096);
  }
});

test('generated signs are distinct from the last sign and solvable after arbitrary moves', () => {
  let seed = 74;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  for (const size of [3, 4, 5]) {
    let previous = 0;
    for (let i = 0; i < 300; i++) {
      // Also exercise the bounded fallback with repeated identical random values.
      const board = generate(size, previous, i < 296 ? random : () => 0);
      assert.notEqual(board, 0);
      assert.notEqual(board, previous);
      const solution = solve(board, size);
      assert.ok(solution.length >= ({ 3: 3, 4: 4, 5: 7 })[size]);
      assert.equal(replay(board, size, solution), 0);
      let current = press(board, size, Math.floor(random() * size * size));
      const remaining = solve(current, size).length;
      for (let step = 0; step < remaining; step++) {
        const [next] = solve(current, size);
        current = press(current, size, next);
      }
      assert.equal(current, 0);
      previous = board;
    }
  }
});

const S = require('./circuits.js');

// Independent geometry: test every pair, without walking the game's ray offsets.
function expectedLinks(g,i) {
  const n=g.size, x=i%n, y=Math.floor(i/n);
  let bits=1<<i;
  for (const j of g.cells) {
    const dx=Math.abs(x-j%n), dy=Math.abs(y-Math.floor(j/n));
    const plus=dx+dy===1, diagonal=dx===1&&dy===1;
    let hit=false;
    switch (g.rule) {
      case 'cross': hit=plus; break;
      case 'diagonal': hit=diagonal; break;
      case 'mixed': hit=(x+y)%2?diagonal:plus; break;
      case 'wrap': hit=plus || (dx*dy===0&&dx+dy===n-1); break;
      case 'beam':
        hit=!dx||!dy;
        for (let z=Math.min(i,j);hit&&z<Math.max(i,j);z+=dx?1:n) hit=g.cells.includes(z);
        break;
    }
    if (hit) bits|=1<<j;
  }
  return bits;
}

// Meet-in-the-middle over *all* press sets, keeping the lightest cost and
// multiplicity per XOR value. This uses no row reduction or puzzle hints.
const oracles=new Map();
function oracle(g,board) {
  if (!oracles.has(g)) {
    const links=g.cells.map(i=>expectedLinks(g,i));
    assert.deepEqual(g.cells.map(i=>g.links[i]),links);
    function half(list) {
      const map=new Map();
      function search(i,state,n) {
        if (i===list.length) {
          const prev=map.get(state);
          if (!prev||prev.n>n) map.set(state,{n,ties:1});
          else if (prev.n===n) prev.ties++;
          return;
        }
        search(i+1,state,n);
        search(i+1,state^list[i],n+1);
      }
      search(0,0,0);
      return map;
    }
    const cut=links.length>>1;
    oracles.set(g,[half(links.slice(0,cut)),half(links.slice(cut))]);
  }
  const [left,right]=oracles.get(g);
  let best=Infinity,ties=0;
  for (const [state,a] of left) {
    const b=right.get(board^state);
    if (!b) continue;
    const n=a.n+b.n;
    if (n<best) {best=n; ties=0;}
    if (n===best) ties+=a.ties*b.ties;
  }
  return [best,ties];
}

function verify(p) {
  const {grid:g,original:board,par}=p;
  assert.ok(board>0 && par>0);
  const paths=g.shortest(board);
  assert.deepEqual([par,paths.length],oracle(g,board));
  for (const path of paths) {
    assert.equal(path.length,par);
    assert.equal(g.apply(board,path),0);
    assert.equal(g.apply(0,path.slice().reverse()),board);
  }
  let current=board;
  for (let left=par;left;left--) {
    const hint=S.guide(g,current), affected=expectedLinks(g,hint.index);
    assert.equal(hint.distance,left);
    assert.equal(hint.required,g.shortest(current).every(route=>route.includes(hint.index)));
    assert.equal(hint.off,count(current&affected));
    assert.equal(hint.on,count(affected&~current));
    current^=affected;
  }
  assert.equal(current,0);
}

test('all 40 signs: geometry, all shortest sets, guided moves and undo prefixes',()=>{
  const unique=new Set();
  for(let n=0;n<40;n++) {
    const p=S.level(n),g=p.grid;
    verify(p);
    unique.add([g.rule,g.shape,p.original].join('/'));
    const history=[],states=[p.original];
    for(let i=0;i<80;i++){
      const move=g.cells[(i*i+7*i+n)%g.cells.length];
      const next=states.at(-1)^expectedLinks(g,move);
      history.push(move);
      states.push(next);
      assert.equal(g.apply(p.original,history),next);
      assert.equal(g.apply(next,g.shortest(next)[0]),0);
      if(!next) break;
    }
    while(history.length)assert.equal(g.apply(states.pop(),[history.pop()]),states.at(-1));
  }
  assert.equal(unique.size,40);
  assert.equal(S.level(0).original,186);
  assert.equal(S.level(39).par,11);
});

test('3653 daily signs from 2024 through 2033 including leap days',()=>{
  for(let day=Date.UTC(2024,0,1)/86400000;day<Date.UTC(2034,0,1)/86400000;day++){
    const p=S.daily(day);
    assert.deepEqual(p,S.daily(day));
    verify(p);
  }
});

test('classic compatibility, impossible states and invalid bits',()=>{
  for(const n of [3,4,5]){
    const g=S.classic(n).grid;
    for(let i=0;i<g.cells.length;i++)assert.equal(g.links[i],press(0,n,i));
    for(let k=0;k<200;k++){
      const b=generate(n);
      assert.equal(solve(b,n).length,g.shortest(b)[0].length);
    }
    for(const b of [-1,1<<26,1.5,Infinity,null])assert.deepEqual(g.shortest(b),[]);
  }
  assert.equal(S.classic(4,1),null);
  assert.deepEqual(S.level(2).grid.shortest(4),[]);
});
