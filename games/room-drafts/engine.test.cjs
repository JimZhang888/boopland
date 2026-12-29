const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('./engine.js');
const {solveClues,expedition,planAction}=require('./solver.cjs');
const L=require('./locales.js');
function step(s,a){const r=E.action(s,a);assert.ok(r.ok,`${a.type}: ${r.error}`);return r.state;}
function draft(s){s=step(s,{type:'door',dir:0});return step(s,{type:'choose',index:0});}
test('28 distinct room identities with resources, nine notes and three devices',()=>{
  assert.equal(E.ROOMS.length,28);assert.equal(new Set(E.ROOMS.map(r=>r.id)).size,28);
  assert.equal(E.NOTE_IDS.length,9);assert.equal(E.CHAPTERS.length,3);
  for(const room of E.ROOMS){assert.ok(room.steps>=0&&room.keys>=0&&room.cost>=0);for(const lang of Object.values(L))assert.ok(lang['room_'+room.id]);}
});
test('all fourteen languages have every key, without Chinese fallbacks',()=>{
  const keys=Object.keys(L.en).sort();assert.equal(Object.keys(L).length,14);
  for(const [code,dict] of Object.entries(L)){
    assert.deepEqual(Object.keys(dict).sort(),keys);assert.ok(Object.values(dict).every(t=>typeof t==='string'&&t.length));
    if(!['zh-CN','zh-TW','ja'].includes(code))assert.ok(Object.values(dict).every(t=>!/[\u4e00-\u9fff]/.test(t)),code);
  }
});
test('room names and device solutions agree with the labels in every language',()=>{
  const [order,water,window]=solveClues().map(set=>set[0]);
  const pattern=window.map(n=>n?'■':'□').join('');
  for(const [code,d] of Object.entries(L)){
    assert.equal(new Set(E.ROOMS.map(r=>d['room_'+r.id])).size,E.ROOMS.length,code);
    const symbols=['leaf','drop','sun','moon'].map(k=>d[k]);
    const channels=['reed','lily','moss'].map(k=>d[k]);
    assert.equal(new Set([...symbols,...channels]).size,7,code);
    let remaining=d.hint2;
    for(const n of order){
      const start=remaining.indexOf(symbols[n]);
      assert.notEqual(start,-1,code+' '+symbols[n]);
      remaining=remaining.slice(start+symbols[n].length);
    }
    channels.forEach((label,i)=>assert.ok(d.hint5.replace(/\s/g,'').includes(label.replace(/\s/g,'')+water[i]),code+' '+label));
    assert.equal(d.hint8.replace(/[^■□]/g,''),pattern,code);
  }
});
test('rotation cycles and cardinal opposites are correct',()=>{
  assert.equal(E.rotate(1),2);assert.equal(E.rotate(8),1);assert.equal(E.rotate(5),10);
  for(let mask=1;mask<16;mask++){assert.equal(E.rotate(mask,4),mask);assert.equal(E.rotate(E.rotate(mask,3)),mask);assert.equal(E.rotate(mask,-1),E.rotate(mask,3));}
  assert.equal(E.neighbor('3,3',0),'3,2');assert.equal(E.neighbor('3,3',3),'2,3');
});
test('invalid directions, mismatched doors and off-board doors cannot mutate a run',()=>{
  const s=E.newGame(21);for(const dir of [-1,4,1.5,2]){const r=E.action(s,{type:'door',dir});assert.equal(r.ok,false);assert.strictEqual(r.state,s);}
  assert.equal(E.canPlace(s,'3,5',1),false);assert.equal(E.canPlace(s,'3,5',4),true);
  assert.equal(E.canPlace(s,'-1,6',15),false);assert.equal(E.canPlace(s,E.GOAL,15),false);
  const built=draft(s);const r=built.map[built.pos];assert.ok(r.mask&4);assert.deepEqual(E.path(built,E.START,built.pos),[built.pos]);
});
test('three affordable, extendable offers; cancellation cannot reroll',()=>{
  for(let seed=1;seed<=30;seed++){
    const s=E.newGame(seed),opened=step(s,{type:'door',dir:0});assert.equal(opened.pending.cards.length,3);assert.equal(opened.steps,s.steps);
    assert.ok(opened.pending.cards.some(c=>E.BY_ID[c.type].cost===0));
    for(const c of opened.pending.cards)assert.ok(E.canPlace(opened,opened.pending.to,c.mask,c.type));
    const re=step(step(opened,{type:'cancel'}),{type:'door',dir:0});assert.deepEqual(re.pending.cards,opened.pending.cards);assert.equal(re.rng,opened.rng);
  }
});
test('build costs exactly two steps, key fees and one-time entry rewards',()=>{
  for(let seed=1;seed<=20;seed++){
    const s=step(E.newGame(seed),{type:'door',dir:0}),r=E.BY_ID[s.pending.cards[0].type];
    const built=step(s,{type:'choose',index:0});assert.equal(built.steps,54-2+r.steps);assert.equal(built.keys,3-r.cost+r.keys);assert.equal(built.drafted,1);
    const back=step(built,{type:'walk',to:E.START}),again=step(back,{type:'walk',to:built.pos});assert.equal(again.steps,built.steps-2);assert.equal(again.keys,built.keys);
  }
});
test('insufficient keys and steps reject atomically; a zero-step walk loses',()=>{
  let s=step(E.newGame(10),{type:'door',dir:0});let paid=s.pending.cards.findIndex(c=>E.BY_ID[c.type].cost>0);assert.notEqual(paid,-1);
  const poor={...s,keys:0};let r=E.action(poor,{type:'choose',index:paid});assert.equal(r.error,'needKeys');assert.strictEqual(r.state,poor);
  const tired={...s,steps:1};r=E.action(tired,{type:'choose',index:0});assert.equal(r.error,'needSteps');assert.strictEqual(r.state,tired);
  s=step(s,{type:'choose',index:0});const room=s.pos;while(s.status==='playing')s=step(s,{type:'walk',to:s.pos===room?E.START:room});
  assert.equal(s.status,'lost');assert.equal(s.steps,0);assert.equal(E.action(s,{type:'door',dir:0}).error,'finished');assert.ok(E.validate(s));
  const retry=step(s,{type:'restart'});assert.equal(retry.status,'playing');assert.equal(retry.steps,54);assert.equal(retry.drafted,0);assert.notEqual(retry.seed,s.seed);
});
test('independent enumerators prove each printed puzzle has exactly one solution',()=>{
  const sets=solveClues();for(let i=0;i<3;i++){assert.equal(sets[i].length,1,`chapter ${i}`);assert.equal(E.puzzleCheck(i,sets[i][0]),true);}
  assert.equal(E.puzzleCheck(0,[0,0,0,0]),false);assert.equal(E.puzzleCheck(1,[1,4,1]),false);assert.equal(E.puzzleCheck(2,Array(16).fill(1)),false);
  assert.equal(E.puzzleCheck(1,[2,3,'1']),false);
  assert.equal(E.puzzleCheck(99,E.WINDOW),false);
});
test('puzzle rules require clues, wrong answers are free, hints cap and solved inputs persist',()=>{
  let s=E.newGame(1),ready;
  for(let i=0;i<200;i++){const a=planAction(s);if(a.type==='solve'){ready=a;break;}s=step(s,a);}
  assert.ok(ready);assert.equal(E.action({...s,notes:[]},ready).error,'needNotes');
  const wrong=E.action(s,{type:'solve',answer:[0,0,0,0]});assert.equal(wrong.error,'wrongAnswer');assert.strictEqual(wrong.state,s);
  for(let i=0;i<6;i++)s=step(s,{type:'hint'});assert.equal(s.hints[0],3);assert.deepEqual(E.restore(E.serialize(s)),s);
  const solved=step(s,ready);assert.deepEqual(solved.answer,ready.answer);assert.equal(solved.steps,Math.min(99,s.steps+8));assert.equal(solved.keys,s.keys+2);
  assert.equal(E.action(solved,ready).error,'alreadySolved');assert.equal(E.restore(E.serialize({...solved,answer:[0,0,0,0]})),null);
});
test('seed reproduces a whole run and every draft; autosave round trips pending rotation',()=>{
  const a=expedition(77),b=expedition(77);assert.deepEqual(a.actions,b.actions);assert.deepEqual(a.state,b.state);
  let s=step(E.newGame(77),{type:'door',dir:0});s=step(s,{type:'rotate',index:1});const copy=E.restore(E.serialize(s));assert.deepEqual(copy,s);
  assert.deepEqual(E.action(copy,{type:'rotate',index:1}),E.action(s,{type:'rotate',index:1}));
});
test('corrupt, truncated, oversized and structurally invalid saves fall back safely',()=>{
  for(const raw of [null,'','null','{','{}','[]','x'.repeat(200001),E.serialize(E.newGame(5)).slice(0,-10)])assert.equal(E.restore(raw),null);
  const s=E.newGame(15),raw=E.serialize(s);assert.equal(E.restore(raw.replace('54','53')),null);
  for(const bad of [{...s,steps:-1},{...s,chapter:99},{...s,map:{}},{...s,notes:['invented']},{...s,status:'won'},{...s,rng:0},{...s,answer:[100]},{...s,pending:{cards:[]}}])assert.equal(E.restore(E.serialize(bad)),null);
  assert.deepEqual(E.restoreNotes('{bad'),[]);assert.deepEqual(E.restoreNotes('{"version":1,"notes":["invented"]}'),[]);
});
test('notes persist across chapter retries, complete journeys and separate notebook recovery',()=>{
  const won=expedition(18).state;assert.equal(won.notes.length,9);const retry=step(won,{type:'restart',all:true});assert.equal(retry.chapter,0);assert.equal(retry.drafted,0);assert.deepEqual(retry.notes,won.notes);
  assert.deepEqual(E.restoreNotes(JSON.stringify({version:1,notes:won.notes})),won.notes);
  assert.deepEqual(E.newGame(90,E.restoreNotes(JSON.stringify({version:1,notes:won.notes}))).notes,won.notes);
});
test('30 full three-chapter expeditions via actual walking, drafting, rotating and puzzle actions',()=>{
  let actions=0,builds=0,rotations=0;
  for(let seed=1;seed<=30;seed++){
    const journey=expedition(seed,(s,a)=>{
      actions++;if(a.type==='choose')builds++;if(a.type==='rotate')rotations++;
      assert.ok(E.validate(s),`seed ${seed}, action ${a.type}`);
      if(s.status==='playing'){assert.ok(E.reachableEmpty(s).has(E.GOAL));assert.ok(E.frontier(s).length>0);}
      for(const [k,r] of Object.entries(s.map))for(let d=0;d<4;d++){const neighbor=s.map[E.neighbor(k,d)];if(neighbor)assert.equal(!!(r.mask&(1<<d)),!!(neighbor.mask&(1<<((d+2)%4))));}
      if(actions%47===0)assert.deepEqual(E.restore(E.serialize(s)),s);
    });
    assert.equal(journey.state.status,'won');assert.equal(journey.chapters.length,3);assert.ok(journey.chapters.every(c=>c.rooms>=12&&c.steps>=0));
  }
  assert.ok(builds>=1080);assert.ok(actions>2500);assert.ok(rotations>0);
});
