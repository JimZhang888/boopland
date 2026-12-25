// Run from the site root with node --test tests/collection-310-polish.test.cjs.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

function game(slug, scripts, symbols) {
  const context = vm.createContext({});
  context.window = context;
  for (const name of scripts) {
    const file = path.join(__dirname,'..','games',slug,name+'.js');
    vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
  }
  return vm.runInContext('({'+symbols+'})',context);
}
function randomStream(seed) {
  return () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296;
}
const ascending = nums => Array.from(nums).sort((a,b)=>a-b);

test('301: each basket can be beaten at two chain lengths, and a new deal changes the decisions', t => {
  const {Orchard:m} = game('hamster-cheeks',['orchard'],'Orchard');
  const shapes = new Set(), strategies = [];
  let minOptions = Infinity;
  for (const [tier,deck] of m.decks.entries()) {
    const paths = [];
    for (let id=0;id<deck.length;id++) {
      const row = m.challenge(m.decks.map((_,k)=>k===tier?id:0))[tier];
      const shape = Array.from(row.fruit,c=>row.fruit.indexOf(c)).join(',');
      assert(!shapes.has(shape),'fruit relabeling alone must not count as a new puzzle');
      shapes.add(shape);
      const wins = new Set(), chains = new Set();
      // Independent exhaustive replay. Mirrored solutions start with R.
      const walk = (left,right,seq,best) => {
        if (seq.length===row.fruit.length) {
          if (!left && !right && best>=row.target) {
            wins.add(seq);
            chains.add(best);
          }
          return;
        }
        const fruit = row.fruit[seq.length];
        for (const side of seq ? 'LR' : 'L') {
          let a = left+(side==='L'?fruit:''), b = right+(side==='R'?fruit:'');
          if (a.length>4 || b.length>4) continue;
          let count = 0;
          while (a && b && a.at(-1)===b.at(-1)) {
            a=a.slice(0,-1); b=b.slice(0,-1); count++;
          }
          walk(a,b,seq+side,Math.max(best,count));
        }
      };
      walk('','','',0);
      assert.deepEqual(ascending(chains),[row.target,row.cap]);
      assert.deepEqual(new Set(m.routes(row)),wins);
      paths.push(wins);
    }
    // Any five recent puzzles may be excluded by the picker.
    for (const a of paths) {
      const options = paths.filter(b=>![...a].some(p=>b.has(p))).length;
      assert(options>=6);
      minOptions = Math.min(minOptions,options);
    }
    strategies.push(paths);
  }
  const rng = randomStream(301), recent = [];
  for (let n=0;n<250;n++) {
    const ids = m.deal(recent,rng);
    for (const [i,id] of ids.entries()) {
      assert(!recent.some(past=>id===past[i]));
      if (recent.length) {
        const old = strategies[i][recent[0][i]];
        assert(![...strategies[i][id]].some(p=>old.has(p)));
      }
    }
    recent.unshift(ids);
    if (recent.length>5) recent.pop();
  }
  t.diagnostic(shapes.size+' distinct strings, at least '+minOptions+' incompatible successors each');
});

test('307: try-move highlights match legal paths on both sides, including lost tiles and long moves', t => {
  const {Roof:r,Endgames} = game('rooftop-paws',['engine','puzzles'],'Roof,Endgames');
  const rng = randomStream(307);
  let checks=0;
  function squares(s,side) {
    const from=s.cats[side], other=s.cats[1-side], n=s.n, list=[];
    for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) for (let k=1;k<=3;k++) {
      const x=from%n+dx*k, y=Math.floor(from/n)+dy*k, i=x+y*n;
      if (x<0 || y<0 || x>=n || y>=n || !s.tiles[i] || i===other) break;
      list.push(i);
    }
    return ascending(list);
  }
  const cases = Array.from(Endgames,def=>r.make(...def));
  for (const n of [7,8,9]) for (let i=0;i<8;i++) cases.push(r.opening(n));
  for (let s of cases) {
    for (let k=0;k<s.tiles.length;k++) {
      const legal=squares(s,s.turn);
      assert.equal(r.forecast(s,s.cats[1-s.turn]),null);
      if (!legal.length) break;
      for (const to of legal) {
        const before={cats:Array.from(s.cats),tiles:Array.from(s.tiles)};
        const f=r.forecast(s,to), next=r.play(s,to);
        assert.deepEqual([Array.from(s.cats),Array.from(s.tiles)],[before.cats,before.tiles]);
        assert.deepEqual(f.next,next);
        assert.deepEqual(ascending(f.fallen),before.tiles.flatMap((v,i)=>v&&!next.tiles[i]?[i]:[]));
        for(const side of [0,1]) {
          const a=squares(s,side), b=squares(next,side);
          assert.deepEqual(ascending(f.sides[side].before),a);
          assert.deepEqual(ascending(f.sides[side].after),b);
          assert.deepEqual(ascending(f.sides[side].lost),a.filter(x=>!b.includes(x)));
        }
        checks++;
      }
      s=r.play(s,legal[Math.floor(rng()*legal.length)]);
    }
  }
  t.diagnostic(checks+' candidate moves on puzzles and full boards');
});

