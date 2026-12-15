const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createGame, cards } = require('./engine.js');

function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function flip(game, times) {
  for (let i = 0; i < times; i++) game.flip();
}

test('the ten playable cards come from the same fifteen-card supply each round', () => {
  assert.deepEqual(Object.values(cards).map(card => card.copies), [4, 3, 2, 2, 2, 2]);
  const game = createGame(seeded(30));
  for (let round = 1; round <= 5; round++) {
    const start = game.view();
    assert.equal(start.round, round);
    assert.deepEqual(start.drawn, []);
    assert.equal(start.left, 10);
    assert.equal(Object.values(start.remaining).reduce((sum, n) => sum + n, 0), 10);
    for (const kind of Object.keys(cards)) assert.ok(start.remaining[kind] <= cards[kind].copies);
    game.flip();
    const after = game.view();
    assert.equal(after.left, 9);
    assert.equal(after.remaining[after.drawn[0]], start.remaining[after.drawn[0]] - 1);
    game.bank();
    game.next();
  }
});

test('rockfall, quicksand and snake can coexist with the full pot intact', () => {
  const game = createGame(seeded(1));
  flip(game, 6);
  const state = game.view();
  assert.deepEqual(state.drawn, ['rock', 'coin', 'sand', 'gem', 'coin', 'snake']);
  assert.equal(state.outcome, null);
  assert.equal(state.pot, 11);
});

for (const [seed, trap, lost] of [[1, 'snake', 11], [2, 'rock', 4], [3, 'sand', 10]]) {
  test('a second ' + trap + ' forfeits only the current pot', () => {
    const game = createGame(seeded(seed));
    while (!game.view().outcome) game.flip();
    const state = game.view();
    assert.equal(state.drawn.at(-1), trap);
    assert.equal(state.drawn.filter(kind => kind === trap).length, 2);
    assert.deepEqual(state.outcome, { reason: 'bust', earned: 0, lost });
    assert.equal(state.pot, 0);
    game.flip();
    game.bank();
    assert.deepEqual(game.view(), state);
  });
}

test('a safe last card banks automatically while a repeated last trap still busts', () => {
  const game = createGame(seeded(30));
  flip(game, 9);
  assert.equal(game.view().left, 1);
  assert.equal(game.view().pot, 26);
  game.flip();
  assert.equal(game.view().left, 0);
  assert.equal(game.view().pot, 0);
  assert.equal(game.view().total, 28);
  assert.deepEqual(game.view().outcome, { reason: 'empty', earned: 28, lost: 0 });
  const unsafe = createGame(seeded(5));
  flip(unsafe, 10);
  assert.equal(unsafe.view().left, 0);
  assert.deepEqual(unsafe.view().outcome, { reason: 'bust', earned: 0, lost: 25 });
});

test('five settled rounds preserve prior deposits and produce exactly one final total', () => {
  const game = createGame(seeded(30));
  const plan = [
    { draws: 10, reason: 'empty', earned: 28, lost: 0 },
    { draws: 3, reason: 'bank', earned: 4, lost: 0 },
    { draws: 9, reason: 'bust', earned: 0, lost: 21 },
    { draws: 0, reason: 'bank', earned: 0, lost: 0 },
    { draws: 4, reason: 'bank', earned: 6, lost: 0 }
  ];
  let total = 0;
  for (const [i, { draws, reason, earned, lost }] of plan.entries()) {
    flip(game, draws);
    if (reason === 'bank') game.bank();
    const state = game.view();
    total += earned;
    assert.deepEqual(state.outcome, { reason, earned, lost });
    assert.equal(state.total, total);
    assert.equal(state.complete, i === 4);
    game.next();
  }
  const final = game.view();
  assert.equal(final.total, 38);
  assert.equal(final.round, 5);
  assert.deepEqual(final.rounds.map(result => result.earned), [28, 4, 0, 0, 6]);
  game.bank();
  game.flip();
  game.next();
  assert.deepEqual(game.view(), final);
});

