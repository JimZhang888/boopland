const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const E=require('./engine.js');
const {planAction}=require('./solver.cjs');
const copy=s=>JSON.parse(JSON.stringify(s));
const fixture=name=>fs.readFileSync(path.join(__dirname,'fixtures',name),'utf8');
const invalidIds=['toString','constructor','__proto__','valueOf','hasOwnProperty','toLocaleString','isPrototypeOf','propertyIsEnumerable','__defineGetter__','__defineSetter__','__lookupGetter__','__lookupSetter__','missing-room','',null,undefined,true,1,['pantry'],[['pantry']],['toString'],{}, {toString:'pantry'}];
function step(s,a){const r=E.action(s,a);assert.equal(r.ok,true,r.error);return r.state;}
function opened(){return step(E.newGame(1),{type:'door',dir:0});}
function rejectWithoutMutation(s,a){
  const before=copy(s),result=E.action(s,a);
  assert.equal(result.ok,false);assert.equal(result.error,'invalid');assert.strictEqual(result.state,s);
  assert.deepEqual(copy(s),before);assert.ok(Number.isFinite(s.steps)&&Number.isFinite(s.keys));
}
test('the four original checksum-valid review saves are rejected and choose cannot corrupt resources',()=>{
  for(let i=0;i<4;i++){
    const raw=fixture(`invalid-room-id-${i}.json`),s=JSON.parse(JSON.parse(raw).data);
    assert.equal(E.serialize(s),raw,`original fixture ${i} still has a matching checksum`);
    assert.equal(E.restore(raw),null,`original fixture ${i}`);assert.equal(E.validate(s),false);
    rejectWithoutMutation(s,{type:'choose',index:0});
  }
});
test('map, cached deals and pending cards reject prototype names and non-string room IDs',()=>{
  const pending=opened(),built=step(pending,{type:'choose',index:0}),cached=step(pending,{type:'cancel'});
  for(const id of invalidIds){
    const states=[copy(built),copy(cached),copy(pending)];
    states[0].map[built.pos].type=id;
    states[1].deals[pending.pending.to].cards[0].type=id;
    // An invalid unselected card must also invalidate the entire pending hand.
    states[2].pending.cards[2].type=id;
    for(let location=0;location<states.length;location++){
      const s=states[location],label=`location ${location}, ID ${JSON.stringify(id)}`;
      assert.equal(E.validate(s),false,label);assert.equal(E.restore(E.serialize(s)),null,label);
      rejectWithoutMutation(s,location===0?{type:'walk',to:E.START}:location===1?{type:'door',dir:0}:{type:'choose',index:0});
    }
  }
  for(const id of ['foyer','exit']){
    const s=copy(pending);s.pending.cards[0].type=id;
    assert.equal(E.restore(E.serialize(s)),null);rejectWithoutMutation(s,{type:'choose',index:0});
  }
});
test('placement rejects invalid room IDs without coercion; all 28 real rooms still work',()=>{
  const s=opened(),to=s.pending.to,mask=s.pending.cards[0].mask;
  for(const id of invalidIds.filter(id=>id!==undefined).concat(['foyer','exit'])){
    assert.equal(E.canPlace(s,to,mask,id),false,JSON.stringify(id));assert.deepEqual(E.masks(s,to,id),[]);
  }
  for(const room of E.ROOMS){
    const valid=copy(s);valid.pending.cards[0].type=room.id;
    assert.ok(E.canPlace(valid,to,mask,room.id));assert.ok(E.restore(E.serialize(valid)));
    const built=step(valid,{type:'choose',index:0});assert.equal(built.map[built.pos].type,room.id);
    assert.equal(built.steps,s.steps-2+room.steps);assert.equal(built.keys,s.keys-room.cost+room.keys);assert.ok(E.validate(built));
  }
});
test('invalid actions and inherited or coerced state IDs are rejected atomically',()=>{
  const s=opened();
  for(const index of [-1,3,NaN,Infinity,'0',[0],'constructor','__proto__'])rejectWithoutMutation(s,{type:'choose',index});
  for(const a of [null,{}, {type:['choose'],index:0}, {type:'__proto__'}, {type:'constructor'}, {type:'unknown'}])rejectWithoutMutation(s,a);
  const inherited=copy(s);inherited.pending.cards[0]=Object.create({type:'pantry',mask:s.pending.cards[0].mask,rotation:0});
  assert.equal(E.validate(inherited),false);rejectWithoutMutation(inherited,{type:'choose',index:0});
  const boxed=copy(s);boxed.pending.cards[0].type=new String('pantry');assert.equal(E.validate(boxed),false);rejectWithoutMutation(boxed,{type:'choose',index:0});
  for(const pos of ['toString','constructor','__proto__',[E.START]]){
    const bad={...E.newGame(1),pos};assert.equal(E.restore(E.serialize(bad)),null);rejectWithoutMutation(bad,{type:'door',dir:0});
  }
  const normal=E.newGame(1);for(const to of ['toString','constructor','__proto__',[E.START]])rejectWithoutMutation(normal,{type:'walk',to});
});
test('a legitimate pre-fix pending save preserves rotation, resources, notes and deterministic next actions',()=>{
  const raw=fixture('valid-pending-v1.json'),original=JSON.parse(JSON.parse(raw).data),restored=E.restore(raw);
  assert.ok(restored);assert.deepEqual(restored,original);assert.equal(restored.pending.cards[1].rotation,2);
  assert.deepEqual(E.action(restored,{type:'choose',index:1}),E.action(original,{type:'choose',index:1}));
  const built=step(restored,{type:'choose',index:1}),room=E.BY_ID[restored.pending.cards[1].type];
  assert.equal(built.steps,restored.steps-2+room.steps);assert.equal(built.keys,restored.keys-room.cost+room.keys);
  assert.deepEqual(E.restore(E.serialize(built)),built);assert.ok(built.notes.includes('herbarium'));
});
test('a restored pre-fix game finishes all three chapters with a save/load after every real action',()=>{
  let s=E.restore(fixture('valid-pending-v1.json')),chapters=0,actions=0;
  while(s.status!=='won'&&actions++<1200){
    const a=planAction(s);assert.ok(a);const next=step(s,a);
    if(next.status==='chapter'||next.status==='won')chapters++;
    s=E.restore(E.serialize(next));assert.ok(s);assert.deepEqual(s,next);
    assert.ok(Number.isFinite(s.steps)&&Number.isFinite(s.keys));
  }
  assert.equal(s.status,'won');assert.equal(chapters,3);assert.equal(s.notes.length,9);assert.ok(actions>60);
});
