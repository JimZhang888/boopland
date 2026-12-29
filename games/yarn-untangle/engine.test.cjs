const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('./engine.js');
const lines = { edges: [{ a: 0, b: 1 }, { a: 2, b: 3 }] };
const p = (x, y) => ({ x, y });

test('proper crossings, touching endpoints and collinear overlaps stay tangled', () => {
  for (const nodes of [
    [p(100,100),p(900,900),p(100,900),p(900,100)],
    [p(100,100),p(500,500),p(500,500),p(800,100)],
    [p(100,100),p(900,100),p(300,100),p(700,100)],
    [p(100,100),p(900,100),p(500,100),p(500,900)]
  ]) {
    const result = E.analyze(lines, nodes);
    assert.equal(result.crossings.length, 1);
    assert.equal(result.solved, false);
  }
  assert.equal(E.analyze(lines, [p(100,100),p(900,100),p(100,900),p(900,900)]).solved, true);
});
test('adjacent yarn may bend or straighten, but cannot fold back over itself', () => {
  const chain = { edges: [{ a: 0, b: 1 }, { a: 1, b: 2 }] };
  assert.equal(E.analyze(chain, [p(100,100),p(500,100),p(900,100)]).solved, true);
  assert.equal(E.analyze(chain, [p(100,100),p(500,100),p(300,100)]).solved, false);
  assert.equal(E.analyze(chain, [p(100,100),p(500,100),p(500,800)]).solved, true);
});
test('collapsed and crowded nodes never count as solved', () => {
  assert.equal(E.analyze(lines, [p(100,100),p(110,100),p(100,900),p(900,900)]).solved, false);
  assert.equal(E.analyze(lines, Array.from({ length: 4 }, () => p(500,500))).solved, false);
});
test('all 48 levels start tangled and have a valid, separated solution', () => {
  assert.equal(E.levels.length, 48);
  for (const level of E.levels) {
    assert.equal(E.validNodes(level, level.initial), true, `initial ${level.id}`);
    assert.equal(E.analyze(level, level.initial).solved, false);
    assert.equal(E.analyze(level, level.initial).crowded.length, 0);
    assert.equal(E.analyze(level, level.solution).solved, true, `solution ${level.id}`);
    assert.equal(new Set(level.strands.flat()).size, level.initial.length);
  }
});
test('success spread preserves nonintersecting geometry throughout its animation', () => {
  for (const level of E.levels) {
    if (level.pieces) continue; // A pinned finish stays on the frame.
    const to = E.spread(level.solution);
    assert.equal(E.validNodes(level, to), true);
    for (let frame = 0; frame <= 20; frame++) {
      const progress = frame / 20;
      const nodes = level.solution.map((p, i) => ({ x: p.x + (to[i].x - p.x) * progress, y: p.y + (to[i].y - p.y) * progress }));
      assert.equal(E.analyze(level, nodes).solved, true);
    }
  }
});
test('hints reach a real solution in at most one move per node', () => {
  for (const level of E.levels) {
    const nodes = E.clone(level.initial);
    for (let step = 0; step < nodes.length && !E.analyze(level, nodes).solved; step++) {
      const hint = E.hint(level, nodes); assert.ok(hint);
      assert.ok(nodes.every((node, id) => E.piece(level,hint.id).ids.includes(id) || E.distance(node, hint.point) >= E.GAP + 12));
      nodes.splice(0,nodes.length,...E.move(level,nodes,hint.id,hint.point));
    }
    assert.equal(E.analyze(level, nodes).solved, true, `hint path ${level.id}`);
  }
});
test('storage validation rejects malformed, out-of-bounds and non-finite positions', () => {
  const level = E.levels[0];
  for (const value of [null, [], {}, [1,2,3,4], level.initial.map(() => ({x:Infinity,y:500})), level.initial.map(() => ({x:500,y:-1}))]) assert.equal(E.validNodes(level,value), false);
  assert.deepEqual(E.clamp(p(-100, 5000)), p(65,935));
});
test('hints also recover from 480 arbitrary player arrangements without stacking nodes', () => {
  let seed = 8231;
  const random = () => { seed = (Math.imul(seed,1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  for (const level of E.levels.slice(0,12)) for (let trial = 0; trial < 40; trial++) {
    const nodes = level.initial.map(() => p(65 + random() * 870, 65 + random() * 870));
    for (let step = 0; step < nodes.length && !E.analyze(level, nodes).solved; step++) {
      const hint = E.hint(level, nodes);
      assert.ok(hint, `level ${level.id}, trial ${trial}`);
      assert.ok(nodes.every((node, id) => E.piece(level,hint.id).ids.includes(id) || E.distance(node, hint.point) >= E.GAP + 12));
      nodes.splice(0,nodes.length,...E.move(level,nodes,hint.id,hint.point));
    }
    assert.equal(E.analyze(level, nodes).solved, true);
  }
});
test('fourteen dictionaries cover static and dynamic copy with matching placeholders', () => {
  let dictionaries;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'translations.js'),'utf8'), { window: { BooplandI18n: { register: (_, data) => dictionaries = data } } });
  const keys = Object.keys(dictionaries.en).sort();
  assert.equal(Object.keys(dictionaries).length, 14);
  for (const [language, dictionary] of Object.entries(dictionaries)) {
    assert.deepEqual(Object.keys(dictionary).sort(), keys, language);
    for (const key of keys) {
      assert.equal(typeof dictionary[key], 'string'); assert.ok(dictionary[key].length);
      assert.deepEqual((dictionary[key].match(/\{\w+\}/g) || []).sort(), (dictionaries.en[key].match(/\{\w+\}/g) || []).sort(), `${language}:${key}`);
    }
  }
  const html = fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for (const [,key] of html.matchAll(/data-i18n(?:-label)?="([^"]+)"/g)) if (!key.includes('.')) assert.ok(keys.includes(key), key);
});
test('hint routes progress even if a touch ends just short of a target', () => {
  for (const level of E.levels.filter(l => l.pieces)) {
    let nodes = E.clone(level.initial);
    for (let step = 0; step <= nodes.length + 2 && !E.analyze(level,nodes).solved; step++) {
      const { id, point } = E.hint(level,nodes);
      assert.ok(E.distance(nodes[id],point) > E.MOVE_EPS, 'ignored hint on level ' + level.id);
      nodes = E.move(level,nodes,id,{ x:point.x + 0.00004, y:point.y + 0.00001 });
    }
    assert.ok(E.analyze(level,nodes).solved, 'incomplete touch route on level ' + level.id);
  }
});
test('lobby has exactly one entry with valid assets and all thirteen other locales', () => {
  const root = path.resolve(__dirname,'../..'), context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'), context);
  const entries = context.window.GAME_LIST.filter(item => item.path === './games/yarn-untangle/index.html');
  assert.equal(entries.length, 1);
  for (const field of ['path','cover']) assert.ok(fs.existsSync(path.resolve(root,entries[0][field])));
  assert.equal(Object.keys(entries[0].locales).length, 13);
});

