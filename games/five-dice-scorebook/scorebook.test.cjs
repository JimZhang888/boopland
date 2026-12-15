const { test } = require('node:test');
const assert = require('node:assert/strict');
require('./scorebook.js');
const { Book, lines, points } = globalThis.FiveDiceScorebook;

test('number lines count repeats and chance sums every face', () => {
  assert.deepEqual(points([4, 6, 4, 4, 5]), {
    fours: 12, fives: 5, sixes: 6, short: 0, long: 0, house: 0, five: 0, chance: 23
  });
});
test('straights are consecutive distinct faces, in any order', () => {
  for (const dice of [[4, 2, 3, 4, 1], [5, 2, 3, 3, 4], [6, 3, 4, 4, 5]]) {
    assert.equal(points(dice).short, 30);
    assert.equal(points(dice).long, 0);
  }
  for (const dice of [[5, 1, 4, 2, 3], [4, 6, 2, 3, 5]]) {
    assert.equal(points(dice).short, 30);
    assert.equal(points(dice).long, 40);
  }
  assert.equal(points([1, 2, 4, 5, 6]).short, 0);
});
test('a full house requires exactly a triple and a pair', () => {
  assert.equal(points([3, 2, 3, 2, 3]).house, 25);
  for (const dice of [[2, 3, 2, 2, 2], [1, 1, 1, 2, 3], [6, 6, 6, 6, 6]]) {
    assert.equal(points(dice).house, 0);
  }
  assert.equal(points([5, 5, 5, 5, 5]).five, 50);
  assert.equal(points([5, 5, 5, 5, 4]).five, 0);
});
test('all 7,776 ordered rolls give the expected combination counts', () => {
  const counts = { short: 0, long: 0, house: 0, five: 0 };
  for (let hand = 0; hand < 6 ** 5; hand++) {
    const dice = Array.from({ length: 5 }, (_, i) => 1 + Math.floor(hand / 6 ** i) % 6);
    const scores = points(dice);
    for (const kind of Object.keys(counts)) if (scores[kind]) counts[kind]++;
  }
  assert.deepEqual(counts, { short: 1200, long: 240, house: 300, five: 6 });
});
test('only free dice consume new draws and only two rerolls are allowed', () => {
  const sequence = [1, 2, 3, 4, 5, 6, 6, 6, 1, 1, 1];
  let draws = 0;
  const book = new Book(() => sequence[draws++]);
  assert.equal(book.toggle(1), false);
  assert.equal(book.write('chance'), false);
  book.roll();
  book.toggle(1);
  book.toggle(3);
  book.roll();
  assert.deepEqual(book.dice, [6, 2, 6, 4, 6]);
  book.roll();
  assert.deepEqual(book.dice, [1, 2, 1, 4, 1]);
  assert.equal(book.roll(), false);
  assert.equal(draws, 11);
});
test('all held can be released without wasting a reroll', () => {
  const book = new Book(() => 5);
  book.roll();
  for (let i = 0; i < 5; i++) book.toggle(i);
  assert.equal(book.roll(), false);
  assert.equal(book.rolls, 1);
  assert.ok(book.toggle(3));
  assert.ok(book.roll());
  assert.equal(book.rolls, 2);
});
test('eight locked entries including a voluntary zero give the final total', () => {
  const book = new Book(() => 6);
  lines.forEach((line, i) => {
    assert.equal(book.rolls, 0);
    assert.ok(book.held.every(held => !held));
    book.roll();
    if (i > 0) assert.equal(book.write(lines[i - 1]), false);
    book.toggle(2);
    assert.ok(book.write(line, line === 'five'));
    assert.equal(book.entries.size, i + 1);
    assert.equal(book.done, i === lines.length - 1);
  });
  assert.equal(book.entries.get('five'), 0);
  assert.equal(book.total, 60);
  assert.equal(book.roll(), false);
  assert.equal(book.write('chance'), false);
});

require('./strategy.js');
require('./session.js');
const {puzzles,advice,odds,tape} = DiceStrategy;
const faces = n => Array.from({length:5},(_,i)=>1+Math.floor(n/6**i)%6);

