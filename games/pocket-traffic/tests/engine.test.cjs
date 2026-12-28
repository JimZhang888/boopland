const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const E=require('../engine.js');
const Save=require('../persistence.js');
const levels=require('../levels.js');
const messages=require('../translations.js');
const oracle=require('./oracle.cjs');
const X={id:'X',axis:'h',lane:2,length:2,position:0};
const simple={vehicles:[X]};

test('rejects jumping over an occupied cell even when the destination is empty',()=>{
  const l={vehicles:[X,{id:'A',axis:'v',lane:2,length:2,position:1}]},state=E.initial(l);
  assert.equal(E.move(l,state,{id:'X',dx:4,dy:0}),null);
  assert.equal(E.move(l,state,{id:'X',dx:6,dy:0}),null);
  const cleared=E.move(l,state,{id:'A',dx:0,dy:2});
  assert.deepEqual(E.move(l,cleared,{id:'X',dx:4,dy:0}),[4,3]);
  assert.deepEqual(state,[0,1]);
});
test('checks the entire vertical sweep in both directions',()=>{
  const l={vehicles:[X,{id:'A',axis:'v',lane:4,length:2,position:0},{id:'B',axis:'h',lane:2,length:2,position:4}]};
  assert.equal(E.move(l,E.initial(l),{id:'A',dx:0,dy:4}),null);
  assert.equal(E.move(l,[0,4,4],{id:'A',dx:0,dy:-4}),null);
});
test('rejects turns, diagonal moves, zero moves, fractional input and out of bounds',()=>{
  const l={vehicles:[X,{id:'A',axis:'v',lane:5,length:2,position:0}]},s=E.initial(l);
  for(const action of [{id:'X',dx:0,dy:1},{id:'X',dx:1,dy:1},{id:'A',dx:1,dy:0},{id:'X',dx:0,dy:0},{id:'X',dx:.5,dy:0},{id:'X',dx:-1,dy:0},{id:'X',dx:7,dy:0},{id:'A',dx:0,dy:5},{id:'missing',dx:1,dy:0},{id:'X',dx:NaN,dy:0}])assert.equal(E.move(l,s,action),null);
});
test('only X can exit, the border position is not a win, partial exit is illegal',()=>{
  const l={vehicles:[X,{id:'A',axis:'h',lane:3,length:2,position:4}]};
  const s=E.move(l,E.initial(l),{id:'X',dx:4,dy:0});
  assert.equal(E.won(l,s),false);
  assert.equal(E.move(l,s,{id:'X',dx:1,dy:0}),null);
  assert.equal(E.move(l,s,{id:'A',dx:2,dy:0}),null);
  const win=E.move(l,s,{id:'X',dx:2,dy:0});
  assert.equal(E.won(l,win),true);
  assert.equal(E.move(l,win,{id:'A',dx:-1,dy:0}),null);
  assert.deepEqual(E.legalMoves(l,win),[]);
  assert.equal(E.solve(l,win).moves.length,0);
});
test('one slide of any distance costs one move, and undo restores an exit',()=>{
  const start=E.newSession(simple), shifted=E.play(simple,start,{id:'X',dx:3,dy:0}), win=E.play(simple,shifted,{id:'X',dx:3,dy:0});
  assert.equal(shifted.trail.length,1);assert.equal(win.trail.length,2);
  assert.deepEqual(E.undo(win),shifted);assert.deepEqual(E.undo(shifted),start);
  assert.strictEqual(E.undo(start),start);
  assert.deepEqual(start.positions,[0]);assert.equal(start.history.length,0);
  assert.deepEqual(E.newSession(simple),start);
});
test('invalid attempts cannot change counts or history',()=>{
  const start=E.newSession(levels[0]),copy=structuredClone(start);
  assert.equal(E.play(levels[0],start,{id:'X',dx:6,dy:0}),null);
  assert.deepEqual(start,copy);
});
test('validation rejects overlaps, malformed target, lanes, lengths, IDs and coordinates',()=>{
  for(const vehicles of [[X,{id:'A',axis:'v',lane:0,length:2,position:1}],[{...X,axis:'v'}],[X,{id:'A',axis:'h',lane:6,length:2,position:0}],[X,{id:'A',axis:'v',lane:3,length:4,position:0}],[X,{...X}],[{...X,position:-1}]])assert.throws(()=>E.validate({vehicles}));
  assert.throws(()=>E.validate(simple,[]));assert.equal(E.validate(simple,[6]),true);
});
test('a sealed traffic jam is unsolvable and capped search is distinguished from failure',()=>{
  const l={vehicles:[X,{id:'A',axis:'h',lane:2,length:2,position:2},{id:'B',axis:'h',lane:2,length:2,position:4}]};
  const failure=E.solve(l);assert.equal(failure.solvable,false);assert.equal(failure.truncated,false);
  assert.equal(oracle.distance(l).distance,Infinity);
  const capped=E.solve(levels[29],undefined,{limit:1});assert.equal(capped.solvable,false);assert.equal(capped.truncated,true);
});
test('incremental hint search agrees with complete search and is idempotent once done',()=>{
  const search=E.createSolver(levels[15]);let result,calls=0;
  while(!(result=search.step(1)))calls++;
  assert.ok(calls>1);assert.equal(result.moves.length,levels[15].optimal);
  assert.strictEqual(search.step(1),result);
});
test('99 distinct puzzles rise in difficulty across eleven chapters, with no relabeled layouts',()=>{
  assert.equal(levels.length,99);assert.equal(new Set(levels.map(l=>JSON.stringify(l.vehicles))).size,99);
  assert.equal(new Set(levels.map(l=>l.id)).size,99);
  const topology=l=>l.vehicles.map(v=>`${v.axis}${v.lane}${v.length}`).sort().join('|');
  assert.equal(new Set(levels.map(topology)).size,99);
  assert.equal(levels[0].optimal,3);assert.ok(levels.at(-1).optimal>=30);
  assert.equal(new Set(levels.map(l=>l.chapter)).size,11);
  levels.forEach((l,i)=>{
    assert.equal(l.id,`p${String(i+1).padStart(2,'0')}`);
    assert.equal(l.chapter,i<30?Math.floor(i/6):5+Math.floor((i-30)/12));
    if(i)assert.ok(l.optimal>=levels[i-1].optimal);
    if(i>=30)assert.ok(l.componentStates<35000);
  });
});
test('the original 30 boards and all saved positions, undo histories and best results remain compatible',()=>{
  const legacy=require('../tools/legacy-levels.json');
  assert.deepEqual(levels.slice(0,30),legacy);
  for(let current=0;current<legacy.length;current++){
    const old=Save.empty(legacy);old.current=current;
    old.records=Object.fromEntries(legacy.slice(0,current).map(l=>[l.id,l.optimal]));
    old.session=E.restoreSession(legacy[current],legacy[current].solution.slice(0,-1));
    const restored=Save.decode(Save.encode(old,legacy),levels);
    assert.equal(restored.recovered,false);assert.equal(restored.current,current);
    assert.deepEqual(restored.records,old.records);assert.deepEqual(restored.session,old.session);
  }
});
for(const [index,l] of levels.entries())test(`level ${index+1}: independent BFS proves optimal ${l.optimal}, stored and live solutions win`,()=>{
  E.validate(l);const answer=oracle.distance(l);assert.equal(answer.distance,l.optimal);
  const solved=E.solve(l);assert.equal(solved.solvable,true);assert.equal(solved.truncated,false);assert.equal(solved.moves.length,l.optimal);
  for(const solution of [l.solution,solved.moves]){
    let s=E.newSession(l);
    solution.forEach(a=>{const reference=oracle.referenceMove(l,s.positions,a);assert.ok(reference);s=E.play(l,s,a);assert.deepEqual(s.positions,reference);E.validate(l,s.positions);});
    assert.equal(E.won(l,s.positions),true);assert.equal(s.trail.length,l.optimal);
    const restored=E.restoreSession(l,s.trail);assert.deepEqual(restored,s);
    while(s.history.length)s=E.undo(s);assert.deepEqual(s,E.newSession(l));
  }
});
test('seed 0xcafebabe: 7920 random reachable states agree with independent geometry and undo',()=>{
  let seed=0xcafebabe;
  const random=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;};
  for(const l of levels){
    let s=E.newSession(l);
    for(let j=0;j<80;j++){
      const expected=oracle.actions(l,s.positions),actual=E.legalMoves(l,s.positions);
      const key=a=>`${a.id}:${a.dx}:${a.dy}`;
      assert.deepEqual(actual.map(key).sort(),expected.map(n=>key(n.action)).sort());
      for(let k=0;k<4;k++){
        const v=l.vehicles[random(l.vehicles.length)],a={id:v.id,dx:random(15)-7,dy:random(15)-7};
        assert.deepEqual(E.move(l,s.positions,a),oracle.referenceMove(l,s.positions,a));
      }
      if(!actual.length){s=E.newSession(l);continue;}
      const old=s;s=E.play(l,s,actual[random(actual.length)]);assert.deepEqual(E.undo(s),old);E.validate(l,s.positions);
    }
  }
});
test('saved games resume exact positions, move count, undo history and completed result',()=>{
  const progress=Save.empty(levels);progress.current=7;
  progress.session=E.restoreSession(levels[7],levels[7].solution);
  progress.records[levels[7].id]=levels[7].optimal;
  const restored=Save.decode(Save.encode(progress,levels),levels);
  assert.deepEqual(restored.session,progress.session);assert.equal(restored.current,7);assert.deepEqual(restored.records,progress.records);
  assert.equal(E.won(levels[7],restored.session.positions),true);
  const before=E.undo(restored.session);assert.equal(before.trail.length,levels[7].optimal-1);assert.equal(E.won(levels[7],before.positions),false);
  restored.session=E.newSession(levels[7]);assert.equal(restored.records[levels[7].id],levels[7].optimal);
});
test('broken, stale, malicious and impossible save data safely reset the attempt',()=>{
  for(const raw of ['{','null','[]','{"version":99}','{"version":1,"current":200,"trail":[]}','{"version":1,"current":0,"levelId":"p01","trail":[{"id":"X","dx":6,"dy":0}]}']){
    const restored=Save.decode(raw,levels);assert.deepEqual(restored.session,E.newSession(levels[restored.current]));assert.equal(restored.recovered,true);
  }
  assert.equal(E.restoreSession(simple,[{id:'X',dx:6,dy:0},{id:'X',dx:-6,dy:0}]),null);
  assert.equal(E.restoreSession(simple,Array(10001).fill({id:'X',dx:1,dy:0})),null);
  const invalid=Save.decode(JSON.stringify({version:1,current:0,levelId:'p01',trail:[],records:{p01:1,p02:'3',p03:10001,p04:levels[3].optimal}}),levels);
  assert.deepEqual(invalid.records,{p04:levels[3].optimal});
});
test('blocked or full storage never prevents playing, and successful writes round-trip',()=>{
  const blocked={getItem(){throw new Error('blocked');},setItem(){throw new Error('quota');}};
  const read=Save.read(blocked,levels);assert.equal(read.available,false);
  assert.equal(Save.write(blocked,read.progress,levels),false);
  assert.ok(E.play(levels[0],read.progress.session,levels[0].solution[0]));
  let saved;const memory={getItem:()=>saved??null,setItem:(k,v)=>{assert.equal(k,Save.KEY);saved=v;}};
  assert.equal(Save.write(memory,read.progress,levels),true);assert.deepEqual(Save.read(memory,levels).progress,read.progress);
});
test('star thresholds reward the optimum, not a hidden timer or hint counter',()=>{
  assert.equal(E.stars(10,10),3);assert.equal(E.stars(11,10),2);assert.equal(E.stars(13,10),2);assert.equal(E.stars(14,10),1);
});
test('fourteen complete translations use matching placeholders and cover every static binding',()=>{
  const expected=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];assert.deepEqual(Object.keys(messages),expected);
  const keys=Object.keys(messages.en).sort(),placeholders=s=>(s.match(/\{\w+\}/g)||[]).sort();
  for(const lang of expected){assert.deepEqual(Object.keys(messages[lang]).sort(),keys);for(const key of keys){assert.ok(messages[lang][key].trim());assert.deepEqual(placeholders(messages[lang][key]),placeholders(messages.en[key]),`${lang}.${key}`);}}
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  for(const [,key] of html.matchAll(/data-i18n(?:-label|-title)?="pocketTraffic\.([^"]+)"/g))assert.ok(keys.includes(key),key);
  for(const [,source] of html.matchAll(/(?:src|href)="([^"#?]+\.(?:js|css))"/g))assert.ok(fs.existsSync(path.resolve(__dirname,'..',source)),source);
  assert.equal((html.match(/src="\.\.\/\.\.\/analytics.js"/g)||[]).length,1);
});
test('catalog handoff has the requested path, category and seven translated titles and descriptions',()=>{
  const entry=require('../catalog-entry.json');
  assert.equal(entry.title,'口袋停车场');assert.equal(entry.category,'解谜');assert.equal(entry.path,'./games/pocket-traffic/index.html');
  assert.match(entry.color,/^#[0-9a-f]{6}$/i);
  assert.deepEqual(Object.keys(entry.locales),Object.keys(messages).filter(lang=>lang!=='zh-CN'));
  for(const [lang,value] of Object.entries(entry.locales)){assert.equal(value.title,messages[lang].title);assert.ok(value.description.length>10);}
});
