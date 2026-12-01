'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
const translations = require('./translations.js');

// Independent oracle: physical row/column coordinates, no engine helpers.
const steps = [[-1,0,1,4],[0,1,2,8],[1,0,4,1],[0,-1,8,2]];
function inspect(size, cells, source) {
  const edges = Array.from({length:cells.length},()=>[]), bad = [];
  cells.forEach((mask, i) => {
    for (const [dr,dc,bit,back] of steps) {
      if (!(mask & bit)) continue;
      const r = Math.floor(i / size) + dr, c = i % size + dc;
      if (r < 0 || c < 0 || r >= size || c >= size) bad.push([i,bit]);
      else if (!(cells[r * size + c] & back)) bad.push([i,bit]);
      else edges[i].push(r * size + c);
    }
  });
  const found = new Set([source]), stack = [source];
  while (stack.length) for (const j of edges[stack.pop()]) if (!found.has(j)) {found.add(j); stack.push(j);}
  return {bad, found, solved:bad.length === 0 && found.size === cells.length};
}
function spin(mask) { const old = [1,2,4,8].map(b => !!(mask & b)); return old.reduce((sum,on,i)=>sum+(on ? [2,4,8,1][i] : 0),0); }
function choices(mask) { const values=[]; for(let k=0;k<4;k++){values.push(mask);mask=spin(mask);}return [...new Set(values)]; }
function solve(size, start, source) {
  const domains = start.map((mask,i)=>choices(mask).filter(m=>steps.every(([dr,dc,bit])=>{
    const r=Math.floor(i/size)+dr,c=i%size+dc;
    return (r>=0&&c>=0&&r<size&&c<size)||!(m&bit);
  })));
  let nodes=0;
  function visit(input) {
    assert.ok(++nodes < 50000, 'independent solver search budget');
    const d=input.map(x=>[...x]);
    let changed=true;
    while(changed){
      changed=false;
      for(let i=0;i<d.length;i++) for(const [dr,dc,bit,back] of steps){
        const r=Math.floor(i/size)+dr,c=i%size+dc;
        if(r<0||c<0||r>=size||c>=size)continue;
        const filtered=d[i].filter(m=>d[r*size+c].some(n=>Boolean(m&bit)===Boolean(n&back)));
        if(!filtered.length)return null;
        if(filtered.length!==d[i].length){d[i]=filtered;changed=true;}
      }
    }
    let branch=-1;
    d.forEach((list,i)=>{if(list.length>1&&(branch<0||list.length<d[branch].length))branch=i;});
    if(branch<0){const board=d.map(x=>x[0]);return inspect(size,board,source).solved?board:null;}
    for(const value of d[branch]){const next=d.map(x=>[...x]);next[branch]=[value];const result=visit(next);if(result)return result;}
    return null;
  }
  return visit(domains);
}
function finish(state) {
  const p=E.puzzle(state.level);
  for(let i=0;i<state.cells.length;i++){
    if(state.locks[i]&&state.cells[i]!==p.solution[i])state=E.act(state,{type:'lock',index:i});
    for(let k=0;k<4&&state.status!=='solved'&&state.cells[i]!==p.solution[i];k++)state=E.act(state,{type:'rotate',index:i});
  }
  return state;
}

