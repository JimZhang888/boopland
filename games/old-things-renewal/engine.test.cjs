const test=require('node:test'),assert=require('node:assert/strict');
const E=require('./engine.js'),texts=require('./translations.js'),art=require('./art.js');
const points=Array.from({length:120},(_,i)=>({x:60+i%12*10,y:90+Math.floor(i/12)*10}));
test('27 deterministic and different dirt distributions',()=>{const masks=new Set();for(let id=0;id<E.count;id++){const distribution=points.concat(points.map(p=>({x:p.x+180,y:p.y+100})));const s=E.initial(id,distribution);assert.deepEqual(s,E.initial(id,distribution));assert.ok(s.cells.some(c=>c.v[1]>0));assert.ok(s.cells.some(c=>c.v[2]>0));masks.add(JSON.stringify(s.cells));}assert.equal(masks.size,E.count);assert.equal(new Set(art.shapes).size,E.count);});
test('each tool specializes, outer layers protect the layers underneath',()=>{for(let layer=0;layer<3;layer++){const removed=[];for(let tool=0;tool<3;tool++){const s=E.initial(0,[{x:100,y:100}]);s.cells[0].v=[0,0,0];s.cells[0].v[layer]=100;removed.push(E.stroke(s,100,100,tool,.05));}assert.ok(removed[layer]>Math.max(...removed.filter((_,i)=>i!==layer))*3);}const a=E.initial(0,[{x:100,y:100}]),b=E.initial(0,[{x:100,y:100}]);a.cells[0].v=[100,100,100];b.cells[0].v=[0,100,100];E.stroke(a,100,100,1,.05);E.stroke(b,100,100,1,.05);assert.ok(b.cells[0].v[1]<a.cells[0].v[1]);});
test('all 27 jobs can be fully cleaned with sampled sweeping paths',()=>{for(let id=0;id<E.count;id++){const s=E.initial(id,points),base=E.total(s);for(let pass=0;pass<3;pass++)for(let tool=0;tool<3;tool++)for(let y=80;y<=200;y+=20)for(let x=50;x<=190;x+=12)E.stroke(s,x,y,tool,.025);E.advance(s,.01,base);assert.equal(s.step,1);solve(s);assert.ok(s.done,`object ${id}`);assert.equal(E.progress(s,base),100);assert.equal(E.total(s),0);}});
test('98.2% completion handles unreachable corner residue, never before threshold',()=>{const s=E.initial(0,[{x:2,y:2}]),base=E.total(s);s.cells[0].v=[base*.0181,0,0];E.advance(s,0,base);assert.equal(s.done,false);s.cells[0].v=[base*.018,0,0];E.advance(s,0,base);assert.equal(s.step,1);assert.equal(s.done,false);solve(s);assert.equal(s.done,true);assert.deepEqual(s.cells[0].v,[0,0,0]);});
test('outside strokes do nothing; radius edge cleans; invalid input stays finite',()=>{const s=E.initial(0,[{x:0,y:0}]),base=E.total(s);assert.equal(E.stroke(s,-100,-100,0,.05),0);assert.equal(E.total(s),base);assert.ok(E.stroke(s,48,0,0,.05)>0);const before=E.total(s);for(const args of [[NaN,0,0,.05],[0,0,8,.05],[0,0,0,-2],[0,0,0,Infinity]])assert.equal(E.stroke(s,...args),0);assert.equal(E.total(s),before);});
test('timer starts on actual cleaning, expires exactly, free play has no loss',()=>{const s=E.initial(0,points),base=E.total(s);s.mode='commission';for(let i=0;i<100;i++)E.advance(s,.1,base);assert.equal(s.elapsed,0);E.stroke(s,60,90,0,.05);for(let i=0;i<1100;i++)E.advance(s,.1,base);assert.equal(s.failed,true);assert.equal(s.elapsed,E.LIMITS[0]);const free=E.initial(0,points);free.started=true;free.elapsed=900;E.advance(free,.1,E.total(free));assert.equal(free.failed,false);});
test('round-trip saves preserve cleaning, mode and timer; corrupt fields cannot win',()=>{const s=E.initial(4,points);s.mode='commission';E.stroke(s,90,120,1,.08);s.elapsed=12.5;assert.deepEqual(E.pack(E.restore(E.pack(s),E.initial(4,points))),E.pack(s));for(const change of [{values:[[0,0,0]]},{elapsed:NaN},{elapsed:-3},{mode:'cheat'},{values:points.map(()=>[Infinity,0,0])}]){const result=E.restore({...E.pack(s),...change},E.initial(4,points));assert.equal(result.started,false);assert.equal(result.done,false);}const fake=E.restore({...E.pack(s),done:true},E.initial(4,points));assert.equal(fake.done,false);});
test('all fourteen languages include every interface key and all 27 stories',()=>{assert.equal(Object.keys(texts).length,14);const keys=Object.keys(texts.en).sort();for(const [locale,d]of Object.entries(texts)){assert.deepEqual(Object.keys(d).sort(),keys);for(const value of Object.values(d))assert.ok(typeof value==='string'&&value.length>0);for(let i=0;i<E.count;i++){assert.ok(d['story'+i].length>(i<9?25:12));if(locale!=='en')assert.notEqual(d['story'+i],texts.en['story'+i]);}}});