test('all 288 daily boards repeat after the cycle, differ from the album and have a legal hint route', () => {
  const seen = new Set(E.levels.map(l => JSON.stringify(l.initial)));
  for (let i=0;i<288;i++) {
    const l = E.daily(new Date(2026,11,16+i,23));
    assert.deepEqual(l,E.daily(new Date(2026,11,16+i,0)));
    assert.deepEqual(l.initial,E.daily(new Date(2026,11,16+i+288)).initial);
    assert.ok(!seen.has(JSON.stringify(l.initial)),l.id);
    seen.add(JSON.stringify(l.initial));
    assert.ok(E.validNodes(l,l.solution) && E.analyze(l,l.solution).solved);
    assert.ok(E.validNodes(l,l.initial) && E.analyze(l,l.initial).crossings.length && !E.analyze(l,l.initial).crowded.length);
    const n = recover(l,l.initial);
    assert.ok(n && n<=l.initial.length+2,l.id);
  }
});
function recover(l,nodes) {
  for (let i=0;i<2*nodes.length+1;i++) {
    if (E.analyze(l,nodes).solved) return i;
    const h=E.hint(l,nodes);
    assert.ok(h,l.id);
    nodes=E.move(l,nodes,h.id,h.point);
    assert.ok(E.validNodes(l,nodes),l.id);
    const group=E.piece(l,h.id);
    for(const a of group.ids) nodes.forEach((q,j)=>assert.ok(j===a||E.distance(nodes[a],q)>=E.GAP,l.id));
  }
  assert.fail('hint loop '+l.id);
}
test('pins, rail ends, coupled moves and corrupted coordinates on every constrained level', () => {
  const all=E.levels.slice(12).concat(Array.from({length:288},(_,i)=>E.daily(new Date(2026,11,i+1))));
  for (const l of all){
    assert.ok(l.strands.length<=4);
    const collapsed=l.initial.map(()=>p(500,500));
    assert.ok(!E.analyze(l,collapsed).solved);
    for(const g of l.pieces) for(const id of g.ids){
      const corrupt=E.clone(l.solution);
      corrupt[id].x+=3;corrupt[id].y+=7;
      if(g.fixed||g.sign||g.axis) assert.ok(!E.validNodes(l,corrupt) && !E.analyze(l,corrupt).solved);
      if(g.axis) assert.ok(E.distance(...E.railEnds(l,id))>360);
      const n=E.move(l,l.initial,id,p(1500,-500));
      assert.ok(E.validNodes(l,n));
      if(g.fixed) assert.deepEqual(n,l.initial);
      if(g.sign){
        const b=g.ids.find(i=>i!==id);
        for(const k of ['x','y']) assert.ok(Math.abs((n[id][k]-l.initial[id][k])*g.sign-n[b][k]+l.initial[b][k])<.00001);
      }
    }
  }
});
test('hints recover after 540 randomized constrained scrambles including boundary clamping',()=>{
  let seed=42;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  for (const l of E.levels.slice(12)) for(let i=0;i<15;i++){
    let n=l.initial;
    for(const g of l.pieces) n=E.move(l,n,g.ids[0],p(rand()*1200-100,rand()*1200-100));
    recover(l,n);
  }
});