// Independent oracle: distinct digit strings and frequency partition.
function oracle(dice) {
  const unique = [...new Set(dice)].sort().join('');
  const count = n => dice.filter(x=>x===n).length;
  const partition = [...new Set(dice)].map(count).sort().join('');
  return [4*count(4),5*count(5),6*count(6),/1234|2345|3456/.test(unique)?30:0,
    ['12345','23456'].includes(unique)?40:0,partition==='23'?25:0,partition==='5'?50:0,
    dice[0]+dice[1]+dice[2]+dice[3]+dice[4]];
}
test('all 62,208 line values match the independent reference',()=>{
  for (let n=0;n<7776;n++) assert.deepEqual(Object.values(points(faces(n))),oracle(faces(n)));
});
test('forecast probabilities and the one-reroll solver agree with ordered brute force',()=>{
  const d=[2,3,4,5,5];
  const v=advice(255,d,1,0,true);
  let highest=0;
  for (let m=0;m<31;m++) {
    const bins=Array(8).fill(0);
    let sum=0;
    for (let n=0;n<7776;n++) {
      const a=oracle(faces(n).map((x,i)=>m & (1<<i)?d[i]:x));
      a.forEach((x,i)=>bins[i]+=+(x>0));
      sum+=Math.max(...a);
    }
    highest=Math.max(highest,sum/7776);
    bins.forEach((b,i)=>assert.ok(Math.abs(odds(d,m,i)-b/7776)<1e-10));
  }
  assert.ok(Math.abs(v.best.value-highest)<1e-10);
  assert.ok(Math.abs(DiceStrategy.table(1).value-20*(1-(5/6)**3))<1e-10);
  assert.ok(Math.abs(DiceStrategy.table(128).value-5*(2+14/6+1/3))<1e-10);
});
test('loaded actions reproduce holds, rerolls, rival and result; corrupted actions fail',()=>{
  for(const mode of ['solo','seed','fox','owl']){
    const g=new DiceSession(mode,mode==='seed'?'ABC':'');
    for(const l of lines){
      assert.ok(g.roll());
      g.hold(3);
      assert.ok(g.roll());
      assert.deepEqual(DiceSession.unpack(g.pack()).pack(),g.pack());
      assert.ok(g.write(l));
    }
    const saved=g.pack();
    assert.deepEqual(DiceSession.unpack(saved).history,g.history);
    saved.log[0][0][0]=1;
    assert.throws(()=>DiceSession.unpack(saved));
    saved.log[0][0]=[0,31];
    assert.throws(()=>DiceSession.unpack(saved));
    saved.log[0][0]=[0,1,2,3];
    assert.throws(()=>DiceSession.unpack(saved));
  }
});
test('seed positions survive different hold patterns and skipped throws',()=>{
  const a=new DiceSession('seed','INK-26'), b=new DiceSession('seed','INK-26');
  a.roll(); b.roll();
  assert.equal(a.book.dice.join(''),'34653');
  b.hold(15); a.roll(); b.roll();
  assert.equal(a.book.dice.join(''),'46151');
  assert.equal(b.book.dice.join(''),'34651');
  a.roll();
  a.write('chance'); b.write('chance');
  a.roll(); b.roll();
  assert.equal(a.book.dice.join(''),'63464');
  assert.deepEqual(a.book.dice,b.book.dice);
  assert.throws(()=>new DiceSession('seed','<'));
});
test('12 endgames meet their declared ceilings by legal moves, including shared budgets',()=>{
  for(const [index,p] of puzzles.entries()){
    const g=new DiceSession('task',index);
    assert.equal(g.plan().value,p.max);
    while(!g.book.done){
      assert.ok(g.roll());
      if(g.history.length < g.length-1 && p.last!==undefined)assert.equal(g.write(lines[p.last]),false);
      for(;;){
        const move=g.plan();
        if(move.i!==undefined) {assert.ok(g.write(lines[move.i]));break;}
        assert.ok(g.hold(move.mask));
        assert.ok(g.roll());
      }
    }
    assert.ok(g.cleared);
    assert.equal(g.book.total,p.max);
    assert.ok(DiceSession.unpack(g.pack()).cleared);
  }
});
test('rivals see only known dice and use the same tape',()=>{
  let different=0;
  for(let k=0;k<64;k++){
    const rows=tape('PAIR-'+k);
    const games=['fox','owl'].map(mode=>new DiceSession(mode,'',rows));
    for(const [r,line] of lines.entries()){
      for(const g of games){
        g.roll(); g.write(line);
        const h=g.history[r].rival;
        const open=255-g.history.slice(0,r).reduce((m,v)=>m+(1<<lines.indexOf(v.rival.line)),0);
        let d;
        for(const [step,turn] of h.rolls.entries()){
          d=rows[r][step].map((v,i)=>turn.mask & (1<<i)?d[i]:v);
          assert.deepEqual(d,turn.dice);
          const a=advice(open,d,2-step,0,g.mode==='fox').best;
          if(a.mask!==undefined) assert.equal(h.rolls[step+1].mask,a.mask);
          else assert.equal(h.line,lines[a.i]);
        }
        assert.equal(h.n,oracle(d)[lines.indexOf(h.line)]);
      }
      if(games[0].history[r].rival.line!==games[1].history[r].rival.line)different++;
    }
  }
  assert.ok(different>0);
  console.log('different line choices',different,'/ 512');
});

test('retrospective line assignment equals full permutation search and does not change history',()=>{
  const g=new DiceSession('seed','INK-26');
  for(const l of lines){g.roll();g.write(l);}
  const before=JSON.stringify(g.history);
  const opt=DiceStrategy.reassign(g.history);
  let count=0,top=0;
  const rows=g.history.map(h=>oracle(h.rolls[0].dice));
  function permute(remaining,j,sum){
    if(!remaining.length){top=Math.max(top,sum);count++;return;}
    for(const k of remaining) permute(remaining.filter(i=>i!==k),j+1,sum+rows[j][k]);
  }
  permute(lines.map((_,i)=>i),0,0);
  assert.equal(count,40320);
  assert.equal(opt.score,top);
  assert.equal(new Set(opt.rows.map(r=>r.line)).size,8);
  assert.equal(JSON.stringify(g.history),before);
});
