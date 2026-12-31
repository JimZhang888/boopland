// Run with node --test tests/collection-3d.test.cjs. Use each game's real rules.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const read = file => fs.readFileSync(path.resolve(root,file),'utf8');
function load(slug, names, expression) {
  const context = vm.createContext({});
  for (const file of names.split(' ')) {
    const filename = 'games/' + slug + '/' + file + '.js';
    vm.runInContext(read(filename),context,{filename});
  }
  return vm.runInContext(expression,context);
}

test('3D collection • ten independent game roots, covers and localized lobby cards', () => {
  const window = {};
  vm.runInNewContext(read('gamelist.js'),{window});
  const games = window.GAME_LIST.filter(x=>x.searchAliases?.includes('噗通3D'));
  assert.equal(games.length,10);
  assert.equal(new Set(games.map(x=>x.path)).size,10);
  for (const g of games) {
    assert.match(g.path,/^\.\/games\/[a-z0-9-]+\/index\.html$/);
    assert.equal(path.dirname(g.cover),path.dirname(g.path));
    const image = fs.readFileSync(path.join(root,g.cover));
    assert.equal(image.toString('ascii',8,12),'WEBP',g.title);
    for (const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it']) {
      const localized = item => lang==='zh-CN'?item:item.locales?.[lang];
      const label = localized(g);
      assert(label?.title?.trim() && label.description?.trim(),g.title+' '+lang);
      assert.equal(window.GAME_LIST.filter(x=>localized(x)?.title===label.title).length,1,label.title);
    }
    const html = read(g.path);
    const scripts = [...html.matchAll(/<script\b[^>]*\ssrc=["']([^"']+)["'][^>]*>/gi)];
    assert.match(scripts[0][1],/^\.\.\/\.\.\/game-loader\.js\?v=/);
    const sync = scripts.slice(1).filter(([s,url])=>!/\basync\b/.test(s)&&!url.includes('analytics.js'));
    assert.equal(Number(scripts[0][0].match(/data-scripts=["']?(\d+)/)?.[1]),sync.length,g.title);
    for (const f of ['i18n.js','analytics.js']) {
      assert.equal(scripts.filter(([,url])=>url.split('?')[0]==='../../'+f).length,1,g.title);
    }
    for (const [,url] of scripts) {
      assert(!/^(?:[a-z]+:|\/)/i.test(url),url);
      const file = path.resolve(root,path.dirname(g.path),url.split('?')[0]);
      assert(fs.statSync(file).isFile(),file);
    }
    assert.match(html,/href=["']\.\.\/\.\.\/games\.html/);
  }
});

test('3D collection • lobby scores agree with the four published ratings', () => {
  const window = {};
  vm.runInNewContext(read('gamelist.js'),{window});
  const rows = read('docs/game-ratings.md').split(/\r?\n/).filter(line=>/^\| \d+ \| \d+ \| /.test(line));
  for (const g of window.GAME_LIST.filter(game=>game.searchAliases?.includes('噗通3D'))) {
    const matches = rows.filter(row=>row.includes('(.'+g.path+')'));
    assert.equal(matches.length,1,g.title);
    const [,rank,page,,score,base,penalty,bonus,recommendation,...fields] = matches[0].split('|').map(s=>s.trim());
    assert.equal(Number(page),Math.ceil(Number(rank)/12),g.title);
    const dims = fields.slice(0,4).map(Number);
    assert.equal(dims.length,4);
    assert(dims.every(n=>n>=0 && n<=10 && Number.isInteger(n*2)),g.title);
    const weighted = dims.reduce((sum,n,i)=>sum+n*[3.5,2.5,2.5,1.5][i],0);
    assert.equal(base,weighted.toFixed(1),g.title);
    assert.equal(Number(score),Math.max(0,Number(base)-Number(penalty)+Number(bonus)+Number(recommendation)),g.title);
    assert.equal(g.compositeScore,Number(score),g.title);
  }
});

test('Marble Workshop • sufficient stock and real-time crossing, bell and gate solutions', t => {
  const m = load('marble-works','mechanics','Marble');
  const levels = m.levels.filter(l=>!l.free);
  for (const l of levels) {
    const a = l.a.slice(), left = {...l.stock};
    for (const [i,p] of l.guide) {
      assert(!a[i]?.f);
      assert(--left[p.k]>=0);
      a[i] = p;
    }
    const result = m.run(l,a,l.delay);
    assert.equal(result.why,null,l.tip+' • '+result.why);
    assert(result.balls.every(b=>b.done));
    assert(result.t>0 && result.t<90);
  }
  assert(levels.some(l=>l.delay>0));
  t.diagnostic(levels.length+' tracks');
});

test('Orbit Putt • real shot samples stay on the sphere, including impacts and portals', t => {
  const o = load('orbit-putt','course','Orbit');
  let count = 0;
  for (const [i,plan] of o.plans.entries()) {
    for (let side=0; side<plan.length-2; side++) {
      const w = o.planet(i,side);
      for (const angle of [-.62,0,.62]) {
        const direction = o.rotate(o.tangent(w.start,w.end),w.start,angle);
        for (const power of [.25,.7,1]) {
          const shot = o.shoot(w,w.start,direction,power);
          assert(shot.path.length>1);
          assert(shot.path.every(s=>Math.abs(o.length(s.p)-1)<1e-6));
          count++;
        }
      }
    }
  }
  assert(count>0);
  t.diagnostic(count+' shots');
});

test('Pocket Islet • deal, stacking, scores and replay agree for every campaign', () => {
  const g = load('pocket-islet','island','Islet');
  for (let i=0;i<g.levels.length;i++) {
    const seed = g.seedOf(i), moves=[];
    let board = g.init(i);
    for (let turn=0;turn<g.levels[i][0];turn++) {
      const opts = g.options(board), hand = g.hand(i,turn,seed);
      assert.equal(new Set(hand).size,3);
      const c = opts[(turn*7)%opts.length], type = hand[turn%3];
      const before = g.assess(board), next = g.place(board,c.id,type);
      assert(next);
      const after = g.assess(next);
      assert.equal(g.diff(before,after).delta,after.score-before.score);
      moves.push([c.id,type]);
      board = next;
    }
    assert.deepEqual(g.assess(g.replay(i,moves,seed)),g.assess(board));
    assert.equal(g.replay(i,[['0,0',99]],seed),null);
  }
});

test('Toy Crane Co. • swing settles, hook stays finite, restore rejects duplicate cargo', () => {
  const g = load('crane-co','yard','CraneYard');
  for (let i=0;i<g.jobs.length;i++) {
    const yard = new g.Yard(i);
    yard.start();
    yard.aim(yard.items[0]);
    for (let j=0;j<600;j++) yard.step(1/120);
    assert(g.distance(yard.hook,yard.items[0])<.3);
    const snapshot = yard.snapshot();
    const next = new g.Yard(i);
    next.restore({...snapshot,ids:[0,0]});
    assert.equal(next.done,0);
    next.restore(JSON.parse(JSON.stringify(snapshot)));
    assert.equal(next.snapshot().elapsed,snapshot.elapsed);
  }
});

test('Pack Perfect • full packings can be dropped in order and every prefix is legal', t => {
  const g = load('pack-perfect','puzzle','Packing');
  assert.equal(g.rotations.length,24);
  for (const level of g.levels) {
    const route = g.solve(level,[]);
    assert.equal(route?.length,level.items.length);
    for (let i=0;i<=route.length;i++) assert(g.valid(level,route.slice(0,i)));
    assert(g.board(level,route).map.every(n=>n!==-1));
    assert(!g.valid(level,[route[0],route[0]]));
  }
  t.diagnostic(g.levels.length+' containers');
});

test('Roll & Stamp • all 24 cube poses invert correctly and every level has a legal route', t => {
  const g = load('roll-print','engine','Press');
  assert.equal(new Set(g.faces.map(f=>f.join())).size,24);
  for (let i=0;i<24;i++) {
    for (let d=0;d<4;d++) assert.equal(g.rotations[g.rotations[i][d]][(d+2)%4],i);
  }
  for (const l of g.levels) {
    const route=g.solve(l);
    assert(route?.length,l.map);
    const last=route.reduce((s,d)=>g.roll(l,s,d),l.start);
    assert.equal(last.done,l.full);
    assert.equal(g.solve(l,last).length,0);
  }
  t.diagnostic(g.levels.length+' stamp puzzles');
});

test('Tiny Wrecker • a piece is removed only once and protected objects cannot be pulled', () => {
  const [g,plans] = load('tiny-wreck','physics levels','[WreckPhysics,WreckPlans]');
  for (const l of plans) {
    const w=g.world(l);
    const wood=w.blocks.find(b=>b.kind==='wood');
    const clock=w.blocks.find(b=>b.kind==='clock');
    assert(wood && clock);
    assert(!g.pull(w,clock.id));
    assert(g.pull(w,wood.id));
    assert(!g.pull(w,wood.id));
    assert.equal(w.turn,1);
    for (let i=0;i<8;i++) g.step(w);
    assert(w.blocks.every(b=>b.p.every(Number.isFinite)));
  }
});

test('Tiny Repair Shop • all gear trains can be restored and all linked dials can align', t => {
  const g=load('little-fix','orders','Workshop');
  for (const l of g.orders) {
    const s=g.fresh(l);
    assert(g.fault(l,s)>=0);
    for (const i of l.cracks) s.parts[i]=l.teeth[i];
    assert.equal(g.fault(l,s),-1);
    if (s.dials.length) {
      const turns=g.solve(s.dials);
      assert(turns);
      turns.forEach((n,i)=>s.dials=g.spin(s.dials,i,n));
      assert(!s.dials.some(Boolean));
    }
    assert.deepEqual(g.restore(l,{...s,out:-1}),g.fresh(l));
  }
  t.diagnostic(g.orders.length+' mechanisms');
});

test('Desk Sneak • the shown danger agrees with every step of a safe full collection', t => {
  const g=load('desk-sneak','board','Desk');
  for (let i=0;i<g.total;i++) {
    const board=g.board(i), route=board.solve();
    assert(route?.length>0,'missing route '+i);
    let s=board.initial;
    for (const d of route) {
      const visible=board.view(s);
      for (let dir=0;dir<5;dir++) {
        const a=board.move(s,dir);
        if(a) assert.equal(a.hit,visible.danger.has(a.cell));
      }
      s=board.move(s,Number(d));
      assert(s&&!s.hit);
    }
    assert(s.win && s.cell===board.exit);
    assert.equal(s.mask,board.all);
  }
  t.diagnostic(g.total+' patrols');
});

test('Shadow Gallery • no solved starting angle; full turns reproduce target silhouettes', t => {
  // Ignore the outline drawing calls. Mask calculation still runs through the real rasterizer.
  const [g,works]=load('shadow-gallery','studio works',
    'globalThis.Path2D=class {moveTo(){} quadraticCurveTo(){} closePath(){}}; [Studio,Works]');
  for (let i=0;i<works.count;i++) {
    for(const night of [false,true]) {
      const l=works.plate(i,night);
      let initial=0;
      for(const light of l.lights) {
        const target=g.project(l.mesh,l.goal,light).mask;
        const spun=g.project(l.mesh,[l.goal[0]+360,...l.goal.slice(1)],light).mask;
        assert(g.overlap(target,spun)>.999);
        initial+=g.overlap(g.project(l.mesh,l.start,light).mask,target);
      }
      assert(initial/l.lights.length<l.need,'already solved at '+i+' night '+night);
    }
  }
  t.diagnostic(works.count+' sculptures × two settings');
});

// Compact example solutions double as regression fixtures for level changes.
test('Orbit Putt • the campaign can be completed within par', () => {
  const o=load('orbit-putt','course','Orbit');
  // Radian offset from the direct line to the cup, then pull strength.
  const holes=[
    [[[-0.051,0.72]]],
    [[[-0.357,0.92],[-0.051,0.36]]],
    [[[0.357,1],[-0.051,0.4]]],
    [[[0,0.8]]],
    [[[0.102,0.96]]],
    [[[0.6629999999999999,0.68],[0,0.32]]],
    [[[-0.051,0.72]]],
    [[[0.051,0.88]]],
    [[[0.45899999999999996,0.76]]],
    [[[0,1]],[[-0.051,0.6]]],
    [[[0.102,0.84]],[[-0.408,1],[-0.051,0.52]]],
    [[[0.153,0.92]],[[-0.408,0.92],[0,0.44]]]
  ];
  assert.equal(holes.length,o.plans.length);
  for (const [i,hole] of holes.entries()) {
    assert(hole.flat().length<=o.plans[i][0]);
    for (const [side,strokes] of hole.entries()) {
      const w=o.planet(i,side);
      let p=w.start,last;
      for (const [angle,strength] of strokes) {
        const dir=o.rotate(o.tangent(p,w.end),p,angle);
        const shot=o.shoot(w,p,dir,strength);
        p=shot.final;
        last=shot.why;
      }
      assert.equal(last,w.launch?'launch':'win','hole '+(i+1));
    }
  }
});

test('Pocket Islet • one solution per campaign using only guaranteed tiles', () => {
  const g=load('pocket-islet','island','Islet');
  const plans=[
    "-1,2 -2,2 0,2 -2,1 1,1 -1,0",
    "-2,1 -2,0 -1,-1 -2,2 0,1 -1,2 1,-1",
    "-1,1 0,-1 -2,1 1,-1 2,-1 2,-2 -2,0 1,-2",
    "-1,1 -1,2 0,1 -1,-1 -2,1 -2,2 -2,0 1,1 1,-1",
    "0,-1 0,1 -1,-1 -2,1 -2,0 2,-1 -1,2 0,-2 1,-2",
    "0,-1 1,-1 0,1 -1,1 -2,0 1,0 -2,1 0,2 -1,2 2,0",
    "-1,-1 1,-2 0,-2 -1,-2 0,-3 1,-3 -2,-1 -2,0 2,-2 2,-1 2,-3",
    "0,0 1,-1 1,0 2,0 -1,0 -1,2 0,2 0,-2 1,-2 0,-2 -2,2 2,-2",
    "-2,1 0,1 -2,0 -1,2 -3,1 -2,2 -3,2 -3,3 2,-1 -2,3 0,-1 -1,3 -3,0",
    "2,0 1,1 2,-1 2,1 3,0 3,-1 1,2 3,-2 -2,1 0,2 -3,1 -1,2 -2,0 -1,3",
    "0,-1 -1,1 0,1 1,0 1,1 1,-2 2,-1 1,-3 2,-3 -1,-1 3,-3 -2,1 3,-2 -1,1 3,-1",
    "1,1 2,0 -2,2 2,1 0,2 0,-1 3,-1 3,0 -1,-1 1,2 -1,0 -1,0 3,-2 0,3 2,-2 -1,3"
  ];
  assert.equal(plans.length,g.levels.length);
  for (const [i,plan] of plans.entries()) {
    const [turns,,,,,tiles]=g.levels[i];
    const moves=plan.split(' ').map((key,j)=>[key,Number(tiles[j])]);
    assert.equal(moves.length,turns);
    for (const seed of [g.seedOf(i),1124,2297]) {
      const b=g.replay(i,moves,seed);
      assert(b && g.stars(i,g.assess(b))>0,'island '+(i+1));
    }
  }
});

test('Tiny Wrecker • repeat successful collapses with the real settling rule', () => {
  const [g,levels]=load('tiny-wreck','physics levels','[WreckPhysics,WreckPlans]');
  // Preserve the original solutions alongside the current campaign's guided routes.
  const original=[[0],[1],[1],[0,3,2],[0,1,5],[0,2],[1],[2,3],[0,2],[3],[1],[0],[1],[0,1,7],[1,7],[1],[0,1],[1,0,9]];
  assert(levels.length >= 72);
  function verify(i,ids) {
    const level=levels[i], w=g.world(level);
    assert(ids.length > 0 && ids.length <= level.moves, 'route '+(i+1));
    for (const move of level.batch ? [ids] : ids) {
      assert(level.batch ? g.cut(w,move) : g.pull(w,move), 'move '+(i+1));
      let k=0;
      while (!g.step(w)) assert(++k<1000);
    }
    assert(!w.broken && w.turn<=level.moves);
    assert.equal(g.result(w,level),'won','clock '+(i+1));
  }
  original.forEach((ids,i)=>verify(i,ids));
  levels.forEach((level,i)=>verify(i,level.path));
});

test('Toy Crane Co. • moving receivers allow a short reaction time after the cue', () => {
  const g=load('crane-co','yard','CraneYard');
  for(let i=0;i<g.jobs.length;i++) {
    const y=new g.Yard(i);
    function advance(until) {
      for (let j=0;j<900;j++) {
        y.step(1/60);
        if(y.finished||until())return;
      }
      assert.fail('stalled at job '+(i+1));
    }
    for (const box of y.items) {
      if(!g.matches(box.type,y.tool))y.change();
      y.aim(box);
      y.action();
      advance(()=>y.waiting && y.load);
      const pad=y.currentPad;
      assert(pad);
      y.aim({x:pad.x0,z:pad.z});
      if (pad.span) {
        advance(()=>y.guide().ok);
        for (let f=0;f<8;f++)y.step(1/60);
      }
      y.action();
      advance(()=>y.waiting);
      assert.equal(y.misses,0,'job '+(i+1));
    }
    assert.equal(y.phase,'won');
    assert.equal(y.done,y.items.length);
  }
});