const E = require('./engine.js');
const start = (deck, actions) => {
  const t = E.table(true);
  t.start(deck);
  for(const move of actions) assert.equal(t.play(move),true,move);
  return t;
};
const flips = count => Array(count).fill('flip');

test('lamp, safe trap, feather, and repeat stack on one crystal and reset on the next coin', () => {
  const t = start(['lamp','snake','feather','snake','gem','coin'],flips(3));
  assert.equal(t.view().mult,3);
  assert.equal(t.view().guard,true);
  assert.equal(t.view().risk,0);
  t.play('flip');
  assert.equal(t.view().guard,false);
  assert.equal(t.view().mult,4);
  t.play('flip');
  assert.equal(t.view().pot,28);
  assert.equal(t.view().mult,1);
  t.play('flip');
  assert.equal(t.rows[0].earned,30);
  assert.ok(t.rows[0].savedByFeather);
  assert.equal(t.rows[0].high,4);
});

test('multipliers cap at four, feather only blocks one match, final trap still takes the pot', () => {
  const t = start(['lamp','snake','sand','rock','feather','rock','gem','snake'],flips(7));
  assert.equal(t.view().pot,28);
  assert.equal(t.view().risk,1);
  assert.equal(t.view().delta,-28);
  t.play('flip');
  assert.deepEqual(t.view().outcome,{reason:'bust',earned:0,lost:28});
});

test('scouting, burial, exact conditional odds, and one-draw expected score', () => {
  const t = start(['snake','snake','gem','coin','rock'],['flip']);
  assert.equal(t.view().risk,.25);
  assert.equal(t.view().delta,2.25);
  assert.ok(t.play('scout'));
  assert.deepEqual(t.view().top,['snake','gem']);
  assert.equal(t.view().risk,1);
  assert.equal(t.play('scout'),false);
  assert.ok(t.play('bury'));
  assert.equal(t.play('bury'),false);
  assert.equal(t.view().risk,0);
  assert.equal(t.view().delta,7);
  assert.equal(t.view().energy,2);
  t.play('flip');
  assert.equal(t.view().pool,2);
  assert.equal(t.view().left,3);
  assert.equal(t.view().delta,1);
  assert.equal(t.view().remaining.snake,1);
  t.play('flip');
  t.play('flip');
  assert.equal(t.view().risk,1);
  assert.equal(t.view().delta,-9);
  assert.equal(t.view().bottom,'snake');
  t.play('flip');
  assert.equal(t.view().outcome.lost,9);
});

test('sealing pays a real cost, returns only the locked floor, and carries limited supplies across rounds',()=>{
  const deck=['coin','gem','snake','coin','snake'];
  const t = start(deck,['flip']);
  assert.equal(t.play('seal'),false);
  t.play('flip');t.play('seal');
  assert.equal(t.view().floor,7);
  assert.equal(t.view().pot,7);
  assert.equal(t.play('seal'),false);
  t.play('flip');t.play('flip');
  assert.equal(t.view().delta,-2);
  t.play('flip');
  assert.deepEqual(t.view().outcome,{reason:'bust',earned:7,lost:2});
  assert.equal(E.qualifies('trio',t.rows[0]),false);
  assert.equal(t.play('bank'),false);
  t.start(deck);
  assert.equal(t.view().floor,0);
  assert.equal(t.view().energy,2);
  t.play('scout');t.play('flip');t.play('flip');t.play('seal');t.play('bank');
  assert.equal(t.rows[1].earned,7);
  t.start(deck);assert.equal(t.play('scout'),false);
  assert.equal(start(deck,[...flips(2),'bank']).rows[0].earned,9);
  assert.equal(start(deck,flips(5)).rows[0].earned,0);
});