test('307: replay identifies a genuine losing turn and skips winning lines', () => {
  const {Roof:r,Endgames} = game('rooftop-paws',['engine','puzzles'],'Roof,Endgames');
  for(const def of Endgames) {
    const s=r.make(...def);
    for(const {score,to} of r.solve(s)) {
      const verdict=r.turningPoint([s,r.play(s,to)],[to],0,true);
      if(score>0)assert.equal(verdict,null);
      else {
        assert.equal(verdict.index,0);
        assert(Number.isInteger(verdict.replies)&&verdict.replies>=1);
      }
    }
  }
});



test('304: an early correction and a second ball remain playable, blind taps fail',t=>{
  const {SnowMatch:m} = game('snowball-return',['duel'],'SnowMatch');
  const approach = (s,b,t=.5) => m.tick(s,b.open+(b.end-b.open)*t-s.time);
  let blind=0;
  for(let level=0;level<m.total;level++){
    const drill=m.practice(level,673);
    for (let pair=0;pair<3;pair++) {
      const [b,c]=drill.balls;
      m.tick(drill,b.open-drill.time-.04);
      assert(!m.strike(drill,0));
      // The first ball is deliberately dropped on the middle pair.
      if(pair!==1) {
        approach(drill,b);
        assert(m.strike(drill,0));
      }
      approach(drill,c);
      assert(m.strike(drill,1));
      m.tick(drill,drill.hit.until-drill.time+.0001);
    }
    assert.equal(drill.result,'review');
    assert.equal(drill.history.length,6);
    assert.equal(drill.caught,5);
    assert.equal(drill.centre,5);
    assert(!m.valid(drill),'training must not replace a normal match');
    for(const ms of [100,300,550,600,650,750])for(const target of [0,1]) {
      const s=m.make(level,381+target);
      m.strike(s,target);
      for(let i=0;!s.result && i*ms<180000;i++){
        m.tick(s,ms/1000);
        m.strike(s,target);
      }
      assert.equal(s.result,'lost','stage '+(level+1)+' every '+ms+' ms');
      blind++;
    }
  }
  t.diagnostic(m.total+' practice sequences and '+blind+' fixed rhythms');
});

test('308: every suggested star walk must touch the targets, even with timing variations',t=>{
  const {ShutterRiver:r}=game('shutter-bridge',['river'],'ShutterRiver');
  function photos(level,plan) {
    return plan.flatMap((phase,i)=>r.snap(level,r.frac(phase),i));
  }
  function check(level,plan) {
    const prints=photos(level,plan), result=r.route(level,prints);
    assert(result.win);
    assert.equal(result.path[0],level.from);
    assert.equal(result.path.at(-1),level.to);
    const steps=result.path.slice(1,-1);
    for(const goal of level.targets) {
      assert(steps.some(p=>Math.abs(p.x-goal.x)<=goal.rx+1e-7 &&
                           Math.abs(p.y-goal.y)<=goal.ry+1e-7));
    }
    for(let j=1;j<result.path.length;j++){
      const prev=result.path[j-1], curr=result.path[j];
      assert(curr.x>prev.x);
      assert(curr.x-prev.x<=(prev.w+curr.w)/2+level.gap+1e-7);
      assert(Math.abs(curr.y-prev.y)<=level.step+1e-7);
    }
  }
  let layouts=0, variants=0;
  for(const [i,deck] of r.decks.entries())for(let v=0;v<(deck.length-2)*2;v++){
    const level=r.challenge(i,v), other=r.challenge(i,v^1);
    const plan=r.suggestion(level,[],level.film);
    assert(plan && plan.length<=level.film);
    assert.deepEqual(r.fishAt(other,.375),r.fishAt(level,.375));
    assert(!r.route(other,photos(other,plan)).win,'paired targets should change the suggested exposures');
    layouts++;
    // Each of the two or three shutters may fire early or late independently.
    for(let j=0;j<3**plan.length;j++){
      const perturbed=plan.map((t,k)=>t+(Math.floor(j/3**k)%3-1)*.08/level.period);
      check(level,perturbed);
      variants++;
    }
  }
  t.diagnostic(layouts+' layouts / '+variants+' combinations of early, on-time and late shots');
});