test('clockwise rotation maps physical ports, inverse and symmetric pieces correctly',()=>{
  assert.deepEqual([1,2,4,8].map(m=>E.rotate(m)),[2,4,8,1]);
  assert.equal(E.rotate(3,-1),9);assert.equal(E.rotate(5,2),5);assert.equal(E.rotate(15),15);
  for(let m=1;m<16;m++){assert.equal(E.rotate(m),spin(m));assert.equal(E.rotate(m,4),m);assert.equal(E.rotate(E.rotate(m),-1),m);}
});
test('matching ports must face each other; touching a closed side cannot conduct',()=>{
  const result=E.analyze(2,[2,4,2,9],0);
  assert.equal(result.connected,1);assert.equal(result.solved,false);
  assert.ok(result.leaks.some(l=>l.index===0&&l.neighbor===1));
});
test('east and west edges never wrap to the next row',()=>{
  const result=E.analyze(2,[4,2,9,1],0);
  assert.equal(result.reached[1],false);
  assert.ok(result.leaks.some(l=>l.index===1&&l.bit===2&&l.outside));
  assert.ok(result.leaks.some(l=>l.index===2&&l.bit===8&&l.outside));
});
test('each of the four outer borders must be closed',()=>{
  const base=[6,12,3,9];
  for(const [i,bit] of [[0,1],[1,2],[3,4],[2,8]]){
    const cells=[...base];cells[i]|=bit;const result=E.analyze(2,cells,0);
    assert.equal(result.connected,4);assert.equal(result.solved,false);
    assert.ok(result.leaks.some(l=>l.index===i&&l.bit===bit&&l.outside));
  }
});
test('closed disconnected networks are not a win',()=>{
  const result=E.analyze(2,[2,8,2,8],2);
  assert.equal(result.leaks.length,0);assert.equal(result.connected,2);assert.equal(result.solved,false);
});
test('a closed fully connected network wins, even if it contains a cycle',()=>{
  const result=E.analyze(2,[6,12,3,9],3);
  assert.equal(result.solved,true);assert.equal(result.connected,4);assert.equal(result.leaks.length,0);
});
test('invalid boards and out-of-range level identifiers are rejected',()=>{
  for(const cells of [[],[0,1,2,4],[1,2,4,16],[1,2,4,'8']])assert.throws(()=>E.analyze(2,cells));
  assert.throws(()=>E.analyze(2,[2,8,2,8],-1));
  for(const level of [-1,30,1.5,'1'])assert.throws(()=>E.create(level));
});
test('30 levels provide five sizes with distinct deterministic puzzles',()=>{
  assert.equal(E.LEVELS.length,30);assert.deepEqual([...new Set(E.LEVELS.map(l=>l.size))],[3,4,5,6,7]);
  const seen=new Set();
  for(const level of E.LEVELS){
    const p=E.puzzle(level.id);assert.deepEqual(E.generate(p.size,p.seed),p);
    assert.equal(p.source,Math.floor(p.size/2)*p.size+Math.floor(p.size/2));
    assert.ok(inspect(p.size,p.solution,p.source).solved);assert.ok(!inspect(p.size,p.initial,p.source).solved);
    seen.add(p.size+':'+p.initial.join(','));
  }
  assert.equal(seen.size,30);
});
test('independent constraint solver finds a closed connected solution for all 30 shipped puzzles',()=>{
  for(const level of E.LEVELS){
    const p=E.puzzle(level.id),answer=solve(p.size,p.initial,p.source);
    assert.ok(answer,`level ${level.id+1} is independently solvable`);
    assert.ok(inspect(p.size,answer,p.source).solved);
    answer.forEach((m,i)=>assert.ok(choices(p.initial[i]).includes(m)));
  }
});
test('1,200 reproducible seeds generate solvable, non-solved initial boards without missing pipes',()=>{
  for(let seed=0;seed<1200;seed++){
    const p=E.generate(2+seed%8,Math.imul(seed+17,7919));
    assert.ok(inspect(p.size,p.solution,p.source).solved,`seed ${seed} solution`);
    assert.ok(!inspect(p.size,p.initial,p.source).solved,`seed ${seed} initial`);
    assert.equal(p.solution.reduce((sum,m)=>sum+[1,2,4,8].filter(b=>m&b).length,0)/2,p.size*p.size-1);
    p.initial.forEach((m,i)=>assert.ok(choices(p.solution[i]).includes(m)));
  }
});
test('400 random rotations agree with the independent physical adjacency oracle',()=>{
  const rng=E.random(0x1176ab);
  for(let k=0;k<400;k++){
    const p=E.generate(2+k%7,k+89),cells=p.solution.map(m=>{for(let n=Math.floor(rng()*4);n>0;n--)m=spin(m);return m;});
    const actual=E.analyze(p.size,cells,p.source),expected=inspect(p.size,cells,p.source);
    assert.equal(actual.solved,expected.solved);assert.equal(actual.connected,expected.found.size);
    assert.deepEqual(actual.leaks.map(l=>[l.index,l.bit]),expected.bad);
    assert.deepEqual(actual.reached.map((yes,i)=>yes?i:-1).filter(i=>i>=0),[...expected.found].sort((a,b)=>a-b));
  }
});
test('rotating is immutable, counts genuine moves, and ignores invalid or invariant turns',()=>{
  const initial=E.create(10),saved=JSON.stringify(initial),i=initial.cells.findIndex(m=>m!==15);
  const next=E.act(initial,{type:'rotate',index:i});
  assert.equal(JSON.stringify(initial),saved);assert.equal(next.moves,1);assert.equal(next.history.length,1);
  assert.equal(E.act(initial,{type:'rotate',index:-1}),initial);
  assert.equal(E.act(initial,{type:'rotate',index:100}),initial);
  assert.equal(E.act(initial,{type:'rotate',index:i,turns:4}),initial);
  assert.equal(E.act(initial,{type:'rotate',index:i,turns:NaN}),initial);
});
test('locking prevents rotation and undo restores both lock and rotation state',()=>{
  const first=E.create(0),i=0,locked=E.act(first,{type:'lock',index:i});
  assert.equal(locked.locks[i],true);assert.equal(locked.moves,0);
  assert.equal(E.act(locked,{type:'rotate',index:i}),locked);
  assert.deepEqual(E.act(locked,{type:'undo'}),first);
  const rotated=E.act(first,{type:'rotate',index:i});assert.deepEqual(E.act(rotated,{type:'undo'}),first);
});
test('hints repair wrong locks and undo restores the full pre-hint position',()=>{
  let state=E.create(14);const p=E.puzzle(state.level),i=state.cells.findIndex((m,i)=>m!==p.solution[i]);
  state=E.act(state,{type:'lock',index:i});const before=JSON.stringify(state),hinted=E.act(state,{type:'hint'});
  assert.equal(hinted.cells[i],p.solution[i]);assert.equal(hinted.locks[i],true);assert.equal(hinted.hints,1);
  assert.equal(JSON.stringify(E.act(hinted,{type:'undo'})),before);
});
test('repeated hints finish every level within the number of tiles',()=>{
  for(const l of E.LEVELS){let state=E.create(l.id);for(let i=0;i<state.cells.length&&state.status!=='solved';i++)state=E.act(state,{type:'hint'});assert.equal(state.status,'solved');assert.ok(E.report(state).solved);}
});
test('failed checks preserve tiles, locks and undo history and can be followed by a win',()=>{
  let state=E.act(E.create(3),{type:'lock',index:0});const checked=E.act(state,{type:'check'});
  assert.equal(checked.status,'playing');assert.equal(checked.checks,1);assert.deepEqual(checked.cells,state.cells);
  assert.deepEqual(checked.locks,state.locks);assert.deepEqual(checked.history,state.history);
  assert.equal(finish(checked).status,'solved');
});
test('completion freezes moves and hints; undo can reopen a solved board',()=>{
  const won=finish(E.create(0));assert.equal(won.status,'solved');
  for(const action of [{type:'rotate',index:0},{type:'hint'},{type:'lock',index:0},{type:'check'}])assert.equal(E.act(won,action),won);
  const undone=E.act(won,{type:'undo'});assert.equal(undone.status,'playing');assert.equal(E.report(undone).solved,false);
  assert.equal(finish(undone).status,'solved');
});
test('restart after win restores the exact initial unsolved puzzle and clears local counters',()=>{
  let state=E.tick(E.create(29),4567);state=E.act(state,{type:'hint'});state=finish(state);
  assert.equal(state.status,'solved');const restarted=E.act(state,{type:'restart'});
  assert.deepEqual(restarted,E.create(29));assert.equal(E.report(restarted).solved,false);
});
test('clock accepts only finite positive time and does not run on a solved board',()=>{
  const state=E.create(0);for(const dt of [-1,0,NaN,Infinity])assert.equal(E.tick(state,dt),state);
  assert.equal(E.tick(state,1234).elapsedMs,1234);const won=finish(state);assert.equal(E.tick(won,100),won);
});
test('resume round-trips tiles, marks, elapsed time, checks, history and completion records',()=>{
  let state=E.act(E.create(23),{type:'hint'});state=E.act(state,{type:'lock',index:0});state=E.act(state,{type:'check'});state=E.tick(state,72500);
  const completed={0:{moves:12,hints:1,elapsedMs:33000}},restored=E.decode(E.encode(state,completed));
  assert.deepEqual(restored,{state,completed});assert.deepEqual(E.act(restored.state,{type:'undo'}),E.act(state,{type:'undo'}));
});
test('saved status is recomputed: a forged win cannot complete an unsolved board',()=>{
  const state=E.create(0);state.status='solved';assert.equal(E.decode(E.encode(state)).state.status,'playing');
  const won=finish(E.create(4));won.status='playing';assert.equal(E.decode(E.encode(won)).state.status,'solved');
});
test('damaged, incompatible, oversized or structurally invalid saves are rejected safely',()=>{
  for(const text of [null,'','null','[]','{','{}','x'.repeat(2000001),JSON.stringify({version:9,state:E.create(0),completed:{}})])assert.equal(E.decode(text),null);
  const mutations=[s=>s.cells[0]=0,s=>s.cells[0]=15,s=>s.locks[0]=1,s=>s.history=[{}],s=>s.level=-1,s=>s.moves=-1,s=>s.hints=999,s=>s.elapsedMs=-10,s=>s.checks='2'];
  for(const mutate of mutations){const state=E.create(0);mutate(state);assert.equal(E.decode(E.encode(state)),null);}
  for(const completed of [[],{30:{moves:1,hints:0,elapsedMs:0}},{0:{moves:0,hints:1,elapsedMs:0}}])assert.equal(E.decode(E.encode(E.create(0),completed)),null);
});
test('history stays bounded and survives repeated resume/undo at the boundary',()=>{
  let state=E.create(0);for(let k=0;k<E.MAX_HISTORY+37;k++)state=E.act(state,{type:'lock',index:0});
  assert.equal(state.history.length,E.MAX_HISTORY);state=E.decode(E.encode(state)).state;
  for(let k=0;k<E.MAX_HISTORY;k++)state=E.act(state,{type:'undo'});
  assert.equal(state.history.length,0);assert.equal(E.act(state,{type:'undo'}),state);
});
test('eight languages have full matching keys and placeholder sets',()=>{
  assert.deepEqual(Object.keys(translations),['zh-CN','en','ja','ko','fr','de','es','pt-BR']);
  const keys=Object.keys(translations.en).sort(),tokens=s=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();
  for(const [language,dictionary] of Object.entries(translations)){
    assert.deepEqual(Object.keys(dictionary).sort(),keys,language);
    for(const key of keys){assert.equal(typeof dictionary[key],'string');assert.ok(dictionary[key].trim(),`${language}.${key}`);assert.deepEqual(tokens(dictionary[key]),tokens(translations.en[key]),`${language}.${key}`);}
  }
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const match of html.matchAll(/data-i18n(?:-label|-title)?="pipeWorkshop\.([^"]+)"/g))assert.ok(keys.includes(match[1]),match[1]);
});
test('static entry uses local resources and includes shared language and analytics exactly once',()=>{
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  assert.equal((html.match(/src="\.\.\/\.\.\/i18n\.js"/g)||[]).length,1);
  assert.equal((html.match(/src="\.\.\/\.\.\/analytics\.js"/g)||[]).length,1);
  for(const [,file] of html.matchAll(/(?:src|href)="([^"#?]+)"/g)){assert.ok(!/^https?:/.test(file));assert.ok(fs.existsSync(path.resolve(__dirname,file)),file);}
  assert.ok(html.indexOf('../../i18n.js')<html.indexOf('translations.js'));
});

module.exports = { inspect, solve };
