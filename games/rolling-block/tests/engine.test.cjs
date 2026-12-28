'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const E=require('../engine.js'),levels=require('../levels.js'),M=require('../translations.js'),O=require('./oracle.cjs');
const S=require('../storage.js');
const base=()=>({id:100,rows:Array(9).fill('#########'),start:[4,4],goal:[8,8],switches:[],initialMask:0,par:2});
const state=(x,y,o='U',mask=0)=>({x,y,o,mask,moves:0,status:'playing',reason:null});
function memory(text=null){return{getItem(){return text;},setItem(k,v){text=v;}};}

test('all twelve rolls match physical cuboid edge rotations',()=>{
  for(const o of ['U','X','Y'])for(const d of E.DIRECTIONS){
    const p=state(4,4,o),b=O.landing(O.box(p),d),actual=E.roll(p,d);
    assert.deepEqual(E.footprint(actual),O.cells(b));
    assert.equal((actual.o==='U'?2:1)*E.footprint(actual).length,2,'volume is conserved');
  }
});
test('a roll followed by its inverse returns each of the three poses',()=>{
  const inverse={up:'down',down:'up',left:'right',right:'left'};
  for(const o of ['U','X','Y'])for(const d of E.DIRECTIONS){const p={x:5,y:5,o};assert.deepEqual(E.roll(E.roll(p,d),inverse[d]),p);}
});
test('two right rolls travel exactly three cells',()=>{
  const p={x:0,y:0,o:'U'};assert.deepEqual(E.roll(E.roll(p,'right'),'right'),{x:3,y:0,o:'U'});
});
test('both ends of a lying block must have support, including the far end',()=>{
  for(const rows of [['#.#'],['##.'],['.#.']]){
    const l={...base(),rows,start:[0,0]};assert.equal(E.step(l,state(0,0),'right').status,'failed');
  }
  const l={...base(),rows:['###']};assert.equal(E.step(l,state(0,0),'right').status,'playing');
});
test('vertical support checks the second row too',()=>{
  const l={...base(),rows:['#','#','.']};assert.equal(E.step(l,state(0,0),'down').reason,'edge');
});
test('fragile tiles support a lying block but reject an upright block',()=>{
  const l={...base(),rows:['#~~#~##']};
  assert.equal(E.step(l,state(0,0),'right').status,'playing');
  assert.equal(E.step(l,state(2,0,'X'),'right').reason,'fragile');
});
test('an unsupported landing cannot activate a switch to create its own support',()=>{
  const l={...base(),rows:['##a#'],switches:[{x:1,y:0,mask:1,hard:false}]};
  const s=E.step(l,state(0,0),'right');assert.equal(s.reason,'edge');assert.equal(s.mask,0);
});
test('thin tile failure takes priority over a switch on the tile',()=>{
  const l={...base(),rows:['###~#'],switches:[{x:3,y:0,mask:1,hard:true}]};
  const s=E.step(l,state(1,0,'X'),'right');assert.equal(s.reason,'fragile');assert.equal(s.mask,0);
});
test('soft switches accept either end of a lying block',()=>{
  for(const x of [1,2]){const l={...base(),switches:[{x,y:4,mask:1,hard:false}]};assert.equal(E.step(l,state(0,4),'right').mask,1);}
});
test('hard switches ignore a lying block and accept an upright block',()=>{
  const l={...base(),switches:[{x:3,y:4,mask:1,hard:true}]};
  assert.equal(E.step(l,state(2,4),'right').mask,0);
  assert.equal(E.step(l,state(1,4,'X'),'right').mask,1);
});
test('leaving and returning to a soft switch toggles it again',()=>{
  const l={...base(),switches:[{x:5,y:4,mask:1,hard:false}]};
  let s=E.step(l,E.initial(l),'right');assert.equal(s.mask,1);
  s=E.step(l,s,'left');assert.equal(s.mask,1);
  s=E.step(l,s,'right');assert.equal(s.mask,0);
});
test('simultaneous switches compose by parity, independently of declaration order',()=>{
  const switches=[{x:1,y:4,mask:3,hard:false},{x:2,y:4,mask:1,hard:false}];
  const l={...base(),switches};const a=E.step(l,state(0,4),'right');
  assert.equal(a.mask,2);assert.deepEqual(a,E.step({...l,switches:[...switches].reverse()},state(0,4),'right'));
});
test('closing a bridge under the newly landed block fails immediately',()=>{
  const l={...base(),rows:['##a#'],switches:[{x:1,y:0,mask:1,hard:false}]};
  const s=E.step(l,state(0,0,'U',1),'right');assert.equal(s.reason,'bridge');assert.equal(s.mask,0);
});
test('goal accepts only upright blocks; lying on the goal remains playable',()=>{
  const l={...base(),goal:[3,4]};assert.equal(E.step(l,state(2,4),'right').status,'playing');
  assert.equal(E.step(l,state(1,4,'X'),'right').status,'won');
});
test('bridge failure takes priority over a goal on that tile',()=>{
  const l={...base(),rows:['###a#'],goal:[3,0],switches:[{x:3,y:0,mask:1,hard:true}]};
  assert.equal(E.step(l,state(1,0,'X',1),'right').reason,'bridge');
});
test('failed and won runs are terminal until undone or restarted',()=>{
  const l={...base(),goal:[7,4]};let r=E.createRun(l);r=E.move(l,E.move(l,r,'right'),'right');assert.equal(r.state.status,'won');
  assert.equal(E.move(l,r,'left'),r);r=E.undo(r);assert.equal(r.state.status,'playing');assert.equal(r.state.moves,1);
  let failed=E.move({...l,rows:['#'],start:[0,0]},E.createRun({...l,start:[0,0]}),'right');assert.equal(failed.state.status,'failed');
  assert.equal(E.move(l,failed,'left'),failed);assert.equal(E.undo(failed).state.status,'playing');
});
test('undo restores switch mask, pose, move count and route, without forgetting hints',()=>{
  const l={...base(),switches:[{x:5,y:4,mask:1,hard:false}]},start={...E.createRun(l),hinted:true};
  const r=E.move(l,start,'right');assert.equal(r.state.mask,1);assert.deepEqual(E.undo(r),start);assert.equal(E.undo(start),start);
});
test('restart returns initial pose, initial bridges and unassisted state',()=>{
  const l={...base(),initialMask:2};assert.deepEqual(E.restart(l),E.createRun(l));assert.equal(E.restart(l).state.mask,2);
});
test('save/restore reconstructs every undo state by replay, including a loss',()=>{
  const l=levels[0];let r=E.createRun(l);for(const d of ['left','down','up']){r=E.move(l,r,d);if(r.state.status==='failed')break;}
  const saved=E.pack(r),restored=E.restore(levels,JSON.parse(JSON.stringify(saved)));assert.deepEqual(restored,r);assert.deepEqual(E.undo(restored),E.undo(r));
});
test('save/restore preserves a win and blocks moves after that win',()=>{
  const l=levels[0];let r=E.createRun(l);for(const d of l.solution)r=E.move(l,r,d);
  assert.equal(r.state.status,'won');assert.deepEqual(E.restore(levels,E.pack(r)),r);
  assert.equal(E.restore(levels,{...E.pack(r),path:[...r.path,'up']}),null);
});
test('corrupt, oversized, unknown and forged resume data are rejected safely',()=>{
  const valid=E.pack(E.createRun(levels[0]));
  for(const raw of [null,{},[],{...valid,levelId:999},{...valid,path:['fly']},{...valid,path:Array(10001).fill('up')},{...valid,hinted:'false'}])assert.equal(E.restore(levels,raw),null);
  assert.deepEqual(E.restore(levels,{...valid,state:{x:999,mask:99,status:'won'}}).state,E.initial(levels[0]));
});
test('blocked reads and writes leave a playable in-memory run',()=>{
  const storage={getItem(){throw new Error('denied');},setItem(){throw new Error('denied');}};
  const s=S.loadSave(storage,levels);assert.equal(s.available,false);assert.equal(s.run.state.status,'playing');assert.equal(S.writeSave(storage,s.run,s.best),false);
});
test('malformed save JSON and schema fall back without throwing',()=>{
  for(const text of ['{oops','null','[]','{"version":4}', '{"version":1,"best":[],"run":null}']){
    const loaded=S.loadSave(memory(text),levels);assert.equal(loaded.run.levelId,1);assert.equal(loaded.run.state.status,'playing');assert.equal(loaded.available,true);assert.equal(loaded.recovered,true);
  }
});
test('valid progress survives reload; bad best entries are dropped',()=>{
  const store=memory();const run=E.move(levels[0],E.createRun(levels[0]),levels[0].solution[0]);
  S.writeSave(store,run,{1:{moves:levels[0].par,stars:3},2:{moves:-1,stars:99},500:{moves:1,stars:3}});
  const data=S.loadSave(store,levels);assert.deepEqual(data.run,run);assert.deepEqual(Object.keys(data.best),['1']);
});
test('engine does not mutate its level, state or history inputs',()=>{
  const l=levels[16],r=E.createRun(l),levelText=JSON.stringify(l),runText=JSON.stringify(r);
  E.move(l,r,l.solution[0]);E.solve(l);E.undo(r);assert.equal(JSON.stringify(l),levelText);assert.equal(JSON.stringify(r),runText);
});
test('invalid direction is ignored by transition API and rejected by geometry API',()=>{
  const l=base(),s=E.initial(l);assert.equal(E.step(l,s,'teleport'),s);assert.throws(()=>E.roll(s,'teleport'),RangeError);
});
test('browser and Node expose the same pure engine',()=>{
  const context=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(__dirname,'../engine.js'),'utf8'),context);
  assert.deepEqual(Object.keys(context.RollingBlock),Object.keys(E));
  assert.equal(JSON.stringify(context.RollingBlock.roll({x:0,y:0,o:'U'},'left')),JSON.stringify({x:-2,y:0,o:'X'}));
});

