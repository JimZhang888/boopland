const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('./engine.js'),levels=require('./levels.js'),oracle=require('./solver-oracle.cjs'),dict=require('./locales.js');
const answers=levels.map(l=>oracle.solve(l));
test('all 32 original levels: exhaustive independent permutations equal the production solver',()=>{
  assert.equal(levels.length,32);assert.deepEqual([...new Set(levels.map(l=>l.scene))],[0,1,2,3]);
  for(const l of levels){
    assert.ok(answers[l.id].length>0,'level '+l.id);
    const key=a=>a.map(p=>p.join(',')).sort();
    assert.deepEqual(key(E.solve(l)),key(answers[l.id]),'level '+(l.id+1));
    if(l.id>=24)assert.equal(answers[l.id].length,1);
    for(const p of answers[l.id])assert.equal(E.evaluate(l,{placements:p}).won,true);
    assert.ok(l.people.every(p=>p.rules.length>=1&&p.rules.length<=3));
  }
});
test('complete 32-level campaign only through legal moves, award stars, reopen and restore',()=>{
  let campaign=E.newProgress(levels);
  for(const l of levels){
    assert.equal(campaign.current,l.id);assert.equal(E.evaluate(l,campaign.state).won,false);
    assert.equal(E.openLevel(campaign,levels,l.id+1),false);
    answers[l.id][0].forEach((seat,person)=>assert.equal(E.move(l,campaign.state,person,seat),true));
    assert.equal(E.evaluate(l,campaign.state).won,true);
    assert.equal(E.stars(l,campaign.state),3);assert.equal(E.markWin(campaign,levels),true);
    const restored=E.restore(E.save(campaign),levels);assert.equal(restored.recovered,false);assert.deepEqual(restored.progress,campaign);campaign=restored.progress;
    if(l.id<31)assert.equal(E.openLevel(campaign,levels,l.id+1),true);
  }
  assert.equal(campaign.stars.reduce((a,b)=>a+b,0),96);
  assert.equal(E.openLevel(campaign,levels,32),false);
  assert.equal(E.openLevel(campaign,levels,0),true);
  assert.equal(E.evaluate(levels[0],campaign.state).won,false);assert.equal(campaign.stars[0],3);
});
test('seats stay unique during waiting swaps, seated swaps, removal, invalid actions and undo',()=>{
  const l=levels[31], s=E.createState(l);
  E.move(l,s,0,0);E.move(l,s,1,0);assert.deepEqual(s.placements.slice(0,2),[null,0]);
  E.move(l,s,0,1);E.move(l,s,1,1);assert.deepEqual(s.placements.slice(0,2),[0,1]);
  E.move(l,s,0,null);assert.deepEqual(s.placements.slice(0,2),[null,1]);
  E.undo(s);assert.deepEqual(s.placements.slice(0,2),[0,1]);
  const before=JSON.stringify(s);
  for(const [p,d] of [[-1,0],[99,0],[0,-1],[0,8],[0,0],[0,0.5],[null,2]])assert.equal(E.move(l,s,p,d),false);
  assert.equal(JSON.stringify(s),before);
  const fresh=E.restart(l);assert.equal(E.undo(fresh),false);assert.deepEqual(fresh,E.createState(l));
  let seed=12231;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
  for(let n=0;n<1000;n++){
    const p=rnd(8),d=rnd(9)-1,old=s.placements.slice(),expected=old.slice();
    const to=d<0?null:d;
    if(old[p]===to){assert.equal(E.move(l,s,p,to),false);continue;}
    if(to!==null){const occupant=old.indexOf(to);if(occupant>=0)expected[occupant]=old[p];}
    expected[p]=to;assert.equal(E.move(l,s,p,to),true);assert.deepEqual(s.placements,expected);assert.ok(E.validPlacements(l,s.placements));
    if(n%3===0){assert.equal(E.undo(s),true);assert.deepEqual(s.placements,old);}
  }
});
test('boundary rules: aisle distance, pending relations, table identity, sound and scent propagation',()=>{
  const l={id:0,seats:[{x:0,y:0,window:true,table:'A'},{x:1,y:0,aisle:true,table:'A'},{x:3,y:0,aisle:true,table:'B'},{x:4,y:0,window:true,table:'B',noise:true,scent:true}],people:[{rules:[]},{noisy:true,scented:true,rules:[]}]};
  assert.equal(E.distance(l.seats[1],l.seats[2]),2);
  const r=(type,p=[1,2])=>E.evaluateRule(l,p,0,{type,target:1});
  assert.equal(r('neighbor').ok,false);assert.equal(r('near').ok,true);assert.equal(r('apart').ok,true);assert.equal(r('far').ok,false);
  assert.equal(r('neighbor',[0,1]).ok,true);assert.equal(r('far',[0,2]).ok,true);
  assert.equal(r('together',[0,1]).ok,true);assert.equal(r('separate',[1,2]).ok,true);
  assert.equal(r('neighbor',[0,null]).ok,null);assert.equal(r('window',[null,1]).ok,null);
  assert.deepEqual(E.hazards(l,[0,1],0,0),{noise:[1],scent:[1]});assert.equal(r('quiet',[0,1]).ok,false);assert.equal(r('fresh',[0,1]).ok,false);
  assert.equal(r('quiet',[0,2]).ok,true);assert.equal(r('fresh',[0,2]).ok,true);
  assert.deepEqual(E.hazards(l,[0,1],1,1),{noise:[],scent:[]});
  assert.deepEqual(E.hazards(l,[0,1],3,-1),{noise:['environment'],scent:['environment']});
  assert.equal(r('quiet',[3,0]).ok,false);
});
test('hints at every tier are globally legal for all levels, never mutate placements',()=>{
  for(const l of levels){
    const s=E.createState(l);l.people.forEach((_,i)=>E.move(l,s,i,i));
    if(E.evaluate(l,s).won)E.move(l,s,0,null);
    const original=s.placements.slice();let last;
    for(let tier=1;tier<=3;tier++){
      const h=E.hint(l,s,tier,last?.person);assert.ok(h);assert.equal(h.tier,tier);
      assert.deepEqual(h.candidates,[...new Set(answers[l.id].map(p=>p[h.person]))].sort((a,b)=>a-b));
      assert.ok(answers[l.id].some(p=>p[h.person]===h.seat));assert.deepEqual(s.placements,original);last=h;
    }
    assert.equal(s.hints,3);
    const solved=E.createState(l);answers[l.id][0].forEach((s,i)=>E.move(l,solved,i,s));assert.equal(E.hint(l,solved),null);
  }
});
test('stars reflect hints and move count, restart resets attempts and unsolved cannot score',()=>{
  const l=levels[4],s=E.createState(l);assert.equal(E.stars(l,s),0);
  answers[l.id][0].forEach((d,i)=>E.move(l,s,i,d));assert.equal(E.stars(l,s),3);
  s.moves=l.par+1;assert.equal(E.stars(l,s),2);s.hints=3;assert.equal(E.stars(l,s),2);s.hints=4;assert.equal(E.stars(l,s),1);
  assert.deepEqual(E.restart(l),E.createState(l));
});
test('restores mid-puzzle history and safely resets malformed or incompatible saves',()=>{
  const p=E.newProgress(levels);p.introSeen=true;E.move(levels[0],p.state,0,1);E.move(levels[0],p.state,1,1);E.hint(levels[0],p.state);
  const saved=E.save(p);const restored=E.restore(saved,levels);assert.deepEqual(restored.progress,p);assert.equal(restored.recovered,false);
  E.undo(restored.progress.state);assert.deepEqual(restored.progress.state.placements,[1,null,null]);
  for(const raw of ['{','null','[]','{"version":2}',JSON.stringify({...p,current:99}),JSON.stringify({...p,state:{...p.state,placements:[1,1,null]}}),JSON.stringify({...p,state:{...p.state,moves:-1}}),JSON.stringify({...p,state:{...p.state,history:[[1,1,1]]}}),JSON.stringify({...p,state:{...p.state,seed:1}}),JSON.stringify({...p,stars:[3]})]){
    const r=E.restore(raw,levels);assert.equal(r.recovered,true);assert.deepEqual(r.progress,E.newProgress(levels));
  }
  assert.equal(E.restore(null,levels).recovered,false);
});
test('fourteen language dictionaries have complete keys, placeholders and no Chinese fallbacks',()=>{
  assert.deepEqual(Object.keys(dict).sort(),['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'].sort());
  const keys=Object.keys(dict.en).sort();
  for(const [locale,d] of Object.entries(dict)){
    assert.deepEqual(Object.keys(d).sort(),keys,locale);
    for(const k of keys){assert.ok(d[k].length>0);assert.deepEqual((d[k].match(/\{\w+\}/g)||[]).sort(),(dict.en[k].match(/\{\w+\}/g)||[]).sort(),locale+': '+k);}
    if(!['zh-CN','zh-TW','ja'].includes(locale))assert.ok(!/[\u3400-\u9fff]/u.test(Object.values(d).join('')));
  }
});

test('every daily seating has a valid solution and works with the original hint solver',()=>{
  for (const source of levels) {
    let seed=20261219+source.id;
    const puzzle=E.remix(source,seed,()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    assert.notDeepEqual(puzzle.people,source.people);
    const [answer]=E.solve(puzzle,{limit:1});
    assert.ok(answer);
    const state=E.createState(puzzle);
    answer.forEach((seat,i)=>assert.ok(E.move(puzzle,state,i,seat)));
    assert.ok(E.evaluate(puzzle,state).won);
  }
});
