const test = require('node:test');
const assert = require('node:assert/strict');
const {DIRECTIONS,COLORS,newGame,nextQuestion,answer,advanceClock} = require('./engine.js');
test('every instruction has exactly one symmetric opposite',()=>{for(const items of [DIRECTIONS,COLORS])for(const q of items){const opposite=items.find(x=>x.id===q.opposite);assert.ok(opposite);assert.notEqual(q.id,q.opposite);assert.equal(opposite.opposite,q.id);}});
test('following the instruction fails; selecting its opposite scores',()=>{const g=newGame();nextQuestion(g,()=>0);assert.equal(answer(g,g.current.id).correct,false);assert.equal(g.lives,2);nextQuestion(g,()=>0);assert.equal(answer(g,g.current.opposite).correct,true);assert.equal(g.score,150);assert.equal(g.streak,1);});
test('streak boosts score, difficulty increases, and mistakes reset streak',()=>{const g=newGame();for(let i=0;i<5;i++){nextQuestion(g,()=>0);answer(g,g.current.opposite);}assert.equal(g.score,900);nextQuestion(g,()=>0);assert.equal(g.level,2);assert.equal(g.questionLimit,3750);answer(g,null);assert.equal(g.streak,0);assert.equal(g.maxStreak,5);for(let i=0;i<90;i++){nextQuestion(g,()=>0);answer(g,g.current.opposite);}assert.equal(g.questionLimit,1300);assert.equal(answer(g,g.current.opposite),null);nextQuestion(g,()=>0);assert.equal(answer(g,g.current.opposite).points,600);});
test('timeouts consume exactly three opportunities and end the round',()=>{const g=newGame('color');for(let i=0;i<3;i++){nextQuestion(g,()=>0);assert.equal(advanceClock(g,4000),'question');const r=answer(g,null);assert.equal(r.ended,i===2);}assert.equal(g.lives,0);assert.equal(answer(g,'blue'),null);});
test('round clock runs during feedback, question clock waits, end wins over timeout',()=>{const g=newGame();nextQuestion(g);advanceClock(g,900,false);assert.equal(g.remaining,59100);assert.equal(g.questionRemaining,4000);assert.equal(advanceClock(g,60000),'time');assert.equal(g.remaining,0);assert.equal(g.questionRemaining,0);});
test('mixed mode generates both categories without repeating the last instruction',()=>{const g=newGame('mixed');let n=0;const types=new Set();let previous;for(let i=0;i<30;i++){const q=nextQuestion(g,()=>n++%3/3);assert.notEqual(q.id,previous);previous=q.id;types.add(q.type);}assert.equal(types.size,2);});

const E=require('./engine.js');
test('deadline wins before a click even in the same frame',()=>{
  for(const dt of [3999.999,4000,4000.001]){
    const g=newGame();nextQuestion(g);advanceClock(g,dt);
    const r=answer(g,g.current.opposite);
    assert.equal(r.correct,dt<4000);
    assert.equal(r.timeout,dt>=4000);
    assert.equal(answer(g,g.current.opposite),null);
  }
  const g=newGame();nextQuestion(g);
  assert.equal(advanceClock(g,60000),'time');
  assert.equal(answer(g,g.current.opposite),null);
  assert.equal(g.lives,3);
});
test('all six routes, all legal boost paths, 120 seeds, independent solution',()=>{
  const pairs={left:'right',right:'left',up:'down',down:'up',red:'blue',blue:'red',green:'yellow',yellow:'green'};
  for(let seed=0;seed<120;seed++)for(let stage=0;stage<6;stage++){
    const ref=newGame('route',seed,stage);
    for(let mask=0;mask<7;mask++){
      const g=newGame('route',seed,stage);
      assert.deepEqual(g.packs,ref.packs);
      let boosts=0;
      for(let p=0;p<3;p++){
        const pack=g.packs[p];
        const risk=!!(mask&(1<<p));
        if(risk)boosts++;
        assert.equal(E.choose(g,risk),true);
        assert.equal(E.choose(g,false),false);
        assert.equal(new Set(pack.order).size,pack.cards.length);
        for(const i of pack.order){
          const q=nextQuestion(g);
          assert.equal(pack.cards[i],q);
          if(stage===2)assert.notEqual(COLORS.some(x=>x.id===q.decoy),q.type==='color');
          advanceClock(g,1000);
          const r=answer(g,q.same?q.id:pairs[q.id]);
          assert.equal(r.correct,true);
          assert.equal(r.ended,p===2&&i===pack.order.at(-1));
        }
        assert.equal(g.wins,boosts);
      }
      assert.equal(g.score,g.history.reduce((s,h)=>s+h.points,0));
      assert.equal(E.medals(g),boosts===2?7:3);
      assert.equal(E.choose(g,false),false);
    }
  }
});
test('same seed, same answers, different stakes and consequences',()=>{
  for(const risk of [false,true]){
    const g=newGame('route',42,0);
    E.choose(g,risk);
    nextQuestion(g);answer(g,E.target(g.current));
    assert.equal(g.pot,risk?300:0);
    nextQuestion(g);const r=answer(g,g.current.id);
    assert.equal(r.lost,risk?300:0);
    assert.equal(g.streak,risk?0:1);
    assert.equal(g.score,risk?0:150);
    nextQuestion(g);answer(g,E.target(g.current));
    assert.equal(g.score,risk?150:300);
    E.choose(g,true);
    for(let i=0;i<2;i++){nextQuestion(g);advanceClock(g,5000);answer(g,null);}
    assert.equal(g.lives,0);
    assert.equal(E.medals(g),0);
  }
});
test('four item bags and classic seed replay',()=>{
  for(const mode of Object.keys(E.MODES)){
    const a=newGame(mode,8654), b=newGame(mode,8654);
    const bags={direction:[],color:[]};
    for(let i=0;i<240;i++){
      const q=nextQuestion(a);
      assert.deepEqual(q,nextQuestion(b));
      const bag=bags[q.type];
      bag.push(q.id);
      if(bag.length===4){assert.equal(new Set(bag).size,4);bag.length=0;}
    }
  }
});
test('legacy and hostile saves',()=>{
  const good=E.profile('{"records":{"direction":288,"color":55},"sound":true}');
  assert.deepEqual(good.records,{direction:288,color:55,mixed:0});
  assert.equal(good.sound,true);
  for(const raw of ['null','[','{}','{"stage":99,"stars":[99],"records":{"color":-1},"misses":[{},{"cards":[null],"slot":0}]}']){
    assert.deepEqual(E.profile(raw),E.profile('{}'));
  }
});
test('one optional memory pin per stage, preview only, half price on that card',()=>{
  const g=newGame('route',427,4);
  E.choose(g,true);
  assert.equal(E.togglePin(g,4),false);
  assert.equal(E.togglePin(g,0),true);
  assert.equal(E.togglePin(g,0),true);
  assert.equal(g.pin,-1);
  E.togglePin(g,1);
  nextQuestion(g);
  assert.equal(E.togglePin(g,0),false);
  assert.equal(answer(g,E.target(g.current)).points,75);
  nextQuestion(g);assert.equal(answer(g,E.target(g.current)).bank,450);
  E.choose(g,false);assert.equal(E.togglePin(g,0),false);
});