test('validating action histories restores exact public state without trusting scores, totals or hidden cards',()=>{
  const r=E.createRun(337);
  for(const move of [...flips(4),'scout','bury','seal','flip','bank','next','flip']){
    assert.ok(r.play(move));
    const data={...r.save(),total:10000};
    assert.deepEqual(E.restore(data).view(),r.view());
  }
  for(const data of [null,{}, {mode:'duel',version:1,seed:3,history:['bury']},
    {mode:'trio',version:1,seed:1,history:[]}, {mode:'duel',version:1,seed:NaN,history:[]},
    {mode:'duel',version:1,seed:2,history:flips(81)}])assert.throws(()=>E.restore(data));
  const c=E.createRun(1,'classic');
  assert.equal(c.play('scout'),false);
  assert.equal(c.play('next'),false);
});

test('the fox cannot see a future score or deck order, but changes its finish based on the score gap',()=>{
  const a=E.createRun(337), b=E.createRun(337);
  a.play('bank');
  for(let i=0;i<5;i++)b.play('flip');b.play('bank');
  assert.deepEqual(a.view().rounds[0].rival,b.view().rounds[0].rival);
  const s=start(['gem','gem','rock','rock','coin','coin'],flips(3)).view();
  assert.equal(E.strategy(s,5,-10),'bank');
  assert.equal(E.strategy(s,5,23),'scout');
  const t=start(['gem','gem','rock','coin','rock','coin'],flips(3)).view();
  assert.equal(E.strategy(s,3,0),E.strategy(t,3,0));
});

test('seeded decks, risk and bookkeeping across 1,000 rounds, including every legal turn of a no-stop run',()=>{
  for(let seed=1;seed<=200;seed++){
    const r=E.createRun(seed),random=E.generator(seed);
    for(let n=0;n<5;n++){
      const deck=E.deal(random,true);
      let guard=false;
      for(let i=0;i<deck.length;i++){
        const s=r.view();
        assert.equal(s.left,12-i);
        for(const [k,c] of Object.entries(E.catalogue)){
          assert.equal(s.remaining[k],deck.slice(i).filter(x=>x===k).length);
          assert.ok(s.remaining[k]<=c.copies);
        }
        assert.equal(s.guard,guard);
        const hazard=k=>['rock','snake','sand'].includes(k)&&s.drawn.includes(k);
        assert.equal(s.risk,guard?0:deck.slice(i).filter(hazard).length/s.left);
        if(deck[i]==='feather')guard=true;
        if(hazard(deck[i]))guard=false;
        r.play('flip');
        assert.equal(r.view().drawn.at(-1),deck[i]);
        if(r.view().outcome)break;
      }
      const after=r.view();
      assert.equal(after.rounds.length,n+1);
      assert.equal(after.total,after.rounds.reduce((a,b)=>a+b.earned,0));
      assert.equal(after.opponent,after.rounds.reduce((a,b)=>a+b.rival.earned,0));
      assert.equal(r.play('next'),n!==4);
    }
    assert.ok(r.view().complete);
    assert.deepEqual(E.restore(r.save()).view(),r.view());
  }
});


test('banking locks the score and only then reveals what one more draw would have done',()=>{
  const r=E.createRun(337);
  for(let i=0;i<4;i++)r.play('flip');
  assert.equal(r.view().rounds.length,0);
  r.play('bank');
  const s=r.view();
  assert.equal(s.total,18);
  assert.deepEqual(s.rounds[0].extra,{card:'gem',delta:7});
  s.rounds[0].extra.delta=900;
  assert.equal(r.view().rounds[0].extra.delta,7);
  const t=start(['gem','snake','coin','snake'],['flip','seal','flip','flip','bank']);
  assert.deepEqual(t.rows[0].extra,{card:'snake',delta:-2});
});

test('quest preview is earned by banking and cannot reveal an unsettled rival',()=>{
  const r=E.createRun(580,'trio');
  for(let i=0;i<6;i++)r.play('flip');
  assert.equal(r.view().ready,true);
  r.play('bank');
  assert.equal(r.view().marks,1);
  assert.equal(r.view().ready,false);
  const c=E.createRun(953,'crown');
  c.play('flip');
  assert.equal(c.view().ready,false);
});
