const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../engine.js'),Save=require('../persistence.js'),levels=require('../levels.js');
test('checkpoint preserves an independent branch, undo history and best score after reload',()=>{
  for(const current of [0,49,98]){
    const p=Save.empty(levels),l=levels[current];p.current=current;
    p.checkpoint=E.restoreSession(l,l.solution.slice(0,2));
    p.session=E.restoreSession(l,l.solution);p.records[l.id]=l.optimal;
    const restored=Save.decode(Save.encode(p,levels),levels);
    assert.deepEqual(restored.checkpoint,p.checkpoint);
    assert.deepEqual(restored.session,p.session);
    restored.session=E.restoreSession(l,restored.checkpoint.trail);
    restored.session=E.undo(restored.session);
    assert.equal(restored.session.trail.length,1);
    assert.equal(restored.checkpoint.trail.length,2);
    assert.equal(restored.records[l.id],l.optimal);
  }
});
test('invalid, wrong-level and already finished checkpoints do not damage the active attempt',()=>{
  const p=Save.empty(levels);p.session=E.restoreSession(levels[0],levels[0].solution.slice(0,1));
  const data=JSON.parse(Save.encode(p,levels));
  for(const checkpoint of [null,{}, {levelId:'missing',trail:[]}, {levelId:levels[0].id,trail:[{id:'X',dx:6,dy:0}]}, {levelId:levels[0].id,trail:levels[0].solution}]){
    const decoded=Save.decode(JSON.stringify({...data,checkpoint}),levels);
    assert.equal(decoded.checkpoint,null);assert.deepEqual(decoded.session,p.session);assert.equal(decoded.recovered,false);
  }
});
