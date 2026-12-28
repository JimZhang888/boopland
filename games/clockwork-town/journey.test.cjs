'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const E=require('./engine.js'),J=require('./journey.js'),A=require('./art.js'),messages=require('./translations.js');
const legacy=JSON.parse(fs.readFileSync(__dirname+'/verification/checkpoints.json','utf8')).finishedSave;
function act(s,type,extra={}){return E.apply(s,{type,...extra});}
function enter(s,l){act(s,'go',{room:l.id});assert.equal(s.room,l.id);if(l.high)act(s,'posture');act(s,'interact',{id:'jPart'});act(s,'select',{id:J.part(l.id)});act(s,'interact',{id:'jMachine'});assert.ok(J.run(s).installed);}
function solve(s,l){for(let phase=0;phase<(l.phases?.length||1);phase++){const r=J.run(s),p=J.puzzle(l,r),route=J.route(p,r.board);assert.ok(route?.length,l.id);for(const move of route)for(const index of move)act(s,'journeyMove',{index});}assert.ok(s.flags[J.flag(l.id)]);}
test('six-chapter saves continue into fourteen authored chapters and end only at twenty',()=>{
 let s=E.restore(legacy);assert.equal(E.progress(s),6);assert.equal(s.flags.journeyFinished,undefined);assert.equal(E.rooms.length,20);
 assert.ok(E.canVisit(s,'windmill'));assert.equal(E.canVisit(s,'heart'),false);
 for(const [i,l] of J.levels.entries()){enter(s,l);solve(s,l);assert.equal(E.progress(s),i+7);s=E.restore(E.serialize(s));assert.ok(s.flags[J.flag(l.id)]);assert.deepEqual(s.items,[]);}
 assert.ok(s.flags.journeyFinished);assert.equal(E.stage(s),'done');for(const room of E.rooms)assert.ok(E.canVisit(s,room));
});
test('chapter locks, part ownership, height and invalid inputs cannot bypass a puzzle',()=>{
 const s=E.restore(legacy);act(s,'go',{room:'heart'});assert.equal(s.room,'station');act(s,'go',{room:'windmill'});
 const before=E.serialize(s);for(const index of [-1,4,NaN,1.2,'1',undefined])act(s,'journeyMove',{index});assert.equal(E.serialize(s),before);
 act(s,'interact',{id:'jMachine'});assert.equal(J.run(s).installed,false);assert.equal(act(s,'interact',{id:'jPart'}).message,'tooHigh');
 act(s,'posture');act(s,'interact',{id:'jPart'});act(s,'interact',{id:'jPart'});assert.deepEqual(s.items,['part_windmill']);
 act(s,'select',{id:'part_windmill'});act(s,'interact',{id:'jMachine'});assert.deepEqual(s.items,[]);
 const board=J.run(s).board.slice();for(const index of [-1,3,NaN,1.2,'1'])act(s,'journeyMove',{index});assert.deepEqual(J.run(s).board,board);
 act(s,'interact',{id:'cord'});assert.deepEqual(s.items,[]);
});
test('every unfinished mechanism supports undo, reset and replay without losing previous chapters',()=>{
 let s=E.restore(legacy);
 for(const l of J.levels){enter(s,l);const r=J.run(s),p=J.puzzle(l,r),original=r.board.slice(),move=J.route(p,r.board)[0];
   for(const index of move)act(s,'journeyMove',{index});
   if(!s.flags[J.flag(l.id)]&&J.run(s).phase===0){s=E.restore(E.serialize(s));act(s,'journeyUndo');assert.deepEqual(J.run(s).board,original,l.id);for(const index of move)act(s,'journeyMove',{index});act(s,'journeyReset');assert.deepEqual(J.run(s).board,original,l.id);}
   if(!s.flags[J.flag(l.id)])solve(s,l);
   const settled=E.serialize(s);act(s,'journeyUndo');act(s,'journeyReset');assert.equal(E.serialize(s),settled);
 }
});
test('all puzzle families have independently checked reachable solutions',()=>{
 const kinds=new Set();
 for(const l of J.levels)for(const p of l.phases||[l]){
  kinds.add(p.type);const route=J.route(p,p.start);assert.ok(route&&route.length);let b=p.start.slice();
  for(const m of route){assert.ok(J.moves(p,b).some(x=>x.join(',')===m.join(',')));b=J.step(p,b,m);if(p.type==='water'){assert.equal(b.reduce((a,v)=>a+v,0),p.start.reduce((a,v)=>a+v,0));assert.ok(b.every((v,i)=>v>=0&&v<=p.caps[i]));}}
  if(p.type==='balance'){const half=p.arms.length/2;const left=b.slice(0,half).reduce((a,v,i)=>a+v*Math.abs(p.arms[i]),0),right=b.slice(half).reduce((a,v,i)=>a+v*p.arms[i+half],0);assert.equal(left,right);}
  else if(p.type==='pipe'){assert.ok(E.connected(b));for(const i of p.locked||[])assert.equal(b[i],p.start[i]);}
  else assert.deepEqual(b,p.target);
 }
 assert.equal(kinds.size,7);
});
test('all twenty scenes and new labels exist in all fourteen languages',()=>{
 for(const room of E.rooms){const scene=A.scene({...E.fresh(),room});assert.ok(scene.includes('scene-robot'));assert.ok(!scene.includes('undefined'));for(const lang of Object.keys(messages)){assert.ok(messages[lang][room]);for(const [id] of A.spots[room])assert.ok(messages[lang][id]);}}
 for(const l of J.levels){const normalize=s=>s.replace(/cut-\d+-/g,'cut-');assert.equal(normalize(A.icon(J.part(l.id))),normalize(A.icon(l.icon)));assert.ok(A.icon(l.icon).length>300);for(const lang of Object.keys(messages))assert.ok(messages[lang][J.part(l.id)]);}
});

test('new chapter hints are independent and a finale phase cannot undo a committed phase',()=>{
 const s=E.restore(legacy);enter(s,J.levels[0]);act(s,'hint');act(s,'hint');assert.equal(s.hints['windmill:0:jSolve'],2);solve(s,J.levels[0]);
 enter(s,J.levels[1]);act(s,'hint');assert.equal(s.hints['bakery:0:jSolve'],1);
 for(const l of J.levels.slice(1,-1)){if(s.room!==l.id)enter(s,l);solve(s,l);}
 const l=J.get('heart');enter(s,l);act(s,'hint');act(s,'hint');for(const m of J.route(l.phases[0],J.run(s).board))for(const index of m)act(s,'journeyMove',{index});
 assert.equal(J.run(s).phase,1);assert.equal(s.hints['heart:1:jSolve'],undefined);act(s,'hint');assert.equal(s.hints['heart:1:jSolve'],1);act(s,'journeyUndo');act(s,'journeyReset');assert.equal(J.run(s).phase,1);assert.deepEqual(J.run(s).board,l.phases[1].start);assert.equal(s.flags.journeyFinished,undefined);
 const restored=E.restore(E.serialize(s));assert.deepEqual(restored.journey,s.journey);assert.deepEqual(restored.hints,s.hints);
});