for(const l of levels.concat(levels.daily))test(`level ${String(l.id).padStart(2,'0')}: independent BFS proves optimal ${l.par}-move solution`,()=>{
  assert.equal(l.rows.every(r=>r.length===l.rows[0].length),true);assert.equal(new Set(l.rows.join('')).size>0,true);
  assert.equal(E.tile(l,...l.start),'#');assert.equal(E.tile(l,...l.goal),'#');
  const independent=O.solve(l);assert.ok(independent);assert.equal(independent.length,l.par);assert.equal(E.solve(l).length,l.par);
  let s=O.initial(l),e=E.initial(l),thin=false,bridges=new Set(),switchMasks=new Set();
  for(const d of l.solution){const previous=e;e=E.step(l,e,d);s=O.step(l,s,d);assert.deepEqual(e,s);assert.notEqual(s.status,'failed');
    for(const [x,y] of O.cells(O.box(s))){const c=l.rows[y][x];if(c==='~')thin=true;if(c==='a'||c==='b')bridges.add(c);}
    if(previous.mask!==e.mask)for(const sw of l.switches)if(E.activeSwitches(l,e).includes(sw))switchMasks.add(sw.mask);
  }
  assert.equal(s.status,'won');assert.equal(s.moves,l.par);
  if(l.chapter>=1 && l.chapter<=5)assert.ok(thin,'the solution actually uses fragile floor');
  if(l.chapter>=2 && l.chapter<=5 || l.chapter>=6 && l.switches.length){assert.ok(bridges.has('a'));assert.equal(O.solve({...l,switches:[]}),null,'a switch is essential');}
  if(l.chapter>=4 && l.chapter<=5)assert.ok(bridges.has('b'));
  if(l.chapter===5)assert.ok(switchMasks.has(3),'coupled switch is used');
  if(l.tide)assert.equal(O.solve({...l,rows:l.rows.map(r=>r.replace(/[12]/g,'.'))}),null);
  if(l.portals)assert.equal(O.solve({...l,portals:null}),null);
  if(l.gems)assert.ok(O.solve({...l,gems:[]}).length<=l.par-4);
  const wonRun=l.solution.reduce((r,d)=>E.move(l,r,d),E.createRun(l));assert.deepEqual(E.restore([l],E.pack(wonRun)),wonRun);
});
test('48 distinct puzzles form twelve chapters of four',()=>{
  assert.equal(levels.length,48);assert.equal(new Set(levels.map(l=>l.rows.join('/')+l.start+l.goal)).size,48);
  assert.deepEqual(levels.map(l=>l.id),Array.from({length:48},(_,i)=>i+1));
  for(let c=0;c<12;c++)assert.equal(levels.filter(l=>l.chapter===c).length,4);
});
test('seeded differential walk: 12,000 transitions on 120 random worlds match the rigid-box oracle',()=>{
  let seed=0x5eed16;const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;};
  for(let world=0;world<120;world++){
    const rows=Array.from({length:7},()=>Array.from({length:7},()=>{const r=random();return r<.13?'.':r<.25?'~':r<.31?'a':r<.37?'b':'#';}));rows[3][3]='#';rows[6][6]='#';
    const l={...base(),rows:rows.map(r=>r.join('')),start:[3,3],goal:[6,6],initialMask:Math.floor(random()*4),switches:[]};
    for(let i=0;i<4;i++)l.switches.push({x:Math.floor(random()*7),y:Math.floor(random()*7),mask:1+Math.floor(random()*3),hard:random()<.5});
    let a=E.initial(l),b=O.initial(l);
    for(let i=0;i<100;i++){const d=E.DIRECTIONS[Math.floor(random()*4)];const nextA=E.step(l,a,d),nextB=O.step(l,b,d);assert.deepEqual(nextA,nextB,`world ${world}, step ${i}`);if(nextA.status==='playing'){a=nextA;b=nextB;}else if(random()<.3){a=E.initial(l);b=O.initial(l);}}
  }
});
test('fourteen complete dictionaries include identical keys and placeholder sets',()=>{
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];assert.deepEqual(Object.keys(M).sort(),languages.sort());
  const keys=Object.keys(M.en).sort(),slots=s=>(s.match(/\{\w+\}/g)||[]).sort();
  for(const [lang,m] of Object.entries(M)){assert.deepEqual(Object.keys(m).sort(),keys,lang);for(const k of keys){assert.ok(m[k].trim(),`${lang}.${k}`);assert.deepEqual(slots(m[k]),slots(M.en[k]),`${lang}.${k}`);}}
});
test('all static translation bindings resolve and local scripts exist',()=>{
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  for(const [,key] of html.matchAll(/data-i18n(?:-label|-title|-placeholder)?="rolling-block\.([^"]+)"/g))assert.ok(M.en[key],key);
  for(const [,src] of html.matchAll(/(?:src|href)="([^"?#]+\.(?:js|css))"/g))assert.ok(fs.existsSync(path.join(__dirname,'..',src)),src);
  assert.equal((html.match(/\.\.\/\.\.\/analytics.js/g)||[]).length,1);assert.ok(html.includes('../../i18n.js'));
});

test('daily deck and notebook have no duplicate terrain',()=>{
  assert.equal(levels.daily.length,60);
  const all=levels.concat(levels.daily);
  assert.equal(new Set(all.map(l=>l.rows.join('/'))).size,all.length);
  assert.equal(new Set(all.map(l=>l.id)).size,all.length);
});
test('rings require upright contact, are bidirectional and never trigger twice',()=>{
  const l={...base(),portals:[[3,4],[6,5]]};
  assert.equal(E.step(l,state(2,4),'right').x,3);
  const out=E.step(l,state(1,4,'X'),'right');
  assert.deepEqual([out.x,out.y,out.moves],[6,5,1]);
  const back=E.step(l,E.step(l,out,'left'),'right');
  assert.deepEqual([back.x,back.y,back.moves],[3,4,3]);
});
test('tide uses arrival parity and undo rewinds its phase',()=>{
  const l={...base(),rows:['#112#'],tide:true,start:[0,0]};
  const a=E.move(l,E.createRun(l),'right');
  const b=E.move(l,a,'right');
  assert.equal(a.state.mask,4);assert.equal(b.state.mask,0);
  assert.equal(b.state.status,'playing');assert.deepEqual(E.undo(b),a);
  assert.equal(E.move({...l,rows:['#122#']},E.createRun(l),'right').state.reason,'tideFall');
});
test('either end collects, standing on a locked goal leaves a playable state',()=>{
  const l={...base(),gems:[[5,4],[6,4]],goal:[7,4]};
  const start=E.createRun(l),r=E.move(l,start,'right');
  assert.equal(E.gems(l,r.state.mask).length,0);
  assert.deepEqual(E.undo(r),start);
  assert.equal(E.move(l,r,'right').state.status,'won');
  assert.equal(E.step(l,state(5,4,'X'),'right').status,'playing');
});
test('route fields are accepted only for an actual win of the recorded length',()=>{
  const l=levels[0],store=memory();
  for(const route of [l.solution,['left'],Array(l.par).fill('right')]){
    S.writeSave(store,E.createRun(l),{1:{moves:l.par,stars:3,route}});
    const b=S.loadSave(store,levels).best[1];
    assert.equal(b.moves,l.par);
    assert.deepEqual(b.route,route===l.solution?route:undefined);
  }
});
test('a dead end has no false hint and becomes solvable after undo',()=>{
  const l=levels[23];
  const r='uurruldl'.split('').reduce((s,c)=>E.move(l,s,E.DIRECTIONS.find(d=>d[0]===c)),E.createRun(l));
  assert.equal(r.state.status,'playing');assert.equal(E.solve(l,r.state),null);
  assert.ok(E.solve(l,E.undo(r).state));
});