function solve(s){
 const route=E.tasks(s);
 while(!s.done){
  const phase=E.phase(s),i=s.work.findIndex(n=>n!==1);
  assert.ok(s.step>0&&s.step<=route.length);
  assert.equal(phase,route[s.step-1]);
  const result=E.repair(s,i,phase==='S'?E.mark(s):E.match(s,i),phase==='S'?.88:.22);
  assert.ok(['fit','paint','next','done'].includes(result));
 }
}
test('all queues serve distinct guests and cover all 27 jobs',()=>{
 const ids=[];
 for(let i=0;i<9;i++){
  const q=E.queue(i);ids.push(...q);assert.equal(new Set(q.map(E.customer)).size,3);
 }
 assert.equal(new Set(ids).size,27);
});
test('all 81 routes restore at intermediate phases. Wrong seals, misfits and bad timing cannot advance',()=>{
 for(const mode of ['free','commission','day'])for(let id=0;id<E.count;id++){
  let s=E.initial(id,points,mode);
  const base=E.total(s);for(let pass=0;pass<3;pass++)for(let tool=0;tool<3;tool++)for(let y=80;y<=200;y+=20)for(let x=50;x<=190;x+=12)E.stroke(s,x,y,tool,.025);
  E.advance(s,.01,base);assert.equal(s.step,1);
  while(!s.done){
   const p=E.phase(s),idx=s.work.findIndex(n=>n<1),choice=p==='S'?E.mark(s):E.match(s,idx);
   const before=E.progress(s,base);
   assert.equal(E.repair(s,idx,(choice+1)%3,.91),'mismatch');
   assert.equal(E.progress(s,base),before);
   if(p==='S'){
    assert.equal(E.repair(s,idx,choice,0),'early');assert.equal(E.repair(s,idx,choice,2),'late');
   }
   E.repair(s,idx,choice,p==='S'?.85:.22);
   const packed=E.pack(s);
   s=E.restore(packed,E.initial(id,points,mode));assert.deepEqual(E.pack(s),packed);
   assert.ok(E.progress(s,base)>=before);
  }
  assert.equal(E.progress(s,base),100);
 }
});
test('legacy completed jobs stay complete, invalid steps never grant an award',()=>{
 const fresh=()=>E.initial(0,points),legacy=E.pack(fresh());delete legacy.step;delete legacy.work;
 legacy.values=legacy.values.map(()=>[0,0,0]);legacy.done=true;
 assert.equal(E.restore(legacy,fresh()).done,true);
 for(const wrong of [{step:55},{step:-1},{step:1,work:[1,1,1]},{step:1,work:[0,-1,1]},{step:2,values:E.pack(fresh()).values}]){
  assert.equal(E.restore({...legacy,...wrong},fresh()).done,false);
 }
});
